// threatlabels.js — the tags that make a threat exist: every danger on
// the pitch is labelled with its intent, its distance or state, and the
// counter that answers it. A tag is a small panel on a leader line from
// the player it names; the UI layer draws tags, never players.

import { PANEL, TEXT, MUTED } from './config.js';
import { txt } from './hud.js';

// tag(ctx, anchorX, anchorY, boxX, boxY, colour, title, lines)
// Draws a dot on the anchor, a leader line to the box's nearest edge,
// and the box with a coloured title line over smaller detail lines.
export function tag(ctx, anchorX, anchorY, boxX, boxY, colour, title, lines) {
  const w = Math.max(...[title, ...lines].map((s) => s.length)) * 6.4 + 22;
  const h = 30 + lines.length * 15;
  ctx.strokeStyle = colour;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(anchorX, anchorY);
  ctx.lineTo(boxX + w / 2, anchorY < boxY ? boxY : boxY + h);
  ctx.stroke();
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(anchorX, anchorY, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.globalAlpha = 0.92;
  ctx.fillStyle = PANEL;
  ctx.strokeStyle = colour;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, w, h, 7);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  txt(ctx, title, boxX + 11, boxY + 20, 13, colour, 'left', 800);
  lines.forEach((s, i) => txt(ctx, s, boxX + 11, boxY + 38 + i * 15, 11.5, i === lines.length - 1 ? TEXT : MUTED, 'left', i === lines.length - 1 ? 700 : 400));
}
