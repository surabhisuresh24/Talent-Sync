// server/src/routes/jobRoutes.ts
import { Router } from "express";
import { applyForJob } from "../controllers/jobsController.js";

const router = Router();

// Public endpoint for job application
router.post("/apply", applyForJob);

export default router;
