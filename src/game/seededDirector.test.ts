import assert from 'node:assert/strict';
import test from 'node:test';
import { OPENING_NODES, SEED_POOLS } from '../data/story';
import { createNewGame } from './engine';
import { startDrainRescueEncounter } from './drainRescueEngine';
import { visitCityLocation } from './cityTimeLogic';
import { startGridGalleryEncounter } from './extraCombatEngine';
import { createRngState, pickOne } from './rng';
import { resolveSeededStoryNode, deriveChapterVariations, getDrainResidentLabels } from './seedVariationResolver';
import { createProceduralDirectorState, LOCATION_CHANNELS, resolveLocationSnapshot, resolveOracleQuestion } from './proceduralDirector';
import { migrateGameState } from './saveMigrations';
import type { GameState } from '../types/game';
import type { SeedVariations } from '../types/seedVariations';

test('same seed resolves the same complete Chapter 2–4 variation object', () => {
  assert.deepEqual(deriveChapterVariations('WET-PAINT-SEED'), deriveChapterVariations('WET-PAINT-SEED'));
  assert.deepEqual(createNewGame('WET-PAINT-SEED').variations, createNewGame('WET-PAINT-SEED').variations);
});

test('independent seeds cover every authored variation option', () => {
  const fields = {
    chase: new Set<string>(), bastian: new Set<string>(), residents: new Set<string>(),
    appearance: new Set<string>(), venue: new Set<string>(), clinic: new Set<string>(),
    route: new Set<string>(), guards: new Set<string>(), minute: new Set<number>(),
  };
  for (let index = 0; index < 120; index += 1) {
    const v = deriveChapterVariations(`COVERAGE-${index}`);
    fields.chase.add(v.chapter2.chaseOrigin);
    fields.bastian.add(v.chapter2.bastianActivity);
    fields.residents.add(v.chapter2.residentSet);
    fields.appearance.add(v.chapter3.betterMiloAppearance);
    fields.venue.add(v.chapter3.partyVenue);
    fields.clinic.add(v.chapter3.clinicTiming);
    fields.route.add(v.chapter4.entryRoute);
    fields.guards.add(v.chapter4.guardCondition);
    fields.minute.add(v.chapter4.trappedClockMinute);
  }
  assert.equal(fields.chase.size, 3);
  assert.equal(fields.bastian.size, 3);
  assert.equal(fields.residents.size, 3);
  assert.equal(fields.appearance.size, 3);
  assert.equal(fields.venue.size, 3);
  assert.equal(fields.clinic.size, 2);
  assert.equal(fields.route.size, 3);
  assert.equal(fields.guards.size, 3);
  assert.ok(fields.minute.size > 50);
});

test('adding Phase 1 values preserves all four Chapter 1 rolls and live RNG state', () => {
  const seed = 'LEGACY-CHAPTER-ONE-STREAM';
  const p1 = pickOne(createRngState(seed), SEED_POOLS.zoyaParty);
  const p2 = pickOne(p1.rng, SEED_POOLS.policeRoute);
  const p3 = pickOne(p2.rng, SEED_POOLS.receiptDrink);
  const p4 = pickOne(p3.rng, SEED_POOLS.receiptPartner);
  const game = createNewGame(seed);
  assert.deepEqual(game.rng, p4.rng);
  assert.deepEqual(
    [game.variations.zoyaParty, game.variations.policeRoute, game.variations.receiptDrink, game.variations.receiptPartner],
    [p1.value, p2.value, p3.value, p4.value],
  );
});

test('scene resolver applies variants without mutating canonical nodes or stable IDs', () => {
  const game = createNewGame('SCENE-RESOLVER');
  const original = JSON.stringify(OPENING_NODES.ch4_safehouse);
  game.variations = {
    ...game.variations,
    chapter2: { ...game.variations.chapter2, chaseOrigin: 'orison_market', bastianActivity: 'repairing' },
    chapter3: { ...game.variations.chapter3, betterMiloAppearance: 'koru_bellhouse_gallery', clinicTiming: 'night', partyVenue: 'aveline_barge' },
    chapter4: { ...game.variations.chapter4, entryRoute: 'front_door', trappedClockMinute: 37, guardCondition: 'doubled' },
  };
  const station = resolveSeededStoryNode(game, OPENING_NODES.ch2_station);
  assert.equal(station.location, 'Orison Market');
  assert.ok(station.lines[0].text.includes('market shutters'));
  const pillai = resolveSeededStoryNode(game, OPENING_NODES.ch2_pillai);
  assert.ok(pillai.lines[1].text.includes('repairing its jammed coin slot'));
  const breakfast = resolveSeededStoryNode(game, OPENING_NODES.ch3_breakfast);
  assert.equal(breakfast.location, 'Koru Bellhouse display gallery');
  assert.equal(breakfast.art, 'koru_bell_tower');
  const clinic = resolveSeededStoryNode(game, OPENING_NODES.ch3_clinic);
  assert.equal(clinic.timeOfDay, 'Night');
  const party = resolveSeededStoryNode(game, OPENING_NODES.ch3_party_mdma);
  assert.equal(party.location, 'Aveline Barge · upper deck');
  const safehouse = resolveSeededStoryNode(game, OPENING_NODES.ch4_safehouse);
  assert.deepEqual(safehouse.choices.map((choice) => choice.id), ['ch4_stay_with_nira', 'ch4_entry_front_door']);
  assert.equal(safehouse.choices[1].effects?.flags?.ch4_entry_route, 'front_door');
  const records = resolveSeededStoryNode(game, OPENING_NODES.ch4_records_lsd);
  assert.equal(records.clockLabel, '11:37 PM');
  const gallery = resolveSeededStoryNode(game, OPENING_NODES.ch4_brant_gallery);
  assert.ok(gallery.lines[0].text.includes('doubled the watch'));
  assert.equal(JSON.stringify(OPENING_NODES.ch4_safehouse), original);
  assert.deepEqual(station.lines.map((line) => line.id), OPENING_NODES.ch2_station.lines.map((line) => line.id));
});

test('the three resident sets are distinct while rescue IDs remain the same', () => {
  const west = getDrainResidentLabels('west_gate');
  const pump = getDrainResidentLabels('pump_house');
  const mill = getDrainResidentLabels('mill_steps');
  assert.equal(new Set([...west, ...pump, ...mill]).size, 9);
  for (const labels of [west, pump, mill]) assert.equal(labels.length, 3);
});

test('resident variation is installed on the rescue board without changing stable IDs or positions', () => {
  const base = createNewGame('RESIDENT-BOARD');
  for (const set of ['west_gate', 'pump_house', 'mill_steps'] as const) {
    const state = { ...base, variations: { ...base.variations, chapter2: { ...base.variations.chapter2, residentSet: set } } };
    const encounter = startDrainRescueEncounter(state);
    assert.deepEqual(encounter.drainRescue?.residents.map((resident) => resident.id), ['left', 'middle', 'right']);
    assert.deepEqual(encounter.drainRescue?.residents.map((resident) => resident.label), getDrainResidentLabels(set));
    assert.deepEqual(encounter.drainRescue?.residents.map(({ x, y }) => [x, y]), [[2, 3], [3, 3], [4, 3]]);
  }
});

test('gallery guard condition changes the actual encounter setup', () => {
  const base = createNewGame('GALLERY-GUARD-SEED');
  const setup = (condition: string) => startGridGalleryEncounter({
    ...base,
    flags: { ...base.flags, ch4_guard_condition: condition },
  }).gridCombat!;
  const asleep = setup('asleep').units.filter((unit) => unit.id.startsWith('guard_'));
  const doubled = setup('doubled').units.filter((unit) => unit.id.startsWith('guard_'));
  const playing = setup('playing_cards').units.filter((unit) => unit.id.startsWith('guard_'));
  assert.equal(asleep.length, 4);
  assert.ok(asleep.every((unit) => unit.status === 'shaken' && unit.offBalance));
  assert.deepEqual(setup('asleep').enemyIntents?.map((intent) => intent.unitId), ['brant']);
  assert.equal(doubled.length, 4);
  assert.ok(doubled.every((unit) => unit.move === 5 && unit.range === 3));
  assert.deepEqual(doubled.map((unit) => unit.id), ['guard_a', 'guard_b', 'guard_c', 'guard_d']);
  assert.equal(setup('doubled').enemyIntents?.length, 5);
  assert.ok(playing.every((unit) => unit.offBalance));
  assert.equal(setup('playing_cards').enemyIntents?.length, 5);
});

test('gallery encounter deploys Diallo only when he is in the active party', () => {
  const base = createNewGame('GALLERY-PARTY-SEED');
  const withDiallo = startGridGalleryEncounter(base).gridCombat!;
  assert.ok(withDiallo.units.some((unit) => unit.id === 'kale'));
  const withoutDiallo = startGridGalleryEncounter({
    ...base,
    party: base.party.filter((id) => id !== 'kale'),
    companionStatus: { ...base.companionStatus, kale: 'left' },
  }).gridCombat!;
  assert.ok(!withoutDiallo.units.some((unit) => unit.id === 'kale'));
  assert.equal(withoutDiallo.enemyIntents?.length, 5);
});

test('Oracle answers are registered, seed-stable, persisted and idempotent', () => {
  const base = createNewGame('ORACLE-SEED');
  const first = resolveOracleQuestion(base, 'records_hall_clerk', 'day-3:records-hall:night');
  assert.deepEqual(first.state.rng, base.rng);
  assert.equal(Object.keys(first.state.proceduralDirector.oracleAnswers).length, 1);
  const repeated = resolveOracleQuestion(first.state, 'records_hall_clerk', 'day-3:records-hall:night', 3);
  assert.strictEqual(repeated.state, first.state);
  assert.deepEqual(repeated.answer, first.answer);
  assert.equal(
    resolveOracleQuestion(base, 'records_hall_clerk', 'day-3:records-hall:night').answer.resultClass,
    first.answer.resultClass,
  );
  assert.throws(() => resolveOracleQuestion(base, 'not_registered', 'event-1'));
});

test('six-channel location snapshots use independent d12 rolls and survive JSON reload', () => {
  const base = createNewGame('LOCATION-SEED');
  const first = resolveLocationSnapshot(base, 'records_hall', 'day-2:records_hall:slot-1');
  assert.deepEqual(first.state.rng, base.rng);
  assert.deepEqual(Object.keys(first.snapshot.channels), LOCATION_CHANNELS);
  for (const channel of LOCATION_CHANNELS) {
    assert.ok(first.snapshot.channels[channel].roll >= 1 && first.snapshot.channels[channel].roll <= 12);
  }
  const repeated = resolveLocationSnapshot(first.state, 'records_hall', 'day-2:records_hall:slot-1');
  assert.strictEqual(repeated.state, first.state);
  assert.deepEqual(repeated.snapshot, first.snapshot);
  const loaded = JSON.parse(JSON.stringify(first.state)) as GameState;
  assert.deepEqual(loaded.proceduralDirector.locationSnapshots['day-2:records_hall:slot-1'], first.snapshot);
});

test('City Time uses exactly its original one live d6 while persisting Director details', () => {
  const base = createNewGame('CITY-TIME-DIRECTOR');
  const visited = visitCityLocation(base, 'records_hall');
  assert.equal(visited.rng.rollCount, base.rng.rollCount + 1);
  assert.equal(Object.keys(visited.proceduralDirector.locationSnapshots).length, 1);
  const snapshot = Object.values(visited.proceduralDirector.locationSnapshots)[0];
  for (const channel of LOCATION_CHANNELS) assert.ok(visited.lastReaction?.text.includes(snapshot.channels[channel].text));
});

test('v1 save migration preserves Chapter 1 values, gameplay state and live RNG', () => {
  const base = createNewGame('LEGACY-SAVE-SEED');
  const legacy = JSON.parse(JSON.stringify(base)) as GameState;
  const oldVariations = { ...legacy.variations } as Partial<SeedVariations>;
  delete (oldVariations as { chapter2?: unknown }).chapter2;
  delete (oldVariations as { chapter3?: unknown }).chapter3;
  delete (oldVariations as { chapter4?: unknown }).chapter4;
  legacy.variations = oldVariations as SeedVariations;
  delete (legacy as unknown as { proceduralDirector?: unknown }).proceduralDirector;
  legacy.version = 1;
  const rngBefore = JSON.parse(JSON.stringify(legacy.rng));
  const migrated = migrateGameState(legacy);
  assert.equal(migrated.version, 2);
  assert.deepEqual(migrated.rng, rngBefore);
  assert.deepEqual(
    [migrated.variations.zoyaParty, migrated.variations.policeRoute, migrated.variations.receiptDrink, migrated.variations.receiptPartner],
    [base.variations.zoyaParty, base.variations.policeRoute, base.variations.receiptDrink, base.variations.receiptPartner],
  );
  assert.deepEqual(migrated.variations.chapter2, deriveChapterVariations('LEGACY-SAVE-SEED').chapter2);
  assert.deepEqual(migrated.traits, legacy.traits);
  assert.deepEqual(migrated.flags, legacy.flags);
  assert.deepEqual(migrated.pockets, legacy.pockets);
  assert.equal(migrated.currentNodeId, legacy.currentNodeId);
  assert.deepEqual(migrated.proceduralDirector, createProceduralDirectorState());
});

test('migration recovers malformed variation fields from the saved seed', () => {
  const base = createNewGame('MALFORMED-SAVE');
  const malformed = JSON.parse(JSON.stringify(base)) as GameState;
  (malformed.variations.chapter2 as { chaseOrigin: string }).chaseOrigin = 'unknown-origin';
  (malformed.variations.chapter4 as { trappedClockMinute: number }).trappedClockMinute = 99;
  const rngBefore = JSON.parse(JSON.stringify(malformed.rng));
  const migrated = migrateGameState(malformed);
  const expected = deriveChapterVariations(base.seed);
  assert.equal(migrated.variations.chapter2.chaseOrigin, expected.chapter2.chaseOrigin);
  assert.equal(migrated.variations.chapter4.trappedClockMinute, expected.chapter4.trappedClockMinute);
  assert.deepEqual(migrated.rng, rngBefore);
});
