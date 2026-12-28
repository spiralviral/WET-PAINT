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

const AUDIO_STORAGE_KEY = 'wet_paint_audio_v1';

interface SavedAudioState {
  muted?: boolean;
  reducedMotion?: boolean;
  volumes?: Partial<VolumeSettings>;
}

function clamp01(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

function loadSavedAudio(): { muted: boolean; reducedMotion: boolean; volumes: VolumeSettings } {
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

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// 8-bar slow D-minor noir progression (walking bass roots + chord tones + sparse horn melody)
const JAZZ_BARS: Array<{
  bass: [number, number, number, number]; // 4 quarter-note MIDI pitches
  chord: number[]; // warm background pad tones (MIDI)
  horn?: Array<{ beat: number; midi: number; dur: number; vel: number }>;
}> = [
  // Dm9
  {
    bass: [38, 41, 45, 44],
    chord: [53, 57, 60, 64],
    horn: [
      { beat: 0.5, midi: 65, dur: 1.5, vel: 0.72 },
      { beat: 2.66, midi: 64, dur: 0.8, vel: 0.55 },
    ],
  },
  // Gm9
  {
    bass: [43, 46, 50, 49],
    chord: [53, 58, 62, 65],
    horn: [{ beat: 0.0, midi: 62, dur: 2.3, vel: 0.65 }],
  },
  // Em7b5
  {
    bass: [40, 43, 46, 44],
    chord: [55, 58, 62, 64],
    horn: [
      { beat: 1.5, midi: 67, dur: 1.1, vel: 0.7 },
      { beat: 3.0, midi: 65, dur: 0.85, vel: 0.6 },
    ],
  },
  // A7alt
  {
    bass: [45, 43, 41, 40],
    chord: [55, 61, 65, 68],
    horn: [{ beat: 0.0, midi: 61, dur: 2.8, vel: 0.68 }],
  },
  // Dm9
  {
    bass: [38, 45, 41, 42],
    chord: [53, 57, 60, 64],
    horn: [{ beat: 2.0, midi: 69, dur: 1.6, vel: 0.75 }],
  },
  // Bbmaj7
  {
    bass: [46, 45, 43, 41],
    chord: [53, 57, 62, 65],
    horn: [
      { beat: 0.33, midi: 67, dur: 1.2, vel: 0.62 },
      { beat: 2.5, midi: 65, dur: 1.1, vel: 0.58 },
    ],
  },
  // Gm6
  {
    bass: [43, 40, 41, 43],
    chord: [52, 55, 58, 62],
    horn: [{ beat: 1.0, midi: 64, dur: 2.1, vel: 0.6 }],
  },
  // A7b9 -> turn back to Dm9
  {
    bass: [45, 40, 43, 39],
    chord: [55, 58, 61, 64],
    horn: [{ beat: 0.66, midi: 62, dur: 1.0, vel: 0.5 }, { beat: 2.33, midi: 60, dur: 1.3, vel: 0.58 }],
  },
];

interface DroneProfile {
  freqs: [number, number, number];
  cutoff: number;
  q: number;
  lfoRate: number;
  gain: number;
  wave: OscillatorType;
  pulseGain: number;
}

const DRONE_PROFILES: Record<'investigation' | 'magic' | 'dread', DroneProfile> = {
  // Hollow fifths & low water tank resonance
  investigation: {
    freqs: [55.0, 55.45, 82.41],
    cutoff: 290,
    q: 2.4,
    lfoRate: 0.08,
    gain: 0.24,
    wave: 'sawtooth',
    pulseGain: 0.0,
  },
  // Tritone shimmer & uncanny wet-paint overtone
  magic: {
    freqs: [73.42, 103.83, 155.56],
    cutoff: 620,
    q: 4.5,
    lfoRate: 0.19,
    gain: 0.22,
    wave: 'triangle',
    pulseGain: 0.02,
  },
  // Dark sub beat & dissonant minor-second tension
  dread: {
    freqs: [46.25, 49.0, 69.3],
    cutoff: 210,
    q: 3.2,
    lfoRate: 0.13,
    gain: 0.28,
    wave: 'sawtooth',
    pulseGain: 0.08,
  },
};

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbSend: GainNode | null = null;

  private masterGain: GainNode | null = null;
  private jazzGain: GainNode | null = null;
  private droneGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  // Persistent drone voices for smooth mood morphing
  private droneOscs: OscillatorNode[] = [];
  private droneFilter: BiquadFilterNode | null = null;
  private droneLfo: OscillatorNode | null = null;
  private droneLfoGain: GainNode | null = null;
  private droneMasterSub: GainNode | null = null;
  private dronePulseTimer: number | null = null;

  // Continuous rain bed
  private rainStarted = false;
  private dripTimer: number | null = null;

  // Slow noir jazz scheduler (64 BPM with triplet swing)
  private jazzTimer: number | null = null;
  private jazzStep = 0; // quarter-note index (0..31 across 8 bars)
  private jazzNextTime = 0;
  private readonly bpm = 64;

  // Public state synced to UI sliders
  private _muted = false;
  private _volumes: VolumeSettings = { ...DEFAULT_VOLUMES };
  private _mood: MusicMood = 'jazz';
  private started = false;
  private listeners = new Set<() => void>();

  private _reducedMotion = false;
  private _rainScale = 0.42;

  constructor() {
    const saved = loadSavedAudio();
    this._muted = saved.muted;
    this._reducedMotion = saved.reducedMotion;
    this._volumes = saved.volumes;
    if (typeof document !== 'undefined' && this._reducedMotion) {
      document.documentElement.dataset.reducedMotion = 'true';
    }
  }

  public subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(): void {
    for (const fn of this.listeners) fn();
  }

  private persist(): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        AUDIO_STORAGE_KEY,
        JSON.stringify({
          muted: this._muted,
          reducedMotion: this._reducedMotion,
          volumes: this._volumes,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }

  public get reducedMotion(): boolean {
    return this._reducedMotion;
  }

  public set reducedMotion(val: boolean) {
    this._reducedMotion = val;
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.reducedMotion = val ? 'true' : 'false';
    }
    this.persist();
    this.emit();
  }

  public get muted(): boolean {
    return this._muted;
  }

  public set muted(val: boolean) {
    this._muted = val;
    this.applyBusGains(0.12);
    this.persist();
    this.emit();
  }

  public get volumes(): VolumeSettings {
    return { ...this._volumes };
  }

  public get mood(): MusicMood {
    return this._mood;
  }

  public get isStarted(): boolean {
    return this.started;
  }

  public setVolume(channel: VolumeChannel, value: number): void {
    this._volumes = { ...this._volumes, [channel]: clamp01(value) };
    if (this.ctx) {
      this.applyBusGains(0.08);
    }
    this.persist();
    this.emit();
  }

  public resetVolumes(): void {
    this._volumes = { ...DEFAULT_VOLUMES };
    this._muted = false;
    if (this.ctx) {
      this.applyBusGains(0.15);
    }
    this.persist();
    this.emit();
  }

  /** Unlocks AudioContext and starts continuous rain, jazz, and drone layers once. */
  public ensureStarted(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (!this.started) {
      this.started = true;
      this.startRainBed(ctx);
      this.startDroneBed(ctx);
      this.startJazzScheduler(ctx);
      this.applyMood(this._mood, 1.4);
      this.emit();
    }
  }

  /** Smoothly crossfades music between noir jazz and eerie ambient drones by scene. */
  public setSceneMood(mood: MusicMood, fadeSeconds = 1.8): void {
    const changed = this._mood !== mood;
    this._mood = mood;
    if (this.ctx && this.started) {
      this.applyMood(mood, fadeSeconds);
    }
    if (changed) this.emit();
  }

  /** Scales the continuous monsoon rain bed cleanly from the active scene profile. */
  public setWeatherIntensity(intensity: number, fadeSeconds = 1.6): void {
    this._rainScale = Math.max(0.14, Math.min(1.5, intensity * 1.35));
    if (this.ctx && this.rainGain) {
      const now = this.ctx.currentTime;
      this.rainGain.gain.cancelScheduledValues(now);
      this.rainGain.gain.setTargetAtTime(
        this._volumes.rain * 0.24 * this._rainScale,
        now,
        Math.max(0.08, fadeSeconds * 0.35)
      );
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.buildGraph(this.ctx);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  private buildGraph(ctx: AudioContext): void {
    this.masterGain = ctx.createGain();
    this.jazzGain = ctx.createGain();
    this.droneGain = ctx.createGain();
    this.rainGain = ctx.createGain();
    this.sfxGain = ctx.createGain();

    this.masterGain.gain.value = this._muted ? 0 : this._volumes.master;
    this.jazzGain.gain.value = 0;
    this.droneGain.gain.value = 0;
    this.rainGain.gain.value = this._volumes.rain * 0.22;
    this.sfxGain.gain.value = 1;

    // Shared 2.5s white-noise buffer for brushes, rain, footsteps, dice & hits
    const length = Math.floor(ctx.sampleRate * 2.5);
    this.noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    // Procedural smoky-room impulse response reverb (no audio files)
    const irLen = Math.floor(ctx.sampleRate * 2.1);
    const irBuffer = ctx.createBuffer(2, irLen, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const chData = irBuffer.getChannelData(ch);
      for (let i = 0; i < irLen; i++) {
        const t = i / irLen;
        const env = Math.pow(1 - t, 2.7);
        chData[i] = (Math.random() * 2 - 1) * env * 0.45;
      }
    }
    this.reverbNode = ctx.createConvolver();
    this.reverbNode.buffer = irBuffer;
    const revFilter = ctx.createBiquadFilter();
    revFilter.type = 'lowpass';
    revFilter.frequency.value = 2100;
    this.reverbSend = ctx.createGain();
    this.reverbSend.gain.value = 0.55;

    this.reverbSend.connect(this.reverbNode);
    this.reverbNode.connect(revFilter);
    revFilter.connect(this.masterGain);

    this.jazzGain.connect(this.masterGain);
    this.droneGain.connect(this.masterGain);
    this.rainGain.connect(this.masterGain);
    this.sfxGain.connect(this.masterGain);
    this.masterGain.connect(ctx.destination);
  }

  private applyBusGains(rampSeconds: number): void {
    if (!this.ctx || !this.masterGain || !this.rainGain || !this.jazzGain || !this.droneGain) return;
    const now = this.ctx.currentTime;
    const masterTarget = this._muted ? 0 : this._volumes.master;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(masterTarget, now, Math.max(0.02, rampSeconds * 0.33));

    this.rainGain.gain.cancelScheduledValues(now);
    this.rainGain.gain.setTargetAtTime(
      this._volumes.rain * 0.24 * this._rainScale,
      now,
      Math.max(0.02, rampSeconds * 0.33)
    );

    const isJazz = this._mood === 'jazz';
    const jazzTarget = isJazz ? this._volumes.jazz * 0.8 : 0;
    const droneTarget = isJazz ? 0 : this._volumes.drone * 0.85;

    this.jazzGain.gain.cancelScheduledValues(now);
    this.jazzGain.gain.setTargetAtTime(jazzTarget, now, Math.max(0.04, rampSeconds * 0.35));
    this.droneGain.gain.cancelScheduledValues(now);
    this.droneGain.gain.setTargetAtTime(droneTarget, now, Math.max(0.04, rampSeconds * 0.35));
  }

  private applyMood(mood: MusicMood, fadeSeconds: number): void {
    if (!this.ctx || !this.jazzGain || !this.droneGain) return;
    const now = this.ctx.currentTime;
    const tc = Math.max(0.08, fadeSeconds * 0.35);

    const isJazz = mood === 'jazz';
    const jazzTarget = isJazz ? this._volumes.jazz * 0.8 : 0;
    const droneTarget = isJazz ? 0 : this._volumes.drone * 0.85;

    this.jazzGain.gain.cancelScheduledValues(now);
    this.jazzGain.gain.setTargetAtTime(jazzTarget, now, tc);

    this.droneGain.gain.cancelScheduledValues(now);
    this.droneGain.gain.setTargetAtTime(droneTarget, now, tc);

    if (!isJazz && this.droneFilter && this.droneLfo && this.droneMasterSub) {
      const profile = DRONE_PROFILES[mood];
      this.droneOscs.forEach((osc, i) => {
        osc.type = profile.wave;
        osc.frequency.setTargetAtTime(profile.freqs[i] ?? profile.freqs[0], now, tc);
      });
      this.droneFilter.frequency.setTargetAtTime(profile.cutoff, now, tc);
      this.droneFilter.Q.setTargetAtTime(profile.q, now, tc);
      this.droneLfo.frequency.setTargetAtTime(profile.lfoRate, now, tc);
      this.droneMasterSub.gain.setTargetAtTime(profile.gain, now, tc);
    }
  }

  private startRainBed(ctx: AudioContext): void {
    if (this.rainStarted || !this.noiseBuffer || !this.rainGain) return;
    this.rainStarted = true;

    // Layer 1: soft monsoon hiss
    const hiss = ctx.createBufferSource();
    hiss.buffer = this.noiseBuffer;
    hiss.loop = true;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 950;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 4200;
    const hissGain = ctx.createGain();
    hissGain.gain.value = 0.55;
    hiss.connect(hp);
    hp.connect(lp);
    lp.connect(hissGain);
    hissGain.connect(this.rainGain);
    hiss.start();

    // Layer 2: heavy low-mid gutter wash modulated slowly by wind gusts
    const wash = ctx.createBufferSource();
    wash.buffer = this.noiseBuffer;
    wash.loop = true;
    const washLp = ctx.createBiquadFilter();
    washLp.type = 'lowpass';
    washLp.frequency.value = 340;
    const washGain = ctx.createGain();
    washGain.gain.value = 0.42;

    const gustLfo = ctx.createOscillator();
    gustLfo.frequency.value = 0.11;
    const gustDepth = ctx.createGain();
    gustDepth.gain.value = 120;
    gustLfo.connect(gustDepth);
    gustDepth.connect(washLp.frequency);

    wash.connect(washLp);
    washLp.connect(washGain);
    washGain.connect(this.rainGain);
    wash.start();
    gustLfo.start();

    // Subtle intermittent puddle/tin-awning drips
    const scheduleDrip = () => {
      if (!this.ctx || !this.rainGain) return;
      const delay = 450 + Math.random() * 1100;
      this.dripTimer = window.setTimeout(() => {
        if (!this._muted && this._volumes.rain > 0.02 && this.ctx && this.rainGain) {
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          const base = 650 + Math.random() * 900;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(base, now);
          osc.frequency.exponentialRampToValueAtTime(base * 0.52, now + 0.075);
          g.gain.setValueAtTime(0.06 + Math.random() * 0.05, now);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
          osc.connect(g);
          g.connect(this.rainGain);
          osc.start(now);
          osc.stop(now + 0.11);
        }
        scheduleDrip();
      }, delay);
    };
    scheduleDrip();
  }

  private startDroneBed(ctx: AudioContext): void {
    if (this.droneOscs.length > 0 || !this.droneGain) return;
    const initial = DRONE_PROFILES.investigation;

    this.droneFilter = ctx.createBiquadFilter();
    this.droneFilter.type = 'lowpass';
    this.droneFilter.frequency.value = initial.cutoff;
    this.droneFilter.Q.value = initial.q;

    this.droneMasterSub = ctx.createGain();
    this.droneMasterSub.gain.value = initial.gain;

    this.droneLfo = ctx.createOscillator();
    this.droneLfo.type = 'sine';
    this.droneLfo.frequency.value = initial.lfoRate;
    this.droneLfoGain = ctx.createGain();
    this.droneLfoGain.gain.value = 140;
    this.droneLfo.connect(this.droneLfoGain);
    this.droneLfoGain.connect(this.droneFilter.frequency);
    this.droneLfo.start();

    this.droneOscs = initial.freqs.map((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = initial.wave;
      osc.frequency.value = freq;
      osc.detune.value = idx === 1 ? 6 : idx === 2 ? -5 : 0;
      const voiceGain = ctx.createGain();
      voiceGain.gain.value = idx === 2 ? 0.32 : 0.46;
      osc.connect(voiceGain);
      voiceGain.connect(this.droneFilter!);
      osc.start();
      return osc;
    });

    this.droneFilter.connect(this.droneMasterSub);
    this.droneMasterSub.connect(this.droneGain);
    if (this.reverbSend) {
      this.droneMasterSub.connect(this.reverbSend);
    }

    // Periodic atmospheric overtone ping / dread heartbeat
    this.dronePulseTimer = window.setInterval(() => {
      if (!this.ctx || !this.droneGain || this._muted || this._mood === 'jazz') return;
      if (this._volumes.drone <= 0.02) return;
      const now = this.ctx.currentTime;

      if (this._mood === 'dread') {
        // Low muted double-heartbeat thud
        [0, 0.24].forEach((offset, idx) => {
          if (!this.ctx || !this.droneGain) return;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(idx === 0 ? 58 : 49, now + offset);
          osc.frequency.exponentialRampToValueAtTime(28, now + offset + 0.22);
          g.gain.setValueAtTime(0.24, now + offset);
          g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.26);
          osc.connect(g);
          g.connect(this.droneGain);
          osc.start(now + offset);
          osc.stop(now + offset + 0.28);
        });
      } else if (this._mood === 'magic' && Math.random() < 0.72) {
        // Glassy dissonant harmonic shimmer
        const notes = [311.13, 349.23, 415.3, 554.37, 622.25];
        const freq = notes[Math.floor(Math.random() * notes.length)];
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.055, now + 0.35);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
        osc.connect(g);
        g.connect(this.droneGain);
        if (this.reverbSend) g.connect(this.reverbSend);
        osc.start(now);
        osc.stop(now + 2.3);
      } else if (this._mood === 'investigation' && Math.random() < 0.55) {
        // Hollow distant pipe / clock chime
        const notes = [146.83, 220.0, 261.63, 329.63];
        const freq = notes[Math.floor(Math.random() * notes.length)];
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.045, now + 0.08);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
        osc.connect(g);
        g.connect(this.droneGain);
        if (this.reverbSend) g.connect(this.reverbSend);
        osc.start(now);
        osc.stop(now + 1.9);
      }
    }, 1750);
  }

  private startJazzScheduler(ctx: AudioContext): void {
    if (this.jazzTimer !== null) return;
    this.jazzNextTime = ctx.currentTime + 0.1;

    const tick = () => {
      if (!this.ctx || !this.jazzGain) return;
      const beatDur = 60 / this.bpm; // ~0.9375s per beat
      while (this.jazzNextTime < this.ctx.currentTime + 0.25) {
        this.scheduleJazzBeat(this.jazzStep, this.jazzNextTime, beatDur);
        this.jazzNextTime += beatDur;
        this.jazzStep = (this.jazzStep + 1) % (JAZZ_BARS.length * 4);
      }
    };
    this.jazzTimer = window.setInterval(tick, 120);
  }

  private scheduleJazzBeat(globalBeat: number, time: number, beatDur: number): void {
    if (!this.ctx || !this.jazzGain) return;
    const barIdx = Math.floor(globalBeat / 4);
    const beatInBar = globalBeat % 4;
    const bar = JAZZ_BARS[barIdx];

    // 1. Walking upright bass (every quarter note)
    this.playWalkingBass(bar.bass[beatInBar], time, beatDur * 0.92, beatInBar === 0 ? 0.34 : 0.26);

    // 2. Brushed snare drums (classic slow noir swing pattern)
    this.playBrushSwish(time, beatInBar === 1 || beatInBar === 3 ? 0.18 : 0.1);
    if (beatInBar === 1 || beatInBar === 3) {
      // Soft swung triplet skip just before the next beat
      this.playBrushSkip(time + beatDur * 0.66, 0.085);
    }
    if (beatInBar === 0) {
      // Very gentle muffled bass drum pulse on downbeat
      this.playSoftKick(time, 0.12);
    }

    // 3. Soft smoky chord bed on beat 0 (held gently across the bar)
    if (beatInBar === 0) {
      this.playNoirChord(bar.chord, time, beatDur * 3.85);
    }

    // 4. Muted horn-like lead phrases
    if (bar.horn) {
      for (const note of bar.horn) {
        if (Math.floor(note.beat) === beatInBar) {
          const offset = (note.beat - beatInBar) * beatDur;
          this.playMutedHorn(note.midi, time + offset, note.dur * beatDur, note.vel);
        }
      }
    }
  }

  private playWalkingBass(midi: number, time: number, dur: number, vol: number): void {
    if (!this.ctx || !this.jazzGain) return;
    const freq = midiToHz(midi);

    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 1.015, time);
    osc.frequency.exponentialRampToValueAtTime(freq, time + 0.04);

    const sub = this.ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq, time);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, time);
    lp.frequency.exponentialRampToValueAtTime(160, time + dur * 0.7);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc.connect(lp);
    sub.connect(lp);
    lp.connect(g);
    g.connect(this.jazzGain);

    osc.start(time);
    sub.start(time);
    osc.stop(time + dur + 0.05);
    sub.stop(time + dur + 0.05);
  }

  private playBrushSwish(time: number, vol: number): void {
    if (!this.ctx || !this.noiseBuffer || !this.jazzGain) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2200, time);
    bp.frequency.linearRampToValueAtTime(3400, time + 0.16);
    bp.Q.value = 0.85;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.055);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.24);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.jazzGain);
    if (this.reverbSend) g.connect(this.reverbSend);

    const offset = Math.random() * 1.2;
    src.start(time, offset, 0.26);
  }

  private playBrushSkip(time: number, vol: number): void {
    if (!this.ctx || !this.noiseBuffer || !this.jazzGain) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 3800;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.09);

    src.connect(hp);
    hp.connect(g);
    g.connect(this.jazzGain);
    src.start(time, Math.random() * 1.2, 0.11);
  }

  private playSoftKick(time: number, vol: number): void {
    if (!this.ctx || !this.jazzGain) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(92, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.14);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.18);
    osc.connect(g);
    g.connect(this.jazzGain);
    osc.start(time);
    osc.stop(time + 0.2);
  }

  private playNoirChord(notes: number[], time: number, dur: number): void {
    if (!this.ctx || !this.jazzGain) return;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 620;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.055, time + 0.32);
    g.gain.setValueAtTime(0.048, time + dur * 0.65);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    lp.connect(g);
    g.connect(this.jazzGain);
    if (this.reverbSend) g.connect(this.reverbSend);

    notes.forEach((midi) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = midiToHz(midi);
      osc.connect(lp);
      osc.start(time);
      osc.stop(time + dur + 0.08);
    });
  }

  private playMutedHorn(midi: number, time: number, dur: number, vel: number): void {
    if (!this.ctx || !this.jazzGain) return;
    const freq = midiToHz(midi);

    // Sawtooth + subtle sine through nasal Harmon-mute bandpass
    const saw = this.ctx.createOscillator();
    saw.type = 'sawtooth';
    saw.frequency.setValueAtTime(freq * 0.985, time); // slight lip bend up
    saw.frequency.linearRampToValueAtTime(freq, time + 0.09);

    const sine = this.ctx.createOscillator();
    sine.type = 'sine';
    sine.frequency.setValueAtTime(freq, time);

    // Slow breath vibrato
    const vib = this.ctx.createOscillator();
    vib.frequency.value = 4.8;
    const vibDepth = this.ctx.createGain();
    vibDepth.gain.setValueAtTime(0, time);
    vibDepth.gain.linearRampToValueAtTime(freq * 0.007, time + dur * 0.45);
    vib.connect(vibDepth);
    vibDepth.connect(saw.frequency);
    vibDepth.connect(sine.frequency);

    // Nasal Harmon-mute formant
    const muteFilter = this.ctx.createBiquadFilter();
    muteFilter.type = 'bandpass';
    muteFilter.frequency.setValueAtTime(1180, time);
    muteFilter.frequency.linearRampToValueAtTime(1420, time + dur * 0.4);
    muteFilter.frequency.linearRampToValueAtTime(980, time + dur);
    muteFilter.Q.value = 2.6;

    const g = this.ctx.createGain();
    const peak = 0.22 * vel;
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(peak, time + 0.11);
    g.gain.setValueAtTime(peak * 0.8, time + dur * 0.65);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.14);

    const sawMix = this.ctx.createGain();
    sawMix.gain.value = 0.72;
    const sineMix = this.ctx.createGain();
    sineMix.gain.value = 0.35;

    saw.connect(sawMix);
    sine.connect(sineMix);
    sawMix.connect(muteFilter);
    sineMix.connect(muteFilter);
    muteFilter.connect(g);
    g.connect(this.jazzGain);
    if (this.reverbSend) g.connect(this.reverbSend);

    // Tiny breath puff at onset
    if (this.noiseBuffer) {
      const breath = this.ctx.createBufferSource();
      breath.buffer = this.noiseBuffer;
      const bBp = this.ctx.createBiquadFilter();
      bBp.type = 'bandpass';
      bBp.frequency.value = 1600;
      bBp.Q.value = 2.2;
      const bG = this.ctx.createGain();
      bG.gain.setValueAtTime(0.0001, time);
      bG.gain.linearRampToValueAtTime(0.045 * vel, time + 0.03);
      bG.gain.exponentialRampToValueAtTime(0.0001, time + 0.12);
      breath.connect(bBp);
      bBp.connect(bG);
      bG.connect(this.jazzGain);
      breath.start(time, Math.random(), 0.14);
    }

    saw.start(time);
    sine.start(time);
    vib.start(time);
    saw.stop(time + dur + 0.18);
    sine.stop(time + dur + 0.18);
    vib.stop(time + dur + 0.18);
  }

  // ===== SFX (all routed through sfxGain & individual channel volumes) =====

  private tone(freq: number, endFreq: number, duration: number, type: OscillatorType, volume: number): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this._muted || volume <= 0.001) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  public click(): void {
    this.ensureStarted();
    this.tone(240, 140, 0.04, 'triangle', 0.055);
  }

  /** Realistic multi-bounce bakelite/bone dice clatter on a wooden table. */
  public dice(): void {
    this.ensureStarted();
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this._muted || this._volumes.dice <= 0.01) return;

    const vol = this._volumes.dice;
    const offsets = [0, 0.045, 0.088, 0.142, 0.215, 0.305];
    offsets.forEach((off, idx) => {
      const t = ctx.currentTime + off;
      const decay = Math.pow(0.76, idx);

      // Woody click resonance
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      const f = 320 + Math.random() * 440;
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.45, t + 0.032);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.11 * vol * decay, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.045);

      // Sharp clatter transient
      if (this.noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1800 + Math.random() * 1400;
        bp.Q.value = 3.5;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.1 * vol * decay, t);
        ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.025);
        src.connect(bp);
        bp.connect(ng);
        ng.connect(this.sfxGain!);
        src.start(t, Math.random(), 0.035);
      }
    });
  }

  /** Heavy noir impact (body thump + filtered smack). */
  public hit(): void {
    this.ensureStarted();
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this._muted || this._volumes.hits <= 0.01) return;
    const now = ctx.currentTime;
    const vol = this._volumes.hits;

    // Sub punch drop
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.16);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.32 * vol, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.21);

    // Gritty smack burst
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 740;
      bp.Q.value = 1.2;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.24 * vol, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(this.sfxGain);
      src.start(now, Math.random(), 0.15);
    }
  }

  /** Heavy scar slam with discordant metallic ring. */
  public scar(): void {
    this.ensureStarted();
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this._muted || this._volumes.hits <= 0.01) return;
    const now = ctx.currentTime;
    const vol = this._volumes.hits;

    // Sub impact
    this.hit();
    // Discordant brass/iron clang
    [116.54, 123.47, 233.08].forEach((freq) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + 0.65);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1100, now);
      lp.frequency.exponentialRampToValueAtTime(220, now + 0.65);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.09 * vol, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.68);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.sfxGain!);
      if (this.reverbSend) g.connect(this.reverbSend);
      osc.start(now);
      osc.stop(now + 0.72);
    });
  }

  /** Wet-street / stairwell / bar wood footsteps sequence. */
  public footsteps(steps = 3, surface: 'wet' | 'bar' | 'stairs' = 'wet'): void {
    this.ensureStarted();
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this._muted || this._volumes.footsteps <= 0.01) return;

    const vol = this._volumes.footsteps;
    const spacing = surface === 'stairs' ? 0.34 : 0.42;

    for (let i = 0; i < steps; i++) {
      const t = ctx.currentTime + i * spacing + (Math.random() * 0.04 - 0.02);
      const heelFreq = surface === 'bar' ? 128 : surface === 'stairs' ? 150 : 95;

      // Heel thud
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(heelFreq + Math.random() * 18, t);
      osc.frequency.exponentialRampToValueAtTime(38, t + 0.075);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.18 * vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      osc.connect(g);
      g.connect(this.sfxGain);
      if (this.reverbSend) g.connect(this.reverbSend);
      osc.start(t);
      osc.stop(t + 0.11);

      // Wet splash / grit scuff
      if (this.noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = surface === 'wet' ? 1650 + Math.random() * 550 : 780 + Math.random() * 260;
        bp.Q.value = surface === 'wet' ? 1.1 : 1.9;
        const ng = ctx.createGain();
        const peak = surface === 'wet' ? 0.13 : 0.065;
        ng.gain.setValueAtTime(0.0001, t);
        ng.gain.linearRampToValueAtTime(peak * vol, t + 0.015);
        ng.gain.exponentialRampToValueAtTime(0.0001, t + (surface === 'wet' ? 0.15 : 0.08));
        src.connect(bp);
        bp.connect(ng);
        ng.connect(this.sfxGain);
        src.start(t, Math.random(), 0.18);
      }
    }
  }

  /** Eerie paint / relic / canvas brush sweep & chime. */
  public magic(): void {
    this.ensureStarted();
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this._muted || this._volumes.drone <= 0.01) return;
    const now = ctx.currentTime;
    const vol = Math.max(0.25, this._volumes.drone);

    [293.66, 415.3, 622.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * 0.96, now + idx * 0.08);
      osc.frequency.exponentialRampToValueAtTime(freq, now + idx * 0.08 + 0.45);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now + idx * 0.08);
      g.gain.linearRampToValueAtTime(0.08 * vol, now + idx * 0.08 + 0.12);
      g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.95);
      osc.connect(g);
      g.connect(this.sfxGain!);
      if (this.reverbSend) g.connect(this.reverbSend);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 1.0);
    });
  }

  public success(): void {
    this.ensureStarted();
    this.tone(330, 330, 0.08, 'triangle', 0.06);
    window.setTimeout(() => this.tone(440, 440, 0.16, 'triangle', 0.06), 85);
  }

  public save(): void {
    this.ensureStarted();
    this.tone(290, 390, 0.09, 'sine', 0.05);
  }

  /** Event-driven procedural chapter foley cues (strictly decoupled from gameplay RNG). */
  public playSceneFoley(
    cue:
      | 'train_horn'
      | 'coins'
      | 'frogs'
      | 'clinic_hum'
      | 'shutter'
      | 'brush_tear'
      | 'teacup'
      | 'stamp'
      | 'bolt'
      | 'bell_toll'
      | 'water_slosh'
      | 'thunder'
  ): void {
    this.ensureStarted();
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this._muted || this._volumes.foley <= 0.01) return;
    const vol = this._volumes.foley;
    const now = ctx.currentTime;

    if (cue === 'train_horn') {
      [196, 246.94].forEach((freq) => {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 620;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.065 * vol, now + 0.14);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
        osc.connect(lp);
        lp.connect(g);
        g.connect(this.sfxGain!);
        if (this.reverbSend) g.connect(this.reverbSend);
        osc.start(now);
        osc.stop(now + 1.2);
      });
    } else if (cue === 'coins') {
      [0, 0.09, 0.21].forEach((dt, i) => {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(2480 + i * 310, now + dt);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.07 * vol, now + dt);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dt + 0.18);
        osc.connect(g);
        g.connect(this.sfxGain!);
        osc.start(now + dt);
        osc.stop(now + dt + 0.2);
      });
    } else if (cue === 'frogs') {
      [0, 0.34].forEach((dt) => {
        const osc = ctx.createOscillator();
        osc.type = 'square';
        osc.frequency.setValueAtTime(145, now + dt);
        osc.frequency.linearRampToValueAtTime(175, now + dt + 0.09);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 320;
        bp.Q.value = 4;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.08 * vol, now + dt);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dt + 0.14);
        osc.connect(bp);
        bp.connect(g);
        g.connect(this.sfxGain!);
        osc.start(now + dt);
        osc.stop(now + dt + 0.16);
      });
    } else if (cue === 'clinic_hum') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = 120;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.045 * vol, now + 0.18);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.0);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 1.05);
    } else if (cue === 'shutter') {
      if (this.noiseBuffer) {
        [0, 0.055].forEach((dt, i) => {
          const src = ctx.createBufferSource();
          src.buffer = this.noiseBuffer!;
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = i === 0 ? 2200 : 1400;
          bp.Q.value = 3;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.18 * vol, now + dt);
          g.gain.exponentialRampToValueAtTime(0.0001, now + dt + 0.03);
          src.connect(bp);
          bp.connect(g);
          g.connect(this.sfxGain!);
          src.start(now + dt, 0.1, 0.04);
        });
      }
    } else if (cue === 'brush_tear' || cue === 'water_slosh') {
      if (this.noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(cue === 'brush_tear' ? 950 : 480, now);
        bp.frequency.exponentialRampToValueAtTime(cue === 'brush_tear' ? 2400 : 1100, now + 0.24);
        bp.Q.value = 1.4;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.14 * vol, now + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
        src.connect(bp);
        bp.connect(g);
        g.connect(this.sfxGain);
        src.start(now, Math.random() * 0.4, 0.38);
      }
    } else if (cue === 'teacup') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(3420, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.065 * vol, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.24);
    } else if (cue === 'stamp' || cue === 'bolt') {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(cue === 'stamp' ? 140 : 210, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.14);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.22 * vol, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.18);
    } else if (cue === 'bell_toll') {
      [146.83, 293.66, 349.23, 587.33].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        const g = ctx.createGain();
        const peak = (0.14 / (idx + 1)) * vol;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(peak, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 2.6 - idx * 0.3);
        osc.connect(g);
        g.connect(this.sfxGain!);
        if (this.reverbSend) g.connect(this.reverbSend);
        osc.start(now);
        osc.stop(now + 2.7);
      });
    } else if (cue === 'thunder') {
      if (this.noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(190, now);
        lp.frequency.exponentialRampToValueAtTime(58, now + 2.2);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.32 * vol, now + 0.18);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 2.3);
        src.connect(lp);
        lp.connect(g);
        g.connect(this.sfxGain);
        if (this.reverbSend) g.connect(this.reverbSend);
        src.start(now, 0, 2.35);
      }
    }
  }
}

export const sound = new SoundEngine();
