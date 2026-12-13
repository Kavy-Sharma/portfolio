import React, { useState, useEffect, useRef } from 'react';
import site from '../data/site.json';
import thmData from '../../data/thm.json';

const THM_RANK = thmData.rank ?? site.thm.rank;

export const HOPS = [
  {
    n: 'MBM University',
    w: '2023 to 2027',
    t: 'Where the signal starts.',
    p: 'B.E. in Electronics & Computer Engineering at MBM University, Jodhpur. Four years, four pillars—the last one fills with today’s date.',
    x: 'Hardware fundamentals meet security engineering.',
    targetId: null
  },
  {
    n: 'DRDO',
    w: 'Jun–Jul 2025',
    t: 'Four aircraft and one red line.',
    p: 'Internship project in eight MATLAB tasks, ending in a real-time zone-alert system for four aircraft.',
    x: 'Simulated tracks, not real flight data.',
    targetId: 'drdo'
  },
  {
    n: 'Fundamentals',
    w: 'Chapter · Fundamentals',
    t: 'First roots, first lessons.',
    p: `Hack The Box and TryHackMe machines where I got my first root shells. TryHackMe: Top ${THM_RANK}% (live from data).`,
    a: 'Meow: telnet on port 23 let me in as root with no password. Fawn: anonymous FTP. Dancing: open SMB shares.',
    d: 'Disable telnet and anonymous FTP, and enforce authentication on SMB shares.',
    x: 'Six machines rooted one by one.',
    targetId: 'writeups'
  },
  {
    n: 'Ports',
    w: 'Chapter · Networking',
    t: 'Every open port is a door.',
    p: 'Ports run from 0 to 65535. Every connection starts with a three-way handshake: SYN, SYN-ACK, ACK.',
    a: 'Probe ports to map listening daemons and read their service banners.',
    d: 'Close unused ports, bind internal services to localhost, and tighten firewall rules.',
    x: 'Ports shown: 21, 22, 23, 25, 53, 80, 443, 445.',
    targetId: 'notes'
  },
  {
    n: 'Web security',
    w: 'Chapter · Web security',
    t: `${site.portswigger.display} PortSwigger labs.`,
    p: 'Three concentric rings for Apprentice, Practitioner, and Expert levels, orbited by the bug classes I practised.',
    a: 'Exploit each OWASP Top 10 weakness in a controlled lab.',
    d: 'Document root cause, impact, and exact code-level remediation.',
    x: 'Lab count is read live from site.json.',
    targetId: 'ps'
  },
  {
    n: 'PhishSim AI',
    w: 'Project · PhishSim.ai',
    t: 'The same email, many endings.',
    p: 'Upload employees.csv, score domain posture with PhishRecon, generate role-tailored lures, and track who opens, clicks, or reports.',
    a: 'Tailor a believable pretext per department role.',
    d: 'Lead the briefing with Report Rate, not just Click Rate.',
    x: 'Public demo runs in Sandbox Mode—no real email is sent.',
    targetId: 'phish'
  },
  {
    n: 'TechDefence',
    w: 'Jun–Jul 2026',
    t: 'A test ends as a report.',
    p: `VAPT intern across ${site.internships.clientTestsPlus}+ client environments: Nessus & Nmap scans, FortiGate & MikroTik firewall reviews, and technical reporting.`,
    a: 'Scan services, then hunt for misconfigurations and weak rules.',
    d: 'Map every finding to CIS-style benchmarks with exact fixes.',
    x: 'Details are confidential. This scene uses fictional Example Corp data.',
    targetId: 'td'
  },
  {
    n: 'AegisAgent',
    w: 'Project · AegisAgent',
    t: 'Nine gates between a prompt and a door.',
    p: 'An AI smart-home agent wired to a real ESP32 board needs defence-in-depth, not a single prompt filter.',
    x: `${site.aegis.tests} automated tests · ${site.aegis.pipelineCases} pipeline cases.`,
    targetId: 'aegis'
  },
  {
    n: 'SentinelFlow',
    w: 'Project · SentinelFlow',
    t: 'Good at incidents. Weak per window.',
    p: 'Network attack detector: PCAP ingestion, rules + Isolation Forest, mapped to MITRE ATT&CK across 10 synthetic scenarios.',
    a: 'Port scans, SYN floods, and SSH brute force leave distinct wire signatures.',
    d: 'Rules catch known patterns; Isolation Forest surfaces anomalies rules miss.',
    x: '8 of 10 scenarios right, 2 false alarms. 0.43% per-window recall stays reported honestly.',
    targetId: 'sent'
  },
  {
    n: 'Homelab',
    w: 'In progress',
    t: 'Where I break things safely.',
    p: 'VirtualBox NATNetwork (10.0.2.0/24) with Kali, Ubuntu running DVWA, and SafeLine WAF in front. HTTPS reverse proxy is verified.',
    a: 'Active attack tests against DVWA behind SafeLine: in progress.',
    d: 'Verified so far: TLS/HTTPS reverse proxy routing through SafeLine.',
    x: 'Nothing is claimed as blocked until tested.',
    targetId: 'safe'
  }
];

const PHISH_BEATS = [
  {
    stage: '01 · PhishRecon & Roster',
    t: 'Score domain posture before sending.',
    p: 'PhishRecon scores DNS, SPF, DMARC, and MX exposure out of 100 while employees.csv maps each recipient’s department and role.',
    a: 'Weak SPF/DMARC makes spoofed lookalike domains easier to land.',
    d: 'Surface DNS & mail-auth gaps in one 100-point risk breakdown.',
    x: 'Sandbox Mode: no real DNS probes or live mail delivery.'
  },
  {
    stage: '02 · Role-Tailored Delivery',
    t: 'One campaign, twelve distinct pretexts.',
    p: 'The AI engine drafts role-specific lures—Finance, Engineering, HR—and delivers them across the simulated org to measure real human response.',
    a: 'Context-matched pretexts bypass generic spam awareness.',
    d: 'Measure who reports the lure (green flag) vs. who clicks.',
    x: 'Watch the pawns light up as each simulated envelope lands.'
  },
  {
    stage: '03 · Briefing & AI PDF Report',
    t: 'Lead with Report Rate, not fear.',
    p: 'Results roll up into a live Report Rate gauge and an executive AI PDF briefing with department-level training recommendations.',
    a: 'A single unguarded click can expose credentials or tokens.',
    d: 'Reward early reporting so security teams catch lures fast.',
    x: 'Try the full PhishSim AI sandbox on its floor page.'
  }
];

const GATES = [
  ['Detection', 'Rules look for known attack patterns first.', `Alone, rules catch only ${site.aegis.detectorOnly} (${site.aegis.detectorOnlyPct}) bypass tries.`],
  ['Intent lock', 'Fixes what the request is for, so it cannot be swapped halfway.', 'Stops a later injection from hijacking the goal.'],
  ['LLM', 'A language model reads the request and decides if it makes sense.', 'Understands meaning, not just keywords.'],
  ['RBAC + intent check', 'Checks who is asking and whether they are allowed to do this.', 'A guest cannot unlock the front door.'],
  ['Parameter guard', 'Checks the exact details: which device, value, and duration.', 'Right action, unsafe detail—still blocked.'],
  ['Rate limit', 'Slows down floods of repeated requests.', 'Prevents rapid brute-force retries.'],
  ['Approval', 'Risky actions wait for a human to say yes.', 'The agent cannot approve its own sensitive action.'],
  ['Device bridge', 'Only approved commands reach the real ESP32 board.', 'The final boundary before physical hardware.'],
  ['Output scan', 'The reply is scanned before it leaves.', 'Nothing secret leaks in the response.']
];

const pad = (n) => String(n).padStart(2, '0');

export default function TraceRoute({ onOpenHop }) {
  const [activeHop, setActiveHop] = useState(0);
  const [autoTour, setAutoTour] = useState(false);
  const [webglOk, setWebglOk] = useState(true);
  const [card, setCard] = useState({
    eyebrow: `Hop 01 · ${HOPS[0].w}`,
    title: HOPS[0].t,
    body: HOPS[0].p,
    extra: HOPS[0].x,
    lensLabel: null,
    lensText: null,
    targetId: HOPS[0].targetId,
    linkText: null,
    right: false
  });
  const [cardFading, setCardFading] = useState(false);

  const awRef = useRef(null);
  const asRef = useRef(null);
  const canvasRef = useRef(null);
  const tagsRef = useRef(null);
  const logRef = useRef(null);
  const rowsRef = useRef(null);
  const statsRef = useRef(null);
  const hintRef = useRef(null);
  const railButtonsRef = useRef([]);
  const railBarsRef = useRef([]);
  const ctrlRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    let instance = null;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const init = async () => {
      if (!awRef.current || !canvasRef.current || instance) return;
      try {
        const { mountRoute3D } = await import('./route3d/buildRoute3D.js');
        if (cancelled) return;
        instance = mountRoute3D({
          canvas: canvasRef.current,
          aw: awRef.current,
          asEl: asRef.current,
          tagLayer: tagsRef.current,
          railBars: railBarsRef.current,
          railButtons: railButtonsRef.current,
          logEl: logRef.current,
          rowsEl: rowsRef.current,
          statsEl: statsRef.current,
          hintEl: hintRef.current,
          hops: HOPS,
          gates: GATES,
          phishBeats: PHISH_BEATS,
          reducedMotion,
          onHopChange: (hop) => setActiveHop(hop),
          onCardChange: (next) => {
            if (!next) return;
            setCardFading(true);
            setTimeout(() => {
              if (!cancelled) {
                setCard(next);
                setCardFading(false);
              }
            }, 130);
          }
        });
        if (!instance) {
          setWebglOk(false);
          return;
        }
        ctrlRef.current = instance;
      } catch {
        setWebglOk(false);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          observer.disconnect();
          init();
        }
      },
      { rootMargin: '320px' }
    );
    if (awRef.current) observer.observe(awRef.current);

    return () => {
      cancelled = true;
      observer.disconnect();
      if (instance) instance.destroy();
      ctrlRef.current = null;
    };
  }, []);

  const handleJump = (idx) => {
    setAutoTour(false);
    ctrlRef.current?.jumpToHop(idx);
  };

  const handleToggleTour = () => {
    const next = !autoTour;
    setAutoTour(next);
    ctrlRef.current?.setAutoTour(next);
  };

  const handleSkipBelow = () => {
    setAutoTour(false);
    ctrlRef.current?.setAutoTour(false);
    const aw = awRef.current;
    if (!aw) return;
    const bottom = aw.getBoundingClientRect().bottom + window.scrollY;
    window.scrollTo({ top: bottom + 16, behavior: 'smooth' });
  };

  return (
    <section className="s sr-sec r3d-sec" id="journey">
      <div className="r3d-head">
        <div>
          <span className="mono">Trace route &middot; one flight, ten hops</span>
          <h2 className="gh" style={{ marginTop: '6px' }}>
            Follow the packet
          </h2>
          <p className="r3d-sub">
            One camera flying through ten 3D scenes from my own work. Scroll to fly, tap any hop on the rail,
            or hit <strong>Play tour</strong>. Switch Day / Night to flip between how I defend and how I got in.
          </p>
        </div>
      </div>

      {!webglOk ? (
        <div className="trace" id="trace">
          {HOPS.map((h, i) => (
            <button
              key={h.n}
              type="button"
              className="hop on"
              onClick={(e) => h.targetId && onOpenHop && onOpenHop(h.targetId, e)}
            >
              <span className="mono">Hop {pad(i + 1)} &middot; {h.w}</span>
              <b>{h.n}</b>
              <small>{h.p}</small>
            </button>
          ))}
        </div>
      ) : (
        <div id="aw" className="r3d-aw" ref={awRef}>
          <div id="as" className="r3d-stage" ref={asRef}>
            <canvas ref={canvasRef} className="r3d-canvas" aria-hidden="true" />
            <div ref={tagsRef} className="r3d-tags" aria-hidden="true" />

            <div className="r3d-ov">
              <div className="r3d-top">
                <div className="r3d-rail" role="navigation" aria-label="3D Route Hops">
                  {HOPS.map((h, i) => (
                    <button
                      key={h.n}
                      ref={(el) => (railButtonsRef.current[i] = el)}
                      type="button"
                      className={`rn ${i === activeHop ? 'on' : ''}`}
                      aria-label={`Hop ${i + 1}: ${h.n}`}
                      onClick={() => handleJump(i)}
                    >
                      <span>
                        {pad(i + 1)} {h.n}
                      </span>
                      <i>
                        <b ref={(el) => (railBarsRef.current[i] = el)} />
                      </i>
                    </button>
                  ))}
                </div>

                <div className="r3d-ctrls">
                  <button
                    type="button"
                    className="r3d-pill"
                    onClick={() => handleJump(Math.max(0, activeHop - 1))}
                    disabled={activeHop === 0}
                    aria-label="Previous hop"
                  >
                    &larr; Prev
                  </button>
                  <button
                    type="button"
                    className={`r3d-pill ${autoTour ? 'on' : ''}`}
                    onClick={handleToggleTour}
                    aria-pressed={autoTour}
                  >
                    {autoTour ? 'Pause tour' : 'Play tour'}
                  </button>
                  <button
                    type="button"
                    className="r3d-pill"
                    onClick={() => handleJump(Math.min(HOPS.length - 1, activeHop + 1))}
                    disabled={activeHop === HOPS.length - 1}
                    aria-label="Next hop"
                  >
                    Next &rarr;
                  </button>
                  <button
                    type="button"
                    className="r3d-pill skip"
                    onClick={handleSkipBelow}
                    title="Jump past 3D route to Arsenal"
                  >
                    Skip &darr;
                  </button>
                </div>
              </div>

              <div
                className={`r3d-card${card.right ? ' r' : ''}${cardFading ? ' out' : ''}`}
                aria-live="polite"
              >
                <div className="r3d-eyebrow">{card.eyebrow}</div>
                <h3>{card.title}</h3>
                <p>{card.body}</p>
                {card.extra && <div className="r3d-extra">{card.extra}</div>}
                {card.lensText && (
                  <div className="r3d-lens">
                    <b>{card.lensLabel}</b>
                    <span>{card.lensText}</span>
                  </div>
                )}
                {card.targetId && (
                  <button
                    type="button"
                    className="r3d-lk"
                    onClick={(e) => onOpenHop && onOpenHop(card.targetId, e)}
                  >
                    {card.linkText}
                  </button>
                )}
              </div>
            </div>

            <div className="r3d-log" ref={logRef} aria-hidden="true">
              <div className="lh">
                <span>Decision log</span>
                <span>live tunnel</span>
              </div>
              <div ref={rowsRef} />
            </div>

            <div className="r3d-stats" ref={statsRef}>
              <div>
                <b>{site.aegis.pipelineCases}</b>
                <span>pipeline cases</span>
              </div>
              <div>
                <b>{site.aegis.tests}</b>
                <span>automated tests</span>
              </div>
              <div>
                <b>59/60</b>
                <span>bypass tries blocked</span>
              </div>
              <div>
                <b>0/110</b>
                <span>attack prompts reached hardware</span>
              </div>
            </div>

            <div className="r3d-hint" ref={hintRef}>
              Scroll or tap a hop to fly
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
