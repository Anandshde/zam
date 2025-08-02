// ML Prediction types
import { GeoLocation } from './traffic';

export interface PredictionRequest {
  location: GeoLocation;
  timestamp: Date | string;
  additionalFeatures?: Record<string, any>;
}

export interface JamPrediction {
  probability: number; // 0.0 to 1.0
  confidence: number; // 0.0 to 1.0
  predictedLevel: 'low' | 'moderate' | 'high' | 'severe';
  predictedDelay?: number; // in minutes
  factors?: PredictionFactor[];
}

export interface PredictionFactor {
  name: string;
  impact: number; // -1.0 to 1.0
  description?: string;
}

export interface PredictionResponse {
  prediction: JamPrediction;
  location: GeoLocation;
  timestamp: Date;
  modelVersion: string;
} 