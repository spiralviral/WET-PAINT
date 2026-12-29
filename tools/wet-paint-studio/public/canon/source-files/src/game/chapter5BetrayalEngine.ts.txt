import { CHAPTER5_BETRAYAL_ORDER, CHAPTER5_BETRAYALS } from '../data/chapter5Betrayals';
import { COMPANION_WARNING_SCENES } from '../data/alignmentAndJournal';
import type {
  Chapter5BetrayalCompanionId,
  Chapter5BetrayalResponse,
} from '../types/chapter5Betrayals';
import type { GameState, PendingWarningScene } from '../types/game';

function warningFor(companionId: Chapter5BetrayalCompanionId): PendingWarningScene {
  const def = COMPANION_WARNING_SCENES[companionId];
  return {
    companionId,
    kind: def.kind,
    title: def.title,
    line: def.line,
    secretHint: def.secretHint,
    trust: 1,
    reason: 'Chapter 5 Roll Call: mandatory warning before the confrontation.',
    promiseLabel: def.promiseLabel,
    dismissLabel: def.dismissLabel,
  };
}

function enqueueWarning(
  active: PendingWarningScene | null,
  queue: PendingWarningScene[],
  warning: PendingWarningScene
): { active: PendingWarningScene | null; queue: PendingWarningScene[] } {
  const warnings = [...(active ? [active] : []), ...queue];
  if (!warnings.some((entry) => entry.companionId === warning.companionId)) warnings.push(warning);
  return { active: warnings[0] ?? null, queue: warnings.slice(1) };
}

/** Starts the fixed-order Chapter 5 confrontations once, including warning-first preparation. */
export function beginChapter5Betrayals(input: GameState): GameState {
  if (input.currentNodeId !== 'ch5_betrayals' || input.chapter5Betrayals?.started) return input;

  const queue = CHAPTER5_BETRAYAL_ORDER.filter((id) => {
    const status = input.companionStatus[id] ?? 'active';
    return input.trust[id] <= 2 && status !== 'left' && status !== 'betrayed';
  });
  let state: GameState = {
    ...input,
    chapter5Betrayals: { started: true, queue, resolved: [], choices: {} },
    pendingWarningQueue: [...(input.pendingWarningQueue ?? [])],
  };
  let pendingWarning = state.pendingWarning;
  let pendingWarningQueue = state.pendingWarningQueue ?? [];

  for (const companionId of queue) {
    if (state.companionWarned[companionId]) continue;
    const warning = warningFor(companionId);
    const queued = enqueueWarning(pendingWarning, pendingWarningQueue, warning);
    pendingWarning = queued.active;
    pendingWarningQueue = queued.queue;
    state = {
      ...state,
      trust: { ...state.trust, [companionId]: 1 },
      companionStatus: { ...state.companionStatus, [companionId]: 'warned' },
      companionWarned: { ...state.companionWarned, [companionId]: true },
    };
  }

  if (!pendingWarning && pendingWarningQueue.length > 0) {
    pendingWarning = pendingWarningQueue.shift() ?? null;
  }
  return { ...state, pendingWarning, pendingWarningQueue };
}

/** Returns only the head event, and only after every outstanding warning has been resolved. */
export function getActiveChapter5Betrayal(input: GameState) {
  const state = input.chapter5Betrayals;
  if (
    input.currentNodeId !== 'ch5_betrayals' ||
    !state?.started ||
    state.queue.length === 0 ||
    input.pendingWarning ||
    (input.pendingWarningQueue?.length ?? 0) > 0
  ) {
    return null;
  }
  return CHAPTER5_BETRAYALS[state.queue[0]] ?? null;
}

/** Applies one vignette's consequence exactly once, in deterministic queue order. */
export function resolveChapter5Betrayal(
  input: GameState,
  companionId: Chapter5BetrayalCompanionId,
  response: Chapter5BetrayalResponse
): GameState {
  const active = getActiveChapter5Betrayal(input);
  if (!active || active.companionId !== companionId) return input;
  const choice = active.choices.find((item) => item.id === response);
  if (!choice) return input;

  const queue = input.chapter5Betrayals!;
  const resolved = queue.resolved.includes(companionId)
    ? queue.resolved
    : [...queue.resolved, companionId];
  return {
    ...input,
    trust: { ...input.trust, [companionId]: 0 },
    party: input.party.filter((id) => id !== companionId),
    companionStatus: { ...input.companionStatus, [companionId]: 'betrayed' },
    chapter5Betrayals: {
      ...queue,
      queue: queue.queue.slice(1),
      resolved,
      choices: { ...queue.choices, [companionId]: response },
    },
    flags: { ...input.flags, [active.flag]: true },
    lastReaction: {
      title: active.title,
      text: `${choice.response} ${active.consequence}`,
      effectLine: 'Trust 0/10 · Status: betrayed · Chapter 5 event recorded',
    },
  };
}
