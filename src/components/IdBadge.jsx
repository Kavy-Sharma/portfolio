import React, { useState, useRef } from 'react';
import site from '../data/site.json';

export default function IdBadge() {
  const [flipped, setFlipped] = useState(false);
  const [scanning, setScanning] = useState(false);
  const badgeRef = useRef(null);

  const handlePointerMove = (e) => {
    const badge = badgeRef.current;
    if (!badge || e.pointerType === 'touch') return;
    const r = badge.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    badge.style.setProperty('--ry', `${(x - 0.5) * 14}deg`);
    badge.style.setProperty('--rx', `${(0.5 - y) * 10}deg`);
    badge.style.setProperty('--sh', `${x * 200 - 100}%`);
    badge.style.setProperty('--fx', `${(x * 100).toFixed(1)}%`);
    badge.style.setProperty('--fy', `${(y * 100).toFixed(1)}%`);
  };

  const handleFlip = () => {
    setScanning(true);
    setTimeout(() => setScanning(false), 620);
    setFlipped((f) => !f);
  };

  const handlePointerLeave = () => {
    const badge = badgeRef.current;
    if (!badge) return;
    badge.style.removeProperty('--rx');
    badge.style.removeProperty('--ry');
    badge.style.removeProperty('--sh');
  };

  return (
    <section className="s me sr-sec" id="about">
      {/* Left Column: 3D ID Badge */}
      <div>
        <div className="lan" />
        <button
          ref={badgeRef}
          type="button"
          className={`badge ${flipped ? 'flip' : ''} ${scanning ? 'scanning' : ''}`}
          id="badge"
          aria-label="Scan and flip the ID card"
          onClick={handleFlip}
          onPointerMove={handlePointerMove}
          onMouseMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onMouseLeave={handlePointerLeave}
        >
          <span>
            {/* Front Face */}
            <span className="face">
              <span className="badge-foil" aria-hidden="true" />
              <span className="badge-scan-beam" aria-hidden="true" />
              <span className="idtop">
                <span className="av">KS</span>
                <span>
                  <h3>Kavy Sharma</h3>
                  <span className="mono">Security engineer in training &middot; tap to flip</span>
                </span>
              </span>

              <span className="kv">
                <span className="mono">Degree</span>
                <span>B.E. Electronics &amp; Computer Engg.</span>
                <span className="mono">At</span>
                <span>MBM University, 2023 to 2027</span>
                <span className="mono">Base</span>
                <span>Jodhpur, Rajasthan</span>
                <span className="mono">Focus</span>
                <span>VAPT and AI security</span>
              </span>

              <span className="tiles">
                <span style={{ display: 'contents' }}>
                  <div>
                    <b>{site.internships.count}</b>
                    <small>internships</small>
                  </div>
                  <div>
                    <b>{site.projects.count}</b>
                    <small>projects</small>
                  </div>
                  <div>
                    <b>{site.portswigger.display}</b>
                    <small>web labs</small>
                  </div>
                </span>
              </span>

              <span className="idtags">
                <i>Web</i>
                <i>Network</i>
                <i>AI agents</i>
                <i>Embedded</i>
              </span>

              <span className="code" aria-hidden="true" />
            </span>

            {/* Back Face: Off the record */}
            <span className="face back">
              <h3>Off the record</h3>
              <span className="kv">
                <span className="mono">Day mode</span>
                <span>Defend. Gates, limits, logs, human approval.</span>
                <span className="mono">Night mode</span>
                <span>Attack. Recon, injection, scans, a way in.</span>
                <span className="mono">On my bench</span>
                <span>An ESP32 that only obeys after nine checks.</span>
                <span className="mono">Side quest</span>
                <span>Capture the flag. Sea of Secrets, solo.</span>
                <span className="mono">Learned early</span>
                <span>Enumeration beats exploitation.</span>
                <span className="mono">Rule</span>
                <span>Say what is weak, next to what works.</span>
              </span>
              <span className="idq">
                &ldquo;A clever sentence should never be enough to open a door.&rdquo;
              </span>
              <span className="code" aria-hidden="true" />
            </span>
          </span>
        </button>
      </div>

      {/* Right Column: Bio & Core Principles */}
      <div>
        <h2 className="gh">I like to see how a thing breaks before I trust it.</h2>
        <p style={{ marginTop: '14px' }}>
          I started with electronics, flew simulated aircraft at DRDO, then spent a summer testing client networks and web apps. Now I point the same questions at AI agents: what can it be talked into, and what stops it?
        </p>

        <div className="how">
          <div>
            <b>Break it</b>
            <span>SQL injection, XSS, access control, weak firewall rules.</span>
          </div>
          <div>
            <b>Guard it</b>
            <span>Checks that sit outside the model, so a clever sentence is not enough.</span>
          </div>
          <div>
            <b>Report it</b>
            <span>Evidence, risk rating, and the fix, in words a client can act on.</span>
          </div>
        </div>
      </div>
    </section>
  );
}
