// The Last Lighthouse — the hand-in program (Node 22, standard library only).
//
// It hands the game in: it copies this repository's game/ and screenshots/
// into the output directory and writes /output/dossier.json, the summary
// the judge reads, built with the vendored make.fun library. Run it twice
// and both runs write the same bytes.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

// Where the repository sits, and where the hand-in goes.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps, from the bounty's gate: only text_max_bytes shapes
// the dossier's bytes; the rest refuse an entry the scorer would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTreeInto(name: string): void {
  const from = join(repoRoot, name);
  const to = join(outputDir, name);
  if (!existsSync(from)) return;
  // Clear any earlier copy first, so a stale file can never survive a run.
  rmSync(to, { recursive: true, force: true });
  cpSync(from, to, { recursive: true });
}

function checkOutputReady(): string[] {
  // A short pre-flight over what buildDossier would refuse, so a failed
  // run names every problem at once instead of stopping at the first.
  const problems: string[] = [];
  const gameDir = join(outputDir, 'game');
  if (!existsSync(gameDir)) {
    problems.push('game/ is missing from the output');
    return problems;
  }
  let entries = 0;
  let bytes = 0;
  const walk = (dir: string): void => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      const st = statSync(path);
      entries += 1;
      if (st.isDirectory()) walk(path);
      else bytes += st.size;
    }
  };
  walk(gameDir);
  if (entries > caps.game_max_files!) problems.push(`game/ holds ${entries} entries (max ${caps.game_max_files})`);
  if (bytes > caps.game_max_bytes!) problems.push(`game/ holds ${bytes} bytes (max ${caps.game_max_bytes})`);
  const indexBytes = existsSync(join(gameDir, 'index.html')) ? statSync(join(gameDir, 'index.html')).size : -1;
  if (indexBytes < 0) problems.push('game/index.html is missing');
  else if (indexBytes > 1024 * 1024) problems.push(`game/index.html is ${indexBytes} bytes (max 1048576)`);
  const shotsDir = join(outputDir, 'screenshots');
  if (!existsSync(shotsDir)) {
    problems.push('screenshots/ is missing from the output');
  } else {
    const shots = readdirSync(shotsDir).filter((n) => !n.startsWith('.'));
    if (shots.length === 0) problems.push('screenshots/ holds no image');
    if (shots.length > 4) problems.push(`screenshots/ holds ${shots.length} images (max 4)`);
    for (const shot of shots) {
      const size = statSync(join(shotsDir, shot)).size;
      if (size > 262144) problems.push(`screenshots/${shot} is ${size} bytes (max 262144)`);
    }
  }
  return problems;
}

mkdirSync(outputDir, { recursive: true });
copyTreeInto('game');
copyTreeInto('screenshots');

const problems = checkOutputReady();
if (problems.length > 0) {
  console.error(`main.ts: no dossier.json written (${problems.length} problem${problems.length === 1 ? '' : 's'}):`);
  for (const problem of problems) console.error(`  ${problem}`);
  process.exitCode = 1;
} else {
  try {
    writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
    console.log(`main.ts: wrote ${join(outputDir, 'dossier.json')}`);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: no dossier.json written: ${err.message}`);
      process.exitCode = 1;
    } else {
      throw err;
    }
  }
}
