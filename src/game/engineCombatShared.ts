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

import { recordRoll, pushCombatLog, triggerScarRoll } from './engineCore';

export function activeEnemies(combat: CombatState): EnemyState[] {
  return combat.enemies.filter((e) => e.status === 'active' || e.status === 'shaken');
}

export function finishCombat(state: GameState, outcome: CombatOutcome): GameState {
  const copy = OUTCOME_COPY[outcome];
  const combat = state.combat
    ? {
        ...pushCombatLog(state.combat, 'system', `${copy.headline}. ${copy.note}`),
        outcome,
        outcomeSummary: copy.caption,
        busy: false,
      }
    : null;

  if (state.flags.is_test_encounter) {
    return {
      ...state,
      screen: 'SUMMARY',
      lastOutcome: outcome,
      clockLabel: '8:05 AM',
      combat,
      summaryNote: copy.caption,
    };
  }

  const nextNode = OPENING_NODES.ch1_philos_bar;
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
    combat,
    flags: { ...state.flags, police_outcome: outcome },
    lastReaction: {
      title: copy.headline,
      text: copy.caption,
      effectLine: 'Chapter 1 continues: The Lattice Room',
    },
    summaryNote: copy.caption,
  };
}

export function runNerveChecks(input: GameState, firstFallTriggeredNow: boolean): GameState {
  let state = input;
  if (!state.combat) return state;

  let combat = state.combat;
  const enemies = combat.enemies.map((e) => ({ ...e }));

  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (e.status !== 'active' && e.status !== 'shaken') continue;

    // Immediate nerve break if reduced to 0 nerve
    if (e.nerve <= 0) {
      e.status = 'stood_down';
      combat = pushCombatLog(
        combat,
        'enemy',
        `${e.name} steps back and lowers the baton. “Not worth my pension. Leave it.”`
      );
      continue;
    }

    const needsFirstFall = firstFallTriggeredNow && !e.firstFallChecked;
    const needsHalf = e.hp <= Math.ceil(e.maxHp / 2) && !e.halfStrengthChecked;

    if (needsFirstFall || needsHalf) {
      const reason = needsHalf ? 'half strength' : 'first fall';
      if (needsFirstFall) e.firstFallChecked = true;
      if (needsHalf) e.halfStrengthChecked = true;

      const roll = roll2d6(state.rng);
      state = { ...state, rng: roll.rng };

      const target = e.nerve + 4;
      const held = roll.total <= target;
      const fledHard = roll.total >= target + 3;

      state = recordRoll(state, {
        label: `${e.name} nerve (${reason})`,
        die: '2d6',
        rolls: [...roll.rolls],
        target,
        total: roll.total,
        outcome: fledHard ? 'Flees' : held ? 'Holds' : 'Shaken / Bargains',
      });

      if (fledHard) {
        e.status = 'fled';
        combat = pushCombatLog(
          combat,
          'enemy',
          `${e.name} checks his nerve (${reason}, ${roll.total} vs ${target}) and bolts down the stairs.`
        );
      } else if (!held) {
        e.status = 'shaken';
        e.nerve = Math.max(0, e.nerve - 2);
        combat = pushCombatLog(
          combat,
          'enemy',
          `${e.name} checks his nerve (${reason}, ${roll.total} vs ${target}) — shaken. Wants out of this doorway.`
        );
        if (!combat.bargainOffer && e.hp > 0) {
          combat = {
            ...combat,
            bargainOffer: {
              active: true,
              enemyName: e.name,
              prompt: `${e.name} raises one palm. “Walk out the back right now and I didn’t see your face until noon.”`,
              costText: 'Ends the fight immediately. Law −1 · Debt +1.',
            },
          };
        }
      } else {
        combat = pushCombatLog(
          combat,
          'enemy',
          `${e.name} holds his nerve (${reason}, ${roll.total} vs ${target}).`
        );
      }
    }
  }

  state = {
    ...state,
    combat: { ...combat, enemies },
  };

  if (activeEnemies(state.combat!).length === 0) {
    const anyDefeated = state.combat!.enemies.some((e) => e.status === 'defeated');
    const anyFled = state.combat!.enemies.some((e) => e.status === 'fled');
    const outcome: CombatOutcome = anyDefeated ? 'fought_through' : anyFled ? 'enemies_fled' : 'talked_down';
    return finishCombat(state, outcome);
  }

  return state;
}

