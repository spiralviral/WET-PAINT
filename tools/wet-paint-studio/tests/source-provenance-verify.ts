import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { PINNED_SOURCE_FILES } from '../src/data/canonSnapshot.ts';
import { PINNED_COMMIT_SHA, PINNED_GAME_VERSION, PINNED_SOURCE_BRANCH } from '../src/types/studioCanon';

const manifest = JSON.parse(fs.readFileSync('public/canon/source-hashes.json', 'utf8'));
assert.equal(manifest.repo, 'spiralviral/WET-PAINT');
assert.equal(manifest.commitSha, PINNED_COMMIT_SHA);
assert.equal(manifest.sourceBranch, PINNED_SOURCE_BRANCH);
assert.equal(manifest.gameVersion, PINNED_GAME_VERSION);
assert.equal(manifest.files.length, 56);
assert.equal(new Set(manifest.files.map((f: { path: string }) => f.path)).size, 56);
assert.equal(PINNED_SOURCE_FILES.length, 56);

for (const entry of manifest.files as Array<{ path: string; sha256: string; byteLength: number }>) {
  const snapshotPath = 'public/canon/source-files/' + entry.path + '.txt';
  const bytes = fs.readFileSync(snapshotPath);
  assert.equal(bytes.byteLength, entry.byteLength, entry.path + ' byte length');
  assert.equal(createHash('sha256').update(bytes).digest('hex'), entry.sha256, entry.path + ' SHA-256');
  assert.match(entry.sha256, /^[a-f0-9]{64}$/);
}

const bundle = JSON.parse(fs.readFileSync('public/canon/playable-story-source.json', 'utf8'));
assert.equal(bundle.sourceCommitSha, PINNED_COMMIT_SHA);
assert.equal(bundle.sourceBranch, PINNED_SOURCE_BRANCH);
assert.deepEqual(bundle.files.map((f: { path: string }) => f.path), [
  'src/data/story.ts',
  'src/data/chapter1Extended.ts',
  'src/data/chapter2Nodes.ts',
  'src/data/chapter3Nodes.ts',
  'src/data/chapter4Nodes.ts',
  'src/data/chapter5Nodes.ts',
  'src/data/chapter5Betrayals.ts',
  'src/data/chapterReactions.ts',
  'src/data/endingNodes.ts',
]);
for (const file of bundle.files as Array<{ path: string; content: string }>) {
  const entry = manifest.files.find((candidate: { path: string }) => candidate.path === file.path);
  assert.ok(entry, 'Bundle file missing from manifest: ' + file.path);
  const bytes = Buffer.from(file.content, 'utf8');
  assert.equal(bytes.byteLength, entry.byteLength, file.path + ' bundle byte length');
  assert.equal(createHash('sha256').update(bytes).digest('hex'), entry.sha256, file.path + ' bundle SHA-256');
  assert.equal(file.content, fs.readFileSync('public/canon/source-files/' + file.path + '.txt', 'utf8'));
}

const biblePath = 'public/canon/Wet_Paint_story_bible_3e81b42c.md';
const bibleEntry = manifest.files.find((entry: { path: string }) => entry.path === 'public/assets/aistudio/Wet_Paint_story_bible_3e81b42c.md');
const bibleBytes = fs.readFileSync(biblePath);
const bibleText = fs.readFileSync(biblePath, 'utf8');
assert.equal(createHash('sha256').update(bibleBytes).digest('hex'), bibleEntry.sha256);
assert.ok(bibleText.includes('Version 3.3'));
assert.ok(bibleText.includes('Milo Okafor'));
assert.ok(bibleText.includes('19 Orison Quay'));
assert.ok(bibleText.includes('Veyra Quay'));

const historicalStory = fs.readFileSync(
  'public/canon/historical/Wet_Paint_story_bible_v3-milo-dsouza-kajal-bunder.md', 'utf8',
);
assert.ok(historicalStory.startsWith('> HISTORICAL'));
assert.ok(historicalStory.includes('Milo D’Souza'));
assert.ok(fs.existsSync('public/canon/historical/README.md'));
assert.ok(fs.readFileSync('public/canon/historical/README.md', 'utf8').includes('DO NOT USE AS CURRENT AUTHORITY'));

const activeStory = JSON.stringify({
  canon: JSON.parse(fs.readFileSync('public/canon/canon-snapshot.json', 'utf8')),
  bundle,
  bibleText,
});
assert.ok(activeStory.includes('Milo Okafor'));
assert.ok(activeStory.includes('Veyra Quay'));
assert.ok(!activeStory.includes('Milo D’Souza'));
assert.ok(!activeStory.includes('Kajal Bunder'));
assert.ok(fs.existsSync('public/canon/WORLD_CANON.md'));

const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
assert.equal(pkg.name, 'wet-paint-studio');
assert.ok(!Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }).some((name) => /gemini|@google\/genai|@google\/generative-ai|openai|anthropic/i.test(name)));
const metadata = JSON.parse(fs.readFileSync('metadata.json', 'utf8'));
assert.ok(!JSON.stringify(metadata).includes('GEMINI'));
assert.ok(!fs.readFileSync('.env.example', 'utf8').includes('GEMINI_API_KEY'));

console.log('PASS: 56 pinned source hashes, 9 playable story modules, UTF-8 byte lengths, exact source commit, active Okafor canon, historical story archive and no-provider checks.');
