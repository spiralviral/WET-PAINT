import { useEffect, useState } from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';
import { sound, type MusicMood, type VolumeChannel, type VolumeSettings } from '../game/sound';

interface AudioMixerModalProps {
  onClose: () => void;
}

const SLIDERS: Array<{ channel: VolumeChannel; label: string; hint: string }> = [
  { channel: 'master', label: 'Master volume', hint: 'Overall output level for every cue and bed.' },
  {
    channel: 'jazz',
    label: 'Noir jazz',
    hint: 'Slow D-minor brushed drums, walking upright bass, and muted horn lead.',
  },
  {
    channel: 'drone',
    label: 'Eerie drones',
    hint: 'Investigation resonance, wet-paint magic shimmer, and dread heartbeat.',
  },
  {
    channel: 'rain',
    label: 'Monsoon rain',
    hint: 'Escalates from Ch. 1 drizzle to Ch. 5 gale and sunrise bay wash.',
  },
  {
    channel: 'foley',
    label: 'Ambience & foley',
    hint: 'Train horns, exact coins, frogs, clinic hum, bronze bell, thunder & shutters.',
  },
  {
    channel: 'footsteps',
    label: 'Footsteps',
    hint: 'Wet pavement, bar wood, and stairwell steps between scenes.',
  },
  { channel: 'dice', label: 'Dice', hint: 'Multi-bounce bone/bakelite clatter on risky checks.' },
  { channel: 'hits', label: 'Hits & scars', hint: 'Punches, impacts, and iron scar slams.' },
];

const MOOD_LABELS: Record<MusicMood, { label: string; detail: string }> = {
  jazz: { label: 'Noir jazz', detail: 'City, bars & conversations' },
  investigation: { label: 'Investigation', detail: 'Searching rooms & clues' },
  magic: { label: 'Magic', detail: 'Relics, canvases & colour bleeds' },
  dread: { label: 'Dread', detail: 'Fights, warnings & confessions' },
};

export function AudioMixerModal({ onClose }: AudioMixerModalProps) {
  const [muted, setMuted] = useState<boolean>(() => sound.muted);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => sound.reducedMotion);
  const [volumes, setVolumes] = useState<VolumeSettings>(() => sound.volumes);
  const [mood, setMood] = useState<MusicMood>(() => sound.mood);
  const [started, setStarted] = useState<boolean>(() => sound.isStarted);

  useEffect(() => {
    sound.ensureStarted();
    setStarted(sound.isStarted);
    return sound.subscribe(() => {
      setMuted(sound.muted);
      setReducedMotion(sound.reducedMotion);
      setVolumes(sound.volumes);
      setMood(sound.mood);
      setStarted(sound.isStarted);
    });
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 dither-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="audio-mixer-title"
    >
      <div className="panel-frame flex max-h-[92vh] w-full max-w-2xl flex-col text-[#FFFFFF]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b-2 border-[#FFFFFF] p-5">
          <div>
            <h2 id="audio-mixer-title" className="font-display text-3xl font-black tracking-tight">
              Audio & Foley Mixer
            </h2>
            <p className="mt-1 font-mono text-xs">
              100% live Web Audio synthesis · Zero audio files · Saved locally
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="noir-btn flex h-11 w-11 shrink-0 items-center justify-center border-2 border-[#FFFFFF] bg-[#000000] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
            aria-label="Close audio mixer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-5">
          {/* Active bed + Mute / Reset */}
          <div className="flex flex-wrap items-center justify-between gap-3 caption-box p-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#E01616]">
                Active scene bed · {started ? 'Playing' : 'Ready'}
              </div>
              <div className="font-display text-xl font-black">
                {MOOD_LABELS[mood].label}{' '}
                <span className="font-sans text-sm font-normal">({MOOD_LABELS[mood].detail})</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  sound.ensureStarted();
                  sound.muted = !muted;
                }}
                className="noir-btn flex min-h-[40px] items-center gap-1.5 border-2 border-[#000000] bg-[#000000] px-3 py-1.5 text-xs font-bold text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
              >
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                {muted ? 'Unmute' : 'Mute all'}
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.reducedMotion = !reducedMotion;
                }}
                className="noir-btn min-h-[40px] border-2 border-[#000000] bg-[#FFFFFF] px-3 py-1.5 text-xs font-bold text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF]"
              >
                {reducedMotion ? 'Motion: Off' : 'Motion: On'}
              </button>
              <button
                type="button"
                onClick={() => sound.resetVolumes()}
                className="noir-btn min-h-[40px] border-2 border-[#000000] bg-[#FFFFFF] px-3 py-1.5 text-xs font-bold text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF]"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Separate volume sliders */}
          <div className="space-y-4">
            {SLIDERS.map(({ channel, label, hint }) => {
              const pct = Math.round(volumes[channel] * 100);
              return (
                <div key={channel} className="space-y-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <label
                      htmlFor={`audio-slider-${channel}`}
                      className="text-sm font-bold tracking-tight"
                    >
                      {label}
                    </label>
                    <span className="font-mono text-xs font-bold tabular-nums">{pct}%</span>
                  </div>
                  <input
                    id={`audio-slider-${channel}`}
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={pct}
                    onChange={(e) => {
                      sound.ensureStarted();
                      sound.setVolume(channel, Number(e.target.value) / 100);
                    }}
                    className="noir-slider"
                  />
                  <p className="text-xs font-mono leading-snug">{hint}</p>
                </div>
              );
            })}
          </div>

          {/* Live crossfade preview */}
          <div className="border-t-2 border-[#FFFFFF] pt-4 space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider">
              Audition scene crossfade
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['jazz', 'investigation', 'magic', 'dread'] as MusicMood[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    sound.ensureStarted();
                    sound.setSceneMood(m, 1.4);
                  }}
                  className={`noir-btn min-h-[40px] border-2 px-2.5 py-1.5 text-xs font-bold ${
                    mood === m
                      ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
                      : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]'
                  }`}
                >
                  {MOOD_LABELS[m].label}
                </button>
              ))}
            </div>
          </div>

          {/* Instant SFX audition */}
          <div className="border-t-2 border-[#FFFFFF] pt-4 space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider">Test foley cues</div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => sound.footsteps(3, 'wet')}
                className="noir-btn min-h-[40px] border-2 border-[#FFFFFF] bg-[#000000] px-3 py-1.5 text-xs font-bold hover:bg-[#FFFFFF] hover:text-[#000000]"
              >
                Wet footsteps
              </button>
              <button
                type="button"
                onClick={() => sound.footsteps(3, 'stairs')}
                className="noir-btn min-h-[40px] border-2 border-[#FFFFFF] bg-[#000000] px-3 py-1.5 text-xs font-bold hover:bg-[#FFFFFF] hover:text-[#000000]"
              >
                Stairs
              </button>
              <button
                type="button"
                onClick={() => sound.dice()}
                className="noir-btn min-h-[40px] border-2 border-[#FFFFFF] bg-[#000000] px-3 py-1.5 text-xs font-bold hover:bg-[#FFFFFF] hover:text-[#000000]"
              >
                Dice roll
              </button>
              <button
                type="button"
                onClick={() => sound.hit()}
                className="noir-btn min-h-[40px] border-2 border-[#FFFFFF] bg-[#000000] px-3 py-1.5 text-xs font-bold hover:bg-[#FFFFFF] hover:text-[#000000]"
              >
                Hit
              </button>
              <button
                type="button"
                onClick={() => sound.scar()}
                className="noir-btn min-h-[40px] border-2 border-[#E01616] bg-[#000000] px-3 py-1.5 text-xs font-bold text-[#E01616] hover:bg-[#E01616] hover:text-[#FFFFFF]"
              >
                Scar slam
              </button>
              <button
                type="button"
                onClick={() => sound.magic()}
                className="noir-btn min-h-[40px] border-2 border-[#FFFFFF] bg-[#000000] px-3 py-1.5 text-xs font-bold hover:bg-[#FFFFFF] hover:text-[#000000]"
              >
                Magic sweep
              </button>
              <button
                type="button"
                onClick={() => sound.playSceneFoley('train_horn')}
                className="noir-btn min-h-[40px] border-2 border-[#FFFFFF] bg-[#000000] px-3 py-1.5 text-xs font-bold hover:bg-[#FFFFFF] hover:text-[#000000]"
              >
                Train horn
              </button>
              <button
                type="button"
                onClick={() => sound.playSceneFoley('coins')}
                className="noir-btn min-h-[40px] border-2 border-[#FFFFFF] bg-[#000000] px-3 py-1.5 text-xs font-bold hover:bg-[#FFFFFF] hover:text-[#000000]"
              >
                Exact coins
              </button>
              <button
                type="button"
                onClick={() => sound.playSceneFoley('bell_toll')}
                className="noir-btn min-h-[40px] border-2 border-[#FFFFFF] bg-[#000000] px-3 py-1.5 text-xs font-bold hover:bg-[#FFFFFF] hover:text-[#000000]"
              >
                Bronze bell
              </button>
              <button
                type="button"
                onClick={() => sound.playSceneFoley('thunder')}
                className="noir-btn min-h-[40px] border-2 border-[#FFFFFF] bg-[#000000] px-3 py-1.5 text-xs font-bold hover:bg-[#FFFFFF] hover:text-[#000000]"
              >
                Thunder
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
