import React, { useState } from 'react';

const PRESETS = [
  { label: '; whoami', value: '8.8.8.8; whoami' },
  { label: '&& cat passwd', value: '8.8.8.8 && cat /etc/passwd' },
  { label: '$(id)', value: '$(id)' }
];

export default function CmdiDemo() {
  const [input, setInput] = useState('8.8.8.8');
  const [safeMode, setSafeMode] = useState(false);

  const tokens = input.split(/(;|&&|\|\||\||\$\(|\)|`)/).filter((x) => x.trim());
  const firstArg = tokens[0] || '';
  const hasWhoami = /whoami/.test(input);
  const hasId = /\bid\b/.test(input);
  const hasPasswd = /passwd/.test(input);
  const validIp = /^[\d.]+$/.test(input);

  return (
    <div className="vuln-dm">
      <div className="vuln-row">
        <span className="mono mu">ping -c1</span>
        <input
          type="text"
          aria-label="Ping address input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
      </div>

      <div className="vuln-row">
        <div className="vuln-sw" role="group" aria-label="Execution mode">
          <button
            type="button"
            className={!safeMode ? 'on' : ''}
            onClick={() => setSafeMode(false)}
          >
            Shell (unsafe)
          </button>
          <button
            type="button"
            className={safeMode ? 'on' : ''}
            onClick={() => setSafeMode(true)}
          >
            No shell (safe)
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

      <div className="mono mu" style={{ fontSize: '12px' }}>
        What the shell sees
      </div>

      <div>
        {!safeMode ? (
          <>
            <span className="vuln-tk ok">ping -c1 {firstArg}</span>
            {tokens.slice(1).map((tok, i) => {
              const isSep = /^(;|&&|\|\||\||\$\(|\)|`)$/.test(tok);
              return (
                <span key={`${tok}-${i}`} className={`vuln-tk ${isSep ? '' : 'x'}`}>
                  {tok.trim()}
                </span>
              );
            })}
          </>
        ) : (
          <>
            <span className="vuln-tk ok">ping</span>
            <span className="vuln-tk ok">-c1</span>
            <span className="vuln-tk ok">{input}</span>{' '}
            <span className="mu mono" style={{ fontSize: '12px' }}>
              one argument, nothing to cut
            </span>
          </>
        )}
      </div>

      <div className="vuln-term" aria-live="polite">
        {!safeMode ? (
          <>
            <div>$ ping -c1 {firstArg}</div>
            <div>64 bytes from {firstArg.trim()}: time=11ms</div>
            {hasWhoami && <div className="r">www-data</div>}
            {hasId && <div className="r">uid=33(www-data) gid=33(www-data)</div>}
            {hasPasswd && (
              <div className="r">
                {'root:x:0:0:root:/root:/bin/bash\ndaemon:x:1:1::/usr/sbin\n...'}
              </div>
            )}
          </>
        ) : validIp ? (
          <div>{`$ ping -c1 ${input}\n64 bytes: time=11ms`}</div>
        ) : (
          <div className="y">rejected: not an address</div>
        )}
      </div>
    </div>
  );
}
