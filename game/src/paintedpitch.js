// paintedpitch.js — the painted pitch: one art direction for the whole
// game. A rain-soaked night pitch under floodlights, painted in layered
// translucent strokes: mowing bands, wet sheen, puddles that catch the
// light, soft white markings, and rain over everything. The camera maps
// metres to pixels; every scene in the game is this pitch seen through
// some camera, so all four screenshots share one painted world.

import { PITCH_W, PITCH_H } from './config.js';
import { rng } from './random.js';

// A camera: the world rectangle [x0,y0]-[x1,y1] stretched over a screen
// rectangle. px/py convert a world point to screen pixels.
export function makeCamera(x0, y0, x1, y1, sx0, sy0, sx1, sy1) {
  const kx = (sx1 - sx0) / (x1 - x0);
  const ky = (sy1 - sy0) / (y1 - y0);
  return {
    x0, y0, x1, y1,
    px: (x) => sx0 + (x - x0) * kx,
    py: (y) => sy0 + (y - y0) * ky,
    mx: kx, // pixels per metre, x
    my: ky, // pixels per metre, y
  };
}

export function fullPitchCamera(sx0, sy0, sx1, sy1) {
  return makeCamera(-4, -3.4, PITCH_W + 4, PITCH_H + 3.4, sx0, sy0, sx1, sy1);
}

function line(ctx, x0, y0, x1, y1) {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
}

function rectStroke(ctx, x, y, w, h) {
  ctx.strokeRect(x, y, w, h);
}

// The painted grass, its markings and the two goals. `seed` fixes the
// brush strokes and puddles so a scene is identical every render.
export function paintPitch(ctx, cam, seed) {
  const R = rng(seed);
  const left = cam.px(0), right = cam.px(PITCH_W);
  const top = cam.py(0), bottom = cam.py(PITCH_H);

  // Surround: the dark of the stadium bowl beyond the grass.
  ctx.fillStyle = '#0a1220';
  ctx.fillRect(cam.px(cam.x0) - 4, cam.py(cam.y0) - 4, (cam.x1 - cam.x0) * cam.mx + 8, (cam.y1 - cam.y0) * cam.my + 8);

  // Grass base: a deep wet green, lighter toward the middle.
  const g = ctx.createLinearGradient(left, top, left, bottom);
  g.addColorStop(0, '#17512f');
  g.addColorStop(0.5, '#1e6038');
  g.addColorStop(1, '#14452a');
  ctx.fillStyle = g;
  ctx.fillRect(left, top, right - left, bottom - top);

  // Mowing bands, painted as broad translucent strokes across the grass.
  const bandW = (right - left) / 14;
  for (let i = 0; i < 14; i++) {
    if (i % 2 === 0) continue;
    ctx.fillStyle = 'rgba(255,255,255,0.045)';
    ctx.fillRect(left + i * bandW, top, bandW, bottom - top);
  }

  // Brush grain: hundreds of short strokes, the painter's hand.
  for (let i = 0; i < 700; i++) {
    const x = left + R.next() * (right - left);
    const y = top + R.next() * (bottom - top);
    const len = 4 + R.next() * 9;
    ctx.strokeStyle = R.chance(0.5) ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)';
    ctx.lineWidth = 1;
    line(ctx, x, y, x + len, y + len * 0.18);
  }

  // Puddles: flat ellipses that catch the floodlights.
  for (let i = 0; i < 7; i++) {
    const x = left + (0.08 + R.next() * 0.84) * (right - left);
    const y = top + (0.1 + R.next() * 0.8) * (bottom - top);
    const rx = 12 + R.next() * 22;
    const ry = rx * 0.32;
    const pg = ctx.createRadialGradient(x, y, 1, x, y, rx);
    pg.addColorStop(0, 'rgba(190,220,255,0.13)');
    pg.addColorStop(1, 'rgba(190,220,255,0)');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Markings: soft chalk white, a touch of glow where the rain wets them.
  ctx.strokeStyle = 'rgba(245,248,250,0.85)';
  ctx.lineWidth = Math.max(1.4, cam.mx * 0.14);
  ctx.shadowColor = 'rgba(255,255,255,0.25)';
  ctx.shadowBlur = 3;
  rectStroke(ctx, left, top, right - left, bottom - top);
  line(ctx, cam.px(52.5), top, cam.px(52.5), bottom); // halfway line
  ctx.beginPath(); // centre circle and spot
  ctx.ellipse(cam.px(52.5), cam.py(34), 9.15 * cam.mx, 9.15 * cam.my, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(245,248,250,0.6)';
  ctx.beginPath();
  ctx.ellipse(cam.px(52.5), cam.py(34), 1.5, 1.5, 0, 0, Math.PI * 2);
  ctx.fill();
  for (const s of [1, -1]) { // both ends: boxes, six-yard, penalty spot, arc
    const gx = s === 1 ? 0 : PITCH_W;
    const dir = s === 1 ? 1 : -1;
    rectStroke(ctx, cam.px(Math.min(gx, gx + dir * 16.5)), cam.py(34 - 20.16), Math.abs(cam.px(gx + dir * 16.5) - cam.px(gx)), cam.py(34 + 20.16) - cam.py(34 - 20.16));
    rectStroke(ctx, cam.px(Math.min(gx, gx + dir * 5.5)), cam.py(34 - 9.16), Math.abs(cam.px(gx + dir * 5.5) - cam.px(gx)), cam.py(34 + 9.16) - cam.py(34 - 9.16));
    ctx.beginPath();
    ctx.ellipse(cam.px(gx + dir * 11), cam.py(34), 1.5, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cam.px(gx + dir * 11), cam.py(34), 9.15 * cam.mx, 9.15 * cam.my, 0, dir === 1 ? -0.93 : Math.PI - 0.93, dir === 1 ? 0.93 : Math.PI + 0.93);
    ctx.stroke();
  }
  ctx.shadowBlur = 0;

  // Goals: a painted net box behind each line.
  for (const s of [1, -1]) {
    const gx = s === 1 ? cam.px(0) : cam.px(PITCH_W);
    const depth = 10 * s * (s === 1 ? 1 : -1);
    const gy0 = cam.py(34 - 3.66), gy1 = cam.py(34 + 3.66);
    ctx.fillStyle = 'rgba(220,235,255,0.10)';
    ctx.fillRect(Math.min(gx, gx + depth), gy0, Math.abs(depth), gy1 - gy0);
    ctx.strokeStyle = 'rgba(240,246,255,0.55)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 3; i++) {
      const yy = gy0 + ((gy1 - gy0) * i) / 3;
      line(ctx, gx, yy, gx + depth, yy);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 2.4;
    line(ctx, gx, gy0, gx, gy1);
  }
}

// Rain over the scene: slanted streaks, denser in the light. Drawn after
// the players so the whole world sits in the same weather.
export function paintRain(ctx, seed, w, h, count) {
  const R = rng(seed);
  ctx.lineWidth = 1;
  for (let i = 0; i < count; i++) {
    const x = R.next() * w;
    const y = R.next() * h;
    const len = 9 + R.next() * 13;
    ctx.strokeStyle = `rgba(190,215,245,${0.05 + R.next() * 0.13})`;
    line(ctx, x, y, x - len * 0.32, y + len);
  }
}

// Floodlight pools and the vignette that closes the painted night in.
// Drawn over pitch and players, under the UI.
export function paintFloodlights(ctx, w, h) {
  for (const [fx, fy] of [[0.06, 0.02], [0.94, 0.02], [0.06, 0.98], [0.94, 0.98]]) {
    const g = ctx.createRadialGradient(w * fx, h * fy, 10, w * fx, h * fy, w * 0.55);
    g.addColorStop(0, 'rgba(255,236,180,0.13)');
    g.addColorStop(1, 'rgba(255,236,180,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
  const v = ctx.createRadialGradient(w / 2, h / 2, h * 0.42, w / 2, h / 2, h * 0.95);
  v.addColorStop(0, 'rgba(2,6,14,0)');
  v.addColorStop(1, 'rgba(2,6,14,0.42)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, w, h);
}
