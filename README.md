# ZAM - AI-Powered Traffic Prediction & Route Optimization

<div align="center">
  <img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
  <img src="https://img.shields.io/badge/Fastify-000000?style=for-the-badge&logo=fastify&logoColor=white" />
  <img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" />
  <img src="https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white" />
</div>

## 🚀 Overview

ZAM is a production-grade monorepo application that predicts traffic jams and provides optimal routes based on real-time and historical data. Built with modern architecture, it combines a React Native mobile app, TypeScript backend API, and Python-based ML prediction service.

## 📋 Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Development](#development)
- [Testing](#testing)
- [Deployment](#deployment)
- [API Documentation](#api-documentation)
- [Contributing](#contributing)

## ✨ Features

### Mobile App

- 📍 Real-time location tracking with map visualization
- 🗺️ Interactive route planning with traffic predictions
- 📝 User-submitted traffic reports
- 🔔 Push notifications for traffic alerts and updates
- 🎨 Beautiful, modern UI with smooth animations
- ⚡ Fast performance with React Native and Expo

### Backend API

- 🔐 RESTful API with OpenAPI documentation
- 📊 Real-time traffic data aggregation
- 🤖 ML model integration for predictions
- 🔔 Push notification system with Firebase + Expo
- 🗄️ PostgreSQL with PostGIS for geospatial queries
- ⚡ High-performance with Fastify

### ML Predictor

- 🧠 Traffic jam probability prediction
- 📈 Feature extraction from temporal and spatial data
- 🔄 Model versioning and A/B testing ready
- 📊 Confidence scores and factor analysis

## 🏗️ Architecture

```
zam-app/
├── apps/
│   ├── mobile/          # React Native + Expo app
│   ├── api/            # Fastify backend API
│   └── predictor/      # Python FastAPI ML service
├── packages/
│   ├── shared/         # Shared TypeScript types & utilities
│   ├── ui/            # Shared React Native components
│   └── config/        # Shared configurations
└── infrastructure/    # Docker, K8s, deployment configs
```

## 🛠️ Tech Stack

### Frontend (Mobile)

- React Native + Expo
- TypeScript
- React Navigation
- React Native Maps
- Axios for API calls

### Backend (API)

- Fastify (Node.js)
- TypeScript
- Prisma ORM
- PostgreSQL with PostGIS
- Socket.io (optional)

### ML Service (Predictor)

- FastAPI (Python)
- scikit-learn
- pandas & numpy
- Docker containerization

### DevOps & Tools

- TurboRepo for monorepo management
- Docker & Docker Compose
- GitHub Actions CI/CD
- ESLint & Prettier
- Husky for git hooks

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm 9+
- Python 3.11+
- Docker and Docker Compose
- PostgreSQL 15+ (or use Docker)
- iOS Simulator (Mac) or Android Emulator
- Firebase account (for push notifications)
- Expo account (for push notifications)

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/your-org/zam-app.git
   cd zam-app
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   # Copy example env files
   cp apps/api/.env.example apps/api/.env
   cp apps/mobile/.env.example apps/mobile/.env
   cp apps/predictor/.env.example apps/predictor/.env

   # Edit the .env files with your configuration
   ```

4. **Start PostgreSQL (using Docker)**

   ```bash
   docker-compose up -d postgres
   ```

5. **Run database migrations**
   ```bash
   cd apps/api
   npx prisma migrate dev
   ```

## 🔥 Firebase Push Notifications Setup

### 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select existing
3. Enable Cloud Messaging in project settings

### 2. Get Service Account Credentials

1. Navigate to Project Settings > Service Accounts
2. Click "Generate new private key"
3. Download the JSON file (keep it secure!)
4. Extract these values for your `.env`:
   ```
   FIREBASE_PROJECT_ID=your-project-id
   FIREBASE_CLIENT_EMAIL=your-service-account@your-project.iam.gserviceaccount.com
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
   ```

### 3. Configure Expo Push Notifications

1. Install Expo CLI: `npm install -g expo-cli`
2. Create Expo account at [expo.dev](https://expo.dev)
3. Get your Expo project ID from app.json or create new project
4. Add to `.env`:
   ```
   EXPO_PROJECT_ID=your-expo-project-id
   ```

### 4. Mobile App Configuration

For iOS:
1. Download `GoogleService-Info.plist` from Firebase Console
2. Place in `apps/mobile/` directory

For Android:
1. Download `google-services.json` from Firebase Console
2. Place in `apps/mobile/` directory

### 5. Test Push Notifications

1. Start the API server with Firebase credentials
2. Get device token from mobile app (check console logs)
3. Send test notification:
   ```bash
   curl -X POST http://localhost:3000/notify/test \
     -H "Content-Type: application/json" \
     -d '{
       "token": "ExponentPushToken[xxxxx]",
       "type": "traffic_alert"
     }'
   ```

### 6. Environment Variables

Create `.env` files based on examples:

**apps/api/.env**
```env
# Firebase Configuration
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=your-service-account@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
ADMIN_API_KEY=your-secure-admin-api-key
EXPO_PROJECT_ID=your-expo-project-id
```

**apps/mobile/.env**
```env
EXPO_PUBLIC_API_URL=http://localhost:3000
EXPO_PUBLIC_PROJECT_ID=your-expo-project-id
```

## 💻 Development

### Start all services in development mode

```bash
# Start all services
npm run dev

# Or start individual services
npm run dev --filter=@zam-app/api
npm run dev --filter=@zam-app/mobile
npm run dev --filter=@zam-app/predictor
```

### Mobile App Development

```bash
cd apps/mobile

# Start Expo
npm run dev

# Run on iOS
npm run ios

# Run on Android
npm run android
```

### API Development

```bash
cd apps/api

# Start development server
npm run dev

# View API documentation
open http://localhost:3000/documentation
```

### Predictor Service Development

```bash
cd apps/predictor

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start development server
uvicorn src.main:app --reload
```

## 🧪 Testing

### Run all tests

```bash
npm run test
```

### Run specific tests

```bash
# API tests
npm run test --filter=@zam-app/api

# Mobile tests
npm run test --filter=@zam-app/mobile
```

### Linting

```bash
npm run lint
```

## 🐳 Docker Development

### Build and run all services

```bash
docker-compose up --build
```

### Run specific services

```bash
# Start only API and database
docker-compose up api postgres

# Start predictor service
docker-compose up predictor
```

## 📚 API Documentation

### API Endpoints

#### Health Check

```http
GET /health
```

#### Traffic Reports

```http
POST /report
Content-Type: application/json

{
  "location": { "lat": 37.7749, "lng": -122.4194 },
  "type": "congestion",
  "severity": "high",
  "description": "Heavy traffic on highway"
}
```

#### Traffic Data

```http
GET /traffic?lat=37.7749&lng=-122.4194&radius=5000
```

#### Predictions

```http
POST /predict
Content-Type: application/json

{
  "location": { "lat": 37.7749, "lng": -122.4194 },
  "timestamp": "2024-01-01T12:00:00Z"
}
```

#### Push Notifications

```http
POST /notify
X-API-Key: your-admin-api-key
Content-Type: application/json

{
  "tokens": ["ExponentPushToken[xxxxx]"],
  "payload": {
    "title": "Traffic Alert",
    "body": "Heavy traffic on Highway 101",
    "data": {
      "type": "traffic_alert",
      "severity": "high"
    }
  },
  "priority": "high"
}
```

#### Register Notification Token

```http
POST /users/notification-token
Content-Type: application/json

{
  "token": "ExponentPushToken[xxxxx]",
  "platform": "ios",
  "userId": "user-123"
}
```

## 🚀 Deployment

### Using Docker Compose (Production)

```bash
# Build and start all services
docker-compose -f docker-compose.prod.yml up -d

# View logs
docker-compose logs -f
```

### Deploy to Cloud Platforms

#### Vercel (Frontend)

```bash
cd apps/mobile
vercel deploy
```

#### Railway/Render (Backend)

```bash
# Connect your GitHub repo
# Set environment variables
# Deploy automatically on push
```

#### AWS/GCP/Azure

- Use provided Dockerfiles
- Set up container orchestration (ECS/GKE/AKS)
- Configure load balancers and auto-scaling

## 🏗️ Project Structure

```
apps/
├── mobile/
│   ├── src/
│   │   ├── screens/      # App screens
│   │   ├── components/   # Local components
│   │   ├── contexts/     # React contexts
│   │   └── services/     # API services
│   └── App.tsx          # Main app entry
├── api/
│   ├── src/
│   │   ├── routes/      # API routes
│   │   ├── services/    # Business logic
│   │   ├── plugins/     # Fastify plugins
│   │   └── server.ts    # Server setup
│   └── prisma/          # Database schema
└── predictor/
    └── src/
        ├── models/      # ML models
        ├── services/    # Feature extraction
        └── main.py      # FastAPI app

packages/
├── shared/             # Shared types & utils
├── ui/                # Shared UI components
└── config/            # Shared configs
```

## 🔧 Configuration

### Environment Variables

#### API Service

```env
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://user:password@localhost:5432/zam_db
PREDICTOR_URL=http://localhost:8000
CORS_ORIGIN=*
```

#### Mobile App

```env
EXPO_PUBLIC_API_URL=http://localhost:3000
EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN=your_token
```

#### Predictor Service

```env
ENV=development
PORT=8000
MODEL_PATH=/app/models/traffic_model.pkl
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript best practices
- Write tests for new features
- Update documentation
- Use conventional commits
- Ensure CI passes

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- React Native community
- Fastify team
- TurboRepo by Vercel
- All contributors

---

<div align="center">
  Made with ❤️ by the ZAM Team
</div>
