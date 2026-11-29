import React, { useState, useRef, useEffect } from 'react';

export const FLOORS = [
  [
    '4',
    'BUILD',
    [
      ['phish', 'PhishSim AI', 'Phishing training, live demo'],
      ['aegis', 'AegisAgent', '9 gates, real hardware'],
      ['sent', 'SentinelFlow', 'Network attack detector'],
      ['safe', 'SafeLine lab', 'WAF, in progress']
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
      ['ps', 'PortSwigger', '105 labs'],
      ['thm', 'TryHackMe', 'Top 8%'],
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

export const SKILLS = [
  ['Web & network VAPT', ['td', 'ps', 'thm', 'safe']],
  ['AI agent defence', ['aegis', 'ctf']],
  ['Intrusion detection', ['sent']],
  ['Phishing analysis', ['phish']],
  ['Embedded & simulation', ['aegis', 'drdo']]
];

export default function BuildingPrototype({ isDark, onOpenWindow, onOpenRoom, onHoverWindow, onLeaveWindow, onTriggerFlag }) {
  const [activeSkill, setActiveSkill] = useState(null);
  const [proofText, setProofText] = useState('');
  const [carTop, setCarTop] = useState(5);
  const [carOpen, setCarOpen] = useState(true);
  const floorRefs = useRef([]);
  const carRef = useRef(null);

  const darkMode = isDark !== undefined
    ? isDark
    : (typeof document !== 'undefined' &&
        (document.documentElement.dataset.theme === 'dark' || document.documentElement.dataset.theme === 'attack'));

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

    // Find names
    const names = [];
    FLOORS.forEach(([,, wins]) => {
      wins.forEach(([id, title]) => {
        if (targetIds.includes(id)) {
          names.push(title);
        }
      });
    });

    setProofText(`${skillName}: shown in ${names.join(', ')}. Tap a lit window.`);
  };

  const handleWindowClick = async (id, floorIndex, e) => {
    const calm = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targetFloor = floorRefs.current[floorIndex];

    if (targetFloor && carRef.current && !calm) {
      setCarOpen(false);
      setCarTop(targetFloor.offsetTop + 5);
      await new Promise((r) => setTimeout(r, 900));
      setCarOpen(true);
      await new Promise((r) => setTimeout(r, 380));
    }

    if (onOpenWindow) {
      onOpenWindow(id, e);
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
      <div className="building">
        <div className="roof">
          <span className="mono">Pick a floor or a window</span>
          <span className="roof-mood">
            <span className="mono" id="mood">
              {darkMode ? 'Attack mode' : 'Defend mode'}
            </span>
            <button
              type="button"
              className="flag night"
              onClick={() => onTriggerFlag && onTriggerFlag('roof')}
              aria-label="Something is on the roof"
            >
              ⚑
            </button>
          </span>
        </div>

        <div className={`floors ${activeSkill !== null ? 'filter' : ''}`} id="floors">
          {/* Animated Elevator Car */}
          <div
            ref={carRef}
            className={`car ${carOpen ? 'open' : ''}`}
            id="car"
            aria-hidden="true"
            style={{ top: `${carTop}px` }}
          >
            <i />
            <i />
          </div>

          {/* 4 Floors */}
          {FLOORS.map(([n, label, wins], floorIdx) => (
            <div
              key={n}
              ref={(el) => (floorRefs.current[floorIdx] = el)}
              className="floor"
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
                  const liveClass = (id === 'phish' || id === 'aegis') ? 'live' : '';
                  return (
                    <button
                      key={id}
                      type="button"
                      className={`win ${liveClass} ${litClass}`}
                      data-open={id}
                      onPointerMove={handleWindowMove}
                      onPointerLeave={handleWindowLeave}
                      onPointerEnter={(e) => onHoverWindow && onHoverWindow(id, e)}
                      onClick={(e) => handleWindowClick(id, floorIdx, e)}
                    >
                      <b>{title}</b>
                      <small>{subtitle}</small>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Ground Floor with Door */}
          <div className="floor">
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
              <button
                type="button"
                className="door"
                id="door"
                onClick={onOpenRoom}
                onPointerEnter={() => onHoverWindow && onHoverWindow('contact')}
                onPointerLeave={() => onLeaveWindow && onLeaveWindow()}
                aria-label="Knock on the door"
              >
                <span />
              </button>
              <div>
                <b style={{ font: '600 15px var(--d)' }}>Knock. I'm in.</b>
                <br />
                <small style={{ color: 'var(--mu)' }}>Come in and say hello.</small>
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
        <p className="proofline" id="proofline" aria-live="polite">
          {proofText}
        </p>
      </div>
    </div>
  );
}
