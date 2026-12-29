import { useCallback } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { GameState } from '../types/game';
import { drainAttackPursuer, drainEndTurn, drainMoveMilo, drainResolveRescue, drainUseAction } from '../game/drainRescueEngine';
import { sound } from '../game/sound';

export function useDrainRescueActions(setGame: Dispatch<SetStateAction<GameState | null>>) {
  const onMove = useCallback((x: number, y: number) => {
    sound.footsteps(2, 'bar');
    setGame((state) => state ? drainMoveMilo(state, x, y) : state);
  }, [setGame]);

  const onAttack = useCallback((pursuerId: string) => {
    sound.hit();
    setGame((state) => {
      if (!state) return state;
      const next = drainAttackPursuer(state, pursuerId);
      if (next.scars.length > state.scars.length) sound.scar();
      return next;
    });
  }, [setGame]);

  const onAction = useCallback((actionId: string) => {
    sound.click();
    setGame((state) => state ? drainUseAction(state, actionId) : state);
  }, [setGame]);

  const onEndTurn = useCallback(() => {
    sound.hit();
    setGame((state) => {
      if (!state) return state;
      const next = drainEndTurn(state);
      if (next.scars.length > state.scars.length) sound.scar();
      return next;
    });
  }, [setGame]);

  const onRescue = useCallback((choiceId: string) => {
    sound.success();
    setGame((state) => state ? drainResolveRescue(state, choiceId) : state);
  }, [setGame]);

  return { onMove, onAttack, onAction, onEndTurn, onRescue };
}
