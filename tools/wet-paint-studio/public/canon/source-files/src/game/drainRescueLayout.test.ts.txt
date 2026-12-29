import assert from 'node:assert/strict';
import test from 'node:test';
import { createNewGame } from './engine';
import { startDrainRescueEncounter } from './drainRescueEngine';
import { DRAIN_RESCUE_LAYOUT } from './drainRescueLayout';

test('Saltline map geometry is the same layout used to initialise the real rescue encounter', () => {
  const started = startDrainRescueEncounter(createNewGame('SALTLINE-LAYOUT', 'three', ['latch']));
  const drain = started.drainRescue!;
  assert.equal(DRAIN_RESCUE_LAYOUT.gridSize, 8);
  assert.deepEqual([drain.miloX, drain.miloY], [DRAIN_RESCUE_LAYOUT.miloStart.x, DRAIN_RESCUE_LAYOUT.miloStart.y]);
  assert.deepEqual(drain.residents.map(({ id, x, y }) => ({ id, x, y })), DRAIN_RESCUE_LAYOUT.residents);
  assert.deepEqual(drain.pursuers.map(({ id, role, x, y, hp, maxHp }) => ({ id, role, x, y, hp, maxHp })),
    DRAIN_RESCUE_LAYOUT.pursuers.map(({ id, role, x, y, hp, maxHp }) => ({ id, role, x, y, hp, maxHp })));
  assert.deepEqual(DRAIN_RESCUE_LAYOUT.rescueGate, { x: 3, y: 4 });
  assert.deepEqual(DRAIN_RESCUE_LAYOUT.plankPoint, { x: 3, y: 5 });
  assert.deepEqual(DRAIN_RESCUE_LAYOUT.mainExits, [{ x: 6, y: 0 }, { x: 7, y: 0 }]);
  assert.deepEqual(DRAIN_RESCUE_LAYOUT.backExits, [{ x: 0, y: 0 }, { x: 0, y: 1 }]);
  assert.equal(drain.tideRow, DRAIN_RESCUE_LAYOUT.tide.initialRow);
  assert.equal(drain.roundsUntilSurge, DRAIN_RESCUE_LAYOUT.tide.roundsUntilSurge);
});
