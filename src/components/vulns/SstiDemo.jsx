import React, { useState } from 'react';

const PRESETS = [
  { label: '{{7*7}}', value: '{{7*7}}' },
  { label: '{{config.SECRET_KEY}}', value: '{{config.SECRET_KEY}}' }
];

function evalSimpleExpr(expr) {
  const m = expr.trim().match(/^(\d+(?:\.\d+)?)\s*([+\-*/])\s*(\d+(?:\.\d+)?)$/);
  if (!m) return null;
  const a = Number(m[1]);
  const b = Number(m[3]);
  switch (m[2]) {
    case '+':
      return String(a + b);
    case '-':
      return String(a - b);
    case '*':
      return String(a * b);
    case '/':
      return b === 0 ? 'Infinity' : String(a / b);
    default:
      return null;
  }
}

export default function SstiDemo() {
  const [name, setName] = useState('Kavy');
  const [safeMode, setSafeMode] = useState(false);

  const renderUnsafeParts = () => {
    const parts = [];
    const regex = /\{\{\s*([^}]*)\s*\}\}/g;
    let last = 0;
    let match;
    let hit = false;

    while ((match = regex.exec(name)) !== null) {
      if (match.index > last) {
        parts.push({ text: name.slice(last, match.index), bad: false });
      }
      const expr = match[1];
      const mathRes = evalSimpleExpr(expr);
      if (mathRes !== null) {
        parts.push({ text: mathRes, bad: true });
        hit = true;
      } else if (/config/i.test(expr)) {
        parts.push({ text: 's3cr3t-demo-key', bad: true });
        hit = true;
      } else {
        parts.push({ text: match[0], bad: false });
      }
      last = regex.lastIndex;
    }

    if (last < name.length) {
      parts.push({ text: name.slice(last), bad: false });
    }
    return { parts, hit };
  };

  const { parts, hit } = renderUnsafeParts();

  return (
    <div className="vuln-dm">
      <div className="vuln-row">
        <span className="mono mu">name =</span>
        <input
          type="text"
          aria-label="Template greeting name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="vuln-row">
        <div className="vuln-sw" role="group" aria-label="Template rendering mode">
          <button
            type="button"
            className={!safeMode ? 'on' : ''}
            onClick={() => setSafeMode(false)}
          >
            Name joins the template (unsafe)
          </button>
          <button
            type="button"
            className={safeMode ? 'on' : ''}
            onClick={() => setSafeMode(true)}
          >
            Name is only data (safe)
          </button>
        </div>
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            className="btn"
            style={{ padding: '6px 12px', fontSize: '13px' }}
            onClick={() => setName(p.value)}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="vuln-two">
        <div className="vuln-win">
          <header>template the server builds</header>
          <div className="vuln-term">
            {!safeMode ? (
              <>
                Hello <span className="r">{name}</span>!
              </>
            ) : (
              <>
                {'Hello {{ name }}!   '}
                <span className="g">name = &quot;{name}&quot;</span>
              </>
            )}
          </div>
        </div>

        <div className="vuln-win">
          <header>page the visitor sees</header>
          <div style={{ font: '700 22px var(--d)' }}>
            {!safeMode ? (
              <>
                Hello{' '}
                {parts.map((pt, i) =>
                  pt.bad ? (
                    <span key={i} style={{ color: 'var(--bad)' }}>
                      {pt.text}
                    </span>
                  ) : (
                    <React.Fragment key={i}>{pt.text}</React.Fragment>
                  )
                )}
                !
              </>
            ) : (
              <>Hello {name}!</>
            )}
          </div>
        </div>
      </div>

      <div
        className={`vuln-verdict ${!safeMode && hit ? 'bad' : 'ok'}`}
        aria-live="polite"
      >
        {!safeMode
          ? hit
            ? 'The server ran my text. That is the whole bug.'
            : 'Looks like plain text. Try the buttons.'
          : 'Printed as text. Nothing was run.'}
      </div>
    </div>
  );
}
