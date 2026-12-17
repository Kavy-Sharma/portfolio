import React, { useState, useRef, useEffect } from 'react';
import site from '../data/site.json';
import projectsData from '../../data/projects.json';
import { getThmStats } from '../utils/thmStats';

const {
  rank: THM_RANK,
  displayStreakText: THM_STREAK_TEXT,
  streakLabel: THM_STREAK_LABEL
} = getThmStats();

const githubModules = import.meta.glob('../../data/github.json', { eager: true });
const githubData =
  githubModules['../../data/github.json']?.default ??
  githubModules['../../data/github.json'] ??
  null;

const PROJECT_REPOS = {
  phish: ['phishsim-core', 'phishsim-ai'],
  aegis: ['AegisAgent'],
  sent: ['SentinelFlow'],
  safe: ['safeline-dvwa-waf-lab']
};

const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;

function hasCommitInLast14Days(id) {
  if (!githubData || !githubData.lastPushByRepo) return false;
  const repos = PROJECT_REPOS[id];
  if (!repos || repos.length === 0) return false;
  const now = Date.now();
  return repos.some((repoName) => {
    const pushedAt =
      githubData.lastPushByRepo[repoName] || githubData.repos?.[repoName]?.pushedAt;
    if (!pushedAt) return false;
    const pushedMs = Date.parse(pushedAt);
    if (Number.isNaN(pushedMs)) return false;
    const ageMs = now - pushedMs;
    return ageMs >= 0 && ageMs <= FOURTEEN_DAYS_MS;
  });
}

const safeProject = Array.isArray(projectsData)
  ? projectsData.find((p) => p.id === 'safe')
  : null;
const safeStatus = String(safeProject?.status || '').trim().toLowerCase();
const isSafeInProgress =
  safeStatus !== 'done' && safeStatus !== 'complete' && safeStatus !== 'completed';

export const FLOORS = [
  [
    '4',
    'BUILD',
    [
      ['phish', 'PhishSim AI', 'Phishing training, live demo'],
      ['aegis', 'AegisAgent', '9 gates, real hardware'],
      ['sent', 'SentinelFlow', 'Network attack detector'],
      ['safe', 'SafeLine lab', isSafeInProgress ? 'WAF, in progress' : 'WAF lab, done']
    ]
  ],
  [
    '3',
    'LEARN',
    [
      ['notes', 'Vulnerability Table', 'Short notes per weakness'],
      ['writeups', 'Machine write-ups', 'TryHackMe and HTB']
    ]
  ],
  [
    '2',
    'PROVE',
    [
      ['ps', 'PortSwigger', `${site.portswigger.display} labs`],
      ['thm', 'TryHackMe', `Top ${THM_RANK}%`],
      ['ctf', 'CTF + AI cert', 'Sea of Secrets, solo']
    ]
  ],
  [
    '1',
    'WORK',
    [
      ['td', 'TechDefence', 'VAPT intern, 2026'],
      ['drdo', 'DRDO', 'Project intern, 2025']
    ]
  ]
];

const ATTACK_SUBTITLES = {
  phish: 'Lookalike domains & payload lure',
  aegis: 'Prompt injection & tool abuse',
  sent: 'Port scans, brute force, DoS',
  safe: isSafeInProgress ? 'WAF bypass testing, in progress' : 'WAF bypass testing, done',
  notes: '28 attack vectors & live labs',
  writeups: 'Shells, privesc & root flags',
  ps: 'SQLi, XSS, OAuth, IDOR',
  thm: `Top ${THM_RANK}% · guided pentests`,
  ctf: 'Sea of Secrets · solo',
  td: 'Exposed admin UI, SQLi, IDOR',
  drdo: 'Airspace breach & re-routing'
};

export const SKILLS = [
  ['Web & network VAPT', ['td', 'ps', 'thm', 'safe']],
  ['AI agent defence', ['aegis', 'ctf']],
  ['Intrusion detection', ['sent']],
  ['Phishing analysis', ['phish']],
  ['Embedded & simulation', ['aegis', 'drdo']]
];

function WindowIcon({ id }) {
  switch (id) {
    case 'phish':
      return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 2v7.5a2.5 2.5 0 0 1-5 0V8" />
          <circle cx="10" cy="2.5" r="1" />
        </svg>
      );
    case 'aegis':
      return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 1.5L13 3.5v4c0 3.2-2.1 5.6-5 6.8-2.9-1.2-5-3.6-5-6.8v-4L8 1.5z" />
          <path d="M6 8l1.4 1.4L10.5 6.3" />
        </svg>
      );
    case 'sent':
      return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M1.5 9h2.5l1.8-4.5 2.4 7 2-5L12 9h2.5" />
        </svg>
      );
    case 'safe':
      return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3.5" y="7" width="9" height="6.5" rx="1.2" />
          <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
        </svg>
      );
    case 'notes':
      return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2.5" y="2.5" width="11" height="11" rx="1.5" />
          <path d="M2.5 6.5h11M6.5 6.5v7" />
        </svg>
      );
    case 'writeups':
      return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 4.5L6.5 8 3 11.5M8 11.5h5" />
        </svg>
      );
    case 'ps':
      return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 2.5h4M7 2.5v3.2L3.8 12a1.2 1.2 0 0 0 1.1 1.7h6.2a1.2 1.2 0 0 0 1.1-1.7L9 5.7V2.5" />
        </svg>
      );
    case 'thm':
      return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="8" cy="8" r="5.5" />
          <circle cx="8" cy="8" r="2.2" />
        </svg>
      );
    case 'ctf':
      return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 2.5v11M4 3h7.5l-1.8 2.5 1.8 2.5H4" />
        </svg>
      );
    case 'td':
      return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="7" cy="7" r="4.2" />
          <path d="M10.2 10.2L13.5 13.5" />
        </svg>
      );
    case 'drdo':
      return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 9.5l12-4-4.5 7.5-1.8-3.2L2 9.5z" />
        </svg>
      );
    default:
      return null;
  }
}

export default function BuildingPrototype({
  isDark,
  unlocked = true,
  onOpenWindow,
  onOpenRoom,
  onHoverWindow,
  onLeaveWindow
}) {
  const [activeSkill, setActiveSkill] = useState(null);
  const [proofText, setProofText] = useState('');
  const [carY, setCarY] = useState(0);
  const [carOpen, setCarOpen] = useState(true);
  const [litFloors, setLitFloors] = useState(() => (unlocked ? FLOORS.length : 0));
  const [hoveredFloor, setHoveredFloor] = useState(null);
  const floorRefs = useRef([]);
  const carRef = useRef(null);

  const darkMode =
    isDark !== undefined
      ? isDark
      : typeof document !== 'undefined' &&
        (document.documentElement.dataset.theme === 'dark' ||
          document.documentElement.dataset.theme === 'attack');

  // Light windows floor-by-floor (bottom to top) after the lock opens
  useEffect(() => {
    if (!unlocked) {
      setLitFloors(0);
      return;
    }
    const calm =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm) {
      setLitFloors(FLOORS.length);
      return;
    }

    let cancelled = false;
    setLitFloors(0);
    const timers = [];
    for (let step = 1; step <= FLOORS.length; step++) {
      timers.push(
        setTimeout(() => {
          if (!cancelled) setLitFloors(step);
        }, step * 190)
      );
    }
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [unlocked]);

  const handlePickSkill = (index) => {
    if (activeSkill === index) {
      setActiveSkill(null);
      setProofText('');
      return;
    }

    setActiveSkill(index);
    const skillData = SKILLS[index];
    const skillName = skillData[0];
    const targetIds = skillData[1];

    const names = [];
    FLOORS.forEach(([, , wins]) => {
      wins.forEach(([id, title]) => {
        if (targetIds.includes(id)) {
          names.push(title);
        }
      });
    });

    setProofText(`${skillName}: shown in ${names.join(', ')}. Tap a lit window.`);
  };

  const moveCarToFloor = (floorIndex) => {
    const targetFloor = floorRefs.current[floorIndex];
    if (targetFloor) {
      setCarY(targetFloor.offsetTop);
    }
  };

  const handleWindowClick = async (id, floorIndex, e) => {
    let clickPayload = e;
    if (e) {
      let cx = e.clientX;
      let cy = e.clientY;
      if (
        !cx &&
        !cy &&
        e.currentTarget &&
        typeof e.currentTarget.getBoundingClientRect === 'function'
      ) {
        const rect = e.currentTarget.getBoundingClientRect();
        cx = rect.left + rect.width / 2;
        cy = rect.top + rect.height / 2;
      }
      clickPayload = { clientX: cx, clientY: cy, currentTarget: e.currentTarget };
    }

    const calm =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targetFloor = floorRefs.current[floorIndex];

    if (targetFloor && carRef.current && !calm) {
      setCarOpen(false);
      setCarY(targetFloor.offsetTop);
      await new Promise((r) => setTimeout(r, 900));
      setCarOpen(true);
      await new Promise((r) => setTimeout(r, 380));
    }

    if (onOpenWindow) {
      onOpenWindow(id, clickPayload);
    }
  };

  const handleWindowMove = (e) => {
    if (e.pointerType === 'touch') return;
    const win = e.currentTarget;
    const r = win.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    win.style.setProperty('--ry', `${(x - 0.5) * 10}deg`);
    win.style.setProperty('--rx', `${(0.5 - y) * 12}deg`);
    win.style.setProperty('--mx', `${x * 100}%`);
    win.style.setProperty('--my', `${y * 100}%`);
  };

  const handleWindowLeave = (e) => {
    const win = e.currentTarget;
    win.style.removeProperty('--rx');
    win.style.removeProperty('--ry');
    if (onLeaveWindow) onLeaveWindow();
  };

  const isLit = (id) => {
    if (activeSkill === null) return false;
    return SKILLS[activeSkill][1].includes(id);
  };

  return (
    <div style={{ minWidth: 0, width: '100%' }}>
      <div className="bldg-wrap">
        {/* Soft Skyline Backdrop (Day sky / Night stars) */}
        <div className="skyline" aria-hidden="true">
          <div className="sky-day">
            <span className="sky-cloud c1" />
            <span className="sky-cloud c2" />
          </div>
          <div className="sky-stars">
            <span className="sky-moon" />
            <span className="star s1" />
            <span className="star s2" />
            <span className="star s3" />
            <span className="star s4" />
            <span className="star s5" />
            <span className="star s6" />
          </div>
          <svg
            className="sky-sil"
            viewBox="0 0 600 160"
            preserveAspectRatio="none"
          >
            <path d="M0 160V108h32V82h24v26h20V64h34v44h18V92h26v16h28V52h30v56h22V76h28v32h24V44h36v64h20V88h32v20h26V60h34v48h20V94h30v14h28V70h32v38h24V96h22v64z" />
          </svg>
        </div>

        {/* Gently Waving Rooftop Flag */}
        <div className="roof-flag-wrap" aria-hidden="true">
          <span className="roof-pole" />
          <svg className="roof-flag" viewBox="0 0 28 16">
            <path d="M0 1h26l-4.5 6L26 13H0z" />
          </svg>
        </div>

        <div className="building">
          <div className="roof">
            <span className="mono">Pick a floor or a window</span>
            <span className="roof-mood">
              <span className="mono" id="mood">
                {darkMode ? 'Attack mode' : 'Defend mode'}
              </span>
            </span>
          </div>

          <div
            className={`floors ${activeSkill !== null ? 'filter' : ''} ${hoveredFloor !== null ? 'has-hover' : ''}`}
            id="floors"
            onPointerLeave={() => setHoveredFloor(null)}
          >
            {/* Visible Animated Elevator Car */}
            <div
              ref={carRef}
              className={`car ${carOpen ? 'open' : ''}`}
              id="car"
              aria-hidden="true"
              style={{ transform: `translateY(${carY}px)` }}
            >
              <span className="car-cab" />
              <i />
              <i />
            </div>

            {/* 4 Floors */}
            {FLOORS.map(([n, label, wins], floorIdx) => {
              const bottomUpOrder = FLOORS.length - floorIdx;
              const floorIsLit = litFloors >= bottomUpOrder;
              const hoverState =
                hoveredFloor === null
                  ? ''
                  : hoveredFloor === floorIdx
                  ? 'floor-hover-on'
                  : 'floor-hover-dim';
              return (
                <div
                  key={n}
                  ref={(el) => (floorRefs.current[floorIdx] = el)}
                  className={`floor ${floorIsLit ? 'floor-lit' : 'floor-dim'} ${hoverState}`}
                  onPointerEnter={() => {
                    setHoveredFloor(floorIdx);
                    moveCarToFloor(floorIdx);
                  }}
                >
                  <button
                    type="button"
                    className="num"
                    onClick={(e) => handleWindowClick(wins[0][0], floorIdx, e)}
                    aria-label={`Floor ${n}, ${label}`}
                  >
                    {n}
                    <small>{label}</small>
                  </button>

                  <div className="wins">
                    {wins.map(([id, title, subtitle]) => {
                      const litClass = isLit(id) ? 'lit' : '';
                      const liveClass = id === 'phish' || id === 'aegis' ? 'live' : '';
                      const commitLitClass = hasCommitInLast14Days(id) ? 'commit-lit' : '';
                      const isSafeAjar = id === 'safe' && isSafeInProgress;
                      const safeAjarClass = isSafeAjar
                        ? darkMode
                          ? 'win-ajar'
                          : 'win-locked'
                        : '';
                      return (
                        <button
                          key={id}
                          type="button"
                          className={`win ${liveClass} ${litClass} ${commitLitClass} ${safeAjarClass}`}
                          data-open={id}
                          onPointerMove={handleWindowMove}
                          onPointerLeave={handleWindowLeave}
                          onPointerEnter={(e) => {
                            setHoveredFloor(floorIdx);
                            moveCarToFloor(floorIdx);
                            if (onHoverWindow) onHoverWindow(id, e);
                          }}
                          onClick={(e) => handleWindowClick(id, floorIdx, e)}
                        >
                          {id === 'thm' && (
                            <span className="win-streak-badge" aria-label={`${THM_STREAK_TEXT} ${THM_STREAK_LABEL}`}>
                              🔥 {THM_STREAK_TEXT}
                            </span>
                          )}
                          <span className="win-ico" aria-hidden="true">
                            <WindowIcon id={id} />
                          </span>
                          {isSafeAjar && darkMode && (
                            <span className="win-ajar-sill" aria-hidden="true">
                              <svg
                                className="win-rope"
                                viewBox="0 0 14 34"
                                fill="none"
                              >
                                <path
                                  d="M7 2v26M5 9l4 2M5 17l4 2M5 25l4 2"
                                  stroke="currentColor"
                                  strokeWidth="1.6"
                                  strokeLinecap="round"
                                />
                                <circle cx="7" cy="30" r="2.2" fill="currentColor" />
                              </svg>
                            </span>
                          )}
                          <b>{title}</b>
                          <small>{darkMode ? (ATTACK_SUBTITLES[id] || subtitle) : subtitle}</small>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {/* Ground Floor with Door */}
            <div
              className={`floor floor-lit ${hoveredFloor !== null ? (hoveredFloor === 4 ? 'floor-hover-on' : 'floor-hover-dim') : ''}`}
              onPointerEnter={() => {
                setHoveredFloor(4);
                setCarY(4 * 84);
              }}
            >
              <button
                type="button"
                className="num"
                onClick={onOpenRoom}
                aria-label="Ground floor, contact"
              >
                G
                <small>DOOR</small>
              </button>
              <div className="ground">
                <div className="door-wrap">
                  <button
                    type="button"
                    className="door"
                    id="door"
                    onClick={onOpenRoom}
                    aria-label="Knock on the door"
                  >
                    <svg className="door-lamp" viewBox="0 0 24 28" fill="none" aria-hidden="true">
                      <line x1="12" y1="0" x2="12" y2="9" stroke="currentColor" strokeWidth="1.5" />
                      <path d="M6 15h12l-2-6H8l-2 6z" fill="currentColor" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
                      <circle className="door-lamp-bulb" cx="12" cy="17" r="2.2" />
                    </svg>
                    <span />
                  </button>
                </div>
                <div>
                  <b style={{ font: '600 15px var(--d)' }}>Knock. I'm in.</b>
                  <br />
                  <small style={{ color: 'var(--mu)' }}>Come in and say hello.</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Switchboard Chips */}
      <div className="board">
        <span className="mono">Core work &middot; tap one and the proof lights up</span>
        <div className="chips" id="chips">
          {SKILLS.map(([skillName], i) => (
            <button
              key={skillName}
              type="button"
              className="chip"
              aria-pressed={activeSkill === i}
              onClick={() => handlePickSkill(i)}
            >
              {skillName}
            </button>
          ))}
        </div>
        <div className="proofline" id="proof" aria-live="polite">
          {proofText}
        </div>
      </div>
    </div>
  );
}
