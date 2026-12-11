export const PROJECT_FLOOR_META = {
  phish: { floor: 'Floor 4 · BUILD', title: 'PhishSim AI' },
  aegis: { floor: 'Floor 4 · BUILD', title: 'AegisAgent' },
  sent: { floor: 'Floor 4 · BUILD', title: 'SentinelFlow' },
  safe: { floor: 'Floor 4 · BUILD', title: 'SafeLine lab' },
  writeups: { floor: 'Floor 3 · LEARN', title: 'Machine write-ups' },
  ps: { floor: 'Floor 2 · PROVE', title: 'PortSwigger' },
  thm: { floor: 'Floor 2 · PROVE', title: 'TryHackMe' },
  ctf: { floor: 'Floor 2 · PROVE', title: 'CTF + AI cert' },
  td: { floor: 'Floor 1 · WORK', title: 'TechDefence' },
  drdo: { floor: 'Floor 1 · WORK', title: 'DRDO' }
};

export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

const EASE = 'cubic-bezier(0.4, 0, 0.2, 1)';

function nextFrames(count = 2) {
  return new Promise((resolve) => {
    const step = (n) => {
      if (n <= 0) resolve();
      else requestAnimationFrame(() => step(n - 1));
    };
    step(count);
  });
}

function makeGrowLayer(initialTransform) {
  const el = document.createElement('div');
  el.id = 'grow';
  el.setAttribute('aria-hidden', 'true');
  el.style.transform = initialTransform;
  el.style.opacity = '1';
  document.body.appendChild(el);
  return el;
}

function makeGrowBorder(rect) {
  const border = document.createElement('div');
  border.className = 'grow-border';
  border.setAttribute('aria-hidden', 'true');
  border.style.left = `${rect.left}px`;
  border.style.top = `${rect.top}px`;
  border.style.width = `${rect.width}px`;
  border.style.height = `${rect.height}px`;
  border.style.borderRadius = '10px';
  document.body.appendChild(border);
  return border;
}

function computeBoxTransform(rect, vw, vh) {
  const s = Math.max(0.08, Math.max(rect.width / vw, rect.height / vh));
  const scaledW = vw * s;
  const scaledH = vh * s;
  const tx = rect.left + rect.width / 2 - scaledW / 2;
  const ty = rect.top + rect.height / 2 - scaledH / 2;

  const clipLeft = Math.max(0, (rect.left - tx) / s);
  const clipRight = Math.max(0, (tx + scaledW - (rect.left + rect.width)) / s);
  const clipTop = Math.max(0, (rect.top - ty) / s);
  const clipBottom = Math.max(0, (ty + scaledH - (rect.top + rect.height)) / s);
  const roundPx = Math.round(10 / s);

  return {
    transform: `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${s.toFixed(4)})`,
    clipPath: `inset(${clipTop.toFixed(1)}px ${clipRight.toFixed(1)}px ${clipBottom.toFixed(1)}px ${clipLeft.toFixed(1)}px round ${roundPx}px)`
  };
}

/**
 * (1) Clicking a building window spreads the real incoming page out of the clicked box
 * with a glowing border over 760ms.
 */
export async function runWindowGrow({ rect, onSwap, onRevealReady, preload, getTargetEl }) {
  if (prefersReducedMotion() || !rect || rect.width <= 0 || rect.height <= 0) {
    await preload?.().catch(() => {});
    onSwap();
    onRevealReady?.();
    return;
  }

  await preload?.().catch(() => {});

  const vw = Math.max(1, window.innerWidth);
  const vh = Math.max(1, window.innerHeight);
  const fromBox = computeBoxTransform(rect, vw, vh);
  const fullClip = 'inset(0px 0px 0px 0px round 0px)';
  const fullTransform = 'translate3d(0px, 0px, 0) scale(1)';

  onSwap();

  let targetEl = getTargetEl?.() || document.getElementById('page') || document.querySelector('.notes-page-wrap');
  for (let i = 0; i < 6 && !targetEl; i++) {
    await nextFrames(1);
    targetEl = getTargetEl?.() || document.getElementById('page') || document.querySelector('.notes-page-wrap');
  }

  if (!targetEl) {
    onRevealReady?.();
    return;
  }

  const prevInline = {
    position: targetEl.style.position,
    inset: targetEl.style.inset,
    zIndex: targetEl.style.zIndex,
    overflow: targetEl.style.overflow,
    background: targetEl.style.background,
    transformOrigin: targetEl.style.transformOrigin,
    willChange: targetEl.style.willChange
  };

  targetEl.style.position = 'fixed';
  targetEl.style.inset = '0';
  targetEl.style.zIndex = '40';
  targetEl.style.overflow = 'hidden';
  targetEl.style.background = 'var(--bg)';
  targetEl.style.transformOrigin = 'top left';
  targetEl.style.willChange = 'transform, clip-path, opacity';

  // Wait 2 frames so React/browser finishes layout before starting the GPU spread
  await nextFrames(2);
  onRevealReady?.();

  const borderEl = makeGrowBorder(rect);
  const duration = 760;

  try {
    const contentAnim = targetEl.animate(
      [
        { transform: fromBox.transform, clipPath: fromBox.clipPath, opacity: 0.35, offset: 0 },
        { transform: fromBox.transform, clipPath: fromBox.clipPath, opacity: 1, offset: 0.12 },
        { transform: fullTransform, clipPath: fullClip, opacity: 1, offset: 1 }
      ],
      { duration, easing: EASE }
    );

    const borderAnim = borderEl.animate(
      [
        {
          left: `${rect.left}px`,
          top: `${rect.top}px`,
          width: `${rect.width}px`,
          height: `${rect.height}px`,
          borderRadius: '10px',
          opacity: 0.95,
          offset: 0
        },
        {
          left: '0px',
          top: '0px',
          width: `${vw}px`,
          height: `${vh}px`,
          borderRadius: '0px',
          opacity: 0.9,
          offset: 0.82
        },
        {
          left: '0px',
          top: '0px',
          width: `${vw}px`,
          height: `${vh}px`,
          borderRadius: '0px',
          opacity: 0,
          offset: 1
        }
      ],
      { duration, easing: EASE, fill: 'forwards' }
    );

    await Promise.all([
      contentAnim.finished.catch(() => {}),
      borderAnim.finished.catch(() => {})
    ]);
  } finally {
    borderEl.remove();
    if (targetEl && targetEl.isConnected) {
      targetEl.style.position = prevInline.position;
      targetEl.style.inset = prevInline.inset;
      targetEl.style.zIndex = prevInline.zIndex;
      targetEl.style.overflow = prevInline.overflow;
      targetEl.style.background = prevInline.background;
      targetEl.style.transformOrigin = prevInline.transformOrigin;
      targetEl.style.willChange = prevInline.willChange;
    }
  }
}

/**
 * (2) Back shrinks a live visual clone of the current page back into the originating
 * building window with a glowing border over 680ms.
 */
export async function runWindowShrink({ onSwap, getTargetRect, onDone }) {
  if (prefersReducedMotion()) {
    onSwap();
    onDone?.();
    return;
  }

  const vw = Math.max(1, window.innerWidth);
  const vh = Math.max(1, window.innerHeight);
  const sourceEl = document.getElementById('page');

  let cloneEl = null;
  if (sourceEl) {
    const savedScrollTop = sourceEl.scrollTop;
    cloneEl = sourceEl.cloneNode(true);
    cloneEl.removeAttribute('id');
    cloneEl.className = 'layer grow-clone';
    cloneEl.setAttribute('aria-hidden', 'true');
    cloneEl.style.position = 'fixed';
    cloneEl.style.inset = '0';
    cloneEl.style.zIndex = '40';
    cloneEl.style.overflow = 'hidden';
    cloneEl.style.background = 'var(--bg)';
    cloneEl.style.pointerEvents = 'none';
    cloneEl.style.transformOrigin = 'top left';
    cloneEl.style.willChange = 'transform, clip-path, opacity';
    document.body.appendChild(cloneEl);
    if (savedScrollTop > 0) {
      cloneEl.scrollTop = savedScrollTop;
    }
  } else {
    cloneEl = makeGrowLayer('translate3d(0px, 0px, 0) scale(1, 1)');
  }

  const borderEl = makeGrowBorder({ left: 0, top: 0, width: vw, height: vh });

  try {
    onSwap();

    let rect = getTargetRect?.();
    for (let i = 0; i < 6 && (!rect || rect.width <= 0 || rect.height <= 0); i++) {
      await nextFrames(1);
      rect = getTargetRect?.();
    }

    const fullClip = 'inset(0px 0px 0px 0px round 0px)';
    const fullTransform = 'translate3d(0px, 0px, 0) scale(1)';

    if (rect && rect.width > 0 && rect.height > 0) {
      const toBox = computeBoxTransform(rect, vw, vh);
      const duration = 680;

      const contentAnim = cloneEl.animate(
        [
          { transform: fullTransform, clipPath: fullClip, opacity: 1, offset: 0 },
          { transform: toBox.transform, clipPath: toBox.clipPath, opacity: 0.92, offset: 0.88 },
          { transform: toBox.transform, clipPath: toBox.clipPath, opacity: 0, offset: 1 }
        ],
        { duration, easing: EASE, fill: 'forwards' }
      );

      const borderAnim = borderEl.animate(
        [
          {
            left: '0px',
            top: '0px',
            width: `${vw}px`,
            height: `${vh}px`,
            borderRadius: '0px',
            opacity: 0.9,
            offset: 0
          },
          {
            left: `${rect.left}px`,
            top: `${rect.top}px`,
            width: `${rect.width}px`,
            height: `${rect.height}px`,
            borderRadius: '10px',
            opacity: 0.95,
            offset: 0.88
          },
          {
            left: `${rect.left}px`,
            top: `${rect.top}px`,
            width: `${rect.width}px`,
            height: `${rect.height}px`,
            borderRadius: '10px',
            opacity: 0,
            offset: 1
          }
        ],
        { duration, easing: EASE, fill: 'forwards' }
      );

      await Promise.all([
        contentAnim.finished.catch(() => {}),
        borderAnim.finished.catch(() => {})
      ]);
    } else {
      await Promise.all([
        cloneEl.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, easing: 'ease-out', fill: 'forwards' }).finished.catch(() => {}),
        borderEl.animate([{ opacity: 0.8 }, { opacity: 0 }], { duration: 280, easing: 'ease-out', fill: 'forwards' }).finished.catch(() => {})
      ]);
    }
  } finally {
    cloneEl.remove();
    borderEl.remove();
    onDone?.();
  }
}

/**
 * (3) Prev / Next lift-door transition: close -> floor badge -> open.
 * Uses transform & opacity only; skips under prefers-reduced-motion.
 */
export async function runLiftDoors({
  floor,
  title,
  onSwap,
  onRevealReady,
  preload,
  closeMs = 560,
  holdMs = 680,
  openMs = 560
}) {
  if (prefersReducedMotion()) {
    await preload?.().catch(() => {});
    onSwap();
    onRevealReady?.();
    return;
  }

  const preloadPromise = preload ? Promise.resolve(preload()).catch(() => {}) : Promise.resolve();

  const overlay = document.createElement('div');
  overlay.className = 'lift-overlay';
  overlay.setAttribute('aria-hidden', 'true');

  const leftDoor = document.createElement('div');
  leftDoor.className = 'lift-door lift-door--left';
  leftDoor.style.transform = 'translate3d(-100%, 0, 0)';

  const rightDoor = document.createElement('div');
  rightDoor.className = 'lift-door lift-door--right';
  rightDoor.style.transform = 'translate3d(100%, 0, 0)';

  const badge = document.createElement('div');
  badge.className = 'lift-badge';
  badge.style.opacity = '0';
  badge.style.transform = 'translate3d(-50%, calc(-50% + 10px), 0)';

  const floorEl = document.createElement('span');
  floorEl.className = 'lift-badge-floor';
  floorEl.textContent = floor || '';

  const titleEl = document.createElement('span');
  titleEl.className = 'lift-badge-title';
  titleEl.textContent = title || '';

  badge.append(floorEl, titleEl);
  overlay.append(leftDoor, rightDoor, badge);
  document.body.appendChild(overlay);

  try {
    // 1. Doors close
    const closeLeft = leftDoor.animate(
      [{ transform: 'translate3d(-100%, 0, 0)' }, { transform: 'translate3d(0%, 0, 0)' }],
      { duration: closeMs, easing: EASE, fill: 'forwards' }
    ).finished;
    const closeRight = rightDoor.animate(
      [{ transform: 'translate3d(100%, 0, 0)' }, { transform: 'translate3d(0%, 0, 0)' }],
      { duration: closeMs, easing: EASE, fill: 'forwards' }
    ).finished;
    await Promise.all([closeLeft, closeRight]);

    // 2. Wait for chunk preload while badge holds, then swap behind closed doors
    const badgeAnim = badge.animate(
      [
        { opacity: 0, transform: 'translate3d(-50%, calc(-50% + 10px), 0)', offset: 0 },
        { opacity: 1, transform: 'translate3d(-50%, -50%, 0)', offset: 0.18 },
        { opacity: 1, transform: 'translate3d(-50%, -50%, 0)', offset: 0.82 },
        { opacity: 0, transform: 'translate3d(-50%, calc(-50% - 6px), 0)', offset: 1 }
      ],
      { duration: holdMs, easing: 'ease', fill: 'forwards' }
    ).finished;

    await Promise.all([badgeAnim, preloadPromise]);
    onSwap();
    await nextFrames(2);

    // 3. Doors open and reveal incoming project content
    onRevealReady?.();
    const openLeft = leftDoor.animate(
      [{ transform: 'translate3d(0%, 0, 0)' }, { transform: 'translate3d(-100%, 0, 0)' }],
      { duration: openMs, easing: EASE, fill: 'forwards' }
    ).finished;
    const openRight = rightDoor.animate(
      [{ transform: 'translate3d(0%, 0, 0)' }, { transform: 'translate3d(100%, 0, 0)' }],
      { duration: openMs, easing: EASE, fill: 'forwards' }
    ).finished;
    await Promise.all([openLeft, openRight]);
  } finally {
    overlay.remove();
  }
}

/**
 * (4) Shared scroll reveal + 120ms stagger helper (900ms, 48px, transform/opacity only).
 * Supports both window-scrolled pages (rootEl = null) and container-scrolled modals (rootEl = #page).
 */
export function setupScrollReveals({
  rootEl = null,
  selector = '.sr-sec',
  ready = true,
  onlyBelowFold = false
} = {}) {
  const scope = rootEl || document;
  const blocks = Array.from(scope.querySelectorAll(selector));
  if (!blocks.length) return () => {};

  if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
    blocks.forEach((el) => {
      el.classList.remove('sr-wait');
      el.style.removeProperty('--sr-base');
    });
    return () => {};
  }

  const getCutoff = () => {
    if (rootEl) {
      const rr = rootEl.getBoundingClientRect();
      return rr.bottom - 16;
    }
    return (window.innerHeight || 800) * 0.92;
  };

  const cutoff = getCutoff();
  let visibleIdx = 0;
  const toObserve = [];

  blocks.forEach((el) => {
    el.classList.add('sr-sec');
    el.style.removeProperty('--sr-base');
    const r = el.getBoundingClientRect();
    const inView = r.top < cutoff;

    if (onlyBelowFold && inView) {
      el.classList.remove('sr-wait');
      return;
    }

    el.classList.add('sr-wait');
    if (inView) {
      el.style.setProperty('--sr-base', `${Math.min(visibleIdx, 4) * 120}ms`);
      visibleIdx++;
    } else {
      toObserve.push(el);
    }
  });

  if (!ready) {
    return () => {};
  }

  let rafId1 = 0;
  let rafId2 = 0;
  rafId1 = requestAnimationFrame(() => {
    rafId2 = requestAnimationFrame(() => {
      blocks.forEach((el) => {
        if (!toObserve.includes(el)) {
          el.classList.remove('sr-wait');
        }
      });
    });
  });

  const revealEl = (el) => {
    if (!el.classList.contains('sr-wait')) return;
    el.style.removeProperty('--sr-base');
    el.classList.remove('sr-wait');
  };

  const scrollTarget = rootEl || window;
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          revealEl(entry.target);
          io.unobserve(entry.target);
        }
      });
    },
    {
      root: rootEl,
      threshold: 0.02,
      rootMargin: '0px 0px -8% 0px'
    }
  );

  let scrollRaf = 0;
  const revealByPosition = () => {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = 0;
      const curCutoff = getCutoff();
      toObserve.forEach((el) => {
        if (!el.classList.contains('sr-wait')) return;
        if (el.getBoundingClientRect().top < curCutoff) {
          revealEl(el);
          io.unobserve(el);
        }
      });
    });
  };

  toObserve.forEach((el) => io.observe(el));
  scrollTarget.addEventListener('scroll', revealByPosition, { passive: true });

  return () => {
    cancelAnimationFrame(rafId1);
    cancelAnimationFrame(rafId2);
    if (scrollRaf) cancelAnimationFrame(scrollRaf);
    scrollTarget.removeEventListener('scroll', revealByPosition);
    io.disconnect();
  };
}
