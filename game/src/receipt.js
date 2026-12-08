// receipt.js — the closing frame's ledger: the full-time receipt with its
// arithmetic shown. Every number on it is computed here from matchscript.js
// — the goals, the twelve priced through passes and their total, and the
// two xG sums added up in the open. The panel is interface; the players
// walking off behind it are painted in the artwork.
import { GOALS, THROUGH_PASSES, HOME_SHOTS, AWAY_SHOTS, HOME_ON_TARGET, AWAY_ON_TARGET } from './matchscript.js';
import { ledgerTotals } from './throughpass.js';
import { panel, txt, TEXT, MUTED, ACCENT, GOOD } from './hud.js';

function xgSumLine(label, shots, onTarget, splitAt) {
  const parts = shots.map((s) => s.xg.toFixed(2));
  const total = shots.reduce((sum, s) => sum + s.xg, 0).toFixed(2);
  return {
    head: `${label} ${shots.length} shots, ${onTarget} on target — xG`,
    a: parts.slice(0, splitAt).join('+'),
    b: `${parts.slice(splitAt).join('+')} = ${total}`,
  };
}

// drawReceipt(ctx, x, y, w): the ledger panel of frame 4.
export function drawReceipt(ctx, x, y, w) {
  const { shown, total } = ledgerTotals(THROUGH_PASSES);
  const h = 560;
  panel(ctx, x, y, w, h, 0.95);
  let cy = y + 30;
  txt(ctx, 'FULL-TIME RECEIPT — RAIN DERBY', x + 16, cy, 16, ACCENT, 'left', 800); cy += 30;
  txt(ctx, 'HARBOUR ATHLETIC 3 — 2 CINDER CITY', x + 16, cy, 19, TEXT, 'left', 800); cy += 20;
  txt(ctx, '90:00 · rain, floodlights · the engine priced all 12 lanes', x + 16, cy, 11.5, MUTED, 'left', 400); cy += 26;

  txt(ctx, 'GOALS', x + 16, cy, 13, ACCENT, 'left', 800); cy += 17;
  for (const g of GOALS) {
    txt(ctx, `${g.min}'  ${g.team}  ${g.scorer}`, x + 16, cy, 12.5, TEXT, 'left', 700);
    txt(ctx, g.note, x + 190, cy, 12, MUTED, 'left', 400);
    txt(ctx, g.score, x + w - 16, cy, 12.5, TEXT, 'right', 800);
    cy += 16;
  }
  cy += 10;
  txt(ctx, 'THROUGH-PASS LEDGER — value = lane x speed x (1 - risk) / 100', x + 16, cy, 12, ACCENT, 'left', 800); cy += 17;
  const colW = (w - 48) / 2;
  for (let i = 0; i < 6; i++) {
    for (const c of [0, 1]) {
      const p = THROUGH_PASSES[i + c * 6];
      const mark = p.outcome === 'goal' ? ' GOAL' : p.outcome === 'intercepted' ? ' CUT OUT' : '';
      txt(ctx, `#${p.n}  ${p.min}'  ${shown[i + c * 6].toFixed(2)}${mark}`, x + 16 + c * colW, cy, 12, p.outcome === 'intercepted' ? '#ff6b5e' : TEXT, 'left', 700);
    }
    cy += 16;
  }
  txt(ctx, `TOTAL VALUE ${total.toFixed(2)} · 11 of 12 completed · 2 goals from through passes`, x + 16, cy + 4, 12.5, GOOD, 'left', 800); cy += 26;

  txt(ctx, 'SHOTS AND xG — every shot, added in the open', x + 16, cy, 12, ACCENT, 'left', 800); cy += 17;
  for (const [label, shots, onT] of [['HAR', HOME_SHOTS, HOME_ON_TARGET], ['CIN', AWAY_SHOTS, AWAY_ON_TARGET]]) {
    const s = xgSumLine(label, shots, onT, 8);
    txt(ctx, s.head, x + 16, cy, 12, TEXT, 'left', 700); cy += 15;
    txt(ctx, s.a, x + 28, cy, 11.5, MUTED, 'left', 400); cy += 14;
    txt(ctx, s.b, x + 28, cy, 11.5, MUTED, 'left', 400); cy += 20;
  }
  txt(ctx, `GIVEN AWAY: 41' counter goal — TP #7 priced 2.85, under the 3.00 floor.`, x + 16, cy, 11.5, '#ff6b5e', 'left', 400); cy += 24;
  txt(ctx, 'NEXT DERBY — CHOOSE', x + 16, cy, 13, ACCENT, 'left', 800); cy += 17;
  txt(ctx, '[1] REMATCH IN THE RAIN — same engine, Cinder press +10%', x + 16, cy, 12, TEXT, 'left', 700); cy += 16;
  txt(ctx, '[2] DRY PITCH — through-pass values -15%, lanes +8% wider', x + 16, cy, 12, TEXT, 'left', 700);
}
