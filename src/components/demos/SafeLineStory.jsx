import React, { useState, useRef } from 'react';
import { StorySection } from '../StoryLayout';
import { prefersReducedMotion } from '../../utils/projectTransitions';

const HOPS = [
  ['Kali Linux', '10.0.2.3 · curl -k https://dvwa.local/DVWA/login.php'],
  ['SafeLine WAF', '10.0.2.4:443 · TLS terminates here (dvwa.crt)'],
  ['Ubuntu + DVWA', 'http://10.0.2.4:8080 · Apache serves /DVWA/login.php'],
  ['HTTP/1.1 200 OK', 'Cookies: PHPSESSID, sl-session · <title>Login :: Damn Vulnerable Web Application (DVWA)</title>']
];

export default function SafeLineStory() {
  const [step, setStep] = useState(-1);
  const runRef = useRef(0);

  const handleTrace = async () => {
    const me = ++runRef.current;
    const wait = (ms) =>
      new Promise((r) => setTimeout(r, prefersReducedMotion() ? 0 : ms));

    setStep(0);
    for (let i = 1; i < HOPS.length; i++) {
      await wait(450);
      if (me !== runRef.current) return;
      setStep(i);
    }
  };

  return (
    <>
      {/* Intro */}
      <StorySection chapter="Why DVWA" num="SafeLine lab · in progress" className="story-intro">
        <h1>Putting a guard in front of a weak app</h1>
        <p className="story-lede">
          I placed SafeLine WAF in front of DVWA inside an isolated two-VM lab to see how a reverse proxy and firewall sit ahead of a vulnerable web application.
        </p>
      </StorySection>

      {/* Chapter 1: Build the lab */}
      <StorySection chapter="Build the lab" num="Chapter 1">
        <h2>Two VMs on an isolated NatNetwork</h2>
        <p>
          Everything runs inside VirtualBox on <code>NatNetwork</code> (<code>10.0.2.0/24</code>, gateway <code>10.0.2.1</code>), with <code>/etc/hosts</code> resolving <code>dvwa.local</code>.
        </p>
        <div className="story-three">
          <div className="card">
            <span className="mono mu">CLIENT VM</span>
            <h3 style={{ marginTop: '6px' }}>Kali Linux</h3>
            <p className="mono" style={{ marginTop: '6px' }}>10.0.2.3</p>
          </div>
          <div className="card">
            <span className="mono mu">WAF LISTENER</span>
            <h3 style={{ marginTop: '6px' }}>SafeLine (Docker)</h3>
            <p className="mono" style={{ marginTop: '6px' }}>10.0.2.4:443 &amp; :9443</p>
          </div>
          <div className="card">
            <span className="mono mu">BACKEND APP</span>
            <h3 style={{ marginTop: '6px' }}>Apache + DVWA</h3>
            <p className="mono" style={{ marginTop: '6px' }}>10.0.2.4:8080</p>
          </div>
        </div>
      </StorySection>

      {/* Chapter 2: HTTPS through the WAF */}
      <StorySection chapter="HTTPS through the WAF" num="Chapter 2">
        <h2>HTTPS through the WAF, verified</h2>
        <p>
          I generated a 2048-bit self-signed X.509 certificate (<code>/etc/ssl/dvwa/dvwa.crt</code>), imported it into SafeLine, configured HTTPS on port <code>443</code>, and routed upstream traffic to <code>http://10.0.2.4:8080</code>.
        </p>

        <div className="row story-stage">
          <button type="button" className="btn p" onClick={handleTrace}>
            {step >= 0 && step < HOPS.length - 1 ? 'Sending request…' : 'Send HTTPS request'}
          </button>
        </div>

        <div className="story-cor story-stage">
          {HOPS.map(([name, detail], i) => {
            const cls =
              step < 0
                ? 'story-g'
                : i < step
                ? 'story-g pass'
                : i === step
                ? i === HOPS.length - 1
                  ? 'story-g pass'
                  : 'story-g now'
                : 'story-g';
            return (
              <div key={name} className={cls}>
                <b>{i + 1}</b>
                <span>
                  {name}
                  <small>{detail}</small>
                </span>
              </div>
            );
          })}
        </div>

        <figure className="story-stage">
          <img
            src="/a/safe.webp"
            alt="SafeLine dashboard before any attack tests"
            loading="lazy"
          />
          <figcaption>SafeLine dashboard before any attack tests</figcaption>
        </figure>
      </StorySection>

      {/* Chapter 3: What is NOT tested yet */}
      <StorySection chapter="What is NOT tested yet" num="Chapter 3">
        <h2>What is NOT tested yet</h2>
        <div className="card story-stage" style={{ borderLeft: '3px solid var(--bad)' }}>
          <p>
            These checks prove HTTPS reverse-proxy connectivity only. Attack detection and blocking (such as SQL injection or other payloads through SafeLine) have <strong>not</strong> been tested yet. SafeLine has not blocked anything yet in this lab.
          </p>
        </div>
        <p style={{ marginTop: '16px' }}>
          <a
            href="https://github.com/Kavy-Sharma/safeline-dvwa-waf-lab"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: 'var(--ac)' }}
          >
            Read the lab notes &#x2197;
          </a>
        </p>
      </StorySection>
    </>
  );
}
