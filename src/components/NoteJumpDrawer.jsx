import React, { useState, useMemo, useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { getAllNotes } from '../utils/notesLoader';
import { runLiftDoors } from '../utils/projectTransitions';

export default function NoteJumpDrawer({ currentSlug }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');
  const busyRef = useRef(false);
  const navigate = useNavigate();

  const notes = useMemo(() => getAllNotes(), []);
  const categories = useMemo(
    () => ['All', ...Array.from(new Set(notes.map((n) => n.category)))],
    [notes]
  );

  const currentIdx = notes.findIndex((n) => n.slug === currentSlug);
  const badgeText =
    currentIdx >= 0
      ? `${String(currentIdx + 1).padStart(2, '0')}/${String(notes.length).padStart(2, '0')}`
      : `${notes.length}`;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notes.filter((n) => {
      const catOk = cat === 'All' || n.category === cat;
      const qOk =
        !q ||
        n.title.toLowerCase().includes(q) ||
        n.symbol.toLowerCase().includes(q) ||
        n.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [notes, cat, query]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    if (typeof window !== 'undefined' && window.lenis?.stop) {
      window.lenis.stop();
    }
    return () => {
      window.removeEventListener('keydown', onKey);
      if (typeof window !== 'undefined' && window.lenis?.start) {
        window.lenis.start();
      }
    };
  }, [open]);

  const handleJump = async (target) => {
    if (target.slug === currentSlug) {
      setOpen(false);
      return;
    }
    if (busyRef.current) return;
    busyRef.current = true;
    setOpen(false);

    try {
      await runLiftDoors({
        floor: `${target.category.toUpperCase()} · ${target.symbol}`,
        title: target.title,
        closeMs: 680,
        holdMs: 850,
        openMs: 680,
        onSwap: () => {
          flushSync(() => {
            navigate(`/notes/${target.slug}`);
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

  const currentSymbol = currentIdx >= 0 ? notes[currentIdx].symbol : 'Nt';

  return (
    <>
      <button
        type="button"
        className={`nj-fab${open ? ' open' : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="note-jump-drawer"
        aria-label="Open vulnerability index drawer"
      >
        <svg className="nj-fab-ico" width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <rect x="2" y="2.5" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4" />
          <rect x="9" y="2.5" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4" />
          <rect x="2" y="9.5" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4" />
          <rect x="9" y="9.5" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4" />
        </svg>
        <span className="nj-fab-label">Index</span>
        <span className="mono nj-fab-count">{currentSymbol} · {badgeText}</span>
      </button>

      {open && (
        <div
          className="nj-backdrop"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        id="note-jump-drawer"
        className={`nj-drawer${open ? ' open' : ''}`}
        aria-label="Jump to topic"
        aria-hidden={!open}
        data-lenis-prevent
        data-lenis-prevent-wheel
        data-lenis-prevent-touch
      >
        <div className="nj-head">
          <div>
            <span className="mono nj-kicker">VULNERABILITY INDEX</span>
            <h2 className="nj-title">Jump to topic</h2>
          </div>
          <button
            type="button"
            className="nj-close"
            onClick={() => setOpen(false)}
            aria-label="Close topic drawer"
          >
            &#x2715;
          </button>
        </div>

        <div className="nj-controls">
          <input
            type="text"
            className="nj-search"
            placeholder="Filter topics (e.g. SQL, SSH, XSS)..."
            aria-label="Filter topics in drawer"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="nj-cats" role="tablist" aria-label="Filter drawer by category">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                className={`nj-cat${cat === c ? ' on' : ''}`}
                onClick={() => setCat(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div
          className="nj-list"
          role="list"
          data-lenis-prevent
          data-lenis-prevent-wheel
          data-lenis-prevent-touch
        >
          {filtered.map((item) => {
            const active = item.slug === currentSlug;
            return (
              <button
                key={item.slug}
                type="button"
                role="listitem"
                className={`nj-item${active ? ' on' : ''}`}
                style={{ '--c': item.color }}
                onClick={() => handleJump(item)}
                aria-current={active ? 'page' : undefined}
              >
                <span className="mono nj-sym" style={{ color: item.color }}>
                  {item.symbol}
                </span>
                <span className="nj-meta">
                  <strong>{item.title}</strong>
                  <small>{item.category} · {item.readTime}m read</small>
                </span>
                <span className="nj-arrow" aria-hidden="true">
                  {active ? '•' : '→'}
                </span>
              </button>
            );
          })}
          {filtered.length === 0 && (
            <div className="nj-empty">No matching topics found.</div>
          )}
        </div>
      </aside>
    </>
  );
}
