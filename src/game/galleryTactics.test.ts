import test from 'node:test';
import assert from 'node:assert/strict';
import type { GameState, GridUnitState } from '../types/game';
import { getGalleryGuardIntent, getGalleryGuardTarget, shouldGalleryGuardAct, buildGalleryEnemyIntents, intentStillTargetsMilo, shouldGalleryGuardAdvance } from './galleryTactics';

function unit(id: string, team: GridUnitState['team'], x: number, y: number, role?: GridUnitState['role']): GridUnitState {
  return { id, name: id, team, x, y, role, hp: 5, maxHp: 5, nerve: 4, maxNerve: 4, move: 4, range: 2, damageMin: 1, damageMax: 2, status: 'active', offBalance: false, firstFallChecked: false, halfStrengthChecked: false, inCover: false };
}

test("protector targets Ndlovu's cover flank while interceptor pressures the nearest companion", () => {
  const milo = unit('milo', 'player', 3, 7);
  const ndlovu = unit('brant', 'enemy', 4, 1, 'commander');
  const diallo = unit('kale', 'companion', 2, 6);
  const aoife = unit('nira', 'companion', 7, 7);
  const protector = unit('guard_a', 'enemy', 1, 2, 'protector');
  const interceptor = unit('guard_c', 'enemy', 1, 4, 'interceptor');
  const breaker = unit('guard_d', 'enemy', 6, 4, 'breaker');
  const units = [milo, ndlovu, diallo, aoife, protector, interceptor, breaker];
  assert.equal(getGalleryGuardTarget(protector, units)?.id, 'cover_5_2');
  assert.equal(getGalleryGuardTarget(interceptor, units)?.id, 'kale');
  assert.equal(getGalleryGuardTarget(breaker, units)?.id, 'north_exit');
});

test('each gallery role exposes a distinct authored intent', () => {
  const roles: NonNullable<GridUnitState['role']>[] = ['commander', 'protector', 'flanker', 'interceptor', 'breaker'];
  const intents = roles.map((role, index) => getGalleryGuardIntent(unit(String(index), 'enemy', index, 1, role)));
  assert.equal(new Set(intents).size, 5);
});

test('sleeping guards remain inactive until noise wakes the watch', () => {
  const sleeping = { flags: { ch4_guard_condition: 'asleep' } } as unknown as GameState;
  const awake = { flags: { ch4_guard_condition: 'asleep', ch4_gallery_guards_awake: true } } as unknown as GameState;
  const guard = unit('guard_a', 'enemy', 1, 2, 'protector');
  const ndlovu = unit('brant', 'enemy', 4, 1, 'commander');
  assert.equal(shouldGalleryGuardAct(sleeping, guard), false);
  assert.equal(shouldGalleryGuardAct(sleeping, ndlovu), true);
  assert.equal(shouldGalleryGuardAct(awake, guard), true);
});

test('enemy intent snapshots are deterministic, role-specific and save-safe', () => {
  const milo = unit('milo', 'player', 3, 7);
  const ndlovu = unit('brant', 'enemy', 4, 1, 'commander');
  const kale = unit('kale', 'companion', 2, 6);
  const guards = [
    unit('guard_a', 'enemy', 1, 2, 'protector'),
    unit('guard_b', 'enemy', 6, 2, 'flanker'),
    unit('guard_c', 'enemy', 1, 4, 'interceptor'),
    unit('guard_d', 'enemy', 6, 4, 'breaker'),
  ];
  const units = [milo, ndlovu, kale, ...guards];
  const sleeping = buildGalleryEnemyIntents(units, 'asleep', false);
  assert.deepEqual(sleeping.map((intent) => intent.unitId), ['brant']);
  const intents = buildGalleryEnemyIntents(units, 'asleep', true);
  assert.equal(intents.length, 5);
  assert.equal(intents.find((intent) => intent.unitId === 'guard_d')?.targetId, 'north_exit');
  assert.deepEqual(JSON.parse(JSON.stringify(intents)), intents);
  assert.deepEqual(intents, buildGalleryEnemyIntents(units, 'asleep', true));
});

test('persisted intents distinguish interception, exit blocking and ordinary advance', () => {
  const units = [
    unit('milo', 'player', 3, 7),
    unit('brant', 'enemy', 4, 1, 'commander'),
    unit('kale', 'companion', 2, 6),
    unit('guard_a', 'enemy', 1, 2, 'protector'),
    unit('guard_b', 'enemy', 6, 2, 'flanker'),
    unit('guard_c', 'enemy', 1, 4, 'interceptor'),
    unit('guard_d', 'enemy', 6, 4, 'breaker'),
  ];
  const intents = buildGalleryEnemyIntents(units);
  assert.equal(intents.find((intent) => intent.unitId === 'guard_c')?.action, 'intercept');
  assert.equal(intents.find((intent) => intent.unitId === 'guard_d')?.action, 'block_exit');
  assert.equal(intents.find((intent) => intent.unitId === 'guard_a')?.action, 'advance');
  assert.equal(intents.find((intent) => intent.unitId === 'guard_a')?.targetId, 'cover_5_2');
});

test('telegraphed attacks only connect if Milo remains on the announced tile', () => {
  const intent = {
    unitId: 'brant',
    targetId: 'milo',
    targetX: 3,
    targetY: 7,
    action: 'attack' as const,
    description: 'Ndlovu attacks Milo at (4, 8).',
  };
  assert.equal(intentStillTargetsMilo(intent, { x: 3, y: 7 }), true);
  assert.equal(intentStillTargetsMilo(intent, { x: 4, y: 7 }), false);
});

test('protector holds its assigned display-case tile once it reaches cover', () => {
  const units = [
    unit('milo', 'player', 3, 7),
    unit('brant', 'enemy', 4, 1, 'commander'),
    unit('guard_a', 'enemy', 5, 2, 'protector'),
  ];
  const intent = buildGalleryEnemyIntents(units).find((entry) => entry.unitId === 'guard_a');
  assert.equal(intent?.targetId, 'cover_5_2');
  assert.equal(intent?.action, 'hold');
});

test('protector and breaker advance to their exact assigned tiles', () => {
  assert.equal(shouldGalleryGuardAdvance({ role: 'protector' }, 1, 2), true);
  assert.equal(shouldGalleryGuardAdvance({ role: 'protector' }, 0, 2), false);
  assert.equal(shouldGalleryGuardAdvance({ role: 'breaker' }, 1, 2), true);
  assert.equal(shouldGalleryGuardAdvance({ role: 'flanker' }, 2, 2), false);
});
