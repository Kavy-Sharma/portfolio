import React, { useEffect, useRef, useState } from 'react';
import { getSceneTheme, subscribeSceneTheme, useSceneTheme } from '../../utils/sceneTheme';
import ScrollRail, { updateScrollRail } from './ScrollRail';
import useSectionTour from './useSectionTour';

const TOP_OFFSET = 56;
const MONO = '"Geist Mono", ui-monospace, monospace';
const DISP = '"Bricolage Grotesque", system-ui, sans-serif';

export const PHISH_STAGES = [
  {
    name: 'Reconnaissance',
    title: 'Read the water',
    summary: 'PhishRecon scores the target domain out of 100 across six checks.',
    detail: 'Below 50 assessable points it shows “Not enough data” instead of guessing.',
    lure: 'I read the domain first. Six checks, one score.'
  },
  {
    name: 'Target profiling',
    title: 'Know the school',
    summary: 'employees.csv becomes departments and roles. Each department swims together.',
    detail: 'One file. No manual setup.',
    lure: 'Your employees file tells me who swims where.'
  },
  {
    name: 'Contextual lure generation',
    title: 'Tie the bait · Lure AI',
    summary: 'Lure AI writes a different bait for each role. Same lure, new feathers.',
    detail: 'Pick a role, and Lure writes it. Sample output shown.',
    lure: 'Pick a role. I tie the bait.'
  },
  {
    name: 'Controlled delivery',
    title: 'Cast in a fenced tank',
    summary: 'Sandbox Mode sends nothing real. Live SMTP stays behind a locked second gate.',
    detail: 'The public demo is Sandbox Mode.',
    lure: 'Nothing real leaves the tank.'
  },
  {
    name: 'Behavioral analytics',
    title: 'Watch the bites',
    summary: 'Open, click, report or ignore. Every action is logged.',
    detail: 'Sample run for illustration. One report warns the whole school.',
    lure: 'Now we see who bites, and who warns the others.'
  },
  {
    name: 'Executive risk intelligence',
    title: 'Count who warned the school',
    summary: 'The briefing leads with the report rate, then the trend, then an AI-written PDF.',
    detail: 'Human Security Score and the PDF report.',
    lure: 'The report rate goes first.'
  }
];

const DEPARTMENTS = [
  {
    name: 'Finance',
    count: 14,
    night: '#FFC56B',
    nightDark: '#C48A2C',
    day: '#C98A1E',
    dayDark: '#9A6814',
    subj: 'Urgent: Authorization needed for vendor payment',
    body: 'Hi Jordan, I am in executive meetings and need you to authorize an urgent wire payment for an incoming vendor today.'
  },
  {
    name: 'HR',
    count: 10,
    night: '#4FD1C5',
    nightDark: '#2B8F86',
    day: '#0A6670',
    dayDark: '#074950',
    subj: 'HR Policy Update: please review and sign',
    body: 'Hi Priya, the benefits policy changed this quarter. Please read and acknowledge it by Friday.'
  },
  {
    name: 'IT',
    count: 12,
    night: '#6EA8FF',
    nightDark: '#3E70C0',
    day: '#2F66B8',
    dayDark: '#224B8A',
    subj: 'IT Support Alert: security patch pending',
    body: 'Hi Sam, a security patch is waiting on your laptop. Please install it before the end of the day.'
  },
  {
    name: 'Sales',
    count: 12,
    night: '#B79CFF',
    nightDark: '#7A5FC6',
    day: '#6F54B8',
    dayDark: '#503B8A',
    subj: 'Urgent Invoice: vendor charge dispute',
    body: 'Hi Dev, a charge on a vendor invoice is under dispute. Please review the invoice today.'
  }
];

const RECON_CHECKS = [
  ['Look-alike domains', 20, 25],
  ['Email auth · SPF, DMARC', 25, 25],
  ['Domain age', 9, 15],
  ['TLS certificate', 15, 15],
  ['Subdomains', 7, 10],
  ['Website surface', 6, 10]
];

const COUNTS = { R: 15, C: 7, O: 17, I: 9 };

function clamp(x, a, b) {
  return Math.max(a, Math.min(b, x));
}

function lerp(a, b, k) {
  return a + (b - a) * k;
}

function createRng(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildPondSimulation() {
  const R = createRng(7);
  const fishList = [];
  DEPARTMENTS.forEach((d, di) => {
    for (let q = 0; q < d.count; q++) {
      const a = R() * 6.283;
      const rr = Math.sqrt(R());
      fishList.push({
        di,
        ox: Math.cos(a) * rr,
        oy: Math.sin(a) * rr,
        ph: R() * 6.283,
        sp: 0.5 + R() * 0.5,
        r: 0.82 + R() * 0.4,
        o: 'I',
        k: 0
      });
    }
  });

  const N = fishList.length;
  const plan = [];
  for (let q = 0; q < COUNTS.R; q++) plan.push('R');
  for (let q = 0; q < COUNTS.C; q++) plan.push('C');
  for (let q = 0; q < COUNTS.O; q++) plan.push('O');
  for (let q = 0; q < COUNTS.I; q++) plan.push('I');
  for (let q = plan.length - 1; q > 0; q--) {
    const j = Math.floor(R() * (q + 1));
    [plan[q], plan[j]] = [plan[j], plan[q]];
  }

  const ord = Array.from({ length: N }, (_, idx) => idx);
  for (let q = N - 1; q > 0; q--) {
    const j = Math.floor(R() * (q + 1));
    [ord[q], ord[j]] = [ord[j], ord[q]];
  }
  ord.forEach((fi, k) => {
    fishList[fi].o = plan[k];
    fishList[fi].k = k;
  });

  return { fishList, ord, N };
}

function drawFish(ctx, x, y, r, dir, fillCol, darkCol, alpha, tailWave, isNight) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.globalAlpha = alpha;

  ctx.fillStyle = darkCol;
  ctx.beginPath();
  ctx.moveTo(-r * 1.1, 0);
  ctx.lineTo(-r * 2.1, -r * 0.75 + tailWave);
  ctx.lineTo(-r * 2.1, r * 0.75 + tailWave);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-r * 0.2, -r * 0.55);
  ctx.quadraticCurveTo(r * 0.25, -r * 1.25, r * 0.7, -r * 0.5);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = fillCol;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.35, r * 0.74, 0, 0, 6.2832);
  ctx.fill();

  if (isNight) {
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.ellipse(r * 0.1, r * 0.2, r * 1.0, r * 0.36, 0, 0, 6.2832);
    ctx.fill();
  }

  ctx.fillStyle = isNight ? '#0b1620' : '#0C2A33';
  ctx.beginPath();
  ctx.arc(r * 0.8, -r * 0.1, r * 0.14, 0, 6.2832);
  ctx.fill();
  ctx.restore();
}

function drawPill(ctx, x, y, w, h, fill, stroke, alpha) {
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, h * 0.3);
  else ctx.rect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawText(ctx, s, x, y, font, col, align = 'left', alpha = 1) {
  ctx.globalAlpha = alpha;
  ctx.font = font;
  ctx.fillStyle = col;
  ctx.textAlign = align;
  ctx.fillText(s, x, y);
  ctx.globalAlpha = 1;
}

/**
 * Draws a single frame of the PhishSim pond. Shared between the live 2D canvas loop
 * and the static reduced-motion / small-phone stage cards.
 */
function drawPondFrame(ctx, state) {
  const { W, H, DPR, mob, sp, t, kMotion, theme, sim, roleIdx, drops, reds, inOut } = state;
  const isNight = theme.isNight;
  const { fishList, N } = sim;

  const CX = mob ? [0.27, 0.73, 0.27, 0.73] : [0.5, 0.8, 0.56, 0.86];
  const CY = mob ? [0.47, 0.45, 0.64, 0.66] : [0.36, 0.3, 0.7, 0.66];
  const RX = mob ? W * 0.18 : W * 0.085;
  const RY = mob ? H * 0.05 : H * 0.105;
  const lx = mob ? W * 0.5 : W * 0.65;

  const t6 = clamp((sp - 0.04) / 0.9, 0, 0.9999) * 6;
  const si = Math.floor(t6);
  const sf = t6 - si;

  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, W, H);

  // Water backdrop
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  if (isNight) {
    grad.addColorStop(0, '#10303D');
    grad.addColorStop(0.35, '#0B2230');
    grad.addColorStop(1, '#06121C');
  } else {
    grad.addColorStop(0, '#D5EBE8');
    grad.addColorStop(1, '#8FC1BE');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Subtle depth bands (night only; day stays calm and printed)
  if (isNight) {
    for (let b = 0; b < 5; b++) {
      const by = H * (0.18 + b * 0.17) + Math.sin(t * 0.25 * kMotion + b * 1.7) * 14;
      const bg = ctx.createLinearGradient(0, by - 24, 0, by + 24);
      bg.addColorStop(0, 'rgba(120,200,210,0)');
      bg.addColorStop(0.5, 'rgba(120,200,210,0.035)');
      bg.addColorStop(1, 'rgba(120,200,210,0)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, by - 24, W, 48);
    }
  }

  // Water surface wave
  const sy = H * 0.045;
  ctx.strokeStyle = isNight ? 'rgba(160,220,230,0.28)' : 'rgba(12,42,51,0.25)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 8) {
    const yy = sy + Math.sin(x * 0.02 + t * 1.1 * kMotion) * 2;
    if (x === 0) ctx.moveTo(x, yy);
    else ctx.lineTo(x, yy);
  }
  ctx.stroke();

  if (isNight) {
    ctx.fillStyle = 'rgba(8,20,30,0.55)';
    ctx.fillRect(0, 0, W, sy - 3);
    for (let m = 0; m < 26; m++) {
      const mx = (m * 97.3 + t * 3 * kMotion) % W;
      const my = (((m * 61.7) % H) + t * (6 + (m % 5)) * kMotion) % H;
      ctx.fillStyle = 'rgba(190,230,235,0.12)';
      ctx.fillRect(mx, my, 2, 2);
    }
  }

  // Stage levels
  let fa = 1;
  if (t6 < 0.6) fa = 0.5;
  else if (t6 < 1) fa = lerp(0.5, 1, (t6 - 0.6) / 0.4);
  else if (t6 > 5) fa = lerp(1, 0.28, clamp(t6 - 5, 0, 1));

  const ST3 = clamp(Math.min((t6 - 2.75) / 0.25, (4.35 - t6) / 0.3), 0, 1);
  const LY = [0.15, 0.17, 0.27, 0.31, 0.26, -0.06];
  const li = Math.min(5, si);
  let ly = H * lerp(LY[li], LY[Math.min(5, li + 1)], clamp((sf - 0.65) / 0.35, 0, 1));
  if (si === 5) ly = H * lerp(0.26, -0.08, clamp(sf * 1.6, 0, 1));
  const lyy = ly + Math.sin(t * 1.3 * kMotion) * 4;
  const lxx = lx + Math.sin(t * 0.7 * kMotion) * 5;

  const cx = CX.map((v) => v * W);
  const cy = CY.map((v) => v * H);

  // Stage 4: Sandbox Tank & Locked Live SMTP Gate
  const tl = W * (mob ? 0.04 : 0.355);
  const tr = W * 0.985;
  const tt2 = H * (mob ? 0.3 : 0.1);
  const tb = H * (mob ? 0.76 : 0.9);
  if (ST3 > 0.01) {
    ctx.globalAlpha = ST3;
    ctx.fillStyle = isNight ? 'rgba(110,200,215,0.05)' : 'rgba(10,102,112,0.06)';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(tl, tt2, tr - tl, tb - tt2, 18);
    else ctx.rect(tl, tt2, tr - tl, tb - tt2);
    ctx.fill();
    ctx.strokeStyle = isNight ? 'rgba(120,215,225,0.5)' : theme.teal;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.globalAlpha = 1;

    drawText(
      ctx,
      'SANDBOX MODE · NOTHING REAL IS SENT',
      tl + 16,
      tt2 + 22,
      `600 12px ${MONO}`,
      theme.teal,
      'left',
      ST3
    );

    const gx = tl;
    ctx.globalAlpha = ST3;
    ctx.strokeStyle = theme.red;
    ctx.setLineDash([6, 7]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx, tt2 + 40);
    ctx.lineTo(gx, tb - 10);
    ctx.stroke();
    ctx.setLineDash([]);

    const lyk = (tt2 + tb) / 2;
    ctx.fillStyle = theme.red;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(gx - 11, lyk - 4, 22, 18, 4);
    else ctx.rect(gx - 11, lyk - 4, 22, 18);
    ctx.fill();
    ctx.strokeStyle = theme.red;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(gx, lyk - 4, 7, Math.PI, 0);
    ctx.stroke();
    ctx.globalAlpha = 1;

    drawText(
      ctx,
      'LIVE SMTP · LOCKED',
      mob ? gx + 18 : gx - 18,
      lyk + 40,
      `600 12px ${MONO}`,
      theme.red,
      mob ? 'left' : 'right',
      ST3
    );
  }

  // Stage 2: Department school outlines + persistent subtle labels through Stage 5
  const la = clamp(Math.min((t6 - 0.85) / 0.25, (2.7 - t6) / 0.35), 0, 1);
  const labelAlpha =
    t6 >= 0.85 && t6 < 5.05
      ? Math.max(la, clamp(Math.min((t6 - 0.85) / 0.25, (5.05 - t6) / 0.3), 0, 1) * 0.68)
      : 0;
  if (la > 0.01 || labelAlpha > 0.01) {
    DEPARTMENTS.forEach((d, i) => {
      const dCol = isNight ? d.night : d.day;
      if (la > 0.01) {
        ctx.globalAlpha = la;
        ctx.strokeStyle = dCol;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.ellipse(cx[i], cy[i], RX * 1.28, RY * 1.45, 0, 0, 6.2832);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
      }
      if (labelAlpha > 0.01) {
        drawText(
          ctx,
          `${d.name} · ${d.count}`,
          cx[i],
          cy[i] - RY * 1.45 - 8,
          `600 12px ${MONO}`,
          isNight ? dCol : theme.deep,
          'center',
          labelAlpha
        );
      }
    });
  }

  // Stage 1: Sonar rings
  const sa = clamp(1 - (t6 - 0.88) / 0.22, 0, 1);
  if (sa > 0.01) {
    for (let q2 = 0; q2 < 3; q2++) {
      const ph = (t * 0.35 * kMotion + q2 / 3) % 1;
      ctx.strokeStyle = isNight
        ? `rgba(79,209,197,${0.34 * (1 - ph) * sa})`
        : `rgba(10,102,112,${0.32 * (1 - ph) * sa})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(mob ? W * 0.5 : W * 0.68, H * 0.5, ph * Math.max(W, H) * 0.45, 0, 6.2832);
      ctx.stroke();
    }
  }

  // Stage 5: Fish outcomes driven directly by scroll t6
  const proc = t6 < 4 ? 0 : t6 < 5 ? (t6 - 4) * N * 1.15 : N + 10;
  const repS = [0, 0, 0, 0];
  fishList.forEach((f) => {
    if (f.o === 'R' && f.k < Math.floor(proc)) repS[f.di]++;
  });

  fishList.forEach((f) => {
    const d = DEPARTMENTS[f.di];
    const ang = t * f.sp * 0.9 * kMotion + f.ph;
    let x = cx[f.di] + f.ox * RX + Math.sin(ang) * (mob ? 7 : 12);
    let y = cy[f.di] + f.oy * RY + Math.cos(ang * 0.8) * (mob ? 4 : 7);
    let dir = Math.cos(ang) > 0 ? 1 : -1;
    const r = (mob ? 5.4 : 8) * f.r;
    let col = isNight ? d.night : d.day;
    let dk = isNight ? d.nightDark : d.dayDark;
    const away = Math.sign(x - lxx) || 1;
    const age = clamp(proc - f.k, 0, 1);
    const done = f.k < Math.floor(proc);

    const prot = Math.min(3, repS[f.di]);
    if (prot && !(f.o === 'R' && done)) {
      x += away * prot * (mob ? 3 : 5);
      dir = away;
    }
    if (age > 0) {
      if (f.o === 'C') {
        col = theme.red;
        dk = isNight ? '#A63A31' : '#9B2C22';
        y -= age * H * 0.07;
      } else if (f.o === 'R') {
        x += away * age * (mob ? 8 : 16);
        dir = away;
      }
    }

    const tw = Math.sin(t * 7 * kMotion + f.ph) * r * 0.28;
    if (age > 0 && f.o === 'C') {
      ctx.strokeStyle = isNight ? 'rgba(255,120,105,0.7)' : 'rgba(214,72,58,0.75)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x + dir * r * 1.3, y - r * 0.2);
      ctx.lineTo(x + dir * r * 1.3, sy);
      ctx.stroke();
    }

    drawFish(ctx, x, y, r, dir, col, dk, fa, tw, isNight);

    if (age > 0 && f.o === 'R') {
      ctx.strokeStyle = isNight
        ? `rgba(79,209,197,${(1 - age) * 0.9})`
        : `rgba(10,102,112,${(1 - age) * 0.9})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(x, y, r * (1.5 + age * 3), 0, 6.2832);
      ctx.stroke();
      if (done) {
        ctx.globalAlpha = fa;
        ctx.fillStyle = theme.teal;
        ctx.beginPath();
        ctx.moveTo(x, y - r * 1.5);
        ctx.lineTo(x + r * 0.7, y - r * 2.4);
        ctx.lineTo(x - r * 0.7, y - r * 2.4);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }

    if (age > 0 && f.o === 'O' && done) {
      ctx.strokeStyle = theme.amber;
      ctx.globalAlpha = fa;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(x, y - r * 1.9, r * 0.45, 0, 6.2832);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  });

  // Drops & red SMTP bounce particles
  drops.forEach((dp) => {
    const kk2 = clamp(dp.t, 0, 1);
    const px = lerp(dp.x, dp.tx, kk2);
    const py = lerp(dp.y, dp.ty, kk2 * kk2);
    if (kk2 < 1) {
      ctx.fillStyle = dp.c;
      ctx.globalAlpha = 0.9 * ST3;
      ctx.beginPath();
      ctx.arc(px, py, 3.2, 0, 6.2832);
      ctx.fill();
      ctx.globalAlpha = 1;
    } else {
      const rr2 = (dp.t - 1) * 38;
      ctx.strokeStyle = dp.c;
      ctx.globalAlpha = clamp(1 - (dp.t - 1) * 1.6, 0, 1) * 0.7 * ST3;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(dp.tx, dp.ty, rr2, rr2 * 0.4, 0, 0, 6.2832);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  });

  reds.forEach((rd) => {
    ctx.globalAlpha = rd.b ? clamp(1 - rd.t * 1.1, 0, 1) : 1;
    ctx.fillStyle = theme.red;
    ctx.beginPath();
    ctx.arc(rd.x, rd.y, 5, 0, 6.2832);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(rd.x - 5, rd.y);
    ctx.lineTo(rd.x - 17, rd.y - 5);
    ctx.lineTo(rd.x - 17, rd.y + 5);
    ctx.closePath();
    ctx.fill();
    if (rd.b) {
      ctx.strokeStyle = theme.red;
      ctx.globalAlpha = clamp(0.8 - rd.t, 0, 1);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(tl, rd.y, rd.t * 26, rd.t * 26, 0, 0, 6.2832);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  });

  // Fishing line, role-coloured bait, and hook
  const activeDep = si === 2 ? DEPARTMENTS[roleIdx] : null;
  const baitColor = activeDep ? (isNight ? activeDep.night : activeDep.day) : theme.amber;
  ctx.strokeStyle = isNight ? 'rgba(215,235,240,0.55)' : 'rgba(12,42,51,0.45)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(lxx, 0);
  ctx.lineTo(lxx, lyy);
  ctx.stroke();

  if (lyy > sy) {
    ctx.fillStyle = baitColor;
    ctx.beginPath();
    ctx.moveTo(lxx, lyy - 2);
    ctx.lineTo(lxx - 9, lyy + 14);
    ctx.lineTo(lxx + 9, lyy + 14);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = isNight ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.moveTo(lxx, lyy);
    ctx.lineTo(lxx - 3, lyy + 9);
    ctx.lineTo(lxx + 3, lyy + 9);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = theme.deep;
    ctx.beginPath();
    ctx.arc(lxx, lyy + 1, 1.6, 0, 6.2832);
    ctx.fill();

    ctx.strokeStyle = isNight ? '#D7EBF0' : theme.deep;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(lxx, lyy + 14);
    ctx.lineTo(lxx, lyy + 24);
    ctx.arc(lxx - 6, lyy + 24, 6, 0, Math.PI * 0.95);
    ctx.stroke();
  }

  // Stage 1: Six PhishRecon check chips
  const ca = clamp(1 - (t6 - 0.92) / 0.16, 0, 1);
  if (ca > 0.01 && t6 > 0.01) {
    const cw = mob ? W * 0.44 : 168;
    const ch = mob ? 44 : 46;
    const gap = 10;
    const cols = mob ? 2 : 3;
    const ax = mob ? W * 0.04 : W * 0.38;
    const ay = mob ? H * 0.08 : H * 0.11;
    let tot = 0;

    RECON_CHECKS.forEach((c2, i) => {
      const on = clamp((t6 - 0.01 - i * 0.08) / 0.12, 0, 1);
      if (on <= 0) return;
      const x = ax + (i % cols) * (cw + gap);
      const y = ay + Math.floor(i / cols) * (ch + gap) + (1 - on) * 8;
      drawPill(
        ctx,
        x,
        y,
        cw,
        ch,
        isNight ? '#0E2230' : '#F6FAF9',
        isNight ? 'rgba(120,215,225,0.4)' : '#C9D9D6',
        on * ca
      );
      drawText(
        ctx,
        c2[0],
        x + 10,
        y + 18,
        `500 12px ${MONO}`,
        isNight ? '#9DB7BE' : '#55717A',
        'left',
        on * ca
      );
      drawText(
        ctx,
        `${Math.round(c2[1] * on)} / ${c2[2]}`,
        x + 10,
        y + 37,
        `600 14px ${MONO}`,
        c2[1] >= c2[2] * 0.8 ? theme.teal : theme.amber,
        'left',
        on * ca
      );
      tot += c2[1] * on;
    });

    const rows = Math.ceil(6 / cols);
    const sy2 = ay + rows * (ch + gap) + 12;
    const score = Math.round(tot);
    const scoreLabel = score < 50 ? `PhishRecon · ${score} / 100 · Not enough data` : `PhishRecon · ${score} / 100`;
    drawText(ctx, scoreLabel, ax, sy2 + 14, `700 20px ${DISP}`, theme.text, 'left', ca);
    drawText(ctx, 'sample domain · 6 checks', ax, sy2 + 34, `400 12px ${MONO}`, theme.muted, 'left', ca);
  }

  // Stage 2: CSV label
  if (t6 > 1.0 && t6 < 1.85) {
    drawText(
      ctx,
      'employees.csv  →  48 people · 4 departments',
      mob ? W * 0.04 : W * 0.38,
      mob ? H * 0.09 : H * 0.1,
      `500 12px ${MONO}`,
      theme.deep,
      'left',
      clamp(Math.min((t6 - 1.0) / 0.15, (1.85 - t6) / 0.2), 0, 1)
    );
  }

  // Stage 6: Report-rate ring
  const ga = inOut ? 0 : clamp((t6 - 5) / 0.25, 0, 1);
  if (ga > 0) {
    const gx2 = mob ? W * 0.5 : W * 0.66;
    const gy2 = mob ? H * 0.36 : H * 0.45;
    const GR = Math.min(W, H) * (mob ? 0.19 : 0.24);
    const segs = [
      ['R', theme.teal],
      ['C', theme.red],
      ['O', theme.amber],
      ['I', isNight ? '#3A4C63' : '#9FB8B4']
    ];
    let a0 = -Math.PI / 2;
    ctx.lineWidth = mob ? 14 : 20;
    ctx.strokeStyle = isNight ? 'rgba(255,255,255,0.07)' : 'rgba(12,42,51,0.1)';
    ctx.beginPath();
    ctx.arc(gx2, gy2, GR, 0, 6.2832);
    ctx.stroke();

    segs.forEach(([key, col]) => {
      const an = (COUNTS[key] / N) * 6.2832 * ga;
      ctx.strokeStyle = col;
      ctx.beginPath();
      ctx.arc(gx2, gy2, GR, a0, a0 + Math.max(0, an - 0.03));
      ctx.stroke();
      a0 += an;
    });

    drawText(
      ctx,
      `${Math.round((COUNTS.R / N) * 100 * ga)}%`,
      gx2,
      gy2 + GR * 0.12,
      `700 ${Math.round(GR * 0.54)}px ${DISP}`,
      theme.text,
      'center',
      ga
    );
    drawText(
      ctx,
      'REPORTED · SAMPLE RUN',
      gx2,
      gy2 + GR * 0.38,
      `600 12px ${MONO}`,
      theme.teal,
      'center',
      ga
    );

    const legend = [
      ['reported', theme.teal, COUNTS.R],
      ['clicked', theme.red, COUNTS.C],
      ['opened', theme.amber, COUNTS.O],
      ['ignored', theme.muted, COUNTS.I]
    ];
    legend.forEach((e, i) => {
      const xx = gx2 - GR + i * (GR * 0.68);
      ctx.globalAlpha = ga;
      ctx.fillStyle = e[1];
      ctx.fillRect(xx - 8, gy2 + GR + 27, 8, 8);
      drawText(ctx, `${e[0]} ${e[2]}`, xx + 4, gy2 + GR + 35, `500 12px ${MONO}`, theme.text, 'left', ga);
    });
  }
}

function LureAvatar() {
  const [srcIdx, setSrcIdx] = useState(0);
  const sources = ['/photos/lure-mascot.svg', '/photos/lure-mascot.webp'];

  if (srcIdx >= sources.length) {
    return <span className="lav" aria-hidden="true" />;
  }

  return (
    <img
      className="lav-img"
      src={sources[srcIdx]}
      alt=""
      aria-hidden="true"
      onError={() => setSrcIdx((i) => i + 1)}
    />
  );
}

function StaticPondStageCanvas({ stageIndex, theme }) {
  const canvasRef = useRef(null);
  const simRef = useRef(null);
  if (!simRef.current) simRef.current = buildPondSimulation();

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const W = 640;
    const H = 320;
    const DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    cv.width = Math.round(W * DPR);
    cv.height = Math.round(H * DPR);
    const sp = 0.04 + ((stageIndex + 0.55) / 6) * 0.9;
    drawPondFrame(ctx, {
      W,
      H,
      DPR,
      mob: false,
      sp,
      t: 2.2,
      kMotion: 0,
      theme,
      sim: simRef.current,
      roleIdx: 0,
      drops: [],
      reds: [],
      inOut: false
    });
  }, [stageIndex, theme]);

  return <canvas ref={canvasRef} className="pond-static-cv" aria-hidden="true" />;
}

export default function PhishPondSection({ onOpenProject }) {
  const theme = useSceneTheme();
  const wrapRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const heroRef = useRef(null);
  const logRef = useRef(null);

  const [activeStage, setActiveStage] = useState(0);
  const railRefs = useRef({ fill: React.createRef(), dot: React.createRef() });
  const [inHero, setInHero] = useState(true);
  const [inOutro, setInOutro] = useState(false);
  const [castCueDismissed, setCastCueDismissed] = useState(false);
  const [lureRoleIdx, setLureRoleIdx] = useState(0);
  const [lureTyped, setLureTyped] = useState({ subj: '', body: '' });
  const [outroCounts, setOutroCounts] = useState({ R: 0, C: 0 });

  const [reducedOrTiny, setReducedOrTiny] = useState(() => {
    if (typeof window === 'undefined') return false;
    const rm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    return Boolean(rm || window.innerWidth < 360);
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const update = () => {
      setReducedOrTiny(Boolean(mq?.matches || window.innerWidth < 360));
    };
    window.addEventListener('resize', update);
    if (mq?.addEventListener) mq.addEventListener('change', update);
    return () => {
      window.removeEventListener('resize', update);
      if (mq?.removeEventListener) mq.removeEventListener('change', update);
    };
  }, []);

  useEffect(() => {
    if (reducedOrTiny) return;
    const wrap = wrapRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sim = buildPondSimulation();
    let W = 1;
    let H = 1;
    let DPR = 1;
    let mob = false;

    function resize() {
      W = stage.clientWidth;
      H = stage.clientHeight;
      if (!W || !H) return;
      DPR = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      mob = W < 760;
    }

    let currentTheme = getSceneTheme();
    const unsubTheme = subscribeSceneTheme((nextTheme) => {
      currentTheme = nextTheme;
    });

    const drops = [];
    const reds = [];
    let nextRed = 0;
    let nextDrop = 0;
    let procPrev = 0;
    let t = 0;
    let sp = 0;
    let clock = performance.now();
    let lastStage = -1;
    let lastProg = -1;
    let lastHero = true;
    let lastOutro = false;
    let lastRole = -1;
    let lastSubj = '';
    let lastBody = '';
    let lastR = -1;
    let lastC = -1;
    let cueGone = false;
    let rafId = 0;
    let isVisible = true;
    let disposed = false;

    const logMsgs = {
      R: () => [currentTheme.teal, 'reported · the school is warned'],
      C: () => [currentTheme.red, 'clicked · lands on the learning page'],
      O: () => [currentTheme.amber, 'opened the email'],
      I: () => [currentTheme.muted, 'ignored it']
    };

    function addLog(col, txt) {
      const el = logRef.current;
      if (!el || !el.offsetParent) return;
      const d = document.createElement('div');
      const dot = document.createElement('i');
      dot.style.background = col;
      const span = document.createElement('span');
      span.textContent = txt;
      d.appendChild(dot);
      d.appendChild(span);
      d.dataset.t = String(performance.now());
      el.appendChild(d);
      while (el.children.length > 4) el.removeChild(el.firstChild);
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

    function frame() {
      if (disposed || !isVisible || document.hidden) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(frame);

      const r = wrap.getBoundingClientRect();
      const sh = window.innerHeight - TOP_OFFSET;
      if (!(r.bottom > 0 && r.top < window.innerHeight) || wrap.closest('[inert]')) return;
      if (!W || W !== stage.clientWidth || H !== stage.clientHeight) resize();

      const now = performance.now();
      const dt = Math.min((now - clock) / 1000, 0.05);
      clock = now;
      t += dt;

      const span = Math.max(1, wrap.offsetHeight - sh);
      const scrolledPx = TOP_OFFSET - r.top;
      if (!cueGone && scrolledPx >= 40) {
        cueGone = true;
        setCastCueDismissed(true);
      }

      const pT = clamp(scrolledPx / span, 0, 1);
      sp += (pT - sp) * Math.min(1, dt * 6);
      if (Math.abs(pT - lastProg) > 0.004) {
        lastProg = pT;
        updateScrollRail(railRefs.current, pT);
      }

      const heroNow = sp < 0.03;
      const outroNow = sp > 0.95;
      const t6 = clamp((sp - 0.04) / 0.9, 0, 0.9999) * 6;
      const si = Math.floor(t6);
      const sf = t6 - si;

      if (si !== lastStage) {
        lastStage = si;
        setActiveStage(si);
      }
      if (heroNow !== lastHero) {
        lastHero = heroNow;
        setInHero(heroNow);
      }
      if (outroNow !== lastOutro) {
        lastOutro = outroNow;
        setInOutro(outroNow);
      }
      if (heroRef.current) {
        heroRef.current.style.opacity = heroNow ? '1' : '0';
        heroRef.current.style.transform = `translateY(calc(-50% + ${heroNow ? 0 : -20}px))`;
      }

      // Stage 3: Lure AI role typing driven by scroll (finishes typing early in each role slice)
      let roleIdx = 0;
      if (!heroNow && !outroNow && si === 2) {
        roleIdx = Math.min(3, Math.floor(sf * 4));
        const qf = clamp((sf * 4 - roleIdx) * 2.4, 0, 1);
        const D = DEPARTMENTS[roleIdx];
        const full = `${D.subj}\u0001${D.body}`;
        const part = full.slice(0, Math.floor(full.length * qf)).split('\u0001');
        const subj = part[0] || '';
        const body = part[1] || '';
        if (roleIdx !== lastRole) {
          lastRole = roleIdx;
          setLureRoleIdx(roleIdx);
        }
        if (subj !== lastSubj || body !== lastBody) {
          lastSubj = subj;
          lastBody = body;
          setLureTyped({ subj, body });
        }
      }

      // Stage 4: Sandbox tank drops & red SMTP bounce
      const tl = W * (mob ? 0.04 : 0.355);
      const tt2 = H * (mob ? 0.3 : 0.1);
      const tb = H * (mob ? 0.76 : 0.9);
      const CX = mob ? [0.27, 0.73, 0.27, 0.73] : [0.5, 0.8, 0.56, 0.86];
      const CY = mob ? [0.47, 0.45, 0.64, 0.66] : [0.36, 0.3, 0.7, 0.66];
      const RX = mob ? W * 0.18 : W * 0.085;
      const RY = mob ? H * 0.05 : H * 0.105;
      const lxx = (mob ? W * 0.5 : W * 0.65) + Math.sin(t * 0.7) * 5;
      const ly = H * 0.31;

      if (si === 3 && !outroNow) {
        nextRed -= dt;
        if (nextRed <= 0) {
          reds.push({
            x: tl - (mob ? 20 : 150),
            y: tt2 + 60 + Math.random() * Math.max(40, tb - tt2 - 120),
            vx: 90,
            b: 0,
            t: 0
          });
          nextRed = 1.9;
        }
        nextDrop -= dt;
        if (nextDrop <= 0) {
          const di2 = Math.floor(Math.random() * 4);
          const dep = DEPARTMENTS[di2];
          drops.push({
            x: lxx,
            y: ly + 16,
            tx: CX[di2] * W + (Math.random() - 0.5) * RX,
            ty: CY[di2] * H + (Math.random() - 0.5) * RY,
            t: 0,
            c: currentTheme.isNight ? dep.night : dep.day
          });
          nextDrop = 0.7;
        }
      } else {
        reds.length = 0;
      }

      for (let q3 = drops.length - 1; q3 >= 0; q3--) {
        drops[q3].t += dt * 1.4;
        if (drops[q3].t > 1.7) drops.splice(q3, 1);
      }
      for (let q3 = reds.length - 1; q3 >= 0; q3--) {
        const rd = reds[q3];
        rd.x += rd.vx * dt * (rd.b ? -0.6 : 1);
        if (!rd.b && rd.x >= tl - 4) {
          rd.b = 1;
          rd.t = 0;
          addLog(currentTheme.red, 'live SMTP · blocked, sandbox only');
        }
        if (rd.b) rd.t += dt;
        if (rd.b && rd.t > 1) reds.splice(q3, 1);
      }

      // Stage 5: Bite counts & logs driven by scroll position (scrolling back undoes it)
      const proc = t6 < 4 ? 0 : t6 < 5 ? (t6 - 4) * sim.N * 1.15 : sim.N + 10;
      const pn = Math.floor(proc);
      if (pn < procPrev && logRef.current) {
        logRef.current.innerHTML = '';
      } else if (pn > procPrev && t6 >= 4 && t6 < 5.3) {
        for (let kk = procPrev; kk < Math.min(pn, sim.N); kk++) {
          const fo = sim.fishList[sim.ord[kk]];
          if (kk % 3 === 0 || fo.o === 'R' || fo.o === 'C') {
            const [col, msg] = logMsgs[fo.o]();
            addLog(col, `${DEPARTMENTS[fo.di].name} · ${msg}`);
          }
        }
      }
      procPrev = pn;
      if (t6 < 4) procPrev = 0;
      trimLogs();

      let cR = 0;
      let cC = 0;
      if (t6 >= 5) {
        cR = COUNTS.R;
        cC = COUNTS.C;
      } else {
        sim.fishList.forEach((f) => {
          if (f.k < Math.min(pn, sim.N)) {
            if (f.o === 'R') cR++;
            else if (f.o === 'C') cC++;
          }
        });
      }
      if (cR !== lastR || cC !== lastC) {
        lastR = cR;
        lastC = cC;
        setOutroCounts({ R: cR, C: cC });
      }

      drawPondFrame(ctx, {
        W,
        H,
        DPR,
        mob,
        sp,
        t,
        kMotion: 1,
        theme: currentTheme,
        sim,
        roleIdx,
        drops,
        reds,
        inOut: outroNow
      });
    }

    const startLoop = () => {
      if (!rafId && !disposed && isVisible && !document.hidden) {
        clock = performance.now();
        rafId = requestAnimationFrame(frame);
      }
    };

    const ro = new ResizeObserver(resize);
    ro.observe(stage);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) startLoop();
        else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.01 }
    );
    io.observe(wrap);

    const onVis = () => {
      if (!document.hidden && isVisible) startLoop();
    };
    document.addEventListener('visibilitychange', onVis);

    resize();
    startLoop();

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      unsubTheme();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [reducedOrTiny]);

  const seekStage = (i) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const clampedIdx = Math.max(0, Math.min(PHISH_STAGES.length - 1, i));
    const sh = window.innerHeight - TOP_OFFSET;
    const span = Math.max(1, wrap.offsetHeight - sh);
    const p = 0.04 + ((clampedIdx + 0.15) / PHISH_STAGES.length) * 0.9;
    const targetY = wrap.getBoundingClientRect().top + window.scrollY + span * p - TOP_OFFSET + 4;
    if (window.lenis) {
      window.lenis.scrollTo(targetY, { immediate: reducedOrTiny, duration: 1.0 });
    } else {
      window.scrollTo({ top: targetY, behavior: reducedOrTiny ? 'auto' : 'smooth' });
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
      window.lenis.scrollTo(targetY, { immediate: reducedOrTiny, duration: 1.1 });
    } else {
      window.scrollTo({ top: targetY, behavior: reducedOrTiny ? 'auto' : 'smooth' });
    }
  };

  const { playing, toggleTour, stopTour } = useSectionTour({
    wrapRef,
    durationMs: 12000,
    endProgress: 0.97
  });

  const stageVars = {
    '--gbg': theme.isNight ? '#06121C' : '#D5EBE8',
    '--gpanel': theme.isNight ? '#0E1C2A' : '#F6FAF9',
    '--gborder': theme.isNight ? 'rgba(120, 215, 225, 0.32)' : '#C9D9D6',
    '--gink': theme.text,
    '--gmu': theme.muted,
    '--gac': theme.isNight ? theme.amber : theme.teal,
    '--gok': theme.teal,
    '--gbad': theme.red
  };

  // Fallback for prefers-reduced-motion or very small phones (< 360px)
  if (reducedOrTiny) {
    return (
      <section className="s sr-sec pond-static wrap" id="phishsim-pond" style={stageVars}>
        <div className="aegis-static-head">
          <div>
            <span className="mono">Kavy Sharma · PhishSim AI</span>
            <h2 className="gh">Fishing for who reports.</h2>
            <p className="aegis-static-sub">
              A phishing drill is a day of fishing. Six stages from domain reconnaissance to the report-rate briefing.
            </p>
          </div>
          <span className="gchip">The pond · six stages</span>
        </div>

        <ol className="pond-static-grid">
          {PHISH_STAGES.map((st, idx) => (
            <li key={st.name} className="pond-static-card">
              <StaticPondStageCanvas stageIndex={idx} theme={theme} />
              <div className="pond-static-body">
                <span className="n">Stage {idx + 1} of {PHISH_STAGES.length} · {st.name}</span>
                <h3>{st.title}</h3>
                <p>{st.summary}</p>
                <div className="x">{st.detail}</div>
              </div>
            </li>
          ))}
        </ol>

        <div className="aegis-static-outro">
          <div className="oc">
            <h3>Measure who reports, not only who clicks.</h3>
            <div className="stats">
              <div>
                <b>{COUNTS.R}</b>
                <span>reported (sample run)</span>
              </div>
              <div>
                <b>{COUNTS.C}</b>
                <span>clicked (sample run)</span>
              </div>
              <div>
                <b>37</b>
                <span>automated tests</span>
              </div>
              <div>
                <b>0</b>
                <span>real emails sent in the public demo</span>
              </div>
            </div>
            <p className="gfoot2">Public demo is Sandbox Mode.</p>
          </div>
          <figure className="board">
            <img
              src={theme.isNight ? '/a/ph-dash-night.webp' : '/a/ph-dash-day.webp'}
              alt="PhishSim AI campaign dashboard"
            />
            <figcaption>The real dashboard. The report rate leads.</figcaption>
          </figure>
        </div>
      </section>
    );
  }

  const stageObj = PHISH_STAGES[activeStage] || PHISH_STAGES[0];
  const showLureChat = !inHero && !inOutro && activeStage === 2;
  const activeDept = DEPARTMENTS[lureRoleIdx] || DEPARTMENTS[0];

  return (
    <section
      ref={wrapRef}
      className={`pin pond-pin ${theme.isNight ? 'is-night' : 'is-day'}`}
      id="phishsim-pond"
      aria-label="PhishSim AI fishing pond"
    >
      <div ref={stageRef} className="gstage pond" style={stageVars}>
        <canvas ref={canvasRef} />
        <div className="ghud">
          <div className="gtop">
            <span>Kavy Sharma &middot; PhishSim</span>
            <div className="gtop-actions">
              <span className="gchip">The pond &middot; six stages</span>
              <button
                type="button"
                className={`gtour ${playing ? 'on' : ''}`}
                onClick={toggleTour}
                aria-pressed={playing}
                aria-label={playing ? 'Pause PhishSim tour' : 'Play guided tour of the six stages'}
              >
                {playing ? '⏸ Pause' : '▶ Play tour'}
              </button>
              {!inHero && !inOutro && (
                <div className="pond-step-nav" role="group" aria-label="Step through PhishSim stages">
                  <button
                    type="button"
                    className="gcard-next"
                    disabled={activeStage === 0}
                    onClick={() => seekStage(activeStage - 1)}
                    aria-label="Previous stage"
                  >
                    &uarr; Prev
                  </button>
                  <button
                    type="button"
                    className="gcard-next"
                    disabled={activeStage >= PHISH_STAGES.length - 1}
                    onClick={() => seekStage(activeStage + 1)}
                    aria-label="Next stage"
                  >
                    Next &darr;
                  </button>
                </div>
              )}
              <button
                type="button"
                className="gskip"
                onClick={handleSkip}
                aria-label="Skip PhishSim pond section"
              >
                Skip PhishSim &darr;
              </button>
            </div>
          </div>

          <div className="gmid">
            <div ref={heroRef} className="ghero">
              <h2>Fishing for who reports.</h2>
              <p>
                A phishing drill is a day of fishing. Cast the bait, watch who bites, and count who warned the school.
              </p>
              {!castCueDismissed && (
                <div className="scroll-cast-cue" aria-hidden="true">
                  <i />
                  <span>Scroll to cast &darr;</span>
                </div>
              )}
            </div>

            <ScrollRail
              variant="lure"
              items={PHISH_STAGES.map((s) => s.name)}
              activeIndex={activeStage}
              railRefs={railRefs.current}
              hidden={inOutro}
              onSelect={seekStage}
            />

            {/* Lure AI Chat Card (Stage 3) */}
            <div className={`lc ${showLureChat ? 'on' : ''}`} aria-live="polite">
              <div className="lh">
                <LureAvatar />
                <b>Lure</b>
                <i>AI &middot; sample output</i>
              </div>
              <div className="lp">
                {DEPARTMENTS.map((d, idx) => (
                  <span
                    key={d.name}
                    className={idx === lureRoleIdx ? 'on' : ''}
                    style={{ '--c': theme.isNight ? d.night : d.day }}
                  >
                    {d.name}
                  </span>
                ))}
              </div>
              <div className="lq">Write a bait for {activeDept.name}.</div>
              <div className="la">
                <u>{lureTyped.subj}</u>
                <span>{lureTyped.body}</span>
              </div>
              <div className="lf">Links in the bait are placeholders. Nothing real is sent.</div>
            </div>

            {/* Lure Persistent Guide Bubble */}
            <div className={`lg ${!inHero && !inOutro ? 'on' : ''}`} aria-live="polite">
              <LureAvatar />
              <p>{stageObj.lure}</p>
            </div>

            {/* Stage Card */}
            <div className={`gcard ${inHero || inOutro ? 'out' : ''}`} aria-live="polite">
              <span className="n">
                Stage {activeStage + 1} of {PHISH_STAGES.length} &middot; {stageObj.name}
              </span>
              <h3>{stageObj.title}</h3>
              <p>{stageObj.summary}</p>
              <div className="gcard-x">{stageObj.detail}</div>
            </div>

            <div ref={logRef} className="glog" aria-live="off" style={{ opacity: inOutro ? 0 : 1 }} />

            <div className={`gout low ${inOutro ? 'on' : ''}`}>
              <div className="oc">
                <h2>Measure who reports, not only who clicks.</h2>
                <div className="stats">
                  <div>
                    <b>{outroCounts.R}</b>
                    <span>reported (sample run)</span>
                  </div>
                  <div>
                    <b>{outroCounts.C}</b>
                    <span>clicked (sample run)</span>
                  </div>
                  <div>
                    <b>37</b>
                    <span>automated tests</span>
                  </div>
                  <div>
                    <b>0</b>
                    <span>real emails sent in the public demo</span>
                  </div>
                </div>
                <div className="gfoot2">
                  <span>Public demo is Sandbox Mode.</span>
                  {onOpenProject && (
                    <button
                      type="button"
                      className="gcard-next"
                      onClick={(e) => onOpenProject('phish', e)}
                    >
                      Full PhishSim case study &rarr;
                    </button>
                  )}
                </div>
              </div>
              <figure className="board">
                <img
                  src={theme.isNight ? '/a/ph-dash-night.webp' : '/a/ph-dash-day.webp'}
                  alt="The real PhishSim AI dashboard"
                  decoding="async"
                />
                <figcaption>The real dashboard. The report rate leads.</figcaption>
              </figure>
            </div>
          </div>

          <div className="gfoot">
            Fish and counts are an illustration of a sample run. Lure&rsquo;s text is sample output. The public demo is Sandbox Mode.
          </div>
        </div>
      </div>
    </section>
  );
}
