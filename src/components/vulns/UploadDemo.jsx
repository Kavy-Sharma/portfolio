import React, { useState } from 'react';

const FILES = [
  ['cat.jpg', { ext: 'jpg', mime: 'image/jpeg', magic: true, code: false }],
  ['shell.php', { ext: 'php', mime: 'application/x-php', magic: false, code: true }],
  ['shell.php (label: image/jpeg)', { ext: 'php', mime: 'image/jpeg', magic: false, code: true }],
  ['shell.php.jpg', { ext: 'php.jpg', mime: 'image/jpeg', magic: false, code: true, dbl: true }],
  ['real image + code inside', { ext: 'jpg', mime: 'image/jpeg', magic: true, code: true }]
];

const MODES = [
  'Weak: trusts the label',
  'Better: extension + real bytes',
  'Safe: rename, store outside web root'
];

export default function UploadDemo() {
  const [fileIdx, setFileIdx] = useState(0);
  const [mode, setMode] = useState(0);

  const [label, props] = FILES[fileIdx];
  const stored =
    mode === 2 ? 'renamed, stored in /uploads (no run)' : `saved as ${label.split(' ')[0]}`;

  const checks = [
    ['Label says image', props.mime.startsWith('image'), 'checked'],
    ['Extension on list', /^(jpg|png)$/.test(props.ext), mode === 0 ? 'not checked' : 'checked'],
    ['Real bytes are an image', props.magic, mode === 0 ? 'not checked' : 'checked'],
    ['Where it lands', mode === 2, stored]
  ];

  const pass =
    mode === 0 ? checks[0][1] : mode === 1 ? checks[0][1] && checks[1][1] && checks[2][1] : true;
  const runs = pass && props.code && mode < 2 && (props.ext === 'php' || props.dbl || props.code);

  return (
    <div className="vuln-dm">
      <div className="vuln-row">
        {FILES.map(([name], i) => (
          <button
            key={name}
            type="button"
            className={`vuln-pill ${fileIdx === i ? 'on' : ''}`}
            onClick={() => setFileIdx(i)}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="vuln-row">
        <div className="vuln-sw" role="group" aria-label="Upload defense level">
          {MODES.map((mLabel, i) => (
            <button
              key={mLabel}
              type="button"
              className={mode === i ? 'on' : ''}
              onClick={() => setMode(i)}
            >
              {mLabel}
            </button>
          ))}
        </div>
      </div>

      <div className="vuln-chk">
        {checks.map(([title, ok, note], i) => {
          const used = (mode === 0 && i === 0) || (mode === 1 && i < 3) || mode === 2;
          return (
            <div key={title} className={used ? (ok ? 'p' : 'f') : ''}>
              <b>{title}</b>
              {used ? (ok ? 'pass' : 'fail') : <span className="mu">skipped</span>}
              <div className="mu" style={{ fontSize: '12px', marginTop: '4px' }}>
                {note}
              </div>
            </div>
          );
        })}
      </div>

      <div className={`vuln-verdict ${runs ? 'bad' : 'ok'}`} aria-live="polite">
        {!pass
          ? 'Rejected.'
          : runs
          ? mode === 1
            ? 'It got through. Real image, code hidden inside. Only a safe storage setup stops this.'
            : 'Accepted, and it can run. The attacker now has a shell.'
          : 'Accepted as harmless data.'}
      </div>
    </div>
  );
}
