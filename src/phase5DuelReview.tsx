import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { CardDuelView } from './components/CardDuelView';
import { createNewGame } from './game/engine';
import {
  cardBargain,
  cardGiveOrder,
  cardUseScenery,
  playCardDuelCard,
  startCardDuelEncounter,
} from './game/cardDuelEngine';
import { resolveUniversalRescue } from './game/extraCombatEngine';
import type { CompanionId } from './data/companions';
import type { GameState } from './types/game';
import './index.css';

function makeReviewState(): GameState {
  const base = createNewGame('PHASE5-OKOYE-BROWSER-REVIEW');
  return startCardDuelEncounter({
    ...base,
    witnesses: 29,
    flags: {
      ...base.flags,
      is_test_encounter: true,
      sable_secret_known: true,
      proof_order: true,
      register: 'whole',
    },
  }, 'sable');
}

function PhaseFiveReview() {
  const [game, setGame] = useState<GameState>(makeReviewState);
  return (
    <main className="min-h-screen bg-black text-white">
      <CardDuelView
        state={game}
        bleed="none"
        bleedIntensity={0}
        onPlayCard={(cardId, ashamedIndex) => setGame((prev) => playCardDuelCard(prev, cardId, ashamedIndex))}
        onScenery={() => setGame((prev) => cardUseScenery(prev))}
        onOrder={(companionId: CompanionId, orderId) => setGame((prev) => cardGiveOrder(prev, companionId, orderId))}
        onBargain={(accept) => setGame((prev) => cardBargain(prev, accept))}
        onRescue={(choiceId) => setGame((prev) => resolveUniversalRescue(prev, choiceId))}
      />
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<PhaseFiveReview />);
