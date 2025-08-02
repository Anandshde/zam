import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { 
  SendNotificationRequest,
  NotificationResponse,
  ApiResponse,
  PushNotificationPayload 
} from '@zam-app/shared';
import { getNotificationService } from '../services/notificationService';

const sendNotificationSchema = z.object({
  tokens: z.array(z.string()).min(1),
  payload: z.object({
    title: z.string(),
    body: z.string(),
    data: z.record(z.any()).optional(),
    badge: z.number().optional(),
    sound: z.union([z.string(), z.boolean()]).optional(),
    android: z.object({
      channelId: z.string().optional(),
      priority: z.enum(['default', 'high']).optional(),
      vibrate: z.boolean().optional(),
    }).optional(),
    ios: z.object({
      subtitle: z.string().optional(),
      badge: z.number().optional(),
      sound: z.string().optional(),
      critical: z.boolean().optional(),
    }).optional(),
  }),
  targetPlatform: z.enum(['ios', 'android', 'all']).optional(),
  priority: z.enum(['normal', 'high']).optional(),
});

const testNotificationSchema = z.object({
  token: z.string(),
  type: z.enum(['traffic_alert', 'report_update', 'general']).optional(),
});

export const notifyRoutes: FastifyPluginAsync = async (server) => {
  // Initialize notification service
  const notificationService = getNotificationService(server.prisma);
  await notificationService.initialize();

  server.post<{
    Body: SendNotificationRequest;
    Reply: ApiResponse<NotificationResponse>;
  }>(
    '/notify',
    {
      schema: {
        tags: ['notification'],
        summary: 'Send push notification to specific tokens',
        description: 'Admin endpoint to send push notifications',
        body: {
          type: 'object',
          required: ['tokens', 'payload'],
          properties: {
            tokens: {
              type: 'array',
              items: { type: 'string' },
              minItems: 1,
            },
            payload: {
              type: 'object',
              required: ['title', 'body'],
              properties: {
                title: { type: 'string' },
                body: { type: 'string' },
                data: { type: 'object' },
                badge: { type: 'number' },
                sound: { oneOf: [{ type: 'string' }, { type: 'boolean' }] },
              },
            },
            targetPlatform: {
              type: 'string',
              enum: ['ios', 'android', 'all'],
            },
            priority: {
              type: 'string',
              enum: ['normal', 'high'],
            },
          },
        },
        response: {
          200: {
            type: 'object',
            properties: {
              success: { type: 'boolean' },
              data: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  successCount: { type: 'number' },
                  failureCount: { type: 'number' },
                  failedTokens: {
                    type: 'array',
                    items: { type: 'string' },
                  },
                },
              },
            },
          },
          401: {
            type: 'object',
            properties: {
              success: { type: 'boolean' },
              error: {
                type: 'object',
                properties: {
                  code: { type: 'string' },
                  message: { type: 'string' },
                },
              },
            },
          },
        },
      },
      preHandler: async (request, reply) => {
        // Check for API key or admin authentication
        const apiKey = request.headers['x-api-key'];
        if (apiKey !== process.env.ADMIN_API_KEY) {
          reply.status(401).send({
            success: false,
            error: {
              code: 'UNAUTHORIZED',
              message: 'Invalid API key',
            },
          });
        }
      },
    },
    async (request, reply) => {
      try {
        const validatedData = sendNotificationSchema.parse(request.body);
        
        const result = await notificationService.sendNotification(validatedData);
        
        reply.send({
          success: true,
          data: result,
        });
      } catch (error) {
        if (error instanceof z.ZodError) {
          reply.status(400).send({
            success: false,
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Invalid request data',
              details: error.errors,
            },
          });
        } else {
          throw error;
        }
      }
    }
  );

  server.post<{
    Body: { token: string; type?: string };
    Reply: ApiResponse<{ sent: boolean }>;
  }>(
    '/notify/test',
    {
      schema: {
        tags: ['notification'],
        summary: 'Send test notification',
        description: 'Send a test notification to a specific token',
        body: {
          type: 'object',
          required: ['token'],
          properties: {
            token: { type: 'string' },
            type: {
              type: 'string',
              enum: ['traffic_alert', 'report_update', 'general'],
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const { token, type = 'general' } = testNotificationSchema.parse(request.body);
        
        let payload: PushNotificationPayload;
        
        switch (type) {
          case 'traffic_alert':
            payload = {
              title: '🟡 Traffic Alert',
              body: 'Moderate traffic detected on your usual route',
              data: {
                type: 'traffic_alert',
                severity: 'moderate',
                location: { lat: 37.7749, lng: -122.4194 },
                timestamp: new Date().toISOString(),
              },
              android: {
                channelId: 'traffic-alerts',
                priority: 'high',
                vibrate: true,
              },
            };
            break;
            
          case 'report_update':
            payload = {
              title: '✅ Report Verified',
              body: 'Your traffic report has been verified by other users',
              data: {
                type: 'report_update',
                reportId: 'test-report-123',
                updateType: 'verified',
                timestamp: new Date().toISOString(),
              },
              android: {
                channelId: 'report-updates',
              },
            };
            break;
            
          default:
            payload = {
              title: 'ZAM Test Notification',
              body: 'This is a test notification from ZAM Traffic Predictor',
              data: {
                type: 'general',
                timestamp: new Date().toISOString(),
              },
            };
        }
        
        const result = await notificationService.sendNotification({
          tokens: [token],
          payload,
          priority: 'normal',
        });
        
        reply.send({
          success: true,
          data: { sent: result.success },
        });
      } catch (error) {
        if (error instanceof z.ZodError) {
          reply.status(400).send({
            success: false,
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Invalid request data',
              details: error.errors,
            },
          });
        } else {
          throw error;
        }
      }
    }
  );

  server.post<{
    Body: { token: string; platform: 'ios' | 'android'; userId?: string };
    Reply: ApiResponse<{ registered: boolean }>;
  }>(
    '/users/notification-token',
    {
      schema: {
        tags: ['notification'],
        summary: 'Register notification token',
        description: 'Register or update a user\'s notification token',
        body: {
          type: 'object',
          required: ['token', 'platform'],
          properties: {
            token: { type: 'string' },
            platform: { type: 'string', enum: ['ios', 'android'] },
            userId: { type: 'string' },
            deviceId: { type: 'string' },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const { token, platform, userId, deviceId } = request.body;
        
        // In a real app, save this to the database
        // For now, just log it
        request.log.info({
          token,
          platform,
          userId,
          deviceId,
        }, 'Notification token registered');
        
        reply.send({
          success: true,
          data: { registered: true },
        });
      } catch (error) {
        request.log.error(error, 'Failed to register notification token');
        reply.status(500).send({
          success: false,
          error: {
            code: 'REGISTRATION_ERROR',
            message: 'Failed to register notification token',
          },
        });
      }
    }
  );
}; 