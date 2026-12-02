// Vowel Void — the hand-in program (Node 22, standard library only).
//
// The game itself is the static page under game/ (open game/index.html in a
// desktop browser; no install, no network). This program hands it in: it copies
// game/ and screenshots/ from beside this file into the output directory
// (/output in the grader, $MAKEFUN_OUTPUT_DIR anywhere else) and writes
// dossier.json there with the vendored make.fun library, so the dossier is
// exactly the one the gate rebuilds and compares byte for byte.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Revision: the hand-in now preflights its inputs and clears stale output
// before copying, so a missing entry page or a leftover file from an earlier
// run fails loudly here instead of producing a wrong dossier at the gate.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

function requireDir(dir: string, what: string): void {
  if (!existsSync(dir) || !statSync(dir).isDirectory()) {
    fail(`${what} is missing or not a directory: ${dir}`);
  }
}

function copyTree(from: string, to: string, what: string): void {
  try {
    cpSync(from, to, { recursive: true });
  } catch (err) {
    fail(`could not copy ${what} from ${from} to ${to}: ${err instanceof Error ? err.message : String(err)}`);
  }
}

// The gate's own caps: the dossier text budget, at most 4 screenshots of at
// most 256 KiB, and game/ within 993 entries, 48 MiB and 1,000-byte paths.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Preflight: the entry page must exist and the screenshots must be non-empty,
// otherwise the gate would only see a hollow hand-in.
const gameSrc = join(here, 'game');
requireDir(gameSrc, 'game/');
if (!existsSync(join(gameSrc, 'index.html'))) {
  fail(`game/index.html is missing: ${join(gameSrc, 'index.html')}`);
}
const shotsSrc = join(here, 'screenshots');
requireDir(shotsSrc, 'screenshots/');
const shots = readdirSync(shotsSrc).filter((name) => /\.(png|jpe?g|webp)$/i.test(name));
if (shots.length === 0) {
  fail(`no screenshots found in ${shotsSrc}`);
}

mkdirSync(out, { recursive: true });
// Clear stale output first: the gate compares the dossier byte for byte, so a
// file left over from an earlier run in this directory must never leak in.
for (const name of ['game', 'screenshots', 'dossier.json']) {
  rmSync(join(out, name), { recursive: true, force: true });
}
copyTree(gameSrc, join(out, 'game'), 'game/');
mkdirSync(join(out, 'screenshots'), { recursive: true });
copyTree(shotsSrc, join(out, 'screenshots'), 'screenshots/');

try {
  const dossier = buildDossier(out, caps);
  if (dossier.length === 0) {
    fail('buildDossier returned an empty dossier');
  }
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`dossier.json written to ${out} (${shots.length} screenshot(s) handed in)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
