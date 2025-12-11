import { Router } from "express";
import { login, getMe } from "../controllers/authController.js";
import { authenticateToken } from "../middleware/auth.js";

const router = Router();

/**
 * Admin login (email + password from .env)
 */
router.post("/login", login);

/**
 * Get logged-in admin info
 */
router.get("/me", authenticateToken, getMe);

export default router;
