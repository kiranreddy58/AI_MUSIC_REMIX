import mongoose from "mongoose";

const JobSchema = new mongoose.Schema({
  filename: String,
  mood: String,
  // status lifecycle: uploaded -> queued -> processing -> completed | failed
  status: { type: String, default: "uploaded" },
  progress: { type: Number, default: 0 },
  // GridFS ids
  originalFileId: { type: mongoose.Schema.Types.ObjectId, ref: "uploads.files" },
  remixFileId: { type: mongoose.Schema.Types.ObjectId, ref: "uploads.files" },
  remixFilename: { type: String },
  diagnostics: { type: Object },
  // AI pipeline fields
  useAI: { type: Boolean, default: false },
  aiProvider: { type: String, default: "replicate" },
  transcription: { type: String },
  keyLines: { type: [String], default: [] },
  prompt: { type: String },
  analysis: {
    type: Object, // { genre, subgenres, confidence, bpm, key, raw }
    default: null,
  },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Job", JobSchema);
