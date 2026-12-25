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

  noise(dur = 0.25, vol = 0.08, cutoff = 900) {
    const ctx = this.ensure();
    if (!ctx) return;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, ctx.currentTime);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start();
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

  // SceneDirector v0.2.0 cinematic SFX
  thunder() {
    this.noise(0.55, 0.16, 420);
    this.tone(95, 0.42, 'sawtooth', 0.11, 34);
  }
  thud() {
    this.tone(130, 0.16, 'sine', 0.13, 38);
    this.noise(0.12, 0.07, 500);
  }
  smoke() {
    this.noise(0.32, 0.1, 1400);
    this.tone(240, 0.14, 'triangle', 0.05, 95);
  }
  ambush() {
    this.tone(220, 0.12, 'sawtooth', 0.09, 440);
    setTimeout(() => this.tone(311, 0.22, 'sawtooth', 0.1, 155), 110);
  }
  flare() {
    this.noise(0.28, 0.11, 2200);
    this.tone(520, 0.24, 'triangle', 0.09, 1180);
  }
}
