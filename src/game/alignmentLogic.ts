import {
  COMEDOWN_BURDENS,
  COMPANION_CHOICE_COMMENTS,
  COMPANION_CONFRONT_LINES,
  COMPANION_WARNING_SCENES,
  FIVE_LIES,
  PARTY_MODE_META,
  RECRUITABLE_COMPANIONS,
} from '../data/alignmentAndJournal';
import { COMPANION_PROFILES, type CompanionId } from '../data/companions';
import { DIFFICULTY, TRAIT_MAX, TRAIT_MIN, TRUST_MAX, TRUST_MIN } from '../data/rules';
import type {
  ChoiceEffect,
  CompanionComment,
  GameState,
  PartyMode,
  RollLogEntry,
  TrustMap,
} from '../types/game';
import { addPocketItem, getEffectiveSkill } from './engine';
import { rechargeRelic } from './relicsLogic';
import { pickOne, rollDie } from './rng';

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function logRollLocal(state: GameState, entry: Omit<RollLogEntry, 'id' | 'atScene'>): GameState {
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

/**
 * Applies a trust change while enforcing story.md rules:
 * - In 'two' party mode, trust gains and losses for active party companions are doubled.
 * - NEVER jump straight to leaving/betraying without first firing a warning scene at Trust 1.
 */
export function applySingleTrustDelta(
  input: GameState,
  companionId: CompanionId,
  rawDelta: number,
  reason: string
): GameState {
  if (rawDelta === 0) return input;
  const inParty = input.party.includes(companionId);
  const multiplier = input.partyMode === 'two' && inParty && companionId !== 'nira' ? 2 : 1;
  const delta = rawDelta * multiplier;

  const oldVal = input.trust[companionId];
  const rawNext = clamp(oldVal + delta, TRUST_MIN, TRUST_MAX);
  const currentStatus = input.companionStatus[companionId] ?? 'active';
  const alreadyWarned = Boolean(input.companionWarned[companionId]);

  let finalVal = rawNext;
  let nextStatus = currentStatus;
  let nextWarned = alreadyWarned;
  let pendingWarning = input.pendingWarning;

  if (delta < 0 && currentStatus !== 'left' && currentStatus !== 'betrayed') {
    if (rawNext <= 1 && !alreadyWarned) {
      // Mandatory warning scene before anyone leaves or betrays!
      finalVal = 1;
      nextStatus = 'warned';
      nextWarned = true;
      const def = COMPANION_WARNING_SCENES[companionId];
      if (!pendingWarning) {
        pendingWarning = {
          companionId,
          kind: def.kind,
          title: def.title,
          line: def.line,
          secretHint: def.secretHint,
          trust: 1,
          reason,
          promiseLabel: def.promiseLabel,
          dismissLabel: def.dismissLabel,
        };
      }
    } else if (rawNext === 0 && alreadyWarned) {
      finalVal = 0;
      nextStatus = COMPANION_WARNING_SCENES[companionId].kind === 'betray' ? 'betrayed' : 'left';
    }
  } else if (delta > 0 && rawNext >= 2 && currentStatus === 'warned') {
    nextStatus = 'active';
  }

  const nextTrust: TrustMap = { ...input.trust, [companionId]: finalVal };
  const nextParty =
    nextStatus === 'left' || nextStatus === 'betrayed'
      ? input.party.filter((id) => id !== companionId)
      : input.party;

  return {
    ...input,
    trust: nextTrust,
    party: nextParty,
    companionStatus: { ...input.companionStatus, [companionId]: nextStatus },
    companionWarned: { ...input.companionWarned, [companionId]: nextWarned },
    pendingWarning,
  };
}

/**
 * Triggers a manual/scripted confrontation or warning when a companion hits a story boundary
 * (e.g., lying twice to Philo or exposing Kale-Mbaye), always preserving the warning-first rule.
 */
export function triggerWarningOrConsequence(
  input: GameState,
  companionId: CompanionId,
  reason: string
): GameState {
  const warned = Boolean(input.companionWarned[companionId]);
  const def = COMPANION_WARNING_SCENES[companionId];
  if (!warned) {
    return {
      ...input,
      trust: { ...input.trust, [companionId]: Math.min(input.trust[companionId], 1) },
      companionStatus: { ...input.companionStatus, [companionId]: 'warned' },
      companionWarned: { ...input.companionWarned, [companionId]: true },
      pendingWarning: {
        companionId,
        kind: def.kind,
        title: def.title,
        line: def.line,
        secretHint: def.secretHint,
        trust: Math.min(input.trust[companionId], 1),
        reason,
        promiseLabel: def.promiseLabel,
        dismissLabel: def.dismissLabel,
      },
    };
  }
  const endStatus = def.kind === 'betray' ? 'betrayed' : 'left';
  return {
    ...input,
    trust: { ...input.trust, [companionId]: 0 },
    party: input.party.filter((id) => id !== companionId),
    companionStatus: { ...input.companionStatus, [companionId]: endStatus },
    lastReaction: {
      title: `${COMPANION_PROFILES[companionId].name} ${endStatus === 'betrayed' ? 'betrayed you' : 'left'}`,
      text: reason,
    },
  };
}

export function resolveWarningChoice(
  input: GameState,
  companionId: CompanionId,
  choice: 'promise' | 'dismiss'
): GameState {
  const warning = input.pendingWarning;
  if (!warning || warning.companionId !== companionId) return input;
  const profile = COMPANION_PROFILES[companionId];

  if (choice === 'promise') {
    const traitBonus: Record<CompanionId, keyof GameState['traits']> = {
      nira: 'honesty',
      kale: 'law',
      philo: 'honesty',
      latch: 'good',
      asha: 'mercy',
      biscuit: 'good',
    };
    const key = traitBonus[companionId];
    return {
      ...input,
      pendingWarning: null,
      traits: {
        ...input.traits,
        [key]: clamp(input.traits[key] + 1, TRAIT_MIN, TRAIT_MAX),
      },
      trust: {
        ...input.trust,
        [companionId]: Math.max(2, input.trust[companionId]),
      },
      companionStatus: { ...input.companionStatus, [companionId]: 'active' },
      lastReaction: {
        title: `${profile.name} stays — for now`,
        text: `You met their warning head-on. Trust nudged to ${Math.max(2, input.trust[companionId])}/10.`,
        effectLine: `${key.toUpperCase()} +1 · Warning honoured`,
      },
    };
  }

  const endStatus = warning.kind === 'betray' ? 'betrayed' : 'left';
  return {
    ...input,
    pendingWarning: null,
    trust: { ...input.trust, [companionId]: 0 },
    party: input.party.filter((id) => id !== companionId),
    companionStatus: { ...input.companionStatus, [companionId]: endStatus },
    lastReaction: {
      title: `${profile.name} ${endStatus === 'betrayed' ? 'turned away to Sable-Ng' : 'walked out'}`,
      text:
        endStatus === 'betrayed'
          ? 'You ignored the warning. You can still try to win them back with a costly truth in the Journal.'
          : 'You brushed them off after the warning. You can still confront them plainly in the Journal.',
      effectLine: `Trust 0/10 · Status: ${endStatus}`,
    },
  };
}

/** Story.md Ch. 5: any left or betrayed companion can be won back with one costly truth (normal Mouth roll vs 12). */
export function attemptWinBack(input: GameState, companionId: CompanionId): GameState {
  const status = input.companionStatus[companionId];
  if (status !== 'left' && status !== 'betrayed') return input;

  const d20 = rollDie(input.rng, 20);
  const mouth = getEffectiveSkill(input, 'mouth');
  const total = d20.value + mouth;
  const success = total >= DIFFICULTY.normal;
  const lines = COMPANION_CONFRONT_LINES[companionId];
  const profile = COMPANION_PROFILES[companionId];

  let state = logRollLocal(
    { ...input, rng: d20.rng },
    {
      label: `Win back ${profile.name} (costly truth)`,
      die: 'd20',
      rolls: [d20.value],
      modifier: mouth,
      modifierLabel: 'Mouth',
      target: DIFFICULTY.normal,
      total,
      outcome: success ? 'Returned (Trust 3)' : 'Refused',
    }
  );

  if (success) {
    state = {
      ...state,
      trust: { ...state.trust, [companionId]: 3 },
      traits: { ...state.traits, honesty: clamp(state.traits.honesty + 1, TRAIT_MIN, TRAIT_MAX) },
      companionStatus: { ...state.companionStatus, [companionId]: 'active' },
      companionWarned: { ...state.companionWarned, [companionId]: false },
      lastReaction: {
        title: `${profile.name} came back`,
        text: lines.winText,
        effectLine: `d20 ${d20.value} + Mouth ${mouth} = ${total} vs 12 · Honesty +1 · Trust 3/10`,
      },
    };
  } else {
    state = {
      ...state,
      lastReaction: {
        title: `${profile.name} did not buy it`,
        text: lines.failText,
        effectLine: `d20 ${d20.value} + Mouth ${mouth} = ${total} vs 12`,
      },
    };
  }
  return state;
}

/** Confess one of the five lies: flips confessed flag, removes pocket slot, grants story.md deltas. */
export function confessLie(input: GameState, lieId: string): GameState {
  const def = FIVE_LIES.find((l) => l.id === lieId);
  if (!def) return input;
  if (input.flags[def.flag]) return input;

  let state: GameState = {
    ...input,
    flags: { ...input.flags, [def.flag]: true },
    pockets: input.pockets.filter((p) => p.id !== def.pocketId),
    traits: {
      ...input.traits,
      honesty: clamp(input.traits.honesty + def.honestyDelta, TRAIT_MIN, TRAIT_MAX),
      mercy: clamp(input.traits.mercy + (def.mercyDelta ?? 0), TRAIT_MIN, TRAIT_MAX),
      self: clamp(input.traits.self + (def.selfDelta ?? 0), TRAIT_MIN, TRAIT_MAX),
    },
  };

  if (def.trustDelta) {
    for (const [cid, delta] of Object.entries(def.trustDelta) as [CompanionId, number][]) {
      state = applySingleTrustDelta(state, cid, delta, `Confessed: ${def.shortTitle}`);
    }
  }

  // Part 3 Relics: confessing recharges Pillai-Nguyen's coin (and Nira's swab when honest to her)
  state = rechargeRelic(state, 'pillai_coin', `Confessed: ${def.shortTitle}`);
  state = rechargeRelic(state, 'solvent_swab', `Told Nira the truth about ${def.shortTitle}`);

  return {
    ...state,
    lastReaction: {
      title: `Confessed: ${def.shortTitle}`,
      text: 'Confession undoes the magic, not the hurt. One lie pocket opens.',
      effectLine: def.confessOutcomeText,
    },
  };
}

/** Take one of the five nights: adds its comedown burden to Ten Pockets, Self −1, −2 on one skill. */
export function takeNightSubstance(
  input: GameState,
  nightId: 'cocaine' | 'mushrooms' | 'mdma' | 'lsd' | 'dmt'
): GameState {
  const def = COMEDOWN_BURDENS.find((c) => c.nightId === nightId);
  if (!def) return input;

  let state: GameState = {
    ...input,
    nightsTaken: input.nightsTaken.includes(nightId)
      ? input.nightsTaken
      : [...input.nightsTaken, nightId],
    traits: {
      ...input.traits,
      self: clamp(input.traits.self - 1, TRAIT_MIN, TRAIT_MAX),
    },
    skillPenalties: {
      ...input.skillPenalties,
      [def.skillPenalty]: (input.skillPenalties[def.skillPenalty] ?? 0) - 2,
    },
  };

  state = addPocketItem(state, def.burden);
  return {
    ...state,
    lastReaction: {
      title: `Night taken: ${def.colourLabel}`,
      text: `${def.burden.name} added to your coat pockets. Self −1, ${def.skillPenalty.toUpperCase()} −2 next fight.`,
      effectLine: 'Clear with food, water, and rest in the Journal.',
    },
  };
}

/** Food, water, and sleep clear hangover and comedown burdens. */
export function clearHangoverAndComedowns(input: GameState): GameState {
  const before = input.pockets.length;
  const remaining = input.pockets.filter(
    (p) =>
      p.id !== 'burden_hangover' &&
      !p.id.startsWith('burden_comedown_') &&
      !p.id.startsWith('burden_canvas_')
  );
  const cleared = before - remaining.length;
  if (cleared === 0 && input.composure === input.maxComposure) return input;

  const nextState: GameState = {
    ...input,
    pockets: remaining,
    composure: Math.min(input.maxComposure, input.composure + 3),
    skillPenalties: {},
    lastReaction: {
      title: 'Food, water, and sleep',
      text: `Cleared ${cleared} physical/paint burden${cleared === 1 ? '' : 's'} (hangover, comedown, wet-paint) and restored Composure.`,
      effectLine: 'Temporary skill penalties cleared. Lies and Debt stay.',
    },
  };
  return rechargeRelic(nextState, 'philo_rag', 'Rested and cleared physical burdens');
}

/** Switch party mode ('two' | 'three' | 'rotating') and trim/fill active party cleanly. */
export function setPartyMode(input: GameState, mode: PartyMode): GameState {
  const maxSlots = PARTY_MODE_META[mode].maxSlots;
  let nextParty = input.party.filter(
    (id) => input.companionStatus[id] !== 'left' && input.companionStatus[id] !== 'betrayed'
  );
  if (nextParty.length > maxSlots) {
    nextParty = nextParty.slice(0, maxSlots);
  } else {
    for (const cid of RECRUITABLE_COMPANIONS) {
      if (nextParty.length >= maxSlots) break;
      if (
        !nextParty.includes(cid) &&
        input.companionStatus[cid] !== 'left' &&
        input.companionStatus[cid] !== 'betrayed'
      ) {
        nextParty.push(cid);
      }
    }
  }
  return {
    ...input,
    partyMode: mode,
    party: nextParty,
  };
}

export function togglePartyMember(input: GameState, companionId: CompanionId): GameState {
  if (companionId === 'nira') return input; // Nira takes no slot
  const status = input.companionStatus[companionId];
  if (status === 'left' || status === 'betrayed') return input;

  const maxSlots = PARTY_MODE_META[input.partyMode].maxSlots;
  if (input.party.includes(companionId)) {
    return {
      ...input,
      party: input.party.filter((id) => id !== companionId),
    };
  }
  if (input.party.length < maxSlots) {
    return {
      ...input,
      party: [...input.party, companionId],
    };
  }
  // Swap out oldest slot
  return {
    ...input,
    party: [...input.party.slice(1), companionId],
  };
}

/** Story.md: In rotation mode, anyone left out of a chapter loses 1 trust. */
export function advanceChapterRotation(input: GameState): GameState {
  let state = input;
  const benched = RECRUITABLE_COMPANIONS.filter(
    (cid) =>
      !state.party.includes(cid) &&
      state.companionStatus[cid] !== 'left' &&
      state.companionStatus[cid] !== 'betrayed'
  );

  if (benched.length === 0) {
    return {
      ...state,
      lastReaction: {
        title: 'Chapter rotated',
        text: 'Nobody was left on the bench.',
      },
    };
  }

  for (const cid of benched) {
    state = applySingleTrustDelta(state, cid, -1, 'Left out during chapter rotation');
  }

  return {
    ...state,
    lastReaction: {
      title: 'Chapter rotation cost',
      text: `Left behind: ${benched.map((id) => COMPANION_PROFILES[id].name).join(', ')}. Each lost 1 Trust.`,
      effectLine: 'Rotating rule: anyone left out of a chapter loses 1 trust.',
    },
  };
}

/** Story.md: With three companions, one objects after each major choice (trust −1). */
export function maybeApplyThreePartyObjection(input: GameState, choiceLabel: string): GameState {
  if (input.partyMode !== 'three') return { ...input, objectionNote: null };
  const active = input.party.filter(
    (id): id is CompanionId =>
      RECRUITABLE_COMPANIONS.includes(id as CompanionId) &&
      input.companionStatus[id] !== 'left' &&
      input.companionStatus[id] !== 'betrayed'
  );
  if (active.length < 3) return { ...input, objectionNote: null };

  const picked = pickOne(input.rng, active);
  const objector = picked.value;
  let state = applySingleTrustDelta(
    { ...input, rng: picked.rng },
    objector,
    -1,
    `Objected in a 3-companion party after “${choiceLabel}”`
  );
  const name = COMPANION_PROFILES[objector].name;
  return {
    ...state,
    objectionNote: `${name} objects to how the four of you handled “${choiceLabel}” (Trust −1).`,
  };
}

/** Collects short reactive comments from Nira and active party companions for a choice. */
export function buildChoiceComments(
  state: GameState,
  effects?: ChoiceEffect
): CompanionComment[] {
  if (!effects) return [];
  const tags: Array<
    'law_down' | 'law_up' | 'good_up' | 'good_down' | 'honesty_up' | 'honesty_down' | 'mercy_up' | 'greed_up' | 'self_down'
  > = [];
  if ((effects.traits?.law ?? 0) < 0) tags.push('law_down');
  if ((effects.traits?.law ?? 0) > 0) tags.push('law_up');
  if ((effects.traits?.good ?? 0) > 0) tags.push('good_up');
  if ((effects.traits?.good ?? 0) < 0) tags.push('good_down');
  if ((effects.traits?.honesty ?? 0) > 0) tags.push('honesty_up');
  if ((effects.traits?.honesty ?? 0) < 0) tags.push('honesty_down');
  if ((effects.traits?.mercy ?? 0) > 0) tags.push('mercy_up');
  if ((effects.traits?.greed ?? 0) > 0) tags.push('greed_up');
  if ((effects.traits?.self ?? 0) < 0) tags.push('self_down');

  if (tags.length === 0) return [];
  const watchers: CompanionId[] = ['nira', ...state.party.filter((id): id is CompanionId => RECRUITABLE_COMPANIONS.includes(id as CompanionId))];
  const unique = Array.from(new Set(watchers)).filter(
    (id) => state.companionStatus[id] !== 'left' && state.companionStatus[id] !== 'betrayed'
  );

  const comments: CompanionComment[] = [];
  for (const cid of unique) {
    const bank = COMPANION_CHOICE_COMMENTS[cid];
    for (const tag of tags) {
      const line = bank[tag];
      if (line) {
        const tone: CompanionComment['tone'] =
          tag === 'honesty_down' || tag === 'law_down' || tag === 'good_down' || tag === 'greed_up' || tag === 'self_down'
            ? 'clash'
            : 'approve';
        comments.push({
          companionId: cid,
          name: COMPANION_PROFILES[cid].name,
          text: line,
          tone,
        });
        break;
      }
    }
  }
  return comments.slice(0, 3);
}

/** Shifts dialogue slightly based on Nira's trust or Milo's Honesty/Law. */
export function getDynamicNiraSubtitle(state: GameState): string {
  const n = state.trust.nira;
  const status = state.companionStatus.nira;
  if (status === 'left' || status === 'betrayed') return 'Stepped back from the file';
  if (status === 'warned' || n === 1) return 'Warning — one more lie ends this';
  if (n >= 7) return 'Still skeptical, still beside him';
  if (n >= 5) return 'Checking timestamps with him';
  if (n >= 3) return 'Guarded, watching his hands';
  return 'Cold — waiting for him to slip';
}

export function countEffectiveUnconfessedLies(state: GameState): {
  unconfessedLies: number;
  debtBurdenCount: number;
  totalEffectiveLies: number;
} {
  const unconfessedLies = FIVE_LIES.filter((l) => !state.flags[l.flag]).length;
  const debtBurdenCount = Math.floor(state.debt / 5);
  return {
    unconfessedLies,
    debtBurdenCount,
    totalEffectiveLies: unconfessedLies + debtBurdenCount,
  };
}
