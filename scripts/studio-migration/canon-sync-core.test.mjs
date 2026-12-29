import assert from 'node:assert/strict';
import test from 'node:test';
import {
  compareSourceManifests,
  validateCanonReferences,
  slugifyAssetName,
  makeCandidateAssetId,
  createAssetPackageMetadata,
} from './canon-sync-core.mjs';

test('canon sync detects added, removed, changed, stale and missing snapshots', () => {
  const previous = [
    { path: 'src/data/a.ts', sha256: 'a'.repeat(64) },
    { path: 'src/data/removed.ts', sha256: 'b'.repeat(64) },
    { path: 'src/data/stale.ts', sha256: 'c'.repeat(64) },
  ];
  const current = [
    { path: 'src/data/a.ts', sha256: 'd'.repeat(64) },
    { path: 'src/data/new.ts', sha256: 'e'.repeat(64) },
    { path: 'src/data/stale.ts', sha256: 'f'.repeat(64) },
  ];
  const result = compareSourceManifests(previous, current, {
    'src/data/a.ts': 'a'.repeat(64),
    'src/data/stale.ts': '0'.repeat(64),
  });
  assert.deepEqual(result.addedFiles, ['src/data/new.ts']);
  assert.deepEqual(result.removedFiles, ['src/data/removed.ts']);
  assert.deepEqual(result.changedFiles, ['src/data/a.ts', 'src/data/stale.ts']);
  assert.deepEqual(result.missingSnapshots, ['src/data/new.ts']);
  assert.deepEqual(result.hashMismatches.map((item) => item.path), ['src/data/a.ts', 'src/data/stale.ts']);
  assert.deepEqual(result.staleStudioSnapshots, ['src/data/a.ts', 'src/data/removed.ts', 'src/data/stale.ts']);
});

test('canon sync rejects missing, duplicate and invalid game-art references', () => {
  const manifest = {
    repository: 'spiralviral/WET-PAINT',
    sceneTargets: [
      { id: 'saltline-underdrains', storyArtId: 'saltline_underdrains', aspectRatio: '16:9' },
      { id: 'bad-target', storyArtId: 'not_a_game_art_id', aspectRatio: '2:1' },
      { id: 'bad-target', storyArtId: 'nacre_sluice_archive', aspectRatio: '4:3' },
    ],
    assets: [{ id: 'candidate', sceneTargetId: 'missing-target' }],
  };
  const issues = validateCanonReferences(manifest,
    new Set(['saltline_underdrains', 'nacre_sluice_archive']), ['missing_story_art']);
  assert.ok(issues.some((issue) => issue.includes('unknown story ArtId')));
  assert.ok(issues.some((issue) => issue.includes('Duplicate')));
  assert.ok(issues.some((issue) => issue.includes('aspect ratio')));
  assert.ok(issues.some((issue) => issue.includes('missing scene target')));
  assert.ok(issues.some((issue) => issue.includes('Story graph')));
});

test('asset candidate IDs and filenames are deterministic and safe', () => {
  assert.equal(slugifyAssetName('Saltline / Underdrains'), 'saltline-underdrains');
  assert.equal(makeCandidateAssetId('pixel card', 'Milo Okafor'), 'candidate-pixel-card-milo-okafor');
  const meta = createAssetPackageMetadata({
    kind: 'miniature-png', name: 'Milo Okafor', fileName: 'milo-okafor-mini.png',
    format: 'png', width: 1024, height: 1024,
    sourceCommitSha: '1'.repeat(40), sourceManifestSha256: '2'.repeat(64),
  });
  assert.equal(meta.assetStatus, 'candidate');
  assert.equal(meta.provenance.sourceCommitSha, '1'.repeat(40));
  assert.equal(meta.output.format, 'png');
  assert.equal(meta.targetSceneId, null);
});
