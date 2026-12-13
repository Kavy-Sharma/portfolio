import React, { useState } from 'react';

export default function StoryBrief({ problem, architecture, proof, copyText }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const text =
      copyText ||
      `Problem: ${problem}\nArchitecture: ${architecture}\nVerified Proof: ${proof}`;
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <div className="story-brief story-stage" role="region" aria-label="10-second summary">
      <div className="story-brief-head">
        <span className="mono story-brief-kicker">10-SECOND BRIEF</span>
        <button
          type="button"
          className="story-brief-copy mono"
          onClick={handleCopy}
        >
          {copied ? 'Copied 30s brief ✓' : 'Copy 30s brief'}
        </button>
      </div>
      <div className="story-brief-grid">
        <div>
          <span className="mono story-brief-label">PROBLEM</span>
          <p>{problem}</p>
        </div>
        <div>
          <span className="mono story-brief-label">ARCHITECTURE</span>
          <p>{architecture}</p>
        </div>
        <div>
          <span className="mono story-brief-label">VERIFIED PROOF</span>
          <p>{proof}</p>
        </div>
      </div>
    </div>
  );
}
