import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import uploadRoutes from "./routes/upload.js";
import remixRoutes from "./routes/remix.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Ensure upload/remix directory exists
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// Serve remixed files as static content
app.use("/uploads", express.static(uploadDir));

app.use("/api/upload", uploadRoutes);
app.use("/api/remix", remixRoutes);

app.get("/", (req, res) => {
  res.send("🎵 AI Music Backend Running Locally (No DB)!");
});

app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
