// throughpass.js — the one engine RAIN DERBY is built around: every through
// pass is priced before it is played. value = lane openness (%) x runner
// speed (m/s) x (1 - offside risk), divided by 100. The ledger adds the
// priced values up in the open; the total is the sum of the raw values,
// shown to two decimals.

// The price of one through pass, from its lane, its runner and its risk.
export function pricePass(lane, speed, risk) {
  return (lane * speed * (1 - risk)) / 100;
}

// The ledger totals for a list of passes: each value as shown (two
// decimals) and the total of the raw values, also to two decimals.
export function ledgerTotals(passes) {
  const shown = passes.map((p) => pricePass(p.lane, p.speed, p.risk));
  const total = shown.reduce((sum, v) => sum + v, 0);
  return { shown, total };
}
