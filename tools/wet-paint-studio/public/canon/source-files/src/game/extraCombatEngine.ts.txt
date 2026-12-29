export { isCoverTile, isExitTile, manhattan, isAdjacentToCover, getReachableTiles } from './galleryGridSupport';
export { startGridGalleryEncounter, gridMoveMilo, gridAttackEnemy, gridUseScenery, gridGiveOrder, gridBargain } from './galleryGridEngine';
export { gridEndTurn } from './galleryEnemyTurn';
export { startCardDuelEncounter, playCardDuelCard, cardUseScenery, cardGiveOrder, cardBargain } from './cardDuelEngine';

import { RESCUE_SCENES } from '../data/companions';
import { applyEffects } from './engine';
import type { GameState } from '../types/game';
import { finishGrid } from './galleryGridSupport';
import { finishCardDuel } from './cardDuelEngine';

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
        location: 'The Lattice Room',
        timeOfDay: 'Afternoon',
        clockLabel: '1:15 PM',
        seenLineCount: 1,
        inspectedChoiceIds: [],
        lastOutcome: def.outcome,
        flags: { ...state.flags, police_outcome: def.outcome },
        lastReaction: {
          title: 'Pulled clear of Room 19',
          text: def.detail,
          effectLine: 'Chapter 1 continues: The Lattice Room',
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
