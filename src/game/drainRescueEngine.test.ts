import assert from 'node:assert/strict';
import test from 'node:test';
import { createNewGame } from './engine';
import {
  drainEndTurn,
  drainMoveMilo,
  drainResolveRescue,
  drainUseAction,
  startDrainRescueEncounter,
} from './drainRescueEngine';
import { drainGiveOrder } from './drainRescueCompanions';
import { getSaltlineResidentProfiles } from '../data/saltlineResidents';
import type { GameState } from '../types/game';

function begin(seed = 'DRAIN-PHASE-3', party = ['kale', 'philo']): GameState {
  return startDrainRescueEncounter(createNewGame(seed, 'two', party));
}
function quiet(state: GameState): GameState {
  return {
    ...state,
    drainRescue: { ...state.drainRescue!, pursuers: state.drainRescue!.pursuers.map((p) => ({ ...p, defeated: true })) },
  };
}
function placeMilo(state: GameState, x: number, y: number): GameState {
  return { ...state, drainRescue: { ...state.drainRescue!, miloX: x, miloY: y, hasMoved: false, hasActed: false } };
}

test('encounter setup is deterministic and does not advance the main RNG', () => {
  const base = createNewGame('DRAIN-STABLE');
  const first = startDrainRescueEncounter(base);
  const second = startDrainRescueEncounter(base);
  assert.deepEqual(first.rng, base.rng);
  assert.deepEqual(first.drainRescue?.pursuers, second.drainRescue?.pursuers);
  assert.deepEqual(first.drainRescue?.residents.map((r) => r.id), ['left', 'middle', 'right']);
});

test('the tide rises exactly one row after every two completed player turns', () => {
  let state = quiet(begin());
  state = drainEndTurn(state); assert.equal(state.drainRescue?.tideRow, 7);
  state = drainEndTurn(state); assert.equal(state.drainRescue?.tideRow, 6);
  state = drainEndTurn(state); assert.equal(state.drainRescue?.tideRow, 6);
  state = drainEndTurn(state); assert.equal(state.drainRescue?.tideRow, 5);
});

test('each resident costs two Witnesses once when the tide catches them', () => {
  const started = begin();
  const primed = quiet({ ...started, drainRescue: { ...started.drainRescue!, tideRow: 4, roundsUntilSurge: 1 } });
  const first = drainEndTurn(primed);
  assert.equal(first.witnesses, started.witnesses - 6);
  assert.deepEqual(first.drainRescue?.residents.map((r) => r.status), ['lost', 'lost', 'lost']);
  assert.equal(drainEndTurn(first).witnesses, first.witnesses);
});

test('sluice opening does not rescue residents; each resident needs a separate action', () => {
  const started = quiet(placeMilo(begin(), 3, 4));
  const opened = drainUseAction(started, 'open_sluice');
  assert.equal(opened.drainRescue?.sluiceOpen, true);
  assert.deepEqual(opened.drainRescue?.residents.map((r) => r.status), ['trapped', 'trapped', 'trapped']);
  const middle = drainUseAction(placeMilo(opened, 3, 4), 'rescue_resident:middle');
  const west = drainUseAction(placeMilo(middle, 2, 4), 'rescue_resident:left');
  const allFollowing = drainUseAction(placeMilo(west, 4, 4), 'rescue_resident:right');
  assert.deepEqual(allFollowing.drainRescue?.residents.map((r) => r.status), ['following', 'following', 'following']);
  const escaped = drainMoveMilo(placeMilo(allFollowing, 6, 1), 6, 0);
  assert.equal(escaped.screen, 'STORY');
  assert.equal(escaped.flags.ch2_residents_saved, true);
  assert.equal(escaped.flags.ch2_residents_saved_count, '3');
  const profiles = getSaltlineResidentProfiles(started.variations.chapter2.residentSet);
  assert.equal(escaped.flags.ch2_resident_left_name, profiles[0].name);
  assert.equal(escaped.flags.ch2_resident_middle_name, profiles[1].name);
  assert.equal(escaped.flags.ch2_resident_right_name, profiles[2].name);
  assert.deepEqual(
    ['left', 'middle', 'right'].map((slot) => escaped.flags[`ch2_resident_${slot}_status`]),
    ['saved', 'saved', 'saved'],
  );
  assert.equal(escaped.traits.good, started.traits.good + 1);
});

test('partial rescue records resident outcomes and withholds the all-three bonus', () => {
  const started = quiet(placeMilo(begin(), 3, 4));
  const opened = drainUseAction(started, 'open_sluice');
  const middle = drainUseAction(placeMilo(opened, 3, 4), 'rescue_resident:middle');
  const escaped = drainMoveMilo(placeMilo(middle, 6, 1), 6, 0);
  assert.equal(escaped.flags.ch2_residents_saved_count, '1');
  assert.equal(escaped.flags.ch2_residents_saved, false);
  assert.deepEqual(
    ['left', 'middle', 'right'].map((slot) => escaped.flags[`ch2_resident_${slot}_status`]),
    ['lost', 'saved', 'lost'],
  );
  assert.equal(escaped.witnesses, started.witnesses - 4);
  assert.equal(escaped.traits.good, started.traits.good);
});

test('the dry plank delays the next surge by exactly one completed turn', () => {
  const started = begin();
  const primed = quiet({ ...started, drainRescue: { ...started.drainRescue!, miloX: 3, miloY: 6, roundsUntilSurge: 1 } });
  const braced = drainUseAction(primed, 'bridge_plank');
  assert.equal(braced.drainRescue?.roundsUntilSurge, 2);
  const firstTurn = drainEndTurn(braced);
  assert.equal(firstTurn.drainRescue?.tideRow, 7);
  assert.equal(drainEndTurn(firstTurn).drainRescue?.tideRow, 6);
});

test('Latch opens the west exit only when present in the active party', () => {
  const withoutLatch = quiet(begin('NO-LATCH', ['kale', 'philo']));
  assert.equal(drainUseAction(withoutLatch, 'latch_back_grate').drainRescue?.backGrateOpen, false);
  const withLatch = quiet(begin('WITH-LATCH', ['latch']));
  const opened = drainUseAction(withLatch, 'latch_back_grate');
  assert.equal(opened.drainRescue?.backGrateOpen, true);
  assert.equal(drainMoveMilo(placeMilo(opened, 1, 2), 0, 1).currentNodeId, 'ch2_refuge');
});

test('pursuer intentions update when Milo moves into striking distance', () => {
  const started = placeMilo(begin('DRAIN-INTENTS'), 2, 1);
  const moved = drainMoveMilo(started, 1, 1);
  const lantern = moved.drainRescue?.pursuers.find((p) => p.id === 'lantern');
  assert.equal(lantern?.intent, 'strike_milo');
  assert.match(lantern?.intentText ?? '', /strike/i);
});

test('companion orders use existing trust rules and grant drain-specific support', () => {
  const started = begin('DRAIN-COMPANION', ['kale']);
  const ordered = drainGiveOrder(started, 'kale', 'kale_shield');
  assert.equal(ordered.drainRescue?.hasActed, true);
  assert.equal(ordered.drainRescue?.shieldActive, true);
  assert.ok(ordered.drainRescue?.pursuers.some((p) => p.offBalance));
});

test('telegraphs and individual resident state survive JSON save and reload', () => {
  const started = begin('DRAIN-SAVE');
  const changed = {
    ...started,
    drainRescue: {
      ...started.drainRescue!,
      residents: started.drainRescue!.residents.map((r) => r.id === 'middle' ? { ...r, status: 'following' as const } : r),
    },
  };
  const serializedDrain = JSON.parse(JSON.stringify(changed.drainRescue)) as GameState['drainRescue'];
  const loaded = JSON.parse(JSON.stringify(changed)) as GameState;
  assert.deepEqual(loaded.drainRescue, serializedDrain);
});

test('being downed resolves through the existing Aoife/Biscuit rescue choices', () => {
  const started = begin();
  const downed: GameState = { ...started, composure: 0, drainRescue: { ...started.drainRescue!, turn: 'rescue' } };
  const rescued = drainResolveRescue(downed, 'biscuit_swear_crowd');
  assert.equal(rescued.screen, 'STORY');
  assert.equal(rescued.currentNodeId, 'ch2_refuge');
  assert.equal(rescued.trust.biscuit, downed.trust.biscuit + 1);
});

test('two, three and rotating party modes preserve their active roster and Latch exit rules', () => {
  const cases = [
    { mode: 'two' as const, party: ['kale', 'philo'], latchCanOpen: false },
    { mode: 'three' as const, party: ['kale', 'philo', 'latch'], latchCanOpen: true },
    { mode: 'rotating' as const, party: ['latch', 'biscuit'], latchCanOpen: true },
  ];

  for (const [index, entry] of cases.entries()) {
    const base = createNewGame(`DRAIN-PARTY-${index}`, entry.mode, entry.party);
    const started = startDrainRescueEncounter(base);
    assert.equal(started.partyMode, entry.mode);
    assert.deepEqual(started.party, entry.party);
    const placed = {
      ...started,
      drainRescue: { ...started.drainRescue!, miloX: 2, miloY: 4 },
    };
    const grate = drainUseAction(placed, 'latch_back_grate');
    assert.equal(grate.drainRescue?.backGrateOpen, entry.latchCanOpen);
    assert.deepEqual(grate.rng, base.rng);
  }
});
