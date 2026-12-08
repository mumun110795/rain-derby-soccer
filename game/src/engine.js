// engine.js — the live Rain Derby match: eleven a side on the painted
// pitch, a priced through-pass engine at its heart. The side with the
// ball shapes a move; the through pass is only played when its price —
// lane openness x runner speed x (1 - risk) — clears the floor the
// counter frame's autopsy set: 3.00. Stamina drains, the clock runs to
// 90:00, and the match ends.

import { HOME_PLAYERS, AWAY_PLAYERS, PITCH_W, PITCH_H } from './config.js';
import { rng } from './random.js';
import { priceLane } from './throughpass.js';

const PRICE_FLOOR = 3.00;
const MATCH_SECONDS = 270; // 90 match minutes in 270 real seconds

function makeSide(roster, team) {
  return roster.map((p, i) => ({
    ...p, team, idx: i,
    x: p.pos[0], y: p.pos[1], vx: 0, vy: 0,
    stamina: 100, pose: 'stand', facing: team === 'home' ? 1 : -1,
  }));
}

export function createMatch(seed = 20261208) {
  const R = rng(seed);
  const home = makeSide(HOME_PLAYERS, 'home');
  const away = makeSide(AWAY_PLAYERS, 'away');
  const m = {
    R, home, away,
    all: [...home, ...away],
    ball: { x: 52.5, y: 34, owner: home[9], flight: null },
    minute: 0, scoreH: 0, scoreA: 0,
    tpPlayed: 0, tpComplete: 0, shotsH: 0, shotsA: 0, xgH: 0, xgA: 0,
    phase: 'play', // play | fulltime
    banner: null,   // the last priced lane, for the HUD
    controlled: home[7],
    goalFlash: '',
  };
  return m;
}

function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

function moveToward(p, tx, ty, speed, dt) {
  const d = Math.hypot(tx - p.x, ty - p.y);
  if (d < 0.05) { p.pose = 'stand'; return; }
  const v = Math.min(speed, d / dt);
  p.vx = ((tx - p.x) / d) * v;
  p.vy = ((ty - p.y) / d) * v;
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.facing = p.vx >= 0 ? 1 : -1;
  p.pose = 'run';
  p.stamina = Math.max(30, p.stamina - dt * v * 0.055);
}

function resetKickoff(m, conceding) {
  for (const p of m.all) { p.x = p.pos[0]; p.y = p.pos[1]; p.pose = 'stand'; }
  const taker = conceding === 'home' ? m.home[9] : m.away[8];
  m.ball.owner = taker;
  m.ball.flight = null;
  m.ball.x = taker.x + (taker.team === 'home' ? 1.2 : -1.2);
  m.ball.y = taker.y;
}

// Price the lanes of the ball owner's team-mates and play the best one
// that clears the floor; returns false when no lane is worth it.
export function playThroughPass(m, owner) {
  const mates = (owner.team === 'home' ? m.home : m.away).filter((p) => p !== owner && p.role !== 'GK');
  const foes = owner.team === 'home' ? m.away : m.home;
  let best = null;
  for (const mate of mates) {
    if (owner.team === 'home' && mate.x < owner.x - 4) continue;
    if (owner.team === 'away' && mate.x > owner.x + 4) continue;
    const price = priceLane([owner.x, owner.y], [mate.x, mate.y], foes);
    if (!best || price.value > best.price.value) best = { mate, price };
  }
  if (!best) return false;
  m.tpPlayed += owner.team === 'home' ? 1 : 0;
  m.banner = { n: m.tpPlayed, ...best.price };
  const lead = owner.team === 'home' ? 3.2 : -3.2;
  m.ball.flight = {
    x0: m.ball.x, y0: m.ball.y,
    x1: best.mate.x + lead, y1: best.mate.y,
    t: 0, dur: Math.max(0.35, dist(m.ball, best.mate) / 26),
    to: best.mate, priced: best.price.value,
  };
  m.ball.owner = null;
  owner.pose = 'strike';
  return best.price.value >= PRICE_FLOOR;
}

// A pass to a named team-mate (the mouse's way): the ball flies to his
// feet, priced or not — the price is still computed and shown.
export function passTo(m, owner, mate) {
  const foes = owner.team === 'home' ? m.away : m.home;
  const price = priceLane([owner.x, owner.y], [mate.x, mate.y], foes);
  m.banner = { n: m.tpPlayed + (owner.team === 'home' ? 1 : 0), ...price };
  if (owner.team === 'home') m.tpPlayed++;
  m.ball.flight = {
    x0: m.ball.x, y0: m.ball.y, x1: mate.x, y1: mate.y,
    t: 0, dur: Math.max(0.3, dist(m.ball, mate) / 26), to: mate, priced: price.value,
  };
  m.ball.owner = null;
  owner.pose = 'strike';
}

function shoot(m, owner) {
  const gx = owner.team === 'home' ? PITCH_W : 0;
  const gy = 34 + (m.R.next() - 0.5) * 5.4;
  const d = Math.hypot(gx - owner.x, 34 - owner.y);
  const xg = Math.max(0.03, Math.min(0.8, 14 / (d + 6)));
  if (owner.team === 'home') { m.shotsH++; m.xgH += xg; } else { m.shotsA++; m.xgA += xg; }
  m.ball.flight = { x0: m.ball.x, y0: m.ball.y, x1: gx, y1: gy, t: 0, dur: Math.max(0.3, d / 34), to: null, shot: true, xg };
  m.ball.owner = null;
  owner.pose = 'strike';
}

function goalScored(m, team) {
  if (team === 'home') m.scoreH++; else m.scoreA++;
  m.goalFlash = `GOAL — ${team === 'home' ? 'HARBOUR' : 'CINDER'} ${m.scoreH}-${m.scoreA} · ${Math.floor(m.minute)}'`;
  resetKickoff(m, team === 'home' ? 'away' : 'home');
}

// One tick of the live match. dt is real seconds.
export function tick(m, input, dt) {
  if (m.phase === 'fulltime') return;
  m.minute += (dt / MATCH_SECONDS) * 90;
  if (m.minute >= 90) { m.minute = 90; m.phase = 'fulltime'; return; }
  const b = m.ball;

  if (b.flight) {
    const f = b.flight;
    f.t += dt / f.dur;
    const k = Math.min(1, f.t);
    b.x = f.x0 + (f.x1 - f.x0) * k;
    b.y = f.y0 + (f.y1 - f.y0) * k;
    if (k >= 1) {
      if (f.shot) {
        const keeper = f.x1 > 50 ? m.away[0] : m.home[0];
        const scores = m.R.next() < f.xg * (dist(keeper, { x: f.x1, y: f.y1 }) > 3 ? 1 : 0.45);
        if (scores) goalScored(m, f.x1 > 50 ? 'home' : 'away');
        else { b.owner = keeper; b.flight = null; }
      } else {
        b.owner = f.to;
        b.flight = null;
        if (f.priced >= PRICE_FLOOR) m.tpComplete += f.to.team === 'home' ? 1 : 0;
      }
    }
  }

  const owner = b.owner;
  // The user steers the home player nearest the ball.
  const sorted = [...m.home].sort((a, c) => dist(a, b) - dist(c, b));
  m.controlled = owner && owner.team === 'home' ? owner : sorted[0];

  for (const p of m.all) {
    if (p === owner) continue;
    if (p === m.controlled && input.target) { // the mouse sent him somewhere
      moveToward(p, input.target.x, input.target.y, 7.4, dt);
      if (dist(p, input.target) < 0.8) input.target = null;
      continue;
    }
    if (p === m.controlled && owner?.team !== 'home') continue; // user chases below
    const mates = p.team === 'home' ? m.home : m.away;
    const attacking = owner && owner.team === p.team;
    let tx = p.pos[0] + (b.x - 52.5) * 0.22;
    let ty = p.pos[1] + (b.y - 34) * 0.18;
    if (attacking && p.role !== 'GK') { tx += p.team === 'home' ? 7 : -7; }
    if (!attacking && p.role !== 'GK') {
      const foe = owner;
      if (foe && dist(p, foe) < 13 && mates.filter((q) => dist(q, foe) < 13).indexOf(p) < 2) { tx = foe.x; ty = foe.y; }
    }
    if (p.role === 'GK') { tx = p.pos[0]; ty = 34 + (b.y - 34) * 0.36; }
    moveToward(p, tx, ty, p.role === 'GK' ? 5 : 6.4, dt);
  }

  if (owner) {
    b.x = owner.x + owner.facing * 0.9;
    b.y = owner.y + 0.4;
    owner.pose = 'run';
    if (owner.team === 'home' && owner === m.controlled) {
      const sp = 7.4 * (input.sprint ? 1.25 : 1);
      if (input.x || input.y) moveToward(owner, owner.x + input.x * 4, owner.y + input.y * 4, sp, dt);
      if (input.pass) { playThroughPass(m, owner); input.pass = false; }
      if (input.shoot) { shoot(m, owner); input.shoot = false; }
    } else {
      // AI carrier: advance, then pass or shoot by the same prices.
      const gx = owner.team === 'home' ? PITCH_W : 0;
      moveToward(owner, gx, 34 + Math.sin(m.minute * 2 + owner.idx) * 9, 6.8, dt);
      owner.decide = (owner.decide ?? 0) + dt;
      if (owner.decide > 1.1) {
        owner.decide = 0;
        if (dist(owner, { x: gx, y: 34 }) < 24) shoot(m, owner);
        else playThroughPass(m, owner);
      }
    }
  } else if (m.controlled && !b.flight) {
    moveToward(m.controlled, b.x, b.y, 7.4, dt);
    if (dist(m.controlled, b) < 1.2) b.owner = m.controlled;
  }
  // Loose ball pickup for everyone else.
  if (!b.owner && !b.flight) {
    const near = [...m.all].sort((a, c) => dist(a, b) - dist(c, b))[0];
    if (near && dist(near, b) < 1.2) b.owner = near;
  }
}

// The live state in the shape the HUD's top bar reads.
export function hudState(m) {
  const mm = String(Math.floor(m.minute)).padStart(2, '0');
  const ss = String(Math.floor((m.minute % 1) * 60)).padStart(2, '0');
  return {
    clock: `${mm}:${ss}`, scoreH: m.scoreH, scoreA: m.scoreA,
    tpPlayed: m.tpPlayed, tpComplete: m.tpComplete,
    shotsH: m.shotsH, shotsA: m.shotsA, xgH: m.xgH, xgA: m.xgA,
  };
}
