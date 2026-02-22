import React from "react";

export default function ProgressBar({ value = 0, status }) {
  const pct = Math.min(100, Math.max(0, Number(value || 0)));
  return (
    <div className="progress">
      <div className={`progress-fill ${status}`}
           style={{ width: `${pct}%` }} />
      <div className="progress-label">{pct}%</div>
    </div>
  );
}
