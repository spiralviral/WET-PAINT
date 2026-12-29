
import {
  COMEDOWN_BURDENS, COMPANION_CONFRONT_LINES, COMPANION_WARNING_SCENES, FIVE_LIES,
  getCharacterAttitudeWords, getTraitAttitudeWords, getTrustBandLabel,
} from '../data/alignmentAndJournal';
import { COMPANION_PROFILES, type CompanionId } from '../data/companions';
import { TRAIT_META, SKILL_META } from '../data/rules';
import { countEffectiveUnconfessedLies } from '../game/alignmentLogic';
import { getEffectiveSkill, getPocketSlotsUsed } from '../game/engine';
import type { GameState, SkillKey, TraitKey } from '../types/game';
import type { SideLedgerModalProps } from './SideLedgerTabTypes';
import { Portrait } from './Portraits';

const ALL_CHARACTERS: CompanionId[] = ['nira', 'kale', 'philo', 'latch', 'asha', 'biscuit'];

function TraitBar({ value }: { value: number }) {
  return (
    <div className="mt-2 flex items-center gap-0.5" aria-hidden="true">
      {Array.from({ length: 21 }).map((_, idx) => {
        const pos = idx - 10;
        const isCenter = pos === 0;
        const filled =
          (value > 0 && pos > 0 && pos <= value) ||
          (value < 0 && pos < 0 && pos >= value) ||
          (value === 0 && isCenter);
        return (
          <div
            key={pos}
            className={`h-3 flex-1 border ${
              isCenter
                ? 'border-[#FFFFFF] bg-[#FFFFFF]'
                : filled
                  ? value < 0
                    ? 'border-[#E01616] bg-[#E01616]'
                    : 'border-[#FFFFFF] bg-[#FFFFFF]'
                  : 'border-[#FFFFFF] bg-[#000000]'
            }`}
          />
        );
      })}
    </div>
  );
}

type AttitudesProps = Pick<SideLedgerModalProps, 'state' | 'activeBleed' | 'bleedIntensity' | 'onAttemptWinBack'>;
export function AttitudesTab({ state, activeBleed, bleedIntensity, onAttemptWinBack }: AttitudesProps) {
  return (
            <div className="space-y-4">
              {state.lastReaction && (
                <div className="caption-box p-4">
                  <div className="font-mono text-xs font-black uppercase text-[#000000]">
                    {state.lastReaction.title}
                  </div>
                  <p className="mt-1 text-sm font-bold text-[#000000]">{state.lastReaction.text}</p>
                  {state.lastReaction.effectLine && (
                    <p className="mt-1 font-mono text-xs text-[#000000]">{state.lastReaction.effectLine}</p>
                  )}
                </div>
              )}

              <p className="text-sm">
                Every character’s current attitude toward Milo in words, alongside their Trust threshold (0–10). A warning scene always fires at Trust 1 before anyone leaves or betrays.
              </p>

              <div className="grid gap-3 md:grid-cols-2">
                {ALL_CHARACTERS.map((cid) => {
                  const profile = COMPANION_PROFILES[cid];
                  const trust = state.trust[cid];
                  const status = state.companionStatus[cid] ?? 'active';
                  const inParty = cid === 'nira' || state.party.includes(cid);
                  const isRed = cid === 'nira' || status === 'warned' || status === 'left' || status === 'betrayed';
                  const attitude = getCharacterAttitudeWords(cid, trust, status, inParty);
                  const hasPortrait = cid === 'nira' || cid === 'biscuit';

                  return (
                    <div
                      key={cid}
                      className={`border-[3px] bg-[#000000] p-4 flex flex-col justify-between gap-3 ${
                        isRed ? 'border-[#E01616]' : 'border-[#FFFFFF]'
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        {hasPortrait ? (
                          <Portrait
                            who={cid}
                            expression={
                              cid === 'nira'
                                ? trust >= 7
                                  ? 'soft'
                                  : status === 'warned' || trust <= 2
                                    ? 'angry'
                                    : 'guarded'
                                : status === 'warned' || trust <= 2
                                  ? 'barking'
                                  : 'smug'
                            }
                            size="sm"
                            bleed={activeBleed}
                            bleedIntensity={bleedIntensity}
                          />
                        ) : (
                          <div
                            className={`flex h-20 w-16 shrink-0 items-center justify-center border-2 font-display text-2xl font-black ${
                              status === 'betrayed' || status === 'left'
                                ? 'border-[#E01616] text-[#E01616]'
                                : 'border-[#FFFFFF] text-[#FFFFFF]'
                            }`}
                          >
                            {profile.name.slice(0, 1)}
                          </div>
                        )}
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="font-display text-xl font-bold leading-tight">{profile.name}</h3>
                            <span
                              className={`font-mono text-xs font-black px-2 py-0.5 ${
                                status === 'warned' || status === 'betrayed' || status === 'left'
                                  ? 'bg-[#E01616] text-[#FFFFFF]'
                                  : 'bg-[#FFFFFF] text-[#000000]'
                              }`}
                            >
                              {status === 'active'
                                ? inParty
                                  ? cid === 'nira'
                                    ? 'Scripted'
                                    : 'In party'
                                  : 'Bench'
                                : status.toUpperCase()}
                            </span>
                          </div>
                          <p className="font-mono text-xs font-bold tabular-nums">
                            Trust {trust}/10 · {getTrustBandLabel(trust)}
                          </p>
                          <p className="text-sm font-bold leading-snug pt-0.5">
                            “{attitude}”
                          </p>
                        </div>
                      </div>

                      <div className="border-t border-[#FFFFFF] pt-2 text-xs space-y-1">
                        <div>
                          <strong>Values:</strong> {profile.values} · <strong>Dislikes:</strong> {profile.dislikes}
                        </div>
                        {(status !== 'active' || trust <= 2) && (
                          <div className="font-mono text-[#E01616]">
                            {COMPANION_WARNING_SCENES[cid].secretHint}
                          </div>
                        )}
                        {cid === 'philo' && state.liesCountToPhilo > 0 && (
                          <div className="font-mono">
                            Lies told around Philo: {state.liesCountToPhilo}/2 before door shuts.
                          </div>
                        )}
                      </div>

                      {(status === 'left' || status === 'betrayed') && (
                        <button
                          type="button"
                          onClick={() => onAttemptWinBack(cid)}
                          className="noir-btn min-h-[42px] w-full border-2 border-[#FFFFFF] bg-[#FFFFFF] px-3 py-2 text-xs font-black text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF]"
                        >
                          Win back with costly truth (Mouth vs 12) · {COMPANION_CONFRONT_LINES[cid].prompt}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
  );
}

type TraitsProps = Pick<SideLedgerModalProps, 'state' | 'onConfessLie'>;
export function TraitsTab({ state, onConfessLie }: TraitsProps) {
  const lieCounts = countEffectiveUnconfessedLies(state);
  return (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-6 space-y-4">
                <h3 className="font-display text-2xl font-bold border-b-2 border-[#FFFFFF] pb-2">
                  Six Traits (−10 to +10)
                </h3>
                {(Object.keys(TRAIT_META) as TraitKey[]).map((key) => {
                  const val = state.traits[key];
                  return (
                    <div key={key} className="border-2 border-[#FFFFFF] p-3.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-bold">
                          {TRAIT_META[key].label}
                          <span className="ml-2 font-mono text-xs font-normal">
                            ({TRAIT_META[key].lowLabel} ← 0 → {TRAIT_META[key].highLabel})
                          </span>
                        </span>
                        <span
                          className={`font-mono text-base font-black tabular-nums ${
                            val < 0 ? 'text-[#E01616]' : 'text-[#FFFFFF]'
                          }`}
                        >
                          {val > 0 ? `+${val}` : val}
                        </span>
                      </div>
                      <TraitBar value={val} />
                      <p className="mt-2 font-mono text-xs font-bold">
                        {getTraitAttitudeWords(key, val)}
                      </p>
                    </div>
                  );
                })}

                <div className="border-2 border-[#FFFFFF] p-3.5 space-y-2">
                  <h4 className="font-bold text-sm uppercase font-mono">Skills & Composure</h4>
                  <div className="grid grid-cols-2 gap-2 font-mono text-sm tabular-nums">
                    {(Object.keys(SKILL_META) as SkillKey[]).map((key) => {
                      const eff = getEffectiveSkill(state, key);
                      const pen = state.skillPenalties[key] ?? 0;
                      return (
                        <div key={key} className="border border-[#FFFFFF] px-2.5 py-1.5 flex justify-between">
                          <span>{SKILL_META[key].label}</span>
                          <strong>
                            {eff >= 0 ? `+${eff}` : eff}
                            {pen !== 0 ? ` (${pen})` : ''}
                          </strong>
                        </div>
                      );
                    })}
                  </div>
                  <p className="font-mono text-xs tabular-nums pt-1">
                    Composure {state.composure}/{state.maxComposure} · Witnesses {state.witnesses}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-4">
                <div className="border-2 border-[#E01616] p-4 space-y-1.5">
                  <div className="flex items-baseline justify-between">
                    <h3 className="font-display text-2xl font-bold">Debt & Lies</h3>
                    <span className="font-mono text-lg font-black tabular-nums">
                      Debt {state.debt}
                    </span>
                  </div>
                  <p className="text-sm">
                    Every 5 Debt counts as one extra unconfessed lie and takes a pocket slot. Currently: <strong>{lieCounts.debtBurdenCount}</strong> Debt burden{lieCounts.debtBurdenCount === 1 ? '' : 's'} + <strong>{lieCounts.unconfessedLies}</strong> unconfessed lie{lieCounts.unconfessedLies === 1 ? '' : 's'} = <strong>{lieCounts.totalEffectiveLies}</strong> effective lies.
                  </p>
                  <p className="font-mono text-xs pt-1">
                    {lieCounts.totalEffectiveLies >= 3
                      ? 'Warning: 3+ effective lies currently forces “The Better Man” ending.'
                      : 'Under 3 effective lies: other endings remain open.'}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <h4 className="font-mono text-xs font-black uppercase">
                    Five Lies (Confessed Flags)
                  </h4>
                  {FIVE_LIES.map((lie) => {
                    const confessed = Boolean(state.flags[lie.flag]);
                    return (
                      <div
                        key={lie.id}
                        className={`border-2 p-3.5 space-y-2 ${
                          confessed ? 'border-[#FFFFFF]' : 'border-[#E01616]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-sm">
                            Ch. {lie.chapter}: {lie.shortTitle}
                          </span>
                          <span
                            className={`font-mono text-xs font-black px-2 py-0.5 ${
                              confessed
                                ? 'bg-[#FFFFFF] text-[#000000]'
                                : 'bg-[#E01616] text-[#FFFFFF]'
                            }`}
                          >
                            {confessed ? 'CONFESSED' : 'UNCONFESSED'}
                          </span>
                        </div>
                        <p className="text-sm italic">{lie.lieQuote}</p>
                        <p className="text-xs font-mono">{lie.effectText}</p>
                        {!confessed && (
                          <button
                            type="button"
                            onClick={() => onConfessLie(lie.id)}
                            className="noir-btn min-h-[38px] w-full border-2 border-[#FFFFFF] bg-[#000000] px-3 py-1.5 text-xs font-bold hover:bg-[#FFFFFF] hover:text-[#000000]"
                          >
                            Confess: {lie.confessLabel} ({lie.confessOutcomeText})
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
  );
}

type PocketsProps = Pick<SideLedgerModalProps, 'state' | 'onRest' | 'onTriggerBleed' | 'onTakeNight' | 'onDropItem'>;
export function PocketsTab({ state, onRest, onTriggerBleed, onTakeNight, onDropItem }: PocketsProps) {
  const used = getPocketSlotsUsed(state.pockets);
  const isDryMonth = state.replayMode === 'dry_month';
  return (
            <div className="space-y-4">
              <div className="border-2 border-[#FFFFFF] bg-[#000000] p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-base font-bold">Ten Pockets (objects + burdens)</h3>
                  <span className="font-mono text-base font-black tabular-nums">
                    {used} / {state.maxPockets}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-10 gap-2" aria-hidden="true">
                  {Array.from({ length: state.maxPockets }).map((_, idx) => {
                    const item = state.pockets[idx];
                    return (
                      <div
                        key={idx}
                        className={`h-6 border-2 ${
                          !item
                            ? 'border-[#FFFFFF] bg-[#000000]'
                            : item.kind === 'lie'
                              ? 'border-[#E01616] bg-[#E01616]'
                              : item.kind === 'burden'
                                ? 'border-[#FFFFFF] dither-50'
                                : 'border-[#FFFFFF] bg-[#FFFFFF]'
                        }`}
                      />
                    );
                  })}
                </div>
                <p className="mt-3 text-xs font-mono">
                  Red = unconfessed lie · Dithered = burden (hangover, comedown, or 5 Debt) · White = object or clue. If all 10 fill, Composure drops to 0 and you roll a Scar.
                </p>
              </div>

              {/* Quick actions for rest & testing comedown burdens */}
              <div className="border-2 border-[#FFFFFF] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="font-bold text-sm">Burdens: Hangover, Comedowns & Rest</h4>
                    <p className="text-xs">
                      Food, water, and rest clear hangovers and comedowns. Taking a night adds a comedown burden (Self −1, −2 skill next fight).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onRest}
                    className="noir-btn min-h-[40px] border-2 border-[#FFFFFF] bg-[#FFFFFF] px-4 py-1.5 text-xs font-black text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF]"
                  >
                    Food, water & rest
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {COMEDOWN_BURDENS.map((c) => {
                    const active = state.pockets.some((p) => p.id === c.burden.id);
                    return (
                      <button
                        key={c.nightId}
                        type="button"
                        disabled={isDryMonth}
                        onClick={() => {
                          if (isDryMonth) return;
                          onTriggerBleed(c.nightId);
                          onTakeNight(c.nightId);
                        }}
                        className={`noir-btn border px-2.5 py-1.5 text-xs font-bold ${
                          isDryMonth
                            ? 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF] opacity-40 cursor-not-allowed'
                            : active
                              ? 'border-[#E01616] bg-[#E01616] text-[#FFFFFF]'
                              : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]'
                        }`}
                      >
                        {c.label} ({c.colourLabel})
                      </button>
                    );
                  })}
                </div>
                {isDryMonth && (
                  <p className="font-mono text-xs font-bold text-[#E01616]">
                    Dry Month active — sober route only. Every night stays locked.
                  </p>
                )}
              </div>

              <div className="divide-y-2 divide-[#FFFFFF] border-2 border-[#FFFFFF]">
                {state.pockets.map((item) => {
                  const isLie = item.kind === 'lie';
                  return (
                    <div key={item.id} className="flex items-start justify-between gap-4 p-4 bg-[#000000]">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 text-base">
                          {isLie && (
                            <span className="inline-block h-2.5 w-2.5 shrink-0 bg-[#E01616]" aria-hidden="true" />
                          )}
                          <span className="font-bold">{item.name}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-xs uppercase">{item.kind}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-xs">{item.slots} {item.slots === 1 ? 'slot' : 'slots'}</span>
                        </div>
                        <p className="mt-1 text-sm leading-relaxed">{item.description}</p>
                      </div>
                      {item.droppable ? (
                        <button
                          type="button"
                          onClick={() => onDropItem(item.id)}
                          className="noir-btn min-h-[40px] shrink-0 border-2 border-[#FFFFFF] bg-[#000000] px-3.5 py-1.5 text-xs font-bold hover:bg-[#FFFFFF] hover:text-[#000000]"
                        >
                          Drop
                        </button>
                      ) : (
                        <span className="shrink-0 font-mono text-xs font-bold pt-1">
                          {isLie ? 'Lie' : 'Burden'}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div>
                <h3 className="text-base font-bold mb-2">Scars ({state.scars.length})</h3>
                {state.scars.length === 0 ? (
                  <p className="text-sm">None yet. Composure sits at {state.composure}/{state.maxComposure}.</p>
                ) : (
                  <div className="space-y-2.5">
                    {state.scars.map((s, idx) => (
                      <div key={`${s.roll}-${idx}`} className="border-2 border-[#E01616] bg-[#000000] p-3.5 text-sm">
                        <div className="font-bold">
                          {s.name} <span className="font-mono font-normal text-xs">(d6: {s.roll})</span>
                        </div>
                        <p className="mt-1">Cost: {s.costNow} Leaves: {s.leaves}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
  );
}
