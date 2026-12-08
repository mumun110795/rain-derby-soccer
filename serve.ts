// serve.ts — a tiny static server for local RAIN DERBY work: serves game/
// on a port (default 8080, --port=8091 to pick another) so the screenshots
// can be rendered in a headless browser. Node 22 stdlib only; a local tool,
// not part of the entry.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('game', import.meta.url)));
const portArg = process.argv.find((a) => a.startsWith('--port='));
const port = portArg ? Number.parseInt(portArg.slice(7), 10) : 8080;
const MIME: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.css': 'text/css',
};
createServer(async (req, res) => {
  const pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://127.0.0.1').pathname);
  const target = resolve(join(root, pathname === '/' ? 'index.html' : pathname));
  if (!target.startsWith(root + sep) || !existsSync(target)) {
    res.writeHead(404);
    res.end('not found');
    return;
  }
  res.writeHead(200, { 'content-type': MIME[extname(target)] ?? 'application/octet-stream' });
  res.end(await readFile(target));
}).listen(port, '127.0.0.1', () => console.log(`RAIN DERBY serving game/ on http://127.0.0.1:${port}`));
