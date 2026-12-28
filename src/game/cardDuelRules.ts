import type { CardDuelState, GameState } from '../types/game';

export function isOkoyeDuel(duel: CardDuelState): boolean {
  return (
    duel.opponent === 'okoye' ||
    (!duel.opponent && duel.enemyName === 'Regional Registrar Marek Okoye')
  );
}

export function getCompletedEnemyTurns(duel: CardDuelState): number {
  if (typeof duel.completedEnemyTurns === 'number' && Number.isFinite(duel.completedEnemyTurns)) {
    return Math.max(0, Math.floor(duel.completedEnemyTurns));
  }
  return Math.max(0, duel.round - 1);
}

export function hasOkoyeTruthProof(state: GameState): boolean {
  return state.flags.proof_order === true && state.flags.register === 'whole';
}

export function getOkoyeWitnessCountdown(duel: CardDuelState): number {
  return 3 - (getCompletedEnemyTurns(duel) % 3);
}
