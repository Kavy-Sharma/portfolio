import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import Lenis from 'lenis';
import WorkPageLayout from './WorkPageLayout';
import StoryLayout from './StoryLayout';
import { prefersReducedMotion } from '../utils/projectTransitions';

const STORY_IMPORTERS = {
  phish: () => import('./demos/PhishSimStory'),
  aegis: () => import('./demos/AegisStory'),
  sent: () => import('./demos/SentinelFlowStory'),
  safe: () => import('./demos/SafeLineStory'),
  td: () => import('./demos/TechDefenceStory'),
  drdo: () => import('./demos/DrdoStory'),
  writeups: () => import('./demos/WriteupsStory'),
  ps: () => import('./demos/PortSwiggerStory'),
  thm: () => import('./demos/ThmStory'),
  ctf: () => import('./demos/CtfStory')
};

export function preloadProjectStory(id) {
  const load = STORY_IMPORTERS[id];
  return load ? load().catch(() => {}) : Promise.resolve();
}

const PhishSimStory = lazy(STORY_IMPORTERS.phish);
const AegisStory = lazy(STORY_IMPORTERS.aegis);
const SentinelFlowStory = lazy(STORY_IMPORTERS.sent);
const SafeLineStory = lazy(STORY_IMPORTERS.safe);
const TechDefenceStory = lazy(STORY_IMPORTERS.td);
const DrdoStory = lazy(STORY_IMPORTERS.drdo);
const WriteupsStory = lazy(STORY_IMPORTERS.writeups);
const PortSwiggerStory = lazy(STORY_IMPORTERS.ps);
const ThmStory = lazy(STORY_IMPORTERS.thm);
const CtfStory = lazy(STORY_IMPORTERS.ctf);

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
  const [storyReadyTick, setStoryReadyTick] = useState(0);

  // Preload lazy story chunk if opened directly without transition helper
  useEffect(() => {
    if (!isOpen || !projectId) return;
    let cancelled = false;
    preloadProjectStory(projectId).then(() => {
      if (!cancelled) setStoryReadyTick((t) => t + 1);
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen, projectId]);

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

    let scrollRaf = 0;
    const revealByPosition = () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        const rr = rootEl.getBoundingClientRect();
        const cutoff = rr.bottom - Math.min(80, rr.height * 0.08);
        toObserve.forEach((el) => {
          if (!el.classList.contains('sr-wait')) return;
          if (el.getBoundingClientRect().top < cutoff) {
            revealEl(el);
            io.unobserve(el);
          }
        });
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
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      rootEl.removeEventListener('scroll', revealByPosition);
      io.disconnect();
    };
  }, [isOpen, projectId, revealReady, storyReadyTick]);

  // Attach Lenis smooth scroll inside #page modal when open
  useEffect(() => {
    const el = pageRef.current;
    if (!isOpen || !el || prefersReducedMotion()) return;
    const pageLenis = new Lenis({
      wrapper: el,
      lerp: 0.11,
      wheelMultiplier: 1.1,
      smoothWheel: true,
      autoResize: true
    });
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => pageLenis.resize())
        : null;
    if (ro) {
      ro.observe(el);
      Array.from(el.children).forEach((child) => ro.observe(child));
    }
    let rafId = 0;
    const raf = (time) => {
      pageLenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      pageLenis.destroy();
    };
  }, [isOpen, projectId]);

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
          story: true,
          initialChapter: 'Labs',
          content: <PortSwiggerStory />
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
    <div className="story-foot-nav sr-sec">
      <div className="story-foot-cards">
        {prevProject && (
          <button
            type="button"
            className="story-next-card prev"
            onClick={(e) => onOpenProject && onOpenProject(prevId, e)}
            data-open={prevId}
          >
            <span className="mono story-next-kicker">&larr; PREV &middot; {prevProject.f}</span>
            <b>{prevProject.t}</b>
          </button>
        )}

        <button type="button" className="btn" onClick={onClose} data-close>
          Back to where you were
        </button>

        {nextProject && (
          <button
            type="button"
            className="story-next-card next"
            onClick={(e) => onOpenProject && onOpenProject(nextId, e)}
            data-open={nextId}
          >
            <span className="mono story-next-kicker">NEXT &middot; {nextProject.f} &rarr;</span>
            <b>{nextProject.t}</b>
          </button>
        )}
      </div>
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
          <Suspense fallback={null}>{project.content}</Suspense>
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
