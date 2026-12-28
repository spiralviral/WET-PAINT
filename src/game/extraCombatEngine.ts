import {
  ASHAMED_TRUTHS,
  BETTER_MILO_CARDS,
  BRANT_EXTRA_GUARDS,
  CARD_SCENERY_TRICK,
  COVER_DEFENSE_BONUS,
  DRAIN_RESIDENTS_BASE,
  GALLERY_COVER_TILES,
  GALLERY_ENEMY_UNITS,
  GALLERY_EXIT_TILES,
  GALLERY_SCENERY_TRICKS,
  GRID_MOVE_RANGE,
  GRID_SIZE,
  MILO_CARDS,
  SABLE_CARDS,
  SABLE_SCENERY_TRICK,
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
import { applyEffects, getEffectiveSkill, getReputationMod, triggerScarRoll } from './engine';
import { pickOne, roll2d6, rollDie } from './rng';

function logRoll(state: GameState, entry: Omit<RollLogEntry, 'id' | 'atScene'>): GameState {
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

export function startGridGalleryEncounter(
  input: GameState,
  variant: 'gallery' | 'drain_chase' | 'brant_gallery' = 'gallery'
): GameState {
  let state = input;
  const repMod = getReputationMod(state);
  const moodD = roll2d6(state.rng);
  state = { ...state, rng: moodD.rng };
  const moodTotal = moodD.total + repMod;
  const moodInfo = moodFromTotal(moodTotal);

  const evidenceCount =
    (state.flags.room_mud_seen ? 1 : 0) +
    (state.flags.room_stamp_seen ? 1 : 0) +
    (state.flags.ledger_page ? 1 : 0) +
    (state.trust.biscuit >= 6 ? 1 : 0);

  const enemyDefs =
    variant === 'brant_gallery'
      ? [...GALLERY_ENEMY_UNITS, ...BRANT_EXTRA_GUARDS]
      : GALLERY_ENEMY_UNITS;

  const nervePenalty = variant === 'brant_gallery' ? Math.min(2, Math.floor(evidenceCount / 2)) : 0;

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
      status: 'active',
      offBalance: false,
      firstFallChecked: false,
      halfStrengthChecked: false,
      inCover: false,
    },
    {
      id: 'kale',
      name: 'Kale',
      team: 'companion',
      companionId: 'kale',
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
      status: 'active',
      offBalance: false,
      firstFallChecked: false,
      halfStrengthChecked: false,
      inCover: isAdjacentToCover(2, 6),
    },
    ...enemyDefs.map((u) => ({
      ...u,
      nerve: Math.max(1, u.nerve - nervePenalty),
      status: 'active' as const,
      offBalance: false,
      firstFallChecked: false,
      halfStrengthChecked: false,
      inCover: isAdjacentToCover(u.x, u.y),
    })),
  ];

  const residents =
    variant === 'drain_chase'
      ? DRAIN_RESIDENTS_BASE.map((r) => ({ ...r, rescued: false, lost: false }))
      : undefined;

  const introText =
    variant === 'drain_chase'
      ? 'Ch. 2 Storm Drain Chase (8×8): The tide rises 1 row every 2 turns. Step near residents to escort them north to the stairs — each lost resident costs Witnesses −2.'
      : variant === 'brant_gallery'
        ? `Ch. 4 Brant Gallery (8×8): Brant holds the hall with 4 guards. Evidence leverage: ${evidenceCount}/4${nervePenalty > 0 ? ` (−${nervePenalty} starting enemy nerve)` : ''}${evidenceCount >= 2 ? ' · Kale can arrest Brant cleanly!' : ''}.`
        : '8×8 Bellhouse Gallery set piece. Display cases grant +3 defence cover. Reach an exit at top or break Brant’s line.';

  const grid: GridCombatState = {
    encounterId:
      variant === 'drain_chase'
        ? 'ch2_drain_chase'
        : variant === 'brant_gallery'
          ? 'ch4_brant_gallery'
          : 'test_grid_gallery',
    variant,
    waterRow: variant === 'drain_chase' ? 7 : undefined,
    residents,
    evidenceCount: variant === 'brant_gallery' ? evidenceCount : undefined,
    brantArrested: false,
    round: 1,
    turn: 'player',
    units,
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
        text: introText,
      },
      {
        id: 1,
        actor: 'system',
        text: `Mood roll (2d6${repMod === 0 ? '' : repMod > 0 ? ` +${repMod}` : ` ${repMod}`}): ${moodTotal} — ${moodInfo.mood}.`,
      },
    ],
    nextEntryId: 3,
  };

  state = {
    ...state,
    screen: 'GRID_COMBAT',
    location:
      variant === 'drain_chase'
        ? 'Salt Chawl Storm Drains (8×8)'
        : variant === 'brant_gallery'
          ? 'Brant Display Gallery (8×8)'
          : 'Bellhouse Gallery (8×8)',
    clockLabel: variant === 'drain_chase' ? '11:40 PM' : variant === 'brant_gallery' ? '12:55 AM' : '11:20 PM',
    gridCombat: grid,
    combat: null,
    cardDuel: null,
  };

  return logRoll(state, {
    label: variant === 'drain_chase' ? 'Drain chase mood' : 'Gallery mood check',
    die: '2d6',
    rolls: [...moodD.rolls],
    modifier: repMod,
    modifierLabel: 'Reputation',
    total: moodTotal,
    outcome: moodInfo.mood,
  });
}

export function gridArrestBrant(input: GameState): GameState {
  if (!input.gridCombat || input.gridCombat.variant !== 'brant_gallery') return input;
  const ev = input.gridCombat.evidenceCount ?? 0;
  if (ev < 2) {
    return {
      ...input,
      gridCombat: pushGridLog(
        input.gridCombat,
        'system',
        `Kale needs at least 2 proofs (currently ${ev}/4) to cuff Brant cleanly.`
      ),
    };
  }
  const state = applyEffects(input, {
    traits: { law: 2 },
    trust: { kale: 1 },
    flags: { brant_arrested: true },
  });
  return finishGrid(
    {
      ...state,
      gridCombat: pushGridLog(
        { ...state.gridCombat!, brantArrested: true },
        'companion',
        'Kale slams the cuffs over Brant’s wrist using the foundry mud, stamp, and ledger proof. The four guards step aside.'
      ),
    },
    'talked_down'
  );
}

function pushGridLog(grid: GridCombatState, actor: GridCombatState['log'][number]['actor'], text: string): GridCombatState {
  return {
    ...grid,
    log: [{ id: grid.nextEntryId, actor, text }, ...grid.log],
    nextEntryId: grid.nextEntryId + 1,
  };
}

function finishGrid(state: GameState, outcome: CombatOutcome): GameState {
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

function checkGridNerve(input: GameState, firstFallNow: boolean): GameState {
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
  let residents = grid.residents ? grid.residents.map((r) => ({ ...r })) : undefined;
  let rescueNotes: string[] = [];
  if (residents) {
    for (const r of residents) {
      if (r.rescued || r.lost) continue;
      if (manhattan(x, y, r.x, r.y) <= 2) {
        r.y = Math.max(0, r.y - 2);
        if (r.y === 0) {
          r.rescued = true;
          rescueNotes.push(`${r.name} reaches the stairs safely!`);
        } else {
          rescueNotes.push(`${r.name} climbs toward row ${r.y + 1}.`);
        }
      }
    }
  }
  let nextGrid = pushGridLog(
    { ...grid, units, residents, hasMoved: true },
    'milo',
    `Milo moves to (${x + 1},${y + 1})${inCover ? ' beside cover (+3 defence)' : ''}.${rescueNotes.length > 0 ? ` ${rescueNotes.join(' ')}` : ''}`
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
  state = checkGridNerve(state, firstFallNow);
  return state;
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
  return checkGridNerve({ ...input, gridCombat: nextGrid }, false);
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

  return checkGridNerve({ ...state, gridCombat: grid }, firstFallNow);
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

  // Kale (grid ally) fires a steady covering shot at the nearest active enemy each round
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
      `Kale fires covering shot at ${firstEnemyTarget.name} for ${kDmg} damage (−1 nerve).${firstEnemyTarget.hp === 0 ? ' Down!' : ''}`
    );
    state = checkGridNerve({ ...state, gridCombat: { ...grid, units } }, kaleFirstFall);
    if (state.screen !== 'GRID_COMBAT' || state.gridCombat?.bargainOffer?.active) return state;
    grid = state.gridCombat!;
    // Re-sync local units array after nerve check
    units.splice(0, units.length, ...grid.units.map((u) => ({ ...u })));
  }

  // Enemies step toward Milo (preferring adjacent cover) and fire/strike if in range
  const enemies = units.filter((u) => u.team === 'enemy' && (u.status === 'active' || u.status === 'shaken'));
  let blockedUsed = grid.shieldActive;

  for (const e of enemies) {
    const miloRef = units.find((u) => u.id === 'milo');
    if (!miloRef) break;
    let dist = manhattan(e.x, e.y, miloRef.x, miloRef.y);
    if (dist > e.range) {
      // Simple step closer along axis (orthogonal preferred for clean Manhattan movement)
      const dx = Math.sign(miloRef.x - e.x);
      const dy = Math.sign(miloRef.y - e.y);
      const candidates = [
        { x: e.x + dx, y: e.y },
        { x: e.x, y: e.y + dy },
        { x: e.x + dx, y: e.y + dy },
      ];
      for (const c of candidates) {
        if (
          c.x >= 0 && c.x < GRID_SIZE && c.y >= 0 && c.y < GRID_SIZE &&
          !GALLERY_COVER_TILES.some((cv) => cv.x === c.x && cv.y === c.y) &&
          !units.some((ou) => ou.id !== e.id && (ou.status === 'active' || ou.status === 'shaken') && ou.x === c.x && ou.y === c.y)
        ) {
          e.x = c.x;
          e.y = c.y;
          e.inCover = isAdjacentToCover(e.x, e.y);
          break;
        }
      }
      dist = manhattan(e.x, e.y, milo.x, milo.y);
    }

    if (dist <= e.range) {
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
          grid = pushGridLog(grid, 'enemy', `${e.name} drops Milo at 0 Composure. Nira or Biscuit must pull him clear.`);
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
    }
  }

  // Ch. 2 rising tide advances 1 row every 2 turns
  let nextWaterRow = grid.waterRow;
  let nextResidents = grid.residents ? grid.residents.map((r) => ({ ...r })) : undefined;
  if (grid.variant === 'drain_chase' && typeof grid.waterRow === 'number' && grid.round % 2 === 0) {
    nextWaterRow = Math.max(1, grid.waterRow - 1);
    grid = pushGridLog(grid, 'scene', `The monsoon tide surges up to row ${nextWaterRow + 1}!`);
    if (nextResidents) {
      for (const r of nextResidents) {
        if (r.rescued || r.lost) continue;
        if (r.y >= nextWaterRow) {
          r.lost = true;
          state = applyEffects(state, { witnesses: -2 });
          grid = pushGridLog(grid, 'scene', `${r.name} is swept back by the culvert surge (Witnesses −2).`);
        }
      }
    }
  }

  return {
    ...state,
    gridCombat: {
      ...grid,
      units,
      waterRow: nextWaterRow,
      residents: nextResidents,
      shieldActive: false,
      round: grid.round + 1,
      hasMoved: false,
      hasActed: false,
      actionsLeft: state.partyMode === 'three' ? 2 : 1,
    },
  };
}

/* =========================================================================
 * MODE 3: CARD DUEL (10 Resolve vs 10 Resolve — The Better Milo)
 * ========================================================================= */

export function startCardDuelEncounter(
  input: GameState,
  opponent: 'better_milo' | 'sable' = 'better_milo'
): GameState {
  const isSable = opponent === 'sable';
  const sableStartResolve = isSable && input.flags.sable_secret_known ? 7 : 10;
  const proofBonusReady = isSable && (Boolean(input.flags.proof_order) || input.flags.register === 'whole');
  const duel: CardDuelState = {
    encounterId: isSable ? 'ch5_sable_duel' : 'test_card_better_milo',
    opponentId: opponent,
    sableHolds: 0,
    proofBonusReady,
    round: 1,
    turn: 'player',
    playerResolve: 10,
    maxPlayerResolve: 10,
    enemyResolve: sableStartResolve,
    maxEnemyResolve: sableStartResolve,
    enemyName: isSable ? 'Registrar Prakash Sable' : 'The Better Milo',
    silenceActive: false,
    sceneryUsed: false,
    ashamedUsedIndices: [],
    lieCountAgainstDouble: 0,
    lastEnemyCard: null,
    lastPlayerCard: null,
    miloDowned: false,
    shieldActive: false,
    bargainOffer: null,
    lastCompanionFeedback: null,
    outcome: null,
    log: [
      {
        id: 1,
        actor: 'enemy',
        text: isSable
          ? sableStartResolve === 7
            ? `“You spoke with Mr. Pillai,” Sable murmurs, pouring tea. “Then you already know belief runs both ways.” (Starts at 7 Resolve${proofBonusReady ? ' · Proof-backed Truth deals 6 dmg' : ''}.)`
            : `“Tell them,” Sable says calmly, “and nobody trusts a deed, a court or a birth certificate again.”${proofBonusReady ? ' (Proof-backed Truth deals 6 dmg.)' : ''}`
          : '“I’m not your enemy,” the Better Milo says, holding flowers. “I’m what you told her.”',
      },
    ],
    nextEntryId: 2,
  };

  return {
    ...input,
    screen: 'CARD_DUEL',
    location: isSable ? 'Bellhouse Tower Gallery' : 'Nira’s Breakfast Table',
    clockLabel: isSable ? '11:57 PM' : '9:15 AM',
    cardDuel: duel,
    combat: null,
    gridCombat: null,
  };
}

function pushCardLog(duel: CardDuelState, actor: CardDuelState['log'][number]['actor'], text: string): CardDuelState {
  return {
    ...duel,
    log: [{ id: duel.nextEntryId, actor, text }, ...duel.log],
    nextEntryId: duel.nextEntryId + 1,
  };
}

function finishCardDuel(state: GameState, outcome: CombatOutcome): GameState {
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
          effectLine: `Returned from card duel (${outcome.replace('_', ' ')})`,
        },
        cardDuel: state.cardDuel ? { ...pushCardLog(state.cardDuel, 'system', copy.headline), outcome } : null,
      };
    }
  }
  return {
    ...state,
    screen: 'SUMMARY',
    lastOutcome: outcome,
    summaryNote: copy.caption,
    cardDuel: state.cardDuel ? { ...pushCardLog(state.cardDuel, 'system', copy.headline), outcome } : null,
  };
}

function runBetterMiloReply(input: GameState, lieHealBonus: boolean): GameState {
  let state = input;
  if (!state.cardDuel || state.screen !== 'CARD_DUEL') return state;
  let duel = state.cardDuel;

  if (duel.enemyResolve <= 0) {
    return finishCardDuel(state, 'talked_down');
  }

  const isSable = duel.opponentId === 'sable';

  // Nerve/bargain check once at half Resolve
  if (duel.enemyResolve <= 5 && !duel.bargainOffer && duel.round >= 2) {
    const pick = roll2d6(state.rng);
    state = { ...state, rng: pick.rng };
    if (pick.total >= 9) {
      duel = {
        ...duel,
        bargainOffer: {
          active: true,
          enemyName: duel.enemyName,
          prompt: isSable
            ? '“Take the clean transfer and let the bell ring once on schedule. Kajal Bunder stays upright.”'
            : '“Let me retract Sable’s statement quietly and walk out the back. Neither of us owns this breakfast.”',
          costText: 'Ends duel cleanly with Mercy tone. Law −1 · Debt +1.',
        },
      };
      duel = pushCardLog(
        duel,
        'enemy',
        `${duel.enemyName} checks his composure (2d6: ${pick.total}) and offers a quiet deal.`
      );
    }
  }
  const deck = isSable ? SABLE_CARDS : BETTER_MILO_CARDS;
  const cardPick = pickOne(state.rng, deck);
  state = { ...state, rng: cardPick.rng };
  const card = cardPick.value;

  const healed = (!isSable && lieHealBonus) || card.special === 'heal_self';
  if (healed) {
    duel = {
      ...duel,
      enemyResolve: Math.min(duel.maxEnemyResolve, duel.enemyResolve + 1),
    };
  }

  let dmgTaken = card.damage;
  if (duel.silenceActive || duel.shieldActive) {
    dmgTaken = 0;
    duel = pushCardLog(
      { ...duel, silenceActive: false, shieldActive: false },
      'milo',
      `Your ${duel.silenceActive ? 'Silence' : 'companion guard'} blocks “${card.label}” completely.`
    );
  } else {
    duel = {
      ...duel,
      playerResolve: Math.max(0, duel.playerResolve - dmgTaken),
    };
    duel = pushCardLog(
      duel,
      'enemy',
      `${duel.enemyName} plays “${card.label}” — ${card.text} (−${dmgTaken} Resolve${healed ? ', +1 Resolve' : ''}).`
    );
  }

  // Every 3rd turn Sable holds without breaking costs Witnesses −1
  let nextSableHolds = duel.sableHolds ?? 0;
  if (isSable) {
    nextSableHolds += 1;
    if (nextSableHolds % 3 === 0) {
      state = applyEffects(state, { witnesses: -1 });
      duel = pushCardLog(duel, 'scene', 'Sable stalls the crowd another minute. One witness turns back down the stairs (Witnesses −1).');
    }
  }

  duel = {
    ...duel,
    sableHolds: nextSableHolds,
    round: duel.round + 1,
    lastEnemyCard: {
      label: card.label,
      text: card.text,
      damage: dmgTaken,
      healed,
    },
  };

  if (duel.playerResolve <= 0) {
    duel = pushCardLog(duel, 'system', 'Milo’s Resolve breaks. Nira or Biscuit steps into the argument.');
    return {
      ...state,
      cardDuel: { ...duel, turn: 'rescue', miloDowned: true },
    };
  }

  return { ...state, cardDuel: duel };
}

export function playCardDuelCard(
  input: GameState,
  cardId: 'truth' | 'lie' | 'bluff' | 'threat' | 'silence',
  ashamedIndex?: number
): GameState {
  if (!input.cardDuel || input.cardDuel.turn !== 'player') return input;
  if (input.replayMode === 'plain_speech' && (cardId === 'lie' || cardId === 'bluff')) {
    return input;
  }
  const def = MILO_CARDS.find((c) => c.id === cardId);
  if (!def) return input;

  let state = input;
  let duel = state.cardDuel!;
  let lieHeal = false;

  if (cardId === 'truth') {
    const isAshamed =
      typeof ashamedIndex === 'number' && !duel.ashamedUsedIndices.includes(ashamedIndex);
    const proofDouble = duel.opponentId === 'sable' && Boolean(duel.proofBonusReady);
    const dmg = isAshamed || proofDouble ? 6 : 3;
    const text = isAshamed
      ? ASHAMED_TRUTHS[ashamedIndex!]
      : proofDouble
        ? 'You lay the signed floodgate order / Register straight across the table.'
        : 'You state a plain unflattering fact without polishing it.';
    duel = {
      ...duel,
      enemyResolve: Math.max(0, duel.enemyResolve - dmg),
      ashamedUsedIndices: isAshamed ? [...duel.ashamedUsedIndices, ashamedIndex!] : duel.ashamedUsedIndices,
      lastPlayerCard: isAshamed ? 'Ashamed Truth' : proofDouble ? 'Proof Truth' : 'Truth',
    };
    if (state.composure > 0) {
      const nextComp = Math.max(0, state.composure - 1);
      state = { ...state, composure: nextComp };
      if (nextComp === 0) {
        state = triggerScarRoll({ ...state, cardDuel: duel }, 'speaking a hard truth').state;
        duel = state.cardDuel!;
      }
    }
    duel = pushCardLog(
      duel,
      'milo',
      `${isAshamed ? 'Ashamed Truth' : proofDouble ? 'Proof Truth' : 'Truth'}: “${text}” (−${dmg} ${duel.enemyName} Resolve, −1 Composure).`
    );
  } else if (cardId === 'lie') {
    lieHeal = true;
    state = applyEffects(state, { debt: 1 });
    duel = {
      ...duel,
      enemyResolve: Math.max(0, duel.enemyResolve - 4),
      lieCountAgainstDouble: duel.lieCountAgainstDouble + 1,
      lastPlayerCard: 'Lie',
    };
    duel = pushCardLog(
      duel,
      'milo',
      duel.opponentId === 'sable'
        ? 'Lie: It bites for 4 Resolve — adds +1 Debt.'
        : 'Lie: It bites for 4 Resolve — adds +1 Debt and feeds the double (+1 Resolve on reply).'
    );
  } else if (cardId === 'bluff') {
    const d20 = rollDie(state.rng, 20);
    state = { ...state, rng: d20.rng };
    const mouth = getEffectiveSkill(state, 'mouth');
    const total = d20.value + mouth;
    const success = total >= 12;
    state = logRoll(state, {
      label: `Card Bluff vs ${duel.enemyName}`,
      die: 'd20',
      rolls: [d20.value],
      modifier: mouth,
      modifierLabel: 'Mouth',
      target: 12,
      total,
      outcome: success ? '4 damage' : 'No effect',
    });
    duel = {
      ...duel,
      enemyResolve: success ? Math.max(0, duel.enemyResolve - 4) : duel.enemyResolve,
      lastPlayerCard: 'Bluff',
    };
    duel = pushCardLog(
      duel,
      'milo',
      success
        ? `Bluff lands (${total} vs 12) for 4 Resolve.`
        : `Bluff misses completely (${total} vs 12). ${duel.enemyName} smiles politely.`
    );
  } else if (cardId === 'threat') {
    state = applyEffects(state, { traits: { law: -1 } });
    duel = {
      ...duel,
      enemyResolve: Math.max(0, duel.enemyResolve - 2),
      lastPlayerCard: 'Threat',
    };
    duel = pushCardLog(duel, 'milo', 'Threat: You lean across the table for 2 Resolve (Law −1).');
  } else if (cardId === 'silence') {
    duel = {
      ...duel,
      silenceActive: true,
      lastPlayerCard: 'Silence',
    };
    duel = pushCardLog(duel, 'milo', 'Silence: You shut your mouth and wait. Next incoming card is blocked.');
  }

  return runBetterMiloReply({ ...state, cardDuel: duel }, lieHeal);
}

export function cardUseScenery(input: GameState): GameState {
  if (!input.cardDuel || input.cardDuel.sceneryUsed) return input;
  let duel = input.cardDuel;
  const trick = duel.opponentId === 'sable' ? SABLE_SCENERY_TRICK : CARD_SCENERY_TRICK;
  duel = pushCardLog(
    {
      ...duel,
      sceneryUsed: true,
      enemyResolve: Math.max(0, duel.enemyResolve - 2),
    },
    'scene',
    `No roll: ${trick.label}. ${trick.effectText}`
  );
  if (duel.enemyResolve <= 0) return finishCardDuel({ ...input, cardDuel: duel }, 'talked_down');
  return { ...input, cardDuel: duel };
}

export function cardGiveOrder(input: GameState, companionId: CompanionId, orderId: string): GameState {
  if (!input.cardDuel || input.cardDuel.turn !== 'player') return input;
  const res = evaluateCompanionOrder(input, companionId, orderId);
  let state = res.state;
  let duel = state.cardDuel!;
  if (res.feedback.obeyed && res.resolveDrop > 0) {
    duel = {
      ...duel,
      enemyResolve: Math.max(0, duel.enemyResolve - res.resolveDrop),
    };
  }
  duel = pushCardLog(
    {
      ...duel,
      shieldActive: duel.shieldActive || res.shieldGranted,
      lastCompanionFeedback: res.feedback,
    },
    'companion',
    res.feedback.obeyed
      ? `${res.feedback.companionName}: ${res.feedback.reason}`
      : `${res.feedback.companionName} REFUSED (${res.feedback.orderLabel}): ${res.feedback.reason}`
  );
  if (duel.enemyResolve <= 0) return finishCardDuel({ ...state, cardDuel: duel }, 'talked_down');
  return { ...state, cardDuel: duel };
}

export function cardBargain(input: GameState, accept: boolean): GameState {
  if (!input.cardDuel || !input.cardDuel.bargainOffer) return input;
  let state = input;
  if (accept) {
    state = applyEffects(state, { traits: { law: -1 }, debt: 1 });
    return finishCardDuel(state, 'bargained');
  }
  return {
    ...state,
    cardDuel: {
      ...pushCardLog(
        state.cardDuel!,
        'milo',
        `You refuse ${state.cardDuel!.enemyName}’s quiet exit.`
      ),
      bargainOffer: null,
    },
  };
}

export function resolveUniversalRescue(
  input: GameState,
  choiceId: string
): GameState {
  const def = RESCUE_SCENES.find((c) => c.id === choiceId);
  if (!def) return input;

  let state = applyEffects(input, {
    trust: def.trustDelta,
    traits: { law: def.lawDelta },
    debt: def.debtDelta,
  });

  if (state.screen === 'GRID_COMBAT') return finishGrid(state, def.outcome);
  if (state.screen === 'CARD_DUEL') return finishCardDuel(state, def.outcome);
  if (state.combat) {
    if (!state.flags.is_test_encounter) {
      return {
        ...state,
        screen: 'STORY',
        currentNodeId: 'ch1_philos_bar',
        location: 'Philo’s permit room',
        timeOfDay: 'Afternoon',
        clockLabel: '1:15 PM',
        seenLineCount: 1,
        inspectedChoiceIds: [],
        lastOutcome: def.outcome,
        flags: { ...state.flags, police_outcome: def.outcome },
        lastReaction: {
          title: 'Pulled clear of Room 19',
          text: def.detail,
          effectLine: 'Chapter 1 continues: Philo’s permit room',
        },
        combat: { ...state.combat, outcome: def.outcome, outcomeSummary: def.detail, busy: false },
      };
    }
    return {
      ...state,
      screen: 'SUMMARY',
      lastOutcome: def.outcome,
      summaryNote: def.detail,
      combat: { ...state.combat, outcome: def.outcome, outcomeSummary: def.detail },
    };
  }
  return state;
}
