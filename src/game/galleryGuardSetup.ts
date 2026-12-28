import type { GameState, GridUnitState } from '../types/game';

export interface GalleryGuardSetup {
  units: GridUnitState[];
  description: string;
}

/** Applies the run's authored guard condition to the existing gallery units. */
export function prepareGalleryGuardSetup(state: GameState, source: GridUnitState[]): GalleryGuardSetup {
  const condition = state.flags.ch4_guard_condition;
  const guards = source.filter((unit) => unit.team === 'enemy' && unit.id.startsWith('guard_'));
  if (condition === 'asleep') {
    return {
      units: source.map((unit) => guards.some((guard) => guard.id === unit.id)
        ? { ...unit, status: 'shaken', offBalance: true }
        : unit),
      description: 'The two guards begin drowsy and off balance.',
    };
  }
  if (condition === 'playing_cards') {
    return {
      units: source.map((unit) => guards.some((guard) => guard.id === unit.id)
        ? { ...unit, offBalance: true }
        : unit),
      description: 'Both guards begin distracted by their card game and off balance.',
    };
  }
  if (condition === 'doubled') {
    return {
      units: source.map((unit) => guards.some((guard) => guard.id === unit.id)
        ? { ...unit, move: Math.min(6, unit.move + 1), range: Math.min(4, unit.range + 1) }
        : unit),
      description: 'The overlap shift is doubled: the existing guards cover a wider lane and close distance faster.',
    };
  }
  return { units: source, description: 'The gallery watch holds its usual positions.' };
}
