import React from 'react';
import { useNavigate } from 'react-router-dom';
import vulnsData from '../../data/vulns.json';

function statusClass(status) {
  const s = (status || '').toLowerCase();
  if (s === 'solved') return 'solved';
  if (s === 'some labs' || s === 'some') return 'some';
  if (s === 'in progress') return 'prog';
  return 'notes';
}

export default function VulnPillRow({ currentSlug }) {
  const navigate = useNavigate();

  const handleSelect = (e, targetSlug) => {
    e.preventDefault();
    if (targetSlug === currentSlug) return;
    navigate(`/notes/${targetSlug}`);
    window.scrollTo(0, 0);
    if (window.lenis) {
      window.lenis.scrollTo(0, { immediate: true, force: true });
    }
  };

  return (
    <nav className="vuln-pill-row" aria-label="Vulnerability topics">
      {vulnsData.pillOrder.map((item) => {
        const active = item.slug === currentSlug;
        return (
          <a
            key={item.slug}
            href={`/notes/${item.slug}`}
            onClick={(e) => handleSelect(e, item.slug)}
            className={`vuln-pill${active ? ' on' : ''}`}
            aria-current={active ? 'page' : undefined}
          >
            <span
              className={`vuln-pill-dot ${statusClass(item.status)}`}
              aria-hidden="true"
            />
            <span>{item.label}</span>
          </a>
        );
      })}
    </nav>
  );
}
