import React from "react";

const presets = ["Happy", "Chill", "Sad", "Energetic", "Dark", "LoFi"];

export default function MoodSelector({ mood, setMood, useAI = true, setUseAI, disabled, onSubmit }) {
  return (
    <div className="card">
      <h3>Select Mood</h3>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div className="muted">Choose a preset or type your own</div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input
            type="checkbox"
            checked={!!useAI}
            onChange={(e) => setUseAI && setUseAI(e.target.checked)}
            disabled={disabled}
          />
          <span>Use AI Remix</span>
        </label>
      </div>
      <div className="chips">
        {presets.map((m) => (
          <button
            key={m}
            className={`chip ${mood.toLowerCase() === m.toLowerCase() ? "chip-active" : ""}`}
            onClick={() => setMood(m)}
            type="button"
            disabled={disabled}
          >
            {m}
          </button>
        ))}
      </div>
      <div className="row">
        <input
          className="text-input"
          type="text"
          value={mood}
          onChange={(e) => setMood(e.target.value)}
          placeholder="Or type a custom mood..."
          disabled={disabled}
        />
        <button className="btn success" onClick={onSubmit} disabled={disabled}>
          Generate Remix
        </button>
      </div>
    </div>
  );
}
