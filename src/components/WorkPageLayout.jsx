import React from 'react';

/**
 * Shared layout for every work page inside ProjectModal:
 * Problem (2 lines) -> Watch it work (interactive) -> Proof (real numbers & visuals) -> Limits -> Links
 */
export default function WorkPageLayout({
  problem,
  watchItWork,
  proof,
  limits,
  links = []
}) {
  return (
    <>
      <section className="work-sec sr-sec">
        <h2>Problem</h2>
        <div>{problem}</div>
      </section>

      <section className="work-sec sr-sec">
        <h2>Watch it work</h2>
        <div>{watchItWork}</div>
      </section>

      <section className="work-sec sr-sec">
        <h2>Proof</h2>
        <div>{proof}</div>
      </section>

      <section className="work-sec sr-sec">
        <h2>Limits</h2>
        <div>{limits}</div>
      </section>

      {links && links.length > 0 && (
        <section className="work-sec sr-sec">
          <h2>Links</h2>
          <div className="row" style={{ marginTop: '10px' }}>
            {links.map((link) => (
              <a
                key={link.href}
                className={`btn ${link.primary ? 'p' : ''}`}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {link.label} &#x2197;
              </a>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
