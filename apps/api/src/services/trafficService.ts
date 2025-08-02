import { PrismaClient } from "@prisma/client";
import { TrafficData, GeoLocation } from "@zam-app/shared";
import axios from "axios";

interface TrafficQuery {
  lat?: number;
  lng?: number;
  radius?: number;
}

export const trafficService = {
  async getTrafficData(
    prisma: PrismaClient,
    query: TrafficQuery
  ): Promise<TrafficData[]> {
    const { lat, lng, radius = 5000 } = query;

    // In a real app, this would fetch from Google Maps Traffic API or similar
    // For now, return mock data
    const mockTrafficData: TrafficData[] = [];

    if (lat && lng) {
      // Generate some mock traffic data around the requested location
      for (let i = 0; i < 10; i++) {
        const offsetLat = (Math.random() - 0.5) * 0.01;
        const offsetLng = (Math.random() - 0.5) * 0.01;
        const levels = ["low", "moderate", "high", "severe"] as const;

        mockTrafficData.push({
          id: `traffic-${Date.now()}-${i}`,
          timestamp: new Date(),
          location: {
            lat: lat + offsetLat,
            lng: lng + offsetLng,
          },
          condition: {
            level: levels[Math.floor(Math.random() * levels.length)],
            speed: Math.floor(Math.random() * 60) + 20,
            delay: Math.floor(Math.random() * 30),
          },
          source: "sensor",
        });
      }
    }

    return mockTrafficData;
  },

  async getGoogleMapsTraffic(
    location: GeoLocation,
    radius: number
  ): Promise<any> {
    // This would integrate with Google Maps Roads API
    // Requires API key and proper setup
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;

    if (!apiKey) {
      return null;
    }

    try {
      const response = await axios.get(
        "https://roads.googleapis.com/v1/nearestRoads",
        {
          params: {
            points: `${location.lat},${location.lng}`,
            key: apiKey,
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error("Google Maps API error:", error);
      return null;
    }
  },

  async getHistoricalData(
    prisma: PrismaClient,
    location: GeoLocation,
    timeRange: { start: Date; end: Date }
  ): Promise<TrafficData[]> {
    // Would fetch historical traffic data from database
    return [];
  },

  async aggregateTrafficData(data: TrafficData[]): Promise<{
    averageSpeed: number;
    averageDelay: number;
    congestionLevel: "low" | "moderate" | "high" | "severe";
  }> {
    if (data.length === 0) {
      return {
        averageSpeed: 60,
        averageDelay: 0,
        congestionLevel: "low",
      };
    }

    const totalSpeed = data.reduce(
      (sum, item) => sum + item.condition.speed,
      0
    );
    const totalDelay = data.reduce(
      (sum, item) => sum + item.condition.delay,
      0
    );

    const averageSpeed = totalSpeed / data.length;
    const averageDelay = totalDelay / data.length;

    let congestionLevel: "low" | "moderate" | "high" | "severe";
    if (averageSpeed > 50) {
      congestionLevel = "low";
    } else if (averageSpeed > 30) {
      congestionLevel = "moderate";
    } else if (averageSpeed > 15) {
      congestionLevel = "high";
    } else {
      congestionLevel = "severe";
    }

    return {
      averageSpeed,
      averageDelay,
      congestionLevel,
    };
  },
};
