import { useCallback, useEffect, useRef, useState } from 'react';
import type { GameState } from '../types/game';
import { NIGHT_BLEEDS, type NightBleedId } from '../game/nightBleed';
import { getSceneAtmosphereProfile } from '../game/sceneProfiles';
import { sound } from '../game/sound';
import type { MusicMood } from '../game/soundTypes';

export function useSceneAudioEffects(game: GameState | null) {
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

  const resetSceneFoley = useCallback(() => {
    lastFoleyNodeRef.current = null;
  }, []);

  return { activeBleed, bleedIntensity, triggerBleed, resetSceneFoley };
}
