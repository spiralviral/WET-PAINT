
import type { Dispatch, SetStateAction } from 'react';
import { CAST } from '../data/characters';
import { COMPANION_PROFILES } from '../data/companions';
import { RECRUITABLE_COMPANIONS } from '../data/alignmentAndJournal';
import { CITY_RULES, PART3_NOTES } from '../data/rules';
import { PARTY_MODE_META } from '../data/alignmentAndJournal';
import { NIGHT_BLEEDS, NIGHT_BLEED_ORDER } from '../game/nightBleed';
import type { PartyMode } from '../types/game';
import type { SideLedgerModalProps } from './SideLedgerTabTypes';
import { Portrait, type BetterMiloExpression, type BiscuitExpression, type JadhavExpression, type MiloExpression, type MoreExpression, type NiraExpression } from './Portraits';
import type { CompanionId } from '../data/companions';

const MILO_EXPS: MiloExpression[] = ['hungover', 'alert', 'lying', 'hurt', 'steady'];
const NIRA_EXPS: NiraExpression[] = ['guarded', 'angry', 'searching', 'soft'];
const MORE_EXPS: MoreExpression[] = ['stern', 'suspicious', 'shaken', 'struck'];
const JADHAV_EXPS: JadhavExpression[] = ['tense', 'nervous', 'shaken', 'resigned'];
const BISCUIT_EXPS: BiscuitExpression[] = ['alert', 'smug', 'barking', 'sad'];
const BETTER_EXPS: BetterMiloExpression[] = ['composed', 'smug', 'shaken', 'cracked'];

type PartyProps = Pick<SideLedgerModalProps, 'state' | 'onSetPartyMode' | 'onTogglePartyMember' | 'onAdvanceRotation'>;
export function PartyTab({ state, onSetPartyMode, onTogglePartyMember, onAdvanceRotation }: PartyProps) {
  const activePartyMeta = PARTY_MODE_META[state.partyMode];
  return (
            <div className="space-y-5">
              <div className="grid gap-3 md:grid-cols-3">
                {(['two', 'three', 'rotating'] as PartyMode[]).map((mode) => {
                  const meta = PARTY_MODE_META[mode];
                  const selected = state.partyMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onSetPartyMode(mode)}
                      className={`noir-btn border-[3px] p-4 text-left space-y-1.5 ${
                        selected
                          ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
                          : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]'
                      }`}
                    >
                      <div className="font-display text-lg font-black">{meta.label}</div>
                      <div className="font-mono text-xs font-bold">{meta.shortRule}</div>
                      <p className="text-xs leading-relaxed pt-1">{meta.detail}</p>
                    </button>
                  );
                })}
              </div>

              <div className="border-2 border-[#FFFFFF] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-base">
                      Active Roster ({state.party.length}/{activePartyMeta.maxSlots} slots · Nira takes no slot)
                    </h3>
                    <p className="text-xs">
                      Toggle companions into or out of Milo’s active crew. Anyone left or betrayed cannot be added until won back.
                    </p>
                  </div>
                  {state.partyMode === 'rotating' && (
                    <button
                      type="button"
                      onClick={onAdvanceRotation}
                      className="noir-btn min-h-[42px] border-2 border-[#E01616] bg-[#000000] px-4 py-1.5 text-xs font-black text-[#FFFFFF] hover:bg-[#E01616]"
                    >
                      Advance chapter rotation (bench −1)
                    </button>
                  )}
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {RECRUITABLE_COMPANIONS.map((cid) => {
                    const p = COMPANION_PROFILES[cid];
                    const status = state.companionStatus[cid] ?? 'active';
                    const inParty = state.party.includes(cid);
                    const disabled = status === 'left' || status === 'betrayed';
                    return (
                      <button
                        key={cid}
                        type="button"
                        disabled={disabled}
                        onClick={() => onTogglePartyMember(cid)}
                        className={`noir-btn border-2 p-3 text-left space-y-1 ${
                          disabled
                            ? 'border-[#E01616] opacity-70 cursor-not-allowed'
                            : inParty
                              ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
                              : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]'
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold text-sm">
                          <span>{p.name}</span>
                          <span className="font-mono text-xs">{disabled ? status.toUpperCase() : inParty ? 'IN' : 'BENCH'}</span>
                        </div>
                        <div className="font-mono text-xs">
                          Trust {state.trust[cid]}/10 · {p.role}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
  );
}

export function RollsTab({ state }: { state: SideLedgerModalProps['state'] }) {
  return (
            <div className="space-y-2.5">
              {state.rollLog.length === 0 ? (
                <p className="text-sm">No dice rolled yet in this run.</p>
              ) : (
                state.rollLog.map((r) => (
                  <div key={r.id} className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-[#FFFFFF] pb-2 font-mono text-sm tabular-nums">
                    <div>
                      <span className="font-bold">{r.label}</span> ({r.atScene})
                    </div>
                    <div>
                      {r.die} [{r.rolls.join(', ')}]
                      {r.modifier ? ` ${r.modifier > 0 ? '+' : '−'} ${Math.abs(r.modifier)}` : ''} = <strong>{r.total}</strong>
                      {typeof r.target === 'number' ? ` vs ${r.target}` : ''} · {r.outcome}
                    </div>
                  </div>
                ))
              )}
            </div>
  );
}

type CastProps = Pick<SideLedgerModalProps, 'activeBleed' | 'bleedIntensity'> & {
  miloExp: MiloExpression; setMiloExp: Dispatch<SetStateAction<MiloExpression>>;
  niraExp: NiraExpression; setNiraExp: Dispatch<SetStateAction<NiraExpression>>;
  moreExp: MoreExpression; setMoreExp: Dispatch<SetStateAction<MoreExpression>>;
  jadhavExp: JadhavExpression; setJadhavExp: Dispatch<SetStateAction<JadhavExpression>>;
  biscuitExp: BiscuitExpression; setBiscuitExp: Dispatch<SetStateAction<BiscuitExpression>>;
  betterExp: BetterMiloExpression; setBetterExp: Dispatch<SetStateAction<BetterMiloExpression>>;
};
export function CastTab({
  activeBleed, bleedIntensity, miloExp, setMiloExp, niraExp, setNiraExp,
  moreExp, setMoreExp, jadhavExp, setJadhavExp, biscuitExp, setBiscuitExp, betterExp, setBetterExp,
}: CastProps) {
  return (
            <div className="space-y-5">
              <p className="text-sm">
                Original 1-bit ink portraits with four to five expressions each. Click any expression to preview how each character reacts.
              </p>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="border-2 border-[#FFFFFF] p-4 space-y-3">
                  <div className="flex items-center gap-4">
                    <Portrait who="milo" expression={miloExp} size="lg" bleed={activeBleed} bleedIntensity={bleedIntensity} />
                    <div>
                      <h4 className="font-display text-xl font-bold">Milo D’Souza</h4>
                      <p className="text-xs font-mono uppercase mt-1">{miloExp}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {MILO_EXPS.map((exp) => (
                      <button
                        key={exp}
                        type="button"
                        onClick={() => setMiloExp(exp)}
                        className={`noir-btn border px-2.5 py-1 text-xs font-mono capitalize ${
                          miloExp === exp ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000] font-bold' : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF]'
                        }`}
                      >
                        {exp}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-2 border-[#E01616] p-4 space-y-3">
                  <div className="flex items-center gap-4">
                    <Portrait who="nira" expression={niraExp} size="lg" bleed={activeBleed} bleedIntensity={bleedIntensity} />
                    <div>
                      <h4 className="font-display text-xl font-bold">Nira Sawant</h4>
                      <p className="text-xs font-mono uppercase mt-1">{niraExp}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {NIRA_EXPS.map((exp) => (
                      <button
                        key={exp}
                        type="button"
                        onClick={() => setNiraExp(exp)}
                        className={`noir-btn border px-2.5 py-1 text-xs font-mono capitalize ${
                          niraExp === exp ? 'border-[#E01616] bg-[#E01616] text-[#FFFFFF] font-bold' : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF]'
                        }`}
                      >
                        {exp}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-2 border-[#FFFFFF] p-4 space-y-3">
                  <div className="flex items-center gap-4">
                    <Portrait who="biscuit" expression={biscuitExp} size="lg" bleed={activeBleed} bleedIntensity={bleedIntensity} />
                    <div>
                      <h4 className="font-display text-xl font-bold">Biscuit</h4>
                      <p className="text-xs font-mono uppercase mt-1">{biscuitExp}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {BISCUIT_EXPS.map((exp) => (
                      <button
                        key={exp}
                        type="button"
                        onClick={() => setBiscuitExp(exp)}
                        className={`noir-btn border px-2.5 py-1 text-xs font-mono capitalize ${
                          biscuitExp === exp ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000] font-bold' : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF]'
                        }`}
                      >
                        {exp}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-2 border-[#E01616] p-4 space-y-3">
                  <div className="flex items-center gap-4">
                    <Portrait who="better_milo" expression={betterExp} size="lg" bleed={activeBleed} bleedIntensity={bleedIntensity} />
                    <div>
                      <h4 className="font-display text-xl font-bold">The Better Milo</h4>
                      <p className="text-xs font-mono uppercase mt-1">{betterExp}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {BETTER_EXPS.map((exp) => (
                      <button
                        key={exp}
                        type="button"
                        onClick={() => setBetterExp(exp)}
                        className={`noir-btn border px-2.5 py-1 text-xs font-mono capitalize ${
                          betterExp === exp ? 'border-[#E01616] bg-[#E01616] text-[#FFFFFF] font-bold' : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF]'
                        }`}
                      >
                        {exp}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-2 border-[#FFFFFF] p-4 space-y-3">
                  <div className="flex items-center gap-4">
                    <Portrait who="more" expression={moreExp} size="lg" bleed={activeBleed} bleedIntensity={bleedIntensity} />
                    <div>
                      <h4 className="font-display text-xl font-bold">Constable More</h4>
                      <p className="text-xs font-mono uppercase mt-1">{moreExp}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {MORE_EXPS.map((exp) => (
                      <button
                        key={exp}
                        type="button"
                        onClick={() => setMoreExp(exp)}
                        className={`noir-btn border px-2.5 py-1 text-xs font-mono capitalize ${
                          moreExp === exp ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000] font-bold' : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF]'
                        }`}
                      >
                        {exp}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-2 border-[#FFFFFF] p-4 space-y-3">
                  <div className="flex items-center gap-4">
                    <Portrait who="jadhav" expression={jadhavExp} size="lg" bleed={activeBleed} bleedIntensity={bleedIntensity} />
                    <div>
                      <h4 className="font-display text-xl font-bold">Constable Jadhav</h4>
                      <p className="text-xs font-mono uppercase mt-1">{jadhavExp}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {JADHAV_EXPS.map((exp) => (
                      <button
                        key={exp}
                        type="button"
                        onClick={() => setJadhavExp(exp)}
                        className={`noir-btn border px-2.5 py-1 text-xs font-mono capitalize ${
                          jadhavExp === exp ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000] font-bold' : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF]'
                        }`}
                      >
                        {exp}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
  );
}

type RulesProps = Pick<SideLedgerModalProps, 'activeBleed' | 'onTriggerBleed'>;
export function RulesTab({ activeBleed, onTriggerBleed }: RulesProps) {
  return (
            <div className="space-y-6 text-sm leading-relaxed">
              <div className="border-2 border-[#FFFFFF] p-4 space-y-3">
                <div>
                  <h3 className="text-base font-bold">Night colour bleed preview</h3>
                  <p className="mt-1 text-sm">
                    Each night in the story bible bleeds one extra colour into the 1-bit dither, warps the pattern, then drains away back to black, white, and red.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {NIGHT_BLEED_ORDER.map((id) => {
                    const spec = NIGHT_BLEEDS[id];
                    const isActive = activeBleed === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onTriggerBleed(id)}
                        className={`noir-btn min-h-[40px] border-2 px-3.5 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'bg-[#FFFFFF] text-[#000000] border-[#FFFFFF]'
                            : 'bg-[#000000] text-[#FFFFFF] border-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]'
                        }`}
                      >
                        {spec.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold mb-2">Kajal Bunder Rules</h3>
                <ol className="list-decimal pl-5 space-y-1.5">
                  {CITY_RULES.map((rule) => (
                    <li key={rule}>{rule}</li>
                  ))}
                </ol>
              </div>

              <div>
                <h3 className="text-base font-bold mb-2">Part 3 Rules (Active)</h3>
                <ul className="list-disc pl-5 space-y-1.5">
                  {PART3_NOTES.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-base font-bold mb-2">Cast in Chapter 1</h3>
                <div className="space-y-2.5">
                  {CAST.filter((c) => c.inOpeningSlice).map((c) => (
                    <div key={c.id} className="border-b border-[#FFFFFF] pb-2">
                      <strong>{c.name}</strong> · {c.role}
                      <p className="mt-0.5 text-sm">{c.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
  );
}
