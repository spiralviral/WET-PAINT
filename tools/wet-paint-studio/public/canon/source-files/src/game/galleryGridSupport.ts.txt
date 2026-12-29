import {
  YUKIMED_TRUTHS,
  BETTER_MILO_CARDS,
  CARD_SCENERY_TRICK,
  COVER_DEFENSE_BONUS,
  GALLERY_COVER_TILES,
  GALLERY_ENEMY_UNITS,
  GALLERY_EXIT_TILES,
  GALLERY_SCENERY_TRICKS,
  GRID_MOVE_RANGE,
  GRID_SIZE,
  MILO_CARDS,
} from '../data/encountersData';
import { RESCUE_SCENES, type CompanionId } from '../data/companions';
import { OUTCOME_COPY } from '../data/encounters';
import { DIFFICULTY, moodFromTotal } from '../data/rules';
import { OPENING_NODES } from '../data/story';
import type {
  CardDuelState,
  CombatOutcome,
  GameState,
  GridCombatState,
  GridUnitState,
  RollLogEntry,
} from '../types/game';
import { evaluateCompanionOrder } from './companionLogic';
import { prepareGalleryGuardSetup } from './galleryGuardSetup';
import { buildGalleryEnemyIntents, getGalleryGuardTarget, intentStillTargetsMilo, shouldGalleryGuardAct } from './galleryTactics';
import { applyEffects, getEffectiveSkill, getReputationMod, triggerScarRoll } from './engine';
import { pickOne, roll2d6, rollDie } from './rng';

export function logRoll(state: GameState, entry: Omit<RollLogEntry, 'id' | 'atScene'>): GameState {
  const full: RollLogEntry = {
    ...entry,
    id: state.nextRollId,
    atScene: state.location,
  };
  return {
    ...state,
    latestRoll: full,
    rollLog: [full, ...state.rollLog].slice(0, 40),
    nextRollId: state.nextRollId + 1,
  };
}

export function isCoverTile(x: number, y: number): boolean {
  return GALLERY_COVER_TILES.some((t) => t.x === x && t.y === y);
}

export function isExitTile(x: number, y: number): boolean {
  return GALLERY_EXIT_TILES.some((t) => t.x === x && t.y === y);
}

export function manhattan(ax: number, ay: number, bx: number, by: number): number {
  return Math.abs(ax - bx) + Math.abs(ay - by);
}

export function isAdjacentToCover(x: number, y: number): boolean {
  return GALLERY_COVER_TILES.some((c) => manhattan(x, y, c.x, c.y) === 1);
}

export function getReachableTiles(grid: GridCombatState, unitId: string): Array<{ x: number; y: number }> {
  const unit = grid.units.find((u) => u.id === unitId);
  if (!unit) return [];
  const occupied = new Set(
    grid.units
      .filter((u) => u.id !== unitId && (u.status === 'active' || u.status === 'shaken'))
      .map((u) => `${u.x},${u.y}`)
  );
  const blocked = new Set(GALLERY_COVER_TILES.map((c) => `${c.x},${c.y}`));
  const result: Array<{ x: number; y: number }> = [];

  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      const dist = manhattan(unit.x, unit.y, x, y);
      if (dist > 0 && dist <= unit.move && !occupied.has(`${x},${y}`) && !blocked.has(`${x},${y}`)) {
        result.push({ x, y });
      }
    }
  }
  return result;
}

export function pushGridLog(grid: GridCombatState, actor: GridCombatState['log'][number]['actor'], text: string): GridCombatState {
  return {
    ...grid,
    log: [{ id: grid.nextEntryId, actor, text }, ...grid.log],
    nextEntryId: grid.nextEntryId + 1,
  };
}

export function refreshGalleryEnemyIntents(state: GameState): GameState {
  if (!state.gridCombat) return state;
  return {
    ...state,
    gridCombat: {
      ...state.gridCombat,
      enemyIntents: buildGalleryEnemyIntents(
        state.gridCombat.units,
        typeof state.flags.ch4_guard_condition === 'string' ? state.flags.ch4_guard_condition : undefined,
        Boolean(state.flags.ch4_gallery_guards_awake)
      ),
    },
  };
}

export function wakeGalleryGuards(state: GameState): GameState {
  if (!state.gridCombat) return state;
  if (state.flags.ch4_guard_condition !== 'asleep' || state.flags.ch4_gallery_guards_awake) {
    return refreshGalleryEnemyIntents(state);
  }
  const grid = pushGridLog(state.gridCombat, 'enemy', 'The noise carries through the gallery. All four guards wake and take their positions.');
  return refreshGalleryEnemyIntents({
    ...state,
    flags: { ...state.flags, ch4_gallery_guards_awake: true },
    gridCombat: grid,
  });
}

export function finishGrid(state: GameState, outcome: CombatOutcome): GameState {
  const copy = OUTCOME_COPY[outcome];
  const returnId = typeof state.flags.story_return_node === 'string' ? state.flags.story_return_node : null;
  if (!state.flags.is_test_encounter && returnId) {
    const nextNode = OPENING_NODES[returnId];
    if (nextNode) {
      return {
        ...state,
        screen: 'STORY',
        currentNodeId: nextNode.id,
        location: nextNode.location,
        timeOfDay: nextNode.timeOfDay,
        clockLabel: nextNode.clockLabel,
        seenLineCount: 1,
        inspectedChoiceIds: [],
        lastOutcome: outcome,
        flags: { ...state.flags, story_return_node: '' },
        lastReaction: {
          title: copy.headline,
          text: copy.caption,
          effectLine: `Returned from 8×8 grid (${outcome.replace('_', ' ')})`,
        },
        gridCombat: state.gridCombat ? { ...pushGridLog(state.gridCombat, 'system', copy.headline), outcome } : null,
      };
    }
  }
  return {
    ...state,
    screen: 'SUMMARY',
    lastOutcome: outcome,
    summaryNote: copy.caption,
    gridCombat: state.gridCombat ? { ...pushGridLog(state.gridCombat, 'system', copy.headline), outcome } : null,
  };
}

export function checkGridNerve(input: GameState, firstFallNow: boolean): GameState {
  let state = input;
  if (!state.gridCombat) return state;
  let grid = state.gridCombat;
  const units = grid.units.map((u) => ({ ...u }));

  for (const u of units) {
    if (u.team !== 'enemy' || (u.status !== 'active' && u.status !== 'shaken')) continue;
    if (u.nerve <= 0) {
      u.status = 'stood_down';
      grid = pushGridLog(grid, 'enemy', `${u.name} lowers his grip. “Keep the damn mural.”`);
      continue;
    }
    const needFirst = firstFallNow && !u.firstFallChecked;
    const needHalf = u.hp <= Math.ceil(u.maxHp / 2) && !u.halfStrengthChecked;
    if (needFirst || needHalf) {
      if (needFirst) u.firstFallChecked = true;
      if (needHalf) u.halfStrengthChecked = true;
      const roll = roll2d6(state.rng);
      state = { ...state, rng: roll.rng };
      const target = u.nerve + 4;
      const fled = roll.total >= target + 3;
      const shaken = roll.total > target;
      state = logRoll(state, {
        label: `${u.name} nerve`,
        die: '2d6',
        rolls: [...roll.rolls],
        target,
        total: roll.total,
        outcome: fled ? 'Flees' : shaken ? 'Shaken' : 'Holds',
      });
      if (fled) {
        u.status = 'fled';
        grid = pushGridLog(grid, 'enemy', `${u.name} breaks nerve (${roll.total} vs ${target}) and bolts out the north door.`);
      } else if (shaken) {
        u.status = 'shaken';
        u.nerve = Math.max(0, u.nerve - 2);
        grid = pushGridLog(grid, 'enemy', `${u.name} is shaken (${roll.total} vs ${target}).`);
        if (!grid.bargainOffer) {
          grid = {
            ...grid,
            bargainOffer: {
              active: true,
              enemyName: u.name,
              prompt: `${u.name} backs behind a glass plinth. “Take the north exit and I’ll lock the hall behind you.”`,
              costText: 'Ends fight immediately. Law −1 · Debt +1.',
            },
          };
        }
      }
    }
  }

  state = { ...state, gridCombat: { ...grid, units } };
  const liveEnemies = units.filter((u) => u.team === 'enemy' && (u.status === 'active' || u.status === 'shaken'));
  if (liveEnemies.length === 0) {
    const anyDefeated = units.some((u) => u.team === 'enemy' && u.status === 'defeated');
    return finishGrid(state, anyDefeated ? 'fought_through' : 'enemies_fled');
  }
  return state;
}

