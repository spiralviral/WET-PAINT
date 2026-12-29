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

import { clamp, recordRoll, pushCombatLog, applyEffects, removePocketItem, triggerScarRoll, getEffectiveSkill, getPocketSlotsUsed } from './engineCore';
import { activeEnemies, finishCombat, runNerveChecks } from './engineCombatShared';

export function resolveBargain(input: GameState, accept: boolean): GameState {
  if (!input.combat || !input.combat.bargainOffer) return input;
  let state = input;
  if (accept) {
    state = applyEffects(state, { traits: { law: -1 }, debt: 1 });
    if (!state.combat) return state;
    state = {
      ...state,
      combat: {
        ...pushCombatLog(
          state.combat,
          'milo',
          'You take the crooked truce. Both hands out in the open, walking backward into the rain.'
        ),
        bargainOffer: null,
      },
    };
    return finishCombat(state, 'bargained');
  }
  return {
    ...state,
    combat: {
      ...pushCombatLog(input.combat, 'milo', 'You shake your head and refuse the bargain.'),
      bargainOffer: null,
    },
  };
}

export function resolvePlayerStrike(input: GameState, enemyId: 'more' | 'jadhav'): GameState {
  if (!input.combat) return input;
  let state: GameState = { ...input, playSteps: input.playSteps + 1 };
  let combat = state.combat!;
  const enemies = combat.enemies.map((e) => ({ ...e }));
  const target = enemies.find((e) => e.id === enemyId);
  if (!target || (target.status !== 'active' && target.status !== 'shaken')) return state;

  // Story bible: Strike blows always land and roll damage; striking police gives Law −2.
  const dmgDie = rollDie(state.rng, 4);
  state = { ...state, rng: dmgDie.rng };
  const hands = Math.max(0, getEffectiveSkill(state, 'hands'));
  const dmg = Math.max(1, dmgDie.value + hands);

  state = applyEffects(state, { traits: { law: -2 } });
  target.hp = Math.max(0, target.hp - dmg);
  target.offBalance = true;

  let firstFallNow = false;
  if (target.hp === 0) {
    target.status = 'defeated';
    if (!combat.firstFallHappened) {
      firstFallNow = true;
      combat = { ...combat, firstFallHappened: true };
    }
  }

  state = recordRoll(state, {
    label: `Strike ${target.name}`,
    die: 'd4',
    rolls: [dmgDie.value],
    modifier: hands,
    modifierLabel: 'Hands',
    total: dmg,
    outcome: target.hp === 0 ? `Down (${dmg} dmg)` : `${dmg} dmg · Law −2`,
  });

  combat = pushCombatLog(
    combat,
    'milo',
    `You swing hard at ${target.name} for ${dmg} damage.${target.hp === 0 ? ` ${target.name} drops onto the boards.` : ''} (Law −2)`
  );

  state = {
    ...state,
    combat: { ...combat, enemies, menu: 'root', turn: 'nira', busy: true },
  };

  if (activeEnemies(state.combat!).length === 0) {
    return finishCombat(state, 'fought_through');
  }

  state = runNerveChecks(state, firstFallNow);
  if (state.screen !== 'COMBAT') return state;
  return { ...state, combat: { ...state.combat!, turn: 'nira', busy: true } };
}

export function resolvePlayerTalk(input: GameState, talkId: string): GameState {
  if (!input.combat) return input;
  const opt = TALK_OPTIONS.find((t) => t.id === talkId);
  if (!opt) return input;

  let state: GameState = { ...input, playSteps: input.playSteps + 1 };
  let combat = state.combat!;
  const enemies = combat.enemies.map((e) => ({ ...e }));

  const d = rollDie(state.rng, 20);
  state = { ...state, rng: d.rng };

  const mouth = getEffectiveSkill(state, 'mouth');
  let situational = 0;
  if (talkId === 'talk_stamp' && (state.flags.room_stamp_seen || state.flags.room_photos)) situational += 2;
  if (combat.enemies.some((e) => e.weaknessRevealed)) situational += 2;
  if (combat.mood.mood === 'Kind' || combat.mood.mood === 'Helpful') situational += 1;

  const mod = mouth + situational;
  const total = d.value + mod;
  const success = total >= opt.baseTarget;

  state = recordRoll(state, {
    label: `Talk: ${opt.label}`,
    die: 'd20',
    rolls: [d.value],
    modifier: mod,
    modifierLabel: situational > 0 ? `Mouth +${mouth} / Situational +${situational}` : 'Mouth',
    target: opt.baseTarget,
    total,
    outcome: success ? 'Success' : 'Failed',
  });

  if (success) {
    let firstFallNow = false;
    enemies.forEach((e) => {
      if (e.status === 'active' || e.status === 'shaken') {
        e.nerve = Math.max(0, e.nerve - 3);
        if (e.nerve === 0) {
          e.status = 'stood_down';
          if (!combat.firstFallHappened) {
            firstFallNow = true;
            combat = { ...combat, firstFallHappened: true };
          }
        }
      }
    });
    combat = pushCombatLog(
      combat,
      'milo',
      `${opt.detail} (${total} vs ${opt.baseTarget}) — Both Civic Wardens lose nerve.`
    );
    state = { ...state, combat: { ...combat, enemies, menu: 'root', turn: 'nira', busy: true } };
    state = runNerveChecks(state, firstFallNow);
    if (state.screen !== 'COMBAT') return state;
    return { ...state, combat: { ...state.combat!, turn: 'nira', busy: true } };
  }

  combat = pushCombatLog(
    combat,
    'milo',
    `You try to talk past them (${total} vs ${opt.baseTarget}). More talks right over you.`
  );
  return {
    ...state,
    combat: { ...combat, menu: 'root', turn: 'nira', busy: true },
  };
}

export function resolvePlayerLook(input: GameState, enemyId: 'more' | 'jadhav'): GameState {
  if (!input.combat) return input;
  let state: GameState = { ...input, playSteps: input.playSteps + 1 };
  let combat = state.combat!;
  const enemies = combat.enemies.map((e) => ({ ...e }));
  const target = enemies.find((e) => e.id === enemyId);
  if (!target) return state;

  const d = rollDie(state.rng, 20);
  state = { ...state, rng: d.rng };
  const eye = getEffectiveSkill(state, 'eye');
  const total = d.value + eye;
  const success = total >= DIFFICULTY.easy;

  state = recordRoll(state, {
    label: `Look at ${target.name}`,
    die: 'd20',
    rolls: [d.value],
    modifier: eye,
    modifierLabel: 'Eye',
    target: DIFFICULTY.easy,
    total,
    outcome: success ? 'Weakness revealed' : 'Missed detail',
  });

  if (success) {
    target.weaknessRevealed = true;
    target.nerve = Math.max(0, target.nerve - 1);
    combat = pushCombatLog(
      combat,
      'milo',
      `You read ${target.name} (${total} vs ${DIFFICULTY.easy}): ${target.weaknessText}`
    );
  } else {
    combat = pushCombatLog(
      combat,
      'milo',
      `Your eyes sting from the primer fumes (${total} vs ${DIFFICULTY.easy}). Nothing clear jumps out.`
    );
  }

  state = { ...state, combat: { ...combat, enemies, menu: 'root', turn: 'nira', busy: true } };
  state = runNerveChecks(state, false);
  if (state.screen !== 'COMBAT') return state;
  return { ...state, combat: { ...state.combat!, turn: 'nira', busy: true } };
}

export function resolveSceneTrick(input: GameState, trickId: string): GameState {
  if (!input.combat) return input;
  const trick = SCENE_TRICKS.find((t) => t.id === trickId);
  if (!trick || input.combat.usedSceneTricks.includes(trickId)) return input;

  let state: GameState = { ...input, playSteps: input.playSteps + 1 };
  let combat = state.combat!;
  const enemies = combat.enemies.map((e) => ({ ...e }));

  if (trickId === 'wet_floor') {
    const lead = enemies.find((e) => e.status === 'active' || e.status === 'shaken');
    if (lead) {
      lead.offBalance = true;
      lead.nerve = Math.max(0, lead.nerve - 2);
    }
    combat = pushCombatLog(
      combat,
      'scene',
      'No roll needed: You kick the rain bucket across the sill. Water and turpentine flood the doorway; the lead Civic Warden slips off balance.'
    );
  } else if (trickId === 'door_latch') {
    combat = {
      ...combat,
      doorBarricaded: true,
    };
    combat = pushCombatLog(
      combat,
      'scene',
      'No roll needed: You shove the swollen door frame until the iron latch jams crooked. They cannot swing cleanly this round.'
    );
  } else if (trickId === 'wake_neighbours') {
    combat = {
      ...combat,
      neighboursAlerted: true,
    };
    enemies.forEach((e) => {
      if (e.status === 'active' || e.status === 'shaken') {
        e.nerve = Math.max(0, e.nerve - 2);
      }
    });
    combat = pushCombatLog(
      combat,
      'scene',
      'No roll needed: You rattle the iron pipe and shout up the shaft. Doors crack open two floors up. Neither Civic Warden wants witnesses.'
    );
  }

  combat = {
    ...combat,
    enemies,
    usedSceneTricks: [...combat.usedSceneTricks, trickId],
    menu: 'root',
    turn: 'nira',
    busy: true,
  };

  state = { ...state, combat };
  state = runNerveChecks(state, false);
  if (state.screen !== 'COMBAT') return state;
  return { ...state, combat: { ...state.combat!, turn: 'nira', busy: true } };
}

export function resolveUsePocketItem(input: GameState, itemId: string): GameState {
  if (!input.combat || input.combat.usedItems.includes(itemId)) return input;
  const item = input.pockets.find((p) => p.id === itemId);
  if (!item) return input;

  let state: GameState = { ...input, playSteps: input.playSteps + 1 };
  let combat = state.combat!;
  const enemies = combat.enemies.map((e) => ({ ...e }));

  if (item.id === 'item_room_photos') {
    enemies.forEach((e) => {
      if (e.status === 'active' || e.status === 'shaken') e.nerve = Math.max(0, e.nerve - 2);
    });
    combat = pushCombatLog(
      combat,
      'milo',
      'You shove the phone screen into the doorway light. Ndlovu’s wet stamp sits clear as daylight. (−2 nerve to both)'
    );
  } else if (item.id === 'item_ledger_page') {
    const more = enemies.find((e) => e.id === 'more');
    if (more && (more.status === 'active' || more.status === 'shaken')) {
      more.nerve = Math.max(0, more.nerve - 2);
      more.weaknessRevealed = true;
    }
    combat = pushCombatLog(
      combat,
      'milo',
      'You flash a corner of the red-ink ledger page. More goes stiff around the jaw. (−2 nerve to More)'
    );
  } else if (item.id === 'item_bar_receipt') {
    state = {
      ...state,
      composure: clamp(state.composure + 2, 0, state.maxComposure),
    };
    combat = pushCombatLog(
      combat,
      'milo',
      `You tap The Lattice Room receipt against your knuckles: ${state.variations.receiptDrink}, ${state.variations.receiptPartner}. You prove you were across town until late. (+2 Composure)`
    );
  }

  combat = {
    ...combat,
    enemies,
    usedItems: [...combat.usedItems, itemId],
    menu: 'root',
    turn: 'nira',
    busy: true,
  };

  state = { ...state, combat };
  state = runNerveChecks(state, false);
  if (state.screen !== 'COMBAT') return state;
  return { ...state, combat: { ...state.combat!, turn: 'nira', busy: true } };
}

export function resolvePlayerRun(input: GameState): GameState {
  if (!input.combat) return input;
  let state: GameState = { ...input, playSteps: input.playSteps + 1 };
  let combat = state.combat!;

  const d = rollDie(state.rng, 20);
  state = { ...state, rng: d.rng };
  const legs = getEffectiveSkill(state, 'legs');
  let bonus = 0;
  if (combat.usedSceneTricks.includes('wet_floor')) bonus += 2;
  if (combat.doorBarricaded) bonus += 2;
  if (combat.enemies.some((e) => e.weaknessRevealed)) bonus += 1;

  const routePenalty = combat.route === 'both' ? 1 : 0;
  const target = DIFFICULTY.normal + routePenalty;
  const total = d.value + legs + bonus;
  const escaped = total >= target;

  state = recordRoll(state, {
    label: 'Run past doorway',
    die: 'd20',
    rolls: [d.value],
    modifier: legs + bonus,
    modifierLabel: bonus > 0 ? `Legs +${legs} / Scene +${bonus}` : 'Legs',
    target,
    total,
    outcome: escaped ? 'Escaped' : 'Cut off',
  });

  if (escaped) {
    combat = pushCombatLog(
      combat,
      'milo',
      `You break past the wet sill and catch the iron rail (${total} vs ${target}). Aoife follows a pace behind.`
    );
    return finishCombat({ ...state, combat }, 'escaped');
  }

  combat = pushCombatLog(
    combat,
    'milo',
    `You lunge for the landing (${total} vs ${target}) and slip against the damp threshold. They block the stair.`
  );
  return {
    ...state,
    combat: { ...combat, menu: 'root', turn: 'nira', busy: true },
  };
}

/** Computer-controlled companion turn: Aoife Mensah acts automatically. */
