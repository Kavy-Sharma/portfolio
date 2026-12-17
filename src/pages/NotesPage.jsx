import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import CategoryArt from '../assets/art';
import { useTheme } from '../context/ThemeContext';
import { getAllNotes, getCategories } from '../utils/notesLoader';
import vulnsData from '../data/vulns.json';
import { navigateWithReveal } from '../utils/transitionNavigate';
import {
  runWindowGrow,
  runWindowShrink,
  setupScrollReveals
} from '../utils/projectTransitions';

const CATEGORY_DESCRIPTIONS = {
  Access: 'Privilege escalation, IDOR boundaries, and broken access controls.',
  Injection: 'SQL injection, blind SQLi, and cross-site scripting (XSS).',
  Files: 'Path traversal and file upload security controls.',
  Auth: 'Broken authentication, session security, and CSRF.',
  Logic: 'Business logic flaws and concurrency race conditions.',
  Network: 'TCP/UDP protocols, Nmap scripting, and service enumeration.',
  Machines: 'Hands-on machine exploitation write-ups from TryHackMe and HackTheBox.'
};

export default function NotesPage() {
  const navigate = useNavigate();
  const { isDark, setMode } = useTheme();
  const [selectedCat, setSelectedCat] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredNote, setHoveredNote] = useState(null);
  const pageRef = useRef(null);
  const previousActiveElement = useRef(null);
  const busyRef = useRef(false);

  // Automatically loaded notes from content/notes/*.md
  const allNotes = useMemo(() => getAllNotes(), []);
  const categories = useMemo(() => getCategories(), []);

  // Scroll restoration or initial 120ms stagger + 900ms/48px scroll reveals
  useEffect(() => {
    let savedY = null;
    try {
      const raw = sessionStorage.getItem('restore_notes_scroll');
      if (raw !== null) {
        savedY = parseInt(raw, 10) || 0;
        sessionStorage.removeItem('restore_notes_scroll');
      }
    } catch (e) {}

    if (savedY !== null) {
      window.scrollTo(0, savedY);
      if (window.lenis) {
        window.lenis.scrollTo(savedY, { immediate: true, force: true });
      }
      return undefined;
    }

    return setupScrollReveals({
      rootEl: null,
      selector: '.notes-container .sr-sec',
      ready: true
    });
  }, []);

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
  }, []);

  const handleBack = useCallback(async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (busyRef.current) return;
    busyRef.current = true;

    let originSelector = '#home .win[data-open="notes"]';
    let targetY = 0;
    try {
      const raw = sessionStorage.getItem('vt_origin_home');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.selector) originSelector = parsed.selector;
        if (typeof parsed.scrollY === 'number') targetY = parsed.scrollY;
      }
      sessionStorage.setItem('restore_home_scroll', String(targetY));
    } catch (err) {}

    let focusTarget = null;
    try {
      await runWindowShrink({
        onSwap: () => {
          flushSync(() => {
            navigate('/');
          });
          window.scrollTo(0, targetY);
          if (window.lenis) {
            window.lenis.scrollTo(targetY, { immediate: true, force: true });
          }
        },
        getTargetRect: () => {
          const el = document.querySelector(originSelector);
          focusTarget = el || null;
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0 ? r : null;
        },
        onDone: () => {
          if (document.activeElement && document.activeElement !== document.body) {
            document.activeElement.blur?.();
          }
        }
      });
    } finally {
      busyRef.current = false;
    }
  }, [navigate]);

  // Esc key listener returns to home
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

  const handleSelectNote = async (slug, e) => {
    if (busyRef.current) return;
    busyRef.current = true;

    const currentY = window.scrollY;
    try {
      sessionStorage.setItem('vt_origin_notes', JSON.stringify({ slug, scrollY: currentY }));
    } catch (err) {}

    const rect = e?.currentTarget?.getBoundingClientRect?.() || null;

    try {
      await runWindowGrow({
        rect,
        onSwap: () => {
          flushSync(() => {
            navigate(`/notes/${slug}`);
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

  const cleanQuery = searchQuery.trim().toLowerCase();

  return (
    <div
      ref={pageRef}
      className="notes-page-wrap"
      tabIndex={-1}
      aria-label="The Vulnerability Table"
    >
      <div className="wrap">
        <Header
          isDark={isDark}
          onToggleTheme={setMode}
          onOpenRoom={(e) => navigateWithReveal(navigate, '/room', e)}
          onScrollTo={(targetId) => {
            try {
              sessionStorage.setItem('scroll_target', targetId);
            } catch {}
            navigateWithReveal(navigate, '/', null, { direction: 'back' });
          }}
        />

        <main className="notes-container">
          {/* Close button */}
          <button
            type="button"
            className="x"
            onClick={handleBack}
            aria-label="Close and return to building"
          >
            Close &#x2715;
          </button>

          {/* Header block */}
          <header className="notes-header sr-sec">
            <span className="tag">Floor 3 &middot; Field Research &middot; {allNotes.length} Topics</span>
            <h1 className="notes-title">The Vulnerability Table</h1>
            <p className="lead notes-lead">
              One short post per topic. Pick a block, read it in minutes.
            </p>
          </header>

          {/* Category Chips and Search Box */}
          <div className="chips-bar sr-sec">
            <div className="chips-group" role="tablist" aria-label="Filter by vulnerability category">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  className={`chip-btn ${selectedCat === cat ? 'on' : ''}`}
                  onClick={() => setSelectedCat(cat)}
                  aria-selected={selectedCat === cat}
                >
                  {cat !== 'All' && (
                    <CategoryArt
                      category={cat}
                      size={16}
                      animated={true}
                      style={{ marginRight: '6px' }}
                    />
                  )}
                  {cat}
                </button>
              ))}
            </div>

            <div className="search-wrap">
              <input
                type="text"
                className="srch"
                placeholder="Search topics (e.g. SQL, SUID)..."
                aria-label="Search topics"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                >
                  &#x2715;
                </button>
              )}
            </div>
          </div>

          {/* Filtered category view header */}
          {selectedCat !== 'All' && (
            <div className="cat-filter-banner" role="region" aria-label={`${selectedCat} category filter header`}>
              <div className="cat-filter-banner-art">
                <CategoryArt category={selectedCat} size={44} animated={true} />
              </div>
              <div className="cat-filter-banner-text">
                <div className="cat-filter-banner-top">
                  <span className="mono cat-filter-label">CATEGORY &middot; {selectedCat.toUpperCase()}</span>
                  <button
                    type="button"
                    className="cat-filter-clear-btn mono"
                    onClick={() => setSelectedCat('All')}
                    aria-label="Clear filter to show all categories"
                  >
                    Show all &times;
                  </button>
                </div>
                <h3 className="cat-filter-title">{selectedCat}</h3>
                <p className="cat-filter-desc">
                  {CATEGORY_DESCRIPTIONS[selectedCat] || `Field notes on ${selectedCat.toLowerCase()} vulnerabilities and test cases.`}
                </p>
              </div>
            </div>
          )}

          {/* Quick TL;DR Preview Bar */}
          <div className="vt-preview-bar" aria-live="polite">
            {hoveredNote ? (
              <>
                <span className="vt-prev-badge mono" style={{ '--c': hoveredNote.color }}>
                  {hoveredNote.number} &middot; {hoveredNote.symbol}
                </span>
                <strong className="vt-prev-title">{hoveredNote.title}:</strong>
                <span className="vt-prev-tldr">
                  {hoveredNote.tldr || `${hoveredNote.category} field note (${hoveredNote.readTime} min read)`}
                </span>
              </>
            ) : (
              <span className="vt-prev-hint mono">
                Hover or focus any tile to preview its TL;DR before opening.
              </span>
            )}
          </div>

          {/* Periodic Table Grid */}
          <div className="grid-vt sr-sec" role="region" aria-label="Vulnerability tiles grid">
            {allNotes.map((note) => {
              const matchesCat = selectedCat === 'All' || note.category === selectedCat;
              const matchesSearch =
                !cleanQuery ||
                note.title.toLowerCase().includes(cleanQuery) ||
                note.symbol.toLowerCase().includes(cleanQuery) ||
                note.category.toLowerCase().includes(cleanQuery) ||
                (note.tldr && note.tldr.toLowerCase().includes(cleanQuery));

              const isVisible = matchesCat && matchesSearch;

              return (
                <button
                  key={note.slug}
                  type="button"
                  data-slug={note.slug}
                  className={`el ${isVisible ? '' : 'off'}`}
                  style={{ '--c': note.color }}
                  onClick={(e) => handleSelectNote(note.slug, e)}
                  onMouseEnter={() => setHoveredNote(note)}
                  onMouseLeave={() => setHoveredNote(null)}
                  onFocus={() => setHoveredNote(note)}
                  aria-label={`${note.number} ${note.category}: ${note.title}`}
                  tabIndex={isVisible ? 0 : -1}
                >
                  <span className="n">{note.number} &middot; {note.category}</span>
                  <span className="s">{note.symbol}</span>
                  <span className="t">{note.title}</span>
                  <span className="vt-foot">
                    <span className="vt-time">{note.readTime}m read</span>
                    {(Boolean(vulnsData.topics?.[note.slug]) ||
                      note.slug === 'xss' ||
                      note.slug === 'sqli' ||
                      note.slug === 'path-traversal') && (
                      <span className="vt-lab-badge">LAB</span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Bottom navigation */}
          <div className="notes-footer-nav sr-sec">
            <a href="/" onClick={handleBack} className="notes-back-link">
              &larr; Back to building
            </a>
          </div>
        </main>
      </div>
    </div>
  );
}
