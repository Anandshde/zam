// Route and navigation types
import { GeoLocation, TrafficCondition } from './traffic';

export interface Route {
  id: string;
  name?: string;
  startLocation: GeoLocation;
  endLocation: GeoLocation;
  waypoints: RouteWaypoint[];
  distance: number; // in meters
  duration: number; // in seconds
  trafficDuration?: number; // duration with traffic in seconds
  polyline: string; // encoded polyline
  congestionLevel: 'low' | 'moderate' | 'high' | 'severe';
  alternativeRoutes?: Route[];
}

export interface RouteWaypoint {
  location: GeoLocation;
  instruction?: string;
  distance: number; // distance to next waypoint in meters
  duration: number; // time to next waypoint in seconds
  trafficCondition?: TrafficCondition;
}

export interface RouteRequest {
  origin: GeoLocation;
  destination: GeoLocation;
  waypoints?: GeoLocation[];
  mode: 'driving' | 'walking' | 'transit' | 'cycling';
  avoid?: ('tolls' | 'highways' | 'ferries')[];
  departureTime?: Date;
  alternatives?: boolean;
}

export interface RoutePrediction {
  route: Route;
  predictedConditions: RouteSegmentPrediction[];
  recommendedDepartureTime?: Date;
  estimatedArrivalTime: Date;
}

export interface RouteSegmentPrediction {
  segmentIndex: number;
  predictedCondition: TrafficCondition;
  confidence: number;
} 