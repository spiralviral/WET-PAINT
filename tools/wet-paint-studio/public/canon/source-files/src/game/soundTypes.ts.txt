// Procedural offline Web Audio API engine for Wet Paint.
// Zero audio files, zero external URLs — everything synthesized in code.
// Includes:
// - Slow noir jazz (brushed drums, walking upright bass, muted horn-like lead)
// - Eerie ambient drones (investigation, magic, dread) with smooth crossfading
// - Continuous monsoon rain bed with subtle tin-roof / puddle drips
// - Synthesized footsteps, dice clatter, punches/hits, scar slams, magic sweeps
// - Separate persistent volume sliders per channel

export type MusicMood = 'jazz' | 'investigation' | 'magic' | 'dread';
export type VolumeChannel =
  | 'master'
  | 'jazz'
  | 'drone'
  | 'rain'
  | 'foley'
  | 'footsteps'
  | 'dice'
  | 'hits';

export type VolumeSettings = Record<VolumeChannel, number>;

export const DEFAULT_VOLUMES: VolumeSettings = {
  master: 0.78,
  jazz: 0.65,
  drone: 0.62,
  rain: 0.45,
  foley: 0.7,
  footsteps: 0.65,
  dice: 0.78,
  hits: 0.78,
};

export const AUDIO_STORAGE_KEY = 'wet_paint_audio_v1';

interface SavedAudioState {
  muted?: boolean;
  reducedMotion?: boolean;
  volumes?: Partial<VolumeSettings>;
}

export function clamp01(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

export function loadSavedAudio(): { muted: boolean; reducedMotion: boolean; volumes: VolumeSettings } {
  if (typeof window === 'undefined') {
    return { muted: false, reducedMotion: false, volumes: { ...DEFAULT_VOLUMES } };
  }
  try {
    const raw = window.localStorage.getItem(AUDIO_STORAGE_KEY);
    if (!raw) return { muted: false, reducedMotion: false, volumes: { ...DEFAULT_VOLUMES } };
    const parsed = JSON.parse(raw) as SavedAudioState;
    const v = parsed.volumes ?? {};
    return {
      muted: Boolean(parsed.muted),
      reducedMotion: Boolean(parsed.reducedMotion),
      volumes: {
        master: clamp01(v.master ?? DEFAULT_VOLUMES.master),
        jazz: clamp01(v.jazz ?? DEFAULT_VOLUMES.jazz),
        drone: clamp01(v.drone ?? DEFAULT_VOLUMES.drone),
        rain: clamp01(v.rain ?? DEFAULT_VOLUMES.rain),
        foley: clamp01(v.foley ?? DEFAULT_VOLUMES.foley),
        footsteps: clamp01(v.footsteps ?? DEFAULT_VOLUMES.footsteps),
        dice: clamp01(v.dice ?? DEFAULT_VOLUMES.dice),
        hits: clamp01(v.hits ?? DEFAULT_VOLUMES.hits),
      },
    };
  } catch {
    return { muted: false, reducedMotion: false, volumes: { ...DEFAULT_VOLUMES } };
  }
}

export function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// 8-bar slow D-minor noir progression (walking bass roots + chord tones + sparse horn melody)
