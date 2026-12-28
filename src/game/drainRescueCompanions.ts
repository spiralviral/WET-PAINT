import type { CompanionId } from '../data/companions';
import type { DrainRescueState } from '../types/drainRescue';
import type { GameState } from '../types/game';
import { evaluateCompanionOrder } from './companionLogic';
import { distance, withPlannedIntents } from './drainRescueTactics';

function setDrain(input: GameState, drain: DrainRescueState): GameState {
  return { ...input, drainRescue: drain };
}

function pushCompanionLog(input: GameState, text: string): GameState {
  const drain = input.drainRescue;
  if (!drain) return input;
  return setDrain(input, {
    ...drain,
    log: [{ id: drain.nextEntryId, actor: 'companion' as const, text }, ...drain.log].slice(0, 60),
    nextEntryId: drain.nextEntryId + 1,
  });
}

export function drainGiveOrder(input: GameState, companionId: CompanionId, orderId: string): GameState {
  const drain = input.drainRescue;
  if (!drain || drain.turn !== 'player' || drain.hasActed || !input.party.includes(companionId)) return input;

  const resolution = evaluateCompanionOrder(input, companionId, orderId);
  let state = resolution.state;
  const updatedDrain = state.drainRescue;
  if (!updatedDrain) return state;

  if (!resolution.feedback.obeyed) {
    state = setDrain(state, { ...updatedDrain, hasActed: true });
    return pushCompanionLog(state, `${resolution.feedback.companionName} REFUSED: ${resolution.feedback.reason}`);
  }

  const nearest = updatedDrain.pursuers
    .filter((p) => !p.defeated)
    .sort((a, b) =>
      distance(updatedDrain.miloX, updatedDrain.miloY, a.x, a.y) -
      distance(updatedDrain.miloX, updatedDrain.miloY, b.x, b.y)
    )[0];
  const pursuers = updatedDrain.pursuers.map((p) => {
    if (!nearest || p.id !== nearest.id) return p;
    const hp = Math.max(0, p.hp - resolution.enemyDamage);
    return {
      ...p,
      hp,
      defeated: hp === 0,
      offBalance: p.offBalance || resolution.nerveDrop > 0,
    };
  });
  state = {
    ...state,
    composure: Math.min(state.maxComposure, state.composure + resolution.composureGain),
  };
  const nextDrain = withPlannedIntents({
    ...updatedDrain,
    pursuers,
    shieldActive: updatedDrain.shieldActive || resolution.shieldGranted,
    hasActed: true,
  });
  state = setDrain(state, nextDrain);
  return pushCompanionLog(state, `${resolution.feedback.companionName}: ${resolution.feedback.reason}`);
}

