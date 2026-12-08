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

/**
 * (1) Clicking a building window grows it into the project page over 780ms.
 * Animates transform & opacity only while preloading the target chunk.
 */
export async function runWindowGrow({ rect, onSwap, onRevealReady, preload }) {
  if (prefersReducedMotion() || !rect || rect.width <= 0 || rect.height <= 0) {
    await preload?.().catch(() => {});
    onSwap();
    onRevealReady?.();
    return;
  }

  const vw = Math.max(1, window.innerWidth);
  const vh = Math.max(1, window.innerHeight);
  const fromTransform = `translate3d(${rect.left}px, ${rect.top}px, 0) scale(${rect.width / vw}, ${rect.height / vh})`;
  const fullTransform = 'translate3d(0px, 0px, 0) scale(1, 1)';

  const growEl = makeGrowLayer(fromTransform);
  const preloadPromise = preload ? Promise.resolve(preload()).catch(() => {}) : Promise.resolve();

  try {
    await Promise.all([
      growEl.animate(
        [
          { transform: fromTransform, opacity: 1 },
          { transform: fullTransform, opacity: 1 }
        ],
        { duration: 780, easing: EASE, fill: 'forwards' }
      ).finished,
      preloadPromise
    ]);

    onSwap();
    await nextFrames(2);
    onRevealReady?.();

    await growEl.animate(
      [{ opacity: 1 }, { opacity: 0 }],
      { duration: 280, easing: 'ease-out', fill: 'forwards' }
    ).finished;
  } finally {
    growEl.remove();
  }
}

/**
 * (2) Back shrinks the project page back into the originating window over 700ms.
 * Animates transform & opacity only while preserving home scroll position.
 */
export async function runWindowShrink({ onSwap, getTargetRect, onDone }) {
  if (prefersReducedMotion()) {
    onSwap();
    onDone?.();
    return;
  }

  const fullTransform = 'translate3d(0px, 0px, 0) scale(1, 1)';
  const growEl = makeGrowLayer(fullTransform);

  try {
    onSwap();

    // Wait for React Router route swap + layout commit across separate <Route>s
    let rect = getTargetRect?.();
    for (let i = 0; i < 6 && (!rect || rect.width <= 0 || rect.height <= 0); i++) {
      await new Promise((r) => requestAnimationFrame(r));
      rect = getTargetRect?.();
    }

    const vw = Math.max(1, window.innerWidth);
    const vh = Math.max(1, window.innerHeight);

    if (rect && rect.width > 0 && rect.height > 0) {
      const toTransform = `translate3d(${rect.left}px, ${rect.top}px, 0) scale(${rect.width / vw}, ${rect.height / vh})`;
      await growEl.animate(
        [
          { transform: fullTransform, opacity: 1, offset: 0 },
          { transform: toTransform, opacity: 1, offset: 0.9 },
          { transform: toTransform, opacity: 0, offset: 1 }
        ],
        { duration: 700, easing: EASE, fill: 'forwards' }
      ).finished;
    } else {
      await growEl.animate(
        [{ opacity: 1 }, { opacity: 0 }],
        { duration: 260, easing: 'ease-out', fill: 'forwards' }
      ).finished;
    }
  } finally {
    growEl.remove();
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
