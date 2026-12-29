
import { RUMOURS, RUMOUR_AUDIENCES } from '../data/rumours';
import { THIRTIETH_CLUES, THIRTIETH_NAME_SCENE } from '../data/thirtiethName';
import { countUnconfessedRumourLies, getRumourCount, isRumourConfessed, isRumourTrue } from '../game/rumoursLogic';
import { getPocketSlotsUsed } from '../game/engine';
import { countThirtiethClues, getThirtiethCluesFound, isThirtiethNameRestored, isThirtiethNameRevealed } from '../game/thirtiethNameLogic';
import type { SideLedgerModalProps } from './SideLedgerTabTypes';

type RumoursProps = Pick<SideLedgerModalProps, 'state' | 'onRepeatRumour' | 'onConfessRumour'>;
export function RumoursTab({ state, onRepeatRumour, onConfessRumour }: RumoursProps) {
  const unconfessedRumours = countUnconfessedRumourLies(state);
  const used = getPocketSlotsUsed(state.pockets);
  const isPlainSpeech = state.replayMode === 'plain_speech';
  return (
            <div className="space-y-5">
              <div className="caption-box p-4 space-y-1">
                <div className="text-xs font-bold uppercase tracking-wider text-[#E01616]">
                  Part 3 · Rumours
                </div>
                <p className="text-sm">
                  The player’s own magic. Every bar and platform offers gossip. Repeat a rumour <strong>3 times</strong> (or leave it at <strong>2/3</strong> until nightfall) and it comes true <strong>crookedly</strong>, adds <strong>1 Debt</strong>, and adds a <strong>1-slot lie burden</strong> that must be confessed like any lie.
                </p>
                <p className="font-mono text-xs pt-1">
                  Debt: {state.debt} · Unconfessed rumour-lies: {unconfessedRumours} · Coat pockets: {used}/{state.maxPockets}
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

              <div className="grid gap-3 md:grid-cols-2">
                {RUMOURS.map((rumour) => {
                  const count = getRumourCount(state, rumour.id);
                  const manifested = isRumourTrue(state, rumour.id);
                  const confessed = isRumourConfessed(state, rumour.id);
                  const nearManifest = !manifested && count === rumour.threshold - 1;
                  const willScarIfManifest = nearManifest && used + 1 >= state.maxPockets;

                  return (
                    <div
                      key={rumour.id}
                      className={`flex flex-col justify-between gap-3 border-[3px] p-4 ${
                        manifested && !confessed
                          ? 'border-[#E01616] bg-[#000000]'
                          : 'border-[#FFFFFF] bg-[#000000]'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-display text-lg font-black leading-tight">
                              {rumour.title}
                            </h3>
                            <p className="font-mono text-[11px]">{rumour.source}</p>
                          </div>
                          <span
                            className={`shrink-0 border-2 px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                              confessed
                                ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
                                : manifested
                                  ? 'border-[#E01616] bg-[#E01616] text-[#FFFFFF]'
                                  : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF]'
                            }`}
                          >
                            {confessed ? 'Confessed' : manifested ? 'Came True' : `${count}/${rumour.threshold}`}
                          </span>
                        </div>

                        <p className="text-sm font-bold leading-snug">{rumour.gossip}</p>

                        {/* 1-bit discrete spread pips */}
                        {!manifested && (
                          <div className="flex items-center gap-1.5" aria-hidden="true">
                            {Array.from({ length: rumour.threshold }).map((_, idx) => (
                              <span
                                key={idx}
                                className={`h-3 w-8 border-2 border-[#FFFFFF] ${
                                  idx < count ? 'bg-[#E01616]' : 'bg-[#000000]'
                                }`}
                              />
                            ))}
                          </div>
                        )}

                        <p className="text-xs leading-relaxed">
                          {manifested ? (
                            <span>
                              <strong>Crooked truth:</strong> {rumour.crookedTruth}
                            </span>
                          ) : (
                            <span>
                              Started: {rumour.startsTrue ? 'half-true' : 'false gossip'}. {rumour.effectOnManifest}
                            </span>
                          )}
                        </p>

                        {nearManifest && (
                          <p className="border-l-4 border-[#E01616] pl-2 text-xs font-bold text-[#E01616]">
                            Warning: 1 more repeat (or nightfall) makes this come true crookedly (+1 Debt, +1 lie burden{willScarIfManifest ? ', and rolls a Scar at 10/10' : ''}).
                          </p>
                        )}
                      </div>

                      <div className="pt-1">
                        {!manifested ? (
                          <div className="space-y-1.5">
                            <div className="font-mono text-[10px] uppercase font-bold">
                              {isPlainSpeech && !rumour.startsTrue
                                ? 'Locked by Plain Speech (false gossip)'
                                : 'Repeat at:'}
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {RUMOUR_AUDIENCES.map((aud) => {
                                const blockedByPlainSpeech = isPlainSpeech && !rumour.startsTrue;
                                return (
                                  <button
                                    key={aud}
                                    type="button"
                                    disabled={blockedByPlainSpeech}
                                    onClick={() => onRepeatRumour(rumour.id, aud)}
                                    className={`noir-btn min-h-[38px] border-2 px-2.5 py-1 text-xs font-bold ${
                                      blockedByPlainSpeech
                                        ? 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF] opacity-40 cursor-not-allowed'
                                        : 'border-[#FFFFFF] bg-[#000000] hover:bg-[#FFFFFF] hover:text-[#000000]'
                                    }`}
                                  >
                                    {aud.split(' ')[0]}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ) : !confessed ? (
                          <button
                            type="button"
                            onClick={() => onConfessRumour(rumour.id)}
                            className="noir-btn min-h-[40px] border-2 border-[#E01616] bg-[#FFFFFF] px-3 py-1.5 text-xs font-black text-[#000000] hover:bg-[#E01616] hover:text-[#FFFFFF]"
                          >
                            {rumour.confessLabel}
                          </button>
                        ) : (
                          <span className="font-mono text-xs font-bold">
                            Burden cleared · Honesty +1 · Relics recharged
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div>
                <h3 className="text-base font-bold mb-2">
                  Rumour ledger ({(state.rumourLog ?? []).length})
                </h3>
                {(state.rumourLog ?? []).length === 0 ? (
                  <p className="text-sm">No rumours repeated yet.</p>
                ) : (
                  <div className="space-y-2">
                    {(state.rumourLog ?? []).map((entry) => (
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

type NameProps = Pick<SideLedgerModalProps, 'state' | 'onDiscoverThirtiethClue' | 'onRestoreThirtiethName'>;
export function Name30Tab({ state, onDiscoverThirtiethClue, onRestoreThirtiethName }: NameProps) {
  const clues30 = getThirtiethCluesFound(state);
  const clues30Count = countThirtiethClues(state);
  const name30Revealed = isThirtiethNameRevealed(state);
  const name30Restored = isThirtiethNameRestored(state);
  return (
            <div className="space-y-5">
              <div className="caption-box p-4 space-y-1">
                <div className="text-xs font-bold uppercase tracking-wider text-[#E01616]">
                  Part 3 · The Thirtieth Name
                </div>
                <p className="text-sm">
                  The witness register lists <strong>29 names</strong>. Below them, line 30 has been scraped off. Three optional clues reveal it was <strong>Milo</strong>. He grew up in the Salt Chawls and lied about it for so long that it stopped being true.
                </p>
                <p className="font-mono text-xs pt-1">
                  Clues found: {clues30Count}/3 · Line 30 status:{' '}
                  {name30Restored ? 'RESTORED (opens final scene)' : name30Revealed ? 'READY TO RESTORE' : 'SCRAPED OFF'}
                </p>
              </div>

              {/* Register line 28–30 excerpt */}
              <div className={`border-[3px] p-4 font-mono text-sm space-y-1.5 ${name30Restored ? 'border-[#FFFFFF] bg-[#000000]' : 'border-[#E01616] bg-[#000000]'}`}>
                <div className="flex justify-between border-b border-[#FFFFFF] pb-1">
                  <span>28. H. Sawant (Dock watch)</span>
                  <span>DRY INK</span>
                </div>
                <div className="flex justify-between border-b border-[#FFFFFF] pb-1">
                  <span>29. R. Kulkarni (Clerk, 19)</span>
                  <span>DRY INK</span>
                </div>
                <div className="flex justify-between pt-1 font-bold">
                  <span className={name30Restored ? 'text-[#FFFFFF]' : 'text-[#E01616]'}>
                    {name30Restored
                      ? '30. Milo D’Souza (Salt Chawl 3)'
                      : '30. [scraped off with razor blade]'}
                  </span>
                  <span className={name30Restored ? 'text-[#FFFFFF]' : 'text-[#E01616]'}>
                    {name30Restored ? 'WET INK' : 'MISSING'}
                  </span>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                {THIRTIETH_CLUES.map((clue) => {
                  const found = clues30[clue.id];
                  return (
                    <div
                      key={clue.id}
                      className={`flex flex-col justify-between gap-3 border-[3px] p-4 ${
                        found ? 'border-[#FFFFFF] bg-[#000000]' : 'border-[#FFFFFF] bg-[#000000] dither-12'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-lg font-black leading-tight">
                            {clue.title}
                          </h3>
                          <span
                            className={`shrink-0 border-2 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                              found
                                ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
                                : 'border-[#E01616] bg-[#000000] text-[#E01616]'
                            }`}
                          >
                            {found ? 'Found' : 'Open'}
                          </span>
                        </div>
                        <p className="font-mono text-[11px]">{clue.whereFound}</p>
                        <p className="text-xs leading-relaxed">
                          {found ? clue.text : 'Explore Kajal Bunder or inspect this clue directly to record it.'}
                        </p>
                      </div>
                      {!found && (
                        <button
                          type="button"
                          onClick={() => onDiscoverThirtiethClue(clue.id)}
                          className="noir-btn min-h-[38px] border-2 border-[#FFFFFF] bg-[#000000] px-3 py-1.5 text-xs font-bold hover:bg-[#FFFFFF] hover:text-[#000000]"
                        >
                          Inspect clue
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {name30Revealed && !name30Restored && (
                <div className="border-[3px] border-[#FFFFFF] bg-[#000000] p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="font-display text-xl font-black">All three clues match Milo</h4>
                    <p className="text-sm">
                      Restore his name on line 30 (+1 Witness, +1 Honesty). Opens a final scene in every ending except <em>The Better Man</em>.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onRestoreThirtiethName}
                    className="noir-btn min-h-[44px] border-[3px] border-[#FFFFFF] bg-[#FFFFFF] px-5 py-2 text-sm font-black text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF]"
                  >
                    Restore Milo’s name
                  </button>
                </div>
              )}

              {name30Restored && (
                <div className="caption-box p-4 space-y-1.5">
                  <div className="font-mono text-xs font-black uppercase text-[#E01616]">
                    {THIRTIETH_NAME_SCENE.heading}
                  </div>
                  <p className="text-sm font-bold leading-relaxed text-[#000000]">
                    {THIRTIETH_NAME_SCENE.text}
                  </p>
                  <p className="font-mono text-xs text-[#000000]">
                    {THIRTIETH_NAME_SCENE.excludedNote}
                  </p>
                </div>
              )}
            </div>
  );
}
