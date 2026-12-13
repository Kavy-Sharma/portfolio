import React, { useState, useEffect, useMemo, useRef, lazy, Suspense, useCallback } from 'react';
import { flushSync } from 'react-dom';
import { useParams, useNavigate } from 'react-router-dom';
import { marked } from 'marked';
import Header from '../components/Header';
import CategoryArt from '../assets/art';
import NoteMicroDemo from '../components/NoteMicroDemo';
import WriteupTemplate from '../components/writeups/WriteupTemplate';
import VulnFrame from '../components/vulns/VulnFrame';
import NoteJumpDrawer from '../components/NoteJumpDrawer';
import vulnsData from '../data/vulns.json';
import { useTheme } from '../context/ThemeContext';
import { getNoteBySlug } from '../utils/notesLoader';
import { navigateWithReveal } from '../utils/transitionNavigate';
import {
  runWindowShrink,
  runLiftDoors,
  setupScrollReveals
} from '../utils/projectTransitions';

// Blog-style write-up components (loaded only when needed)
const WRITEUP_MAP = {
  'sql-injection': {
    component: lazy(() => import('../components/writeups/SqliWriteup')),
    initialChapter: 'The idea'
  },
  xss: {
    component: lazy(() => import('../components/writeups/XssWriteup')),
    initialChapter: 'The idea'
  }
};

function WriteupFallback() {
  return (
    <div style={{ padding: '20px 0', color: 'var(--mu)', fontSize: '14px' }}>
      Loading write-up…
    </div>
  );
}

// Configure marked
marked.setOptions({
  gfm: true,
  breaks: true
});

export default function NoteDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isDark, setMode } = useTheme();
  const note = getNoteBySlug(slug);
  const nextNote = note?.next ? getNoteBySlug(note.next) : null;

  const headerProps = {
    isDark,
    onToggleTheme: setMode,
    onOpenRoom: (e) => navigateWithReveal(navigate, '/room', e),
    onScrollTo: (targetId) => {
      try {
        sessionStorage.setItem('scroll_target', targetId);
      } catch {}
      navigateWithReveal(navigate, '/', null, { direction: 'back' });
    }
  };

  const pageRef = useRef(null);
  const barRef = useRef(null);
  const previousActiveElement = useRef(null);
  const busyRef = useRef(false);

  // Always scroll to top when opening or switching a note
  useEffect(() => {
    window.scrollTo(0, 0);
    if (window.lenis) {
      window.lenis.scrollTo(0, { immediate: true, force: true });
    }
  }, [slug]);

  // Content rise stagger (120ms) + scroll reveals (900ms, 48px)
  useEffect(() => {
    const t = setTimeout(() => {
      // Wait 1 tick for lazy writeup Suspense if already cached, otherwise setupScrollReveals handles DOM
    }, 0);
    clearTimeout(t);
    return setupScrollReveals({
      rootEl: null,
      selector: '.note-article .sr-sec',
      ready: true
    });
  }, [slug]);

  // Parse markdown content to clean HTML
  const htmlContent = useMemo(() => {
    if (!note?.content) return '';
    return marked.parse(note.content);
  }, [note?.content]);

  // Update document title and og:image
  useEffect(() => {
    if (note) {
      document.title = `${note.title} · Field Note · Kavy Sharma`;
      const ogMeta = document.querySelector('meta[property="og:image"]');
      if (ogMeta) {
        ogMeta.setAttribute('content', `/og/notes-${note.category.toLowerCase()}.png`);
      }
    }
  }, [note]);

  // Focus management
  useEffect(() => {
    previousActiveElement.current = document.activeElement;
    if (pageRef.current) {
      pageRef.current.focus({ preventScroll: true });
    }
    return () => {
      if (previousActiveElement.current && typeof previousActiveElement.current.focus === 'function') {
        try {
          previousActiveElement.current.focus({ preventScroll: true });
        } catch {}
      }
    };
  }, [slug]);

  // Instant scroll progress bar (direct scaleX, zero transition lag, tracks Lenis + native scroll)
  useEffect(() => {
    const handleScroll = () => {
      const totalH = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = totalH > 0 ? Math.min(1, Math.max(0, window.scrollY / totalH)) : 0;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${ratio})`;
        barRef.current.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    const unsubLenis = typeof window !== 'undefined' && window.lenis?.on
      ? window.lenis.on('scroll', handleScroll)
      : null;
    handleScroll();
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (typeof unsubLenis === 'function') unsubLenis();
    };
  }, [slug]);

  const handleBack = useCallback(async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (busyRef.current) return;
    busyRef.current = true;

    let originSlug = slug;
    let targetY = 0;
    try {
      const raw = sessionStorage.getItem('vt_origin_notes');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.slug) originSlug = parsed.slug;
        if (typeof parsed.scrollY === 'number') targetY = parsed.scrollY;
      }
      sessionStorage.setItem('restore_notes_scroll', String(targetY));
    } catch (err) {}

    let focusTarget = null;
    try {
      await runWindowShrink({
        onSwap: () => {
          flushSync(() => {
            navigate('/notes');
          });
          window.scrollTo(0, targetY);
          if (window.lenis) {
            window.lenis.scrollTo(targetY, { immediate: true, force: true });
          }
        },
        getTargetRect: () => {
          const el = document.querySelector(`.grid-vt button.el[data-slug="${originSlug}"]`);
          focusTarget = el || null;
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0 ? r : null;
        },
        onDone: () => {
          focusTarget?.focus({ preventScroll: true });
        }
      });
    } finally {
      busyRef.current = false;
    }
  }, [navigate, slug]);

  // Esc key listener returns to /notes
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleBack(e);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleBack]);

  const handleNext = async (nextSlug, e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (busyRef.current) return;
    busyRef.current = true;

    const targetNote = getNoteBySlug(nextSlug);
    const targetTopic = vulnsData.topics[nextSlug];
    const floorLabel = targetNote?.category || 'FIELD NOTE';
    const titleLabel = targetTopic?.title || targetNote?.title || nextSlug;

    try {
      await runLiftDoors({
        floor: floorLabel,
        title: titleLabel,
        onSwap: () => {
          flushSync(() => {
            navigate(`/notes/${nextSlug}`);
          });
          window.scrollTo(0, 0);
          if (window.lenis) {
            window.lenis.scrollTo(0, { immediate: true, force: true });
          }
        }
      });
    } finally {
      busyRef.current = false;
    }
  };

  const vulnTopic = vulnsData.topics[slug] || null;
  if (vulnTopic) {
    let resolvedNextNote = nextNote;
    if (!resolvedNextNote) {
      const idx = vulnsData.pillOrder.findIndex((p) => p.slug === slug);
      const nextPill = idx >= 0 && idx + 1 < vulnsData.pillOrder.length ? vulnsData.pillOrder[idx + 1] : null;
      if (nextPill) {
        const pubNext = getNoteBySlug(nextPill.slug);
        if (pubNext) {
          resolvedNextNote = pubNext;
        } else if (vulnsData.topics[nextPill.slug]) {
          resolvedNextNote = {
            slug: nextPill.slug,
            title: vulnsData.topics[nextPill.slug].title,
            tldr: vulnsData.topics[nextPill.slug].sub,
            category: nextPill.status,
            symbol: nextPill.label.slice(0, 2).toUpperCase(),
            color: 'var(--ac)'
          };
        }
      }
    }

    return (
      <VulnFrame
        slug={slug}
        topic={vulnTopic}
        note={note}
        headerProps={headerProps}
        isDark={isDark}
        onToggleTheme={setMode}
        onBack={handleBack}
        nextNote={resolvedNextNote}
        onNext={handleNext}
      />
    );
  }

  if (!note) {
    return (
      <div className="wrap" style={{ minHeight: '100vh', padding: '40px 0' }}>
        <Header {...headerProps} />
        <div style={{ marginTop: '40px' }}>
          <h2>Note not found</h2>
          <p className="lead">The requested field note does not exist.</p>
          <button type="button" className="cp" onClick={handleBack} style={{ marginTop: '20px' }}>
            &larr; Back to Vulnerability Table
          </button>
        </div>
      </div>
    );
  }

  const writeupEntry = WRITEUP_MAP[note.slug] || null;
  if (writeupEntry) {
    const WriteupComponent = writeupEntry.component;
    return (
      <WriteupTemplate
        slug={note.slug}
        note={note}
        initialChapter={writeupEntry.initialChapter}
        headerProps={headerProps}
        isDark={isDark}
        onToggleTheme={setMode}
        onBack={handleBack}
        nextNote={nextNote}
        onNext={handleNext}
      >
        <Suspense fallback={<WriteupFallback />}>
          <WriteupComponent />
        </Suspense>
      </WriteupTemplate>
    );
  }

  return (
    <div
      ref={pageRef}
      className="note-detail-wrap"
      tabIndex={-1}
      aria-label={`${note.title} reader`}
    >
      {/* Scroll Progress Bar at very top */}
      <div
        ref={barRef}
        className="scroll-progress-bar"
        style={{
          backgroundColor: note.color || 'var(--ac)'
        }}
        role="progressbar"
        aria-valuenow={0}
        aria-valuemin="0"
        aria-valuemax="100"
      />

      <div className="wrap">
        <Header {...headerProps} />

        <article className="note-article">
          {/* Non-overlapping top bar: category pill on left, Close button on right */}
          <div className="note-top-bar sr-sec">
            <div className="note-top-meta">
              <div className="note-reader-art-wrap">
                <CategoryArt category={note.category} size={36} animated={true} />
              </div>
              <span className="tag" style={{ borderColor: note.color }}>
                <b style={{ color: note.color, marginRight: '4px' }}>{note.symbol}</b>
                &middot; {note.category} &middot; {note.readTime} min read
              </span>
            </div>

            <button
              type="button"
              className="x note-close-btn"
              onClick={handleBack}
              aria-label="Close and return to table"
            >
              Close &#x2715;
            </button>
          </div>

          {/* Header for standard markdown notes */}
          <header className="note-reader-header sr-sec">
            <h1 className="note-reader-title">{note.title}</h1>
            <p className="lead note-tldr">{note.tldr}</p>
          </header>

          {/* Side-by-side Red / Blue Cards */}
          <div className="rb note-rb-grid sr-sec">
            <div className="r note-rb-card attacker">
              <span className="mono rb-tag red">ATTACKER LENS</span>
              <p className="rb-desc">{note.red}</p>
            </div>
            <div className="bl note-rb-card defender">
              <span className="mono rb-tag blue">DEFENDER LENS</span>
              <p className="rb-desc">{note.blue}</p>
            </div>
          </div>

          {/* Client-Side Interactive Micro-Demo (IDOR, XSS) */}
          <NoteMicroDemo slug={note.slug} />

          {/* Body Content from marked */}
          <div
            className="note-body-content markdown-body"
            dangerouslySetInnerHTML={{ __html: htmlContent }}
          />

          {/* Next note navigation card */}
          {nextNote && (
            <div className="next-post-section sr-sec">
              <span className="mono next-note-label">NEXT IN SEQUENCE</span>
              <a
                href={`/notes/${nextNote.slug}`}
                onClick={(e) => handleNext(nextNote.slug, e)}
                className="next-note-card"
                style={{ '--c': nextNote.color }}
              >
                <div className="next-symbol-box" style={{ color: nextNote.color }}>
                  {nextNote.symbol}
                </div>
                <div className="next-text-box">
                  <span className="mono next-category">{nextNote.category} &middot; {nextNote.readTime}m read</span>
                  <h4 className="next-title">{nextNote.title}</h4>
                  <p className="next-tldr">{nextNote.tldr}</p>
                </div>
                <div className="next-arrow-box">&rarr;</div>
              </a>
            </div>
          )}

          {/* Bottom back to table link */}
          <div className="note-footer-nav sr-sec">
            <a href="/notes" onClick={handleBack} className="note-back-link">
              &larr; Back to Vulnerability Table
            </a>
          </div>
        </article>
      </div>
      <NoteJumpDrawer currentSlug={note.slug} />
    </div>
  );
}
