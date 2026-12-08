// main.js — boot and loop for RAIN DERBY. A staged shot (?shot=cover&seed=1)
// draws its frame twice and sets window.__shotReady; otherwise the live
// match runs on fixed 1/60 steps: input, engine, render.
import { stageShot, loadImage } from './shots.js';
import { createMatch, stepMatch } from './engine.js';
import { createInput, bindInput, readInput } from './input.js';
import { drawFrame, drawLive } from './render.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number.parseInt(params.get('seed') ?? '1', 10) || 1;

const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');

async function boot() {
  if (shot) {
    // Staged shots are clean frames: the page's status line stays out of them.
    const status = document.querySelector('#status');
    if (status) status.style.display = 'none';
    const staged = await stageShot(shot);
    drawFrame(ctx, staged);
    drawFrame(ctx, staged);
    window.__shotReady = true;
    document.title = `RAIN DERBY — ${shot}`;
    return;
  }
  const images = {
    pitch: await loadImage('assets/kickoff.webp'),
    cover: await loadImage('assets/cover.webp'),
  };
  const input = createInput();
  bindInput(input, canvas);
  let match = createMatch(seed);
  addEventListener('keydown', (e) => {
    if (e.code === 'KeyR' && match.over) match = createMatch(seed);
  });
  let last = performance.now();
  let acc = 0;
  function tick(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    acc += dt;
    while (acc >= 1 / 60) {
      stepMatch(match, readInput(input), 1 / 60);
      acc -= 1 / 60;
    }
    drawLive(ctx, images, match);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

boot().catch((err) => {
  document.title = 'RAIN DERBY — load failed';
  const el = document.querySelector('#status');
  if (el) el.textContent = `RAIN DERBY could not load: ${err.message}`;
  console.error(err);
});
