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
    const first = guards[0];
    const second = guards[1];
    if (first && second) {
      return {
        units: [
          ...source,
          { ...first, id: 'guard_c', name: 'Guard Mira Okafor', x: 2, y: 3, inCover: false },
          { ...second, id: 'guard_d', name: 'Guard Ivo Costa', x: 5, y: 3, inCover: false },
        ],
        description: 'The watch has doubled: two additional guards enter the gallery.',
      };
    }
  }
  return { units: source, description: 'The gallery watch holds its usual positions.' };
}
