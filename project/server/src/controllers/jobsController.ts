// server/src/controllers/jobsController.ts
import type { Request, Response } from "express";
import axios from "axios";

const JOB_API_URL = process.env.JOB_API_URL ?? "";
const JOB_API_KEY = process.env.JOB_API_KEY ?? "";

export const applyForJob = async (req: Request, res: Response) => {
  try {
    if (!JOB_API_URL) {
      return res
        .status(500)
        .json({ message: "JOB_API_URL is not configured on the server" });
    }

    // Application payload coming from frontend
    const applicationData = req.body;

    const response = await axios.post(
      JOB_API_URL,
      applicationData,
      {
        headers: {
          "Content-Type": "application/json",
          ...(JOB_API_KEY ? { "x-api-key": JOB_API_KEY } : {}),
        },
      }
    );

    // Forward the external API response back to the frontend
    res.status(response.status).json(response.data);
  } catch (err: any) {
    console.error("Job application error:", err.response?.data || err.message);
    res.status(500).json({
      message: "Failed to submit job application",
      error: err.message,
    });
  }
};
