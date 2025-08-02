# Firebase Push Notifications Setup Guide

This guide will help you set up Firebase Cloud Messaging (FCM) for push notifications in the ZAM app.

## Prerequisites

- Firebase account
- Expo account
- Access to Firebase Console
- Mobile device or emulator for testing

## Step 1: Firebase Project Setup

### 1.1 Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create Project"
3. Enter project name (e.g., "zam-traffic-app")
4. Disable Google Analytics (optional)
5. Click "Create Project"

### 1.2 Enable Cloud Messaging

1. In Firebase Console, go to Project Settings
2. Click on "Cloud Messaging" tab
3. Note your Server Key (legacy) - you might need this later

## Step 2: Service Account Configuration

### 2.1 Generate Service Account Key

1. Go to Project Settings > Service Accounts
2. Select "Node.js" as the language
3. Click "Generate new private key"
4. Download the JSON file and store it securely
5. **Important**: Never commit this file to version control

### 2.2 Extract Environment Variables

From the downloaded JSON file, extract:

```json
{
  "project_id": "your-project-id",
  "client_email": "firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
}
```

## Step 3: Mobile App Configuration

### 3.1 iOS Setup

1. In Firebase Console, click "Add app" > iOS
2. Enter iOS bundle ID: `com.zamapp.mobile`
3. Download `GoogleService-Info.plist`
4. Place file in `apps/mobile/` directory
5. Add to `.gitignore`:
   ```
   apps/mobile/GoogleService-Info.plist
   ```

### 3.2 Android Setup

1. In Firebase Console, click "Add app" > Android
2. Enter Android package name: `com.zamapp.mobile`
3. Download `google-services.json`
4. Place file in `apps/mobile/` directory
5. Add to `.gitignore`:
   ```
   apps/mobile/google-services.json
   ```

## Step 4: Expo Configuration

### 4.1 Get Expo Project ID

1. If you have an existing Expo project:
   ```bash
   expo whoami
   expo projects:list
   ```

2. Or create a new project:
   ```bash
   expo init
   expo publish
   ```

3. Your project ID will be in format: `@username/project-name`

### 4.2 Configure app.json

The `app.json` is already configured, but ensure these fields match your setup:

```json
{
  "expo": {
    "ios": {
      "bundleIdentifier": "com.zamapp.mobile",
      "googleServicesFile": "./GoogleService-Info.plist"
    },
    "android": {
      "package": "com.zamapp.mobile",
      "googleServicesFile": "./google-services.json"
    }
  }
}
```

## Step 5: Environment Configuration

### 5.1 API Server (.env)

Create `apps/api/.env`:

```env
# Firebase Configuration
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX\nXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX\n-----END PRIVATE KEY-----\n"

# Admin API Key (generate a secure random string)
ADMIN_API_KEY=your-secure-admin-api-key-here

# Expo Project ID
EXPO_PROJECT_ID=@your-username/your-project-name
```

### 5.2 Mobile App (.env)

Create `apps/mobile/.env`:

```env
EXPO_PUBLIC_API_URL=http://localhost:3000
EXPO_PUBLIC_PROJECT_ID=@your-username/your-project-name
```

## Step 6: Testing Push Notifications

### 6.1 Get Device Token

1. Run the mobile app on a physical device:
   ```bash
   cd apps/mobile
   npm run ios  # or npm run android
   ```

2. Check console logs for token:
   ```
   Push token: ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]
   ```

### 6.2 Send Test Notification

Using the API:

```bash
# Test notification endpoint
curl -X POST http://localhost:3000/notify/test \
  -H "Content-Type: application/json" \
  -d '{
    "token": "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]",
    "type": "traffic_alert"
  }'

# Admin notification endpoint
curl -X POST http://localhost:3000/notify \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-admin-api-key" \
  -d '{
    "tokens": ["ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]"],
    "payload": {
      "title": "🚗 Traffic Update",
      "body": "Heavy traffic detected on your route",
      "data": {
        "type": "traffic_alert",
        "severity": "high"
      }
    },
    "priority": "high"
  }'
```

## Step 7: Production Deployment

### 7.1 Security Best Practices

1. **Never commit sensitive files:**
   - Service account JSON
   - .env files
   - GoogleService-Info.plist
   - google-services.json

2. **Use environment variables** in production:
   - Heroku: `heroku config:set FIREBASE_PROJECT_ID=xxx`
   - AWS: Use Parameter Store or Secrets Manager
   - Docker: Use secrets or environment files

3. **Rotate API keys** regularly

### 7.2 Monitoring

1. Monitor notification delivery in Firebase Console
2. Track failed tokens and clean them up
3. Set up alerts for high failure rates

## Troubleshooting

### Common Issues

1. **"Invalid registration token"**
   - Token might be expired
   - Wrong project configuration
   - Mixing Expo tokens with FCM tokens

2. **Notifications not received on iOS**
   - Ensure push notification capability is enabled
   - Check Apple Developer account configuration
   - Verify APNs certificates in Firebase

3. **Notifications not received on Android**
   - Check if notifications are enabled in device settings
   - Verify google-services.json is correct
   - Ensure notification channels are set up

### Debug Commands

```bash
# Check Firebase Admin SDK initialization
curl http://localhost:3000/health

# Test notification with verbose logging
LOG_LEVEL=debug npm run dev --filter=@zam-app/api
```

## Advanced Features

### Location-Based Notifications

To send notifications to users in a specific area:

1. Store user locations with tokens
2. Query users within radius
3. Send targeted notifications

### Scheduled Notifications

Use a job scheduler (e.g., Bull, Agenda) to:
- Send morning traffic reports
- Alert users before their commute
- Weekly traffic summaries

### Analytics

Track notification metrics:
- Delivery rate
- Open rate
- User engagement
- Opt-out rate

## Resources

- [Firebase Cloud Messaging Docs](https://firebase.google.com/docs/cloud-messaging)
- [Expo Push Notifications](https://docs.expo.dev/push-notifications/overview/)
- [FCM Best Practices](https://firebase.google.com/docs/cloud-messaging/best-practices)
- [Notification Design Guidelines](https://developer.apple.com/design/human-interface-guidelines/notifications) 