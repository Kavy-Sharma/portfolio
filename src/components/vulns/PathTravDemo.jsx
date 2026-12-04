import React, { useState } from 'react';

const TREE_PATHS = [
  '/',
  '/etc',
  '/etc/passwd',
  '/var',
  '/var/www',
  '/var/www/images',
  '/var/www/images/cat.png'
];

const TREE_LABELS = [
  '/',
  '\u00a0etc',
  '\u00a0\u00a0passwd',
  '\u00a0var',
  '\u00a0\u00a0www',
  '\u00a0\u00a0\u00a0images',
  '\u00a0\u00a0\u00a0\u00a0cat.png'
];

const PRESETS = [
  { label: '../../../etc/passwd', value: '../../../etc/passwd' },
  { label: 'encoded', value: '..%2f..%2f..%2fetc/passwd' }
];

export default function PathTravDemo() {
  const [input, setInput] = useState('cat.png');
  const [safeMode, setSafeMode] = useState(false);

  let decoded = input;
  try {
    decoded = decodeURIComponent(input);
  } catch {
    decoded = input;
  }

  const stack = [];
  (`/var/www/images/${decoded}`).split('/').forEach((part) => {
    if (part === '..') stack.pop();
    else if (part && part !== '.') stack.push(part);
  });

  const resolved = `/${stack.join('/')}`;
  const inside = resolved.startsWith('/var/www/images/');
  const hitIndex = TREE_PATHS.indexOf(resolved);

  return (
    <div className="vuln-dm">
      <div className="vuln-row">
        <span className="mono mu">/images/</span>
        <input
          type="text"
          aria-label="Image file name"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
      </div>

      <div className="vuln-row">
        <div className="vuln-sw" role="group" aria-label="Path validation mode">
          <button
            type="button"
            className={!safeMode ? 'on' : ''}
            onClick={() => setSafeMode(false)}
          >
            No check (unsafe)
          </button>
          <button
            type="button"
            className={safeMode ? 'on' : ''}
            onClick={() => setSafeMode(true)}
          >
            Resolve, then check (safe)
          </button>
        </div>
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            className="btn"
            style={{ padding: '6px 12px', fontSize: '13px' }}
            onClick={() => setInput(p.value)}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="vuln-two">
        <div className="card vuln-tree" aria-label="Filesystem tree">
          {TREE_LABELS.map((label, i) => {
            const isActive = i === hitIndex || (hitIndex === -1 && inside && i === 6);
            const cls = isActive ? (inside ? 'hit' : 'lk') : '';
            return (
              <div key={label} className={cls}>
                {label}
              </div>
            );
          })}
        </div>

        <div>
          <div className="mono mu" style={{ fontSize: '12px' }}>
            resolved to
          </div>
          <div className="vuln-term" style={{ marginTop: '6px' }}>
            {safeMode && !inside ? (
              <>
                <div>{resolved}</div>
                <div className="y">blocked: outside /var/www/images</div>
              </>
            ) : (
              <>
                <div>{resolved}</div>
                {!inside && (
                  <div className="r">{'root:x:0:0:root:/root:/bin/bash\n...'}</div>
                )}
              </>
            )}
          </div>
          <div
            className={`vuln-verdict ${safeMode || inside ? 'ok' : 'bad'}`}
            style={{ marginTop: '10px' }}
            aria-live="polite"
          >
            {safeMode && !inside
              ? '400. The check caught it.'
              : inside
              ? 'Normal image. Nothing odd.'
              : 'The server read a file it should never share.'}
          </div>
        </div>
      </div>
    </div>
  );
}
