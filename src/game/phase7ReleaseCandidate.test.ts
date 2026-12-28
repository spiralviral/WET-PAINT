import assert from 'node:assert/strict';
import test from 'node:test';
import { FIVE_LIES } from '../data/alignmentAndJournal';
import { ENDINGS_IN_ORDER, evaluateEndings } from '../data/endings';
import { OUTCOME_COPY } from '../data/encounters';
import { OPENING_NODES } from '../data/story';
import { CHAPTER_4_NODES } from '../data/chapter4Nodes';
import { CHAPTER_5_NODES } from '../data/chapter5Nodes';
import { createNewGame } from './engine';
import { drainMoveMilo, startDrainRescueEncounter } from './drainRescueEngine';
import { migrateGameState } from './saveMigrations';
import { deriveChapterVariations, getDrainResidentLabels } from './seedVariationResolver';
import { finishGrid } from './galleryGridSupport';
import { startGridGalleryEncounter } from './galleryGridEngine';
import { startCardDuelEncounter, finishCardDuel } from './cardDuelEngine';
import {
  beginChapter5Betrayals,
  getActiveChapter5Betrayal,
  resolveChapter5Betrayal,
} from './chapter5BetrayalEngine';
import { resolveWarningChoice } from './alignmentLogic';
import { discoverThirtiethClue, restoreThirtiethName, countThirtiethClues } from './thirtiethNameLogic';
import type { GameState } from '../types/game';
import type { Chapter5BetrayalCompanionId } from '../types/chapter5Betrayals';

const BETRAYAL_IDS: Chapter5BetrayalCompanionId[] = ['kale', 'philo', 'latch', 'asha', 'biscuit'];
const OUTCOMES = Object.keys(OUTCOME_COPY) as NonNullable<GameState['lastOutcome']>[];

function allLiesConfessed(seed = 'PHASE7-ENDINGS'): GameState {
  const base = createNewGame(seed);
  return {
    ...base,
    debt: 0,
    flags: { ...base.flags, ...Object.fromEntries(FIVE_LIES.map((lie) => [lie.flag, true])) },
    rumourTrueFlags: {},
    rumourConfessed: {},
  };
}

test('fixed release seed matrix is reproducible and covers every authored variation option', () => {
  const fields = {
    chase: new Set<string>(), bastian: new Set<string>(), residents: new Set<string>(),
    appearance: new Set<string>(), venue: new Set<string>(), clinic: new Set<string>(),
    route: new Set<string>(), guards: new Set<string>(), minutes: new Set<number>(),
    completeRuns: new Set<string>(),
  };
  for (let index = 0; index < 120; index += 1) {
    const seed = `COVERAGE-${index}`;
    const first = deriveChapterVariations(seed);
    assert.deepEqual(deriveChapterVariations(seed), first, `seed replay: ${seed}`);
    fields.chase.add(first.chapter2.chaseOrigin);
    fields.bastian.add(first.chapter2.bastianActivity);
    fields.residents.add(first.chapter2.residentSet);
    fields.appearance.add(first.chapter3.betterMiloAppearance);
    fields.venue.add(first.chapter3.partyVenue);
    fields.clinic.add(first.chapter3.clinicTiming);
    fields.route.add(first.chapter4.entryRoute);
    fields.guards.add(first.chapter4.guardCondition);
    fields.minutes.add(first.chapter4.trappedClockMinute);
    fields.completeRuns.add(JSON.stringify(first));
  }
  assert.deepEqual(
    [fields.chase.size, fields.bastian.size, fields.residents.size, fields.appearance.size,
      fields.venue.size, fields.clinic.size, fields.route.size, fields.guards.size],
    [3, 3, 3, 3, 3, 2, 3, 3]
  );
  assert.ok(fields.minutes.size > 50);
  assert.ok(fields.completeRuns.size > 100);
});

test('all seeded resident name sets follow the two-part visible-name register', () => {
  for (const set of ['west_gate', 'pump_house', 'mill_steps'] as const) {
    for (const label of getDrainResidentLabels(set)) {
      assert.equal(label.split(' · ')[0].trim().split(/\s+/).length, 2, `${set}: ${label}`);
    }
  }
});

test('every authored story choice points to a registered node', () => {
  const missing = Object.values(OPENING_NODES).flatMap((node) =>
    node.choices.flatMap((choice) =>
      choice.nextNodeId && !OPENING_NODES[choice.nextNodeId]
        ? [`${node.id} / ${choice.id} -> ${choice.nextNodeId}`]
        : []
    )
  );
  assert.deepEqual(missing, []);
  for (const ending of ENDINGS_IN_ORDER) assert.ok(OPENING_NODES[`end_${ending.id}`]);
});

test('Chapter 4 gallery and Chapter 5 duel entry choices retain their stable return nodes', () => {
  const gallery = CHAPTER_4_NODES.ch4_brant_gallery.choices.find((choice) => choice.id === 'ch4_start_grid_brant');
  assert.equal(gallery?.nextNodeId, 'ch4_sable_offer');
  assert.equal(gallery?.effects?.flags?.story_return_node, 'ch4_sable_offer');
  const duel = CHAPTER_5_NODES.ch5_final_fights.choices.find((choice) => choice.id === 'ch5_start_sable_duel');
  assert.equal(duel?.nextNodeId, 'ch5_last_confession');
  assert.equal(duel?.effects?.flags?.story_return_node, 'ch5_last_confession');
  const rollCall = CHAPTER_4_NODES.ch4_interlude_sable.choices.find((choice) => choice.id === 'start_chapter_5');
  assert.equal(rollCall?.nextNodeId, 'ch5_betrayals');
});

test('drain, gallery and card-duel outcomes return to their authored story nodes', () => {
  const base = createNewGame('PHASE7-RETURN-NODES');
  const drain = startDrainRescueEncounter(base);
  const rescued: GameState = {
    ...drain,
    drainRescue: {
      ...drain.drainRescue!,
      miloX: 6, miloY: 1, hasMoved: false,
      residents: drain.drainRescue!.residents.map((resident) => ({ ...resident, status: 'following' })),
    },
  };
  const refuge = drainMoveMilo(rescued, 6, 0);
  assert.equal(refuge.screen, 'STORY');
  assert.equal(refuge.currentNodeId, 'ch2_refuge');
  assert.equal(refuge.flags.ch2_residents_saved_count, '3');
  assert.equal(refuge.flags.ch2_residents_saved, true);

  for (const outcome of OUTCOMES) {
    const gallery = startGridGalleryEncounter({
      ...base,
      flags: { ...base.flags, story_return_node: 'ch4_sable_offer', is_test_encounter: false },
    });
    const galleryReturn = finishGrid(gallery, outcome);
    assert.equal(galleryReturn.screen, 'STORY', `gallery: ${outcome}`);
    assert.equal(galleryReturn.currentNodeId, 'ch4_sable_offer', `gallery: ${outcome}`);
    assert.equal(galleryReturn.flags.story_return_node, '');

    const duel = startCardDuelEncounter({
      ...base,
      flags: { ...base.flags, story_return_node: 'ch5_last_confession', is_test_encounter: false },
    }, 'sable');
    const duelReturn = finishCardDuel(duel, outcome);
    assert.equal(duelReturn.screen, 'STORY', `duel: ${outcome}`);
    assert.equal(duelReturn.currentNodeId, 'ch5_last_confession', `duel: ${outcome}`);
    assert.equal(duelReturn.flags.story_return_node, '');
  }
});

test('all five endings can be earned or forced without changing their priority order', () => {
  const clean = allLiesConfessed();
  const names = evaluateEndings({
    ...clean, witnesses: 20,
    traits: { ...clean.traits, honesty: 3, mercy: 2, law: 0, greed: 0 },
    flags: { ...clean.flags, proof_order: true, register: 'whole' },
  });
  assert.deepEqual(names.availableEndings.map((ending) => ending.id), ['names_read', 'broken_bell']);

  const official = evaluateEndings({
    ...clean, traits: { ...clean.traits, law: 2, honesty: 0, mercy: 0, greed: 0 },
    flags: { ...clean.flags, proof_order: true, register: 'damaged' },
  });
  assert.deepEqual(official.availableEndings.map((ending) => ending.id), ['official_truth', 'broken_bell']);
  assert.deepEqual(evaluateEndings(clean).availableEndings.map((ending) => ending.id), ['broken_bell']);

  const registrar = evaluateEndings({
    ...clean, traits: { ...clean.traits, greed: 3 },
    flags: { ...clean.flags, register: 'whole' },
  });
  assert.deepEqual(registrar.availableEndings.map((ending) => ending.id), ['broken_bell', 'new_registrar']);

  const threeUnconfessed = { ...clean.flags };
  for (const lie of FIVE_LIES.slice(0, 3)) threeUnconfessed[lie.flag] = false;
  const betterMan = evaluateEndings({ ...clean, flags: threeUnconfessed });
  assert.equal(betterMan.forcedEnding, 'better_man');
  assert.deepEqual(betterMan.availableEndings.map((ending) => ending.id), ['better_man']);
  const debtForced = evaluateEndings({
    ...clean, debt: 5,
    flags: { ...clean.flags, [FIVE_LIES[0].flag]: false, [FIVE_LIES[1].flag]: false },
  });
  assert.equal(debtForced.totalEffectiveLies, 3);
  assert.equal(debtForced.forcedEnding, 'better_man');
});

test('restoring Line 30 requires all clues, rewards once and is excluded by The Better Man', () => {
  let state = createNewGame('PHASE7-LINE-30');
  const witnesses = state.witnesses;
  const honesty = state.traits.honesty;
  state = discoverThirtiethClue(state, 'school_photo');
  state = discoverThirtiethClue(state, 'flood_mark');
  assert.equal(countThirtiethClues(state), 2);
  assert.strictEqual(restoreThirtiethName(state), state);
  state = discoverThirtiethClue(state, 'childhood_name');
  assert.equal(countThirtiethClues(state), 3);
  const restored = restoreThirtiethName(state);
  assert.equal(restored.flags.thirtieth_name_restored, true);
  assert.equal(restored.witnesses, witnesses + 1);
  assert.equal(restored.traits.honesty, honesty + 1);
  assert.strictEqual(restoreThirtiethName(restored), restored);
  const normalEnding = allLiesConfessed();
  assert.equal(evaluateEndings({
    ...normalEnding,
    flags: { ...normalEnding.flags, thirtieth_name_restored: true },
  }).thirtiethNameSceneOpen, true);
  const forced = evaluateEndings({
    ...restored,
    flags: { ...restored.flags, ...Object.fromEntries(FIVE_LIES.slice(0, 3).map((lie) => [lie.flag, false])) },
  });
  assert.equal(forced.forcedEnding, 'better_man');
  assert.equal(forced.thirtiethNameSceneOpen, false);
});

test('pre-Phase-1 v1 migration preserves a mid-story run and live RNG exactly', () => {
  const legacy = JSON.parse(JSON.stringify(createNewGame('PHASE7-LEGACY-MID-STORY'))) as GameState;
  legacy.version = 1;
  legacy.chapter = 4;
  legacy.currentNodeId = 'ch4_brant_gallery';
  legacy.location = 'Koru Bellhouse display gallery';
  legacy.party = ['kale', 'asha'];
  legacy.trust = { ...legacy.trust, kale: 2, philo: 0, asha: 6 };
  legacy.companionStatus = { ...legacy.companionStatus, philo: 'warned', asha: 'active' };
  legacy.companionWarned = { ...legacy.companionWarned, philo: true };
  legacy.witnesses = 17;
  legacy.debt = 3;
  legacy.flags = { ...legacy.flags, proof_order: true, register: 'whole', story_return_node: 'ch4_sable_offer' };
  legacy.pockets = [...legacy.pockets, {
    id: 'legacy-mid-run-clue', name: 'Old paper clue', kind: 'clue',
    description: 'A pre-Phase-1 inventory item.', droppable: false, slots: 1,
  }];
  legacy.pendingWarning = {
    companionId: 'philo', kind: 'betray', title: 'Mina’s warning', line: 'A test warning line.',
    secretHint: 'A saved private detail.', trust: 1, reason: 'Legacy save fixture',
    promiseLabel: 'Promise', dismissLabel: 'Dismiss',
  };
  const oldVariations = { ...legacy.variations } as Partial<GameState['variations']>;
  delete (oldVariations as { chapter2?: unknown }).chapter2;
  delete (oldVariations as { chapter3?: unknown }).chapter3;
  delete (oldVariations as { chapter4?: unknown }).chapter4;
  legacy.variations = oldVariations as GameState['variations'];
  delete (legacy as unknown as { proceduralDirector?: unknown }).proceduralDirector;
  delete (legacy as unknown as { pendingWarningQueue?: unknown }).pendingWarningQueue;
  delete (legacy as unknown as { chapter5Betrayals?: unknown }).chapter5Betrayals;

  const rng = JSON.parse(JSON.stringify(legacy.rng));
  const migrated = migrateGameState(legacy);
  assert.equal(migrated.version, 2);
  assert.deepEqual(migrated.rng, rng);
  assert.equal(migrated.currentNodeId, 'ch4_brant_gallery');
  assert.equal(migrated.chapter, 4);
  assert.deepEqual(migrated.party, ['kale', 'asha']);
  assert.deepEqual(migrated.trust, legacy.trust);
  assert.deepEqual(migrated.companionStatus, legacy.companionStatus);
  assert.deepEqual(migrated.companionWarned, legacy.companionWarned);
  assert.equal(migrated.witnesses, 17);
  assert.equal(migrated.debt, 3);
  assert.deepEqual(migrated.flags, legacy.flags);
  assert.deepEqual(migrated.pockets, legacy.pockets);
  assert.deepEqual(migrated.pendingWarning, legacy.pendingWarning);
  assert.equal(migrated.variations.chapter2.chaseOrigin, deriveChapterVariations(legacy.seed).chapter2.chaseOrigin);
  assert.deepEqual(migrated.proceduralDirector, { version: 1, oracleAnswers: {}, locationSnapshots: {} });
});

test('one fixed-seed integration path survives drain, gallery, betrayals and the Okoye duel', () => {
  const base = createNewGame('WET-PAINT-PHASE7-RELEASE-CANDIDATE', 'rotating', [...BETRAYAL_IDS]);
  const drain = startDrainRescueEncounter(base);
  const rescued: GameState = {
    ...drain,
    drainRescue: {
      ...drain.drainRescue!, miloX: 6, miloY: 1, hasMoved: false,
      residents: drain.drainRescue!.residents.map((resident) => ({ ...resident, status: 'following' })),
    },
  };
  let state = drainMoveMilo(rescued, 6, 0);
  assert.equal(state.currentNodeId, 'ch2_refuge');
  assert.equal(state.flags.ch2_residents_saved, true);

  state = {
    ...state, currentNodeId: 'ch4_brant_gallery', chapter: 4,
    flags: { ...state.flags, story_return_node: 'ch4_sable_offer', is_test_encounter: false },
  };
  state = finishGrid(startGridGalleryEncounter(state), 'talked_down');
  assert.equal(state.currentNodeId, 'ch4_sable_offer');
  assert.equal(state.flags.story_return_node, '');

  const trust = { ...state.trust }, statuses = { ...state.companionStatus }, warned = { ...state.companionWarned };
  for (const id of BETRAYAL_IDS) { trust[id] = 2; statuses[id] = 'active'; warned[id] = false; }
  state = beginChapter5Betrayals({
    ...state, currentNodeId: 'ch5_betrayals', chapter: 5, trust,
    companionStatus: statuses, companionWarned: warned, party: [...BETRAYAL_IDS],
    pendingWarning: null, pendingWarningQueue: [],
  });
  const witnesses = state.witnesses;
  let guard = 0;
  while (state.pendingWarning && guard < 8) {
    state = resolveWarningChoice(state, state.pendingWarning.companionId as never, 'promise');
    guard += 1;
  }
  assert.equal(state.pendingWarning, null);
  assert.equal(state.pendingWarningQueue?.length, 0);
  while (getActiveChapter5Betrayal(state)) {
    const event = getActiveChapter5Betrayal(state)!;
    state = resolveChapter5Betrayal(state, event.companionId, 'stay_silent');
  }
  assert.deepEqual(state.chapter5Betrayals?.resolved, BETRAYAL_IDS);
  assert.equal(state.witnesses, witnesses);

  state = {
    ...state, currentNodeId: 'ch5_final_fights', chapter: 5,
    flags: { ...state.flags, story_return_node: 'ch5_last_confession', is_test_encounter: false, sable_secret_known: true },
  };
  const duel = finishCardDuel(startCardDuelEncounter(state, 'sable'), 'talked_down');
  assert.equal(duel.screen, 'STORY');
  assert.equal(duel.currentNodeId, 'ch5_last_confession');
  assert.equal(duel.flags.story_return_node, '');
  assert.equal(evaluateEndings(allLiesConfessed('PHASE7-END')).availableEndings[0].id, 'broken_bell');
});
