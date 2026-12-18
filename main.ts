// FEED THE WOLF — entry program (Node 22, standard library only).
// Copies game/ + screenshots/ beside this file to /output (MAKEFUN_OUTPUT_DIR
// stands in outside the grader) and writes dossier.json with the vendored
// make.fun library, unchanged. Deterministic: same bytes on both grader runs.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES,
         GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps }
  from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots')))
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log('FEED THE WOLF: game/, screenshots/ and dossier.json written to', out);
// Caps referenced so a kit change that renames them fails loudly here first.
void [DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES];
