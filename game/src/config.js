// config.js — the constants of RAIN DERBY: the canvas, the two teams, the
// keepers in their third kits, the 22-name roster, where the painted ball
// sits in each frame image, and where the painted players stand on the
// kickoff pitch (the anchors live play passes between).
export const VIEW = { width: 1280, height: 800 };

export const HOME = { code: 'HAR', name: 'Harbour Athletic', kit: '#f2a71b', kitName: 'amber' };
export const AWAY = { code: 'CIN', name: 'Cinder City', kit: '#c0392b', kitName: 'crimson' };
export const KEEPERS = {
  home: { name: 'Rhee', number: 1, kit: '#7d3cff', kitName: 'violet' },
  away: { name: 'Grell', number: 1, kit: '#7ed321', kitName: 'lime' },
};

// The 22 names on the kickoff lineup panel, in shirt-number order.
export const ROSTER = {
  HAR: [['Rhee', 1], ['Dara', 2], ['Ivo', 3], ['Kovac', 4], ['Marek', 5], ['Bane', 6], ['Tove', 7], ['Niko', 8], ['Venn', 9], ['Sorin', 10], ['Asha', 11]],
  CIN: [['Grell', 1], ['Rurik', 2], ['Fenn', 3], ['Osric', 4], ['Hale', 5], ['Bram', 6], ['Caspian', 7], ['Dain', 8], ['Voss', 9], ['Kester', 10], ['Rook', 11]],
};

// Where the painted ball sits inside each frame image (pixels, 1280x800),
// so the UI ring can mark it without drawing a ball of its own.
export const BALL_AT = {
  cover: { x: 715, y: 543 },
  kickoff: { x: 640, y: 414 },
  counter: { x: 1215, y: 520 },
  receipt: { x: 1215, y: 501 },
};

// Painted-player anchors on the kickoff pitch, in pixels: the positions the
// painted figures actually stand at, read off the kickoff painting. Live
// play passes the ball between these anchors; the players never move, the
// ball does.
export const ANCHORS = {
  HAR: [
    { x: 333, y: 426 }, { x: 362, y: 419 }, { x: 389, y: 410 }, { x: 417, y: 402 },
    { x: 445, y: 394 }, { x: 470, y: 387 }, { x: 489, y: 380 }, { x: 515, y: 377 },
    { x: 544, y: 419 }, { x: 654, y: 368 },
  ],
  CIN: [
    { x: 671, y: 443 }, { x: 710, y: 430 }, { x: 739, y: 418 }, { x: 754, y: 403 },
    { x: 771, y: 392 }, { x: 792, y: 377 }, { x: 810, y: 386 }, { x: 831, y: 383 },
    { x: 859, y: 395 }, { x: 892, y: 406 },
  ],
  keepers: { HAR: { x: 242, y: 377 }, CIN: { x: 1061, y: 422 } },
  centre: { x: 640, y: 414 },
};

// The painted ball sprite is cropped out of the cover painting at run time:
// a square around the ball, drawn as a circle. Nothing is drawn by hand.
export const BALL_SPRITE = { sx: 692, sy: 520, size: 46 };
