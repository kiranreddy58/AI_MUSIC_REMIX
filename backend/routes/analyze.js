import express from "express";
import mongoose from "mongoose";
import Replicate from "replicate";
import Job from "../models/Job.js";
import fs from "fs";
import path from "path";
import { spawn } from "child_process";

const router = express.Router();

const REPLICATE_API_TOKEN = process.env.REPLICATE_API_TOKEN;
const REPLICATE_AUDIO_TAGGER_MODEL = process.env.REPLICATE_AUDIO_TAGGER_MODEL || "melisamusic/audio-tagging"; // example placeholder; adjust as needed
const replicate = REPLICATE_API_TOKEN ? new Replicate({ auth: REPLICATE_API_TOKEN }) : null;

// POST /api/analyze { jobId }
router.post("/", async (req, res) => {
  try {
    const { jobId } = req.body || {};
    if (!jobId) return res.status(400).json({ success: false, message: "jobId is required" });
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ success: false, message: "Job not found" });
    if (!job.originalFileId) return res.status(400).json({ success: false, message: "No original file on job" });

    const conn = mongoose.connection;
    const bucket = new mongoose.mongo.GridFSBucket(conn.db, { bucketName: "uploads" });

    // Write GridFS file to tmp
    const tmpDir = path.join(process.cwd(), "tmp");
    if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true });
    const tmpPath = path.join(tmpDir, `${job._id}_orig_for_analysis`);

    await new Promise((resolve, reject) => {
      const ws = fs.createWriteStream(tmpPath);
      bucket.openDownloadStream(job.originalFileId)
        .on("error", reject)
        .pipe(ws)
        .on("finish", resolve)
        .on("error", reject);
    });

    let analysis;
    if (replicate && REPLICATE_AUDIO_TAGGER_MODEL) {
      // Call Replicate model; many models accept a file stream or URL. We'll stream file if supported.
      try {
        const input = { audio: fs.createReadStream(tmpPath) };
        const output = await replicate.run(REPLICATE_AUDIO_TAGGER_MODEL, { input });
        analysis = normalizeTaggerOutput(output);
      } catch (e) {
        console.error("analyze: replicate tagger failed, falling back", e);
        analysis = await ffprobeHeuristic(tmpPath);
      }
    } else {
      analysis = await ffprobeHeuristic(tmpPath);
    }

    job.analysis = analysis;
    await job.save();

    // cleanup
    try { fs.unlinkSync(tmpPath); } catch {}

    return res.json({ success: true, analysis });
  } catch (e) {
    console.error("/api/analyze error", e);
    return res.status(500).json({ success: false, message: "Analyze failed", error: e?.message });
  }
});

function normalizeTaggerOutput(output) {
  // Best-effort normalization: many taggers return list of {label, score} or similar
  try {
    if (Array.isArray(output)) {
      const top = output.slice(0, 5);
      const primary = top[0]?.label || top[0]?.class || "unknown";
      const sub = top.slice(1).map(x => x.label || x.class).filter(Boolean);
      const confidence = top[0]?.score || top[0]?.confidence || null;
      return { genre: primary, subgenres: sub, confidence, raw: output };
    }
    // object with tags
    const tags = output?.tags || output?.labels || [];
    if (Array.isArray(tags) && tags.length) {
      const primary = tags[0];
      const sub = tags.slice(1);
      return { genre: primary, subgenres: sub, confidence: null, raw: output };
    }
    return { genre: "unknown", subgenres: [], confidence: null, raw: output };
  } catch {
    return { genre: "unknown", subgenres: [], confidence: null, raw: output };
  }
}

async function ffprobeHeuristic(filePath) {
  // Use ffprobe to get basic info, produce a simple heuristic genre/mood
  const info = await runFfprobe(filePath);
  const duration = Number(info?.format?.duration || 0);
  // naive: longer tracks with higher bitrate -> likely full song, classify as "pop/edm" placeholder
  const bitRate = Number(info?.format?.bit_rate || 0);
  let genre = "unknown";
  if (bitRate > 200000) genre = "pop";
  if (duration > 300 && bitRate > 160000) genre = "edm";
  return { genre, subgenres: [], confidence: null, bpm: null, key: null, raw: info };
}

async function runFfprobe(filePath) {
  return new Promise((resolve) => {
    const args = [
      "-v", "error",
      "-show_entries", "format=duration,bit_rate",
      "-of", "json",
      filePath,
    ];
    const proc = spawn("ffprobe", args);
    let out = "";
    proc.stdout.on("data", (d) => out += d.toString());
    proc.on("close", () => {
      try { resolve(JSON.parse(out)); } catch { resolve({}); }
    });
    proc.on("error", () => resolve({}));
  });
}

export default router;
