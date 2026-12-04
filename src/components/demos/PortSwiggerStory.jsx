import React from 'react';
import { useNavigate } from 'react-router-dom';
import { StorySection } from '../StoryLayout';
import site from '../../data/site.json';
import labsData from '../../data/labs.json';

const WORKFLOW_STEPS = [
  {
    num: '1',
    title: 'Notice',
    text: 'Watch where user input reaches a query, template, file path, shell, or permission check.'
  },
  {
    num: '2',
    title: 'Test',
    text: 'Send one small probe that changes behavior or timing instead of guessing blindly.'
  },
  {
    num: '3',
    title: 'Prove',
    text: 'Confirm the flaw with minimal impact, then map the exact code fix that closes it.'
  }
];

function statusVariant(status) {
  const s = status.toLowerCase();
  if (s === 'solved') return 'ok';
  if (s === 'some') return 'warn';
  if (s === 'in progress') return 'prog';
  return 'muted';
}

export default function PortSwiggerStory() {
  const navigate = useNavigate();
  const { display } = site.portswigger;
  const topics = labsData.topics;

  return (
    <div className="ps-page">
      {/* Intro: Big line + 3-step How I work a lab strip */}
      <StorySection
        chapter="Labs"
        num={`PortSwigger Web Security Academy · ${site.updatedDisplay}`}
        className="story-intro"
      >
        <h1>{display} labs solved</h1>
        <p className="story-lede">
          Hands-on web application security labs across Apprentice, Practitioner, and Expert
          tiers—each requiring a working exploit and an understanding of the fix.
        </p>

        <div className="story-stage">
          <div className="mono mu" style={{ fontSize: '12px', marginBottom: '10px' }}>
            HOW I WORK A LAB
          </div>
          <div className="ps-steps">
            {WORKFLOW_STEPS.map((step) => (
              <div key={step.title} className="card ps-step-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span className="ps-step-num">{step.num}</span>
                  <b>{step.title}</b>
                </div>
                <p className="mu" style={{ margin: '8px 0 0', fontSize: '14px' }}>
                  {step.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </StorySection>

      {/* Chapter 1: Topic Tiles Grid from src/data/labs.json */}
      <StorySection chapter="Topics" num="Chapter 1">
        <h2>Topics practiced</h2>
        <p className="mu">
          Each tile links to its vulnerability notes and interactive walkthroughs.
        </p>

        <div className="ps-grid story-stage">
          {topics.map((topic) => {
            const variant = statusVariant(topic.status);
            return (
              <a
                key={topic.name}
                href={topic.to}
                className="card ps-tile"
                onClick={(e) => {
                  e.preventDefault();
                  navigate(topic.to);
                }}
              >
                <div className="ps-tile-head">
                  <b>{topic.name}</b>
                  <span className={`ps-chip ${variant}`}>{topic.status}</span>
                </div>
                <p className="mu" style={{ margin: '8px 0 12px', fontSize: '14px' }}>
                  {topic.line}
                </p>
                <span className="ps-tile-link mono">
                  Read notes &rarr;
                </span>
              </a>
            );
          })}
        </div>
      </StorySection>
    </div>
  );
}
