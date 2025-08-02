// Traffic-related types
export interface TrafficCondition {
  level: 'low' | 'moderate' | 'high' | 'severe';
  speed: number; // Average speed in km/h
  delay: number; // Delay in minutes
}

export interface TrafficData {
  id: string;
  timestamp: Date;
  location: GeoLocation;
  condition: TrafficCondition;
  source: 'user' | 'sensor' | 'prediction';
}

export interface GeoLocation {
  lat: number;
  lng: number;
  accuracy?: number;
  altitude?: number;
}

export interface TrafficSegment {
  id: string;
  startLocation: GeoLocation;
  endLocation: GeoLocation;
  distance: number; // in meters
  currentCondition: TrafficCondition;
  historicalAverage?: TrafficCondition;
} 