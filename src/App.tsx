/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import { AudioMixerModal } from './components/AudioMixerModal';
import { CardDuelView } from './components/CardDuelView';
import { ChapterSelectModal, type Chapter1JumpTarget } from './components/ChapterSelectModal';
import { CityMapModal } from './components/CityMapModal';
import { CombatView } from './components/CombatView';
import { GridCombatView } from './components/GridCombatView';
import { SaveLoadModal } from './components/SaveLoadModal';
import { SideLedgerModal } from './components/SideLedgerModal';
import { StoryView } from './components/StoryView';
import { SummaryView } from './components/SummaryView';
import { TitleScreen } from './components/TitleScreen';
import { TutorialModal } from './components/TutorialModal';
import { WarningSceneModal } from './components/WarningSceneModal';
import { Chapter5BetrayalHost } from './components/Chapter5BetrayalHost';
import { FIVE_LIES, PARTY_MODE_META } from './data/alignmentAndJournal';
import type { CompanionId } from './data/companions';
import { evaluateEndings } from './data/endings';
import { REPLAY_MODES, saveLastRunMeta, type LastRunMeta } from './data/replayModes';
import { OPENING_NODES } from './data/story';
import type { ThirtiethClueId } from './data/thirtiethName';
import {
  advanceChapterRotation,
  attemptWinBack,
  clearHangoverAndComedowns,
  confessLie,
  resolveWarningChoice,
  setPartyMode as applyPartyMode,
  takeNightSubstance,
  togglePartyMember,
} from './game/alignmentLogic';
import {
  applyStoryChoice,
  createNewGame,
  getPocketSlotsUsed,
  removePocketItem,
  resolveBargain,
  resolveEnemyTurn,
  resolveMenuCompanionOrder,
  resolveAoifeTurn,
  resolvePlayerLook,
  resolvePlayerRun,
  resolvePlayerStrike,
  resolvePlayerTalk,
  resolveSceneTrick,
  resolveUsePocketItem,
  startPoliceEncounter,
} from './game/engine';
import {
  cardBargain,
  cardGiveOrder,
  cardUseScenery,
  gridAttackEnemy,
  gridBargain,
  gridEndTurn,
  gridGiveOrder,
  gridMoveMilo,
  gridUseScenery,
  playCardDuelCard,
  resolveUniversalRescue,
  startCardDuelEncounter,
  startGridGalleryEncounter,
} from './game/extraCombatEngine';
import {
  drainAttackPursuer,
  drainEndTurn,
  drainMoveMilo,
  drainResolveRescue,
  drainUseAction,
  startDrainRescueEncounter,
} from './game/drainRescueEngine';
import { drainGiveOrder } from './game/drainRescueCompanions';
import type { CanvasId } from './data/canvases';
import type { CityLocationId } from './data/cityTime';
import type { RelicId } from './data/relics';
import type { RumourId } from './data/rumours';
import { paintCanvas, useCanvas } from './game/canvasesLogic';
import { visitCityLocation } from './game/cityTimeLogic';
import { NIGHT_BLEEDS, type NightBleedId } from './game/nightBleed';
import { rechargeRelic, useRelic } from './game/relicsLogic';
import { confessRumour, repeatRumour } from './game/rumoursLogic';
import { discoverThirtiethClue, restoreThirtiethName } from './game/thirtiethNameLogic';
import { getTodaysRainSeed } from './game/rng';
import { resolveSeededStoryNode, seededGuardCondition } from './game/seedVariationResolver';
import { sound, type MusicMood } from './game/sound';
import { deleteSlot, listSaveSlots, loadFromSlot, saveToSlot } from './game/storage';
import type {
  CombatMenuCategory,
  GameState,
  PartyMode,
  ReplayModeId,
  SaveSlotSummary,
  StoryChoice,
} from './types/game';

type ActiveModal =
  | null
  | { kind: 'save_load'; mode: 'save' | 'load' | 'both' }
  | { kind: 'ledger' }
  | { kind: 'city' }
  | { kind: 'audio' }
  | { kind: 'tutorial' }
  | { kind: 'chapters' };

export default function App() {
  const [screenMode, setScreenMode] = useState<'title' | 'new_game'>('title');
  const [seedInput, setSeedInput] = useState<string>(() => getTodaysRainSeed());
  const [trustPreset, setTrustPreset] = useState<'mixed' | 'loyal' | 'balanced'>('mixed');
  const [partyMode, setPartyModeState] = useState<PartyMode>('two');
  const [starterParty, setStarterParty] = useState<CompanionId[]>(['kale', 'philo']);
  const [replayMode, setReplayMode] = useState<ReplayModeId>('standard');
  const [game, setGame] = useState<GameState | null>(null);
  const [slots, setSlots] = useState<SaveSlotSummary[]>(() => listSaveSlots());
  const [modal, setModal] = useState<ActiveModal>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [muted, setMuted] = useState<boolean>(() => sound.muted);

  // Night colour-bleed & ordered-dither warp controller (bleeds in, holds, drains back to B&W+red)
  const [activeBleed, setActiveBleed] = useState<NightBleedId>('none');
  const [bleedIntensity, setBleedIntensity] = useState(0);
  const bleedRafRef = useRef<number | null>(null);

  const triggerBleed = useCallback((id: NightBleedId) => {
    if (bleedRafRef.current !== null) {
      window.cancelAnimationFrame(bleedRafRef.current);
      bleedRafRef.current = null;
    }
    const spec = NIGHT_BLEEDS[id];
    if (id === 'none' || spec.durationMs === 0) {
      setActiveBleed('none');
      setBleedIntensity(0);
      return;
    }
    sound.magic();
    setActiveBleed(id);
    const start = performance.now();
    const total = spec.durationMs;

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / total);
      // Bleed in (0..0.22), hold & warp (0.22..0.68), drain away cleanly (0.68..1.0)
      let intensity = 0;
      if (t < 0.22) intensity = t / 0.22;
      else if (t < 0.68) intensity = 1;
      else intensity = Math.max(0, 1 - (t - 0.68) / 0.32);

      setBleedIntensity(intensity);
      if (t < 1) {
        bleedRafRef.current = window.requestAnimationFrame(step);
      } else {
        setActiveBleed('none');
        setBleedIntensity(0);
        bleedRafRef.current = null;
      }
    };
    bleedRafRef.current = window.requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    return () => {
      if (bleedRafRef.current !== null) {
        window.cancelAnimationFrame(bleedRafRef.current);
      }
    };
  }, []);

  // Keep mute button synced with AudioMixerModal and unlock Web Audio on first user gesture
  useEffect(() => {
    const unsub = sound.subscribe(() => setMuted(sound.muted));
    const unlock = () => {
      sound.ensureStarted();
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      unsub();
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  // Crossfade Web Audio bed smoothly whenever the scene, encounter, or colour bleed shifts
  useEffect(() => {
    let mood: MusicMood = 'jazz';
    if (activeBleed !== 'none') {
      mood = 'magic';
    } else if (!game) {
      mood = 'jazz';
    } else if (
      game.pendingWarning ||
      game.screen === 'COMBAT' ||
      game.screen === 'GRID_COMBAT' ||
      game.screen === 'CARD_DUEL'
    ) {
      mood = 'dread';
    } else if (game.screen === 'SUMMARY') {
      mood = 'investigation';
    } else if (game.screen === 'STORY') {
      if (
        game.currentNodeId === 'ch1_room19' ||
        game.currentNodeId === 'ch4_sluice_archive' ||
        game.currentNodeId === 'ch4_records_lsd'
      ) {
        mood = 'investigation';
      } else if (
        game.currentNodeId.includes('confession') ||
        game.currentNodeId.includes('interlude') ||
        game.currentNodeId.startsWith('ch5_') ||
        game.currentNodeId.startsWith('end_')
      ) {
        mood = 'dread';
      } else {
        mood = 'jazz';
      }
    }
    sound.setSceneMood(mood, 1.8);
  }, [activeBleed, game?.screen, game?.currentNodeId, Boolean(game?.pendingWarning)]);

  // Persist last ending lie for the next Second Draft run when Chapter 1 completes
  useEffect(() => {
    if (!game || game.screen !== 'SUMMARY' || !game.flags.ch1_complete) return;
    const unconfessed = FIVE_LIES.find((l) => !game.flags[l.flag]);
    const validLieIds: Array<LastRunMeta['lieId']> = [
      'room19',
      'brother',
      'sober',
      'mural',
      'disappear',
    ];
    const lieId: LastRunMeta['lieId'] =
      unconfessed && validLieIds.includes(unconfessed.id as LastRunMeta['lieId'])
        ? (unconfessed.id as LastRunMeta['lieId'])
        : 'room19';
    const evalEnd = evaluateEndings(game);
    saveLastRunMeta({
      lieId,
      endingLabel: evalEnd.forcedEnding === 'better_man' ? 'The Better Man' : 'Open Ending',
      seed: game.seed,
      savedAt: new Date().toISOString(),
    });
  }, [game?.screen, game?.flags.ch1_complete, game?.seed]);

  const hasAnySave = slots.some((s) => s.exists);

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

  useEffect(() => {
    if (!game || game.screen !== 'COMBAT' || !game.combat) return;
    const { turn, bargainOffer } = game.combat;
    if (bargainOffer?.active) return;

    if (turn === 'nira') {
      const timer = window.setTimeout(() => {
        setGame((prev) => {
          if (!prev || prev.screen !== 'COMBAT' || prev.combat?.turn !== 'nira') return prev;
          const next = resolveAoifeTurn(prev);
          if (next.screen === 'SUMMARY') sound.success();
          return next;
        });
      }, 520);
      return () => window.clearTimeout(timer);
    }

    if (turn === 'enemy') {
      const timer = window.setTimeout(() => {
        setGame((prev) => {
          if (!prev || prev.screen !== 'COMBAT' || prev.combat?.turn !== 'enemy') return prev;
          const prevScars = prev.scars.length;
          const next = resolveEnemyTurn(prev);
          if (next.scars.length > prevScars) sound.scar();
          else sound.hit();
          return next;
        });
      }, 650);
      return () => window.clearTimeout(timer);
    }
  }, [game]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (e.key === 'Escape' && modal) {
        e.preventDefault();
        setModal(null);
        return;
      }
      if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        toggleMute();
        return;
      }
      if (!game) return;
      if (e.key.toLowerCase() === 'i' || e.key.toLowerCase() === 'j') {
        e.preventDefault();
        setModal((m) => (m?.kind === 'ledger' ? null : { kind: 'ledger' }));
      } else if (e.key.toLowerCase() === 't') {
        e.preventDefault();
        setModal((m) => (m?.kind === 'city' ? null : { kind: 'city' }));
      } else if (e.key.toLowerCase() === 's' && !e.shiftKey) {
        e.preventDefault();
        openSaveLoad('both');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [game, modal, openSaveLoad, toggleMute]);

  const handleStoryChoice = useCallback(
    (choice: StoryChoice) => {
      if (choice.id === 'zoya_take_drug') triggerBleed('cocaine');
      else if (choice.id === 'ch2_take_mushrooms') triggerBleed('mushrooms');
      else if (choice.id === 'ch3_take_mdma') triggerBleed('mdma');
      else if (choice.id === 'ch4_take_lsd') triggerBleed('lsd');
      else if (choice.id === 'ch5_dmt_ink') triggerBleed('dmt');

      setGame((prev) => {
        if (!prev) return prev;
        const prevScars = prev.scars.length;
        const next = applyStoryChoice(prev, choice);
        if (choice.id === 'ch2_start_grid_fight') {
          sound.dice();
          return startDrainRescueEncounter(next);
        }
        if (choice.id === 'ch4_start_grid_brant') {
          sound.dice();
          const configured = { ...next, flags: { ...next.flags, ch4_guard_condition: seededGuardCondition(prev) } };
          return startGridGalleryEncounter(configured);
        }
        if (choice.id === 'ch3_start_card_duel') {
          sound.dice();
          return startCardDuelEncounter(next, 'better_milo');
        }
        if (choice.id === 'ch5_start_sable_duel') {
          sound.dice();
          return startCardDuelEncounter(next, 'sable');
        }
        if (next.scars.length > prevScars) sound.scar();
        else if (choice.startCombat) sound.dice();
        else if (choice.id.includes('confess_') && choice.id.endsWith('_yes')) sound.success();
        else if (choice.id === 'confess_all_kept_here') sound.success();
        else if (choice.nextNodeId && choice.nextNodeId !== prev.currentNodeId) {
          sound.footsteps(3, choice.nextNodeId === 'ch1_room19' ? 'stairs' : 'wet');
        } else sound.click();
        return next;
      });
    },
    [triggerBleed]
  );

  const handleAdvanceLine = useCallback(() => {
    sound.click();
    setGame((prev) => {
      if (!prev) return prev;
      const node = OPENING_NODES[prev.currentNodeId];
      if (!node) return prev;
      return {
        ...prev,
        seenLineCount: Math.min(node.lines.length, prev.seenLineCount + 1),
      };
    });
  }, []);

  const handleCombatMenu = useCallback((menu: CombatMenuCategory) => {
    sound.click();
    setGame((prev) => (prev?.combat ? { ...prev, combat: { ...prev.combat, menu } } : prev));
  }, []);

  const handleStrike = useCallback((enemyId: 'more' | 'jadhav') => {
    sound.hit();
    setGame((prev) => {
      if (!prev) return prev;
      const next = resolvePlayerStrike(prev, enemyId);
      if (next.screen === 'SUMMARY') sound.success();
      return next;
    });
  }, []);

  const handleTalk = useCallback((talkId: string) => {
    sound.dice();
    setGame((prev) => {
      if (!prev) return prev;
      const next = resolvePlayerTalk(prev, talkId);
      if (next.screen === 'SUMMARY') sound.success();
      return next;
    });
  }, []);

  const handleLook = useCallback((enemyId: 'more' | 'jadhav') => {
    sound.dice();
    setGame((prev) => (prev ? resolvePlayerLook(prev, enemyId) : prev));
  }, []);

  const handleSceneTrick = useCallback((trickId: string) => {
    sound.click();
    setGame((prev) => {
      if (!prev) return prev;
      const next = resolveSceneTrick(prev, trickId);
      if (next.screen === 'SUMMARY') sound.success();
      return next;
    });
  }, []);

  const handleUseItem = useCallback((itemId: string) => {
    sound.click();
    setGame((prev) => {
      if (!prev) return prev;
      const next = resolveUsePocketItem(prev, itemId);
      if (next.screen === 'SUMMARY') sound.success();
      return next;
    });
  }, []);

  const handleRun = useCallback(() => {
    sound.dice();
    setGame((prev) => {
      if (!prev) return prev;
      const next = resolvePlayerRun(prev);
      if (next.screen === 'SUMMARY') sound.success();
      return next;
    });
  }, []);

  const handleBargain = useCallback((accept: boolean) => {
    sound.click();
    setGame((prev) => (prev ? resolveBargain(prev, accept) : prev));
  }, []);

  const handleUniversalRescue = useCallback((choiceId: string) => {
    sound.success();
    setGame((prev) => (prev ? (prev.drainRescue ? drainResolveRescue(prev, choiceId) : resolveUniversalRescue(prev, choiceId)) : prev));
  }, []);

  const handleMenuOrder = useCallback((companionId: CompanionId, orderId: string) => {
    sound.dice();
    setGame((prev) => {
      if (!prev) return prev;
      const prevScars = prev.scars.length;
      const next = resolveMenuCompanionOrder(prev, companionId, orderId);
      if (next.scars.length > prevScars) sound.scar();
      else if (next.screen === 'SUMMARY') sound.success();
      return next;
    });
  }, []);

  const handleGridMove = useCallback((x: number, y: number) => {
    sound.footsteps(2, 'bar');
    setGame((prev) => {
      if (!prev) return prev;
      const next = prev.drainRescue ? drainMoveMilo(prev, x, y) : gridMoveMilo(prev, x, y);
      if (next.screen === 'SUMMARY') sound.success();
      return next;
    });
  }, []);

  const handleGridAttack = useCallback((enemyId: string) => {
    sound.hit();
    setGame((prev) => {
      if (!prev) return prev;
      const next = prev.drainRescue ? drainAttackPursuer(prev, enemyId) : gridAttackEnemy(prev, enemyId);
      if (next.screen === 'SUMMARY') sound.success();
      return next;
    });
  }, []);

  const handleGridScenery = useCallback((trickId: string) => {
    sound.click();
    setGame((prev) => {
      if (!prev) return prev;
      const next = prev.drainRescue ? drainUseAction(prev, trickId) : gridUseScenery(prev, trickId);
      if (next.screen === 'SUMMARY') sound.success();
      return next;
    });
  }, []);

  const handleGridOrder = useCallback((companionId: CompanionId, orderId: string) => {
    sound.dice();
    setGame((prev) => {
      if (!prev) return prev;
      const prevScars = prev.scars.length;
      const next = prev.drainRescue ? drainGiveOrder(prev, companionId, orderId) : gridGiveOrder(prev, companionId, orderId);
      if (next.scars.length > prevScars) sound.scar();
      else if (next.screen === 'SUMMARY') sound.success();
      return next;
    });
  }, []);

  const handleGridEndTurn = useCallback(() => {
    sound.hit();
    setGame((prev) => {
      if (!prev) return prev;
      const prevScars = prev.scars.length;
      const next = prev.drainRescue ? drainEndTurn(prev) : gridEndTurn(prev);
      if (next.scars.length > prevScars) sound.scar();
      else if (next.screen === 'SUMMARY') sound.success();
      return next;
    });
  }, []);

  const handleGridBargain = useCallback((accept: boolean) => {
    sound.click();
    setGame((prev) => (prev ? gridBargain(prev, accept) : prev));
  }, []);

  const handlePlayCard = useCallback(
    (cardId: 'truth' | 'lie' | 'bluff' | 'threat' | 'silence', ashamedIndex?: number) => {
      sound.dice();
      setGame((prev) => {
        if (!prev) return prev;
        const prevScars = prev.scars.length;
        const next = playCardDuelCard(prev, cardId, ashamedIndex);
        if (next.scars.length > prevScars) sound.scar();
        else if (next.screen === 'SUMMARY') sound.success();
        return next;
      });
    },
    []
  );

  const handleCardScenery = useCallback(() => {
    sound.click();
    setGame((prev) => {
      if (!prev) return prev;
      const next = cardUseScenery(prev);
      if (next.screen === 'SUMMARY') sound.success();
      return next;
    });
  }, []);

  const handleCardOrder = useCallback((companionId: CompanionId, orderId: string) => {
    sound.dice();
    setGame((prev) => {
      if (!prev) return prev;
      const prevScars = prev.scars.length;
      const next = cardGiveOrder(prev, companionId, orderId);
      if (next.scars.length > prevScars) sound.scar();
      else if (next.screen === 'SUMMARY') sound.success();
      return next;
    });
  }, []);

  const handleCardBargain = useCallback((accept: boolean) => {
    sound.click();
    setGame((prev) => (prev ? cardBargain(prev, accept) : prev));
  }, []);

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
      const seed =
        replayMode === 'todays_rain'
          ? getTodaysRainSeed()
          : seedInput.trim() || getTodaysRainSeed();
      const base = createNewGame(seed, partyMode, starterParty, replayMode);
      setModal(null);
      setSeedInput(base.seed);
      if (target === 'ch1_police_fight') {
        sound.dice();
        setGame(startPoliceEncounter(base));
        return;
      }
      if (target === 'ch1_summary') {
        sound.success();
        setGame({
          ...base,
          screen: 'SUMMARY',
          lastOutcome: 'talked_down',
          summaryNote: 'Chapter 1 summary preview opened from Chapter Select.',
        });
        return;
      }
      const node = OPENING_NODES[target] ?? OPENING_NODES.ch1_flat;
      const chTitles: Record<number, string> = {
        1: 'Room 19',
        2: 'He Looked Fine',
        3: 'Ninety Days',
        4: 'Underpainting',
        5: 'Roll Call',
      };
      sound.footsteps(3, target === 'ch1_room19' ? 'stairs' : 'wet');
      setGame({
        ...base,
        screen: 'STORY',
        chapter: node.chapter,
        chapterTitle: chTitles[node.chapter] ?? 'Room 19',
        day: node.chapter,
        currentNodeId: node.id,
        location: node.location,
        timeOfDay: node.timeOfDay,
        clockLabel: node.clockLabel,
        seenLineCount: node.lines.length,
        flags: {
          ...base.flags,
          ...(target === 'ch1_philos_bar' ? { room_photos: true, ledger_page: true } : {}),
          ...(node.chapter >= 5 ? { proof_order: true, register: 'whole' } : {}),
        },
      });
    },
    [seedInput, partyMode, starterParty, replayMode]
  );

  const activeStoryNode = game && game.screen === 'STORY' && OPENING_NODES[game.currentNodeId]
    ? resolveSeededStoryNode(game, OPENING_NODES[game.currentNodeId])
    : null;
  const activeStoryState = game && activeStoryNode
    ? { ...game, location: activeStoryNode.location, timeOfDay: activeStoryNode.timeOfDay, clockLabel: activeStoryNode.clockLabel }
    : null;

  const pocketsUsed = game ? getPocketSlotsUsed(game.pockets) : 0;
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
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 py-2 sm:flex-nowrap sm:gap-8 sm:px-5 sm:py-3">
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
              <nav className="order-3 flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs font-bold text-[#FFFFFF] sm:order-none sm:w-auto sm:justify-start sm:gap-6 sm:text-sm" aria-label="Game controls">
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
                Ch. {game.chapter}: {game.chapterTitle} · Day {game.day} ({activeStoryNode?.timeOfDay ?? game.timeOfDay}, {activeStoryNode?.clockLabel ?? game.clockLabel})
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
            {game.screen === 'STORY' && activeStoryNode && activeStoryState && (
              <StoryView
                state={activeStoryState}
                node={activeStoryNode}
                bleed={activeBleed}
                bleedIntensity={bleedIntensity}
                onAdvanceLine={handleAdvanceLine}
                onChoose={handleStoryChoice}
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
                onAoifeRescue={handleUniversalRescue}
              />
            )}

            {game.screen === 'GRID_COMBAT' && (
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

      <Chapter5BetrayalHost state={game} setGame={setGame} />

      {game?.pendingWarning && (
        <WarningSceneModal
          warning={game.pendingWarning}
          bleed={activeBleed}
          bleedIntensity={bleedIntensity}
          chapter5ConfrontationFollows={Boolean(
            game.chapter5Betrayals?.queue.some((id) => id === game.pendingWarning?.companionId)
          )}
          onResolve={handleResolveWarning}
        />
      )}
    </div>
  );
}
