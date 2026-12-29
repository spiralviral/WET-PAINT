import { SoundEngineMusic } from './soundMusic';

export class SoundEngine extends SoundEngineMusic {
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
