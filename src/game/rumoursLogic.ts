import { RUMOURS, type RumourId } from '../data/rumours';
import type { GameState, PocketItem } from '../types/game';
import { addPocketItem, applyEffects, getPocketSlotsUsed } from './engine';
import { rechargeRelic } from './relicsLogic';

export function getRumourCount(state: GameState, id: RumourId): number {
  return state.rumourCounts?.[id] ?? 0;
}

export function isRumourTrue(state: GameState, id: RumourId): boolean {
  return Boolean(state.rumourTrueFlags?.[id]);
}

export function isRumourConfessed(state: GameState, id: RumourId): boolean {
  return Boolean(state.rumourConfessed?.[id]);
}

export function countUnconfessedRumourLies(state: GameState): number {
  return RUMOURS.filter(
    (r) => isRumourTrue(state, r.id) && !isRumourConfessed(state, r.id)
  ).length;
}

function pushRumourLog(state: GameState, rumourId: RumourId, title: string, text: string): GameState {
  const existing = state.rumourLog ?? [];
  const nextId = (existing[0]?.id ?? 0) + 1;
  return {
    ...state,
    rumourLog: [{ id: nextId, rumourId, title, text }, ...existing].slice(0, 24),
  };
}

function manifestRumour(input: GameState, rumourId: RumourId, triggerLabel: string): GameState {
  const def = RUMOURS.find((r) => r.id === rumourId);
  if (!def || isRumourTrue(input, rumourId)) return input;

  const scarsBefore = input.scars.length;
  let state: GameState = {
    ...input,
    rumourCounts: { ...(input.rumourCounts ?? {}), [rumourId]: def.threshold },
    rumourTrueFlags: { ...(input.rumourTrueFlags ?? {}), [rumourId]: true },
    flags: { ...input.flags, [`rumour_${rumourId}_true`]: true },
  };

  // Part 3 rule: always comes true crookedly, adds 1 Debt, and must be confessed like any lie.
  state = applyEffects(state, {
    debt: 1,
    witnesses: def.witnessDelta,
  });

  const burden: PocketItem = {
    id: def.burdenId,
    name: def.burdenName,
    kind: 'lie',
    description: `${def.crookedTruth} Fills 1 pocket until confessed like any lie.`,
    droppable: false,
    slots: 1,
    source: 'Crooked rumour',
  };
  state = addPocketItem(state, burden);

  const scarNote =
    state.scars.length > scarsBefore
      ? ` Pockets hit ${getPocketSlotsUsed(state.pockets)}/${state.maxPockets} — Scar rolled!`
      : '';

  const text = `${def.crookedTruth} (${triggerLabel}) Debt +1 · 1 unconfessed lie burden added.${scarNote}`;
  state = {
    ...state,
    lastReaction: {
      title: `Rumour came true crookedly: ${def.title}`,
      text,
      effectLine: 'Must be confessed like any lie in the Rumours tab.',
    },
  };
  return pushRumourLog(state, rumourId, `${def.title} came true crookedly`, text);
}

/**
 * Repeats a bar/platform rumour to an audience.
 * Reaching its threshold (3) manifests it crookedly with Debt +1 and a lie burden.
 */
export function repeatRumour(input: GameState, rumourId: RumourId, audience: string): GameState {
  const def = RUMOURS.find((r) => r.id === rumourId);
  if (!def) return input;
  if (isRumourTrue(input, rumourId)) {
    return {
      ...input,
      lastReaction: {
        title: `${def.title} is already true`,
        text: isRumourConfessed(input, rumourId)
          ? 'You already confessed your hand in this one.'
          : 'It already came true crookedly. Confess it like any lie to clear the burden.',
      },
    };
  }

  const nextCount = Math.min(def.threshold, getRumourCount(input, rumourId) + 1);
  if (nextCount >= def.threshold) {
    return manifestRumour(input, rumourId, `Repeated at ${audience}`);
  }

  const state: GameState = {
    ...input,
    rumourCounts: { ...(input.rumourCounts ?? {}), [rumourId]: nextCount },
    lastReaction: {
      title: `Spread rumour: ${def.title} (${nextCount}/${def.threshold})`,
      text: `You repeat ${def.gossip} at ${audience}. One more push — or a quiet night — and Veyra Quay will make it real.`,
      effectLine:
        nextCount === def.threshold - 1
          ? 'Warning: 1 more repeat (or nightfall) turns it true crookedly (Debt +1, +1 lie burden).'
          : `${def.threshold - nextCount} more repeats before it comes true.`,
    },
  };
  return pushRumourLog(
    state,
    rumourId,
    `Repeated ${def.title} (${nextCount}/${def.threshold})`,
    `Told to ${audience}.`
  );
}

/**
 * Called by runNightMoves: any rumour at 2/3 repeats turns real by night,
 * fulfilling story.md ("Say Brant-Sato keeps a diary, and by night there is one").
 */
export function ripenRumoursAtNight(input: GameState): { state: GameState; manifestedTitles: string[] } {
  let state = input;
  const manifestedTitles: string[] = [];
  for (const def of RUMOURS) {
    if (!isRumourTrue(state, def.id) && getRumourCount(state, def.id) >= def.threshold - 1) {
      state = manifestRumour(state, def.id, 'Finished spreading by night');
      manifestedTitles.push(def.title);
    }
  }
  return { state, manifestedTitles };
}

/** Confesses a crooked rumour like any of the five lies. */
export function confessRumour(input: GameState, rumourId: RumourId): GameState {
  const def = RUMOURS.find((r) => r.id === rumourId);
  if (!def || !isRumourTrue(input, rumourId) || isRumourConfessed(input, rumourId)) return input;

  let state: GameState = {
    ...input,
    pockets: input.pockets.filter((p) => p.id !== def.burdenId),
    rumourConfessed: { ...(input.rumourConfessed ?? {}), [rumourId]: true },
    flags: { ...input.flags, [`rumour_${rumourId}_confessed`]: true },
  };
  state = applyEffects(state, { traits: { honesty: 1 }, trust: { nira: 1 } });
  state = rechargeRelic(state, 'pillai_coin', `Confessed rumour: ${def.title}`);
  state = rechargeRelic(state, 'solvent_swab', `Told Nira the truth about ${def.title}`);
  state = {
    ...state,
    lastReaction: {
      title: `Confessed rumour: ${def.title}`,
      text: `You own up to putting the story in the air. The pocket empties, though the crooked fact stays in the city.`,
      effectLine: 'Honesty +1 · Nira +1 · Lie burden cleared · Relics recharged.',
    },
  };
  return pushRumourLog(state, rumourId, `Confessed ${def.title}`, 'Removed lie burden from Ten Pockets.');
}
