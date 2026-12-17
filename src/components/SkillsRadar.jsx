import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import arsenalData from '../data/arsenalSkills.json';

const { groups, workHabits = [], proofs = {} } = arsenalData;
export const AR = groups.map((g) => [g.name, g.skills]);
const LIVE_TARGETS = new Set(['aegis', 'phish', 'sent', 'drdo', 'notes']);

const pt = (a, r) => [
  200 + r * Math.cos((a * Math.PI) / 180),
  200 + r * Math.sin((a * Math.PI) / 180)
];

const BUILT_TARGETS = new Set(['aegis', 'phish', 'sent', 'safe']);
const FIELD_TARGETS = new Set(['td', 'drdo']);

function getProofTier(skillName) {
  const p = proofs[skillName];
  const target = p?.target || '';
  if (BUILT_TARGETS.has(target)) return { ring: 174, label: 'Built', key: 'built' };
  if (FIELD_TARGETS.has(target)) return { ring: 135, label: 'VAPT / Intern', key: 'field' };
  return { ring: 85, label: 'Lab / Notes', key: 'lab' };
}

const ANGLE_STEP = 360 / AR.length;

// Precompute non-overlapping coordinates per sector & proof band so dense sectors never clump
const SKILL_LAYOUT = AR.map((group, gIdx) => {
  const startAngle = gIdx * ANGLE_STEP - 90;
  const pad = 9;
  const usable = ANGLE_STEP - pad * 2;
  const byTier = { built: [], field: [], lab: [] };

  group[1].forEach((name, sIdx) => {
    const tier = getProofTier(name);
    byTier[tier.key].push({ sIdx, tier });
  });

  const coords = new Array(group[1].length);
  Object.values(byTier).forEach((items) => {
    const count = items.length;
    items.forEach(({ sIdx, tier }, idx) => {
      const ang = startAngle + pad + ((idx + 0.5) * usable) / count;
      const stagger = count > 6 ? (idx % 2 === 0 ? -7 : 7) : 0;
      const r = tier.ring + stagger;
      const [x, y] = pt(ang, r);
      const dotR = count > 7 ? 4.3 : 5.0;
      coords[sIdx] = { x, y, dotR };
    });
  });

  return coords;
});

const COMPASS_TICKS = Array.from({ length: 72 }, (_, idx) => {
  const deg = idx * 5 - 90;
  const major = idx % 6 === 0;
  const [x1, y1] = pt(deg, major ? 182 : 186);
  const [x2, y2] = pt(deg, 190);
  return { deg, major, x1, y1, x2, y2 };
});

export default function SkillsRadar({ onOpenProject }) {
  const navigate = useNavigate();
  const [selectedGroup, setSelectedGroup] = useState(0);
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [hoveredSkill, setHoveredSkill] = useState(null);
  const [liveOnly, setLiveOnly] = useState(false);
  const [inView, setInView] = useState(true);
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onSelectGroup = (e) => {
      const q = String(e.detail?.query || '').trim().toLowerCase();
      if (!q) return;
      const num = Number(q);
      let idx = -1;
      if (Number.isInteger(num) && num >= 1 && num <= AR.length) {
        idx = num - 1;
      } else {
        idx = AR.findIndex((g) => g[0].toLowerCase().includes(q));
      }
      if (idx >= 0) {
        setSelectedGroup(idx);
        setSelectedSkill(null);
        setHoveredSkill(null);
      }
    };
    window.addEventListener('arsenal-select-group', onSelectGroup);
    return () => window.removeEventListener('arsenal-select-group', onSelectGroup);
  }, []);

  const handleSvgKeyDown = (action) => (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      action();
    }
  };

  const isLiveSkill = (skillName) => {
    const p = proofs[skillName];
    if (!p) return false;
    const isLiveTarget = (t) =>
      Boolean(t && (LIVE_TARGETS.has(t) || t.startsWith('/notes')));
    return (
      isLiveTarget(p.target) ||
      Boolean(p.links && p.links.some((l) => isLiveTarget(l.target)))
    );
  };

  const sectorCount = AR.length;
  const angleStep = 360 / sectorCount;

  const handleSelectGroup = (gIdx) => {
    setSelectedGroup(gIdx);
    setSelectedSkill(null);
    setHoveredSkill(null);
  };

  const handleSelectSkill = (gIdx, sIdx) => {
    setSelectedGroup(gIdx);
    setSelectedSkill(sIdx);
  };

  const activeCallout = hoveredSkill
    ? hoveredSkill
    : selectedSkill !== null
    ? { gIdx: selectedGroup, sIdx: selectedSkill }
    : null;

  const calloutData = (() => {
    if (!activeCallout) return null;
    const { gIdx, sIdx } = activeCallout;
    const group = AR[gIdx];
    const pos = SKILL_LAYOUT[gIdx]?.[sIdx];
    if (!group || !group[1][sIdx] || !pos) return null;
    const label = group[1][sIdx];
    const { x: bx, y: by } = pos;
    const placeBelow = by < 65;
    const stemY = placeBelow ? by + 22 : by - 22;
    const pillW = Math.max(76, Math.min(220, label.length * 7.2 + 22));
    const pillH = 24;
    const pillX = Math.max(-72, Math.min(472 - pillW, bx - pillW / 2));
    const pillY = placeBelow ? stemY : stemY - pillH;
    return { label, bx, by, stemY, pillX, pillY, pillW, pillH };
  })();

  const currentSkillName =
    selectedSkill !== null ? AR[selectedGroup][1][selectedSkill] : null;
  const proof = currentSkillName ? proofs[currentSkillName] : null;
  const activeTier = currentSkillName ? getProofTier(currentSkillName) : null;
  const readoutText = currentSkillName
    ? `SECTOR ${String(selectedGroup + 1).padStart(2, '0')} · ${activeTier.label.toUpperCase()}`
    : `SECTOR ${String(selectedGroup + 1).padStart(2, '0')} · ${AR[selectedGroup][0].toUpperCase()} (${AR[selectedGroup][1].length})`;

  const handleOpenProof = (target, e) => {
    if (!target) return;
    if (target.startsWith('/')) {
      navigate(target);
      return;
    }
    if (onOpenProject) {
      onOpenProject(target, e);
    }
  };

  return (
    <section
      ref={sectionRef}
      className={`s sr-sec ${inView ? '' : 'radar-paused'}`}
      id="skills"
    >
      <h2 className="gh">The arsenal</h2>
      <p style={{ color: 'var(--mu)' }}>
        A radar of what I work with. Pick a group, then a skill to see where and how it is proved.
      </p>

      <div className="arsenal">
        {/* SVG Compass */}
        <div className="compass-col">
          <svg
            id="radar"
            viewBox="-84 -22 568 444"
            aria-label="Depth-of-proof skills compass"
          >
            {/* Concentric rings, degree ticks, crosshairs and 5 radial dividers */}
            <g fill="none" stroke="var(--ln)">
              {[60, 110, 160, 190].map((r) => (
                <circle key={r} cx="200" cy="200" r={r} />
              ))}
              {COMPASS_TICKS.map((t) => (
                <line
                  key={t.deg}
                  x1={t.x1}
                  y1={t.y1}
                  x2={t.x2}
                  y2={t.y2}
                  strokeWidth={t.major ? '1.3' : '0.8'}
                  opacity={t.major ? 0.9 : 0.45}
                />
              ))}
              <line x1="192" y1="200" x2="208" y2="200" strokeWidth="1" />
              <line x1="200" y1="192" x2="200" y2="208" strokeWidth="1" />
              {AR.map((q, i) => {
                const [rx, ry] = pt(i * angleStep - 90, 190);
                return <line key={q[0]} x1="200" y1="200" x2={rx} y2={ry} />;
              })}
            </g>

            {/* Depth Tier Ring Labels */}
            <g className="radar-ring-labels" aria-hidden="true" style={{ pointerEvents: 'none' }}>
              <text x="204" y="136">LABS</text>
              <text x="204" y="86">VAPT</text>
              <text x="204" y="36">BUILT</text>
            </g>

          {/* 5 Sector Wedges */}
          {AR.map((q, i) => {
            const a1 = i * angleStep - 90;
            const a2 = (i + 1) * angleStep - 90;
            const [x1, y1] = pt(a1, 190);
            const [x2, y2] = pt(a2, 190);
            const isSel = selectedGroup === i;
            return (
              <path
                key={q[0]}
                className={`sec ${isSel ? 'sel' : ''}`}
                data-q={i}
                d={`M200 200L${x1} ${y1}A190 190 0 0 1 ${x2} ${y2}Z`}
                role="button"
                tabIndex={0}
                aria-label={`${q[0]} (${q[1].length} skills)`}
                aria-pressed={isSel}
                onClick={(e) => {
                  handleSelectGroup(i);
                  if (e.detail > 0) e.currentTarget.blur();
                }}
                onKeyDown={handleSvgKeyDown(() => handleSelectGroup(i))}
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
              const { x, y, dotR } = SKILL_LAYOUT[i][k];
              const isSelGroup = selectedGroup === i;
              const isHit = isSelGroup && selectedSkill === k;
              return (
                <circle
                  key={n}
                  className={`blip ${isSelGroup ? 'sel' : ''} ${isHit ? 'hit' : ''}`}
                  data-q={i}
                  data-k={k}
                  cx={x}
                  cy={y}
                  r={dotR}
                  role="button"
                  tabIndex={0}
                  aria-label={`${n} (${q[0]})`}
                  aria-pressed={isHit}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectSkill(i, k);
                    if (e.detail > 0) e.currentTarget.blur();
                  }}
                  onPointerEnter={() => setHoveredSkill({ gIdx: i, sIdx: k })}
                  onPointerLeave={() => setHoveredSkill(null)}
                  onFocus={() => setHoveredSkill({ gIdx: i, sIdx: k })}
                  onBlur={() => setHoveredSkill(null)}
                  onKeyDown={handleSvgKeyDown(() => handleSelectSkill(i, k))}
                >
                  <title>{n}</title>
                </circle>
              );
            })
          )}

          {/* Architectural Callout for Hovered / Selected Skill */}
          {calloutData && (
            <g className="radar-callout" style={{ pointerEvents: 'none' }} aria-hidden="true">
              <circle
                className="radar-reticle"
                cx={calloutData.bx}
                cy={calloutData.by}
                r="10.5"
              />
              <line
                className="radar-leader"
                x1={calloutData.bx}
                y1={calloutData.by}
                x2={calloutData.bx}
                y2={calloutData.stemY}
              />
              <rect
                className="radar-pill-bg"
                x={calloutData.pillX}
                y={calloutData.pillY}
                width={calloutData.pillW}
                height={calloutData.pillH}
                rx="6"
              />
              <text
                className="radar-pill-text"
                x={calloutData.pillX + calloutData.pillW / 2}
                y={calloutData.pillY + calloutData.pillH / 2 + 0.5}
                textAnchor="middle"
                dominantBaseline="central"
              >
                {calloutData.label}
              </text>
            </g>
          )}

          {/* Sector Labels */}
          {AR.map((q, i) => {
            const midAngle = (i + 0.5) * angleStep - 90;
            const [lx, ly] = pt(midAngle, 208);
            const cos = Math.cos((midAngle * Math.PI) / 180);
            const anchor = cos > 0.25 ? 'start' : cos < -0.25 ? 'end' : 'middle';
            const lines =
              q[0] === 'Defence and detection' ? ['Defence and', 'detection'] : [q[0]];
            return (
              <text
                key={q[0]}
                x={lx}
                y={lines.length > 1 ? ly - 7 : ly}
                textAnchor={anchor}
                dominantBaseline="central"
                fontSize="12"
                fontWeight="600"
                fill="var(--ink)"
              >
                {lines.map((line, li) => (
                  <tspan key={line} x={lx} dy={li === 0 ? 0 : 14}>
                    {line}
                  </tspan>
                ))}
              </text>
            );
          })}
          </svg>
          <div className="compass-legend mono" aria-label="Ring meanings">
            <span>Outer: Built</span>
            <span>&middot;</span>
            <span>Mid: VAPT / Intern</span>
            <span>&middot;</span>
            <span>Inner: Labs</span>
          </div>
        </div>

        {/* Right Side: Sector Tabs, 2-Column Hairline Index, Proof Sheet */}
        <div>
          <div className="arsenal-bar">
            <span className="mono arsenal-readout">{readoutText}</span>
            <button
              type="button"
              className="chip arsenal-live-toggle"
              aria-pressed={liveOnly}
              onClick={() => setLiveOnly((v) => !v)}
            >
              Live demos only
            </button>
          </div>

          <div className="tabs" id="tabs">
            {AR.map((q, i) => (
              <button
                key={q[0]}
                type="button"
                className="chip"
                data-q={i}
                aria-pressed={selectedGroup === i}
                onClick={(e) => {
                  handleSelectGroup(i);
                  if (e.detail > 0) e.currentTarget.blur();
                }}
              >
                {q[0]} &middot; {q[1].length}
              </button>
            ))}
          </div>

          <div className="skl skl-index" id="skl">
            {AR[selectedGroup][1].map((skillName, k) => {
              const dim = liveOnly && !isLiveSkill(skillName);
              const tier = getProofTier(skillName);
              const live = isLiveSkill(skillName);
              return (
                <button
                  key={skillName}
                  type="button"
                  className={[selectedSkill === k ? 'sel' : '', dim ? 'dim' : '']
                    .filter(Boolean)
                    .join(' ')}
                  style={{ animationDelay: `${k * 22}ms` }}
                  onPointerEnter={() => setHoveredSkill({ gIdx: selectedGroup, sIdx: k })}
                  onPointerLeave={() => setHoveredSkill(null)}
                  onFocus={() => setHoveredSkill({ gIdx: selectedGroup, sIdx: k })}
                  onBlur={() => setHoveredSkill(null)}
                  onClick={() => handleSelectSkill(selectedGroup, k)}
                >
                  <span className={`skl-dot ${live ? 'live' : ''}`} aria-hidden="true" />
                  <span className="skl-name">{skillName}</span>
                  <span className="skl-tier mono">{tier.key === 'built' ? 'Built' : tier.key === 'field' ? 'VAPT' : 'Lab'}</span>
                </button>
              );
            })}
          </div>

          <div
            className="panel"
            style={{ marginTop: '18px', minHeight: '110px' }}
            id="skinfo"
            aria-live="polite"
          >
            {currentSkillName ? (
              <div>
                <h3 style={{ marginBottom: '10px' }}>{currentSkillName}</h3>
                {proof ? (
                  <>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                        gap: '10px',
                        marginBottom: '12px'
                      }}
                    >
                      <div className="card" style={{ padding: '10px 12px' }}>
                        <span className="mono mu" style={{ fontSize: '12px' }}>WHERE</span>
                        <p style={{ margin: '4px 0 0', fontSize: '13px', fontWeight: 600 }}>
                          {proof.where}
                        </p>
                      </div>
                      <div className="card" style={{ padding: '10px 12px' }}>
                        <span className="mono mu" style={{ fontSize: '12px' }}>HOW</span>
                        <p style={{ margin: '4px 0 0', fontSize: '13px' }}>{proof.how}</p>
                      </div>
                      <div className="card" style={{ padding: '10px 12px' }}>
                        <span className="mono mu" style={{ fontSize: '12px' }}>EVIDENCE</span>
                        <p style={{ margin: '4px 0 0', fontSize: '13px' }}>{proof.evidence}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn"
                      onClick={(e) => handleOpenProof(proof.target, e)}
                    >
                      See it in {proof.targetLabel} &rarr;
                    </button>
                  </>
                ) : (
                  <p style={{ color: 'var(--mu)', marginTop: '6px' }}>
                    Part of my practice toolkit.
                  </p>
                )}
              </div>
            ) : (
              <span className="mono">Pick a skill to see where and how it was used</span>
            )}
          </div>

          {workHabits.length > 0 && (
            <p
              className="mono"
              style={{ marginTop: '10px', fontSize: '12px', color: 'var(--mu)' }}
            >
              Work habits: {workHabits.join(' · ')}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
