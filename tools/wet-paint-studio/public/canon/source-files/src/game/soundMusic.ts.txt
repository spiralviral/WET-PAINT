import { SoundEngineCore } from './soundCore';
import { DRONE_PROFILES, JAZZ_BARS } from './soundMusicData';
import { midiToHz, type MusicMood } from './soundTypes';

export class SoundEngineMusic extends SoundEngineCore {
  protected applyMood(mood: MusicMood, fadeSeconds: number): void {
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

  protected startRainBed(ctx: AudioContext): void {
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

  protected startDroneBed(ctx: AudioContext): void {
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

  protected startJazzScheduler(ctx: AudioContext): void {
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

}
