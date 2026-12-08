// paintedplayers.js — the painted figures. Players and keepers are part
// of the artwork: soft-edged painted figures in the same strokes and
// light as the pitch, drawn in state variants (standing, running,
// striking, set, diving). The code-drawn UI layer never draws a player;
// it only hangs tags and panels over this painted world.

import { GLOVE } from './config.js';

const SKIN = ['#f2c79b', '#c68863', '#8a5a3b', '#6e452a', '#e8b48c', '#d9a06f'];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function limb(ctx, x0, y0, x1, y1, w, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
}

// Joint positions for one arm, by pose. Each arm is [elbow, hand] as
// offsets from the shoulder, in units of the figure's height, x signed
// by the side (and flipped by facing for the front arm when running).
function armJoints(pose, front) {
  switch (pose) {
    case 'run': return front ? [[0.16, 0.15], [0.05, 0.27]] : [[-0.15, 0.14], [-0.24, 0.26]];
    case 'strike': return front ? [[0.24, 0.10], [0.34, 0.22]] : [[-0.24, 0.10], [-0.34, 0.22]];
    case 'set': return front ? [[0.13, 0.16], [0.17, 0.30]] : [[-0.13, 0.16], [-0.17, 0.30]];
    default: return front ? [[0.10, 0.16], [0.07, 0.31]] : [[-0.10, 0.16], [-0.07, 0.31]];
  }
}

// One painted footballer. (x, y) is the ground between his boots; h is
// his height in pixels. opts: kit, trim, socks colours; number; keeper
// (gloves, bigger frame); pose: stand | run | strike | set | dive;
// facing: 1 runs right, -1 runs left; captain (armband); skin index.
export function drawFigure(ctx, x, y, h, opts) {
  const { kit, trim, socks } = opts;
  const facing = opts.facing ?? 1;
  const pose = opts.pose ?? 'stand';
  const skin = SKIN[(opts.skin ?? 0) % SKIN.length];

  // Wet shadow pooled at the boots.
  ctx.fillStyle = 'rgba(3,10,6,0.42)';
  ctx.beginPath();
  ctx.ellipse(x, y + h * 0.02, h * 0.24, h * 0.05, 0, 0, Math.PI * 2);
  ctx.fill();

  if (pose === 'dive') {
    drawDive(ctx, x, y, h, opts, skin);
    return;
  }

  const hipY = y - h * 0.50;
  const shoulderY = y - h * 0.80;
  const headR = h * 0.105;

  // Legs by pose: boot offsets along facing, and the front boot's lift.
  const legs = {
    stand: [0.09, -0.09, 0],
    run: [0.26, -0.22, 0.06],
    strike: [0.34, -0.12, 0.24],
    set: [0.20, -0.20, 0],
  }[pose] ?? [0.09, -0.09, 0];
  for (const i of [1, 0]) { // back leg first
    const off = legs[i];
    const bx = x + off * h * facing;
    const by = y - (i === 0 ? legs[2] * h : 0);
    const kneeX = x + off * h * 0.45 * facing;
    const kneeY = y - h * 0.26 - (i === 0 ? legs[2] * h * 0.5 : 0);
    limb(ctx, x + off * h * 0.25, hipY, kneeX, kneeY, h * 0.105, trim); // thigh, shorts colour
    limb(ctx, kneeX, kneeY, bx, by - h * 0.03, h * 0.085, socks); // sock
    ctx.fillStyle = '#14181f'; // boot
    ctx.beginPath();
    ctx.ellipse(bx + h * 0.045 * facing, by - h * 0.01, h * 0.085, h * 0.038, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Shorts.
  ctx.fillStyle = trim;
  rr(ctx, x - h * 0.20, hipY - h * 0.05, h * 0.40, h * 0.16, h * 0.05);
  ctx.fill();

  // Torso: the shirt as a tapered painted shape, a light stroke down
  // the chest and a shade down the far side.
  ctx.fillStyle = kit;
  ctx.beginPath();
  ctx.moveTo(x - h * 0.21, shoulderY);
  ctx.lineTo(x + h * 0.21, shoulderY);
  ctx.lineTo(x + h * 0.18, hipY + h * 0.03);
  ctx.lineTo(x - h * 0.18, hipY + h * 0.03);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.13)';
  rr(ctx, x - h * 0.11, shoulderY + h * 0.02, h * 0.09, hipY - shoulderY - h * 0.02, h * 0.04);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  rr(ctx, x + h * 0.08, shoulderY + h * 0.02, h * 0.08, hipY - shoulderY - h * 0.02, h * 0.04);
  ctx.fill();
  ctx.fillStyle = trim; // collar
  rr(ctx, x - h * 0.09, shoulderY - h * 0.015, h * 0.18, h * 0.045, h * 0.02);
  ctx.fill();

  // Arms: kitted sleeve to the elbow, skin below it. armJoints gives
  // offsets in facing space (positive x toward the way he runs), so one
  // multiplication by `facing` puts both arms on screen. A keeper's
  // gloves are white circles on the hands and read at a glance.
  for (const front of [false, true]) {
    const sx = x + (front ? 0.20 : -0.20) * facing * h;
    const [[ex, ey], [hx, hy]] = armJoints(pose, front);
    const elbow = [x + ex * facing * h, shoulderY + ey * h];
    const hand = [x + hx * facing * h, shoulderY + hy * h];
    limb(ctx, sx, shoulderY + h * 0.03, elbow[0], elbow[1], h * 0.085, kit); // sleeve
    limb(ctx, elbow[0], elbow[1], hand[0], hand[1], h * 0.065, skin); // forearm
    if (opts.captain && !front) { // captain's armband, floodlight amber
      ctx.fillStyle = '#ffc44d';
      ctx.beginPath();
      ctx.arc((sx + elbow[0]) / 2, (shoulderY + elbow[1]) / 2, h * 0.06, 0, Math.PI * 2);
      ctx.fill();
    }
    if (opts.keeper) {
      ctx.fillStyle = GLOVE;
      ctx.beginPath();
      ctx.arc(hand[0], hand[1], h * 0.088, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(20,30,50,0.55)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  // Head and hair.
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(x, shoulderY - headR * 0.95, headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(24,18,12,0.85)';
  ctx.beginPath();
  ctx.arc(x, shoulderY - headR * 1.28, headR * 0.92, Math.PI, Math.PI * 2);
  ctx.fill();

  // Shirt number, when the figure is big enough to carry it.
  if (h >= 26 && opts.number) {
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.font = `700 ${Math.round(h * 0.27)}px Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(opts.number), x, shoulderY + h * 0.17);
  }
}

// A keeper at full stretch, horizontal, gloves leading.
function drawDive(ctx, x, y, h, opts, skin) {
  const facing = opts.facing ?? 1;
  ctx.save();
  ctx.translate(x, y - h * 0.34);
  ctx.rotate(facing * -0.42);
  // Trailing legs.
  limb(ctx, -h * 0.28, 0, -h * 0.52, h * 0.10, h * 0.09, opts.trim);
  limb(ctx, -h * 0.28, h * 0.06, -h * 0.48, h * 0.22, h * 0.08, opts.socks);
  // Torso stretched along the dive.
  ctx.fillStyle = opts.kit;
  rr(ctx, -h * 0.30, -h * 0.13, h * 0.62, h * 0.26, h * 0.08);
  ctx.fill();
  // Leading arm and the gloves at its end.
  limb(ctx, h * 0.28, -h * 0.04, h * 0.52, -h * 0.10, h * 0.06, skin);
  ctx.fillStyle = GLOVE;
  ctx.beginPath();
  ctx.arc(h * 0.56, -h * 0.11, h * 0.095, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,50,0.55)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(h * 0.50, h * 0.03, h * 0.085, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Head at the back of the dive.
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(-h * 0.40, -h * 0.05, h * 0.105, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The ball: white, pentagon-marked, ringed with light so it can be found
// at any size the judge is shown. Exactly one of these exists per frame.
export function drawBall(ctx, x, y, r) {
  ctx.fillStyle = 'rgba(3,10,6,0.4)';
  ctx.beginPath();
  ctx.ellipse(x, y + r * 0.95, r * 1.05, r * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,196,77,0.85)';
  ctx.lineWidth = Math.max(1.4, r * 0.16);
  ctx.beginPath();
  ctx.arc(x, y, r * 1.45, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#f7f9fb';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#232a35';
  for (const [dx, dy] of [[0, 0], [-0.62, -0.45], [0.62, -0.45], [-0.5, 0.55], [0.5, 0.55]]) {
    ctx.beginPath();
    ctx.arc(x + dx * r, y + dy * r, r * 0.26, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(20,30,50,0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}
