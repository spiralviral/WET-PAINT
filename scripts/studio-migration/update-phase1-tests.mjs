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

function replaceKnown(beforeValues, after, label) {
  const before = beforeValues.find((value) => test.includes(value));
  if (before) {
    test = test.replaceAll(before, after);
    return;
  }
  if (!test.includes(after)) throw new Error('Unknown Phase 1 fixture for ' + label);
}

replaceKnown(["Add dramatic combat encounter design standard"],
  'canon: establish Milo Okafor and Veyra Quay as active story', 'commit message');
replaceKnown([
  "assert.ok(fs.existsSync('public/canon/PHASE0_ASSET_MANIFEST.md') && fs.existsSync('public/canon/PHASE0_INTEGRATION_CONTRACT.md'));",
  "assert.ok(fs.existsSync('public/canon/WORLD_CANON.md'));",
], "assert.ok(fs.existsSync('public/canon/WORLD_CANON.md'));", 'canon file presence');
replaceKnown([
  "assert.ok(prompt.includes('PHASE0_ASSET_MANIFEST.md') && prompt.includes('PHASE0_INTEGRATION_CONTRACT.md'));",
], "assert.ok(!prompt.includes('PHASE0_ASSET_MANIFEST.md') && !prompt.includes('PHASE0_INTEGRATION_CONTRACT.md'));", 'historical prompt files');
replaceKnown(["Refine Tank Bunder description"],
  "Refine Orison Quay landing description", 'location description');
replaceKnown([
  "assert.equal(rawManifest.sourceBranch, 'work/gpt-visual-audio');",
  "assert.equal(rawManifest.sourceBranch, 'work/okafor-scene-art-studio-v2');",
], 'assert.equal(rawManifest.sourceBranch, CURRENT_SOURCE.sourceBranch);', 'manifest source branch');
replaceKnown([
  "assert.equal(storyBundle.sourceBranch, 'work/gpt-visual-audio');",
  "assert.equal(storyBundle.sourceBranch, 'work/okafor-scene-art-studio-v2');",
], 'assert.equal(storyBundle.sourceBranch, CURRENT_SOURCE.sourceBranch);', 'story bundle source branch');
replaceKnown([
  "assert.equal(pack.manifest.sourceBranch, 'work/gpt-visual-audio');",
  "assert.equal(pack.manifest.sourceBranch, 'work/okafor-scene-art-studio-v2');",
], 'assert.equal(pack.manifest.sourceBranch, CURRENT_SOURCE.sourceBranch);', 'Game Pack source branch');
replaceKnown([
  "assert.equal(pack.manifest.sourceCommitMessage, 'Add dramatic combat encounter design standard');",
  "assert.equal(pack.manifest.sourceCommitMessage, 'canon: establish Milo Okafor and Veyra Quay as active story');",
], 'assert.equal(pack.manifest.sourceCommitMessage, CURRENT_SOURCE.sourceCommitMessage);', 'source commit message');
replaceKnown([
  'assert.equal(PINNED_SOURCE_FILES.length, 28);',
  'assert.equal(PINNED_SOURCE_FILES.length, 57);',
], 'assert.ok(PINNED_SOURCE_FILES.length > 0);', 'dynamic source count');
replaceKnown([
  'assert.equal(pack.manifest.files.length, 28);',
  'assert.equal(pack.manifest.files.length, 57);',
], 'assert.equal(pack.manifest.files.length, PINNED_SOURCE_FILES.length);', 'dynamic Game Pack count');

const required = [
  "assert.equal(baseCanon.characters.find((r) => r.id === 'milo')?.name, 'Milo Okafor');",
  "assert.equal(baseCanon.cityLocations[0].name, 'Room 19 · Orison Quay');",
  'assert.equal(rawManifest.sourceBranch, CURRENT_SOURCE.sourceBranch);',
  'assert.equal(storyBundle.sourceBranch, CURRENT_SOURCE.sourceBranch);',
  'assert.equal(pack.manifest.sourceBranch, CURRENT_SOURCE.sourceBranch);',
  'assert.equal(pack.manifest.sourceCommitMessage, CURRENT_SOURCE.sourceCommitMessage);',
  'assert.equal(pack.manifest.files.length, PINNED_SOURCE_FILES.length);',
  'assert.equal(storyBundle.files.length, 9);',
  "assert.ok(!prompt.includes('PHASE0_ASSET_MANIFEST.md')",
  'src/data/chapter5Nodes.ts',
  'src/data/endingNodes.ts',
];
const missing = required.filter((item) => !test.includes(item));
if (missing.length) throw new Error('Phase 1 canon assertions are missing: ' + missing.join('; '));

for (const stale of [
  'work/gpt-visual-audio',
  'work/okafor-scene-art-studio-v2',
  'Add dramatic combat encounter design standard',
  'Milo D’Souza',
  'Kajal Bunder',
  '19 Tank Bunder',
]) {
  if (test.includes(stale)) throw new Error('Superseded active canon reference remains in Phase 1 tests: ' + stale);
}
await writeFile(testPath, test);
console.log(JSON.stringify({
  canonicalStory: 'Milo Okafor / 19 Orison Quay / Veyra Quay',
  sourceIdentity: 'dynamic CURRENT_SOURCE',
  sourceFileCount: 'dynamic manifest length',
  storyBundleFiles: 9,
  historicalStory: 'D’Souza / Kajal Bunder archived only',
}, null, 2));
