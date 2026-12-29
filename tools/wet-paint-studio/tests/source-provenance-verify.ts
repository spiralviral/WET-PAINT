import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const rootManifestPath = resolve(process.cwd(), '../../public/assets/art/manifest.json');
const studioManifestPath = resolve(process.cwd(), 'public/manifest/wet-paint-art-manifest.json');
const metaPath = resolve(process.cwd(), 'public/manifest/wet-paint-art-manifest.meta.json');
const rootManifest = JSON.parse(readFileSync(rootManifestPath, 'utf8'));
const studioManifest = JSON.parse(readFileSync(studioManifestPath, 'utf8'));
const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
assert.deepEqual(studioManifest, rootManifest, 'Studio targets must match the actual WET-PAINT manifest');
assert.equal(studioManifest.repository, 'spiralviral/WET-PAINT');
assert.ok(studioManifest.sceneTargets.length > 0);
assert.equal(meta.sourceRepository, 'spiralviral/WET-PAINT');
assert.equal(meta.sourcePath, 'public/assets/art/manifest.json');
assert.match(meta.commit, /^[a-f0-9]{40}$/);
assert.match(meta.gitBlobSha, /^[a-f0-9]{40}$/);
console.log('PASS: manifest targets, source commit, path and Git blob provenance.');
