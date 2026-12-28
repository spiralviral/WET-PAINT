import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(process.argv[2] || 'tools/wet-paint-studio');
const ignored = new Set(['node_modules', '.git', 'dist']);
const extensions = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs']);
const violations = [];
let checked = 0;

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.isDirectory() && ignored.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else if (extensions.has(path.extname(entry.name))) {
      checked++;
      const lines = (await readFile(full, 'utf8')).split(/\r?\n/).length;
      if (lines > 500) violations.push({ path: path.relative(root, full), lines });
    }
  }
}
await walk(root);
console.log(JSON.stringify({ checkedSourceFiles: checked, violations }, null, 2));
if (violations.length) process.exit(1);
