import { GALLERY_ENEMY_UNITS } from '../data/encountersData';
import test from 'node:test';
import assert from 'node:assert/strict';
import type { GameState, GridUnitState } from '../types/game';
import { prepareGalleryGuardSetup } from './galleryGuardSetup';

const source: GridUnitState[] = [
  { id: 'brant', name: 'Ndlovu', team: 'enemy', role: 'commander', x: 4, y: 1, hp: 9, maxHp: 9, nerve: 6, maxNerve: 6, move: 4, range: 3, damageMin: 2, damageMax: 4, status: 'active', offBalance: false, firstFallChecked: false, halfStrengthChecked: false, inCover: false },
  ...['guard_a', 'guard_b', 'guard_c', 'guard_d'].map((id, i) => ({
    id, name: id, team: 'enemy' as const, x: i, y: 2, hp: 6, maxHp: 6, nerve: 4, maxNerve: 4,
    move: 4, range: 2, damageMin: 1, damageMax: 3, status: 'active' as const,
    offBalance: false, firstFallChecked: false, halfStrengthChecked: false, inCover: false,
  })),
];

function setup(condition: string) {
  const state = { flags: { ch4_guard_condition: condition } } as unknown as GameState;
  return prepareGalleryGuardSetup(state, source);
}

test('asleep condition affects all four guards, not Ndlovu', () => {
  const result = setup('asleep');
  const guards = result.units.filter((unit) => unit.id.startsWith('guard_'));
  assert.equal(guards.length, 4);
  assert.ok(guards.every((unit) => unit.status === 'shaken' && unit.offBalance));
  assert.equal(result.units.find((unit) => unit.id === 'brant')?.status, 'active');
});

test('playing cards distracts all four guards', () => {
  const result = setup('playing_cards');
  const guards = result.units.filter((unit) => unit.id.startsWith('guard_'));
  assert.equal(guards.length, 4);
  assert.ok(guards.every((unit) => unit.offBalance));
  assert.ok(guards.every((unit) => unit.status === 'active'));
});

test('doubled watch improves all four guards without adding units', () => {
  const result = setup('doubled');
  const guards = result.units.filter((unit) => unit.id.startsWith('guard_'));
  assert.equal(guards.length, 4);
  assert.ok(guards.every((unit) => unit.move === 5 && unit.range === 3));
  assert.equal(result.units.length, 5);
});

test('gallery roster has Ndlovu and four guards with distinct tactical roles', () => {
  assert.equal(GALLERY_ENEMY_UNITS.length, 5);
  assert.deepEqual(
    GALLERY_ENEMY_UNITS.map((unit) => unit.role),
    ['commander', 'protector', 'flanker', 'interceptor', 'breaker']
  );
});
