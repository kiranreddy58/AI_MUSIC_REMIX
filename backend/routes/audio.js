import express from "express";
import mongoose from "mongoose";

const router = express.Router();

// GET /api/audio/:fileId - stream file from GridFS
router.get("/:fileId", async (req, res) => {
  try {
    const { fileId } = req.params;
    const conn = mongoose.connection;
    const bucket = new mongoose.mongo.GridFSBucket(conn.db, { bucketName: "uploads" });

    const objectId = new mongoose.Types.ObjectId(fileId);

    res.set("Content-Type", "audio/mpeg");
    const download = bucket.openDownloadStream(objectId);
    download.on("error", (err) => {
      console.error("audio stream error", err);
      if (!res.headersSent) res.status(404).json({ success: false, message: "File not found" });
    });
    download.pipe(res);
  } catch (e) {
    console.error("audio route error", e);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

export default router;
