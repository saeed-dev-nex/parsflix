import "dotenv/config";
// Validated config: importing this first makes the process fail fast at
// boot when required env (DATABASE_URL, JWT_SECRET, production
// FRONTEND_URL) is missing, instead of failing inside user requests.
import { env, corsOrigins } from "./config/env.js";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import compression from "compression";

import errorHandler from "./middlewares/errorMiddleware.js";
import { apiRateLimiter } from "./middlewares/rateLimitMiddleware.js";
import mainRouter from "./routes/index.js";
import prisma from "./config/db.js";
import logger from "./utils/logger.js";

const app = express();
const PORT = process.env.PORT || 5001;

// Behind any reverse proxy (nginx/Cloudflare/hosting LB) Express must
// trust the forwarded headers, otherwise req.ip is the proxy for every
// visitor and all rate limiters collapse into one shared bucket.
if (process.env.TRUST_PROXY === "true" || process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

// S8: no security headers existed at all and Express advertised itself.
// helmet sets X-Content-Type-Options, X-Frame-Options (via frameguard),
// Strict-Transport-Security, Referrer-Policy, etc. CSP is disabled here
// because this is a JSON API (the HTML app is served by Next.js, which
// owns its own policy).
app.use(helmet({ contentSecurityPolicy: false }));
// S14: responses were served uncompressed with no cache/compression
// mechanism at all. gzip/deflate via compression middleware now.
app.use(compression());
app.disable("x-powered-by");

/* ---------- Middlewares ---------- */
const corsOptions = {
  // One or more frontend origins (comma-separated in FRONTEND_URL);
  // validated at boot by config/env.js.
  origin: corsOrigins.length > 1 ? corsOrigins : corsOrigins[0],
  credentials: true, // Important for cookies
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"], // Allowed methods
  allowedHeaders: ["Content-Type", "Authorization", "Accept"], // Allowed headers
  optionsSuccessStatus: 200, // For legacy browser compatibility
};
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
/* ---------- Routes ---------- */
// Liveness/readiness probe for load balancers and uptime monitors.
app.get("/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({ status: "ok", db: "ok" });
  } catch {
    res.status(503).json({ status: "error", db: "unreachable" });
  }
});
app.use("/api/v1", apiRateLimiter, mainRouter);

/* ---------- 404 for unknown routes ---------- */
// B25: unknown paths used to fall through to Express's default HTML 404
// page; the API now answers in the same JSON shape as every other error.
app.use((req, res) => {
  res.status(404).json({
    status: "fail",
    message: "مسیر درخواستی یافت نشد.",
  });
});

/* ---------- Error Handling ---------- */
app.use(errorHandler);
/* ---------- Server Start ---------- */
const server = app.listen(PORT, () => {
  logger.info(`Server is running on port ${PORT}`);
});

// Graceful shutdown: stop accepting requests, drain, then disconnect
// Prisma — previously the process was killed mid-request and the DB
// pool was never closed.
async function shutdown(signal) {
  logger.info(`${signal} received — shutting down gracefully`);
  server.close(async () => {
    try {
      await prisma.$disconnect();
    } finally {
      process.exit(0);
    }
  });
  // Do not hang forever on stuck connections.
  setTimeout(() => process.exit(1), 10000).unref();
}
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled promise rejection:", reason);
});
process.on("uncaughtException", (error) => {
  logger.error("Uncaught exception:", error);
  shutdown("uncaughtException");
});
