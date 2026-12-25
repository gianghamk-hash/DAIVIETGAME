/**
 * DAIVIETGAME v0.2.0 — Full-Screen Vertical 2D Top-Down Overworld Engine
 * Integrated with SceneDirector for dynamic cast, props, hidden ambushes & in-world choreography.
 */
import { SceneDirector } from './SceneDirector.js';

export const WORLD_W = 1920;
export const WORLD_H = 1080;

const OBSTACLES = [
  { x: 40, y: 20, w: 620, h: 350 },    // Quán Rồng Lửa roof & upper building
  { x: 660, y: 20, w: 230, h: 455 },   // Upper waterfall & waterwheel stream
  { x: 375, y: 615, w: 230, h: 165 },  // Lower waterfall drop
  { x: 0, y: 845, w: 210, h: 160 },    // Far bottom-left stream bank
  { x: 1275, y: 355, w: 115, h: 95 },  // War drum pedestal in arena
];

function isBlocked(x, y) {
  if (x < 48 || x > WORLD_W - 48 || y < 56 || y > WORLD_H - 48) return true;
  for (const o of OBSTACLES) {
    if (x > o.x && x < o.x + o.w && y > o.y && y < o.y + o.h) return true;
  }
  return false;
}

export function detectZone(x, y) {
  if (x < 610 && y < 620) return 'Sân Quán Rồng Lửa';
  if (x >= 560 && x <= 870 && y >= 475 && y <= 630) return 'Cầu Gỗ Qua Suối';
  if (x >= 1000 && x <= 1650 && y >= 370 && y <= 795) return 'Sân Hội Tây Bắc';
  if (x >= 960 && y < 370) return 'Rừng Trúc Sau Quán';
  if (x >= 1650 && y >= 370) return 'Lối Núi Phía Đông';
  if (x < 440 && y >= 680) return 'Bến Đá Suối Trong';
  return 'Đường Làng Tây Bắc';
}

const CHIBI_KEYS = ['tran_phong', 'kha_van', 'quan_chu', 'be_na', 'huyen_co_tu', 'ha_lap', 'ho_ve', 'hac_anh'];

export class OverworldEngine {
  constructor(canvas, audio, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.audio = audio;
    this.cb = callbacks; // { getEpisode, onInteractNpc, onInteractProp, onTriggerEpisode, onNearChange, onZoneChange, onCutsceneChange }

    this.director = new SceneDirector();
    this.paused = false;
    this.zoomMode = 'near';
    this.viewW = 412;
    this.viewH = 820;
    this.dpr = 1;
    this._wasCutscene = false;

    this.player = {
      x: 910,
      y: 690,
      z: 0,
      alpha: 1,
      speed: 265,
      facingX: 1,
      walkPhase: 0,
      stepTimer: 0,
      target: null,
      clickRipple: null,
    };

    this.cam = { x: this.player.x, y: this.player.y, zoom: 1.05 };
    this.joy = { active: false, startX: 0, startY: 0, curX: 0, curY: 0, moved: false, id: null };
    this.keys = new Set();

    // Load 2K painted map & 8 hand-painted transparent chibi sprites
    this.mapImg = new Image();
    this.mapImg.src = './assets/images/maps/map_ch1.webp';

    this.chibi = {};
    for (const k of CHIBI_KEYS) {
      const im = new Image();
      im.src = `./assets/images/chibi/${k}.webp`;
      this.chibi[k] = im;
    }

    // Living particles
    this.sparks = Array.from({ length: 22 }, () => ({
      x: 370 + (Math.random() - 0.5) * 24,
      y: 535 - Math.random() * 28,
      vy: 18 + Math.random() * 24,
      vx: (Math.random() - 0.5) * 14,
      life: Math.random(),
      size: 2 + Math.random() * 2.3,
    }));
    this.leaves = Array.from({ length: 26 }, () => ({
      x: Math.random() * WORLD_W,
      y: Math.random() * WORLD_H,
      vx: -14 - Math.random() * 16,
      vy: 8 + Math.random() * 12,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 2,
      size: 4 + Math.random() * 3.5,
      isGlow: Math.random() < 0.38,
    }));
    this.koiFish = [
      { cx: 705, cy: 105, rx: 32, ry: 15, speed: 0.7, phase: 0.2, color: '#f26532' },
      { cx: 755, cy: 135, rx: 22, ry: 13, speed: -0.6, phase: 2.1, color: '#fff4e0' },
      { cx: 265, cy: 845, rx: 42, ry: 17, speed: 0.55, phase: 1.0, color: '#f07b2e' },
      { cx: 155, cy: 875, rx: 32, ry: 14, speed: -0.65, phase: 4.2, color: '#ffd166' },
      { cx: 485, cy: 745, rx: 24, ry: 11, speed: 0.8, phase: 3.1, color: '#f26532' },
    ];

    this.bindInput();
    window.addEventListener('resize', () => this.resize());
    this.resize();
  }

  syncEpisode(ep, opts = {}) {
    this.player.z = 0;
    this.player.alpha = 1;
    this.director.setupEpisode(ep, this.player, opts);
    if (opts.snapCamera) {
      this.cam.x = this.player.x;
      this.cam.y = this.player.y;
    }
  }

  getTrackerHint() {
    return this.director.trackerHint || 'Chạm để tự dẫn đường tới mục tiêu';
  }

  playPostBattle(epId, onDone) {
    this.director.playPostBattle(epId, this.player, this.audio, onDone);
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.viewW = window.innerWidth;
    this.viewH = window.innerHeight;
    this.canvas.width = Math.round(this.viewW * this.dpr);
    this.canvas.height = Math.round(this.viewH * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = 'high';
  }

  targetZoom() {
    const cover = Math.max(this.viewW / WORLD_W, this.viewH / WORLD_H);
    if (this.zoomMode === 'wide') return Math.max(cover, 0.72);
    return Math.max(cover * 1.25, this.viewW < 600 ? 1.02 : 1.08);
  }

  toggleZoom() {
    this.zoomMode = this.zoomMode === 'near' ? 'wide' : 'near';
    return this.zoomMode;
  }

  screenToWorld(sx, sy) {
    return {
      x: this.cam.x + (sx - this.viewW / 2) / this.cam.zoom,
      y: this.cam.y + (sy - this.viewH / 2) / this.cam.zoom,
    };
  }

  walkToObjective(ep) {
    if (this.director.isCutsceneActive()) return;
    const goal = this.director.getAutoWalkTarget(ep);
    if (!goal) return;
    if (goal.kind === 'npc') {
      this.walkToNpc(goal.npcId);
    } else {
      this.player.target = {
        x: goal.x,
        y: goal.y,
        interactId: null,
        propId: goal.propId || null,
      };
      this.player.clickRipple = { x: goal.x, y: goal.y, t: 0 };
      this.audio.step();
    }
  }

  walkToNpc(npcId) {
    const npc = this.director.getInteractableActors().find((n) => n.id === npcId);
    if (!npc) return;
    if (Math.hypot(this.player.x - npc.x, this.player.y - npc.y) < 112) {
      this.cb.onInteractNpc?.(npc);
      return;
    }
    const ang = Math.atan2(this.player.y - npc.y, this.player.x - npc.x);
    this.player.target = {
      x: npc.x + Math.cos(ang) * 68,
      y: npc.y + Math.sin(ang) * 68,
      interactId: npc.id,
      propId: null,
    };
    this.player.clickRipple = { x: npc.x, y: npc.y, t: 0 };
  }

  walkToProp(prop) {
    if (!prop) return;
    if (Math.hypot(this.player.x - prop.x, this.player.y - prop.y) < 92) {
      this.cb.onInteractProp?.(prop);
      return;
    }
    this.player.target = {
      x: prop.x,
      y: prop.y,
      interactId: null,
      propId: prop.id,
    };
    this.player.clickRipple = { x: prop.x, y: prop.y, t: 0 };
    this.audio.step();
  }

  findNearestTarget(maxDist = 122) {
    let best = null;
    let bestD = maxDist;
    for (const npc of this.director.getInteractableActors()) {
      const d = Math.hypot(this.player.x - npc.x, this.player.y - npc.y);
      if (d < bestD) { bestD = d; best = { kind: 'npc', item: npc }; }
    }
    for (const prop of this.director.props) {
      const d = Math.hypot(this.player.x - prop.x, this.player.y - prop.y);
      if (d < Math.min(bestD, 108)) { bestD = d; best = { kind: 'prop', item: prop }; }
    }
    return best;
  }

  bindInput() {
    window.addEventListener('keydown', (e) => {
      if (this.paused || this.director.isCutsceneActive()) return;
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        this.keys.add(k);
        this.player.target = null;
      }
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));

    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.paused || this.director.isCutsceneActive()) return;
      this.audio.ensure();
      this.joy.active = true;
      this.joy.moved = false;
      this.joy.id = e.pointerId;
      this.joy.startX = e.clientX;
      this.joy.startY = e.clientY;
      this.joy.curX = e.clientX;
      this.joy.curY = e.clientY;
      this.canvas.setPointerCapture?.(e.pointerId);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.joy.active || e.pointerId !== this.joy.id) return;
      this.joy.curX = e.clientX;
      this.joy.curY = e.clientY;
      if (Math.hypot(this.joy.curX - this.joy.startX, this.joy.curY - this.joy.startY) > 14) {
        this.joy.moved = true;
        this.player.target = null;
      }
    });

    const endPtr = (e) => {
      if (!this.joy.active || e.pointerId !== this.joy.id) return;
      const wasTap = !this.joy.moved;
      this.joy.active = false;
      this.joy.id = null;
      if (!wasTap || this.paused || this.director.isCutsceneActive()) return;
      const w = this.screenToWorld(e.clientX, e.clientY);
      const hitNpc = this.director.getInteractableActors().find((n) => Math.hypot(w.x - n.x, w.y - (n.y - 26)) < 58);
      if (hitNpc) {
        this.walkToNpc(hitNpc.id);
        return;
      }
      const hitProp = this.director.props.find((p) => Math.hypot(w.x - p.x, w.y - p.y) < 54);
      if (hitProp) {
        this.walkToProp(hitProp);
        return;
      }
      this.player.target = {
        x: Math.max(60, Math.min(WORLD_W - 60, w.x)),
        y: Math.max(70, Math.min(WORLD_H - 60, w.y)),
        interactId: null,
        propId: null,
      };
      this.player.clickRipple = { x: this.player.target.x, y: this.player.target.y, t: 0 };
      this.audio.step();
    };
    this.canvas.addEventListener('pointerup', endPtr);
    this.canvas.addEventListener('pointercancel', endPtr);
  }

  update(dt) {
    if (this.paused) return;

    // Update SceneDirector (cutscenes, VFX, ambush triggers)
    this.director.update(dt, this.player, this.audio, () => {
      this.cb.onTriggerEpisode?.();
    });

    const inCutscene = this.director.isCutsceneActive();
    if (inCutscene !== this._wasCutscene) {
      this._wasCutscene = inCutscene;
      this.cb.onCutsceneChange?.(inCutscene);
    }

    if (!inCutscene) {
      let dx = 0;
      let dy = 0;
      if (this.keys.has('w') || this.keys.has('arrowup')) dy -= 1;
      if (this.keys.has('s') || this.keys.has('arrowdown')) dy += 1;
      if (this.keys.has('a') || this.keys.has('arrowleft')) dx -= 1;
      if (this.keys.has('d') || this.keys.has('arrowright')) dx += 1;

      if (this.joy.active && this.joy.moved) {
        const jx = this.joy.curX - this.joy.startX;
        const jy = this.joy.curY - this.joy.startY;
        const len = Math.hypot(jx, jy);
        if (len > 8) { dx = jx / len; dy = jy / len; }
      } else if (dx === 0 && dy === 0 && this.player.target) {
        const tx = this.player.target.x - this.player.x;
        const ty = this.player.target.y - this.player.y;
        const dist = Math.hypot(tx, ty);
        if (dist < 12) {
          const { interactId, propId } = this.player.target;
          this.player.target = null;
          if (interactId) {
            const npc = this.director.getInteractableActors().find((n) => n.id === interactId);
            if (npc) this.cb.onInteractNpc?.(npc);
          } else if (propId) {
            const prop = this.director.props.find((p) => p.id === propId);
            if (prop) this.cb.onInteractProp?.(prop);
          }
        } else {
          dx = tx / dist;
          dy = ty / dist;
        }
      }

      const mag = Math.hypot(dx, dy);
      if (mag > 0.01) {
        dx /= mag; dy /= mag;
        const nx = this.player.x + dx * this.player.speed * dt;
        const ny = this.player.y + dy * this.player.speed * dt;
        let moved = false;
        if (!isBlocked(nx, this.player.y)) { this.player.x = nx; moved = true; }
        if (!isBlocked(this.player.x, ny)) { this.player.y = ny; moved = true; }
        if (!moved && this.player.target) this.player.target = null;
        if (Math.abs(dx) > 0.15) this.player.facingX = dx > 0 ? 1 : -1;
        this.player.walkPhase += dt * 11;
        this.player.stepTimer += dt;
        if (this.player.stepTimer > 0.34) {
          this.player.stepTimer = 0;
          this.audio.step();
        }
      } else {
        this.player.walkPhase = 0;
      }
    }

    if (this.player.clickRipple) {
      this.player.clickRipple.t += dt;
      if (this.player.clickRipple.t > 0.7) this.player.clickRipple = null;
    }

    for (const s of this.sparks) {
      s.y -= s.vy * dt;
      s.x += (s.vx + Math.sin(performance.now() * 0.005 + s.life * 6) * 8) * dt;
      s.life += dt * 0.9;
      if (s.life >= 1) {
        s.x = 370 + (Math.random() - 0.5) * 20;
        s.y = 536;
        s.life = 0;
      }
    }
    for (const l of this.leaves) {
      l.x += l.vx * dt;
      l.y += l.vy * dt;
      l.rot += l.vrot * dt;
      if (l.x < -20) l.x = WORLD_W + 20;
      if (l.y > WORLD_H + 20) l.y = -20;
    }

    // Smooth camera follow (or cutscene focus)
    const tz = this.targetZoom();
    this.cam.zoom += (tz - this.cam.zoom) * Math.min(1, dt * 6);
    const halfW = (this.viewW / 2) / this.cam.zoom;
    const halfH = (this.viewH / 2) / this.cam.zoom;
    const focus = this.director.getCameraOverride() || this.player;
    const tcx = halfW * 2 >= WORLD_W ? WORLD_W / 2 : Math.max(halfW, Math.min(WORLD_W - halfW, focus.x));
    const tcy = halfH * 2 >= WORLD_H ? WORLD_H / 2 : Math.max(halfH, Math.min(WORLD_H - halfH, focus.y));
    this.cam.x += (tcx - this.cam.x) * Math.min(1, dt * 7);
    this.cam.y += (tcy - this.cam.y) * Math.min(1, dt * 7);

    this.cb.onZoneChange?.(detectZone(this.player.x, this.player.y));
    this.cb.onNearChange?.(inCutscene ? null : this.findNearestTarget(124));
  }

  drawChibiActor(x, y, opts) {
    const {
      spriteKey, name, scale = 1, facingX = 1, walkPhase = 0,
      isPlayer = false, marker = null, now = 0,
      z = 0, alpha = 1, alert = null, knocked = false, isEnemy = false,
    } = opts;
    if (alpha <= 0.02) return;
    const ctx = this.ctx;
    const img = this.chibi[spriteKey];
    const targetH = 82 * scale;
    const bob = z > 1 ? 0 : (walkPhase > 0 ? Math.abs(Math.sin(walkPhase)) * 4.5 : Math.sin(now * 0.0028 + x) * 1.2);
    const tilt = knocked ? -0.45 : (walkPhase > 0 ? Math.sin(walkPhase) * 0.06 : 0);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);

    if (isPlayer) {
      ctx.strokeStyle = 'rgba(244, 201, 107, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 3, 24, 10, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Elliptical ground shadow (shrinks when jumping/falling high)
    const shadowScale = Math.max(0.35, 1 - z / 360);
    ctx.fillStyle = 'rgba(15, 11, 8, 0.42)';
    ctx.beginPath();
    ctx.ellipse(0, 3, 19 * scale * shadowScale, 7.5 * scale * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hand-painted transparent chibi sprite
    if (img && img.complete && img.naturalWidth > 0) {
      const drawW = targetH * (img.naturalWidth / img.naturalHeight);
      ctx.save();
      ctx.translate(0, -bob - z);
      ctx.rotate(tilt);
      if (facingX < 0) ctx.scale(-1, 1);
      ctx.drawImage(img, -drawW / 2, -targetH + 6, drawW, targetH);
      ctx.restore();
    }
    ctx.restore();

    // Nameplate
    if (name && alpha > 0.35) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '700 12px Inter, system-ui, sans-serif';
      const tw = ctx.measureText(name).width;
      const ny = y - targetH - z - 8;
      ctx.fillStyle = 'rgba(20, 14, 10, 0.82)';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x - tw / 2 - 7, ny - 10, tw + 14, 19, 9);
      else ctx.rect(x - tw / 2 - 7, ny - 10, tw + 14, 19);
      ctx.fill();
      ctx.strokeStyle = isPlayer ? '#f4c96b' : (isEnemy || marker === 'battle' ? '#e65a4f' : 'rgba(244, 201, 107, 0.48)');
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = isPlayer ? '#ffe59c' : (isEnemy || marker === 'battle' ? '#ffd0ca' : '#f8f0df');
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(name, x, ny);
      ctx.restore();
    }

    // Cutscene surprise alert badge (!) or quest marker (?)
    const badge = alert ? 'alert' : marker;
    if (badge && alpha > 0.4) {
      const floatY = y - targetH - z - 32 + Math.sin(now * 0.007 + x) * 4;
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, floatY, 12, 0, Math.PI * 2);
      ctx.fillStyle = badge === 'alert' || badge === 'battle' ? '#be2e26' : '#d89d2f';
      ctx.fill();
      ctx.strokeStyle = '#fff6de';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#fff9ec';
      ctx.font = '800 13.5px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(badge === 'alert' || badge === 'battle' ? '!' : '?', x, floatY + 0.5);
      ctx.restore();
    }
  }

  render(now) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.viewW, this.viewH);
    ctx.fillStyle = '#14100c';
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    const shake = this.director.getShakeOffset();

    ctx.save();
    ctx.translate(this.viewW / 2 + shake.x, this.viewH / 2 + shake.y);
    ctx.scale(this.cam.zoom, this.cam.zoom);
    ctx.translate(-this.cam.x, -this.cam.y);

    if (this.mapImg.complete && this.mapImg.naturalWidth > 0) {
      ctx.drawImage(this.mapImg, 0, 0, WORLD_W, WORLD_H);
    }

    // Interactive world props (firewood stove, inn gate, mountain path...)
    this.director.renderProps(ctx, now);

    // Destination ripple
    if (this.player.clickRipple) {
      const p = this.player.clickRipple.t / 0.7;
      ctx.save();
      ctx.strokeStyle = `rgba(244, 201, 107, ${1 - p})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(this.player.clickRipple.x, this.player.clickRipple.y, 12 + p * 26, 6 + p * 12, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Swimming koi fish
    for (const f of this.koiFish) {
      const ang = now * 0.001 * f.speed + f.phase;
      const fx = f.cx + Math.cos(ang) * f.rx;
      const fy = f.cy + Math.sin(ang) * f.ry;
      const dir = Math.atan2(Math.cos(ang) * f.ry * f.speed, -Math.sin(ang) * f.rx * f.speed);
      ctx.save();
      ctx.translate(fx, fy); ctx.rotate(dir);
      ctx.fillStyle = f.color; ctx.globalAlpha = 0.86;
      ctx.beginPath(); ctx.ellipse(0, 0, 7, 2.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-11, -3); ctx.lineTo(-11, 3); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    // Waterfall foam ripples
    const spots = [{ x: 830, y: 240, r: 28 }, { x: 525, y: 710, r: 26 }, { x: 760, y: 345, r: 20 }];
    for (let i = 0; i < spots.length; i++) {
      const ws = spots[i];
      const phase = ((now * 0.0014 + i * 0.35) % 1);
      ctx.save();
      ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - phase) * 0.55})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(ws.x, ws.y, ws.r * (0.45 + phase * 0.8), ws.r * 0.38 * (0.45 + phase * 0.8), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Living campfire at Quán Rồng Lửa
    const fx = 370;
    const fy = 534;
    const pulse = 0.88 + Math.sin(now * 0.012) * 0.12;
    const sway = Math.sin(now * 0.016) * 3.5;
    ctx.save();
    const glow = ctx.createRadialGradient(fx, fy - 4, 4, fx, fy - 4, 86 * pulse);
    glow.addColorStop(0, 'rgba(255, 165, 50, 0.52)');
    glow.addColorStop(0.5, 'rgba(240, 100, 30, 0.2)');
    glow.addColorStop(1, 'rgba(240, 100, 30, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(fx, fy - 4, 86 * pulse, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8531e';
    ctx.beginPath();
    ctx.moveTo(fx - 13, fy + 2);
    ctx.quadraticCurveTo(fx - 14, fy - 18, fx + sway, fy - 32 * pulse);
    ctx.quadraticCurveTo(fx + 14, fy - 18, fx + 13, fy + 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd15c';
    ctx.beginPath();
    ctx.moveTo(fx - 7, fy + 1);
    ctx.quadraticCurveTo(fx - 7, fy - 12, fx + sway * 0.6, fy - 21 * pulse);
    ctx.quadraticCurveTo(fx + 7, fy - 12, fx + 7, fy + 1);
    ctx.closePath(); ctx.fill();
    for (const s of this.sparks) {
      ctx.fillStyle = `rgba(255, 200, 90, ${1 - s.life})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.size * (1 - s.life * 0.5), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // Leaves & night fireflies
    const isNight = this.director.lighting === 'night';
    for (const l of this.leaves) {
      ctx.save();
      ctx.translate(l.x, l.y); ctx.rotate(l.rot);
      ctx.fillStyle = l.isGlow
        ? (isNight ? 'rgba(255, 240, 150, 0.85)' : 'rgba(255, 236, 168, 0.55)')
        : 'rgba(84, 152, 62, 0.72)';
      ctx.beginPath();
      if (l.isGlow) ctx.arc(0, 0, isNight ? 3 : 2.2, 0, Math.PI * 2);
      else ctx.ellipse(0, 0, l.size, l.size * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Y-sorted hand-painted chibi sprites from SceneDirector
    const ep = this.cb.getEpisode?.();
    const hasUnfiredTrigger = Boolean(this.director.triggerZone && !this.director.triggerZone.fired);
    const hasTargetProp = Boolean(this.director.getTargetProp());

    const renderList = [
      {
        y: this.player.y,
        draw: () => this.drawChibiActor(this.player.x, this.player.y, {
          spriteKey: 'tran_phong',
          name: 'Trần Phong',
          facingX: this.player.facingX,
          walkPhase: this.player.walkPhase,
          isPlayer: true,
          z: this.player.z,
          alpha: this.player.alpha,
          now,
        }),
      },
      ...this.director.actors.map((a) => {
        let marker = null;
        if (!this.director.isCutsceneActive() && ep && !hasTargetProp) {
          if (hasUnfiredTrigger && this.director.triggerZone.autoTargetNpc === a.id) {
            marker = 'quest';
          } else if (!hasUnfiredTrigger && a.id === ep.targetNpc) {
            marker = (ep.kind === 'battle' || ep.kind === 'boss') ? 'battle' : 'quest';
          }
        }
        return {
          y: a.y,
          draw: () => this.drawChibiActor(a.x, a.y, {
            spriteKey: a.sprite,
            name: a.name,
            scale: a.scale || 1,
            facingX: a.facingX || 1,
            walkPhase: a.walkPhase || 0,
            z: a.z || 0,
            alpha: a.alpha ?? 1,
            alert: a.alert,
            knocked: a.knocked,
            isEnemy: a.isEnemy,
            marker,
            now,
          }),
        };
      }),
    ];

    renderList.sort((a, b) => a.y - b.y);
    for (const r of renderList) r.draw();

    // World-space VFX (dust shockwaves, smoke bombs, lightning bolts)
    this.director.renderWorldVfx(ctx);

    // Atmospheric lighting (night / dusk / storm)
    this.director.renderLighting(ctx, WORLD_W, WORLD_H);

    ctx.restore();

    // Screen-space overlays (lightning flash + cinematic letterbox & caption)
    this.director.renderScreenOverlay(ctx, this.viewW, this.viewH);

    // Virtual joystick overlay while dragging
    if (this.joy.active && this.joy.moved && !this.paused && !this.director.isCutsceneActive()) {
      const dx = this.joy.curX - this.joy.startX;
      const dy = this.joy.curY - this.joy.startY;
      const maxR = 46;
      const dist = Math.hypot(dx, dy);
      const kx = this.joy.startX + (dist > maxR ? (dx / dist) * maxR : dx);
      const ky = this.joy.startY + (dist > maxR ? (dy / dist) * maxR : dy);
      ctx.save();
      ctx.strokeStyle = 'rgba(244, 201, 107, 0.55)';
      ctx.fillStyle = 'rgba(20, 15, 11, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(this.joy.startX, this.joy.startY, maxR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(244, 201, 107, 0.85)';
      ctx.beginPath(); ctx.arc(kx, ky, 18, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
}
