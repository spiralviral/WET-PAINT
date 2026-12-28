import test from 'node:test';
import assert from 'node:assert/strict';
import { BETTER_MILO_CARDS, OKOYE_CARDS } from '../data/encountersData';
import { createNewGame } from './engine';
import {
  cardBargain,
  cardGiveOrder,
  cardUseScenery,
  playCardDuelCard,
  startCardDuelEncounter,
} from './cardDuelEngine';
import {
  getCompletedEnemyTurns,
  getOkoyeWitnessCountdown,
  hasOkoyeTruthProof,
  isOkoyeDuel,
} from './cardDuelRules';
import type { GameState } from '../types/game';

function makeState(options: {
  secretKnown?: boolean;
  proofOrder?: boolean;
  register?: 'missing' | 'whole' | 'damaged';
  witnesses?: number;
  testEncounter?: boolean;
} = {}): GameState {
  const base = createNewGame('PHASE5-OKOYE-TEST');
  const prepared: GameState = {
    ...base,
    witnesses: options.witnesses ?? 29,
    flags: {
      ...base.flags,
      sable_secret_known: options.secretKnown ?? false,
      proof_order: options.proofOrder ?? false,
      register: options.register ?? 'missing',
      is_test_encounter: options.testEncounter ?? true,
      story_return_node: 'ch5_last_confession',
    },
  };
  return startCardDuelEncounter(prepared, 'sable');
}

function silenceReply(state: GameState): GameState {
  return playCardDuelCard(state, 'silence');
}

test('Okoye starts at 7 Resolve only when the Lodger ink secret is known', () => {
  const weakened = makeState({ secretKnown: true });
  const ordinary = makeState();
  assert.equal(weakened.cardDuel?.enemyResolve, 7);
  assert.equal(ordinary.cardDuel?.enemyResolve, 10);
  assert.equal(weakened.cardDuel?.opponent, 'okoye');
  assert.equal(weakened.cardDuel?.completedEnemyTurns, 0);
});

test('Okoye cycles Order, Peace, Necessity and Grief with distinct effects', () => {
  let state = makeState();
  const seen: string[] = [];
  const damage: number[] = [];
  const healing: boolean[] = [];
  for (let i = 0; i < 4; i += 1) {
    state = playCardDuelCard(state, 'threat');
    seen.push(state.cardDuel!.lastEnemyCard!.label);
    damage.push(state.cardDuel!.lastEnemyCard!.damage);
    healing.push(state.cardDuel!.lastEnemyCard!.healed);
  }
  assert.deepEqual(seen, OKOYE_CARDS.map((card) => card.label));
  assert.deepEqual(damage, [2, 1, 3, 2]);
  assert.deepEqual(healing, [false, false, false, true]);
  assert.equal(state.cardDuel?.completedEnemyTurns, 4);
});

test('proof-backed Truth deals 6; incomplete or damaged proof deals 3', () => {
  const proof = makeState({ proofOrder: true, register: 'whole' });
  const missingOrder = makeState({ proofOrder: false, register: 'whole' });
  const damagedRegister = makeState({ proofOrder: true, register: 'damaged' });
  assert.equal(hasOkoyeTruthProof(proof), true);
  assert.equal(hasOkoyeTruthProof(missingOrder), false);
  assert.equal(hasOkoyeTruthProof(damagedRegister), false);

  const proofResult = playCardDuelCard(proof, 'truth');
  const missingResult = playCardDuelCard(missingOrder, 'truth');
  const damagedResult = playCardDuelCard(damagedRegister, 'truth');
  assert.equal(proofResult.cardDuel?.enemyResolve, 4);
  assert.equal(missingResult.cardDuel?.enemyResolve, 7);
  assert.equal(damagedResult.cardDuel?.enemyResolve, 7);
  assert.equal(proofResult.cardDuel?.lastPlayerCard, 'Proof-backed Truth');
  assert.equal(proofResult.cardDuel?.ashamedUsedIndices.length, 0);
});

test('Witness loss happens on every third completed reply, including a blocked reply', () => {
  let state = makeState({ witnesses: 4 });
  for (let i = 0; i < 2; i += 1) state = silenceReply(state);
  assert.equal(state.witnesses, 4);
  assert.equal(getOkoyeWitnessCountdown(state.cardDuel!), 1);

  state = silenceReply(state);
  assert.equal(state.witnesses, 3);
  assert.equal(state.cardDuel?.completedEnemyTurns, 3);
  assert.equal(getOkoyeWitnessCountdown(state.cardDuel!), 3);

  for (let i = 0; i < 3; i += 1) state = silenceReply(state);
  assert.equal(state.witnesses, 2);
  assert.equal(state.cardDuel?.completedEnemyTurns, 6);
});

test('Witnesses never fall below zero after later third-turn pressure', () => {
  let state = makeState({ witnesses: 1 });
  for (let i = 0; i < 9; i += 1) state = silenceReply(state);
  assert.equal(state.witnesses, 0);
  assert.equal(state.cardDuel?.completedEnemyTurns, 9);
});

test('defeating Okoye before his reply does not advance the Witness counter', () => {
  const state = makeState({ proofOrder: true, register: 'whole' });
  const weakened = {
    ...state,
    cardDuel: { ...state.cardDuel!, enemyResolve: 3 },
  };
  const result = playCardDuelCard(weakened, 'truth');
  assert.equal(result.witnesses, 29);
  assert.equal(result.cardDuel?.completedEnemyTurns, 0);
  assert.equal(result.screen, 'SUMMARY');
});

test('Okoye scenery is distinct, one-use and does not count as a completed reply', () => {
  const state = makeState();
  const used = cardUseScenery(state);
  assert.equal(used.cardDuel?.enemyResolve, 8);
  assert.equal(used.cardDuel?.sceneryUsed, true);
  assert.equal(used.cardDuel?.completedEnemyTurns, 0);
  assert.match(used.cardDuel!.log[0].text, /names waiting beneath the bell/);
  assert.equal(cardUseScenery(used), used);
});

test('companion orders remain player-side actions and do not advance Okoye cadence', () => {
  const state = makeState();
  const ordered = cardGiveOrder(state, 'kale', 'not-a-real-order');
  assert.equal(ordered.cardDuel?.completedEnemyTurns, 0);
  assert.equal(ordered.cardDuel?.lastCompanionFeedback?.obeyed, false);
});

test('Okoye bargain can be refused or accepted and returns to the Chapter 5 node', () => {
  const state = makeState({ testEncounter: false });
  const offer = {
    active: true,
    enemyName: 'Regional Registrar Marek Okoye',
    prompt: 'A quiet correction.',
    costText: 'Law −1 · Debt +1.',
  };
  const offeredState = { ...state, cardDuel: { ...state.cardDuel!, bargainOffer: offer } };
  const refused = cardBargain(offeredState, false);
  assert.equal(refused.cardDuel?.bargainOffer, null);
  assert.match(refused.cardDuel!.log[0].text, /refuse Okoye/);

  const accepted = cardBargain(offeredState, true);
  assert.equal(accepted.screen, 'STORY');
  assert.equal(accepted.currentNodeId, 'ch5_last_confession');
  assert.equal(accepted.lastOutcome, 'bargained');
  assert.equal(accepted.traits.law, state.traits.law - 1);
  assert.equal(accepted.debt, state.debt + 1);
});

test('Better Milo keeps his original randomized deck and lie-heal behaviour', () => {
  const base = createNewGame('PHASE5-BETTER-MILO-REGRESSION');
  const state = startCardDuelEncounter(base, 'better_milo');
  const result = playCardDuelCard(state, 'lie');
  assert.equal(result.cardDuel?.opponent, 'better_milo');
  assert.equal(result.cardDuel?.enemyResolve, 7);
  assert.equal(result.cardDuel?.lieCountAgainstDouble, 1);
  assert.ok(BETTER_MILO_CARDS.some((card) => card.label === result.cardDuel?.lastEnemyCard?.label));
  assert.equal(result.cardDuel?.completedEnemyTurns, 0);
});

test('legacy Okoye saves infer opponent and completed replies without a migration', () => {
  const state = makeState();
  const legacyDuel = {
    ...state.cardDuel!,
    opponent: undefined,
    completedEnemyTurns: undefined,
    round: 4,
  };
  assert.equal(isOkoyeDuel(legacyDuel), true);
  assert.equal(getCompletedEnemyTurns(legacyDuel), 3);
  assert.equal(getOkoyeWitnessCountdown(legacyDuel), 3);
  const restored = JSON.parse(JSON.stringify({ ...state, cardDuel: legacyDuel })) as GameState;
  assert.equal(restored.cardDuel?.round, 4);
});
