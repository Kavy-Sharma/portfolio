import React from 'react';
import { StorySection } from '../StoryLayout';
import site from '../../data/site.json';

export default function CtfStory() {
  const { ctf } = site;

  return (
    <>
      <StorySection
        chapter="Sea of Secrets"
        num={`CTF & Cert · ${site.updatedDisplay}`}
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
              Under {ctf.rankUnder}
            </div>
            <p className="story-why" style={{ marginTop: '6px' }}>
              {ctf.name} ({ctf.mode}). Total participants not recorded.
            </p>
          </div>
          <div className="card">
            <span className="mono mu">CERTIFICATE · {ctf.certDate}</span>
            <div style={{ fontSize: '20px', fontWeight: 800, marginTop: '6px' }}>
              {ctf.certName}
            </div>
            <p className="story-why" style={{ marginTop: '6px' }}>
              {ctf.certIssuer}.
            </p>
          </div>
          <div className="card">
            <span className="mono mu">STATUS</span>
            <div style={{ fontSize: '20px', fontWeight: 800, marginTop: '6px' }}>
              {site.updatedDisplay}
            </div>
            <p className="story-why" style={{ marginTop: '6px' }}>
              Verified solo result and certificate.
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
            <h3>{ctf.certName}</h3>
            <p className="story-why">
              {ctf.certIssuer} (September 2026). Focused on prompt injection taxonomy, defensive
              boundaries for LLM and agentic systems, and model red-teaming fundamentals.
            </p>
          </div>
        </div>
      </StorySection>
    </>
  );
}
