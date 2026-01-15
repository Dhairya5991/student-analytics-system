import express from "express";
import pool from "../db.js";

const router = express.Router();

router.get("/", async (_, res) => {
  try {
    // Simple DB connectivity check
    await pool.query("SELECT 1");

    res.json({
      status: "UP",
      service: "student-analytics-backend",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  } catch (err) {
    res.status(503).json({
      status: "DOWN",
      service: "student-analytics-backend",
      error: "Database unavailable",
    });
  }
});

export default router;
