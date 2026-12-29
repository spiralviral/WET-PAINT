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

export function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export function getPocketSlotsUsed(pockets: PocketItem[]): number {
  return pockets.reduce((sum, item) => sum + item.slots, 0);
}

export function getEffectiveSkill(state: GameState, key: SkillKey): number {
  return state.skills[key] + (state.skillPenalties[key] ?? 0);
}

export function getReputationMod(state: GameState): number {
  const scarWary = state.scars.some((s) => s.waryStrangers) ? -1 : 0;
  const lawGood = state.traits.law >= 2 || state.traits.good >= 2 ? 1 : state.traits.law <= -2 ? -1 : 0;
  return clamp(scarWary + lawGood, -1, 1);
}

export function recordRoll(
  state: GameState,
  entry: Omit<RollLogEntry, 'id' | 'atScene'>
): GameState {
  const full: RollLogEntry = {
    ...entry,
    id: state.nextRollId,
    atScene: state.combat ? `Fight · Round ${state.combat.round}` : state.location,
  };
  return {
    ...state,
    latestRoll: full,
    rollLog: [full, ...state.rollLog].slice(0, 40),
    nextRollId: state.nextRollId + 1,
  };
}

export function pushCombatLog(
  combat: CombatState,
  actor: CombatLogEntry['actor'],
  text: string,
  meta?: string
): CombatState {
  return {
    ...combat,
    log: [{ id: combat.nextEntryId, actor, text, meta }, ...combat.log],
    nextEntryId: combat.nextEntryId + 1,
  };
}

function rollVariations(rngInput: GameState['rng']): { variations: Pick<SeedVariations, 'zoyaParty' | 'policeRoute' | 'receiptDrink' | 'receiptPartner'>; rng: GameState['rng'] } {
  const p1 = pickOne(rngInput, SEED_POOLS.zoyaParty);
  const p2 = pickOne(p1.rng, SEED_POOLS.policeRoute);
  const p3 = pickOne(p2.rng, SEED_POOLS.receiptDrink);
  const p4 = pickOne(p3.rng, SEED_POOLS.receiptPartner);
  return {
    variations: {
      zoyaParty: p1.value,
      policeRoute: p2.value,
      receiptDrink: p3.value,
      receiptPartner: p4.value,
    },
    rng: p4.rng,
  };
}

export function createNewGame(
  seedString: string,
  partyMode: PartyMode = 'two',
  initialParty?: string[],
  replayMode: ReplayModeId = 'standard',
  forcedSecondDraftLie?: LastRunMeta['lieId']
): GameState {
  const effectiveSeed =
    replayMode === 'todays_rain' ? getTodaysRainSeed() : seedString;
  const baseRng = createRngState(effectiveSeed);
  const { variations: chapterOneVariations, rng } = rollVariations(baseRng);
  const variations: SeedVariations = { ...chapterOneVariations, ...deriveChapterVariations(effectiveSeed) };
  const startNode = OPENING_NODES.ch1_flat;
  const defaultParty =
    initialParty && initialParty.length > 0
      ? initialParty
      : partyMode === 'three'
        ? ['kale', 'philo', 'latch']
        : ['kale', 'philo'];

  let secondDraftLie: LastRunMeta['lieId'] | null = null;
  let extraDebt = 0;
  let extraWitnesses = 0;
  let extraSelf = 0;
  let extraHonesty = 0;
  let extraLaw = 0;
  let extraAoife = 0;
  let startReaction: GameState['lastReaction'] = null;

  if (replayMode === 'second_draft') {
    const lastMeta = loadLastRunMeta();
    const liePool: LastRunMeta['lieId'][] = ['room19', 'brother', 'sober', 'mural', 'disappear'];
    secondDraftLie =
      forcedSecondDraftLie ?? lastMeta?.lieId ?? liePool[rng.seedHash % liePool.length];
    const copy = SECOND_DRAFT_LIE_COPY[secondDraftLie];
    if (secondDraftLie === 'room19') { extraDebt += 1; extraWitnesses += 1; }
    else if (secondDraftLie === 'brother') { extraDebt += 1; extraSelf -= 1; }
    else if (secondDraftLie === 'sober') { extraSelf += 1; }
    else if (secondDraftLie === 'mural') { extraWitnesses += 1; extraLaw -= 1; }
    else if (secondDraftLie === 'disappear') { extraAoife += 1; extraDebt += 1; }
    startReaction = {
      title: `Second Draft — ${copy.title}`,
      text: 'One lie from your last ending is already true before you open your eyes.',
      effectLine: copy.effect,
    };
  } else if (replayMode === 'plain_speech') {
    extraHonesty += 1;
    startReaction = {
      title: 'Plain Speech active',
      text: 'You never choose a lie, bluff, or false gossip. The city will offer easy shortcuts instead.',
      effectLine: 'Honesty +1 · Lies, bluffs & false rumours locked.',
    };
  } else if (replayMode === 'dry_month') {
    extraSelf += 1;
    startReaction = {
      title: 'Dry Month active',
      text: 'Turn down every night and walk the sober route through. Every essential clue remains reachable.',
      effectLine: 'Self +1 · Substances & night choices locked.',
    };
  } else if (replayMode === 'todays_rain') {
    startReaction = {
      title: `Today’s Rain — ${effectiveSeed}`,
      text: 'Shared daily seed locked. Compare your ending, witnesses, scars, and Debt with a friend.',
      effectLine: `Daily seed: ${effectiveSeed}`,
    };
  }

  return {
    version: GAME_VERSION,
    screen: 'STORY',
    seed: rng.seedString,
    rng,
    chapter: 1,
    chapterTitle: 'Room 19',
    day: 1,
    timeOfDay: startNode.timeOfDay,
    clockLabel: startNode.clockLabel,
    location: startNode.location,
    variations,
    proceduralDirector: createProceduralDirectorState(),
    traits: {
      law: extraLaw,
      good: 0,
      honesty: extraHonesty,
      mercy: 0,
      greed: 0,
      self: extraSelf,
    },
    skills: { ...PROTAGONIST.skills },
    skillPenalties: {},
    composure: PROTAGONIST.maxComposure,
    maxComposure: PROTAGONIST.maxComposure,
    debt: extraDebt,
    witnesses: STARTING_WITNESSES + extraWitnesses,
    trust: {
      ...PROTAGONIST.initialTrust,
      nira: clamp(PROTAGONIST.initialTrust.nira + extraAoife, TRUST_MIN, TRUST_MAX),
    },
    party: defaultParty,
    partyMode,
    companionStatus: {
      nira: 'active',
      kale: 'active',
      philo: 'active',
      latch: 'active',
      asha: 'active',
      biscuit: 'active',
    },
    companionWarned: {
      nira: false,
      kale: false,
      philo: false,
      latch: false,
      asha: false,
      biscuit: false,
    },
    liesCountToPhilo: 0,
    liesCountToMina: 0,
    pendingWarning: null,
    recentComments: [],
    objectionNote: null,
    majorChoicesMade: 0,
    visitedLocationsToday: [],
    cityMovesLog: [],
    cityDaySlotsUsed: 0,
    lastNightReport: null,
    relicCharges: { ...DEFAULT_RELIC_CHARGES },
    relicLog: [],
    canvasLog: [],
    rumourCounts: {},
    rumourTrueFlags: {},
    rumourConfessed: {},
    rumourLog: [],
    thirtiethClues: { school_photo: false, flood_mark: false, childhood_name: false },
    replayMode,
    secondDraftLie,
    nightsTaken: [],
    flags: {
      anu_called: false,
      room_photos: false,
      ledger_page: false,
      proof_order: false,
      register: 'missing',
      room_confessed: false,
      brother_confessed: false,
      drink_confessed: false,
      mural_confessed: false,
      disappear_confessed: false,
      flat_receipt_found: false,
      flat_nails_checked: false,
      flat_message_seen: false,
      room_mud_seen: false,
      room_ledger_seen: false,
      room_stamp_seen: false,
      shirt_used_on_body: false,
      zoya_night_taken: false,
      ...(secondDraftLie ? { second_draft_lie: secondDraftLie } : {}),
    },
    pockets: [...STARTING_LIES, ...STARTING_BURDENS],
    maxPockets: MAX_POCKETS,
    scars: [],
    currentNodeId: startNode.id,
    seenLineCount: 1,
    inspectedChoiceIds: [],
    lastReaction: startReaction,
    combat: null,
    rollLog: [],
    latestRoll: null,
    nextRollId: 1,
    summaryNote: '',
    playSteps: 0,
  };
}

export function triggerScarRoll(input: GameState, reason: string): { state: GameState; scarName: string; roll: number } {
  let state = input;
  const d = rollDie(state.rng, 6);
  state = { ...state, rng: d.rng };
  const template = SCAR_TABLE[d.value];
  const nextSkills = { ...state.skills };
  const nextPenalties = { ...state.skillPenalties };
  const nextTraits = { ...state.traits };
  let nextMaxComposure = state.maxComposure;

  if (template.handsDeltaPermanent) nextSkills.hands += template.handsDeltaPermanent;
  if (template.eyeDeltaPermanent) nextSkills.eye += template.eyeDeltaPermanent;
  if (template.selfDeltaPermanent) nextTraits.self = clamp(nextTraits.self + template.selfDeltaPermanent, TRAIT_MIN, TRAIT_MAX);
  if (template.composureMaxDelta) nextMaxComposure += template.composureMaxDelta;
  if (template.handsDeltaNow) nextPenalties.hands = (nextPenalties.hands ?? 0) + template.handsDeltaNow;
  if (template.legsDeltaChapter) nextPenalties.legs = (nextPenalties.legs ?? 0) + template.legsDeltaChapter;

  state = {
    ...state,
    composure: 0,
    maxComposure: nextMaxComposure,
    skills: nextSkills,
    skillPenalties: nextPenalties,
    traits: nextTraits,
    scars: [...state.scars, { ...template }],
  };

  state = recordRoll(state, {
    label: `Scar roll (${reason})`,
    die: 'd6',
    rolls: [d.value],
    total: d.value,
    outcome: `${template.name}: ${template.costNow}`,
  });

  if (state.combat) {
    state = {
      ...state,
      combat: pushCombatLog(
        state.combat,
        'system',
        `Composure hit 0 — Scar rolled (${d.value}): ${template.name}. ${template.costNow} Leaves: ${template.leaves}`
      ),
    };
  }

  return { state, scarName: template.name, roll: d.value };
}

export function addPocketItem(input: GameState, item: PocketItem): GameState {
  if (input.pockets.some((p) => p.id === item.id)) {
    return input;
  }
  const usedBefore = getPocketSlotsUsed(input.pockets);
  let state: GameState = {
    ...input,
    pockets: [...input.pockets, item],
  };
  const usedAfter = usedBefore + item.slots;
  if (usedAfter >= state.maxPockets && state.composure > 0) {
    const scar = triggerScarRoll(state, 'all 10 pockets full');
    state = scar.state;
  }
  return state;
}

export function removePocketItem(input: GameState, itemId: string): GameState {
  const target = input.pockets.find((p) => p.id === itemId);
  if (!target || !target.droppable) return input;
  return {
    ...input,
    pockets: input.pockets.filter((p) => p.id !== itemId),
    lastReaction: {
      title: `Dropped: ${target.name}`,
      text: 'You left it on the floorboards to keep one pocket clear.',
    },
  };
}

export function applyEffects(input: GameState, effects?: ChoiceEffect): GameState {
  if (!effects) return input;
  let state = input;

  if (effects.traits) {
    const nextTraits = { ...state.traits };
    (Object.keys(effects.traits) as TraitKey[]).forEach((k) => {
      const delta = effects.traits?.[k];
      if (typeof delta === 'number') {
        nextTraits[k] = clamp(nextTraits[k] + delta, TRAIT_MIN, TRAIT_MAX);
      }
    });
    state = { ...state, traits: nextTraits };
  }

  if (effects.trust) {
    (Object.keys(effects.trust) as (keyof TrustMap)[]).forEach((k) => {
      const delta = effects.trust?.[k];
      if (typeof delta === 'number' && delta !== 0) {
        state = applySingleTrustDelta(state, k as CompanionId, delta, 'Recent choice');
      }
    });
  }

  // Story.md: lie twice to Mina and she shuts the door (warning first!)
  if ((effects.traits?.honesty ?? 0) < 0 && state.party.includes('philo')) {
    const nextLies = state.liesCountToMina + 1;
    state = { ...state, liesCountToMina: nextLies };
    if (nextLies >= 2) {
      state = triggerWarningOrConsequence(
        state,
        'philo',
        'You lied twice around Aunty Mina Alvarez. She warns that her licensed-room door is shutting.'
      );
    }
  }

  if (typeof effects.debt === 'number' && effects.debt !== 0) {
    const oldDebt = state.debt;
    const newDebt = Math.max(0, oldDebt + effects.debt);
    state = { ...state, debt: newDebt };
    const oldBurdens = Math.floor(oldDebt / DEBT_PER_BURDEN);
    const newBurdens = Math.floor(newDebt / DEBT_PER_BURDEN);
    if (newBurdens > oldBurdens) {
      for (let i = oldBurdens + 1; i <= newBurdens; i++) {
        state = addPocketItem(state, debtBurdenItem(i));
      }
    } else if (newBurdens < oldBurdens) {
      for (let i = oldBurdens; i > newBurdens; i--) {
        state = {
          ...state,
          pockets: state.pockets.filter((p) => p.id !== `burden_debt_${i}`),
        };
      }
    }
  }

  if (typeof effects.witnesses === 'number') {
    state = { ...state, witnesses: Math.max(0, state.witnesses + effects.witnesses) };
  }

  if (typeof effects.composure === 'number') {
    const nextComp = clamp(state.composure + effects.composure, 0, state.maxComposure);
    const droppedToZero = state.composure > 0 && nextComp === 0;
    state = { ...state, composure: nextComp };
    if (droppedToZero) {
      state = triggerScarRoll(state, 'Composure broken').state;
    }
  }

  if (effects.flags) {
    const nextFlags = { ...state.flags };
    for (const [key, value] of Object.entries(effects.flags)) {
      if (value !== undefined) {
        nextFlags[key] = value;
      }
    }
    state = { ...state, flags: nextFlags };
  }

  if (effects.removeItemId) {
    state = {
      ...state,
      pockets: state.pockets.filter((p) => p.id !== effects.removeItemId),
    };
  }

  if (effects.addItem) {
    state = addPocketItem(state, effects.addItem);
  }

  return state;
}

