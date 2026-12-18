import React, { useEffect, useRef, useState } from 'react';
import aegisData from '../../data/aegis.json';
import site from '../../data/site.json';
import { getSceneTheme, subscribeSceneTheme, useSceneTheme } from '../../utils/sceneTheme';
import ScrollRail, { updateScrollRail } from './ScrollRail';
import useSectionTour from './useSectionTour';
import { createSceneEngine, createLabelSprite, recolorLabelSprite } from './sceneEngine';

const GATES = aegisData.gates;
const SP = 12;
const TRAVEL = 116;
const CAM0 = 9;
const TOP_OFFSET = 56;

function clamp(x, a, b) {
  return Math.max(a, Math.min(b, x));
}

function getStageProgress(wrap) {
  const r = wrap.getBoundingClientRect();
  const sh = window.innerHeight - TOP_OFFSET;
  const span = Math.max(1, wrap.offsetHeight - sh);
  return {
    p: clamp((TOP_OFFSET - r.top) / span, 0, 1),
    vis: r.bottom > 0 && r.top < window.innerHeight
  };
}

export default function AegisTunnelSection() {
  const theme = useSceneTheme();
  const wrapRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const heroRef = useRef(null);
  const logRef = useRef(null);

  const [activeGate, setActiveGate] = useState(0);
  const railRefs = useRef({ fill: React.createRef(), dot: React.createRef() });
  const [inHero, setInHero] = useState(true);
  const [inOutro, setInOutro] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  // Listen to prefers-reduced-motion changes live
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  const gate = GATES[activeGate] || GATES[0];

  // WebGL 9-gate tunnel scene
  useEffect(() => {
    if (reducedMotion || webglFailed) return;
    const wrap = wrapRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !stage || !canvas) return;

    let engine;
    try {
      engine = createSceneEngine(canvas, stage, 0.017);
    } catch {
      setWebglFailed(true);
      return;
    }

    const { THREE, scene, cam } = engine;
    let disposed = false;

    // Color state updated live on theme toggle
    const colors = {
      gateBase: new THREE.Color(),
      gateMuted: new THREE.Color(),
      packetNormal: new THREE.Color(),
      packetBlocked: new THREE.Color(),
      isNight: true
    };

    // Circular tunnel wireframe
    const pts = [];
    const R = 6.6;
    const z0 = 20;
    const z1 = -132;
    for (let k = 0; k < 28; k++) {
      const a = (k / 28) * Math.PI * 2;
      pts.push(Math.cos(a) * R, Math.sin(a) * R, z0, Math.cos(a) * R, Math.sin(a) * R, z1);
    }
    for (let z = z0; z > z1; z -= 6) {
      for (let k = 0; k < 64; k++) {
        const a1 = (k / 64) * Math.PI * 2;
        const a2 = ((k + 1) / 64) * Math.PI * 2;
        pts.push(
          Math.cos(a1) * R,
          Math.sin(a1) * R,
          z,
          Math.cos(a2) * R,
          Math.sin(a2) * R,
          z
        );
      }
    }
    const tg = new THREE.BufferGeometry();
    tg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const tunnelMat = new THREE.LineBasicMaterial({ color: 0x1b3a5c, transparent: true, opacity: 0.55 });
    const tunnelMesh = new THREE.LineSegments(tg, tunnelMat);
    scene.add(tunnelMesh);

    // Gate disc shader
    const discFrag = `
      uniform float fl, time, uBase, uEdge;
      uniform vec3 col;
      varying vec2 v;
      void main() {
        float r = length(v - .5) * 2.;
        float e = smoothstep(.55, 1., r);
        float sc = .5 + .5 * sin(v.y * 160. - time * 1.5);
        float a = uBase + uEdge * e * e + fl * .32 * (1. - r * .6) + .015 * sc * e;
        gl_FragColor = vec4(col, a);
      }
    `;

    const ringGeo = new THREE.TorusGeometry(3.2, 0.05, 12, 128);
    const outerGeo = new THREE.TorusGeometry(3.6, 0.014, 8, 128);
    const discGeo = new THREE.CircleGeometry(3.2, 64);
    const tickGeo = new THREE.BoxGeometry(0.03, 0.3, 0.03);

    const gates = GATES.map((g, i) => {
      const grp = new THREE.Group();
      grp.position.z = -SP * i;
      const rm = new THREE.MeshBasicMaterial({ color: 0xffc56b });
      grp.add(new THREE.Mesh(ringGeo, rm));

      const om = new THREE.MeshBasicMaterial({ color: 0xffc56b, transparent: true, opacity: 0.35 });
      grp.add(new THREE.Mesh(outerGeo, om));

      const dm = new THREE.ShaderMaterial({
        uniforms: {
          fl: { value: 0 },
          time: { value: 0 },
          uBase: { value: 0.025 },
          uEdge: { value: 0.2 },
          col: { value: new THREE.Color(0xffc56b) }
        },
        vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: discFrag,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide
      });
      grp.add(new THREE.Mesh(discGeo, dm));

      const tickMat = new THREE.MeshBasicMaterial({ color: 0xffc56b, transparent: true, opacity: 0.6 });
      const tk = new THREE.InstancedMesh(tickGeo, tickMat, 24);
      const m = new THREE.Matrix4();
      const q = new THREE.Quaternion();
      const eu = new THREE.Euler();
      for (let j = 0; j < 24; j++) {
        const an = (j / 24) * Math.PI * 2;
        eu.set(0, 0, an);
        q.setFromEuler(eu);
        m.compose(new THREE.Vector3(Math.cos(an) * 4, Math.sin(an) * 4, 0), q, new THREE.Vector3(1, 1, 1));
        tk.setMatrixAt(j, m);
      }
      grp.add(tk);

      const lb = createLabelSprite(String(i + 1).padStart(2, '0'), '#FFC56B', 1.5, 0.75);
      lb.position.set(0, 4.5, 0);
      grp.add(lb);

      scene.add(grp);
      return { z: -SP * i, rm, om, dm, tickMat, lb, fl: 0, fc: new THREE.Color(), act: 0 };
    });

    // Door at the end of the tunnel
    const DZ = -114;
    const door = new THREE.Group();
    door.position.z = DZ;
    const dRingMat = new THREE.MeshBasicMaterial({ color: 0x4fd1c5 });
    door.add(new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.07, 12, 128), dRingMat));

    const dmat = new THREE.MeshBasicMaterial({ color: 0x0d2a33, side: THREE.DoubleSide });
    const dl = new THREE.Mesh(new THREE.CircleGeometry(3.2, 64, Math.PI / 2, Math.PI), dmat);
    const dr = new THREE.Mesh(new THREE.CircleGeometry(3.2, 64, -Math.PI / 2, Math.PI), dmat);
    door.add(dl, dr);

    const doorGlowMat = new THREE.MeshBasicMaterial({ color: 0x4fd1c5, transparent: true, opacity: 0 });
    const glow = new THREE.Mesh(new THREE.CircleGeometry(3.2, 64), doorGlowMat);
    glow.position.z = -0.1;
    door.add(glow);

    const doorLabel = createLabelSprite('DOOR', '#4FD1C5', 2, 0.7);
    doorLabel.position.set(0, 4.6, 0);
    door.add(doorLabel);

    const ledSphereGeo = new THREE.SphereGeometry(0.22, 16, 16);
    const leds = [0x4fd1c5, 0xffc56b, 0xff5a4d].map((c, n) => {
      const mat = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.15 });
      const s = new THREE.Mesh(ledSphereGeo, mat);
      s.position.set(-1 + n * 1, -4.7, 0);
      door.add(s);
      return s;
    });
    scene.add(door);

    // SHA-256 hash-chained audit log along tunnel floor
    const N = 64;
    const chainGeo = new THREE.BoxGeometry(0.5, 0.1, 1.1);
    const chainMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const chain = new THREE.InstancedMesh(chainGeo, chainMat, N);
    const mm = new THREE.Matrix4();
    for (let i = 0; i < N; i++) {
      mm.setPosition(0, -5, 20 - i * 2.4);
      chain.setMatrixAt(i, mm);
    }
    scene.add(chain);

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, -5, 20, 0, -5, -135], 3));
    const lineMat = new THREE.LineBasicMaterial({ color: 0x4fd1c5, transparent: true, opacity: 0.5 });
    scene.add(new THREE.Line(lineGeo, lineMat));

    function applyAegisTheme(tObj) {
      const siteBg =
        typeof document !== 'undefined'
          ? getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()
          : '';
      const resolvedBg = siteBg || tObj.bg;
      engine.applyTheme({
        ...tObj,
        bg: resolvedBg,
        fog: resolvedBg,
        vignette: tObj.isNight ? 0.55 : 0
      });
      colors.isNight = tObj.isNight;
      if (tObj.isNight) {
        colors.gateBase.set(tObj.amber);
        colors.gateMuted.set(tObj.amber).multiplyScalar(0.45);
        colors.packetNormal.set(tObj.teal);
        colors.packetBlocked.set(tObj.red);
        tunnelMat.color.set('#1b3a5c');
        tunnelMat.opacity = 0.55;
        dRingMat.color.set(tObj.teal);
        dmat.color.set('#0d2a33');
        doorGlowMat.color.set(tObj.teal);
        lineMat.color.set(tObj.teal);
        recolorLabelSprite(doorLabel, tObj.teal);
        leds[0].material.color.set(tObj.teal);
        leds[1].material.color.set(tObj.amber);
        leds[2].material.color.set(tObj.red);
      } else {
        // Architectural daylight drawing: teal gates, ink labels, amber packets & door lamp, red blocks
        colors.gateBase.set(tObj.teal);
        colors.gateMuted.set('#7FA39F');
        colors.packetNormal.set(tObj.amber);
        colors.packetBlocked.set(tObj.red);
        tunnelMat.color.set('#9FB8B4');
        tunnelMat.opacity = 0.55;
        dRingMat.color.set(tObj.teal);
        dmat.color.set('#D9E8E4');
        doorGlowMat.color.set(tObj.amber);
        lineMat.color.set(tObj.teal);
        recolorLabelSprite(doorLabel, tObj.deep);
        leds[0].material.color.set(tObj.teal);
        leds[1].material.color.set(tObj.amber);
        leds[2].material.color.set(tObj.red);
      }

      gates.forEach((g) => {
        g.tickMat.color.copy(colors.gateBase);
        g.om.color.copy(colors.gateBase);
        g.dm.blending = tObj.additiveBlending ? THREE.AdditiveBlending : THREE.NormalBlending;
        g.dm.uniforms.uBase.value = tObj.isNight ? 0.025 : 0.0;
        g.dm.uniforms.uEdge.value = tObj.isNight ? 0.2 : 0.08;
        g.dm.needsUpdate = true;
        recolorLabelSprite(g.lb, tObj.isNight ? tObj.amber : tObj.deep);
      });
    }

    const themeRef = { red: getSceneTheme().red, teal: getSceneTheme().teal };
    const syncTheme = (tObj) => {
      themeRef.red = tObj.red;
      themeRef.teal = tObj.teal;
      applyAegisTheme(tObj);
    };
    syncTheme(getSceneTheme());
    const unsubTheme = subscribeSceneTheme(syncTheme);

    const packets = [];
    let spawnT = 0;

    function pushLog(kind, text) {
      const el = logRef.current;
      if (!el || !el.offsetParent) return;
      const d = document.createElement('div');
      const dot = document.createElement('i');
      dot.style.background = kind === 'bad' ? themeRef.red : themeRef.teal;
      const span = document.createElement('span');
      span.textContent = text;
      d.appendChild(dot);
      d.appendChild(span);
      d.dataset.t = String(performance.now());
      el.appendChild(d);
      while (el.children.length > 4) {
        el.removeChild(el.firstChild);
      }
    }

    function trimLogs() {
      const el = logRef.current;
      if (!el) return;
      const now = performance.now();
      for (let q = el.children.length - 1; q >= 0; q--) {
        if (now - Number(el.children[q].dataset.t || 0) > 6500) {
          el.removeChild(el.children[q]);
        }
      }
    }

    function spawn(camz) {
      let atk = Math.random() < 0.7;
      const sz = camz - 10;
      const ahead = [];
      gates.forEach((g, i) => {
        if (g.z < sz - 1) ahead.push(i);
      });
      if (!ahead.length) atk = false;
      let stop = -1;
      if (atk && ahead.length) {
        stop = ahead[Math.min(ahead.length - 1, Math.floor(Math.random() * 3))];
      }
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * 1.6;
      packets.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, z: sz, atk, stop, end: camz - 60 });
    }

    function burst(p) {
      for (let n = 0; n < 60; n++) {
        const th = Math.random() * Math.PI * 2;
        const speed = 1 + Math.random() * 5;
        const u = Math.random() * 2 - 1;
        engine.emit(
          p.x,
          p.y,
          p.z,
          Math.cos(th) * speed,
          Math.sin(th) * speed,
          u * 2,
          colors.packetBlocked,
          0.22 + Math.random() * 0.3,
          0.7 + Math.random() * 0.6
        );
      }
    }

    let sp = 0;
    let lastS = 0;
    let vel = 0;
    let px = 0;
    let py = 0;
    let tx = 0;
    let ty = 0;
    let t = 0;
    let camz = CAM0;
    let lastAi = -1;
    let lastProg = -1;
    let lastInHero = true;
    let lastInOutro = false;
    let rafId = 0;
    let isVisible = true;
    const clock = new THREE.Clock();

    const onPointerMove = (e) => {
      const r = stage.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
    };
    stage.addEventListener('pointermove', onPointerMove);

    const ro = new ResizeObserver(() => engine.resize());
    ro.observe(stage);

    function frame() {
      if (disposed || !isVisible || document.hidden) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(frame);
      const sd = getStageProgress(wrap);
      if (!sd.vis || wrap.closest('[inert]')) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      t += dt;

      const spT = sd.p;
      sp += (spT - sp) * Math.min(1, dt * 4.5);
      if (Math.abs(spT - lastProg) > 0.004) {
        lastProg = spT;
        updateScrollRail(railRefs.current, spT);
      }
      const raw = Math.abs(spT - lastS) / Math.max(dt, 0.001);
      lastS = spT;
      vel += (Math.min(1, raw * 1.6) - vel) * Math.min(1, dt * 5);

      camz = CAM0 - sp * TRAVEL;
      px += (tx - px) * dt * 3;
      py += (ty - py) * dt * 3;

      cam.position.set(px * 0.9 + Math.sin(t * 0.4) * 0.12, -py * 0.5 + Math.cos(t * 0.3) * 0.08, camz);
      cam.lookAt(px * 0.5, -py * 0.3, camz - 10);
      cam.rotation.z = px * 0.04;

      const ai = clamp(Math.round((sp * TRAVEL) / SP), 0, GATES.length - 1);
      const heroNow = sp < 0.03;
      const outroNow = sp > 0.95;

      if (ai !== lastAi) {
        lastAi = ai;
        setActiveGate(ai);
      }
      if (heroNow !== lastInHero) {
        lastInHero = heroNow;
        setInHero(heroNow);
      }
      if (outroNow !== lastInOutro) {
        lastInOutro = outroNow;
        setInOutro(outroNow);
      }

      if (heroRef.current) {
        heroRef.current.style.opacity = heroNow ? '1' : '0';
        heroRef.current.style.transform = `translateY(calc(-50% + ${heroNow ? 0 : -20}px))`;
      }

      gates.forEach((g, i) => {
        const near = Math.max(0, 1 - Math.abs(camz - (g.z + CAM0)) / 14);
        const targetAct = i === ai && !heroNow && !outroNow ? 1 : near * 0.4;
        g.act += (targetAct - g.act) * Math.min(1, dt * 5);
        g.fl = Math.max(0, g.fl - dt * 1.8);
        g.rm.color.copy(colors.gateMuted).lerp(colors.gateBase, Math.min(1, g.act)).lerp(g.fc, Math.min(1, g.fl));
        g.om.opacity = 0.25 + 0.3 * g.act + g.fl * 0.4;
        g.dm.uniforms.fl.value = g.fl + g.act * 0.12;
        g.dm.uniforms.time.value = t;
        g.dm.uniforms.col.value.copy(colors.gateBase).lerp(g.fc, Math.min(1, g.fl));
      });

      const open = clamp((sp - 0.84) / 0.1, 0, 1);
      dl.position.x = -open * 3.4;
      dr.position.x = open * 3.4;
      doorGlowMat.opacity = open * 0.24;
      leds.forEach((s, n) => {
        s.material.opacity = 0.2 + clamp((open - n * 0.25) * 3, 0, 1) * 0.8;
      });

      for (let n = 0; n < N; n++) {
        const w = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(n * 0.5 - t * 2.2), 3);
        chain.setColorAt(
          n,
          new THREE.Color(
            colors.packetNormal.r * w,
            colors.packetNormal.g * w,
            colors.packetNormal.b * w
          )
        );
      }
      chain.instanceColor.needsUpdate = true;

      trimLogs();
      if (!outroNow) {
        spawnT -= dt;
        if (spawnT <= 0) {
          spawn(camz);
          spawnT = 0.85;
        }
      }

      for (let q = packets.length - 1; q >= 0; q--) {
        const p = packets[q];
        p.z -= 9 * dt;
        const col = p.atk ? colors.packetBlocked : colors.packetNormal;
        engine.emit(p.x, p.y, p.z, 0, 0, 0, col, 0.5, 0.05);
        engine.emit(
          p.x + (Math.random() - 0.5) * 0.1,
          p.y + (Math.random() - 0.5) * 0.1,
          p.z + 0.3,
          0,
          0,
          3,
          col,
          0.22,
          0.55
        );

        if (p.stop >= 0 && p.z <= gates[p.stop].z + 0.05) {
          const g = gates[p.stop];
          g.fl = 1;
          g.fc.copy(colors.packetBlocked);
          burst(p);
          pushLog('bad', `attack · blocked at ${String(p.stop + 1).padStart(2, '0')} ${GATES[p.stop].name}`);
          packets.splice(q, 1);
          continue;
        }
        if (!p.atk) {
          gates.forEach((g) => {
            if (Math.abs(p.z - g.z) < 0.12) {
              g.fl = Math.max(g.fl, 0.35);
              g.fc.copy(colors.packetNormal);
            }
          });
        }
        if (p.z < p.end) {
          if (!p.atk) pushLog('ok', 'normal · allowed through');
          packets.splice(q, 1);
        }
      }

      engine.render(dt, t, vel);
    }

    const startLoop = () => {
      if (!rafId && !disposed && isVisible && !document.hidden) {
        clock.getDelta();
        rafId = requestAnimationFrame(frame);
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          startLoop();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.01 }
    );
    io.observe(wrap);

    const onVisibility = () => {
      if (!document.hidden && isVisible) startLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    startLoop();

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      unsubTheme();
      document.removeEventListener('visibilitychange', onVisibility);
      stage.removeEventListener('pointermove', onPointerMove);
      engine.dispose();
    };
  }, [reducedMotion, webglFailed]);

  const seekGate = (i) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const sh = window.innerHeight - TOP_OFFSET;
    const span = Math.max(1, wrap.offsetHeight - sh);
    const targetY = wrap.getBoundingClientRect().top + window.scrollY + span * ((SP * i) / TRAVEL) - TOP_OFFSET + 4;
    if (window.lenis) {
      window.lenis.scrollTo(targetY, { immediate: reducedMotion, duration: 1.15 });
    } else {
      window.scrollTo({ top: targetY, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  const handleSkip = () => {
    stopTour();
    const wrap = wrapRef.current;
    if (!wrap) return;
    const nextEl = wrap.nextElementSibling;
    const targetY = nextEl
      ? nextEl.getBoundingClientRect().top + window.scrollY - TOP_OFFSET
      : wrap.offsetTop + wrap.offsetHeight;
    if (window.lenis) {
      window.lenis.scrollTo(targetY, { immediate: reducedMotion, duration: 1.15 });
    } else {
      window.scrollTo({ top: targetY, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  const { playing, toggleTour, stopTour } = useSectionTour({
    wrapRef,
    durationMs: 14000,
    endProgress: 0.98
  });

  const stageVars = {
    '--gbg': 'var(--bg)',
    '--gpanel': theme.panel,
    '--gborder': theme.border,
    '--gink': theme.text,
    '--gmu': theme.muted,
    '--gac': theme.isNight ? theme.amber : theme.teal,
    '--gok': theme.teal,
    '--gbad': theme.red
  };

  // Static fallback when WebGL is unavailable or prefers-reduced-motion is active
  if (reducedMotion || webglFailed) {
    return (
      <section className="s sr-sec aegis-static wrap" id="aegis-tunnel" style={stageVars}>
        <div className="aegis-static-head">
          <div>
            <span className="mono">Kavy Sharma · AegisAgent</span>
            <h2 className="gh">Nine gates between a prompt and a door.</h2>
            <p className="aegis-static-sub">
              An AI agent that controls a real door and an alarm needs more than one lock.
            </p>
          </div>
          <span className="gchip">The Aegis workflow</span>
        </div>

        <ol className="aegis-static-grid">
          {GATES.map((g, i) => (
            <li key={g.name} className="aegis-static-card">
              <span className="n">Gate {String(i + 1).padStart(2, '0')} of {GATES.length}</span>
              <h3>{g.name}</h3>
              <p>{g.summary}</p>
              <div className="x">{g.detail}</div>
            </li>
          ))}
        </ol>

        <div className="aegis-static-outro">
          <div className="oc">
            <h3>Every decision leaves a trace.</h3>
            <div className="stats">
              <div>
                <b>{site.aegis.pipelineCases}</b>
                <span>pipeline cases</span>
              </div>
              <div>
                <b>{site.aegis.tests}</b>
                <span>automated tests</span>
              </div>
              <div>
                <b>{aegisData.stats.bypassBlocked}</b>
                <span>bypass tries blocked (rule detector alone: {site.aegis.detectorOnly})</span>
              </div>
              <div>
                <b>{aegisData.stats.attacksReachedHardware}</b>
                <span>attack prompts reached the door or alarm</span>
              </div>
            </div>
            <p className="gfoot2">{aegisData.auditNote}</p>
          </div>
          <figure className="board">
            <img src={aegisData.board.photo} alt={aegisData.board.alt} loading="lazy" />
            <figcaption>
              <span className="led" style={{ background: theme.teal }} />
              <span className="led" style={{ background: theme.amber }} />
              <span className="led" style={{ background: theme.red }} />
              {aegisData.board.caption}
            </figcaption>
          </figure>
        </div>
      </section>
    );
  }

  const gateFallback = GATES[activeGate] || GATES[0];

  return (
    <section
      ref={wrapRef}
      className={`pin aegis-pin ${theme.isNight ? 'is-night' : 'is-day'}`}
      id="aegis-tunnel"
      aria-label="AegisAgent nine-gate security tunnel"
    >
      <div ref={stageRef} className="gstage" style={stageVars}>
        <canvas ref={canvasRef} />
        <div className="ghud">
          <div className="gtop">
            <span>Kavy Sharma &middot; AegisAgent</span>
            <div className="gtop-actions">
              <span className="gchip">The Aegis workflow</span>
              <button
                type="button"
                className={`gtour ${playing ? 'on' : ''}`}
                onClick={toggleTour}
                aria-pressed={playing}
                aria-label={playing ? 'Pause Aegis tour' : 'Play guided tour of the nine gates'}
              >
                {playing ? '⏸ Pause' : '▶ Play tour'}
              </button>
              <button
                type="button"
                className="gskip"
                onClick={handleSkip}
                aria-label="Skip nine-gate tunnel section"
              >
                Skip &darr;
              </button>
            </div>
          </div>

          <div className="gmid">
            <div ref={heroRef} className="ghero">
              <h2>Nine gates between a prompt and a door.</h2>
              <p>
                An AI agent that controls a real door and an alarm needs more than one lock. Scroll to fly through them.
              </p>
              <div className="ghint">
                <i />
                Scroll
              </div>
            </div>

            <ScrollRail
              variant="gate"
              items={GATES.map((g) => g.name)}
              activeIndex={activeGate}
              railRefs={railRefs.current}
              hidden={inOutro}
              onSelect={seekGate}
            />

            <div
              className={`gcard ${inHero || inOutro ? 'out' : ''}`}
              aria-live="polite"
            >
              <div className="n">
                Gate {activeGate + 1} of {GATES.length}
              </div>
              <h3>{gateFallback.name}</h3>
              <p>{gateFallback.summary}</p>
              <div className="gcard-x">{gateFallback.detail}</div>
            </div>

            <div ref={logRef} className="glog" aria-live="off" style={{ opacity: inOutro ? 0 : 1 }} />

            <div className={`gout ${inOutro ? 'on' : ''}`}>
              <div className="oc">
                <h2>Every decision leaves a trace.</h2>
                <div className="stats">
                  <div>
                    <b>{site.aegis.pipelineCases}</b>
                    <span>pipeline cases</span>
                  </div>
                  <div>
                    <b>{site.aegis.tests}</b>
                    <span>automated tests</span>
                  </div>
                  <div>
                    <b>{aegisData.stats.bypassBlocked}</b>
                    <span>bypass tries blocked (rule detector alone: {site.aegis.detectorOnly})</span>
                  </div>
                  <div>
                    <b>{aegisData.stats.attacksReachedHardware}</b>
                    <span>attack prompts reached the door or alarm</span>
                  </div>
                </div>
                <div className="gfoot2">{aegisData.auditNote}</div>
              </div>
              <figure className="board">
                <img src={aegisData.board.photo} alt={aegisData.board.alt} decoding="async" />
                <figcaption>
                  <span className="led" style={{ background: theme.teal }} />
                  <span className="led" style={{ background: theme.amber }} />
                  <span className="led" style={{ background: theme.red }} />
                  {aegisData.board.caption}
                </figcaption>
              </figure>
            </div>
          </div>

          <div className="gfoot">
            Moving particles are an illustration. Numbers come from the AegisAgent tests.
          </div>
        </div>
      </div>
    </section>
  );
}
