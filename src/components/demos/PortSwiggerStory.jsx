import React from 'react';
import { StorySection } from '../StoryLayout';
import stats from '../../../data/stats.json';

function Ring({ solved, total, label }) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDash = (circumference * solved) / total;

  return (
    <figure style={{ margin: 0, textAlign: 'center' }}>
      <svg
        width="140"
        height="140"
        viewBox="0 0 140 140"
        role="img"
        aria-label={`${solved} of ${total} ${label}`}
      >
        <circle cx="70" cy="70" r={radius} fill="none" stroke="var(--ln)" strokeWidth="14" />
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke="var(--ac)"
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={`${strokeDash} ${circumference}`}
          transform="rotate(-90 70 70)"
        />
        <text
          x="70"
          y="77"
          textAnchor="middle"
          fontSize="24"
          fontWeight="700"
          fill="var(--ink)"
        >
          {solved}/{total}
        </text>
      </svg>
      <figcaption style={{ fontSize: '12px', marginTop: '6px', color: 'var(--mu)' }}>
        {label}
      </figcaption>
    </figure>
  );
}

export default function PortSwiggerStory() {
  const { apprentice, practitioner, expert } = stats.portswigger;
  const totalSolved = apprentice[0] + practitioner[0] + expert[0];
  const totalLabs = apprentice[1] + practitioner[1] + expert[1];

  return (
    <>
      <StorySection
        chapter="Labs"
        num={`PortSwigger · Updated ${stats.updated}`}
        className="story-intro"
      >
        <h1>{totalSolved} Web Security Academy labs solved</h1>
        <p className="story-lede">
          Structured web security practice across Apprentice, Practitioner, and Expert tiers
          ({totalSolved} of {totalLabs} labs). Each lab is an attack that has to work—and teaches
          the fix too.
        </p>

        <div
          className="panel rings story-stage"
          style={{
            display: 'flex',
            justifyContent: 'space-around',
            gap: '16px',
            flexWrap: 'wrap',
            padding: '20px'
          }}
        >
          <Ring solved={apprentice[0]} total={apprentice[1]} label="Apprentice" />
          <Ring solved={practitioner[0]} total={practitioner[1]} label="Practitioner" />
          <Ring solved={expert[0]} total={expert[1]} label="Expert" />
        </div>
      </StorySection>

      <StorySection chapter="Topics" num="Chapter 1">
        <h2>Real-world vulnerabilities</h2>
        <p className="story-why">
          Each lab requires exploiting a vulnerability in a simulated web application and
          understanding the architectural fix that prevents it.
        </p>

        <div className="story-two">
          <div className="card">
            <h3>Injection &amp; Client-Side</h3>
            <p className="story-why">
              SQL Injection (UNION-based, blind conditional errors &amp; time delays) and
              Cross-Site Scripting (DOM, Reflected, Stored, and CSP bypasses).
            </p>
          </div>
          <div className="card">
            <h3>Access, SSRF &amp; Auth</h3>
            <p className="story-why">
              Server-Side Request Forgery (SSRF) against cloud metadata endpoints, Broken Object
              Level Authorization (IDOR) and logic flaws, and OAuth 2.0 vulnerabilities.
            </p>
          </div>
        </div>
      </StorySection>
    </>
  );
}
