import http from "http";
import app from "./app.js";
import { env } from "./config/env.js";
import { initSocket } from "./socket.js";
import db from "./config/db.js";

const server = http.createServer(app);
initSocket(server);

const startServer = async () => {
  try {
    await db.raw("SELECT 1");
    console.log("Database connected successfully");

    server.listen(env.PORT, '0.0.0.0', () => {
      console.log(`Server running on port ${env.PORT} in ${env.NODE_ENV} mode`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();

process.on("SIGTERM", () => {
  console.log("SIGTERM received, shutting down gracefully");
  server.close(() => {
    db.destroy();
    process.exit(0);
  });
});

