import { FastifyPluginAsync } from "fastify";
import fp from "fastify-plugin";
import { ApiError } from "@zam-app/shared";

const errorHandlerPlugin: FastifyPluginAsync = async (server) => {
  server.setErrorHandler((error, request, reply) => {
    request.log.error(error);

    // Handle validation errors
    if (error.validation) {
      const apiError: ApiError = {
        code: "VALIDATION_ERROR",
        message: "Request validation failed",
        details: error.validation,
      };

      reply.status(400).send({
        success: false,
        error: apiError,
      });
      return;
    }

    // Handle Prisma errors
    if (error.name === "PrismaClientKnownRequestError") {
      const prismaError = error as any;
      let apiError: ApiError;

      switch (prismaError.code) {
        case "P2002":
          apiError = {
            code: "DUPLICATE_ENTRY",
            message: "A record with this data already exists",
          };
          break;
        case "P2025":
          apiError = {
            code: "NOT_FOUND",
            message: "Record not found",
          };
          break;
        default:
          apiError = {
            code: "DATABASE_ERROR",
            message: "A database error occurred",
          };
      }

      reply.status(400).send({
        success: false,
        error: apiError,
      });
      return;
    }

    // Handle rate limiting
    if (error.statusCode === 429) {
      const apiError: ApiError = {
        code: "RATE_LIMIT_EXCEEDED",
        message: "Too many requests, please try again later",
      };

      reply.status(429).send({
        success: false,
        error: apiError,
      });
      return;
    }

    // Default error response
    const statusCode = error.statusCode || 500;
    const apiError: ApiError = {
      code: "INTERNAL_SERVER_ERROR",
      message:
        statusCode < 500 ? error.message : "An unexpected error occurred",
    };

    if (process.env.NODE_ENV === "development") {
      apiError.stack = error.stack;
    }

    reply.status(statusCode).send({
      success: false,
      error: apiError,
    });
  });
};

export const errorHandler = fp(errorHandlerPlugin, {
  name: "error-handler",
});
