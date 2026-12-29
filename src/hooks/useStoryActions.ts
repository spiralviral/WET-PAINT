import { useCallback, type Dispatch, type SetStateAction } from 'react';
import { FIVE_LIES } from '../data/alignmentAndJournal';
import type { CompanionId } from '../data/companions';
import { CH5_BETRAYAL_VIGNETTES } from '../data/chapterSeedVariations';
import { OPENING_NODES } from '../data/story';
import type { StoryChoice, GameState } from '../types/game';
import { applyStoryChoice, getEffectiveSkill } from '../game/engine';
import { startDrainRescueEncounter } from '../game/drainRescueEngine';
import { startCardDuelEncounter, startGridGalleryEncounter } from '../game/extraCombatEngine';
import { rollDie } from '../game/rng';
import { sound } from '../game/sound';
import type { NightBleedId } from '../game/nightBleed';

export function useStoryActions(
  setGame: Dispatch<SetStateAction<GameState | null>>,
  triggerBleed: (id: NightBleedId) => void,
) {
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
  return {
    handleStoryChoice, handleAdvanceLine, handleRevealAllLines, handleBetrayalWinBack,
  };
}
