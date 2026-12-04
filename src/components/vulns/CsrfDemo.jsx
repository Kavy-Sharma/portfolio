import React, { useState } from 'react';

export default function CsrfDemo() {
  const [mode, setMode] = useState(0);
  const [balance, setBalance] = useState(1000);
  const [log, setLog] = useState('no transfers yet');
  const [verdict, setVerdict] = useState(null);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setBalance(1000);
    setLog('no transfers yet');
    setVerdict(null);
  };

  const claimPrize = () => {
    if (mode === 0) {
      setBalance((prev) => prev - 500);
      setLog('POST /transfer  Cookie: session=abc\n200 sent $500 to attacker');
      setVerdict({
        ok: false,
        text: 'The bank trusted the cookie. You never clicked anything on the bank.'
      });
    } else {
      setLog('POST /transfer  Cookie: (not sent: SameSite)\n403 missing CSRF token');
      setVerdict({
        ok: true,
        text: 'Blocked twice: no cookie, and no token.'
      });
    }
  };

  return (
    <div className="vuln-demo">
      <div className="vuln-demo-top">
        <span className="vuln-demo-label">
          Try it — click a harmless-looking button on another site
        </span>
        <div className="vuln-seg" role="group" aria-label="CSRF protection mode">
          <button
            type="button"
            className={mode === 0 ? 'on' : ''}
            onClick={() => switchMode(0)}
          >
            Cookie only (unsafe)
          </button>
          <button
            type="button"
            className={mode === 1 ? 'on' : ''}
            onClick={() => switchMode(1)}
          >
            SameSite + token (safe)
          </button>
        </div>
      </div>

      <div className="vuln-two-win">
        <div className="vuln-win">
          <div className="vuln-win-bar">
            <span className="vuln-dot red" aria-hidden="true" />
            <span className="vuln-dot ylw" aria-hidden="true" />
            <span className="vuln-dot grn" aria-hidden="true" />
            <span className="vuln-win-title">bank.example · you are logged in</span>
          </div>
          <div className="vuln-win-body">
            <div className="vuln-csrf-meta">Balance</div>
            <div className={`vuln-csrf-bal ${balance < 1000 ? 'vuln-t-bad' : ''}`}>
              ${balance}
            </div>
            <div className="vuln-term vuln-term-compact">{log}</div>
          </div>
        </div>

        <div className="vuln-win">
          <div className="vuln-win-bar">
            <span className="vuln-dot red" aria-hidden="true" />
            <span className="vuln-dot ylw" aria-hidden="true" />
            <span className="vuln-dot grn" aria-hidden="true" />
            <span className="vuln-win-title">free-prize.example</span>
          </div>
          <div className="vuln-win-body">
            <div className="vuln-csrf-bait">🎁 You won! Tap to claim.</div>
            <button
              type="button"
              className="vuln-btn vuln-btn-accent"
              onClick={claimPrize}
            >
              Claim prize
            </button>
            <div className="vuln-csrf-hidden">
              hidden: POST bank.example/transfer?to=attacker&amp;amt=500
            </div>
          </div>
        </div>
      </div>

      {verdict && (
        <div className={`vuln-verdict ${verdict.ok ? 'ok' : 'bad'}`}>
          {verdict.text}
        </div>
      )}
    </div>
  );
}
