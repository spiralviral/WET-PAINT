import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(process.argv[2] || 'tools/wet-paint-studio');
const testPath = path.join(root, 'tests/phase1-verify.ts');
let test = await readFile(testPath, 'utf8');

const currentSourceImport = "import { CURRENT_SOURCE } from '../src/data/currentSource.ts';";
if (!test.includes(currentSourceImport)) {
  test = test.replace("import assert from 'node:assert/strict';",
    "import assert from 'node:assert/strict';\n" + currentSourceImport);
}

function replaceOneOf(beforeValues, after, label) {
  const before = beforeValues.find((value) => test.includes(value));
  if (before) test = test.replaceAll(before, after);
  else if (!test.includes(after)) throw new Error('Unsupported Studio Phase 1 fixture for ' + label);
}

replaceOneOf(["Refine Tank Bunder description"],
  'Refine Orison Quay landing description', 'canonical location');
replaceOneOf([
  'assert.equal(PINNED_SOURCE_FILES.length, 15);',
  'assert.equal(PINNED_SOURCE_FILES.length, 28);',
  'assert.equal(PINNED_SOURCE_FILES.length, 57);',
], 'assert.ok(PINNED_SOURCE_FILES.length > 0);', 'dynamic source-file count');
replaceOneOf([
  'assert.equal(pack.manifest.files.length, 15);',
  'assert.equal(pack.manifest.files.length, 28);',
  'assert.equal(pack.manifest.files.length, 57);',
], 'assert.equal(pack.manifest.files.length, PINNED_SOURCE_FILES.length);', 'dynamic Game Pack count');

if (!test.includes('sourceBranch: string;')) {
  test = test.replace('  gameVersion: number;\n  files: Array<{ path: string; sha256: string; byteLength: number; domain: string }>; ',
    '  gameVersion: number;\n  sourceBranch: string;\n  files: Array<{ path: string; sha256: string; byteLength: number; domain: string }>; ');
}
const branchAssertion = '  assert.equal(rawManifest.sourceBranch, CURRENT_SOURCE.sourceBranch);';
if (!test.includes(branchAssertion)) {
  test = test.replace(
    '  assert.equal(rawManifest.commitSha, PINNED_COMMIT_SHA);',
    '  assert.equal(rawManifest.commitSha, PINNED_COMMIT_SHA);\n' + branchAssertion
  );
}
const canonAssertions = [
  "  assert.equal(baseCanon.characters.length, 16);",
  "  assert.equal(baseCanon.characters.find((r) => r.id === 'milo')?.name, 'Milo Okafor');",
  "  assert.equal(baseCanon.characters.find((r) => r.id === 'nira')?.name, 'Aoife Mensah');",
  "  assert.equal(baseCanon.cityLocations[0].name, 'Room 19 · Orison Quay');",
].join('\n');
if (!test.includes("baseCanon.characters.find((r) => r.id === 'milo')")) {
  test = test.replace('  assert.equal(baseCanon.replayModes.length, 5);', '  assert.equal(baseCanon.replayModes.length, 5);\n' + canonAssertions);
}
if (!test.includes("assert.ok(fs.existsSync('public/canon/WORLD_CANON.md'));")) {
  test = test.replace('  assert.equal(rawManifest.sourceBranch, CURRENT_SOURCE.sourceBranch);',
    "  assert.equal(rawManifest.sourceBranch, CURRENT_SOURCE.sourceBranch);\n  assert.ok(fs.existsSync('public/canon/WORLD_CANON.md'));");
}
const noPhase0Prompt = "  assert.ok(!prompt.includes('PHASE0_ASSET_MANIFEST.md') && !prompt.includes('PHASE0_INTEGRATION_CONTRACT.md'));";
if (!test.includes(noPhase0Prompt)) {
  test = test.replace('  assert.ok(prompt.includes(PINNED_COMMIT_SHA));',
    '  assert.ok(prompt.includes(PINNED_COMMIT_SHA));\n' + noPhase0Prompt);
}

if (!test.includes('assert.equal(pack.manifest.files.length, PINNED_SOURCE_FILES.length);')) {
  throw new Error('Game Pack manifest must be checked against the current source manifest length.');
}
for (const stale of [
  'work/gpt-visual-audio',
  'work/okafor-scene-art-studio-v2',
  'Milo D’Souza',
  'Kajal Bunder',
  '19 Tank Bunder',
  'Add dramatic combat encounter design standard',
]) {
  if (test.includes(stale)) throw new Error('Superseded active canon reference remains in Phase 1 tests: ' + stale);
}
await writeFile(testPath, test);
console.log(JSON.stringify({
  canonicalStory: 'Milo Okafor / Aoife Mensah / Orison Quay / Veyra Quay',
  sourceBranch: 'CURRENT_SOURCE.sourceBranch',
  sourceFiles: 'dynamic source manifest length',
  gamePackSchema: 'unchanged; no branch or commit-message fields added',
}, null, 2));
