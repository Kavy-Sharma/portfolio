import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useScroll } from '../context/ScrollContext';
import LockIntro from '../components/LockIntro';
import Header from '../components/Header';
import Hero from '../components/Hero';
import BuildingPrototype from '../components/BuildingPrototype';
import SkillsRadar from '../components/SkillsRadar';
import TraceRoute from '../components/TraceRoute';
import IdBadge from '../components/IdBadge';
import Footer from '../components/Footer';
import RoomModal from '../components/RoomModal';
import ProjectModal from '../components/ProjectModal';
import FloatingPreview from '../components/FloatingPreview';
import Toast from '../components/Toast';

export default function HomePage() {
  const { isDark, setMode } = useTheme();
  const { scrollTo, stop, start, resize } = useScroll();
  const location = useLocation();
  const navigate = useNavigate();

  // Scroll Position Memory for Back Navigation
  const savedYRef = useRef(0);

  // Derive active modal from route pathname (supports direct URLs & browser history)
  const openProjectId = location.pathname.startsWith('/project/')
    ? location.pathname.replace('/project/', '')
    : null;
  const isRoomOpen = location.pathname === '/room';

  // Intro Lock State
  const [showLockIntro, setShowLockIntro] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        // If visiting an inner route directly, don't block with lock intro
        if (window.location.pathname !== '/') {
          return false;
        }
        const seen = localStorage.getItem('seen') === '1';
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        return !seen && !reduced;
      } catch (e) {
        return false;
      }
    }
    return false;
  });

  const [isBusy, setIsBusy] = useState(false);

  // Hover Preview
  const [hoveredWindowId, setHoveredWindowId] = useState(null);

  // Toast
  const [toastMessage, setToastMessage] = useState('');

  // Flags System (3 flags: 'foot', 'roof', 'aegis')
  const [flags, setFlags] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        return (localStorage.getItem('flags') || '').split(',').filter(Boolean);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  // Set history scrollRestoration to manual so browser doesn't overwrite our scroll restoration
  useEffect(() => {
    if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  // Handle route changes and scroll restoration (closing modals, browser Back, etc.)
  const prevPathRef = useRef(location.pathname);
  useEffect(() => {
    const prev = prevPathRef.current;
    const curr = location.pathname;
    prevPathRef.current = curr;

    if (curr === '/') {
      // Returned to home from modal or inner page
      document.body.style.overflow = '';
      const doorBtn = document.getElementById('door');
      if (doorBtn) doorBtn.classList.remove('opened');
      document.querySelectorAll('.cine').forEach((c) => c.classList.remove('on'));
      const homeEl = document.getElementById('home');
      if (homeEl) {
        homeEl.style.transform = '';
        homeEl.style.transformOrigin = '';
      }

      start();
      resize();

      // Handle section scroll target (e.g. from /notes header nav) or restore earlier scroll
      let scrollTargetId = null;
      try {
        scrollTargetId = sessionStorage.getItem('scroll_target');
        if (scrollTargetId) sessionStorage.removeItem('scroll_target');
      } catch (e) {}

      if (scrollTargetId) {
        setTimeout(() => {
          const el = document.getElementById(scrollTargetId);
          if (el) scrollTo(el, { duration: 0.9 });
        }, 100);
      } else if (prev.startsWith('/project/') || prev === '/room') {
        const stored = sessionStorage.getItem('home_scroll_y');
        const targetY = savedYRef.current || (stored ? parseInt(stored, 10) : 0);
        window.scrollTo(0, targetY);
        scrollTo(targetY, { immediate: true, force: true });
      }
    } else if (curr.startsWith('/project/') || curr === '/room') {
      document.body.style.overflow = 'hidden';
      stop();
    }
  }, [location.pathname, scrollTo, start, stop, resize]);

  const showToast = (msg) => {
    setToastMessage(msg);
  };

  const handleTriggerFlag = (flagId) => {
    setFlags((prev) => {
      if (prev.includes(flagId)) {
        showToast(`You already found this flag. (${prev.length} of 3 found)`);
        return prev;
      }
      const next = [...prev, flagId];
      try {
        localStorage.setItem('flags', next.join(','));
      } catch (e) {}

      if (next.length < 3) {
        showToast(
          `Flag ${next.length} of 3 found. Others hide: bottom of the page, the roof at night, and AegisAgent.`
        );
      } else {
        showToast('All 3 flags. The hatch inside the room is unlocked.');
      }
      return next;
    });
  };

  // Open Project Window with reveal transition
  const handleOpenWindow = (id, clickEvent) => {
    setHoveredWindowId(null);
    const currentY = window.scrollY;
    savedYRef.current = currentY;
    try {
      sessionStorage.setItem('home_scroll_y', String(currentY));
    } catch (e) {}

    stop();
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    if (clickEvent && clickEvent.clientX) {
      x = clickEvent.clientX;
      y = clickEvent.clientY;
    } else if (clickEvent && clickEvent.currentTarget && typeof clickEvent.currentTarget.getBoundingClientRect === 'function') {
      const rect = clickEvent.currentTarget.getBoundingClientRect();
      x = rect.left + rect.width / 2;
      y = rect.top + rect.height / 2;
    }

    try {
      sessionStorage.setItem('lastOpenOrigin', JSON.stringify({ x, y }));
    } catch (e) {}

    document.documentElement.style.setProperty('--x', `${x}px`);
    document.documentElement.style.setProperty('--y', `${y}px`);
    document.documentElement.classList.remove('vt-back');

    const calm = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!calm && document.startViewTransition) {
      document.startViewTransition(() => {
        navigate(`/project/${id}`);
      });
    } else {
      navigate(`/project/${id}`);
    }
  };

  // Close Any Open Layer and Return to Exact Earlier Scroll Position (Reverse View Transition)
  const handleCloseModal = (clickEvent) => {
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    try {
      const saved = sessionStorage.getItem('lastOpenOrigin');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
          x = parsed.x;
          y = parsed.y;
        }
      }
    } catch (e) {}

    document.documentElement.style.setProperty('--x', `${x}px`);
    document.documentElement.style.setProperty('--y', `${y}px`);
    document.documentElement.classList.add('vt-back');

    const calm = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!calm && document.startViewTransition) {
      const vt = document.startViewTransition(() => {
        navigate('/');
      });
      vt.finished.finally(() => {
        document.documentElement.classList.remove('vt-back');
      });
    } else {
      document.documentElement.classList.remove('vt-back');
      navigate('/');
    }
  };

  // Next / Prev Project in modal with reveal transition
  const handleNextProject = (nextId, clickEvent) => {
    const calm = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (clickEvent && clickEvent.clientX) {
      document.documentElement.style.setProperty('--x', `${clickEvent.clientX}px`);
      document.documentElement.style.setProperty('--y', `${clickEvent.clientY}px`);
    } else {
      document.documentElement.style.setProperty('--x', `${window.innerWidth / 2}px`);
      document.documentElement.style.setProperty('--y', `${window.innerHeight / 2}px`);
    }

    if (!calm && document.startViewTransition) {
      document.startViewTransition(() => {
        navigate(`/project/${nextId}`);
      });
    } else {
      navigate(`/project/${nextId}`);
    }
  };

  // Cinematic Door Knock & Zoom Entry to Room
  const handleOpenRoom = async () => {
    if (isBusy) return;
    setIsBusy(true);

    const currentY = window.scrollY;
    savedYRef.current = currentY;
    try {
      sessionStorage.setItem('home_scroll_y', String(currentY));
    } catch (e) {}

    const calm = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const doorBtn = document.getElementById('door');
    const homeEl = document.getElementById('home');
    const lightEl = document.getElementById('light');

    if (doorBtn) {
      const r0 = doorBtn.getBoundingClientRect();
      if (r0.top < 0 || r0.bottom > window.innerHeight) {
        const y = window.scrollY + r0.top - window.innerHeight * 0.5;
        scrollTo(y, { duration: 1.1 });
        await new Promise((r) => setTimeout(r, calm ? 0 : 1200));
      }

      doorBtn.classList.add('knock');
      await new Promise((r) => setTimeout(r, calm ? 0 : 1000));
      doorBtn.classList.remove('knock');
      doorBtn.classList.add('opened');
      await new Promise((r) => setTimeout(r, calm ? 0 : 900));

      if (!calm && homeEl && lightEl) {
        document.body.style.overflow = 'hidden';
        stop();
        document.querySelectorAll('.cine').forEach((c) => c.classList.add('on'));
        const r = doorBtn.getBoundingClientRect();
        const h = homeEl.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;

        homeEl.style.transformOrigin = `${cx - h.left}px ${cy - h.top}px`;
        const zoomAnim = homeEl.animate(
          [
            { transform: 'translate(0,0) scale(1)' },
            {
              transform: `translate(${(window.innerWidth / 2 - cx) * 0.8}px, ${(window.innerHeight / 2 - cy) * 0.8}px) scale(2.6)`,
              offset: 0.5
            },
            {
              transform: `translate(${window.innerWidth / 2 - cx}px, ${window.innerHeight / 2 - cy}px) scale(22)`
            }
          ],
          { duration: 2000, easing: 'cubic-bezier(.55,0,.75,.4)', fill: 'forwards' }
        );

        lightEl.animate(
          [{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }],
          { duration: 2000, fill: 'forwards' }
        );

        await new Promise((r) => setTimeout(r, 2050));
        zoomAnim.cancel();
        homeEl.style.transform = '';
        homeEl.style.transformOrigin = '';
      }
    }

    navigate('/room');

    if (!calm && lightEl) {
      lightEl.getAnimations().forEach((a) => a.cancel());
      lightEl.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1100 });
      await new Promise((r) => setTimeout(r, 900));
      document.querySelectorAll('.cine').forEach((c) => c.classList.remove('on'));
    }

    setIsBusy(false);
  };

  // Reset Everything & Lock Building Again
  const handleReset = () => {
    try {
      localStorage.removeItem('seen');
      localStorage.removeItem('flags');
      sessionStorage.removeItem('home_scroll_y');
    } catch (e) {}

    setFlags([]);
    setShowLockIntro(true);
    savedYRef.current = 0;
    scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);
  };

  return (
    <>
      {/* 1. Interactive Lock Intro */}
      <LockIntro
        isActive={showLockIntro}
        onFinish={() => setShowLockIntro(false)}
      />

      {/* 2. Main Page Container */}
      <div id="home" inert={openProjectId || isRoomOpen ? true : undefined}>
        <div className="wrap">
          {/* Header */}
          <Header
            isDark={isDark}
            onToggleTheme={(m, e) => setMode(m, e)}
            onOpenRoom={handleOpenRoom}
            onScrollTo={(targetId) => scrollTo('#' + targetId, { duration: 1.6 })}
          />

          {/* Hero + Building */}
          <Hero onOpenRoom={handleOpenRoom}>
            <BuildingPrototype
              isDark={isDark}
              onOpenWindow={handleOpenWindow}
              onOpenRoom={handleOpenRoom}
              onHoverWindow={(id) => setHoveredWindowId(id)}
              onLeaveWindow={() => setHoveredWindowId(null)}
              onTriggerFlag={handleTriggerFlag}
            />
          </Hero>

          {/* Skills Radar (The Arsenal) */}
          <SkillsRadar onOpenProject={handleOpenWindow} />

          {/* Trace Route (Journey) */}
          <TraceRoute onOpenHop={handleOpenWindow} />

          {/* 3D ID Badge (Who I Am) */}
          <IdBadge />

          {/* Footer */}
          <Footer
            flagsCount={flags.length}
            onTriggerFlag={handleTriggerFlag}
            onReset={handleReset}
          />
        </div>
      </div>

      {/* 3. Floating Preview Card & Cursor Glow */}
      <FloatingPreview hoveredId={hoveredWindowId} isDark={isDark} />

      {/* 4. Cinematic Vignettes for Door Entry */}
      <div id="light" aria-hidden="true" />
      <div className="cine t" aria-hidden="true" />
      <div className="cine b" aria-hidden="true" />

      {/* 5. Project Window Modal (.layer) */}
      <ProjectModal
        projectId={openProjectId}
        isOpen={Boolean(openProjectId)}
        onClose={handleCloseModal}
        onOpenProject={handleNextProject}
        isDark={isDark}
        onToggleTheme={(m, e) => setMode(m, e)}
        onTriggerFlag={handleTriggerFlag}
      />

      {/* 6. Room Modal (.layer.room) */}
      <RoomModal
        isOpen={isRoomOpen}
        onClose={handleCloseModal}
        isDark={isDark}
        onToggleTheme={(m, e) => setMode(m, e)}
        flagsCount={flags.length}
        onToast={showToast}
      />

      {/* 7. Toast Notification */}
      <Toast
        message={toastMessage}
        onDismiss={() => setToastMessage('')}
      />
    </>
  );
}
