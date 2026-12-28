import { THIRTIETH_CLUES, type ThirtiethClueId } from '../data/thirtiethName';
import type { GameState } from '../types/game';
import { applyEffects } from './engine';

export function getThirtiethCluesFound(state: GameState): Record<ThirtiethClueId, boolean> {
  const autoSchool = Boolean(
    state.thirtiethClues?.school_photo ||
      state.flags.drain_route_mapped ||
      (state.cityMovesLog ?? []).some(
        (m) => m.title.includes('Saltline Terraces') || m.title.includes('Records Hall')
      )
  );
  const autoFlood = Boolean(
    state.thirtiethClues?.flood_mark ||
      state.flags.underpainting_seen ||
      state.flags.room_stamp_seen
  );
  const autoName = Boolean(
    state.thirtiethClues?.childhood_name ||
      state.flags.philo_tab_truth ||
      state.currentNodeId === 'ch1_philos_bar' ||
      (state.cityMovesLog ?? []).some((m) => m.title.includes('Philo'))
  );
  return {
    school_photo: autoSchool,
    flood_mark: autoFlood,
    childhood_name: autoName,
  };
}

export function countThirtiethClues(state: GameState): number {
  const found = getThirtiethCluesFound(state);
  return Object.values(found).filter(Boolean).length;
}

export function isThirtiethNameRevealed(state: GameState): boolean {
  return countThirtiethClues(state) >= 3;
}

export function isThirtiethNameRestored(state: GameState): boolean {
  return Boolean(state.flags.thirtieth_name_restored);
}

/** Records one of the three optional clues toward line 30. */
export function discoverThirtiethClue(input: GameState, clueId: ThirtiethClueId): GameState {
  const def = THIRTIETH_CLUES.find((c) => c.id === clueId);
  if (!def) return input;
  const current = getThirtiethCluesFound(input);
  if (current[clueId]) return input;

  const updated = { ...current, [clueId]: true };
  const total = Object.values(updated).filter(Boolean).length;
  return {
    ...input,
    thirtiethClues: updated,
    flags: { ...input.flags, [`clue30_${clueId}`]: true },
    lastReaction: {
      title: `Clue toward Line 30 (${total}/3): ${def.title}`,
      text: def.text,
      effectLine:
        total >= 3
          ? 'All 3 clues found! You can restore Milo’s name in the Name #30 tab.'
          : `${3 - total} optional clue${3 - total === 1 ? '' : 's'} remaining.`,
    },
  };
}

/** Restores Milo's own name on the scraped 30th line of the witness register. */
export function restoreThirtiethName(input: GameState): GameState {
  if (!isThirtiethNameRevealed(input) || isThirtiethNameRestored(input)) return input;
  let state = applyEffects(input, {
    witnesses: 1,
    traits: { honesty: 1 },
  });
  return {
    ...state,
    flags: { ...state.flags, thirtieth_name_restored: true },
    lastReaction: {
      title: 'Line 30 restored: Milo D’Souza-Kim',
      text: 'He grew up in the Saltline Terraces and lied about it for so long that it stopped being true. Writing it back opens the final scene in every ending except The Better Man.',
      effectLine: 'Witnesses +1 · Honesty +1 · Last scene unlocked.',
    },
  };
}
