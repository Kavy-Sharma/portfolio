import React from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { useTheme } from '../context/ThemeContext';

export default function NotFoundPage() {
  const navigate = useNavigate();
  const { isDark, setMode } = useTheme();

  return (
    <div className="wrap" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header
        isDark={isDark}
        onToggleTheme={(m) => setMode(m)}
        onOpenRoom={() => navigate('/')}
      />

      <main
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
          padding: '60px 16px 100px'
        }}
      >
        <div className="nf-badge">
          <span className="nf-code">404</span>
          <span className="mono nf-scope">
            HTTP 404 &middot; OUTSIDE TARGET SCOPE
          </span>
        </div>

        <h1 className="gh" style={{ fontSize: 'clamp(28px, 4vw, 42px)', marginBottom: '14px' }}>
          Floor not found
        </h1>
        <p style={{ maxWidth: '460px', color: 'var(--mu)', marginBottom: '26px' }}>
          The lift doesn&apos;t stop here. This route is outside the building&apos;s target scope or has been decommissioned.
        </p>

        <div className="nf-links">
          <button
            type="button"
            className="btn p"
            onClick={() => navigate('/')}
          >
            &larr; Return to building
          </button>
          <button
            type="button"
            className="chip"
            onClick={() => navigate('/notes')}
          >
            Lab Notes
          </button>
          <button
            type="button"
            className="chip"
            onClick={() => navigate('/room')}
          >
            Desk Room
          </button>
          <button
            type="button"
            className="chip"
            onClick={() => navigate('/resume')}
          >
            Resume
          </button>
        </div>
        <p className="mono" style={{ fontSize: '12px', color: 'var(--mu)', marginTop: '18px' }}>
          Tip: press Ctrl+K anywhere to jump to any project or note.
        </p>
      </main>
    </div>
  );
}
