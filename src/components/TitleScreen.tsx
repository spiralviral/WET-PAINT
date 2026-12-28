import { RefreshCw } from 'lucide-react';
import { PARTY_MODE_META, RECRUITABLE_COMPANIONS } from '../data/alignmentAndJournal';
import { PROTAGONIST } from '../data/characters';
import { COMPANION_PROFILES, type CompanionId } from '../data/companions';
import { REPLAY_MODES, SECOND_DRAFT_LIE_COPY, loadLastRunMeta } from '../data/replayModes';
import { REFRAIN } from '../data/rules';
import { generateRandomSeed, getTodaysRainSeed } from '../game/rng';
import type { NightBleedId } from '../game/nightBleed';
import type { PartyMode, ReplayModeId } from '../types/game';
import { Portrait } from './Portraits';
import { SceneArt } from './SceneArt';

interface TitleScreenProps {
  mode: 'title' | 'new_game';
  seedInput: string;
  hasAnySave: boolean;
  bleed: NightBleedId;
  bleedIntensity: number;
  trustPreset: 'mixed' | 'loyal' | 'balanced';
  partyMode: PartyMode;
  starterParty: CompanionId[];
  replayMode: ReplayModeId;
  onReplayModeChange: (mode: ReplayModeId) => void;
  onPartyModeChange: (mode: PartyMode) => void;
  onToggleStarterParty: (id: CompanionId) => void;
  onTrustPresetChange: (val: 'mixed' | 'loyal' | 'balanced') => void;
  onLaunchTestEncounter: (id: 'ch1_police_fight' | 'test_grid_gallery' | 'test_card_better_milo') => void;
  onSeedChange: (val: string) => void;
  onStartNewGame: () => void;
  onOpenNewGame: () => void;
  onBackToTitle: () => void;
  onOpenLoad: () => void;
  onOpenTutorial: () => void;
  onOpenChapterSelect: () => void;
}

export function TitleScreen({
  mode,
  seedInput,
  hasAnySave,
  bleed,
  bleedIntensity,
  trustPreset,
  partyMode,
  starterParty,
  replayMode,
  onReplayModeChange,
  onPartyModeChange,
  onToggleStarterParty,
  onTrustPresetChange,
  onLaunchTestEncounter,
  onSeedChange,
  onStartNewGame,
  onOpenNewGame,
  onBackToTitle,
  onOpenLoad,
  onOpenTutorial,
  onOpenChapterSelect,
}: TitleScreenProps) {
  const todaysRainLocked = replayMode === 'todays_rain';
  const lastRunMeta = loadLastRunMeta();
  const activeReplayDef = REPLAY_MODES.find((r) => r.id === replayMode) ?? REPLAY_MODES[0];
  return (
    <div className="min-h-screen w-full dither-25 flex items-center justify-center px-5 py-8">
      <div className="w-full max-w-6xl space-y-5">
        {mode === 'title' ? (
          /* Asymmetric 3-panel graphic novel cover spread */
          <div className="grid gap-5 lg:grid-cols-12 items-stretch">
            {/* Left masthead + inner voice caption panel */}
            <div className="lg:col-span-5 panel-frame flex flex-col justify-between p-7 md:p-9">
              <div>
                <p className="font-mono text-xs font-bold tracking-wide text-[#FFFFFF]">
                  Veyra Quay · 7:00 AM · Monsoon · Meridian Compact
                </p>
                <h1
                  className="mt-4 font-display text-6xl sm:text-7xl font-black tracking-tight text-[#FFFFFF] leading-[0.94]"
                  style={{ textWrap: 'balance' }}
                >
                  Wet
                  <br />
                  Paint
                </h1>
                <div className="mt-5 h-1.5 w-24 bg-[#E01616]" aria-hidden="true" />

                <div className="caption-box mt-7 p-5">
                  <p className="font-display text-lg font-bold leading-snug text-[#000000]">
                    “{REFRAIN}”
                  </p>
                </div>

                <p className="mt-6 text-base leading-relaxed text-[#FFFFFF]">
                  Milo D’Souza-Kim-Kim wakes to a studio he never owned, a dead clerk on the floorboards, and two Civic Wardens coming up the landing.
                </p>
              </div>

              <div className="mt-8 space-y-4">
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={onOpenNewGame}
                    className="noir-btn min-h-[48px] border-[3px] border-[#FFFFFF] bg-[#FFFFFF] px-7 py-2.5 text-base font-black text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFFFFF]"
                  >
                    New Game
                  </button>
                  <button
                    type="button"
                    onClick={onOpenLoad}
                    className="noir-btn min-h-[48px] border-[3px] border-[#FFFFFF] bg-[#000000] px-7 py-2.5 text-base font-bold text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFFFFF]"
                  >
                    {hasAnySave ? 'Load Game' : 'Save Slots'}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={onOpenTutorial}
                    className="noir-btn min-h-[40px] border-2 border-[#FFFFFF] bg-[#000000] px-4 py-1.5 text-xs font-bold text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000] whitespace-nowrap shrink-0"
                  >
                    How to Play
                  </button>
                  <button
                    type="button"
                    onClick={onOpenChapterSelect}
                    className="noir-btn min-h-[40px] border-2 border-[#FFFFFF] bg-[#000000] px-4 py-1.5 text-xs font-bold text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000] whitespace-nowrap shrink-0"
                  >
                    Chapter Select (Test)
                  </button>
                </div>

                {/* Test encounters launcher for all 3 combat modes */}
                <div className="border-t-2 border-[#FFFFFF] pt-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-black uppercase">
                      Test encounters (all 3 modes)
                    </span>
                    <div className="flex gap-1 font-mono text-[10px]">
                      {(
                        [
                          ['mixed', 'Mixed (Kale 2)'],
                          ['balanced', 'Trust 4'],
                          ['loyal', 'Trust 7+'],
                        ] as const
                      ).map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => onTrustPresetChange(id)}
                          className={`border px-2 py-0.5 font-bold ${
                            trustPreset === id
                              ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
                              : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF]'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => onLaunchTestEncounter('ch1_police_fight')}
                      className="noir-btn min-h-[40px] border-2 border-[#FFFFFF] bg-[#000000] px-2.5 py-1.5 text-xs font-bold hover:bg-[#FFFFFF] hover:text-[#000000]"
                    >
                      1. Menu
                    </button>
                    <button
                      type="button"
                      onClick={() => onLaunchTestEncounter('test_grid_gallery')}
                      className="noir-btn min-h-[40px] border-2 border-[#FFFFFF] bg-[#000000] px-2.5 py-1.5 text-xs font-bold hover:bg-[#FFFFFF] hover:text-[#000000]"
                    >
                      2. 8×8 Grid
                    </button>
                    <button
                      type="button"
                      onClick={() => onLaunchTestEncounter('test_card_better_milo')}
                      className="noir-btn min-h-[40px] border-2 border-[#E01616] bg-[#000000] px-2.5 py-1.5 text-xs font-bold hover:bg-[#FFFFFF] hover:text-[#000000]"
                    >
                      3. Card Duel
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right wide cover panel + bottom strip */}
            <div className="lg:col-span-7 flex flex-col gap-5">
              <SceneArt
                art="title"
                bleed={bleed}
                bleedIntensity={bleedIntensity}
                label="Veyra Quay’s mixed-population port skyline and lit red doorway 19 in monsoon rain"
                className="flex-1 min-h-[340px]"
              />

              {/* Small lower portrait inset comic strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="panel-frame flex items-center gap-4 p-4">
                  <Portrait who="milo" expression="hungover" size="sm" bleed={bleed} bleedIntensity={bleedIntensity} />
                  <div className="min-w-0">
                    <p className="font-display text-lg font-bold leading-tight">Milo D’Souza-Kim-Kim</p>
                    <p className="mt-1 font-mono text-xs">34 · Painter · 6/10 pockets full</p>
                  </div>
                </div>
                <div className="panel-frame-red flex items-center gap-4 p-4">
                  <Portrait who="nira" expression="guarded" size="sm" bleed={bleed} bleedIntensity={bleedIntensity} />
                  <div className="min-w-0">
                    <p className="font-display text-lg font-bold leading-tight">Nira Sawant-Bello-Bello</p>
                    <p className="mt-1 font-mono text-xs">32 · Claims · “There’s no window.”</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* New Game comic-panel spread */
          <div className="grid gap-5 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 panel-frame p-7 md:p-9 flex flex-col justify-between gap-7">
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b-2 border-[#FFFFFF] pb-4">
                  <h2 className="font-display text-4xl font-black tracking-tight">
                    New Game
                  </h2>
                  <button
                    type="button"
                    onClick={onBackToTitle}
                    className="noir-btn min-h-[40px] border-2 border-[#FFFFFF] bg-[#000000] px-4 py-1.5 text-sm font-bold text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
                  >
                    Back
                  </button>
                </div>

                {/* Preset protagonist dossier with live 1-bit portrait */}
                <div className="border-2 border-[#FFFFFF] bg-[#000000] p-4 flex flex-col sm:flex-row items-start gap-5">
                  <Portrait who="milo" expression="alert" size="lg" bleed={bleed} bleedIntensity={bleedIntensity} />
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <h3 className="font-display text-2xl font-bold">
                        {PROTAGONIST.name}, {PROTAGONIST.age}
                      </h3>
                      <span className="font-mono text-xs">· {PROTAGONIST.role}</span>
                    </div>
                    <p className="text-sm leading-relaxed">{PROTAGONIST.summary}</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 font-mono text-sm font-bold tabular-nums">
                      <span>Eye +{PROTAGONIST.skills.eye}</span>
                      <span>Mouth +{PROTAGONIST.skills.mouth}</span>
                      <span>Hands +{PROTAGONIST.skills.hands}</span>
                      <span>Legs +{PROTAGONIST.skills.legs}</span>
                      <span>Composure {PROTAGONIST.maxComposure}</span>
                    </div>
                    <p className="text-xs font-mono pt-1">
                      5 unconfessed lies + 1 hangover in Ten Pockets (6/10 full). Scars replace levels.
                    </p>
                  </div>
                </div>

                {/* Replay mode selector (Part 3: Ways to play again) */}
                <div className="space-y-2.5 border-t-2 border-[#FFFFFF] pt-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-base font-bold">Replay mode</span>
                    <span className="font-mono text-xs">{activeReplayDef.shortRule}</span>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
                    {REPLAY_MODES.map((rm) => {
                      const active = replayMode === rm.id;
                      return (
                        <button
                          key={rm.id}
                          type="button"
                          onClick={() => {
                            onReplayModeChange(rm.id);
                            if (rm.id === 'todays_rain') onSeedChange(getTodaysRainSeed());
                          }}
                          className={`noir-btn border-2 p-2.5 text-left ${
                            active
                              ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
                              : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]'
                          }`}
                        >
                          <div className="text-xs font-black">{rm.label}</div>
                          <div className="font-mono text-[10px] mt-0.5 leading-snug">{rm.shortRule}</div>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs leading-relaxed">
                    {activeReplayDef.detail}
                    {replayMode === 'second_draft' && (
                      <span className="ml-1 font-mono font-bold text-[#E01616]">
                        {lastRunMeta
                          ? `Next draft carries: “${SECOND_DRAFT_LIE_COPY[lastRunMeta.lieId].title}” (from seed ${lastRunMeta.seed}).`
                          : 'No previous ending saved yet — defaults to “Room 19 really was yours.”'}
                      </span>
                    )}
                  </p>
                </div>

                {/* Seed entry */}
                <div className="space-y-2.5">
                  <label htmlFor="seed-input" className="block text-base font-bold">
                    Run seed {todaysRainLocked ? '(locked to Today’s Rain)' : ''}
                  </label>
                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <input
                      id="seed-input"
                      type="text"
                      disabled={todaysRainLocked}
                      value={todaysRainLocked ? getTodaysRainSeed() : seedInput}
                      onChange={(e) => onSeedChange(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') onStartNewGame();
                      }}
                      placeholder="MONSOON-19"
                      maxLength={40}
                      className="min-h-[46px] flex-1 border-[3px] border-[#FFFFFF] bg-[#000000] px-4 py-2 font-mono text-base font-bold text-[#FFFFFF] disabled:opacity-60 focus:border-[#E01616] focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={todaysRainLocked}
                      onClick={() => onSeedChange(generateRandomSeed())}
                      className="noir-btn min-h-[46px] flex items-center justify-center gap-2 border-2 border-[#FFFFFF] bg-[#000000] px-4 py-2 text-sm font-bold text-[#FFFFFF] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#FFFFFF] hover:text-[#000000] whitespace-nowrap shrink-0"
                    >
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                      Random
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onReplayModeChange('todays_rain');
                        onSeedChange(getTodaysRainSeed());
                      }}
                      className="noir-btn min-h-[46px] border-2 border-[#FFFFFF] bg-[#000000] px-4 py-2 text-sm font-bold text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000] whitespace-nowrap shrink-0"
                    >
                      Today’s Rain
                    </button>
                  </div>
                  <p className="text-sm">
                    Same seed and same choices always produce the same receipt, route, mood roll, and dice results.
                  </p>
                </div>

                {/* Party size mode selector from story.md */}
                <div className="space-y-2.5 border-t-2 border-[#FFFFFF] pt-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-base font-bold">Party style</span>
                    <span className="font-mono text-xs">
                      Nira joins scripted scenes (no slot)
                    </span>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {(['two', 'three', 'rotating'] as PartyMode[]).map((m) => {
                      const meta = PARTY_MODE_META[m];
                      const active = partyMode === m;
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() => onPartyModeChange(m)}
                          className={`noir-btn border-2 p-2.5 text-left ${
                            active
                              ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
                              : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]'
                          }`}
                        >
                          <div className="text-xs font-black">{meta.label.split(' (')[0]}</div>
                          <div className="font-mono text-[10px] mt-0.5">{meta.shortRule}</div>
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {RECRUITABLE_COMPANIONS.map((cid) => {
                      const inParty = starterParty.includes(cid);
                      return (
                        <button
                          key={cid}
                          type="button"
                          onClick={() => onToggleStarterParty(cid)}
                          className={`noir-btn border px-2.5 py-1 text-xs font-bold ${
                            inParty
                              ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
                              : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF]'
                          }`}
                        >
                          {COMPANION_PROFILES[cid].name.split(' ')[COMPANION_PROFILES[cid].name.split(' ').length - 1]}
                          {inParty ? ' ✓' : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t-2 border-[#FFFFFF] pt-5">
                <span className="font-mono text-xs font-bold">
                  Chapter 1 opening slice · Offline
                </span>
                <button
                  type="button"
                  onClick={onStartNewGame}
                  className="noir-btn min-h-[48px] border-[3px] border-[#FFFFFF] bg-[#FFFFFF] px-8 py-2.5 text-base font-black text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF] whitespace-nowrap shrink-0"
                >
                  Begin Chapter 1
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col">
              <SceneArt
                art="room19_inside"
                bleed={bleed}
                bleedIntensity={bleedIntensity}
                label="19 Orison Quay chamber with red doorway and fallen clerk"
                className="flex-1 min-h-[340px]"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
