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

import type { SideLedgerModalProps, TabId } from './SideLedgerTabTypes';
import { AttitudesTab, TraitsTab, PocketsTab } from './SideLedgerPrimaryTabs';
import { RelicsTab, CanvasesTab } from './SideLedgerInventoryTabs';
import { RumoursTab, Name30Tab } from './SideLedgerTruthTabs';
import { PartyTab, RollsTab, CastTab, RulesTab } from './SideLedgerSupportTabs';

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
          {tab === 'attitudes' && <AttitudesTab state={state} activeBleed={activeBleed} bleedIntensity={bleedIntensity} onAttemptWinBack={onAttemptWinBack} />}

          {/* TAB 2: TRAITS, DEBT & FIVE LIES */}
          {tab === 'traits' && <TraitsTab state={state} onConfessLie={onConfessLie} />}

          {/* TAB 3: TEN POCKETS (OBJECTS + BURDENS) */}
          {tab === 'pockets' && <PocketsTab state={state} onRest={onRest} onTriggerBleed={onTriggerBleed} onTakeNight={onTakeNight} onDropItem={onDropItem} />}

          {/* TAB 3B: RELICS (PART 3) */}
          {tab === 'relics' && <RelicsTab state={state} onUseRelic={onUseRelic} onRechargeRelic={onRechargeRelic} />}

          {/* TAB 3C: CANVASES (PART 3) */}
          {tab === 'canvases' && <CanvasesTab state={state} onPaintCanvas={onPaintCanvas} onUseCanvas={onUseCanvas} onDropItem={onDropItem} />}

          {/* TAB 3D: RUMOURS (PART 3) */}
          {tab === 'rumours' && <RumoursTab state={state} onRepeatRumour={onRepeatRumour} onConfessRumour={onConfessRumour} />}

          {/* TAB 3E: THE THIRTIETH NAME (PART 3) */}
          {tab === 'name30' && <Name30Tab state={state} onDiscoverThirtiethClue={onDiscoverThirtiethClue} onRestoreThirtiethName={onRestoreThirtiethName} />}

          {/* TAB 4: PARTY MODE & ROTATION */}
          {tab === 'party' && <PartyTab state={state} onSetPartyMode={onSetPartyMode} onTogglePartyMember={onTogglePartyMember} onAdvanceRotation={onAdvanceRotation} />}

          {/* TAB 5: ROLL LOG */}
          {tab === 'rolls' && <RollsTab state={state} />}

          {/* TAB 6: PORTRAITS */}
          {tab === 'cast' && <CastTab activeBleed={activeBleed} bleedIntensity={bleedIntensity} miloExp={miloExp} setMiloExp={setMiloExp} niraExp={niraExp} setNiraExp={setNiraExp} moreExp={moreExp} setMoreExp={setMoreExp} jadhavExp={jadhavExp} setJadhavExp={setJadhavExp} biscuitExp={biscuitExp} setBiscuitExp={setBiscuitExp} betterExp={betterExp} setBetterExp={setBetterExp} />}

          {/* TAB 7: RULES & BLEEDS */}
          {tab === 'rules' && <RulesTab activeBleed={activeBleed} onTriggerBleed={onTriggerBleed} />}
        </div>
      </div>
    </div>
  );
}
