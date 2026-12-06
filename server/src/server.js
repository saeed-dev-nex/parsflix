import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import compression from "compression";

import errorHandler from "./middlewares/errorMiddleware.js";
import mainRouter from "./routes/index.js";

const app = express();
const PORT = process.env.PORT || 5001;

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
  // Replace with your frontend's actual origin
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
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
app.use("/api/v1", mainRouter);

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
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
