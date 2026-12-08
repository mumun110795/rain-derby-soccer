// engine.js — the live match: a real game on the kickoff pitch. The ball is
// a painted sprite cropped from the cover painting; it moves between the
// painted players' anchors while the painted players stay where the artist
// put them. WASD or arrows dribble, SPACE plays a priced through pass, K
// shoots, a click passes to the nearest anchor. The clock runs to 90:00 and
// the receipt adds the match up from the numbers the game actually recorded.
import { ANCHORS } from './config.js';
import { pricePass } from './throughpass.js';
import { rng } from './random.js';

const PITCH = { x0: 140, y0: 250, x1: 1140, y1: 640 };
const GOAL_MOUTH = { x: 1180, y: 460 };

export function createMatch(seed) {
  return {
    seed,
    rand: rng(seed),
    clock: 0, // match minutes, 0 to 90; one real second is half a match minute
    home: 0,
    away: 0,
    tp: 0,
    tpTotal: 0,
    tpValues: [],
    shots: { home: 0, away: 0 },
    xg: { home: 0, away: 0 },
    stamina: 100,
    ball: { x: ANCHORS.centre.x, y: ANCHORS.centre.y, tx: ANCHORS.centre.x, ty: ANCHORS.centre.y, moving: false, pending: null },
    events: [], // { text, age } — crowd toasts, newest first
    nextAwayAt: 15,
    goals: [], // { min, team, scorer }
    over: false,
  };
}

function toast(state, text) {
  state.events.unshift({ text, age: 0 });
  if (state.events.length > 3) state.events.pop();
}

function nearestAnchor(state, x, y) {
  let best = ANCHORS.HAR[0];
  let bestD = Infinity;
  for (const a of ANCHORS.HAR) {
    const d = (a.x - x) ** 2 + (a.y - y) ** 2;
    if (d < bestD) {
      bestD = d;
      best = a;
    }
  }
  return best;
}

function startPass(state, target, label) {
  const lane = 60 + state.rand.range(0, 35);
  const speed = 4 + state.rand.range(0, 4);
  const risk = state.rand.range(0, 0.3);
  const value = pricePass(lane, speed, risk);
  state.ball.tx = target.x;
  state.ball.ty = target.y;
  state.ball.moving = true;
  state.ball.pending = { kind: 'pass', value, label };
}

function startShot(state) {
  const d = Math.hypot(GOAL_MOUTH.x - state.ball.x, GOAL_MOUTH.y - state.ball.y);
  const chance = d < 300 ? 0.3 : 0.12;
  state.ball.tx = GOAL_MOUTH.x - 20;
  state.ball.ty = GOAL_MOUTH.y + state.rand.range(-30, 30);
  state.ball.moving = true;
  state.ball.pending = { kind: 'shot', chance };
}

function resolveArrival(state) {
  const p = state.ball.pending;
  state.ball.pending = null;
  state.ball.moving = false;
  if (!p) return;
  if (p.kind === 'pass') {
    state.tp += 1;
    state.tpTotal += p.value;
    state.tpValues.push(p.value);
    toast(state, `TP #${state.tp} priced ${p.value.toFixed(2)}${p.label ? ` — ${p.label}` : ''}`);
    return;
  }
  // A shot: record the chance, then the outcome.
  state.shots.home += 1;
  const xgv = 0.05 + state.rand.range(0, 0.4);
  state.xg.home += xgv;
  if (state.rand.chance(p.chance)) {
    state.home += 1;
    const min = Math.floor(state.clock);
    state.goals.push({ min, team: 'HAR', scorer: 'Sorin #10' });
    toast(state, `GOAL ${min}' — Sorin #10! HAR ${state.home}-${state.away}`);
  } else if (state.rand.chance(0.5)) {
    toast(state, 'Saved by Grell — the lime gloves hold it');
  } else {
    toast(state, 'Off target — the chance goes begging');
  }
}

// step(state, input, dt): advance the live match by dt real seconds. input
// is { axes: {x, y}, sprint, pass, shoot, click }.
export function stepMatch(state, input, dt) {
  if (state.over) return;
  state.clock += dt * 0.5;
  for (const e of state.events) e.age += dt;
  state.events = state.events.filter((e) => e.age < 5);

  const b = state.ball;
  if (b.moving) {
    const dx = b.tx - b.x;
    const dy = b.ty - b.y;
    const d = Math.hypot(dx, dy);
    const step = 520 * dt;
    if (d <= Math.max(step, 4)) {
      b.x = b.tx;
      b.y = b.ty;
      resolveArrival(state);
    } else {
      b.x += (dx / d) * step;
      b.y += (dy / d) * step;
    }
  } else {
    // Dribble with the keys. Sprinting is faster and drains stamina.
    const sprinting = input.sprint && state.stamina > 0;
    const speed = sprinting ? 380 : 260;
    if (input.axes.x !== 0 || input.axes.y !== 0) {
      const len = Math.hypot(input.axes.x, input.axes.y) || 1;
      b.x += (input.axes.x / len) * speed * dt;
      b.y += (input.axes.y / len) * speed * dt;
    }
    if (sprinting) state.stamina = Math.max(0, state.stamina - 12 * dt);
    else state.stamina = Math.min(100, state.stamina + 6 * dt);
    b.x = Math.min(PITCH.x1, Math.max(PITCH.x0, b.x));
    b.y = Math.min(PITCH.y1, Math.max(PITCH.y0, b.y));

    if (input.pass) {
      const ahead = ANCHORS.HAR.filter((a) => a.x > b.x + 40);
      const target = ahead.length ? ahead[Math.floor(state.rand.next() * ahead.length)] : nearestAnchor(state, b.x, b.y);
      startPass(state, target, 'through ball');
    } else if (input.shoot) {
      startShot(state);
    } else if (input.click) {
      const target = nearestAnchor(state, input.click.x, input.click.y);
      startPass(state, target, 'clicked pass');
    }
  }

  // Cinder City answers about every fifteen minutes.
  if (state.clock >= state.nextAwayAt) {
    state.nextAwayAt += 15;
    state.shots.away += 1;
    state.xg.away += 0.05 + state.rand.range(0, 0.35);
    if (state.rand.chance(0.22)) {
      state.away += 1;
      const min = Math.floor(state.clock);
      state.goals.push({ min, team: 'CIN', scorer: 'Voss #9' });
      toast(state, `CIN goal ${min}' — Voss #9. HAR ${state.home}-${state.away}`);
    }
  }

  if (state.clock >= 90) {
    state.clock = 90;
    state.over = true;
    toast(state, `FULL TIME — HAR ${state.home}-${state.away} CIN`);
  }
}
