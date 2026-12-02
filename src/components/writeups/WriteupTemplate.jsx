import React, { useRef, useEffect } from 'react';
import StoryLayout, { StorySection } from '../StoryLayout';
import { setupScrollReveals } from '../../utils/projectTransitions';

export { StorySection };

/**
 * Reusable blog/story template for vulnerability write-ups, modeled on prototype/story.html.
 * Renders the sticky chapter header, instant scroll progress bar, scroll reveals,
 * and next-in-sequence / back-to-table footer.
 */
export default function WriteupTemplate({
  slug,
  initialChapter,
  isDark,
  onToggleTheme,
  onBack,
  nextNote,
  onNext,
  children
}) {
  const wrapRef = useRef(null);

  useEffect(() => {
    return setupScrollReveals({
      rootEl: null,
      selector: '.story-main .sr-sec',
      ready: true
    });
  }, [slug]);

  const footer = (
    <div className="story-footer-wrap sr-sec">
      {nextNote && (
        <div className="next-post-section">
          <span className="mono next-note-label">NEXT IN SEQUENCE</span>
          <a
            href={`/notes/${nextNote.slug}`}
            onClick={(e) => onNext && onNext(nextNote.slug, e)}
            className="next-note-card"
            style={{ '--c': nextNote.color }}
          >
            <div className="next-symbol-box" style={{ color: nextNote.color }}>
              {nextNote.symbol}
            </div>
            <div className="next-text-box">
              <span className="mono next-category">
                {nextNote.category} &middot; {nextNote.readTime}m read
              </span>
              <h4 className="next-title">{nextNote.title}</h4>
              <p className="next-tldr">{nextNote.tldr}</p>
            </div>
            <div className="next-arrow-box">&rarr;</div>
          </a>
        </div>
      )}

      <div className="note-footer-nav">
        <a href="/notes" onClick={onBack} className="note-back-link">
          &larr; Back to Vulnerability Table
        </a>
      </div>
    </div>
  );

  return (
    <div
      ref={wrapRef}
      className="note-detail-wrap story-page-mode"
      tabIndex={-1}
      aria-label={`${initialChapter || 'Write-up'} reader`}
    >
      <StoryLayout
        scrollRef={null}
        onClose={onBack}
        isDark={isDark}
        onToggleTheme={onToggleTheme}
        initialChapter={initialChapter}
        footer={footer}
      >
        {children}
      </StoryLayout>
    </div>
  );
}

/**
 * Reusable 1-question check at the end of a write-up.
 */
export function WriteupQuiz({ question, options }) {
  const [selected, setSelected] = React.useState(null);

  return (
    <>
      <h2>{question}</h2>
      <div className="row story-stage" id="quiz">
        {options.map((opt, idx) => (
          <button
            key={opt.label}
            type="button"
            className="btn"
            aria-pressed={selected === idx}
            onClick={() => setSelected(idx)}
          >
            {opt.label}
          </button>
        ))}
      </div>
      <p className="story-say" id="ans" aria-live="polite">
        {selected !== null ? options[selected].feedback : ''}
      </p>
    </>
  );
}
