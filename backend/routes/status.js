import express from "express";
import Job from "../models/Job.js";

const router = express.Router();

// GET /api/status/:jobId => returns job state
router.get("/:jobId", async (req, res) => {
  try {
    const { jobId } = req.params;
    const job = await Job.findById(jobId).lean();
    if (!job) return res.status(404).json({ success: false, message: "Job not found" });
    res.json({ success: true, job });
  } catch (e) {
    console.error("status route error", e);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

export default router;
