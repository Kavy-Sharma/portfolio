import React, { useState } from 'react';

const WINDOW_WIDTH = 70;

export default function RaceDemo() {
  const [mode, setMode] = useState(0);
  const [gap, setGap] = useState(20);
  const [result, setResult] = useState(null);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setResult(null);
  };

  const sendBoth = () => {
    if (mode === 1) {
      setResult({
        balance: '$0',
        withdrawals: '1',
        ok: true,
        text: 'The second request had to wait and was refused.'
      });
    } else if (gap < WINDOW_WIDTH / 2) {
      setResult({
        balance: '$-100',
        withdrawals: '2',
        ok: false,
        text: 'Both passed the check. $200 left an account holding $100.'
      });
    } else {
      setResult({
        balance: '$0',
        withdrawals: '1',
        ok: true,
        text: 'The gap was too wide. This time the server was lucky. Try a smaller gap.'
      });
    }
  };

  const renderLane = (label, startMs) => {
    const checkLeft = `${startMs / 1.6 + 2}%`;
    const checkWidth = `${WINDOW_WIDTH / 4}%`;
    const updateLeft = `${(startMs + WINDOW_WIDTH / 2) / 1.6 + 2}%`;
    const updateWidth = `${WINDOW_WIDTH / 4}%`;

    return (
      <div className="vuln-lane" key={label}>
        <div className="vuln-lane-lbl">{label}</div>
        <div className="vuln-track">
          <div
            className="vuln-bar check"
            style={{ left: checkLeft, width: checkWidth }}
          >
            check
          </div>
          <div
            className="vuln-bar update"
            style={{ left: updateLeft, width: updateWidth }}
          >
            update
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="vuln-demo">
      <div className="vuln-demo-top">
        <span className="vuln-demo-label">
          Try it — two $100 withdrawals from a $100 balance
        </span>
        <div className="vuln-seg" role="group" aria-label="Concurrency handling mode">
          <button
            type="button"
            className={mode === 0 ? 'on' : ''}
            onClick={() => switchMode(0)}
          >
            Check, then update (unsafe)
          </button>
          <button
            type="button"
            className={mode === 1 ? 'on' : ''}
            onClick={() => switchMode(1)}
          >
            One atomic step (safe)
          </button>
        </div>
      </div>

      <div className="vuln-row">
        <label htmlFor="race-gap-slider" className="vuln-slider-lbl">
          Gap between requests: <b>{gap} ms</b>
        </label>
        <input
          id="race-gap-slider"
          type="range"
          min="0"
          max="90"
          value={gap}
          onChange={(e) => setGap(Number(e.target.value))}
          className="vuln-range"
        />
        <button
          type="button"
          className="vuln-btn vuln-btn-accent"
          onClick={sendBoth}
        >
          Send both
        </button>
      </div>

      <div className="vuln-lanes">
        {renderLane('Request A', 0)}
        {renderLane('Request B', gap)}
      </div>

      <div className="vuln-race-stats">
        <div className="vuln-race-stat">
          Balance: <b>{result ? result.balance : '$100'}</b>
        </div>
        <div className="vuln-race-stat">
          Withdrawals paid out: <b>{result ? result.withdrawals : '0'}</b>
        </div>
      </div>

      {result && (
        <div className={`vuln-verdict ${result.ok ? 'ok' : 'bad'}`}>
          {result.text}
        </div>
      )}
    </div>
  );
}
