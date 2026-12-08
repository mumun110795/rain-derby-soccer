// dilemma.js — the priced dilemma: on the cover, the pass can be played
// or held, and both sides of the choice carry their numbers. Nothing here
// is a slogan; each side is priced from the same script the receipt
// settles at full time.

import { txt, panel } from './hud.js';
import { GOOD, ACCENT, TEXT, MUTED, BAD } from './config.js';

// drawDilemma(ctx, x, y, w): the cover's choice, at 78:24 with Harbour
// 2-1 up and through pass #12 priced at 5.10.
export function drawDilemma(ctx, x, y, w) {
  const h = 118;
  panel(ctx, x, y, w, h, 0.94);
  txt(ctx, 'THE PRICE OF THE PASS — CHOOSE', x + 14, y + 24, 14.5, ACCENT, 'left', 800);
  const colW = (w - 42) / 2;
  // Play it: the upside is the 79' shot's xG; the downside is priced from
  // the counter that already cost a goal at 41'.
  txt(ctx, 'PLAY IT NOW', x + 14, y + 50, 15, GOOD, 'left', 800);
  txt(ctx, '+0.37 xG — a 37% goal chance', x + 14, y + 72, 12.5, TEXT, 'left', 700);
  txt(ctx, 'if cut out: Cinder counter prices 0.44', x + 14, y + 90, 12, BAD, 'left', 400);
  txt(ctx, '(the 41\' goal, all over again)', x + 14, y + 106, 11, MUTED, 'left', 400);
  // Hold it: the clock is the prize, the press is the price.
  const x2 = x + 28 + colW;
  txt(ctx, 'HOLD IT', x2, y + 50, 15, ACCENT, 'left', 800);
  txt(ctx, 'keep the 2-1, burn the last 11:36', x2, y + 72, 12.5, TEXT, 'left', 700);
  txt(ctx, 'but Vane is fresher: stamina 81%', x2, y + 90, 12, MUTED, 'left', 400);
  txt(ctx, 'against our back line\'s 68%', x2, y + 106, 11, MUTED, 'left', 400);
  ctx.strokeStyle = 'rgba(120,150,200,0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 14 + colW + 7, y + 34);
  ctx.lineTo(x + 14 + colW + 7, y + h - 10);
  ctx.stroke();
}
