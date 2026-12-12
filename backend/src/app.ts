import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/errorMiddleware.js";
import { i18nMiddleware } from "./middleware/i18nMiddleware.js";

import authRoutes from "./routes/auth.ts";
import userRoutes from "./routes/users.ts";
import clientRoutes from "./routes/clients.ts";
import projectRoutes from "./routes/projects.ts";
import ticketRoutes from "./routes/tickets.ts";
import invoiceRoutes from "./routes/invoices.ts";
import leadRoutes from "./routes/leads.ts";
import portfolioRoutes from "./routes/portfolio.ts";
import dashboardRoutes from "./routes/dashboard.ts";
import notificationRoutes from "./routes/notifications.ts";
import translateRoutes from "./routes/translate.ts";
import riskRoutes from "./routes/risks.ts";
import osRoutes from "./routes/os.js";
import filesRoutes from "./routes/files.js";
import accountRoutes from "./routes/account.js";
import { auditMutations } from "./middleware/auditMiddleware.js";
import newsletterRoutes from "./routes/newsletter.ts";

const app = express();

// Trust X-Forwarded-* headers from the reverse proxy (nginx)
// so express-rate-limit can safely use client IP.
app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({
  origin: true,
  credentials: true,
}));

app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
}));

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(i18nMiddleware);

// Health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// API routes
app.use(auditMutations);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/clients", clientRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/invoices", invoiceRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/portfolio", portfolioRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/translate", translateRoutes);
app.use("/api/risks", riskRoutes);
app.use("/api/newsletter", newsletterRoutes);
app.use("/api/os", osRoutes);
app.use("/api/files", filesRoutes);
app.use("/api/account", accountRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;

