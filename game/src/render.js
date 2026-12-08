// render.js — the painting: the painted image goes on full-bleed, then the
// UI layer on top of it. The only thing drawn by code is interface — the
// scoreboard, the banners, the threat rows, the dilemma, the ledger, the
// stamina bar, the toasts, and the ring that marks the painted ball. The
// pitch, the players, the ball and the crowd are all painted in the artwork.
import { VIEW, HOME, AWAY, ROSTER, KEEPERS, BALL_SPRITE } from './config.js';
import { THROUGH_PASSES } from './matchscript.js';
import { pricePass } from './throughpass.js';
import { panel, txt, chip, scoreboard, ballRing, TEXT, MUTED, ACCENT, GOOD, DANGER } from './hud.js';
import { threatRow } from './threatlabels.js';
import { drawDilemma } from './dilemma.js';
import { drawReceipt } from './receipt.js';

function banner(ctx, y, h, text, fg, bg) {
  ctx.save();
  ctx.fillStyle = bg;
  ctx.fillRect(0, y, VIEW.width, h);
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, VIEW.width / 2, y + h / 2 + 1);
  ctx.restore();
}

function drawCover(ctx, staged) {
  const p12 = THROUGH_PASSES[11];
  const value = pricePass(p12.lane, p12.speed, p12.risk);
  banner(ctx, 76, 42, `ENGINE PRICING TP #12 LIVE — 84% × 7.4 m/s × (1−0.18) = ${value.toFixed(2)}`, '#0a101c', ACCENT);
  const threats = [
    { tag: 'RUNNER', who: 'Sorin #10', intent: 'through ball, far post', dist: '12m from goal', counter: 'near-post run', accent: ACCENT },
    { tag: 'KEEPER', who: 'Rhee #1 (violet)', intent: 'diving, near post', dist: 'set, gloves ready', counter: 'low, far corner', accent: '#7d3cff' },
    { tag: 'COUNTER', who: 'Voss #9', intent: 'breaks the other way', dist: '30m back', counter: 'track back now', accent: DANGER },
  ];
  threats.forEach((t, i) => threatRow(ctx, 16, 134 + i * 38, 660, t));
  drawDilemma(ctx, 16, 640, 470, { ...p12, value }, 0.37);
  txt(ctx, 'RAIN DERBY · 11v11 · night derby under floodlights', VIEW.width - 16, 772, 12, MUTED, 'right', 400);
}

function drawKickoff(ctx, staged) {
  panel(ctx, 340, 76, 600, 36, 0.9);
  txt(ctx, 'KICKOFF — the engine prices every lane before it is played', 640, 99, 13.5, TEXT, 'center', 700);
  const x = 16;
  const y = 500;
  const w = 440;
  const h = 268;
  panel(ctx, x, y, w, h);
  txt(ctx, 'STARTING XI · 11v11', x + 16, y + 26, 14, ACCENT, 'left', 800);
  for (let i = 0; i < 11; i++) {
    const [hn, hnum] = ROSTER.HAR[i];
    const [an, anum] = ROSTER.CIN[i];
    const ry = y + 52 + i * 18;
    txt(ctx, `#${hnum} ${hn}`, x + 16, ry, 13, i === 0 ? KEEPERS.home.kit : TEXT, 'left', 700);
    txt(ctx, `#${anum} ${an}`, x + 226, ry, 13, i === 0 ? KEEPERS.away.kit : TEXT, 'left', 700);
  }
  txt(ctx, 'HAR keeper Rhee #1 in violet · CIN keeper Grell #1 in lime · white gloves', x + 16, y + h - 12, 11, MUTED, 'left', 400);
}

function drawCounter(ctx, staged) {
  banner(ctx, 76, 44, `GOAL 41' — VOSS #9 · THE EQUALISER · CROWD ROARS`, '#f5f0e6', '#c0392b');
  threatRow(ctx, 16, 134, 620, { tag: 'CROWD', who: '31,204 fans', intent: 'on their feet', dist: 'stands erupt', counter: 'ride the noise', accent: ACCENT });
  panel(ctx, 16, 596, 560, 148);
  let cy = 596 + 28;
  txt(ctx, `EQUALISER AUTOPSY — 41'`, 32, cy, 14, ACCENT, 'left', 800); cy += 24;
  txt(ctx, `TP #7 priced 2.85 — under the 3.00 floor, cut out in midfield.`, 32, cy, 13, TEXT, 'left', 700); cy += 22;
  txt(ctx, `Cinder counter in 3 passes — Voss finishes at the far post.`, 32, cy, 13, TEXT, 'left', 700); cy += 22;
  txt(ctx, `HAR 1 — 1 CIN · 7 of 12 through passes played · xG 1.24-0.98`, 32, cy, 12, MUTED, 'left', 400);
}

// drawFrame(ctx, staged): one staged shot — image full-bleed, then UI.
export function drawFrame(ctx, staged) {
  ctx.drawImage(staged.img, 0, 0, VIEW.width, VIEW.height);
  scoreboard(ctx, staged.state);
  if (staged.name === 'cover') drawCover(ctx, staged);
  else if (staged.name === 'kickoff') drawKickoff(ctx, staged);
  else if (staged.name === 'counter') drawCounter(ctx, staged);
  else if (staged.name === 'receipt') drawReceipt(ctx, 320, 100, 640);
  ballRing(ctx, staged.ball.x, staged.ball.y);
}

function fmtClock(minutes) {
  const m = Math.floor(minutes);
  const s = Math.floor((minutes - m) * 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function liveState(state) {
  return {
    home: state.home,
    away: state.away,
    clockText: state.over ? 'FULL TIME' : fmtClock(state.clock),
    tp: state.tp,
    shots: { home: state.shots.home, away: state.shots.away },
    xg: { home: state.xg.home, away: state.xg.away },
  };
}

// drawLive(ctx, images, state): the live match on the kickoff pitch. The
// ball is a painted sprite: a circle cropped out of the cover painting,
// drawn over the kickoff painting. Everything else is interface.
export function drawLive(ctx, images, state) {
  ctx.drawImage(images.pitch, 0, 0, VIEW.width, VIEW.height);
  scoreboard(ctx, liveState(state));

  const b = state.ball;
  ctx.save();
  ctx.beginPath();
  ctx.arc(b.x, b.y, 15, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(images.cover, BALL_SPRITE.sx, BALL_SPRITE.sy, BALL_SPRITE.size, BALL_SPRITE.size, b.x - 15, b.y - 15, 30, 30);
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = ACCENT;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(b.x, b.y, 17, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Stamina bar, bottom left.
  panel(ctx, 16, 748, 220, 36, 0.9);
  txt(ctx, 'STAMINA', 28, 771, 12, MUTED, 'left', 800);
  ctx.save();
  ctx.fillStyle = '#1c2733';
  ctx.beginPath();
  ctx.roundRect(100, 758, 120, 10, 5);
  ctx.fill();
  ctx.fillStyle = state.stamina > 30 ? GOOD : DANGER;
  ctx.beginPath();
  ctx.roundRect(100, 758, Math.max(4, 120 * (state.stamina / 100)), 10, 5);
  ctx.fill();
  ctx.restore();
  txt(ctx, 'WASD dribble · SHIFT sprint · SPACE priced pass · K shoot · CLICK pass', VIEW.width - 16, 771, 12, MUTED, 'right', 400);

  // Crowd toasts, newest first, under the scoreboard at top right.
  state.events.forEach((e, i) => {
    panel(ctx, VIEW.width - 420, 76 + i * 34, 404, 30, 0.9);
    txt(ctx, e.text, VIEW.width - 408, 76 + i * 34 + 20, 13, TEXT, 'left', 700);
  });

  if (state.over) {
    panel(ctx, 320, 200, 640, 260, 0.95);
    txt(ctx, 'FULL TIME — RAIN DERBY', 640, 240, 20, ACCENT, 'center', 800);
    txt(ctx, `HARBOUR ATHLETIC ${state.home} — ${state.away} CINDER CITY`, 640, 276, 18, TEXT, 'center', 800);
    txt(ctx, `Through passes: ${state.tp} played · total value ${state.tpTotal.toFixed(2)}`, 640, 312, 14, TEXT, 'center', 700);
    txt(ctx, `Shots ${state.shots.home}-${state.shots.away} · xG ${state.xg.home.toFixed(2)}-${state.xg.away.toFixed(2)}`, 640, 340, 14, TEXT, 'center', 700);
    const goalLines = state.goals.length
      ? state.goals.map((g) => `${g.min}' ${g.team} ${g.scorer}`).join(' · ')
      : 'No goals — the rain kept the scoreboard quiet.';
    txt(ctx, goalLines, 640, 372, 13, MUTED, 'center', 400);
    txt(ctx, 'Press R to play the derby again', 640, 420, 13, MUTED, 'center', 400);
  }
}
