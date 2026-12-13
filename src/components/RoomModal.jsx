import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { prefersReducedMotion } from '../utils/projectTransitions';
import { navigateWithReveal } from '../utils/transitionNavigate';
import site from '../data/site.json';
import thmData from '../../data/thm.json';

const THM_RANK = thmData.rank ?? site.thm.rank;

const MAIL = 'kavysharma196@gmail.com';
const LETTER_STARTERS = ["I'm hiring", "I'd like to collaborate", 'I have a question'];
const CIPHER_B64 = 'Q2xvc2UgdGhlIGRvb3I=';
const CIPHER_ANS = 'close the door';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function getLiveClock() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  return {
    time: `${hh}:${mm}`,
    date: `${days[now.getDay()]}, ${months[now.getMonth()]} ${now.getDate()}`
  };
}

export default function RoomModal({
  isOpen,
  onClose,
  isDark,
  onToggleTheme,
  onToast
}) {
  const navigate = useNavigate();
  const [activeObject, setActiveObject] = useState(null); // 'phone' | 'letter' | 'folder' | 'sticky' | null
  const [transformOrigin, setTransformOrigin] = useState('');
  const [copiedMail, setCopiedMail] = useState(false);
  const [clock, setClock] = useState(getLiveClock);
  const [cipherInput, setCipherInput] = useState('');
  const [cipherSolved, setCipherSolved] = useState(false);
  const [showCipherHint, setShowCipherHint] = useState(false);

  // Letter form state
  const [noteName, setNoteName] = useState('');
  const [noteEmail, setNoteEmail] = useState('');
  const [noteMsg, setNoteMsg] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isFolding, setIsFolding] = useState(false);
  const [isFlying, setIsFlying] = useState(false);
  const [isClosingSheet, setIsClosingSheet] = useState(false);
  const [sendError, setSendError] = useState('');
  const [showMailFallback, setShowMailFallback] = useState(false);

  const deskRef = useRef(null);
  const lastObjRef = useRef(null);
  const emailInputRef = useRef(null);

  // Reset desk state when room closes
  useEffect(() => {
    if (!isOpen) {
      setActiveObject(null);
      setTransformOrigin('');
      setCopiedMail(false);
      setIsSending(false);
      setIsFolding(false);
      setIsFlying(false);
      setIsClosingSheet(false);
      setSendError('');
      setShowMailFallback(false);
    }
  }, [isOpen]);

  // Live visitor clock for the desk phone
  useEffect(() => {
    if (!isOpen) return;
    setClock(getLiveClock());
    const id = setInterval(() => setClock(getLiveClock()), 15000);
    return () => clearInterval(id);
  }, [isOpen]);

  // Escape closes active object sheet first; if none open, closes room
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (isFolding || isFlying) return;
        if (activeObject) {
          e.stopPropagation();
          shutObject();
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, activeObject, isFolding, isFlying, onClose]);

  const openObject = (objType, e) => {
    if (isFolding || isFlying || isClosingSheet) return;
    const btn = e.currentTarget;
    lastObjRef.current = btn;
    if (deskRef.current && btn) {
      const r = btn.getBoundingClientRect();
      const b = deskRef.current.getBoundingClientRect();
      setTransformOrigin(`${r.left + r.width / 2 - b.left}px ${r.top + r.height / 2 - b.top}px`);
    }
    setSendError('');
    setShowMailFallback(false);
    setCopiedMail(false);
    setIsClosingSheet(false);
    setActiveObject(objType);
  };

  const shutObject = async () => {
    if (isClosingSheet) return;
    if (!prefersReducedMotion() && activeObject && !isFlying) {
      setIsClosingSheet(true);
      await wait(420);
    }
    setIsClosingSheet(false);
    setActiveObject(null);
    setIsFolding(false);
    setIsFlying(false);
    if (lastObjRef.current && typeof lastObjRef.current.focus === 'function') {
      try {
        lastObjRef.current.focus();
      } catch {}
    }
  };

  const handleCopyMail = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(MAIL).then(
        () => {
          setCopiedMail(true);
          if (onToast) onToast('Email copied');
        },
        () => {
          setCopiedMail(false);
          if (onToast) onToast(MAIL);
        }
      );
    } else if (onToast) {
      onToast(MAIL);
    }
  };

  const handleSealAndSend = async () => {
    if (isSending || isFolding || isFlying) return;

    const emailEl = emailInputRef.current;
    if (!noteMsg.trim() || !noteEmail.trim() || (emailEl && !emailEl.checkValidity())) {
      setSendError('Add your email and a message');
      setShowMailFallback(false);
      return;
    }

    setSendError('');
    setShowMailFallback(false);
    setIsSending(true);

    const formKey = import.meta.env.VITE_FORM_KEY || import.meta.env.FORM_KEY;
    if (!formKey) {
      setIsSending(false);
      setSendError('Could not send right now.');
      setShowMailFallback(true);
      return;
    }

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: formKey,
          name: noteName.trim() || 'Anonymous Visitor',
          email: noteEmail.trim(),
          replyto: noteEmail.trim(),
          message: noteMsg.trim(),
          subject: `Portfolio Room Note from ${noteName.trim() || noteEmail.trim()}`
        })
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Send failed');
      }

      // Service confirmed — now play fold, wax seal and fly-away
      setIsSending(false);
      const calm =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      setIsFolding(true);
      await wait(calm ? 0 : 500);
      setIsFolding(false);
      setIsFlying(true);
      await wait(calm ? 0 : 3100);
      setIsFlying(false);

      setNoteName('');
      setNoteEmail('');
      setNoteMsg('');
      shutObject();
      if (onToast) onToast('Note sent to Kavy.');
    } catch (err) {
      setIsSending(false);
      setSendError('Could not send right now.');
      setShowMailFallback(true);
    }
  };

  if (!isOpen) return null;

  const mailtoHref = `mailto:${MAIL}?subject=${encodeURIComponent(
    `Note from ${noteName.trim() || 'Visitor'}`
  )}&body=${encodeURIComponent(
    `From: ${noteName.trim() || '(name)'} (${noteEmail.trim() || '(email)'})\n\n${noteMsg.trim()}`
  )}`;

  return (
    <div
      className="layer room"
      id="page"
      data-lenis-prevent
      style={{ overflow: 'auto' }}
    >
      {/* Header */}
      <div className="phead">
        <div className="wrap">
          <button type="button" className="btn" onClick={onClose} data-close>
            &larr; Back
          </button>
          <span className="mono">Inside &middot; my room</span>
          <div className="row">
            <div className="tog">
              <button
                type="button"
                data-mode="light"
                aria-pressed={!isDark}
                onClick={(e) => onToggleTheme && onToggleTheme('light', e)}
              >
                Day
              </button>
              <button
                type="button"
                data-mode="dark"
                aria-pressed={isDark}
                onClick={(e) => onToggleTheme && onToggleTheme('dark', e)}
              >
                Night
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Top-down Wooden Desk */}
      <main className="room-desk-wrap">
        <h1>My desk</h1>
        <p className="mu">Write to me, find me online, or take my resume.</p>
        <p className="mono room-desk-status">{site.deskStatus}</p>

        <div
          className={`desk ${activeObject ? 'focus' : ''}`}
          id="desk"
          ref={deskRef}
        >
          <div
            className="top"
            id="top"
            style={transformOrigin ? { transformOrigin } : undefined}
            inert={activeObject ? '' : undefined}
          >
            <div className="desk-mat" aria-hidden="true" />
            <div className={`desk-lamp-cone ${isDark ? 'lit' : ''}`} aria-hidden="true" />
            <button
              type="button"
              className={`desk-lamp ${isDark ? 'lit' : ''}`}
              onClick={(e) => onToggleTheme && onToggleTheme(isDark ? 'light' : 'dark', e)}
              aria-label={isDark ? 'Switch desk lamp to Daylight mode' : 'Switch desk lamp to Night mode'}
              title={isDark ? 'Click to switch to Day mode' : 'Click to turn on Night desk lamp'}
            >
              <span className="desk-lamp-arm" aria-hidden="true" />
              <span className="desk-lamp-head" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="obj phone"
              data-o="phone"
              onClick={(e) => openObject('phone', e)}
            >
              <span>
                <span className="screen">
                  <span className="phone-topbar" aria-hidden="true">
                    <span className="phone-net">5G</span>
                    <span className="phone-notch" />
                    <span className="phone-batt">
                      <span className="phone-batt-fill" />
                    </span>
                  </span>
                  <span className="phone-lock-clock" aria-hidden="true">
                    <span className="phone-date">{clock.date}</span>
                    <span className="phone-clock">{clock.time}</span>
                  </span>
                  <span className="phone-card">
                    <span className="phone-avatar" aria-hidden="true">K</span>
                    <span className="phone-card-txt">
                      <b>Kavy Sharma</b>
                      <small>VAPT &middot; AI Security</small>
                    </span>
                  </span>
                  <span className="phone-bottom" aria-hidden="true">
                    <span className="phone-quick" />
                    <span className="phone-bar" />
                    <span className="phone-quick" />
                  </span>
                </span>
              </span>
              <span className="tag">Reach me</span>
            </button>

            <button
              type="button"
              className="obj letter"
              data-o="letter"
              onClick={(e) => openObject('letter', e)}
            >
              <span className="paper">
                <span className="paper-stamp" aria-hidden="true">JODHPUR &middot; 2026</span>
                Dear Kavy,
                <br />
                <br />
                &hellip;
                <span className="pen" />
              </span>
              <span className="tag">Write to me</span>
            </button>

            <button
              type="button"
              className="obj folder"
              data-o="folder"
              onClick={(e) => openObject('folder', e)}
            >
              <span>
                <span className="folder-paper" aria-hidden="true" />
                <span className="folder-clip" aria-hidden="true" />
                <span className="folder-plate">
                  <b>RESUME</b>
                  <small>DOSSIER &middot; 2026</small>
                </span>
              </span>
              <span className="tag">Take a copy</span>
            </button>

            <button
              type="button"
              className={`obj sticky-note ${cipherSolved ? 'solved' : ''}`}
              data-o="sticky"
              onClick={(e) => openObject('sticky', e)}
            >
              <span className="sticky-pad">
                <span className="sticky-pin" aria-hidden="true" />
                <span className="sticky-kicker">{cipherSolved ? 'UNLOCKED' : 'BASE64'}</span>
                <span className="sticky-code">{cipherSolved ? 'Close the door' : CIPHER_B64}</span>
              </span>
              <span className="tag">{cipherSolved ? 'Note unlocked' : 'Decode note'}</span>
            </button>
          </div>

          {/* Focused Object Sheet */}
          {activeObject && !isFlying && (
            <div
              className={`sheet ${
                activeObject === 'letter'
                  ? 'paper'
                  : activeObject === 'phone'
                  ? 'dev'
                  : activeObject === 'sticky'
                  ? 'sticky'
                  : 'doc'
              } ${isFolding ? 'fold' : ''} ${isClosingSheet ? 'closing' : ''}`}
              role="dialog"
              aria-modal="true"
              aria-label={
                activeObject === 'letter'
                  ? 'Write a letter'
                  : activeObject === 'phone'
                  ? 'Reach me'
                  : activeObject === 'sticky'
                  ? 'Decoded researcher note'
                  : 'Resume summary'
              }
            >
              {activeObject !== 'folder' && (
                <button type="button" className="x" onClick={shutObject}>
                  Put back &#x21A9;
                </button>
              )}

              {activeObject === 'letter' && (
                <>
                  <h2 style={{ font: '700 34px Caveat, cursive' }}>Dear Kavy,</h2>
                  <input
                    id="nName"
                    type="text"
                    value={noteName}
                    onChange={(e) => setNoteName(e.target.value)}
                    placeholder="My name is…"
                    aria-label="Your name"
                  />
                  <input
                    ref={emailInputRef}
                    id="nEmail"
                    type="email"
                    value={noteEmail}
                    onChange={(e) => setNoteEmail(e.target.value)}
                    placeholder="You can reply to…"
                    aria-label="Your email"
                  />
                  <div className="room-starters" role="group" aria-label="Message starters">
                    {LETTER_STARTERS.map((starter) => (
                      <button
                        key={starter}
                        type="button"
                        className="room-starter-btn"
                        onClick={() =>
                          setNoteMsg((prev) => {
                            const lines = prev.split('\n');
                            if (!prev.trim() || LETTER_STARTERS.includes(lines[0].trim())) {
                              return [starter, ...lines.slice(1)].join('\n');
                            }
                            return `${starter}\n${prev}`;
                          })
                        }
                      >
                        {starter}
                      </button>
                    ))}
                  </div>
                  <textarea
                    id="nMsg"
                    rows={4}
                    value={noteMsg}
                    onChange={(e) => setNoteMsg(e.target.value)}
                    placeholder="I am writing because…"
                    aria-label="Message"
                  />
                  <div className="row">
                    <button
                      type="button"
                      id="seal"
                      onClick={handleSealAndSend}
                      disabled={isSending || isFolding}
                    >
                      {isSending ? 'Sending…' : 'Seal and send'}
                    </button>
                    {sendError && (
                      <span className="mono" id="err" role="status">
                        {sendError}
                      </span>
                    )}
                    {showMailFallback && (
                      <a className="b" href={mailtoHref}>
                        Open in mail &#x2197;
                      </a>
                    )}
                  </div>
                </>
              )}

              {activeObject === 'phone' && (
                <>
                  <h2>Reach me</h2>
                  <p style={{ opacity: 0.8 }}>Jodhpur, Rajasthan</p>
                  <button type="button" id="copy" onClick={handleCopyMail}>
                    {copiedMail ? (
                      <>Copied &#x2713;</>
                    ) : (
                      <>
                        &#9993; {MAIL}
                        <br />
                        <small>Tap to copy</small>
                      </>
                    )}
                  </button>
                  <a
                    className="b"
                    target="_blank"
                    rel="noopener noreferrer"
                    href="https://linkedin.com/in/kavysharma"
                  >
                    LinkedIn &#x2197;
                  </a>
                  <a
                    className="b"
                    target="_blank"
                    rel="noopener noreferrer"
                    href="https://github.com/Kavy-Sharma"
                  >
                    GitHub &#x2197;
                  </a>
                  <a
                    className="b"
                    target="_blank"
                    rel="noopener noreferrer"
                    href="https://tryhackme.com/p/kavysharma196"
                  >
                    TryHackMe &#x2197;
                  </a>
                </>
              )}

              {activeObject === 'sticky' && (
                <>
                  <span className="mono" style={{ opacity: 0.72, fontSize: '12px' }}>
                    DESK PUZZLE &middot; BASE64
                  </span>
                  <h2 style={{ margin: '6px 0 10px' }}>
                    {cipherSolved ? 'You decoded it.' : 'Decode this sticky note'}
                  </h2>
                  <p className="sticky-cipher-box mono">{CIPHER_B64}</p>
                  {!cipherSolved ? (
                    <>
                      <input
                        type="text"
                        value={cipherInput}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCipherInput(val);
                          if (val.trim().toLowerCase() === CIPHER_ANS) {
                            setCipherSolved(true);
                            if (onToast) onToast('Desk note unlocked');
                          }
                        }}
                        placeholder="Type decoded text…"
                        aria-label="Decoded Base64 text"
                      />
                      <div className="row" style={{ marginTop: '10px', gap: '8px' }}>
                        <button type="button" onClick={() => setShowCipherHint((h) => !h)}>
                          {showCipherHint ? 'Hide hint' : 'Reveal hint'}
                        </button>
                      </div>
                      {showCipherHint && (
                        <p className="mono" style={{ marginTop: '10px', fontSize: '12px', opacity: 0.85 }}>
                          Hint: Base64 → 3 words matching the hero headline (&ldquo;___ the door&rdquo;).
                        </p>
                      )}
                    </>
                  ) : (
                    <div className="sticky-unlocked">
                      <p>
                        Thanks for actually checking the details. Every project on this site is something I built, broke, and documented myself — if you&apos;re hiring for VAPT or AI security, let&apos;s talk.
                      </p>
                      <button type="button" onClick={handleCopyMail}>
                        {copiedMail ? 'Email copied ✓' : `Copy ${MAIL}`}
                      </button>
                    </div>
                  )}
                </>
              )}

              {activeObject === 'folder' && (
                <>
                  <div className="room-doc-head">
                    <div>
                      <span className="mono room-doc-kicker">RESUME DOSSIER</span>
                      <h2 className="room-doc-name">Kavy Sharma</h2>
                      <p className="room-doc-sub">VAPT, web application and AI security</p>
                    </div>
                    <button type="button" className="x" onClick={shutObject}>
                      Put back &#x21A9;
                    </button>
                  </div>

                  <div className="room-doc-grid">
                    <div className="room-doc-item">
                      <span className="mono">EXPERIENCE &middot; 2026</span>
                      <strong>TechDefence</strong>
                      <small>VAPT intern &middot; {site.internships.clientTestsPlus}+ client environments</small>
                    </div>
                    <div className="room-doc-item">
                      <span className="mono">RESEARCH &middot; 2025</span>
                      <strong>DRDO</strong>
                      <small>Project intern &middot; UAV zone simulation</small>
                    </div>
                    <div className="room-doc-item">
                      <span className="mono">BUILT &middot; SYSTEMS</span>
                      <strong>{site.projects.count} Security Builds</strong>
                      <small>PhishSim AI, AegisAgent, SentinelFlow, SafeLine</small>
                    </div>
                    <div className="room-doc-item">
                      <span className="mono">PRACTICE &middot; PROVEN</span>
                      <strong>TryHackMe &amp; Web</strong>
                      <small>Top {THM_RANK}% &middot; {site.portswigger.display} PortSwigger labs</small>
                    </div>
                  </div>

                  <div className="room-doc-foot">
                    <a
                      className="room-doc-dl"
                      href="/resume.pdf"
                      download="Kavy_Sharma_Resume.pdf"
                    >
                      Take a copy &darr;
                    </a>
                    <button
                      type="button"
                      className="room-doc-open"
                      onClick={(e) => {
                        navigateWithReveal(navigate, '/resume', e);
                      }}
                    >
                      Open the full resume &rarr;
                    </button>
                    <small className="mono room-doc-updated">
                      {site.updatedDisplay || `Updated ${site.updated}`}
                    </small>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Waxed Envelope Fly-Away */}
          {isFlying && <div className="env" aria-hidden="true" />}
        </div>
      </main>
    </div>
  );
}
