import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { getAllNotes } from '../utils/notesLoader';
import { PROJECT_FLOOR_META } from '../utils/projectTransitions';
import { navigateWithReveal } from '../utils/transitionNavigate';
import vulnsData from '../data/vulns.json';

const MAIL = 'kavysharma196@gmail.com';

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const { isDark, setMode } = useTheme();

  const items = useMemo(() => {
    const projectItems = Object.entries(PROJECT_FLOOR_META).map(([id, meta]) => ({
      id: `proj-${id}`,
      group: 'Projects & Proof',
      title: meta.title,
      sub: meta.floor,
      keywords: `${id} ${meta.title} ${meta.floor}`,
      run: () => navigateWithReveal(navigate, `/project/${id}`)
    }));

    const actionItems = [
      {
        id: 'act-notes',
        group: 'Navigate',
        title: 'The Vulnerability Table',
        sub: '28 security notes & interactive labs',
        keywords: 'notes vulnerability table labs',
        run: () => navigateWithReveal(navigate, '/notes')
      },
      {
        id: 'act-room',
        group: 'Navigate',
        title: 'My Room & Desk',
        sub: 'Contact phone, letter form, resume dossier',
        keywords: 'room desk contact email phone letter',
        run: () => navigateWithReveal(navigate, '/room')
      },
      {
        id: 'act-resume',
        group: 'Navigate',
        title: '1-Page Resume',
        sub: 'View or print /resume',
        keywords: 'resume cv pdf',
        run: () => navigateWithReveal(navigate, '/resume')
      },
      {
        id: 'act-theme',
        group: 'Actions',
        title: isDark ? 'Switch to Defend · Day mode' : 'Switch to Attack · Night mode',
        sub: 'Shortcut: T',
        keywords: 'theme dark light defend attack mode',
        run: () => setMode(isDark ? 'light' : 'dark')
      },
      {
        id: 'act-email',
        group: 'Actions',
        title: copied ? 'Email copied ✓' : `Copy email (${MAIL})`,
        sub: 'Clipboard',
        keywords: 'copy email mail contact',
        keepOpen: true,
        run: () => {
          navigator.clipboard?.writeText(MAIL).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          });
        }
      }
    ];

    const noteItems = getAllNotes().map((n) => {
      const hasLab =
        Boolean(vulnsData.topics?.[n.slug]) ||
        n.slug === 'xss' ||
        n.slug === 'sqli' ||
        n.slug === 'path-traversal';
      return {
        id: `note-${n.slug}`,
        group: hasLab ? 'Interactive Labs' : 'Field Notes',
        title: n.title,
        sub: `${n.number} · ${n.category}${hasLab ? ' · LAB' : ''}`,
        keywords: `${n.slug} ${n.symbol} ${n.title} ${n.category} ${n.tldr || ''}`,
        badge: hasLab ? 'LAB' : n.symbol,
        run: () => navigateWithReveal(navigate, `/notes/${n.slug}`)
      };
    });

    return [...actionItems, ...projectItems, ...noteItems];
  }, [isDark, copied, navigate, setMode]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.startsWith('>')) {
      return [
        {
          id: 'act-terminal',
          group: 'Terminal',
          title: 'Open Portfolio Terminal (>_) ',
          sub: 'Interactive shell · Ctrl+`',
          keywords: 'terminal shell',
          run: () => window.dispatchEvent(new CustomEvent('open-portfolio-terminal'))
        }
      ];
    }
    if (!q) return items.slice(0, 14);
    return items
      .filter(
        (it) =>
          it.title.toLowerCase().includes(q) ||
          it.sub.toLowerCase().includes(q) ||
          it.keywords.toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [items, query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query, open]);

  const closePalette = useCallback(() => {
    setOpen(false);
    setQuery('');
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      const target = e.target;
      const inEditable =
        target &&
        (target.matches?.('input, textarea, select') || target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
        return;
      }

      if (!open && e.key === '/' && !inEditable && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setOpen(true);
        return;
      }

      if (open && e.key === 'Escape') {
        e.preventDefault();
        closePalette();
      }
    };

    const onOpenEvent = () => setOpen(true);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('open-command-palette', onOpenEvent);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('open-command-palette', onOpenEvent);
    };
  }, [open, closePalette]);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  if (!open) return null;

  const handleInputKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === 'Enter' && filtered[activeIdx]) {
      e.preventDefault();
      const item = filtered[activeIdx];
      item.run();
      if (!item.keepOpen) closePalette();
    }
  };

  return (
    <div
      className="cmdk-backdrop"
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-label="Quick navigation command palette"
      onClick={(e) => {
        if (e.target === e.currentTarget) closePalette();
      }}
    >
      <div className="cmdk-box">
        <div className="cmdk-head">
          <span className="cmdk-prompt mono">&gt;_</span>
          <input
            ref={inputRef}
            type="text"
            className="cmdk-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Jump to AegisAgent, XSS lab, Resume, Attack mode…"
            aria-label="Search projects, labs, notes, and actions"
          />
          <button type="button" className="cmdk-esc mono" onClick={closePalette}>
            ESC
          </button>
        </div>

        <div className="cmdk-list" role="listbox" data-lenis-prevent>
          {filtered.length === 0 ? (
            <div className="cmdk-empty">No matching projects, notes, or actions.</div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={idx === activeIdx}
                className={`cmdk-item ${idx === activeIdx ? 'active' : ''}`}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => {
                  item.run();
                  if (!item.keepOpen) closePalette();
                }}
              >
                <span className="cmdk-item-main">
                  <b>{item.title}</b>
                  <small>{item.sub}</small>
                </span>
                <span className="cmdk-item-group mono">{item.badge || item.group}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
