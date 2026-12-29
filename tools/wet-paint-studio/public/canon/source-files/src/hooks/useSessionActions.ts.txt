import { useCallback, type Dispatch, type SetStateAction } from 'react';
import { PARTY_MODE_META } from '../data/alignmentAndJournal';
import type { CompanionId } from '../data/companions';
import type { ActiveModal } from '../types/app';
import type { GameState, PartyMode, ReplayModeId, SaveSlotSummary } from '../types/game';
import { createNewGame, startPoliceEncounter } from '../game/engine';
import { startCardDuelEncounter, startGridGalleryEncounter } from '../game/extraCombatEngine';
import { getTodaysRainSeed } from '../game/rng';
import { sound } from '../game/sound';
import { deleteSlot, listSaveSlots, loadFromSlot, saveToSlot } from '../game/storage';

export interface SessionActionsOptions {
  game: GameState | null;
  seedInput: string;
  trustPreset: 'mixed' | 'loyal' | 'balanced';
  partyMode: PartyMode;
  starterParty: CompanionId[];
  replayMode: ReplayModeId;
  setGame: Dispatch<SetStateAction<GameState | null>>;
  setSeedInput: Dispatch<SetStateAction<string>>;
  setPartyModeState: Dispatch<SetStateAction<PartyMode>>;
  setStarterParty: Dispatch<SetStateAction<CompanionId[]>>;
  setModal: Dispatch<SetStateAction<ActiveModal>>;
  setSlots: Dispatch<SetStateAction<SaveSlotSummary[]>>;
  setSaveMessage: Dispatch<SetStateAction<string | null>>;
}

export function useSessionActions(options: SessionActionsOptions) {
  const {
    game, seedInput, trustPreset, partyMode, starterParty, replayMode,
    setGame, setSeedInput, setPartyModeState, setStarterParty, setModal, setSlots, setSaveMessage,
  } = options;

  const toggleMute = useCallback(() => {
    sound.ensureStarted();
    sound.muted = !sound.muted;
  }, []);

  const refreshSlots = useCallback(() => {
    setSlots(listSaveSlots());
  }, []);

  const openSaveLoad = useCallback(
    (mode: 'save' | 'load' | 'both') => {
      refreshSlots();
      setSaveMessage(null);
      setModal({ kind: 'save_load', mode });
    },
    [refreshSlots]
  );

  const handleStarterPartyMode = useCallback((mode: PartyMode) => {
    setPartyModeState(mode);
    const maxSlots = PARTY_MODE_META[mode].maxSlots;
    setStarterParty((prev) => {
      if (prev.length > maxSlots) return prev.slice(0, maxSlots);
      if (mode === 'three' && prev.length < 3) {
        const pool: CompanionId[] = ['kale', 'philo', 'latch', 'asha', 'biscuit'];
        const next = [...prev];
        for (const c of pool) {
          if (next.length >= 3) break;
          if (!next.includes(c)) next.push(c);
        }
        return next;
      }
      return prev;
    });
  }, []);

  const handleToggleStarterParty = useCallback(
    (id: CompanionId) => {
      const maxSlots = PARTY_MODE_META[partyMode].maxSlots;
      setStarterParty((prev) => {
        if (prev.includes(id)) return prev.length > 1 ? prev.filter((c) => c !== id) : prev;
        if (prev.length < maxSlots) return [...prev, id];
        return [...prev.slice(1), id];
      });
    },
    [partyMode]
  );

  const handleStartNewGame = useCallback(() => {
    const cleanSeed =
      replayMode === 'todays_rain'
        ? getTodaysRainSeed()
        : seedInput.trim() || getTodaysRainSeed();
    const fresh = createNewGame(cleanSeed, partyMode, starterParty, replayMode);
    setGame(fresh);
    setSeedInput(fresh.seed);
    setModal(null);
    sound.click();
  }, [seedInput, partyMode, starterParty, replayMode]);

  const handleLaunchTestEncounter = useCallback(
    (id: 'ch1_police_fight' | 'test_grid_gallery' | 'test_card_better_milo') => {
      const cleanSeed = seedInput.trim() || getTodaysRainSeed();
      const base = createNewGame(cleanSeed, partyMode, starterParty);
      const trust =
        trustPreset === 'loyal'
          ? { nira: 7, kale: 7, philo: 7, latch: 7, asha: 7, biscuit: 7 }
          : trustPreset === 'balanced'
            ? { nira: 4, kale: 4, philo: 4, latch: 4, asha: 4, biscuit: 4 }
            : { nira: 4, kale: 2, philo: 4, latch: 4, asha: 4, biscuit: 4 };
      const primed: GameState = {
        ...base,
        trust,
        flags: { ...base.flags, is_test_encounter: true },
      };
      const next =
        id === 'ch1_police_fight'
          ? startPoliceEncounter(primed)
          : id === 'test_grid_gallery'
            ? startGridGalleryEncounter(primed)
            : startCardDuelEncounter(primed);
      setGame(next);
      setSeedInput(next.seed);
      setModal(null);
      sound.dice();
    },
    [seedInput, trustPreset, partyMode, starterParty]
  );

  const handleReplaySameSeed = useCallback(() => {
    if (!game) return;
    const fresh = createNewGame(
      game.seed,
      game.partyMode,
      game.party,
      game.replayMode ?? 'standard'
    );
    setGame(fresh);
    setModal(null);
    sound.click();
  }, [game]);

  const handleSaveSlot = useCallback(
    (slot: 1 | 2 | 3) => {
      if (!game) return;
      const updated = saveToSlot(slot, game);
      setSlots(updated);
      setSaveMessage(`Saved to Slot ${slot} (Seed ${game.seed}).`);
      sound.save();
    },
    [game]
  );

  const handleLoadSlot = useCallback((slot: 1 | 2 | 3) => {
    const loaded = loadFromSlot(slot);
    if (!loaded) {
      setSaveMessage(`Slot ${slot} is empty.`);
      return;
    }
    setGame(loaded);
    setSeedInput(loaded.seed);
    setModal(null);
    sound.success();
  }, []);

  const handleDeleteSlot = useCallback((slot: 1 | 2 | 3) => {
    const updated = deleteSlot(slot);
    setSlots(updated);
    setSaveMessage(`Cleared Slot ${slot}.`);
    sound.click();
  }, []);

  return {
    toggleMute, refreshSlots, openSaveLoad, handleStarterPartyMode, handleToggleStarterParty,
    handleStartNewGame, handleLaunchTestEncounter, handleReplaySameSeed, handleSaveSlot,
    handleLoadSlot, handleDeleteSlot,
  };
}
