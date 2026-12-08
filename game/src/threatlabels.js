// threatlabels.js — the labelled threats: every threat on the pitch carries
// its intent, its distance or state, and its counter, as a chip row. The
// labels are interface; the players they name are painted in the artwork.
// Drawn by render.js through this helper: tag + who/intent + distance +
// counter on one row, inside a dark strip.
export function threatRow(ctx, x, y, w, threat) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 12, 20, 0.9)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 30, 8);
  ctx.fill();
  ctx.strokeStyle = threat.accent;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 30, 8);
  ctx.stroke();
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.fillStyle = threat.accent;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(threat.tag, x + 10, y + 16);
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillStyle = '#f5f0e6';
  ctx.fillText(`${threat.who} · ${threat.intent}`, x + 96, y + 16);
  ctx.font = '400 12px system-ui, sans-serif';
  ctx.fillStyle = '#9aa7b8';
  const right = `${threat.dist} — COUNTER: ${threat.counter}`;
  ctx.textAlign = 'right';
  ctx.fillText(right, x + w - 10, y + 16);
  ctx.restore();
}
