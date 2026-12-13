// Slackwater Ledger, a make.fun fishing-game entry (Node 22, stdlib only).
// The game is the static site under game/ (canvas, ES modules, no library,
// no network): a dawn watch in a mangrove estuary where the tide moves the
// hot spot, bait chooses the crowd, nibbles lie about the bite, and every
// catch is weighed, sold and written into the ledger on screen. This
// program hands it in: it copies game/ and screenshots/ beside this file
// to /output and writes /output/dossier.json with the kit's vendored
// buildDossier, byte for byte as the gate rebuilds it.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps: 160 KiB of dossier text, at most 4 screenshots of
// 256 KiB, game/ within 993 entries and 48 MiB, paths within 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('Slackwater Ledger handed in: game/, screenshots/ and dossier.json written.');
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; a local run is where that is
  // read and fixed, since the grader keeps a run's output from the maker.
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
