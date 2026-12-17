import React, { useState, useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useScroll } from '../context/ScrollContext';
import { navigateWithReveal } from '../utils/transitionNavigate';
import {
  PROJECT_FLOOR_META,
  prefersReducedMotion,
  runWindowGrow,
  runWindowShrink,
  runLiftDoors,
  setupScrollReveals
} from '../utils/projectTransitions';
import LockIntro from '../components/LockIntro';
import Header from '../components/Header';
import Hero from '../components/Hero';
import BuildingPrototype from '../components/BuildingPrototype';
import SkillsRadar from '../components/SkillsRadar';
import AegisTunnelSection from '../components/scenes/AegisTunnelSection';
import CaseFileSection from '../components/scenes/CaseFileSection';
import PhishPondSection from '../components/scenes/PhishPondSection';
import ChapterMap from '../components/ChapterMap';
import IdBadge from '../components/IdBadge';
import Footer from '../components/Footer';
import RoomModal from '../components/RoomModal';
import ProjectModal, { preloadProjectStory } from '../components/ProjectModal';
import FloatingPreview from '../components/FloatingPreview';
import Toast from '../components/Toast';

export default function HomePage() {
  const { isDark, setMode } = useTheme();
  const { scrollTo, stop, start, resize } = useScroll();
  const location = useLocation();
  const navigate = useNavigate();

  // Scroll Position Memory for Back Navigation
  const savedYRef = useRef(0);
  const fromElRef = useRef(null);
  const fromIdRef = useRef(null);
  const openedByKeyboardRef = useRef(false);
  const transBusyRef = useRef(false);
  const [pageRevealReady, setPageRevealReady] = useState(true);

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

  // Set history scrollRestoration to manual so browser doesn't overwrite our scroll restoration
  useEffect(() => {
    if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  // Scroll reveals on home sections (900ms, 48px, transform/opacity only, skip for reduced motion)
  useEffect(() => {
    return setupScrollReveals({
      rootEl: null,
      selector: '#home .sr-sec',
      ready: true,
      onlyBelowFold: true
    });
  }, []);

  // Ensure HomePage never leaves document scroll locked when unmounting to another route
  useEffect(() => {
    return () => {
      document.body.style.overflow = '';
      document.body.classList.remove('pre');
      document.querySelectorAll('.cine').forEach((c) => c.classList.remove('on'));
      start();
    };
  }, [start]);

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
      let restoreFromNotesY = null;
      try {
        scrollTargetId = sessionStorage.getItem('scroll_target');
        if (scrollTargetId) sessionStorage.removeItem('scroll_target');
        const notesY = sessionStorage.getItem('restore_home_scroll');
        if (notesY !== null) {
          restoreFromNotesY = parseInt(notesY, 10) || 0;
          sessionStorage.removeItem('restore_home_scroll');
        }
      } catch (e) {}

      if (scrollTargetId) {
        setTimeout(() => {
          const el = document.getElementById(scrollTargetId);
          if (el) scrollTo(el, { duration: 0.9 });
        }, 100);
      } else if (restoreFromNotesY !== null) {
        window.scrollTo(0, restoreFromNotesY);
        scrollTo(restoreFromNotesY, { immediate: true, force: true });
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

  // (1) Clicking any window or TraceRoute/Arsenal tile grows it over 1000ms cubic-bezier(.6,0,.2,1)
  const handleOpenWindow = async (id, clickEvent) => {
    setHoveredWindowId(null);
    const currentY = window.scrollY;
    savedYRef.current = currentY;
    try {
      sessionStorage.setItem('home_scroll_y', String(currentY));
    } catch (e) {}

    if (transBusyRef.current) return;
    transBusyRef.current = true;

    const clickedEl =
      clickEvent?.currentTarget && clickEvent.currentTarget.isConnected
        ? clickEvent.currentTarget
        : null;
    const buildingWinEl = document.querySelector(`#home .win[data-open="${id}"]`);
    // Use the actual clicked tile (.win, TraceRoute .hop, SkillsRadar .btn) unless a floor .num button was clicked
    const originEl =
      clickedEl && !clickedEl.classList?.contains('num')
        ? clickedEl
        : buildingWinEl || clickedEl;

    fromElRef.current = originEl || null;
    fromIdRef.current = id;
    openedByKeyboardRef.current = Boolean(clickEvent && clickEvent.detail === 0);

    let rect = originEl?.getBoundingClientRect?.() || null;
    if (!rect || rect.width <= 0 || rect.height <= 0) {
      const cx = clickEvent?.clientX || window.innerWidth / 2;
      const cy = clickEvent?.clientY || window.innerHeight / 2;
      rect = { left: cx - 80, top: cy - 40, width: 160, height: 80 };
    }

    // Floor 3 Vulnerability Table opens /notes directly with the same window-grow transition
    if (id === 'notes') {
      try {
        sessionStorage.setItem(
          'vt_origin_home',
          JSON.stringify({ selector: '#home .win[data-open="notes"]', scrollY: currentY })
        );
      } catch (e) {}

      try {
        await runWindowGrow({
          rect,
          onSwap: () => {
            flushSync(() => {
              navigate('/notes');
            });
            window.scrollTo(0, 0);
            if (window.lenis) {
              window.lenis.scrollTo(0, { immediate: true, force: true });
            }
          }
        });
      } finally {
        transBusyRef.current = false;
      }
      return;
    }

    stop();

    try {
      await runWindowGrow({
        rect,
        preload: () => preloadProjectStory(id),
        onSwap: () => {
          flushSync(() => {
            setPageRevealReady(false);
            navigate(`/project/${id}`);
          });
        },
        onRevealReady: () => {
          requestAnimationFrame(() => {
            setPageRevealReady(true);
          });
        }
      });
    } finally {
      transBusyRef.current = false;
    }
  };

  // (2) Back shrinks into the same window over 800ms and keeps scroll position
  const handleCloseModal = async () => {
    if (isRoomOpen) {
      const targetY =
        savedYRef.current ||
        (() => {
          try {
            return parseInt(sessionStorage.getItem('home_scroll_y') || '0', 10) || 0;
          } catch (e) {
            return 0;
          }
        })();

      let x = window.innerWidth / 2;
      let y = window.innerHeight / 2;
      try {
        const doorRect = document.getElementById('door')?.getBoundingClientRect();
        if (doorRect && doorRect.width > 0) {
          x = doorRect.left + doorRect.width / 2;
          y = doorRect.top + doorRect.height / 2;
        }
      } catch (e) {}

      document.documentElement.style.setProperty('--x', `${x}px`);
      document.documentElement.style.setProperty('--y', `${y}px`);
      document.documentElement.classList.add('vt-back');

      const restoreHome = () => {
        flushSync(() => {
          navigate('/');
        });
        document.body.style.overflow = '';
        start();
        resize();
        window.scrollTo(0, targetY);
        scrollTo(targetY, { immediate: true, force: true });
      };

      if (!prefersReducedMotion() && document.startViewTransition) {
        const vt = document.startViewTransition(restoreHome);
        vt.finished.finally(() => {
          document.documentElement.classList.remove('vt-back');
        });
      } else {
        document.documentElement.classList.remove('vt-back');
        restoreHome();
      }
      return;
    }

    if (transBusyRef.current) return;
    transBusyRef.current = true;

    const targetY =
      savedYRef.current ||
      (() => {
        try {
          return parseInt(sessionStorage.getItem('home_scroll_y') || '0', 10) || 0;
        } catch (e) {
          return 0;
        }
      })();

    const targetId = fromIdRef.current || openProjectId;
    let focusTarget = null;

    try {
      await runWindowShrink({
        onSwap: () => {
          flushSync(() => {
            navigate('/');
          });
          document.body.style.overflow = '';
          start();
          resize();
          window.scrollTo(0, targetY);
          scrollTo(targetY, { immediate: true, force: true });
        },
        getTargetRect: () => {
          const el =
            fromElRef.current && fromElRef.current.isConnected
              ? fromElRef.current
              : document.querySelector(`#home .win[data-open="${targetId}"]`);
          focusTarget = el || null;
          if (!el) return null;
          const r = el.getBoundingClientRect();
          if (r.width <= 0 || r.height <= 0) return null;
          return r;
        },
        onDone: () => {
          window.scrollTo(0, targetY);
          scrollTo(targetY, { immediate: true, force: true });
          if (openedByKeyboardRef.current) {
            focusTarget?.focus({ preventScroll: true });
          } else if (document.activeElement && document.activeElement !== document.body) {
            document.activeElement.blur?.();
          }
          setPageRevealReady(true);
        }
      });
    } finally {
      transBusyRef.current = false;
    }
  };

  // (3) Prev / Next use lift doors closing, floor name, opening (1300ms total)
  const handleNextProject = async (nextId) => {
    if (transBusyRef.current) return;
    transBusyRef.current = true;

    const meta = PROJECT_FLOOR_META[nextId] || { floor: 'FLOOR', title: nextId };

    try {
      await runLiftDoors({
        floor: meta.floor,
        title: meta.title,
        preload: () => preloadProjectStory(nextId),
        onSwap: () => {
          flushSync(() => {
            setPageRevealReady(false);
            navigate(`/project/${nextId}`);
          });
          const modalPage = document.getElementById('page');
          if (modalPage) modalPage.scrollTop = 0;
        },
        onRevealReady: () => {
          requestAnimationFrame(() => {
            setPageRevealReady(true);
          });
        }
      });
    } finally {
      transBusyRef.current = false;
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
      await new Promise((r) => setTimeout(r, calm ? 0 : 950));

      if (!calm && homeEl && lightEl) {
        document.body.style.overflow = 'hidden';
        stop();
        document.querySelectorAll('.cine').forEach((c) => c.classList.add('on'));
        const r = doorBtn.getBoundingClientRect();
        const h = homeEl.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;

        // Hide below-the-fold sections during door zoom so GPU only composites Hero + Building
        const hiddenBelow = Array.from(
          homeEl.querySelectorAll('.wrap > section, .wrap > .alt, .wrap > footer')
        );
        hiddenBelow.forEach((el) => {
          el.style.visibility = 'hidden';
        });

        homeEl.style.willChange = 'transform';
        homeEl.style.transformOrigin = `${cx - h.left}px ${cy - h.top}px`;
        const zoomAnim = homeEl.animate(
          [
            { transform: 'translate3d(0,0,0) scale(1)' },
            {
              transform: `translate3d(${(window.innerWidth / 2 - cx) * 0.72}px, ${(window.innerHeight / 2 - cy) * 0.72}px, 0) scale(2.1)`,
              offset: 0.45
            },
            {
              transform: `translate3d(${window.innerWidth / 2 - cx}px, ${window.innerHeight / 2 - cy}px, 0) scale(5.5)`
            }
          ],
          { duration: 2200, easing: 'cubic-bezier(0.38, 0.05, 0.2, 1)', fill: 'forwards' }
        );

        const lightAnim = lightEl.animate(
          [{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1, offset: 0.75 }, { opacity: 1 }],
          { duration: 2200, easing: 'ease-in-out', fill: 'forwards' }
        );

        await Promise.all([
          zoomAnim.finished.catch(() => {}),
          lightAnim.finished.catch(() => {})
        ]);

        // Hold #light solid at opacity 1 while swapping to /room and letting RoomModal commit
        lightEl.style.opacity = '1';
        lightEl.getAnimations().forEach((a) => a.cancel());
        flushSync(() => {
          navigate('/room');
        });
        zoomAnim.cancel();
        homeEl.style.transform = '';
        homeEl.style.transformOrigin = '';
        homeEl.style.willChange = '';
        hiddenBelow.forEach((el) => {
          el.style.visibility = '';
        });
        doorBtn.classList.remove('opened');
        await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
      } else {
        flushSync(() => {
          navigate('/room');
        });
      }
    } else {
      flushSync(() => {
        navigate('/room');
      });
    }

    if (!calm && lightEl) {
      const fadeOut = lightEl.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 1050,
        easing: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
        fill: 'forwards'
      });
      await fadeOut.finished.catch(() => {});
      lightEl.style.opacity = '';
      fadeOut.cancel();
      document.querySelectorAll('.cine').forEach((c) => c.classList.remove('on'));
    }

    setIsBusy(false);
  };

  // Reset Everything & Lock Building Again
  const handleReset = () => {
    try {
      localStorage.removeItem('seen');
      sessionStorage.removeItem('home_scroll_y');
    } catch (e) {}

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
        <ChapterMap onScrollTo={(targetId) => scrollTo('#' + targetId, { duration: 1.35 })} />
        <div className="wrap">
          {/* Header */}
          <Header
            isDark={isDark}
            onToggleTheme={(m, e) => setMode(m, e)}
            onOpenRoom={handleOpenRoom}
            onScrollTo={(targetId) => scrollTo('#' + targetId, { duration: 1.6 })}
          />

          {/* Hero + Building */}
          <Hero onOpenRoom={handleOpenRoom} demoteHeading={Boolean(openProjectId || isRoomOpen)}>
            <BuildingPrototype
              isDark={isDark}
              unlocked={!showLockIntro}
              onOpenWindow={handleOpenWindow}
              onOpenRoom={handleOpenRoom}
              onHoverWindow={(id) => {
                setHoveredWindowId(id);
                if (id && id !== 'notes') preloadProjectStory(id);
              }}
              onLeaveWindow={() => setHoveredWindowId(null)}
            />
          </Hero>

          {/* Skills Radar (The Arsenal) */}
          <SkillsRadar onOpenProject={handleOpenWindow} />
        </div>

        {/* AegisAgent Nine-Gate Tunnel */}
        <AegisTunnelSection />

        {/* Case File (Journey) */}
        <CaseFileSection />

        {/* PhishSim Pond */}
        <PhishPondSection onOpenProject={handleOpenWindow} />

        <div className="wrap">
          {/* 3D ID Badge (Who I Am) */}
          <IdBadge />

          {/* Footer */}
          <Footer onReset={handleReset} />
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
        revealReady={pageRevealReady}
        onClose={handleCloseModal}
        onOpenProject={handleNextProject}
        isDark={isDark}
        onToggleTheme={(m, e) => setMode(m, e)}
      />

      {/* 6. Room Modal (.layer.room) */}
      <RoomModal
        isOpen={isRoomOpen}
        onClose={handleCloseModal}
        isDark={isDark}
        onToggleTheme={(m, e) => setMode(m, e)}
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
