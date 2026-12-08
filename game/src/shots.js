// shots.js — the four screenshot scenes. Each is a frozen state of the
// one scripted match in matchscript.js, composed on the painted pitch:
// the cover at peak jeopardy (78:24, through pass #12 computing), the
// kickoff (00:00, the full 11v11), the counter frame (54:10, a threat
// and the goal we gave away), and the receipt (90:00, the ledger).
// Rendered once, deterministically, when the page is opened with
// ?shot=<name> — the same scenes the live game is built from.

import { VIEW_W, VIEW_H, HOME, AWAY, HOME_PLAYERS, AWAY_PLAYERS, ACCENT, GOOD, BAD, TEXT, MUTED } from './config.js';
import { FRAMES, EQUALISER_AUTOPSY, THROUGH_PASSES } from './matchscript.js';
import { passValue } from './throughpass.js';
import { makeCamera, fullPitchCamera, paintPitch, paintRain, paintFloodlights } from './paintedpitch.js';
import { drawFigure, drawBall } from './paintedplayers.js';
import { drawTopBar, drawComputingBanner, txt, panel } from './hud.js';
import { tag } from './threatlabels.js';
import { drawDilemma } from './dilemma.js';
import { drawReceipt } from './receipt.js';

export const SHOT_NAMES = ['cover', 'kickoff', 'counter', 'receipt'];

const KIT_OF = (team, p) => p.role === 'GK'
  ? { kit: team === 'home' ? HOME.keeperKit : AWAY.keeperKit, trim: '#10151d', socks: '#10151d' }
  : team === 'home'
    ? { kit: HOME.kit, trim: HOME.trim, socks: HOME.socks }
    : { kit: AWAY.kit, trim: AWAY.trim, socks: AWAY.socks };

// placements: [rosterIndex, x, y, pose, facing]
function drawSquad(ctx, cam, team, roster, placements) {
  const figH = Math.max(30, Math.min(84, cam.my * 3.6));
  const sorted = [...placements].sort((a, b) => a[2] - b[2]);
  for (const [idx, x, y, pose, facing] of sorted) {
    const p = roster[idx];
    drawFigure(ctx, cam.px(x), cam.py(y), p.role === 'GK' ? figH * 1.06 : figH, {
      ...KIT_OF(team, p),
      number: p.n,
      keeper: p.role === 'GK',
      captain: !!p.captain,
      pose,
      facing,
      skin: idx + (team === 'away' ? 3 : 0),
    });
  }
}

function bothSquads(ctx, cam, homePlacements, awayPlacements) {
  const all = [
    ...homePlacements.map((pl) => ['home', HOME_PLAYERS, pl]),
    ...awayPlacements.map((pl) => ['away', AWAY_PLAYERS, pl]),
  ].sort((a, b) => a[2][2] - b[2][2]);
  for (const [team, roster, pl] of all) drawSquad(ctx, cam, team, roster, [pl]);
}

// ---------------------------------------------------------------- cover
function renderCover(ctx) {
  const state = FRAMES.cover;
  const cam = makeCamera(52, 20, 108, 48, 24, 170, 1256, 776);
  paintPitch(ctx, cam, 1201);
  // The priced lane, drawn as the engine sees it: from Sorin's boot to
  // the space Venn is sprinting into.
  ctx.strokeStyle = 'rgba(255,196,77,0.75)';
  ctx.lineWidth = 2.4;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(cam.px(76.2), cam.py(38.4));
  ctx.lineTo(cam.px(90.5), cam.py(28.6));
  ctx.stroke();
  ctx.setLineDash([]);
  bothSquads(ctx, cam,
    [
      [7, 74, 38, 'strike', 1],   // #10 Sorin plays the pass
      [9, 88, 29, 'run', 1],      // #9 Venn, the runner
      [10, 84, 46.5, 'run', 1],   // #11 Fenn, clear of the dilemma box
      [6, 64, 42, 'run', 1],      // #8 Pask
      [8, 85, 23.5, 'stand', 1],  // #7 Brandt, below the banner
    ],
    [
      [0, 103.2, 34, 'set', -1],  // Grell, lime, gloves set
      [2, 91, 35, 'run', -1],     // #5 Marlowe
      [3, 94, 26.5, 'stand', -1], // #4 Kovac, captain
      [1, 87, 44, 'run', -1],     // #3 Lund
      [5, 77, 33, 'run', -1],     // #6 Voss
      [10, 58, 28.5, 'run', -1],  // #7 Vane, the counter threat, below his tag
    ]);
  drawBall(ctx, cam.px(75.9), cam.py(38.5), 11);
  paintRain(ctx, 77, VIEW_W, VIEW_H, 420);
  paintFloodlights(ctx, VIEW_W, VIEW_H);
  drawTopBar(ctx, state, VIEW_W);
  const tp = THROUGH_PASSES[11];
  drawComputingBanner(ctx, 24, 78, 1232, { ...tp, value: passValue(tp.lane, tp.speed, tp.risk) });
  tag(ctx, cam.px(88), cam.py(27.4), 838, 176, ACCENT, 'RUNNER — #9 VENN', ['7.4 m/s · onside by 0.6 m', 'lane 84% open — the last of the 12']);
  tag(ctx, cam.px(103.2), cam.py(31.6), 1052, 560, '#b8e62e', 'KEEPER — GRELL (LIME KIT)', ['gloves set · 2 m off his line', 'counter: place it far corner']);
  tag(ctx, cam.px(57), cam.py(23), 30, 190, BAD, 'COUNTER THREAT — #7 VANE', ['intent: sprint the far channel if TP #12 is cut out', '38 m from our goal · stamina 81%', 'COUNTER: #8 Pask screens his lane']);
  drawDilemma(ctx, 24, 646, 640);
}

// -------------------------------------------------------------- kickoff
function renderKickoff(ctx) {
  const state = FRAMES.kickoff;
  const cam = fullPitchCamera(24, 84, 1010, 776);
  paintPitch(ctx, cam, 2202);
  bothSquads(ctx, cam,
    [
      [0, 4, 34, 'set', 1], [1, 20, 10, 'stand', 1], [2, 16, 26, 'stand', 1],
      [3, 16, 42, 'stand', 1], [4, 20, 58, 'stand', 1], [5, 33, 34, 'stand', 1],
      [6, 40, 18, 'stand', 1], [7, 46, 44, 'stand', 1], [8, 44, 10, 'stand', 1],
      [9, 51, 32.6, 'stand', 1], [10, 44, 58, 'stand', 1],
    ],
    [
      [0, 101, 34, 'set', -1], [1, 85, 58, 'stand', -1], [2, 89, 42, 'stand', -1],
      [3, 89, 26, 'stand', -1], [4, 85, 10, 'stand', -1], [5, 72, 34, 'stand', -1],
      [6, 65, 48, 'stand', -1], [7, 65, 20, 'stand', -1], [8, 58, 54, 'stand', -1],
      [9, 55.5, 37, 'stand', -1], [10, 58, 14, 'stand', -1],
    ]);
  drawBall(ctx, cam.px(52.5), cam.py(34.3), 8);
  paintRain(ctx, 78, VIEW_W, VIEW_H, 380);
  paintFloodlights(ctx, VIEW_W, VIEW_H);
  drawTopBar(ctx, state, VIEW_W);
  // The lineup panel: both elevens, the plan, the counts.
  const x = 1026, w = 230;
  panel(ctx, x, 84, w, 692, 0.94);
  let cy = 116;
  txt(ctx, 'RAIN DERBY', x + 14, cy, 21, ACCENT, 'left', 800); cy += 20;
  txt(ctx, '11v11 · 12 THROUGH PASSES · 90:00', x + 14, cy, 11.5, TEXT, 'left', 800); cy += 17;
  txt(ctx, 'Price every lane before you play it:', x + 14, cy, 11, MUTED, 'left', 400); cy += 15;
  txt(ctx, 'value = lane% x speed x (1 - risk)', x + 14, cy, 11, MUTED, 'left', 400); cy += 26;
  for (const [team, roster, label, kitNote] of [
    ['home', HOME_PLAYERS, 'HARBOUR ATHLETIC — AMBER', 'keeper Rhee: VIOLET kit, white gloves'],
    ['away', AWAY_PLAYERS, 'CINDER CITY — CRIMSON', 'keeper Grell: LIME kit, white gloves'],
  ]) {
    txt(ctx, label, x + 14, cy, 12, team === 'home' ? '#f0a51e' : '#e5566a', 'left', 800); cy += 16;
    for (const p of roster) {
      txt(ctx, `#${p.n} ${p.name.split(' ')[1] ?? p.name}`, x + 14, cy, 11.5, TEXT, 'left', 700);
      txt(ctx, p.role, x + w - 14, cy, 11, MUTED, 'right', 700);
      cy += 14.5;
    }
    txt(ctx, kitNote, x + 14, cy + 2, 10, MUTED, 'left', 400); cy += 24;
  }
  txt(ctx, '22 PLAYERS · 2 GOALS · 1 BALL', x + 14, cy, 11.5, ACCENT, 'left', 800); cy += 16;
  txt(ctx, 'PLAY: WASD / ARROWS move', x + 14, cy, 11, TEXT, 'left', 700); cy += 15;
  txt(ctx, 'SPACE through pass · K shoot', x + 14, cy, 11, TEXT, 'left', 700); cy += 15;
  txt(ctx, 'CLICK a team-mate to pass to him', x + 14, cy, 11, TEXT, 'left', 700);
}

// -------------------------------------------------------------- counter
function renderCounter(ctx) {
  const state = FRAMES.counter;
  const cam = fullPitchCamera(24, 84, 1256, 640);
  paintPitch(ctx, cam, 3303);
  bothSquads(ctx, cam,
    [
      [0, 4, 34, 'set', 1], [1, 24, 14, 'stand', 1], [2, 20, 28, 'stand', 1],
      [3, 20, 40, 'stand', 1], [4, 24, 54, 'stand', 1], [5, 38, 36, 'run', 1],
      [6, 47, 30, 'strike', 1], [7, 52, 44, 'run', 1], [8, 63, 16, 'run', 1],
      [9, 66, 32, 'run', 1], [10, 63, 52, 'run', 1],
    ],
    [
      [0, 101, 34, 'set', -1], [1, 84, 56, 'stand', -1], [2, 88, 41, 'stand', -1],
      [3, 88, 27, 'stand', -1], [4, 84, 12, 'stand', -1], [5, 44, 25, 'run', -1],
      [6, 52, 22, 'run', -1], [7, 56, 40, 'stand', -1], [8, 70, 14, 'stand', -1],
      [9, 72, 34, 'stand', -1], [10, 76, 50, 'run', -1],
    ]);
  drawBall(ctx, cam.px(48.4), cam.py(30.6), 8);
  paintRain(ctx, 79, VIEW_W, VIEW_H, 380);
  paintFloodlights(ctx, VIEW_W, VIEW_H);
  drawTopBar(ctx, state, VIEW_W);
  tag(ctx, cam.px(76), cam.py(48), 862, 540, BAD, 'COUNTER THREAT — #7 VANE', ['intent: first run the moment a pass is cut out', '76 m from our goal · stamina 81%, freshest on the pitch', 'COUNTER: #6 Alder holds the rest-defence 2+1']);
  tag(ctx, cam.px(44), cam.py(23.4), 420, 100, ACCENT, 'PRESS — #6 VOSS', ['intent: jump Pask\'s first touch', '3 m away and closing', 'COUNTER: one-touch layoff to #6 Alder']);
  // The autopsy panel: our own damage, itemised, with its fix.
  panel(ctx, 24, 652, 806, 124, 0.94);
  txt(ctx, EQUALISER_AUTOPSY.title, 40, 678, 15, BAD, 'left', 800);
  EQUALISER_AUTOPSY.lines.forEach((s, i) => txt(ctx, s, 40, 700 + i * 17, 12.5, TEXT, 'left', 400));
  txt(ctx, EQUALISER_AUTOPSY.fix, 40, 758, 12.5, GOOD, 'left', 800);
  // The systems panel: stamina and press, the state the next price reads.
  panel(ctx, 846, 652, 410, 124, 0.94);
  txt(ctx, 'THE STATE AT 54:10', 862, 678, 14, ACCENT, 'left', 800);
  txt(ctx, 'Stamina: HAR midfield 71% · CIN midfield 76%', 862, 702, 12.5, TEXT, 'left', 400);
  txt(ctx, 'Press index: CIN 62 · HAR 54 and rising', 862, 722, 12.5, TEXT, 'left', 400);
  txt(ctx, 'Through passes: 7 played — 6 complete, 1 cut out', 862, 742, 12.5, TEXT, 'left', 400);
  txt(ctx, 'Next lane must price 3.00+ to be played', 862, 762, 12.5, GOOD, 'left', 800);
}

// -------------------------------------------------------------- receipt
function renderReceipt(ctx) {
  const state = FRAMES.receipt;
  const cam = fullPitchCamera(24, 84, 740, 776);
  paintPitch(ctx, cam, 4404);
  bothSquads(ctx, cam,
    [
      [0, 4, 34, 'set', 1], [1, 30, 12, 'stand', 1], [2, 26, 24, 'stand', 1],
      [3, 49.6, 31, 'stand', 1], [4, 30, 56, 'stand', 1], [5, 38, 40, 'stand', 1],
      [6, 42, 20, 'stand', 1], [7, 44, 48, 'stand', 1], [8, 36, 58, 'stand', 1],
      [9, 40, 30, 'stand', 1], [10, 36, 14, 'stand', 1],
    ],
    [
      [0, 101, 34, 'set', -1], [1, 75, 56, 'stand', -1], [2, 79, 42, 'stand', -1],
      [3, 55.4, 37, 'stand', -1], [4, 75, 12, 'stand', -1], [5, 67, 28, 'stand', -1],
      [6, 63, 48, 'stand', -1], [7, 61, 20, 'stand', -1], [8, 69, 58, 'stand', -1],
      [9, 65, 36, 'stand', -1], [10, 69, 14, 'stand', -1],
    ]);
  drawBall(ctx, cam.px(52.5), cam.py(34.3), 8);
  paintRain(ctx, 80, VIEW_W, VIEW_H, 300);
  // Full time: the painted world dims behind its own receipt.
  ctx.fillStyle = 'rgba(4,8,16,0.38)';
  ctx.fillRect(24, 84, 716, 692);
  paintFloodlights(ctx, VIEW_W, VIEW_H);
  drawTopBar(ctx, state, VIEW_W, true);
  txt(ctx, 'FULL TIME — HARBOUR ATHLETIC WIN THE RAIN DERBY', 40, 740, 17, ACCENT, 'left', 800);
  txt(ctx, 'the captains shake on it at the centre spot · both keepers still in their contrast kits', 40, 762, 12, MUTED, 'left', 400);
  drawReceipt(ctx, 756, 84, 500);
}

const RENDERERS = { cover: renderCover, kickoff: renderKickoff, counter: renderCounter, receipt: renderReceipt };

// renderShot(ctx, name): paint one frozen frame, whole canvas.
export function renderShot(ctx, name) {
  ctx.fillStyle = '#060a14';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  (RENDERERS[name] ?? renderCover)(ctx);
}
