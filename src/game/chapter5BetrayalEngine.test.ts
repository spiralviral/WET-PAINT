import test from 'node:test';
import assert from 'node:assert/strict';
import { COMPANION_WARNING_SCENES } from '../data/alignmentAndJournal';
import { createNewGame } from './engine';
import {
  applySingleTrustDelta,
  attemptWinBack,
  resolveWarningChoice,
  triggerWarningOrConsequence,
} from './alignmentLogic';
import {
  beginChapter5Betrayals,
  getActiveChapter5Betrayal,
  resolveChapter5Betrayal,
} from './chapter5BetrayalEngine';
import type { GameState } from '../types/game';
import type { Chapter5BetrayalCompanionId } from '../types/chapter5Betrayals';

const ids: Chapter5BetrayalCompanionId[] = ['kale', 'philo', 'latch', 'asha', 'biscuit'];

function makeState(
  trust = 4,
  options: {
    warned?: Partial<Record<Chapter5BetrayalCompanionId, boolean>>;
    statuses?: Partial<Record<Chapter5BetrayalCompanionId, 'active' | 'warned' | 'left' | 'betrayed'>>;
    pendingWarning?: GameState['pendingWarning'];
    pendingWarningQueue?: NonNullable<GameState['pendingWarningQueue']>;
  } = {}
): GameState {
  const base = createNewGame('PHASE6-BETRAYAL-TEST');
  const trustMap = { ...base.trust };
  const statusMap = { ...base.companionStatus };
  const warnedMap = { ...base.companionWarned };
  for (const id of ids) {
    trustMap[id] = trust;
    statusMap[id] = options.statuses?.[id] ?? 'active';
    warnedMap[id] = options.warned?.[id] ?? false;
  }
  return {
    ...base,
    currentNodeId: 'ch5_betrayals',
    chapter: 5,
    partyMode: 'rotating',
    party: [...ids],
    trust: trustMap,
    companionStatus: statusMap,
    companionWarned: warnedMap,
    pendingWarning: options.pendingWarning ?? null,
    pendingWarningQueue: options.pendingWarningQueue ?? [],
  };
}

function resolveAllWarnings(state: GameState): GameState {
  let next = state;
  let safety = 0;
  while (next.pendingWarning && safety < 12) {
    const id = next.pendingWarning.companionId as Chapter5BetrayalCompanionId;
    next = resolveWarningChoice(next, id, 'promise');
    safety += 1;
  }
  return next;
}

test('Chapter 5 prepares all low-Trust companions in fixed order and queues warnings first', () => {
  const started = beginChapter5Betrayals(makeState(2));
  assert.deepEqual(started.chapter5Betrayals?.queue, ids);
  assert.deepEqual(started.chapter5Betrayals?.resolved, []);
  assert.equal(started.pendingWarning?.companionId, 'kale');
  assert.deepEqual(started.pendingWarningQueue?.map((warning) => warning.companionId), ids.slice(1));
  for (const id of ids) {
    assert.equal(started.trust[id], 1);
    assert.equal(started.companionStatus[id], 'warned');
    assert.equal(started.companionWarned[id], true);
  }
  assert.equal(getActiveChapter5Betrayal(started), null);
});

test('Trust 2, 1 and 0 all receive the warning before their Chapter 5 betrayal', () => {
  const state = makeState(3);
  state.trust.kale = 2;
  state.trust.philo = 1;
  state.trust.latch = 0;
  const started = beginChapter5Betrayals(state);
  assert.deepEqual(started.chapter5Betrayals?.queue, ['kale', 'philo', 'latch']);
  for (const id of ['kale', 'philo', 'latch'] as const) {
    assert.equal(started.trust[id], 1);
    assert.equal(started.companionStatus[id], 'warned');
  }
});

test('Aoife is never included in the betrayal queue', () => {
  const state = makeState(2);
  const started = beginChapter5Betrayals({
    ...state,
    trust: { ...state.trust, nira: 0 },
    companionStatus: { ...state.companionStatus, nira: 'active' },
  });
  assert.equal(started.chapter5Betrayals?.queue.includes('nira' as never), false);
  assert.equal(started.companionStatus.nira, 'active');
  assert.equal(started.trust.nira, 0);
});

test('an existing warning is preserved and Chapter 5 warnings are appended in stable order', () => {
  const aoifeWarning = {
    ...COMPANION_WARNING_SCENES.nira,
    trust: 1,
    reason: 'Earlier mandatory warning',
  };
  const started = beginChapter5Betrayals(makeState(2, { pendingWarning: aoifeWarning }));
  assert.equal(started.pendingWarning?.companionId, 'nira');
  assert.deepEqual(
    started.pendingWarningQueue?.map((warning) => warning.companionId),
    ids
  );
  assert.equal(getActiveChapter5Betrayal(started), null);
});

test('a promise resolves the warning but does not cancel the Chapter 5 confrontation', () => {
  const started = beginChapter5Betrayals(makeState(2));
  const afterPromise = resolveWarningChoice(started, 'kale', 'promise');
  assert.equal(afterPromise.pendingWarning?.companionId, 'philo');
  assert.equal(afterPromise.trust.kale, 2);
  assert.equal(afterPromise.companionStatus.kale, 'active');
  assert.equal(afterPromise.chapter5Betrayals?.queue[0], 'kale');
  assert.equal(getActiveChapter5Betrayal(afterPromise), null);
  const afterRemainingWarnings = resolveAllWarnings(afterPromise);
  assert.equal(getActiveChapter5Betrayal(afterRemainingWarnings)?.companionId, 'kale');
});

test('dismissing a Chapter 5 warning does not skip its individual betrayal vignette', () => {
  const started = beginChapter5Betrayals(makeState(2));
  const dismissed = resolveWarningChoice(started, 'kale', 'dismiss');
  assert.equal(dismissed.pendingWarning?.companionId, 'philo');
  assert.equal(dismissed.trust.kale, 1);
  assert.equal(dismissed.companionStatus.kale, 'warned');
  assert.ok(dismissed.party.includes('kale'));
  const ready = resolveAllWarnings(dismissed);
  assert.equal(getActiveChapter5Betrayal(ready)?.companionId, 'kale');
  const betrayed = resolveChapter5Betrayal(ready, 'kale', 'stay_silent');
  assert.equal(betrayed.trust.kale, 0);
  assert.equal(betrayed.companionStatus.kale, 'betrayed');
  assert.ok(!betrayed.party.includes('kale'));
});

test('events resolve one at a time, in stable order, and save/reload preserves the remaining queue', () => {
  const state = makeState(2, { warned: Object.fromEntries(ids.map((id) => [id, true])) });
  const started = beginChapter5Betrayals(state);
  assert.equal(getActiveChapter5Betrayal(started)?.companionId, 'kale');
  const afterFirst = resolveChapter5Betrayal(started, 'kale', 'call_after');
  assert.equal(afterFirst.flags.ch5_kale_betrayed, true);
  assert.deepEqual(afterFirst.chapter5Betrayals?.resolved, ['kale']);
  assert.equal(afterFirst.chapter5Betrayals?.choices.kale, 'call_after');
  assert.equal(afterFirst.witnesses, started.witnesses);
  assert.equal(getActiveChapter5Betrayal(afterFirst)?.companionId, 'philo');
  const restored = JSON.parse(JSON.stringify(afterFirst)) as GameState;
  assert.equal(getActiveChapter5Betrayal(restored)?.companionId, 'philo');
  const afterSecond = resolveChapter5Betrayal(restored, 'philo', 'stay_silent');
  assert.equal(afterSecond.flags.ch5_philo_betrayed, true);
  assert.equal(getActiveChapter5Betrayal(afterSecond)?.companionId, 'latch');
});

test('an out-of-order or duplicate event resolution cannot cause another departure', () => {
  const started = beginChapter5Betrayals(makeState(2, { warned: Object.fromEntries(ids.map((id) => [id, true])) }));
  assert.equal(resolveChapter5Betrayal(started, 'philo', 'call_after'), started);
  const first = resolveChapter5Betrayal(started, 'kale', 'call_after');
  assert.equal(resolveChapter5Betrayal(first, 'kale', 'stay_silent'), first);
  assert.equal(first.chapter5Betrayals?.resolved.length, 1);
});

test('already departed companions are not betrayed a second time', () => {
  const state = makeState(2, {
    statuses: { kale: 'left', philo: 'betrayed' },
  });
  const started = beginChapter5Betrayals(state);
  assert.deepEqual(started.chapter5Betrayals?.queue, ['latch', 'asha', 'biscuit']);
});

test('warning deltas queue instead of overwriting an existing warning', () => {
  const base = makeState(2);
  const first = applySingleTrustDelta(base, 'kale', -2, 'First warning');
  assert.equal(first.pendingWarning?.companionId, 'kale');
  const second = applySingleTrustDelta(first, 'philo', -2, 'Second warning');
  assert.equal(second.pendingWarning?.companionId, 'kale');
  assert.deepEqual(second.pendingWarningQueue?.map((warning) => warning.companionId), ['philo']);
  const afterFirst = resolveWarningChoice(second, 'kale', 'promise');
  assert.equal(afterFirst.pendingWarning?.companionId, 'philo');
  assert.deepEqual(afterFirst.pendingWarningQueue, []);
});


test('scripted companion warnings also append instead of replacing the active warning', () => {
  const first = triggerWarningOrConsequence(makeState(2), 'kale', 'Diallo exposed');
  const second = triggerWarningOrConsequence(first, 'philo', 'Mina heard another lie');
  assert.equal(second.pendingWarning?.companionId, 'kale');
  assert.deepEqual(second.pendingWarningQueue?.map((warning) => warning.companionId), ['philo']);
  const next = resolveWarningChoice(second, 'kale', 'promise');
  assert.equal(next.pendingWarning?.companionId, 'philo');
});

test('Trust cannot drop a companion out from under their unresolved warning', () => {
  const first = applySingleTrustDelta(makeState(2), 'kale', -2, 'Mandatory warning');
  const second = applySingleTrustDelta(first, 'kale', -1, 'Another scripted consequence');
  assert.equal(second.trust.kale, 1);
  assert.equal(second.companionStatus.kale, 'warned');
  assert.ok(second.party.includes('kale'));
  assert.equal(second.pendingWarning?.companionId, 'kale');
});

test('failed win-back leaves only the selected betrayer unchanged; success reactivates only that companion', () => {
  const base = { ...makeState(0, { statuses: { kale: 'betrayed', philo: 'betrayed' } }), party: ['latch', 'asha', 'biscuit'] };
  const failed = attemptWinBack({ ...base, skills: { ...base.skills, mouth: -100 } }, 'kale');
  assert.equal(failed.companionStatus.kale, 'betrayed');
  assert.equal(failed.companionStatus.philo, 'betrayed');

  const successful = attemptWinBack({ ...base, skills: { ...base.skills, mouth: 100 } }, 'kale');
  assert.equal(successful.companionStatus.kale, 'active');
  assert.equal(successful.trust.kale, 3);
  assert.equal(successful.companionStatus.philo, 'betrayed');
  assert.equal(successful.trust.philo, 0);
  assert.equal(successful.party.includes('kale'), false);
});

test('starting the Chapter 5 queue is idempotent and legacy save initialization works', () => {
  const first = beginChapter5Betrayals(makeState(2));
  const second = beginChapter5Betrayals(first);
  assert.equal(second, first);
  const legacyRestored = JSON.parse(JSON.stringify({
    ...makeState(2),
    chapter5Betrayals: undefined,
  })) as GameState;
  const initialized = beginChapter5Betrayals(legacyRestored);
  assert.equal(initialized.chapter5Betrayals?.started, true);
  assert.equal(initialized.chapter5Betrayals?.queue.length, 5);
});
