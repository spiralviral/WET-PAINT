import type { GridUnitState } from '../types/game';

const ACTIVE = new Set(['active', 'shaken']);

function distance(a: GridUnitState, b: GridUnitState): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

/** Returns the tactical pressure target used by each authored gallery role. */
export function getGalleryGuardTarget(
  guard: GridUnitState,
  units: GridUnitState[]
): GridUnitState | null {
  const milo = units.find((unit) => unit.id === 'milo');
  if (!milo) return null;
  if (guard.role === 'protector') {
    return units.find((unit) => unit.id === 'brant' && ACTIVE.has(unit.status)) ?? milo;
  }
  if (guard.role === 'interceptor') {
    return units
      .filter((unit) => unit.team === 'companion' && ACTIVE.has(unit.status))
      .sort((a, b) => distance(guard, a) - distance(guard, b))[0] ?? milo;
  }
  return milo;
}

export function getGalleryGuardIntent(guard: GridUnitState): string {
  switch (guard.role) {
    case 'commander': return 'Press Milo directly';
    case 'protector': return 'Protect Ndlovu and hold his flank';
    case 'flanker': return 'Circle toward Milo’s exposed side';
    case 'interceptor': return 'Intercept an active companion';
    case 'breaker': return 'Cut off Milo’s route through the gallery';
    default: return 'Advance on Milo';
  }
}
