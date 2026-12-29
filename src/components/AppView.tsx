import type { Dispatch, SetStateAction } from 'react';
import { SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import { AudioMixerModal } from './AudioMixerModal';
import { CardDuelView } from './CardDuelView';
import { ChapterSelectModal, type Chapter1JumpTarget } from './ChapterSelectModal';
import { CityMapModal } from './CityMapModal';
import { CombatView } from './CombatView';
import { DrainRescueView } from './DrainRescueView';
import { GridCombatView } from './GridCombatView';
import { SaveLoadModal } from './SaveLoadModal';
import { SideLedgerModal } from './SideLedgerModal';
import { StoryView } from './StoryView';
import { SummaryView } from './SummaryView';
import { TitleScreen } from './TitleScreen';
import { TutorialModal } from './TutorialModal';
import { WarningSceneModal } from './WarningSceneModal';
import type { CompanionId } from '../data/companions';
import type { CanvasId } from '../data/canvases';
import type { CityLocationId } from '../data/cityTime';
import type { RelicId } from '../data/relics';
import type { RumourId } from '../data/rumours';
import type { ThirtiethClueId } from '../data/thirtiethName';
import { NIGHT_BLEEDS, type NightBleedId } from '../game/nightBleed';
import type { GameState, PartyMode, ReplayModeId, SaveSlotSummary, CombatMenuCategory } from '../types/game';
import type { ActiveModal } from '../types/app';
import { sound } from '../game/sound';
import { REPLAY_MODES } from '../data/replayModes';
import { OPENING_NODES } from '../data/story';
import { useDrainRescueActions } from '../hooks/useDrainRescueActions';

export interface AppViewProps {
  screenMode: 'title' | 'new_game';
  setScreenMode: Dispatch<SetStateAction<'title' | 'new_game'>>;
  seedInput: string;
  setSeedInput: Dispatch<SetStateAction<string>>;
  trustPreset: 'mixed' | 'loyal' | 'balanced';
  setTrustPreset: Dispatch<SetStateAction<'mixed' | 'loyal' | 'balanced'>>;
  partyMode: PartyMode;
  starterParty: CompanionId[];
  replayMode: ReplayModeId;
  setReplayMode: Dispatch<SetStateAction<ReplayModeId>>;
  game: GameState | null;
  setGame: Dispatch<SetStateAction<GameState | null>>;
  triggerBleed: (id: NightBleedId) => void;
  setGame: Dispatch<SetStateAction<GameState | null>>;
  triggerBleed: (id: NightBleedId) => void;
  slots: SaveSlotSummary[];
  modal: ActiveModal;
  setModal: Dispatch<SetStateAction<ActiveModal>>;
  saveMessage: string | null;
  muted: boolean;
  activeBleed: NightBleedId;
  bleedIntensity: number;
  drainActions: ReturnType<typeof useDrainRescueActions>;
  refreshSlots: () => void;
  openSaveLoad: (mode: 'save' | 'load' | 'both') => void;
  toggleMute: () => void;
  handleStarterPartyMode: (mode: PartyMode) => void;
  handleToggleStarterParty: (id: CompanionId) => void;
  handleStartNewGame: () => void;
  handleLaunchTestEncounter: (id: 'ch1_police_fight' | 'test_grid_gallery' | 'test_card_better_milo') => void;
  handleReplaySameSeed: () => void;
  handleSaveSlot: (slot: 1 | 2 | 3) => void;
  handleLoadSlot: (slot: 1 | 2 | 3) => void;
  handleDeleteSlot: (slot: 1 | 2 | 3) => void;
  handleAdvanceLine: () => void;
  handleRevealAllLines: () => void;
  handleStoryChoice: (choice: import('../types/game').StoryChoice) => void;
  handleBetrayalWinBack: (id: CompanionId) => void;
  handleCombatMenu: (menu: CombatMenuCategory) => void;
  handleStrike: (id: 'more' | 'jadhav') => void;
  handleTalk: (id: string) => void;
  handleLook: (id: 'more' | 'jadhav') => void;
  handleSceneTrick: (id: string) => void;
  handleUseItem: (id: string) => void;
  handleRun: () => void;
  handleBargain: (accept: boolean) => void;
  handleMenuOrder: (id: CompanionId, order: string) => void;
  handleUniversalRescue: (choiceId: string) => void;
  handleGridMove: (x: number, y: number) => void;
  handleGridAttack: (enemyId: string) => void;
  handleGridScenery: (trickId: string) => void;
  handleGridOrder: (id: CompanionId, order: string) => void;
  handleGridEndTurn: () => void;
  handleGridBargain: (accept: boolean) => void;
  handlePlayCard: (cardId: 'truth' | 'lie' | 'bluff' | 'threat' | 'silence', ashamedIndex?: number) => void;
  handleCardScenery: () => void;
  handleCardOrder: (id: CompanionId, order: string) => void;
  handleCardBargain: (accept: boolean) => void;
  handleDropItem: (itemId: string) => void;
  handleConfessLie: (lieId: string) => void;
  handleTakeNight: (nightId: 'cocaine' | 'mushrooms' | 'mdma' | 'lsd' | 'dmt') => void;
  handleRest: () => void;
  handleSetPartyMode: (mode: PartyMode) => void;
  handleTogglePartyMember: (id: CompanionId) => void;
  handleAdvanceRotation: () => void;
  handleAttemptWinBack: (id: CompanionId) => void;
  handleResolveWarning: (id: CompanionId, choice: 'promise' | 'dismiss') => void;
  handleVisitLocation: (id: CityLocationId) => void;
  handleUseRelic: (id: RelicId) => void;
  handleRechargeRelic: (id: RelicId, reason: string) => void;
  handlePaintCanvas: (id: CanvasId) => void;
  handleUseCanvas: (id: CanvasId) => void;
  handleRepeatRumour: (id: RumourId, audience: string) => void;
  handleConfessRumour: (id: RumourId) => void;
  handleDiscoverThirtiethClue: (id: ThirtiethClueId) => void;
  handleRestoreThirtiethName: () => void;
  handleJumpChapter1Scene: (target: Chapter1JumpTarget) => void;
}

export function AppView(props: AppViewProps) {
  const {
    screenMode,setScreenMode,seedInput,setSeedInput,trustPreset,setTrustPreset,partyMode,starterParty,
    replayMode,setReplayMode,game,setGame,slots,modal,setModal,saveMessage,muted,activeBleed,bleedIntensity,triggerBleed,
    drainActions,refreshSlots,openSaveLoad,toggleMute,
    handleStarterPartyMode,handleToggleStarterParty,handleStartNewGame,handleLaunchTestEncounter,
    handleReplaySameSeed,handleSaveSlot,handleLoadSlot,handleDeleteSlot,handleAdvanceLine,
    handleRevealAllLines,handleStoryChoice,handleBetrayalWinBack,handleCombatMenu,handleStrike,
    handleTalk,handleLook,handleSceneTrick,handleUseItem,handleRun,handleBargain,handleMenuOrder,
    handleUniversalRescue,handleGridMove,handleGridAttack,handleGridScenery,handleGridOrder,
    handleGridEndTurn,handleGridBargain,handlePlayCard,handleCardScenery,handleCardOrder,
    handleCardBargain,handleDropItem,handleConfessLie,handleTakeNight,handleRest,
    handleSetPartyMode,handleTogglePartyMember,handleAdvanceRotation,handleAttemptWinBack,
    handleResolveWarning,handleVisitLocation,handleUseRelic,handleRechargeRelic,handlePaintCanvas,
    handleUseCanvas,handleRepeatRumour,handleConfessRumour,handleDiscoverThirtiethClue,
    handleRestoreThirtiethName,handleJumpChapter1Scene,
  } = props;
  const hasAnySave = slots.some((slot) => slot.exists);
  const pocketsUsed = game ? game.pockets.reduce((sum, item) => sum + item.slots, 0) : 0;
  const slotsLeft = game ? 3 - Math.min(2, game.cityDaySlotsUsed ?? 0) : 3;
  const bleedSpec = NIGHT_BLEEDS[activeBleed];
  return (
    <div
      className="min-h-screen bg-[#000000] text-[#FFFFFF] flex flex-col"
      style={
        activeBleed !== 'none' && bleedIntensity > 0
          ? { outline: `4px solid ${bleedSpec.color}`, outlineOffset: '-4px' }
          : undefined
      }
    >
      {!game ? (
        <>
          <TitleScreen
            mode={screenMode}
            seedInput={seedInput}
            hasAnySave={hasAnySave}
            bleed={activeBleed}
            bleedIntensity={bleedIntensity}
            trustPreset={trustPreset}
            partyMode={partyMode}
            starterParty={starterParty}
            replayMode={replayMode}
            onReplayModeChange={setReplayMode}
            onPartyModeChange={handleStarterPartyMode}
            onToggleStarterParty={handleToggleStarterParty}
            onTrustPresetChange={setTrustPreset}
            onLaunchTestEncounter={handleLaunchTestEncounter}
            onSeedChange={setSeedInput}
            onStartNewGame={handleStartNewGame}
            onOpenNewGame={() => {
              sound.click();
              setScreenMode('new_game');
            }}
            onBackToTitle={() => {
              sound.click();
              setScreenMode('title');
            }}
            onOpenLoad={() => openSaveLoad('load')}
            onOpenTutorial={() => {
              sound.click();
              setModal({ kind: 'tutorial' });
            }}
            onOpenChapterSelect={() => {
              sound.click();
              setModal({ kind: 'chapters' });
            }}
          />
          <button
            type="button"
            onClick={() => {
              sound.ensureStarted();
              setModal({ kind: 'audio' });
            }}
            className="noir-btn fixed bottom-4 right-4 z-30 flex min-h-[40px] items-center gap-2 border-2 border-[#FFFFFF] bg-[#000000] px-3 py-1.5 font-mono text-xs font-bold text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
            aria-label="Open audio mixer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Audio
          </button>
        </>
      ) : (
        <>
          {/* Clean 3-zone comic masthead bar */}
          <header className="sticky top-0 z-30 border-b-[3px] border-[#FFFFFF] bg-[#000000]">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-5 py-3">
              {/* Zone 1: Wordmark */}
              <button
                type="button"
                onClick={() => {
                  setGame(null);
                  setScreenMode('title');
                  refreshSlots();
                }}
                className="font-display text-xl font-black tracking-tight text-[#FFFFFF] whitespace-nowrap shrink-0 hover:underline underline-offset-4"
              >
                Wet Paint
              </button>

              {/* Zone 2: Clean single-line links */}
              <nav className="flex items-center gap-6 text-sm font-bold text-[#FFFFFF]" aria-label="Game controls">
                <button
                  type="button"
                  onClick={() => setModal({ kind: 'city' })}
                  className="hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                >
                  City ({slotsLeft}/3)
                </button>
                <button
                  type="button"
                  onClick={() => setModal({ kind: 'ledger' })}
                  className="hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                >
                  Journal ({pocketsUsed}/{game.maxPockets})
                </button>
                <button
                  type="button"
                  onClick={() => openSaveLoad('both')}
                  className="hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                >
                  Load
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGame(null);
                    setScreenMode('title');
                    refreshSlots();
                  }}
                  className="hidden sm:inline-block hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                >
                  Title
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.click();
                    setModal({ kind: 'tutorial' });
                  }}
                  className="hidden sm:inline-block hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                >
                  Help
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.ensureStarted();
                    setModal({ kind: 'audio' });
                  }}
                  className="flex items-center gap-1.5 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                  aria-label="Open audio mixer"
                >
                  <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden md:inline">Audio</span>
                </button>
                <button
                  type="button"
                  onClick={toggleMute}
                  className="flex items-center gap-1.5 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                  aria-label={muted ? 'Unmute audio' : 'Mute audio'}
                >
                  {muted ? (
                    <VolumeX className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </nav>

              {/* Zone 3: Single primary action */}
              <button
                type="button"
                onClick={() => openSaveLoad('save')}
                className="noir-btn min-h-[40px] border-2 border-[#FFFFFF] bg-[#FFFFFF] px-4 py-1.5 text-sm font-black text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF] whitespace-nowrap shrink-0"
              >
                Save
              </button>
            </div>
          </header>

          {/* Compact unboxed status strip */}
          <div className="border-b-2 border-[#FFFFFF] bg-[#000000]">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-2 font-mono text-xs font-bold tabular-nums">
              <span>
                Ch. {game.chapter}: {game.chapterTitle} · Day {game.day} ({game.timeOfDay}, {game.clockLabel})
                {game.replayMode && game.replayMode !== 'standard'
                  ? ` · ${(REPLAY_MODES.find((r) => r.id === game.replayMode)?.label ?? game.replayMode).toUpperCase()}`
                  : ''}
              </span>
              <span>
                Composure {game.composure}/{game.maxComposure} · Debt {game.debt} · Witnesses {game.witnesses} · Seed {game.seed}
              </span>
            </div>
          </div>

          {activeBleed !== 'none' && bleedIntensity > 0 && (
            <div
              className="px-5 py-2 text-center font-mono text-xs font-black text-[#000000]"
              style={{ backgroundColor: bleedSpec.color }}
            >
              {bleedSpec.label} — {bleedSpec.note}
            </div>
          )}

          <main className="flex-1 dither-12">
            {game.screen === 'STORY' && OPENING_NODES[game.currentNodeId] && (
              <StoryView
                state={game}
                node={OPENING_NODES[game.currentNodeId]}
                bleed={activeBleed}
                bleedIntensity={bleedIntensity}
                onAdvanceLine={handleAdvanceLine}
                onRevealAllLines={handleRevealAllLines}
                onChoose={handleStoryChoice}
                onBetrayalWinBack={handleBetrayalWinBack}
              />
            )}

            {game.screen === 'COMBAT' && (
              <CombatView
                state={game}
                bleed={activeBleed}
                bleedIntensity={bleedIntensity}
                onSetMenu={handleCombatMenu}
                onStrike={handleStrike}
                onTalk={handleTalk}
                onLook={handleLook}
                onSceneTrick={handleSceneTrick}
                onUseItem={handleUseItem}
                onRun={handleRun}
                onBargain={handleBargain}
                onOrder={handleMenuOrder}
                onNiraRescue={handleUniversalRescue}
              />
            )}

            {game.screen === 'GRID_COMBAT' && game.drainRescue && (
              <DrainRescueView
                state={game}
                bleed={activeBleed}
                bleedIntensity={bleedIntensity}
                {...drainActions}
              />
            )}

            {game.screen === 'GRID_COMBAT' && !game.drainRescue && (
              <GridCombatView
                state={game}
                bleed={activeBleed}
                bleedIntensity={bleedIntensity}
                onMove={handleGridMove}
                onAttack={handleGridAttack}
                onScenery={handleGridScenery}
                onOrder={handleGridOrder}
                onEndTurn={handleGridEndTurn}
                onBargain={handleGridBargain}
                onRescue={handleUniversalRescue}
              />
            )}

            {game.screen === 'CARD_DUEL' && (
              <CardDuelView
                state={game}
                bleed={activeBleed}
                bleedIntensity={bleedIntensity}
                onPlayCard={handlePlayCard}
                onScenery={handleCardScenery}
                onOrder={handleCardOrder}
                onBargain={handleCardBargain}
                onRescue={handleUniversalRescue}
              />
            )}

            {game.screen === 'SUMMARY' && (
              <SummaryView
                state={game}
                bleed={activeBleed}
                bleedIntensity={bleedIntensity}
                onSave={() => openSaveLoad('save')}
                onReplaySameSeed={handleReplaySameSeed}
                onNewGame={() => {
                  setGame(null);
                  setScreenMode('new_game');
                }}
                onTitle={() => {
                  setGame(null);
                  setScreenMode('title');
                  refreshSlots();
                }}
              />
            )}
          </main>
        </>
      )}

      {modal?.kind === 'save_load' && (
        <SaveLoadModal
          mode={modal.mode}
          slots={slots}
          canSave={Boolean(game)}
          onSave={handleSaveSlot}
          onLoad={handleLoadSlot}
          onDelete={handleDeleteSlot}
          onClose={() => setModal(null)}
          message={saveMessage}
        />
      )}

      {modal?.kind === 'ledger' && game && (
        <SideLedgerModal
          state={game}
          activeBleed={activeBleed}
          bleedIntensity={bleedIntensity}
          onTriggerBleed={triggerBleed}
          onDropItem={handleDropItem}
          onConfessLie={handleConfessLie}
          onTakeNight={handleTakeNight}
          onRest={handleRest}
          onSetPartyMode={handleSetPartyMode}
          onTogglePartyMember={handleTogglePartyMember}
          onAdvanceRotation={handleAdvanceRotation}
          onAttemptWinBack={handleAttemptWinBack}
          onUseRelic={handleUseRelic}
          onRechargeRelic={handleRechargeRelic}
          onPaintCanvas={handlePaintCanvas}
          onUseCanvas={handleUseCanvas}
          onRepeatRumour={handleRepeatRumour}
          onConfessRumour={handleConfessRumour}
          onDiscoverThirtiethClue={handleDiscoverThirtiethClue}
          onRestoreThirtiethName={handleRestoreThirtiethName}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.kind === 'city' && game && (
        <CityMapModal
          state={game}
          onVisitLocation={handleVisitLocation}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.kind === 'audio' && (
        <AudioMixerModal onClose={() => setModal(null)} />
      )}

      {modal?.kind === 'tutorial' && (
        <TutorialModal onClose={() => setModal(null)} />
      )}

      {modal?.kind === 'chapters' && (
        <ChapterSelectModal
          seedInput={seedInput}
          onJump={handleJumpChapter1Scene}
          onClose={() => setModal(null)}
        />
      )}

      {game?.pendingWarning && (
        <WarningSceneModal
          warning={game.pendingWarning}
          bleed={activeBleed}
          bleedIntensity={bleedIntensity}
          onResolve={handleResolveWarning}
        />
      )}
    </div>
  );
}
