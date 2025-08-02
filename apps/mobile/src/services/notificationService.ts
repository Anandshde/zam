import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform, Alert } from 'react-native';
import { PushNotificationPayload } from '@zam-app/shared';

// Configure how notifications should be handled when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

const NOTIFICATION_TOKEN_KEY = '@zam_notification_token';
const NOTIFICATION_PREFERENCES_KEY = '@zam_notification_preferences';

export class NotificationService {
  private static instance: NotificationService;
  private notificationListener: any;
  private responseListener: any;

  private constructor() {}

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  async initialize() {
    // Check if we're on a physical device
    if (!Device.isDevice) {
      console.log('Push notifications only work on physical devices');
      return;
    }

    // Setup notification channels for Android
    if (Platform.OS === 'android') {
      await this.setupAndroidChannels();
    }

    // Setup notification listeners
    this.setupNotificationListeners();

    // Check and request permissions
    const token = await this.registerForPushNotifications();
    if (token) {
      await this.saveToken(token);
    }
  }

  private async setupAndroidChannels() {
    await Notifications.setNotificationChannelAsync('traffic-alerts', {
      name: 'Traffic Alerts',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#3b82f6',
      sound: 'default',
    });

    await Notifications.setNotificationChannelAsync('report-updates', {
      name: 'Report Updates',
      importance: Notifications.AndroidImportance.DEFAULT,
      lightColor: '#3b82f6',
    });
  }

  private setupNotificationListeners() {
    // Handle notifications when app is in foreground
    this.notificationListener = Notifications.addNotificationReceivedListener(
      (notification) => {
        console.log('Notification received:', notification);
        // You can update app state or show custom UI here
      }
    );

    // Handle notification taps
    this.responseListener = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        console.log('Notification tapped:', response);
        this.handleNotificationResponse(response);
      }
    );
  }

  private handleNotificationResponse(response: Notifications.NotificationResponse) {
    const data = response.notification.request.content.data as any;
    
    if (data?.type === 'traffic_alert' && data?.location) {
      // Navigate to map with location
      // You'll need to pass navigation prop or use a navigation service
      console.log('Navigate to location:', data.location);
    } else if (data?.type === 'report_update' && data?.reportId) {
      // Navigate to report details
      console.log('Navigate to report:', data.reportId);
    }
  }

  async registerForPushNotifications(): Promise<string | null> {
    try {
      // Check existing permissions
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      // Request permissions if not granted
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        Alert.alert(
          'Push Notifications Disabled',
          'Enable push notifications in your device settings to receive traffic alerts.',
          [{ text: 'OK' }]
        );
        return null;
      }

      // Get Expo push token
      const tokenData = await Notifications.getExpoPushTokenAsync({
        projectId: process.env.EXPO_PUBLIC_PROJECT_ID || 'your-project-id',
      });

      console.log('Push token:', tokenData.data);
      return tokenData.data;
    } catch (error) {
      console.error('Error getting push token:', error);
      return null;
    }
  }

  async saveToken(token: string) {
    try {
      await AsyncStorage.setItem(NOTIFICATION_TOKEN_KEY, token);
      // Send token to backend
      await this.sendTokenToBackend(token);
    } catch (error) {
      console.error('Error saving notification token:', error);
    }
  }

  async getToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(NOTIFICATION_TOKEN_KEY);
    } catch (error) {
      console.error('Error getting notification token:', error);
      return null;
    }
  }

  private async sendTokenToBackend(token: string) {
    // This will be implemented to send token to your API
    // For now, just log it
    console.log('Would send token to backend:', token);
    // Note: In a real implementation, you would inject the API service
    // or use a global navigation/api service to send the token
  }

  async scheduleLocalNotification(payload: PushNotificationPayload) {
    const content: Notifications.NotificationContentInput = {
      title: payload.title,
      body: payload.body,
      data: payload.data,
      sound: payload.sound === true ? 'default' : payload.sound || undefined,
      badge: payload.badge,
    };

    if (Platform.OS === 'android') {
      content.priority = payload.android?.priority || 'default';
      // Android-specific configurations
    }

    if (Platform.OS === 'ios') {
      content.subtitle = payload.ios?.subtitle;
      // iOS-specific configurations
    }

    await Notifications.scheduleNotificationAsync({
      content,
      trigger: null, // Show immediately
    });
  }

  async getNotificationPreferences() {
    try {
      const prefs = await AsyncStorage.getItem(NOTIFICATION_PREFERENCES_KEY);
      return prefs ? JSON.parse(prefs) : this.getDefaultPreferences();
    } catch (error) {
      console.error('Error getting notification preferences:', error);
      return this.getDefaultPreferences();
    }
  }

  async saveNotificationPreferences(preferences: any) {
    try {
      await AsyncStorage.setItem(
        NOTIFICATION_PREFERENCES_KEY,
        JSON.stringify(preferences)
      );
    } catch (error) {
      console.error('Error saving notification preferences:', error);
    }
  }

  private getDefaultPreferences() {
    return {
      enabled: true,
      trafficAlerts: true,
      reportUpdates: true,
      routeUpdates: true,
      quietHoursEnabled: false,
      quietHoursStart: '22:00',
      quietHoursEnd: '07:00',
      severityFilter: ['moderate', 'high', 'severe'],
    };
  }

  async clearBadge() {
    await Notifications.setBadgeCountAsync(0);
  }

  cleanup() {
    if (this.notificationListener) {
      Notifications.removeNotificationSubscription(this.notificationListener);
    }
    if (this.responseListener) {
      Notifications.removeNotificationSubscription(this.responseListener);
    }
  }
}

export const notificationService = NotificationService.getInstance(); 