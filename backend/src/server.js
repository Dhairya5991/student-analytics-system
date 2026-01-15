import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";

import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import healthRoutes from "./routes/health.routes.js";
import { register, httpRequestDuration } from "./metrics.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

/* =========================
   Middleware
========================= */
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || true,
    credentials: true,
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.use((req, res, next) => {
  const end = httpRequestDuration.startTimer();
  res.on("finish", () => {
    end({
      method: req.method,
      route: req.originalUrl,
      status: res.statusCode,
    });
  });
  next();
});

/* =========================
   Routes
========================= */
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/health", healthRoutes);

app.get("/metrics", async (req, res) => {
  res.set("Content-Type", register.contentType);
  res.end(await register.metrics());
});

/* =========================
   404 Handler
========================= */
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

/* =========================
   Global Error Handler
========================= */
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ message: "Internal server error" });
});

/* =========================
   Server Start
========================= */
const server = app.listen(PORT, () => {
  console.log(`🚀 Backend running on port ${PORT}`);
});

/* =========================
   Graceful Shutdown
========================= */
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

function shutdown() {
  console.log("🛑 Shutting down server...");
  server.close(() => {
    console.log("✅ Server closed gracefully");
    process.exit(0);
  });
}
