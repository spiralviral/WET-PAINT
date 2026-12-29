import {
  AOIFE_RESCUE_CHOICES,
  OUTCOME_COPY,
  POLICE_ENEMIES,
  SCENE_TRICKS,
  TALK_OPTIONS,
} from '../data/encounters';
import {
  SCAR_TABLE,
  STARTING_BURDENS,
  STARTING_LIES,
  debtBurdenItem,
} from '../data/itemsAndScars';
import { PROTAGONIST } from '../data/characters';
import { DEFAULT_RELIC_CHARGES } from '../data/relics';
import {
  SECOND_DRAFT_LIE_COPY,
  loadLastRunMeta,
  type LastRunMeta,
} from '../data/replayModes';
import {
  DEBT_PER_BURDEN,
  DIFFICULTY,
  GAME_VERSION,
  MAX_POCKETS,
  STARTING_WITNESSES,
  TRAIT_MAX,
  TRAIT_MIN,
  TRUST_MAX,
  TRUST_MIN,
  moodFromTotal,
} from '../data/rules';
import { OPENING_NODES, REACTION_COPY, SEED_POOLS, routeDescription } from '../data/story';
import type {
  ChoiceEffect,
  CombatLogEntry,
  CombatOutcome,
  CombatState,
  EnemyState,
  GameState,
  PartyMode,
  PocketItem,
  ReplayModeId,
  RollLogEntry,
  SeedVariations,
  SkillKey,
  StoryChoice,
  TraitKey,
  TrustMap,
} from '../types/game';
import { createRngState, getTodaysRainSeed, pickOne, roll2d6, rollDie } from './rng';
import { evaluateCompanionOrder } from './companionLogic';
import {
  applySingleTrustDelta,
  buildChoiceComments,
  confessLie,
  maybeApplyThreePartyObjection,
  takeNightSubstance,
  triggerWarningOrConsequence,
} from './alignmentLogic';
import { rechargeRelic } from './relicsLogic';
import { createProceduralDirectorState } from './proceduralDirector';
import { deriveChapterVariations } from './seedVariationResolver';
import type { CompanionId } from '../data/companions';

import { clamp, recordRoll, pushCombatLog, applyEffects, triggerScarRoll, getEffectiveSkill } from './engineCore';
import { activeEnemies, finishCombat, runNerveChecks } from './engineCombatShared';

export function resolveAoifeTurn(input: GameState): GameState {
  if (!input.combat || input.screen !== 'COMBAT') return input;
  let state = input;
  let combat = state.combat!;
  const enemies = combat.enemies.map((e) => ({ ...e }));
  const live = enemies.filter((e) => e.status === 'active' || e.status === 'shaken');
  if (live.length === 0) return finishCombat(state, 'talked_down');

  const lead = live[0];

  if (state.composure <= 3) {
    lead.offBalance = true;
    lead.nerve = Math.max(0, lead.nerve - 1);
    combat = pushCombatLog(
      combat,
      'nira',
      `Aoife steps right across your shoulder. “Stand back. I take witness statements for a living.” (${lead.name} off balance, −1 nerve)`
    );
  } else if (state.flags.room_photos || state.flags.room_stamp_seen) {
    lead.nerve = Math.max(0, lead.nerve - 1);
    combat = pushCombatLog(
      combat,
      'nira',
      `Aoife reads the timestamp off Ndlovu’s folder aloud, slow and flat. ${lead.name} blinks hard. (−1 nerve)`
    );
  } else if (state.flags.ledger_page) {
    lead.offBalance = true;
    combat = pushCombatLog(
      combat,
      'nira',
      `Aoife kicks an empty paint tin across the doorway so ${lead.name} checks his boots instead of your coat. (${lead.name} off balance)`
    );
  } else {
    const weakest = live.reduce((a, b) => (a.nerve <= b.nerve ? a : b));
    weakest.nerve = Math.max(0, weakest.nerve - 1);
    combat = pushCombatLog(
      combat,
      'nira',
      `Aoife pulls out her notebook and asks ${weakest.name} for his badge number. (−1 nerve)`
    );
  }

  state = { ...state, combat: { ...combat, enemies } };
  state = runNerveChecks(state, false);
  if (state.screen !== 'COMBAT') return state;
  return { ...state, combat: { ...state.combat!, turn: 'enemy', busy: true } };
}

export function resolveEnemyTurn(input: GameState): GameState {
  if (!input.combat || input.screen !== 'COMBAT') return input;
  let state = input;
  let combat = state.combat!;
  const live = combat.enemies.filter((e) => e.status === 'active' || e.status === 'shaken');
  if (live.length === 0) return finishCombat(state, 'talked_down');

  if (combat.doorBarricaded || combat.shieldActive) {
    const wasShield = !combat.doorBarricaded && combat.shieldActive;
    combat = pushCombatLog(
      combat,
      wasShield ? 'companion' : 'enemy',
      wasShield
        ? 'Your companion steps into the doorway and absorbs the rush cleanly. Zero damage taken.'
        : 'More throws a shoulder against the jammed painted door. Wood groans, latch holds. Nobody lands a hit.'
    );
    return {
      ...state,
      combat: {
        ...combat,
        doorBarricaded: false,
        shieldActive: false,
        round: combat.round + 1,
        turn: 'player',
        busy: false,
      },
    };
  }

  // Pick the first active attacker
  const attacker = live.find((e) => e.status === 'active') ?? live[0];
  const rawRoll = rollDie(state.rng, 4);
  state = { ...state, rng: rawRoll.rng };
  const dmg = attacker.offBalance ? Math.max(1, rawRoll.value - 1) : Math.min(attacker.damageMax, Math.max(attacker.damageMin, rawRoll.value));

  const enemies = combat.enemies.map((e) =>
    e.id === attacker.id ? { ...e, offBalance: false } : e
  );
  combat = { ...combat, enemies };

  state = recordRoll(state, {
    label: `${attacker.name} strikes back`,
    die: 'd4',
    rolls: [rawRoll.value],
    modifier: attacker.offBalance ? -1 : 0,
    modifierLabel: attacker.offBalance ? 'Off balance' : undefined,
    total: dmg,
    outcome: `−${dmg} Composure`,
  });

  if (state.composure === 0) {
    // Part 3: Hit again at 0 Composure -> Milo goes down, player runs a short scene as Aoife.
    combat = pushCombatLog(
      combat,
      'enemy',
      `${attacker.name} shoves you back against the bare wall. Already at 0 Composure, your legs fold. Aoife takes the doorway.`
    );
    return {
      ...state,
      combat: {
        ...combat,
        miloDowned: true,
        turn: 'nira_rescue',
        menu: 'nira_rescue',
        busy: false,
      },
    };
  }

  const nextComp = Math.max(0, state.composure - dmg);
  combat = pushCombatLog(
    combat,
    'enemy',
    `${attacker.name} clips your ribs with the heel of his baton (−${dmg} Composure).${attacker.offBalance ? ' Off balance, it lands sloppy.' : ''}`
  );

  state = {
    ...state,
    composure: nextComp,
    combat: { ...combat, round: combat.round + 1, turn: 'player', busy: false },
  };

  if (nextComp === 0) {
    state = triggerScarRoll(state, `${attacker.name}’s blow`).state;
  }

  return state;
}

export function resolveAoifeRescueChoice(input: GameState, choiceId: string): GameState {
  if (!input.combat) return input;
  const def = AOIFE_RESCUE_CHOICES.find((c) => c.id === choiceId);
  if (!def) return input;

  let state = applyEffects(input, {
    trust: { nira: def.trustDelta },
    traits: { law: def.lawDelta },
    debt: def.debtDelta,
  });

  state = {
    ...state,
    combat: pushCombatLog(state.combat!, 'nira', def.detail),
  };
  return finishCombat(state, def.outcome);
}

export function resolveMenuCompanionOrder(
  input: GameState,
  companionId: CompanionId,
  orderId: string
): GameState {
  if (!input.combat || input.screen !== 'COMBAT') return input;
  const res = evaluateCompanionOrder(input, companionId, orderId);
  let state = res.state;
  let combat = state.combat!;
  const enemies = combat.enemies.map((e) => ({ ...e }));

  let firstFallNow = false;
  const lead = enemies.find((e) => e.status === 'active' || e.status === 'shaken');
  if (res.feedback.obeyed && lead) {
    if (res.nerveDrop > 0) lead.nerve = Math.max(0, lead.nerve - res.nerveDrop);
    if (res.enemyDamage > 0) {
      lead.hp = Math.max(0, lead.hp - res.enemyDamage);
      if (lead.hp === 0) {
        lead.status = 'defeated';
        if (!combat.firstFallHappened) {
          firstFallNow = true;
          combat = { ...combat, firstFallHappened: true };
        }
      }
    }
  }

  combat = pushCombatLog(
    {
      ...combat,
      enemies,
      shieldActive: combat.shieldActive || res.shieldGranted,
      lastCompanionFeedback: res.feedback,
    },
    'companion',
    res.feedback.obeyed
      ? `${res.feedback.companionName}: ${res.feedback.reason}`
      : `${res.feedback.companionName} REFUSED (${res.feedback.orderLabel}): ${res.feedback.reason}`
  );

  state = { ...state, combat };
  state = runNerveChecks(state, firstFallNow);
  return state;
}

