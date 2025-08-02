import { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import {
  CreateReportRequest,
  TrafficReport,
  ApiResponse,
  isValidGeoLocation,
  sanitizeString,
} from "@zam-app/shared";
import { reportService } from "../services/reportService";
import { getNotificationService } from "../services/notificationService";

const createReportSchema = z.object({
  location: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
  type: z.enum([
    "accident",
    "construction",
    "congestion",
    "road_closure",
    "weather",
    "event",
    "other",
  ]),
  severity: z.enum(["low", "moderate", "high", "severe"]),
  description: z.string().min(10).max(500),
  images: z.array(z.string()).optional(),
});

export const reportRoutes: FastifyPluginAsync = async (server) => {
  const notificationService = getNotificationService(server.prisma);

  server.post<{
    Body: CreateReportRequest;
    Reply: ApiResponse<TrafficReport>;
  }>(
    "/report",
    {
      schema: {
        tags: ["report"],
        summary: "Submit a traffic report",
        body: {
          type: "object",
          required: ["location", "type", "severity", "description"],
          properties: {
            location: {
              type: "object",
              properties: {
                lat: { type: "number" },
                lng: { type: "number" },
              },
              required: ["lat", "lng"],
            },
            type: {
              type: "string",
              enum: [
                "accident",
                "construction",
                "congestion",
                "road_closure",
                "weather",
                "event",
                "other",
              ],
            },
            severity: {
              type: "string",
              enum: ["low", "moderate", "high", "severe"],
            },
            description: { type: "string" },
            images: {
              type: "array",
              items: { type: "string" },
            },
          },
        },
        response: {
          200: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              data: { $ref: "#/components/schemas/TrafficReport" },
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
        // Validate request body
        const validatedData = createReportSchema.parse(request.body);

        // Additional validation
        if (!isValidGeoLocation(validatedData.location)) {
          return reply.status(400).send({
            success: false,
            error: {
              code: "INVALID_LOCATION",
              message: "Invalid geographic coordinates",
            },
          });
        }

        // Sanitize description
        const sanitizedDescription = sanitizeString(validatedData.description);

        // Create report
        const report = await reportService.create(server.prisma, {
          ...validatedData,
          description: sanitizedDescription,
        });

        // Send traffic alert notification for high/severe reports
        if (validatedData.severity === "high" || validatedData.severity === "severe") {
          try {
            await notificationService.sendTrafficAlert(
              validatedData.location,
              validatedData.severity,
              sanitizedDescription,
              5000 // 5km radius
            );
            request.log.info(
              { 
                reportId: report.id, 
                severity: validatedData.severity,
                location: validatedData.location 
              },
              "Traffic alert notification sent"
            );
          } catch (error) {
            // Don't fail the request if notification fails
            request.log.error(error, "Failed to send traffic alert notification");
          }
        }

        reply.send({
          success: true,
          data: report,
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
        } else {
          throw error;
        }
      }
    }
  );
};
