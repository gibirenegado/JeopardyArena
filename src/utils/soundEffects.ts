// Web Audio API Synthesizer for Jeopardy Arena sound effects & background music

class SoundManager {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;
  private musicEnabled = false;
  private volume = 0.6;
  private musicInterval: ReturnType<typeof setInterval> | null = null;
  private musicStep = 0;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
  }

  isSfxEnabled() {
    return this.sfxEnabled;
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
  }

  getVolume() {
    return this.volume;
  }

  isMusicPlaying() {
    return this.musicEnabled;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainLevel = 0.25,
    delay = 0,
    freqEnd?: number
  ) {
    if (!this.sfxEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }

    const peak = Math.max(0.001, gainLevel * this.volume);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playTimerTick() {
    this.playTone(880, 0.05, 'triangle', 0.14);
  }

  playTimerExpired() {
    this.playTone(220, 0.22, 'sawtooth', 0.28, 0);
    this.playTone(165, 0.35, 'sawtooth', 0.3, 0.24);
  }

  playBuzzer() {
    this.playTone(587.33, 0.1, 'square', 0.22, 0);
    this.playTone(880, 0.16, 'square', 0.22, 0.07);
  }

  playCorrect() {
    // Bright triumphant major arpeggio
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      this.playTone(freq, 0.22, 'triangle', 0.28, idx * 0.075);
    });
    this.playClaps(0.25);
  }

  playWrong() {
    // Classic game-show wrong buzz + sad descending glide
    this.playTone(190, 0.25, 'sawtooth', 0.28, 0, 140);
    this.playSadSound(0.22);
  }

  playSadSound(baseDelay = 0) {
    // Playful sad trombone "wah-wah-wah-waaaah"
    this.playTone(311.13, 0.22, 'sawtooth', 0.2, baseDelay, 293.66);
    this.playTone(293.66, 0.22, 'sawtooth', 0.2, baseDelay + 0.25, 277.18);
    this.playTone(277.18, 0.22, 'sawtooth', 0.2, baseDelay + 0.5, 261.63);
    this.playTone(261.63, 0.55, 'sawtooth', 0.22, baseDelay + 0.75, 220);
  }

  playClaps(baseDelay = 0) {
    if (!this.sfxEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    // Synthesize applause via filtered noise bursts
    const burstCount = 14;
    for (let i = 0; i < burstCount; i++) {
      const delay = baseDelay + i * 0.065 + Math.random() * 0.025;
      const startTime = ctx.currentTime + delay;
      const bufferSize = Math.floor(ctx.sampleRate * 0.08);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let j = 0; j < bufferSize; j++) {
        data[j] = (Math.random() * 2 - 1) * Math.exp(-j / (bufferSize * 0.35));
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1100 + Math.random() * 900;
      filter.Q.value = 1.2;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.22 * this.volume, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.08);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      noise.start(startTime);
    }
  }

  playDailyDouble() {
    const freqs = [440, 554.37, 659.25, 880, 1108.73];
    freqs.forEach((f, i) => {
      this.playTone(f, 0.16, 'sine', 0.26, i * 0.06);
    });
  }

  playVictoryFanfare() {
    const melody = [
      { f: 523.25, d: 0.15, t: 0 },
      { f: 523.25, d: 0.15, t: 0.16 },
      { f: 523.25, d: 0.15, t: 0.32 },
      { f: 659.25, d: 0.38, t: 0.48 },
      { f: 587.33, d: 0.16, t: 0.9 },
      { f: 659.25, d: 0.16, t: 1.08 },
      { f: 783.99, d: 0.55, t: 1.26 },
    ];
    melody.forEach((n) => this.playTone(n.f, n.d, 'triangle', 0.28, n.t));
    this.playClaps(0.45);
  }

  startBackgroundMusic() {
    if (this.musicEnabled) return;
    this.musicEnabled = true;
    const ctx = this.getContext();
    if (!ctx) return;

    // Thinking / game-show bass & marimba groove (C major / G7 feel)
    const bassNotes = [130.81, 164.81, 196.0, 164.81, 146.83, 174.61, 196.0, 146.83];
    const leadNotes = [523.25, 0, 659.25, 587.33, 523.25, 0, 493.88, 392.0];

    this.musicInterval = setInterval(() => {
      if (!this.musicEnabled || !this.sfxEnabled) return;
      const context = this.getContext();
      if (!context) return;

      const step = this.musicStep % bassNotes.length;
      this.musicStep += 1;

      const now = context.currentTime;

      // Soft bass pulse
      const bassOsc = context.createOscillator();
      const bassGain = context.createGain();
      bassOsc.type = 'sine';
      bassOsc.frequency.setValueAtTime(bassNotes[step], now);
      bassGain.gain.setValueAtTime(0.001, now);
      bassGain.gain.linearRampToValueAtTime(0.08 * this.volume, now + 0.02);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      bassOsc.connect(bassGain);
      bassGain.connect(context.destination);
      bassOsc.start(now);
      bassOsc.stop(now + 0.34);

      // Gentle lead pluck
      const lead = leadNotes[step];
      if (lead > 0) {
        const leadOsc = context.createOscillator();
        const leadGain = context.createGain();
        leadOsc.type = 'triangle';
        leadOsc.frequency.setValueAtTime(lead, now);
        leadGain.gain.setValueAtTime(0.001, now);
        leadGain.gain.linearRampToValueAtTime(0.05 * this.volume, now + 0.01);
        leadGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        leadOsc.connect(leadGain);
        leadGain.connect(context.destination);
        leadOsc.start(now);
        leadOsc.stop(now + 0.24);
      }
    }, 420);
  }

  stopBackgroundMusic() {
    this.musicEnabled = false;
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }

  toggleBackgroundMusic(): boolean {
    if (this.musicEnabled) {
      this.stopBackgroundMusic();
    } else {
      this.startBackgroundMusic();
    }
    return this.musicEnabled;
  }
}

export const soundManager = new SoundManager();
