// hud.js — the code-drawn UI layer: panels, the scoreboard bar, the
// computing banner. The HUD never draws a player or the ball; it frames
// the painted world with the numbers the match is being played by.

import { PANEL, PANEL_EDGE, TEXT, MUTED, ACCENT } from './config.js';

export function panel(ctx, x, y, w, h, alpha = 0.88) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = PANEL;
  ctx.strokeStyle = PANEL_EDGE;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function txt(ctx, s, x, y, size, colour = TEXT, align = 'left', weight = 700) {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px Arial, Helvetica, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

// The scoreboard bar every frame wears: derby name and score on the
// left, the clock in the middle, the night's running counts on the
// right. `state` is a matchscript FRAMES entry.
export function drawTopBar(ctx, state, w, fullTime = false) {
  ctx.fillStyle = 'rgba(6,10,20,0.92)';
  ctx.fillRect(0, 0, w, 64);
  ctx.fillStyle = ACCENT;
  ctx.fillRect(0, 64, w, 3);
  txt(ctx, 'RAIN DERBY', 18, 27, 15, ACCENT, 'left', 800);
  txt(ctx, `HAR ${state.scoreH} — ${state.scoreA} CIN`, 18, 54, 24, TEXT, 'left', 800);
  txt(ctx, fullTime ? 'FULL TIME' : state.clock, w / 2, 47, 34, TEXT, 'center', 800);
  txt(ctx, 'HARBOUR ATHLETIC v CINDER CITY · 11v11 · 90:00', w / 2, 22, 12.5, MUTED, 'center', 700);
  const right = `THROUGH PASSES ${state.tpPlayed}/12 · SHOTS ${state.shotsH}-${state.shotsA} · xG ${state.xgH.toFixed(2)}-${state.xgA.toFixed(2)}`;
  txt(ctx, right, w - 18, 40, 16.5, TEXT, 'right', 800);
  txt(ctx, 'ONE BALL · TWO KEEPERS IN CONTRAST KITS · RAIN, FLOODLIGHTS', w - 18, 58, 10.5, MUTED, 'right', 700);
}

// The headline banner that computes from live state (gate: no slogans —
// the arithmetic is the headline). Used on the cover for through pass
// #12: the lane, the runner's speed and the risk, multiplied out in the
// open, with the price they make.
export function drawComputingBanner(ctx, x, y, w, tp) {
  panel(ctx, x, y, w, 86, 0.94);
  txt(ctx, `THROUGH PASS #${tp.n} — PRICED LIVE`, x + 16, y + 26, 16, ACCENT, 'left', 800);
  const eq = `LANE ${tp.lane}% OPEN  x  RUNNER ${tp.speed.toFixed(1)} m/s  x  (1 - RISK ${tp.risk.toFixed(2)})  =  VALUE ${tp.value.toFixed(2)}`;
  txt(ctx, eq, x + 16, y + 56, 20, TEXT, 'left', 800);
  txt(ctx, 'the Rain Derby engine prices every lane before the pass is played', x + 16, y + 76, 12, MUTED, 'left', 400);
}
