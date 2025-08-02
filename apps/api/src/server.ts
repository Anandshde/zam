import Fastify, { FastifyInstance } from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";

import { healthRoutes } from "./routes/health";
import { reportRoutes } from "./routes/report";
import { trafficRoutes } from "./routes/traffic";
import { predictRoutes } from "./routes/predict";
import { notifyRoutes } from "./routes/notify";
import { errorHandler } from "./plugins/errorHandler";
import { prismaPlugin } from "./plugins/prisma";

export async function buildServer(): Promise<FastifyInstance> {
  const server = Fastify({
    logger: {
      level: process.env.LOG_LEVEL || "info",
      transport:
        process.env.NODE_ENV === "development"
          ? { target: "pino-pretty" }
          : undefined,
    },
  });

  // Register plugins
  await server.register(cors, {
    origin: process.env.CORS_ORIGIN || true,
    credentials: true,
  });

  await server.register(helmet, {
    contentSecurityPolicy:
      process.env.NODE_ENV === "production" ? undefined : false,
  });

  await server.register(swagger, {
    openapi: {
      info: {
        title: "ZAM API",
        description: "Traffic prediction and route optimization API",
        version: "1.0.0",
      },
      servers: [
        {
          url: process.env.API_URL || "http://localhost:3000",
        },
      ],
      tags: [
        { name: "health", description: "Health check endpoints" },
        { name: "report", description: "Traffic report endpoints" },
        { name: "traffic", description: "Traffic data endpoints" },
        { name: "predict", description: "ML prediction endpoints" },
        { name: "notification", description: "Push notification endpoints" },
      ],
    },
  });

  await server.register(swaggerUi, {
    routePrefix: "/documentation",
    uiConfig: {
      docExpansion: "list",
      deepLinking: false,
    },
  });

  // Custom plugins
  await server.register(errorHandler);
  await server.register(prismaPlugin);

  // Register routes
  await server.register(healthRoutes, { prefix: "/" });
  await server.register(reportRoutes, { prefix: "/" });
  await server.register(trafficRoutes, { prefix: "/" });
  await server.register(predictRoutes, { prefix: "/" });
  await server.register(notifyRoutes, { prefix: "/" });

  // Add hooks
  server.addHook("onRequest", async (request, reply) => {
    request.log.info(
      { url: request.url, method: request.method },
      "incoming request"
    );
  });

  server.addHook("onResponse", async (request, reply) => {
    request.log.info(
      {
        url: request.url,
        method: request.method,
        statusCode: reply.statusCode,
        responseTime: reply.getResponseTime(),
      },
      "request completed"
    );
  });

  return server;
}
