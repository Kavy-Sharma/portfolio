import React, { useState, useEffect, useRef } from 'react';
import site from '../data/site.json';
import { getThmStats } from '../utils/thmStats';
import CategoryArt from '../assets/art';

const {
  rank: THM_RANK,
  displayStreakText: THM_STREAK_TEXT,
  streakLabel: THM_STREAK_LABEL
} = getThmStats();

// Aegis rotating frames (overview -> setup -> hardware blocked red LED, 1.8s each)
const AEGIS_FRAMES = [
  {
    src: '/screens/aegis-overview.webp',
    alt: 'AegisAgent dashboard overview with 9 gates',
    label: 'overview \u00b7 9-gate pipeline',
    tag: 'REAL SCREENSHOT',
    bg: '#0e1726'
  },
  {
    src: '/screens/aegis-setup.webp',
    alt: 'AegisAgent setup with laptop and ESP32 hardware',
    label: 'setup \u00b7 laptop & real board',
    tag: 'REAL SCREENSHOT',
    bg: 'var(--bg)'
  },
  {
    src: '/screens/aegis-esp32-blocked.webp',
    alt: 'ESP32 hardware with red LED lit when attack is blocked',
    label: 'hardware blocked (red LED)',
    tag: 'REAL SCREENSHOT',
    bg: 'var(--bg)'
  }
];

// PortSwigger Academy summary card (shows 120+ only, no tier counts)
function PortSwiggerRings() {
  const tiers = [
    { name: 'Apprentice', color: '#2F9E6F', cx: 65 },
    { name: 'Practitioner', color: '#2F7FD0', cx: 180 },
    { name: 'Expert', color: '#E5533F', cx: 295 }
  ];

  const r = 27;

  return (
    <div
      className="ps-rings-card"
      style={{
        padding: '12px 16px',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: 'var(--surf)'
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid var(--ln)',
          paddingBottom: '6px'
        }}
      >
        <b style={{ font: '700 13px var(--d)', color: 'var(--ink)' }}>PortSwigger Academy</b>
        <span className="mono" style={{ fontSize: '11px', color: 'var(--ac)', fontWeight: 600 }}>
          {site.portswigger.display} labs solved
        </span>
      </div>

      <svg
        viewBox="0 0 360 105"
        width="360"
        height="105"
        style={{ display: 'block', margin: '4px auto 0' }}
        aria-label={`PortSwigger Academy ${site.portswigger.display} labs`}
      >
        {tiers.map((t) => (
          <g key={t.name}>
            <circle
              cx={t.cx}
              cy={40}
              r={r}
              fill="none"
              stroke={t.color}
              strokeWidth={5}
              opacity={0.75}
            />
            <text
              x={t.cx}
              y={44}
              textAnchor="middle"
              fill="var(--ink)"
              fontSize="11"
              fontWeight="700"
              fontFamily="var(--m)"
            >
              {site.portswigger.display}
            </text>
            <text
              x={t.cx}
              y={84}
              textAnchor="middle"
              fill="var(--ink)"
              fontSize="11"
              fontWeight="600"
              fontFamily="var(--d)"
            >
              {t.name}
            </text>
          </g>
        ))}
      </svg>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderTop: '1px solid var(--ln)',
          paddingTop: '6px',
          fontSize: '10px'
        }}
      >
        <span className="mono" style={{ color: 'var(--mu)' }}>
          Verified public profile
        </span>
        <span className="mono" style={{ color: 'var(--ac)', fontWeight: 600 }}>
          Interactive /project/ps
        </span>
      </div>
    </div>
  );
}

export default function FloatingPreview({ hoveredId, isDark }) {
  const [curPos, setCurPos] = useState({ x: -200, y: -200 });
  const [curOn, setCurOn] = useState(false);
  const [showFp, setShowFp] = useState(false);
  const [aegisIndex, setAegisIndex] = useState(0);

  const targetPosRef = useRef({ x: 0, y: 0 });
  const currentPosRef = useRef({ x: 0, y: 0 });
  const fpRef = useRef(null);
  const animFrameRef = useRef(null);
  const activeHoverRef = useRef(hoveredId);

  activeHoverRef.current = hoveredId;

  // Aegis rotating frames timer
  useEffect(() => {
    if (hoveredId !== 'aegis') {
      setAegisIndex(0);
      return;
    }
    const timer = setInterval(() => {
      setAegisIndex((prev) => (prev + 1) % AEGIS_FRAMES.length);
    }, 1800);
    return () => clearInterval(timer);
  }, [hoveredId]);

  // Pointer listener for #cur and target position
  useEffect(() => {
    const calm = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches;
    if (calm || !fine) return;

    const handlePointerMove = (e) => {
      const inBuilding = !!(e.target && e.target.closest && e.target.closest('.building'));
      setCurOn(inBuilding);
      setCurPos({ x: e.clientX, y: e.clientY });

      if (activeHoverRef.current) {
        const tx = e.clientX + 292 > window.innerWidth ? e.clientX - 288 : e.clientX + 20;
        const ty = Math.max(10, Math.min(window.innerHeight - 200, e.clientY - 50));
        targetPosRef.current = { x: tx, y: ty };
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, []);

  // Lerp loop for smooth movement
  useEffect(() => {
    if (!hoveredId) {
      setShowFp(false);
      return;
    }

    setShowFp(true);
    let running = true;

    const loop = () => {
      const target = targetPosRef.current;
      const current = currentPosRef.current;
      current.x += (target.x - current.x) * 0.16;
      current.y += (target.y - current.y) * 0.16;

      if (fpRef.current) {
        fpRef.current.style.transform = `translate3d(${current.x}px, ${current.y}px, 0)`;
      }

      if (running && activeHoverRef.current) {
        animFrameRef.current = requestAnimationFrame(loop);
      }
    };

    animFrameRef.current = requestAnimationFrame(loop);

    return () => {
      running = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [hoveredId]);

  if (!hoveredId) return null;

  // Header Bar Labels
  let urlLabel = 'kavy.dev';
  let tagLabel = 'FACT SHEET';

  switch (hoveredId) {
    case 'aegis':
      urlLabel = AEGIS_FRAMES[aegisIndex].label;
      tagLabel = AEGIS_FRAMES[aegisIndex].tag;
      break;
    case 'phish':
      urlLabel = 'phishsim-ai.onrender.com';
      tagLabel = 'REAL SCREENSHOT';
      break;
    case 'sent':
      urlLabel = 'terminal output';
      tagLabel = 'REAL SCREENSHOT';
      break;
    case 'safe':
      urlLabel = 'safeline-dvwa-waf-lab';
      tagLabel = 'IN PROGRESS';
      break;
    case 'ps':
      urlLabel = 'portswigger.net \u00b7 labs breakdown';
      tagLabel = 'VERIFIED STATS';
      break;
    case 'thm':
      urlLabel = 'tryhackme.com/p/kavysharma196';
      tagLabel = 'REAL SCREENSHOT';
      break;
    case 'td':
      urlLabel = 'techdefence.com \u00b7 internal audit';
      tagLabel = 'FACT SHEET';
      break;
    case 'drdo':
      urlLabel = 'drdo.gov.in \u00b7 defense simulation';
      tagLabel = 'FACT SHEET';
      break;
    case 'ctf':
      urlLabel = 'hackitup \u00b7 sea of secrets ctf';
      tagLabel = 'FACT SHEET';
      break;
    case 'writeups':
      urlLabel = 'tryhackme.com \u00b7 machine walkthroughs';
      tagLabel = 'FACT SHEET';
      break;
    case 'notes':
      urlLabel = 'notes.kavy.dev \u00b7 field research';
      tagLabel = 'FACT SHEET';
      break;
    case 'contact':
    case 'door':
      urlLabel = 'kavysharma196@gmail.com';
      tagLabel = 'CONTACT';
      break;
    default:
      urlLabel = 'verified-record';
      tagLabel = 'FACT SHEET';
  }

  // Render Content Per Item
  const renderContent = () => {
    switch (hoveredId) {
      // 1. AegisAgent: 3 rotating frames (overview -> setup -> hardware blocked red LED)
      case 'aegis': {
        const curFrame = AEGIS_FRAMES[aegisIndex];
        return (
          <div
            className="preview-slideshow"
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              overflow: 'hidden',
              background: curFrame.bg,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {AEGIS_FRAMES.map((frame, idx) => (
              <div
                key={frame.src}
                className="preview-slide"
                style={{
                  position: 'absolute',
                  inset: 0,
                  opacity: aegisIndex === idx ? 1 : 0,
                  transition: 'opacity 0.5s ease-in-out',
                  pointerEvents: 'none'
                }}
              >
                <img
                  src={frame.src}
                  alt={frame.alt}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    objectPosition: 'center'
                  }}
                />
              </div>
            ))}
          </div>
        );
      }

      // 2. PhishSim: landing screenshot
      case 'phish':
        return (
          <div className="preview-img-wrapper" style={{ background: '#070b14' }}>
            <img
              src="/screens/phishsim-landing.webp"
              alt="PhishSim AI landing page"
              className="preview-img"
              style={{ objectFit: 'contain', objectPosition: 'center', opacity: 1 }}
            />
          </div>
        );

      // 3. SentinelFlow: terminal screenshot
      case 'sent':
        return (
          <div className="preview-img-wrapper" style={{ background: '#0c1017' }}>
            <img
              src="/screens/sentinelflow-terminal.webp"
              alt="SentinelFlow terminal output"
              className="preview-img"
              style={{ objectFit: 'contain', objectPosition: 'center', opacity: 1 }}
            />
          </div>
        );

      // 4. SafeLine WAF Lab (DO NOT CHANGE: keep as is per user request)
      case 'safe':
        return (
          <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <img
              src="/a/safe.webp"
              alt="SafeLine dashboard before attack tests"
              style={{ width: '100%', flex: 1, minHeight: 0, objectFit: 'cover', objectPosition: 'top' }}
            />
            <p style={{ margin: 0, padding: '6px 10px', font: '500 11px var(--m)', color: 'var(--mu)', background: 'var(--surf)' }}>
              Dashboard before attack tests
            </p>
          </div>
        );

      // 5. DRDO Defense Simulation (DO NOT CHANGE: keep as is per user request)
      case 'drdo':
        return (
          <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <img
              src="/a/drdo.webp"
              alt="My MATLAB simulation"
              style={{ width: '100%', flex: 1, minHeight: 0, objectFit: 'cover', objectPosition: 'top' }}
            />
            <p style={{ margin: 0, padding: '6px 10px', font: '500 11px var(--m)', color: 'var(--mu)', background: 'var(--surf)' }}>
              My MATLAB simulation
            </p>
          </div>
        );

      // 6. PortSwigger: 120+ counter + topic chips (from prototype/hover-previews.html)
      case 'ps':
        return (
          <div className="pv2-wrap">
            <div className="pv2-box">
              <div className="pv2-counter">{site.portswigger.display}</div>
              <small className="pv2-mu">labs solved</small>
              <div className="pv2-chips">
                {['SQLi', 'XSS', 'SSTI', 'Access', 'Auth', 'Upload'].map((s, i) => (
                  <span key={s} style={{ animationDelay: `${i * 90}ms` }}>
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <p className="pv2-cap">Every lab is an attack that has to work.</p>
          </div>
        );

      // 7. TryHackMe: ring + streak from thm.json (from prototype/hover-previews.html)
      case 'thm': {
        const ringPct = Math.max(5, Math.min(99, 100 - Number(THM_RANK || 8)));
        return (
          <div className="pv2-wrap">
            <div className="pv2-box pv2-thm-row">
              <div
                className="pv2-ring"
                style={{ background: `conic-gradient(var(--h2) 0 ${ringPct}%, var(--ln) 0)` }}
              >
                <div>Top {THM_RANK}%</div>
              </div>
              <div>
                <div className="pv2-flame">{THM_STREAK_TEXT}</div>
                <small className="pv2-mu">{THM_STREAK_LABEL}</small>
              </div>
            </div>
            <p className="pv2-cap">Rank, streak and the rooms behind them.</p>
          </div>
        );
      }

      // 8. TechDefence: risk-rated findings bars, no client numbers (from prototype/hover-previews.html)
      case 'td':
        return (
          <div className="pv2-wrap">
            <div className="pv2-box">
              <div className="pv2-doc">
                <b>Findings (fictional sample)</b>
                <div style={{ background: '#c62f1c', width: '85%' }} />
                <div style={{ background: '#e8892b', width: '62%', animationDelay: '0.2s' }} />
                <div style={{ background: '#e5c63a', width: '44%', animationDelay: '0.4s' }} />
                <div style={{ background: '#2d9b57', width: '25%', animationDelay: '0.6s' }} />
              </div>
            </div>
            <p className="pv2-cap">Findings are risk-rated, each with the fix.</p>
          </div>
        );

      // 9. CTF + AI Cert: rank bar + chips (from prototype/hover-previews.html)
      case 'ctf':
        return (
          <div className="pv2-wrap">
            <div className="pv2-box" style={{ paddingTop: '24px' }}>
              <div className="pv2-sb">
                <u>under 150</u>
                <i />
              </div>
              <div className="mono pv2-mu" style={{ fontSize: '11.5px' }}>
                of ~2,500 players &middot; solo
              </div>
              <div className="pv2-chips">
                <span>HackItUp</span>
                <span>Sea of Secrets</span>
              </div>
            </div>
            <p className="pv2-cap">Sea of Secrets, Oct 2026. Solo, top of the field.</p>
          </div>
        );

      // 10. Machine writeups: terminal animation (from prototype/hover-previews.html)
      case 'writeups':
        return (
          <div className="pv2-wrap">
            <div className="pv2-box">
              <div className="pv2-term">
                <span>$ nmap -sV 10.129.x.x</span>
                <span style={{ animationDelay: '0.6s' }}>23/tcp open telnet</span>
                <span style={{ animationDelay: '1.2s' }}>$ telnet 10.129.x.x</span>
                <span style={{ animationDelay: '1.8s' }}># id &rarr; uid=0(root)</span>
              </div>
            </div>
            <p className="pv2-cap">Meow: Telnet allowed root with no password. Enumerate first.</p>
          </div>
        );

      // 11. Contact / Ground Door: designed card with Auth illustration
      case 'contact':
      case 'door':
        return (
          <div
            style={{
              padding: '16px 18px',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              background: 'var(--surf)'
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                <div>
                  <span
                    className="mono"
                    style={{
                      fontSize: '10px',
                      color: 'var(--ac)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.08em',
                      fontWeight: 600
                    }}
                  >
                    DIRECT CONTACT &middot; JODHPUR
                  </span>
                  <h4 style={{ margin: '4px 0 2px', fontSize: '15px', fontFamily: 'var(--d)', color: 'var(--ink)' }}>
                    Open to Internships &amp; Jobs
                  </h4>
                </div>
                <div style={{ flexShrink: 0, padding: '4px', background: 'var(--bg)', border: '1px solid var(--ln)', borderRadius: '8px' }}>
                  <CategoryArt category="Auth" size={36} animated={false} />
                </div>
              </div>
              <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'var(--mu)', lineHeight: 1.45 }}>
                Say hi, the door is open. Click the door or button to leave a note on my desk.
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span className="mono" style={{ fontSize: '11px', color: 'var(--ac)', fontWeight: 600 }}>
                kavysharma196@gmail.com
              </span>
              <span className="mono" style={{ fontSize: '9px', color: 'var(--mu)' }}>
                One-click copy
              </span>
            </div>
          </div>
        );

      // Default: Vulnerability Table / Notes (from prototype/hover-previews.html)
      default:
        return (
          <div className="pv2-wrap">
            <div className="pv2-box">
              <div className="pv2-mt">
                {['Sq', 'Xs', 'Id', 'Pt', 'Ba', 'Cs'].map((s, i) => (
                  <i key={s} style={{ animationDelay: `${i * 90}ms` }}>
                    {s}
                  </i>
                ))}
              </div>
            </div>
            <p className="pv2-cap">25 field notes, one per vulnerability. Click one and play with it.</p>
          </div>
        );
    }
  };

  return (
    <>
      {/* Radial Cursor Glow */}
      <div
        id="cur"
        className={curOn ? 'on' : ''}
        style={{
          transform: `translate(${curPos.x}px, ${curPos.y}px)`
        }}
      />

      {/* Floating Preview Card */}
      <div
        id="fp"
        ref={fpRef}
        className={showFp ? 'show' : ''}
        aria-hidden="true"
      >
        <div className="bar">
          <s />
          <s />
          <s />
          <span id="fpu" className="mono" style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
            {urlLabel}
          </span>
          <em id="fpl" className="mono">
            {tagLabel}
          </em>
        </div>

        <div className="scr" id="fps">
          {renderContent()}
        </div>
      </div>
    </>
  );
}
