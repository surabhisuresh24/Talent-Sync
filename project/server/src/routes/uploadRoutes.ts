import { Router } from "express";
import multer from "multer";
import fs from "fs";
import path, { dirname } from "path";
import { fileURLToPath } from "url";

const router = Router();

// Resolve current file directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Resolve uploads directory (absolute path)
const uploadDir =
  process.env.UPLOAD_DIR ||
  path.join(process.cwd(), "uploads");

// Ensure upload folder exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log("📁 Upload folder created:", uploadDir);
}

// Configure multer storage
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = file.originalname.split(".").pop() || "png";
    cb(null, `${unique}.${ext}`);
  },
});

const upload = multer({ storage });

// Main upload route
router.post("/", upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const port = process.env.PORT || 3000;

  // PUBLIC BASE URL (for frontend)
  const baseUrl =
    process.env.PUBLIC_UPLOAD_URL || `http://localhost:${port}`;

  // Final image URL stored in DB and used by frontend
  const url = `${baseUrl}/uploads/${req.file.filename}`;

  return res.json({ url });
});

export default router;
