import "dotenv/config";
import cluster from "cluster";
import os from "os";
import createApp from "./app";
// import _sequelize, { testConnection } from "./config/database";
import redis from "./services/redis.service";
import { testConnection } from "./config/database";

const PORT = process.env.PORT || 8000;
const numCPUs = os.cpus().length; // 8

const startWorker = async (): Promise<void> => {
  try {
    // Test database connection (each worker gets its own connection)
    await testConnection();
    console.log(`✅ Worker ${process.pid} — Database connection established.`);

    // Test Redis connection (before starting the server add redis env variables in .env file)
    // await redis.isReady();

    // // Sync database (use with caution in production)
    // // In production, use migrations instead
    // if (process.env.NODE_ENV === "development") {
    //   const { syncModels } = await import("./models");
    //   await syncModels(false);
    //   console.log("✅ Database synced successfully.");
    // }

    const app = createApp();

    app.listen(PORT, () => {
      console.log(`🚀 Worker ${process.pid} listening on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error(`❌ Worker ${process.pid} failed to start:`, error);
    process.exit(1);
  }
};

if (cluster.isPrimary) {
  console.log(`🧠 Primary ${process.pid} starting ${numCPUs} workers...`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🔗 API Base URL: http://localhost:${PORT}/api`);

  // Fork workers
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }

  // Restart worker if it dies
  cluster.on("exit", (worker, code, signal) => {
    console.log(`💀 Worker ${worker.process.pid} died (code: ${code}, signal: ${signal}). Restarting...`);
    cluster.fork();
  });
} else {
  // Workers run the actual server
  startWorker();
}

// Handle uncaught exceptions
process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
  process.exit(1);
});
