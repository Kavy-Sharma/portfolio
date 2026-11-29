import React from 'react';

export default function Footer({
  flagsCount = 0,
  onTriggerFlag,
  onReset
}) {
  return (
    <footer className="row" style={{ marginTop: '50px', paddingBottom: 'clamp(36px, 6vh, 64px)' }}>
      <span className="mono">
        &copy; Kavy Sharma{' '}
        <button
          type="button"
          className="flag"
          data-flag="foot"
          aria-label="A small flag"
          onClick={() => onTriggerFlag && onTriggerFlag('foot')}
          style={{ cursor: 'pointer', background: 'none', border: 'none', padding: '2px 5px', color: 'var(--mu)', fontSize: '13px' }}
        >
          ⚑
        </button>
      </span>

      <span className="mono" id="flags">
        {flagsCount > 0 ? `Flags ${flagsCount}/3` : '3 flags are hidden here'}
      </span>

      <button
        type="button"
        className="btn"
        id="reset"
        onClick={onReset}
      >
        Lock the building again
      </button>
    </footer>
  );
}
