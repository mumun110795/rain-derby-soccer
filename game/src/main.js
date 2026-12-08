// main.js — Rain Derby boots here. With ?shot=<name> it paints one
// frozen frame of the scripted match (the screenshots); without it, it
// plays the live match: keyboard and mouse, a priced through-pass
// engine, ninety minutes under floodlights in the rain.

import { VIEW_W, VIEW_H, HOME, AWAY } from './config.js';
import { renderShot, SHOT_NAMES } from './shots.js';
import { createMatch, tick, hudState, passTo } from './engine.js';
import { createInput } from './input.js';
import { fullPitchCamera, paintPitch, paintRain, paintFloodlights } from './paintedpitch.js';
import { drawFigure, drawBall } from './paintedplayers.js';
import { drawTopBar, drawComputingBanner, panel, txt } from './hud.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const status = document.getElementById('status');
function announce(s) { if (status) status.textContent = s; }

if (shot && SHOT_NAMES.includes(shot)) {
  renderShot(ctx, shot);
  announce(`Rain Derby, frozen frame: ${shot}`);
} else {
  playLive();
}

function kitOf(p) {
  if (p.role === 'GK') {
    return { kit: p.team === 'home' ? HOME.keeperKit : AWAY.keeperKit, trim: '#10151d', socks: '#10151d' };
  }
  const t = p.team === 'home' ? HOME : AWAY;
  return { kit: t.kit, trim: t.trim, socks: t.socks };
}

function playLive() {
  let m = createMatch();
  const input = createInput(canvas);
  const cam = fullPitchCamera(24, 84, 1256, 776);
  let last = performance.now();
  let announcedScore = '0-0';

  window.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'r' && m.phase === 'fulltime') m = createMatch();
  });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    // A click: pass to the team-mate it names, or run the controlled
    // player to the spot it names.
    if (input.click) {
      const wx = cam.x0 + (input.click.x - 24) / cam.mx;
      const wy = cam.y0 + (input.click.y - 84) / cam.my;
      input.click = null;
      const owner = m.ball.owner;
      const mate = m.home
        .filter((p) => p !== owner)
        .sort((a, b) => Math.hypot(a.x - wx, a.y - wy) - Math.hypot(b.x - wx, b.y - wy))[0];
      if (owner && owner.team === 'home' && mate && Math.hypot(mate.x - wx, mate.y - wy) < 5) {
        passTo(m, owner, mate);
      } else {
        input.target = { x: wx, y: wy };
      }
    }

    tick(m, input, dt);

    // --- paint the world ---
    paintPitch(ctx, cam, 9901);
    const figH = Math.max(30, Math.min(84, cam.my * 3.6));
    if (m.controlled) { // the UI's one marker: a ring under your player
      ctx.strokeStyle = 'rgba(255,196,77,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cam.px(m.controlled.x), cam.py(m.controlled.y) + 3, 13, 5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (const p of [...m.all].sort((a, b) => a.y - b.y)) {
      drawFigure(ctx, cam.px(p.x), cam.py(p.y), p.role === 'GK' ? figH * 1.06 : figH, {
        ...kitOf(p), number: p.n, keeper: p.role === 'GK', captain: !!p.captain,
        pose: p.pose, facing: p.facing, skin: p.idx + (p.team === 'away' ? 3 : 0),
      });
    }
    drawBall(ctx, cam.px(m.ball.x), cam.py(m.ball.y), 8);
    paintRain(ctx, 500 + Math.floor(now / 90), VIEW_W, VIEW_H, 340);
    paintFloodlights(ctx, VIEW_W, VIEW_H);
    drawTopBar(ctx, hudState(m), VIEW_W, m.phase === 'fulltime');

    if (m.banner && m.phase !== 'fulltime') {
      drawComputingBanner(ctx, 24, 690, 700, m.banner);
      txt(ctx, 'SPACE: play the priced pass · K: shoot · CLICK: pass to a team-mate', 740, 762, 13, '#a9bcd8', 'left', 700);
    }
    if (m.goalFlash) {
      txt(ctx, m.goalFlash, VIEW_W / 2, 120, 30, '#ffc44d', 'center', 800);
    }
    if (m.phase === 'fulltime') {
      panel(ctx, 340, 300, 600, 170, 0.95);
      txt(ctx, 'FULL TIME', 640, 348, 30, '#ffc44d', 'center', 800);
      txt(ctx, `HARBOUR ATHLETIC ${m.scoreH} — ${m.scoreA} CINDER CITY`, 640, 388, 21, '#f2f5fa', 'center', 800);
      txt(ctx, `through passes played ${m.tpPlayed} · completed ${m.tpComplete} · xG ${m.xgH.toFixed(2)}-${m.xgA.toFixed(2)}`, 640, 418, 14, '#a9bcd8', 'center', 400);
      txt(ctx, 'press R to play the next derby', 640, 448, 14, '#f2f5fa', 'center', 700);
    }

    const score = `${m.scoreH}-${m.scoreA}`;
    if (score !== announcedScore) { announcedScore = score; announce(`Score: Harbour ${m.scoreH}, Cinder ${m.scoreA}, at ${Math.floor(m.minute)} minutes`); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
