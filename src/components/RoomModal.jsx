import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { navigateWithReveal } from '../utils/transitionNavigate';

const MAIL = 'kavysharma196@gmail.com';

export default function RoomModal({
  isOpen,
  onClose,
  isDark,
  onToggleTheme,
  flagsCount = 0,
  onToast
}) {
  const navigate = useNavigate();
  const [selectedHotspot, setSelectedHotspot] = useState(null);
  const [noteName, setNoteName] = useState('');
  const [noteFrom, setNoteFrom] = useState('');
  const [noteMsg, setNoteMsg] = useState('');
  const [isSending, setIsSending] = useState(false);
  const rscrollRef = useRef(null);
  const infoRef = useRef(null);

  // Time in Jodhpur / Kolkata
  const [kolkataTime, setKolkataTime] = useState('');
  const [timeAngles, setTimeAngles] = useState({ h: 0, m: 0 });

  useEffect(() => {
    const updateTime = () => {
      try {
        const timeStr = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit'
        }).format(new Date());
        setKolkataTime(timeStr);
        const [h, m] = timeStr.split(':').map(Number);
        setTimeAngles({ h, m });
      } catch (e) {
        setKolkataTime('12:00');
        setTimeAngles({ h: 12, m: 0 });
      }
    };
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  // Center scroll horizontally and trigger entrance ease-in animation on open
  useEffect(() => {
    if (isOpen) {
      if (rscrollRef.current) {
        const w = rscrollRef.current;
        w.scrollLeft = (w.scrollWidth - w.clientWidth) / 2;
      }

      const calm = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!calm) {
        const sc = document.querySelector('.rscene');
        if (sc) {
          sc.animate(
            [
              { transform: 'scale(1.7) translateY(6%)', filter: 'blur(8px)' },
              { transform: 'scale(1)', filter: 'blur(0)' }
            ],
            { duration: 1500, easing: 'cubic-bezier(.16,1,.3,1)' }
          );
        }
      }
    }
  }, [isOpen]);

  // Handle Esc key to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (isOpen && e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Mouse parallax across window when room is open
  useEffect(() => {
    if (!isOpen) return;
    const handleMove = (e) => {
      const calm = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (calm || e.pointerType === 'touch') return;
      const sc = document.querySelector('.rscene');
      if (!sc) return;
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      sc.querySelectorAll('.lyr').forEach((l) => {
        const z = parseFloat(l.getAttribute('data-z') || 0);
        l.style.transform = `translate(${-x * z}px, ${-y * z * 0.5}px)`;
      });
    };
    window.addEventListener('pointermove', handleMove);
    return () => window.removeEventListener('pointermove', handleMove);
  }, [isOpen]);

  const handleCopyMail = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(MAIL).then(
        () => onToast && onToast('Email copied'),
        () => onToast && onToast('Select the address and copy it')
      );
    } else if (onToast) {
      onToast('Select the address and copy it');
    }
  };

  const handleSealAndCopyNote = async () => {
    const text = `To: ${MAIL}\nFrom: ${noteName || '(name)'}, ${noteFrom || '(team)'}\n\n${noteMsg || 'Hello Kavy,'}`;
    
    // Copy formatted note to clipboard
    let copied = false;
    if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch (e) {}
    }

    // Try sending directly via Web3Forms API using the key from env
    const formKey = import.meta.env.VITE_FORM_KEY || import.meta.env.FORM_KEY || '885a2c8a-0b6e-4e9d-92b4-b1dd793e3035';
    if (formKey && noteMsg.trim()) {
      setIsSending(true);
      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: formKey,
            name: noteName || 'Anonymous Visitor',
            from_entity: noteFrom || 'Portfolio Visitor',
            message: noteMsg,
            email: 'kavysharma196@gmail.com',
            subject: `Portfolio Room Note from ${noteName || 'Visitor'}`
          })
        });
        const data = await res.json();
        if (data.success) {
          if (onToast) onToast('Note sent to Kavy and copied to clipboard.');
          setNoteMsg('');
          setIsSending(false);
          return;
        }
      } catch (err) {
        // Fall through to clipboard toast on network error
      }
      setIsSending(false);
    }

    if (copied) {
      if (onToast) onToast('Note copied. Paste it into your email.');
    } else {
      const msgEl = document.getElementById('nMsg');
      if (msgEl) {
        msgEl.value = text;
        msgEl.select();
      }
      if (onToast) onToast('Select and copy the note');
    }
  };

  const handleHotspotSelect = (id) => {
    setSelectedHotspot(id);
    if (infoRef.current) {
      infoRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  };

  // Parallax on mouse move directly over container
  const handlePointerMove = (e) => {
    const calm = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm || e.pointerType === 'touch') return;
    const sc = document.querySelector('.rscene');
    if (!sc) return;
    const x = e.clientX / window.innerWidth - 0.5;
    const y = e.clientY / window.innerHeight - 0.5;
    sc.querySelectorAll('.lyr').forEach((l) => {
      const z = parseFloat(l.getAttribute('data-z') || 0);
      l.style.transform = `translate(${-x * z}px, ${-y * z * 0.5}px)`;
    });
  };

  if (!isOpen) return null;

  // Colors & SVG props based on night/day
  const night = isDark;
  const C = night
    ? {
        w1: '#20243a',
        w2: '#34324a',
        side: '#171a2b',
        ceil: '#12141f',
        sky1: '#070b24',
        sky2: '#3b3266'
      }
    : {
        w1: '#c9ad8c',
        w2: '#e6d2b3',
        side: '#a98d70',
        ceil: '#8d745c',
        sky1: '#6fbbe8',
        sky2: '#ffe6bd'
      };

  const { h, m } = timeAngles;
  const hourAngle = ((h % 12 + m / 60) / 6) * Math.PI;
  const minAngle = (m / 30) * Math.PI;

  const books = (x0, y, cols) => {
    let x = x0;
    return cols.map(([c, w, ht, t], idx) => {
      const el = (
        <g key={idx}>
          <rect x={x} y={y - ht} width={w} height={ht} rx="2" fill={c} />
          <rect x={x} y={y - ht + 8} width={w} height="3" fill="#fff" opacity="0.35" />
          {t && (
            <text
              transform={`translate(${x + w / 2 + 4} ${y - 8}) rotate(-90)`}
              fontSize="11"
              fill="#fff"
              opacity="0.85"
            >
              {t}
            </text>
          )}
        </g>
      );
      x += w + 2;
      return el;
    });
  };

  return (
    <div
      className="layer room"
      id="page"
      data-lenis-prevent
      onPointerMove={handlePointerMove}
      style={{ overflow: 'auto' }}
    >
      {/* Header */}
      <div className="phead">
        <div className="wrap">
          <button type="button" className="btn" onClick={onClose} data-close>
            &larr; Back
          </button>
          <span className="mono">Inside &middot; my room</span>
          <div className="row">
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
        </div>
      </div>

      <div className="rwrap">
        {/* Room Illustration */}
        <div className="rscroll" ref={rscrollRef}>
          <div className="rscene">
            <svg
              viewBox="0 0 1200 720"
              aria-label="My room: a desk with a telephone, letter, cards, resume and chai"
            >
              <defs>
                <linearGradient id="wl" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={C.w1} />
                  <stop offset="1" stopColor={C.w2} />
                </linearGradient>
                <linearGradient id="fl" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#3a2415" />
                  <stop offset="0.35" stopColor="#74492a" />
                  <stop offset="1" stopColor="#3b2514" />
                </linearGradient>
                <linearGradient id="dk" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#6d4326" />
                  <stop offset="0.5" stopColor="#a97248" />
                  <stop offset="1" stopColor="#8a5a35" />
                </linearGradient>
                <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={C.sky1} />
                  <stop offset="1" stopColor={C.sky2} />
                </linearGradient>
                <linearGradient id="brass" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#7a5a20" />
                  <stop offset="0.45" stopColor="#f1d58a" />
                  <stop offset="1" stopColor="#8a6724" />
                </linearGradient>
                <linearGradient id="red" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#e0604c" />
                  <stop offset="0.5" stopColor="#a8321f" />
                  <stop offset="1" stopColor="#5f170d" />
                </linearGradient>
                <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#ffdf9a" stopOpacity={night ? 0.55 : 0.28} />
                  <stop offset="1" stopColor="#ffdf9a" stopOpacity="0" />
                </linearGradient>
                <radialGradient id="glw">
                  <stop offset="0" stopColor="#ffd98a" stopOpacity={night ? 0.8 : 0.35} />
                  <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="vig" cx="0.5" cy="0.55" r="0.75">
                  <stop offset="0.55" stopColor="#000" stopOpacity="0" />
                  <stop offset="1" stopColor="#000" stopOpacity={night ? 0.7 : 0.45} />
                </radialGradient>
                <filter id="blur" x="-60%" y="-200%" width="220%" height="500%">
                  <feGaussianBlur stdDeviation="8" />
                </filter>
                <filter id="grain">
                  <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
                  <feColorMatrix values="0 0 0 0 .5 0 0 0 0 .4 0 0 0 0 .3 0 0 0 .5 0" />
                </filter>
              </defs>

              {/* Layer 1: Architecture & background (z=5) */}
              <g className="lyr" data-z="5">
                <path d="M-20-20H1220L1110 55H90Z" fill={C.ceil} />
                <path d="M-20-20L90 55V495L-20 600Z" fill={C.side} />
                <path d="M1220-20L1110 55V495L1220 600Z" fill={C.side} />
                <rect x="90" y="55" width="1020" height="440" fill="url(#wl)" />

                {/* Floor planks */}
                <path d="M-20 600L90 495H1110L1220 600V740H-20Z" fill="url(#fl)" />
                <g stroke="#00000055" strokeWidth="2">
                  {[-500, -250, -30, 190, 400, 600, 800, 1010, 1230, 1450, 1700].map((x, idx) => (
                    <line
                      key={idx}
                      x1={600 + (x - 600) * 0.4}
                      y1="495"
                      x2={600 + (x - 600) * 1.25}
                      y2="740"
                    />
                  ))}
                </g>

                {/* Wainscoting */}
                <rect x="90" y="390" width="1020" height="105" fill="#6e4a2e" opacity={night ? 0.55 : 0.8} />
                {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                  <rect
                    key={i}
                    x={108 + i * 125}
                    y="408"
                    width="100"
                    height="70"
                    rx="3"
                    fill="none"
                    stroke="#000"
                    strokeOpacity="0.28"
                    strokeWidth="4"
                  />
                ))}
                <rect x="90" y="384" width="1020" height="9" fill="#4a2f1b" />
                <rect x="90" y="490" width="1020" height="9" fill="#2e1c10" />

                {/* Window */}
                <rect x="150" y="105" width="220" height="250" fill="url(#sky)" />
                <circle cx="310" cy="160" r="24" fill={night ? '#f4f1d8' : '#fff3a8'} />
                {night &&
                  [170, 215, 255, 345, 190, 290].map((x, i) => (
                    <circle key={i} cx={x} cy={125 + i * 21} r="1.8" fill="#fff" />
                  ))}
                <path
                  d="M150 300h30v-38h12q18-30 36 0h14v38h22v-64h30v64h20v-30h32v30h24v55H150z"
                  fill={night ? '#121026' : '#a0775c'}
                />
                {night &&
                  [200, 262, 305, 345].map((x, i) => (
                    <rect key={i} x={x} y={312 + (i % 2) * 12} width="6" height="8" fill="#ffd98a" />
                  ))}
                <g fill="none" stroke="#4a2f1b" strokeWidth="12">
                  <rect x="150" y="105" width="220" height="250" />
                  <path d="M260 105V355M150 222H370" strokeWidth="6" />
                </g>
                <rect x="136" y="355" width="248" height="14" fill="#5a3a22" />
                <rect x="128" y="88" width="264" height="8" rx="4" fill="url(#brass)" />
                <path
                  d="M130 94h52q-8 110-30 150q14 60 6 130h-30zM390 94h-52q8 110 30 150q-14 60-6 130h30z"
                  fill={night ? '#3d2a55' : '#a3483a'}
                />
                <path
                  d="M140 100q4 140-6 260M380 100q-4 140 6 260M158 100q0 90-12 130M362 100q0 90 12 130"
                  stroke="#000"
                  strokeOpacity="0.25"
                  strokeWidth="5"
                  fill="none"
                />
                <path d="M150 369L370 369L520 720L60 720Z" fill="url(#cone)" opacity={night ? 0.25 : 0.8} />

                {/* Clock */}
                <circle cx="606" cy="158" r="54" fill="#000" opacity="0.25" filter="url(#blur)" />
                <circle cx="600" cy="150" r="52" fill="#f8efe0" stroke="url(#brass)" strokeWidth="10" />
                {[...Array(12)].map((_, i) => (
                  <line
                    key={i}
                    x1="600"
                    y1="105"
                    x2="600"
                    y2="112"
                    stroke="#241710"
                    strokeWidth="2"
                    transform={`rotate(${i * 30} 600 150)`}
                  />
                ))}
                {/* Hour hand */}
                <line
                  x1="600"
                  y1="150"
                  x2={600 + 26 * Math.sin(hourAngle)}
                  y2={150 - 26 * Math.cos(hourAngle)}
                  stroke="#241710"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                {/* Minute hand */}
                <line
                  x1="600"
                  y1="150"
                  x2={600 + 38 * Math.sin(minAngle)}
                  y2={150 - 38 * Math.cos(minAngle)}
                  stroke="#241710"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <circle cx="600" cy="150" r="4" fill="#a8321f" />
                <text x="600" y="228" textAnchor="middle" fontSize="15" fill={night ? '#e9e2f5' : '#3a2312'}>
                  {kolkataTime || '12:00'} in Jodhpur
                </text>

                {/* Bookshelves */}
                <rect x="912" y="272" width="190" height="12" fill="#4a2f1b" />
                <rect x="912" y="368" width="190" height="12" fill="#4a2f1b" />
                {books(920, 272, [
                  ['#0a6670', 20, 86, 'NETWORKS'],
                  ['#a8321f', 18, 76, 'WEB'],
                  ['#2b3a67', 24, 92, 'LINUX'],
                  ['#c58a2b', 16, 70],
                  ['#3f6b45', 22, 84, 'AI SEC'],
                  ['#6b4a78', 18, 78],
                  ['#8a5a35', 20, 66]
                ])}
                {books(920, 368, [
                  ['#555a66', 18, 66],
                  ['#2b3a67', 20, 72, 'PYTHON'],
                  ['#a8321f', 16, 60],
                  ['#0a6670', 22, 76, 'MATLAB']
                ])}
                <rect x="1022" y="342" width="62" height="26" rx="3" fill="#1d2330" />
                <circle cx="1034" cy="355" r="3" fill="#7dffb0" />
                <circle cx="1046" cy="355" r="3" fill="#ffd98a" />
                <path d="M1068 342v-16" stroke="#1d2330" strokeWidth="4" />

                {/* Ceiling Hatch */}
                <g
                  className={`hot ${selectedHotspot === 'hatch' ? 'sel' : ''}`}
                  tabIndex="0"
                  role="button"
                  data-room="hatch"
                  aria-label="Ceiling hatch"
                  onClick={() => handleHotspotSelect('hatch')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleHotspotSelect('hatch');
                    }
                  }}
                >
                  <path d="M548 8H652L640 44H560Z" fill="#4a2f1b" stroke="#2e1c10" strokeWidth="3" />
                  <circle cx="628" cy="30" r="5" fill="url(#brass)" />
                  <text className="tip" x="600" y="78" textAnchor="middle">
                    Ceiling hatch
                  </text>
                </g>

                {/* Calendar */}
                <rect x="752" y="122" width="140" height="170" rx="8" fill="#000" opacity="0.3" filter="url(#blur)" />
                <g
                  className={`hot ${selectedHotspot === 'cal' ? 'sel' : ''}`}
                  tabIndex="0"
                  role="button"
                  aria-label="Calendar"
                  onClick={() => handleHotspotSelect('cal')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleHotspotSelect('cal');
                    }
                  }}
                >
                  <rect x="745" y="112" width="140" height="170" rx="8" fill="#fdf8ee" />
                  <rect x="745" y="112" width="140" height="42" rx="8" fill="#a8321f" />
                  <circle cx="775" cy="112" r="6" fill="url(#brass)" />
                  <circle cx="855" cy="112" r="6" fill="url(#brass)" />
                  <text x="815" y="140" textAnchor="middle" fontSize="18" fill="#fff" fontWeight="700">
                    JAN 2027
                  </text>
                  <text x="815" y="232" textAnchor="middle" fontSize="60" fontWeight="800" fill="#2b1d13">
                    1st
                  </text>
                  <text x="815" y="262" textAnchor="middle" fontSize="14" fill="#6b4427">
                    week
                  </text>
                  <text className="tip" x="815" y="322" textAnchor="middle">
                    Calendar
                  </text>
                </g>
              </g>

              {/* Layer 2: Desk and objects (z=11) */}
              <g className="lyr" data-z="11">
                {/* Lamp */}
                <path d="M470 0V170" stroke="#1b120c" strokeWidth="4" />
                <path d="M422 222L300 540H660L518 222Z" fill="url(#cone)" />
                <path d="M420 222q6-52 50-54q44 2 50 54Z" fill="url(#brass)" />
                <ellipse cx="470" cy="222" rx="50" ry="8" fill="#fff0c2" />
                <ellipse cx="470" cy="520" rx="330" ry="120" fill="url(#glw)" />

                {/* Desk Shadow & Legs */}
                <ellipse cx="600" cy="690" rx="520" ry="46" fill="#000" opacity="0.4" filter="url(#blur)" />
                <path d="M170 592h30l-8 118h-18zM1000 592h30l-4 118h-18z" fill="#3d2616" />

                {/* Desk Top */}
                <path d="M180 470H1020L1090 562H110Z" fill="url(#dk)" />
                <g stroke="#4a2a14" strokeOpacity="0.45" fill="none" strokeWidth="2">
                  <path d="M160 497q220-12 430 2t450-4M135 530q300 14 520-3t420 6M190 482q180 8 330-1t480 3" />
                </g>
                <rect x="110" y="562" width="980" height="30" fill="#55351e" />
                <rect x="110" y="562" width="980" height="3" fill="#d19a6a" opacity="0.6" />
                <rect x="520" y="568" width="160" height="18" rx="3" fill="#3d2616" />
                <circle cx="600" cy="577" r="5" fill="url(#brass)" />

                {/* Laptop */}
                <ellipse cx="600" cy="505" rx="90" ry="10" fill="#000" opacity="0.45" filter="url(#blur)" />
                <g transform="translate(505 320)">
                  <rect width="190" height="130" rx="10" fill="#23252d" stroke="#4b4f5e" />
                  <rect x="9" y="9" width="172" height="108" rx="4" fill="#0d1b2a" />
                  <g fontFamily="monospace" fontSize="12" fill="#7dffb0">
                    <text x="18" y="32">$ whoami</text>
                    <text x="18" y="50">kavy</text>
                    <text x="18" y="72">$ status</text>
                    <text x="18" y="90">door: open</text>
                  </g>
                  <rect x="18" y="100" width="8" height="12" fill="#7dffb0">
                    <animate attributeName="opacity" values="1;0;1" dur="1s" repeatCount="indefinite" />
                  </rect>
                  <path d="M9 9H110L50 117H9Z" fill="#fff" opacity="0.06" />
                  <path d="M80 130h30l6 40H74z" fill="#3a3d48" />
                  <ellipse cx="95" cy="172" rx="52" ry="7" fill="#4b4f5e" />
                </g>
                <path d="M525 522h150l12 28H513z" fill="#2b2d36" />
                <g stroke="#8b90a3" strokeWidth="3" strokeDasharray="8 4">
                  <path d="M530 529h140M527 537h146M524 545h152" />
                </g>

                {/* Telephone Hotspot */}
                <ellipse cx="262" cy="528" rx="90" ry="10" fill="#000" opacity="0.45" filter="url(#blur)" />
                <g
                  className={`hot ${selectedHotspot === 'phone' ? 'sel' : ''}`}
                  tabIndex="0"
                  role="button"
                  aria-label="Telephone"
                  onClick={() => handleHotspotSelect('phone')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleHotspotSelect('phone');
                    }
                  }}
                >
                  <path d="M196 528q4-58 34-58h62q32 0 36 58q-66 8-132 0Z" fill="url(#red)" />
                  <path
                    d="M184 466q78-66 156 0q4 12-14 20q-20 2-22-18q-42-20-84 0q-2 20-24 18q-16-8-12-20Z"
                    fill="url(#red)"
                  />
                  <path d="M200 452q62-40 124 0" stroke="#fff" strokeOpacity="0.3" strokeWidth="4" fill="none" />
                  <circle cx="262" cy="501" r="23" fill="#f3e7d2" stroke="url(#brass)" strokeWidth="3" />
                  {[...Array(10)].map((_, i) => (
                    <circle
                      key={i}
                      cx={262 + 15 * Math.cos(i * 0.58)}
                      cy={501 + 15 * Math.sin(i * 0.58)}
                      r="3.2"
                      fill="#3a2312"
                    />
                  ))}
                  <path
                    d="M190 480q-50 20-20 45t40 8"
                    stroke="#5f170d"
                    strokeWidth="4"
                    fill="none"
                    strokeDasharray="5 2"
                  />
                  <text className="tip" x="262" y="585" textAnchor="middle">
                    Telephone
                  </text>
                </g>

                {/* Letter Hotspot */}
                <ellipse cx="435" cy="532" rx="80" ry="7" fill="#000" opacity="0.45" filter="url(#blur)" />
                <g
                  className={`hot ${selectedHotspot === 'letter' ? 'sel' : ''}`}
                  tabIndex="0"
                  role="button"
                  aria-label="Write a note"
                  onClick={() => handleHotspotSelect('letter')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleHotspotSelect('letter');
                    }
                  }}
                >
                  <path d="M362 528l22-56h118l-18 56z" fill="#fdf8ee" />
                  <path d="M384 474l44 32 72-32" fill="none" stroke="#c9b390" strokeWidth="3" />
                  <circle cx="434" cy="504" r="10" fill="url(#red)" />
                  <path d="M492 516l34-46" stroke="#1f2a4d" strokeWidth="9" strokeLinecap="round" />
                  <path d="M514 486l12-16" stroke="url(#brass)" strokeWidth="9" />
                  <text className="tip" x="432" y="585" textAnchor="middle">
                    Write a note
                  </text>
                </g>

                {/* Cards Hotspot */}
                <ellipse cx="762" cy="530" rx="60" ry="6" fill="#000" opacity="0.45" filter="url(#blur)" />
                <g
                  className={`hot ${selectedHotspot === 'cards' ? 'sel' : ''}`}
                  tabIndex="0"
                  role="button"
                  aria-label="My cards"
                  onClick={() => handleHotspotSelect('cards')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleHotspotSelect('cards');
                    }
                  }}
                >
                  <path d="M718 530l10-34h82l-10 34z" fill="#c9b390" />
                  <path d="M718 522l10-34h82l-10 34z" fill="#e9dcc4" />
                  <path d="M720 512l12-40h82l-12 40z" fill="#fff" />
                  <text x="767" y="494" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0a6670">
                    KAVY
                  </text>
                  <text className="tip" x="762" y="585" textAnchor="middle">
                    My cards
                  </text>
                </g>

                {/* Folder (Resume) Hotspot */}
                <ellipse cx="908" cy="530" rx="76" ry="7" fill="#000" opacity="0.45" filter="url(#blur)" />
                <g
                  className={`hot ${selectedHotspot === 'folder' ? 'sel' : ''}`}
                  tabIndex="0"
                  role="button"
                  aria-label="Resume"
                  onClick={() => handleHotspotSelect('folder')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleHotspotSelect('folder');
                    }
                  }}
                >
                  <path d="M842 528l20-70h45l12 12h55l-20 58z" fill="#b9862f" />
                  <path d="M868 488l12-34h86l-10 34z" fill="#fdf8ee" />
                  <path d="M849 528l16-48h112l-23 48z" fill="#eabf66" />
                  <text x="910" y="510" textAnchor="middle" fontSize="14" fontWeight="700" fill="#4a2f1b">
                    RESUME
                  </text>
                  <text className="tip" x="908" y="585" textAnchor="middle">
                    Resume
                  </text>
                </g>

                {/* Chai Hotspot */}
                <ellipse cx="1030" cy="532" rx="38" ry="6" fill="#000" opacity="0.45" filter="url(#blur)" />
                <g
                  className={`hot ${selectedHotspot === 'chai' ? 'sel' : ''}`}
                  tabIndex="0"
                  role="button"
                  aria-label="Chai"
                  onClick={() => handleHotspotSelect('chai')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleHotspotSelect('chai');
                    }
                  }}
                >
                  <ellipse cx="1030" cy="524" rx="40" ry="8" fill="#d8cdb8" />
                  <path d="M1005 478h50l-6 44h-38z" fill="#f8efe0" />
                  <ellipse cx="1030" cy="478" rx="25" ry="6" fill="#a8672f" stroke="#f8efe0" strokeWidth="3" />
                  <path d="M1055 486q22 6-4 22" fill="none" stroke="#f8efe0" strokeWidth="7" />
                  <g stroke="#fff" strokeWidth="3" fill="none">
                    <path d="M1020 468q-10-15 0-28t0-26">
                      <animate attributeName="opacity" values=".1;.7;.1" dur="2.6s" repeatCount="indefinite" />
                    </path>
                    <path d="M1040 468q10-15 0-28">
                      <animate attributeName="opacity" values=".7;.1;.7" dur="2.6s" repeatCount="indefinite" />
                    </path>
                  </g>
                  <text className="tip" x="1030" y="585" textAnchor="middle">
                    Chai
                  </text>
                </g>
              </g>

              {/* Layer 3: Foreground potted plant & chair (z=24) */}
              <g className="lyr" data-z="24">
                <path
                  d="M60 650q-40-100 12-140q8 66 22 78q-2-112 40-134q12 90-16 148q34-68 70-70q-8 66-58 110z"
                  fill="#2f6240"
                />
                <path
                  d="M94 590q-4-70 36-124M72 512q10 40 22 76"
                  stroke="#8fc29a"
                  strokeWidth="2"
                  fill="none"
                  opacity="0.6"
                />
                <path d="M52 646h100l-16 94H68z" fill="#a8583a" />
                <rect x="46" y="636" width="112" height="16" rx="4" fill="#c06c48" />
                <path
                  d="M778 740V640q0-34 34-34h100q34 0 34 34v100"
                  fill="none"
                  stroke="#1d1410"
                  strokeWidth="22"
                />
                <path d="M790 640h144v52H790z" fill="#2c1d15" />
              </g>

              {/* Vignette & Grain */}
              <rect width="1200" height="720" fill="url(#vig)" pointerEvents="none" />
              <rect width="1200" height="720" filter="url(#grain)" opacity="0.16" pointerEvents="none" />
            </svg>
          </div>
        </div>

        {/* Buttons Row */}
        <div className="row rbtns" style={{ justifyContent: 'center' }}>
          {[
            ['phone', 'The telephone'],
            ['letter', 'Leave a note on my desk'],
            ['cal', 'The calendar'],
            ['cards', 'My cards'],
            ['folder', 'The folder with my name'],
            ['chai', 'Chai'],
            ['hatch', 'The ceiling hatch']
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              className={`btn ${selectedHotspot === k ? 'p' : ''}`}
              data-room={k}
              onClick={() => handleHotspotSelect(k)}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Info Card */}
        <div className="panel card" id="info" ref={infoRef} aria-live="polite">
          {!selectedHotspot && (
            <>
              <h3>You are in.</h3>
              <p>
                Pick up the telephone, leave a note, or check the calendar. Everything on this desk is a way to reach me.
              </p>
            </>
          )}

          {selectedHotspot === 'phone' && (
            <>
              <h3 style={{ marginBottom: '8px' }}>The telephone</h3>
              <p>Mail is the fastest line to me.</p>
              <p style={{ marginTop: '8px' }}>
                <b style={{ userSelect: 'all' }}>{MAIL}</b>
              </p>
              <div className="row" style={{ marginTop: '10px' }}>
                <button type="button" className="btn p" onClick={handleCopyMail}>
                  Copy address
                </button>
                <a className="btn" href={`mailto:${MAIL}`}>
                  Open mail app
                </a>
              </div>
            </>
          )}

          {selectedHotspot === 'letter' && (
            <>
              <h3 style={{ marginBottom: '8px' }}>Leave a note on my desk</h3>
              <div style={{ display: 'grid', gap: '8px' }}>
                <input
                  id="nName"
                  value={noteName}
                  onChange={(e) => setNoteName(e.target.value)}
                  placeholder="Your name"
                  aria-label="Your name"
                />
                <input
                  id="nFrom"
                  value={noteFrom}
                  onChange={(e) => setNoteFrom(e.target.value)}
                  placeholder="Company or team"
                  aria-label="Company or team"
                />
                <textarea
                  id="nMsg"
                  rows="3"
                  value={noteMsg}
                  onChange={(e) => setNoteMsg(e.target.value)}
                  placeholder="What is on your mind?"
                  aria-label="Message"
                />
                <div className="row" style={{ marginTop: '4px' }}>
                  <button
                    type="button"
                    className="btn p"
                    onClick={handleSealAndCopyNote}
                    disabled={isSending}
                  >
                    {isSending ? 'Sending note...' : 'Seal and send note'}
                  </button>
                  <a
                    className="btn"
                    href={`mailto:${MAIL}?subject=${encodeURIComponent(
                      `Note from ${noteName || 'Visitor'}`
                    )}&body=${encodeURIComponent(
                      `To: ${MAIL}\nFrom: ${noteName || '(name)'}, ${noteFrom || '(team)'}\n\n${noteMsg || 'Hello Kavy,'}`
                    )}`}
                  >
                    Open in mail
                  </a>
                </div>
                <p className="mono">Sends note directly to Kavy and copies to clipboard.</p>
              </div>
            </>
          )}

          {selectedHotspot === 'cal' && (
            <>
              <h3 style={{ marginBottom: '8px' }}>The calendar</h3>
              <p>
                Final year at MBM University. Free to start from the <b>first week of January 2027</b>. Open to moving from Jodhpur.
              </p>
            </>
          )}

          {selectedHotspot === 'cards' && (
            <>
              <h3 style={{ marginBottom: '8px' }}>My cards</h3>
              <div className="row">
                <a className="btn" target="_blank" rel="noopener noreferrer" href="https://linkedin.com/in/kavysharma">
                  LinkedIn
                </a>
                <a className="btn" target="_blank" rel="noopener noreferrer" href="https://github.com/Kavy-Sharma">
                  GitHub
                </a>
                <a className="btn" target="_blank" rel="noopener noreferrer" href="https://tryhackme.com/p/kavysharma196">
                  TryHackMe
                </a>
              </div>
            </>
          )}

          {selectedHotspot === 'folder' && (
            <>
              <h3 style={{ marginBottom: '8px' }}>The folder with my name</h3>
              <p>One page: experience, projects, skills.</p>
              <a
                className="btn p"
                style={{ display: 'inline-block', marginTop: '10px' }}
                href="/resume"
                onClick={(e) => {
                  e.preventDefault();
                  onClose();
                  navigateWithReveal(navigate, '/resume', e);
                }}
              >
                Take a copy
              </a>
            </>
          )}

          {selectedHotspot === 'chai' && (
            <>
              <h3 style={{ marginBottom: '8px' }}>Chai</h3>
              <p>
                Pull up a chair. Ask me what happens when an injected sentence tries to open my door.
              </p>
            </>
          )}

          {selectedHotspot === 'hatch' && (
            <>
              <h3 style={{ marginBottom: '8px' }}>The ceiling hatch</h3>
              {flagsCount >= 3 ? (
                <p>
                  <b>The rooftop.</b> All three flags. You look closely, and so do I. Mention the rooftop when you write.
                </p>
              ) : (
                <p>
                  Locked. {flagsCount} of 3 flags found: bottom of the page, the roof at night, and the weak part of AegisAgent.
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
