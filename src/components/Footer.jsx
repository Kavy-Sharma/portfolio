import React from 'react';

export default function Footer({ onReset }) {
  return (
    <footer className="row" style={{ marginTop: '50px', paddingBottom: 'clamp(36px, 6vh, 64px)' }}>
      <span className="mono">&copy; Kavy Sharma</span>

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
