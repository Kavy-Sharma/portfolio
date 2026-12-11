import React, { useState, useEffect, useRef } from 'react';
import { StorySection } from '../StoryLayout';
import { getThmStats } from '../../utils/thmStats';
import roomsData from '../../data/thm-rooms.json';
import site from '../../data/site.json';
import { prefersReducedMotion } from '../../utils/projectTransitions';

const HEATMAP_CELLS = 15 * 7;
const RING_RADIUS = 56;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const GROUP_COLORS = [
  'var(--ac)',
  'var(--h2)',
  '#3B82F6',
  '#10B981',
  '#A855F7',
  '#F59E0B',
  '#EC4899'
];

const FEATURED_ROOMS = [
  {
    name: 'Kenobi',
    chain: ['Samba share', 'FTP file', 'SUID root'],
    text: 'Found a Samba share, reached a file over FTP, then climbed to root through a SUID binary. First time recon, access and privilege escalation clicked as one story.',
    tags: ['Nmap', 'SMB', 'SUID']
  },
  {
    name: 'RootMe',
    chain: ['Extension bypass', 'Web shell', 'Root flag'],
    text: 'A file upload that checks the extension. I bypassed it, got a shell, then read the flag. Same bug I later solved on PortSwigger.',
    tags: ['Upload', 'Shell']
  },
  {
    name: 'Basic Pentesting',
    chain: ['Enumeration', 'Weak password', 'SSH key'],
    text: 'Enumeration, a weak password, then a key left in a home folder. Every step was something a careful admin would have caught.',
    tags: ['Enum', 'Hydra']
  }
];

export default function ThmStory() {
  const groups = roomsData.groups;
  const listTotal = groups.reduce((acc, g) => acc + g.rooms.length, 0);
  const {
    rank,
    displayStreak: streak,
    displayStreakText: streakText,
    streakLabel,
    rooms: thmRooms,
    updated
  } = getThmStats();
  const totalRooms = thmRooms ?? listTotal;
  const maxGroupCount = Math.max(...groups.map((g) => g.rooms.length));

  const calm = prefersReducedMotion();
  const [closedStops, setClosedStops] = useState({});
  const [trailY, setTrailY] = useState(0);
  const [activeStops, setActiveStops] = useState(() => (calm ? groups.map((_, i) => i) : []));
  const [distActive, setDistActive] = useState(() => calm);
  const [ringOffset, setRingOffset] = useState(() =>
    calm ? RING_CIRCUMFERENCE * (rank / 100) : RING_CIRCUMFERENCE
  );

  const heroRef = useRef(null);
  const rankNumRef = useRef(null);
  const streakNumRef = useRef(null);
  const roomsNumRef = useRef(null);
  const trailRef = useRef(null);
  const stopRefs = useRef([]);
  const distRef = useRef(null);

  // Smooth native CSS SVG ring sweep + direct-DOM hero counters
  useEffect(() => {
    const targetOffset = RING_CIRCUMFERENCE * (rank / 100);
    if (calm) {
      setRingOffset(targetOffset);
      if (rankNumRef.current) rankNumRef.current.textContent = `${rank}%`;
      if (streakNumRef.current) streakNumRef.current.textContent = streakText;
      if (roomsNumRef.current) roomsNumRef.current.textContent = `${totalRooms}`;
      return;
    }

    let rafId = 0;
    let timerId = 0;
    let started = false;

    const runAnimation = () => {
      if (started) return;
      started = true;
      // Wait for initial paint/reveal frame so CSS stroke-dashoffset interpolates smoothly
      timerId = setTimeout(() => {
        setRingOffset(targetOffset);
      }, 180);

      const duration = 1200;
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        if (rankNumRef.current) {
          rankNumRef.current.textContent = `${Math.round(50 - eased * (50 - rank))}%`;
        }
        if (streakNumRef.current) {
          streakNumRef.current.textContent = t >= 1 ? streakText : `${Math.round(eased * streak)}`;
        }
        if (roomsNumRef.current) {
          roomsNumRef.current.textContent = `${Math.round(eased * totalRooms)}`;
        }
        if (t < 1) {
          rafId = requestAnimationFrame(tick);
        }
      };
      rafId = requestAnimationFrame(tick);
    };

    const startWhenReady = () => {
      const pageEl = document.getElementById('page');
      if (pageEl?.dataset?.spreading === '1') {
        const onSettled = () => {
          window.removeEventListener('grow-settled', onSettled);
          runAnimation();
        };
        window.addEventListener('grow-settled', onSettled, { once: true });
        return () => window.removeEventListener('grow-settled', onSettled);
      }
      runAnimation();
      return null;
    };

    let cleanupSettled = null;
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      cleanupSettled = startWhenReady();
      return () => {
        cleanupSettled?.();
        clearTimeout(timerId);
        cancelAnimationFrame(rafId);
      };
    }

    const scrollRoot = document.getElementById('page') || null;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          cleanupSettled = startWhenReady();
          io.disconnect();
        }
      },
      { root: scrollRoot, threshold: 0.2 }
    );
    io.observe(el);

    return () => {
      io.disconnect();
      cleanupSettled?.();
      clearTimeout(timerId);
      cancelAnimationFrame(rafId);
    };
  }, [calm, totalRooms, streak, rank]);

  // Bidirectional TraceRoute-style scroll progress for Chapter 1 & Chapter 2
  useEffect(() => {
    const scrollEl = document.getElementById('page') || window;

    const handleScroll = () => {
      const vh = window.innerHeight;

      const trail = trailRef.current;
      if (trail) {
        const r = trail.getBoundingClientRect();
        const y = Math.max(0, Math.min(r.height, vh * 0.72 - r.top));
        setTrailY(y);

        const active = [];
        stopRefs.current.forEach((el, i) => {
          if (el && el.offsetTop < y) {
            active.push(i);
          }
        });
        setActiveStops(active);
      }

      const dist = distRef.current;
      if (dist && !calm) {
        const dr = dist.getBoundingClientRect();
        const inView = dr.top < vh * 0.82 && dr.bottom > vh * 0.12;
        setDistActive(inView);
      }
    };

    scrollEl.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    handleScroll();

    return () => {
      scrollEl.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [calm]);

  const toggleStop = (idx) => {
    setClosedStops((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const filledStart = Math.max(0, HEATMAP_CELLS - streak);
  const milestones = [7, 30, 50, streak];

  return (
    <div className="thm-page">
      {/* Intro: Smooth Animated Hero Stats + Compact 15-week Heatmap Split */}
      <StorySection
        chapter="Profile"
        num={`TryHackMe · updated ${updated}`}
        className="story-intro"
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px'
          }}
        >
          <h1>TryHackMe</h1>
          <a
            className="btn p"
            href={site.thm.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open profile &rarr;
          </a>
        </div>

        <p className="story-lede">
          Rooms, guided pentests, and a daily streak across offensive testing and defence.
        </p>

        <div ref={heroRef} className="thm-hero story-stage">
          <div className="card thm-stat-card">
            <div className="thm-svg-ring" role="img" aria-label={`Top ${rank}% global rank`}>
              <svg viewBox="0 0 132 132" width="132" height="132">
                <circle
                  cx="66"
                  cy="66"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="var(--ln)"
                  strokeWidth="12"
                />
                <circle
                  className="thm-ring-arc"
                  cx="66"
                  cy="66"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="var(--h2)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={ringOffset}
                  transform="rotate(-90 66 66)"
                />
              </svg>
              <div className="thm-ring-center">
                <span ref={rankNumRef}>{calm ? `${rank}%` : '50%'}</span>
                <small>TOP</small>
              </div>
            </div>
            <p className="mu" style={{ margin: 0 }}>
              Global rank
            </p>
          </div>

          <div className="card thm-stat-card">
            <div className="thm-streak-row">
              <span className="thm-flame" aria-hidden="true">
                &#128293;
              </span>
              <span ref={streakNumRef} className="thm-big thm-gold">
                {calm ? streakText : 0}
              </span>
            </div>
            <p className="mu" style={{ margin: '10px 0 0' }}>
              {streakLabel}, one room or more every day
            </p>
            <span className="thm-badge mono">Active daily habit</span>
          </div>

          <div className="card thm-stat-card">
            <div ref={roomsNumRef} className="thm-big thm-gold">
              {calm ? totalRooms : 0}
            </div>
            <p className="mu" style={{ margin: '10px 0 0' }}>
              rooms across {groups.length} topic areas
            </p>
            <span className="thm-badge mono">updated {updated}</span>
          </div>
        </div>

        <div className="card story-stage thm-heat-card" style={{ marginTop: '14px' }}>
          <div className="thm-heat-split">
            <div>
              <b>The last 15 weeks</b>
              <p className="mu" style={{ margin: '4px 0 0', fontSize: '14px' }}>
                Each square is a day I learned something.
              </p>
              <div
                className="thm-heat"
                role="img"
                aria-label={`15-week heatmap showing ${streak} active days`}
              >
                {Array.from({ length: HEATMAP_CELLS }, (_, i) => {
                  const isFilled = i >= filledStart;
                  return (
                    <i
                      key={i}
                      className={isFilled ? 'f' : undefined}
                      style={
                        isFilled ? { animationDelay: `${(i - filledStart) * 10}ms` } : undefined
                      }
                    />
                  );
                })}
              </div>
            </div>

            <div className="thm-heat-side">
              <div>
                <div className="mono mu" style={{ fontSize: '12px', marginBottom: '8px' }}>
                  STREAK BADGES EARNED
                </div>
                <div className="thm-milestones">
                  {milestones.map((m) => (
                    <span key={m} className="thm-ms-pill mono">
                      {m}-day
                    </span>
                  ))}
                </div>
              </div>

              <div className="thm-heat-key">
                <span>
                  <i className="thm-key-box on" /> {streakText} active days
                </span>
                <span>
                  <i className="thm-key-box" /> Earlier days untracked
                </span>
              </div>
            </div>
          </div>
        </div>
      </StorySection>

      {/* Chapter 1: The route I took (TraceRoute-style bidirectional scroll reveal + tap to open) */}
      <StorySection chapter="The route I took" num="Chapter 1">
        <h2>The route I took</h2>
        <p className="mu">
          I did not hop between rooms. Each stop below builds on the one before. Tap a stop to see
          its rooms.
        </p>

        <div ref={trailRef} className="thm-trail">
          <i className="thm-trail-packet" style={{ height: `${trailY}px` }} aria-hidden="true" />
          {groups.map((g, i) => {
            const isLit = calm || activeStops.includes(i);
            const isOpen = !closedStops[i];
            return (
              <div
                key={g.name}
                ref={(el) => (stopRefs.current[i] = el)}
                className={`thm-stn ${isLit ? 'on' : ''} ${isOpen ? 'open' : ''}`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggleStop(i)}
                >
                  <span className="mono mu" style={{ fontSize: '12px' }}>
                    {i + 1}
                  </span>
                  <b>{g.name}</b>
                  <span className="thm-bar" aria-hidden="true">
                    <i style={{ width: `${Math.round((g.rooms.length / maxGroupCount) * 100)}%` }} />
                  </span>
                  <span className="mu mono" style={{ marginLeft: 'auto', fontSize: '12px' }}>
                    {g.rooms.length}
                  </span>
                </button>
                <p className="mu" style={{ margin: '6px 4px 0', fontSize: '14px' }}>
                  {g.desc}
                </p>
                <div className="thm-rooms-wrap">
                  <div className="thm-rooms">
                    {g.rooms.map((room) => (
                      <span key={room}>{room}</span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </StorySection>

      {/* Chapter 2: Where my rooms went (Reversible staggered TraceRoute-style fill) */}
      <StorySection chapter="Where my rooms went" num="Chapter 2">
        <h2>Where my rooms went</h2>
        <p className="mu">
          {listTotal} rooms split across {groups.length} areas—heaviest on core foundations,
          networking, recon, and web exploitation.
        </p>

        <div ref={distRef} className={`card thm-dist-card ${distActive ? 'on' : ''}`}>
          <div className="thm-seg-bar" aria-label="Room distribution across 7 categories">
            {groups.map((g, i) => (
              <span
                key={g.name}
                title={`${g.name}: ${g.rooms.length} rooms`}
                style={{
                  width: `${(g.rooms.length / listTotal) * 100}%`,
                  background: GROUP_COLORS[i % GROUP_COLORS.length],
                  transform: distActive ? 'scaleX(1)' : 'scaleX(0)',
                  transitionDelay: `${i * 45}ms`
                }}
              />
            ))}
          </div>

          <div className="thm-dist-grid">
            {groups.map((g, i) => {
              const pct = Math.round((g.rooms.length / listTotal) * 100);
              return (
                <div
                  key={g.name}
                  className="thm-dist-item"
                  style={{ transitionDelay: `${i * 55}ms` }}
                >
                  <div className="thm-dist-head">
                    <span className="thm-dist-label">
                      <i
                        className="thm-dot"
                        style={{ background: GROUP_COLORS[i % GROUP_COLORS.length] }}
                      />
                      <b>{g.name}</b>
                    </span>
                    <span className="mono mu" style={{ fontSize: '12px' }}>
                      {g.rooms.length} &middot; {pct}%
                    </span>
                  </div>
                  <div className="thm-dist-track">
                    <i
                      style={{
                        width: `${Math.round((g.rooms.length / maxGroupCount) * 100)}%`,
                        background: GROUP_COLORS[i % GROUP_COLORS.length],
                        transform: distActive ? 'scaleX(1)' : 'scaleX(0)',
                        transitionDelay: `${i * 55 + 80}ms`
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </StorySection>

      {/* Chapter 3: Visualized Featured Rooms + How the numbers stay fresh */}
      <StorySection chapter="Featured rooms" num="Chapter 3">
        <h2>Three rooms I would show a friend</h2>
        <div className="thm-feat story-stage">
          {FEATURED_ROOMS.map((room, idx) => (
            <div key={room.name} className="card thm-feat-card">
              <div className="thm-feat-top">
                <span className="mono mu" style={{ fontSize: '12px' }}>
                  0{idx + 1}
                </span>
                <b>{room.name}</b>
              </div>

              <div className="thm-chain" aria-label={`${room.name} attack chain`}>
                {room.chain.map((step, si) => (
                  <React.Fragment key={step}>
                    <span className="thm-chain-step">{step}</span>
                    {si < room.chain.length - 1 && (
                      <span className="thm-chain-arr" aria-hidden="true">
                        &rarr;
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>

              <p className="mu" style={{ marginTop: '10px', fontSize: '14px' }}>
                {room.text}
              </p>

              <div
                style={{
                  marginTop: 'auto',
                  paddingTop: '10px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '5px'
                }}
              >
                {room.tags.map((tag) => (
                  <span key={tag} className="thm-tk">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="card story-stage" style={{ marginTop: '24px' }}>
          <b>Updated daily from my public profile</b>
          <p className="mu" style={{ margin: '6px 0 0' }}>
            These numbers are refreshed automatically once a day from my public TryHackMe profile
            (last updated {updated}). If a check ever fails, the page keeps the last verified
            numbers and date.
          </p>
        </div>
      </StorySection>
    </div>
  );
}
