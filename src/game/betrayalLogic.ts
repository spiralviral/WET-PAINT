import { COMPANION_WARNING_SCENES } from '../data/alignmentAndJournal';
import { CH5_BETRAYAL_VIGNETTES } from '../data/chapterSeedVariations';
import type { CompanionId } from '../data/companions';
import { DIFFICULTY, TRAIT_MAX, TRAIT_MIN } from '../data/rules';
import type { GameState } from '../types/game';
import { getEffectiveSkill } from './engine';
import { rollDie } from './rng';

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export interface BetrayalWinBackResult {
  state: GameState;
  success: boolean;
  total: number;
}

/**
 * Pure Chapter 5 plain-truth win-back roll for low-Trust betrayal vignettes.
 * Matches alignmentLogic.ts semantics:
 * - d20 + Mouth >= 12 (DIFFICULTY.normal)
 * - Pass: Trust raised to at least 3, Honesty +1, status active, warning cleared.
 * - Fail: Companion status follows their warning kind ('betrayed' or 'left').
 */
export function resolveCh5BetrayalWinBack(
  input: GameState,
  companionId: CompanionId
): BetrayalWinBackResult {
  if (companionId === 'nira') {
    return { state: input, success: false, total: 0 };
  }
  const vignette = CH5_BETRAYAL_VIGNETTES[companionId];
  if (!vignette) {
    return { state: input, success: false, total: 0 };
  }

  const mouth = getEffectiveSkill(input, 'mouth');
  const rolled = rollDie(input.rng, 20);
  const total = rolled.value + mouth;
  const success = total >= DIFFICULTY.normal;
  const failStatus =
    COMPANION_WARNING_SCENES[companionId].kind === 'betray' ? 'betrayed' : 'left';

  const entry = {
    id: input.nextRollId,
    label: `Plain truth — ${vignette.name}`,
    die: 'd20' as const,
    rolls: [rolled.value],
    modifier: mouth,
    modifierLabel: 'Mouth',
    target: DIFFICULTY.normal,
    total,
    outcome: success
      ? 'Won back (Trust 3, Honesty +1)'
      : `${vignette.name} turned away (${failStatus}).`,
    atScene: input.location,
  };

  const nextState: GameState = {
    ...input,
    rng: rolled.rng,
    latestRoll: entry,
    rollLog: [entry, ...input.rollLog].slice(0, 40),
    nextRollId: input.nextRollId + 1,
    traits: success
      ? { ...input.traits, honesty: clamp(input.traits.honesty + 1, TRAIT_MIN, TRAIT_MAX) }
      : input.traits,
    trust: {
      ...input.trust,
      [companionId]: success
        ? Math.max(3, input.trust[companionId] ?? 0)
        : (input.trust[companionId] ?? 0),
    },
    companionStatus: {
      ...input.companionStatus,
      [companionId]: success ? 'active' : failStatus,
    },
    companionWarned: success
      ? { ...input.companionWarned, [companionId]: false }
      : input.companionWarned,
    lastReaction: success
      ? {
          title: `${vignette.name} stays`,
          text: vignette.winBackNote,
          effectLine: `d20 ${rolled.value} + Mouth ${mouth} = ${total} vs 12 · Honesty +1 · Trust ${Math.max(3, input.trust[companionId] ?? 0)}/10`,
        }
      : {
          title: `${vignette.name} turns away`,
          text: `${vignette.name} shakes their head and disappears into the bellhouse crowd.`,
          effectLine: `d20 ${rolled.value} + Mouth ${mouth} = ${total} vs 12 · Status: ${failStatus}`,
        },
  };

  return { state: nextState, success, total };
}
