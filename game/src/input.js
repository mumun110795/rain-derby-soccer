// input.js — keyboard and mouse state for the live match: WASD or arrows to
// dribble, Shift to sprint, SPACE for a priced through pass, K to shoot,
// a click passes to the nearest painted anchor.
export function createInput() {
  return { keys: new Set(), clicks: [] };
}

export function bindInput(input, canvas) {
  addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    input.keys.add(e.code);
  });
  addEventListener('keyup', (e) => input.keys.delete(e.code));
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    input.clicks.push({
      x: ((e.clientX - r.left) * canvas.width) / r.width,
      y: ((e.clientY - r.top) * canvas.height) / r.height,
    });
  });
}

function readAxes(input) {
  let x = 0;
  let y = 0;
  if (input.keys.has('KeyA') || input.keys.has('ArrowLeft')) x -= 1;
  if (input.keys.has('KeyD') || input.keys.has('ArrowRight')) x += 1;
  if (input.keys.has('KeyW') || input.keys.has('ArrowUp')) y -= 1;
  if (input.keys.has('KeyS') || input.keys.has('ArrowDown')) y += 1;
  return { x, y };
}

// Once per step: read the edge-triggered actions (SPACE, K, click) and the
// held axes. Reading an action consumes it.
export function readInput(input) {
  const out = {
    axes: readAxes(input),
    sprint: input.keys.has('ShiftLeft') || input.keys.has('ShiftRight'),
    pass: false,
    shoot: false,
    click: null,
  };
  if (input.keys.has('Space')) {
    input.keys.delete('Space');
    out.pass = true;
  }
  if (input.keys.has('KeyK')) {
    input.keys.delete('KeyK');
    out.shoot = true;
  }
  const click = input.clicks.shift();
  if (click) out.click = click;
  return out;
}
