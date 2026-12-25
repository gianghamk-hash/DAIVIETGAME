/**
 * DAIVIETGAME v1.0.0 — 100% Silent SoundManager (No Audio Mode)
 * Preserves full wuxia-autobattler SoundManager API while keeping the game completely silent.
 */
export class SoundManager {
  constructor() {
    this.muted = true;
    this.volume = 0;
    this.bgmVolume = 0;
    this.sfxVolume = 0;
    this.track = 'camp';
    this.disposed = false;
  }
  async unlock() { return false; }
  setVolume() {}
  setBgmVolume() {}
  setSfxVolume() {}
  setMuted() { this.muted = true; }
  setTrack(track) { this.track = track || 'camp'; }
  wheelTick() {}
  playWheelSpin() {}
  wheelWin() {}
  forgeEnhance() {}
  reforge() {}
  breakthrough() {}
  sfx() {}
  skill() {}
  visibilityChanged() {}
  dispose() { this.disposed = true; }
}
