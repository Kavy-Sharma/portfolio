import React, { useEffect, useRef } from 'react';
import WorkPageLayout from './WorkPageLayout';
import StoryLayout from './StoryLayout';
import PhishSimStory from './demos/PhishSimStory';
import AegisStory from './demos/AegisStory';
import SentinelFlowStory from './demos/SentinelFlowStory';
import SafeLineStory from './demos/SafeLineStory';
import TechDefenceStory from './demos/TechDefenceStory';
import DrdoStory from './demos/DrdoStory';
import WriteupsStory from './demos/WriteupsStory';
import ThmStory from './demos/ThmStory';
import CtfStory from './demos/CtfStory';
import { prefersReducedMotion } from '../utils/projectTransitions';

export const ORDER = [
  'phish',
  'aegis',
  'sent',
  'safe',
  'writeups',
  'ps',
  'thm',
  'ctf',
  'td',
  'drdo'
];

export default function ProjectModal({
  projectId,
  isOpen,
  revealReady = true,
  onClose,
  onOpenProject,
  isDark,
  onToggleTheme
}) {
  const pageRef = useRef(null);

  // Reset scroll position on project change
  useEffect(() => {
    if (pageRef.current) {
      pageRef.current.scrollTop = 0;
    }
  }, [projectId]);

  // Content rise stagger (120ms) & scroll reveals (900ms, 48px, transform/opacity only, skip for reduced motion)
  useEffect(() => {
    if (!isOpen || !projectId) return;
    const rootEl = pageRef.current;
    if (!rootEl) return;

    const blocks = Array.from(
      rootEl.querySelectorAll('.sr-sec, .wrap > .alt, .work-sec > .alt')
    );
    if (!blocks.length) return;

    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      blocks.forEach((el) => {
        el.classList.remove('sr-wait');
        el.style.removeProperty('--sr-base');
      });
      return;
    }

    blocks.forEach((el) => {
      el.classList.add('sr-sec');
      el.classList.add('sr-wait');
      el.style.removeProperty('--sr-base');
    });

    if (!revealReady) return;

    const rootRect = rootEl.getBoundingClientRect();
    let visibleIdx = 0;
    const toObserve = [];

    blocks.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < rootRect.bottom - 16) {
        el.style.setProperty('--sr-base', `${Math.min(visibleIdx, 4) * 120}ms`);
        visibleIdx++;
      } else {
        toObserve.push(el);
      }
    });

    let rafId1 = 0;
    let rafId2 = 0;
    rafId1 = requestAnimationFrame(() => {
      rafId2 = requestAnimationFrame(() => {
        blocks.forEach((el) => {
          if (!toObserve.includes(el)) {
            el.classList.remove('sr-wait');
          }
        });
      });
    });

    const revealEl = (el) => {
      if (!el.classList.contains('sr-wait')) return;
      el.style.removeProperty('--sr-base');
      el.classList.remove('sr-wait');
    };

    const revealByPosition = () => {
      const rr = rootEl.getBoundingClientRect();
      const cutoff = rr.bottom - Math.min(80, rr.height * 0.08);
      blocks.forEach((el) => {
        if (!el.classList.contains('sr-wait')) return;
        if (el.getBoundingClientRect().top < cutoff) {
          revealEl(el);
          io.unobserve(el);
        }
      });
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealEl(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { root: rootEl, threshold: 0.02, rootMargin: '0px 0px -8% 0px' }
    );

    toObserve.forEach((el) => io.observe(el));
    rootEl.addEventListener('scroll', revealByPosition, { passive: true });

    return () => {
      cancelAnimationFrame(rafId1);
      cancelAnimationFrame(rafId2);
      rootEl.removeEventListener('scroll', revealByPosition);
      io.disconnect();
    };
  }, [isOpen, projectId, revealReady]);

  // Handle Esc key to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (isOpen && e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !projectId) return null;

  const currentIdx = ORDER.indexOf(projectId);
  const prevId = ORDER[(currentIdx - 1 + ORDER.length) % ORDER.length];
  const nextId = ORDER[(currentIdx + 1) % ORDER.length];

  const ring = (solved, total, label) => {
    const radius = 52;
    const circumference = 2 * Math.PI * radius;
    const strokeDash = (circumference * solved) / total;

    return (
      <figure key={label} style={{ margin: 0, textAlign: 'center' }}>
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
  };

  const getProjectData = (id) => {
    switch (id) {
      case 'phish':
        return {
          f: '4 · BUILD',
          t: 'PhishSim AI',
          story: true,
          initialChapter: 'PhishSim AI',
          content: <PhishSimStory isDark={isDark} />
        };

      case 'aegis':
        return {
          f: '4 · BUILD',
          t: 'AegisAgent',
          story: true,
          initialChapter: 'The agent has hands',
          content: <AegisStory isDark={isDark} scrollRef={pageRef} />
        };

      case 'sent':
        return {
          f: '4 · BUILD',
          t: 'SentinelFlow',
          story: true,
          initialChapter: 'Quiet traffic',
          content: <SentinelFlowStory />
        };

      case 'safe':
        return {
          f: '4 · BUILD',
          t: 'SafeLine lab',
          story: true,
          initialChapter: 'Why DVWA',
          content: <SafeLineStory />
        };

      case 'writeups':
        return {
          f: '3 · LEARN',
          t: 'Machine write-ups',
          story: true,
          initialChapter: 'Enumerate first',
          content: <WriteupsStory />
        };

      case 'ps':
        return {
          f: '2 · PROVE',
          t: 'PortSwigger',
          l: '105 Web Security Academy labs solved.',
          d: 'Each lab teaches the fix too.',
          n: 'Each lab is an attack that has to work.',
          content: (
            <>
              <div className="alt">
                <div>
                  <h2>105 Web Security Academy labs solved</h2>
                  <p>
                    Structured practice across Apprentice, Practitioner, and Expert tiers in PortSwigger Web Security Academy.
                  </p>
                </div>
                <div style={{ minWidth: 0 }}>
                  <div
                    className="panel rings"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-around',
                      gap: '12px',
                      flexWrap: 'wrap'
                    }}
                  >
                    {ring(31, 64, 'Apprentice')}
                    {ring(67, 175, 'Practitioner')}
                    {ring(7, 40, 'Expert')}
                  </div>
                </div>
              </div>

              <div className="alt">
                <div>
                  <h2>Real-world vulnerabilities</h2>
                  <p>
                    Each lab requires successfully exploiting a vulnerability in a simulated web application and understanding the exact architectural fix required to prevent it.
                  </p>
                </div>
                <div style={{ minWidth: 0 }}>
                  <div className="panel">
                    <ul style={{ margin: 0, paddingLeft: '18px' }}>
                      <li>SQL Injection (UNION-based, blind with conditional errors &amp; time delays)</li>
                      <li>Cross-Site Scripting (DOM, Reflected, Stored, and CSP bypasses)</li>
                      <li>Server-Side Request Forgery (SSRF) against cloud metadata endpoints</li>
                      <li>Broken Object Level Authorization (IDOR) and logic flaws</li>
                      <li>OAuth 2.0 authentication vulnerabilities and token redirection</li>
                    </ul>
                  </div>
                </div>
              </div>
            </>
          )
        };

      case 'thm':
        return {
          f: '2 · PROVE',
          t: 'TryHackMe',
          story: true,
          initialChapter: 'Profile',
          content: <ThmStory />
        };

      case 'ctf':
        return {
          f: '2 · PROVE',
          t: 'CTF and AI cert',
          story: true,
          initialChapter: 'Sea of Secrets',
          content: <CtfStory />
        };

      case 'td':
        return {
          f: '1 · WORK',
          t: 'TechDefence',
          story: true,
          initialChapter: 'Scope',
          content: <TechDefenceStory />
        };

      case 'drdo':
        return {
          f: '1 · WORK',
          t: 'DRDO',
          story: true,
          initialChapter: 'Data viewer',
          content: <DrdoStory />
        };

      default:
        return null;
    }
  };

  const project = getProjectData(projectId);
  if (!project) return null;

  const prevProject = getProjectData(prevId);
  const nextProject = getProjectData(nextId);

  const footerNav = (
    <div
      className="row sr-sec"
      style={{
        marginTop: '44px',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px'
      }}
    >
      <div className="row" style={{ gap: '8px', flexWrap: 'wrap' }}>
        {prevProject && (
          <button
            type="button"
            className="btn"
            onClick={(e) => onOpenProject && onOpenProject(prevId, e)}
            data-open={prevId}
          >
            &larr; Prev: {prevProject.t}
          </button>
        )}
        <button type="button" className="btn" onClick={onClose} data-close>
          Back to where you were
        </button>
      </div>
      {nextProject && (
        <button
          type="button"
          className="btn p"
          onClick={(e) => onOpenProject && onOpenProject(nextId, e)}
          data-open={nextId}
        >
          Next: {nextProject.t} &rarr;
        </button>
      )}
    </div>
  );

  return (
    <div
      ref={pageRef}
      className="layer"
      id="page"
      data-lenis-prevent
      style={{ overflow: 'auto' }}
    >
      {project.story ? (
        <StoryLayout
          scrollRef={pageRef}
          onClose={onClose}
          isDark={isDark}
          onToggleTheme={onToggleTheme}
          initialChapter={project.initialChapter || project.t}
          footer={footerNav}
        >
          {project.content}
        </StoryLayout>
      ) : (
        <>
          {/* Sticky Page Header */}
          <div className="phead">
            <div className="wrap">
              <button type="button" className="btn" onClick={onClose} data-close>
                &larr; Back
              </button>
              <span className="mono">Floor {project.f}</span>
              <div className="row">
                <div className="tog">
                  <button
                    type="button"
                    data-mode="light"
                    aria-pressed={!isDark}
                    onClick={(e) => onToggleTheme && onToggleTheme('light', e)}
                  >
                    Day
                  </button>
                  <button
                    type="button"
                    data-mode="dark"
                    aria-pressed={isDark}
                    onClick={(e) => onToggleTheme && onToggleTheme('dark', e)}
                  >
                    Night
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Wrap */}
          <div className="wrap" style={{ paddingBottom: '70px' }}>
            <div className="title sr-sec">
              <div>
                <h1 className="gh">{project.t}</h1>
                <p style={{ fontSize: '19px', marginTop: '10px' }}>{project.l}</p>
              </div>
              <div className="lens">
                <span className="day">{project.d}</span>
                <span className="night">{project.n}</span>
              </div>
            </div>

            {project.content}

            {footerNav}
          </div>
        </>
      )}
    </div>
  );
}
