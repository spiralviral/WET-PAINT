import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const studioRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repositoryRoot = path.resolve(studioRoot, '../..');
const checker = path.join(repositoryRoot, 'scripts/studio-migration/check-line-limits.mjs');
const result = spawnSync(process.execPath, [checker, studioRoot], { stdio: 'inherit' });
if (result.error) throw result.error;
process.exit(result.status ?? 1);
