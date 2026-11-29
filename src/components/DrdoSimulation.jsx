import React, { useEffect, useRef, useState } from 'react';

function zig(x0, y0, y1, dx) {
  const r = [[x0, y0]];
  let x = x0;
  let up = true;
  for (let i = 0; i < 8; i++) {
    const y = up ? y1 : y0;
    r.push([x, y]);
    x += dx;
    r.push([x, y]);
    up = !up;
  }
  return r;
}

export default function DrdoSimulation() {
  const [running, setRunning] = useState(false);
  const [alarmText, setAlarmText] = useState('');
  const canvasRef = useRef(null);
  const animFrameId = useRef(null);
  const simInstance = useRef(0);

  const startSim = (isGo) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const g = canvas.getContext('2d');
    const me = ++simInstance.current;
    const K = 500;
    const X = (p) => [p[0] * K, (1 - p[1]) * K];

    const routes = [
      zig(0.15, 0.55, 0.95, 0.1),
      zig(1.85, 0.55, 0.95, -0.1),
      zig(0.15, 0.05, 0.45, 0.1),
      zig(1.85, 0.05, 0.45, -0.1)
    ];
    const col = ['#c62f1c', '#2740c9', '#1d9b3a', '#b327b3'];
    const start = [0, 2.5, 4.5, 6];

    const pl = routes.map((r) => ({
      p: r[0].slice(),
      k: 1,
      trail: [r[0].slice()],
      r
    }));

    let t = 0;
    let alert = false;
    let last = 0;
    setAlarmText('');

    function frame(now) {
      if (me !== simInstance.current || !canvas.isConnected) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      if (isGo) t += dt * 2;

      pl.forEach((q, i) => {
        if (!isGo || t < start[i]) return;
        let d = dt * 0.7;
        while (d > 0 && q.k < q.r.length) {
          const g2 = q.r[q.k];
          const dx = g2[0] - q.p[0];
          const dy = g2[1] - q.p[1];
          const L = Math.hypot(dx, dy);
          if (L <= d) {
            q.p = g2.slice();
            q.k++;
            d -= L;
            q.trail.push(g2.slice());
          } else {
            q.p = [q.p[0] + (dx / L) * d, q.p[1] + (dy / L) * d];
            d = 0;
          }

          const near = Math.hypot(q.p[0] - 1, q.p[1] - 0.5) < 0.1;
          if (near) {
            q.k = q.r.length;
            d = 0;
            q.trail.push(q.p.slice());
            if (!alert) {
              alert = true;
              setAlarmText(`Plane ${i + 1} reached the red boundary!`);
              pl.forEach((o, j) => {
                if (j !== i) {
                  o.trail.push(o.p.slice());
                  o.r = [o.p.slice(), [1, 0.5]];
                  o.k = 1;
                  start[j] = 0;
                }
              });
            }
          }
        }
      });

      g.clearRect(0, 0, 1000, 500);

      // Radar circles
      [
        [0.2, '#00ff0022'],
        [0.15, '#ffa50033'],
        [0.1, alert && Math.floor(now / 250) % 2 ? '#ff000088' : '#ff000044']
      ].forEach(([r, f]) => {
        g.beginPath();
        g.arc(500, 250, r * K, 0, Math.PI * 2);
        g.fillStyle = f;
        g.fill();
      });

      // Planes & trails
      pl.forEach((q, i) => {
        g.strokeStyle = g.fillStyle = col[i];
        g.lineWidth = 2;
        g.beginPath();
        q.trail.concat([q.p]).forEach((p, n) => {
          if (n) g.lineTo(...X(p));
          else g.moveTo(...X(p));
        });
        g.stroke();

        const [x, y] = X(q.p);
        g.beginPath();
        g.arc(x, y, 9, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#ffffff';
        g.font = 'bold 12px sans-serif';
        g.textAlign = 'center';
        g.fillText(i + 1, x, y + 4);
      });

      if (isGo) {
        animFrameId.current = requestAnimationFrame(frame);
      }
    }

    animFrameId.current = requestAnimationFrame(frame);
  };

  useEffect(() => {
    startSim(false);
    return () => {
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
    };
  }, []);

  return (
    <div className="panel" style={{ marginTop: '30px' }}>
      <h3>Fly it yourself</h3>
      <p className="mono" style={{ margin: '4px 0 12px' }}>
        Rebuilt for the browser from the same rules: 2 &times; 1 km, red 0.1, orange 0.15, green 0.2
      </p>

      <canvas
        ref={canvasRef}
        id="sim"
        width="1000"
        height="500"
        aria-label="Aircraft zone simulation canvas"
      />

      <div className="row" style={{ marginTop: '12px' }}>
        <button
          type="button"
          className="btn p"
          onClick={() => {
            setRunning(true);
            startSim(true);
          }}
        >
          Start
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setRunning(false);
            startSim(false);
          }}
        >
          Reset
        </button>
        <span id="alarm" role="status" style={{ color: '#c62f1c', fontWeight: 600 }}>
          {alarmText}
        </span>
      </div>
    </div>
  );
}
