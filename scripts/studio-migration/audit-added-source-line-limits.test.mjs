import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const script = fileURLToPath(new URL('./audit-added-source-line-limits.mjs', import.meta.url));
const git = (cwd, args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
const source = (count) => Array.from({ length: count }, (_, i) => 'export const line' + i + ' = ' + i + ';').join('\n');

async function makeRepo() {
  const cwd = await mkdtemp(path.join(os.tmpdir(), 'wet-paint-line-audit-'));
  git(cwd, ['init', '-q']);
  git(cwd, ['config', 'user.name', 'WET-PAINT audit test']);
  git(cwd, ['config', 'user.email', 'audit@example.invalid']);
  await mkdir(path.join(cwd, 'src'), { recursive: true });
  await writeFile(path.join(cwd, 'src/legacy.ts'), source(501));
  git(cwd, ['add', '.']);
  git(cwd, ['commit', '-m', 'baseline']);
  const base = git(cwd, ['rev-parse', 'HEAD']);
  await writeFile(path.join(cwd, 'README.md'), 'baseline anchor\n');
  git(cwd, ['add', '.']);
  git(cwd, ['commit', '-m', 'anchor']);
  return { cwd, base };
}

function run(cwd, base) {
  return spawnSync(process.execPath, [script], {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, LINE_LIMIT_BASE: base },
  });
}

test('unchanged oversized legacy source is reported but does not block work', async (t) => {
  const repo = await makeRepo();
  t.after(() => rm(repo.cwd, { recursive: true, force: true }));
  const result = run(repo.cwd, repo.base);
  assert.equal(result.status, 0, result.stderr);
  const report = JSON.parse(result.stdout);
  assert.deepEqual(report.unchangedLegacySourceOver500, [{ file: 'src/legacy.ts', lines: 501 }]);
});

test('modifying an oversized legacy source becomes a blocking violation', async (t) => {
  const repo = await makeRepo();
  t.after(() => rm(repo.cwd, { recursive: true, force: true }));
  await writeFile(path.join(repo.cwd, 'src/legacy.ts'), source(502));
  const result = run(repo.cwd, repo.base);
  assert.equal(result.status, 1);
  assert.match(result.stdout, /"file": "src\/legacy\.ts"/);
  assert.match(result.stderr, /must be 500 lines or fewer/);
});

test('a new oversized source file is rejected even before it is staged', async (t) => {
  const repo = await makeRepo();
  t.after(() => rm(repo.cwd, { recursive: true, force: true }));
  await writeFile(path.join(repo.cwd, 'src/new-module.ts'), source(501));
  const result = run(repo.cwd, repo.base);
  assert.equal(result.status, 1);
  assert.match(result.stdout, /new-module\.ts/);
});

test('a new source file at exactly 500 lines is accepted', async (t) => {
  const repo = await makeRepo();
  t.after(() => rm(repo.cwd, { recursive: true, force: true }));
  await writeFile(path.join(repo.cwd, 'src/new-module.ts'), source(500));
  const result = run(repo.cwd, repo.base);
  assert.equal(result.status, 0, result.stderr);
});

test('a staged oversized source file is rejected', async (t) => {
  const repo = await makeRepo();
  t.after(() => rm(repo.cwd, { recursive: true, force: true }));
  await writeFile(path.join(repo.cwd, 'src/staged.ts'), source(501));
  git(repo.cwd, ['add', 'src/staged.ts']);
  const result = run(repo.cwd, repo.base);
  assert.equal(result.status, 1);
  assert.match(result.stdout, /staged\.ts/);
});
