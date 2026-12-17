import React, { createContext, useContext, useState, useEffect } from 'react';
import { flushSync } from 'react-dom';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('mode') || localStorage.getItem('portfolio-theme');
        if (saved === 'dark' || saved === 'attack') return 'dark';
        if (saved === 'light' || saved === 'defend') return 'light';
        if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
      } catch (e) {}
    }
    return 'light';
  });

  const isDark = theme === 'dark' || theme === 'attack';

  useEffect(() => {
    const val = isDark ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', val);
    document.documentElement.setAttribute('data-mode', val);
    try {
      localStorage.setItem('mode', val);
      localStorage.setItem('portfolio-theme', val);
    } catch (e) {}
  }, [theme, isDark]);

  const setMode = (nextMode, event) => {
    const targetVal = (nextMode === 'dark' || nextMode === 'attack') ? 'dark' : 'light';
    if (targetVal === theme) return;

    let x = window.innerWidth - 60;
    let y = 30;
    if (event && event.clientX !== undefined) {
      x = event.clientX;
      y = event.clientY;
    } else if (event && event.currentTarget) {
      const rect = event.currentTarget.getBoundingClientRect();
      x = rect.left + rect.width / 2;
      y = rect.top + rect.height / 2;
    }

    document.documentElement.classList.remove('vt-back');
    document.documentElement.style.setProperty('--x', `${x}px`);
    document.documentElement.style.setProperty('--y', `${y}px`);

    const apply = () => {
      flushSync(() => {
        setTheme(targetVal);
      });
      document.documentElement.setAttribute('data-theme', targetVal);
      document.documentElement.setAttribute('data-mode', targetVal);
    };

    if (document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.startViewTransition(apply);
    } else {
      apply();
    }
  };

  const toggleTheme = (event) => {
    setMode(isDark ? 'light' : 'dark', event);
  };

  // Global 't' key shortcut to toggle theme anywhere on the site
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (
        e.target &&
        (e.target.matches('input, textarea, select') || e.target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 't' || e.key === 'T') {
        if (document.activeElement && document.activeElement !== document.body) {
          document.activeElement.blur?.();
        }
        setMode(isDark ? 'light' : 'dark');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDark, theme]);

  return (
    <ThemeContext.Provider value={{ theme, isDark, isAttack: isDark, toggleTheme, setMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
