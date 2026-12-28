import {
  YUKIMED_TRUTHS,
  BETTER_MILO_CARDS,
  CARD_SCENERY_TRICK,
  COVER_DEFENSE_BONUS,
  GALLERY_COVER_TILES,
  GALLERY_ENEMY_UNITS,
  GALLERY_EXIT_TILES,
  GALLERY_SCENERY_TRICKS,
  GRID_MOVE_RANGE,
  GRID_SIZE,
  MILO_CARDS,
} from '../data/encountersData';
import { RESCUE_SCENES, type CompanionId } from '../data/companions';
import { OUTCOME_COPY } from '../data/encounters';
import { DIFFICULTY, moodFromTotal } from '../data/rules';
import { OPENING_NODES } from '../data/story';
import type {
  CardDuelState,
  CombatOutcome,
  GameState,
  GridCombatState,
  GridUnitState,
  RollLogEntry,
} from '../types/game';
import { evaluateCompanionOrder } from './companionLogic';
import { prepareGalleryGuardSetup } from './galleryGuardSetup';
import { buildGalleryEnemyIntents, getGalleryGuardTarget, intentStillTargetsMilo, shouldGalleryGuardAct } from './galleryTactics';
import { applyEffects, getEffectiveSkill, getReputationMod, triggerScarRoll } from './engine';
import { pickOne, roll2d6, rollDie } from './rng';

function logRoll(state: GameState, entry: Omit<RollLogEntry, 'id' | 'atScene'>): GameState {
  const full: RollLogEntry = {
    ...entry,
    id: state.nextRollId,
    atScene: state.location,
  };
  return {
    ...state,
    latestRoll: full,
    rollLog: [full, ...state.rollLog].slice(0, 40),
    nextRollId: state.nextRollId + 1,
  };
}

/* =========================================================================
 * MODE 3: CARD DUEL (10 Resolve vs 10 Resolve — The Better Milo)
 * ========================================================================= */

export function startCardDuelEncounter(
  input: GameState,
  opponent: 'better_milo' | 'sable' = 'better_milo'
): GameState {
  const isOkoye = opponent === 'sable';
  const sableStartResolve = isOkoye && input.flags.sable_secret_known ? 7 : 10;
  const duel: CardDuelState = {
    encounterId: 'test_card_better_milo',
    round: 1,
    turn: 'player',
    playerResolve: 10,
    maxPlayerResolve: 10,
    enemyResolve: sableStartResolve,
    maxEnemyResolve: sableStartResolve,
    enemyName: isOkoye ? 'Regional Registrar Marek Okoye' : 'The Better Milo',
    silenceActive: false,
    sceneryUsed: false,
    ashamedUsedIndices: [],
    lieCountAgainstDouble: 0,
    lastEnemyCard: null,
    lastPlayerCard: null,
    miloDowned: false,
    shieldActive: false,
    bargainOffer: null,
    lastCompanionFeedback: null,
    outcome: null,
    log: [
      {
        id: 1,
        actor: 'enemy',
        text: isOkoye
          ? sableStartResolve === 7
            ? '“You spoke with Bastian Nguyen,” Okoye murmurs, pouring tea. “Then you already know belief runs both ways.” (Starts at 7 Resolve.)'
            : '“Tell them,” Okoye says calmly, “and nobody trusts a deed, a court or a birth certificate again.”'
          : '“I’m not your enemy,” the Better Milo says, holding flowers. “I’m what you told her.”',
      },
    ],
    nextEntryId: 2,
  };

  return {
    ...input,
    screen: 'CARD_DUEL',
    location: isOkoye ? 'Koru Bell Tower Gallery' : 'Aoife’s Breakfast Table',
    clockLabel: isOkoye ? '11:57 PM' : '9:15 AM',
    cardDuel: duel,
    combat: null,
    gridCombat: null,
  };
}

function pushCardLog(duel: CardDuelState, actor: CardDuelState['log'][number]['actor'], text: string): CardDuelState {
  return {
    ...duel,
    log: [{ id: duel.nextEntryId, actor, text }, ...duel.log],
    nextEntryId: duel.nextEntryId + 1,
  };
}

export function finishCardDuel(state: GameState, outcome: CombatOutcome): GameState {
  const copy = OUTCOME_COPY[outcome];
  const returnId = typeof state.flags.story_return_node === 'string' ? state.flags.story_return_node : null;
  if (!state.flags.is_test_encounter && returnId) {
    const nextNode = OPENING_NODES[returnId];
    if (nextNode) {
      return {
        ...state,
        screen: 'STORY',
        currentNodeId: nextNode.id,
        location: nextNode.location,
        timeOfDay: nextNode.timeOfDay,
        clockLabel: nextNode.clockLabel,
        seenLineCount: 1,
        inspectedChoiceIds: [],
        lastOutcome: outcome,
        flags: { ...state.flags, story_return_node: '' },
        lastReaction: {
          title: copy.headline,
          text: copy.caption,
          effectLine: `Returned from card duel (${outcome.replace('_', ' ')})`,
        },
        cardDuel: state.cardDuel ? { ...pushCardLog(state.cardDuel, 'system', copy.headline), outcome } : null,
      };
    }
  }
  return {
    ...state,
    screen: 'SUMMARY',
    lastOutcome: outcome,
    summaryNote: copy.caption,
    cardDuel: state.cardDuel ? { ...pushCardLog(state.cardDuel, 'system', copy.headline), outcome } : null,
  };
}

function runBetterMiloReply(input: GameState, lieHealBonus: boolean): GameState {
  let state = input;
  if (!state.cardDuel || state.screen !== 'CARD_DUEL') return state;
  let duel = state.cardDuel;

  if (duel.enemyResolve <= 0) {
    return finishCardDuel(state, 'talked_down');
  }

  // Nerve/bargain check once at half Resolve
  if (duel.enemyResolve <= 5 && !duel.bargainOffer && duel.round >= 2) {
    const pick = roll2d6(state.rng);
    state = { ...state, rng: pick.rng };
    if (pick.total >= 9) {
      duel = {
        ...duel,
        bargainOffer: {
          active: true,
          enemyName: duel.enemyName,
          prompt: '“Let me retract Okoye’s statement quietly and walk out the back. Neither of us owns this breakfast.”',
          costText: 'Ends duel cleanly with Mercy tone. Law −1 · Debt +1.',
        },
      };
      duel = pushCardLog(duel, 'enemy', `The Better Milo checks his composure (2d6: ${pick.total}) and offers a quiet deal.`);
    }
  }

  const cardPick = pickOne(state.rng, BETTER_MILO_CARDS);
  state = { ...state, rng: cardPick.rng };
  const card = cardPick.value;

  const healed = lieHealBonus || card.special === 'heal_self';
  if (healed) {
    duel = {
      ...duel,
      enemyResolve: Math.min(duel.maxEnemyResolve, duel.enemyResolve + 1),
    };
  }

  let dmgTaken = card.damage;
  if (duel.silenceActive || duel.shieldActive) {
    dmgTaken = 0;
    duel = pushCardLog(
      { ...duel, silenceActive: false, shieldActive: false },
      'milo',
      `Your ${duel.silenceActive ? 'Silence' : 'companion guard'} blocks “${card.label}” completely.`
    );
  } else {
    duel = {
      ...duel,
      playerResolve: Math.max(0, duel.playerResolve - dmgTaken),
    };
    duel = pushCardLog(
      duel,
      'enemy',
      `Better Milo plays “${card.label}” — ${card.text} (−${dmgTaken} Resolve${healed ? ', +1 Resolve to him' : ''}).`
    );
  }

  duel = {
    ...duel,
    round: duel.round + 1,
    lastEnemyCard: {
      label: card.label,
      text: card.text,
      damage: dmgTaken,
      healed,
    },
  };

  if (duel.playerResolve <= 0) {
    duel = pushCardLog(duel, 'system', 'Milo’s Resolve breaks. Aoife or Biscuit steps into the argument.');
    return {
      ...state,
      cardDuel: { ...duel, turn: 'rescue', miloDowned: true },
    };
  }

  return { ...state, cardDuel: duel };
}

export function playCardDuelCard(
  input: GameState,
  cardId: 'truth' | 'lie' | 'bluff' | 'threat' | 'silence',
  ashamedIndex?: number
): GameState {
  if (!input.cardDuel || input.cardDuel.turn !== 'player') return input;
  const def = MILO_CARDS.find((c) => c.id === cardId);
  if (!def) return input;

  let state = input;
  let duel = state.cardDuel!;
  let lieHeal = false;

  if (cardId === 'truth') {
    const isYukimed =
      typeof ashamedIndex === 'number' && !duel.ashamedUsedIndices.includes(ashamedIndex);
    const dmg = isYukimed ? 6 : 3;
    const text = isYukimed ? YUKIMED_TRUTHS[ashamedIndex!] : 'You state a plain unflattering fact without polishing it.';
    duel = {
      ...duel,
      enemyResolve: Math.max(0, duel.enemyResolve - dmg),
      ashamedUsedIndices: isYukimed ? [...duel.ashamedUsedIndices, ashamedIndex!] : duel.ashamedUsedIndices,
      lastPlayerCard: isYukimed ? 'Yukimed Truth' : 'Truth',
    };
    if (state.composure > 0) {
      const nextComp = Math.max(0, state.composure - 1);
      state = { ...state, composure: nextComp };
      if (nextComp === 0) {
        state = triggerScarRoll({ ...state, cardDuel: duel }, 'speaking a hard truth').state;
        duel = state.cardDuel!;
      }
    }
    duel = pushCardLog(duel, 'milo', `${isYukimed ? 'Yukimed Truth' : 'Truth'}: “${text}” (−${dmg} double Resolve, −1 Composure).`);
  } else if (cardId === 'lie') {
    lieHeal = true;
    state = applyEffects(state, { debt: 1 });
    duel = {
      ...duel,
      enemyResolve: Math.max(0, duel.enemyResolve - 4),
      lieCountAgainstDouble: duel.lieCountAgainstDouble + 1,
      lastPlayerCard: 'Lie',
    };
    duel = pushCardLog(duel, 'milo', 'Lie: It bites for 4 Resolve — adds +1 Debt and feeds the double (+1 Resolve on reply).');
  } else if (cardId === 'bluff') {
    const d20 = rollDie(state.rng, 20);
    state = { ...state, rng: d20.rng };
    const mouth = getEffectiveSkill(state, 'mouth');
    const total = d20.value + mouth;
    const success = total >= 12;
    state = logRoll(state, {
      label: 'Card Bluff vs Better Milo',
      die: 'd20',
      rolls: [d20.value],
      modifier: mouth,
      modifierLabel: 'Mouth',
      target: 12,
      total,
      outcome: success ? '4 damage' : 'No effect',
    });
    duel = {
      ...duel,
      enemyResolve: success ? Math.max(0, duel.enemyResolve - 4) : duel.enemyResolve,
      lastPlayerCard: 'Bluff',
    };
    duel = pushCardLog(
      duel,
      'milo',
      success
        ? `Bluff lands (${total} vs 12) for 4 Resolve.`
        : `Bluff misses completely (${total} vs 12). The double smiles politely.`
    );
  } else if (cardId === 'threat') {
    state = applyEffects(state, { traits: { law: -1 } });
    duel = {
      ...duel,
      enemyResolve: Math.max(0, duel.enemyResolve - 2),
      lastPlayerCard: 'Threat',
    };
    duel = pushCardLog(duel, 'milo', 'Threat: You lean across the table for 2 Resolve (Law −1).');
  } else if (cardId === 'silence') {
    duel = {
      ...duel,
      silenceActive: true,
      lastPlayerCard: 'Silence',
    };
    duel = pushCardLog(duel, 'milo', 'Silence: You shut your mouth and wait. Next incoming card is blocked.');
  }

  return runBetterMiloReply({ ...state, cardDuel: duel }, lieHeal);
}

export function cardUseScenery(input: GameState): GameState {
  if (!input.cardDuel || input.cardDuel.sceneryUsed) return input;
  let duel = input.cardDuel;
  duel = pushCardLog(
    {
      ...duel,
      sceneryUsed: true,
      enemyResolve: Math.max(0, duel.enemyResolve - 2),
    },
    'scene',
    `No roll: ${CARD_SCENERY_TRICK.label}. ${CARD_SCENERY_TRICK.effectText}`
  );
  if (duel.enemyResolve <= 0) return finishCardDuel({ ...input, cardDuel: duel }, 'talked_down');
  return { ...input, cardDuel: duel };
}

export function cardGiveOrder(input: GameState, companionId: CompanionId, orderId: string): GameState {
  if (!input.cardDuel || input.cardDuel.turn !== 'player') return input;
  const res = evaluateCompanionOrder(input, companionId, orderId);
  let state = res.state;
  let duel = state.cardDuel!;
  if (res.feedback.obeyed && res.resolveDrop > 0) {
    duel = {
      ...duel,
      enemyResolve: Math.max(0, duel.enemyResolve - res.resolveDrop),
    };
  }
  duel = pushCardLog(
    {
      ...duel,
      shieldActive: duel.shieldActive || res.shieldGranted,
      lastCompanionFeedback: res.feedback,
    },
    'companion',
    res.feedback.obeyed
      ? `${res.feedback.companionName}: ${res.feedback.reason}`
      : `${res.feedback.companionName} REFUSED (${res.feedback.orderLabel}): ${res.feedback.reason}`
  );
  if (duel.enemyResolve <= 0) return finishCardDuel({ ...state, cardDuel: duel }, 'talked_down');
  return { ...state, cardDuel: duel };
}

export function cardBargain(input: GameState, accept: boolean): GameState {
  if (!input.cardDuel || !input.cardDuel.bargainOffer) return input;
  let state = input;
  if (accept) {
    state = applyEffects(state, { traits: { law: -1 }, debt: 1 });
    return finishCardDuel(state, 'bargained');
  }
  return {
    ...state,
    cardDuel: {
      ...pushCardLog(state.cardDuel!, 'milo', 'You refuse the Better Milo’s quiet exit.'),
      bargainOffer: null,
    },
  };
}

