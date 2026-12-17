import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env.js";
import prisma from "./config/prisma.js";
import { apiLimiter } from "./middlewares/rateLimit.js";
import { requestLogger } from "./middlewares/requestLogger.js";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.js";

import authRoutes from "./modules/auth/auth.routes.js";
import usersRoutes from "./modules/users/users.routes.js";
import storeRoutes from "./modules/store/store.routes.js";
import wilayasRoutes from "./modules/wilayas/wilayas.routes.js";
import overviewRoutes from "./modules/overview/overview.routes.js";
import ordersRoutes from "./modules/orders/orders.routes.js";
import shippingRoutes from "./modules/shipping/shipping.routes.js";
import productsRoutes from "./modules/products/products.routes.js";
import financeRoutes from "./modules/finance/finance.routes.js";
import customersRoutes from "./modules/customers/customers.routes.js";
import analyticsRoutes from "./modules/analytics/analytics.routes.js";
import settingsRoutes from "./modules/settings/settings.routes.js";
import uploadsRoutes from "./modules/uploads/uploads.routes.js";

const app = express();

// Trust proxy for accurate IP rate limiting behind reverse proxies
app.set("trust proxy", 1);

// Security & Parsing
app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN.split(",").map((o) => o.trim()),
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

// Root & Health Check
app.get("/", (_req, res) => {
  res.json({
    success: true,
    data: {
      service: "outily-backend",
      version: "v1",
      health: "/api/health",
    },
  });
});

app.get("/api/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      success: true,
      data: {
        status: "ok",
        service: "outily-backend",
        port: env.PORT,
        database: "connected",
      },
    });
  } catch (err) {
    console.error("[HealthCheck] DB connection error:", err?.message || err);
    res.status(503).json({
      success: false,
      error: { code: "DB_UNAVAILABLE", message: "Base de données indisponible." },
    });
  }
});

// API v1 Routes
app.use("/api/v1", apiLimiter);

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/store", storeRoutes);
app.use("/api/v1/admin/users", usersRoutes);
app.use("/api/v1/admin/wilayas", wilayasRoutes);
app.use("/api/v1/admin/overview", overviewRoutes);
app.use("/api/v1/admin/orders", ordersRoutes);
app.use("/api/v1/admin/shipping", shippingRoutes);
app.use("/api/v1/admin/products", productsRoutes);
app.use("/api/v1/admin/finance", financeRoutes);
app.use("/api/v1/admin/customers", customersRoutes);
app.use("/api/v1/admin/analytics", analyticsRoutes);
app.use("/api/v1/admin/settings", settingsRoutes);
app.use("/api/v1/admin/uploads", uploadsRoutes);

// 404 & Global Error Handler
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
