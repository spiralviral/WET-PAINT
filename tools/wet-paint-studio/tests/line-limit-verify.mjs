import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(process.cwd());
const extensions = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs']);
const files = [];
function walk(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name.startsWith('.')) continue;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) walk(path);
    else if (extensions.has(entry.name.slice(entry.name.lastIndexOf('.')))) files.push(path);
  }
}
walk(join(root, 'src')); walk(join(root, 'tests')); files.push(join(root, 'vite.config.ts'));
const oversized = files.map((path) => ({ path, lines: readFileSync(path, 'utf8').split(/\r?\n/).length })).filter((f) => f.lines > 500);
assert.deepEqual(oversized, [], 'Studio source files must remain at or below 500 lines');
console.log('PASS: all ' + files.length + ' Studio source/test files meet the 500-line limit.');
