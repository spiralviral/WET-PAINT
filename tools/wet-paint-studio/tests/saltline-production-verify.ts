import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { parseSceneDocument } from '../src/lib/sceneArtPersistence';

const packageRoot = path.resolve(process.cwd(), '../../public/assets/art/candidates/saltline-underdrains');
const readJson = async (name: string) => JSON.parse(await readFile(path.join(packageRoot, name), 'utf8'));
const manifest = await readJson('production-manifest.json');

test('candidate package contains the canonical Saltline scene and encounter IDs', async () => {
  assert.equal(manifest.packageId, 'saltline-underdrains-chapter-2');
  assert.equal(manifest.accepted, false);
  assert.equal(manifest.target.sceneTargetId, 'saltline-underdrains');
  assert.equal(manifest.target.storyArtId, 'saltline_underdrains');
  assert.equal(manifest.target.encounterId, 'ch2_drain_rescue');
  assert.equal(manifest.target.aspectRatio, '16:9');
  const map = await readJson(manifest.outputs.editableEncounterMap.file);
  assert.equal(map.width, 8);
  assert.equal(map.height, 8);
  assert.equal(map.cells.length, 64);
  assert.equal(map.units.length, 7);
});

test('editable Scene Art source reopens as a valid empty scaffold, not a fabricated illustration', async () => {
  const doc = await readJson('Saltline_Underdrains.sceneart.json');
  assert.equal(doc.schemaVersion, 1);
  assert.equal(doc.targetSceneId, 'saltline-underdrains');
  assert.equal(doc.width, 1600);
  assert.equal(doc.height, 900);
  assert.equal(doc.elements.length, 0);
  assert.equal(doc.layers.length, 4);
  assert.equal(doc.productionState, 'scaffold-only-no-illustration');
  assert.equal(doc.acceptance, 'not-accepted');
  const reopened = parseSceneDocument(JSON.stringify(doc));
  assert.equal(reopened.id, doc.id);
  assert.equal(reopened.elements.length, 0);
  assert.equal(reopened.layers.length, 4);
  assert.equal(reopened.targetSceneId, manifest.target.sceneTargetId);
  assert.equal(reopened.provenance.sourceManifestCommit, manifest.source.commitSha);
  assert.equal(reopened.provenance.sourceManifestPath, 'public/assets/art/manifest.json');
});

test('candidate map contract is clearly separate from the runtime rescue state', async () => {
  const contract = await readJson(manifest.outputs.candidateMapExport.file);
  assert.equal(contract.encounterId, 'ch2_drain_rescue');
  assert.deepEqual(contract.enemyUnits, []);
  assert.equal(contract.studioExtensions.units.length, 7);
  assert.match(contract.studioExtensions.note, /DrainRescueState/);
});

test('manifest hashes match every packaged file and the detached manifest checksum', async () => {
  for (const entry of manifest.fileHashes.files) {
    const bytes = await readFile(path.join(packageRoot, entry.file));
    assert.equal(bytes.byteLength, entry.bytes, entry.file + ' byte length');
    assert.equal(createHash('sha256').update(bytes).digest('hex'), entry.sha256, entry.file + ' SHA-256');
  }
  const manifestBytes = await readFile(path.join(packageRoot, 'production-manifest.json'));
  const expected = (await readFile(path.join(packageRoot, 'production-manifest.sha256'), 'utf8')).trim().split(/\s+/)[0];
  assert.equal(createHash('sha256').update(manifestBytes).digest('hex'), expected);
});

test('no raster/vector art, screenshot, or accepted runtime output is smuggled into the package', async () => {
  const names = await readdir(packageRoot);
  assert.ok(!names.some((name) => /\.(png|jpe?g|webp|gif|svg)$/i.test(name)));
  assert.deepEqual(manifest.exports.screenshots, []);
  assert.equal(manifest.exports.png, null);
  assert.equal(manifest.exports.svg, null);
  assert.deepEqual(manifest.provenanceClasses.acceptedRuntimeOutput, []);
  assert.equal(manifest.acceptance.status, 'blocked-not-accepted');
  const sceneMetadata = await readJson('Saltline_Underdrains.sceneart.asset.json');
  assert.equal(sceneMetadata.assetStatus, 'candidate');
  assert.equal(sceneMetadata.accepted, false);
});

test('written environment reference and quality rubric are included without rejected experiments', async () => {
  const environment = await readFile(path.join(packageRoot, 'ENVIRONMENT_REFERENCE.md'), 'utf8');
  const rubric = await readFile(path.join(packageRoot, 'VISUAL_QUALITY_RUBRIC.md'), 'utf8');
  assert.match(environment, /rusted release bar/i);
  assert.match(environment, /three residents/);
  assert.match(rubric, /NOT SCORED — no illustration/);
  assert.match(environment, /immutable/);
  assert.ok(!manifest.rejectedMaterialExcluded.some((item: string) => !/Koru|dither|stipple|engraving|threshold/i.test(item)));
});
