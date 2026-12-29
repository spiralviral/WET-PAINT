import assert from 'node:assert/strict';
import test from 'node:test';
import { CURRENT_SOURCE } from '../src/data/currentSource';
import { buildBackupArchive, createInitialCanonState, parseBackupArchive } from '../src/lib/studioDb';

test('full backup carries WET-PAINT commit and source-manifest provenance', () => {
  const state = createInitialCanonState();
  assert.equal(state.sourceManifestSha256, CURRENT_SOURCE.sourceManifestSha256);
  const archive = buildBackupArchive(state);
  assert.equal(archive.sourceManifestSha256, CURRENT_SOURCE.sourceManifestSha256);
  assert.equal(archive.state.sourceManifestSha256, CURRENT_SOURCE.sourceManifestSha256);
  const parsed = parseBackupArchive(JSON.stringify(archive));
  assert.equal(parsed.error, null);
  assert.equal(parsed.archive?.state.baseCommitSha, CURRENT_SOURCE.sourceCommitSha);
});

test('backup from a stale WET-PAINT source manifest is rejected', () => {
  const state = createInitialCanonState();
  const archive = buildBackupArchive(state);
  archive.sourceManifestSha256 = '0'.repeat(64);
  archive.state.sourceManifestSha256 = '0'.repeat(64);
  const parsed = parseBackupArchive(JSON.stringify(archive));
  assert.equal(parsed.archive, null);
  assert.match(parsed.error ?? '', /stale source manifest/i);
});
