import { useState } from 'react';
import { X } from 'lucide-react';
import {
  COMEDOWN_BURDENS,
  COMPANION_CONFRONT_LINES,
  COMPANION_WARNING_SCENES,
  FIVE_LIES,
  PARTY_MODE_META,
  RECRUITABLE_COMPANIONS,
  getCharacterAttitudeWords,
  getTraitAttitudeWords,
  getTrustBandLabel,
} from '../data/alignmentAndJournal';
import { CAST } from '../data/characters';
import { CANVASES, type CanvasId } from '../data/canvases';
import { COMPANION_PROFILES, type CompanionId } from '../data/companions';
import { RELICS, type RelicId } from '../data/relics';
import { RUMOURS, RUMOUR_AUDIENCES, type RumourId } from '../data/rumours';
import { THIRTIETH_CLUES, THIRTIETH_NAME_SCENE, type ThirtiethClueId } from '../data/thirtiethName';
import { CITY_RULES, PART3_NOTES, SKILL_META, TRAIT_META } from '../data/rules';
import { countEffectiveUnconfessedLies } from '../game/alignmentLogic';
import { canPaintCanvas, getCarriedCanvasCount, hasCanvas } from '../game/canvasesLogic';
import { getEffectiveSkill, getPocketSlotsUsed } from '../game/engine';
import { NIGHT_BLEEDS, NIGHT_BLEED_ORDER, type NightBleedId } from '../game/nightBleed';
import { getChargedRelicCount, getRelicCharges } from '../game/relicsLogic';
import {
  countUnconfessedRumourLies,
  getRumourCount,
  isRumourConfessed,
  isRumourTrue,
} from '../game/rumoursLogic';
import {
  countThirtiethClues,
  getThirtiethCluesFound,
  isThirtiethNameRestored,
  isThirtiethNameRevealed,
} from '../game/thirtiethNameLogic';
import type { GameState, PartyMode, SkillKey, TraitKey } from '../types/game';
import { AnimatedDie } from './AnimatedDie';
import {
  Portrait,
  type BetterMiloExpression,
  type BiscuitExpression,
  type JadhavExpression,
  type MiloExpression,
  type MoreExpression,
  type NiraExpression,
} from './Portraits';

interface SideLedgerModalProps {
  state: GameState;
  activeBleed: NightBleedId;
  bleedIntensity: number;
  onTriggerBleed: (id: NightBleedId) => void;
  onDropItem: (itemId: string) => void;
  onConfessLie: (lieId: string) => void;
  onTakeNight: (nightId: 'cocaine' | 'mushrooms' | 'mdma' | 'lsd' | 'dmt') => void;
  onRest: () => void;
  onSetPartyMode: (mode: PartyMode) => void;
  onTogglePartyMember: (id: CompanionId) => void;
  onAdvanceRotation: () => void;
  onAttemptWinBack: (id: CompanionId) => void;
  onUseRelic: (id: RelicId) => void;
  onRechargeRelic: (id: RelicId, reason: string) => void;
  onPaintCanvas: (id: CanvasId) => void;
  onUseCanvas: (id: CanvasId) => void;
  onRepeatRumour: (id: RumourId, audience: string) => void;
  onConfessRumour: (id: RumourId) => void;
  onDiscoverThirtiethClue: (id: ThirtiethClueId) => void;
  onRestoreThirtiethName: () => void;
  onClose: () => void;
}

type TabId =
  | 'attitudes'
  | 'traits'
  | 'pockets'
  | 'canvases'
  | 'relics'
  | 'rumours'
  | 'name30'
  | 'party'
  | 'rolls'
  | 'cast'
  | 'rules';

const ALL_CHARACTERS: CompanionId[] = ['nira', 'kale', 'philo', 'latch', 'asha', 'biscuit'];
const MILO_EXPS: MiloExpression[] = ['hungover', 'alert', 'lying', 'hurt', 'steady'];
const NIRA_EXPS: NiraExpression[] = ['guarded', 'angry', 'searching', 'soft'];
const MORE_EXPS: MoreExpression[] = ['stern', 'suspicious', 'shaken', 'struck'];
const JADHAV_EXPS: JadhavExpression[] = ['tense', 'nervous', 'shaken', 'resigned'];
const BISCUIT_EXPS: BiscuitExpression[] = ['alert', 'smug', 'barking', 'sad'];
const BETTER_EXPS: BetterMiloExpression[] = ['composed', 'smug', 'shaken', 'cracked'];

function TraitBar({ value }: { value: number }) {
  // 21 discrete cells from -10 to +10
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

export function SideLedgerModal({
  state,
  activeBleed,
  bleedIntensity,
  onTriggerBleed,
  onDropItem,
  onConfessLie,
  onTakeNight,
  onRest,
  onSetPartyMode,
  onTogglePartyMember,
  onAdvanceRotation,
  onAttemptWinBack,
  onUseRelic,
  onRechargeRelic,
  onPaintCanvas,
  onUseCanvas,
  onRepeatRumour,
  onConfessRumour,
  onDiscoverThirtiethClue,
  onRestoreThirtiethName,
  onClose,
}: SideLedgerModalProps) {
  const [tab, setTab] = useState<TabId>('attitudes');
  const [miloExp, setMiloExp] = useState<MiloExpression>('hungover');
  const [niraExp, setNiraExp] = useState<NiraExpression>('guarded');
  const [moreExp, setMoreExp] = useState<MoreExpression>('stern');
  const [jadhavExp, setJadhavExp] = useState<JadhavExpression>('tense');
  const [biscuitExp, setBiscuitExp] = useState<BiscuitExpression>('smug');
  const [betterExp, setBetterExp] = useState<BetterMiloExpression>('composed');

  const used = getPocketSlotsUsed(state.pockets);
  const lieCounts = countEffectiveUnconfessedLies(state);
  const activePartyMeta = PARTY_MODE_META[state.partyMode];
  const relicCharges = getRelicCharges(state);
  const chargedRelics = getChargedRelicCount(state);
  const carriedCanvases = getCarriedCanvasCount(state);
  const unconfessedRumours = countUnconfessedRumourLies(state);
  const clues30 = getThirtiethCluesFound(state);
  const clues30Count = countThirtiethClues(state);
  const name30Revealed = isThirtiethNameRevealed(state);
  const name30Restored = isThirtiethNameRestored(state);
  const isDryMonth = state.replayMode === 'dry_month';
  const isPlainSpeech = state.replayMode === 'plain_speech';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 dither-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ledger-title"
    >
      <div className="panel-frame flex max-h-[92vh] w-full max-w-5xl flex-col text-[#FFFFFF]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b-2 border-[#FFFFFF] p-5">
          <div>
            <h2 id="ledger-title" className="font-display text-3xl font-black tracking-tight">
              Journal & Ten Pockets
            </h2>
            <p className="mt-1 font-mono text-xs tabular-nums">
              Seed {state.seed} · Day {state.day} ({state.timeOfDay}) · Debt {state.debt} · Unconfessed lies {lieCounts.unconfessedLies}/5 (+{lieCounts.debtBurdenCount} from Debt) · Witnesses {state.witnesses}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="noir-btn flex h-11 w-11 shrink-0 items-center justify-center border-2 border-[#FFFFFF] bg-[#000000] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
            aria-label="Close journal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-1.5 border-b-2 border-[#FFFFFF] bg-[#000000] px-5 py-3">
          {(
            [
              ['attitudes', 'Attitudes'],
              ['traits', 'Traits & Lies'],
              ['pockets', `Ten Pockets (${used}/${state.maxPockets})`],
              ['canvases', `Canvases (${carriedCanvases}/3)`],
              ['relics', `Relics (${chargedRelics}/4)`],
              ['rumours', `Rumours${unconfessedRumours > 0 ? ` (${unconfessedRumours}!)` : ''}`],
              ['name30', `Name #30 (${name30Restored ? 'Restored' : `${clues30Count}/3`})`],
              ['party', `Party (${activePartyMeta.label.split(' ')[0]})`],
              ['rolls', `Rolls (${state.rollLog.length})`],
              ['cast', 'Portraits'],
              ['rules', 'Rules & Bleeds'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`noir-btn min-h-[40px] border-2 px-3 py-1.5 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 ${
                tab === id
                  ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
                  : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="overflow-y-auto p-5 space-y-5 text-base">
          {/* TAB 1: ATTITUDES (EVERY CHARACTER IN WORDS) */}
          {tab === 'attitudes' && (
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
          )}

          {/* TAB 2: TRAITS, DEBT & FIVE LIES */}
          {tab === 'traits' && (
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
          )}

          {/* TAB 3: TEN POCKETS (OBJECTS + BURDENS) */}
          {tab === 'pockets' && (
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
          )}

          {/* TAB 3B: RELICS (PART 3) */}
          {tab === 'relics' && (
            <div className="space-y-5">
              <div className="caption-box p-4 space-y-1">
                <div className="text-xs font-bold uppercase tracking-wider text-[#E01616]">
                  Part 3 · Relics
                </div>
                <p className="text-sm">
                  Four things in Veyra Quay carry a debt or a truth inside them. Each holds one charge at a time and recharges only when Milo pays its price.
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
                                'Returned a loose keepsake to its owner in Veyra Quay.'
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
          )}

          {/* TAB 3C: CANVASES (PART 3) */}
          {tab === 'canvases' && (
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
          )}

          {/* TAB 3D: RUMOURS (PART 3) */}
          {tab === 'rumours' && (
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
          )}

          {/* TAB 3E: THE THIRTIETH NAME (PART 3) */}
          {tab === 'name30' && (
            <div className="space-y-5">
              <div className="caption-box p-4 space-y-1">
                <div className="text-xs font-bold uppercase tracking-wider text-[#E01616]">
                  Part 3 · The Thirtieth Name
                </div>
                <p className="text-sm">
                  The witness register lists <strong>29 names</strong>. Below them, line 30 has been scraped off. Three optional clues reveal it was <strong>Milo</strong>. He grew up in the Saltline Terraces and lied about it for so long that it stopped being true.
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
                      ? '30. Milo D’Souza-Kim (Saltline Terraces 3)'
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
                          {found ? clue.text : 'Explore Veyra Quay or inspect this clue directly to record it.'}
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
          )}

          {/* TAB 4: PARTY MODE & ROTATION */}
          {tab === 'party' && (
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
          )}

          {/* TAB 5: ROLL LOG */}
          {tab === 'rolls' && (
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
          )}

          {/* TAB 6: PORTRAITS */}
          {tab === 'cast' && (
            <div className="space-y-5">
              <p className="text-sm">
                Original 1-bit ink portraits with four to five expressions each. Click any expression to preview how each character reacts.
              </p>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="border-2 border-[#FFFFFF] p-4 space-y-3">
                  <div className="flex items-center gap-4">
                    <Portrait who="milo" expression={miloExp} size="lg" bleed={activeBleed} bleedIntensity={bleedIntensity} />
                    <div>
                      <h4 className="font-display text-xl font-bold">Milo D’Souza-Kim</h4>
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
                      <h4 className="font-display text-xl font-bold">Nira Sawant-Bello</h4>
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
                      <h4 className="font-display text-xl font-bold">Civic Warden Teo More-Li</h4>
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
                      <h4 className="font-display text-xl font-bold">Civic Warden Amara Jadhav-Rossi</h4>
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
          )}

          {/* TAB 7: RULES & BLEEDS */}
          {tab === 'rules' && (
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
                <h3 className="text-base font-bold mb-2">Veyra Quay Rules</h3>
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
          )}
        </div>
      </div>
    </div>
  );
}
