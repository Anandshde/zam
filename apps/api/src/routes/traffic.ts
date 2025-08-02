import { FastifyPluginAsync } from "fastify";
import { TrafficData, ApiResponse } from "@zam-app/shared";
import { trafficService } from "../services/trafficService";

export const trafficRoutes: FastifyPluginAsync = async (server) => {
  server.get<{
    Querystring: {
      lat?: number;
      lng?: number;
      radius?: number;
    };
    Reply: ApiResponse<TrafficData[]>;
  }>(
    "/traffic",
    {
      schema: {
        tags: ["traffic"],
        summary: "Get traffic data for a specific area",
        querystring: {
          type: "object",
          properties: {
            lat: { type: "number" },
            lng: { type: "number" },
            radius: { type: "number", default: 5000 },
          },
        },
        response: {
          200: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              data: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    id: { type: "string" },
                    timestamp: { type: "string", format: "date-time" },
                    location: {
                      type: "object",
                      properties: {
                        lat: { type: "number" },
                        lng: { type: "number" },
                      },
                    },
                    condition: {
                      type: "object",
                      properties: {
                        level: {
                          type: "string",
                          enum: ["low", "moderate", "high", "severe"],
                        },
                        speed: { type: "number" },
                        delay: { type: "number" },
                      },
                    },
                    source: {
                      type: "string",
                      enum: ["user", "sensor", "prediction"],
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const { lat, lng, radius = 5000 } = request.query;

        // Get traffic data from service
        const trafficData = await trafficService.getTrafficData(server.prisma, {
          lat,
          lng,
          radius,
        });

        reply.send({
          success: true,
          data: trafficData,
        });
      } catch (error) {
        request.log.error(error, "Failed to fetch traffic data");
        reply.status(500).send({
          success: false,
          error: {
            code: "TRAFFIC_FETCH_ERROR",
            message: "Failed to fetch traffic data",
          },
        });
      }
    }
  );
};
