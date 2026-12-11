import React, { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../utils/projectTransitions';

export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer || prefersReducedMotion()) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    const target = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100 };
    let visible = false;
    let rafId = 0;

    const tick = () => {
      rafId = 0;
      ringPos.x += (target.x - ringPos.x) * 0.22;
      ringPos.y += (target.y - ringPos.y) * 0.22;

      ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;

      const dx = Math.abs(target.x - ringPos.x);
      const dy = Math.abs(target.y - ringPos.y);
      if (visible && (dx > 0.35 || dy > 0.35)) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const onMove = (e) => {
      target.x = e.clientX;
      target.y = e.clientY;
      dot.style.transform = `translate3d(${target.x}px, ${target.y}px, 0)`;

      if (!visible) {
        visible = true;
        ringPos.x = target.x;
        ringPos.y = target.y;
        dot.classList.add('on');
        ring.classList.add('on');
      }

      const isInteractive = Boolean(
        e.target?.closest?.('a, button, [role="button"], .win, .note-card, .btn, input, textarea, select')
      );
      ring.classList.toggle('hot', isInteractive);
      dot.classList.toggle('hot', isInteractive);
      schedule();
    };

    const onDown = () => ring.classList.add('down');
    const onUp = () => ring.classList.remove('down');
    const onLeave = () => {
      visible = false;
      dot.classList.remove('on', 'hot');
      ring.classList.remove('on', 'hot', 'down');
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <>
      <div ref={ringRef} className="cc-ring" aria-hidden="true" />
      <div ref={dotRef} className="cc-dot" aria-hidden="true" />
    </>
  );
}
