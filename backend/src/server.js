import app from "./app.js";
import { env } from "./config/env.js";
import { dbConnection } from "./lib/dbConnection.js";
import prisma from "./config/prisma.js";

async function startServer() {
  await dbConnection();

  const server = app.listen(env.PORT, () => {
    console.log(`🚀 Outily API running on http://localhost:${env.PORT}/api/v1`);
  });

  const shutdown = async (signal) => {
    console.log(`\n${signal} received. Closing server...`);
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

startServer();
