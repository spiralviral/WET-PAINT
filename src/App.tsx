/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AppView } from './components/AppView';
import { sound } from './game/sound';
import { getTodaysRainSeed } from './game/rng';
import { listSaveSlots } from './game/storage';
import type { CompanionId } from './data/companions';
import type { PartyMode, ReplayModeId, SaveSlotSummary, GameState } from './types/game';
import type { ActiveModal } from './types/app';
import { useDrainRescueActions } from './hooks/useDrainRescueActions';
import { useSceneAudioEffects } from './hooks/useSceneAudioEffects';
import { useSessionActions } from './hooks/useSessionActions';
import { useStoryActions } from './hooks/useStoryActions';
import { useCombatActions } from './hooks/useCombatActions';
import { useCampaignActions } from './hooks/useCampaignActions';
import { useAppEffects } from './hooks/useAppEffects';
import { FIVE_LIES } from './data/alignmentAndJournal';
import { evaluateEndings } from './data/endings';
import { saveLastRunMeta, type LastRunMeta } from './data/replayModes';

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

  const sceneAudio = useSceneAudioEffects(game);
  const session = useSessionActions({
    game, seedInput, trustPreset, partyMode, starterParty, replayMode,
    setGame, setSeedInput, setPartyModeState, setStarterParty, setModal, setSlots, setSaveMessage,
  });
  const story = useStoryActions(setGame, sceneAudio.triggerBleed);
  const combat = useCombatActions(setGame);
  const campaign = useCampaignActions({
    setGame, seedInput, partyMode, starterParty, replayMode, setModal, setSeedInput,
    resetSceneFoley: sceneAudio.resetSceneFoley,
  });

  useEffect(() => {
    const unsubscribe = sound.subscribe(() => setMuted(sound.muted));
    const unlock = () => sound.ensureStarted();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      unsubscribe();
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  useEffect(() => {
    if (!game) return;
    const complete = Boolean(game.flags.ch1_complete || game.flags.game_complete);
    if (!complete || (game.screen !== 'SUMMARY' && !game.currentNodeId.startsWith('end_'))) return;
    const unconfessed = FIVE_LIES.find((lie) => !game.flags[lie.flag]);
    const validLieIds: Array<LastRunMeta['lieId']> = ['room19', 'brother', 'sober', 'mural', 'disappear'];
    const lieId: LastRunMeta['lieId'] =
      unconfessed && validLieIds.includes(unconfessed.id as LastRunMeta['lieId'])
        ? (unconfessed.id as LastRunMeta['lieId'])
        : 'room19';
    const ending = evaluateEndings(game);
    saveLastRunMeta({
      lieId,
      endingLabel:
        ending.forcedEnding === 'better_man' || game.currentNodeId === 'end_better_man'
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

  useAppEffects({
    game,
    setGame,
    modal,
    setModal,
    toggleMute: session.toggleMute,
    openSaveLoad: session.openSaveLoad,
  });

  return (
    <AppView
      screenMode={screenMode}
      setScreenMode={setScreenMode}
      seedInput={seedInput}
      setSeedInput={setSeedInput}
      trustPreset={trustPreset}
      setTrustPreset={setTrustPreset}
      partyMode={partyMode}
      starterParty={starterParty}
      replayMode={replayMode}
      setReplayMode={setReplayMode}
      game={game}
      slots={slots}
      modal={modal}
      setModal={setModal}
      saveMessage={saveMessage}
      muted={muted}
      activeBleed={sceneAudio.activeBleed}
      bleedIntensity={sceneAudio.bleedIntensity}
      drainActions={drainActions}
      refreshSlots={session.refreshSlots}
      openSaveLoad={session.openSaveLoad}
      toggleMute={session.toggleMute}
      {...session}
      {...story}
      {...combat}
      {...campaign}
    />
  );
}
