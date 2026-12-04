import React, { useState, useEffect, useRef } from 'react';
import site from '../data/site.json';
import thmData from '../../data/thm.json';

const THM_RANK = thmData.rank ?? site.thm.rank;

export const HOPS = [
  [
    'Jun–Jul 2025',
    'DRDO, Jodhpur',
    'Eight MATLAB tasks, ending in a four-aircraft zone alert system.',
    'drdo'
  ],
  [
    'Foundations',
    'Ports and machines',
    'Telnet, FTP, SMB, and the first boxes I got into.',
    'writeups'
  ],
  [
    'Practice',
    'Web security',
    `${site.portswigger.display} PortSwigger labs and TryHackMe top ${THM_RANK}%.`,
    'ps'
  ],
  [
    'Jun–Jul 2026',
    'TechDefence',
    `VAPT intern. ${site.internships.clientTestsPlus}+ client environments.`,
    'td'
  ],
  [
    'Sep–Oct 2026',
    'Certificate and CTF',
    'Introduction to AI Security, then a solo CTF.',
    'ctf'
  ],
  [
    'Now',
    'AegisAgent',
    'Nine gates between an AI and real hardware.',
    'aegis'
  ]
];

export default function TraceRoute({ onOpenHop }) {
  const [packetHeight, setPacketHeight] = useState(0);
  const [activeHops, setActiveHops] = useState([]);
  const traceRef = useRef(null);
  const hopRefs = useRef([]);

  useEffect(() => {
    const handleScroll = () => {
      const trace = traceRef.current;
      if (!trace) return;

      const r = trace.getBoundingClientRect();
      const y = Math.max(0, Math.min(r.height, window.innerHeight * 0.72 - r.top));
      setPacketHeight(y);

      const active = [];
      hopRefs.current.forEach((el, i) => {
        if (el && el.offsetTop < y) {
          active.push(i);
        }
      });
      setActiveHops(active);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <section className="s sr-sec" id="journey">
      <h2 className="gh">Trace route</h2>
      <p style={{ color: 'var(--mu)' }}>
        The hops that got me here. Scroll, and follow the packet.
      </p>

      <div className="trace" id="trace" ref={traceRef}>
        <i id="packet" style={{ height: `${packetHeight}px` }} />

        {HOPS.map(([date, title, desc, id], i) => (
          <button
            key={id}
            ref={(el) => (hopRefs.current[i] = el)}
            type="button"
            className={`hop ${activeHops.includes(i) ? 'on' : ''}`}
            data-open={id}
            onClick={(e) => onOpenHop && onOpenHop(id, e)}
          >
            <span className="mono">Hop {i + 1} &middot; {date}</span>
            <b>{title}</b>
            <small>{desc}</small>
          </button>
        ))}
      </div>
    </section>
  );
}
