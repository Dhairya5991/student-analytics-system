import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../db.js";
import { accessToken, refreshToken } from "../utils/token.js";

const router = express.Router();

/* =========================
   LOGIN
========================= */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const { rows } = await pool.query(
      "SELECT * FROM users WHERE email=$1",
      [email]
    );

    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const at = accessToken({ id: user.id, role: user.role });
    const rt = refreshToken({ id: user.id });

    // Store refresh token (rotation base)
    await pool.query(
      "UPDATE users SET refresh_token=$1 WHERE id=$2",
      [rt, user.id]
    );

    res
      .cookie("refreshToken", rt, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      })
      .json({
        accessToken: at,
        role: user.role,
      });
  } catch (err) {
    res.status(500).json({ message: "Login failed" });
  }
});

/* =========================
   REFRESH TOKEN (ROTATION)
========================= */
router.post("/refresh", async (req, res) => {
  try {
    const rt = req.cookies.refreshToken;
    if (!rt) return res.sendStatus(401);

    const decoded = jwt.verify(rt, process.env.JWT_REFRESH_SECRET);

    const { rows } = await pool.query(
      "SELECT * FROM users WHERE id=$1 AND refresh_token=$2",
      [decoded.id, rt]
    );

    const user = rows[0];
    if (!user) return res.sendStatus(403);

    // Rotate refresh token
    const newRt = refreshToken({ id: user.id });
    const newAt = accessToken({ id: user.id, role: user.role });

    await pool.query(
      "UPDATE users SET refresh_token=$1 WHERE id=$2",
      [newRt, user.id]
    );

    res
      .cookie("refreshToken", newRt, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      })
      .json({ accessToken: newAt });
  } catch (err) {
    return res.sendStatus(403);
  }
});

/* =========================
   LOGOUT (TOKEN REVOCATION)
========================= */
router.post("/logout", async (req, res) => {
  try {
    const rt = req.cookies.refreshToken;

    if (rt) {
      await pool.query(
        "UPDATE users SET refresh_token=NULL WHERE refresh_token=$1",
        [rt]
      );
    }

    res.clearCookie("refreshToken", {
      httpOnly: true,
      sameSite: "strict",
    });

    res.sendStatus(204);
  } catch (err) {
    res.status(500).json({ message: "Logout failed" });
  }
});

export default router;
