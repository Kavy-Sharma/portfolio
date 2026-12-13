import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import arsenalData from '../data/arsenalSkills.json';

const { groups, workHabits = [], proofs = {} } = arsenalData;
export const AR = groups.map((g) => [g.name, g.skills]);
const LIVE_TARGETS = new Set(['aegis', 'phish', 'sent', 'drdo', 'notes']);

const pt = (a, r) => [
  200 + r * Math.cos((a * Math.PI) / 180),
  200 + r * Math.sin((a * Math.PI) / 180)
];

export default function SkillsRadar({ onOpenProject }) {
  const navigate = useNavigate();
  const [selectedGroup, setSelectedGroup] = useState(0);
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [liveOnly, setLiveOnly] = useState(false);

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
  };

  const handleSelectSkill = (gIdx, sIdx) => {
    setSelectedGroup(gIdx);
    setSelectedSkill(sIdx);
  };

  const currentSkillName =
    selectedSkill !== null ? AR[selectedGroup][1][selectedSkill] : null;
  const proof = currentSkillName ? proofs[currentSkillName] : null;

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
    <section className="s sr-sec" id="skills">
      <h2 className="gh">The arsenal</h2>
      <p style={{ color: 'var(--mu)' }}>
        A radar of what I work with. Pick a group, then a skill to see where and how it is proved.
      </p>

      <div className="arsenal">
        {/* SVG Radar */}
        <svg
          id="radar"
          viewBox="-84 -22 568 444"
          aria-label="Skills radar view"
        >
          {/* Concentric rings and 5 radial dividers */}
          <g fill="none" stroke="var(--ln)">
            {[60, 110, 160, 190].map((r) => (
              <circle key={r} cx="200" cy="200" r={r} />
            ))}
            {AR.map((q, i) => {
              const [rx, ry] = pt(i * angleStep - 90, 190);
              return <line key={q[0]} x1="200" y1="200" x2={rx} y2={ry} />;
            })}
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
                onClick={() => handleSelectGroup(i)}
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
              const startAngle = i * angleStep - 90;
              const pad = 8;
              const [x, y] = pt(
                startAngle + pad + ((k + 0.5) * (angleStep - pad * 2)) / q[1].length,
                [72, 118, 162][k % 3]
              );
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
                  r="5.5"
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

        {/* Right Side: Group Tabs, Skill Buttons, Skill Proof Box */}
        <div>
          <div className="tabs" id="tabs">
            {AR.map((q, i) => (
              <button
                key={q[0]}
                type="button"
                className="chip"
                data-q={i}
                aria-pressed={selectedGroup === i}
                onClick={() => handleSelectGroup(i)}
              >
                {q[0]} &middot; {q[1].length}
              </button>
            ))}
            <button
              type="button"
              className="chip arsenal-live-toggle"
              aria-pressed={liveOnly}
              onClick={() => setLiveOnly((v) => !v)}
            >
              Live demos only
            </button>
          </div>

          <div className="skl" id="skl">
            {AR[selectedGroup][1].map((skillName, k) => {
              const dim = liveOnly && !isLiveSkill(skillName);
              return (
                <button
                  key={skillName}
                  type="button"
                  className={[selectedSkill === k ? 'sel' : '', dim ? 'dim' : '']
                    .filter(Boolean)
                    .join(' ')}
                  style={{ animationDelay: `${k * 30}ms` }}
                  onClick={() => handleSelectSkill(selectedGroup, k)}
                >
                  {skillName}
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
