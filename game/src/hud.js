// hud.js — the UI layer, and nothing but the UI layer: panels, text, chips,
// the scoreboard bar and the ring that marks the painted ball. No pitch, no
// player and no ball is drawn here; the painted artwork carries all of
// those. Everything in this file is interface: it sits on top of the art.
import { HOME, AWAY } from './config.js';

export const TEXT = '#f5f0e6';
export const MUTED = '#9aa7b8';
export const ACCENT = '#f2a71b';
export const GOOD = '#7ed321';
export const DANGER = '#ff6b5e';

// A dark panel with a thin amber edge.
export function panel(ctx, x, y, w, h, alpha = 0.92) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#0a101c';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(242, 167, 27, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.stroke();
  ctx.restore();
}

// One line of text, left/center/right aligned.
export function txt(ctx, text, x, y, size, color, align = 'left', weight = 700) {
  ctx.save();
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, x, y);
  ctx.restore();
}

// A small filled chip with one short label.
export function chip(ctx, x, y, text, fg, bg) {
  ctx.save();
  ctx.font = '800 12px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 18;
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 22, 11);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 9, y + 12);
  ctx.restore();
  return w;
}

// The top scoreboard bar: teams, score, clock, and the running numbers
// (through passes, shots, xG) for the frame's minute.
export function scoreboard(ctx, state) {
  const W = 1280;
  ctx.save();
  ctx.fillStyle = 'rgba(8, 12, 20, 0.88)';
  ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = ACCENT;
  ctx.fillRect(0, 64, W, 2);
  ctx.restore();
  txt(ctx, `${HOME.code}  ${state.home} - ${state.away}  ${AWAY.code}`, 16, 32, 26, TEXT, 'left', 800);
  txt(ctx, `${HOME.name} vs ${AWAY.name}`, 16, 54, 12, MUTED, 'left', 400);
  txt(ctx, state.clockText, W - 16, 32, 26, TEXT, 'right', 800);
  txt(ctx, `TP ${state.tp}/12 · SHOTS ${state.shots.home}-${state.shots.away} · xG ${state.xg.home.toFixed(2)}-${state.xg.away.toFixed(2)}`, W - 16, 54, 12, MUTED, 'right', 400);
}

// The amber ring that marks the painted ball, with a BALL tag above it. The
// ring is interface: the ball itself is painted in the artwork.
export function ballRing(ctx, x, y) {
  ctx.save();
  ctx.strokeStyle = ACCENT;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, 17, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(242, 167, 27, 0.9)';
  ctx.beginPath();
  ctx.arc(x, y, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  chip(ctx, x - 22, y - 44, 'BALL', '#0a101c', ACCENT);
}
