import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const BASE = process.env.LINE_LIMIT_BASE || 'origin/main';
const SOURCE = /\.(?:[cm]?js|jsx|ts|tsx|py)$/i;
const output = (args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const baseCommit = output(['rev-parse', '--verify', BASE]);
const changed = output(['diff', '--diff-filter=ACMRT', '--name-only', BASE + '...HEAD'])
  .split('\n').filter(Boolean).filter((file) => SOURCE.test(file));
const added = new Set(output(['diff', '--diff-filter=A', '--name-only', BASE + '...HEAD'])
  .split('\n').filter(Boolean));
const oversized = [];
for (const file of changed) {
  const lines = (await readFile(path.resolve(file), 'utf8')).split(/\r?\n/).length;
  if (lines > 500) oversized.push({
    file, lines, classification: added.has(file) ? 'new-source' : 'existing-or-refined-source',
  });
}
const violations = oversized.filter((item) => item.classification === 'new-source');
console.log(JSON.stringify({
  baseline: BASE, baseCommit, changedSourceFiles: changed.length,
  newSourceFiles: [...added].filter((file) => SOURCE.test(file)).length,
  newlyAddedOver500: violations,
  existingOrRefinedFilesOver500: oversized.filter((item) => item.classification !== 'new-source'),
}, null, 2));
if (violations.length) throw new Error('New source files must be split at 500 lines or fewer.');
