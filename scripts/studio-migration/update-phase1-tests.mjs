import { readFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(process.argv[2] || 'tools/wet-paint-studio');
const test = await readFile(path.join(root, 'tests/phase1-verify.ts'), 'utf8');
const assertions = [
  "assert.equal(baseCanon.characters.length, 16);",
  "name, 'Milo Okafor'",
  "name, 'Aoife Mensah'",
  "Room 19 · Orison Quay",
  "Veyra Quay",
  "public/assets/aistudio/Wet_Paint_story_bible_3e81b42c.md",
  "playable-story-source.json",
];
const missing = assertions.filter((text) => !test.includes(text));
if (missing.length) throw new Error('Phase 1 canon assertions are missing: ' + missing.join('; '));
for (const stale of ["Milo D’Souza", 'Kajal Bunder', '19 Tank Bunder']) {
  if (test.includes(stale)) throw new Error('Superseded D’Souza/Kajal story remains active in tests: ' + stale);
}
console.log(JSON.stringify({ canonicalStory: 'Milo Okafor / 19 Orison Quay / Veyra Quay', validatedAssertions: assertions.length }, null, 2));
