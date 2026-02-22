// backend/worker.js
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import Job from './models/Job.js';
import { fileURLToPath } from 'url';
import Replicate from 'replicate';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MONGODB_URI = process.env.MONGODB_URI;
const POLL_MS = 4000;
const REPLICATE_API_TOKEN = process.env.REPLICATE_API_TOKEN;
const REPLICATE_WHISPER_MODEL = process.env.REPLICATE_WHISPER_MODEL || 'openai/whisper';
const REPLICATE_MUSICGEN_MODEL = process.env.REPLICATE_MUSICGEN_MODEL || 'meta/musicgen';
const replicate = REPLICATE_API_TOKEN ? new Replicate({ auth: REPLICATE_API_TOKEN }) : null;

mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('Worker: MongoDB connected'))
  .catch((e) => console.error(e));

async function processJob(job) {
  try {
    console.log('Worker: processing', job._id.toString());
    job.status = 'processing';
    job.progress = 5;
    await job.save();

    const conn = mongoose.connection;
    const bucket = new mongoose.mongo.GridFSBucket(conn.db, { bucketName: 'uploads' });

    // ensure tmp folder
    const tmpDir = path.join(__dirname, 'tmp');
    if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir);

    const origPath = path.join(tmpDir, `${job._id}_orig`);
    const remixPath = path.join(tmpDir, `${job._id}_remix.mp3`);

    // download original
    await new Promise((resolve, reject) => {
      const writeStream = fs.createWriteStream(origPath);
      bucket.openDownloadStream(job.originalFileId)
        .on('error', (err) => reject(err))
        .pipe(writeStream)
        .on('finish', resolve)
        .on('error', reject);
    });

    job.progress = 30;
    await job.save();

    if (job.useAI && replicate) {
      // AI pipeline
      job.status = 'processing';
      job.progress = 40;
      await job.save();

      // 1) Transcribe using Whisper via Replicate
      const transcript = await transcribeWithReplicate(origPath);
      job.transcription = transcript;
      job.progress = 55;
      await job.save();

      // 2) Extract key lines
      const keyLines = extractKeyLines(transcript, 2);
      job.keyLines = keyLines;
      job.progress = 65;
      await job.save();

      // 3) Build prompt and generate music
      const prompt = buildMusicPrompt(job.mood, keyLines);
      job.prompt = prompt;
      await job.save();

      const aiOutputPath = path.join(tmpDir, `${job._id}_ai.mp3`);
      await generateMusicWithReplicate(prompt, aiOutputPath);

      // move aiOutputPath to remixPath for upload step below
      fs.copyFileSync(aiOutputPath, remixPath);
    } else {
      // FFmpeg filter fallback
      const filter = getFilterForMood(job.mood);
      await new Promise((resolve, reject) => {
        const args = ['-y', '-i', origPath, '-filter:a', filter, remixPath];
        const ff = spawn('ffmpeg', args);
        ff.stderr.on('data', (d) => {
          // console.log('ffmpeg:', d.toString());
        });
        ff.on('close', (code) => (code === 0 ? resolve() : reject(new Error('ffmpeg failed'))));
      });
    }

    job.progress = 70;
    await job.save();

    // upload remix to GridFS
    const uploadStream = bucket.openUploadStream(`${job._id}_remix.mp3`);
    await new Promise((resolve, reject) => {
      fs.createReadStream(remixPath)
        .pipe(uploadStream)
        .on('finish', resolve)
        .on('error', reject);
    });

    // get uploaded file id (last file in bucket with that filename)
    const files = await conn.db.collection('uploads.files').find({ filename: `${job._id}_remix.mp3` }).toArray();
    const uploadedId = files.length ? files[files.length - 1]._id : null;

    job.remixFileId = uploadedId;
    job.remixFilename = `${job._id}_remix.mp3`;
    job.status = 'completed';
    job.progress = 100;
    await job.save();

    // cleanup local files
    try { fs.unlinkSync(origPath); } catch {}

// --- AI helpers ---
async function transcribeWithReplicate(filePath) {
  if (!replicate) throw new Error('Replicate not configured');
  // Replicate expects a file input; use fs.createReadStream
  const input = { audio: fs.createReadStream(filePath) };
  const output = await replicate.run(REPLICATE_WHISPER_MODEL, { input });
  // Many Whisper implementations return { text: '...' } or a string
  if (typeof output === 'string') return output;
  if (output && output.text) return output.text;
  return JSON.stringify(output);
}

function extractKeyLines(transcript, maxLines = 2) {
  if (!transcript) return [];
  // naive splitting into sentences/lines and selecting longest/most wordy
  const parts = transcript.split(/[\n\.\!\?]+/).map(s => s.trim()).filter(Boolean);
  const ranked = parts
    .map(s => ({ s, score: s.length + (s.match(/\b\w+\b/g)?.length || 0) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, maxLines)
    .map(x => x.s);
  return ranked;
}

function buildMusicPrompt(mood, keyLines) {
  const moodPart = mood ? `Mood: ${mood}.` : '';
  const linesPart = keyLines?.length ? ` Key lyrical themes: "${keyLines.join('" / "')}".` : '';
  return `${moodPart}${linesPart} Create a concise modern track reflecting these themes, catchy hook, high quality.`.trim();
}

async function generateMusicWithReplicate(prompt, outPath) {
  if (!replicate) throw new Error('Replicate not configured');
  const input = { prompt };
  const output = await replicate.run(REPLICATE_MUSICGEN_MODEL, { input });
  // Many MusicGen implementations return a URL (or array of URLs)
  const url = Array.isArray(output) ? output[0] : (output?.audio || output?.url || output);
  if (!url || typeof url !== 'string') throw new Error('Invalid output from music model');
  await downloadToFile(url, outPath);
}

async function downloadToFile(url, outPath) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download failed: ${res.status}`);
  await new Promise((resolve, reject) => {
    const file = fs.createWriteStream(outPath);
    res.body.pipe(file);
    res.body.on('error', reject);
    file.on('finish', resolve);
    file.on('error', reject);
  });
}
    try { fs.unlinkSync(remixPath); } catch {}

    console.log('Worker: job completed', job._id.toString());
  } catch (err) {
    console.error('Worker error', err);
    job.status = 'failed';
    job.diagnostics = { error: err.message };
    await job.save();
  }
}

async function poll() {
  const job = await Job.findOne({ status: 'queued' }).sort({ createdAt: 1 });
  if (job) {
    await processJob(job);
  }
}

setInterval(poll, POLL_MS);
console.log('Worker started, polling every', POLL_MS, 'ms');

// Map moods to simple ffmpeg audio filters
function getFilterForMood(moodRaw) {
  const mood = (moodRaw || '').toLowerCase();
  // Safe, low CPU filters suitable for demo
  if (mood.includes('happy') || mood.includes('energetic') || mood.includes('party')) {
    // Slightly faster tempo, gentle highpass for brightness
    return 'atempo=1.07,highpass=f=200';
  }
  if (mood.includes('chill') || mood.includes('calm') || mood.includes('relax')) {
    // Slightly slower, soft lowpass
    return 'atempo=0.95,lowpass=f=6000';
  }
  if (mood.includes('sad') || mood.includes('melancholy')) {
    // Slower, a touch of reverb-like echo
    return 'atempo=0.9,aecho=0.8:0.9:100:0.2';
  }
  if (mood.includes('dark') || mood.includes('lofi') || mood.includes('lo-fi')) {
    // Lowpass and vinyl-ish noise reduction via bandwidth limit
    return 'alimiter=limit=0.8,lowpass=f=4500';
  }
  // default neutral slight polish
  return 'loudnorm=I=-18:TP=-1.5:LRA=11';
}
