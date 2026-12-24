// Gentle, wooden-marimba & soft-bell Web Audio synthesizer (zero external audio files)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(
    freq: number,
    startOffset: number,
    duration: number,
    volume = 0.12,
    type: OscillatorType = 'sine'
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  /** Crisp marimba check-in sound */
  public playCheck() {
    this.playTone(587.33, 0, 0.16, 0.11, 'triangle'); // D5
    this.playTone(880.0, 0.07, 0.24, 0.11, 'sine'); // A5
  }

  /** Soft gentle tap for pending / toggle */
  public playSoftClick() {
    this.playTone(523.25, 0, 0.12, 0.08, 'sine'); // C5
  }

  /** Playful companion pet chirp */
  public playPet() {
    this.playTone(659.25, 0, 0.13, 0.09, 'sine'); // E5
    this.playTone(783.99, 0.06, 0.15, 0.09, 'sine'); // G5
    this.playTone(1046.5, 0.13, 0.22, 0.08, 'triangle'); // C6
  }

  /** Focus timer completed chime */
  public playFocusComplete() {
    this.playTone(523.25, 0, 0.28, 0.11, 'sine'); // C5
    this.playTone(659.25, 0.11, 0.28, 0.11, 'sine'); // E5
    this.playTone(783.99, 0.22, 0.34, 0.11, 'sine'); // G5
    this.playTone(1046.5, 0.35, 0.55, 0.12, 'triangle'); // C6
  }

  /** Reward redeemed / parent batch approve chime */
  public playSuccess() {
    this.playTone(587.33, 0, 0.18, 0.1, 'triangle'); // D5
    this.playTone(739.99, 0.08, 0.2, 0.1, 'triangle'); // F#5
    this.playTone(880.0, 0.16, 0.34, 0.11, 'sine'); // A5
  }

  /** Luminous evolution fanfare */
  public playEvolution() {
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51];
    notes.forEach((n, idx) => {
      this.playTone(n, idx * 0.09, 0.42, 0.11, idx % 2 === 0 ? 'sine' : 'triangle');
    });
  }

  /** Gentle low error tone (e.g., wrong PIN) */
  public playError() {
    this.playTone(246.94, 0, 0.14, 0.08, 'triangle');
    this.playTone(220.0, 0.09, 0.18, 0.08, 'triangle');
  }
}

export const soundEngine = new SoundEngine();
