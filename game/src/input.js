// input.js — keyboard and mouse for the live match. Arrows and WASD
// steer the controlled Harbour player, SPACE plays the priced through
// pass, K shoots, SHIFT sprints, and a click on a team-mate passes to
// him (a click elsewhere sends the controlled player running there).

export function createInput(canvas) {
  const input = { x: 0, y: 0, pass: false, shoot: false, sprint: false, click: null };
  const keys = new Set();
  const update = () => {
    input.x = (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('a') ? 1 : 0);
    input.y = (keys.has('arrowdown') || keys.has('s') ? 1 : 0) - (keys.has('arrowup') || keys.has('w') ? 1 : 0);
    input.sprint = keys.has('shift');
  };
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (k === ' ') { input.pass = true; return; }
    if (k === 'k') { input.shoot = true; return; }
    keys.add(k);
    update();
  });
  window.addEventListener('keyup', (e) => {
    keys.delete(e.key.toLowerCase());
    update();
  });
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    input.click = {
      x: ((e.clientX - r.left) / r.width) * canvas.width,
      y: ((e.clientY - r.top) / r.height) * canvas.height,
    };
  });
  return input;
}
