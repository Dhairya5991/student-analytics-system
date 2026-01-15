import express from "express";
import auth from "../middleware/auth.middleware.js";
import rbac from "../middleware/rbac.middleware.js";
import pool from "../db.js";

const router = express.Router();

/* =========================
   CREATE STUDENT (Admin only)
========================= */
router.post(
  "/",
  auth,
  rbac("admin"),        // 👈 Admin only
  async (req, res) => {
    try {
      const { name, score } = req.body;

      if (!name || typeof score !== "number") {
        return res.status(400).json({ message: "Invalid input" });
      }

      const { rows } = await pool.query(
        "INSERT INTO students(name, score) VALUES ($1, $2) RETURNING *",
        [name, score]
      );

      res.status(201).json(rows[0]);
    } catch (err) {
      res.status(500).json({ message: "Failed to create student" });
    }
  }
);

/* =========================
   READ STUDENTS (Admin + Viewer)
========================= */
router.get(
  "/",
  auth,
  rbac(["admin", "viewer"]),   // 👈 Admin + Viewer
  async (req, res) => {
    try {
      const page = Math.max(parseInt(req.query.page) || 1, 1);
      const limit = Math.min(parseInt(req.query.limit) || 5, 50);
      const minScore = parseInt(req.query.minScore) || 0;
      const offset = (page - 1) * limit;

      const data = await pool.query(
        "SELECT * FROM students WHERE score >= $1 ORDER BY id DESC LIMIT $2 OFFSET $3",
        [minScore, limit, offset]
      );

      const total = await pool.query(
        "SELECT COUNT(*) FROM students WHERE score >= $1",
        [minScore]
      );

      res.json({
        page,
        limit,
        total: parseInt(total.rows[0].count),
        data: data.rows,
      });
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch students" });
    }
  }
);

/* =========================
   UPDATE STUDENT (Admin only)
========================= */
router.put(
  "/:id",
  auth,
  rbac("admin"),        // 👈 Admin only
  async (req, res) => {
    try {
      const { name, score } = req.body;

      const result = await pool.query(
        "UPDATE students SET name=$1, score=$2 WHERE id=$3 RETURNING *",
        [name, score, req.params.id]
      );

      if (!result.rowCount) {
        return res.status(404).json({ message: "Student not found" });
      }

      res.json(result.rows[0]);
    } catch (err) {
      res.status(500).json({ message: "Failed to update student" });
    }
  }
);

/* =========================
   DELETE STUDENT (Admin only)
========================= */
router.delete(
  "/:id",
  auth,
  rbac("admin"),        // 👈 Admin only
  async (req, res) => {
    try {
      const result = await pool.query(
        "DELETE FROM students WHERE id=$1 RETURNING id",
        [req.params.id]
      );

      if (!result.rowCount) {
        return res.status(404).json({ message: "Student not found" });
      }

      res.sendStatus(204);
    } catch (err) {
      res.status(500).json({ message: "Failed to delete student" });
    }
  }
);

export default router;
