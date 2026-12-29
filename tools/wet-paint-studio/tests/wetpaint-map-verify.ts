import assert from 'node:assert/strict';
import test from 'node:test';
import { ENCOUNTER_MAP_REFERENCE } from '../src/data/encounterMapReference';
import { CURRENT_SOURCE } from '../src/data/currentSource';
import {
  createStarterWetPaintMap,
  createWetPaintMapMetadata,
  toWETPaintGameContract,
  updateWetPaintCell,
  validateWetPaintMap,
  wetPaintMapFileName,
} from '../src/lib/wetPaintEncounterMap';

const source = {
  repo: 'spiralviral/WET-PAINT' as const,
  sourceCommitSha: CURRENT_SOURCE.sourceCommitSha,
  sourceManifestSha256: CURRENT_SOURCE.sourceManifestSha256,
  sourceManifestPath: CURRENT_SOURCE.sourceManifestPath,
};

test('WET-PAINT tactical map starter is exactly 8×8 with 64 unique cells', () => {
  const map = createStarterWetPaintMap(ENCOUNTER_MAP_REFERENCE, source);
  assert.equal(map.width, 8);
  assert.equal(map.height, 8);
  assert.equal(map.cells.length, 64);
  assert.equal(new Set(map.cells.map((cell) => cell.x + ',' + cell.y)).size, 64);
  assert.deepEqual(validateWetPaintMap(map), []);
  assert.equal(map.units.find((unit) => unit.team === 'enemy')?.id, 'brant');
});

test('cell editing preserves coordinates and exports current game layout contract', () => {
  const starter = createStarterWetPaintMap(ENCOUNTER_MAP_REFERENCE, source);
  const edited = updateWetPaintCell(starter, 0, 0, { terrain: 'water', obstacle: 'pillar', label: 'Flooded pillar' });
  assert.equal(edited.cells[0].terrain, 'water');
  assert.equal(edited.cells[0].obstacle, 'pillar');
  assert.equal(edited.cells[0].label, 'Flooded pillar');
  const contract = toWETPaintGameContract(edited);
  assert.equal(contract.gridSize, 8);
  assert.deepEqual(contract.coverTiles, ENCOUNTER_MAP_REFERENCE.coverTiles);
  assert.deepEqual(contract.exitTiles, ENCOUNTER_MAP_REFERENCE.exitTiles);
  assert.deepEqual(contract.enemyUnits.map((unit) => unit.id), ENCOUNTER_MAP_REFERENCE.enemyUnits.map((unit) => unit.id));
  assert.equal(contract.studioExtensions.cells[0].terrain, 'water');
});

test('invalid dimensions, duplicate cells, outside units and missing provenance are rejected', () => {
  const starter = createStarterWetPaintMap(ENCOUNTER_MAP_REFERENCE, source);
  assert.ok(validateWetPaintMap({ ...starter, height: 18 }).some((issue) => issue.includes('exactly 8×8')));
  assert.ok(validateWetPaintMap({ ...starter, cells: starter.cells.slice(1) }).some((issue) => issue.includes('64 cell')));
  assert.ok(validateWetPaintMap({ ...starter, units: [{ ...starter.units[0], x: 9 }] }).some((issue) => issue.includes('outside grid')));
  assert.ok(validateWetPaintMap({ ...starter, provenance: { ...source, sourceManifestSha256: 'bad' } }).some((issue) => issue.includes('manifest')));
});

test('map filenames and asset metadata are safe and remain candidate-only', () => {
  const starter = createStarterWetPaintMap(ENCOUNTER_MAP_REFERENCE, source);
  const filename = wetPaintMapFileName({ ...starter, name: '../../Unsafe Gallery?!' });
  assert.match(filename, /^unsafe-gallery-test_grid_gallery\.json$/);
  const metadata = createWetPaintMapMetadata(starter, filename);
  assert.match(metadata.assetId, /^candidate-/);
  assert.equal(metadata.assetStatus, 'candidate');
  assert.equal(metadata.provenance.sourceManifestSha256, source.sourceManifestSha256);
});
