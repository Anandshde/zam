import React, { createContext, useContext, ReactNode } from "react";
import axios from "axios";
import { Platform } from "react-native";
import * as Device from 'expo-device';
import {
  GeoLocation,
  Route,
  TrafficReport,
  CreateReportRequest,
  PredictionResponse,
  ApiResponse,
} from "@zam-app/shared";

interface ApiContextType {
  getRoute: (origin: GeoLocation, destination: GeoLocation) => Promise<Route>;
  getPrediction: (
    location: GeoLocation,
    timestamp: Date
  ) => Promise<PredictionResponse>;
  submitReport: (report: CreateReportRequest) => Promise<TrafficReport>;
  getTrafficData: () => Promise<any>;
  registerNotificationToken: (token: string) => Promise<void>;
}

const ApiContext = createContext<ApiContextType | undefined>(undefined);

const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000";

export const ApiProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const api = axios.create({
    baseURL: API_URL,
    timeout: 10000,
    headers: {
      "Content-Type": "application/json",
    },
  });

  const getRoute = async (
    origin: GeoLocation,
    destination: GeoLocation
  ): Promise<Route> => {
    // Mock route data for now
    // In production, this would call a real routing API
    const mockRoute: Route = {
      id: `route-${Date.now()}`,
      startLocation: origin,
      endLocation: destination,
      waypoints: [
        {
          location: origin,
          distance: 0,
          duration: 0,
        },
        {
          location: destination,
          distance: 5000,
          duration: 600,
        },
      ],
      distance: 5000,
      duration: 600,
      congestionLevel: "moderate",
      polyline: "",
    };

    return mockRoute;
  };

  const getPrediction = async (
    location: GeoLocation,
    timestamp: Date
  ): Promise<PredictionResponse> => {
    try {
      const response = await api.post<ApiResponse<PredictionResponse>>(
        "/predict",
        {
          location,
          timestamp: timestamp.toISOString(),
        }
      );

      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error(response.data.error?.message || "Prediction failed");
    } catch (error) {
      // Return mock data if API fails
      return {
        prediction: {
          probability: 0.65,
          confidence: 0.8,
          predictedLevel: "moderate",
          predictedDelay: 10,
        },
        location,
        timestamp: new Date(),
        modelVersion: "1.0.0",
      };
    }
  };

  const submitReport = async (
    report: CreateReportRequest
  ): Promise<TrafficReport> => {
    try {
      const response = await api.post<ApiResponse<TrafficReport>>(
        "/report",
        report
      );

      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error(
        response.data.error?.message || "Report submission failed"
      );
    } catch (error) {
      // Return mock data if API fails
      return {
        id: `report-${Date.now()}`,
        ...report,
        timestamp: new Date(),
        verified: false,
        upvotes: 0,
        downvotes: 0,
      };
    }
  };

  const getTrafficData = async (): Promise<any> => {
    try {
      const response = await api.get("/traffic");
      return response.data;
    } catch (error) {
      return { traffic: [] };
    }
  };

  const registerNotificationToken = async (token: string): Promise<void> => {
    try {
      await api.post("/users/notification-token", {
        token,
        platform: Platform.OS,
        deviceId: Device.osInternalBuildId,
      });
    } catch (error) {
      console.error("Failed to register notification token:", error);
    }
  };

  return (
    <ApiContext.Provider
      value={{
        getRoute,
        getPrediction,
        submitReport,
        getTrafficData,
        registerNotificationToken,
      }}
    >
      {children}
    </ApiContext.Provider>
  );
};

export const useApi = () => {
  const context = useContext(ApiContext);
  if (!context) {
    throw new Error("useApi must be used within ApiProvider");
  }
  return context;
};
