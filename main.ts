// Rain Derby — the hand-in program (Node 22, standard library only).
//
// The game lives in game/ as plain static files and its screenshots in
// screenshots/. This program hands them in: it copies both into the
// output directory and writes dossier.json there with the vendored
// make.fun library, exactly the bytes the grader will rebuild and
// compare. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The output directory itself is never deleted (on the grading runner
// it is a mounted volume); only what this program put in it is cleared.

import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Copy a directory tree in sorted order, so two runs walk the same path
// and write the same bytes.
function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  for (const name of readdirSync(from).sort()) {
    const src = join(from, name);
    const dst = join(to, name);
    if (statSync(src).isDirectory()) copyTree(src, dst);
    else copyFileSync(src, dst);
  }
}

mkdirSync(out, { recursive: true });
for (const name of ['game', 'screenshots', 'dossier.json']) {
  const stale = join(out, name);
  if (existsSync(stale)) rmSync(stale, { recursive: true, force: true });
}
copyTree(join(here, 'game'), join(out, 'game'));
copyTree(join(here, 'screenshots'), join(out, 'screenshots'));

// The scorer's own caps: only text_max_bytes shapes the dossier's text;
// the rest refuse here what the scorer would refuse there.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`rain-derby: handed in game/ + screenshots/ + dossier.json (${dossier.length} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`rain-derby: dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
