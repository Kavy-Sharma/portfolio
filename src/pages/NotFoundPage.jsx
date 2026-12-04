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
        <div
          style={{
            width: '100px',
            height: '100px',
            border: '2px solid var(--ln)',
            borderRadius: '20px',
            background: 'var(--surf)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: '28px'
          }}
        >
          <span
            style={{
              font: '800 36px var(--d)',
              color: 'var(--ac)',
              lineHeight: 1
            }}
          >
            404
          </span>
          <span
            className="mono"
            style={{
              fontSize: '12px',
              marginTop: '4px',
              letterSpacing: '0.12em',
              color: 'var(--mu)'
            }}
          >
            NOT FOUND
          </span>
        </div>

        <h1 className="gh" style={{ fontSize: 'clamp(28px, 4vw, 42px)', marginBottom: '14px' }}>
          Floor not found
        </h1>
        <p style={{ maxWidth: '440px', color: 'var(--mu)', marginBottom: '32px' }}>
          The lift doesn't stop here. The floor you are looking for might have moved or been decommissioned.
        </p>

        <button
          type="button"
          className="btn p"
          onClick={() => navigate('/')}
        >
          &larr; Return to building
        </button>
      </main>
    </div>
  );
}
