import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Chapter5BetrayalHost } from './components/Chapter5BetrayalHost';
import { WarningSceneModal } from './components/WarningSceneModal';
import { COMPANION_WARNING_SCENES } from './data/alignmentAndJournal';
import { createNewGame } from './game/engine';
import { resolveWarningChoice } from './game/alignmentLogic';
import type { GameState } from './types/game';
import './index.css';

function makeReviewState(): GameState {
  const base = createNewGame('PHASE6-BETRAYAL-BROWSER-REVIEW');
  const ids = ['kale', 'philo', 'latch', 'asha', 'biscuit'] as const;
  const trust = { ...base.trust };
  const companionStatus = { ...base.companionStatus };
  const companionWarned = { ...base.companionWarned };
  for (const id of ids) {
    trust[id] = 2;
    companionStatus[id] = 'active';
    companionWarned[id] = false;
  }
  return {
    ...base,
    currentNodeId: 'ch5_betrayals',
    chapter: 5,
    partyMode: 'rotating',
    party: [...ids],
    trust,
    companionStatus,
    companionWarned,
    pendingWarning: null,
    pendingWarningQueue: [],
  };
}

function PhaseSixReview() {
  const [game, setGame] = useState<GameState | null>(makeReviewState);
  const warning = game?.pendingWarning ?? null;
  const chapter5ConfrontationFollows = Boolean(
    warning && game?.chapter5Betrayals?.queue.some((id) => id === warning.companionId)
  );
  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-5xl p-4 font-mono text-xs" aria-live="polite">
        Resolved: {game?.chapter5Betrayals?.resolved.join(', ') || 'none'} · Remaining: {game?.chapter5Betrayals?.queue.join(', ') || 'not started'}
        <span className="sr-only"> · Current witnesses: {game?.witnesses ?? 0}</span>
      </div>
      <Chapter5BetrayalHost state={game} setGame={setGame} />
      {warning && (
        <WarningSceneModal
          warning={warning}
          bleed="none"
          bleedIntensity={0}
          chapter5ConfrontationFollows={chapter5ConfrontationFollows}
          onResolve={(id, choice) => setGame((previous) => previous ? resolveWarningChoice(previous, id, choice) : previous)}
        />
      )}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<PhaseSixReview />);
