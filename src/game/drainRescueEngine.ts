import { RESCUE_SCENES } from '../data/companions';
import { OPENING_NODES } from '../data/story';
import type { CombatOutcome, GameState, RollLogEntry } from '../types/game';
import type {
  DrainPursuerState,
  DrainRescueState,
  DrainResidentId,
  DrainResidentState,
} from '../types/drainRescue';
import { applyEffects, getEffectiveSkill, triggerScarRoll } from './engine';
import { rollDie } from './rng';
import { getDrainResidentLabels } from './seedVariationResolver';
import { buildSaltlineResidentOutcomeFlags } from '../data/saltlineResidents';

import {
  BACK_EXITS,
  BOARD_SIZE,
  isBlockedTile,
  MAIN_EXITS,
  PLANK_POINT,
  RESCUE_GATE,
  distance,
  moveOneStep,
  moveTowardResident,
  nearestMainExit,
  withPlannedIntents,
} from './drainRescueTactics';

function pushLog(
  input: GameState,
  actor: DrainRescueState['log'][number]['actor'],
  text: string
): GameState {
  const drain = input.drainRescue;
  if (!drain) return input;
  const entry = { id: drain.nextEntryId, actor, text };
  return {
    ...input,
    drainRescue: {
      ...drain,
      log: [entry, ...drain.log].slice(0, 60),
      nextEntryId: drain.nextEntryId + 1,
    },
  };
}

function setDrain(input: GameState, drain: DrainRescueState): GameState {
  return { ...input, drainRescue: drain };
}

export function startDrainRescueEncounter(input: GameState): GameState {
  const residentLabels = getDrainResidentLabels(input.variations.chapter2.residentSet);
  const initial: DrainRescueState = {
    encounterId: 'ch2_drain_rescue',
    round: 1,
    turn: 'player',
    miloX: 3,
    miloY: 7,
    hasMoved: false,
    hasActed: false,
    tideRow: 7,
    roundsUntilSurge: 2,
    sluiceOpen: false,
    plankBraced: false,
    backGrateOpen: false,
    shieldActive: false,
    residents: [
      { id: 'left', label: residentLabels[0], x: 2, y: 3, status: 'trapped', witnessPenaltyApplied: false },
      { id: 'middle', label: residentLabels[1], x: 3, y: 3, status: 'trapped', witnessPenaltyApplied: false },
      { id: 'right', label: residentLabels[2], x: 4, y: 3, status: 'trapped', witnessPenaltyApplied: false },
    ],
    pursuers: [
      {
        id: 'lantern',
        label: 'Lantern bearer',
        role: 'lantern_bearer',
        x: 0,
        y: 1,
        hp: 4,
        maxHp: 4,
        defeated: false,
        offBalance: false,
        intent: 'approach_milo',
        intentText: 'Sweeps the culvert and closes on Milo.',
      },
      {
        id: 'blocker',
        label: 'Stair blocker',
        role: 'stair_blocker',
        x: 6,
        y: 2,
        hp: 4,
        maxHp: 4,
        defeated: false,
        offBalance: false,
        intent: 'take_stairs',
        intentText: 'Moves to block the north stairs.',
      },
      {
        id: 'cutter',
        label: 'Sluice cutter',
        role: 'resident_cutter',
        x: 7,
        y: 3,
        hp: 3,
        maxHp: 3,
        defeated: false,
        offBalance: false,
        intent: 'approach_resident',
        intentText: 'Moves to cut off the nearest trapped resident.',
      },
    ],
    log: [
      {
        id: 2,
        actor: 'scene',
        text: 'Saltline Underdrains · 8×8 rescue board. The tide rises one row every two turns. Each resident lost costs 2 Witnesses.',
      },
      {
        id: 1,
        actor: 'system',
        text: 'One move and one action each round. Pull the residents through the sluice, then reach the north stairs or Latch’s back grate.',
      },
    ],
    nextEntryId: 3,
  };

  const drain = withPlannedIntents(initial);
  return {
    ...input,
    screen: 'GRID_COMBAT',
    location: 'Saltline Underdrains',
    clockLabel: '11:40 PM',
    gridCombat: null,
    cardDuel: null,
    combat: null,
    lastOutcome: null,
    drainRescue: drain,
  };
}

function loseResident(input: GameState, id: DrainResidentId, reason: string): GameState {
  const drain = input.drainRescue;
  if (!drain) return input;
  const resident = drain.residents.find((r) => r.id === id);
  if (!resident || resident.status !== 'trapped' || resident.witnessPenaltyApplied) return input;

  const residents = drain.residents.map((r) =>
    r.id === id ? { ...r, status: 'lost' as const, witnessPenaltyApplied: true } : r
  );
  const state = {
    ...input,
    witnesses: Math.max(0, input.witnesses - 2),
    flags: { ...input.flags, [`ch2_resident_${id}_lost`]: true },
    drainRescue: { ...drain, residents },
  };
  return pushLog(state, 'resident', `${resident.label} is lost. Witnesses −2. ${reason}`);
}

function recordDrainRoll(
  input: GameState,
  label: string,
  roll: number,
  target: number,
  total: number,
  outcome: string
): GameState {
  const full: RollLogEntry = {
    id: input.nextRollId,
    label,
    die: 'd20',
    rolls: [roll],
    target,
    total,
    outcome,
    atScene: input.location,
  };
  return {
    ...input,
    latestRoll: full,
    rollLog: [full, ...input.rollLog].slice(0, 40),
    nextRollId: input.nextRollId + 1,
  };
}

function finishAtRefuge(
  input: GameState,
  outcome: CombatOutcome,
  rescueDetail?: string
): GameState {
  let state = input;
  let drain = state.drainRescue;
  if (!drain) return state;

  for (const resident of drain.residents) {
    if (resident.status === 'trapped') {
      state = loseResident(state, resident.id, 'The stairs are already beyond reach.');
    }
  }
  drain = state.drainRescue!;
  const savedCount = drain.residents.filter((r) => r.status === 'following' || r.status === 'saved').length;
  const lostCount = drain.residents.filter((r) => r.status === 'lost').length;
  const residents = drain.residents.map((r) =>
    r.status === 'following' ? { ...r, status: 'saved' as const } : r
  );
  const residentOutcomeFlags = buildSaltlineResidentOutcomeFlags(
    input.variations.chapter2.residentSet,
    residents.map((resident) => ({
      id: resident.id,
      status: resident.status === 'lost' ? 'lost' as const : 'saved' as const,
    }))
  );

  if (savedCount === 3 && !state.flags.ch2_residents_saved) {
    state = applyEffects(state, { traits: { good: 1 } });
  }

  const node = OPENING_NODES.ch2_refuge;
  const detail =
    rescueDetail ??
    (savedCount === 3
      ? 'Three wet figures reach the stair rail behind you. Nobody arrives at the Kestrel Cistern Refuge by themselves.'
      : `${savedCount} of 3 residents make the stairs. The others are missing from the names that reach the refuge.`);
  return {
    ...state,
    screen: 'STORY',
    currentNodeId: node?.id ?? 'ch2_refuge',
    location: node?.location ?? 'Kestrel Cistern Refuge',
    timeOfDay: node?.timeOfDay ?? 'Night',
    clockLabel: node?.clockLabel ?? '12:30 AM',
    seenLineCount: 1,
    inspectedChoiceIds: [],
    lastOutcome: outcome,
    lastReaction: {
      title: 'Kestrel Cistern Refuge',
      text: detail,
      effectLine: savedCount === 3
        ? '3/3 residents saved · Good +1'
        : `${savedCount}/3 residents saved · ${lostCount} lost · Witnesses −2 per person`,
    },
    flags: {
      ...state.flags,
      ...residentOutcomeFlags,
      story_return_node: '',
      ch2_residents_saved: savedCount === 3,
      ch2_residents_saved_count: String(savedCount),
      ch2_drain_rescue_completed: true,
    },
    gridCombat: null,
    cardDuel: null,
    combat: null,
    drainRescue: null,
  };
}

function isMainExit(x: number, y: number): boolean {
  return MAIN_EXITS.some((e) => e.x === x && e.y === y);
}

function isBackExit(x: number, y: number): boolean {
  return BACK_EXITS.some((e) => e.x === x && e.y === y);
}

export function drainMoveMilo(input: GameState, x: number, y: number): GameState {
  const drain = input.drainRescue;
  if (!drain || drain.turn !== 'player' || drain.hasMoved) return input;
  if (x < 0 || x >= BOARD_SIZE || y < 0 || y >= BOARD_SIZE) return input;
  if (distance(drain.miloX, drain.miloY, x, y) < 1 || distance(drain.miloX, drain.miloY, x, y) > 3) return input;
  if (isBlockedTile(drain, x, y)) return input;

  const nextDrain = withPlannedIntents({ ...drain, miloX: x, miloY: y, hasMoved: true });
  let state = setDrain(input, nextDrain);
  state = pushLog(state, 'milo', `Milo moves to (${x + 1}, ${y + 1}).`);
  if (isMainExit(x, y) || (drain.backGrateOpen && isBackExit(x, y))) {
    return finishAtRefuge(state, 'escaped');
  }
  return state;
}

export function drainUseAction(input: GameState, actionId: string): GameState {
  const drain = input.drainRescue;
  if (!drain || drain.turn !== 'player' || drain.hasActed) return input;

  if (actionId === 'open_sluice') {
    if (drain.sluiceOpen || distance(drain.miloX, drain.miloY, RESCUE_GATE.x, RESCUE_GATE.y) > 1) return input;
    if (!drain.residents.some((r) => r.status === 'trapped')) return input;
    const state = setDrain(input, { ...drain, sluiceOpen: true, hasActed: true });
    return pushLog(state, 'milo', 'Milo shoulders the rusted release bar. The sluice lifts; each resident must still be pulled through separately.');
  }

  if (actionId.startsWith('rescue_resident:')) {
    if (!drain.sluiceOpen) return input;
    const targetId = actionId.slice('rescue_resident:'.length) as DrainResidentId;
    const resident = drain.residents.find((r) => r.id === targetId && r.status === 'trapped');
    if (!resident || distance(drain.miloX, drain.miloY, resident.x, resident.y) > 1) return input;
    const residents = drain.residents.map((r) =>
      r.id === targetId ? { ...r, status: 'following' as const } : r
    );
    let state = setDrain(input, withPlannedIntents({ ...drain, residents, hasActed: true }));
    state = pushLog(state, 'resident', `${resident.label} climbs through the opened sluice and follows Milo.`);
    return state;
  }

  if (actionId === 'bridge_plank') {
    if (drain.plankBraced || distance(drain.miloX, drain.miloY, PLANK_POINT.x, PLANK_POINT.y) > 1) return input;
    const next = { ...drain, plankBraced: true, roundsUntilSurge: drain.roundsUntilSurge + 1, hasActed: true };
    return pushLog(setDrain(input, next), 'scene', 'The dry mill plank braces the culvert. The next surge is delayed by one turn.');
  }

  if (actionId === 'latch_back_grate') {
    if (drain.backGrateOpen || !input.party.includes('latch') || input.companionStatus.latch !== 'active') return input;
    const next = { ...drain, backGrateOpen: true, hasActed: true };
    return pushLog(setDrain(input, next), 'scene', 'Latch works the old hinge from the side passage. A second exit opens at the west wall.');
  }

  return input;
}

export function drainAttackPursuer(input: GameState, pursuerId: string): GameState {
  const drain = input.drainRescue;
  if (!drain || drain.turn !== 'player' || drain.hasActed) return input;
  const pursuer = drain.pursuers.find((p) => p.id === pursuerId && !p.defeated);
  if (!pursuer || distance(drain.miloX, drain.miloY, pursuer.x, pursuer.y) > 1) return input;

  let state = input;
  const d20 = rollDie(state.rng, 20);
  state = { ...state, rng: d20.rng };
  const hands = getEffectiveSkill(state, 'hands');
  const total = d20.value + hands;
  const target = 12;
  const hit = total >= target;
  state = recordDrainRoll(state, `Milo strikes ${pursuer.label}`, d20.value, target, total, hit ? 'Hit' : 'Missed');

  let current = state.drainRescue!;
  if (hit) {
    const damageRoll = rollDie(state.rng, 3);
    state = { ...state, rng: damageRoll.rng };
    const damage = Math.max(1, damageRoll.value + Math.max(0, hands));
    const pursuers = current.pursuers.map((p) =>
      p.id === pursuerId
        ? { ...p, hp: Math.max(0, p.hp - damage), defeated: p.hp - damage <= 0 }
        : p
    );
    current = { ...current, pursuers };
    state = pushLog(setDrain(state, current), 'milo', `Milo hits ${pursuer.label} for ${damage} damage.${pursuers.find((p) => p.id === pursuerId)?.defeated ? ' Down.' : ''}`);
  } else {
    state = pushLog(state, 'milo', `Milo's strike glances off ${pursuer.label}.`);
  }

  return setDrain(state, withPlannedIntents({ ...state.drainRescue!, hasActed: true }));
}

function approachMilo(input: GameState, pursuer: DrainPursuerState): GameState {
  const drain = input.drainRescue!;
  const moved = moveOneStep(pursuer, { x: drain.miloX, y: drain.miloY }, drain);
  if (moved.x === pursuer.x && moved.y === pursuer.y) return input;
  const pursuers = drain.pursuers.map((p) => p.id === pursuer.id ? moved : p);
  return pushLog(setDrain(input, { ...drain, pursuers }), 'enemy', `${pursuer.label} advances down the culvert.`);
}

function approachStairs(input: GameState, pursuer: DrainPursuerState): GameState {
  const drain = input.drainRescue!;
  const goal = nearestMainExit(pursuer.x, pursuer.y);
  const moved = moveOneStep(pursuer, goal, drain);
  if (moved.x === pursuer.x && moved.y === pursuer.y) return input;
  const pursuers = drain.pursuers.map((p) => p.id === pursuer.id ? moved : p);
  return pushLog(setDrain(input, { ...drain, pursuers }), 'enemy', `${pursuer.label} takes the stair line.`);
}

function approachResident(input: GameState, pursuer: DrainPursuerState, targetId?: DrainResidentId): GameState {
  const drain = input.drainRescue!;
  const target = drain.residents.find((r) => r.id === targetId && r.status === 'trapped');
  if (!target) return input;
  const moved = moveTowardResident(pursuer, target, drain);
  if (moved.x === pursuer.x && moved.y === pursuer.y) return input;
  const pursuers = drain.pursuers.map((p) => p.id === pursuer.id ? moved : p);
  return pushLog(setDrain(input, { ...drain, pursuers }), 'enemy', `${pursuer.label} cuts closer to ${target.label}.`);
}

function strikeMilo(input: GameState, pursuer: DrainPursuerState): GameState {
  const drain = input.drainRescue!;
  if (distance(pursuer.x, pursuer.y, drain.miloX, drain.miloY) > 1) return approachMilo(input, pursuer);
  if (drain.shieldActive) {
    const blocked = setDrain(input, { ...drain, shieldActive: false });
    return pushLog(blocked, 'companion', `Companion cover blocks ${pursuer.label}'s strike.`);
  }
  const offBalance = pursuer.offBalance;
  const cleared = setDrain(input, {
    ...drain,
    pursuers: drain.pursuers.map((p) => p.id === pursuer.id ? { ...p, offBalance: false } : p),
  });
  let state = cleared;
  const d20 = rollDie(state.rng, 20);
  state = { ...state, rng: d20.rng };
  const target = offBalance ? 14 : 12;
  const hit = d20.value >= target;
  state = recordDrainRoll(state, `${pursuer.label} attacks Milo`, d20.value, target, d20.value, hit ? 'Hit' : 'Missed');
  if (!hit) return pushLog(state, 'enemy', `${pursuer.label} swings wide.`);

  const damageRoll = rollDie(state.rng, 2);
  state = { ...state, rng: damageRoll.rng };
  const composure = Math.max(0, state.composure - damageRoll.value);
  state = { ...state, composure };
  state = pushLog(state, 'enemy', `${pursuer.label} clips Milo for −${damageRoll.value} Composure.`);
  if (composure === 0) {
    state = triggerScarRoll(state, `${pursuer.label}'s blow in the underdrains`).state;
    state = setDrain(state, { ...state.drainRescue!, turn: 'rescue' });
    state = pushLog(state, 'system', 'Milo goes down in the floodwater. Aoife or Biscuit must pull him clear.');
  }
  return state;
}

export function drainEndTurn(input: GameState): GameState {
  if (!input.drainRescue || input.drainRescue.turn !== 'player' || input.screen !== 'GRID_COMBAT') return input;
  let state = input;

  const order = ['blocker', 'cutter', 'lantern'];
  for (const id of order) {
    const drain = state.drainRescue;
    if (!drain || drain.turn === 'rescue') break;
    const pursuer = drain.pursuers.find((p) => p.id === id && !p.defeated);
    if (!pursuer) continue;
    switch (pursuer.intent) {
      case 'approach_milo':
        state = approachMilo(state, pursuer);
        break;
      case 'strike_milo':
        state = strikeMilo(state, pursuer);
        break;
      case 'take_stairs':
        state = approachStairs(state, pursuer);
        break;
      case 'hold_stairs':
        break;
      case 'approach_resident':
        state = approachResident(state, pursuer, pursuer.targetResidentId);
        break;
      case 'grab_resident': {
        const resident = drain.residents.find((r) => r.id === pursuer.targetResidentId && r.status === 'trapped');
        if (resident && distance(pursuer.x, pursuer.y, resident.x, resident.y) <= 1) {
          state = loseResident(state, resident.id, `${pursuer.label} reaches the grate.`);
        } else {
          state = approachResident(state, pursuer, pursuer.targetResidentId);
        }
        break;
      }
    }
  }

  if (state.drainRescue?.turn === 'rescue') return state;

  let drain = state.drainRescue!;
  let roundsUntilSurge = drain.roundsUntilSurge - 1;
  if (roundsUntilSurge <= 0) {
    const tideRow = Math.max(0, drain.tideRow - 1);
    roundsUntilSurge = 2;
    state = setDrain(state, { ...drain, tideRow, roundsUntilSurge });
    state = pushLog(state, 'tide', `The tide climbs to row ${tideRow + 1}.`);
    drain = state.drainRescue!;
    for (const resident of drain.residents) {
      if (resident.status === 'trapped' && resident.y >= tideRow) {
        state = loseResident(state, resident.id, 'The surge pulls them below the sluice lip.');
      }
    }
    drain = state.drainRescue!;
    if (drain.miloY >= tideRow && state.composure > 0) {
      state = { ...state, composure: Math.max(0, state.composure - 1) };
      state = pushLog(state, 'tide', 'The surge catches Milo in the lower channel (−1 Composure).');
      if (state.composure === 0) {
        state = triggerScarRoll(state, 'the rising tide in the underdrains').state;
        state = setDrain(state, { ...state.drainRescue!, turn: 'rescue' });
      }
    }
  } else {
    state = setDrain(state, { ...drain, roundsUntilSurge });
  }

  drain = state.drainRescue!;
  drain = {
    ...drain,
    round: drain.round + 1,
    hasMoved: false,
    hasActed: false,
  };
  if (drain.turn !== 'rescue') drain = withPlannedIntents(drain);
  return setDrain(state, drain);
}

export function drainResolveRescue(input: GameState, choiceId: string): GameState {
  if (!input.drainRescue || input.drainRescue.turn !== 'rescue') return input;
  const def = RESCUE_SCENES.find((choice) => choice.id === choiceId);
  if (!def) return input;
  const state = applyEffects(input, {
    trust: def.trustDelta,
    traits: { law: def.lawDelta },
    debt: def.debtDelta,
  });
  return finishAtRefuge(state, def.outcome, def.detail);
}
