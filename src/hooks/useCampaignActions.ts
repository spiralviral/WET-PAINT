import { useCallback, type Dispatch, type SetStateAction } from 'react';
import type { Chapter1JumpTarget } from '../components/ChapterSelectModal';
import type { CompanionId } from '../data/companions';
import type { CanvasId } from '../data/canvases';
import type { CityLocationId } from '../data/cityTime';
import type { RelicId } from '../data/relics';
import type { RumourId } from '../data/rumours';
import type { ThirtiethClueId } from '../data/thirtiethName';
import type { GameState, PartyMode, ReplayModeId } from '../types/game';
import {
  advanceChapterRotation, attemptWinBack, clearHangoverAndComedowns, confessLie,
  resolveWarningChoice, setPartyMode as applyPartyMode, takeNightSubstance, togglePartyMember,
} from '../game/alignmentLogic';
import { removePocketItem } from '../game/engine';
import { paintCanvas, useCanvas } from '../game/canvasesLogic';
import { buildChapterFixture } from '../game/chapterFixtures';
import { visitCityLocation } from '../game/cityTimeLogic';
import { rechargeRelic, useRelic } from '../game/relicsLogic';
import { confessRumour, repeatRumour } from '../game/rumoursLogic';
import { discoverThirtiethClue, restoreThirtiethName } from '../game/thirtiethNameLogic';
import { sound } from '../game/sound';
import type { ActiveModal } from '../types/app';

export interface CampaignActionsOptions {
  setGame: Dispatch<SetStateAction<GameState | null>>;
  seedInput: string;
  partyMode: PartyMode;
  starterParty: CompanionId[];
  replayMode: ReplayModeId;
  setModal: Dispatch<SetStateAction<ActiveModal>>;
  setSeedInput: Dispatch<SetStateAction<string>>;
  resetSceneFoley: () => void;
}

export function useCampaignActions(options: CampaignActionsOptions) {
  const { setGame, seedInput, partyMode, starterParty, replayMode, setModal, setSeedInput, resetSceneFoley } = options;
  const handleDropItem = useCallback((itemId: string) => {
    sound.click();
    setGame((prev) => (prev ? removePocketItem(prev, itemId) : prev));
  }, []);

  const handleConfessLie = useCallback((lieId: string) => {
    sound.success();
    setGame((prev) => (prev ? confessLie(prev, lieId) : prev));
  }, []);

  const handleTakeNight = useCallback((nightId: 'cocaine' | 'mushrooms' | 'mdma' | 'lsd' | 'dmt') => {
    sound.dice();
    setGame((prev) => {
      if (!prev) return prev;
      const prevScars = prev.scars.length;
      const next = takeNightSubstance(prev, nightId);
      if (next.scars.length > prevScars) sound.scar();
      return next;
    });
  }, []);

  const handleRest = useCallback(() => {
    sound.success();
    setGame((prev) => (prev ? clearHangoverAndComedowns(prev) : prev));
  }, []);

  const handleSetPartyMode = useCallback((mode: PartyMode) => {
    sound.click();
    setGame((prev) => (prev ? applyPartyMode(prev, mode) : prev));
  }, []);

  const handleTogglePartyMember = useCallback((id: CompanionId) => {
    sound.click();
    setGame((prev) => (prev ? togglePartyMember(prev, id) : prev));
  }, []);

  const handleAdvanceRotation = useCallback(() => {
    sound.dice();
    setGame((prev) => (prev ? advanceChapterRotation(prev) : prev));
  }, []);

  const handleAttemptWinBack = useCallback((id: CompanionId) => {
    sound.dice();
    setGame((prev) => (prev ? attemptWinBack(prev, id) : prev));
  }, []);

  const handleResolveWarning = useCallback((id: CompanionId, choice: 'promise' | 'dismiss') => {
    if (choice === 'promise') sound.success();
    else sound.hit();
    setGame((prev) => (prev ? resolveWarningChoice(prev, id, choice) : prev));
  }, []);

  const handleVisitLocation = useCallback((id: CityLocationId) => {
    sound.footsteps(3, 'wet');
    setGame((prev) => {
      if (!prev) return prev;
      const prevScars = prev.scars.length;
      const next = visitCityLocation(prev, id);
      if (next.scars.length > prevScars) sound.scar();
      return next;
    });
  }, []);

  const handleUseRelic = useCallback((id: RelicId) => {
    if (id === 'philo_rag') sound.dice();
    else sound.magic();
    setGame((prev) => (prev ? useRelic(prev, id) : prev));
  }, []);

  const handleRechargeRelic = useCallback((id: RelicId, reason: string) => {
    sound.success();
    setGame((prev) => (prev ? rechargeRelic(prev, id, reason) : prev));
  }, []);

  const handlePaintCanvas = useCallback((id: CanvasId) => {
    sound.magic();
    setGame((prev) => {
      if (!prev) return prev;
      const prevScars = prev.scars.length;
      const next = paintCanvas(prev, id);
      if (next.scars.length > prevScars) sound.scar();
      return next;
    });
  }, []);

  const handleUseCanvas = useCallback((id: CanvasId) => {
    sound.magic();
    setGame((prev) => {
      if (!prev) return prev;
      const prevScars = prev.scars.length;
      const next = useCanvas(prev, id);
      if (next.scars.length > prevScars) sound.scar();
      return next;
    });
  }, []);

  const handleRepeatRumour = useCallback((id: RumourId, audience: string) => {
    sound.dice();
    setGame((prev) => {
      if (!prev) return prev;
      const prevScars = prev.scars.length;
      const next = repeatRumour(prev, id, audience);
      if (next.scars.length > prevScars) sound.scar();
      else if (next.rumourTrueFlags?.[id] && !prev.rumourTrueFlags?.[id]) sound.magic();
      return next;
    });
  }, []);

  const handleConfessRumour = useCallback((id: RumourId) => {
    sound.success();
    setGame((prev) => (prev ? confessRumour(prev, id) : prev));
  }, []);

  const handleDiscoverThirtiethClue = useCallback((id: ThirtiethClueId) => {
    sound.dice();
    setGame((prev) => (prev ? discoverThirtiethClue(prev, id) : prev));
  }, []);

  const handleRestoreThirtiethName = useCallback(() => {
    sound.magic();
    setGame((prev) => (prev ? restoreThirtiethName(prev) : prev));
  }, []);

  const handleJumpChapter1Scene = useCallback(
    (target: Chapter1JumpTarget) => {
      const next = buildChapterFixture(target, {
        seedInput,
        partyMode,
        starterParty,
        replayMode,
      });
      setModal(null);
      setSeedInput(next.seed);
      lastFoleyNodeRef.current = null;
      if (next.screen === 'COMBAT' || next.screen === 'GRID_COMBAT' || next.screen === 'CARD_DUEL') {
        sound.dice();
      } else if (next.screen === 'SUMMARY') {
        sound.success();
      } else {
        sound.footsteps(3, next.currentNodeId === 'ch1_room19' ? 'stairs' : 'wet');
      }
      setGame(next);
    },
    [seedInput, partyMode, starterParty, replayMode]
  );
  return {
    handleDropItem, handleConfessLie, handleTakeNight, handleRest, handleSetPartyMode,
    handleTogglePartyMember, handleAdvanceRotation, handleAttemptWinBack, handleResolveWarning,
    handleVisitLocation, handleUseRelic, handleRechargeRelic, handlePaintCanvas, handleUseCanvas,
    handleRepeatRumour, handleConfessRumour, handleDiscoverThirtiethClue,
    handleRestoreThirtiethName, handleJumpChapter1Scene,
  };
}
