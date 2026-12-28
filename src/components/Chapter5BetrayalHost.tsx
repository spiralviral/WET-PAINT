import { useEffect } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { Chapter5BetrayalModal } from './Chapter5BetrayalModal';
import {
  beginChapter5Betrayals,
  getActiveChapter5Betrayal,
  resolveChapter5Betrayal,
} from '../game/chapter5BetrayalEngine';
import type {
  Chapter5BetrayalCompanionId,
  Chapter5BetrayalResponse,
} from '../types/chapter5Betrayals';
import type { GameState } from '../types/game';

interface Chapter5BetrayalHostProps {
  state: GameState | null;
  setGame: Dispatch<SetStateAction<GameState | null>>;
}

/** Owns Chapter 5 queue initialization and renders only the current saved event. */
export function Chapter5BetrayalHost({ state, setGame }: Chapter5BetrayalHostProps) {
  useEffect(() => {
    if (!state || state.currentNodeId !== 'ch5_betrayals' || state.chapter5Betrayals?.started) return;
    setGame((previous) => (previous ? beginChapter5Betrayals(previous) : previous));
  }, [state?.currentNodeId, state?.chapter5Betrayals?.started, setGame]);

  const active = state ? getActiveChapter5Betrayal(state) : null;
  if (!active) return null;

  const resolve = (companionId: Chapter5BetrayalCompanionId, response: Chapter5BetrayalResponse) => {
    setGame((previous) => (previous ? resolveChapter5Betrayal(previous, companionId, response) : previous));
  };

  return <Chapter5BetrayalModal event={active} onResolve={resolve} />;
}
