// Push notification types
import { GeoLocation } from './traffic';

export interface PushNotificationPayload {
  title: string;
  body: string;
  data?: {
    type: 'traffic_alert' | 'report_update' | 'route_update' | 'general';
    severity?: 'low' | 'moderate' | 'high' | 'severe';
    location?: GeoLocation;
    reportId?: string;
    routeId?: string;
    timestamp?: string;
    [key: string]: any;
  };
  badge?: number;
  sound?: string | boolean;
  android?: {
    channelId?: string;
    priority?: 'default' | 'high';
    vibrate?: boolean;
  };
  ios?: {
    subtitle?: string;
    badge?: number;
    sound?: string;
    critical?: boolean;
  };
}

export interface NotificationToken {
  token: string;
  platform: 'ios' | 'android' | 'web';
  deviceId?: string;
  userId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface NotificationPreferences {
  enabled: boolean;
  trafficAlerts: boolean;
  reportUpdates: boolean;
  routeUpdates: boolean;
  quietHoursEnabled: boolean;
  quietHoursStart?: string; // HH:mm format
  quietHoursEnd?: string; // HH:mm format
  severityFilter: ('low' | 'moderate' | 'high' | 'severe')[];
}

export interface SendNotificationRequest {
  tokens: string[];
  payload: PushNotificationPayload;
  targetPlatform?: 'ios' | 'android' | 'all';
  priority?: 'normal' | 'high';
}

export interface NotificationResponse {
  success: boolean;
  successCount: number;
  failureCount: number;
  failedTokens?: string[];
  messageId?: string;
} 