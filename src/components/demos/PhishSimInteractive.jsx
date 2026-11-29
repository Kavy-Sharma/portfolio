import React, { useState, useEffect, useRef } from 'react';

const CAMPAIGN_STEPS = [
  {
    id: 'csv',
    label: '1. CSV upload',
    title: 'Upload target roster (CSV)',
    desc: 'Import employees with name, email, department, title, and seniority. Runs inside a sandbox workspace.',
    snippet: 'name,email,department,title,seniority\nAlice Sharma,alice@example.com,Finance,Accounts Manager,Manager\nBob Patel,bob@example.com,IT,System Administrator,Mid',
    dayImg: '/a/ph-home-day.webp',
    nightImg: '/a/ph-home-night.webp',
    alt: 'PhishSim console and campaign setup'
  },
  {
    id: 'ai',
    label: '2. AI email',
    title: 'Generate role-specific pretext',
    desc: 'Generative AI drafts a realistic training email tailored to the target’s department and role.',
    snippet: 'Target: Finance / Accounts Manager -> Pretext: Quarterly vendor invoice verification.',
    dayImg: '/a/ph-lure-day.webp',
    nightImg: '/a/ph-lure-night.webp',
    alt: 'PhishSim AI assistant and email drafting'
  },
  {
    id: 'send',
    label: '3. Send',
    title: 'Dispatch via sandbox or approved SMTP',
    desc: 'Multi-mode SMTP engine tests locally without sending real mail, or uses approved SMTP for authorized campaigns.',
    snippet: 'Mode: SANDBOX_LOCAL -> 0 external emails sent; simulated delivery logged.',
    dayImg: '/a/ph-dash-day.webp',
    nightImg: '/a/ph-dash-night.webp',
    alt: 'PhishSim campaign dispatch view'
  },
  {
    id: 'telemetry',
    label: '4. Open / click / report',
    title: 'Track opens, clicks & reports',
    desc: 'Real-time dashboard telemetry records who opened, who clicked, and who proactively reported the email.',
    snippet: 'Telemetry: Opened -> Clicked -> Reported (Report Rate prioritized first).',
    dayImg: '/a/ph-dash-day.webp',
    nightImg: '/a/ph-dash-night.webp',
    alt: 'PhishSim dashboard telemetry'
  },
  {
    id: 'report',
    label: '5. Risk report',
    title: 'Export executive risk briefing',
    desc: 'Summarizes Human Security Score, PhishRecon domain checks, and supportive coaching actions into a PDF.',
    snippet: 'Output: /briefing -> Report Rate, Campaign Trajectory, SPF/DMARC checks, PDF export.',
    dayImg: '/a/ph-report-day.webp',
    nightImg: '/a/ph-report-night.webp',
    alt: 'PhishSim AI risk report'
  }
];

const SPOT_EMAILS = [
  {
    id: 'e1',
    from: 'IT Helpdesk <support@micros0ft-verify.example>',
    subject: 'URGENT: Your mailbox expires in 2 hours',
    body: 'Click http://micros0ft-verify.example/sso to keep your account active or access will be revoked immediately.',
    isPhish: true,
    clue: 'Phish — Look-alike domain (micros0ft with a zero) plus artificial 2-hour urgency to force a credential click.'
  },
  {
    id: 'e2',
    from: 'Payroll Portal <payroll@example.com>',
    subject: 'Monthly payslip available in HR portal',
    body: 'Your monthly statement is ready. Open your bookmarked HR portal directly to view it. No links attached.',
    isPhish: false,
    clue: 'Legit — Matches the organization domain and asks you to use your existing bookmark instead of an external link.'
  },
  {
    id: 'e3',
    from: 'Vendor Billing <billing@acme-invoicing-pay.example>',
    subject: 'Overdue wire update required before 5 PM',
    body: 'Our bank account changed today. Please update the wire destination using the attached form before EOD.',
    isPhish: true,
    clue: 'Phish — Classic BEC pretext: unverified external look-alike domain pushing an urgent bank-account change.'
  }
];

export default function PhishSimInteractive({ isDark }) {
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [answers, setAnswers] = useState({});
  const playRunRef = useRef(0);

  useEffect(() => {
    return () => {
      ++playRunRef.current;
    };
  }, []);

  const handleAutoPlay = async () => {
    const calm =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wait = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));

    const me = ++playRunRef.current;
    setIsPlaying(true);

    for (let i = 0; i < CAMPAIGN_STEPS.length; i++) {
      if (me !== playRunRef.current) return;
      setStepIdx(i);
      if (i < CAMPAIGN_STEPS.length - 1) {
        await wait(1400);
      }
    }
    if (me === playRunRef.current) {
      setIsPlaying(false);
    }
  };

  const handleSelectStep = (idx) => {
    ++playRunRef.current;
    setIsPlaying(false);
    setStepIdx(idx);
  };

  const handleSpotGuess = (emailId, guessIsPhish) => {
    setAnswers((prev) => ({ ...prev, [emailId]: guessIsPhish }));
  };

  const current = CAMPAIGN_STEPS[stepIdx];
  const answeredCount = Object.keys(answers).length;
  const correctCount = SPOT_EMAILS.filter(
    (em) => answers[em.id] !== undefined && answers[em.id] === em.isPhish
  ).length;

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      {/* 1. Campaign Step Player */}
      <div className="panel">
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: '12px' }}>
          <h3 style={{ margin: 0 }}>Campaign pipeline replay</h3>
          <button
            type="button"
            className={`btn ${isPlaying ? 'p' : ''}`}
            onClick={handleAutoPlay}
          >
            {isPlaying ? 'Playing…' : 'Auto-play steps'}
          </button>
        </div>

        <div className="row" style={{ marginBottom: '14px' }}>
          {CAMPAIGN_STEPS.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              className={`btn ${stepIdx === idx ? 'p' : ''}`}
              aria-pressed={stepIdx === idx}
              onClick={() => handleSelectStep(idx)}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="alt" style={{ paddingBlock: '12px', gap: '22px' }}>
          <div>
            <h4 style={{ fontSize: '18px', marginBottom: '6px' }}>{current.title}</h4>
            <p style={{ color: 'var(--mu)', marginBottom: '10px' }}>{current.desc}</p>
            <pre
              style={{
                background: 'var(--bg)',
                border: '1px solid var(--ln)',
                borderRadius: '10px',
                padding: '10px 12px',
                fontSize: '12px',
                overflowX: 'auto',
                whiteSpace: 'pre-wrap'
              }}
            >
              {current.snippet}
            </pre>
          </div>
          <div style={{ minWidth: 0 }}>
            <figure className="shot">
              <img
                src={isDark ? current.nightImg : current.dayImg}
                alt={current.alt}
              />
              <figcaption>{current.label}</figcaption>
            </figure>
          </div>
        </div>
      </div>

      {/* 2. Spot the Phish Round */}
      <div className="panel">
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: '10px' }}>
          <h3 style={{ margin: 0 }}>Spot the phish (fictional emails)</h3>
          <span className="mono" style={{ color: 'var(--mu)' }}>
            Score: {correctCount}/{SPOT_EMAILS.length}
            {answeredCount === SPOT_EMAILS.length ? ' · Complete' : ''}
          </span>
        </div>

        <div style={{ display: 'grid', gap: '12px' }}>
          {SPOT_EMAILS.map((em) => {
            const guess = answers[em.id];
            const hasAnswered = guess !== undefined;
            const isCorrect = hasAnswered && guess === em.isPhish;

            return (
              <div
                key={em.id}
                className="card"
                style={{
                  background: 'var(--bg)',
                  borderColor: hasAnswered
                    ? isCorrect
                      ? 'var(--ok)'
                      : 'var(--bad)'
                    : 'var(--ln)'
                }}
              >
                <div className="mono" style={{ fontSize: '12px', color: 'var(--mu)' }}>
                  From: {em.from}
                </div>
                <div style={{ fontWeight: 700, margin: '4px 0' }}>{em.subject}</div>
                <p style={{ fontSize: '14px', color: 'var(--mu)', marginBottom: '10px' }}>
                  {em.body}
                </p>

                <div className="row">
                  <button
                    type="button"
                    className={`btn ${guess === true ? 'p' : ''}`}
                    onClick={() => handleSpotGuess(em.id, true)}
                  >
                    Phish
                  </button>
                  <button
                    type="button"
                    className={`btn ${guess === false ? 'p' : ''}`}
                    onClick={() => handleSpotGuess(em.id, false)}
                  >
                    Legit
                  </button>
                  {hasAnswered && (
                    <span
                      style={{
                        fontSize: '13px',
                        fontWeight: 600,
                        color: isCorrect ? 'var(--ok)' : 'var(--bad)'
                      }}
                    >
                      {isCorrect ? 'Correct — ' : 'Missed — '}
                      {em.clue}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
