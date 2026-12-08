// throughpass.js — the Rain Derby engine: every through pass is priced
// before it is played. The price of a pass is printed on the cover while
// it computes, and totalled on the receipt:
//
//   value = lane openness (%) x runner speed (m/s) x (1 - offside risk) / 100
//
// A lane is priced from the gap between the two nearest defenders, the
// runner's speed from his last sprint, and the risk from how tight the
// defensive line is playing to his run.

export function passValue(lane, speed, risk) {
  return (lane * speed * (1 - risk)) / 100;
}

// The value as the game prints it: two decimals, always.
export function fmtValue(v) {
  return v.toFixed(2);
}

// Price a live lane for the player about to receive: openness falls as the
// nearest defenders close on the lane's midpoint, risk rises with the
// line's height. Used by the live engine and by the cover's banner alike.
export function priceLane(ballPos, runnerPos, defenders) {
  const midX = (ballPos[0] + runnerPos[0]) / 2;
  const midY = (ballPos[1] + runnerPos[1]) / 2;
  let nearest = Infinity;
  let second = Infinity;
  for (const d of defenders) {
    const dist = Math.hypot(d.pos[0] - midX, d.pos[1] - midY);
    if (dist < nearest) { second = nearest; nearest = dist; }
    else if (dist < second) { second = dist; }
  }
  const gap = Math.min(30, nearest + second);
  const lane = Math.max(5, Math.min(95, Math.round(gap * 2.6)));
  const speed = 6.4 + Math.min(1.6, Math.hypot(runnerPos[0] - ballPos[0], runnerPos[1] - ballPos[1]) / 22);
  const lineHeight = defenders.reduce((s, d) => s + d.pos[0], 0) / Math.max(1, defenders.length);
  const risk = Math.max(0.05, Math.min(0.4, 0.42 - lineHeight / 300));
  return { lane, speed: Math.round(speed * 10) / 10, risk: Math.round(risk * 100) / 100, value: passValue(lane, speed, risk) };
}

// The receipt's arithmetic: the twelve displayed prices and their total.
// The total is the sum of the printed (rounded) prices, so the ledger a
// reader checks adds up exactly as printed.
export function ledgerTotals(passes) {
  const shown = passes.map((p) => Math.round(passValue(p.lane, p.speed, p.risk) * 100) / 100);
  const total = shown.reduce((s, v) => s + v, 0);
  return { shown, total: Math.round(total * 100) / 100 };
}
