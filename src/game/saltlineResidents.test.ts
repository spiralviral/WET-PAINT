import assert from 'node:assert/strict';
import test from 'node:test';
import { OPENING_NODES } from '../data/story';
import {
  buildSaltlineResidentOutcomeFlags,
  getSaltlineResidentProfiles,
  readSaltlineResidentOutcomes,
} from '../data/saltlineResidents';
import { applyStoryChoice, createNewGame } from './engine';
import { resolveSeededStoryNode } from './seedVariationResolver';

function refugeState(seed: string) {
  const state = createNewGame(seed);
  const outcomes = buildSaltlineResidentOutcomeFlags(state.variations.chapter2.residentSet, [
    { id: 'left', status: 'saved' },
    { id: 'middle', status: 'lost' },
    { id: 'right', status: 'saved' },
  ]);
  return { ...state, flags: { ...state.flags, ...outcomes }, currentNodeId: 'ch2_refuge' };
}

test('all three seeded resident sets resolve to their existing labels and stable slots', () => {
  const expected = [
    ['Amara Bell · pump operator', 'Tomas Imani · tram porter', 'Nadiya Costa · shopkeeper'],
    ['Ren Ito · boiler fitter', 'Sana Baptiste · laundry worker', 'Elias Mensah · night clerk'],
    ['Mina Park · porter', 'Dara Okafor · sign painter', 'Oren Diallo · dock tally clerk'],
  ];
  const sets = ['west_gate', 'pump_house', 'mill_steps'] as const;
  sets.forEach((set, index) => {
    const profiles = getSaltlineResidentProfiles(set);
    assert.deepEqual(profiles.map((profile) => profile.label), expected[index]);
    assert.deepEqual(profiles.map((profile) => profile.slot), ['left', 'middle', 'right']);
  });
});

test('resident identities and saved/lost states survive a JSON save round-trip', () => {
  const state = refugeState('RESIDENT-ROUND-TRIP');
  const loaded = JSON.parse(JSON.stringify(state)) as typeof state;
  const outcomes = readSaltlineResidentOutcomes(loaded.flags, loaded.variations.chapter2.residentSet);
  assert.deepEqual(outcomes.map(({ profile, status }) => [profile.slot, profile.name, status]), [
    ['left', getSaltlineResidentProfiles(state.variations.chapter2.residentSet)[0].name, 'saved'],
    ['middle', getSaltlineResidentProfiles(state.variations.chapter2.residentSet)[1].name, 'lost'],
    ['right', getSaltlineResidentProfiles(state.variations.chapter2.residentSet)[2].name, 'saved'],
  ]);
});

test('legacy full-rescue saves recover all three identities; ambiguous partial saves do not guess', () => {
  const state = createNewGame('LEGACY-RESIDENTS');
  const full = readSaltlineResidentOutcomes(
    { ...state.flags, ch2_residents_saved: true },
    state.variations.chapter2.residentSet,
  );
  assert.equal(full.length, 3);
  assert.ok(full.every((resident) => resident.status === 'saved'));

  const partial = readSaltlineResidentOutcomes(
    { ...state.flags, ch2_residents_saved_count: '1' },
    state.variations.chapter2.residentSet,
  );
  assert.deepEqual(partial, []);
});

test('refuge names only saved residents and offers individual request decisions', () => {
  const state = refugeState('RESIDENT-REFUGE');
  const profiles = getSaltlineResidentProfiles(state.variations.chapter2.residentSet);
  const hub = resolveSeededStoryNode(state, OPENING_NODES.ch2_refuge);
  const ask = hub.choices.find((choice) => choice.id === 'ch2_refuge_ask_them');
  assert.equal(ask?.nextNodeId, 'ch2_refuge_requests');

  const requestNode = resolveSeededStoryNode(state, OPENING_NODES.ch2_refuge_requests);
  assert.ok(requestNode.lines.find((line) => line.id === 'c2rr_nar_1')?.text.includes(profiles[0].name));
  assert.ok(requestNode.lines.find((line) => line.id === 'c2rr_nar_1')?.text.includes(profiles[2].name));
  assert.ok(!requestNode.lines.find((line) => line.id === 'c2rr_nar_1')?.text.includes(profiles[1].name));
  assert.equal(requestNode.choices.length, 5);
  assert.ok(requestNode.choices.some((choice) => choice.id === `ch2_resident_${profiles[0].id}_support`));
  assert.ok(requestNode.choices.some((choice) => choice.id === `ch2_resident_${profiles[0].id}_set_aside`));
});

test('backing and setting aside requests persist distinct relationships into Chapter 5', () => {
  const state = refugeState('RESIDENT-RELATIONSHIPS');
  const profiles = getSaltlineResidentProfiles(state.variations.chapter2.residentSet);
  const requestNode = resolveSeededStoryNode(state, OPENING_NODES.ch2_refuge_requests);
  const support = requestNode.choices.find((choice) => choice.id === `ch2_resident_${profiles[0].id}_support`);
  const setAside = requestNode.choices.find((choice) => choice.id === `ch2_resident_${profiles[2].id}_set_aside`);
  assert.ok(support && setAside);

  const backed = applyStoryChoice(state, support);
  const responseNode = resolveSeededStoryNode(backed, OPENING_NODES.ch2_refuge_requests);
  assert.ok(responseNode.lines.find((line) => line.id === 'c2rr_nar_1')?.text.includes(profiles[0].supportReaction));
  assert.equal(backed.flags[`ch2_resident_${profiles[0].id}_response`], 'supported');
  assert.equal(backed.flags[`ch2_resident_${profiles[0].id}_relationship`], '1');
  const backedStairs = resolveSeededStoryNode(backed, OPENING_NODES.ch5_stairs);
  assert.ok(backedStairs.lines[0].text.includes(profiles[0].stairsSupported));
  assert.ok(!backedStairs.lines[0].text.includes(profiles[1].stairsUnanswered));

  const setAsideState = applyStoryChoice(backed, setAside);
  assert.equal(setAsideState.flags[`ch2_resident_${profiles[2].id}_response`], 'set_aside');
  assert.equal(setAsideState.flags[`ch2_resident_${profiles[2].id}_relationship`], '-1');
  const setAsideStairs = resolveSeededStoryNode(setAsideState, OPENING_NODES.ch5_stairs);
  assert.ok(setAsideStairs.lines[0].text.includes(profiles[2].stairsSetAside));
  assert.ok(!setAsideStairs.lines[0].text.includes(profiles[1].stairsUnanswered));
});

test('the request scene removes a resident after one answer and returns to the refuge hub', () => {
  const state = refugeState('RESIDENT-REQUEST-LOOP');
  const profiles = getSaltlineResidentProfiles(state.variations.chapter2.residentSet);
  const firstNode = resolveSeededStoryNode(state, OPENING_NODES.ch2_refuge_requests);
  const support = firstNode.choices.find((choice) => choice.id === `ch2_resident_${profiles[0].id}_support`);
  assert.ok(support);
  const after = applyStoryChoice(state, support);
  const nextNode = resolveSeededStoryNode(after, OPENING_NODES.ch2_refuge_requests);
  assert.ok(!nextNode.choices.some((choice) => choice.id === `ch2_resident_${profiles[0].id}_support`));
  assert.ok(nextNode.choices.some((choice) => choice.id === `ch2_resident_${profiles[2].id}_support`));
  assert.ok(nextNode.choices.some((choice) => choice.id === 'ch2_refuge_requests_return'));
  assert.ok(nextNode.choices.find((choice) => choice.id === 'ch2_refuge_requests_return')?.nextNodeId === 'ch2_refuge');
});

test('the two existing shortcut routes also preserve deterministic resident identities', () => {
  const state = createNewGame('RESIDENT-SHORTCUTS');
  const chase = resolveSeededStoryNode(state, OPENING_NODES.ch2_grid_chase);
  const profiles = getSaltlineResidentProfiles(state.variations.chapter2.residentSet);
  const safeChoice = chase.choices.find((choice) => choice.id === 'ch2_drain_plank_safe');
  const rushChoice = chase.choices.find((choice) => choice.id === 'ch2_drain_rush');
  assert.ok(safeChoice && rushChoice);

  const safe = applyStoryChoice(state, safeChoice);
  const safeResidents = readSaltlineResidentOutcomes(safe.flags, state.variations.chapter2.residentSet);
  assert.ok(safeResidents.every((resident) => resident.status === 'saved'));
  assert.equal(safe.flags.ch2_resident_left_name, profiles[0].name);

  const rushed = applyStoryChoice(state, rushChoice);
  const rushedResidents = readSaltlineResidentOutcomes(rushed.flags, state.variations.chapter2.residentSet);
  assert.deepEqual(rushedResidents.map((resident) => resident.status), ['saved', 'saved', 'lost']);
  assert.equal(rushed.flags.ch2_resident_right_name, profiles[2].name);
});

test('answered requests close the optional request entry without changing the group decisions', () => {
  let state = refugeState('RESIDENT-REQUESTS-COMPLETE');
  const profiles = getSaltlineResidentProfiles(state.variations.chapter2.residentSet);
  for (const profile of [profiles[0], profiles[2]]) {
    const node = resolveSeededStoryNode(state, OPENING_NODES.ch2_refuge_requests);
    const choice = node.choices.find((entry) => entry.id === `ch2_resident_${profile.id}_support`);
    assert.ok(choice);
    state = applyStoryChoice(state, choice);
  }
  const hub = resolveSeededStoryNode(state, OPENING_NODES.ch2_refuge);
  assert.ok(!hub.choices.some((choice) => choice.id === 'ch2_refuge_ask_them'));
  assert.ok(hub.choices.some((choice) => choice.id === 'ch2_refuge_secret'));
  assert.ok(hub.choices.some((choice) => choice.id === 'ch2_refuge_offer_names'));
});

test('a full-rescue legacy state can still enter requests after the upgrade', () => {
  const state = createNewGame('LEGACY-REFUGE-REQUEST');
  const legacy = {
    ...state,
    flags: { ...state.flags, ch2_residents_saved: true },
  };
  const node = resolveSeededStoryNode(legacy, OPENING_NODES.ch2_refuge);
  assert.ok(node.choices.some((choice) => choice.id === 'ch2_refuge_ask_them'));
  const requests = resolveSeededStoryNode(legacy, OPENING_NODES.ch2_refuge_requests);
  assert.equal(requests.choices.length, 7);
});
