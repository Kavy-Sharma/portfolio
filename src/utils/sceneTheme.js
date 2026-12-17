import { useSyncExternalStore } from 'react';

export const NIGHT_SCENE_THEME = Object.freeze({
  mode: 'night',
  isDark: true,
  isNight: true,
  bg: '#070B14',
  fog: '#070B14',
  deep: '#EAF0FA',
  text: '#EAF0FA',
  amber: '#FFC56B',
  teal: '#4FD1C5',
  red: '#FF5A4D',
  blue: '#6EA8FF',
  violet: '#B79CFF',
  muted: '#8FA0BC',
  panel: 'rgba(13, 20, 36, 0.92)',
  panelSolid: '#0D1424',
  border: '#24324C',
  panelBorder: '1px solid #24324C',
  blending: 'additive',
  additiveBlending: true,
  bloom: true,
  vignette: 1.3,
  grain: 0.035,
});

export const DAY_SCENE_THEME = Object.freeze({
  mode: 'day',
  isDark: false,
  isNight: false,
  bg: '#E8F0EE',
  fog: '#E8F0EE',
  deep: '#0C2A33',
  text: '#0C2A33',
  amber: '#C98A1E',
  teal: '#0A6670',
  red: '#D6483A',
  blue: '#2F66B8',
  violet: '#6F54B8',
  muted: '#55717A',
  panel: '#F6FAF9',
  panelSolid: '#F6FAF9',
  border: '#C9D9D6',
  panelBorder: '1px solid #C9D9D6',
  blending: 'normal',
  additiveBlending: false,
  bloom: false,
  vignette: 0.14,
  grain: 0,
});

export const SCENE_THEMES = Object.freeze({
  night: NIGHT_SCENE_THEME,
  day: DAY_SCENE_THEME,
});

function resolveIsNight() {
  if (typeof document !== 'undefined') {
    const attr = (document.documentElement.getAttribute('data-theme') || '').trim().toLowerCase();
    if (attr === 'dark' || attr === 'attack') return true;
    if (attr === 'light' || attr === 'defend') return false;
  }
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  return false;
}

/**
 * Returns the active cinematic scene palette for the current theme mode.
 * Safe to call from non-React Three.js / canvas code.
 */
export function getSceneTheme() {
  return resolveIsNight() ? NIGHT_SCENE_THEME : DAY_SCENE_THEME;
}

const listeners = new Set();
let lastEmittedTheme = null;
let teardownObservers = null;

function notifyIfChanged() {
  const next = getSceneTheme();
  if (next === lastEmittedTheme) return;
  lastEmittedTheme = next;
  listeners.forEach((listener) => {
    try {
      listener(next);
    } catch {
      // Isolate listener errors so other subscribers still update.
    }
  });
}

function ensureObservers() {
  if (teardownObservers || typeof window === 'undefined') return;

  let mo = null;
  if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
    mo = new MutationObserver(notifyIfChanged);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
  }

  let mq = null;
  const handleMediaChange = () => notifyIfChanged();
  if (typeof window.matchMedia === 'function') {
    mq = window.matchMedia('(prefers-color-scheme: dark)');
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', handleMediaChange);
    } else if (typeof mq.addListener === 'function') {
      mq.addListener(handleMediaChange);
    }
  }

  lastEmittedTheme = getSceneTheme();

  teardownObservers = () => {
    if (mo) mo.disconnect();
    if (mq) {
      if (typeof mq.removeEventListener === 'function') {
        mq.removeEventListener('change', handleMediaChange);
      } else if (typeof mq.removeListener === 'function') {
        mq.removeListener(handleMediaChange);
      }
    }
    teardownObservers = null;
  };
}

/**
 * Subscribe to live scene theme changes (data-theme mutations and prefers-color-scheme).
 * Returns an unsubscribe function.
 */
export function subscribeSceneTheme(listener) {
  if (typeof listener !== 'function') return () => {};
  listeners.add(listener);
  ensureObservers();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && teardownObservers) {
      teardownObservers();
    }
  };
}

/**
 * React hook that returns the active scene palette and re-renders live on mode toggle.
 */
export function useSceneTheme() {
  return useSyncExternalStore(
    subscribeSceneTheme,
    getSceneTheme,
    () => DAY_SCENE_THEME
  );
}

export default getSceneTheme;
