import "dotenv/config";
import { buildServer } from "./server";
import { validateRequiredEnvVars } from "@zam-app/shared";

const start = async () => {
  try {
    // Validate environment variables
    validateRequiredEnvVars([
      "NODE_ENV",
      "PORT",
      "DATABASE_URL",
      "PREDICTOR_URL",
    ]);

    const server = await buildServer();
    const port = parseInt(process.env.PORT || "3000", 10);
    const host = process.env.HOST || "0.0.0.0";

    await server.listen({ port, host });

    console.log(`🚀 Server running at http://${host}:${port}`);
    console.log(`📚 API documentation at http://${host}:${port}/documentation`);
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
};

// Handle graceful shutdown
process.on("SIGTERM", async () => {
  console.log("SIGTERM received, shutting down gracefully...");
  process.exit(0);
});

process.on("SIGINT", async () => {
  console.log("SIGINT received, shutting down gracefully...");
  process.exit(0);
});

start();
