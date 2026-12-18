import React, { useEffect, useRef, useState } from 'react';
import site from '../../data/site.json';
import resume from '../../../data/resume.json';
import { getThmStats } from '../../utils/thmStats';
import { useTheme } from '../../context/ThemeContext';
import ScrollRail, { updateScrollRail } from './ScrollRail';
import useSectionTour from './useSectionTour';

const { rank: THM_RANK, displayStreakText: THM_STREAK } = getThmStats();
const TOP_OFFSET = 56;

const drdoExp = resume.experience?.find((e) => e.company.includes('DRDO'));
const tdExp = resume.experience?.find((e) => e.company.includes('TechDefence'));
const mbmEdu = resume.education?.[0];

export const EXHIBITS = [
  {
    id: 'mbm',
    title: 'MBM University',
    when: mbmEdu?.period ? mbmEdu.period.replace('–', 'to').replace(/\s+/g, ' ') : '2023 to 2027',
    desc: 'Electronics and computer engineering, Jodhpur. Where it started.',
    kind: 'photo',
    file: 'campus-mbm',
    slotTitle: 'MBM University campus',
    alt: 'MBM University campus in Jodhpur',
    aspect: '16/10',
    cap: ['Campus', 'MBM University']
  },
  {
    id: 'drdo',
    title: 'DRDO, Jodhpur',
    when: drdoExp?.period || 'Jun–Jul 2025',
    desc: 'Eight MATLAB tasks, ending in a four-aircraft restricted-zone alert system.',
    kind: 'stack',
    files: [
      {
        file: 'drdo-certificate',
        slotTitle: 'DRDO certificate (details blurred)',
        alt: 'DRDO internship certificate with reference number, signatures, and officer names blurred'
      },
      {
        file: 'drdo-matlab',
        slotTitle: 'MATLAB Airplane Grid (cropped)',
        alt: 'MATLAB Airplane Grid UAV simulation cropped without taskbar or clock'
      }
    ],
    stamp: ['CERTIFIED', 'g'],
    cap: ['Certificate + MATLAB run', 'Defence Lab, Jodhpur']
  },
  {
    id: 'fundamentals',
    title: 'Fundamentals',
    when: 'Chapter',
    desc: 'Telnet, FTP, SMB and the first boxes I rooted.',
    kind: 'thm-card',
    attack: 'Meow (telnet 23), Fawn (anonymous FTP), Dancing (open SMB)',
    defend: 'Close telnet, close anonymous FTP, require an SMB login',
    cap: ['TryHackMe · @kavysharma196', `Top ${THM_RANK}%`]
  },
  {
    id: 'ports',
    title: 'Ports and protocols',
    when: 'Chapter',
    desc: 'Every open port is a door. I learned to read them.',
    kind: 'photo',
    file: 'nmap-lab',
    slotTitle: 'Real Nmap scan',
    alt: 'Nmap port scan output from lab',
    objectPosition: 'left top',
    aspect: '16/10',
    attack: 'Probe ports to see what is listening',
    defend: 'Close what is not needed, bind to localhost',
    cap: ['Nmap scan', 'Lab']
  },
  {
    id: 'web',
    title: 'Web security',
    when: 'Chapter',
    desc: `${site.portswigger.display} PortSwigger labs. Every OWASP Top 10 weakness, broken on purpose.`,
    kind: 'photo',
    file: 'portswigger',
    slotTitle: 'PortSwigger or Burp screen',
    alt: 'Burp Suite Repeater request and response for PortSwigger Web Security Academy lab',
    aspect: '16/10',
    objectPosition: 'left top',
    attack: 'Break each OWASP Top 10 weakness in a lab',
    defend: 'Write why it happens and how to stop it',
    cap: ['Burp Suite Repeater', `${site.portswigger.display} labs`]
  },
  {
    id: 'phishsim',
    title: 'PhishSim',
    when: 'Project · biggest',
    desc: 'A phishing drill that leads with who reported it. Lure AI ties the bait.',
    kind: 'mode-photo',
    fileDay: 'phishsim-home-day',
    fileNight: 'phishsim-home-night',
    slotTitle: 'PhishSim homepage',
    alt: 'PhishSim AI homepage in Sandbox Mode',
    big: true,
    goTo: 'phishsim-pond',
    goLabel: 'Go fishing',
    stamp: ['SANDBOX MODE', 'g'],
    attack: 'Make a believable email for each role',
    defend: 'Measure who reports',
    cap: ['The live homepage', 'PhishSim AI']
  },
  {
    id: 'techdefence',
    title: 'TechDefence',
    when: `VAPT intern · ${tdExp?.period || 'Jun–Jul 2026'}`,
    desc: 'Network tests, firewall reviews, and the written report.',
    kind: 'techdefence-stack',
    stamp: ['CERTIFIED · SAMPLE', 'g'],
    attack: 'Scan and find weak configuration',
    defend: 'Report it with the fix',
    cap: ['Completion letter + sample report', 'No client files, by design']
  },
  {
    id: 'aegis',
    title: 'AegisAgent',
    when: 'Project · now',
    desc: 'Nine gates between a prompt and a real door. Real hardware at the end.',
    kind: 'stack',
    files: [
      {
        file: 'aegis-esp32',
        slotTitle: 'AegisAgent ESP32 board',
        alt: 'AegisAgent ESP32 board with green, yellow, and red LEDs and a buzzer'
      },
      {
        file: 'aegis-aura',
        slotTitle: 'AegisAgent Aura interface',
        alt: 'AegisAgent Aura voice assistant and Virtual Home interface'
      }
    ],
    big: true,
    goTo: 'aegis-tunnel',
    goLabel: 'Replay the nine gates',
    stamp: ['REAL HARDWARE', 'g'],
    attack: '110 attack prompts thrown at it',
    defend: '0 reached the door; the audit log is tamper-evident',
    cap: ['ESP32 board + Aura UI', 'Green, yellow, red, buzzer']
  },
  {
    id: 'sentinelflow',
    title: 'SentinelFlow',
    when: 'Project',
    desc: 'Good at incidents, weak per window. The weak number stays on the page.',
    kind: 'photo',
    file: 'sentinelflow-terminal',
    slotTitle: 'SentinelFlow detector terminal',
    alt: 'SentinelFlow network detector terminal output',
    attack: 'Port scans and SYN floods',
    defend: 'Rules plus Isolation Forest; scenario level 100%, window recall 0.43% shown openly',
    cap: ['The detector terminal', 'Real output']
  },
  {
    id: 'homelab',
    title: 'Homelab',
    when: 'In progress',
    desc: 'Kali, an Ubuntu server with DVWA, and the SafeLine WAF in front.',
    kind: 'photo',
    file: 'lab-virtualbox',
    slotTitle: 'VirtualBox homelab window',
    alt: 'VirtualBox homelab with Kali Linux and Ubuntu Server running curl https://dvwa.local',
    aspect: '16/10',
    objectPosition: 'left top',
    stamp: ['IN PROGRESS', 'y'],
    attack: 'Attack and block tests: not done yet',
    defend: 'HTTPS reverse proxy through SafeLine: done and verified',
    cap: ['Kali + Ubuntu VirtualBox', 'SafeLine WAF']
  }
];

function PhotoSlot({ file, slotTitle, alt, objectPosition = 'center', aspect, className = '' }) {
  const [missing, setMissing] = useState(false);

  if (missing) {
    return (
      <div className={`ph slotp ${className}`.trim()} style={aspect ? { '--ar': aspect } : undefined}>
        <span>YOUR PHOTO</span>
        <b>{slotTitle}</b>
        <small>public/photos/{file}.webp</small>
      </div>
    );
  }

  return (
    <div className={`ph ${className}`.trim()} style={aspect ? { '--ar': aspect } : undefined}>
      <img
        src={`/photos/${file}.webp`}
        alt={alt}
        style={{ '--op': objectPosition }}
        decoding="async"
        onError={() => setMissing(true)}
      />
    </div>
  );
}

function StackedPhotos({ files }) {
  const [missing0, setMissing0] = useState(false);
  const [missing1, setMissing1] = useState(false);

  if (missing0 && missing1) {
    return (
      <div className="ph slotp">
        <span>YOUR PHOTOS</span>
        <b>{files[0].slotTitle} + {files[1].slotTitle}</b>
        <small>public/photos/{files[0].file}.webp &amp; {files[1].file}.webp</small>
      </div>
    );
  }

  return (
    <div className="stack">
      {!missing0 ? (
        <img
          className="s1"
          src={`/photos/${files[0].file}.webp`}
          alt={files[0].alt}
          decoding="async"
          onError={() => setMissing0(true)}
        />
      ) : (
        <div className="s1 slotp-mini">
          <span>YOUR PHOTO</span>
          <small>{files[0].file}.webp</small>
        </div>
      )}
      {!missing1 ? (
        <img
          className="s2"
          src={`/photos/${files[1].file}.webp`}
          alt={files[1].alt}
          decoding="async"
          onError={() => setMissing1(true)}
        />
      ) : (
        <div className="s2 slotp-mini">
          <span>YOUR PHOTO</span>
          <small>{files[1].file}.webp</small>
        </div>
      )}
    </div>
  );
}

function ExhibitBody({ item, isDark }) {
  if (item.kind === 'stack') {
    return <StackedPhotos files={item.files} />;
  }
  if (item.kind === 'mode-photo') {
    const file = isDark ? item.fileNight : item.fileDay;
    return (
      <PhotoSlot
        key={file}
        file={file}
        slotTitle={item.slotTitle}
        alt={item.alt}
        objectPosition={item.objectPosition}
        aspect={item.aspect}
      />
    );
  }
  if (item.kind === 'thm-card') {
    return (
      <div className="ph thm-ex" aria-label={`TryHackMe summary: Top ${THM_RANK}%, ${THM_STREAK} streak`}>
        <div className="thm-ex-top">
          <span className="thm-ex-av" aria-hidden="true">K</span>
          <div>
            <strong>@kavysharma196</strong>
            <small>{site.thm.league} &middot; TryHackMe</small>
          </div>
          <span className="thm-ex-rank">Top {THM_RANK}%</span>
        </div>
        <div className="thm-ex-stats">
          <div>
            <b>{THM_STREAK}</b>
            <span>Day streak</span>
          </div>
          <div>
            <b>6</b>
            <span>Core boxes</span>
          </div>
        </div>
        <div className="thm-ex-rooms">
          <span>Meow</span>
          <span>Fawn</span>
          <span>Dancing</span>
          <span>Basic Pentesting</span>
          <span>RootMe</span>
          <span>Kenobi</span>
        </div>
      </div>
    );
  }
  if (item.kind === 'techdefence-stack') {
    return (
      <div className="stack td-stack">
        <img
          className="s1"
          src="/photos/techdefence-certificate.webp"
          alt="TechDefence VAPT Internship Completion Letter with reference number and signature blurred"
          style={{ objectPosition: 'top center' }}
          decoding="async"
        />
        <div className="s2 rep rep-mini" aria-label="Fictional redacted sample network test report">
          <div className="rep-head">
            <span>VAPT SAMPLE</span>
            <em>REDACTED</em>
          </div>
          <h4>Perimeter &amp; Web</h4>
          <div className="rep-sev">
            <span className="sev-h"><b>02</b> High</span>
            <span className="sev-m"><b>05</b> Med</span>
            <span className="sev-l"><b>04</b> Low</span>
          </div>
          <div className="rep-rows">
            <div className="rep-row">
              <span className="rep-id">F-01</span>
              <i className="r" />
              <span className="rep-fix">Fixed</span>
            </div>
            <div className="rep-row">
              <span className="rep-id">F-02</span>
              <i className="r" />
              <span className="rep-fix">Fixed</span>
            </div>
          </div>
          <div className="rep-foot">
            <span>No client data</span>
          </div>
        </div>
      </div>
    );
  }
  if (item.kind === 'rep') {
    return (
      <div className="ph rep" aria-label="Fictional redacted sample network test report">
        <div className="rep-head">
          <span>VAPT SAMPLE &middot; FICTIONAL</span>
          <em>REDACTED</em>
        </div>
        <h4>Perimeter &amp; Web Assessment</h4>
        <div className="rep-sev">
          <span className="sev-h"><b>02</b> High</span>
          <span className="sev-m"><b>05</b> Med</span>
          <span className="sev-l"><b>04</b> Low</span>
        </div>
        <div className="rep-rows">
          <div className="rep-row">
            <span className="rep-id">F-01</span>
            <i className="r" />
            <span className="rep-fix">Fixed</span>
          </div>
          <div className="rep-row">
            <span className="rep-id">F-02</span>
            <i className="r" />
            <span className="rep-fix">Fixed</span>
          </div>
          <div className="rep-row">
            <span className="rep-id">F-03</span>
            <i className="r short" />
            <span className="rep-fix">Verified</span>
          </div>
        </div>
        <div className="rep-foot">
          <span>Scope:</span>
          <i className="r tiny" />
          <span>No client data</span>
        </div>
      </div>
    );
  }
  return (
    <PhotoSlot
      file={item.file}
      slotTitle={item.slotTitle}
      alt={item.alt}
      objectPosition={item.objectPosition}
      aspect={item.aspect}
    />
  );
}

function clamp(x, a, b) {
  return Math.max(a, Math.min(b, x));
}

export default function CaseFileSection() {
  const { isDark } = useTheme();
  const wrapRef = useRef(null);
  const stageRef = useRef(null);
  const boardRef = useRef(null);
  const svgRef = useRef(null);
  const pathBgRef = useRef(null);
  const pathProgRef = useRef(null);
  const packRef = useRef(null);
  const pulseRef = useRef(null);
  const exRefs = useRef([]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const railRefs = useRef({ fill: React.createRef(), dot: React.createRef() });
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const wrap = wrapRef.current;
    const stage = stageRef.current;
    const board = boardRef.current;
    const svg = svgRef.current;
    const pathBg = pathBgRef.current;
    const pathProg = pathProgRef.current;
    const pack = packRef.current;
    const pulse = pulseRef.current;
    if (!wrap || !stage || !board || !svg || !pathBg || !pathProg || !pack || !pulse) return;

    let bw = 0;
    let totalLen = 1;
    let pinLengths = [];
    let pS = 0;
    let lastCur = -1;
    let lastProg = -1;
    let lastVw = 0;
    let rafId = 0;
    let isVisible = true;
    let disposed = false;

    function layout() {
      const vw = stage.clientWidth;
      const vh = stage.clientHeight;
      if (!vw || !vh) return;
      const mobL = vw < 760;
      const gap = mobL ? Math.max(vw * 0.92, 345) : 540;
      const w0 = mobL ? Math.min(vw * 0.7, 300) : 380;
      const Y = mobL
        ? [52, 82, 48, 80, 52, 82, 48, 80, 52, 82]
        : [68, 150, 58, 140, 78, 48, 132, 54, 140, 84];

      const xs = [];
      const ys = [];
      EXHIBITS.forEach((h, i) => {
        const el = exRefs.current[i];
        if (!el) return;
        const w = w0 * (h.big ? (mobL ? 1.12 : 1.2) : 1);
        const x = 70 + i * gap;
        const y = Y[i];
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        el.style.width = `${w}px`;
        xs.push(x + w / 2);
        ys.push(y + 2);
      });

      bw = 70 + (EXHIBITS.length - 1) * gap + w0 * 1.2 + 120;
      board.style.width = `${bw}px`;
      svg.setAttribute('width', String(bw));
      svg.setAttribute('height', String(vh));

      let d = `M${xs[0]} ${ys[0]}`;
      for (let i = 1; i < xs.length; i++) {
        const dx = xs[i] - xs[i - 1];
        d += ` C${xs[i - 1] + dx * 0.45} ${ys[i - 1] + 90} ${xs[i] - dx * 0.45} ${ys[i] + 90} ${xs[i]} ${ys[i]}`;
      }
      pathBg.setAttribute('d', d);
      pathProg.setAttribute('d', d);
      totalLen = pathBg.getTotalLength() || 1;
      pathProg.style.strokeDasharray = String(totalLen);

      pinLengths = xs.map((x, i) => {
        let best = 0;
        let bd = 1e9;
        for (let s = 0; s <= 500; s++) {
          const q = pathBg.getPointAtLength((totalLen * s) / 500);
          const dd = Math.abs(q.x - x) + Math.abs(q.y - ys[i]);
          if (dd < bd) {
            bd = dd;
            best = (totalLen * s) / 500;
          }
        }
        return best;
      });
    }

    function tick() {
      if (disposed || !isVisible || document.hidden) {
        rafId = 0;
        return;
      }

      const r = wrap.getBoundingClientRect();
      const vh = window.innerHeight - TOP_OFFSET;
      if (!(r.bottom > 0 && r.top < window.innerHeight)) {
        rafId = 0;
        return;
      }
      const vw = stage.clientWidth;
      if (vw !== lastVw) {
        lastVw = vw;
        layout();
      }
      if (!totalLen || !pinLengths.length) {
        rafId = 0;
        return;
      }

      const span = Math.max(1, wrap.offsetHeight - vh);
      const p = clamp((TOP_OFFSET - r.top) / span, 0, 1);
      const tgt = clamp((p - 0.03) / 0.94, 0, 1);
      const diff = tgt - pS;
      pS = Math.abs(diff) < 0.0004 ? tgt : pS + diff * 0.18;

      if (Math.abs(tgt - lastProg) > 0.004) {
        lastProg = tgt;
        updateScrollRail(railRefs.current, tgt);
      }

      const len = totalLen * pS;
      const q = pathBg.getPointAtLength(len);
      pathProg.style.strokeDashoffset = String(totalLen - len);
      pack.setAttribute('cx', String(q.x));
      pack.setAttribute('cy', String(q.y));
      pulse.setAttribute('cx', String(q.x));
      pulse.setAttribute('cy', String(q.y));

      const tx = clamp(-(q.x - vw * 0.42), -(bw - vw), 0);
      board.style.transform = `translate3d(${tx}px, 0, 0)`;

      let bi = 0;
      let bd = 1e9;
      pinLengths.forEach((l, i) => {
        const d = Math.abs(l - len);
        if (d < bd) {
          bd = d;
          bi = i;
        }
      });

      if (bi !== lastCur) {
        lastCur = bi;
        setCurrentIdx(bi);
        exRefs.current.forEach((el, j) => {
          if (!el) return;
          el.classList.toggle('cur', j === bi);
          el.classList.toggle('past', j < bi);
        });
      }

      // Idle sleep once eased position settles
      if (Math.abs(tgt - pS) >= 0.0004) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    }

    layout();
    lastVw = stage.clientWidth;
    exRefs.current.forEach((el, j) => {
      if (!el) return;
      el.classList.toggle('cur', j === 0);
    });

    const startLoop = () => {
      if (!rafId && !disposed && isVisible && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) startLoop();
        else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.01 }
    );
    io.observe(wrap);

    const onResize = () => {
      lastVw = 0;
      startLoop();
    };
    const onScroll = () => {
      if (isVisible) startLoop();
    };
    const onVis = () => {
      if (!document.hidden && isVisible) startLoop();
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVis);

    startLoop();

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [reducedMotion]);

  const jumpToSection = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const targetY = el.getBoundingClientRect().top + window.scrollY - TOP_OFFSET;
    if (window.lenis) {
      window.lenis.scrollTo(targetY, { immediate: reducedMotion, duration: 1.15 });
    } else {
      window.scrollTo({ top: targetY, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  const seekExhibit = (i) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const vh = window.innerHeight - TOP_OFFSET;
    const span = Math.max(1, wrap.offsetHeight - vh);
    const p = 0.03 + (i / (EXHIBITS.length - 1)) * 0.94;
    const targetY = wrap.getBoundingClientRect().top + window.scrollY + span * p - TOP_OFFSET + 4;
    if (window.lenis) {
      window.lenis.scrollTo(targetY, { immediate: reducedMotion, duration: 1.0 });
    } else {
      window.scrollTo({ top: targetY, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  const { playing, toggleTour } = useSectionTour({
    wrapRef,
    durationMs: 13500,
    endProgress: 0.98
  });

  // Reduced-motion vertical static layout
  if (reducedMotion) {
    return (
      <section className="s sr-sec case-static wrap" id="journey" aria-label="Journey case file">
        <div className="case-intro">
          <span className="mono">The journey · a case file</span>
          <h2 className="gh">Ten exhibits. One thread.</h2>
          <p style={{ color: 'var(--mu)', maxWidth: '56ch' }}>
            A desk of evidence from university to hardware defence and home labs.
          </p>
        </div>

        <ol className="case-static-list">
          {EXHIBITS.map((item, i) => (
            <li key={item.id} className="case-static-item">
              <i className="pinh" aria-hidden="true" />
              <div className="print">
                <ExhibitBody item={item} isDark={isDark} />
                {item.stamp && (
                  <span className={`stamp ${item.stamp[1]}`}>{item.stamp[0]}</span>
                )}
                <div className="cap">
                  <span>{item.cap[0]}</span>
                  <span>{item.cap[1]}</span>
                </div>
              </div>
              <div className="case-static-meta">
                <div className="no">
                  Exhibit {String(i + 1).padStart(2, '0')} &middot; {item.when}
                </div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
                {item.attack && (
                  <div className={`ln ${isDark ? 'on' : ''}`}>
                    <b>Attack &middot; how I got in</b>
                    {item.attack}
                  </div>
                )}
                {item.defend && (
                  <div className={`ln ${!isDark ? 'on' : ''}`}>
                    <b>Defend &middot; how it was closed</b>
                    {item.defend}
                  </div>
                )}
                {item.goTo && (
                  <button
                    type="button"
                    className="btn o go"
                    onClick={() => jumpToSection(item.goTo)}
                  >
                    {item.goLabel} &rarr;
                  </button>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>
    );
  }

  const curItem = EXHIBITS[currentIdx] || EXHIBITS[0];

  return (
    <section ref={wrapRef} className="case" id="journey" aria-label="Journey case file">
      <div ref={stageRef} className="cstage">
        <div className="chead">
          <span className="mono">Case file &middot; Kavy Sharma &middot; VAPT</span>
          <div className="chead-actions">
            <button
              type="button"
              className={`gtour ${playing ? 'on' : ''}`}
              onClick={toggleTour}
              aria-pressed={playing}
              aria-label={playing ? 'Pause case file tour' : 'Play guided tour of the ten exhibits'}
            >
              {playing ? '⏸ Pause' : '▶ Play tour'}
            </button>
            <span className="ccount mono">
              Exhibit {String(currentIdx + 1).padStart(2, '0')} / {EXHIBITS.length}
            </span>
          </div>
        </div>

        <ScrollRail
          variant="packet"
          items={EXHIBITS.map((e) => e.title)}
          activeIndex={currentIdx}
          railRefs={railRefs.current}
          onSelect={seekExhibit}
        />

        <div ref={boardRef} className="cbd">
          <svg ref={svgRef} aria-hidden="true">
            <path
              ref={pathBgRef}
              fill="none"
              stroke="var(--ln)"
              strokeWidth="2"
              strokeDasharray="3 7"
            />
            <path
              ref={pathProgRef}
              fill="none"
              stroke="var(--bad)"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <circle ref={packRef} r="7" className="cpack" />
            <circle
              ref={pulseRef}
              r="14"
              fill="none"
              stroke="var(--ac)"
              strokeWidth="1.5"
              opacity="0.5"
            />
          </svg>

          {EXHIBITS.map((item, i) => (
            <div
              key={item.id}
              ref={(el) => (exRefs.current[i] = el)}
              className="ex"
            >
              <i className="pinh" aria-hidden="true" />
              <div
                className="print"
                style={{ '--r': `${(i % 2 ? 1 : -1) * (0.6 + (i % 3) * 0.5)}deg` }}
              >
                <span className="ex-code mono" aria-hidden="true">
                  EX-{String(i + 1).padStart(2, '0')}
                </span>
                <ExhibitBody item={item} isDark={isDark} />
                {item.stamp && (
                  <span className={`stamp ${item.stamp[1]}`}>{item.stamp[0]}</span>
                )}
                <div className="cap">
                  <span>{item.cap[0]}</span>
                  <span>{item.cap[1]}</span>
                </div>
              </div>

              <div className="plate">
                <div className="no">
                  Exhibit {String(i + 1).padStart(2, '0')} &middot; {item.when}
                </div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
                {item.goTo && (
                  <button
                    type="button"
                    className="btn o go"
                    onClick={() => jumpToSection(item.goTo)}
                  >
                    {item.goLabel} &rarr;
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="clens" aria-live="polite">
          <div className="cn">
            <small>
              Exhibit {String(currentIdx + 1).padStart(2, '0')} of {EXHIBITS.length}
            </small>
            {curItem.title}
          </div>
          <div className={`ln ${isDark || !curItem.attack ? 'on' : ''}`}>
            <b>{curItem.attack ? 'Attack · how I got in' : 'Why it is here'}</b>
            {curItem.attack || curItem.desc}
          </div>
          {curItem.defend && (
            <div className={`ln ${!isDark ? 'on' : ''}`}>
              <b>Defend &middot; how it was closed</b>
              {curItem.defend}
            </div>
          )}
          <div className="tk" aria-hidden="true">
            {EXHIBITS.map((e, j) => (
              <i key={e.id} className={j === currentIdx ? 'on' : j < currentIdx ? 'd' : ''} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
