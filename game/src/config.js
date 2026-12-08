// config.js — Rain Derby constants: canvas, world, teams, rosters, kits.
// One source for every name, number and colour the game ever draws, so the
// screenshots, the live match and the receipt can never disagree.

export const VIEW_W = 1280;
export const VIEW_H = 800;

// The pitch in metres, FIFA standard. World x runs 0..105 (left goal to
// right goal), y runs 0..68 (top touchline to bottom touchline).
export const PITCH_W = 105;
export const PITCH_H = 68;

export const MATCH_MINUTES = 90;
export const THROUGH_PASS_TARGET = 12;

// Harbour Athletic attack left to right. Cinder City defend the right goal
// in the cover frame and attack the left one on the counter.
export const HOME = {
  name: 'HARBOUR ATHLETIC',
  short: 'HAR',
  kit: '#f0a51e',        // amber shirts
  trim: '#12284b',       // navy shorts and trim
  socks: '#12284b',
  keeperKit: '#8b2ff7',  // violet: a third colour, against amber and crimson
  keeperName: 'Rhee',
};

export const AWAY = {
  name: 'CINDER CITY',
  short: 'CIN',
  kit: '#c22e3a',        // crimson shirts
  trim: '#f4f1e8',       // white shorts and trim
  socks: '#f4f1e8',
  keeperKit: '#b8e62e',  // lime: a third colour, against crimson and amber
  keeperName: 'Grell',
};

export const GLOVE = '#ffffff';

// Roster order is formation order: keeper first, then defenders,
// midfielders, forwards. `pos` is the player's home spot in metres.
export const HOME_PLAYERS = [
  { n: 1,  name: 'Tomas Rhee',     role: 'GK',  pos: [4, 34] },
  { n: 2,  name: 'Hugo Serra',     role: 'RB',  pos: [22, 12] },
  { n: 5,  name: 'Emeka Obi',      role: 'CB',  pos: [17, 27] },
  { n: 4,  name: 'Rurik Halden',   role: 'CB',  pos: [17, 41], captain: true },
  { n: 3,  name: 'Piotr Lindqvist', role: 'LB', pos: [22, 56] },
  { n: 6,  name: 'Sven Alder',     role: 'DM',  pos: [36, 34] },
  { n: 8,  name: 'Owen Pask',      role: 'CM',  pos: [43, 21] },
  { n: 10, name: 'Ilya Sorin',     role: 'AM',  pos: [43, 47] },
  { n: 7,  name: 'Luca Brandt',    role: 'RW',  pos: [57, 13] },
  { n: 9,  name: 'Marco Venn',     role: 'ST',  pos: [55, 34] },
  { n: 11, name: 'Dario Fenn',     role: 'LW',  pos: [57, 55] },
];

export const AWAY_PLAYERS = [
  { n: 1,  name: 'Anton Grell',    role: 'GK',  pos: [101, 34] },
  { n: 3,  name: 'Casper Lund',    role: 'LB',  pos: [83, 12] },
  { n: 5,  name: 'Felix Marlowe',  role: 'CB',  pos: [88, 27] },
  { n: 4,  name: 'Dario Kovac',    role: 'CB',  pos: [88, 41], captain: true },
  { n: 2,  name: 'Nils Berger',    role: 'RB',  pos: [83, 56] },
  { n: 6,  name: 'Henning Voss',   role: 'DM',  pos: [69, 34] },
  { n: 8,  name: 'Ruben Sosa',     role: 'CM',  pos: [62, 21] },
  { n: 10, name: 'Emiliano Ruiz',  role: 'AM',  pos: [62, 47] },
  { n: 11, name: 'Jonas Beck',     role: 'LW',  pos: [48, 13] },
  { n: 9,  name: 'Rui Tavares',    role: 'ST',  pos: [50, 34] },
  { n: 7,  name: 'Kasper Vane',    role: 'RW',  pos: [48, 55] },
];

// Colours of the painted night: one light mood, floodlit rain.
export const INK = '#0d1524';       // panel ink
export const PANEL = 'rgba(10, 18, 34, 0.88)';
export const PANEL_EDGE = '#3d5a86';
export const TEXT = '#f2f5fa';
export const MUTED = '#a9bcd8';
export const ACCENT = '#ffc44d';    // floodlight amber
export const GOOD = '#57d977';
export const BAD = '#ff6b5e';
