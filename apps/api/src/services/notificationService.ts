import * as admin from 'firebase-admin';
import { Expo, ExpoPushMessage, ExpoPushTicket } from 'expo-server-sdk';
import { PrismaClient } from '@prisma/client';
import {
  PushNotificationPayload,
  NotificationResponse,
  SendNotificationRequest,
  GeoLocation,
} from '@zam-app/shared';

export class NotificationService {
  private expo: Expo;
  private firebaseApp: admin.app.App | null = null;
  private initialized = false;

  constructor(private prisma: PrismaClient) {
    this.expo = new Expo();
  }

  async initialize() {
    if (this.initialized) return;

    try {
      // Initialize Firebase Admin SDK
      if (!admin.apps.length) {
        const serviceAccount = {
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        };

        this.firebaseApp = admin.initializeApp({
          credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
        });
      } else {
        this.firebaseApp = admin.app();
      }

      this.initialized = true;
      console.log('Notification service initialized successfully');
    } catch (error) {
      console.error('Failed to initialize notification service:', error);
      throw error;
    }
  }

  async sendNotification(request: SendNotificationRequest): Promise<NotificationResponse> {
    if (!this.initialized) {
      await this.initialize();
    }

    const { tokens, payload, targetPlatform = 'all', priority = 'normal' } = request;
    
    // Separate tokens by type (Expo vs FCM)
    const expoTokens = tokens.filter(token => Expo.isExpoPushToken(token));
    const fcmTokens = tokens.filter(token => !Expo.isExpoPushToken(token));

    let successCount = 0;
    let failureCount = 0;
    const failedTokens: string[] = [];

    // Send to Expo tokens
    if (expoTokens.length > 0) {
      const result = await this.sendExpoNotifications(expoTokens, payload, priority);
      successCount += result.successCount;
      failureCount += result.failureCount;
      failedTokens.push(...result.failedTokens);
    }

    // Send to FCM tokens (native apps)
    if (fcmTokens.length > 0 && this.firebaseApp) {
      const result = await this.sendFCMNotifications(fcmTokens, payload, priority);
      successCount += result.successCount;
      failureCount += result.failureCount;
      failedTokens.push(...result.failedTokens);
    }

    return {
      success: failureCount === 0,
      successCount,
      failureCount,
      failedTokens: failedTokens.length > 0 ? failedTokens : undefined,
    };
  }

  private async sendExpoNotifications(
    tokens: string[],
    payload: PushNotificationPayload,
    priority: 'normal' | 'high'
  ) {
    const messages: ExpoPushMessage[] = tokens.map(token => ({
      to: token,
      title: payload.title,
      body: payload.body,
      data: payload.data,
      priority: priority === 'high' ? 'high' : 'default',
      sound: payload.sound === true ? 'default' : payload.sound || 'default',
      badge: payload.badge,
      channelId: payload.android?.channelId || 'default',
    }));

    const chunks = this.expo.chunkPushNotifications(messages);
    const tickets: ExpoPushTicket[] = [];

    for (const chunk of chunks) {
      try {
        const ticketChunk = await this.expo.sendPushNotificationsAsync(chunk);
        tickets.push(...ticketChunk);
      } catch (error) {
        console.error('Error sending Expo notifications:', error);
      }
    }

    let successCount = 0;
    let failureCount = 0;
    const failedTokens: string[] = [];

    tickets.forEach((ticket, index) => {
      if (ticket.status === 'ok') {
        successCount++;
      } else {
        failureCount++;
        failedTokens.push(tokens[index]);
        console.error(`Notification failed for token ${tokens[index]}:`, ticket);
      }
    });

    return { successCount, failureCount, failedTokens };
  }

  private async sendFCMNotifications(
    tokens: string[],
    payload: PushNotificationPayload,
    priority: 'normal' | 'high'
  ) {
    if (!this.firebaseApp) {
      throw new Error('Firebase not initialized');
    }

    const messaging = admin.messaging(this.firebaseApp);
    const message: admin.messaging.MulticastMessage = {
      tokens,
      notification: {
        title: payload.title,
        body: payload.body,
      },
      data: payload.data ? this.convertDataToStrings(payload.data) : undefined,
      android: {
        priority: priority === 'high' ? 'high' : 'normal',
        notification: {
          channelId: payload.android?.channelId || 'default',
          priority: payload.android?.priority === 'high' ? 'max' : 'default',
          vibrateTimingsMillis: payload.android?.vibrate ? [0, 250, 250, 250] : undefined,
        },
      },
      apns: {
        headers: {
          'apns-priority': priority === 'high' ? '10' : '5',
        },
        payload: {
          aps: {
            alert: {
              title: payload.title,
              body: payload.body,
              subtitle: payload.ios?.subtitle,
            },
            badge: payload.ios?.badge ?? payload.badge,
            sound: payload.ios?.sound || 'default',
            contentAvailable: true,
          },
        },
      },
    };

    try {
      const response = await messaging.sendEachForMulticast(message);
      
      let successCount = 0;
      let failureCount = 0;
      const failedTokens: string[] = [];

      response.responses.forEach((resp, index) => {
        if (resp.success) {
          successCount++;
        } else {
          failureCount++;
          failedTokens.push(tokens[index]);
          console.error(`FCM notification failed for token ${tokens[index]}:`, resp.error);
        }
      });

      return { successCount, failureCount, failedTokens };
    } catch (error) {
      console.error('Error sending FCM notifications:', error);
      return {
        successCount: 0,
        failureCount: tokens.length,
        failedTokens: tokens,
      };
    }
  }

  async sendTrafficAlert(
    location: GeoLocation,
    severity: 'low' | 'moderate' | 'high' | 'severe',
    description: string,
    radius: number = 5000 // meters
  ) {
    // In a real app, you would query users within the radius
    // For now, we'll send to all users with notifications enabled
    
    const title = `${this.getSeverityEmoji(severity)} Traffic Alert`;
    const body = description;

    const payload: PushNotificationPayload = {
      title,
      body,
      data: {
        type: 'traffic_alert',
        severity,
        location,
        timestamp: new Date().toISOString(),
      },
      android: {
        channelId: 'traffic-alerts',
        priority: severity === 'severe' || severity === 'high' ? 'high' : 'default',
        vibrate: true,
      },
      ios: {
        subtitle: `${severity.charAt(0).toUpperCase() + severity.slice(1)} Traffic`,
        critical: severity === 'severe',
      },
    };

    // TODO: Get tokens from database based on location and preferences
    const tokens: string[] = [];

    if (tokens.length > 0) {
      return await this.sendNotification({
        tokens,
        payload,
        priority: severity === 'severe' || severity === 'high' ? 'high' : 'normal',
      });
    }

    return {
      success: true,
      successCount: 0,
      failureCount: 0,
    };
  }

  async sendReportUpdate(
    reportId: string,
    userId: string,
    updateType: 'verified' | 'upvoted' | 'resolved'
  ) {
    // Get user's notification token
    // In a real app, you would fetch this from the database
    const userToken = ''; // TODO: Fetch from DB

    if (!userToken) return;

    const messages = {
      verified: {
        title: '✅ Report Verified',
        body: 'Your traffic report has been verified by other users',
      },
      upvoted: {
        title: '👍 Report Upvoted',
        body: 'Other users found your traffic report helpful',
      },
      resolved: {
        title: '🎉 Traffic Cleared',
        body: 'The traffic issue you reported has been resolved',
      },
    };

    const { title, body } = messages[updateType];

    const payload: PushNotificationPayload = {
      title,
      body,
      data: {
        type: 'report_update',
        reportId,
        updateType,
        timestamp: new Date().toISOString(),
      },
      android: {
        channelId: 'report-updates',
      },
    };

    await this.sendNotification({
      tokens: [userToken],
      payload,
      priority: 'normal',
    });
  }

  private getSeverityEmoji(severity: 'low' | 'moderate' | 'high' | 'severe'): string {
    const emojis = {
      low: '🟢',
      moderate: '🟡',
      high: '🟠',
      severe: '🔴',
    };
    return emojis[severity];
  }

  private convertDataToStrings(data: any): { [key: string]: string } {
    const result: { [key: string]: string } = {};
    for (const key in data) {
      if (data.hasOwnProperty(key)) {
        result[key] = typeof data[key] === 'string' ? data[key] : JSON.stringify(data[key]);
      }
    }
    return result;
  }

  async cleanupInvalidTokens(invalidTokens: string[]) {
    // In a real app, you would remove these tokens from the database
    console.log('Would remove invalid tokens:', invalidTokens);
    // TODO: Implement database cleanup
  }
}

// Export singleton instance
let notificationService: NotificationService | null = null;

export const getNotificationService = (prisma: PrismaClient): NotificationService => {
  if (!notificationService) {
    notificationService = new NotificationService(prisma);
  }
  return notificationService;
}; 