import { ArrowLeft } from 'lucide-react';
import { RESCUE_SCENES, type CompanionId } from '../data/companions';
import { SCENE_TRICKS, TALK_OPTIONS } from '../data/encounters';
import type { NightBleedId } from '../game/nightBleed';
import type { CombatMenuCategory, CombatState, EnemyState, GameState } from '../types/game';
import { CompanionOrderPanel } from './CompanionOrderPanel';
import { Portrait, type MiloExpression, type NiraExpression } from './Portraits';
import { PipBar } from './CombatPrimitives';

export interface CombatCommandPanelProps {
  state: GameState; combat: CombatState; bleed: NightBleedId; bleedIntensity: number;
  miloExp: MiloExpression; niraExp: NiraExpression;
  eye: number; mouth: number; hands: number; legs: number; runBonus: number; runTarget: number;
  liveEnemies: EnemyState[]; usableItems: GameState['pockets'];
  availableTalk: typeof TALK_OPTIONS; availableTricks: typeof SCENE_TRICKS;
  focusIdx: number; setFocusIdx: (index: number) => void;
  onBargain: (accept: boolean) => void; onNiraRescue: (choiceId: string) => void;
  onSetMenu: (menu: CombatMenuCategory) => void; onRun: () => void;
  onStrike: (enemyId: 'more' | 'jadhav') => void; onLook: (enemyId: 'more' | 'jadhav') => void;
  onTalk: (talkId: string) => void; onSceneTrick: (trickId: string) => void; onUseItem: (itemId: string) => void;
  onOrder: (companionId: CompanionId, orderId: string) => void;
}

export function CombatCommandPanel({
 state, combat, bleed, bleedIntensity, miloExp, niraExp, eye, mouth, hands, legs,
 runBonus, runTarget, liveEnemies, usableItems, availableTalk, availableTricks, focusIdx, setFocusIdx,
 onBargain, onNiraRescue, onSetMenu, onRun, onStrike, onLook, onTalk, onSceneTrick, onUseItem, onOrder,
}: CombatCommandPanelProps) {
  return (
        <div className="lg:col-span-7 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="panel-frame p-3 flex items-center gap-3.5">
              <Portrait
                who="milo"
                expression={miloExp}
                size="md"
                bleed={bleed}
                bleedIntensity={bleedIntensity}
              />
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex justify-between text-base font-bold">
                  <span>Milo</span>
                  <span className="font-mono text-sm tabular-nums">
                    {state.composure}/{state.maxComposure}
                  </span>
                </div>
                <PipBar
                  value={state.composure}
                  max={state.maxComposure}
                  accent={state.composure <= 3 ? 'red' : 'white'}
                />
                <p className="font-mono text-xs font-bold tabular-nums">
                  {miloExp} · Scars {state.scars.length} · Law {state.traits.law >= 0 ? `+${state.traits.law}` : state.traits.law}
                </p>
              </div>
            </div>

            <div className="panel-frame-red p-3 flex items-center gap-3.5">
              <Portrait
                who="nira"
                expression={niraExp}
                size="md"
                bleed={bleed}
                bleedIntensity={bleedIntensity}
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex justify-between text-base font-bold">
                  <span>Nira</span>
                  <span className="font-mono text-sm tabular-nums">
                    Trust {state.trust.nira}/10
                  </span>
                </div>
                <p className="font-mono text-xs font-bold uppercase">{niraExp}</p>
                <p className="text-xs leading-snug">
                  Scripted ally · takes her turn automatically
                </p>
              </div>
            </div>
          </div>

          {combat.bargainOffer?.active && (
            <div className="caption-box-red p-5 space-y-3">
              <p className="font-mono text-xs font-black uppercase">
                Bargain offered · {combat.bargainOffer.enemyName}
              </p>
              <p className="font-display text-lg font-bold leading-snug">
                {combat.bargainOffer.prompt}
              </p>
              <p className="font-mono text-xs font-bold">{combat.bargainOffer.costText}</p>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => onBargain(true)}
                  className="noir-btn min-h-[44px] border-2 border-[#000000] bg-[#000000] px-5 py-2 text-sm font-bold text-[#FFFFFF] hover:bg-[#E01616] hover:border-[#E01616]"
                >
                  1. Accept bargain
                </button>
                <button
                  type="button"
                  onClick={() => onBargain(false)}
                  className="noir-btn min-h-[44px] border-2 border-[#000000] bg-[#FFFFFF] px-5 py-2 text-sm font-bold text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF]"
                >
                  2. Refuse
                </button>
              </div>
            </div>
          )}

          {combat.turn === 'nira_rescue' && !combat.bargainOffer?.active && (
            <div className="panel-frame-red p-5 space-y-3">
              <div className="flex items-center gap-3">
                <Portrait who="nira" expression="angry" size="sm" bleed={bleed} bleedIntensity={bleedIntensity} />
                <Portrait who="biscuit" expression="barking" size="sm" bleed={bleed} bleedIntensity={bleedIntensity} />
                <div>
                  <h3 className="font-display text-2xl font-black">
                    Milo is down — Nira or Biscuit takes over
                  </h3>
                  <p className="text-sm">
                    At 0 Composure, the next blow drops you. No game-over screen.
                  </p>
                </div>
              </div>
              <div className="space-y-2.5 pt-1">
                {RESCUE_SCENES.map((c, idx) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onNiraRescue(c.id)}
                    className="noir-btn w-full border-[3px] border-[#FFFFFF] bg-[#000000] p-4 text-left text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
                  >
                    <div className="text-base font-bold">
                      {idx + 1}. {c.label}
                    </div>
                    <p className="mt-1 text-sm">{c.detail}</p>
                    <p className="mt-1 font-mono text-xs font-bold">{c.effectText}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {combat.turn !== 'nira_rescue' && !combat.bargainOffer?.active && (
            <div className="panel-frame p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 border-b-2 border-[#FFFFFF] pb-2">
                <div className="flex items-center gap-2.5">
                  {combat.menu !== 'root' && (
                    <button
                      type="button"
                      onClick={() => onSetMenu('root')}
                      className="noir-btn flex items-center gap-1 border-2 border-[#FFFFFF] bg-[#000000] px-3 py-1 text-xs font-bold hover:bg-[#FFFFFF] hover:text-[#000000]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      Back
                    </button>
                  )}
                  <h3 className="text-base font-bold">
                    {combat.menu === 'root' && 'Choose action'}
                    {combat.menu === 'strike' && 'Strike — always lands'}
                    {combat.menu === 'talk' && `Talk — Mouth (${mouth >= 0 ? `+${mouth}` : mouth})`}
                    {combat.menu === 'look' && `Look — Eye (${eye >= 0 ? `+${eye}` : eye})`}
                    {combat.menu === 'item_scene' && 'Scene tricks (no roll) & items'}
                  </h3>
                </div>
                <span className="font-mono text-xs font-bold">
                  {combat.busy ? 'Resolving…' : combat.menu === 'root' ? 'Keys 1–5' : 'Esc back'}
                </span>
              </div>

              {combat.menu === 'root' && (
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {[
                    {
                      k: '1',
                      title: 'Strike',
                      meta: `d4 + Hands (${hands >= 0 ? `+${hands}` : hands}) · always lands`,
                      danger: 'Law −2',
                      isDanger: true,
                      onClick: () => onSetMenu('strike'),
                      disabled: combat.busy,
                    },
                    {
                      k: '2',
                      title: 'Talk',
                      meta: `d20 + Mouth (${mouth >= 0 ? `+${mouth}` : mouth}) · drops nerve`,
                      danger: 'Fail costs turn',
                      isDanger: false,
                      onClick: () => onSetMenu('talk'),
                      disabled: combat.busy,
                    },
                    {
                      k: '3',
                      title: 'Look',
                      meta: `d20 + Eye (${eye >= 0 ? `+${eye}` : eye}) vs 8 · weakness`,
                      danger: '+2 to Talk',
                      isDanger: false,
                      onClick: () => onSetMenu('look'),
                      disabled: combat.busy,
                    },
                    {
                      k: '4',
                      title: 'Scene / Item',
                      meta: `${availableTricks.length} tricks · ${usableItems.length} items`,
                      danger: 'No roll',
                      isDanger: false,
                      onClick: () => onSetMenu('item_scene'),
                      disabled: combat.busy || (availableTricks.length === 0 && usableItems.length === 0),
                    },
                  ].map((btn, idx) => (
                    <button
                      key={btn.k}
                      type="button"
                      disabled={btn.disabled}
                      onMouseEnter={() => setFocusIdx(idx)}
                      onClick={btn.onClick}
                      className={`noir-btn border-[3px] p-3.5 text-left disabled:opacity-40 ${
                        focusIdx === idx && !btn.disabled
                          ? btn.isDanger
                            ? 'border-[#E01616] bg-[#FFFFFF] text-[#000000]'
                            : 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
                          : btn.isDanger
                            ? 'border-[#E01616] bg-[#000000] text-[#FFFFFF]'
                            : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF]'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-base font-black">{btn.k}. {btn.title}</span>
                        <span className="font-mono text-xs font-bold">{btn.danger}</span>
                      </div>
                      <p className="mt-1 font-mono text-xs">{btn.meta}</p>
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={combat.busy}
                    onMouseEnter={() => setFocusIdx(4)}
                    onClick={onRun}
                    className={`noir-btn sm:col-span-2 border-[3px] p-3.5 text-left disabled:opacity-40 ${
                      focusIdx === 4 && !combat.busy
                        ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
                        : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF]'
                    }`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-base font-black">5. Run for the stairs</span>
                      <span className="font-mono text-xs font-bold">
                        d20 + Legs ({legs >= 0 ? `+${legs}` : legs})
                        {runBonus > 0 ? ` + Scene (+${runBonus})` : ''} vs {runTarget}
                      </span>
                    </div>
                    <p className="mt-1 text-sm">
                      Better than fighting. Fail leaves you in reach of the baton.
                    </p>
                  </button>
                </div>
              )}

              {combat.menu === 'strike' && (
                <div className="space-y-2.5">
                  {liveEnemies.map((e, idx) => (
                    <button
                      key={e.id}
                      type="button"
                      disabled={combat.busy}
                      onClick={() => onStrike(e.id)}
                      className="noir-btn w-full border-[3px] border-[#E01616] bg-[#000000] p-3.5 text-left text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
                    >
                      <div className="flex justify-between text-base font-bold">
                        <span>{idx + 1}. {e.name}</span>
                        <span className="font-mono text-sm tabular-nums">HP {e.hp}/{e.maxHp}</span>
                      </div>
                      <p className="mt-1 font-mono text-xs font-bold">
                        Danger: Law −2 · Blow always lands for d4 + {Math.max(0, hands)} dmg
                      </p>
                    </button>
                  ))}
                </div>
              )}

              {combat.menu === 'look' && (
                <div className="space-y-2.5">
                  {liveEnemies.map((e, idx) => (
                    <button
                      key={e.id}
                      type="button"
                      disabled={combat.busy}
                      onClick={() => onLook(e.id)}
                      className="noir-btn w-full border-[3px] border-[#FFFFFF] bg-[#000000] p-3.5 text-left text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
                    >
                      <div className="flex justify-between text-base font-bold">
                        <span>{idx + 1}. Study {e.name}</span>
                        <span className="font-mono text-xs">
                          {e.weaknessRevealed ? 'Already read' : `d20 + ${eye} vs 8`}
                        </span>
                      </div>
                      <p className="mt-1 text-sm">
                        Reveals what cracks his nerve. No violence penalty.
                      </p>
                    </button>
                  ))}
                </div>
              )}

              {combat.menu === 'talk' && (
                <div className="space-y-2.5">
                  {availableTalk.map((t, idx) => (
                    <button
                      key={t.id}
                      type="button"
                      disabled={combat.busy}
                      onClick={() => onTalk(t.id)}
                      className="noir-btn w-full border-[3px] border-[#FFFFFF] bg-[#000000] p-3.5 text-left text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
                    >
                      <div className="flex flex-wrap justify-between gap-2 text-base font-bold">
                        <span>{idx + 1}. {t.label}</span>
                        <span className="font-mono text-xs">Target {t.baseTarget}</span>
                      </div>
                      <p className="mt-1 text-sm">{t.detail}</p>
                      <p className="mt-1 font-mono text-xs font-bold">{t.dangerNote}</p>
                    </button>
                  ))}
                </div>
              )}

              {combat.menu === 'item_scene' && (
                <div className="space-y-2.5">
                  {availableTricks.map((t, idx) => (
                    <button
                      key={t.id}
                      type="button"
                      disabled={combat.busy}
                      onClick={() => onSceneTrick(t.id)}
                      className="noir-btn w-full border-[3px] border-[#FFFFFF] bg-[#000000] p-3.5 text-left text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
                    >
                      <div className="flex flex-wrap justify-between gap-2 text-base font-bold">
                        <span>{idx + 1}. {t.label}</span>
                        <span className="font-mono text-xs font-bold">Scene · No roll</span>
                      </div>
                      <p className="mt-1 text-sm">{t.detail}</p>
                      <p className="mt-1 font-mono text-xs font-bold">{t.effectText}</p>
                    </button>
                  ))}

                  {usableItems.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      disabled={combat.busy}
                      onClick={() => onUseItem(item.id)}
                      className="noir-btn w-full border-[3px] border-[#FFFFFF] bg-[#000000] p-3.5 text-left text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
                    >
                      <div className="flex flex-wrap justify-between gap-2 text-base font-bold">
                        <span>{availableTricks.length + idx + 1}. Use {item.name}</span>
                        <span className="font-mono text-xs font-bold">Pocket · No roll</span>
                      </div>
                      <p className="mt-1 text-sm">{item.description}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Doorway comic log */}
          <div className="border-2 border-[#FFFFFF] bg-[#000000] p-4">
            <h4 className="font-mono text-xs font-black uppercase pb-2 border-b-2 border-[#FFFFFF]">
              Doorway log
            </h4>
            <div className="mt-2.5 max-h-48 overflow-y-auto space-y-2.5 pr-1">
              {combat.log.map((entry) => (
                <p key={entry.id} className="text-sm leading-relaxed text-[#FFFFFF]">
                  <span
                    className={`font-mono text-xs font-black uppercase mr-2 px-1.5 py-0.5 ${
                      entry.actor === 'nira'
                        ? 'bg-[#E01616] text-[#FFFFFF]'
                        : entry.actor === 'milo'
                          ? 'bg-[#FFFFFF] text-[#000000]'
                          : 'border border-[#FFFFFF] text-[#FFFFFF]'
                    }`}
                  >
                    {entry.actor === 'milo'
                      ? 'Milo'
                      : entry.actor === 'nira'
                        ? 'Nira'
                        : entry.actor === 'enemy'
                          ? 'Police'
                          : entry.actor === 'companion'
                            ? 'Ally'
                            : entry.actor === 'scene'
                              ? 'Room'
                              : 'Note'}
                  </span>
                  {entry.text}
                </p>
              ))}
            </div>
          </div>

          <CompanionOrderPanel
            mode="menu"
            trust={state.trust}
            activeIds={['nira', 'kale', 'philo', 'biscuit']}
            feedback={combat.lastCompanionFeedback}
            disabled={combat.busy || combat.turn !== 'player'}
            onGiveOrder={onOrder}
          />
        </div>
      </div>
  );
}
