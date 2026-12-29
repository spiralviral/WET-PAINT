import { useState } from 'react';
import {
  YUKIMED_TRUTHS,
  CARD_SCENERY_TRICK,
  MILO_CARDS,
  OKOYE_SCENERY_TRICK,
} from '../data/encountersData';
import { getOkoyeWitnessCountdown, hasOkoyeTruthProof } from '../game/cardDuelRules';
import { RESCUE_SCENES, type CompanionId } from '../data/companions';
import type { NightBleedId } from '../game/nightBleed';
import type { GameState } from '../types/game';
import { AnimatedDie } from './AnimatedDie';
import { CompanionOrderPanel } from './CompanionOrderPanel';
import { Portrait, type BetterMiloExpression, type MiloExpression } from './Portraits';

interface CardDuelViewProps {
  state: GameState;
  bleed: NightBleedId;
  bleedIntensity: number;
  onPlayCard: (cardId: 'truth' | 'lie' | 'bluff' | 'threat' | 'silence', ashamedIndex?: number) => void;
  onScenery: () => void;
  onOrder: (companionId: CompanionId, orderId: string) => void;
  onBargain: (accept: boolean) => void;
  onRescue: (choiceId: string) => void;
}

function PipBar({ value, max, red = false }: { value: number; max: number; red?: boolean }) {
  return (
    <div className="flex gap-1" aria-hidden="true">
      {Array.from({ length: max }).map((_, i) => (
        <div
          key={i}
          className={`h-3 flex-1 border ${
            i < value
              ? red
                ? 'border-[#E01616] bg-[#E01616]'
                : 'border-[#FFFFFF] bg-[#FFFFFF]'
              : 'border-[#FFFFFF] bg-[#000000]'
          }`}
        />
      ))}
    </div>
  );
}

export function CardDuelView({
  state,
  bleed,
  bleedIntensity,
  onPlayCard,
  onScenery,
  onOrder,
  onBargain,
  onRescue,
}: CardDuelViewProps) {
  const duel = state.cardDuel;
  const [selectedAshamed, setSelectedAshamed] = useState<number | undefined>(undefined);
  if (!duel) return null;

  const betterExp: BetterMiloExpression =
    duel.enemyResolve <= 3
      ? 'cracked'
      : duel.enemyResolve <= 5
        ? 'shaken'
        : duel.lastEnemyCard?.healed
          ? 'smug'
          : 'composed';

  const miloExp: MiloExpression =
    state.composure <= 3 || duel.playerResolve <= 3
      ? 'hurt'
      : duel.lastPlayerCard === 'Lie'
        ? 'lying'
        : duel.lastPlayerCard === 'Silence'
          ? 'steady'
          : 'alert';

  const isOkoye = duel.opponent === 'okoye';
  const sceneryTrick = isOkoye ? OKOYE_SCENERY_TRICK : CARD_SCENERY_TRICK;
  const unusedAshamed = YUKIMED_TRUTHS.map((text, idx) => ({ text, idx })).filter(
    (item) => !duel.ashamedUsedIndices.includes(item.idx)
  );

  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 px-5 py-5">
      {/* Header */}
      <div className="panel-frame px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-2.5">
          <h2 className="font-display text-2xl font-black">
            {isOkoye ? 'Card Duel — Registrar Okoye' : 'Card Duel — The Better Milo'}
          </h2>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-sm font-bold tabular-nums">Exchange {duel.round}</span>
        </div>
        <div className="font-mono text-xs font-bold tabular-nums">
          Composure {state.composure}/{state.maxComposure} · Debt {state.debt}
          {isOkoye ? ` · Witness countdown ${getOkoyeWitnessCountdown(duel)}/3` : ''}
          {isOkoye && hasOkoyeTruthProof(state) ? ' · Register proof ready' : ''}
          {duel.silenceActive ? ' · Silence ready' : ''}
        </div>
      </div>

      {/* Opponent vs Player Duel Strip */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="panel-frame p-4 flex items-center gap-4">
          <Portrait
            who={isOkoye ? 'sable' : 'better_milo'}
            label={isOkoye ? 'Regional Registrar Marek Okoye portrait' : 'The Better Milo portrait'}
            expression={isOkoye ? (duel.enemyResolve <= 3 ? 'shaken' : 'guarded') : betterExp}
            size="lg"
            bleed={bleed}
            bleedIntensity={bleedIntensity}
          />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex justify-between items-baseline">
              <h3 className="font-display text-xl font-bold">{duel.enemyName}</h3>
              <span className="font-mono text-sm font-black tabular-nums">
                {duel.enemyResolve}/{duel.maxEnemyResolve}
              </span>
            </div>
            <PipBar value={duel.enemyResolve} max={duel.maxEnemyResolve} red={duel.enemyResolve <= 4} />
            <p className="font-mono text-xs font-bold uppercase">
              Resolve · {isOkoye ? (duel.enemyResolve <= 3 ? 'shaken' : 'guarded') : betterExp}
            </p>
            {duel.lastEnemyCard && (
              <p className="caption-box-tight px-3 py-1.5 text-xs font-bold">
                Played “{duel.lastEnemyCard.label}”: {duel.lastEnemyCard.text}
              </p>
            )}
          </div>
        </div>

        <div className="panel-frame p-4 flex items-center gap-4">
          <Portrait
            who="milo"
            expression={miloExp}
            size="lg"
            bleed={bleed}
            bleedIntensity={bleedIntensity}
          />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex justify-between items-baseline">
              <h3 className="font-display text-xl font-bold">Milo Okafor</h3>
              <span className="font-mono text-sm font-black tabular-nums">
                {duel.playerResolve}/{duel.maxPlayerResolve}
              </span>
            </div>
            <PipBar value={duel.playerResolve} max={duel.maxPlayerResolve} red={duel.playerResolve <= 3} />
            <p className="font-mono text-xs font-bold uppercase">
              Resolve · {miloExp}
            </p>
            <p className="text-xs leading-snug">
              Lies hurt him for 4 Resolve but add +1 Debt and feed him +1 Resolve. Ashamed Truth deals double (6).
            </p>
          </div>
        </div>
      </div>

      {/* Bargain banner */}
      {duel.bargainOffer?.active && (
        <div className="caption-box-red p-5 space-y-2.5">
          <p className="font-mono text-xs font-black uppercase">
            Bargain offered · {duel.bargainOffer.enemyName}
          </p>
          <p className="font-display text-lg font-bold">{duel.bargainOffer.prompt}</p>
          <p className="font-mono text-xs font-bold">{duel.bargainOffer.costText}</p>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => onBargain(true)}
              className="noir-btn min-h-[42px] border-2 border-[#000000] bg-[#000000] px-5 py-2 text-sm font-bold text-[#FFFFFF]"
            >
              Accept bargain
            </button>
            <button
              type="button"
              onClick={() => onBargain(false)}
              className="noir-btn min-h-[42px] border-2 border-[#000000] bg-[#FFFFFF] px-5 py-2 text-sm font-bold text-[#000000]"
            >
              Refuse
            </button>
          </div>
        </div>
      )}

      {/* Rescue scene */}
      {duel.turn === 'rescue' && (
        <div className="panel-frame-red p-5 space-y-3">
          <div className="flex items-center gap-3">
            <Portrait who="nira" label="Aoife Mensah portrait" expression="angry" size="sm" bleed={bleed} bleedIntensity={bleedIntensity} />
            <Portrait who="biscuit" expression="barking" size="sm" bleed={bleed} bleedIntensity={bleedIntensity} />
            <div>
              <h3 className="font-display text-2xl font-black">Resolve broken</h3>
              <p className="text-sm">Run the short rescue scene as Aoife or Biscuit.</p>
            </div>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {RESCUE_SCENES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onRescue(c.id)}
                className="noir-btn border-2 border-[#FFFFFF] bg-[#000000] p-3.5 text-left text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
              >
                <div className="text-sm font-bold">{c.label}</div>
                <p className="mt-1 text-xs">{c.detail}</p>
                <p className="mt-1 font-mono text-[11px] font-bold">{c.effectText}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Milo's 5 comic cards */}
      {duel.turn === 'player' && !duel.bargainOffer?.active && (
        <div className="panel-frame p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#FFFFFF] pb-2">
            <span className="font-mono text-xs font-black uppercase">Play one card</span>
            <button
              type="button"
              disabled={duel.sceneryUsed}
              onClick={onScenery}
              className="noir-btn min-h-[38px] border-2 border-[#FFFFFF] bg-[#000000] px-3.5 py-1 text-xs font-bold text-[#FFFFFF] disabled:opacity-40 hover:bg-[#FFFFFF] hover:text-[#000000]"
            >
              Scenery (no roll): {sceneryTrick.label}
            </button>
          </div>

          {unusedAshamed.length > 0 && (
            <div className="border-2 border-[#FFFFFF] p-3 space-y-2">
              <div className="font-mono text-xs font-bold">
                Optional ashamed truth for double Truth damage (6 Resolve):
              </div>
              <div className="flex flex-wrap gap-2">
                {unusedAshamed.map((item) => (
                  <button
                    key={item.idx}
                    type="button"
                    onClick={() => setSelectedAshamed((prev) => (prev === item.idx ? undefined : item.idx))}
                    className={`noir-btn border px-3 py-1.5 text-xs font-bold text-left ${
                      selectedAshamed === item.idx
                        ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
                        : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF]'
                    }`}
                  >
                    “{item.text}”
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {MILO_CARDS.map((card) => {
              const isLieOrThreat = card.id === 'lie' || card.id === 'threat';
              const blockedByPlainSpeech =
                state.replayMode === 'plain_speech' && (card.id === 'lie' || card.id === 'bluff');
              const displayDmg =
                card.id === 'truth' && typeof selectedAshamed === 'number'
                  ? 6
                  : card.damage;
              return (
                <button
                  key={card.id}
                  type="button"
                  disabled={blockedByPlainSpeech}
                  onClick={() => {
                    if (blockedByPlainSpeech) return;
                    onPlayCard(card.id, card.id === 'truth' ? selectedAshamed : undefined);
                    if (card.id === 'truth') setSelectedAshamed(undefined);
                  }}
                  className={`noir-btn min-h-[146px] flex flex-col justify-between border-[3px] p-3.5 text-left ${
                    blockedByPlainSpeech
                      ? 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF] opacity-40 cursor-not-allowed'
                      : isLieOrThreat
                        ? 'border-[#E01616] bg-[#000000] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]'
                        : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]'
                  }`}
                >
                  <div>
                    <div className="flex items-baseline justify-between">
                      <span className="font-display text-xl font-black">{card.label}</span>
                      <span className="font-mono text-sm font-black">
                        {card.id === 'silence' ? 'BLK' : `${displayDmg}`}
                      </span>
                    </div>
                    <p className="mt-2 font-mono text-xs font-bold leading-snug">
                      {blockedByPlainSpeech
                        ? 'Locked by Plain Speech'
                        : card.id === 'truth' && typeof selectedAshamed === 'number'
                          ? '6 dmg (Ashamed Truth!) · −1 Composure'
                          : card.costText}
                    </p>
                  </div>
                  <p className="mt-2 text-[11px] font-bold leading-snug">
                    {blockedByPlainSpeech ? 'No lies or bluffs in this mode.' : card.dangerNote}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <AnimatedDie roll={state.latestRoll} seed={state.seed} rollCount={state.rng.rollCount} />

      <CompanionOrderPanel
        mode="cards"
        trust={state.trust}
        activeIds={['nira', 'philo', 'kale', 'biscuit']}
        feedback={duel.lastCompanionFeedback}
        disabled={duel.turn !== 'player'}
        onGiveOrder={onOrder}
      />

      <div className="border-2 border-[#FFFFFF] bg-[#000000] p-4">
        <h4 className="font-mono text-xs font-black uppercase pb-2 border-b-2 border-[#FFFFFF]">
          Argument log
        </h4>
        <div className="mt-2 max-h-40 overflow-y-auto space-y-2">
          {duel.log.map((entry) => (
            <p key={entry.id} className="text-sm leading-relaxed">
              <strong className="font-mono text-xs uppercase mr-2">{entry.actor}:</strong>
              {entry.text}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
