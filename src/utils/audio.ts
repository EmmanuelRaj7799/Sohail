/**
 * Peaceful procedural Middle-Eastern instrumental ambience synthesized with Web Audio API.
 * Strictly zero external MP3 dependencies, zero Quranic recitation mixed with music,
 * and muted by default until guest interaction.
 */

export type AudioMode = 'youtube' | 'silent' | 'instrumental' | 'ambience';

// Gentle Hijaz / D-minor harmonic frequencies (Oud & Ney modal palette)
const OUD_SCALE = [146.83, 155.56, 185.0, 196.0, 220.0, 233.08, 277.18, 293.66, 311.13, 369.99, 392.0, 440.0];
const MELODY_PATTERN = [0, 3, 4, 6, 4, 3, 2, 0, 4, 5, 7, 6, 4, 3, 1, 0];

class WeddingAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneGain: GainNode | null = null;
  private isPlaying = false;
  private isMuted = false;
  private volume = 0.35;
  private mode: AudioMode = 'instrumental';
  private stepTimer: number | null = null;
  private stepIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private startDrone(ctx: AudioContext) {
    if (!this.masterGain || this.droneGain) return;
    const droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.001, ctx.currentTime);
    droneGain.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + 2.4);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.Q.value = 1.4;

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = 73.42; // D2

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 110.0; // A2

    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.value = 146.83; // D3

    const g1 = ctx.createGain();
    g1.gain.value = 0.48;
    const g2 = ctx.createGain();
    g2.gain.value = 0.22;
    const g3 = ctx.createGain();
    g3.gain.value = 0.2;

    osc1.connect(g1).connect(filter);
    osc2.connect(g2).connect(filter);
    osc3.connect(g3).connect(filter);
    filter.connect(droneGain).connect(this.masterGain);

    osc1.start();
    osc2.start();
    osc3.start();
    this.droneGain = droneGain;
  }

  private playOudNote(ctx: AudioContext, freq: number, duration = 2.6, amp = 0.16) {
    if (!this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const oscHarm = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    oscHarm.type = 'sine';
    oscHarm.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 4.2, now);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.15, now + duration * 0.75);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(amp, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    const harmGain = ctx.createGain();
    harmGain.gain.value = 0.18;

    osc.connect(filter);
    oscHarm.connect(harmGain).connect(filter);
    filter.connect(gain).connect(this.masterGain);

    osc.start(now);
    oscHarm.start(now);
    osc.stop(now + duration + 0.05);
    oscHarm.stop(now + duration + 0.05);
  }

  private playNeyBreath(ctx: AudioContext, freq: number, duration = 3.8) {
    if (!this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const vib = ctx.createOscillator();
    const vibGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    vib.type = 'sine';
    vib.frequency.value = 4.6;
    vibGain.gain.value = 2.4;
    vib.connect(vibGain).connect(osc.frequency);

    filter.type = 'bandpass';
    filter.frequency.value = freq * 1.5;
    filter.Q.value = 1.6;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.065, now + 0.9);
    gain.gain.linearRampToValueAtTime(0.045, now + duration - 1.1);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(filter).connect(gain).connect(this.masterGain);
    osc.start(now);
    vib.start(now);
    osc.stop(now + duration + 0.1);
    vib.stop(now + duration + 0.1);
  }

  private startLoop() {
    this.stopLoop();
    if (this.mode === 'silent') return;

    const tick = () => {
      if (!this.isPlaying || !this.ctx || this.ctx.state !== 'running') return;
      const idx = MELODY_PATTERN[this.stepIndex % MELODY_PATTERN.length];
      const baseFreq = OUD_SCALE[idx];

      if (this.mode === 'instrumental') {
        this.playOudNote(this.ctx, baseFreq, 3.1, 0.14);
        if (this.stepIndex % 4 === 0) {
          this.playNeyBreath(this.ctx, OUD_SCALE[Math.min(idx + 3, OUD_SCALE.length - 1)] * 2, 4.4);
        }
      } else if (this.mode === 'ambience') {
        if (this.stepIndex % 3 === 0) {
          this.playNeyBreath(this.ctx, baseFreq * 1.0, 5.2);
        }
      }

      this.stepIndex += 1;
      const nextMs = this.mode === 'instrumental' ? 1650 + (this.stepIndex % 3) * 320 : 2800;
      this.stepTimer = window.setTimeout(tick, nextMs);
    };

    tick();
  }

  private stopLoop() {
    if (this.stepTimer !== null) {
      window.clearTimeout(this.stepTimer);
      this.stepTimer = null;
    }
  }

  async play(mode?: AudioMode): Promise<boolean> {
    if (mode) this.mode = mode;
    if (this.mode === 'silent' || this.mode === 'youtube') {
      this.pause();
      return false;
    }

    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    this.isPlaying = true;
    this.startDrone(ctx);
    if (this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : this.volume, ctx.currentTime, 0.25);
    }
    this.startLoop();
    return true;
  }

  pause() {
    this.isPlaying = false;
    this.stopLoop();
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.18);
    }
  }

  setMode(mode: AudioMode) {
    this.mode = mode;
    if (mode === 'silent' || mode === 'youtube') {
      this.pause();
    } else if (this.isPlaying) {
      this.startLoop();
    }
  }

  setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.volume, this.ctx.currentTime, 0.15);
    }
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.masterGain && !this.isMuted && this.isPlaying) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.1);
    }
  }

  getState() {
    return {
      isPlaying: this.isPlaying,
      isMuted: this.isMuted,
      volume: this.volume,
      mode: this.mode,
    };
  }

  dispose() {
    this.stopLoop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
      this.droneGain = null;
    }
  }
}

export const weddingAudio = new WeddingAudioEngine();
