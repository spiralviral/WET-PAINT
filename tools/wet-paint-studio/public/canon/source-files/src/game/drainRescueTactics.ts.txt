import type {
  DrainPursuerState,
  DrainRescueState,
  DrainResidentState,
} from '../types/drainRescue';
import { DRAIN_RESCUE_LAYOUT } from './drainRescueLayout';

export { DRAIN_RESCUE_LAYOUT };
export const BOARD_SIZE = DRAIN_RESCUE_LAYOUT.gridSize;
export const RESCUE_GATE = DRAIN_RESCUE_LAYOUT.rescueGate;
export const PLANK_POINT = DRAIN_RESCUE_LAYOUT.plankPoint;
export const MAIN_EXITS = DRAIN_RESCUE_LAYOUT.mainExits;
export const BACK_EXITS = DRAIN_RESCUE_LAYOUT.backExits;

export function distance(ax: number, ay: number, bx: number, by: number): number {
  return Math.abs(ax - bx) + Math.abs(ay - by);
}

function livePursuers(drain: DrainRescueState): DrainPursuerState[] {
  return drain.pursuers.filter((p) => !p.defeated);
}

function nearestTrappedResident(
  drain: DrainRescueState,
  x: number,
  y: number
): DrainResidentState | undefined {
  return drain.residents
    .filter((r) => r.status === 'trapped')
    .sort((a, b) => distance(x, y, a.x, a.y) - distance(x, y, b.x, b.y) || a.id.localeCompare(b.id))[0];
}

export function nearestMainExit(x: number, y: number): { x: number; y: number } {
  return [...MAIN_EXITS].sort(
    (a, b) => distance(x, y, a.x, a.y) - distance(x, y, b.x, b.y)
  )[0];
}

export function withPlannedIntents(drain: DrainRescueState): DrainRescueState {
  return {
    ...drain,
    pursuers: drain.pursuers.map((p) => {
      if (p.defeated) return p;
      if (p.role === 'lantern_bearer') {
        const strike = distance(p.x, p.y, drain.miloX, drain.miloY) <= 1;
        return {
          ...p,
          intent: strike ? 'strike_milo' : 'approach_milo',
          intentText: strike ? (p.offBalance ? 'Telegraphs a weakened baton strike at Milo (off balance).' : 'Telegraphs a baton strike at Milo.') : 'Sweeps the culvert and closes on Milo.',
          targetResidentId: undefined,
        };
      }
      if (p.role === 'stair_blocker') {
        const atExit = MAIN_EXITS.some((e) => e.x === p.x && e.y === p.y);
        return {
          ...p,
          intent: atExit ? 'hold_stairs' : 'take_stairs',
          intentText: atExit ? 'Holds the north stair mouth.' : 'Moves to block the north stairs.',
          targetResidentId: undefined,
        };
      }
      const target = nearestTrappedResident(drain, p.x, p.y);
      if (!target) {
        return {
          ...p,
          intent: 'approach_milo',
          intentText: 'Leaves the grate and moves to intercept Milo.',
          targetResidentId: undefined,
        };
      }
      const grab = distance(p.x, p.y, target.x, target.y) <= 1;
      return {
        ...p,
        intent: grab ? 'grab_resident' : 'approach_resident',
        intentText: grab
          ? `Will seize ${target.label} at the next opening.`
          : `Moves to cut off ${target.label}.`,
        targetResidentId: target.id,
      };
    }),
  };
}

export function isBlockedTile(drain: DrainRescueState, x: number, y: number, exceptId?: string): boolean {
  if (livePursuers(drain).some((p) => p.id !== exceptId && p.x === x && p.y === y)) return true;
  if (drain.residents.some((r) => r.status === 'trapped' && r.x === x && r.y === y)) return true;
  return false;
}

export function moveOneStep(
  pursuer: DrainPursuerState,
  goal: { x: number; y: number },
  drain: DrainRescueState
): DrainPursuerState {
  const candidates = [
    { x: pursuer.x + Math.sign(goal.x - pursuer.x), y: pursuer.y },
    { x: pursuer.x, y: pursuer.y + Math.sign(goal.y - pursuer.y) },
  ].filter(
    (p) =>
      p.x >= 0 && p.x < BOARD_SIZE && p.y >= 0 && p.y < BOARD_SIZE &&
      (p.x !== pursuer.x || p.y !== pursuer.y) &&
      !isBlockedTile(drain, p.x, p.y, pursuer.id) &&
      !(p.x === drain.miloX && p.y === drain.miloY)
  );
  candidates.sort(
    (a, b) => distance(a.x, a.y, goal.x, goal.y) - distance(b.x, b.y, goal.x, goal.y)
  );
  const next = candidates[0];
  return next ? { ...pursuer, x: next.x, y: next.y } : pursuer;
}

export function moveTowardResident(
  pursuer: DrainPursuerState,
  resident: DrainResidentState,
  drain: DrainRescueState
): DrainPursuerState {
  const goals = [
    { x: resident.x - 1, y: resident.y },
    { x: resident.x + 1, y: resident.y },
    { x: resident.x, y: resident.y - 1 },
    { x: resident.x, y: resident.y + 1 },
  ].filter(
    (p) =>
      p.x >= 0 && p.x < BOARD_SIZE && p.y >= 0 && p.y < BOARD_SIZE &&
      !isBlockedTile(drain, p.x, p.y, pursuer.id) &&
      !(p.x === drain.miloX && p.y === drain.miloY)
  );
  goals.sort(
    (a, b) => distance(pursuer.x, pursuer.y, a.x, a.y) - distance(pursuer.x, pursuer.y, b.x, b.y)
  );
  const goal = goals[0];
  return goal ? moveOneStep(pursuer, goal, drain) : pursuer;
}

