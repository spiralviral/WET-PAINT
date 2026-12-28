import { FIVE_LIES } from '../data/alignmentAndJournal';
import { evaluateEndings, type EndingId } from '../data/endings';
import type { CompanionId } from '../data/companions';
import type { GameState, ScreenId } from '../types/game';

/**
 * Single-source-of-truth read-only snapshot emitted from gameplay state
 * for presentation systems (illustrations, portraits, weather, audio).
 *
 * Contract guarantees:
 * - Never mutates GameState or consumes state.rng.
 * - Never invents alternate story progression, factions, or endings.
 * - GPT-owned visual/audio modules consume this snapshot read-only.
 */
export interface PresentationStateSnapshot {
  screen: ScreenId;
  chapter: number;
  day: number;
  timeOfDay: GameState['timeOfDay'];
  clockLabel: string;
  location: string;
  nodeId: string;
  encounter: {
    kind: 'none' | 'police_menu' | 'grid' | 'card_duel';
    encounterId: string | null;
    variant: 'gallery' | 'drain_chase' | 'brant_gallery' | null;
    opponentId: 'better_milo' | 'sable' | null;
    round: number;
    waterRow: number | null;
    enemyResolve: number | null;
    playerResolve: number | null;
    inRescue: boolean;
  };
  narrative: {
    seed: string;
    replayMode: NonNullable<GameState['replayMode']>;
    composure: number;
    maxComposure: number;
    debt: number;
    witnesses: number;
    scarCount: number;
    unconfessedLies: number;
    activeEndingId: EndingId | null;
    forcedBetterMan: boolean;
    thirtiethNameRestored: boolean;
    pendingWarningCompanion: CompanionId | null;
    lastOutcome: GameState['lastOutcome'];
    companionTrust: Readonly<GameState['trust']>;
    companionStatus: Readonly<GameState['companionStatus']>;
  };
  /** Visual composition seed derived from gameplay seed string without altering state.rng. */
  visualSeedKey: string;
}

const KNOWN_ENDINGS = new Set<EndingId>([
  'names_read',
  'official_truth',
  'broken_bell',
  'new_registrar',
  'better_man',
]);

/** Pure derivation from authoritative GameState. Zero side effects; zero RNG consumption. */
export function buildPresentationSnapshot(state: GameState): PresentationStateSnapshot {
  const unconfessedLies = FIVE_LIES.filter((l) => !state.flags[l.flag]).length;
  const endEval = evaluateEndings(state);
  const flagEnding =
    typeof state.flags.selected_ending === 'string' &&
    KNOWN_ENDINGS.has(state.flags.selected_ending as EndingId)
      ? (state.flags.selected_ending as EndingId)
      : null;

  const nodeEnding: EndingId | null =
    state.currentNodeId === 'end_names_read'
      ? 'names_read'
      : state.currentNodeId === 'end_official_truth'
        ? 'official_truth'
        : state.currentNodeId === 'end_broken_bell'
          ? 'broken_bell'
          : state.currentNodeId === 'end_new_registrar'
            ? 'new_registrar'
            : state.currentNodeId === 'end_better_man'
              ? 'better_man'
              : null;

  const encounter: PresentationStateSnapshot['encounter'] =
    state.screen === 'COMBAT' && state.combat
      ? {
          kind: 'police_menu',
          encounterId: state.combat.encounterId,
          variant: null,
          opponentId: null,
          round: state.combat.round,
          waterRow: null,
          enemyResolve: null,
          playerResolve: null,
          inRescue: state.combat.turn === 'nira_rescue',
        }
      : state.screen === 'GRID_COMBAT' && state.gridCombat
        ? {
            kind: 'grid',
            encounterId: state.gridCombat.encounterId,
            variant: state.gridCombat.variant ?? 'gallery',
            opponentId: null,
            round: state.gridCombat.round,
            waterRow:
              typeof state.gridCombat.waterRow === 'number' ? state.gridCombat.waterRow : null,
            enemyResolve: null,
            playerResolve: null,
            inRescue: state.gridCombat.turn === 'rescue',
          }
        : state.screen === 'CARD_DUEL' && state.cardDuel
          ? {
              kind: 'card_duel',
              encounterId: state.cardDuel.encounterId,
              variant: null,
              opponentId: state.cardDuel.opponentId ?? 'better_milo',
              round: state.cardDuel.round,
              waterRow: null,
              enemyResolve: state.cardDuel.enemyResolve,
              playerResolve: state.cardDuel.playerResolve,
              inRescue: state.cardDuel.turn === 'rescue',
            }
          : {
              kind: 'none',
              encounterId: null,
              variant: null,
              opponentId: null,
              round: 0,
              waterRow: null,
              enemyResolve: null,
              playerResolve: null,
              inRescue: false,
            };

  return {
    screen: state.screen,
    chapter: state.chapter,
    day: state.day,
    timeOfDay: state.timeOfDay,
    clockLabel: state.clockLabel,
    location: state.location,
    nodeId: state.currentNodeId,
    encounter,
    narrative: {
      seed: state.seed,
      replayMode: state.replayMode ?? 'standard',
      composure: state.composure,
      maxComposure: state.maxComposure,
      debt: state.debt,
      witnesses: state.witnesses,
      scarCount: state.scars.length,
      unconfessedLies,
      activeEndingId: nodeEnding ?? flagEnding ?? endEval.forcedEnding,
      forcedBetterMan: endEval.forcedEnding === 'better_man',
      thirtiethNameRestored: Boolean(state.flags.thirtieth_name_restored),
      pendingWarningCompanion: (state.pendingWarning?.companionId as CompanionId | undefined) ?? null,
      lastOutcome: state.lastOutcome ?? null,
      companionTrust: { ...state.trust },
      companionStatus: { ...state.companionStatus },
    },
    visualSeedKey: `${state.seed}:${state.chapter}:${state.currentNodeId}`,
  };
}
