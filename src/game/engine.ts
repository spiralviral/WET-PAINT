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

function clamp(n: number, min: number, max: number): number {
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

function recordRoll(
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

function pushCombatLog(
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

export function activeEnemies(combat: CombatState): EnemyState[] {
  return combat.enemies.filter((e) => e.status === 'active' || e.status === 'shaken');
}

function finishCombat(state: GameState, outcome: CombatOutcome): GameState {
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

function runNerveChecks(input: GameState, firstFallTriggeredNow: boolean): GameState {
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
