import React from 'react';

/**
 * Updates ScrollRail fill & dot directly on DOM nodes inside rAF loops
 * to avoid triggering React state re-renders during scroll.
 */
export function updateScrollRail(refs, progress) {
  if (!refs) return;
  const pct = `${Math.max(0, Math.min(1, progress)) * 100}%`;
  if (refs.fill?.current) refs.fill.current.style.height = pct;
  if (refs.dot?.current) refs.dot.current.style.top = pct;
}

/**
 * Reusable vertical progress-line rail on the right edge of pinned sections.
 * - variant="lure"   (PhishSim pond: small lure dot)
 * - variant="gate"   (Aegis tunnel: small gate-ring dot)
 * - variant="packet" (Case file: small packet dot)
 */
export default function ScrollRail({
  items,
  activeIndex,
  progress = 0,
  railRefs,
  variant = 'packet',
  hidden = false,
  onSelect
}) {
  const clamped = Math.max(0, Math.min(1, progress));
  const count = items.length;

  return (
    <div
      className={`scroll-rail scroll-rail--${variant}`}
      role="navigation"
      aria-label="Section progress"
      style={{ opacity: hidden ? 0 : 1, pointerEvents: hidden ? 'none' : 'auto' }}
    >
      <div className="scroll-rail-track" aria-hidden="true">
        <div
          ref={railRefs?.fill}
          className="scroll-rail-fill"
          style={railRefs ? undefined : { height: `${clamped * 100}%` }}
        />
      </div>

      <span
        ref={railRefs?.dot}
        className={`scroll-rail-dot is-${variant}`}
        style={railRefs ? undefined : { top: `${clamped * 100}%` }}
        aria-hidden="true"
      />

      <div className="scroll-rail-ticks">
        {items.map((label, i) => {
          const topPct = count > 1 ? (i / (count - 1)) * 100 : 0;
          const isCurrent = i === activeIndex;
          const isDone = i < activeIndex;
          return (
            <button
              key={label}
              type="button"
              className={`scroll-rail-tick ${isCurrent ? 'on' : ''} ${isDone ? 'done' : ''}`.trim()}
              style={{ top: `${topPct}%` }}
              aria-label={`${String(i + 1).padStart(2, '0')} ${label}`}
              aria-current={isCurrent ? 'step' : undefined}
              onClick={() => onSelect && onSelect(i)}
            >
              <i />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
