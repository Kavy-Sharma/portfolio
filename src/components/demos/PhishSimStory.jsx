import React, { useState, useEffect, useRef } from 'react';
import { StorySection } from '../StoryLayout';
import StoryBrief from '../StoryBrief';

const RECON_DOMAINS = [
  {
    key: 'rn',
    label: 'rn vs m',
    legit: 'acme-billing.example',
    lookalike: 'acrne-billing.example',
    note: 'Substitutes "rn" for "m" — nearly indistinguishable in sans-serif email headers.'
  },
  {
    key: 'zero',
    label: 'o vs 0',
    legit: 'payroll-portal.example',
    lookalike: 'payr0ll-portal.example',
    note: 'Replaces lowercase "o" with zero "0" — flagged by PhishRecon lookalike permutations.'
  }
];

const ROLE_LURES = {
  finance: {
    label: 'Finance Manager',
    to: 'Alice Sharma <alice@acme.example> · Finance',
    subject: 'Urgent: Vendor wire confirmation #4471 due today',
    body: 'Alice, our payment processor flagged a mismatch on invoice #4471. Please verify the updated remittance details before 4 PM so the vendor settlement is not held.'
  },
  sysadmin: {
    label: 'System Administrator',
    to: 'Bob Patel <bob@acme.example> · IT',
    subject: 'Action required: Privileged SSH key rotation notice',
    body: 'Bob, an unverified admin login triggered an automated key-expiry hold on prod-bastion. Confirm your admin session within 30 minutes to avoid console lockout.'
  }
};

const REPLAY_TIMELINE = [
  {
    time: '09:04',
    stage: 'Sent',
    trigger: 'Pretext staged',
    detail: 'Example campaign dispatched to 12 sample targets across Finance, IT, and HR.',
    counts: { sent: 12, opened: 0, clicked: 0, reported: 0 }
  },
  {
    time: '09:06',
    stage: 'Opened',
    trigger: 'Urgency',
    detail: '9 targets opened the email within two minutes after seeing "due today" in the subject.',
    counts: { sent: 12, opened: 9, clicked: 0, reported: 0 }
  },
  {
    time: '09:11',
    stage: 'Clicked',
    trigger: 'Authority',
    detail: '2 targets clicked the simulated link citing an Accounts / IT Admin directive.',
    counts: { sent: 12, opened: 10, clicked: 2, reported: 1 }
  },
  {
    time: '09:18',
    stage: 'Reported',
    trigger: 'Fear / Scarcity checked',
    detail: '4 more targets spotted the lookalike domain and urgency cue and reported it.',
    counts: { sent: 12, opened: 11, clicked: 2, reported: 5 }
  }
];

const LURE_TABS = [
  {
    key: 'chat',
    label: 'Chat',
    img: 'lure-chat',
    line: 'Conversational assistant for phishing and email-security questions.'
  },
  {
    key: 'generate',
    label: 'Lure generator',
    img: 'lure-generate',
    line: 'Drafts role-specific simulation lures for authorized training scenarios.'
  },
  {
    key: 'spot',
    label: 'Spot the phish',
    img: null,
    line: 'Interactive email-triage quiz (try it in the final section below).'
  },
  {
    key: 'score',
    label: 'Score checker',
    img: 'lure-score',
    line: 'Inspects Human Security Score breakdowns and remediation priorities.'
  },
  {
    key: 'tours',
    label: 'Tours',
    img: 'lure-tours',
    line: 'Guided walkthroughs across the platform workflows.'
  }
];

const PERSONAS = {
  Finance: {
    n: 'Meera, Finance',
    from: 'Accounts Desk',
    addr: 'accounts@acme-payments.example',
    sub: 'Invoice 4471 is overdue',
    txt: 'Meera, a vendor payment is blocked until you confirm the new bank details today.',
    url: 'http://acme-payments.example/confirm'
  },
  IT: {
    n: 'Arjun, IT',
    from: 'Cloud Admin',
    addr: 'alerts@acme-sso.example',
    sub: 'New admin sign-in from an unknown device',
    txt: 'Arjun, if this was not you, secure the console within 30 minutes.',
    url: 'http://acme-sso.example/secure'
  },
  HR: {
    n: 'Riya, HR',
    from: 'Talent Portal',
    addr: 'cv@acme-careers.example',
    sub: 'Candidate documents waiting for review',
    txt: 'Riya, the shortlisted candidate shared their files. The link expires today.',
    url: 'http://acme-careers.example/files'
  }
};

const PERSONA_KEYS = Object.keys(PERSONAS);

const DRILL_STEPS = [
  ['Roster loaded', 'Imported from a CSV file'],
  ['Email written', 'AI writes it for this role'],
  ['Sent', 'Through the configured mail server'],
  ['Opened', 'Tracked'],
  ['Outcome', 'Clicked or reported']
];

const SPOT_QUESTIONS = [
  [
    'IT Helpdesk',
    'support@micros0ft-verify.example',
    'Your mailbox expires in 2 hours',
    'Click http://micros0ft-verify.example/sso to keep your account, or access is revoked.',
    true,
    'A zero in place of the letter o, a countdown, and a plain http link.'
  ],
  [
    'Payroll Portal',
    'payroll@example.com',
    'Your monthly payslip is ready',
    'Open your bookmarked HR portal to view it. There is no link in this email.',
    false,
    'No link, no hurry, and it sends you to a place you already trust.'
  ],
  [
    'Vendor Billing',
    'billing@acme-invoicing-pay.example',
    'Our bank account changed today',
    'Please send payments to the account in the attached form before 5 PM.',
    true,
    'A changed bank account plus a deadline. Confirm by phone on a known number.'
  ]
];

export default function PhishSimStory({ isDark }) {
  const mode = isDark ? 'night' : 'day';

  // Chapter 1: PhishRecon homoglyph toggle
  const [reconIdx, setReconIdx] = useState(0);
  const [showLookalike, setShowLookalike] = useState(true);

  // Chapter 2: Role switcher
  const [lureRole, setLureRole] = useState('finance');

  // Chapter 3: Live drill
  const [who, setWho] = useState('Finance');
  const [mailPhase, setMailPhase] = useState('empty');
  const [typedSub, setTypedSub] = useState('');
  const [typedTxt, setTypedTxt] = useState('');
  const [stepStates, setStepStates] = useState(
    DRILL_STEPS.map((s) => ({ on: false, bad: false, note: s[1] }))
  );
  const [riskState, setRiskState] = useState({ width: 0, color: 'var(--h2)', text: 'not tested' });
  const [outcome, setOutcome] = useState(null);
  const drillRef = useRef(null);
  const runIdRef = useRef(0);
  const startedOnceRef = useRef(false);

  // Chapter 5: Replay time slider
  const [replayIdx, setReplayIdx] = useState(2);

  // Chapter 7: URL decoder (client-side, fake .example link)
  const [urlInput, setUrlInput] = useState(
    'https://login.acme-verify.example/auth?next=https%3A%2F%2Fpayroll.acme.example%2Fpay&token=demo_123'
  );

  // Chapter 8: Meet Lure tabs
  const [lureTab, setLureTab] = useState(0);

  // Ending: Spot the phish
  const [spotIdx, setSpotIdx] = useState(0);
  const [spotScore, setSpotScore] = useState(0);
  const [spotAnswer, setSpotAnswer] = useState(null);

  const isCalm = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const wait = (ms) => new Promise((r) => setTimeout(r, isCalm() ? 0 : ms));

  const markStep = (idx, note, bad = false) => {
    setStepStates((prev) =>
      prev.map((st, i) =>
        i === idx ? { on: true, bad: Boolean(bad), note: note || st.note } : st
      )
    );
  };

  const startDrill = async (targetWho = who) => {
    const me = ++runIdRef.current;
    const p = PERSONAS[targetWho];

    setWho(targetWho);
    setOutcome(null);
    setTypedSub('');
    setTypedTxt('');
    setStepStates(DRILL_STEPS.map((s) => ({ on: false, bad: false, note: s[1] })));
    setRiskState({ width: 0, color: 'var(--h2)', text: 'not tested' });
    setMailPhase('empty');

    await wait(500);
    if (me !== runIdRef.current) return;
    markStep(0);

    await wait(600);
    if (me !== runIdRef.current) return;
    markStep(1);
    setMailPhase('typing');

    if (isCalm()) {
      setTypedSub(p.sub);
      setTypedTxt(p.txt);
    } else {
      for (let i = 1; i <= p.sub.length; i += 2) {
        if (me !== runIdRef.current) return;
        setTypedSub(p.sub.slice(0, i));
        await wait(18);
      }
      if (me !== runIdRef.current) return;
      setTypedSub(p.sub);

      for (let i = 1; i <= p.txt.length; i += 2) {
        if (me !== runIdRef.current) return;
        setTypedTxt(p.txt.slice(0, i));
        await wait(18);
      }
      if (me !== runIdRef.current) return;
      setTypedTxt(p.txt);
    }

    await wait(500);
    if (me !== runIdRef.current) return;
    markStep(2);
    setMailPhase('inbox');
  };

  useEffect(() => {
    const el = drillRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      startedOnceRef.current = true;
      startDrill('Finance');
      return () => {
        ++runIdRef.current;
      };
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !startedOnceRef.current) {
          startedOnceRef.current = true;
          observer.disconnect();
          startDrill('Finance');
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      ++runIdRef.current;
    };
  }, []);

  const handleOpenMail = () => {
    markStep(3);
    setRiskState({ width: 35, color: 'var(--h2)', text: 'opened' });
    setMailPhase('opened');
  };

  const handleFinishDrill = (bad) => {
    markStep(4, bad ? 'Clicked the link' : 'Reported it', bad);
    setRiskState({
      width: bad ? 90 : 12,
      color: bad ? 'var(--bad)' : 'var(--ok)',
      text: bad ? 'high' : 'low'
    });
    setOutcome(bad ? 'bad' : 'good');
  };

  const handleTryAnotherPerson = () => {
    const nextWho = PERSONA_KEYS[(PERSONA_KEYS.indexOf(who) + 1) % PERSONA_KEYS.length];
    startDrill(nextWho);
  };

  const handleSpotChoice = (guessedBad) => {
    if (spotAnswer !== null) return;
    const [, , , , isBad] = SPOT_QUESTIONS[spotIdx];
    const ok = guessedBad === isBad;
    if (ok) setSpotScore((s) => s + 1);
    setSpotAnswer({ guessedBad, ok });
  };

  const handleNextSpot = () => {
    setSpotAnswer(null);
    setSpotIdx((i) => i + 1);
  };

  const handlePlayAgainSpot = () => {
    setSpotIdx(0);
    setSpotScore(0);
    setSpotAnswer(null);
  };

  const p = PERSONAS[who];
  const barTitle = mailPhase === 'opened' ? p.sub : 'Inbox';
  const activeRecon = RECON_DOMAINS[reconIdx];
  const activeLure = ROLE_LURES[lureRole];
  const activeReplay = REPLAY_TIMELINE[replayIdx];
  const activeLureTab = LURE_TABS[lureTab];

  // Safe client-side URL decoder
  let decodedUrl = null;
  try {
    const parsed = new URL(urlInput);
    const params = [];
    parsed.searchParams.forEach((v, k) => params.push([k, v]));
    decodedUrl = { host: parsed.host, path: parsed.pathname, params };
  } catch {
    decodedUrl = null;
  }

  return (
    <div className="phish-page">
      {/* Intro */}
      <StorySection chapter="PhishSim AI" num="PhishSim.ai · Agentic OS" className="story-intro">
        <h1>A Monday morning at a company</h1>
        <p className="story-lede">
          One convincing email can open a company. I built PhishSim so a team can face that email
          safely first, and learn from what happens.
        </p>
        <p className="mono mu" style={{ marginTop: '10px', fontSize: '12px' }}>
          Users &amp; workspaces: multi-tenant access, audit logs, and API keys live behind sign-in.
        </p>
        <StoryBrief
          problem="Teams need safe, realistic phishing readiness training plus external reconnaissance checks without risking real outbound leaks."
          architecture="Python, Flask, and MySQL platform with role-aware AI email generation, PhishRecon domain/SPF/DMARC/TLS checks, and live open/click/report telemetry."
          proof="Live deployment on Render (sandbox mode with zero real outbound emails) with campaign analytics and email-header/URL/breach inspection tools."
        />
      </StorySection>

      {/* Chapter 1: Before the first email */}
      <StorySection chapter="PhishRecon" num="Chapter 1">
        <h2>Before the first email</h2>
        <p className="story-why">
          An attacker starts by looking, not sending. PhishRecon looks the way they would: lookalike
          domains, SPF and DMARC, certificates and exposed subdomains.
        </p>
        <p className="mono mu" style={{ marginTop: '8px', fontSize: '13px' }}>
          Why: scans validate IPs and refuse private and internal addresses, so the tool cannot be
          turned against its own network.
        </p>

        <div className="story-stage">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
            {RECON_DOMAINS.map((d, i) => (
              <button
                key={d.key}
                type="button"
                className="btn"
                style={{ padding: '6px 13px', fontSize: '13px' }}
                aria-pressed={reconIdx === i}
                onClick={() => setReconIdx(i)}
              >
                {d.label}
              </button>
            ))}
            <button
              type="button"
              className="btn"
              style={{ padding: '6px 13px', fontSize: '13px' }}
              aria-pressed={showLookalike}
              onClick={() => setShowLookalike((v) => !v)}
            >
              {showLookalike ? 'Showing lookalike' : 'Showing real domain'}
            </button>
          </div>

          <div className="story-pre">
            <div style={{ fontSize: '18px', fontWeight: 700, marginBottom: '6px' }}>
              {showLookalike ? activeRecon.lookalike : activeRecon.legit}
            </div>
            <div>{activeRecon.note}</div>
          </div>
        </div>

        <figure className="story-stage">
          <img
            src={`/a/ps-recon-${mode}.png`}
            alt="PhishRecon attack surface audit screen"
            loading="lazy"
          />
          <figcaption>PhishRecon: lookalike domains, SPF/DMARC, RDAP, TLS and subdomains</figcaption>
        </figure>
      </StorySection>

      {/* Chapter 2: Writing the lure */}
      <StorySection chapter="Writing the lure" num="Chapter 2">
        <h2>Writing the lure</h2>
        <p className="story-why">
          A finance manager and a system admin do not fall for the same email. Upload a CSV, choose
          the scenario, and the AI writes for each role.
        </p>

        <div className="story-stage">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
            {Object.entries(ROLE_LURES).map(([key, role]) => (
              <button
                key={key}
                type="button"
                className="btn"
                style={{ padding: '6px 13px', fontSize: '13px' }}
                aria-pressed={lureRole === key}
                onClick={() => setLureRole(key)}
              >
                {role.label}
              </button>
            ))}
          </div>

          <div className="card">
            <div className="mono mu" style={{ fontSize: '12px' }}>{activeLure.to}</div>
            <h3 style={{ marginTop: '6px' }}>{activeLure.subject}</h3>
            <p className="story-why" style={{ marginTop: '8px' }}>{activeLure.body}</p>
          </div>
        </div>

        <div className="story-two story-stage">
          <figure>
            <img src={`/a/ps-new1-${mode}.png`} alt="New campaign step 1: setup" loading="lazy" />
            <figcaption>Step 1: campaign name, domain &amp; scenario</figcaption>
          </figure>
          <figure>
            <img src={`/a/ps-new2-${mode}.png`} alt="New campaign step 2: CSV roster" loading="lazy" />
            <figcaption>Step 2: upload employee CSV</figcaption>
          </figure>
          <figure>
            <img src={`/a/ps-new3-${mode}.png`} alt="New campaign step 3: launch" loading="lazy" />
            <figcaption>Step 3: delivery mode &amp; launch</figcaption>
          </figure>
          <figure>
            <img src={`/a/ps-preview-${mode}.png`} alt="Generated email preview" loading="lazy" />
            <figcaption>Role-tailored AI email preview</figcaption>
          </figure>
        </div>
      </StorySection>

      {/* Chapter 3: Monday, 9:04 (existing live drill) */}
      <StorySection chapter="Monday, 9:04" num="Chapter 3">
        <h2>Monday, 9:04. The email lands.</h2>
        <p className="mu">
          Pick who you are. Your inbox is on one side, what the security team sees is on the other.
        </p>

        <div className="drill" ref={drillRef}>
          <div className="row" id="who">
            {PERSONA_KEYS.map((k) => (
              <button
                key={k}
                type="button"
                data-w={k}
                aria-pressed={who === k}
                onClick={() => startDrill(k)}
              >
                {PERSONAS[k].n}
              </button>
            ))}
          </div>

          <div className="cols">
            <div>
              <div className="lab">YOUR INBOX</div>
              <div className="mail">
                <div className="bar">
                  <i />
                  <i />
                  <i />
                  <span id="barT">{barTitle}</span>
                </div>
                <div className="body" id="mail" aria-live="polite">
                  {mailPhase === 'empty' && (
                    <p style={{ margin: 'auto', color: '#6b7b83' }}>No new mail…</p>
                  )}

                  {mailPhase === 'typing' && (
                    <>
                      <div className="mono" style={{ color: '#6b7b83' }}>
                        PhishSim is writing the email…
                      </div>
                      <b id="ty">{typedSub}</b>
                      <p id="ty2">{typedTxt}</p>
                    </>
                  )}

                  {mailPhase === 'inbox' && (
                    <button type="button" className="item" id="open" onClick={handleOpenMail}>
                      <span className="av">{p.from[0]}</span>
                      <span>
                        <b>{p.from}</b>
                        <br />
                        {p.sub}
                        <br />
                        <small style={{ color: '#6b7b83' }}>Tap to open</small>
                      </span>
                    </button>
                  )}

                  {mailPhase === 'opened' && (
                    <>
                      <div>
                        <b>{p.from}</b>
                        <br />
                        <span className="mono" id="addr">
                          {p.addr}
                        </span>
                      </div>
                      <h3 id="subj">{p.sub}</h3>
                      <p id="txt">{p.txt}</p>
                      <button
                        type="button"
                        className="link"
                        id="lnk"
                        onClick={() => handleFinishDrill(true)}
                      >
                        {p.url}
                      </button>
                      <div className="row" style={{ marginTop: 'auto' }}>
                        <button
                          type="button"
                          id="rep"
                          onClick={() => handleFinishDrill(false)}
                        >
                          &#9873; Report phishing
                        </button>
                      </div>
                    </>
                  )}

                  {outcome && (
                    <div className={`end ${outcome}`} style={{ color: '#1a2730' }}>
                      <div
                        className="big"
                        style={{ color: outcome === 'bad' ? '#b3341f' : '#17724a' }}
                      >
                        {outcome === 'bad' ? 'That was the trap.' : 'Good catch.'}
                      </div>
                      <p>
                        {outcome === 'bad'
                          ? 'This was a drill, so nothing is harmed. Three things gave it away:'
                          : 'The team learns about it early. These were the signs:'}
                      </p>
                      <p>
                        <span className="flag mono">{p.addr}</span>
                        <br />
                        an outside look-alike domain
                      </p>
                      <p>
                        <span className="flag">Pressure to act today or very fast</span>
                      </p>
                      <p>
                        <span className="flag mono">{p.url}</span>
                        <br />
                        plain http, same strange domain
                      </p>
                      <button type="button" id="re" onClick={handleTryAnotherPerson}>
                        Try another person
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div>
              <div className="lab">SECURITY TEAM VIEW</div>
              <ol className="steps" id="steps">
                {DRILL_STEPS.map((s, i) => {
                  const st = stepStates[i];
                  return (
                    <li
                      key={s[0]}
                      className={`${st.on ? 'on' : ''} ${st.bad ? 'bad' : ''}`.trim()}
                    >
                      <div>
                        <b>{s[0]}</b>
                        <small>{st.note}</small>
                      </div>
                    </li>
                  );
                })}
              </ol>
              <div className="mono">
                Exposure: <b id="lvl">{riskState.text}</b>
              </div>
              <div className="meter">
                <span
                  id="m"
                  style={{
                    width: `${riskState.width}%`,
                    background: riskState.color
                  }}
                />
              </div>
              <button type="button" id="again" onClick={() => startDrill(who)}>
                Run it again
              </button>
            </div>
          </div>

          <p className="mono" style={{ opacity: 0.65, marginTop: '12px' }}>
            A simulation with invented people and domains. Nothing is sent or recorded.
          </p>
        </div>
      </StorySection>

      {/* Chapter 4: The click */}
      <StorySection chapter="The click" num="Chapter 4">
        <h2>The click</h2>
        <p className="story-why">
          A click opens a safe page that explains what happened. Reporting it opens a thank-you
          page.
        </p>
        <p className="mono mu" style={{ marginTop: '8px', fontSize: '13px' }}>
          Why: no real password is ever asked for or stored.
        </p>

        <div className="story-two story-stage">
          <figure>
            <img
              src={`/a/ps-simulated-${mode}.png`}
              alt="Safe simulated landing page explaining the drill"
              loading="lazy"
            />
            <figcaption>Simulated click page: teaches immediately</figcaption>
          </figure>
          <figure>
            <img
              src={`/a/ps-reported-${mode}.png`}
              alt="Report thank-you page"
              loading="lazy"
            />
            <figcaption>Report thank-you page: rewards early catches</figcaption>
          </figure>
        </div>
      </StorySection>

      {/* Chapter 5: The replay */}
      <StorySection chapter="The replay" num="Chapter 5">
        <h2>The replay</h2>
        <p className="story-why">
          Sent, opened, clicked, reported, on one timeline, plus which trigger worked: urgency,
          authority, fear or scarcity.
        </p>
        <p className="mono mu" style={{ marginTop: '8px', fontSize: '13px' }}>
          Why: it shows why the email worked instead of blaming the person.
        </p>

        <div className="story-stage">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '12px' }}>
            <label htmlFor="replaySlider" className="mono" style={{ fontSize: '13px' }}>
              Example timeline ({activeReplay.time}):
            </label>
            <input
              id="replaySlider"
              type="range"
              min="0"
              max={REPLAY_TIMELINE.length - 1}
              value={replayIdx}
              onChange={(e) => setReplayIdx(Number(e.target.value))}
            />
            <span className="mono mu" style={{ fontSize: '12px' }}>Labelled example data</span>
          </div>

          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
              <strong>{activeReplay.time} · {activeReplay.stage}</strong>
              <span className="mono" style={{ color: 'var(--ac)' }}>Trigger: {activeReplay.trigger}</span>
            </div>
            <p className="story-why" style={{ marginTop: '8px' }}>{activeReplay.detail}</p>
            <div className="mono" style={{ marginTop: '10px', fontSize: '13px' }}>
              Sent {activeReplay.counts.sent} &middot; Opened {activeReplay.counts.opened} &middot;
              Clicked {activeReplay.counts.clicked} &middot; Reported {activeReplay.counts.reported}
            </div>
          </div>
        </div>

        <div className="story-two story-stage">
          <figure>
            <img
              src={`/a/ps-replay-${mode}.png`}
              alt="Campaign attack replay timeline"
              loading="lazy"
            />
            <figcaption>Campaign attack replay timeline</figcaption>
          </figure>
          <figure>
            <img
              src={`/a/ps-triggers-${mode}.png`}
              alt="Why it worked psychological trigger breakdown"
              loading="lazy"
            />
            <figcaption>Why it worked: urgency, authority, fear, scarcity</figcaption>
          </figure>
        </div>
      </StorySection>

      {/* Chapter 6: What the company does next */}
      <StorySection chapter="What next" num="Chapter 6">
        <h2>What the company does next</h2>
        <p className="story-why">
          A briefing that puts the report rate first, an executive PDF report via <code>fpdf2</code>,
          and a certificate for people who finish.
        </p>

        <figure className="story-stage">
          <img
            src={`/a/ps-briefing-${mode}.png`}
            alt="Executive Risk Briefing putting report rate first"
            loading="lazy"
          />
          <figcaption>Executive Risk Briefing (/briefing): report rate first, supportive coaching</figcaption>
        </figure>
      </StorySection>

      {/* Chapter 7: Toolbox */}
      <StorySection chapter="Toolbox" num="Chapter 7">
        <h2>A toolbox for one suspicious email</h2>
        <p className="story-why">
          Header analyser, URL decoder, password breach check, and threat analyser.
        </p>

        <div className="story-stage">
          <label htmlFor="urlDecoderInput" className="mono" style={{ fontSize: '12px', display: 'block', marginBottom: '6px' }}>
            IN-BROWSER URL DECODER (FAKE .EXAMPLE LINK)
          </label>
          <input
            id="urlDecoderInput"
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            style={{
              width: '100%',
              padding: '9px 12px',
              borderRadius: '8px',
              border: '1px solid var(--ln)',
              background: 'var(--surf)',
              color: 'var(--ink)',
              fontFamily: 'var(--m)',
              fontSize: '13px',
              marginBottom: '10px'
            }}
          />
          <div className="story-pre">
            {decodedUrl ? (
              <>
                <div>Host: {decodedUrl.host}</div>
                <div>Path: {decodedUrl.path}</div>
                {decodedUrl.params.map(([k, v]) => (
                  <div key={k}>Param {k}: {v}</div>
                ))}
              </>
            ) : (
              <div>Enter a valid http/https URL (for example https://login.acme-verify.example/auth).</div>
            )}
          </div>
        </div>

        <div className="story-two story-stage">
          <figure>
            <img src={`/a/ps-header-${mode}.png`} alt="Email header analyser" loading="lazy" />
            <figcaption>Header analyser</figcaption>
          </figure>
          <figure>
            <img src={`/a/ps-url-${mode}.png`} alt="URL decoder" loading="lazy" />
            <figcaption>URL decoder</figcaption>
          </figure>
          <figure>
            <img src={`/a/ps-breach-${mode}.png`} alt="Password breach check" loading="lazy" />
            <figcaption>Password breach check</figcaption>
          </figure>
          <figure>
            <img src={`/a/ps-threat-${mode}.png`} alt="Threat analyser" loading="lazy" />
            <figcaption>Threat analyser</figcaption>
          </figure>
        </div>
      </StorySection>

      {/* Chapter 8: Meet Lure */}
      <StorySection chapter="Meet Lure" num="Chapter 8">
        <h2>Meet Lure</h2>
        <p className="story-why">
          Chat, lure generator, spot the phish, score checker, and tours.
        </p>

        <div className="story-stage">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
            {LURE_TABS.map((t, i) => (
              <button
                key={t.key}
                type="button"
                className="btn"
                style={{ padding: '6px 13px', fontSize: '13px' }}
                aria-pressed={lureTab === i}
                onClick={() => setLureTab(i)}
              >
                {t.label}
              </button>
            ))}
          </div>

          <p className="story-why" style={{ marginBottom: '12px' }}>{activeLureTab.line}</p>

          {activeLureTab.img && (
            <figure>
              <img
                src={`/a/${activeLureTab.img}-${mode}.png`}
                alt={`Lure ${activeLureTab.label} screen`}
                loading="lazy"
              />
            </figure>
          )}
        </div>
      </StorySection>

      {/* Ending: Live demo, stack, Spot the phish */}
      <StorySection chapter="Spot the phish" num="Try it">
        <h2>What sits behind it &amp; spot the phish</h2>
        <div className="story-three">
          <div className="card">
            <h3>Stack</h3>
            <p className="story-why">
              Python 3.9+, Flask, MySQL, SMTPLib (local, Mailtrap, or production), <code>fpdf2</code>.
            </p>
          </div>
          <div className="card">
            <h3>AI &amp; OSINT</h3>
            <p className="story-why">
              OpenRouter / Anthropic Claude, RDAP/WHOIS, DNS SPF/DMARC, TLS socket checks, <code>crt.sh</code>.
            </p>
          </div>
          <div className="card">
            <h3>Verified</h3>
            <p className="story-why">
              37 pytest tests plus axe-core accessibility, responsive, and SSRF/CSRF/RBAC audits.
            </p>
          </div>
        </div>

        <p className="row" style={{ marginTop: '16px', marginBottom: '26px' }}>
          <a
            className="btn p"
            target="_blank"
            rel="noopener noreferrer"
            href="https://phishsim-ai.onrender.com"
          >
            Open the live demo &#x2197;
          </a>
          <span className="mu">It may take a moment to wake up.</span>
        </p>

        <h3>Before you go: spot the phish</h3>
        <p className="mu">Three emails. Trust your eyes.</p>
        <div id="spot">
          {spotIdx >= SPOT_QUESTIONS.length ? (
            <div className="spot" style={{ textAlign: 'center' }}>
              <h3 style={{ fontSize: '40px' }}>
                {spotScore} / {SPOT_QUESTIONS.length}
              </h3>
              <p>{spotScore === 3 ? 'Sharp eyes.' : 'Attackers count on a rushed moment.'}</p>
              <button type="button" id="r" style={{ marginTop: '12px' }} onClick={handlePlayAgainSpot}>
                Play again
              </button>
            </div>
          ) : (
            <div className="spot" key={spotIdx}>
              <div className="from">
                <span className="mono mu">{spotIdx + 1} of 3</span>
                <br />
                <b>{SPOT_QUESTIONS[spotIdx][0]}</b>{' '}
                <span className="mono">&lt;{SPOT_QUESTIONS[spotIdx][1]}&gt;</span>
              </div>
              <h3>{SPOT_QUESTIONS[spotIdx][2]}</h3>
              <p style={{ marginTop: '8px' }}>{SPOT_QUESTIONS[spotIdx][3]}</p>

              {spotAnswer === null ? (
                <div className="row" id="ans" style={{ marginTop: '16px' }}>
                  <button type="button" data-a="1" onClick={() => handleSpotChoice(true)}>
                    Phish
                  </button>
                  <button type="button" data-a="0" onClick={() => handleSpotChoice(false)}>
                    Legit
                  </button>
                </div>
              ) : (
                <div id="why" aria-live="polite">
                  <div
                    className="stamp"
                    style={{
                      color: `var(--${SPOT_QUESTIONS[spotIdx][4] ? 'bad' : 'ok'})`
                    }}
                  >
                    {SPOT_QUESTIONS[spotIdx][4] ? 'PHISH' : 'LEGIT'}
                  </div>
                  <p>
                    <b>{spotAnswer.ok ? 'Correct.' : 'Not this time.'}</b>{' '}
                    {SPOT_QUESTIONS[spotIdx][5]}
                  </p>
                  <button type="button" id="nx" style={{ marginTop: '12px' }} onClick={handleNextSpot}>
                    {spotIdx < 2 ? 'Next email' : 'See score'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </StorySection>
    </div>
  );
}
