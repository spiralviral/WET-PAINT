
import { AnimatedDie } from './AnimatedDie';
import { CANVASES, type CanvasId } from '../data/canvases';
import { RELICS, type RelicId } from '../data/relics';
import { canPaintCanvas, getCarriedCanvasCount, hasCanvas } from '../game/canvasesLogic';
import { getPocketSlotsUsed } from '../game/engine';
import { getChargedRelicCount, getRelicCharges } from '../game/relicsLogic';
import type { GameState } from '../types/game';
import type { SideLedgerModalProps } from './SideLedgerTabTypes';

type RelicsProps = Pick<SideLedgerModalProps, 'state' | 'onUseRelic' | 'onRechargeRelic'>;
export function RelicsTab({ state, onUseRelic, onRechargeRelic }: RelicsProps) {
  const relicCharges = getRelicCharges(state);
  const chargedRelics = getChargedRelicCount(state);
  return (
            <div className="space-y-5">
              <div className="caption-box p-4 space-y-1">
                <div className="text-xs font-bold uppercase tracking-wider text-[#E01616]">
                  Part 3 · Relics
                </div>
                <p className="text-sm">
                  Four things in Kajal Bunder carry a debt or a truth inside them. Each holds one charge at a time and recharges only when Milo pays its price.
                </p>
                <p className="font-mono text-xs pt-1">
                  Charged: {chargedRelics}/4 · Underpainting seen: {state.flags.underpainting_seen ? 'Yes' : 'No'} · Drain route mapped: {state.flags.drain_route_mapped ? 'Yes' : 'No'}
                </p>
              </div>

              {state.lastReaction && (
                <div className="border-2 border-[#FFFFFF] bg-[#000000] p-4">
                  <div className="font-display text-lg font-black">{state.lastReaction.title}</div>
                  <p className="mt-1 text-sm">{state.lastReaction.text}</p>
                  {state.lastReaction.effectLine && (
                    <p className="mt-1.5 font-mono text-xs text-[#E01616] font-bold">
                      {state.lastReaction.effectLine}
                    </p>
                  )}
                </div>
              )}

              <AnimatedDie roll={state.latestRoll} seed={state.seed} rollCount={state.rng.rollCount} />

              <div className="grid gap-3 md:grid-cols-2">
                {RELICS.map((relic) => {
                  const charged = relicCharges[relic.id];
                  const isInConflict = state.screen === 'COMBAT' || state.screen === 'CARD_DUEL';
                  const activeHint =
                    relic.id === 'pillai_coin' && isInConflict
                      ? 'Active conflict: drops opponent nerve/Resolve by 2.'
                      : relic.id === 'philo_rag'
                        ? `Composure: ${state.composure}/${state.maxComposure}`
                        : null;

                  return (
                    <div
                      key={relic.id}
                      className={`flex flex-col justify-between gap-3 border-[3px] p-4 ${
                        charged
                          ? 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF]'
                          : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF] dither-12'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="font-display text-xl font-black leading-tight">
                            {relic.name}
                          </h3>
                          <span
                            className={`shrink-0 border-2 px-2 py-0.5 font-mono text-xs font-bold uppercase ${
                              charged
                                ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
                                : 'border-[#E01616] bg-[#000000] text-[#E01616]'
                            }`}
                          >
                            {charged ? 'Charged' : 'Spent'}
                          </span>
                        </div>
                        <p className="text-sm font-bold">{relic.does}.</p>
                        <p className="text-xs font-mono">
                          Recharges when: {relic.rechargesWhen}.
                        </p>
                        {activeHint && (
                          <p className="text-xs font-mono font-bold text-[#E01616]">{activeHint}</p>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          disabled={!charged}
                          onClick={() => onUseRelic(relic.id)}
                          className={`noir-btn min-h-[40px] border-2 px-3 py-1.5 text-sm font-bold ${
                            charged
                              ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF]'
                              : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF] opacity-45 cursor-not-allowed'
                          }`}
                        >
                          {charged ? relic.useLabel : 'Spent'}
                        </button>
                        {!charged && relic.id === 'kabir_pencil' && (
                          <button
                            type="button"
                            onClick={() =>
                              onRechargeRelic(
                                'kabir_pencil',
                                'Returned a loose keepsake to its owner in Kajal Bunder.'
                              )
                            }
                            className="noir-btn min-h-[40px] border-2 border-[#FFFFFF] bg-[#000000] px-3 py-1.5 text-xs font-bold text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
                          >
                            Return item to owner
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div>
                <h3 className="text-base font-bold mb-2">
                  Relic ledger ({(state.relicLog ?? []).length})
                </h3>
                {(state.relicLog ?? []).length === 0 ? (
                  <p className="text-sm">No relic used or recharged yet.</p>
                ) : (
                  <div className="space-y-2">
                    {(state.relicLog ?? []).map((entry) => (
                      <div
                        key={entry.id}
                        className="border-2 border-[#FFFFFF] bg-[#000000] p-3 text-sm"
                      >
                        <div className="font-bold">{entry.title}</div>
                        <p className="mt-0.5 text-xs">{entry.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
  );
}

type CanvasesProps = Pick<SideLedgerModalProps, 'state' | 'onPaintCanvas' | 'onUseCanvas' | 'onDropItem'>;
export function CanvasesTab({ state, onPaintCanvas, onUseCanvas, onDropItem }: CanvasesProps) {
  const carriedCanvases = getCarriedCanvasCount(state);
  const used = getPocketSlotsUsed(state.pockets);
  return (
            <div className="space-y-5">
              <div className="caption-box p-4 space-y-1">
                <div className="text-xs font-bold uppercase tracking-wider text-[#E01616]">
                  Part 3 · Canvases
                </div>
                <p className="text-sm">
                  Spellbooks painted in oil. Each canvas takes <strong>2 pocket slots</strong> and one use adds a <strong>1-slot burden</strong>. Milo can only paint what he has truly seen.
                </p>
                <p className="font-mono text-xs pt-1">
                  Carried: {carriedCanvases}/3 · Coat pockets: {used}/{state.maxPockets} slots · Free: {Math.max(0, state.maxPockets - used)}
                </p>
              </div>

              {state.lastReaction && (
                <div className="border-2 border-[#FFFFFF] bg-[#000000] p-4">
                  <div className="font-display text-lg font-black">{state.lastReaction.title}</div>
                  <p className="mt-1 text-sm">{state.lastReaction.text}</p>
                  {state.lastReaction.effectLine && (
                    <p className="mt-1.5 font-mono text-xs text-[#E01616] font-bold">
                      {state.lastReaction.effectLine}
                    </p>
                  )}
                </div>
              )}

              <div className="grid gap-3 md:grid-cols-3">
                {CANVASES.map((canvas) => {
                  const carried = hasCanvas(state, canvas.id);
                  const paintCheck = canPaintCanvas(state, canvas.id);
                  const willScarOnPaint = !carried && paintCheck.ok && used + canvas.slots >= state.maxPockets;
                  const willScarOnUse = carried && used + 1 >= state.maxPockets;

                  return (
                    <div
                      key={canvas.id}
                      className={`flex flex-col justify-between gap-3 border-[3px] p-4 ${
                        carried
                          ? 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF]'
                          : paintCheck.ok
                            ? 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF]'
                            : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF] dither-12'
                      }`}
                    >
                      <div className="space-y-2.5">
                        {/* 1-bit SVG mini canvas frame */}
                        <div className="border-2 border-[#FFFFFF] bg-[#000000] p-1">
                          <svg
                            viewBox="0 0 180 72"
                            className="block h-[72px] w-full"
                            xmlns="http://www.w3.org/2000/svg"
                            aria-hidden="true"
                          >
                            <rect x="0" y="0" width="180" height="72" fill="#000000" />
                            {canvas.id === 'dry_step' && (
                              <>
                                <line x1="20" y1="0" x2="8" y2="38" stroke="#FFFFFF" strokeWidth="1.5" />
                                <line x1="54" y1="0" x2="40" y2="42" stroke="#FFFFFF" strokeWidth="1.5" />
                                <line x1="126" y1="0" x2="112" y2="40" stroke="#FFFFFF" strokeWidth="1.5" />
                                <line x1="164" y1="0" x2="152" y2="36" stroke="#FFFFFF" strokeWidth="1.5" />
                                <polygon points="36,52 144,52 158,68 22,68" fill="#FFFFFF" />
                                <line x1="0" y1="51" x2="180" y2="51" stroke="#E01616" strokeWidth="2.5" />
                                <rect x="74" y="24" width="10" height="27" fill="#FFFFFF" />
                                <rect x="96" y="26" width="10" height="25" fill="#FFFFFF" />
                              </>
                            )}
                            {canvas.id === 'wall_door' && (
                              <>
                                <rect x="0" y="10" width="180" height="6" fill="#FFFFFF" />
                                <rect x="0" y="28" width="60" height="4" fill="#FFFFFF" />
                                <rect x="120" y="28" width="60" height="4" fill="#FFFFFF" />
                                <rect x="0" y="48" width="60" height="4" fill="#FFFFFF" />
                                <rect x="120" y="48" width="60" height="4" fill="#FFFFFF" />
                                <rect x="64" y="10" width="52" height="62" fill="#FFFFFF" />
                                <polygon points="70,15 106,15 96,68 70,68" fill="#000000" />
                                <line x1="106" y1="15" x2="106" y2="68" stroke="#E01616" strokeWidth="2.5" />
                                <rect x="90" y="41" width="5" height="5" fill="#E01616" />
                              </>
                            )}
                            {canvas.id === 'guard_face' && (
                              <>
                                <ellipse cx="90" cy="38" rx="34" ry="30" fill="#FFFFFF" />
                                <path d="M56,36 Q90,10 124,36 L124,12 L56,12 Z" fill="#000000" />
                                <polygon points="62,28 86,35 84,41 62,34" fill="#000000" />
                                <polygon points="118,28 94,35 96,41 118,34" fill="#000000" />
                                <rect x="70" y="39" width="12" height="4" fill="#E01616" />
                                <rect x="98" y="39" width="12" height="4" fill="#E01616" />
                                <line x1="78" y1="56" x2="102" y2="56" stroke="#000000" strokeWidth="3.5" />
                              </>
                            )}
                          </svg>
                        </div>

                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-lg font-black leading-tight">
                            {canvas.name.replace('Canvas: ', '')}
                          </h3>
                          <span
                            className={`shrink-0 border-2 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                              carried
                                ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
                                : paintCheck.ok
                                  ? 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF]'
                                  : 'border-[#E01616] bg-[#000000] text-[#E01616]'
                            }`}
                          >
                            {carried ? 'Carried' : paintCheck.ok ? 'Ready' : 'Unseen'}
                          </span>
                        </div>

                        <p className="text-xs font-bold">{canvas.subject}.</p>
                        <p className="text-xs leading-relaxed">{canvas.does}</p>
                        <p className="text-[11px] font-mono leading-snug">{canvas.seenRequirement}</p>

                        {(willScarOnPaint || willScarOnUse) && (
                          <p className="border-l-4 border-[#E01616] pl-2 text-xs font-bold text-[#E01616]">
                            Danger: fills Ten Pockets to 10/10 and rolls a Scar.
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2 pt-1">
                        {!carried ? (
                          <button
                            type="button"
                            disabled={!paintCheck.ok}
                            onClick={() => onPaintCanvas(canvas.id)}
                            className={`noir-btn min-h-[40px] border-2 px-3 py-1.5 text-xs font-bold ${
                              paintCheck.ok
                                ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF]'
                                : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF] opacity-45 cursor-not-allowed'
                            }`}
                          >
                            {paintCheck.ok ? canvas.paintLabel : 'Not seen yet'}
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => onUseCanvas(canvas.id)}
                              className="noir-btn min-h-[40px] border-2 border-[#FFFFFF] bg-[#FFFFFF] px-3 py-1.5 text-xs font-bold text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF]"
                            >
                              {canvas.useLabel}
                            </button>
                            <button
                              type="button"
                              onClick={() => onDropItem(canvas.itemId)}
                              className="noir-btn min-h-[40px] border-2 border-[#FFFFFF] bg-[#000000] px-3 py-1.5 text-xs font-bold text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
                            >
                              Drop (2 slots)
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div>
                <h3 className="text-base font-bold mb-2">
                  Canvas ledger ({(state.canvasLog ?? []).length})
                </h3>
                {(state.canvasLog ?? []).length === 0 ? (
                  <p className="text-sm">No canvas painted or used yet.</p>
                ) : (
                  <div className="space-y-2">
                    {(state.canvasLog ?? []).map((entry) => (
                      <div
                        key={entry.id}
                        className="border-2 border-[#FFFFFF] bg-[#000000] p-3 text-sm"
                      >
                        <div className="font-bold">{entry.title}</div>
                        <p className="mt-0.5 text-xs">{entry.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
  );
}
