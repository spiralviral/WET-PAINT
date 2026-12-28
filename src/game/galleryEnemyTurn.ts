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
import { buildGalleryEnemyIntents, getGalleryGuardTarget, intentStillTargetsMilo, shouldGalleryGuardAct, shouldGalleryGuardAdvance } from './galleryTactics';
import { applyEffects, getEffectiveSkill, getReputationMod, triggerScarRoll } from './engine';
import { pickOne, roll2d6, rollDie } from './rng';

import { checkGridNerve, isAdjacentToCover, logRoll, manhattan, pushGridLog } from './galleryGridSupport';
export function gridEndTurn(input: GameState): GameState {
  if (
    !input.gridCombat ||
    input.screen !== 'GRID_COMBAT' ||
    input.gridCombat.turn !== 'player' ||
    input.gridCombat.bargainOffer?.active
  ) {
    return input;
  }
  let state = input;
  let grid = state.gridCombat!;
  const units = grid.units.map((u) => ({ ...u }));
  const milo = units.find((u) => u.id === 'milo');
  if (!milo) return state;

  // Diallo (grid ally) fires a steady covering shot at the nearest active enemy each round
  const kale = units.find((u) => u.id === 'kale' && u.status === 'active');
  const firstEnemyTarget = units
    .filter((u) => u.team === 'enemy' && (u.status === 'active' || u.status === 'shaken'))
    .sort((a, b) => manhattan(kale?.x ?? 0, kale?.y ?? 0, a.x, a.y) - manhattan(kale?.x ?? 0, kale?.y ?? 0, b.x, b.y))[0];
  if (kale && firstEnemyTarget) {
    const kd = rollDie(state.rng, 2);
    state = { ...state, rng: kd.rng };
    const kDmg = kd.value;
    firstEnemyTarget.hp = Math.max(0, firstEnemyTarget.hp - kDmg);
    firstEnemyTarget.nerve = Math.max(0, firstEnemyTarget.nerve - 1);
    let kaleFirstFall = false;
    if (firstEnemyTarget.hp === 0) {
      firstEnemyTarget.status = 'defeated';
      if (!grid.firstFallHappened) {
        kaleFirstFall = true;
        grid = { ...grid, firstFallHappened: true };
      }
    }
    grid = pushGridLog(
      grid,
      'companion',
      `Diallo fires covering shot at ${firstEnemyTarget.name} for ${kDmg} damage (−1 nerve).${firstEnemyTarget.hp === 0 ? ' Down!' : ''}`
    );
    state = checkGridNerve({ ...state, gridCombat: { ...grid, units } }, kaleFirstFall);
    if (state.screen !== 'GRID_COMBAT' || state.gridCombat?.bargainOffer?.active) return state;
    grid = state.gridCombat!;
    // Re-sync local units array after nerve check
    units.splice(0, units.length, ...grid.units.map((u) => ({ ...u })));
  }

  // Enemies step toward Milo (preferring adjacent cover) and fire/strike if in range
  const enemies = units.filter((u) =>
    u.team === 'enemy' && (u.status === 'active' || u.status === 'shaken') && shouldGalleryGuardAct(state, u)
  );
  let blockedUsed = grid.shieldActive;

  for (const e of enemies) {
    const miloRef = units.find((u) => u.id === 'milo');
    if (!miloRef) break;
    const intent = grid.enemyIntents?.find((entry) => entry.unitId === e.id);
    const movementTarget = intent
      ? { id: intent.targetId, x: intent.targetX, y: intent.targetY }
      : getGalleryGuardTarget(e, units) ?? miloRef;
    let targetDistance = manhattan(e.x, e.y, movementTarget.x, movementTarget.y);
    if (e.role === 'protector' && movementTarget.id.startsWith('cover_') && targetDistance === 0) {
      targetDistance = 0;
    }
    if (shouldGalleryGuardAdvance(e, targetDistance, e.range)) {
      const dx = Math.sign(movementTarget.x - e.x);
      const dy = Math.sign(movementTarget.y - e.y);
      const candidates = e.role === 'flanker'
        ? [{ x: e.x, y: e.y + dy }, { x: e.x + dx, y: e.y }, { x: e.x + dx, y: e.y + dy }]
        : [{ x: e.x + dx, y: e.y }, { x: e.x, y: e.y + dy }, { x: e.x + dx, y: e.y + dy }];
      for (const c of candidates) {
        if (
          c.x >= 0 && c.x < GRID_SIZE && c.y >= 0 && c.y < GRID_SIZE &&
          !(c.x === e.x && c.y === e.y) &&
          !GALLERY_COVER_TILES.some((cv) => cv.x === c.x && cv.y === c.y) &&
          !units.some((ou) => ou.id !== e.id && (ou.status === 'active' || ou.status === 'shaken') && ou.x === c.x && ou.y === c.y)
        ) {
          e.x = c.x;
          e.y = c.y;
          e.inCover = isAdjacentToCover(e.x, e.y);
          break;
        }
      }
    }

    const attackDistance = manhattan(e.x, e.y, miloRef.x, miloRef.y);
    const announcedAttack = intent ? intent.action === 'attack' : attackDistance <= e.range;
    const targetStayedPut = !intent || intentStillTargetsMilo(intent, miloRef);
    if (announcedAttack && targetStayedPut && attackDistance <= e.range) {
      if (blockedUsed) {
        blockedUsed = false;
        grid = pushGridLog(grid, 'companion', `Companion shield blocks ${e.name}’s swing!`);
        continue;
      }
      const d20 = rollDie(state.rng, 20);
      state = { ...state, rng: d20.rng };
      const target = 9 + (milo.inCover ? COVER_DEFENSE_BONUS : 0) + (e.offBalance || grid.breakerCut ? 2 : 0);
      e.offBalance = false;
      const hit = d20.value >= target;

      state = logRoll(state, {
        label: `${e.name} attacks Milo`,
        die: 'd20',
        rolls: [d20.value],
        target,
        total: d20.value,
        outcome: hit ? 'Hit' : 'Missed',
      });

      if (hit) {
        const dmgDie = rollDie(state.rng, 3);
        state = { ...state, rng: dmgDie.rng };
        const dmg = dmgDie.value;
        if (state.composure === 0) {
          grid = pushGridLog(grid, 'enemy', `${e.name} drops Milo at 0 Composure. Aoife or Biscuit must pull him clear.`);
          return {
            ...state,
            gridCombat: { ...grid, units, turn: 'rescue', miloDowned: true, hasMoved: false, hasActed: false },
          };
        }
        const nextComp = Math.max(0, state.composure - dmg);
        milo.hp = nextComp;
        state = { ...state, composure: nextComp };
        grid = pushGridLog(grid, 'enemy', `${e.name} clips Milo (${d20.value} vs ${target}) for −${dmg} Composure.`);
        if (nextComp === 0) {
          state = triggerScarRoll({ ...state, gridCombat: { ...grid, units } }, `${e.name}’s hit`).state;
          grid = state.gridCombat!;
          // Stop enemy loop so a second enemy cannot immediately down Milo in the same round!
          return {
            ...state,
            gridCombat: {
              ...grid,
              units,
              shieldActive: false,
              round: grid.round + 1,
              hasMoved: false,
              hasActed: false,
              ...({ actionsLeft: state.partyMode === 'three' ? 2 : 1 } as Partial<GridCombatState>),
            } as GridCombatState,
          };
        }
      } else {
        grid = pushGridLog(grid, 'enemy', `${e.name} misses Milo${milo.inCover ? ' behind cover (+3 def)' : ''} (${d20.value} vs ${target}).`);
      }
    } else if (announcedAttack && !targetStayedPut) {
      grid = pushGridLog(grid, 'milo', `Milo slips the telegraphed strike from ${e.name} by leaving the announced tile.`);
    }
  }

  return {
    ...state,
    gridCombat: {
      ...grid,
      units,
      enemyIntents: buildGalleryEnemyIntents(
        units,
        typeof state.flags.ch4_guard_condition === 'string' ? state.flags.ch4_guard_condition : undefined,
        Boolean(state.flags.ch4_gallery_guards_awake)
      ),
      shieldActive: false,
      round: grid.round + 1,
      hasMoved: false,
      hasActed: false,
      ...({ actionsLeft: state.partyMode === 'three' ? 2 : 1 } as Partial<GridCombatState>),
    } as GridCombatState,
  };
}

