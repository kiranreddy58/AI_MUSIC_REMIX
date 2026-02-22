import React, { useState, useRef, useEffect } from "react";
import { uploadAudio, generateRemix, getFullAudioUrl } from "./api";
import "./App.css";

// Visualizer Component
const AudioVisualizer = ({ audioUrl }) => {
  const canvasRef = useRef(null);
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!audioUrl || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const audio = audioRef.current;

    let audioCtx;
    let analyzer;
    let source;
    let animationId;

    const setupVisualizer = () => {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      analyzer = audioCtx.createAnalyser();
      source = audioCtx.createMediaElementSource(audio);
      source.connect(analyzer);
      analyzer.connect(audioCtx.destination);
      analyzer.fftSize = 256;

      const bufferLength = analyzer.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const draw = () => {
        animationId = requestAnimationFrame(draw);
        analyzer.getByteFrequencyData(dataArray);

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const barWidth = (canvas.width / bufferLength) * 2.5;
        let barHeight;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          barHeight = dataArray[i] / 2;
          ctx.fillStyle = `rgb(${barHeight + 100}, 102, 241)`;
          ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
          x += barWidth + 1;
        }
      };
      draw();
    };

    if (isPlaying) {
      setupVisualizer();
    }

    return () => {
      cancelAnimationFrame(animationId);
      if (audioCtx) audioCtx.close();
    };
  }, [audioUrl, isPlaying]);

  return (
    <div className="visualizer-container">
      <canvas ref={canvasRef} width="500" height="150" />
      <audio
        ref={audioRef}
        controls
        src={audioUrl}
        onPlay={() => setIsPlaying(true)}
        className="audio-player"
      />
    </div>
  );
};

function App() {
  const [step, setStep] = useState(1);
  const [file, setFile] = useState(null);
  const [filename, setFilename] = useState("");
  const [moodText, setMoodText] = useState("");
  const [intensity, setIntensity] = useState(1.0);
  const [remixUrl, setRemixUrl] = useState("");
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type.startsWith("audio/")) {
      setFile(selectedFile);
      setError("");
    } else {
      setError("Please select a valid audio file.");
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setStep(3);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await uploadAudio(formData);
      setFilename(res.filename);
      setStep(2);
    } catch (err) {
      setError("Upload failed.");
      setStep(1);
    }
  };

  const handleGenerate = async () => {
    setStep(3);
    try {
      const res = await generateRemix({ filename, mood: moodText, intensity });
      setRemixUrl(getFullAudioUrl(res.remixUrl));
      setStep(4);
    } catch (err) {
      setError("Remixing failed.");
      setStep(2);
    }
  };

  return (
    <div className="container dashboard">
      <header>
        <h1>🎵 AI <span>Music System</span> v2.0</h1>
        <p className="badge">Production-Grade Intelligence</p>
      </header>

      <main>
        {step === 1 && (
          <div className="card upload-card animate-in">
            <div className="upload-area" onClick={() => document.getElementById('fileInput').click()}>
              <div className="icon">🚀</div>
              <h3>Drop your track to begin</h3>
              <p>Real-time analysis optimized for performance</p>
              <input id="fileInput" type="file" accept="audio/*" onChange={handleFileChange} style={{ display: 'none' }} />
            </div>
            {file && <div className="file-info">Selected: {file.name}</div>}
            <button className="btn btn-primary" disabled={!file} onClick={handleUpload}>Process Track</button>
          </div>
        )}

        {step === 2 && (
          <div className="card dashboard-card animate-in">
            <div className="dashboard-header">
              <h2>Intelligent Remix Console</h2>
              <span className="live-tag">LIVE</span>
            </div>

            <div className="control-group">
              <label>AI Mood Detection (Type an emotion or activity)</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g., I'm going for a high-intensity run..."
                value={moodText}
                onChange={(e) => setMoodText(e.target.value)}
              />
            </div>

            <div className="control-group">
              <div className="label-row">
                <label>Intensity (Energy Scale)</label>
                <span>{Math.round(intensity * 100)}%</span>
              </div>
              <input
                type="range"
                min="0" max="1" step="0.1"
                value={intensity}
                onChange={(e) => setIntensity(parseFloat(e.target.value))}
                className="slider"
              />
            </div>

            <div className="dashboard-actions">
              <button className="btn btn-primary" onClick={handleGenerate}>Evolve Music Engine</button>
              <button className="btn btn-outline" onClick={() => setStep(1)}>Back</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="card loading-card animate-in">
            <div className="loader"></div>
            <h2>Intelligent Analysis in Progress...</h2>
            <p>Mapping coefficients and adjusting tempo curves</p>
          </div>
        )}

        {step === 4 && (
          <div className="card result-card animate-in">
            <h2>Real-Time Playback Ready</h2>
            <p className="subtitle">Synthesized based on your context</p>

            <AudioVisualizer audioUrl={remixUrl} />

            <div className="actions">
              <a href={remixUrl} download className="btn btn-primary">Export HQ Remix</a>
              <button className="btn btn-outline" onClick={() => setStep(2)}>Adjust Parameters</button>
            </div>
          </div>
        )}
      </main>

      <footer>
        <p>© 2026 AI Intelligent Music System • Real-Time Processing Enabled</p>
      </footer>
    </div>
  );
}

export default App;
