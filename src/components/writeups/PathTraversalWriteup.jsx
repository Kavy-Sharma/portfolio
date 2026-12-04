import React, { useState } from 'react';
import { StorySection, WriteupQuiz } from './WriteupTemplate';

const PARTS = [
  ['/var/www/shop/images/', 'The intended root folder where product images live.'],
  ['../../../../', 'Four parent-directory steps walk up from images/ to the filesystem root /.'],
  ['etc/passwd', 'The operating system file opened once the path reaches /.']
];

const QUIZ_OPTIONS = [
  {
    label: 'Strip "../" once from input',
    feedback: 'Not enough. Nested sequences like ....// reform ../ after one pass.'
  },
  {
    label: 'Resolve canonical path and verify base_dir',
    feedback: 'Yes. Canonical resolution checks the final path stays inside base_dir.'
  },
  {
    label: 'Check only that the URL ends with .png',
    feedback: 'Not enough. Older runtimes can truncate extensions with %00.'
  }
];

function stripOnce(val) {
  return val.replace(/\.\.\//g, '');
}

function decodeOnce(val) {
  try {
    return decodeURIComponent(val);
  } catch {
    return val;
  }
}

export default function PathTraversalWriteup() {
  const [fixed, setFixed] = useState(false);

  // Mission 1: Direct ../ traversal
  const [filename1, setFilename1] = useState('logo.png');
  const [out1, setOut1] = useState({
    state: 'idle',
    text: 'File output appears here.',
    explain: ''
  });

  // Take it apart
  const [activePart, setActivePart] = useState(0);

  // Mission 2: Bypassing naive ../ filter
  const [filename2, setFilename2] = useState('logo.png');
  const [out2, setOut2] = useState({
    state: 'idle',
    text: 'Filtered result appears here.',
    explain: ''
  });

  const isDirectPasswd = !fixed && /^(?:\.\.\/){3,}etc\/passwd$/i.test(filename1.trim());

  const resolved1 = fixed
    ? filename1.includes('..')
      ? 'os.path.abspath(...) -> outside base_dir\nAccess Denied: Path outside base directory'
      : `base_dir = /var/www/shop/images\ntarget = /var/www/shop/images/${filename1}`
    : isDirectPasswd
    ? '1. /var/www/shop/images/\n2. .. -> /var/www/shop/\n3. .. -> /var/www/\n4. .. -> /var/\n5. .. -> /\n6. etc/passwd -> /etc/passwd'
    : `file_path = "/var/www/shop/images/" + "${filename1}"`;

  const afterNaive = decodeOnce(stripOnce(filename2.trim()));
  const isBypassSuccess = !fixed && /^(?:\.\.\/){3,}etc\/passwd$/i.test(afterNaive);

  const resolved2 = fixed
    ? filename2.includes('..') || /%2e/i.test(filename2)
      ? 'Canonical path resolves outside base_dir\nAccess Denied: Path outside base directory'
      : `target = /var/www/shop/images/${filename2}`
    : isBypassSuccess
    ? `Input: ${filename2}\nAfter naive strip: ${afterNaive}\nResolves to: /etc/passwd`
    : `Input: ${filename2}\nAfter naive strip: ${afterNaive}`;

  const handleLoad1 = () => {
    if (isDirectPasswd) {
      setOut1({
        state: 'pwn',
        text: 'root:x:0:0:root:/root:/bin/bash\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin',
        explain: 'The server opened /etc/passwd and returned operating system user accounts.'
      });
    } else if (fixed && filename1.includes('..')) {
      setOut1({
        state: 'safe',
        text: 'Access Denied: Path outside base directory',
        explain: 'Canonical path verification blocked the request before opening any file.'
      });
    } else if (filename1.trim() === 'logo.png') {
      setOut1({
        state: 'normal',
        text: '200 OK · Returned logo.png from /var/www/shop/images/',
        explain: ''
      });
    } else {
      setOut1({
        state: 'normal',
        text: `404 Not Found inside /var/www/shop/images/`,
        explain: ''
      });
    }
  };

  const handleLoad2 = () => {
    if (isBypassSuccess) {
      setOut2({
        state: 'pwn',
        text: 'Bypass worked -> /etc/passwd returned!',
        explain: 'Stripping ../ once left ../ behind, or URL-encoded %2e%2e%2f bypassed the string check.'
      });
    } else if (fixed && (filename2.includes('..') || /%2e/i.test(filename2))) {
      setOut2({
        state: 'safe',
        text: 'Access Denied: Path outside base directory',
        explain: 'Resolving the canonical path catches nested and encoded traversal.'
      });
    } else {
      setOut2({
        state: 'normal',
        text: `Looked for "${afterNaive}" inside /var/www/shop/images/`,
        explain: ''
      });
    }
  };

  const handleToggleFix = () => {
    setFixed((prev) => !prev);
    setOut1({ state: 'reset', text: 'Try loading again.', explain: '' });
    setOut2({ state: 'reset', text: 'Try loading again.', explain: '' });
  };

  return (
    <div className="story-view">
      {/* Intro */}
      <StorySection chapter="The idea" num="Files · try it yourself" className="story-intro">
        <h1>Walking out of the web folder</h1>
        <p className="story-lede">
          Using dot-dot-slash sequences to walk out of the restricted web folder and read private
          server files.
        </p>

        <div className="story-two story-stage">
          <div className="card">
            <span className="mono" style={{ color: 'var(--bad)', fontSize: '12px' }}>RED TEAM</span>
            <p className="story-why" style={{ marginTop: '8px' }}>
              Pass <code>../</code> sequences in file parameters to read sensitive operating system
              configuration files like <code>/etc/passwd</code>.
            </p>
          </div>
          <div className="card">
            <span className="mono" style={{ color: 'var(--ok)', fontSize: '12px' }}>BLUE TEAM</span>
            <p className="story-why" style={{ marginTop: '8px' }}>
              Validate filenames against a strict allowlist and resolve canonical paths to verify
              they stay in the base folder.
            </p>
          </div>
        </div>
      </StorySection>

      {/* Mission 1 */}
      <StorySection chapter="Mission 1" num="Mission 1">
        <h2>Read /etc/passwd through an image endpoint</h2>
        <div className="story-two" style={{ alignItems: 'start' }}>
          <div className="story-site">
            <div className="url">shop.example/loadImage</div>
            <div className="in">
              <input
                aria-label="Filename parameter"
                value={filename1}
                onChange={(e) => setFilename1(e.target.value)}
              />
              <button type="button" onClick={handleLoad1}>
                Load file
              </button>
              <div className="row">
                <button
                  type="button"
                  className="hint"
                  onClick={() => setFilename1('logo.png')}
                >
                  Try logo.png
                </button>
                <button
                  type="button"
                  className="hint"
                  onClick={() => setFilename1('../../../../etc/passwd')}
                >
                  Show me the trick
                </button>
              </div>
              <div
                className={`story-out ${out1.state === 'pwn' ? 'pwn' : ''}`}
                aria-live="polite"
              >
                {out1.text}
              </div>
            </div>
          </div>

          <div>
            <b>How the operating system resolves it</b>
            <pre
              className="story-pre"
              style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
            >
              {resolved1}
            </pre>
            <p style={{ marginTop: '10px' }}>{out1.explain}</p>
          </div>
        </div>
      </StorySection>

      {/* Take it apart */}
      <StorySection chapter="Read the attack" num="Take it apart">
        <h2>Three pieces of a traversal path</h2>
        <p>Tap each piece.</p>
        <div className="story-parts">
          {PARTS.map(([label], i) => (
            <button
              key={label}
              type="button"
              className="btn"
              aria-pressed={activePart === i}
              onClick={() => setActivePart(i)}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="story-say" aria-live="polite">
          {PARTS[activePart][1]}
        </p>
      </StorySection>

      {/* Mission 2 */}
      <StorySection chapter="Mission 2" num="Mission 2">
        <h2>Bypass a naive ../ filter</h2>
        <p>
          Developers often try naive string replacements, which nested sequences or URL encoding
          easily evade.
        </p>
        <div className="story-two" style={{ alignItems: 'start' }}>
          <div className="story-site">
            <div className="url">shop.example/loadImage?filter=strip_once</div>
            <div className="in">
              <input
                aria-label="Bypass filename parameter"
                value={filename2}
                onChange={(e) => setFilename2(e.target.value)}
              />
              <button type="button" onClick={handleLoad2}>
                Load filtered
              </button>
              <div className="row">
                <button
                  type="button"
                  className="hint"
                  onClick={() => setFilename2('....//....//....//....//etc/passwd')}
                >
                  Try ....//
                </button>
                <button
                  type="button"
                  className="hint"
                  onClick={() => setFilename2('%2e%2e%2f%2e%2e%2f%2e%2e%2f%2e%2e%2fetc/passwd')}
                >
                  Try %2e%2e%2f
                </button>
              </div>
              <div
                className={`story-out ${out2.state === 'pwn' ? 'pwn' : ''}`}
                aria-live="polite"
              >
                {out2.text}
              </div>
            </div>
          </div>

          <div>
            <b>After naive replacement</b>
            <pre
              className="story-pre"
              style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
            >
              {resolved2}
            </pre>
            <p style={{ marginTop: '10px' }}>{out2.explain}</p>
          </div>
        </div>
      </StorySection>

      {/* The fix */}
      <StorySection chapter="The fix" num="Stop it">
        <h2>Resolve canonical paths and use an allowlist</h2>
        <p className="story-why">
          Resolve the full canonical path with <code>os.path.abspath</code> and confirm it starts
          with <code>base_dir</code>, or map random IDs to physical paths in a database.
        </p>

        <div style={{ margin: '18px 0' }}>
          <button
            type="button"
            className="btn p"
            style={{ whiteSpace: 'normal' }}
            aria-pressed={fixed}
            onClick={handleToggleFix}
          >
            {fixed
              ? 'Defense ON: Canonical path check'
              : 'Flip the fix: Check canonical base_dir'}
          </button>
        </div>

        <pre
          className="story-pre"
          style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', marginBottom: '20px' }}
        >
          {`base_dir = os.path.abspath("/var/www/shop/images")\ntarget_path = os.path.abspath(os.path.join(base_dir, user_input))\nif not target_path.startswith(base_dir):\n    raise ValueError("Access Denied: Path outside base directory")`}
        </pre>

        <WriteupQuiz
          question="Which check stops nested ....// and encoded %2e%2e%2f traversal?"
          options={QUIZ_OPTIONS}
        />
      </StorySection>
    </div>
  );
}
