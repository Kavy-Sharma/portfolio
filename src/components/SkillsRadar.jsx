import React, { useState } from 'react';

export const AR = [
  [
    'Security testing',
    [
      'Web VAPT',
      'Network VAPT',
      'OWASP Top 10',
      'SQL injection',
      'XSS',
      'CSRF',
      'SSRF',
      'Access control / IDOR',
      'SSTI',
      'Command injection',
      'Path traversal',
      'File upload'
    ]
  ],
  [
    'AI & defence',
    [
      'Prompt-injection defence',
      'RBAC',
      'Intrusion detection',
      'WAF deployment',
      'MITRE ATT&CK',
      'Phishing & email (SPF/DMARC)',
      'OSINT'
    ]
  ],
  [
    'Tools',
    [
      'Burp Suite',
      'Nmap',
      'Nessus',
      'Metasploit',
      'Wireshark',
      'SafeLine',
      'Docker',
      'VirtualBox',
      'Git / GitHub'
    ]
  ],
  [
    'Code & platforms',
    [
      'Python',
      'Flask',
      'MySQL',
      'Streamlit',
      'MATLAB',
      'Linux',
      'Ollama',
      'MQTT',
      'ESP32'
    ]
  ]
];

export const USED = {
  'Web VAPT': 'td',
  'Network VAPT': 'td',
  'OWASP Top 10': 'ps',
  'SQL injection': 'td',
  'XSS': 'td',
  'Access control / IDOR': 'td',
  'SSRF': 'phish',
  'CSRF': 'phish',
  'Prompt-injection defence': 'aegis',
  'RBAC': 'aegis',
  'Intrusion detection': 'sent',
  'MITRE ATT&CK': 'sent',
  'WAF deployment': 'safe',
  'Phishing & email (SPF/DMARC)': 'phish',
  'OSINT': 'phish',
  'Burp Suite': 'td',
  'Nmap': 'td',
  'Nessus': 'td',
  'SafeLine': 'safe',
  'Docker': 'safe',
  'VirtualBox': 'safe',
  'Python': 'aegis',
  'Flask': 'phish',
  'MySQL': 'phish',
  'Streamlit': 'sent',
  'MATLAB': 'drdo',
  'Ollama': 'aegis',
  'MQTT': 'aegis',
  'ESP32': 'aegis'
};

const PROJECT_TITLES = {
  td: 'TechDefence',
  ps: 'PortSwigger',
  thm: 'TryHackMe',
  aegis: 'AegisAgent',
  phish: 'PhishSim AI',
  sent: 'SentinelFlow',
  safe: 'SafeLine lab',
  drdo: 'DRDO',
  ctf: 'CTF and AI cert',
  notes: 'Vulnerability Table',
  writeups: 'Machine write-ups'
};

const pt = (a, r) => [
  200 + r * Math.cos((a * Math.PI) / 180),
  200 + r * Math.sin((a * Math.PI) / 180)
];

export default function SkillsRadar({ onOpenProject }) {
  const [selectedQuad, setSelectedQuad] = useState(0);
  const [selectedSkill, setSelectedSkill] = useState(null);

  const handleSelectQuad = (qIdx) => {
    setSelectedQuad(qIdx);
    setSelectedSkill(null);
  };

  const handleSelectSkill = (qIdx, sIdx) => {
    setSelectedQuad(qIdx);
    setSelectedSkill(sIdx);
  };

  const currentSkillName =
    selectedSkill !== null ? AR[selectedQuad][1][selectedSkill] : null;
  const usedProject = currentSkillName ? USED[currentSkillName] : null;

  return (
    <section className="s" id="skills">
      <h2 className="gh">The arsenal</h2>
      <p style={{ color: 'var(--mu)' }}>
        A radar of what I work with. Pick a quadrant, then a skill.
      </p>

      <div className="arsenal">
        {/* SVG Radar */}
        <svg id="radar" viewBox="0 0 400 400" aria-label="Skills radar view">
          {/* Concentric rings and crosshairs */}
          <g fill="none" stroke="var(--ln)">
            {[60, 110, 160, 190].map((r) => (
              <circle key={r} cx="200" cy="200" r={r} />
            ))}
            <path d="M10 200H390M200 10V390" />
          </g>

          {/* 4 Quadrant Sectors */}
          {AR.map((q, i) => {
            const [x1, y1] = pt(i * 90 - 90, 190);
            const [x2, y2] = pt(i * 90, 190);
            const isSel = selectedQuad === i;
            return (
              <path
                key={q[0]}
                className={`sec ${isSel ? 'sel' : ''}`}
                data-q={i}
                d={`M200 200L${x1} ${y1}A190 190 0 0 1 ${x2} ${y2}Z`}
                onClick={() => handleSelectQuad(i)}
              />
            );
          })}

          {/* Sweeping Beam */}
          <g className="sweep" style={{ pointerEvents: 'none' }}>
            <path
              d="M200 200L390 200A190 190 0 0 0 365 105Z"
              fill="var(--glow)"
            />
            <path d="M200 200H390" stroke="var(--ac)" strokeWidth="2" />
          </g>

          {/* Blips */}
          {AR.map((q, i) =>
            q[1].map((n, k) => {
              const [x, y] = pt(
                i * 90 - 90 + 12 + ((k + 0.5) * 66) / q[1].length,
                [70, 118, 165][k % 3]
              );
              const isSelQuad = selectedQuad === i;
              const isHit = isSelQuad && selectedSkill === k;
              return (
                <circle
                  key={n}
                  className={`blip ${isSelQuad ? 'sel' : ''} ${isHit ? 'hit' : ''}`}
                  data-q={i}
                  data-k={k}
                  cx={x}
                  cy={y}
                  r="6"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectSkill(i, k);
                  }}
                >
                  <title>{n}</title>
                </circle>
              );
            })
          )}

          {/* Quadrant Labels */}
          {AR.map((q, i) => {
            const [x, y] = [
              [300, 22],
              [300, 386],
              [100, 386],
              [100, 22]
            ][i];
            return (
              <text
                key={q[0]}
                x={x}
                y={y}
                textAnchor="middle"
                fontSize="13"
                fontWeight="600"
                fill="var(--ink)"
              >
                {q[0]}
              </text>
            );
          })}
        </svg>

        {/* Right Side: Quadrant Tabs, Skill Buttons, Info Box */}
        <div>
          <div className="tabs" id="tabs">
            {AR.map((q, i) => (
              <button
                key={q[0]}
                type="button"
                className="chip"
                data-q={i}
                aria-pressed={selectedQuad === i}
                onClick={() => handleSelectQuad(i)}
              >
                {q[0]} &middot; {q[1].length}
              </button>
            ))}
          </div>

          <div className="skl" id="skl">
            {AR[selectedQuad][1].map((skillName, k) => (
              <button
                key={skillName}
                type="button"
                className={selectedSkill === k ? 'sel' : ''}
                style={{ animationDelay: `${k * 45}ms` }}
                onClick={() => handleSelectSkill(selectedQuad, k)}
              >
                {skillName}
              </button>
            ))}
          </div>

          <div
            className="panel"
            style={{ marginTop: '18px', minHeight: '92px' }}
            id="skinfo"
            aria-live="polite"
          >
            {currentSkillName ? (
              <div>
                <h3>{currentSkillName}</h3>
                {usedProject ? (
                  <div>
                    <p style={{ margin: '6px 0 10px' }}>
                      Used in {PROJECT_TITLES[usedProject] || usedProject}.
                    </p>
                    <button
                      type="button"
                      className="btn"
                      onClick={() => onOpenProject && onOpenProject(usedProject)}
                    >
                      See it &rarr;
                    </button>
                  </div>
                ) : (
                  <p style={{ color: 'var(--mu)', marginTop: '6px' }}>
                    Part of my testing toolkit and practice.
                  </p>
                )}
              </div>
            ) : (
              <span className="mono">Pick a skill to see where I used it</span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
