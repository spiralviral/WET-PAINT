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

import { checkGridNerve, finishGrid, getReachableTiles, isAdjacentToCover, isExitTile, logRoll, manhattan, pushGridLog, refreshGalleryEnemyIntents, wakeGalleryGuards } from './galleryGridSupport';
export function startGridGalleryEncounter(input: GameState): GameState {
  let state = input;
  const repMod = getReputationMod(state);
  const moodD = roll2d6(state.rng);
  state = { ...state, rng: moodD.rng };
  const moodTotal = moodD.total + repMod;
  const moodInfo = moodFromTotal(moodTotal);

  const units: GridUnitState[] = [
    {
      id: 'milo',
      name: 'Milo',
      team: 'player',
      x: 3,
      y: 7,
      hp: state.composure,
      maxHp: state.maxComposure,
      nerve: 10,
      maxNerve: 10,
      move: GRID_MOVE_RANGE,
      range: 2,
      damageMin: 2,
      damageMax: 4,
      status: 'active' as const,
      offBalance: false,
      firstFallChecked: false,
      halfStrengthChecked: false,
      inCover: false,
    },
    ...(state.party.includes('kale') && state.companionStatus.kale === 'active' ? [{
      id: 'kale',
      name: 'Inspector Diallo',
      team: 'companion' as const,
      companionId: 'kale' as const,
      x: 2,
      y: 6,
      hp: 8,
      maxHp: 8,
      nerve: 8,
      maxNerve: 8,
      move: GRID_MOVE_RANGE,
      range: 3,
      damageMin: 2,
      damageMax: 3,
      status: 'active' as const,
      offBalance: false,
      firstFallChecked: false,
      halfStrengthChecked: false,
      inCover: isAdjacentToCover(2, 6),
    },] : []),
    ...GALLERY_ENEMY_UNITS.map((u) => ({
      ...u,
      status: 'active' as const,
      offBalance: false,
      firstFallChecked: false,
      halfStrengthChecked: false,
      inCover: isAdjacentToCover(u.x, u.y),
    })),
  ];

  const guardSetup = prepareGalleryGuardSetup(state, units);
  const grid: GridCombatState = {
    encounterId: 'test_grid_gallery',
    round: 1,
    turn: 'player',
    units: guardSetup.units,
    selectedUnitId: 'milo',
    hasMoved: false,
    hasActed: false,
    usedScenery: [],
    firstFallHappened: false,
    breakerCut: false,
    miloDowned: false,
    shieldActive: false,
    mood: {
      rolls: moodD.rolls,
      reputationMod: repMod,
      total: moodTotal,
      mood: moodInfo.mood,
      summary: moodInfo.summary,
    },
    bargainOffer: null,
    lastCompanionFeedback: null,
    outcome: null,
    log: [
      {
        id: 2,
        actor: 'scene',
        text: `8×8 Koru Bellhouse Gallery set piece. Deputy Registrar Ndlovu and four guards hold the hall. Display cases grant +3 defence cover. ${guardSetup.description} Reach an exit at top or break Ndlovu’s line.`,
      },
      {
        id: 1,
        actor: 'system',
        text: `Mood roll (2d6${repMod === 0 ? '' : repMod > 0 ? ` +${repMod}` : ` ${repMod}`}): ${moodTotal} — ${moodInfo.mood}.`,
      },
    ],
    nextEntryId: 3,
    enemyIntents: buildGalleryEnemyIntents(
      guardSetup.units,
      typeof state.flags.ch4_guard_condition === 'string' ? state.flags.ch4_guard_condition : undefined,
      Boolean(state.flags.ch4_gallery_guards_awake)
    ),
  };

  state = {
    ...state,
    screen: 'GRID_COMBAT',
    location: 'Koru Bellhouse Gallery (8×8)',
    clockLabel: '11:20 PM',
    gridCombat: grid,
    combat: null,
    cardDuel: null,
  };

  return logRoll(state, {
    label: 'Gallery mood check',
    die: '2d6',
    rolls: [...moodD.rolls],
    modifier: repMod,
    modifierLabel: 'Reputation',
    total: moodTotal,
    outcome: moodInfo.mood,
  });
}

export function gridMoveMilo(input: GameState, x: number, y: number): GameState {
  if (!input.gridCombat || input.gridCombat.turn !== 'player' || input.gridCombat.hasMoved) return input;
  const grid = input.gridCombat;
  const milo = grid.units.find((u) => u.id === 'milo');
  if (!milo) return input;
  const valid = getReachableTiles(grid, 'milo').some((t) => t.x === x && t.y === y);
  if (!valid) return input;

  const inCover = isAdjacentToCover(x, y);
  const units = grid.units.map((u) =>
    u.id === 'milo' ? { ...u, x, y, inCover } : u
  );
  let nextGrid = pushGridLog(
    { ...grid, units, hasMoved: true },
    'milo',
    `Milo moves to (${x + 1},${y + 1})${inCover ? ' beside cover (+3 defence)' : ''}.`
  );

  if (isExitTile(x, y)) {
    return finishGrid({ ...input, gridCombat: nextGrid }, 'escaped');
  }
  return { ...input, gridCombat: nextGrid };
}

export function gridAttackEnemy(input: GameState, enemyId: string): GameState {
  if (!input.gridCombat || input.gridCombat.turn !== 'player' || input.gridCombat.hasActed) return input;
  let state = input;
  let grid = state.gridCombat!;
  const milo = grid.units.find((u) => u.id === 'milo');
  const enemy = grid.units.find((u) => u.id === enemyId && u.team === 'enemy' && (u.status === 'active' || u.status === 'shaken'));
  if (!milo || !enemy) return state;

  const dist = manhattan(milo.x, milo.y, enemy.x, enemy.y);
  if (dist > milo.range) {
    return {
      ...state,
      gridCombat: pushGridLog(grid, 'system', `Too far to strike ${enemy.name} (range ${milo.range}, distance ${dist}). Move closer first.`),
    };
  }

  const d20 = rollDie(state.rng, 20);
  state = { ...state, rng: d20.rng };
  const hands = getEffectiveSkill(state, 'hands');
  const coverMod = enemy.inCover ? COVER_DEFENSE_BONUS : 0;
  const target = DIFFICULTY.normal - 3 + coverMod; // Base 9, +3 if enemy is behind cover!
  const total = d20.value + hands;
  const hit = total >= target;

  state = logRoll(state, {
    label: `Grid strike vs ${enemy.name}`,
    die: 'd20',
    rolls: [d20.value],
    modifier: hands,
    modifierLabel: coverMod > 0 ? `Hands (cover +${coverMod} def)` : 'Hands',
    target,
    total,
    outcome: hit ? 'Hit' : 'Blocked by cover',
  });

  const units = grid.units.map((u) => ({ ...u }));
  const targetUnit = units.find((u) => u.id === enemyId)!;
  let firstFallNow = false;

  if (hit) {
    const dmgDie = rollDie(state.rng, 4);
    state = { ...state, rng: dmgDie.rng };
    const dmg = Math.max(1, dmgDie.value + Math.max(0, hands));
    targetUnit.hp = Math.max(0, targetUnit.hp - dmg);
    targetUnit.offBalance = true;
    if (targetUnit.hp === 0) {
      targetUnit.status = 'defeated';
      if (!grid.firstFallHappened) {
        firstFallNow = true;
        grid = { ...grid, firstFallHappened: true };
      }
    }
    grid = pushGridLog(
      grid,
      'milo',
      `Milo hits ${enemy.name} (${total} vs ${target}) for ${dmg} damage.${targetUnit.hp === 0 ? ' Down!' : ''}`
    );
  } else {
    grid = pushGridLog(
      grid,
      'milo',
      `Strike glances off ${enemy.inCover ? 'the display-case cover (+3 defence)' : 'his guard'} (${total} vs ${target}).`
    );
  }

  const prevActionsLeft = (grid as GridCombatState & { actionsLeft?: number }).actionsLeft ?? (state.partyMode === 'three' ? 2 : 1);
  const nextActionsLeft = Math.max(0, prevActionsLeft - 1);
  const extraNote = nextActionsLeft > 0 ? ' (Party of 4 bonus: 1 extra action left!)' : '';
  if (extraNote) {
    grid = pushGridLog(grid, 'system', `Three-companion bonus:${extraNote}`);
  }
  state = {
    ...state,
    gridCombat: {
      ...grid,
      units,
      hasActed: nextActionsLeft === 0,
      ...( { actionsLeft: nextActionsLeft } as Partial<GridCombatState> ),
    } as GridCombatState,
  };
  state = wakeGalleryGuards(state);
  state = checkGridNerve(state, firstFallNow);
  return refreshGalleryEnemyIntents(state);
}

export function gridUseScenery(input: GameState, trickId: string): GameState {
  if (!input.gridCombat || input.gridCombat.turn !== 'player' || input.gridCombat.hasActed) return input;
  const grid = input.gridCombat;
  if (grid.usedScenery.includes(trickId)) return input;
  const def = GALLERY_SCENERY_TRICKS.find((t) => t.id === trickId);
  if (!def) return input;

  const units = grid.units.map((u) => ({ ...u }));
  let breakerCut = grid.breakerCut;

  if (trickId === 'breaker_switch') {
    breakerCut = true;
    units.forEach((u) => {
      if (u.team === 'enemy' && (u.status === 'active' || u.status === 'shaken')) {
        u.nerve = Math.max(0, u.nerve - 2);
        u.offBalance = true;
      }
    });
  } else {
    const firstEnemy = units.find((u) => u.team === 'enemy' && (u.status === 'active' || u.status === 'shaken'));
    if (firstEnemy) {
      firstEnemy.nerve = Math.max(0, firstEnemy.nerve - 2);
      firstEnemy.offBalance = true;
    }
  }

  const nextGrid = pushGridLog(
    {
      ...grid,
      units,
      breakerCut,
      usedScenery: [...grid.usedScenery, trickId],
      hasActed: true,
    },
    'scene',
    `No roll: ${def.label}. ${def.effectText}`
  );
  return refreshGalleryEnemyIntents(checkGridNerve(wakeGalleryGuards({ ...input, gridCombat: nextGrid }), false));
}

export function gridGiveOrder(input: GameState, companionId: CompanionId, orderId: string): GameState {
  if (!input.gridCombat || input.gridCombat.turn !== 'player' || input.gridCombat.hasActed) return input;
  const res = evaluateCompanionOrder(input, companionId, orderId);
  let state = res.state;
  let grid = state.gridCombat!;
  const units = grid.units.map((u) => ({ ...u }));

  const firstEnemy = units.find((u) => u.team === 'enemy' && (u.status === 'active' || u.status === 'shaken'));
  let firstFallNow = false;
  if (res.feedback.obeyed && firstEnemy) {
    if (res.nerveDrop > 0) firstEnemy.nerve = Math.max(0, firstEnemy.nerve - res.nerveDrop);
    if (res.enemyDamage > 0) {
      firstEnemy.hp = Math.max(0, firstEnemy.hp - res.enemyDamage);
      if (firstEnemy.hp === 0) {
        firstEnemy.status = 'defeated';
        if (!grid.firstFallHappened) {
          firstFallNow = true;
          grid = { ...grid, firstFallHappened: true };
        }
      }
    }
  }

  grid = pushGridLog(
    {
      ...grid,
      units,
      shieldActive: grid.shieldActive || res.shieldGranted,
      lastCompanionFeedback: res.feedback,
      hasActed: true,
    },
    'companion',
    res.feedback.obeyed
      ? `${res.feedback.companionName}: ${res.feedback.reason}`
      : `${res.feedback.companionName} REFUSED (${res.feedback.orderLabel}): ${res.feedback.reason}`
  );

  return refreshGalleryEnemyIntents(checkGridNerve(wakeGalleryGuards({ ...state, gridCombat: grid }), firstFallNow));
}

export function gridBargain(input: GameState, accept: boolean): GameState {
  if (!input.gridCombat || !input.gridCombat.bargainOffer) return input;
  let state = input;
  if (accept) {
    state = applyEffects(state, { traits: { law: -1 }, debt: 1 });
    return finishGrid(state, 'bargained');
  }
  return {
    ...state,
    gridCombat: {
      ...pushGridLog(state.gridCombat!, 'milo', 'You refuse the gallery truce.'),
      bargainOffer: null,
    },
  };
}

