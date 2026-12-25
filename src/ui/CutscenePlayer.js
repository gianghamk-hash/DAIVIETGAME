/**
 * Vertical 9:16 Cinematic Cutscene Player (v9.4.0):
 * - Covers all 25 chapter-ending cutscenes (Ch 1..24 + Ch 21B) plus 3 climax battle cutscenes
 *   (D22H13 Huyết Sát Fall, D22H16 Cao Lệ Defeat, D24H14 Grand Finale).
 * - Vertical 9:16 portrait framing (450x800 canvas) tailored for mobile-first portrait gameplay.
 * - ~20 seconds per cutscene (4 acts x 5s) with Ken Burns chapter art, weather/atmosphere FX,
 *   and story-progression-accurate Trần Phong rendering via HeroIdentity.js.
 * - 2-tier Vietnamese voice-over: optional MP3 (`assets/audio/voice/cutscene_*.mp3`) with
 *   automatic synchronized Web Speech API (`vi-VN`) narration fallback and mute toggle.
 */
import { heroAppearance, heroStoryTitle, heroText } from '../data/HeroIdentity.js';
import { getChapterCutsceneByKey, getChapterCutsceneByQuest } from '../data/ChapterCutscenesData.js';

export const CUTSCENE_WIDTH = 450;
export const CUTSCENE_HEIGHT = 800;
export const CUTSCENE_DURATION = 20.0;

const MOOD_PALETTES = {
  storm:     { top: '#0c101d', mid: '#1f2842', bot: '#0d0c14', accent: '#79c2ff', glow: 'rgba(121, 194, 255, 0.45)' },
  bamboo:    { top: '#0c1d18', mid: '#1e4234', bot: '#0d1612', accent: '#8ef5c4', glow: 'rgba(142, 245, 196, 0.42)' },
  dawn:      { top: '#1a2038', mid: '#7d4133', bot: '#d49a4e', accent: '#ffd584', glow: 'rgba(255, 213, 132, 0.5)' },
  mist:      { top: '#131d24', mid: '#2d4652', bot: '#12191f', accent: '#a8d8e8', glow: 'rgba(168, 216, 232, 0.42)' },
  autumn:    { top: '#241212', mid: '#6e2c1f', bot: '#1f110d', accent: '#ff9d5c', glow: 'rgba(255, 157, 92, 0.48)' },
  ember:     { top: '#1f0b0b', mid: '#5e1d16', bot: '#1a0c0a', accent: '#ff7b3b', glow: 'rgba(255, 123, 59, 0.52)' },
  golden:    { top: '#1b2b38', mid: '#8c5a26', bot: '#24180d', accent: '#ffe18a', glow: 'rgba(255, 225, 138, 0.55)' },
  moonlight: { top: '#0a0f21', mid: '#1d2d52', bot: '#0c111f', accent: '#8fd3ff', glow: 'rgba(143, 211, 255, 0.48)' },
  crimson:   { top: '#1c060c', mid: '#59111b', bot: '#19080c', accent: '#ff5260', glow: 'rgba(255, 82, 96, 0.52)' },
  grief:     { top: '#101218', mid: '#2a2d38', bot: '#0c0d12', accent: '#c4cad6', glow: 'rgba(196, 202, 214, 0.4)' }
};

function formatTimer(sec, total) {
  const s = Math.max(0, Math.min(Math.floor(sec), Math.round(total)));
  const t = Math.round(total);
  const pad = (n) => String(n).padStart(2, '0');
  return `00:${pad(s)} / 00:${pad(t)}`;
}

export class CutscenePlayer {
  constructor(sound = null) {
    this.sound = sound;
    this.raf = null;
    this.running = false;
    this.onDone = null;
    this.voiceEnabled = true;
    this._sessionProvider = null;
    this._imageCache = new Map();
    this._voiceAudio = null;
    this._usingAudioFile = false;
    this._lastSpokenAct = -1;
  }

  setSessionProvider(fn) {
    this._sessionProvider = typeof fn === 'function' ? fn : null;
  }

  setVoiceEnabled(enabled) {
    this.voiceEnabled = !!enabled;
    this._syncVoiceButton();
    if (!this.voiceEnabled) this._stopVoice();
  }

  toggleVoice() {
    this.setVoiceEnabled(!this.voiceEnabled);
    return this.voiceEnabled;
  }

  resolveHeroVisual(session = null, chapter = 22, episode = 20) {
    const s = session ?? this._sessionProvider?.() ?? null;
    const quest = { chapter, episode };
    const appearance = heroAppearance(s, quest);
    const title = heroStoryTitle(s, chapter);
    const name = s?.hero?.name?.trim() || 'Trần Phong';
    const decisions = s?.storyProgress?.decisions ?? {};
    const isHomeBranch = (decisions.D23H18 ?? decisions.D19H18) === 'home';
    const hasSupremeArt = Boolean(
      s?.storyProgress?.questFlags?.SUPREME_ART_PHA_QUAN || chapter >= 21.5
    );
    return {
      name,
      title,
      stage: appearance.storyStage,
      portrait: appearance.portrait,
      sect: appearance.sect,
      hasSupremeArt,
      isHomeBranch
    };
  }

  playChapterCutscene(chapterKeyOrQuestId, session = null, onDone = null) {
    const def =
      getChapterCutsceneByKey(chapterKeyOrQuestId) ||
      getChapterCutsceneByQuest(chapterKeyOrQuestId);
    if (!def) {
      onDone?.();
      return false;
    }
    const activeSession = session ?? this._sessionProvider?.() ?? null;
    const heroVis = this.resolveHeroVisual(activeSession, def.chapter, def.episode);
    const bgPath = def.bgHome && heroVis.isHomeBranch ? def.bgHome : def.bg;
    const acts = def.acts.map((a) => ({
      ...a,
      speaker: heroText(a.speaker, activeSession),
      text: heroText(a.text, activeSession)
    }));

    this._launchCutscene({
      videoSrc: def.videoSrc,
      voiceSrc: def.voiceSrc,
      duration: def.duration || CUTSCENE_DURATION,
      onDone,
      runCanvas: (canvas, finish) =>
        this._runChapterCanvas(canvas, finish, {
          def,
          bgPath,
          heroVis,
          acts
        })
    });
    return true;
  }

  playCaoLeDefeat(onDone = null, session = null) {
    const activeSession = session ?? this._sessionProvider?.() ?? null;
    const heroVis = this.resolveHeroVisual(activeSession, 22, 16);
    const acts = [
      {
        start: 0, end: 5,
        heading: 'CHI LĂNG · KIM CANG BẤT HOẠI',
        speaker: 'Cao Lệ',
        text: 'Kim Cang Bất Hoại đao thương bất nhập! Ngươi lấy gì phá được đại khiên của ta?!'
      },
      {
        start: 5, end: 10,
        heading: 'THỈNH VÕ TẢN VIÊN · PHÁ QUÂN',
        speaker: heroVis.name,
        text: 'Ngươi không hề hay biết... ta đã lên đỉnh Tản Viên lĩnh hội Phá Quân Bàn Nhược Chưởng!'
      },
      {
        start: 10, end: 15,
        heading: 'TUYỆT THẾ ĐỐI KHÁNG',
        speaker: 'Người kể',
        text: 'Kình lực Đỏ Vàng xoáy thẳng vào mắt trận Kim Cang — hai luồng tuyệt thế giằng co rung chuyển cả cửa ải Chi Lăng!'
      },
      {
        start: 15, end: 20,
        heading: 'PHÁ VỠ KIM CANG · ĐẠI THẮNG CAO LỆ',
        speaker: 'Người kể',
        text: `Đại Khiên Kim Cang Bất Hoại vỡ tan tành! Đại tướng Cao Lệ bại trận trước tuyệt học Thỉnh Võ của ${heroVis.name}!`
      }
    ];
    this._launchCutscene({
      videoSrc: 'assets/video/cutscene_pha_khien_cao_le.mp4',
      voiceSrc: 'assets/audio/voice/cutscene_pha_khien_cao_le.mp3',
      duration: CUTSCENE_DURATION,
      onDone,
      runCanvas: (canvas, finish) =>
        this._runCaoLeVerticalCanvas(canvas, finish, heroVis, acts)
    });
  }

  playHuyetSatFall(onDone = null, session = null) {
    const activeSession = session ?? this._sessionProvider?.() ?? null;
    const heroVis = this.resolveHeroVisual(activeSession, 22, 13);
    const acts = [
      {
        start: 0, end: 5,
        heading: 'CHI LĂNG · HUYẾT ĐÀN RUNG CHUYỂN',
        speaker: 'Huyết Sát Tôn Giả',
        text: 'Không thể nào! Huyết Đàn trăm năm của bản giáo... lại bị đám hậu bối Đại Việt đánh nát sao?!'
      },
      {
        start: 5, end: 10,
        heading: 'PHÁ TAN HUYẾT VỤ',
        speaker: 'Người kể',
        text: 'Ánh bình minh xuyên thủng màn huyết vụ dày đặc — tà trận Huyết Sát Giáo nổ tung thành ngàn mảnh tro bụi!'
      },
      {
        start: 10, end: 15,
        heading: 'HẮC ÁM TAN BIẾN',
        speaker: heroVis.name,
        text: 'Món nợ máu từ quán Rồng Lửa tới đỉnh Hải Vân hôm nay đã trả xong. Tà giáo Huyết Sát chấm dứt từ đây!'
      },
      {
        start: 15, end: 20,
        heading: 'HƯỚNG VỀ ĐỈNH CHI LĂNG',
        speaker: heroVis.name,
        text: 'Thu binh khí lại thôi anh em — phía trước chỉ còn lại một mình đại tướng Cao Lệ!'
      }
    ];
    this._launchCutscene({
      videoSrc: 'assets/video/cutscene_huyet_sat_fall.mp4',
      voiceSrc: 'assets/audio/voice/cutscene_huyet_sat_fall.mp3',
      duration: CUTSCENE_DURATION,
      onDone,
      runCanvas: (canvas, finish) =>
        this._runChapterCanvas(canvas, finish, {
          def: {
            key: '22_13',
            chapter: 22,
            title: 'CHI LĂNG · DIỆT TRỪ HUYẾT SÁT',
            epigraph: 'Huyết Đàn sụp đổ — ánh sáng thanh khiết trở lại với non sông.',
            duration: CUTSCENE_DURATION,
            mood: 'crimson',
            weather: 'embers'
          },
          bgPath: 'assets/images/chapters7/chapter22.webp',
          heroVis,
          acts
        })
    });
  }

  playGrandFinale(onDone = null, session = null) {
    const activeSession = session ?? this._sessionProvider?.() ?? null;
    const heroVis = this.resolveHeroVisual(activeSession, 24, 14);
    const acts = [
      {
        start: 0, end: 5,
        heading: 'THĂNG LONG BÌNH MINH · KHẢI HOÀN',
        speaker: 'Người kể',
        text: 'Tiếng trống chiến tranh đã lùi xa — khắp kinh thành Thăng Long rực sáng ánh đèn trời mừng ngày thái bình.'
      },
      {
        start: 5, end: 10,
        heading: 'CHÉN RƯỢU ĐỒNG TÂM',
        speaker: 'Người kể',
        text: `${heroVis.name} cùng Mai Tước, Lôi Nam, Kha Vân và bằng hữu nâng chén giữa gió thu Đại Việt.`
      },
      {
        start: 10, end: 15,
        heading: 'NON SÔNG BẤT DIỆT',
        speaker: heroVis.name,
        text: 'Từng bước chân từ đêm sấm Tây Bắc tới cửa ải Chi Lăng — tất cả đã hóa thành bình minh hôm nay.'
      },
      {
        start: 15, end: 20,
        heading: 'ĐẠI VIỆT KỲ HIỆP TRUYỆN',
        speaker: 'Người kể',
        text: 'Dù ở lại giang hồ hay mang ký ức trở về, khúc tráng ca Đại Việt Kỳ Hiệp sẽ mãi còn vang vọng thiên thu.'
      }
    ];
    this._launchCutscene({
      videoSrc: 'assets/video/cutscene_grand_finale.mp4',
      voiceSrc: 'assets/audio/voice/cutscene_grand_finale.mp3',
      duration: CUTSCENE_DURATION,
      onDone,
      runCanvas: (canvas, finish) =>
        this._runChapterCanvas(canvas, finish, {
          def: {
            key: '24_14',
            chapter: 24,
            title: 'ĐẠI KẾT CỤC · ĐẠI VIỆT KỲ HIỆP TRUYỆN',
            epigraph: 'Sơn hà thái bình · Nghĩa khí lưu truyền thiên thu.',
            duration: CUTSCENE_DURATION,
            mood: 'golden',
            weather: 'lanterns'
          },
          bgPath: heroVis.isHomeBranch
            ? 'assets/images/chapters7/modern_home.webp'
            : 'assets/images/chapters7/chapter24.webp',
          heroVis,
          acts
        })
    });
  }

  stop() {
    this.running = false;
    this._lastSpokenAct = -1;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = null;
    this._stopVoice();
    const video = typeof document !== 'undefined' ? document.getElementById('cutscene-video') : null;
    if (video) {
      try {
        video.pause();
        video.removeAttribute('src');
        video.load();
      } catch {}
    }
  }

  _launchCutscene({ videoSrc, voiceSrc, duration, onDone, runCanvas }) {
    this.stop();
    this.onDone = onDone;
    const modal = typeof document !== 'undefined' ? document.getElementById('cutscene-modal') : null;
    const video = typeof document !== 'undefined' ? document.getElementById('cutscene-video') : null;
    const canvas = typeof document !== 'undefined' ? document.getElementById('cutscene-canvas') : null;
    const skipBtn = typeof document !== 'undefined' ? document.getElementById('btn-cutscene-skip') : null;
    const voiceBtn = typeof document !== 'undefined' ? document.getElementById('btn-cutscene-voice') : null;

    if (!modal || !canvas) {
      onDone?.();
      return;
    }

    modal.hidden = false;
    this.running = true;
    this._syncVoiceButton();

    const finish = () => {
      if (!this.running) return;
      this.stop();
      modal.hidden = true;
      this.onDone?.();
    };
    if (skipBtn) skipBtn.onclick = finish;
    if (voiceBtn) {
      voiceBtn.onclick = () => {
        this.toggleVoice();
      };
    }

    const startCanvasWithVoice = () => {
      if (!this.running) return;
      if (video) video.hidden = true;
      canvas.hidden = false;
      this._tryAttachVoiceAudio(voiceSrc);
      runCanvas(canvas, finish, duration);
    };

    if (video && videoSrc && typeof fetch === 'function') {
      video.hidden = true;
      canvas.hidden = false;
      fetch(videoSrc, { method: 'HEAD' })
        .then((res) => {
          if (!this.running) return;
          if (res.ok) {
            canvas.hidden = true;
            video.hidden = false;
            video.src = videoSrc;
            video.currentTime = 0;
            video.muted = !this.voiceEnabled;
            video.onended = finish;
            video.onerror = startCanvasWithVoice;
            video.play().catch(startCanvasWithVoice);
          } else {
            startCanvasWithVoice();
          }
        })
        .catch(startCanvasWithVoice);
    } else {
      startCanvasWithVoice();
    }
  }

  _syncVoiceButton() {
    if (typeof document === 'undefined') return;
    const voiceBtn = document.getElementById('btn-cutscene-voice');
    if (voiceBtn) {
      voiceBtn.textContent = this.voiceEnabled ? 'Lồng tiếng: Bật' : 'Lồng tiếng: Tắt';
      voiceBtn.setAttribute('aria-pressed', String(this.voiceEnabled));
    }
    const video = document.getElementById('cutscene-video');
    if (video && !video.hidden) {
      video.muted = !this.voiceEnabled;
    }
  }

  _tryAttachVoiceAudio(voiceSrc) {
    this._usingAudioFile = false;
    if (!voiceSrc || !this.voiceEnabled || typeof fetch !== 'function' || typeof Audio === 'undefined') {
      return;
    }
    fetch(voiceSrc, { method: 'HEAD' })
      .then((res) => {
        if (!this.running || !this.voiceEnabled || !res.ok) return;
        this._usingAudioFile = true;
        this._cancelSpeechSynthesis();
        const audio = new Audio(voiceSrc);
        this._voiceAudio = audio;
        audio.play().catch(() => {
          this._usingAudioFile = false;
        });
      })
      .catch(() => {});
  }

  _speakVietnameseLine(text) {
    if (!this.voiceEnabled || this._usingAudioFile || !text) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      return;
    }
    try {
      const synth = window.speechSynthesis;
      synth.cancel();
      const clean = String(text).replace(/[«»""()]/g, '').trim();
      if (!clean) return;
      const utter = new SpeechSynthesisUtterance(clean);
      utter.lang = 'vi-VN';
      utter.rate = 0.96;
      utter.pitch = 0.98;
      const voices = synth.getVoices ? synth.getVoices() : [];
      const viVoice =
        voices.find((v) => v.lang && v.lang.toLowerCase() === 'vi-vn') ||
        voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('vi'));
      if (viVoice) utter.voice = viVoice;
      synth.speak(utter);
    } catch {}
  }

  _cancelSpeechSynthesis() {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {}
  }

  _stopVoice() {
    this._cancelSpeechSynthesis();
    if (this._voiceAudio) {
      try {
        this._voiceAudio.pause();
        this._voiceAudio.currentTime = 0;
      } catch {}
      this._voiceAudio = null;
    }
    this._usingAudioFile = false;
  }

  _loadImage(src) {
    if (!src || typeof Image === 'undefined') return null;
    if (this._imageCache.has(src)) return this._imageCache.get(src);
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    this._imageCache.set(src, img);
    return img;
  }

  _drawCoverImage(ctx, img, W, H, zoom = 1.06, panX = 0, panY = 0) {
    if (!img || !img.complete || !img.naturalWidth) return false;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale = Math.max(W / iw, H / ih) * zoom;
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (W - dw) / 2 + panX;
    const dy = (H - dh) / 2 + panY;
    ctx.drawImage(img, dx, dy, dw, dh);
    return true;
  }

  _drawWeather(ctx, W, H, t, weather, accent) {
    ctx.save();
    if (weather === 'rain') {
      ctx.strokeStyle = 'rgba(180, 220, 255, 0.35)';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 48; i++) {
        const rx = ((i * 53 - t * 90) % (W + 40) + W + 40) % (W + 40) - 20;
        const ry = ((i * 71 + t * 520) % (H + 60)) - 30;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 6, ry + 22);
        ctx.stroke();
      }
    } else if (weather === 'lanterns') {
      for (let i = 0; i < 18; i++) {
        const lx = ((i * 61 + Math.sin(t * 0.9 + i) * 16) % (W - 36)) + 18;
        const ly = H - ((t * (26 + (i % 4) * 8) + i * 47) % (H + 50));
        ctx.fillStyle = '#ffe599';
        ctx.shadowColor = '#ffaa33';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.ellipse(lx, ly, 5.5, 8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (weather === 'butterflies') {
      for (let i = 0; i < 16; i++) {
        const bx = ((i * 67 + Math.sin(t * 1.4 + i) * 34) % (W - 30)) + 15;
        const by = H - ((t * (30 + (i % 3) * 10) + i * 55) % (H + 40));
        const flap = 3 + Math.abs(Math.sin(t * 10 + i)) * 5;
        ctx.fillStyle = '#7ff5ff';
        ctx.shadowColor = '#4de3ff';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.ellipse(bx - 3, by, flap, 3, -0.3, 0, Math.PI * 2);
        ctx.ellipse(bx + 3, by, flap, 3, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (weather === 'petals') {
      for (let i = 0; i < 24; i++) {
        const px = ((i * 57 + Math.sin(t + i) * 26 - t * 18) % (W + 40) + W + 40) % (W + 40) - 20;
        const py = ((i * 63 + t * (34 + (i % 4) * 10)) % (H + 40)) - 20;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(t * 1.2 + i);
        ctx.fillStyle = 'rgba(255, 198, 208, 0.72)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 5.5, 2.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (weather === 'mist') {
      for (let i = 0; i < 5; i++) {
        const mx = ((t * (14 + i * 4) + i * 110) % (W + 260)) - 130;
        const my = H * (0.24 + i * 0.14);
        const g = ctx.createRadialGradient(mx, my, 10, mx, my, 130);
        g.addColorStop(0, 'rgba(220, 240, 250, 0.14)');
        g.addColorStop(1, 'rgba(220, 240, 250, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(mx - 130, my - 130, 260, 260);
      }
    } else if (weather === 'ash') {
      for (let i = 0; i < 34; i++) {
        const ax = ((i * 49 + Math.sin(t * 0.8 + i) * 20) % W + W) % W;
        const ay = ((i * 59 + t * (26 + (i % 4) * 8)) % (H + 30)) - 15;
        ctx.fillStyle = 'rgba(215, 220, 230, 0.55)';
        ctx.beginPath();
        ctx.arc(ax, ay, 1.8 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // embers / gold_dust
      const isGold = weather === 'gold_dust';
      for (let i = 0; i < 32; i++) {
        const ex = ((i * 53 + Math.sin(t * 1.2 + i) * 22) % W + W) % W;
        const ey = H - ((t * (38 + (i % 5) * 12) + i * 43) % (H + 40));
        ctx.fillStyle = isGold ? '#ffe394' : accent || '#ff9f43';
        ctx.globalAlpha = 0.68;
        ctx.beginPath();
        ctx.arc(ex, ey, 1.8 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  _drawHeroPortraitCard(ctx, W, H, t, heroVis, heroImg, palette) {
    const cx = W / 2;
    const cardW = 224;
    const cardH = 304;
    const floatY = Math.sin(t * 1.8) * 5;
    const cy = H * 0.43 + floatY;
    const x = cx - cardW / 2;
    const y = cy - cardH / 2;
    const entryAlpha = Math.min(1, t / 0.9);

    ctx.save();
    ctx.globalAlpha = entryAlpha;

    // Supreme Art Crimson-Gold Aura (Phá Quân Bàn Nhược Chưởng, Ch 21B-24)
    if (heroVis.hasSupremeArt) {
      const auraR = 178 + Math.sin(t * 4.5) * 12;
      const aura = ctx.createRadialGradient(cx, cy, 42, cx, cy, auraR);
      aura.addColorStop(0, 'rgba(255, 214, 102, 0.52)');
      aura.addColorStop(0.55, 'rgba(255, 68, 48, 0.34)');
      aura.addColorStop(1, 'rgba(255, 68, 48, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const glow = ctx.createRadialGradient(cx, cy, 35, cx, cy, 165);
      glow.addColorStop(0, palette.glow);
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, 165, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ornate vertical portrait frame
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, cardW, cardH, 18);
    ctx.clip();

    const cardBg = ctx.createLinearGradient(x, y, x, y + cardH);
    cardBg.addColorStop(0, '#1e1612');
    cardBg.addColorStop(1, '#0e0a09');
    ctx.fillStyle = cardBg;
    ctx.fillRect(x, y, cardW, cardH);

    if (heroImg && heroImg.complete && heroImg.naturalWidth) {
      const breath = 1.03 + Math.sin(t * 1.4) * 0.015;
      const scale = Math.max(cardW / heroImg.naturalWidth, cardH / heroImg.naturalHeight) * breath;
      const dw = heroImg.naturalWidth * scale;
      const dh = heroImg.naturalHeight * scale;
      const dx = cx - dw / 2;
      const dy = y + (cardH - dh) * 0.18;
      ctx.drawImage(heroImg, dx, dy, dw, dh);
    } else {
      // Stylized fallback silhouette if image is still loading
      ctx.fillStyle = '#243a44';
      ctx.beginPath();
      ctx.arc(cx, cy - 36, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(cx - 56, cy + 6, 112, 130, 28);
      ctx.fill();
    }

    // Bottom vignette inside portrait for legible nameplate
    const vig = ctx.createLinearGradient(x, y + cardH * 0.56, x, y + cardH);
    vig.addColorStop(0, 'rgba(10, 7, 6, 0)');
    vig.addColorStop(0.65, 'rgba(10, 7, 6, 0.72)');
    vig.addColorStop(1, 'rgba(10, 7, 6, 0.94)');
    ctx.fillStyle = vig;
    ctx.fillRect(x, y + cardH * 0.56, cardW, cardH * 0.44);
    ctx.restore();

    // Double gilded border
    ctx.strokeStyle = heroVis.hasSupremeArt ? '#ffd166' : palette.accent;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(x, y, cardW, cardH, 18);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 245, 215, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x + 5, y + 5, cardW - 10, cardH - 10, 14);
    ctx.stroke();

    // Nameplate & story-progression title
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff5db';
    ctx.font = '800 18px "Be Vietnam Pro", serif';
    ctx.fillText(heroVis.name.toUpperCase(), cx, y + cardH - 36);

    ctx.fillStyle = heroVis.hasSupremeArt ? '#ffd166' : palette.accent;
    ctx.font = '600 12px "Be Vietnam Pro", sans-serif';
    ctx.fillText(heroVis.title, cx, y + cardH - 16);

    ctx.restore();
  }

  _updateHud(t, total, act, actIndex, titleEl, subEl, progressEl, timerEl) {
    if (titleEl && act) titleEl.textContent = act.heading;
    if (subEl && act) {
      subEl.textContent =
        act.speaker === 'Người kể' ? act.text : `${act.speaker}: "${act.text}"`;
    }
    if (progressEl) {
      progressEl.style.width = `${Math.min(100, (t / total) * 100).toFixed(1)}%`;
    }
    if (timerEl) {
      timerEl.textContent = formatTimer(t, total);
    }
    if (actIndex !== this._lastSpokenAct && act) {
      this._lastSpokenAct = actIndex;
      this._speakVietnameseLine(act.text);
    }
  }

  _runChapterCanvas(canvas, finish, { def, bgPath, heroVis, acts }) {
    const ctx = canvas.getContext('2d');
    const W = (canvas.width = CUTSCENE_WIDTH);
    const H = (canvas.height = CUTSCENE_HEIGHT);
    const TOTAL = def.duration || CUTSCENE_DURATION;
    const palette = MOOD_PALETTES[def.mood] || MOOD_PALETTES.dawn;
    const bgImg = this._loadImage(bgPath);
    const heroImg = this._loadImage(heroVis.portrait);
    const start = performance.now();

    const titleEl = document.getElementById('cutscene-title');
    const subEl = document.getElementById('cutscene-subtitle');
    const progressEl = document.getElementById('cutscene-progress-fill');
    const timerEl = document.getElementById('cutscene-timer');

    let playedChime = false;

    const frame = (now) => {
      if (!this.running) return;
      const t = (now - start) / 1000;
      if (t >= TOTAL) {
        finish();
        return;
      }

      if (!playedChime && t >= 0.25) {
        playedChime = true;
        try { this.sound?.play?.('victory'); } catch {}
      }

      let actIndex = acts.findIndex((a) => t >= a.start && t < a.end);
      if (actIndex < 0) actIndex = acts.length - 1;
      const act = acts[actIndex];
      const actProg = Math.min(1, Math.max(0, (t - act.start) / Math.max(0.1, act.end - act.start)));

      // 1. Background gradient + Ken Burns chapter painting
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, palette.top);
      sky.addColorStop(0.55, palette.mid);
      sky.addColorStop(1, palette.bot);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      const cam = act.camera || { zoomFrom: 1.05, zoomTo: 1.14, panX: 0, panY: 0 };
      const zoom = cam.zoomFrom + (cam.zoomTo - cam.zoomFrom) * actProg;
      const panX = (cam.panX || 0) * actProg;
      const panY = (cam.panY || 0) * actProg;
      ctx.save();
      ctx.globalAlpha = 0.72;
      this._drawCoverImage(ctx, bgImg, W, H, zoom, panX, panY);
      ctx.restore();

      // Atmospheric vertical vignette for strong contrast
      const overlay = ctx.createLinearGradient(0, 0, 0, H);
      overlay.addColorStop(0, 'rgba(8, 6, 10, 0.76)');
      overlay.addColorStop(0.24, 'rgba(8, 6, 10, 0.22)');
      overlay.addColorStop(0.66, 'rgba(8, 6, 10, 0.34)');
      overlay.addColorStop(1, 'rgba(8, 6, 10, 0.88)');
      ctx.fillStyle = overlay;
      ctx.fillRect(0, 0, W, H);

      // 2. Weather particles
      this._drawWeather(ctx, W, H, t, def.weather, palette.accent);

      // 3. Top chapter badge
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = palette.accent;
      ctx.font = '700 12px "Be Vietnam Pro", sans-serif';
      ctx.fillText(`ĐẠI VIỆT KỲ HIỆP TRUYỆN`, W / 2, 74);
      ctx.fillStyle = '#fff6df';
      ctx.font = '800 17px "Be Vietnam Pro", serif';
      ctx.fillText(def.title, W / 2, 102);
      ctx.strokeStyle = 'rgba(255, 224, 145, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(W * 0.22, 120);
      ctx.lineTo(W * 0.78, 120);
      ctx.stroke();
      ctx.restore();

      // 4. Story-progression-accurate hero portrait card
      this._drawHeroPortraitCard(ctx, W, H, t, heroVis, heroImg, palette);

      // 5. Act 4 calligraphic closing banner (15s..20s)
      if (t >= TOTAL - 5.0) {
        const bannerAlpha = Math.min(1, (t - (TOTAL - 5.0)) / 1.1);
        ctx.save();
        ctx.globalAlpha = bannerAlpha;
        ctx.fillStyle = 'rgba(14, 9, 8, 0.78)';
        ctx.strokeStyle = palette.accent;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(26, H * 0.69, W - 52, 92, 12);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#ffe599';
        ctx.font = '800 16px "Be Vietnam Pro", serif';
        ctx.fillText(act.heading, W / 2, H * 0.69 + 30);

        ctx.fillStyle = '#f8ecd4';
        ctx.font = '500 12.5px "Be Vietnam Pro", sans-serif';
        this._drawWrappedLine(ctx, def.epigraph, W / 2, H * 0.69 + 58, W - 84, 17);
        ctx.restore();
      }

      // 6. Subtle vertical cinema letterbox bars & fade-in/out
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, 38);
      ctx.fillRect(0, H - 38, W, 38);

      if (t < 0.55) {
        ctx.fillStyle = `rgba(0, 0, 0, ${(1 - t / 0.55).toFixed(2)})`;
        ctx.fillRect(0, 0, W, H);
      } else if (t > TOTAL - 0.7) {
        ctx.fillStyle = `rgba(0, 0, 0, ${((t - (TOTAL - 0.7)) / 0.7).toFixed(2)})`;
        ctx.fillRect(0, 0, W, H);
      }

      this._updateHud(t, TOTAL, act, actIndex, titleEl, subEl, progressEl, timerEl);
      this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
  }

  _runCaoLeVerticalCanvas(canvas, finish, heroVis, acts) {
    const ctx = canvas.getContext('2d');
    const W = (canvas.width = CUTSCENE_WIDTH);
    const H = (canvas.height = CUTSCENE_HEIGHT);
    const TOTAL = CUTSCENE_DURATION;
    const bgImg = this._loadImage('assets/images/chapters7/chapter22.webp');
    const heroImg = this._loadImage(heroVis.portrait);
    const start = performance.now();

    const titleEl = document.getElementById('cutscene-title');
    const subEl = document.getElementById('cutscene-subtitle');
    const progressEl = document.getElementById('cutscene-progress-fill');
    const timerEl = document.getElementById('cutscene-timer');
    let shatteredSfxPlayed = false;

    const shards = Array.from({ length: 40 }, (_, i) => ({
      a: (i / 40) * Math.PI * 2 + (i % 3) * 0.14,
      spd: 110 + (i % 7) * 42,
      size: 6 + (i % 5) * 3.5,
      rot: i * 0.7
    }));

    const frame = (now) => {
      if (!this.running) return;
      const t = (now - start) / 1000;
      if (t >= TOTAL) {
        finish();
        return;
      }

      let actIndex = acts.findIndex((a) => t >= a.start && t < a.end);
      if (actIndex < 0) actIndex = acts.length - 1;
      const act = acts[actIndex];

      // Sky + Chi Lăng background
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#120b18');
      sky.addColorStop(0.55, '#3b161e');
      sky.addColorStop(1, '#1a110e');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      ctx.save();
      ctx.globalAlpha = 0.55;
      this._drawCoverImage(ctx, bgImg, W, H, 1.05 + t * 0.008, 0, -t * 1.2);
      ctx.restore();

      ctx.save();
      let shake = 0;
      if (t >= 10.0 && t < 15.0) shake = 3 + ((t - 10.0) / 5.0) * 6;
      else if (t >= 15.0 && t < 16.3) shake = 15 * (1 - (t - 15.0) / 1.3);
      if (shake > 0) {
        ctx.translate((Math.random() - 0.5) * shake * 2, (Math.random() - 0.5) * shake * 2);
      }

      this._drawWeather(ctx, W, H, t, 'embers', '#ff9f43');

      // Upper Boss Golden Vajra Dome (Kim Cang Bất Hoại)
      const bossX = W / 2;
      const bossY = 232;
      if (t < 15.0) {
        const domeR = 92 + Math.sin(t * 7) * 3;
        const domeGrad = ctx.createRadialGradient(bossX, bossY, 12, bossX, bossY, domeR);
        domeGrad.addColorStop(0, 'rgba(255, 238, 150, 0.14)');
        domeGrad.addColorStop(0.75, 'rgba(255, 195, 55, 0.36)');
        domeGrad.addColorStop(1, 'rgba(255, 224, 110, 0.92)');
        ctx.fillStyle = domeGrad;
        ctx.beginPath();
        ctx.arc(bossX, bossY, domeR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffe58f';
        ctx.lineWidth = 4;
        ctx.stroke();

        // Cracks during clash (11.5s..15s)
        if (t >= 11.5) {
          const cracks = Math.min(8, Math.floor((t - 11.5) * 3) + 2);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.4;
          for (let c = 0; c < cracks; c++) {
            const ang = Math.PI * 0.5 + (c - cracks / 2) * 0.32;
            ctx.beginPath();
            ctx.moveTo(bossX, bossY + domeR * 0.85);
            ctx.lineTo(bossX + Math.cos(ang) * domeR * 0.4, bossY + Math.sin(ang) * domeR * 0.4);
            ctx.lineTo(bossX + Math.cos(ang + 0.2) * domeR * 0.8, bossY - Math.abs(Math.sin(ang)) * domeR * 0.5);
            ctx.stroke();
          }
        }
      }

      // Lower Hero Portrait (progression-accurate Trần Phong)
      this._drawHeroPortraitCard(ctx, W, H + 210, t, heroVis, heroImg, MOOD_PALETTES.ember);

      // Vertical Beam Clash (10.0s..15.0s): Phá Quân rising into Kim Cang!
      if (t >= 10.0 && t < 15.0) {
        const prog = (t - 10.0) / 5.0;
        const clashY = 420 - prog * 115 + Math.sin(t * 22) * 10;
        const grad = ctx.createLinearGradient(W / 2, 520, W / 2, clashY);
        grad.addColorStop(0, '#ff2e2e');
        grad.addColorStop(0.6, '#ff8c24');
        grad.addColorStop(1, '#fff6b0');
        ctx.save();
        ctx.shadowColor = '#ff4d2e';
        ctx.shadowBlur = 24;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 24 + Math.sin(t * 28) * 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(W / 2, 520);
        ctx.lineTo(W / 2, clashY);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(W / 2, clashY, 22 + Math.sin(t * 36) * 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Shatter explosion (15.0s..20.0s)
      if (t >= 15.0) {
        if (!shatteredSfxPlayed) {
          shatteredSfxPlayed = true;
          try { this.sound?.play?.('breakthrough'); } catch {}
        }
        const st = t - 15.0;
        if (st < 0.5) {
          ctx.fillStyle = `rgba(255, 248, 210, ${(1 - st / 0.5) * 0.85})`;
          ctx.fillRect(0, 0, W, H);
        }
        for (const mult of [1, 1.45]) {
          ctx.strokeStyle = `rgba(255, 209, 102, ${Math.max(0, 1 - st * 0.45)})`;
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(bossX, bossY, 26 + st * 210 * mult, 0, Math.PI * 2);
          ctx.stroke();
        }
        for (const s of shards) {
          const sx = bossX + Math.cos(s.a) * s.spd * st;
          const sy = bossY + Math.sin(s.a) * s.spd * st + st * st * 42;
          const alpha = Math.max(0, 1 - st / 3.2);
          if (alpha <= 0) continue;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(sx, sy);
          ctx.rotate(s.rot + st * 6);
          ctx.fillStyle = '#ffd166';
          ctx.beginPath();
          ctx.moveTo(0, -s.size);
          ctx.lineTo(s.size * 0.7, s.size * 0.6);
          ctx.lineTo(-s.size * 0.7, s.size * 0.4);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.restore();

      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, 38);
      ctx.fillRect(0, H - 38, W, 38);

      this._updateHud(t, TOTAL, act, actIndex, titleEl, subEl, progressEl, timerEl);
      this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
  }

  _drawWrappedLine(ctx, text, cx, startY, maxWidth, lineHeight) {
    const words = String(text).split(/\s+/);
    let line = '';
    let y = startY;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, cx, y);
        line = w;
        y += lineHeight;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, cx, y);
  }
}
