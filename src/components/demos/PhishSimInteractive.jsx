import React, { useState, useEffect, useRef } from 'react';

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

const SCREENS = [
  ['Homepage', 'ph-home', 'The public front door, with a built-in terminal.'],
  ['Dashboard', 'ph-dash', 'Team readiness score, trend, live activity and a weekly briefing.'],
  ['Ask Lure', 'ph-lure', 'An assistant for phishing and email-security questions.'],
  ['Campaign report', 'ph-report', 'A short verdict, the funnel from sent to reported, and a risk score.']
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

export default function PhishSimInteractive({ isDark }) {
  // Drill state
  const [who, setWho] = useState('Finance');
  const [mailPhase, setMailPhase] = useState('empty'); // 'empty' | 'typing' | 'inbox' | 'opened'
  const [typedSub, setTypedSub] = useState('');
  const [typedTxt, setTypedTxt] = useState('');
  const [stepStates, setStepStates] = useState(
    DRILL_STEPS.map((s) => ({ on: false, bad: false, note: s[1] }))
  );
  const [riskState, setRiskState] = useState({ width: 0, color: 'var(--h2)', text: 'not tested' });
  const [outcome, setOutcome] = useState(null); // null | 'bad' | 'good'

  // Screenshots tab state
  const [curScreen, setCurScreen] = useState(0);

  // Spot the phish state
  const [spotIdx, setSpotIdx] = useState(0);
  const [spotScore, setSpotScore] = useState(0);
  const [spotAnswer, setSpotAnswer] = useState(null); // null | { guessedBad, ok }

  const drillRef = useRef(null);
  const runIdRef = useRef(0);
  const startedOnceRef = useRef(false);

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

  // Auto-start when .drill enters viewport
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
  const activeScreen = SCREENS[curScreen];
  const barTitle = mailPhase === 'opened' ? p.sub : 'Inbox';

  return (
    <div className="phish-page">
      {/* 2. Live drill: you are the target */}
      <section className="sr-sec">
        <h2>Live drill: you are the target</h2>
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
                  <div
                    className={`end ${outcome}`}
                    style={{ color: '#1a2730' }}
                  >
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
      </section>

      {/* 3. The real product */}
      <section className="sr-sec">
        <h2>The real product</h2>
        <p className="mu">Screens from PhishSim's sample data.</p>
        <div className="row" id="tabs" style={{ marginTop: '12px' }}>
          {SCREENS.map((s, i) => (
            <button
              key={s[1]}
              type="button"
              data-s={i}
              aria-pressed={curScreen === i}
              onClick={() => setCurScreen(i)}
            >
              {s[0]}
            </button>
          ))}
        </div>
        <figure className="screen">
          <img
            key={`${activeScreen[1]}-${isDark ? 'night' : 'day'}`}
            id="shot"
            src={`/a/${activeScreen[1]}-${isDark ? 'night' : 'day'}.webp`}
            alt={`${activeScreen[0]} screen of PhishSim`}
          />
          <p id="cap">{activeScreen[2]}</p>
        </figure>
      </section>

      {/* 4. What sits behind it */}
      <section className="sr-sec">
        <h2>What sits behind it</h2>
        <div className="three">
          <div className="card">
            <h3>Campaigns</h3>
            <p>
              CSV employee import, role-aware AI emails, your own SMTP, and open, click and report tracking.
            </p>
          </div>
          <div className="card">
            <h3>PhishRecon</h3>
            <p>
              Lookalike domains, SPF and DMARC, RDAP, TLS and subdomain checks, plus header, URL and breach analysis.
            </p>
          </div>
          <div className="card">
            <h3>Tested</h3>
            <p>
              Risk dashboards and PDF reports, with SSRF, CSRF and access-control protections tested.
            </p>
          </div>
        </div>
        <p className="row" style={{ marginTop: '16px' }}>
          <a
            className="b p"
            target="_blank"
            rel="noopener noreferrer"
            href="https://phishsim-ai.onrender.com"
          >
            Open the live demo &#x2197;
          </a>
          <span className="mu">It may take a moment to wake up.</span>
        </p>
      </section>

      {/* 5. Before you go: spot the phish */}
      <section className="sr-sec">
        <h2>Before you go: spot the phish</h2>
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
      </section>
    </div>
  );
}
