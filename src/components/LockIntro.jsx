import React, { useState, useEffect, useRef } from 'react';
import { useScroll } from '../context/ScrollContext';
import { useTheme } from '../context/ThemeContext';

export default function LockIntro({ isActive, onFinish }) {
  const { isDark, setMode } = useTheme();
  const [prog, setProg] = useState(0);
  const [opened, setOpened] = useState(false);
  const [hidden, setHidden] = useState(!isActive);

  const holdingRef = useRef(false);
  const runningRef = useRef(false);
  const doneRef = useRef(false);
  const lastTimeRef = useRef(0);
  const pRef = useRef(0);
  const introRef = useRef(null);
  const { stop, start } = useScroll();

  useEffect(() => {
    if (isActive) {
      setHidden(false);
      setOpened(false);
      pRef.current = 0;
      setProg(0);
      doneRef.current = false;
      holdingRef.current = false;
      document.body.classList.add('pre');
      document.body.style.overflow = 'hidden';
      stop();
      if (introRef.current) {
        introRef.current.style.maskImage = '';
        introRef.current.style.webkitMaskImage = '';
      }
    } else {
      setHidden(true);
      document.body.classList.remove('pre');
      document.body.style.overflow = '';
      start();
    }
    return () => {
      document.body.classList.remove('pre');
      document.body.style.overflow = '';
      start();
    };
  }, [isActive]);

  const release = () => {
    holdingRef.current = false;
  };

  useEffect(() => {
    if (!isActive) return;
    const handlePointerUp = () => release();
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [isActive]);

  const endIntro = async (skip = false) => {
    if (doneRef.current) return;
    doneRef.current = true;
    holdingRef.current = false;

    const calm = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!skip) {
      pRef.current = 1;
      setProg(1);
      setOpened(true);
      await new Promise((r) => setTimeout(r, calm ? 0 : 750));
    }

    try {
      localStorage.setItem('seen', '1');
    } catch (e) {}

    document.body.style.overflow = '';
    document.body.classList.remove('pre');
    start();

    const el = introRef.current;
    if (skip || calm || !el) {
      setHidden(true);
      if (onFinish) onFinish();
      return;
    }

    const t0 = performance.now();
    const mr = Math.hypot(window.innerWidth, window.innerHeight) / 1.6;

    const st = (t) => {
      const k = Math.max(0, Math.min(1, (t - t0) / 1100));
      const rr = (1 - Math.pow(1 - k, 3)) * mr;
      const m = `radial-gradient(circle at 50% 46%, transparent ${rr}px, #000 ${rr + 2}px)`;
      if (el) {
        el.style.maskImage = m;
        el.style.webkitMaskImage = m;
      }
      if (k < 1) {
        requestAnimationFrame(st);
      } else {
        setHidden(true);
        if (onFinish) onFinish();
      }
    };
    requestAnimationFrame(st);
  };

  const tick = (t) => {
    if (doneRef.current) {
      runningRef.current = false;
      return;
    }
    const dt = Math.max(0, Math.min(0.05, (t - lastTimeRef.current) / 1000));
    lastTimeRef.current = t;

    const l = Math.floor(Math.min(pRef.current, 0.75) / 0.15) * 0.15;

    if (holdingRef.current) {
      pRef.current = Math.min(1, pRef.current + dt / 2.3);
    } else {
      // Pins slip back to the last set pin on release
      pRef.current = Math.max(l, pRef.current - dt / 1.6);
    }

    setProg(pRef.current);

    if (pRef.current >= 1) {
      runningRef.current = false;
      endIntro(false);
      return;
    }

    // Keep animating if holding, or if slipping back towards the last set pin
    if (holdingRef.current || pRef.current > l) {
      requestAnimationFrame(tick);
    } else {
      runningRef.current = false;
    }
  };

  const hold = () => {
    holdingRef.current = true;
    if (!runningRef.current && !doneRef.current) {
      runningRef.current = true;
      lastTimeRef.current = performance.now();
      requestAnimationFrame(tick);
    }
  };

  if (hidden) return null;

  return (
    <div id="intro" className="layer" ref={introRef} data-lenis-prevent>
      <div className="intro-theme-bar">
        <div className="tog">
          <button
            type="button"
            data-mode="light"
            aria-pressed={!isDark}
            onClick={(e) => setMode('light', e)}
          >
            Defend &middot; day
          </button>
          <button
            type="button"
            data-mode="dark"
            aria-pressed={isDark}
            onClick={(e) => setMode('dark', e)}
          >
            Attack &middot; night
          </button>
        </div>
      </div>

      <div id="introBox" className={opened ? 'opened-lock' : ''}>
        <svg
          viewBox="0 0 400 400"
          role="img"
          aria-label="A padlock whose pins rise as you hold the button"
        >
          <defs>
            <linearGradient id="steel" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="var(--sa)" />
              <stop offset="0.55" stopColor="var(--sb)" />
              <stop offset="1" stopColor="var(--sc)" />
            </linearGradient>
          </defs>

          {/* Shackle */}
          <path
            className="shackle"
            d="M120 190V120a80 80 0 0 1 160 0V190"
            fill="none"
            stroke="url(#steel)"
            strokeWidth="26"
            strokeLinecap="round"
          />

          {/* Body */}
          <rect
            x="70"
            y="180"
            width="260"
            height="190"
            rx="34"
            fill="url(#steel)"
            stroke="var(--sc)"
            strokeWidth="2"
          />
          <rect
            x="105"
            y="204"
            width="190"
            height="84"
            rx="12"
            fill="var(--surf)"
            stroke="var(--sc)"
          />
          <line
            x1="112"
            x2="288"
            y1="232"
            y2="232"
            stroke="var(--mu)"
            strokeDasharray="4 5"
            opacity="0.7"
          />

          {/* 5 Pins */}
          <g id="pins">
            {[0, 1, 2, 3, 4].map((i) => {
              const f = Math.max(0, Math.min(1, (prog - i * 0.15) / 0.15));
              const isSet = f >= 1;
              return (
                <rect
                  key={i}
                  x={123 + i * 35}
                  y={242}
                  width={22}
                  height={40}
                  rx={5}
                  className={`pn ${isSet ? 'set' : ''}`}
                  fill={isSet ? 'var(--ac)' : 'var(--sb)'}
                  transform={`translate(0, ${-f * 26})`}
                  style={{ transition: 'fill 0.2s' }}
                />
              );
            })}
          </g>

          {/* Keyhole */}
          <circle cx="200" cy="326" r="13" fill="var(--ink)" />
          <path d="M193 332h14l4 22h-22z" fill="var(--ink)" />
        </svg>
      </div>

      <h2>Find the way in.</h2>
      <p style={{ color: 'var(--mu)' }}>Hold the button to pick the lock.</p>

      <button
        type="button"
        className="btn p"
        id="pick"
        onPointerDown={(e) => {
          e.preventDefault();
          hold();
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            hold();
          }
        }}
        onKeyUp={release}
      >
        Hold to pick
      </button>

      <button
        type="button"
        className="flag"
        id="skip"
        onClick={() => endIntro(true)}
      >
        Skip intro
      </button>
    </div>
  );
}
