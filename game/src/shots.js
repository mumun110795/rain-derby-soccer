// shots.js — staging: which painted image and which frame state a shot is.
// The frame state (score, passes, shots, xG) is derived from matchscript.js
// at the frame's minute, so a staged frame can never show a wrong number.
import { FRAMES, scoreAt, shotsAt, passesAt } from './matchscript.js';
import { BALL_AT } from './config.js';

export function frameState(name) {
  const f = FRAMES[name];
  const score = scoreAt(f.clock);
  const shots = shotsAt(f.clock);
  return {
    home: score.home,
    away: score.away,
    clockText: f.clockText,
    tp: passesAt(f.clock),
    shots: { home: shots.home.count, away: shots.away.count },
    xg: { home: shots.home.xg, away: shots.away.xg },
  };
}

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`cannot load ${src}`));
    img.src = src;
  });
}

// stageShot(name): load the frame's painted image and return everything the
// renderer needs for it.
export async function stageShot(name) {
  const frame = FRAMES[name];
  if (!frame) throw new Error(`unknown shot ${name}`);
  const img = await loadImage(frame.image);
  return { name, img, frame, state: frameState(name), ball: BALL_AT[name] };
}
