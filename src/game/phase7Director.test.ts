import assert from 'node:assert/strict';
import test from 'node:test';
import { LOCATION_DETAIL_TABLES } from '../data/directorLocationTables';
import { ORACLE_QUESTIONS } from '../data/directorQuestions';
import { RUMOURS } from '../data/rumours';
import { createNewGame } from './engine';
import { repeatRumour, ripenRumoursAtNight, confessRumour } from './rumoursLogic';
import { visitCityLocation } from './cityTimeLogic';
import {
  classifyOracleRoll,
  LOCATION_CHANNELS,
  resolveLocationSnapshot,
  resolveOracleQuestion,
} from './proceduralDirector';
import { startGridGalleryEncounter } from './galleryGridEngine';
import { gridEndTurn } from './galleryEnemyTurn';
import { getGalleryGuardTarget } from './galleryTactics';
import type { GameState, GridUnitState } from '../types/game';

test('Oracle d20 distribution and all four result boundaries remain explicit', () => {
  const counts = { no: 0, no_but: 0, yes_but: 0, yes: 0 };
  for (let roll = 1; roll <= 20; roll += 1) counts[classifyOracleRoll(roll)] += 1;
  assert.deepEqual(counts, { no: 5, no_but: 5, yes_but: 5, yes: 5 });
  assert.deepEqual(
    [1, 5, 6, 10, 11, 15, 16, 20].map(classifyOracleRoll),
    ['no', 'no', 'no_but', 'no_but', 'yes_but', 'yes_but', 'yes', 'yes']
  );
});

test('Oracle is limited to registered questions and rejects protected story facts', () => {
  assert.equal(Object.keys(ORACLE_QUESTIONS).length, 5);
  const base = createNewGame('PHASE7-ORACLE-REGISTRY');
  const answer = resolveOracleQuestion(base, 'records_hall_clerk', 'release:day-3:records-hall');
  assert.deepEqual(answer.state.rng, base.rng);
  assert.equal(answer.answer.questionId, 'records_hall_clerk');

  for (const protectedQuestion of [
    'who_killed_pavel',
    'who_signed_the_gate_order',
    'is_the_thirtieth_name_milo',
    'what_are_the_five_central_lies',
    'which_ending_is_canon',
  ]) {
    assert.throws(() => resolveOracleQuestion(base, protectedQuestion, 'release:protected'));
  }
  assert.throws(() => resolveOracleQuestion(base, 'records_hall_clerk', '   '));
  const clamped = resolveOracleQuestion(base, 'back_entrance_available', 'release:modifier-clamp', 900);
  assert.equal(clamped.answer.modifiers, 3);
});

test('every location channel has a complete authored d12 table without invented full NPC names', () => {
  assert.deepEqual(Object.keys(LOCATION_DETAIL_TABLES).sort(), [...LOCATION_CHANNELS].sort());
  for (const channel of LOCATION_CHANNELS) {
    const entries = LOCATION_DETAIL_TABLES[channel];
    assert.equal(entries.length, 12, `${channel} d12 entries`);
    assert.equal(new Set(entries.map((entry) => entry.id)).size, 12);
    assert.ok(entries.every((entry) => entry.text.trim().length > 0));
  }
  const fullHumanName = /\b[A-Z][a-z]+ [A-Z][a-z]+\b/;
  assert.ok(
    LOCATION_DETAIL_TABLES.person.every((entry) => !fullHumanName.test(entry.text)),
    'incidental person flavour must not create unregistered full human names'
  );
  assert.equal(RUMOURS.length, 4, 'canonical rumour set remains fixed');
});

test('location snapshots are idempotent per visit key and isolated from the live RNG', () => {
  const base = createNewGame('PHASE7-LOCATION-REPLAY');
  const first = resolveLocationSnapshot(base, 'records_hall', 'day-2:records_hall:slot-1');
  assert.deepEqual(first.state.rng, base.rng);
  assert.deepEqual(Object.keys(first.snapshot.channels).sort(), [...LOCATION_CHANNELS].sort());

  const repeated = resolveLocationSnapshot(first.state, 'records_hall', 'day-2:records_hall:slot-1');
  assert.strictEqual(repeated.state, first.state);
  assert.deepEqual(repeated.snapshot, first.snapshot);

  const nextVisit = resolveLocationSnapshot(first.state, 'records_hall', 'day-2:records_hall:slot-2');
  assert.notEqual(nextVisit.snapshot.visitId, first.snapshot.visitId);
  assert.equal(Object.keys(nextVisit.state.proceduralDirector.locationSnapshots).length, 2);

  const saved = JSON.parse(JSON.stringify(nextVisit.state)) as GameState;
  assert.deepEqual(
    saved.proceduralDirector.locationSnapshots['day-2:records_hall:slot-1'],
    first.snapshot
  );
});

test('City Time uses three visit slots and executes four night faction moves once', () => {
  const base = createNewGame('PHASE7-CITY-EVENT-BUDGET');
  let state = base;
  state = visitCityLocation(state, 'records_hall');
  state = visitCityLocation(state, 'records_hall');
  state = visitCityLocation(state, 'records_hall');
  assert.equal(state.day, 2);
  assert.equal(state.cityDaySlotsUsed, 0);
  assert.equal(state.lastNightReport?.moves.length, 4);
  assert.equal(Object.keys(state.proceduralDirector.locationSnapshots).length, 3);
  assert.equal(state.rng.rollCount - base.rng.rollCount, 7);
});

test('canonical rumour thresholds, crooked manifestation and confession burden remain intact', () => {
  const base = createNewGame('PHASE7-RUMOUR-REPLAY');
  const first = repeatRumour(base, 'brant_diary', 'The Lattice Room');
  assert.equal(first.rumourCounts?.brant_diary, 1);
  assert.equal(first.rumourTrueFlags?.brant_diary, undefined);
  assert.equal(first.debt, base.debt);

  const second = repeatRumour(first, 'brant_diary', 'the tram platform');
  assert.equal(second.rumourCounts?.brant_diary, 2);
  assert.equal(second.rumourTrueFlags?.brant_diary, undefined);
  const ripened = ripenRumoursAtNight(second);
  const definition = RUMOURS.find((entry) => entry.id === 'brant_diary')!;
  assert.deepEqual(ripened.manifestedTitles, [definition.title]);
  assert.equal(ripened.state.rumourTrueFlags?.brant_diary, true);
  assert.equal(ripened.state.debt, base.debt + 1);
  assert.ok(ripened.state.pockets.some((item) => item.id === definition.burdenId));

  const confessed = confessRumour(ripened.state, 'brant_diary');
  assert.equal(confessed.rumourConfessed?.brant_diary, true);
  assert.equal(confessed.rumourTrueFlags?.brant_diary, true);
  assert.ok(!confessed.pockets.some((item) => item.id === definition.burdenId));
  assert.equal(confessed.debt, ripened.state.debt);
});

test('gallery telegraph persists through reload and a moved target evades the announced strike', () => {
  const base = createNewGame('PHASE7-TELEGRAPH-RESOLUTION', 'two', ['philo']);
  const started = startGridGalleryEncounter(base);
  const grid = started.gridCombat!;
  const units = grid.units.map((unit) => {
    if (unit.id === 'milo') return { ...unit, x: 3, y: 6 };
    if (unit.id === 'brant') return { ...unit, x: 3, y: 5 };
    if (unit.team === 'enemy') return { ...unit, status: 'defeated' as const };
    return unit;
  });
  const announced = {
    unitId: 'brant',
    targetId: 'milo',
    targetX: 3,
    targetY: 7,
    action: 'attack' as const,
    description: 'Ndlovu attacks Milo at the announced tile.',
  };
  const prepared: GameState = {
    ...started,
    gridCombat: { ...grid, units, enemyIntents: [announced], turn: 'player' },
  };
  const reloaded = JSON.parse(JSON.stringify(prepared)) as GameState;
  assert.deepEqual(reloaded.gridCombat?.enemyIntents, [announced]);

  const composure = reloaded.composure;
  const rng = reloaded.rng;
  const resolved = gridEndTurn(reloaded);
  assert.equal(resolved.composure, composure);
  assert.deepEqual(resolved.rng, rng);
  assert.ok(resolved.gridCombat?.log.some((entry) => entry.text.includes('slips the telegraphed strike')));
});

function galleryUnit(
  id: string,
  team: GridUnitState['team'],
  x: number,
  y: number,
  role?: GridUnitState['role']
): GridUnitState {
  return {
    id, name: id, team, role, x, y, hp: 5, maxHp: 5, nerve: 4, maxNerve: 4,
    move: 4, range: 2, damageMin: 1, damageMax: 2, status: 'active',
    offBalance: false, firstFallChecked: false, halfStrengthChecked: false, inCover: false,
  };
}

test('equidistant interceptor targets use a stable roster-order tie-break after save/reload', () => {
  const guard = galleryUnit('guard_c', 'enemy', 4, 4, 'interceptor');
  const units = [
    galleryUnit('milo', 'player', 4, 7),
    guard,
    galleryUnit('kale', 'companion', 3, 4),
    galleryUnit('philo', 'companion', 5, 4),
  ];
  const first = getGalleryGuardTarget(guard, units);
  const reloaded = JSON.parse(JSON.stringify(units)) as GridUnitState[];
  const secondGuard = reloaded.find((unit) => unit.id === 'guard_c')!;
  assert.equal(first?.id, 'kale');
  assert.deepEqual([first?.x, first?.y], [3, 4]);
  const afterReload = getGalleryGuardTarget(secondGuard, reloaded);
  assert.equal(afterReload?.id, 'kale');
  assert.deepEqual([afterReload?.x, afterReload?.y], [3, 4]);
});
