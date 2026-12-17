import React from 'react';

/**
 * Shared scroll-progress rail used by pinned cinematic scenes (Aegis tunnel, PhishSim pond).
 * Dots are primarily a visual progress cue while remaining keyboard-reachable for accessibility.
 */
export default function SceneRail({ items, activeIndex, inHero, inOutro, hidden = false, onSelect }) {
  return (
    <div
      className="grail"
      role="navigation"
      aria-label="Scene progress"
      style={{ opacity: hidden || inOutro ? 0 : 1, pointerEvents: hidden || inOutro ? 'none' : 'auto' }}
    >
      {items.map((label, i) => {
        const isCurrent = !inHero && !inOutro && i === activeIndex;
        const isDone = i < activeIndex || inOutro;
        return (
          <button
            key={label}
            type="button"
            className={`${isCurrent ? 'on' : ''} ${isDone ? 'done' : ''}`.trim()}
            aria-label={`${String(i + 1).padStart(2, '0')} ${label}`}
            aria-current={isCurrent ? 'step' : undefined}
            onClick={() => onSelect && onSelect(i)}
          >
            <b />
            <span>
              {String(i + 1).padStart(2, '0')} {label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
