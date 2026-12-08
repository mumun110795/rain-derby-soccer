// matchscript.js — the scripted 90 minutes of RAIN DERBY: the five goals,
// the twelve priced through passes, and every shot with its xG. The frame
// states are computed from these lists, never typed twice, so the clock, the
// score, the pass count, the shots and the xG can never disagree between
// frames. The receipt adds the same numbers up in the open.

// The five goals, in order. The 41' counter goal is the equaliser the third
// frame replays; the 89' winner is a rebound, not a through pass — only #4
// and #9 of the twelve priced passes end in goals.
export const GOALS = [
  { min: 23, team: 'HAR', scorer: 'Sorin #10', note: 'TP #4 · 5.76', score: '1-0' },
  { min: 41, team: 'CIN', scorer: 'Voss #9', note: 'counter · TP #7 2.85', score: '1-1' },
  { min: 57, team: 'HAR', scorer: 'Venn #9', note: 'TP #9 · 5.01', score: '2-1' },
  { min: 82, team: 'CIN', scorer: 'Kester #10', note: 'header · corner', score: '2-2' },
  { min: 89, team: 'HAR', scorer: 'Sorin #10', note: 'rebound · 89th minute', score: '3-2' },
];

// The twelve through passes. value = lane% x runner speed x (1 - risk) / 100,
// computed in throughpass.js. #7 is the one priced under the 3.00 floor and
// cut out for the 41' counter goal; #4 and #9 end in goals; #12 is the
// live one on the cover, priced in the banner as it is played.
export const THROUGH_PASSES = [
  { n: 1, min: 6, lane: 74, speed: 6.0, risk: 0.0, outcome: 'completed' },
  { n: 2, min: 11, lane: 67, speed: 7.0, risk: 0.145, outcome: 'completed' },
  { n: 3, min: 18, lane: 68, speed: 5.0, risk: 0.0, outcome: 'completed' },
  { n: 4, min: 23, lane: 80, speed: 7.2, risk: 0.0, outcome: 'goal' },
  { n: 5, min: 29, lane: 67, speed: 4.0, risk: 0.0, outcome: 'completed' },
  { n: 6, min: 36, lane: 91, speed: 4.2, risk: 0.0, outcome: 'completed' },
  { n: 7, min: 41, lane: 95, speed: 5.0, risk: 0.4, outcome: 'intercepted' },
  { n: 8, min: 56, lane: 61, speed: 7.0, risk: 0.0, outcome: 'completed' },
  { n: 9, min: 57, lane: 79, speed: 7.0, risk: 0.094, outcome: 'goal' },
  { n: 10, min: 63, lane: 76, speed: 5.0, risk: 0.0, outcome: 'completed' },
  { n: 11, min: 71, lane: 87, speed: 5.0, risk: 0.0, outcome: 'completed' },
  { n: 12, min: 78, lane: 84, speed: 7.4, risk: 0.18, outcome: 'live' },
];

// Every shot's xG, in the order taken, with its minute. The partial sums are
// the frame states: HAR 1.24 at 54:10 and 2.31 at 78:24 of 2.94 in all;
// CIN 0.98 at 54:10 and 1.42 at 78:24 of 2.03 in all.
export const HOME_SHOTS = [
  { min: 4, xg: 0.08 }, { min: 9, xg: 0.12 }, { min: 14, xg: 0.05 }, { min: 19, xg: 0.31 },
  { min: 23, xg: 0.09 }, { min: 31, xg: 0.42 }, { min: 38, xg: 0.11 }, { min: 44, xg: 0.06 },
  { min: 55, xg: 0.35 }, { min: 58, xg: 0.18 }, { min: 64, xg: 0.27 }, { min: 70, xg: 0.27 },
  { min: 79, xg: 0.21 }, { min: 84, xg: 0.19 }, { min: 88, xg: 0.23 },
];
export const AWAY_SHOTS = [
  { min: 7, xg: 0.10 }, { min: 16, xg: 0.22 }, { min: 25, xg: 0.07 }, { min: 33, xg: 0.38 },
  { min: 41, xg: 0.13 }, { min: 49, xg: 0.08 }, { min: 55, xg: 0.15 }, { min: 61, xg: 0.19 },
  { min: 69, xg: 0.10 }, { min: 79, xg: 0.33 }, { min: 86, xg: 0.28 },
];
export const HOME_ON_TARGET = 7;
export const AWAY_ON_TARGET = 5;

// The four frames, as the game stages them. The clock is in match minutes;
// the score, the pass count, the shots and the xG are derived from the
// lists above at that minute, so a frame can never show a wrong number.
export const FRAMES = {
  cover: { clock: 78.4, clockText: '78:24', image: 'assets/cover.webp' },
  kickoff: { clock: 0, clockText: '00:00', image: 'assets/kickoff.webp' },
  counter: { clock: 54.17, clockText: '54:10', image: 'assets/counter.webp' },
  receipt: { clock: 90, clockText: 'FULL TIME', image: 'assets/receipt.webp' },
};

/** The score at a match minute, from the goals list. */
export function scoreAt(minute) {
  let home = 0;
  let away = 0;
  for (const g of GOALS) {
    if (g.min > minute) break;
    if (g.team === 'HAR') home += 1;
    else away += 1;
  }
  return { home, away };
}

/** The shots taken up to a match minute, with their xG added up. */
export function shotsAt(minute) {
  const take = (list) => {
    const shots = list.filter((s) => s.min <= minute);
    return { count: shots.length, xg: shots.reduce((sum, s) => sum + s.xg, 0) };
  };
  return { home: take(HOME_SHOTS), away: take(AWAY_SHOTS) };
}

/** The through passes played up to a match minute. A pass counts once the
// clock has passed its minute: the pass of the current minute is still
// being played, so at 78:24 the live #12 is not yet counted (11/12), and
// at 54:10 the count is 7/12. */
export function passesAt(minute) {
  return THROUGH_PASSES.filter((p) => p.min < Math.floor(minute)).length;
}
