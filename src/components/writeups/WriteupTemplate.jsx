import React, { useRef, useEffect } from 'react';
import Header from '../Header';
import CategoryArt from '../../assets/art';
import NoteJumpDrawer from '../NoteJumpDrawer';
import { setupScrollReveals } from '../../utils/projectTransitions';

export function StorySection({ chapter, num, children, className = '', sectionRef }) {
  return (
    <section
      ref={sectionRef}
      data-c={chapter}
      className={`story-sec sr-sec ${className}`.trim()}
    >
      {num && <div className="story-num">{num}</div>}
      {children}
    </section>
  );
}

/**
 * Unified reader template for interactive story write-ups (SQLi, XSS),
 * matching the standard note header (CategoryArt + tag + Close) and Jump drawer.
 */
export default function WriteupTemplate({
  slug,
  note,
  initialChapter,
  headerProps,
  onBack,
  nextNote,
  onNext,
  children
}) {
  const wrapRef = useRef(null);
  const barRef = useRef(null);

  useEffect(() => {
    return setupScrollReveals({
      rootEl: null,
      selector: '.note-article .sr-sec',
      ready: true
    });
  }, [slug]);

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
    const unsubLenis =
      typeof window !== 'undefined' && window.lenis?.on
        ? window.lenis.on('scroll', handleScroll)
        : null;
    handleScroll();
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (typeof unsubLenis === 'function') unsubLenis();
    };
  }, [slug]);

  const category = note?.category || 'Injection';
  const symbol = note?.symbol || 'Nt';
  const readTime = note?.readTime || 3;
  const color = note?.color || 'var(--ac)';

  return (
    <div
      ref={wrapRef}
      className="note-detail-wrap"
      tabIndex={-1}
      aria-label={`${note?.title || initialChapter || 'Write-up'} reader`}
    >
      <div
        ref={barRef}
        className="scroll-progress-bar"
        style={{ backgroundColor: color }}
        role="progressbar"
        aria-valuenow={0}
        aria-valuemin="0"
        aria-valuemax="100"
      />

      <div className="wrap">
        {headerProps && <Header {...headerProps} />}

        <article className="note-article">
          <div className="note-top-bar sr-sec">
            <div className="note-top-meta">
              <div className="note-reader-art-wrap">
                <CategoryArt category={category} size={36} animated={true} />
              </div>
              <span className="tag" style={{ borderColor: color }}>
                <b style={{ color, marginRight: '4px' }}>{symbol}</b>
                &middot; {category} &middot; {readTime} min read
              </span>
            </div>

            <button
              type="button"
              className="x note-close-btn"
              onClick={onBack}
              aria-label="Close and return to table"
            >
              Close &#x2715;
            </button>
          </div>

          {children}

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
        </article>
      </div>

      <NoteJumpDrawer currentSlug={slug} />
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
            className={`btn${selected === idx ? ' on' : ''}`}
            onClick={() => setSelected(idx)}
          >
            {opt.label}
          </button>
        ))}
      </div>
      {selected !== null && (
        <p className="story-note" id="qback" role="status">
          {options[selected].feedback}
        </p>
      )}
    </>
  );
}
