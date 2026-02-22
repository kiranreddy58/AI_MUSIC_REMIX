import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { processRemix } from "../remixProcessor.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const router = express.Router();

// Remix processing route
router.post("/", async (req, res) => {
  const { filename, mood } = req.body;

  if (!filename) {
    return res.status(400).json({ success: false, message: "Filename is required" });
  }

  const uploadsDir = path.join(__dirname, "../uploads");
  const inputPath = path.join(uploadsDir, filename);

  if (!fs.existsSync(inputPath)) {
    return res.status(404).json({ success: false, message: "Original file not found" });
  }

  try {
    const remixedPath = await processRemix(inputPath, mood, uploadsDir);
    const remixedFilename = path.basename(remixedPath);

    // Send the response with the link to the remixed file
    res.json({
      success: true,
      message: "Remix generated successfully",
      remixUrl: `/uploads/${remixedFilename}`,
      remixedFilename: remixedFilename
    });

    // Cleanup: In a real app, you might want a more sophisticated cleanup.
    // Here we'll delete the original file after processing.
    // The remixed file is left for the user to download/play, 
    // but we should eventually clear that too.
    setTimeout(() => {
      try {
        if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath);
        // Optionally delete the remixed file after a longer delay (e.g., 5 mins)
        // setTimeout(() => { if (fs.existsSync(remixedPath)) fs.unlinkSync(remixedPath); }, 300000);
      } catch (e) {
        console.error("Cleanup error:", e);
      }
    }, 1000);

  } catch (error) {
    console.error("Remix processing error:", error);
    res.status(500).json({ success: false, message: "Processing failed", error: error.message });
  }
});

export default router;
