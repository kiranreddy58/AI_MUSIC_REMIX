import React from "react";
import ProgressBar from "./ProgressBar.jsx";
import { getAudioUrl } from "../api.js";

export default function StatusCard({ job }) {
  if (!job) return null;
  return (
    <div className="card">
      <h3>Job Status</h3>
      <div className="status-row">
        <span className={`badge ${job.status}`}>{job.status}</span>
        <span className="muted">{job.mood ? `Mood: ${job.mood}` : ""}</span>
      </div>
      <ProgressBar value={job.progress || 0} status={job.status} />
      {job.status === "completed" && job.remixFileId && (
        <div className="player">
          <p><strong>Generated Remix</strong></p>
          <audio controls src={getAudioUrl(job.remixFileId)} />
        </div>
      )}
      {job.status === "failed" && (
        <p className="error">{job?.diagnostics?.error || "Unknown error"}</p>
      )}
    </div>
  );
}
