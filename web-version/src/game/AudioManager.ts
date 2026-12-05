type WaveType = OscillatorType;

/**
 * Web Audio API synthesizer reproducing PacManGame.Sound exactly
 * (triangle, square, sine, sawtooth waveforms, no external audio files).
 */
class AudioManager {
  private ctx: AudioContext | null = null;
  private muted = false;
  private lastWakaAt = 0;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  unlock(): void {
    this.ensureContext();
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(value: boolean): void {
    this.muted = value;
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    if (!this.muted) {
      this.ensureContext();
    }
    return this.muted;
  }

  private playTone(
    wave: WaveType,
    f0: number,
    f1: number,
    exp: boolean,
    durationSec: number,
    gain0: number
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = wave;
      osc.frequency.setValueAtTime(f0, now);
      if (exp) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(1, f1), now + durationSec);
      } else {
        osc.frequency.linearRampToValueAtTime(f1, now + durationSec);
      }

      // Match Java scalar: gain * 0.6 ramping to 0.01 * 0.6
      const startGain = Math.max(0.001, gain0 * 0.6);
      const endGain = 0.006;
      gain.gain.setValueAtTime(startGain, now);
      gain.gain.linearRampToValueAtTime(endGain, now + durationSec);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + durationSec + 0.01);
    } catch {
      // Ignore Web Audio errors
    }
  }

  waka(): void {
    const now = performance.now();
    if (now - this.lastWakaAt < 55) return;
    this.lastWakaAt = now;
    this.playTone('triangle', 400, 200, true, 0.08, 0.15);
  }

  eatGhost(): void {
    this.playTone('square', 300, 800, true, 0.2, 0.2);
  }

  powerPellet(): void {
    this.playTone('sine', 150, 300, false, 0.15, 0.2);
  }

  death(): void {
    this.playTone('sawtooth', 500, 50, false, 0.6, 0.25);
  }

  menuClick(): void {
    this.playTone('square', 520, 680, true, 0.05, 0.08);
  }

  menuHover(): void {
    this.playTone('triangle', 340, 420, true, 0.03, 0.04);
  }

  mazeCleared(): void {
    this.playTone('square', 330, 660, true, 0.14, 0.14);
    setTimeout(() => {
      this.playTone('square', 440, 880, true, 0.2, 0.14);
    }, 120);
  }
}

export const audioManager = new AudioManager();
