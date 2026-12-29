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

import { clamp, recordRoll, pushCombatLog, applyEffects, addPocketItem, removePocketItem, triggerScarRoll, getReputationMod, getEffectiveSkill } from './engineCore';

export function startPoliceEncounter(input: GameState): GameState {
  let state = input;
  const repMod = getReputationMod(state);
  const moodD = roll2d6(state.rng);
  state = { ...state, rng: moodD.rng };
  const moodTotal = moodD.total + repMod;
  const moodInfo = moodFromTotal(moodTotal);

  const route = state.variations.policeRoute;
  const enemies = POLICE_ENEMIES();

  const initialLog: CombatLogEntry[] = [
    {
      id: 2,
      actor: 'scene',
      text: `${routeDescription(route)} Two uniforms crowd the threshold of 19 Orison Quay.`,
    },
    {
      id: 1,
      actor: 'system',
      text: `Mood roll (2d6${repMod === 0 ? '' : repMod > 0 ? ` +${repMod}` : ` ${repMod}`}): ${moodTotal} — ${moodInfo.mood}. ${moodInfo.summary}`,
    },
  ];

  // Mood alters initial enemy nerve subtly (Part 3: strangers react to mood)
  const moodNerveMod = moodInfo.mood === 'Hostile' ? 1 : moodInfo.mood === 'Kind' ? -1 : moodInfo.mood === 'Helpful' ? -2 : 0;
  const guardFacePrimed = Boolean(state.flags.guard_face_shown);
  const totalNerveMod = moodNerveMod - (guardFacePrimed ? 2 : 0);
  const adjustedEnemies = enemies.map((e) => ({
    ...e,
    nerve: clamp(e.nerve + totalNerveMod, 1, e.maxNerve + 1),
    offBalance: guardFacePrimed ? true : e.offBalance,
  }));
  if (guardFacePrimed) {
    state = { ...state, flags: { ...state.flags, guard_face_shown: false } };
    initialLog.unshift({
      id: 3,
      actor: 'scene',
      text: 'The painted face lingers behind your eyes — both Civic Wardens hesitate before crossing the sill (−2 nerve, off balance).',
    });
  }

  const combat: CombatState = {
    encounterId: 'ch1_police_fight',
    round: 1,
    turn: 'player',
    menu: 'root',
    mood: {
      rolls: moodD.rolls,
      reputationMod: repMod,
      total: moodTotal,
      mood: moodInfo.mood,
      summary: moodInfo.summary,
    },
    route,
    enemies: adjustedEnemies,
    usedSceneTricks: [],
    usedItems: [],
    doorBarricaded: false,
    neighboursAlerted: false,
    firstFallHappened: false,
    miloDowned: false,
    outcome: null,
    outcomeSummary: '',
    log: initialLog,
    busy: false,
    nextEntryId: guardFacePrimed ? 4 : 3,
    lastCompanionFeedback: null,
    shieldActive: false,
    bargainOffer: null,
  };

  state = recordRoll(state, {
    label: 'Police mood check',
    die: '2d6',
    rolls: [...moodD.rolls],
    modifier: repMod,
    modifierLabel: 'Reputation',
    total: moodTotal,
    outcome: moodInfo.mood,
  });

  return {
    ...state,
    screen: 'COMBAT',
    location: '19 Orison Quay · Doorway',
    clockLabel: '7:48 AM',
    combat,
    playSteps: state.playSteps + 1,
  };
}

export function applyStoryChoice(input: GameState, choice: StoryChoice): GameState {
  let state: GameState = { ...input, playSteps: input.playSteps + 1 };

  if (choice.isInspect) {
    if (state.inspectedChoiceIds.includes(choice.id)) return state;
    state = {
      ...state,
      inspectedChoiceIds: [...state.inspectedChoiceIds, choice.id],
    };
    if (choice.effects) {
      state = applyEffects(state, choice.effects);
    }
    if (choice.setFlagOnInspect) {
      state = {
        ...state,
        flags: { ...state.flags, [choice.setFlagOnInspect]: true },
      };
    }
    if (choice.id === 'zoya_tell_nira_plain') {
      state = rechargeRelic(state, 'solvent_swab', 'Told Aoife the plain fact about Lena Haddad');
    }
    if (choice.id === 'kale_give_ledger') {
      state = rechargeRelic(state, 'kabir_pencil', 'Returned the torn ledger page to Inspector Diallo');
    }
    if (choice.addItemOnInspect) {
      state = addPocketItem(state, choice.addItemOnInspect);
    }

    let detail = choice.inspectText ?? '';
    if (choice.id === 'inspect_receipt') {
      detail = `${detail} Total line: ${state.variations.receiptDrink}. Signed below by ${state.variations.receiptPartner}.`;
    }

    return {
      ...state,
      recentComments: choice.effects ? buildChoiceComments(state, choice.effects) : state.recentComments,
      lastReaction: {
        title: choice.label,
        text: detail,
        effectLine: choice.effectSummary,
      },
    };
  }

  state = applyEffects(state, choice.effects);

  // Special Chapter 1–5 night substances strictly following story.md
  if (choice.id === 'zoya_take_drug') {
    state = takeNightSubstance(state, 'cocaine');
  } else if (choice.id === 'ch2_take_mushrooms') {
    state = takeNightSubstance(state, 'mushrooms');
  } else if (choice.id === 'ch3_take_mdma') {
    state = takeNightSubstance(state, 'mdma');
  } else if (choice.id === 'ch4_take_lsd') {
    state = takeNightSubstance(state, 'lsd');
  } else if (choice.id === 'ch5_dmt_ink') {
    state = takeNightSubstance(state, 'dmt');
  }

  // Confessions (free red lie slot, undo magic, keep the hurt)
  if (choice.id === 'confess_room19_yes') {
    state = confessLie(state, 'room19');
  } else if (choice.id === 'confess_brother_yes') {
    state = confessLie(state, 'brother');
  } else if (choice.id === 'confess_drink_yes') {
    state = confessLie(state, 'sober');
  } else if (choice.id === 'confess_mural_yes') {
    state = confessLie(state, 'mural');
  } else if (choice.id === 'confess_disappear_yes') {
    state = confessLie(state, 'disappear');
  } else if (choice.id === 'confess_all_kept_here') {
    const ids: Array<'room19' | 'brother' | 'sober' | 'mural' | 'disappear'> = [
      'room19',
      'brother',
      'sober',
      'mural',
      'disappear',
    ];
    for (const lid of ids) {
      state = confessLie(state, lid);
    }
  }

  // Dr. Noor Oliveira's clinic clears hangover and comedown burdens
  if (choice.id === 'ch3_clinic_honest') {
    state = {
      ...state,
      skillPenalties: {},
      pockets: state.pockets.filter(
        (p) => p.id !== 'burden_hangover' && !p.id.startsWith('burden_comedown_')
      ),
    };
  }

  // Recruitment helpers
  if (choice.id === 'recruit_both') {
    state = {
      ...state,
      party: Array.from(new Set(['philo', 'kale', ...(state.partyMode === 'three' ? state.party.filter((id) => id !== 'philo' && id !== 'kale').slice(0, 1) : [])])),
    };
  } else if (choice.id === 'recruit_philo_only') {
    state = { ...state, party: ['philo'] };
  } else if (choice.id === 'recruit_kale_only') {
    state = { ...state, party: ['kale'] };
  } else if (choice.id === 'ch2_recruit_latch' && !state.party.includes('latch')) {
    state = { ...state, party: [...state.party, 'latch'] };
  }

  // Chapter transitions & day clock updates
  const chapterMeta: Record<string, { chapter: number; title: string; day: number }> = {
    start_chapter_2: { chapter: 2, title: 'He Looked Fine', day: 2 },
    start_chapter_3: { chapter: 3, title: 'Ninety Days', day: 3 },
    start_chapter_4: { chapter: 4, title: 'Underpainting', day: 4 },
    start_chapter_5: { chapter: 5, title: 'Roll Call', day: 5 },
  };
  if (choice.id in chapterMeta) {
    const cm = chapterMeta[choice.id];
    state = {
      ...state,
      chapter: cm.chapter,
      chapterTitle: cm.title,
      day: cm.day,
      cityDaySlotsUsed: 0,
      visitedLocationsToday: [],
    };
    if (state.partyMode === 'rotating') {
      const benchPool: CompanionId[] = ['kale', 'philo', 'latch', 'asha', 'biscuit'];
      for (const cid of benchPool) {
        if (!state.party.includes(cid)) {
          state = applySingleTrustDelta(state, cid, -1, 'Left behind between chapters');
        }
      }
    }
  }

  const comments = buildChoiceComments(state, choice.effects);

  const reaction = REACTION_COPY[choice.id];
  state = {
    ...state,
    recentComments: comments,
    majorChoicesMade: state.majorChoicesMade + 1,
    lastReaction: reaction
      ? { title: reaction.title, text: reaction.text, effectLine: choice.effectSummary }
      : state.lastReaction,
  };

  // Story.md: With three companions, one objects after each major choice (trust −1)
  if (
    choice.id !== 'finish_chapter_1' &&
    !choice.id.startsWith('lodger_ans_') &&
    !choice.id.startsWith('start_chapter_')
  ) {
    state = maybeApplyThreePartyObjection(state, choice.label);
  }

  if (choice.id === 'finish_chapter_1') {
    return {
      ...state,
      screen: 'SUMMARY',
      flags: { ...state.flags, ch1_complete: true },
      summaryNote: 'Chapter 1: Room 19 complete. All flags, seed variations, lies, and trust carried forward.',
    };
  }

  if (choice.id.startsWith('lodger_ans_')) {
    const endingKey = String(state.flags.selected_ending ?? 'broken_bell');
    return {
      ...state,
      screen: 'SUMMARY',
      flags: { ...state.flags, game_complete: true, ch1_complete: true },
      summaryNote: `Ending reached: ${endingKey.replace('_', ' ')}. Lodger answered on the seawall.`,
    };
  }

  if (choice.startCombat) {
    return startPoliceEncounter(state);
  }

  if (choice.nextNodeId && OPENING_NODES[choice.nextNodeId]) {
    const nextNode = OPENING_NODES[choice.nextNodeId];
    return {
      ...state,
      currentNodeId: nextNode.id,
      location: nextNode.location,
      timeOfDay: nextNode.timeOfDay,
      clockLabel: nextNode.clockLabel,
      seenLineCount: 1,
      inspectedChoiceIds: [],
    };
  }

  return state;
}

