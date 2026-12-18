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

const EASE = 'cubic-bezier(0.33, 0, 0.2, 1)';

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

function findActiveTransitionRoot() {
  return (
    document.getElementById('page') ||
    document.querySelector('.note-detail-wrap') ||
    document.querySelector('.notes-page-wrap') ||
    document.querySelector('.resume-page-wrap')
  );
}

function computeBoxTransform(rect, vw, vh, radiusPx = 10) {
  const s = Math.max(0.08, Math.max(rect.width / vw, rect.height / vh));
  const scaledW = vw * s;
  const scaledH = vh * s;
  const tx = rect.left + rect.width / 2 - scaledW / 2;
  const ty = rect.top + rect.height / 2 - scaledH / 2;

  const clipLeft = Math.max(0, (rect.left - tx) / s);
  const clipRight = Math.max(0, (tx + scaledW - (rect.left + rect.width)) / s);
  const clipTop = Math.max(0, (rect.top - ty) / s);
  const clipBottom = Math.max(0, (ty + scaledH - (rect.top + rect.height)) / s);
  const roundPx = radiusPx > 0 ? (radiusPx / s).toFixed(1) : '0';

  return {
    transform: `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${s.toFixed(4)})`,
    clipPath: `inset(${clipTop.toFixed(1)}px ${clipRight.toFixed(1)}px ${clipBottom.toFixed(1)}px ${clipLeft.toFixed(1)}px round ${roundPx}px)`
  };
}

// Cubic-bezier(0.33, 0, 0.2, 1) evaluator so content & border share exact per-step geometry
function easeProgress(t) {
  const x1 = 0.33, y1 = 0, x2 = 0.2, y2 = 1;
  let u = t;
  for (let i = 0; i < 6; i++) {
    const inv = 1 - u;
    const bx = 3 * inv * inv * u * x1 + 3 * inv * u * u * x2 + u * u * u;
    const dbx = 3 * inv * inv * x1 + 6 * inv * u * (x2 - x1) + 3 * u * u * (1 - x2);
    if (Math.abs(dbx) < 1e-6) break;
    u = Math.max(0, Math.min(1, u - (bx - t) / dbx));
  }
  const inv = 1 - u;
  return 3 * inv * inv * u * y1 + 3 * inv * u * u * y2 + u * u * u;
}

function buildSyncedKeyframes(fromRect, toRect, vw, vh, { isEnter }) {
  const STEPS = 32;
  const contentFrames = [];
  const borderFrames = [];

  for (let i = 0; i <= STEPS; i++) {
    const offset = i / STEPS;
    const p = easeProgress(offset);
    const cur = {
      left: fromRect.left + (toRect.left - fromRect.left) * p,
      top: fromRect.top + (toRect.top - fromRect.top) * p,
      width: fromRect.width + (toRect.width - fromRect.width) * p,
      height: fromRect.height + (toRect.height - fromRect.height) * p
    };
    const radius = isEnter ? 10 * (1 - p) : 10 * p;
    const box = computeBoxTransform(cur, vw, vh, radius);

    let contentOpacity = 1;
    let borderOpacity = 0.96;
    if (isEnter) {
      contentOpacity = offset < 0.1 ? 0.45 + (offset / 0.1) * 0.55 : 1;
      borderOpacity = offset > 0.9 ? Math.max(0, (1 - offset) / 0.1) * 0.96 : 0.96;
    } else {
      contentOpacity = offset > 0.9 ? Math.max(0, (1 - offset) / 0.1) : 1;
      borderOpacity = offset > 0.9 ? Math.max(0, (1 - offset) / 0.1) * 0.96 : 0.96;
    }

    contentFrames.push({
      transform: box.transform,
      clipPath: box.clipPath,
      opacity: contentOpacity,
      offset
    });

    borderFrames.push({
      left: `${cur.left.toFixed(2)}px`,
      top: `${cur.top.toFixed(2)}px`,
      width: `${cur.width.toFixed(2)}px`,
      height: `${cur.height.toFixed(2)}px`,
      borderRadius: `${radius.toFixed(1)}px`,
      opacity: borderOpacity,
      offset
    });
  }

  return { contentFrames, borderFrames };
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

/**
 * (1) Clicking a building window / note / resume spreads the real incoming page out of the clicked box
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
  const fullRect = { left: 0, top: 0, width: vw, height: vh };
  const { contentFrames, borderFrames } = buildSyncedKeyframes(rect, fullRect, vw, vh, { isEnter: true });

  // Snapshot outgoing page (strip heavy canvases) so the building stays visible behind the growing window
  const prevRoot =
    document.querySelector('.note-detail-wrap') ||
    document.querySelector('.notes-page-wrap') ||
    document.getElementById('home');
  let backdropClone = null;
  if (prevRoot) {
    const prevScroll = window.scrollY;
    backdropClone = prevRoot.cloneNode(true);
    backdropClone.removeAttribute('id');
    backdropClone.querySelectorAll('canvas, .aegis-pin, .case, .pond-pin, .aegis-static, .case-static, .pond-static').forEach((c) => c.remove());
    backdropClone.className = 'layer grow-clone';
    backdropClone.setAttribute('aria-hidden', 'true');
    backdropClone.style.position = 'fixed';
    backdropClone.style.inset = '0';
    backdropClone.style.zIndex = '38';
    backdropClone.style.overflow = 'auto';
    backdropClone.style.scrollbarWidth = 'none';
    backdropClone.style.background = 'var(--bg)';
    backdropClone.style.pointerEvents = 'none';
    document.body.appendChild(backdropClone);
    if (prevScroll > 0) backdropClone.scrollTop = prevScroll;
  }

  // Hide incoming route root before navigate so it can never flash fullscreen before animate()
  const hideStyle = document.createElement('style');
  hideStyle.id = 'grow-hide-next';
  hideStyle.textContent = '.note-detail-wrap, .notes-page-wrap, .resume-page-wrap { opacity: 0 !important; }';
  document.head.appendChild(hideStyle);

  onSwap();

  // Wait for React Router v7 to actually commit the new route (new targetEl !== prevRoot)
  let targetEl = null;
  for (let i = 0; i < 16; i++) {
    const candidate = getTargetEl?.() || findActiveTransitionRoot();
    if (candidate && candidate !== prevRoot) {
      targetEl = candidate;
      break;
    }
    await nextFrames(1);
  }

  // If the outgoing page stayed mounted behind a modal (#home behind #page), drop the redundant backdrop
  if (backdropClone && prevRoot?.id === 'home' && prevRoot.isConnected && targetEl?.id === 'page') {
    backdropClone.remove();
    backdropClone = null;
  }

  if (!targetEl) {
    hideStyle.remove();
    backdropClone?.remove();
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
    willChange: targetEl.style.willChange,
    transform: targetEl.style.transform,
    clipPath: targetEl.style.clipPath,
    opacity: targetEl.style.opacity
  };

  // Pin to initial box geometry immediately before lifting hideStyle
  targetEl.dataset.spreading = '1';
  targetEl.style.position = 'fixed';
  targetEl.style.inset = '0';
  targetEl.style.zIndex = '40';
  targetEl.style.overflow = 'hidden';
  targetEl.style.background = 'var(--bg)';
  targetEl.style.transformOrigin = 'top left';
  targetEl.style.willChange = 'transform, clip-path, opacity';
  targetEl.style.transform = contentFrames[0].transform;
  targetEl.style.clipPath = contentFrames[0].clipPath;
  targetEl.style.opacity = '0';
  hideStyle.remove();

  // Wait 2 frames so React/browser finishes layout before starting the GPU spread
  await nextFrames(2);
  onRevealReady?.();

  const borderEl = makeGrowBorder(rect);
  const duration = 1250;

  try {
    const contentAnim = targetEl.animate(contentFrames, { duration, easing: 'linear' });
    const borderAnim = borderEl.animate(borderFrames, { duration, easing: 'linear', fill: 'forwards' });

    await Promise.all([
      contentAnim.finished.catch(() => {}),
      borderAnim.finished.catch(() => {})
    ]);
  } finally {
    hideStyle.remove();
    borderEl.remove();
    backdropClone?.remove();
    if (targetEl && targetEl.isConnected) {
      delete targetEl.dataset.spreading;
      targetEl.style.position = prevInline.position;
      targetEl.style.inset = prevInline.inset;
      targetEl.style.zIndex = prevInline.zIndex;
      targetEl.style.overflow = prevInline.overflow;
      targetEl.style.background = prevInline.background;
      targetEl.style.transformOrigin = prevInline.transformOrigin;
      targetEl.style.willChange = prevInline.willChange;
      targetEl.style.transform = prevInline.transform;
      targetEl.style.clipPath = prevInline.clipPath;
      targetEl.style.opacity = prevInline.opacity;
    }
    window.dispatchEvent(new CustomEvent('grow-settled'));
  }
}

/**
 * (2) Back shrinks a live visual clone of the current page back into the originating
 * building window with a glowing border over 680ms.
 */
export async function runWindowShrink({ onSwap, getTargetRect, onDone, getSourceEl }) {
  if (prefersReducedMotion()) {
    onSwap();
    onDone?.();
    return;
  }

  const vw = Math.max(1, window.innerWidth);
  const vh = Math.max(1, window.innerHeight);
  const sourceEl = getSourceEl?.() || findActiveTransitionRoot();

  let cloneEl = null;
  if (sourceEl) {
    const savedScrollTop = sourceEl.id === 'page' ? sourceEl.scrollTop : window.scrollY;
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
    await nextFrames(1);

    let rect = getTargetRect?.();
    for (let i = 0; i < 6 && (!rect || rect.width <= 0 || rect.height <= 0); i++) {
      await nextFrames(1);
      rect = getTargetRect?.();
    }

    // If origin element is missing or scrolled off-screen, shrink into a centered window box
    // so closing always has a smooth, visible transition.
    const isOffscreen =
      !rect ||
      rect.width <= 0 ||
      rect.height <= 0 ||
      rect.bottom <= 0 ||
      rect.top >= vh ||
      rect.right <= 0 ||
      rect.left >= vw;

    const targetRect = isOffscreen
      ? { left: vw * 0.5 - 120, top: vh * 0.5 - 80, width: 240, height: 160 }
      : rect;

    const fullRect = { left: 0, top: 0, width: vw, height: vh };
    const duration = 1100;
    const { contentFrames, borderFrames } = buildSyncedKeyframes(fullRect, targetRect, vw, vh, { isEnter: false });

    const contentAnim = cloneEl.animate(contentFrames, { duration, easing: 'linear', fill: 'forwards' });
    const borderAnim = borderEl.animate(borderFrames, { duration, easing: 'linear', fill: 'forwards' });

    await Promise.all([
      contentAnim.finished.catch(() => {}),
      borderAnim.finished.catch(() => {})
    ]);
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
  closeMs = 760,
  holdMs = 880,
  openMs = 760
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
