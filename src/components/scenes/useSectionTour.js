import { useState, useEffect, useRef, useCallback } from 'react';

const TOP_OFFSET = 56;

/**
 * Smooth continuous scroll-tour controller for pinned scenes.
 * Glides steadily from the current position (or start if at the end) through `endProgress`
 * so every gate, exhibit, or stage AND the final outro are reached smoothly.
 * Stops immediately if the user scrolls manually, presses navigation keys, or clicks Pause/Skip.
 */
export default function useSectionTour({
  wrapRef,
  durationMs = 13000,
  endProgress = 0.98
}) {
  const [playing, setPlaying] = useState(false);
  const rafRef = useRef(0);

  const stopTour = useCallback(() => {
    setPlaying(false);
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  const toggleTour = useCallback(() => {
    if (playing) {
      stopTour();
      return;
    }
    setPlaying(true);
  }, [playing, stopTour]);

  useEffect(() => {
    if (!playing) return undefined;
    const wrap = wrapRef?.current;
    if (!wrap) {
      setPlaying(false);
      return undefined;
    }

    const sh = window.innerHeight - TOP_OFFSET;
    const span = Math.max(1, wrap.offsetHeight - sh);
    const wrapTopDoc = wrap.getBoundingClientRect().top + window.scrollY;
    const startBaseY = wrapTopDoc - TOP_OFFSET + 4;
    const endY = startBaseY + span * endProgress;

    const currentY = window.scrollY;
    const currentProgress = (currentY - startBaseY) / span;
    const fromY =
      currentProgress >= endProgress - 0.04 || currentProgress < 0
        ? startBaseY
        : currentY;

    const remainingRatio = Math.max(0.15, (endY - fromY) / Math.max(1, endY - startBaseY));
    const totalDur = Math.max(2500, durationMs * remainingRatio);
    const startTime = performance.now();

    const step = (now) => {
      const t = Math.min(1, (now - startTime) / totalDur);
      // Gentle ease-in at start and ease-out at outro, steady linear glide in the middle
      const eased =
        t < 0.08
          ? (t / 0.08) * (t / 0.08) * 0.04
          : t > 0.92
          ? 0.96 + (1 - Math.pow(1 - (t - 0.92) / 0.08, 2)) * 0.04
          : 0.04 + ((t - 0.08) / 0.84) * 0.92;

      const nextY = fromY + (endY - fromY) * eased;
      if (window.lenis) {
        window.lenis.scrollTo(nextY, { immediate: true, force: true });
      } else {
        window.scrollTo(0, nextY);
      }

      if (t >= 1) {
        rafRef.current = 0;
        setPlaying(false);
        return;
      }
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);

    const onUserInterrupt = (e) => {
      if (e.type === 'keydown') {
        const keys = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '];
        if (!keys.includes(e.key)) return;
      }
      stopTour();
    };

    window.addEventListener('wheel', onUserInterrupt, { passive: true });
    window.addEventListener('touchstart', onUserInterrupt, { passive: true });
    window.addEventListener('keydown', onUserInterrupt);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      window.removeEventListener('wheel', onUserInterrupt);
      window.removeEventListener('touchstart', onUserInterrupt);
      window.removeEventListener('keydown', onUserInterrupt);
    };
  }, [playing, wrapRef, durationMs, endProgress, stopTour]);

  return { playing, toggleTour, stopTour };
}
