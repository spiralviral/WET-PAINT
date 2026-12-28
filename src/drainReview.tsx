import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createNewGame } from './game/engine';
import {
  drainAttackPursuer,
  drainEndTurn,
  drainMoveMilo,
  drainResolveRescue,
  drainUseAction,
  startDrainRescueEncounter,
} from './game/drainRescueEngine';
import { drainGiveOrder } from './game/drainRescueCompanions';
import { withPlannedIntents } from './game/drainRescueTactics';
import { DrainRescueView } from './components/DrainRescueView';
import type { CompanionId } from './data/companions';
import type { GameState } from './types/game';
import './index.css';
import './drainReview.css';

function makeInitialState(): GameState {
  const base = createNewGame('PHASE-3-BROWSER-REVIEW', 'two', ['kale', 'latch']);
  const started = startDrainRescueEncounter(base);
  return {
    ...started,
    drainRescue: withPlannedIntents({
      ...started.drainRescue!,
      miloX: 3,
      miloY: 4,
    }),
  };
}

function DrainReview() {
  const [state, setState] = useState<GameState>(makeInitialState);
  const apply = (change: (previous: GameState) => GameState) => setState(change);

  return (
    <main className="drain-review-shell">
      <header className="drain-review-heading">
        <p className="drain-review-kicker">WET-PAINT / PHASE 3 BROWSER REVIEW</p>
        <h1>Saltline Underdrains — interaction smoke test</h1>
        <p>Real encounter state and UI. The review starts at the sluice, beside the centre resident, with Kale and Latch in the party.</p>
      </header>
      <DrainRescueView
        state={state}
        onMove={(x, y) => apply((previous) => drainMoveMilo(previous, x, y))}
        onAttack={(id) => apply((previous) => drainAttackPursuer(previous, id))}
        onAction={(id) => apply((previous) => drainUseAction(previous, id))}
        onOrder={(companionId: CompanionId, orderId) => apply((previous) => drainGiveOrder(previous, companionId, orderId))}
        onEndTurn={() => apply(drainEndTurn)}
        onRescue={(id) => apply((previous) => drainResolveRescue(previous, id))}
      />
    </main>
  );
}

createRoot(document.getElementById('drain-review-root')!).render(<DrainReview />);
