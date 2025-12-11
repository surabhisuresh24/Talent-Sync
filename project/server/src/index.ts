import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

import authRoutes from "./routes/authRoutes.js";
import cmsRoutes from "./routes/cmsRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import jobRoutes from "./routes/jobRoutes.js"; // 👈 NEW

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Resolve uploads directory (env wins, fallback to ./uploads at project root)
const UPLOAD_DIR =
  process.env.UPLOAD_DIR || join(__dirname, "..", "..", "uploads");

const app = express();
const PORT = process.env.PORT || 3000;

// --- Global middleware ---
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically
app.use("/uploads", express.static(UPLOAD_DIR));

// --- API routes ---
app.use("/api/auth", authRoutes);
app.use("/api/cms", cmsRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/jobs", jobRoutes); // 👈 jobs API

// Health check
app.get("/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", message: "Server is running" });
});

// Central error handler
app.use(
  (
    err: any,
    _req: Request,
    res: Response,
    _next: NextFunction
  ) => {
    console.error("Error:", err);
    res.status(err.status || 500).json({
      error: err.message || "Internal server error",
    });
  }
);

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});
