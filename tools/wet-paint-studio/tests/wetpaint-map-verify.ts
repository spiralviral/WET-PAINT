import assert from 'node:assert/strict';
import test from 'node:test';
import { ENCOUNTER_MAP_REFERENCE } from '../src/data/encounterMapReference';
import { CURRENT_SOURCE } from '../src/data/currentSource';
import {
  createStarterWetPaintMap,
  createWetPaintMapMetadata,
  isWetPaintMapSourceCurrent,
  toWETPaintGameContract,
  updateWetPaintCell,
  validateWetPaintMap,
  wetPaintMapFileName,
  type WetPaintEncounterMap,
} from '../src/lib/wetPaintEncounterMap';

const source = {
  repo: 'spiralviral/WET-PAINT' as const,
  sourceCommitSha: CURRENT_SOURCE.sourceCommitSha,
  sourceManifestSha256: CURRENT_SOURCE.sourceManifestSha256,
  sourceManifestPath: CURRENT_SOURCE.sourceManifestPath,
};
const map = createStarterWetPaintMap(ENCOUNTER_MAP_REFERENCE, source, CURRENT_SOURCE.sourceCommitDate);

test('Saltline map is exactly 8×8 and uses the canonical Chapter 2 scene and encounter IDs', () => {
  assert.equal(map.width, 8);
  assert.equal(map.height, 8);
  assert.equal(map.cells.length, 64);
  assert.equal(new Set(map.cells.map((cell) => cell.x + ',' + cell.y)).size, 64);
  assert.equal(map.id, 'saltline-underdrains-ch2-drain-rescue-v1');
  assert.equal(map.encounterId, 'ch2_drain_rescue');
  assert.equal(map.targetSceneId, 'saltline-underdrains');
  assert.equal(map.storyArtId, 'saltline_underdrains');
  assert.deepEqual(validateWetPaintMap(map), []);
});

test('Milo, residents, pursuers, sluice, plank, exits and tide match the live game layout', () => {
  const at = (id: string) => map.units.find((unit) => unit.id === id);
  assert.deepEqual([at('milo')?.x, at('milo')?.y], [3, 7]);
  assert.deepEqual(['left', 'middle', 'right'].map((id) => {
    const resident = at('resident-' + id);
    return [resident?.x, resident?.y, resident?.team];
  }), [[2, 3, 'resident'], [3, 3, 'resident'], [4, 3, 'resident']]);
  assert.deepEqual(['lantern', 'blocker', 'cutter'].map((id) => {
    const pursuer = at(id);
    return [pursuer?.x, pursuer?.y, pursuer?.hp, pursuer?.maxHp, pursuer?.encounterRole];
  }), [
    [0, 1, 4, 4, 'lantern_bearer'],
    [6, 2, 4, 4, 'stair_blocker'],
    [7, 3, 3, 3, 'resident_cutter'],
  ]);
  assert.deepEqual(map.scenario?.rescueGate, { x: 3, y: 4 });
  assert.deepEqual(map.scenario?.plankPoint, { x: 3, y: 5 });
  assert.deepEqual(map.exitTiles, [
    { x: 6, y: 0 }, { x: 7, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 1 },
  ]);
  assert.equal(map.scenario?.tide.initialRow, 7);
  assert.equal(map.scenario?.tide.intervalTurns, 2);
  assert.equal(map.scenario?.movement.miloMaxManhattanDistance, 3);
  assert.equal(map.scenario?.costs.witnessesPerResidentLost, 2);
  assert.equal(map.scenario?.pursuerTurnOrder.join(','), 'blocker,cutter,lantern');
  assert.equal(map.units.filter((unit) => unit.team === 'resident').length, 3);
});

test('Saltline export is a parity mirror, not a fabricated generic grid-combat definition', () => {
  const contract = toWETPaintGameContract(map);
  assert.equal(contract.gridSize, 8);
  assert.equal(contract.encounterId, 'ch2_drain_rescue');
  assert.equal(contract.targetSceneId, 'saltline-underdrains');
  assert.equal(contract.storyArtId, 'saltline_underdrains');
  assert.deepEqual(contract.coverTiles, []);
  assert.deepEqual(contract.enemyUnits, [], 'dedicated DrainPursuerState is not GridUnitDef');
  assert.equal(contract.studioExtensions.scenario?.pursuerTurnOrder.join(','), 'blocker,cutter,lantern');
  assert.equal(contract.studioExtensions.units.length, 7);
  assert.equal(contract.studioExtensions.objectives.length, 7);
  assert.equal(contract.studioExtensions.interactables.length, 3);
  assert.equal(contract.studioExtensions.cells[56].terrain, 'water');
});

test('cell editing preserves IDs and current source provenance can reject stale snapshots', () => {
  const edited = updateWetPaintCell(map, 0, 0, { terrain: 'stone', obstacle: 'pillar', label: 'Editable stone cell' });
  assert.equal(edited.cells[0].terrain, 'stone');
  assert.equal(edited.cells[0].obstacle, 'pillar');
  assert.equal(edited.cells[0].label, 'Editable stone cell');
  assert.equal(edited.id, map.id);
  assert.equal(isWetPaintMapSourceCurrent(map, source), true);
  assert.equal(isWetPaintMapSourceCurrent({
    ...map, provenance: { ...map.provenance, sourceManifestSha256: '0'.repeat(64) },
  }, source), false);
});

test('invalid dimensions, incomplete cells, duplicate actors, bounds and provenance are rejected', () => {
  const invalidHeight = { ...map, height: 12 } as unknown as WetPaintEncounterMap;
  assert.ok(validateWetPaintMap(invalidHeight).some((issue) => issue.includes('exactly 8×8')));
  assert.ok(validateWetPaintMap({ ...map, cells: map.cells.slice(1) }).some((issue) => issue.includes('64 cell')));
  assert.ok(validateWetPaintMap({
    ...map, units: [{ ...map.units[0], x: 9 }, ...map.units.slice(1)],
  }).some((issue) => issue.includes('outside grid')));
  assert.ok(validateWetPaintMap({ ...map, units: [...map.units, map.units[0]] })
    .some((issue) => issue.includes('Duplicate unit id')));
  assert.ok(validateWetPaintMap({
    ...map, provenance: { ...map.provenance, sourceManifestSha256: 'bad' },
  }).some((issue) => issue.includes('manifest')));
});

test('candidate map metadata carries the real scene IDs and never promotes the asset', () => {
  const filename = wetPaintMapFileName(map);
  assert.match(filename, /^saltline-underdrains-chapter-2-rescue-ch2_drain_rescue\.json$/);
  const metadata = createWetPaintMapMetadata(map, filename, CURRENT_SOURCE.sourceCommitDate);
  assert.match(metadata.assetId, /^candidate-/);
  assert.equal(metadata.assetStatus, 'candidate');
  assert.equal(metadata.targetSceneId, 'saltline-underdrains');
  assert.equal(metadata.storyArtId, 'saltline_underdrains');
  assert.equal(metadata.provenance.sourceManifestSha256, source.sourceManifestSha256);
});
