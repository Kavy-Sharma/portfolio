import React, { createContext, useContext, useEffect, useRef } from 'react';
import Lenis from 'lenis';

const ScrollContext = createContext(null);

export function ScrollProvider({ children }) {
  const lenisRef = useRef(null);
  const stoppedRef = useRef(false);

  useEffect(() => {
    const calm = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm) return;

    const lenis = new Lenis({
      lerp: 0.075,
      wheelMultiplier: 0.95,
      smoothWheel: true,
    });

    lenisRef.current = lenis;
    if (stoppedRef.current) {
      lenis.stop();
    }
    if (typeof window !== 'undefined') {
      window.lenis = lenis;
    }

    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
      if (typeof window !== 'undefined' && window.lenis === lenis) {
        delete window.lenis;
      }
    };
  }, []);

  const scrollTo = (target, options = {}) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, options);
    } else if (typeof window !== 'undefined') {
      if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: options.immediate ? 'auto' : 'smooth' });
      } else if (typeof target === 'string') {
        const el = document.querySelector(target);
        if (el) el.scrollIntoView({ behavior: options.immediate ? 'auto' : 'smooth' });
      } else if (target instanceof HTMLElement) {
        target.scrollIntoView({ behavior: options.immediate ? 'auto' : 'smooth' });
      }
    }
  };

  const stop = () => {
    stoppedRef.current = true;
    lenisRef.current?.stop();
  };

  const start = () => {
    stoppedRef.current = false;
    lenisRef.current?.start();
  };

  const resize = () => {
    lenisRef.current?.resize();
  };

  return (
    <ScrollContext.Provider value={{ lenis: lenisRef.current, scrollTo, stop, start, resize }}>
      {children}
    </ScrollContext.Provider>
  );
}

export function useScroll() {
  return useContext(ScrollContext) || {
    lenis: null,
    scrollTo: (t, opt) => {
      if (typeof window === 'undefined') return;
      if (typeof t === 'number') window.scrollTo({ top: t, behavior: opt?.immediate ? 'auto' : 'smooth' });
      else if (typeof t === 'string') document.querySelector(t)?.scrollIntoView({ behavior: opt?.immediate ? 'auto' : 'smooth' });
      else if (t instanceof HTMLElement) t.scrollIntoView({ behavior: opt?.immediate ? 'auto' : 'smooth' });
    },
    stop: () => {},
    start: () => {},
    resize: () => {},
  };
}
