// Entrypoint for make.fun best-card-game-20261218-0000 (Node 22+, stdlib only).
// Writes static offline game/ and screenshots/ as fresh files into output and emits deterministic dossier.json.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Recursively copy plain files from srcDir into destDir as fresh writable entries (0755 dirs, 0644 files). */
function writeFreshTree(srcDir: string, destDir: string): void {
  mkdirSync(destDir, { recursive: true, mode: 0o755 });
  const entries = readdirSync(srcDir, { withFileTypes: true })
    .filter((entry) => !entry.name.startsWith('.'))
    .sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const srcPath = join(srcDir, entry.name);
    const destPath = join(destDir, entry.name);
    if (entry.isDirectory()) {
      writeFreshTree(srcPath, destPath);
    } else if (entry.isFile()) {
      writeFileSync(destPath, readFileSync(srcPath), { mode: 0o644 });
    }
  }
}

if (!existsSync(out)) {
  mkdirSync(out, { recursive: true, mode: 0o755 });
}

writeFreshTree(join(here, 'game'), join(out, 'game'));
writeFreshTree(join(here, 'screenshots'), join(out, 'screenshots'));

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps), { mode: 0o644 });
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: buildDossier refused entry: ${err.message}`);
  process.exitCode = 1;
}
