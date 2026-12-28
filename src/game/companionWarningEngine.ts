import { COMPANION_PROFILES, type CompanionId } from '../data/companions';
import { COMPANION_WARNING_SCENES } from '../data/alignmentAndJournal';
import { TRAIT_MAX, TRAIT_MIN, TRUST_MAX, TRUST_MIN } from '../data/rules';
import type { GameState, PendingWarningScene } from '../types/game';

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function enqueuePendingWarning(input: GameState, warning: PendingWarningScene): GameState {
  const warnings = [
    ...(input.pendingWarning ? [input.pendingWarning] : []),
    ...(input.pendingWarningQueue ?? []),
  ];
  if (!warnings.some((entry) => entry.companionId === warning.companionId)) warnings.push(warning);
  return {
    ...input,
    pendingWarning: warnings[0] ?? null,
    pendingWarningQueue: warnings.slice(1),
  };
}

function promoteNextWarning(input: GameState): GameState {
  const queue = [...(input.pendingWarningQueue ?? [])];
  return {
    ...input,
    pendingWarning: queue.shift() ?? null,
    pendingWarningQueue: queue,
  };
}

/** Applies trust changes without dropping or bypassing mandatory warning scenes. */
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
  const rawNext = clamp(input.trust[companionId] + delta, TRUST_MIN, TRUST_MAX);
  const currentStatus = input.companionStatus[companionId] ?? 'active';
  const alreadyWarned = Boolean(input.companionWarned[companionId]);
  const warnings = [
    ...(input.pendingWarning ? [input.pendingWarning] : []),
    ...(input.pendingWarningQueue ?? []),
  ];
  const warningAlreadyOpen = warnings.some((entry) => entry.companionId === companionId);
  let finalVal = rawNext;
  let nextStatus = currentStatus;
  let nextWarned = alreadyWarned;
  let warningToQueue: PendingWarningScene | null = null;

  if (delta < 0 && currentStatus !== 'left' && currentStatus !== 'betrayed') {
    if (rawNext <= 1 && !alreadyWarned) {
      finalVal = 1;
      nextStatus = 'warned';
      nextWarned = true;
      const def = COMPANION_WARNING_SCENES[companionId];
      warningToQueue = {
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
    } else if (rawNext === 0 && alreadyWarned) {
      if (warningAlreadyOpen) {
        finalVal = 1;
        nextStatus = 'warned';
      } else {
        finalVal = 0;
        nextStatus = COMPANION_WARNING_SCENES[companionId].kind === 'betray' ? 'betrayed' : 'left';
      }
    }
  } else if (delta > 0 && rawNext >= 2 && currentStatus === 'warned') {
    nextStatus = 'active';
  }

  const next: GameState = {
    ...input,
    trust: { ...input.trust, [companionId]: finalVal },
    party:
      nextStatus === 'left' || nextStatus === 'betrayed'
        ? input.party.filter((id) => id !== companionId)
        : input.party,
    companionStatus: { ...input.companionStatus, [companionId]: nextStatus },
    companionWarned: { ...input.companionWarned, [companionId]: nextWarned },
  };
  return warningToQueue ? enqueuePendingWarning(next, warningToQueue) : next;
}

/** Scripted warnings join the same queue; a live warning is never overwritten. */
export function triggerWarningOrConsequence(
  input: GameState,
  companionId: CompanionId,
  reason: string
): GameState {
  const warned = Boolean(input.companionWarned[companionId]);
  const def = COMPANION_WARNING_SCENES[companionId];
  const warningIsOpen =
    input.pendingWarning?.companionId === companionId ||
    (input.pendingWarningQueue ?? []).some((entry) => entry.companionId === companionId);

  if (!warned) {
    const warning: PendingWarningScene = {
      companionId,
      kind: def.kind,
      title: def.title,
      line: def.line,
      secretHint: def.secretHint,
      trust: Math.min(input.trust[companionId], 1),
      reason,
      promiseLabel: def.promiseLabel,
      dismissLabel: def.dismissLabel,
    };
    const next = {
      ...input,
      trust: { ...input.trust, [companionId]: Math.min(input.trust[companionId], 1) },
      companionStatus: { ...input.companionStatus, [companionId]: 'warned' as const },
      companionWarned: { ...input.companionWarned, [companionId]: true },
    };
    return enqueuePendingWarning(next, warning);
  }
  if (warningIsOpen) return input;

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
  const chapter5ConfrontationFollows =
    input.currentNodeId === 'ch5_betrayals' &&
    Boolean(input.chapter5Betrayals?.queue.some((id) => id === companionId));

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
    return promoteNextWarning({
      ...input,
      traits: { ...input.traits, [key]: clamp(input.traits[key] + 1, TRAIT_MIN, TRAIT_MAX) },
      trust: { ...input.trust, [companionId]: Math.max(2, input.trust[companionId]) },
      companionStatus: { ...input.companionStatus, [companionId]: 'active' },
      lastReaction: {
        title: `${profile.name} stays — for now`,
        text: chapter5ConfrontationFollows
          ? 'The promise is heard. The Chapter 5 confrontation is still coming.'
          : 'You met their warning head-on. Trust nudged upward for now.',
        effectLine: `${key.toUpperCase()} +1 · Warning honoured`,
      },
    });
  }

  if (chapter5ConfrontationFollows) {
    return promoteNextWarning({
      ...input,
      trust: { ...input.trust, [companionId]: Math.max(1, input.trust[companionId]) },
      companionStatus: { ...input.companionStatus, [companionId]: 'warned' },
      lastReaction: {
        title: `${profile.name} refuses to be heard`,
        text: 'The warning is dismissed. The Chapter 5 confrontation still follows.',
        effectLine: 'Warning resolved · Betrayal vignette remains queued',
      },
    });
  }

  const endStatus = warning.kind === 'betray' ? 'betrayed' : 'left';
  return promoteNextWarning({
    ...input,
    trust: { ...input.trust, [companionId]: 0 },
    party: input.party.filter((id) => id !== companionId),
    companionStatus: { ...input.companionStatus, [companionId]: endStatus },
    lastReaction: {
      title: `${profile.name} ${endStatus === 'betrayed' ? 'turned away to Okoye' : 'walked out'}`,
      text:
        endStatus === 'betrayed'
          ? 'You ignored the warning. You can still try to win them back with a costly truth in the Journal.'
          : 'You brushed them off after the warning. You can still confront them plainly in the Journal.',
      effectLine: `Trust 0/10 · Status: ${endStatus}`,
    },
  });
}
