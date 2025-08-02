// Traffic report types
import { GeoLocation } from './traffic';

export interface TrafficReport {
  id?: string;
  userId?: string;
  location: GeoLocation;
  timestamp: Date;
  type: ReportType;
  severity: 'low' | 'moderate' | 'high' | 'severe';
  description: string;
  images?: string[];
  verified?: boolean;
  upvotes?: number;
  downvotes?: number;
}

export type ReportType = 
  | 'accident'
  | 'construction'
  | 'congestion'
  | 'road_closure'
  | 'weather'
  | 'event'
  | 'other';

export interface CreateReportRequest {
  location: GeoLocation;
  type: ReportType;
  severity: 'low' | 'moderate' | 'high' | 'severe';
  description: string;
  images?: string[];
}

export interface ReportResponse {
  report: TrafficReport;
  message: string;
  affectedRoutes?: string[];
} 