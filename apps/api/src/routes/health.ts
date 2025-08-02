import { FastifyPluginAsync } from "fastify";
import { HealthCheckResponse } from "@zam-app/shared";

export const healthRoutes: FastifyPluginAsync = async (server) => {
  server.get<{ Reply: HealthCheckResponse }>(
    "/health",
    {
      schema: {
        tags: ["health"],
        summary: "Health check endpoint",
        response: {
          200: {
            type: "object",
            properties: {
              status: {
                type: "string",
                enum: ["healthy", "degraded", "unhealthy"],
              },
              version: { type: "string" },
              timestamp: { type: "string", format: "date-time" },
              services: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    name: { type: "string" },
                    status: { type: "string", enum: ["up", "down"] },
                    responseTime: { type: "number" },
                  },
                },
              },
            },
          },
        },
      },
    },
    async (request, reply) => {
      const services = [];

      // Check database connection
      try {
        const startTime = Date.now();
        await server.prisma.$queryRaw`SELECT 1`;
        services.push({
          name: "database",
          status: "up" as const,
          responseTime: Date.now() - startTime,
        });
      } catch (error) {
        services.push({
          name: "database",
          status: "down" as const,
        });
      }

      // Check predictor service
      try {
        const startTime = Date.now();
        // In production, make actual health check to predictor service
        services.push({
          name: "predictor",
          status: "up" as const,
          responseTime: Date.now() - startTime,
        });
      } catch (error) {
        services.push({
          name: "predictor",
          status: "down" as const,
        });
      }

      const allServicesUp = services.every((s) => s.status === "up");
      const response: HealthCheckResponse = {
        status: allServicesUp ? "healthy" : "degraded",
        version: process.env.npm_package_version || "1.0.0",
        timestamp: new Date(),
        services,
      };

      reply.status(allServicesUp ? 200 : 503).send(response);
    }
  );
};
