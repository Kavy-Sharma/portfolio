import React, { useState, useEffect, useRef } from 'react';

const PASSWORDS = [
  '123456', 'password', 'qwerty', 'letmein', 'admin', 'welcome',
  'dragon', 'monkey', 'sunshine1', 'iloveyou', 'abc123', 'football'
];

export default function AuthDemo() {
  const [mode, setMode] = useState(0);
  const [running, setRunning] = useState(false);
  const [lines, setLines] = useState([{ text: 'target: admin · ready', tone: 'dim' }]);
  const [verdict, setVerdict] = useState(null);
  const timerRef = useRef(null);

  const clearRun = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setRunning(false);
  };

  useEffect(() => () => clearRun(), []);

  const switchMode = (nextMode) => {
    clearRun();
    setMode(nextMode);
    setLines([{ text: 'target: admin · ready', tone: 'dim' }]);
    setVerdict(null);
  };

  const runAttack = () => {
    clearRun();
    setRunning(true);
    setLines([]);
    setVerdict(null);

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stepDelay = reducedMotion ? 0 : 170;

    let i = 0;
    const step = () => {
      if (mode === 1 && i >= 5) {
        setLines((prev) => [
          ...prev,
          { text: '429 too many attempts. Account locked 15 min. Alert sent.', tone: 'ok' }
        ]);
        setVerdict({ ok: true, text: 'Stopped after 5 guesses.' });
        setRunning(false);
        return;
      }

      const pwd = PASSWORDS[i];
      const ok = pwd === 'sunshine1';
      setLines((prev) => [
        ...prev,
        {
          text: ok
            ? `admin : ${pwd}  →  200 LOGIN OK`
            : `admin : ${pwd.padEnd(10, ' ')}  →  401`,
          tone: ok ? 'bad' : 'dim'
        }
      ]);

      i += 1;
      if (ok) {
        setVerdict({
          ok: false,
          text: `Password found on guess ${i}. Total time: about a second.`
        });
        setRunning(false);
        return;
      }

      if (i < PASSWORDS.length) {
        timerRef.current = setTimeout(step, stepDelay);
      } else {
        setRunning(false);
      }
    };

    timerRef.current = setTimeout(step, stepDelay === 0 ? 0 : 60);
  };

  return (
    <div className="vuln-demo">
      <div className="vuln-demo-top">
        <span className="vuln-demo-label">
          Try it — common-password attack against "admin"
        </span>
        <div className="vuln-seg" role="group" aria-label="Authentication protection mode">
          <button
            type="button"
            className={mode === 0 ? 'on' : ''}
            onClick={() => switchMode(0)}
          >
            No limits
          </button>
          <button
            type="button"
            className={mode === 1 ? 'on' : ''}
            onClick={() => switchMode(1)}
          >
            Rate limit + lockout + MFA
          </button>
        </div>
      </div>

      <div className="vuln-row">
        <button
          type="button"
          className="vuln-btn vuln-btn-accent"
          onClick={runAttack}
          disabled={running}
        >
          {running ? 'Running…' : 'Run attack on "admin"'}
        </button>
        <span className="vuln-hint">
          {mode === 0
            ? 'No cap on guesses; 401 returns immediately'
            : 'Locks after 5 failed attempts and triggers MFA alert'}
        </span>
      </div>

      <div className="vuln-term" aria-live="polite">
        {lines.map((line, idx) => (
          <div
            key={idx}
            className={
              line.tone === 'bad'
                ? 'vuln-t-bad'
                : line.tone === 'ok'
                ? 'vuln-t-ok'
                : 'vuln-t-dim'
            }
          >
            {line.text}
          </div>
        ))}
      </div>

      {verdict && (
        <div className={`vuln-verdict ${verdict.ok ? 'ok' : 'bad'}`}>
          {verdict.text}
        </div>
      )}
    </div>
  );
}
