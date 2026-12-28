import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
const root = path.resolve(process.argv[2] || 'tools/wet-paint-studio');
const testPath = path.join(root, 'tests/phase1-verify.ts');
let test = await readFile(testPath, 'utf8');
function replaceOnce(before, after, label) {
  const at = test.indexOf(before);
  if (at < 0) throw new Error('Could not update Phase 1.2 assertion: ' + label);
  test = test.slice(0, at) + after + test.slice(at + before.length);
}
replaceOnce(
  "  assert.equal(baseCanon.characters.length, 16);\n  assert.equal(baseCanon.characters.find((r) => r.id === 'milo')?.name, 'Milo Okafor');\n  assert.equal(baseCanon.characters.find((r) => r.id === 'nira')?.name, 'Aoife Mensah');\n  assert.equal(baseCanon.characters.find((r) => r.id === 'sable')?.name, 'Regional Registrar Marek Okoye');\n  assert.equal(baseCanon.characters.find((r) => r.id === 'brant')?.name, 'Deputy Registrar Elias Ndlovu');\n  assert.equal(baseCanon.cityLocations[0].name, 'Room 19 · Orison Quay');",
  "  assert.equal(baseCanon.characters.length, 11);\n  assert.equal(baseCanon.characters.find((r) => r.id === 'milo')?.name, 'Milo D’Souza');\n  assert.equal(baseCanon.characters.find((r) => r.id === 'nira')?.name, 'Nira Sawant');\n  assert.equal(baseCanon.cityLocations[0].name, '19 Tank Bunder');",
  'Version 3 character and location assertions'
);
replaceOnce("  assert.equal(rawManifest.sourceBranch, 'work/gpt-visual-audio');",
  "  assert.equal(rawManifest.sourceBranch, 'integration/studio-monorepo');", 'manifest branch');
replaceOnce("  assert.ok(rawManifest.files.some((f) => f.path === 'docs/WORLD_CANON.md'));\n  assert.ok(fs.existsSync('public/canon/PHASE0_ASSET_MANIFEST.md') && fs.existsSync('public/canon/PHASE0_INTEGRATION_CONTRACT.md'));\n  assert.ok(rawManifest.files.some((f) => f.path === 'src/data/chapter5Nodes.ts'));\n  assert.ok(rawManifest.files.some((f) => f.path === 'src/data/endingNodes.ts'));",
  "  assert.ok(rawManifest.files.some((f) => f.path === 'public/assets/aistudio/Wet_Paint_story_bible_3e81b42c.md'));\n  assert.ok(fs.existsSync('public/canon/historical/phase0-2026-12-28/PHASE0_ASSET_MANIFEST.md'));\n  assert.ok(fs.existsSync('public/canon/historical/phase0-2026-12-28/PHASE0_INTEGRATION_CONTRACT.md'));\n  assert.ok(rawManifest.files.some((f) => f.path === 'src/data/story.ts'));\n  assert.ok(rawManifest.files.some((f) => f.path === 'src/data/chapters2to5.ts'));",
  'current manifest source paths');
replaceOnce("  assert.equal(storyBundle.sourceBranch, 'work/gpt-visual-audio');",
  "  assert.equal(storyBundle.sourceBranch, 'integration/studio-monorepo');", 'playable bundle branch');
replaceOnce("  assert.equal(storyBundle.files.length, 9);\n  assert.ok(storyBundle.files.some((file) => file.path === 'src/data/chapter5Nodes.ts'));\n  assert.ok(storyBundle.files.some((file) => file.path === 'src/data/endingNodes.ts'));",
  "  assert.equal(storyBundle.files.length, 3);\n  assert.ok(storyBundle.files.some((file) => file.path === 'src/data/story.ts'));\n  assert.ok(storyBundle.files.some((file) => file.path === 'src/data/chapter1Extended.ts'));\n  assert.ok(storyBundle.files.some((file) => file.path === 'src/data/chapters2to5.ts'));",
  'playable bundle files');
replaceOnce("  assert.equal(pack.manifest.sourceBranch, 'work/gpt-visual-audio');",
  "  assert.equal(pack.manifest.sourceBranch, 'integration/studio-monorepo');", 'Game Pack branch');
replaceOnce("  assert.ok(prompt.includes('Veyra Quay'));\n  assert.ok(prompt.includes('WORLD_CANON.md'));\n  assert.ok(prompt.includes('playable-story-source.json'));\n  assert.ok(prompt.includes('PHASE0_ASSET_MANIFEST.md') && prompt.includes('PHASE0_INTEGRATION_CONTRACT.md'));",
  "  assert.ok(prompt.includes('Kajal Bunder'));\n  assert.ok(prompt.includes('Wet_Paint_story_bible_3e81b42c.md'));\n  assert.ok(prompt.includes('playable-story-source.json'));\n  assert.ok(!prompt.includes('WORLD_CANON.md') && !prompt.includes('PHASE0_ASSET_MANIFEST.md'));",
  'current authoring prompt references');
await writeFile(testPath, test);
console.log('Updated Phase 1.2 assertions to current Story Bible Version 3 and the 3-file aggregate playable graph.');
