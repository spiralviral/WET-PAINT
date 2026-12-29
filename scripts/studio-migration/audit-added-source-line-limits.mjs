import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const BASE = process.env.LINE_LIMIT_BASE || 'origin/main';
const SOURCE = /\.(?:[cm]?js|jsx|ts|tsx|py)$/i;
const git = (args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const names = (args) => git(args).split('\n').filter(Boolean);
const baseCommit = git(['rev-parse', '--verify', BASE]);

const changedPaths = new Set([
  ...names(['diff', '--diff-filter=ACMRT', '--name-only', BASE + '...HEAD']),
  ...names(['diff', '--diff-filter=ACMRT', '--name-only', 'HEAD']),
  ...names(['diff', '--cached', '--diff-filter=ACMRT', '--name-only']),
  ...names(['ls-files', '--others', '--exclude-standard']),
]);
const changed = [...changedPaths].filter((file) => SOURCE.test(file)).sort();
const tracked = names(['ls-files']).filter((file) => SOURCE.test(file)).sort();
const violations = [];
const legacyDebt = [];

for (const file of [...new Set([...tracked, ...changed])]) {
  let lines;
  try {
    lines = (await readFile(path.resolve(file), 'utf8')).split(/\r?\n/).length;
  } catch (error) {
    if (error?.code === 'ENOENT') continue;
    throw error;
  }
  if (lines <= 500) continue;
  if (changedPaths.has(file)) violations.push({ file, lines });
  else legacyDebt.push({ file, lines });
}

console.log(JSON.stringify({
  baseline: BASE,
  baseCommit,
  trackedSourceFiles: tracked.length,
  changedSourceFiles: changed.length,
  changedSourceOver500: violations,
  unchangedLegacySourceOver500: legacyDebt.sort((a, b) => a.file.localeCompare(b.file)),
}, null, 2));

if (violations.length) {
  throw new Error('New or refactored source files must be 500 lines or fewer.');
}
