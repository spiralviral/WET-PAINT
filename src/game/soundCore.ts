import { AUDIO_STORAGE_KEY, DEFAULT_VOLUMES, clamp01, loadSavedAudio, type MusicMood, type VolumeChannel, type VolumeSettings } from './soundTypes';

export abstract class SoundEngineCore {

  protected ctx: AudioContext | null = null;
  protected noiseBuffer: AudioBuffer | null = null;
  protected reverbNode: ConvolverNode | null = null;
  protected reverbSend: GainNode | null = null;

  protected masterGain: GainNode | null = null;
  protected jazzGain: GainNode | null = null;
  protected droneGain: GainNode | null = null;
  protected rainGain: GainNode | null = null;
  protected sfxGain: GainNode | null = null;

  // Persistent drone voices for smooth mood morphing
  protected droneOscs: OscillatorNode[] = [];
  protected droneFilter: BiquadFilterNode | null = null;
  protected droneLfo: OscillatorNode | null = null;
  protected droneLfoGain: GainNode | null = null;
  protected droneMasterSub: GainNode | null = null;
  protected dronePulseTimer: number | null = null;

  // Continuous rain bed
  protected rainStarted = false;
  protected dripTimer: number | null = null;

  // Slow noir jazz scheduler (64 BPM with triplet swing)
  protected jazzTimer: number | null = null;
  protected jazzStep = 0; // quarter-note index (0..31 across 8 bars)
  protected jazzNextTime = 0;
  protected readonly bpm = 64;

  // Public state synced to UI sliders
  protected _muted = false;
  protected _volumes: VolumeSettings = { ...DEFAULT_VOLUMES };
  protected _mood: MusicMood = 'jazz';
  protected started = false;
  protected listeners = new Set<() => void>();

  protected _reducedMotion = false;
  protected _rainScale = 0.42;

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

  protected emit(): void {
    for (const fn of this.listeners) fn();
  }

  protected persist(): void {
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

  protected ensureContext(): AudioContext | null {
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

  protected buildGraph(ctx: AudioContext): void {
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

  protected applyBusGains(rampSeconds: number): void {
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


  protected abstract applyMood(mood: MusicMood, fadeSeconds: number): void;
  protected abstract startRainBed(ctx: AudioContext): void;
  protected abstract startDroneBed(ctx: AudioContext): void;
  protected abstract startJazzScheduler(ctx: AudioContext): void;
}
