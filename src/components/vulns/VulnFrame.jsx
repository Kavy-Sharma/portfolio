import React, { lazy, Suspense, useEffect, useMemo, useRef } from 'react';
import { marked } from 'marked';
import Header from '../Header';
import CategoryArt from '../../assets/art';
import NoteJumpDrawer from '../NoteJumpDrawer';

const DEMO_MAP = {
  cmdi: lazy(() => import('./CmdiDemo')),
  ssti: lazy(() => import('./SstiDemo')),
  trav: lazy(() => import('./PathTravDemo')),
  upl: lazy(() => import('./UploadDemo')),
  acl: lazy(() => import('./AclDemo')),
  auth: lazy(() => import('./AuthDemo')),
  logic: lazy(() => import('./LogicDemo')),
  race: lazy(() => import('./RaceDemo')),
  csrf: lazy(() => import('./CsrfDemo'))
};

function severityClass(severity) {
  const s = (severity || '').toLowerCase();
  if (s === 'critical') return 'crit';
  if (s === 'high') return 'high';
  return 'med';
}

function statusClass(status) {
  const s = (status || '').toLowerCase();
  if (s === 'solved') return 'solved';
  if (s === 'some labs' || s === 'some') return 'some';
  if (s === 'in progress') return 'prog';
  return 'notes';
}

function renderStepText(step) {
  const idx = step.indexOf(':');
  if (idx === -1) return step;
  const head = step.slice(0, idx + 1);
  const body = step.slice(idx + 1);
  return (
    <>
      <b>{head}</b>
      {body}
    </>
  );
}

export default function VulnFrame({
  slug,
  topic,
  note,
  headerProps,
  onBack,
  nextNote,
  onNext
}) {
  const barRef = useRef(null);
  const DemoComponent = DEMO_MAP[topic.demoKey] || null;
  const htmlContent = useMemo(() => {
    if (!note?.content) return '';
    return marked.parse(note.content);
  }, [note?.content]);

  useEffect(() => {
    document.title = `${topic.title} · Field Note · Kavy Sharma`;
  }, [topic.title]);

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

  const category = note?.category || 'Web';
  const symbol = note?.symbol || (topic.label || topic.title).slice(0, 2);
  const readTime = note?.readTime || 2;
  const color = note?.color || 'var(--ac)';

  return (
    <div
      className="note-detail-wrap"
      tabIndex={-1}
      aria-label={`${topic.title} interactive page`}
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
          <div className="note-top-bar">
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

          <div className="vuln-frame">
            <header className="vuln-head">
              <div className="vuln-head-top">
                <h1 className="vuln-title">{topic.title}</h1>
                <div className="vuln-badges">
                  <span className={`vuln-chip sev ${severityClass(topic.severity)}`}>
                    {topic.severity}
                  </span>
                  <span className={`vuln-chip st ${statusClass(topic.status)}`}>
                    {topic.status}
                  </span>
                </div>
              </div>
              <p className="vuln-sub">{topic.sub}</p>
            </header>

            <section className="vuln-steps" aria-label="How I test this: Notice, Test, Prove">
              {topic.steps.map((step, i) => (
                <div className="vuln-step" key={i}>
                  <span className="vuln-step-n">{i + 1}</span>
                  <div className="vuln-step-body">{renderStepText(step)}</div>
                </div>
              ))}
            </section>

            {DemoComponent && (
              <Suspense
                fallback={
                  <div className="vuln-demo vuln-demo-loading">
                    Loading interactive demo…
                  </div>
                }
              >
                <DemoComponent />
              </Suspense>
            )}

            <section className="vuln-cards" aria-label="Key takeaways">
              <div className="vuln-card">
                <h3>Why it works</h3>
                <p>{topic.why}</p>
              </div>
              <div className="vuln-card">
                <h3>The fix</h3>
                <p>{topic.fix}</p>
              </div>
              <div className="vuln-card">
                <h3>What I did</h3>
                <p>{topic.lab}</p>
              </div>
            </section>

            <aside className="vuln-impact" aria-label="Real-world impact">
              <b>Real-world impact:</b> {topic.impact}
            </aside>

            {note && (note.red || note.blue) && (
              <div className="rb note-rb-grid" style={{ marginTop: '4px' }}>
                {note.red && (
                  <div className="r note-rb-card attacker">
                    <span className="mono rb-tag red">ATTACKER LENS</span>
                    <p className="rb-desc">{note.red}</p>
                  </div>
                )}
                {note.blue && (
                  <div className="bl note-rb-card defender">
                    <span className="mono rb-tag blue">DEFENDER LENS</span>
                    <p className="rb-desc">{note.blue}</p>
                  </div>
                )}
              </div>
            )}

            {htmlContent && (
              <div
                className="note-body-content markdown-body"
                dangerouslySetInnerHTML={{ __html: htmlContent }}
              />
            )}
          </div>

          {nextNote && (
            <div className="next-post-section">
              <span className="mono next-note-label">NEXT IN SEQUENCE</span>
              <a
                href={`/notes/${nextNote.slug}`}
                onClick={(e) => onNext && onNext(nextNote.slug, e)}
                className="next-note-card"
                style={{ '--c': nextNote.color || 'var(--ac)' }}
              >
                <div className="next-symbol-box" style={{ color: nextNote.color || 'var(--ac)' }}>
                  {nextNote.symbol || '→'}
                </div>
                <div className="next-text-box">
                  <span className="mono next-category">
                    {nextNote.category} {nextNote.readTime ? `· ${nextNote.readTime}m read` : ''}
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
        </article>
      </div>

      <NoteJumpDrawer currentSlug={slug} />
    </div>
  );
}
