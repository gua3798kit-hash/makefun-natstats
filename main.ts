// Meridian CN — make.fun entry packaging script (Node 22, standard library only).
// Copies app/ and screenshots/ into MAKEFUN_OUTPUT_DIR (default /output) and writes
// the canonical dossier.json produced by vendor/makefun-frontend.ts.

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const ROOT_DIR = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function ensureWorldReadable(targetPath: string): void {
  if (process.platform === 'win32') return;
  const stats = statSync(targetPath);
  if (stats.isDirectory()) {
    // Best effort only: the grader mounts /output, so the directory itself
    // belongs to another user and chmod fails with EPERM even though its
    // contents are ours. Never let that fail the run: the files we wrote
    // are already world-readable (umask 022 / copied modes).
    try { chmodSync(targetPath, 0o755); } catch { /* not ours to chmod */ }
    for (const entry of readdirSync(targetPath)) {
      ensureWorldReadable(join(targetPath, entry));
    }
  } else if (stats.isFile()) {
    try { chmodSync(targetPath, 0o644); } catch { /* not ours to chmod */ }
  }
}

const appSource = join(ROOT_DIR, 'app');
const shotsSource = join(ROOT_DIR, 'screenshots');

if (!existsSync(join(appSource, 'index.html'))) {
  throw new Error('Missing required entrypoint app/index.html');
}
if (!existsSync(shotsSource)) {
  throw new Error('Missing required screenshots/ directory');
}

mkdirSync(OUTPUT_DIR, { recursive: true });
cpSync(appSource, join(OUTPUT_DIR, 'app'), { recursive: true });
mkdirSync(join(OUTPUT_DIR, 'screenshots'), { recursive: true });
cpSync(shotsSource, join(OUTPUT_DIR, 'screenshots'), { recursive: true });

const dossierBytes = buildDossier(OUTPUT_DIR, DOSSIER_CAPS);
writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossierBytes);
ensureWorldReadable(OUTPUT_DIR);
