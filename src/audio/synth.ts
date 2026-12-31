/** Procedural Web Audio synthesizer for thruster hum, gates, collisions, and countdown. */
export class SoundEngine {
  private ctx: AudioContext | null = null;
  private engineOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private muted = false;

  isMuted(): boolean {
    return this.muted;
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.engineGain && this.ctx) {
      this.engineGain.gain.setTargetAtTime(this.muted ? 0 : 0.035, this.ctx.currentTime, 0.05);
    }
    return this.muted;
  }

  unlock(): void {
    if (this.ctx) {
      if (this.ctx.state === "suspended") {
        void this.ctx.resume();
      }
      return;
    }
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    osc.type = "sawtooth";
    osc.frequency.value = 62;
    filter.type = "lowpass";
    filter.frequency.value = 240;
    gain.gain.value = 0;
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    this.engineOsc = osc;
    this.engineGain = gain;
  }

  updateEngine(speedRatio: number, boosting: boolean, active: boolean): void {
    if (!this.ctx || !this.engineOsc || !this.engineGain) return;
    const now = this.ctx.currentTime;
    const targetFreq = 54 + speedRatio * 120 + (boosting ? 45 : 0);
    const targetGain = this.muted || !active ? 0 : 0.025 + speedRatio * 0.03;
    this.engineOsc.frequency.setTargetAtTime(targetFreq, now, 0.06);
    this.engineGain.gain.setTargetAtTime(targetGain, now, 0.08);
  }

  private playTone(freq: number, endFreq: number, duration: number, type: OscillatorType, volume: number): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playCountdown(go: boolean): void {
    this.playTone(go ? 784 : 440, go ? 1046 : 440, go ? 0.28 : 0.14, "triangle", 0.09);
  }

  playBoost(): void {
    this.playTone(220, 680, 0.26, "sine", 0.08);
  }

  playEnergy(): void {
    this.playTone(620, 940, 0.16, "triangle", 0.06);
  }

  playImpact(): void {
    this.playTone(160, 48, 0.24, "sawtooth", 0.11);
  }

  playLap(finished: boolean): void {
    this.playTone(523, finished ? 1046 : 784, finished ? 0.45 : 0.24, "triangle", 0.09);
  }

  dispose(): void {
    this.engineOsc?.stop();
    void this.ctx?.close();
    this.ctx = null;
  }
}
