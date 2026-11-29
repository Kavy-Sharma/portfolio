import React, { useState, useEffect, useRef } from 'react';
import statsData from '../../data/stats.json';
import CategoryArt from '../assets/art';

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

// PortSwigger 3 rings SVG component
function PortSwiggerRings() {
  const apprentice = statsData?.portswigger?.apprentice || [31, 64];
  const practitioner = statsData?.portswigger?.practitioner || [67, 175];
  const expert = statsData?.portswigger?.expert || [7, 40];
  const totalLabs = statsData?.portswiggerLabs || (apprentice[0] + practitioner[0] + expert[0]);

  const tiers = [
    { name: 'Apprentice', solved: apprentice[0], total: apprentice[1], color: '#2F9E6F', cx: 65 },
    { name: 'Practitioner', solved: practitioner[0], total: practitioner[1], color: '#2F7FD0', cx: 180 },
    { name: 'Expert', solved: expert[0], total: expert[1], color: '#E5533F', cx: 295 }
  ];

  const r = 27;
  const circumference = 2 * Math.PI * r;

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
          {totalLabs}+ labs solved
        </span>
      </div>

      <svg
        viewBox="0 0 360 105"
        width="360"
        height="105"
        style={{ display: 'block', margin: '4px auto 0' }}
        aria-label="PortSwigger progress rings"
      >
        {tiers.map((t) => {
          const pct = Math.min(100, Math.round((t.solved / t.total) * 100));
          const offset = circumference * (1 - t.solved / t.total);

          return (
            <g key={t.name}>
              {/* Background ring */}
              <circle
                cx={t.cx}
                cy={40}
                r={r}
                fill="none"
                stroke="var(--ln)"
                strokeWidth={5}
              />
              {/* Progress arc */}
              <circle
                cx={t.cx}
                cy={40}
                r={r}
                fill="none"
                stroke={t.color}
                strokeWidth={5}
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                transform={`rotate(-90 ${t.cx} 40)`}
                style={{ transition: 'stroke-dashoffset 0.8s ease' }}
              />
              {/* Inside count */}
              <text
                x={t.cx}
                y={38}
                textAnchor="middle"
                fill="var(--ink)"
                fontSize="11"
                fontWeight="700"
                fontFamily="var(--m)"
              >
                {t.solved}
              </text>
              <text
                x={t.cx}
                y={49}
                textAnchor="middle"
                fill="var(--mu)"
                fontSize="8.5"
                fontFamily="var(--m)"
              >
                /{t.total}
              </text>
              {/* Label below ring */}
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
              <text
                x={t.cx}
                y={96}
                textAnchor="middle"
                fill="var(--mu)"
                fontSize="9"
                fontFamily="var(--m)"
              >
                {pct}%
              </text>
            </g>
          );
        })}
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
        const tx = e.clientX + 380 > window.innerWidth ? e.clientX - 382 : e.clientX + 22;
        const ty = Math.max(10, Math.min(window.innerHeight - 260, e.clientY - 60));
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
        fpRef.current.style.transform = `translate(${current.x}px, ${current.y}px)`;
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
              style={{ width: '100%', height: '178px', objectFit: 'cover', objectPosition: 'top' }}
            />
            <p style={{ margin: 0, padding: '7px 12px', font: '500 11px var(--m)', color: 'var(--mu)', background: 'var(--surf)' }}>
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
              style={{ width: '100%', height: '178px', objectFit: 'cover', objectPosition: 'top' }}
            />
            <p style={{ margin: 0, padding: '7px 12px', font: '500 11px var(--m)', color: 'var(--mu)', background: 'var(--surf)' }}>
              My MATLAB simulation
            </p>
          </div>
        );

      // 6. PortSwigger: 3 rings SVG card
      case 'ps':
        return <PortSwiggerRings />;

      // 7. TryHackMe: verified profile screenshot
      case 'thm':
        return (
          <div className="preview-img-wrapper" style={{ background: '#171d2d' }}>
            <img
              src="/screens/thm-profile.webp"
              alt="TryHackMe verified profile Top 8%"
              className="preview-img"
              style={{ objectFit: 'contain', objectPosition: 'center', opacity: 1 }}
            />
          </div>
        );

      // 8. TechDefence: designed card with Access illustration
      case 'td':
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
                    VAPT INTERNSHIP &middot; JUN&ndash;JUL 2026
                  </span>
                  <h4 style={{ margin: '4px 0 2px', fontSize: '15px', fontFamily: 'var(--d)', color: 'var(--ink)' }}>
                    TechDefence
                  </h4>
                </div>
                <div style={{ flexShrink: 0, padding: '4px', background: 'var(--bg)', border: '1px solid var(--ln)', borderRadius: '8px' }}>
                  <CategoryArt category="Access" size={36} animated={false} />
                </div>
              </div>
              <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'var(--mu)', lineHeight: 1.45 }}>
                Worked on network VAPT with Nessus and Nmap, firewall reviews, CIS configuration audits, and web testing.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
              <span className="mono" style={{ fontSize: '9px', padding: '2px 6px', borderRadius: '4px', background: 'var(--bg)', color: 'var(--ink)', border: '1px solid var(--ln)' }}>
                Network VAPT
              </span>
              <span className="mono" style={{ fontSize: '9px', padding: '2px 6px', borderRadius: '4px', background: 'var(--bg)', color: 'var(--ink)', border: '1px solid var(--ln)' }}>
                Burp Suite
              </span>
              <span className="mono" style={{ fontSize: '9px', padding: '2px 6px', borderRadius: '4px', background: 'var(--bg)', color: 'var(--ink)', border: '1px solid var(--ln)' }}>
                Nessus
              </span>
              <span className="mono" style={{ marginLeft: 'auto', fontSize: '9px', color: 'var(--mu)' }}>
                20+ Clients
              </span>
            </div>
          </div>
        );

      // 9. CTF + AI Cert: designed card with Logic illustration
      case 'ctf':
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
                    ACHIEVEMENTS &middot; OCT 2026 &amp; SEP 2026
                  </span>
                  <h4 style={{ margin: '4px 0 2px', fontSize: '15px', fontFamily: 'var(--d)', color: 'var(--ink)' }}>
                    Sea of Secrets CTF &amp; AI Security
                  </h4>
                </div>
                <div style={{ flexShrink: 0, padding: '4px', background: 'var(--bg)', border: '1px solid var(--ln)', borderRadius: '8px' }}>
                  <CategoryArt category="Logic" size={36} animated={false} />
                </div>
              </div>
              <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'var(--mu)', lineHeight: 1.45 }}>
                Solo rank under 150 in Sea of Secrets CTF. Certified in AI Security (AI Security University).
              </p>
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
              <span className="mono" style={{ fontSize: '9px', padding: '2px 6px', borderRadius: '4px', background: 'var(--bg)', color: 'var(--ink)', border: '1px solid var(--ln)' }}>
                HackItUp CTF
              </span>
              <span className="mono" style={{ fontSize: '9px', padding: '2px 6px', borderRadius: '4px', background: 'var(--bg)', color: 'var(--ink)', border: '1px solid var(--ln)' }}>
                AI Security Univ
              </span>
              <span className="mono" style={{ marginLeft: 'auto', fontSize: '9px', color: 'var(--mu)' }}>
                Top 6%
              </span>
            </div>
          </div>
        );

      // 10. Machine writeups: designed card with Machines illustration
      case 'writeups':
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
                    TRYHACKME &middot; WALKTHROUGHS
                  </span>
                  <h4 style={{ margin: '4px 0 2px', fontSize: '15px', fontFamily: 'var(--d)', color: 'var(--ink)' }}>
                    Machine Write-ups
                  </h4>
                </div>
                <div style={{ flexShrink: 0, padding: '4px', background: 'var(--bg)', border: '1px solid var(--ln)', borderRadius: '8px' }}>
                  <CategoryArt category="Machines" size={36} animated={false} />
                </div>
              </div>
              <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'var(--mu)', lineHeight: 1.45 }}>
                Step-by-step walkthroughs of vulnerable practice boxes. RootMe, Kenobi, Basic Pentesting, Lame.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
              <span className="mono" style={{ fontSize: '9px', padding: '2px 6px', borderRadius: '4px', background: 'var(--bg)', color: 'var(--ink)', border: '1px solid var(--ln)' }}>
                Enumeration
              </span>
              <span className="mono" style={{ fontSize: '9px', padding: '2px 6px', borderRadius: '4px', background: 'var(--bg)', color: 'var(--ink)', border: '1px solid var(--ln)' }}>
                Privilege Escalation
              </span>
              <span className="mono" style={{ marginLeft: 'auto', fontSize: '9px', color: 'var(--mu)' }}>
                4 Boxes
              </span>
            </div>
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

      // Default: Vulnerability Table / Notes (with Files illustration)
      default:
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
                    FIELD RESEARCH &middot; 2-MIN READS
                  </span>
                  <h4 style={{ margin: '4px 0 2px', fontSize: '15px', fontFamily: 'var(--d)', color: 'var(--ink)' }}>
                    Vulnerability Table
                  </h4>
                </div>
                <div style={{ flexShrink: 0, padding: '4px', background: 'var(--bg)', border: '1px solid var(--ln)', borderRadius: '8px' }}>
                  <CategoryArt category="Files" size={36} animated={false} />
                </div>
              </div>
              <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'var(--mu)', lineHeight: 1.45 }}>
                Short, plain-language field notes cut from real lab exercises: how it breaks and how to fix it.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
              <span className="mono" style={{ fontSize: '9px', padding: '2px 6px', borderRadius: '4px', background: 'var(--bg)', color: 'var(--ink)', border: '1px solid var(--ln)' }}>
                Web Security
              </span>
              <span className="mono" style={{ fontSize: '9px', padding: '2px 6px', borderRadius: '4px', background: 'var(--bg)', color: 'var(--ink)', border: '1px solid var(--ln)' }}>
                Networks
              </span>
              <span className="mono" style={{ marginLeft: 'auto', fontSize: '9px', color: 'var(--mu)' }}>
                Interactive /notes
              </span>
            </div>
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
