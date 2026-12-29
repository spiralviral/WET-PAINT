/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import { AudioMixerModal } from './components/AudioMixerModal';
import { useDrainRescueActions } from './hooks/useDrainRescueActions';
import { CardDuelView } from './components/CardDuelView';
import { ChapterSelectModal, type Chapter1JumpTarget } from './components/ChapterSelectModal';
import { CityMapModal } from './components/CityMapModal';
import { CombatView } from './components/CombatView';
import { GridCombatView } from './components/GridCombatView';
import { DrainRescueView } from './components/DrainRescueView';
import { SaveLoadModal } from './components/SaveLoadModal';
import { SideLedgerModal } from './components/SideLedgerModal';
import { StoryView } from './components/StoryView';
import { SummaryView } from './components/SummaryView';
import { TitleScreen } from './components/TitleScreen';
import { TutorialModal } from './components/TutorialModal';
import { WarningSceneModal } from './components/WarningSceneModal';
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
  getEffectiveSkill,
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
import { startDrainRescueEncounter } from './game/drainRescueEngine';
import type { CanvasId } from './data/canvases';
import { CH5_BETRAYAL_VIGNETTES } from './data/chapterSeedVariations';
import type { CityLocationId } from './data/cityTime';
import type { RelicId } from './data/relics';
import type { RumourId } from './data/rumours';
import { paintCanvas, useCanvas } from './game/canvasesLogic';
import { buildChapterFixture } from './game/chapterFixtures';
import { visitCityLocation } from './game/cityTimeLogic';
import { NIGHT_BLEEDS, type NightBleedId } from './game/nightBleed';
import { rechargeRelic, useRelic } from './game/relicsLogic';
import { confessRumour, repeatRumour } from './game/rumoursLogic';
import { getSceneAtmosphereProfile } from './game/sceneProfiles';
import { discoverThirtiethClue, restoreThirtiethName } from './game/thirtiethNameLogic';
import { getTodaysRainSeed, rollDie } from './game/rng';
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
  const drainActions = useDrainRescueActions(setGame);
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

  // Track last story node that played an entry foley cue so re-renders never spam audio
  const lastFoleyNodeRef = useRef<string | null>(null);

  // Crossfade Web Audio bed, monsoon intensity, and chapter entry foley deterministically
  useEffect(() => {
    let mood: MusicMood = 'jazz';
    let rainIntensity = 0.34;
    let entryFoley: ReturnType<typeof getSceneAtmosphereProfile>['entryFoley'] = undefined;
    let foleyKey: string | null = null;

    if (activeBleed !== 'none') {
      mood = 'magic';
      rainIntensity = 0.55;
    } else if (!game) {
      mood = 'jazz';
      rainIntensity = 0.34;
    } else {
      const profile = getSceneAtmosphereProfile(game.currentNodeId, game.chapter);
      if (
        game.pendingWarning ||
        game.screen === 'COMBAT' ||
        game.screen === 'GRID_COMBAT' ||
        game.screen === 'CARD_DUEL'
      ) {
        mood = 'dread';
        rainIntensity = Math.max(profile.rainIntensity, 0.72);
      } else if (game.screen === 'SUMMARY') {
        mood = 'investigation';
        rainIntensity = 0.3;
      } else if (game.screen === 'STORY') {
        mood = profile.mood;
        rainIntensity = profile.rainIntensity;
        entryFoley = profile.entryFoley;
        foleyKey = game.currentNodeId;
      }
    }

    sound.setSceneMood(mood, 1.8);
    sound.setWeatherIntensity(rainIntensity, 1.4);
    if (foleyKey && entryFoley && lastFoleyNodeRef.current !== foleyKey) {
      lastFoleyNodeRef.current = foleyKey;
      sound.playSceneFoley(entryFoley);
    } else if (!game) {
      lastFoleyNodeRef.current = null;
    }
  }, [activeBleed, game?.screen, game?.currentNodeId, game?.chapter, Boolean(game?.pendingWarning)]);

  // Persist last ending lie for the next Second Draft run when Chapter 1 or the full game completes
  useEffect(() => {
    if (!game) return;
    const isComplete = Boolean(game.flags.ch1_complete || game.flags.game_complete);
    if (!isComplete || (game.screen !== 'SUMMARY' && !game.currentNodeId.startsWith('end_'))) return;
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
      endingLabel:
        evalEnd.forcedEnding === 'better_man' || game.currentNodeId === 'end_better_man'
          ? 'The Better Man'
          : game.currentNodeId === 'end_names_read'
            ? 'The Names Read Out'
            : game.currentNodeId === 'end_official_truth'
              ? 'The Official Truth'
              : game.currentNodeId === 'end_broken_bell'
                ? 'The Broken Bell'
                : game.currentNodeId === 'end_new_registrar'
                  ? 'The New Registrar'
                  : 'Open Ending',
      seed: game.seed,
      savedAt: new Date().toISOString(),
    });
  }, [game?.screen, game?.currentNodeId, game?.flags.ch1_complete, game?.flags.game_complete, game?.seed]);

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
          return startGridGalleryEncounter(next);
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

  const handleRevealAllLines = useCallback(() => {
    sound.click();
    setGame((prev) => {
      if (!prev) return prev;
      const node = OPENING_NODES[prev.currentNodeId];
      if (!node) return prev;
      return {
        ...prev,
        seenLineCount: node.lines.length,
      };
    });
  }, []);

  const handleBetrayalWinBack = useCallback((companionId: CompanionId) => {
    sound.dice();
    setGame((prev) => {
      if (!prev || companionId === 'nira') return prev;
      const vignette = CH5_BETRAYAL_VIGNETTES[companionId];
      if (!vignette) return prev;
      const mouth = getEffectiveSkill(prev, 'mouth');
      const rolled = rollDie(prev.rng, 20);
      const total = rolled.value + mouth;
      const success = total >= 12;
      const entry = {
        id: prev.nextRollId,
        label: `Plain truth — ${vignette.name}`,
        die: 'd20' as const,
        rolls: [rolled.value],
        modifier: mouth,
        modifierLabel: 'Mouth',
        target: 12,
        total,
        outcome: success ? 'Won back at Trust 3.' : `${vignette.name} turned away.`,
        atScene: prev.location,
      };
      if (success) sound.success();
      else sound.hit();
      return {
        ...prev,
        rng: rolled.rng,
        latestRoll: entry,
        rollLog: [entry, ...prev.rollLog].slice(0, 40),
        nextRollId: prev.nextRollId + 1,
        trust: {
          ...prev.trust,
          [companionId]: success ? Math.max(3, prev.trust[companionId] ?? 0) : (prev.trust[companionId] ?? 0),
        },
        companionStatus: {
          ...prev.companionStatus,
          [companionId]: success ? 'active' : 'left',
        },
        lastReaction: success
          ? {
              title: `${vignette.name} stays`,
              text: vignette.winBackNote,
              effectLine: `${vignette.name} Trust raised to ${Math.max(3, prev.trust[companionId] ?? 0)}.`,
            }
          : {
              title: `${vignette.name} turns away`,
              text: `${vignette.name} shakes their head and disappears into the bellhouse crowd.`,
              effectLine: `${vignette.name} left the bellhouse.`,
            },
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
    setGame((prev) => (prev ? resolveUniversalRescue(prev, choiceId) : prev));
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
      const next = gridMoveMilo(prev, x, y);
      if (next.screen === 'SUMMARY') sound.success();
      return next;
    });
  }, []);

  const handleGridAttack = useCallback((enemyId: string) => {
    sound.hit();
    setGame((prev) => {
      if (!prev) return prev;
      const next = gridAttackEnemy(prev, enemyId);
      if (next.screen === 'SUMMARY') sound.success();
      return next;
    });
  }, []);

  const handleGridScenery = useCallback((trickId: string) => {
    sound.click();
    setGame((prev) => {
      if (!prev) return prev;
      const next = gridUseScenery(prev, trickId);
      if (next.screen === 'SUMMARY') sound.success();
      return next;
    });
  }, []);

  const handleGridOrder = useCallback((companionId: CompanionId, orderId: string) => {
    sound.dice();
    setGame((prev) => {
      if (!prev) return prev;
      const prevScars = prev.scars.length;
      const next = gridGiveOrder(prev, companionId, orderId);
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
      const next = gridEndTurn(prev);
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
