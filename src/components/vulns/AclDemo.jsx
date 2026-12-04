import React, { useState } from 'react';

const USERS = ['Guest', 'Alice', 'Bob', 'Admin'];
const ENDPOINTS = ['GET /my/profile', 'GET /users/bob', 'GET /admin', 'POST /admin/delete'];

const shouldAllow = (ei, ui) => {
  if (ei === 0) return ui > 0;
  if (ei === 1) return ui === 2 || ui === 3;
  return ui === 3;
};

export default function AclDemo() {
  const [safeMode, setSafeMode] = useState(false);
  const [log, setLog] = useState(null);

  const actualAllow = (ei, ui) => {
    if (safeMode) return shouldAllow(ei, ui);
    if (ei === 2) return true;
    return ui > 0;
  };

  return (
    <div className="vuln-dm">
      <div
        className="vuln-mx"
        style={{ gridTemplateColumns: '130px repeat(4, minmax(0, 1fr))' }}
      >
        <div className="c h" />
        {USERS.map((u) => (
          <div key={u} className="c h">
            {u}
          </div>
        ))}

        {ENDPOINTS.map((ep, ei) => (
          <React.Fragment key={ep}>
            <div className="c h" style={{ textAlign: 'left', fontSize: '12px' }}>
              {ep}
            </div>
            {USERS.map((u, ui) => {
              const allowed = actualAllow(ei, ui);
              const expected = shouldAllow(ei, ui);
              const cls = allowed && !expected ? 'lk' : allowed ? 'al' : 'dn';
              return (
                <button
                  key={`${ep}-${u}`}
                  type="button"
                  className={`c ${cls}`}
                  onClick={() => setLog({ user: u, ep, allowed, expected })}
                >
                  {allowed ? '200' : '403'}
                </button>
              );
            })}
          </React.Fragment>
        ))}
      </div>

      <div className="vuln-row">
        <div className="vuln-sw" role="group" aria-label="Authorization check mode">
          <button
            type="button"
            className={!safeMode ? 'on' : ''}
            onClick={() => {
              setSafeMode(false);
              setLog(null);
            }}
          >
            Server checks only &quot;logged in&quot;
          </button>
          <button
            type="button"
            className={safeMode ? 'on' : ''}
            onClick={() => {
              setSafeMode(true);
              setLog(null);
            }}
          >
            Server checks the role every time
          </button>
        </div>
      </div>

      <div className="vuln-term" aria-live="polite">
        {!log ? (
          'Click a square.'
        ) : (
          <>
            <div>
              {log.user} &rarr; {log.ep}
            </div>
            {log.allowed ? (
              <div className={log.expected ? 'g' : 'r'}>
                200 OK{log.expected ? '' : '  <- should have been 403'}
              </div>
            ) : (
              <div>403 Forbidden</div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
