import React, { useState } from 'react';

const BLIND_SECRET = 's3cr';

export function BlindSqliLab() {
  const [mode, setMode] = useState('boolean');
  const [pos, setPos] = useState(1);
  const [guess, setGuess] = useState('a');
  const [extracted, setExtracted] = useState(['?', '?', '?', '?']);
  const [metric, setMetric] = useState({ val: 1904, max: 2600, label: '1,904 bytes ("No match")', hit: false });

  const testChar = (ch) => {
    setGuess(ch);
    const match = ch === BLIND_SECRET[pos - 1];
    if (match) {
      setExtracted((prev) => {
        const next = [...prev];
        next[pos - 1] = ch;
        return next;
      });
    }
    if (mode === 'boolean') {
      setMetric({
        val: match ? 2418 : 1904,
        max: 2600,
        label: match ? '2,418 bytes ("Welcome back!") — MATCH' : '1,904 bytes ("No match")',
        hit: match
      });
    } else {
      setMetric({
        val: match ? 5012 : 18,
        max: 5200,
        label: match ? '5,012 ms pg_sleep(5) — MATCH' : '18 ms instant — FALSE',
        hit: match
      });
    }
  };

  const done = !extracted.includes('?');
  const pct = Math.max(4, Math.round((metric.val / metric.max) * 100));

  return (
    <div className="vuln-dm" role="region" aria-label="Blind SQLi Visual Oracle Meter">
      <div className="vuln-demo-top">
        <span className="vuln-demo-label">Practical Lab — Blind Oracle Side-Channel Meter</span>
        <div className="vuln-sw" role="group" aria-label="Blind SQLi technique">
          <button
            type="button"
            className={mode === 'boolean' ? 'on' : ''}
            onClick={() => {
              setMode('boolean');
              setMetric({ val: 1904, max: 2600, label: '1,904 bytes ("No match")', hit: false });
            }}
          >
            Boolean (byte length)
          </button>
          <button
            type="button"
            className={mode === 'time' ? 'on' : ''}
            onClick={() => {
              setMode('time');
              setMetric({ val: 18, max: 5200, label: '18 ms instant', hit: false });
            }}
          >
            Time-based (pg_sleep)
          </button>
        </div>
      </div>

      <div className="vuln-row">
        <span className="mono" style={{ fontSize: '12.5px', color: 'var(--mu)' }}>Password buffer:</span>
        {extracted.map((ch, idx) => (
          <button
            key={idx}
            type="button"
            className={`vuln-btn ${pos === idx + 1 ? 'vuln-btn-accent' : ''}`}
            onClick={() => setPos(idx + 1)}
          >
            [{idx + 1}] {ch}
          </button>
        ))}
        <button
          type="button"
          className="vuln-btn"
          onClick={() => setExtracted(BLIND_SECRET.split(''))}
        >
          Auto-sweep
        </button>
      </div>

      <div className="vuln-presets">
        {['s', 'a', '3', 'c', 'r', '9', 'x'].map((ch) => (
          <button
            key={ch}
            type="button"
            className={`vuln-preset ${guess === ch ? 'on' : ''}`}
            onClick={() => testChar(ch)}
          >
            pos {pos} = &apos;{ch}&apos;
          </button>
        ))}
      </div>

      <div className="vuln-meter-wrap" aria-live="polite">
        <div className="vuln-meter-head">
          <span className="mono">Response signal</span>
          <strong className={metric.hit ? 'vuln-t-ok' : ''}>{metric.label}</strong>
        </div>
        <div className="vuln-meter-track">
          <div
            className={`vuln-meter-fill ${metric.hit ? 'hit' : ''}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {done && (
        <div className="vuln-verdict bad">
          Reconstructed &quot;s3cr&quot; solely from {mode === 'boolean' ? 'byte-length deltas' : 'latency spikes'}.
        </div>
      )}
    </div>
  );
}

const PRIVESC_VECTORS = [
  {
    id: 'sudo',
    badge: 'NOPASSWD',
    path: '/etc/sudoers',
    perm: '(ALL) NOPASSWD: /usr/bin/vim',
    exploit: 'sudo vim -c ":!/bin/sh" → euid=0(root)',
    fix: 'Remove NOPASSWD /usr/bin/vim from sudoers.'
  },
  {
    id: 'suid',
    badge: 'SUID 4755',
    path: '/usr/bin/find',
    perm: '-rwsr-xr-x root:root',
    exploit: 'find . -exec /bin/sh -p \\; -quit → euid=0(root)',
    fix: 'chmod u-s /usr/bin/find'
  },
  {
    id: 'cron',
    badge: 'WRITABLE',
    path: '/opt/backup.sh',
    perm: '-rwxrwxrwx (cron root)',
    exploit: 'echo "chmod +s /bin/bash" >> /opt/backup.sh → root in 60s',
    fix: 'chmod 700 /opt/backup.sh && chown root:root'
  }
];

export function PrivescLab() {
  const [hardened, setHardened] = useState(false);
  const [selectedId, setSelectedId] = useState('sudo');
  const [escalated, setEscalated] = useState(false);

  const active = PRIVESC_VECTORS.find((v) => v.id === selectedId) || PRIVESC_VECTORS[0];

  return (
    <div className="vuln-dm" role="region" aria-label="Linux Permission Auditor">
      <div className="vuln-demo-top">
        <span className="vuln-demo-label">Practical Lab — Linux File &amp; Sudo Permission Auditor</span>
        <div className="vuln-sw" role="group" aria-label="Host hardening mode">
          <button
            type="button"
            className={!hardened ? 'on' : ''}
            onClick={() => {
              setHardened(false);
              setEscalated(false);
            }}
          >
            Vulnerable permissions
          </button>
          <button
            type="button"
            className={hardened ? 'on' : ''}
            onClick={() => {
              setHardened(true);
              setEscalated(false);
            }}
          >
            Hardened permissions
          </button>
        </div>
      </div>

      <div className="vuln-cards" style={{ marginBottom: '12px' }}>
        {PRIVESC_VECTORS.map((v) => (
          <button
            key={v.id}
            type="button"
            className={`vuln-card vuln-card-btn ${selectedId === v.id ? 'on' : ''}`}
            onClick={() => {
              setSelectedId(v.id);
              setEscalated(false);
            }}
          >
            <span className="mono" style={{ fontSize: '12px', color: hardened ? 'var(--ok)' : 'var(--bad)' }}>
              {hardened ? 'SECURE' : v.badge}
            </span>
            <h3 style={{ marginTop: '4px' }}>{v.path}</h3>
            <p className="mono" style={{ fontSize: '12px' }}>{v.perm}</p>
          </button>
        ))}
      </div>

      <div className="vuln-row">
        <button type="button" className="vuln-btn vuln-btn-accent" onClick={() => setEscalated(true)}>
          {hardened ? 'Test hardened boundary' : 'Trigger escalation'}
        </button>
        <span className="mono" style={{ fontSize: '13px', color: escalated && !hardened ? 'var(--bad)' : 'var(--ink)' }}>
          {escalated && !hardened ? 'uid=1000(kavy) → euid=0(root)' : 'Current shell: uid=1000(kavy)'}
        </span>
      </div>

      {escalated && (
        <div className={`vuln-verdict ${hardened ? 'ok' : 'bad'}`}>
          {hardened ? `Blocked: ${active.fix}` : active.exploit}
        </div>
      )}
    </div>
  );
}

export function HeaderTricksLab() {
  const [strictProxy, setStrictProxy] = useState(false);
  const [xff, setXff] = useState(false);
  const [origUrl, setOrigUrl] = useState(false);
  const [hostSpoof, setHostSpoof] = useState(false);

  const bypassed = !strictProxy && (xff || origUrl || hostSpoof);

  return (
    <div className="vuln-dm" role="region" aria-label="2-Stage Proxy Header Pipeline">
      <div className="vuln-demo-top">
        <span className="vuln-demo-label">Practical Lab — Edge Proxy vs. Backend Trust Split</span>
        <div className="vuln-sw" role="group" aria-label="Proxy trust mode">
          <button type="button" className={!strictProxy ? 'on' : ''} onClick={() => setStrictProxy(false)}>
            Trusts client headers
          </button>
          <button type="button" className={strictProxy ? 'on' : ''} onClick={() => setStrictProxy(true)}>
            Strips untrusted headers
          </button>
        </div>
      </div>

      <div className="vuln-chips">
        <button type="button" className={`vuln-chip-btn ${xff ? 'on' : ''}`} onClick={() => setXff((v) => !v)}>
          {xff ? '✓ ' : '+ '}X-Forwarded-For: 127.0.0.1
        </button>
        <button type="button" className={`vuln-chip-btn ${origUrl ? 'on' : ''}`} onClick={() => setOrigUrl((v) => !v)}>
          {origUrl ? '✓ ' : '+ '}X-Original-URL: /admin
        </button>
        <button type="button" className={`vuln-chip-btn ${hostSpoof ? 'on' : ''}`} onClick={() => setHostSpoof((v) => !v)}>
          {hostSpoof ? '✓ ' : '+ '}Host: internal.admin
        </button>
      </div>

      <div className="vuln-two">
        <div className="vuln-win">
          <header>1. Edge Reverse Proxy Sees</header>
          <div className="vuln-win-body mono" style={{ fontSize: '12.5px' }}>
            <div>Path: /public/health</div>
            <div>Client IP: 203.0.113.45</div>
            <div>Action: {strictProxy ? 'Strip X-Forwarded-* & X-Original-URL' : 'Forward all headers as-is'}</div>
          </div>
        </div>

        <div className="vuln-win">
          <header>2. Backend App Sees</header>
          <div className="vuln-win-body mono" style={{ fontSize: '12.5px' }}>
            <div>Effective URL: { !strictProxy && origUrl ? '/admin' : '/public/health' }</div>
            <div>Trusted IP: { !strictProxy && xff ? '127.0.0.1 (localhost!)' : '203.0.113.45' }</div>
            <div className={bypassed ? 'vuln-t-bad' : 'vuln-t-ok'}>
              {bypassed ? '200 OK · Admin panel leaked!' : strictProxy ? '403 / Public only' : '200 OK · Public healthcheck'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
