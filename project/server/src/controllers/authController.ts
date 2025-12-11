import { Request, Response } from "express";
import jwt, { Secret, SignOptions } from "jsonwebtoken";
import { AuthRequest } from "../middleware/auth.js";

// Single admin credentials from environment
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "admin@example.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "Admin@123";

// JWT config
const JWT_SECRET: Secret =
  process.env.JWT_SECRET ?? "change-this-secret";

const JWT_EXPIRES_IN: SignOptions["expiresIn"] =
  (process.env.JWT_EXPIRES_IN as SignOptions["expiresIn"]) ?? "7d";

/**
 * Registration is disabled in this setup.
 * We only allow login with the admin credentials from .env
 */
export const register = async (req: Request, res: Response) => {
  return res.status(403).json({
    error: "Registration is disabled. Use the configured admin credentials.",
  });
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body as {
      email: string;
      password: string;
    };

    // Compare with env-based admin credentials
    if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // In this setup, we just use a fixed admin user
    const user = {
      id: "admin",
      email: ADMIN_EMAIL,
      role: "admin" as const,
    };

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.json({
      user,
      token,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Login failed" });
  }
};

export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    // req.user is set by your auth middleware from JWT payload
    res.json({ user: req.user });
  } catch (error) {
    console.error("Get me error:", error);
    res.status(500).json({ error: "Failed to get user" });
  }
};
