// matchscript.js — the one scripted Rain Derby every frame is taken from.
// The cover, the kickoff, the counter frame and the receipt all read their
// score, clock, through-pass count, shots and xG from this file alone, so
// the four screenshots agree with each other by construction. The live game
// plays its own match; these are the states the screenshot scenes freeze.

// The 12 through passes of the night. lane = how open the passing lane is
// (percent), speed = the runner's speed (m/s), risk = the offside and
// interception risk priced in (0..1). throughpass.js turns the three into
// the pass value printed on the cover and totalled on the receipt.
export const THROUGH_PASSES = [
  { n: 1,  min: "6'",  passer: '#8 Pask',  runner: '#11 Fenn',  lane: 71, speed: 7.1, risk: 0.12, outcome: 'complete' },
  { n: 2,  min: "11'", passer: '#10 Sorin', runner: '#9 Venn',  lane: 66, speed: 7.6, risk: 0.20, outcome: 'complete' },
  { n: 3,  min: "17'", passer: '#8 Pask',  runner: '#7 Brandt', lane: 58, speed: 6.9, risk: 0.15, outcome: 'complete' },
  { n: 4,  min: "23'", passer: '#10 Sorin', runner: '#9 Venn',  lane: 82, speed: 7.8, risk: 0.10, outcome: 'goal' },
  { n: 5,  min: "31'", passer: '#6 Alder', runner: '#11 Fenn', lane: 49, speed: 7.0, risk: 0.22, outcome: 'complete' },
  { n: 6,  min: "38'", passer: '#10 Sorin', runner: '#7 Brandt', lane: 63, speed: 7.3, risk: 0.17, outcome: 'complete' },
  { n: 7,  min: "41'", passer: '#8 Pask',  runner: '#9 Venn',  lane: 55, speed: 7.5, risk: 0.31, outcome: 'intercepted' },
  { n: 8,  min: "47'", passer: '#10 Sorin', runner: '#11 Fenn', lane: 69, speed: 7.2, risk: 0.14, outcome: 'complete' },
  { n: 9,  min: "63'", passer: '#8 Pask',  runner: '#11 Fenn', lane: 77, speed: 7.4, risk: 0.12, outcome: 'goal' },
  { n: 10, min: "69'", passer: '#6 Alder', runner: '#9 Venn',  lane: 61, speed: 7.7, risk: 0.19, outcome: 'complete' },
  { n: 11, min: "74'", passer: '#10 Sorin', runner: '#7 Brandt', lane: 73, speed: 7.1, risk: 0.16, outcome: 'complete' },
  { n: 12, min: "79'", passer: '#10 Sorin', runner: '#9 Venn',  lane: 84, speed: 7.4, risk: 0.18, outcome: 'goal' },
];

// The goals, in the order the night scored them.
export const GOALS = [
  { min: "23'", team: 'HAR', scorer: '#9 Venn',    note: 'through pass #4',   score: '1-0' },
  { min: "41'", team: 'CIN', scorer: '#7 Vane',    note: 'counter, TP #7 cut out', score: '1-1' },
  { min: "63'", team: 'HAR', scorer: '#11 Fenn',   note: 'through pass #9',   score: '2-1' },
  { min: "79'", team: 'HAR', scorer: '#9 Venn',    note: 'through pass #12',  score: '3-1' },
  { min: "88'", team: 'CIN', scorer: '#9 Tavares', note: 'header, corner',    score: '3-2' },
];

// Every shot of the match with its xG, in minute order. The receipt adds
// these up in the open; the frame states below are their running totals.
export const HOME_SHOT_XG = [0.08, 0.12, 0.06, 0.55, 0.18, 0.09, 0.11, 0.05, 0.42, 0.31, 0.22, 0.12, 0.37, 0.16, 0.10];
export const AWAY_SHOT_XG = [0.18, 0.09, 0.44, 0.07, 0.13, 0.07, 0.21, 0.08, 0.15, 0.51, 0.10];
export const HOME_ON_TARGET = 9;
export const AWAY_ON_TARGET = 6;

// The four frozen states. Each is a prefix of the same night: score, clock,
// through passes played, shots and xG never run backwards between frames.
export const FRAMES = {
  kickoff: {
    clock: '00:00', scoreH: 0, scoreA: 0, tpPlayed: 0, tpComplete: 0,
    shotsH: 0, shotsA: 0, xgH: 0.00, xgA: 0.00,
  },
  counter: {
    clock: '54:10', scoreH: 1, scoreA: 1, tpPlayed: 7, tpComplete: 6,
    shotsH: 8, shotsA: 6, xgH: 1.24, xgA: 0.98,
  },
  cover: {
    clock: '78:24', scoreH: 2, scoreA: 1, tpPlayed: 11, tpComplete: 10,
    shotsH: 12, shotsA: 9, xgH: 2.31, xgA: 1.42,
  },
  receipt: {
    clock: '90:00', scoreH: 3, scoreA: 2, tpPlayed: 12, tpComplete: 11,
    shotsH: 15, shotsA: 11, xgH: 2.94, xgA: 2.03,
  },
};

// The goal Harbour gave away, itemised on the counter frame (gate: show
// your own damage, with its cause and its fix).
export const EQUALISER_AUTOPSY = {
  title: 'THE GOAL WE GAVE AWAY — 41\'',
  lines: [
    'TP #7 priced 2.85: lane 55%, risk 0.31 — the worst price of the night.',
    'Cut out by #6 Voss → 3 passes, 11 seconds → #7 Vane scores.',
    'Cost: -1 goal · xG swing 0.99 (our 0.55 chance + their 0.44 finish).',
  ],
  fix: 'FIX: never play a through pass priced under 3.00 into a set press.',
};
