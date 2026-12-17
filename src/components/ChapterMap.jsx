import React, { useEffect, useState } from 'react';

const CHAPTERS = [
  { id: 'building-wrap', label: 'Building' },
  { id: 'skills', label: 'Arsenal' },
  { id: 'aegis-tunnel', label: 'Aegis' },
  { id: 'journey', label: 'Case File' },
  { id: 'phishsim-pond', label: 'PhishSim' },
  { id: 'about', label: 'Who I am' }
];

export default function ChapterMap({ onScrollTo }) {
  const [activeId, setActiveId] = useState('building-wrap');

  useEffect(() => {
    let rafId = 0;

    const updateActive = () => {
      rafId = 0;
      const probeY = window.innerHeight * 0.35;
      let current = CHAPTERS[0].id;
      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
          current = ch.id;
        }
      }
      setActiveId((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateActive);
    };

    updateActive();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <nav className="chapter-map" aria-label="Page chapters">
      {CHAPTERS.map((ch) => {
        const isActive = activeId === ch.id;
        return (
          <button
            key={ch.id}
            type="button"
            className={`chapter-dot ${isActive ? 'on' : ''}`}
            onClick={() => onScrollTo?.(ch.id)}
            aria-current={isActive ? 'location' : undefined}
            aria-label={`Jump to ${ch.label}`}
          >
            <span className="chapter-pip" aria-hidden="true" />
            <span className="chapter-label">{ch.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
