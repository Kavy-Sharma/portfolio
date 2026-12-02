import React from 'react';
import { StorySection } from '../StoryLayout';
import stats from '../../../data/stats.json';

export default function ThmStory() {
  const { top_percent: topPercent, profile_url: profileUrl } = stats.tryhackme;

  return (
    <>
      <StorySection
        chapter="Profile"
        num={`TryHackMe · Updated ${stats.updated}`}
        className="story-intro"
      >
        <h1>TryHackMe</h1>
        <p className="story-lede">
          Hands-on rooms and machines across offensive testing and defense fundamentals.
        </p>

        <div className="story-three story-stage">
          <div className="card">
            <span className="mono mu">RANK</span>
            <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--ac)', marginTop: '6px' }}>
              Top {topPercent}%
            </div>
            <p className="story-why" style={{ marginTop: '6px' }}>
              Snapshot from stats ({stats.updated}).
            </p>
          </div>
          <div className="card">
            <span className="mono mu">CONSISTENCY</span>
            <div style={{ fontSize: '28px', fontWeight: 800, marginTop: '6px' }}>
              68 days
            </div>
            <p className="story-why" style={{ marginTop: '6px' }}>
              Longest streak · Silver league.
            </p>
          </div>
          <div className="card">
            <span className="mono mu">VERIFY</span>
            <div style={{ marginTop: '12px' }}>
              <a
                className="btn p"
                href={profileUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open profile &rarr;
              </a>
            </div>
          </div>
        </div>
      </StorySection>

      <StorySection chapter="Focus areas" num="Chapter 1">
        <h2>Rooms and machines</h2>
        <div className="story-two">
          <div className="card">
            <h3>Foundations &amp; Web</h3>
            <p className="story-why">
              Pre Security and Web Fundamentals learning paths alongside regular web challenges.
            </p>
          </div>
          <div className="card">
            <h3>Network &amp; Privilege Escalation</h3>
            <p className="story-why">
              Network enumeration, exploitation rooms, and Linux and Windows privilege escalation
              vectors.
            </p>
          </div>
        </div>
      </StorySection>
    </>
  );
}
