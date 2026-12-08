// dilemma.js — the priced dilemma: the choice the frame is about, with the
// price of each side shown. The panel is interface; the players facing the
// choice are painted in the artwork.
import { panel, txt, GOOD, MUTED, ACCENT, TEXT } from './hud.js';

// drawDilemma(ctx, x, y, w, pass, gain): the cover's dilemma panel. `pass`
// is the through pass on offer (its number, price and minute); `gain` is
// the xG the bold option adds.
export function drawDilemma(ctx, x, y, w, pass, gain) {
  const h = 118;
  panel(ctx, x, y, w, h);
  let cy = y + 26;
  txt(ctx, `PRICED DILEMMA — TP #${pass.n} = ${pass.value.toFixed(2)}`, x + 16, cy, 14, ACCENT, 'left', 800);
  cy += 26;
  txt(ctx, `[1] PLAY IT NOW — through ball to Sorin #10`, x + 16, cy, 13, TEXT, 'left', 700);
  txt(ctx, `+${gain.toFixed(2)} xG`, x + w - 16, cy, 13, GOOD, 'right', 800);
  cy += 22;
  txt(ctx, `[2] HOLD IT — keep the 2-1 lead, kill the clock`, x + 16, cy, 13, TEXT, 'left', 700);
  txt(ctx, `0.00 xG`, x + w - 16, cy, 13, MUTED, 'right', 800);
  cy += 22;
  txt(ctx, `The engine prices the pass before it is played.`, x + 16, cy, 11.5, MUTED, 'left', 400);
}
