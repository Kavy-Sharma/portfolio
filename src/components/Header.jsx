import React from 'react';

export default function Header({
  isDark,
  onToggleTheme,
  onOpenRoom,
  onScrollTo
}) {
  const handleNav = (targetId) => () => {
    if (onScrollTo) {
      onScrollTo(targetId);
      return;
    }
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header>
      <span className="logo">
        Kavy<i>.</i>
      </span>

      <div className="row">
        <button
          type="button"
          className="btn"
          data-go="journey"
          onClick={handleNav('journey')}
        >
          Journey
        </button>
        <button
          type="button"
          className="btn"
          data-go="skills"
          onClick={handleNav('skills')}
        >
          Arsenal
        </button>
        <button
          type="button"
          className="btn"
          data-go="about"
          onClick={handleNav('about')}
        >
          Who I am
        </button>
        <button
          type="button"
          className="btn"
          data-go="room"
          onClick={onOpenRoom}
        >
          Come in
        </button>

        <button
          type="button"
          className="btn cmdk-trigger"
          onClick={() => window.dispatchEvent(new CustomEvent('open-command-palette'))}
          aria-label="Open quick search command palette (Ctrl+K)"
          title="Quick jump (Ctrl+K or /)"
        >
          <span className="mono">Ctrl K</span>
        </button>

        {/* Day / Night Toggle Pill */}
        <div className="tog" role="group" aria-label="Display Mode">
          <button
            type="button"
            data-mode="light"
            aria-pressed={!isDark}
            onClick={(e) => onToggleTheme && onToggleTheme('light', e)}
          >
            Defend &middot; day
          </button>
          <button
            type="button"
            data-mode="dark"
            aria-pressed={isDark}
            onClick={(e) => onToggleTheme && onToggleTheme('dark', e)}
          >
            Attack &middot; night
          </button>
        </div>
      </div>
    </header>
  );
}
