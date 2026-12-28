import { DEFAULT_RELIC_CHARGES, RELICS, type RelicId } from '../data/relics';
import type { GameState, RollLogEntry } from '../types/game';
import { rollDie } from './rng';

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

export function getRelicCharges(state: GameState): Record<RelicId, boolean> {
  return {
    solvent_swab: state.relicCharges?.solvent_swab ?? DEFAULT_RELIC_CHARGES.solvent_swab,
    pillai_coin: state.relicCharges?.pillai_coin ?? DEFAULT_RELIC_CHARGES.pillai_coin,
    philo_rag: state.relicCharges?.philo_rag ?? DEFAULT_RELIC_CHARGES.philo_rag,
    kabir_pencil: state.relicCharges?.kabir_pencil ?? DEFAULT_RELIC_CHARGES.kabir_pencil,
  };
}

export function getChargedRelicCount(state: GameState): number {
  const charges = getRelicCharges(state);
  return Object.values(charges).filter(Boolean).length;
}

function pushRelicLog(state: GameState, relicId: RelicId, title: string, text: string): GameState {
  const existing = state.relicLog ?? [];
  const nextId = (existing[0]?.id ?? 0) + 1;
  return {
    ...state,
    relicLog: [{ id: nextId, relicId, title, text }, ...existing].slice(0, 20),
  };
}

export function rechargeRelic(input: GameState, relicId: RelicId, reason: string): GameState {
  const charges = getRelicCharges(input);
  if (charges[relicId]) return input;
  const def = RELICS.find((r) => r.id === relicId);
  if (!def) return input;
  return pushRelicLog(
    {
      ...input,
      relicCharges: { ...charges, [relicId]: true },
    },
    relicId,
    `${def.name} recharged`,
    reason
  );
}

/** Uses one of the four Part 3 relics strictly following story.md rules. */
export function useRelic(input: GameState, relicId: RelicId): GameState {
  const def = RELICS.find((r) => r.id === relicId);
  if (!def) return input;

  const charges = getRelicCharges(input);
  if (!charges[relicId]) {
    return {
      ...input,
      lastReaction: {
        title: `${def.name} is spent`,
        text: `Recharges when: ${def.rechargesWhen}.`,
      },
    };
  }

  let state: GameState = {
    ...input,
    relicCharges: { ...charges, [relicId]: false },
  };

  if (relicId === 'solvent_swab') {
    state = {
      ...state,
      flags: { ...state.flags, underpainting_seen: true },
      lastReaction: {
        title: `${def.name}: underpainting revealed`,
        text: def.useText,
        effectLine: 'Recharges when Milo tells Aoife something true.',
      },
    };
    return pushRelicLog(state, relicId, 'Underpainting revealed', def.useText);
  }

  if (relicId === 'pillai_coin') {
    let effectLine = 'Forces one honest yes or no. Recharges when Milo confesses anything.';
    if (state.cardDuel && state.screen === 'CARD_DUEL') {
      state = {
        ...state,
        cardDuel: {
          ...state.cardDuel,
          enemyResolve: Math.max(0, state.cardDuel.enemyResolve - 2),
        },
      };
      effectLine = 'Opponent Resolve −2 (forced plain answer). Recharges on confession.';
    } else if (state.combat && state.screen === 'COMBAT') {
      state = {
        ...state,
        combat: {
          ...state.combat,
          enemies: state.combat.enemies.map((e, i) =>
            i === 0 ? { ...e, nerve: Math.max(0, e.nerve - 2) } : e
          ),
        },
      };
      effectLine = 'Lead Civic Warden nerve −2 (forced plain answer). Recharges on confession.';
    }
    state = {
      ...state,
      lastReaction: {
        title: `${def.name}: honest answer forced`,
        text: def.useText,
        effectLine,
      },
    };
    return pushRelicLog(state, relicId, 'Forced yes or no', `${def.useText} (${effectLine})`);
  }

  if (relicId === 'philo_rag') {
    const d = rollDie(state.rng, 6);
    state = { ...state, rng: d.rng };
    const nextComp = Math.min(state.maxComposure, state.composure + d.value);
    const gained = nextComp - state.composure;
    state = logRoll(
      { ...state, composure: nextComp },
      {
        label: 'The Lattice Room rag',
        die: 'd6',
        rolls: [d.value],
        total: d.value,
        outcome: `Restored +${gained} Composure`,
      }
    );
    state = {
      ...state,
      lastReaction: {
        title: `${def.name}: +${gained} Composure (d6: ${d.value})`,
        text: def.useText,
        effectLine: `Composure ${nextComp}/${state.maxComposure}. Recharges when he rests at The Lattice Room.`,
      },
    };
    return pushRelicLog(
      state,
      relicId,
      `Restored +${gained} Composure (d6: ${d.value})`,
      def.useText
    );
  }

  // kabir_pencil
  state = {
    ...state,
    flags: { ...state.flags, drain_route_mapped: true },
    witnesses: state.witnesses + 1,
    lastReaction: {
      title: `${def.name}: drain route mapped`,
      text: def.useText,
      effectLine: 'Witnesses +1 · Recharges when something is returned to its owner.',
    },
  };
  return pushRelicLog(state, relicId, 'Drain route mapped', `${def.useText} (Witnesses +1)`);
}
