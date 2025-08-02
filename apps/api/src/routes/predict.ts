import { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import axios from "axios";
import {
  PredictionRequest,
  PredictionResponse,
  ApiResponse,
  isValidGeoLocation,
} from "@zam-app/shared";

const predictionRequestSchema = z.object({
  location: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
  timestamp: z.string().datetime(),
});

export const predictRoutes: FastifyPluginAsync = async (server) => {
  server.post<{
    Body: PredictionRequest;
    Reply: ApiResponse<PredictionResponse>;
  }>(
    "/predict",
    {
      schema: {
        tags: ["predict"],
        summary: "Get traffic jam prediction for a location",
        body: {
          type: "object",
          required: ["location", "timestamp"],
          properties: {
            location: {
              type: "object",
              properties: {
                lat: { type: "number" },
                lng: { type: "number" },
              },
              required: ["lat", "lng"],
            },
            timestamp: { type: "string", format: "date-time" },
          },
        },
        response: {
          200: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              data: {
                type: "object",
                properties: {
                  prediction: {
                    type: "object",
                    properties: {
                      probability: { type: "number" },
                      confidence: { type: "number" },
                      predictedLevel: {
                        type: "string",
                        enum: ["low", "moderate", "high", "severe"],
                      },
                      predictedDelay: { type: "number" },
                    },
                  },
                  location: {
                    type: "object",
                    properties: {
                      lat: { type: "number" },
                      lng: { type: "number" },
                    },
                  },
                  timestamp: { type: "string", format: "date-time" },
                  modelVersion: { type: "string" },
                },
              },
            },
          },
          400: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              error: {
                type: "object",
                properties: {
                  code: { type: "string" },
                  message: { type: "string" },
                },
              },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        // Validate request
        const validatedData = predictionRequestSchema.parse(request.body);

        if (!isValidGeoLocation(validatedData.location)) {
          return reply.status(400).send({
            success: false,
            error: {
              code: "INVALID_LOCATION",
              message: "Invalid geographic coordinates",
            },
          });
        }

        // Forward to predictor service
        const predictorUrl =
          process.env.PREDICTOR_URL || "http://localhost:8000";
        const response = await axios.post<PredictionResponse>(
          `${predictorUrl}/predict`,
          validatedData,
          {
            timeout: 5000,
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        reply.send({
          success: true,
          data: response.data,
        });
      } catch (error) {
        if (error instanceof z.ZodError) {
          reply.status(400).send({
            success: false,
            error: {
              code: "VALIDATION_ERROR",
              message: "Invalid request data",
              details: error.errors,
            },
          });
        } else if (axios.isAxiosError(error)) {
          request.log.error(error, "Predictor service error");

          // Return mock prediction if predictor is down
          const mockPrediction: PredictionResponse = {
            prediction: {
              probability: Math.random() * 0.8 + 0.1,
              confidence: 0.75,
              predictedLevel: "moderate",
              predictedDelay: Math.floor(Math.random() * 20) + 5,
            },
            location: request.body.location,
            timestamp: new Date(),
            modelVersion: "1.0.0-mock",
          };

          reply.send({
            success: true,
            data: mockPrediction,
          });
        } else {
          throw error;
        }
      }
    }
  );
};
