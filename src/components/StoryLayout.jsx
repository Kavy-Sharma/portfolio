import React, { useState, useEffect, useRef } from 'react';

/**
 * Reusable chapter section for story-style project pages.
 * Participates in scroll reveals (.sr-sec) and chapter indicator tracking (data-c).
 */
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
 * Reusable sticky chapter header, scroll progress bar, and story container
 * modeled on prototype/story.html.
 */
export default function StoryLayout({
  scrollRef,
  onClose,
  isDark,
  onToggleTheme,
  initialChapter = '',
  footer = null,
  children
}) {
  const mainRef = useRef(null);
  const barRef = useRef(null);
  const [chapter, setChapter] = useState(initialChapter);

  useEffect(() => {
    const scroller = scrollRef?.current || null;
    const container = mainRef.current;
    if (!container) return;

    const updateProgress = () => {
      const secs = Array.from(container.querySelectorAll('section[data-c]'));
      if (secs.length) {
        let current = secs[0];
        const triggerY = (window.innerHeight || 700) * 0.45;
        secs.forEach((sec) => {
          if (sec.getBoundingClientRect().top < triggerY) {
            current = sec;
          }
        });
        const nextChap = current.getAttribute('data-c') || initialChapter;
        setChapter((prev) => (prev === nextChap ? prev : nextChap));
      }

      const scrollTop = scroller ? scroller.scrollTop : window.scrollY;
      const maxScroll = scroller
        ? Math.max(1, scroller.scrollHeight - scroller.clientHeight)
        : Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${ratio})`;
        barRef.current.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
      }
    };

    updateProgress();
    const target = scroller || window;
    target.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    const unsubLenis = !scroller && typeof window !== 'undefined' && window.lenis?.on
      ? window.lenis.on('scroll', updateProgress)
      : null;

    return () => {
      target.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
      if (typeof unsubLenis === 'function') unsubLenis();
    };
  }, [scrollRef, initialChapter]);

  return (
    <>
      <div className="story-head">
        <div className="wrap story-head-row">
          <button type="button" className="btn" onClick={onClose} data-close>
            &larr; Back
          </button>
          <span className="story-chap" id="chap" aria-live="polite">
            {chapter}
          </span>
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
        <div
          ref={barRef}
          className="story-bar"
          id="bar"
          role="progressbar"
          aria-valuenow={0}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>

      <main ref={mainRef} className="wrap story-main" style={{ paddingBottom: '90px' }}>
        <div className="story-view">{children}</div>
        {footer}
      </main>
    </>
  );
}
