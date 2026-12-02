import React from 'react';
import { StorySection } from '../StoryLayout';
import stats from '../../../data/stats.json';

export default function CtfStory() {
  const ctf = stats.ctf[0];
  const cert = stats.certificates[0];

  return (
    <>
      <StorySection
        chapter="Sea of Secrets"
        num={`CTF & Cert · Updated ${stats.updated}`}
        className="story-intro"
      >
        <h1>CTF and AI certificate</h1>
        <p className="story-lede">
          Short, honest numbers from solo CTF competition and AI security training.
        </p>

        <div className="story-three story-stage">
          <div className="card">
            <span className="mono mu">CTF · {ctf.date}</span>
            <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--ac)', marginTop: '6px' }}>
              Under {ctf.rank_under}
            </div>
            <p className="story-why" style={{ marginTop: '6px' }}>
              {ctf.name} ({ctf.mode}). Total participants not recorded.
            </p>
          </div>
          <div className="card">
            <span className="mono mu">CERTIFICATE · {cert.date}</span>
            <div style={{ fontSize: '20px', fontWeight: 800, marginTop: '6px' }}>
              {cert.name}
            </div>
            <p className="story-why" style={{ marginTop: '6px' }}>
              {cert.issuer}.
            </p>
          </div>
          <div className="card">
            <span className="mono mu">DATA SNAPSHOT</span>
            <div style={{ fontSize: '20px', fontWeight: 800, marginTop: '6px' }}>
              {stats.updated}
            </div>
            <p className="story-why" style={{ marginTop: '6px' }}>
              Synced from portfolio stats.json.
            </p>
          </div>
        </div>
      </StorySection>

      <StorySection chapter="AI Security" num="Chapter 1">
        <h2>What each covered</h2>
        <div className="story-two">
          <div className="card">
            <h3>{ctf.name}</h3>
            <p className="story-why">
              HackItUp CTF (October 2026). Competed solo, solving web, cryptography, and forensics
              challenges.
            </p>
          </div>
          <div className="card">
            <h3>{cert.name}</h3>
            <p className="story-why">
              {cert.issuer} (September 2026). Focused on prompt injection taxonomy, defensive
              boundaries for LLM and agentic systems, and model red-teaming fundamentals.
            </p>
          </div>
        </div>
      </StorySection>
    </>
  );
}
