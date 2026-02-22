import React from "react";

export default function UploadCard({ onUpload, onFileChange, loading }) {
  return (
    <div className="card">
      <h3>Upload Your Audio</h3>
      <p className="muted">Supported: mp3, wav, m4a, aac</p>
      <div className="row">
        <input
          className="file-input"
          type="file"
          accept="audio/*"
          onChange={(e) => onFileChange(e.target.files[0])}
        />
        <button className="btn primary" onClick={onUpload} disabled={loading}>
          {loading ? "Uploading…" : "Upload"}
        </button>
      </div>
    </div>
  );
}
