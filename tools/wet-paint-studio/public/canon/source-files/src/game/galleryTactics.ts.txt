import { GALLERY_COVER_TILES, GALLERY_EXIT_TILES } from '../data/encountersData';
import type { GameState, GalleryEnemyIntent, GridUnitState } from '../types/game';

const ACTIVE = new Set(['active', 'shaken']);

function distance(a: GridUnitState, b: GridUnitState): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

/** Returns the tactical pressure target used by each authored gallery role. */
export function getGalleryGuardTarget(
  guard: GridUnitState,
  units: GridUnitState[]
): { id: string; x: number; y: number } | null {
  const milo = units.find((unit) => unit.id === 'milo');
  if (!milo) return null;
  if (guard.role === 'protector') {
    const ndlovu = units.find((unit) => unit.id === 'brant' && ACTIVE.has(unit.status));
    if (!ndlovu) return milo;
    const cover = [...GALLERY_COVER_TILES].sort((a, b) =>
      Math.abs(ndlovu.x - a.x) + Math.abs(ndlovu.y - a.y) - Math.abs(ndlovu.x - b.x) - Math.abs(ndlovu.y - b.y)
    )[0];
    return cover ? { id: `cover_${cover.x}_${cover.y}`, x: cover.x, y: cover.y } : ndlovu;
  }
  if (guard.role === 'breaker') {
    const exit = [...GALLERY_EXIT_TILES].sort((a, b) =>
      Math.abs(milo.x - a.x) + Math.abs(milo.y - a.y) - Math.abs(milo.x - b.x) - Math.abs(milo.y - b.y)
    )[0];
    return exit ? { id: 'north_exit', x: exit.x, y: exit.y } : milo;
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
    case 'protector': return 'Take display-case cover on Ndlovu’s flank';
    case 'flanker': return 'Circle toward Milo’s exposed side';
    case 'interceptor': return 'Intercept an active companion';
    case 'breaker': return 'Cut off Milo’s route through the gallery';
    default: return 'Advance on Milo';
  }
}

export function shouldGalleryGuardAct(state: GameState, guard: GridUnitState): boolean {
  return !(
    state.flags.ch4_guard_condition === 'asleep' &&
    !state.flags.ch4_gallery_guards_awake &&
    guard.id.startsWith('guard_')
  );
}

export function buildGalleryEnemyIntents(
  units: GridUnitState[],
  guardCondition?: string,
  guardsAwake = false
): GalleryEnemyIntent[] {
  return units
    .filter((unit) =>
      unit.team === 'enemy' &&
      ACTIVE.has(unit.status) &&
      !(guardCondition === 'asleep' && !guardsAwake && unit.id.startsWith('guard_'))
    )
    .flatMap((unit) => {
      const target = getGalleryGuardTarget(unit, units);
      if (!target) return [];
      const distanceToTarget = Math.abs(unit.x - target.x) + Math.abs(unit.y - target.y);
      let action: GalleryEnemyIntent['action'] = distanceToTarget <= unit.range ? 'attack' : 'advance';
      if (unit.role === 'protector') action = target.id.startsWith('cover_') && distanceToTarget === 0 ? 'hold' : 'advance';
      if (unit.role === 'interceptor' && target.id !== 'milo') action = 'intercept';
      if (unit.role === 'breaker' && target.id === 'north_exit') action = 'block_exit';
      const actionText = {
        advance: 'advance toward',
        hold: 'hold beside',
        attack: 'attack',
        intercept: 'intercept',
        block_exit: 'block the route to',
      }[action];
      return [{
        unitId: unit.id,
        targetId: target.id,
        targetX: target.x,
        targetY: target.y,
        action,
        description: `${unit.name}: ${getGalleryGuardIntent(unit)} — ${actionText} ${target.id} at (${target.x + 1}, ${target.y + 1}).`,
      }];
    });
}

export function intentStillTargetsMilo(
  intent: GalleryEnemyIntent,
  milo: Pick<GridUnitState, 'x' | 'y'>
): boolean {
  return intent.targetId !== 'milo' || (intent.targetX === milo.x && intent.targetY === milo.y);
}

export function shouldGalleryGuardAdvance(
  guard: Pick<GridUnitState, 'role'>,
  distanceToTarget: number,
  attackRange: number
): boolean {
  return guard.role === 'protector' || guard.role === 'breaker'
    ? distanceToTarget > 0
    : distanceToTarget > attackRange;
}
