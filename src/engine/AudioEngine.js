export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  ensure() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  tone(freq, dur, type = 'sine', vol = 0.08, slideTo = null) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur);
  }

  step() { this.tone(135 + Math.random() * 28, 0.04, 'triangle', 0.025, 88); }
  chime() { this.tone(540, 0.11, 'sine', 0.065, 760); }
  hit() { this.tone(185, 0.1, 'sawtooth', 0.085, 62); }
  skill() {
    this.tone(330, 0.15, 'triangle', 0.095, 880);
    setTimeout(() => this.tone(660, 0.2, 'sawtooth', 0.08, 220), 65);
  }
  win() {
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.17, 'triangle', 0.085), i * 90));
  }
}
