import { buildCanvasPocketItem, CANVASES, type CanvasId } from '../data/canvases';
import type { GameState, PocketItem } from '../types/game';
import { addPocketItem, getPocketSlotsUsed } from './engine';

export function hasCanvas(state: GameState, canvasId: CanvasId): boolean {
  const def = CANVASES.find((c) => c.id === canvasId);
  if (!def) return false;
  return state.pockets.some((p) => p.id === def.itemId);
}

export function getCarriedCanvasCount(state: GameState): number {
  return CANVASES.filter((c) => state.pockets.some((p) => p.id === c.itemId)).length;
}

export function canPaintCanvas(state: GameState, canvasId: CanvasId): { ok: boolean; reason: string } {
  const def = CANVASES.find((c) => c.id === canvasId);
  if (!def) return { ok: false, reason: 'Unknown canvas.' };
  if (hasCanvas(state, canvasId)) return { ok: false, reason: 'Already carried in your coat (2 slots).' };
  if (!def.isSeen(state)) {
    return { ok: false, reason: `Not yet truly seen. ${def.seenRequirement}` };
  }
  return { ok: true, reason: '' };
}

function pushCanvasLog(state: GameState, canvasId: CanvasId, title: string, text: string): GameState {
  const existing = state.canvasLog ?? [];
  const nextId = (existing[0]?.id ?? 0) + 1;
  return {
    ...state,
    canvasLog: [{ id: nextId, canvasId, title, text }, ...existing].slice(0, 20),
  };
}

/**
 * Paints a Part 3 Canvas (takes 2 pocket slots via addPocketItem).
 * Only allowed if Milo has truly seen the subject.
 */
export function paintCanvas(input: GameState, canvasId: CanvasId): GameState {
  const def = CANVASES.find((c) => c.id === canvasId);
  if (!def) return input;
  const check = canPaintCanvas(input, canvasId);
  if (!check.ok) {
    return {
      ...input,
      lastReaction: {
        title: `Cannot paint: ${def.name}`,
        text: check.reason,
      },
    };
  }

  const scarsBefore = input.scars.length;
  const item = buildCanvasPocketItem(def);
  let state = addPocketItem(input, item);
  const usedAfter = getPocketSlotsUsed(state.pockets);
  const scarTriggered = state.scars.length > scarsBefore;

  const effectLine = scarTriggered
    ? `Took 2 slots (${usedAfter}/${state.maxPockets}) — all 10 pockets filled and triggered a Scar roll!`
    : `Took 2 slots (${usedAfter}/${state.maxPockets}). Each use adds a 1-slot burden.`;

  state = {
    ...state,
    lastReaction: {
      title: `Painted ${def.name}`,
      text: `Made from what you truly saw: ${def.subject}. Folded dry into two coat pockets.`,
      effectLine,
    },
  };

  return pushCanvasLog(state, canvasId, `Painted (${def.slots} slots)`, `${def.subject}. ${effectLine}`);
}

/**
 * Uses a carried Part 3 Canvas like a spellbook.
 * Always adds a 1-slot burden to Ten Pockets (which triggers a Scar roll if pockets hit 10/10).
 */
export function useCanvas(input: GameState, canvasId: CanvasId): GameState {
  const def = CANVASES.find((c) => c.id === canvasId);
  if (!def) return input;
  if (!hasCanvas(input, canvasId)) {
    return {
      ...input,
      lastReaction: {
        title: `${def.name} not carried`,
        text: 'Paint this canvas first (takes 2 coat slots) before using it.',
      },
    };
  }

  const scarsBefore = input.scars.length;
  const existingUseCount = (input.canvasLog ?? []).filter(
    (entry) => entry.canvasId === canvasId && entry.title.startsWith('Used')
  ).length;
  const nextUseNum = existingUseCount + 1;

  const burdenItem: PocketItem = {
    id: `${def.burdenPrefix}${nextUseNum}`,
    name: nextUseNum === 1 ? def.burdenName : `${def.burdenName} (${nextUseNum})`,
    kind: 'burden',
    description: def.burdenText,
    droppable: false,
    slots: 1,
    source: def.name,
  };

  let state: GameState = addPocketItem(input, burdenItem);
  let effectLine = '';

  if (canvasId === 'dry_step') {
    state = { ...state, flags: { ...state.flags, dry_step_active: true } };
    if (state.cardDuel && state.screen === 'CARD_DUEL') {
      const maxRes = state.cardDuel.maxPlayerResolve;
      const nextRes = Math.min(maxRes, state.cardDuel.playerResolve + 2);
      state = {
        ...state,
        cardDuel: {
          ...state.cardDuel,
          playerResolve: nextRes,
          shieldActive: true,
        },
      };
      effectLine = `Card duel: +2 Resolve (${nextRes}/${maxRes}) & shield active. +1 burden.`;
    } else if (state.gridCombat && state.screen === 'GRID_COMBAT') {
      state = {
        ...state,
        gridCombat: { ...state.gridCombat, shieldActive: true },
      };
      effectLine = 'Grid tactics: shield active against the next hit. +1 burden.';
    } else if (state.combat && state.screen === 'COMBAT') {
      state = {
        ...state,
        combat: { ...state.combat, shieldActive: true },
      };
      effectLine = 'Police fight: shield active against the next hit. +1 burden.';
    } else {
      const nextComp = Math.min(state.maxComposure, state.composure + 2);
      state = { ...state, composure: nextComp };
      effectLine = `Composure steadied to ${nextComp}/${state.maxComposure}. +1 burden.`;
    }
  } else if (canvasId === 'wall_door') {
    state = {
      ...state,
      flags: { ...state.flags, wall_door_open: true },
      witnesses: state.witnesses + 1,
    };
    if (state.cardDuel && state.screen === 'CARD_DUEL') {
      state = {
        ...state,
        cardDuel: {
          ...state.cardDuel,
          enemyResolve: Math.max(0, state.cardDuel.enemyResolve - 2),
        },
      };
      effectLine = 'Card duel: opponent Resolve −2 · Witnesses +1 · +1 burden.';
    } else if (state.gridCombat && state.screen === 'GRID_COMBAT') {
      state = {
        ...state,
        gridCombat: {
          ...state.gridCombat,
          units: state.gridCombat.units.map((u) =>
            u.team === 'enemy' && u.status === 'active'
              ? { ...u, nerve: Math.max(0, u.nerve - 1) }
              : u
          ),
        },
      };
      effectLine = 'Grid tactics: active enemies nerve −1 · Witnesses +1 · +1 burden.';
    } else if (state.combat && state.screen === 'COMBAT') {
      state = {
        ...state,
        combat: {
          ...state.combat,
          doorBarricaded: true,
          enemies: state.combat.enemies.map((e) =>
            e.status === 'active' ? { ...e, nerve: Math.max(0, e.nerve - 1) } : e
          ),
        },
      };
      effectLine = 'Police fight: exit opened/barricaded & enemy nerve −1 · Witnesses +1 · +1 burden.';
    } else {
      effectLine = 'Door painted into solid brick · Witnesses +1 · +1 burden.';
    }
  } else {
    // guard_face
    state = { ...state, flags: { ...state.flags, guard_face_shown: true } };
    if (state.cardDuel && state.screen === 'CARD_DUEL') {
      state = {
        ...state,
        cardDuel: {
          ...state.cardDuel,
          silenceActive: true,
          enemyResolve: Math.max(0, state.cardDuel.enemyResolve - 2),
        },
      };
      effectLine = 'Card duel: Silence active & opponent Resolve −2 · +1 burden.';
    } else if (state.gridCombat && state.screen === 'GRID_COMBAT') {
      state = {
        ...state,
        gridCombat: {
          ...state.gridCombat,
          units: state.gridCombat.units.map((u) =>
            u.team === 'enemy' && u.status === 'active'
              ? { ...u, nerve: Math.max(0, u.nerve - 2), offBalance: true }
              : u
          ),
        },
      };
      effectLine = 'Grid tactics: active enemies nerve −2 & off balance · +1 burden.';
    } else if (state.combat && state.screen === 'COMBAT') {
      state = {
        ...state,
        combat: {
          ...state.combat,
          enemies: state.combat.enemies.map((e) =>
            e.status === 'active' ? { ...e, nerve: Math.max(0, e.nerve - 2), offBalance: true } : e
          ),
        },
      };
      effectLine = 'Police fight: active Civic Wardens nerve −2 & off balance · +1 burden.';
    } else {
      effectLine = 'Primed: next police encounter opens at −2 enemy nerve · +1 burden.';
    }
  }

  const usedAfter = getPocketSlotsUsed(state.pockets);
  const scarTriggered = state.scars.length > scarsBefore;
  if (scarTriggered) {
    effectLine = `${effectLine} All 10 pockets filled (${usedAfter}/${state.maxPockets}) — Scar rolled!`;
  } else {
    effectLine = `${effectLine} Pockets now ${usedAfter}/${state.maxPockets}.`;
  }

  state = {
    ...state,
    lastReaction: {
      title: `Used ${def.name}`,
      text: def.useText,
      effectLine,
    },
  };

  return pushCanvasLog(state, canvasId, `Used (${burdenItem.name})`, effectLine);
}
