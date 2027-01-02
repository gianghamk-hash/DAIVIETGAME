import { BOARD_COLS, BOARD_ROWS, HOME_WIDTH, CELL_WIDTH, CELL_HEIGHT, boardLayout } from '../combat/BoardGeometry.js';
import { damageIndicator } from '../combat/DamageIndicator.js';
import { milestone, AURA_COLORS } from '../data/ProgressionBalance.js';
import {equipmentAura} from './GearArt.js';
import {portraitURL} from '../data/ArtURLs.js';
import { COMPANIONS_BY_ID } from '../data/CompanionsData.js';
import { getEnemyFaction } from '../data/EnemyFactionsData.js';

export function enemyRoleShortTag(unit) {
  if (!unit || unit.isBoss) return null;
  const cid = String(unit.characterId ?? '');
  const role = String(unit.role ?? '');
  if (cid.startsWith('mech_') || role.includes('Cơ quan')) return 'Cơ';
  if (cid === 'troop_heavy' || role.includes('Đỡ đòn') || role === 'Tank') return 'Thủ';
  if (cid === 'troop_medic' || role.includes('Hỗ trợ') || role === 'Healer') return 'Y';
  if (cid === 'troop_shadow' || role.includes('Sát thủ') || role === 'Assassin') return 'Sát';
  if (cid === 'troop_archer' || role.includes('Xạ thủ') || role === 'RangedDPS') return 'Cung';
  if (cid.startsWith('troop_') || role.includes('Đấu sĩ') || role.includes('Sát thương')) return 'Đấu';
  return null;
}

import { SECT_ART } from './Visuals.js';
import { getSkillVisual } from '../data/SkillVisualsData.js';
import { paintSkillEffect,preloadSkillArt7 } from './SkillEffects.js';
import { fighterKey, fighterURL, fighterUsesPortrait, fighterGrid } from '../data/PresentationData.js';
import { battleIntent } from '../combat/BattleIntent.js';
import { fighterMotion, resolvePoseFrame } from './FighterMotion.js';
const COLORS = { home: '#90ddbf', enemy: '#f4a18d' };
function rounded(ctx, x, y, width, height, radius = 5) {
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, width, height, radius);
    return;
  }
  const r = Math.min(radius, width / 2, height / 2);
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
/** Visual projection only: uses the same expanded 8×4 tactical grid as deployment. */
export class BattleRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.damageIndicators = new Map();
    this.ctx = canvas.getContext('2d');
    if (!this.ctx) throw new Error('Trình duyệt không hỗ trợ Canvas 2D.');
    this.battle = null;
    this.positions = new Map();
    this.locomotion = new Map();
    this.lunges = new Map();
    this.knockbacks = new Map();
    this.dust = [];
    this.trails = [];
    this.floating = [];
    this.effects = [];
    this.skillEffects = [];
    this.bondCombos = [];
    this.bossPhaseFlashes = [];
    this.bossTells = new Map();
    this.supremeClashes = [];
    this.shieldShatters = [];
    this.portraitCache = new Map();
    this.shake = 0;
    this.portrait = false;
    this.width = 1260;
    this.height = 680;
    this.companionImages = new Map();
    this.fighters = new Map();
    this.poses = new Map();
    this.hitFlashes = new Map();
    this.fallen = [];
    this.visualTime = 0;
    this.hitPause = 0;
    this.vfx910 = new Map();
    if (typeof Image === 'function') {
      for (const k of ['stun', 'poison', 'burn', 'bleed', 'shield', 'aura_ring']) {
        const im = new Image();
        im.src = new URL(`../../assets/images/v910/vfx_${k}.webp`, import.meta.url).href;
        this.vfx910.set(k, im);
      }
    }
    this.atlas = new Image();
    this.atlas.src = new URL(
      '../../assets/images/sect-portraits.webp',
      import.meta.url
    ).href;
    this.environment = new Image();
    this.environment.onload = () => {
      this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = 'high';
    this.backdrop = null;
    };
    this.environment.src = new URL(
      '../../assets/images/jianghu-village.webp',
      import.meta.url
    ).href;
    this.backdrop = null;
  }
  setBattle(battle) {
    this.battle = battle;
    if(battle){preloadSkillArt7(battle.units.flatMap(unit=>Object.values(unit.skills??{}).map(skill=>getSkillVisual({ownerId:unit.templateId??unit.sect??'hero',skillId:skill.id}))));for(const unit of battle.units)this.fighterImage(unit);}
    if (battle?.scene && this.environment.src !== battle.scene) {
      this.environment.src = battle.scene;
      this.backdrop = null;
    }
    this.positions.clear();
    this.locomotion.clear();
    this.lunges.clear();
    this.knockbacks.clear();
    this.dust = [];
    this.trails = [];
    this.floating = [];
    this.effects = [];
    this.skillEffects = [];
    this.bondCombos = [];
    this.bossPhaseFlashes = [];
    this.bossTells.clear();
    this.hitFlashes.clear();
    this.supremeClashes = [];
    this.shieldShatters = [];
    this.inspectedUnitId = null;
    this.shake = 0;
    this.poses.clear();
    this.fallen = [];
    this.hitPause = 0;
  }
  event(event) {
    const enabled = document.body.dataset.cardEffects !== 'false';
    if (event.type === 'cast' || event.type === 'skill:cast' || event.type === 'boss:tell') {
      const dur = event.type === 'boss:tell' ? 3 : event.ultimate ? 0.62 : 0.44;
      this.poses.set(event.actorId, {
        frame: event.ultimate || event.type === 'boss:tell' ? 3 : 2,
        kind: event.ultimate || event.type === 'boss:tell' ? 'ult' : 'attack',
        life: dur,
        duration: dur
      });
      if (enabled && event.type === 'cast' && (event.skillTier === 'mma' || event.skill === 'Liên Hoàn MMA')) {
        const mmaActor = this.battle?.units.find((u) => u.id === event.actorId);
        if (mmaActor?.gridPosition) {
          this.floating.push({
            type: 'status',
            text: 'LIÊN HOÀN MMA!',
            color: '#38bdf8',
            position: { ...mmaActor.gridPosition },
            life: 1.15,
            duration: 1.15
          });
          this.effects.push({
            type: 'ultimate',
            position: { ...mmaActor.gridPosition },
            damageType: 'physical',
            life: 0.55,
            duration: 0.55
          });
        }
      }
      if (enabled && event.type !== 'boss:tell') {
        const actor = this.battle?.units.find((u) => u.id === event.actorId);
        const tid = event.targetId ?? event.targets?.[0]?.id;
        const target = tid ? this.battle?.units.find((u) => u.id === tid) : null;
        if (actor && target && actor.id !== target.id && (actor.stats?.attackRange ?? 1) <= 1 && actor.gridPosition && target.gridPosition) {
          const aPos = this.positions.get(actor.id) ?? this.project(actor.gridPosition);
          const tPos = this.positions.get(target.id) ?? this.project(target.gridPosition);
          const dx = tPos.x - aPos.x, dy = tPos.y - aPos.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 12 && dist < CELL_WIDTH * 2.2) {
            const reach = Math.min(event.ultimate ? 44 : 32, dist * 0.3);
            this.lunges.set(actor.id, {
              dx: (dx / dist) * reach,
              dy: (dy / dist) * reach * 0.65,
              life: event.ultimate ? 0.48 : 0.34,
              duration: event.ultimate ? 0.48 : 0.34
            });
          }
        }
      }
    }
    if (event.type === 'effect' && event.name === 'knockback' && event.targetId) {
      this.knockbacks.set(event.targetId, 0.5);
    }
    if (event.type === 'miss' && event.targetId) {
      this.poses.set(event.targetId, { frame: 1, kind: 'dodge', life: 0.34, duration: 0.34 });
    }
    if (event.type === 'damage') {
      const fullyBlocked = (event.absorbed ?? 0) > 0 && (event.amount ?? 0) <= 0;
      if (fullyBlocked) {
        this.poses.set(event.targetId, { frame: 0, kind: 'block', life: 0.28, duration: 0.28 });
      } else {
        this.poses.set(event.targetId, { frame: 4, kind: 'hurt', life: 0.22, duration: 0.22 });
        this.hitFlashes.set(event.targetId, 0.08);
        if (event.crit) {
          this.hitPause = 0.045;
          this.shake = Math.max(this.shake, 0.14);
        }
      }
    }
    if (event.type === 'boss:tell' && event.actorId) {
      if (!this.bossTells) this.bossTells = new Map();
      this.bossTells.set(event.actorId, { name: event.name ?? '', life: 3, duration: 3 });
      this.shake = Math.max(this.shake, 0.16);
    }
    if ((event.type === 'boss:interrupt' || event.type === 'boss:cancel' || event.type === 'boss:phase') && event.actorId) {
      this.bossTells?.delete(event.actorId);
      if (event.type === 'boss:phase' && enabled) {
        this.shake = Math.max(this.shake, 0.36);
        this.hitPause = Math.max(this.hitPause ?? 0, 0.055);
        const actor = this.battle?.units.find((u) => u.id === event.actorId);
        if (actor?.gridPosition) {
          this.effects.push({ type: 'ultimate', position: { ...actor.gridPosition }, damageType: 'boss', life: 0.85, duration: 0.85 });
        }
        this.bossPhaseFlashes.push({
          actorId: event.actorId,
          name: event.name ?? actor?.name ?? '',
          phase: event.phase ?? 2,
          dialogue: event.dialogue ?? '',
          life: 1.55,
          duration: 1.55
        });
        if (this.bossPhaseFlashes.length > 2) this.bossPhaseFlashes.shift();
      }
    }
    if (event.type === 'boss:wave' && enabled && (event.phase ?? 1) >= 2) {
      this.shake = Math.max(this.shake, 0.28);
      const wp = event.phase ?? 2;
      this.bossPhaseFlashes.push({
        actorId: null,
        isWave: true,
        name: wp >= 3 ? 'BOSS CUỐI XUẤT TRẬN' : `MINI BOSS ${wp}`,
        phase: wp,
        dialogue: wp >= 3
          ? 'Đợt 3/3 · Thủ lĩnh tối hậu lộ diện — dốc toàn lực!'
          : `Đợt ${wp}/3 · Mini Boss ${wp} dẫn viện binh áp sát!`,
        life: 1.5,
        duration: 1.5
      });
      if (this.bossPhaseFlashes.length > 2) this.bossPhaseFlashes.shift();
    }
    if (event.type === 'death') {
      this.bossTells?.delete(event.targetId);
      const unit = this.battle?.units.find((u) => u.id === event.targetId),
        p =
          this.positions.get(event.targetId) ??
          (unit?.gridPosition ? this.project(unit.gridPosition) : null);
      if (unit && p) this.fallen.push({ unit, p: { ...p }, life: 1 });
      if (this.fallen.length > 12) this.fallen.shift();
    }
    if (event.type === 'supreme:clash' && enabled) {
      this.hitPause = Math.max(this.hitPause ?? 0, 0.055);
      this.shake = Math.max(this.shake, 0.42);
      if (!this.supremeClashes) this.supremeClashes = [];
      this.supremeClashes.push({ ...event, life: 1.65, duration: 1.65 });
      if (this.supremeClashes.length > 2) this.supremeClashes.shift();
    }
    if (event.type === 'supreme:shield_break' && enabled) {
      this.hitPause = Math.max(this.hitPause ?? 0, 0.085);
      this.shake = Math.max(this.shake, 0.52);
      if (!this.shieldShatters) this.shieldShatters = [];
      const shards = Array.from({ length: 28 }, (_, i) => ({
        a: (i / 28) * Math.PI * 2 + (i % 3) * 0.14,
        spd: 90 + (i % 6) * 32,
        size: 6 + (i % 4) * 3,
        rot: i * 0.6
      }));
      this.shieldShatters.push({ ...event, shards, life: 1.75, duration: 1.75 });
      if (event.position) {
        this.floating.push({ type: 'status', text: 'PHÁ VỠ KIM CANG!', color: '#ffd166', position: { ...event.position }, life: 1.4, duration: 1.4 });
      }
    }
    if (event.type === 'elemental:break' && enabled) {
      this.hitPause = Math.max(this.hitPause ?? 0, 0.055);
      this.shake = Math.max(this.shake, 0.28);
      if (event.position) {
        this.floating.push({
          type: 'status',
          text: 'PHÁ THẾ!',
          color: '#fde047',
          position: { ...event.position },
          life: 1.25
        });
        if (this.floating.length > 34) this.floating.shift();
      }
    }
    if (event.type === 'zippo:grit' && enabled) {
      this.hitPause = Math.max(this.hitPause ?? 0, 0.045);
      this.shake = Math.max(this.shake, 0.18);
      if (event.position) {
        this.floating.push({
          type: 'status',
          text: 'NHỊP THỞ CASCADEUR!',
          color: '#fb923c',
          position: { ...event.position },
          life: 1.35
        });
        if (this.floating.length > 34) this.floating.shift();
      }
    }
    if (event.type === 'bond:combo' && enabled) {
      this.hitPause = 0.065;
      this.shake = 0.4;
      for (const uid of [event.actorId, event.partnerId, event.thirdPartnerId]) {
        if (uid) this.poses.set(uid, { frame: 3, kind: 'ult', life: 1.0, duration: 1.0 });
      }
      this.bondCombos.push({ ...event, life: 2.35, duration: 2.35 });
      if (this.bondCombos.length > 3) this.bondCombos.shift();
    }
    if (event.type === 'skill:cast' && enabled) {
      const profile = getSkillVisual(event);
      if (profile) {
        // Reserve room for ultimates when many basic attacks resolve in one tick.
        if (
          !profile.ultimate &&
          this.skillEffects.filter((e) => !e.profile.ultimate).length >= 8
        )
          return;
        const actor=this.battle?.units.find(u=>u.id===event.actorId);
        const isEnemy = actor?.team === 'enemy';
        const isMech = actor?.archetypeKind === 'mech' || String(actor?.characterId ?? '').startsWith('mech_');
        const bossTierMap = {
          doi_truong: 1, doc_le: 1, boss_examiner: 1, boss_captain: 1,
          do_mau: 2, trinh_nghiem: 2, nguyet_linh: 2, boss_river: 2, boss_marshal: 2,
          thiet_dien_quy: 3, cao_le: 3, huyen_co_tu: 3,
          huyet_sat: 4
        };
        const bossTier = isEnemy ? (bossTierMap[actor?.characterId] ?? (actor?.isBoss ? 2 : 0)) : 0;
        const isSectMaster = Boolean(actor?.isSectMaster);
        const isBossUnit = bossTier > 0;
        const phaseBoost = (event.bossPhase ?? 1) >= 2 ? 0.22 : 0;
        let pScale = Math.min(1.8, actor?.promotionSkillBoost ?? 1);
        if (isSectMaster && profile.ultimate) {
          pScale = Math.max(pScale, 1.65);
          this.shake = Math.max(this.shake, 0.30);
          if (actor?.gridPosition) {
            this.effects.push({
              type: 'ultimate',
              position: { ...actor.gridPosition },
              damageType: isEnemy ? 'boss' : 'magical',
              life: 0.8,
              duration: 0.8
            });
          }
        }
        if (!isEnemy && profile.ultimate) {
          this.hitPause = Math.max(this.hitPause ?? 0, 0.055);
          this.shake = Math.max(this.shake, 0.22);
        }
        if (isEnemy && profile.ultimate) {
          const bossScaleByTier = [1.22, 1.45, 1.70, 1.98, 2.24];
          const bossShakeByTier = [0.12, 0.24, 0.32, 0.42, 0.50];
          pScale = Math.max(pScale, isBossUnit ? bossScaleByTier[bossTier] + phaseBoost : isMech ? 1.46 : 1.24);
          this.shake = Math.max(this.shake, isBossUnit ? bossShakeByTier[bossTier] + (phaseBoost ? 0.06 : 0) : isMech ? 0.20 : 0.12);
          if (bossTier >= 2) this.hitPause = Math.max(this.hitPause ?? 0, bossTier >= 4 ? 0.07 : 0.055);
          if (actor?.gridPosition) {
            this.effects.push({
              type: 'ultimate',
              position: { ...actor.gridPosition },
              damageType: isBossUnit ? 'boss' : isMech ? 'mech' : 'magical',
              life: isBossUnit ? 0.65 + bossTier * 0.12 : 0.55,
              duration: isBossUnit ? 0.65 + bossTier * 0.12 : 0.55
            });
          }
        }
        const effDur = profile.duration * (bossTier >= 3 && profile.ultimate ? 1.22 : 1);
        this.skillEffects.push({
          ...event,
          bossTier,
          promotionScale: pScale,
          divine: actor?.tier === 6 || (bossTier >= 3 && profile.ultimate),
          profile,
          duration: effDur,
          life: effDur
        });
        if (this.skillEffects.length > 18)
          this.skillEffects.splice(
            this.skillEffects.findIndex((e) => !e.profile.ultimate) >= 0
              ? this.skillEffects.findIndex((e) => !e.profile.ultimate)
              : 0,
            1
          );
      }
    }
    if (event.type === 'effect' && enabled) {
      const STATUS_CALLOUTS = {
        freeze: ['ĐÓNG BĂNG!', '#88f0ff'],
        silence: ['CÂM LẶNG!', '#e59eff'],
        stun: ['CHOÁNG!', '#ffe078'],
        root: ['TRÓI CHÂN!', '#8ef0a8'],
        charm: ['MÊ HOẶC!', '#ff9ed2'],
        taunt: ['KHIÊU KHÍCH!', '#ff9d6e'],
        haste: ['TĂNG TỐC!', '#7ef5d8'],
        slow: ['LÀM CHẬM!', '#b89eff'],
        crit_up: ['TĂNG BẠO!', '#ffd86b'],
        lifesteal_up: ['HÚT MÁU!', '#ff738a'],
        attack_up: ['TĂNG CÔNG!', '#fde047'],
        attack_down: ['GIẢM CÔNG!', '#d69eff'],
        dodge_up: ['TĂNG NÉ!', '#93c5fd'],
        accuracy_down: ['MÙ MỜ!', '#cbd5e1'],
        magical_defense_down: ['PHÁ NỘI PHÒNG!', '#c7a4ff'],
        physical_defense_down: ['PHÁ GIÁP!', '#ffad7d'],
        internal_injury: ['NỘI THƯƠNG!', '#fb7185'],
        regen: ['HỒI PHỤC!', '#6ee7b7'],
        melee_reflect: ['PHẢN ĐÒN!', '#fdba74'],
        bleed: ['CHẢY MÁU!', '#ff5c7a'],
        cleanse: ['GIẢI HIỆU ỨNG!', '#b8ffdf']
      };
      const badge = STATUS_CALLOUTS[event.name];
      const u = badge ? this.battle?.units.find((x) => x.id === event.targetId) : null;
      if (badge && u?.gridPosition) {
        this.floating.push({ type: 'status', text: badge[0], color: badge[1], position: { ...u.gridPosition }, life: 0.95 });
        if (this.floating.length > 34) this.floating.shift();
      }
    }
    if (['damage', 'heal', 'miss'].includes(event.type) && event.position) {
      const fullyBlocked = event.type === 'damage' && (event.absorbed ?? 0) > 0 && (event.amount ?? 0) <= 0;
      if (fullyBlocked) {
        this.floating.push({ type: 'status', text: 'ĐỠ ĐÒN!', color: '#ffe082', position: { ...event.position }, life: 0.85 });
      } else {
        this.floating.push({ ...event, life: 0.85 });
      }
      if (this.floating.length > 34) this.floating.shift();
      if (event.type !== 'miss' && !fullyBlocked && enabled)
        this.effects.push({ ...event, life: 0.3, duration: 0.3 });
    }
    if (this.effects.length > 24) this.effects.shift();
  }
  resize() {
    const cssWidth = this.canvas.getBoundingClientRect().width || 960;
    const layoutAttr = globalThis.document?.documentElement?.dataset?.layout;
    const arenaStyleAttr = globalThis.document?.documentElement?.dataset?.arenaStyle ?? 'afk';
    this.portrait = layoutAttr ? layoutAttr === 'portrait' : cssWidth < 600;
    this.afkStyle = arenaStyleAttr === 'afk';
    this.afkPortrait = this.portrait && this.afkStyle;
    const parentRect = this.canvas.parentElement?.getBoundingClientRect?.() || this.canvas.getBoundingClientRect();
    const cW = parentRect.width || cssWidth || 412;
    const cH = parentRect.height || Math.round(cW * 1.15);
    if (this.afkPortrait) {
      this.width = 1080;
      this.height = Math.round(this.width * Math.min(1.72, Math.max(1.02, cH / cW)));
    } else {
      this.width = 1280;
      this.height = Math.round(this.width * Math.min(0.84, Math.max(0.48, cH / cW)));
    }
    const scale =
      (Math.min(globalThis.devicePixelRatio || 1, 2) * cssWidth) / this.width;
    this.canvas.width = Math.round(this.width * scale);
    this.canvas.height = Math.round(this.height * scale);
    this.ctx.setTransform(
      this.canvas.width / this.width,
      0,
      0,
      this.canvas.height / this.height,
      0,
      0
    );
    this.backdrop = null;
  }
  pickUnitAtClient(clientX, clientY) {
    if (!this.battle?.units || !this.canvas?.getBoundingClientRect) return null;
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const lx = ((clientX - rect.left) / rect.width) * this.width;
    const ly = ((clientY - rect.top) / rect.height) * this.height;
    let best = null;
    let bestDist = Infinity;
    for (const u of this.battle.units) {
      if (!u.alive) continue;
      const pos = this.positions.get(u.id) || (u.gridPosition ? this.project(u.gridPosition) : null);
      if (!pos) continue;
      const cx = pos.x;
      const cy = pos.y - (u.isBoss ? 72 : 56);
      const dx = Math.abs(lx - cx);
      const dy = Math.abs(ly - cy);
      if (dx <= (u.isBoss ? 105 : 84) && dy <= (u.isBoss ? 128 : 104)) {
        const d = Math.hypot(dx, dy);
        if (d < bestDist) {
          bestDist = d;
          best = u;
        }
      }
    }
    return best;
  }
  project(position) {
    if (this.afkPortrait) {
      // Full-courtyard AFK Arena calibration on arena_master_daiviet.webp (wide horizontal & vertical spacing for larger fighters)
      const padX = Math.round(this.width * 0.085);
      const colStep = (this.width - padX * 2) / BOARD_COLS;
      const topY = Math.round(this.height * 0.36);
      const rowStep = Math.round(this.height * 0.44) / 4;
      return {
        x: padX + (position.x + 0.5) * colStep,
        y: topY + (position.y + 0.5) * rowStep
      };
    }
    // Landscape / desktop full-screen calibration inside the stone platform (x: 10%..90%, y: 36%..78%)
    const padX = Math.round(this.width * 0.10);
    const colStep = (this.width - padX * 2) / BOARD_COLS;
    const topY = Math.round(this.height * 0.36);
    const rowStep = Math.round(this.height * 0.42) / 4;
    return {
      x: padX + (position.x + 0.5) * colStep,
      y: topY + (position.y + 0.5) * rowStep
    };
  }
  drawBoard() {
    if (this.backdrop) return this.backdrop;
    const canvas = document.createElement('canvas');
    canvas.width = this.width;
    canvas.height = this.height;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, this.width, this.height);
    gradient.addColorStop(0, '#f3ecda');
    gradient.addColorStop(0.5, '#eae0c6');
    gradient.addColorStop(1, '#dfd1b0');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.height);
    if (this.environment.complete && this.environment.naturalWidth) {
      ctx.globalAlpha = this.afkStyle ? 1 : 0.88;
      const ratio = Math.max(
        this.width / this.environment.width,
        this.height / this.environment.height
      );
      const drawW = this.environment.width * ratio;
      const drawH = this.environment.height * ratio;
      ctx.drawImage(
        this.environment,
        (this.width - drawW) / 2,
        (this.height - drawH) * 0.58,
        drawW,
        drawH
      );
      ctx.globalAlpha = 1;
      if (this.afkStyle) {
        // AFK Style: borderless 8x4 arena with subtle top HUD vignette & soft bottom edge blend
        const topVig = ctx.createLinearGradient(0, 0, 0, this.height * 0.18);
        topVig.addColorStop(0, 'rgba(10, 12, 16, 0.56)');
        topVig.addColorStop(1, 'rgba(10, 12, 16, 0)');
        ctx.fillStyle = topVig;
        ctx.fillRect(0, 0, this.width, this.height * 0.18);

        const groundGrad = ctx.createLinearGradient(0, this.height * 0.72, 0, this.height);
        groundGrad.addColorStop(0, 'rgba(12, 10, 8, 0)');
        groundGrad.addColorStop(1, 'rgba(12, 10, 8, 0.52)');
        ctx.fillStyle = groundGrad;
        ctx.fillRect(0, this.height * 0.72, this.width, this.height * 0.28);

        this.backdrop = canvas;
        return canvas;
      }
      // Soft silk-parchment scrim so units and tactical grid stay crisp on any lighting
      ctx.fillStyle = 'rgba(244, 238, 220, 0.14)';
      ctx.fillRect(0, 0, this.width, this.height);
    }
    if (this.afkStyle) {
      this.backdrop = canvas;
      return canvas;
    }
    // Subtle inner courtyard gold frame
    ctx.strokeStyle = 'rgba(184, 141, 68, 0.45)';
    ctx.lineWidth = 2;
    rounded(ctx, 12, 12, this.width - 24, this.height - 24, 12);
    ctx.stroke();
    ctx.lineWidth = 1;
    for (let col = 0; col < BOARD_COLS; col++)
      for (let row = 0; row < BOARD_ROWS; row++) {
        const center = this.project({ x: col, y: row }),
          w = CELL_WIDTH,
          h = CELL_HEIGHT;
        const x = center.x - w / 2 + 3,
          y = center.y - h / 2 + 3;
        rounded(ctx, x, y + 3, w - 6, h - 6, 8);
        ctx.fillStyle = 'rgba(62, 48, 26, 0.12)';
        ctx.fill();
        const slab = ctx.createLinearGradient(x, y, x, y + h);
        slab.addColorStop(0, col < HOME_WIDTH ? 'rgba(218, 236, 223, 0.34)' : 'rgba(245, 229, 211, 0.34)');
        slab.addColorStop(1, col < HOME_WIDTH ? 'rgba(186, 215, 195, 0.24)' : 'rgba(227, 200, 173, 0.24)');
        rounded(ctx, x, y, w - 6, h - 8, 8);
        ctx.fillStyle = slab;
        ctx.fill();
        ctx.strokeStyle = col < HOME_WIDTH ? 'rgba(29, 93, 59, 0.45)' : 'rgba(168, 40, 32, 0.42)';
        ctx.stroke();
        ctx.fillStyle = col < HOME_WIDTH ? 'rgba(29, 93, 59, 0.25)' : 'rgba(168, 40, 32, 0.22)';
        ctx.beginPath();
        ctx.arc(x + 9, y + 8, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    ctx.strokeStyle = 'rgba(184, 141, 68, 0.75)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 7]);
    ctx.beginPath();
    if (this.portrait) {
      ctx.moveTo(38, 69 + HOME_WIDTH * CELL_HEIGHT);
      ctx.lineTo(this.width-38, 69 + HOME_WIDTH * CELL_HEIGHT);
    } else {
      ctx.moveTo(30 + HOME_WIDTH * CELL_WIDTH, 76);
      ctx.lineTo(30 + HOME_WIDTH * CELL_WIDTH, this.height-60);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '800 15px Georgia, serif';
    ctx.shadowColor = 'rgba(244, 238, 220, 0.95)';
    ctx.shadowBlur = 8;
    if (this.portrait) {
      ctx.fillStyle = '#a82820';
      ctx.fillText('ĐỐI THỦ', this.width/2, 32);
      ctx.fillStyle = '#1d5d3b';
      ctx.fillText('ĐỘI NHÀ', this.width/2, this.height-28);
    } else {
      ctx.fillStyle = '#1d5d3b';
      ctx.fillText('ĐỘI NHÀ', this.width/4, 34);
      ctx.fillStyle = '#a82820';
      ctx.fillText('ĐỐI THỦ', this.width*3/4, 34);
    }
    ctx.restore();
    ctx.font = 'italic 700 12px Georgia, serif';
    ctx.fillStyle = '#7c5a21';
    ctx.fillText('ĐẠI VIỆT · LUẬN KIẾM ĐÀI', this.width / 2, this.portrait ? 54 : 34);
    this.backdrop = canvas;
    return canvas;
  }
  render(dt = 0) {
    const ctx = this.ctx;
    const enabled = document.body.dataset.cardEffects !== 'false';
    const reduced =
      globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ??
      false;
    const motion = enabled && !reduced;
    const visualDt = motion && this.hitPause > 0 ? 0 : dt;
    this.hitPause = Math.max(0, this.hitPause - dt);
    this.visualTime += visualDt;
    for (const [id, pose] of this.poses) {
      pose.life -= visualDt;
      if (pose.life <= 0) this.poses.delete(id);
    }
    const shakeMag = motion && this.shake > 0.01 ? Math.min(14, this.shake * 14) : 0;
    this.shake = Math.max(0, this.shake - dt * 2.8);
    ctx.save();
    if (shakeMag > 0.2) {
      ctx.translate(Math.sin(this.visualTime * 65) * shakeMag, Math.cos(this.visualTime * 53) * shakeMag * 0.6);
    }
    ctx.drawImage(this.drawBoard(), 0, 0);
    if (!this.battle) {
      ctx.restore();
      return;
    }
    this.damageIndicators.clear();
    // Update footstep dust & dash afterimage trails
    for (const [id, rem] of this.knockbacks) {
      if (rem - visualDt <= 0) this.knockbacks.delete(id);
      else this.knockbacks.set(id, rem - visualDt);
    }
    for (const [id, lg] of this.lunges) {
      lg.life -= visualDt;
      if (lg.life <= 0) this.lunges.delete(id);
    }
    this.dust = this.dust
      .map((d) => ({ ...d, x: d.x + d.vx * visualDt, y: d.y + d.vy * visualDt, life: d.life - visualDt }))
      .filter((d) => d.life > 0);
    this.trails = this.trails
      .map((tr) => ({ ...tr, life: tr.life - visualDt }))
      .filter((tr) => tr.life > 0);

    // Draw ground footstep dust beneath fighters
    if (motion && this.dust.length) {
      for (const d of this.dust) {
        const a = Math.max(0, d.life / d.maxLife);
        ctx.save();
        ctx.globalAlpha = a * 0.45;
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.ellipse(d.x, d.y, d.r * (1.5 - a * 0.5), d.r * 0.55 * (1.5 - a * 0.5), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    // Draw khinh cong (dash/blink) afterimages beneath live fighters
    if (motion && this.trails.length) {
      for (const tr of this.trails) {
        const img = this.fighterImage(tr.unit);
        if (img?.complete && img.naturalWidth) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, (tr.life / tr.maxLife) * 0.34);
          this.drawFighter(tr.unit, { x: tr.x, y: tr.y }, img, tr.frame, false, null, tr.facing, 0);
          ctx.restore();
        }
      }
    }

    for (const unit of this.battle.units
      .filter((u) => u.alive && u.gridPosition)
      .sort((a, b) => (a.gridPosition.y - b.gridPosition.y) || (a.gridPosition.x - b.gridPosition.x))) {
      const desired = this.project(unit.gridPosition);
      let loco = this.locomotion.get(unit.id);
      if (!loco) {
        loco = {
          x: desired.x, y: desired.y,
          fromX: desired.x, fromY: desired.y,
          toX: desired.x, toY: desired.y,
          mode: 'walk', arcT: 1, dustCd: 0, trailCd: 0,
          facing: unit.team === 'home' ? 1 : -1
        };
        this.locomotion.set(unit.id, loco);
      }
      // Detect when unit switches to a new grid cell
      if (Math.hypot(desired.x - loco.toX, desired.y - loco.toY) > 2) {
        const jumpDist = Math.hypot(desired.x - loco.x, desired.y - loco.y);
        loco.fromX = loco.x; loco.fromY = loco.y;
        loco.toX = desired.x; loco.toY = desired.y;
        loco.arcT = 0;
        if (this.knockbacks.has(unit.id)) {
          loco.mode = 'knockback';
          this.poses.set(unit.id, { frame: 4, kind: 'hurt', life: 0.3, duration: 0.3 });
        } else if (jumpDist > CELL_WIDTH * 1.45) {
          loco.mode = 'dash';
        } else {
          loco.mode = 'walk';
        }
      }

      let liftY = 0;
      let isMoving = false;
      if (!motion) {
        loco.x = desired.x; loco.y = desired.y; loco.arcT = 1;
      } else {
        const dx = desired.x - loco.x, dy = desired.y - loco.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 1.8) {
          isMoving = true;
          if (Math.abs(dx) > 4 && loco.mode !== 'knockback') {
            loco.facing = dx > 0 ? 1 : -1;
          }
          if (loco.mode === 'dash') {
            loco.arcT = Math.min(1, loco.arcT + visualDt / 0.28);
            const ease = 1 - Math.pow(1 - loco.arcT, 3);
            loco.x = loco.fromX + (loco.toX - loco.fromX) * ease;
            loco.y = loco.fromY + (loco.toY - loco.fromY) * ease;
            liftY = -Math.sin(loco.arcT * Math.PI) * 34;
            loco.trailCd -= visualDt;
            if (loco.trailCd <= 0) {
              loco.trailCd = 0.055;
              const fGrid = fighterGrid(fighterKey(unit));
              this.trails.push({ unit, x: loco.x, y: loco.y + liftY, frame: fGrid.frames === 24 ? 8 : (fGrid.frames === 12 ? 2 : 1), facing: loco.facing, life: 0.24, maxLife: 0.24 });
              if (this.trails.length > 24) this.trails.shift();
            }
          } else if (loco.mode === 'knockback') {
            loco.arcT = Math.min(1, loco.arcT + visualDt / 0.22);
            const ease = 1 - Math.pow(1 - loco.arcT, 3);
            loco.x = loco.fromX + (loco.toX - loco.fromX) * ease;
            loco.y = loco.fromY + (loco.toY - loco.fromY) * ease;
            liftY = -Math.sin(loco.arcT * Math.PI) * 10;
            loco.dustCd -= visualDt;
            if (loco.dustCd <= 0) {
              loco.dustCd = 0.05;
              this.dust.push({ x: loco.x, y: loco.y + 24, vx: -dx * 0.4, vy: -8, r: 7, color: '#c4ad82', life: 0.3, maxLife: 0.3 });
            }
          } else {
            // Smooth continuous velocity-based walk matched to unit.stats.moveSpeed
            const speed = Math.max(CELL_WIDTH * (unit.stats?.moveSpeed || 1.45) * 1.15, 118);
            const step = Math.min(dist, speed * visualDt);
            loco.x += (dx / dist) * step;
            loco.y += (dy / dist) * step;
            loco.dustCd -= visualDt;
            if (loco.dustCd <= 0) {
              loco.dustCd = 0.17;
              this.dust.push({ x: loco.x - (dx / dist) * 10, y: loco.y + 25, vx: -(dx / dist) * 18, vy: -6, r: 5.5, color: '#cbb78e', life: 0.28, maxLife: 0.28 });
              if (this.dust.length > 36) this.dust.shift();
            }
          }
        } else {
          loco.x = desired.x; loco.y = desired.y; loco.arcT = 1;
          loco.facing = unit.team === 'home' ? 1 : -1;
        }
      }

      // Apply subtle melee lunge offset during attack/ult
      let lungeX = 0, lungeY = 0;
      const lg = motion ? this.lunges.get(unit.id) : null;
      if (lg && lg.duration > 0) {
        const lp = Math.min(1, Math.max(0, 1 - lg.life / lg.duration));
        const curve = Math.sin(Math.pow(lp, 0.65) * Math.PI);
        lungeX = lg.dx * curve;
        lungeY = lg.dy * curve;
        if (Math.abs(lg.dx) > 4) loco.facing = lg.dx > 0 ? 1 : -1;
      }

      const p = { x: loco.x + lungeX, y: loco.y + lungeY };
      const drawP = { x: p.x, y: p.y + liftY };
      this.positions.set(unit.id, p);
      const bossMul = unit.isBoss ? 1.18 : 1.0;
      const art = SECT_ART[unit.sect] ?? SECT_ART.TuDo,
        w = Math.round((this.afkPortrait ? 214 : (this.portrait ? 188 : 182)) * bossMul),
        h = Math.round((this.afkPortrait ? 222 : (this.portrait ? 196 : 188)) * bossMul),
        top = drawP.y - Math.round((this.afkPortrait ? 182 : (this.portrait ? 156 : 148)) * bossMul);
      const shadowScale = Math.max(0.65, 1 + liftY / 90);
      ctx.fillStyle = 'rgba(26, 20, 12, 0.34)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 28, w * 0.48 * shadowScale, 12 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();
      if (unit.team === 'enemy' && unit.factionId && unit.alive && !unit.isObject) {
        const fac = unit.faction ?? getEnemyFaction(unit.factionId);
        ctx.save();
        ctx.strokeStyle = fac.primary;
        ctx.globalAlpha = unit.isBoss ? 0.85 : 0.62;
        ctx.lineWidth = unit.isBoss ? 3 : 2;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 28, w * 0.44 * shadowScale, 10.5 * shadowScale, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (unit.shield > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(143, 206, 255, 0.48)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 26, w * 0.46, 13, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      const aura=equipmentAura(unit.equippedGear);
      if(aura.rank>=2){ctx.save();ctx.strokeStyle=aura.color;ctx.globalAlpha=.38;ctx.shadowColor=aura.color;ctx.shadowBlur=aura.rank*3;ctx.lineWidth=Math.min(3,aura.rank);ctx.beginPath();ctx.ellipse(p.x,p.y+27,w*.43,11,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
      const levelAura=milestone(unit.level),rareAura=unit.tier>=4;
      if(!unit.isObject&&(levelAura||rareAura)){
        const ringImg = this.vfx910?.get('aura_ring');
        if (ringImg?.complete && ringImg.naturalWidth) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.globalAlpha = unit.tier >= 5 ? 0.42 : 0.28;
          const rw = w * 1.05, rh = 34;
          ctx.drawImage(ringImg, p.x - rw / 2, p.y + 27 - rh / 2, rw, rh);
          ctx.restore();
        }
        ctx.save();const color=unit.tier===6?'#fff0aa':unit.tier===5?'#ffd465':unit.tier===4?'#c88aff':AURA_COLORS[levelAura];
        ctx.strokeStyle=color;ctx.globalAlpha=0.45;ctx.shadowColor=color;ctx.shadowBlur=unit.tier===6?14:6;ctx.lineWidth=unit.tier===6?2.8:1.6;
        ctx.beginPath();ctx.ellipse(p.x,p.y+28,w*.46,12,0,0,Math.PI*2);ctx.stroke();
        ctx.restore();
      }
      if (enabled && unit.eliteAffix && unit.alive) {
        ctx.save();
        const pulse = 0.65 + 0.35 * Math.sin((this.visualTime ?? 0) * 4.5);
        ctx.strokeStyle = '#ff6b4a';
        ctx.globalAlpha = 0.45 * pulse;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 28, w * 0.48, 13, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (unit.alive && this.inspectedUnitId && this.inspectedUnitId === unit.id) {
        ctx.save();
        const tSel = this.visualTime ?? 0;
        const pulseSel = 0.85 + Math.sin(tSel * 8) * 0.15;
        ctx.strokeStyle = '#fde047';
        ctx.fillStyle = 'rgba(253, 224, 71, 0.12)';
        ctx.lineWidth = 2.8;
        ctx.globalAlpha = pulseSel;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 26, w * 0.56, 17, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      const bossMpRatio = unit.isBoss && unit.team === 'enemy' && unit.alive
        ? (Number(unit.stats?.energy || 0) / Math.max(1, Number(unit.stats?.maxEnergy || 100)))
        : 0;
      const hasExplicitTell = Boolean(enabled && this.bossTells?.has(unit.id) && unit.alive);
      const hasMpTelegraph = Boolean(enabled && !hasExplicitTell && bossMpRatio >= 0.82);
      if (hasExplicitTell || hasMpTelegraph) {
        let prog = Math.max(0, Math.min(1, (bossMpRatio - 0.82) / 0.18));
        let warnLabel = 'SẮP TUNG TUYỆT KỸ!';
        let activeTell = true;
        if (hasExplicitTell) {
          const tell = this.bossTells.get(unit.id);
          tell.life = Math.max(0, tell.life - (dt ?? 0.016));
          if (tell.life <= 0) {
            this.bossTells.delete(unit.id);
            activeTell = false;
          } else {
            prog = 1 - tell.life / tell.duration;
            warnLabel = tell.name ? `TỤ LỰC: ${tell.name}` : 'CẢNH BÁO TUYỆT KỸ!';
          }
        }
        if (activeTell) {
          const tNow = this.visualTime ?? 0;
          ctx.save();
          ctx.strokeStyle = '#ff4336';
          ctx.fillStyle = 'rgba(255, 67, 54, 0.16)';
          ctx.lineWidth = 2.6;
          const rx = w * (0.58 + Math.sin(tNow * 10) * 0.06);
          ctx.beginPath();
          ctx.ellipse(p.x, p.y + 26, rx, 17, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          // Progress warning arc around Boss feet
          ctx.strokeStyle = '#ffd166';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y + 26, rx * 1.12, 20, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.08, prog));
          ctx.stroke();
          // Compact crimson telegraph pill above Boss
          ctx.font = '800 10.5px system-ui, sans-serif';
          const tw = Math.min(196, ctx.measureText(warnLabel).width + 18);
          const bx = p.x - tw / 2;
          const by = top - 24;
          ctx.globalAlpha = 0.82 + Math.sin(tNow * 14) * 0.18;
          rounded(ctx, bx, by, tw, 18, 9);
          ctx.fillStyle = 'rgba(127, 29, 29, 0.94)';
          ctx.fill();
          ctx.strokeStyle = '#fca5a5';
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.fillStyle = '#fef2f2';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(warnLabel, p.x, by + 9.5, tw - 10);
          ctx.restore();
        }
      }
      if (enabled && unit.alive && unit.shield > 0) {
        const shieldImg = this.vfx910?.get('shield');
        if (shieldImg?.complete && shieldImg.naturalWidth) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const isSupreme = unit.supremeArtId === 'supreme_kim_cang_ult' || unit.duelBoss;
          ctx.globalAlpha = isSupreme ? 0.52 : 0.24;
          const sSize = Math.max(w * 0.96, h * 0.86) + Math.sin((this.visualTime ?? 0) * 5) * 2.5;
          ctx.drawImage(shieldImg, p.x - sSize / 2, p.y - h * 0.28 - sSize / 2, sSize, sSize);
          ctx.restore();
        }
      }
      if (enabled && unit.alive && unit.shield > 0 && (unit.supremeArtId === 'supreme_kim_cang_ult' || unit.duelBoss)) {
        ctx.save();
        const tNow = this.visualTime ?? 0;
        const rX = w * 0.62 + Math.sin(tNow * 6) * 2.5;
        const rY = h * 0.56 + Math.cos(tNow * 6) * 2.5;
        const cy = p.y - h * 0.28;
        const g = ctx.createRadialGradient(p.x, cy, 8, p.x, cy, rX);
        g.addColorStop(0, 'rgba(255, 240, 170, 0.04)');
        g.addColorStop(0.75, 'rgba(255, 200, 60, 0.14)');
        g.addColorStop(1, 'rgba(255, 224, 110, 0.62)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(p.x, cy, rX, rY, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 229, 143, 0.78)';
        ctx.lineWidth = 2.4;
        ctx.stroke();
        ctx.restore();
      }
      const fighter = this.fighterImage(unit);
      const spriteReady = fighter?.complete && fighter.naturalWidth;
      if (unit.missionAsset && !unit.isCaptive) {
        let objectImage=this.companionImages.get(unit.characterId);
        if(!objectImage){objectImage=new Image();objectImage.src=new URL('../../'+unit.portrait,import.meta.url).href;this.companionImages.set(unit.characterId,objectImage);}
        if(objectImage.complete&&objectImage.naturalWidth)ctx.drawImage(objectImage,p.x-w*.6,top,w*1.2,h);
      } else if (spriteReady) {
        const key = fighterKey(unit);
        const grid = fighterGrid(key);
        const is12 = grid.frames === 12;
        const phase = String(unit.id).split('').reduce((sum, c) => sum + c.charCodeAt(0), 0) * 0.37;
        const poseInfo = this.poses.get(unit.id);
        const visualState = isMoving && loco.mode !== 'knockback' && !poseInfo ? 'MOVE' : unit.state;
        const pose = motion ? resolvePoseFrame(visualState, poseInfo, this.visualTime, phase, grid.frames, unit) : 0;
        const progress = poseInfo?.duration > 0 ? Math.min(1, Math.max(0, 1 - poseInfo.life / poseInfo.duration)) : null;
        const isStunned = !poseInfo && Boolean(unit.statusEffects?.some((e) => e.remaining > 0 && (e.type === 'stun' || e.type === 'freeze')));
        const kindOverride = (poseInfo?.kind === 'dodge' || poseInfo?.kind === 'block' || poseInfo?.kind === 'stun')
          ? poseInfo.kind
          : (isStunned ? 'stun' : null);
        this.drawFighter(unit, drawP, fighter, pose, motion, progress, loco.facing, isMoving && loco.mode === 'dash' ? 0.14 : 0, kindOverride);
        const flashLife = this.hitFlashes?.get(unit.id) ?? 0;
        if (flashLife > 0) {
          ctx.save();
          ctx.globalAlpha = Math.min(0.62, (flashLife / 0.08) * 0.58);
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.ellipse(drawP.x, drawP.y - h * 0.28, w * 0.34, h * 0.36, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          const nextFlash = flashLife - Math.min(dt ?? 0.016, 0.05);
          if (nextFlash <= 0) this.hitFlashes.delete(unit.id);
          else this.hitFlashes.set(unit.id, nextFlash);
        }
      } else {
        rounded(ctx, p.x - w / 2, top, w, h, 9);
        ctx.clip();
        const artId = unit.characterId ?? unit.templateId;
        const portraitPath =
          unit.portrait ?? COMPANIONS_BY_ID[unit.templateId]?.portrait;
        let individual = this.companionImages.get(artId);
        if (!individual && portraitPath) {
          individual = new Image();
          individual.src = portraitURL(portraitPath);
          this.companionImages.set(artId, individual);
        }
        if (individual?.complete && individual.naturalWidth) {
          const sourceHeight = (individual.naturalWidth * h) / w;
          ctx.drawImage(
            individual,
            0,
            0,
            individual.naturalWidth,
            Math.min(sourceHeight, individual.naturalHeight),
            p.x - w / 2,
            top,
            w,
            h
          );
        } else if (
          !unit.characterId &&
          this.atlas.complete &&
          this.atlas.naturalWidth
        ) {
          const part = this.atlas.width / 5;
          ctx.drawImage(
            this.atlas,
            art.index * part,
            0,
            part,
            (part * h) / w,
            p.x - w / 2,
            top,
            w,
            h
          );
        } else {
          ctx.fillStyle = art.color;
          ctx.fillRect(p.x - w / 2, top, w, h);
          ctx.fillStyle = '#122f35';
          ctx.font = '25px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText(art.sigil, p.x, top + h * 0.65);
        }
      }
      ctx.restore();
      if (enabled && unit.statusEffects?.length) {
        this.drawUnitStatuses(ctx, unit, p, w, h, top, motion);
      }
      if (!spriteReady) {
        rounded(ctx, p.x - w / 2, top, w, h, 9);
        ctx.lineWidth = unit.state === 'ULTIMATE' ? 3 : 1.5;
        ctx.strokeStyle =
          unit.state === 'ULTIMATE' ? '#ffe8a4' : COLORS[unit.team];
        ctx.stroke();
      }
      if (
        this.battle.focusId === unit.id ||
        this.battle.director?.bosses.some((b) =>
          b.tell?.targets.includes(unit.id)
        )
      ) {
        ctx.strokeStyle =
          this.battle.focusId === unit.id ? '#ffde8b' : '#ff9d8c';
        ctx.lineWidth = 3;
        rounded(ctx, p.x - w * 0.52, top - 4, w * 1.04, h + 8, 8);
        ctx.stroke();
      }
      const enemyIntent=unit.team==='enemy'?battleIntent(this.battle,unit):null;
      const importantIntent=enemyIntent&&['Chuẩn bị','Hồi máu','Hỗ trợ','Tuyệt kỹ','Giữ chân'].includes(enemyIntent.short);
      const indicator=damageIndicator(this.battle,unit,unit.team==='home'?this.previewOpponentId:this.previewHomeId);
      if(indicator){
        this.damageIndicators.set(unit.id,indicator);
        const text=(indicator.percent>0?'▲+':'▼')+indicator.percent+'%';
        ctx.save();ctx.font='800 '+(this.portrait?13:12)+'px system-ui';ctx.textAlign='center';
        const badgeWidth=ctx.measureText(text).width+10,badgeX=p.x+(unit.team==='home'?-w*0.26:w*0.26);
        rounded(ctx,badgeX-badgeWidth/2,top-4,badgeWidth,18,5);ctx.fillStyle='rgba(7, 22, 28, 0.86)';ctx.fill();
        ctx.fillStyle=indicator.kind==='up'?'#70ffa3':'#ff7585';ctx.fillText(text,badgeX,top+9);ctx.restore();
      }
      const labelY = p.y + (this.afkPortrait ? 44 : (this.portrait ? 40 : 45));
      if(unit.team==='enemy') {
        const intent=enemyIntent;
        if(['Chuẩn bị','Hồi máu','Hỗ trợ','Tuyệt kỹ','Giữ chân'].includes(intent.short)) {
          ctx.font='700 11px system-ui';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#102c31';ctx.strokeText(intent.short,p.x,top-6,130);
          ctx.fillStyle='#ffe4ae';ctx.fillText(intent.short,p.x,top-6,130);
        }
      }
      if (unit.team === 'enemy' && !unit.isObject) {
        const fac = unit.faction ?? (unit.factionId ? getEnemyFaction(unit.factionId) : { shortTag: 'Địch', dark: '#1c1816', primary: '#c89b55', accent: '#f3d08a', emblem: '' });
        const roleTag = enemyRoleShortTag(unit);
        const lvNum = Math.max(1, Math.round(unit.level || 1));
        const lvPrefix = unit.isBoss ? `BOSS Lv.${lvNum}` : `Lv.${lvNum}`;
        const tag = roleTag ? `${lvPrefix} · ${fac.shortTag} · ${roleTag}` : `${lvPrefix} · ${fac.shortTag}`;
        ctx.save();
        ctx.font = '700 9.5px system-ui, sans-serif';
        const tw = ctx.measureText(tag).width;
        const bw = tw + 20, bh = 15;
        const bx = p.x - bw / 2, by = labelY - 26;
        rounded(ctx, bx, by, bw, bh, 4);
        ctx.fillStyle = fac.dark;
        ctx.fill();
        ctx.strokeStyle = fac.primary;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        const ex = bx + 7, ey = by + bh / 2;
        ctx.fillStyle = fac.accent;
        if (fac.emblem === 'coin') {
          ctx.beginPath(); ctx.arc(ex, ey, 3.6, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = fac.dark; ctx.fillRect(ex - 1.3, ey - 1.3, 2.6, 2.6);
        } else if (fac.emblem === 'crescent') {
          ctx.beginPath(); ctx.arc(ex, ey, 3.6, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = fac.dark; ctx.beginPath(); ctx.arc(ex + 1.5, ey - 0.5, 3.0, 0, Math.PI * 2); ctx.fill();
        } else if (fac.emblem === 'shield') {
          ctx.beginPath(); ctx.moveTo(ex, ey - 3.6); ctx.lineTo(ex + 3.2, ey - 2); ctx.lineTo(ex + 2.4, ey + 2.2); ctx.lineTo(ex, ey + 3.8); ctx.lineTo(ex - 2.4, ey + 2.2); ctx.lineTo(ex - 3.2, ey - 2); ctx.closePath(); ctx.fill();
        } else if (fac.emblem === 'flame') {
          ctx.beginPath(); ctx.moveTo(ex, ey - 4); ctx.lineTo(ex + 3.2, ey + 1.5); ctx.lineTo(ex, ey + 3.8); ctx.lineTo(ex - 3.2, ey + 1.5); ctx.closePath(); ctx.fill();
        } else {
          ctx.beginPath(); ctx.arc(ex, ey, 3.2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = fac.accent;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(tag, bx + 14, ey + 0.5);
        ctx.restore();
      }
      ctx.font = '700 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#102126';
      ctx.strokeText(unit.name, p.x, labelY, 155);
      ctx.fillStyle = unit.team === 'home' ? '#d8ffe4' : '#fff2d6';
      ctx.fillText(unit.name, p.x, labelY, 155);
      // Clean AFK Arena micro-HP/MP bars: full enemy bars + subtle micro-HP line for home team (full HP/MP live in bottom cards)
      if (unit.team === 'enemy' || !this.portrait) {
        const barWidth = unit.isBoss ? 128 : (this.portrait ? 102 : 104),
          barH = unit.isBoss ? 8 : 6,
          barX = p.x - barWidth / 2,
          barY = labelY + 6;
        rounded(ctx, barX, barY, barWidth, barH, 3);
        ctx.fillStyle = 'rgba(24, 18, 12, 0.88)';
        ctx.fill();
        rounded(ctx, barX, barY, Math.max(2, barWidth * unit.hpRatio), barH, 3);
        ctx.fillStyle = unit.team === 'home' ? '#22c55e' : (unit.isBoss ? '#ef4444' : '#dc2626');
        ctx.fill();
        rounded(ctx, barX, barY + barH + 3, barWidth, 3.5, 2);
        ctx.fillStyle = 'rgba(9, 28, 36, 0.88)';
        ctx.fill();
        if (unit.stats.energy > 0) {
          rounded(
            ctx,
            barX,
            barY + barH + 3,
            (barWidth * unit.stats.energy) / unit.stats.maxEnergy,
            3.5,
            2
          );
          ctx.fillStyle = '#facc15';
          ctx.fill();
        }
      } else {
        // Subtle 4.5px micro-HP bar beneath allies on portrait arena for instant focus-fire clarity
        const barWidth = 82, barX = p.x - barWidth / 2, barY = labelY + 5;
        rounded(ctx, barX, barY, barWidth, 4.5, 2);
        ctx.fillStyle = 'rgba(15, 23, 18, 0.78)';
        ctx.fill();
        rounded(ctx, barX, barY, Math.max(2, barWidth * unit.hpRatio), 4.5, 2);
        ctx.fillStyle = '#34d399';
        ctx.fill();
      }
    }
    this.fallen = this.fallen
      .map((f) => ({ ...f, life: f.life - visualDt }))
      .filter((f) => f.life > 0);
    if (motion)
      for (const f of this.fallen) {
        const sheet = this.fighterImage(f.unit);
        if (sheet?.complete && sheet.naturalWidth) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, f.life * 2);
          const fGrid = fighterGrid(fighterKey(f.unit));
          this.drawFighter(f.unit, f.p, sheet, fGrid.frames === 24 ? 23 : (fGrid.frames === 12 ? 11 : 5), false, null);
          ctx.restore();
        }
      }
    if (!enabled) {
      this.effects = [];
      this.skillEffects = [];
    this.bondCombos = [];
    this.shake = 0;
    }
    this.skillEffects = this.skillEffects
      .map((e) => ({ ...e, life: e.life - dt }))
      .filter((e) => e.life > 0);
    for (const effect of this.skillEffects)
      paintSkillEffect(
        ctx,
        effect,
        Math.max(0, Math.min(1, 1 - effect.life / (effect.duration || effect.profile.duration))),
        (position) => this.project(position),
        reduced
      );
    if (!enabled) this.bondCombos = [];
    this.bondCombos = this.bondCombos
      .map((c) => ({ ...c, life: c.life - dt }))
      .filter((c) => c.life > 0);
    for (const combo of this.bondCombos) {
      this.drawBondCombo(ctx, combo, 1 - combo.life / combo.duration, reduced);
    }
    if (!enabled) this.bossPhaseFlashes = [];
    this.bossPhaseFlashes = (this.bossPhaseFlashes ?? [])
      .map((f) => ({ ...f, life: f.life - dt }))
      .filter((f) => f.life > 0);
    for (const flash of this.bossPhaseFlashes) {
      this.drawBossPhaseFlash(ctx, flash, 1 - flash.life / flash.duration, reduced);
    }
    this.supremeClashes = (this.supremeClashes ?? [])
      .map((c) => ({ ...c, life: c.life - dt }))
      .filter((c) => c.life > 0);
    for (const clash of this.supremeClashes) {
      const t = 1 - clash.life / clash.duration;
      const aPos = this.positions.get(clash.actorId) ?? (clash.actorPos ? this.project(clash.actorPos) : null);
      const tPos = this.positions.get(clash.targetId) ?? (clash.targetPos ? this.project(clash.targetPos) : null);
      if (aPos && tPos) {
        const ax = aPos.x, ay = aPos.y - 36;
        const tx = tPos.x, ty = tPos.y - 36;
        // Oscillating struggle point pushing steadily toward Cao Lệ!
        const push = 0.42 + t * 0.45 + Math.sin(t * 26) * 0.06;
        const cx = ax + (tx - ax) * push;
        const cy = ay + (ty - ay) * push;
        ctx.save();
        ctx.lineCap = 'round';
        // Crimson-Gold Dragon Beam (Trần Phong)
        ctx.shadowColor = '#ff3b30';
        ctx.shadowBlur = 22;
        ctx.strokeStyle = '#ff4d2e';
        ctx.lineWidth = (18 + Math.sin(t * 32) * 5) * (1 - t * 0.25);
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(cx, cy); ctx.stroke();
        ctx.strokeStyle = '#fff5b8';
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(cx, cy); ctx.stroke();
        // Golden Vajra Counter-Beam (Cao Lệ)
        ctx.shadowColor = '#ffd166';
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = (14 + Math.cos(t * 28) * 4) * (1 - t * 0.35);
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(cx, cy); ctx.stroke();
        // Explosive Clash Core + Lightning Bolts
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(cx, cy, 18 + Math.sin(t * 40) * 6, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffe58f';
        ctx.lineWidth = 2.4;
        for (let i = 0; i < 6; i++) {
          const ang = t * 8 + i * (Math.PI / 3);
          const len = 34 + (i % 2) * 20;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(ang) * len * 0.5, cy + Math.sin(ang) * len * 0.5 + 8);
          ctx.lineTo(cx + Math.cos(ang + 0.15) * len, cy + Math.sin(ang + 0.15) * len);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    this.shieldShatters = (this.shieldShatters ?? [])
      .map((s) => ({ ...s, life: s.life - dt }))
      .filter((s) => s.life > 0);
    for (const sh of this.shieldShatters) {
      const t = 1 - sh.life / sh.duration;
      const p = sh.position ? this.project(sh.position) : null;
      if (!p) continue;
      ctx.save();
      const cy = p.y - 34;
      // Expanding double golden shockwave ring
      ctx.strokeStyle = `rgba(255, 220, 100, ${Math.max(0, 1 - t)})`;
      ctx.lineWidth = 5 * (1 - t * 0.6);
      ctx.beginPath(); ctx.arc(p.x, cy, 24 + t * 145, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = `rgba(255, 90, 54, ${Math.max(0, 0.85 - t)})`;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(p.x, cy, 14 + t * 105, 0, Math.PI * 2); ctx.stroke();
      // Shattered golden Vajra crystal shards
      for (const piece of sh.shards) {
        const sx = p.x + Math.cos(piece.a) * piece.spd * t;
        const sy = cy + Math.sin(piece.a) * piece.spd * t + t * t * 38;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - t);
        ctx.translate(sx, sy);
        ctx.rotate(piece.rot + t * 8);
        ctx.fillStyle = '#ffd166';
        ctx.strokeStyle = '#fff9d6';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, -piece.size);
        ctx.lineTo(piece.size * 0.7, piece.size * 0.6);
        ctx.lineTo(-piece.size * 0.7, piece.size * 0.4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
    this.effects = this.effects
      .map((item) => ({ ...item, life: item.life - dt }))
      .filter((item) => item.life > 0);
    for (const effect of this.effects) {
      const p = this.project(effect.position),
        t = reduced ? 0.5 : 1 - effect.life / effect.duration;
      ctx.save();
      ctx.globalAlpha = 1 - t;
      ctx.strokeStyle =
        effect.type === 'heal'
          ? '#b0ffca'
          : effect.type === 'ultimate'
            ? (effect.damageType === 'boss' ? '#ff4d4d' : effect.damageType === 'mech' ? '#ff9f43' : '#ffe0a0')
            : effect.damageType === 'magical'
              ? '#dab6ff'
              : '#ffdbb1';
      ctx.lineWidth = effect.type === 'ultimate' ? 3 : 2;
      if (effect.type === 'damage') {
        ctx.beginPath();
        ctx.moveTo(p.x - 30 - 8 * t, p.y + 16);
        ctx.lineTo(p.x + 30 + 8 * t, p.y - 40);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.ellipse(p.x, p.y - 10, 25 + t * 70, 18 + t * 40, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (effect.type === 'ultimate') {
        for (let i = 0; i < 12; i++) {
          const angle = i * 2.4,
            reach = 20 + t * 95;
          ctx.fillStyle = i % 2 ? '#c9bd7b' : '#d7e0a5';
          ctx.beginPath();
          ctx.ellipse(
            p.x + Math.cos(angle) * reach,
            p.y + Math.sin(angle) * reach * 0.55 + t * 25,
            3,
            1.4,
            angle + t * 3,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }
      ctx.restore();
    }
    this.floating = this.floating
      .map((item) => ({ ...item, life: item.life - dt }))
      .filter((item) => item.life > 0);
    for (const item of this.floating) {
      const p = this.project(item.position),
        text =
          item.type === 'status'
            ? item.text
            : item.type === 'miss'
              ? 'NÉ!'
              : `${item.type === 'heal' ? '+' : '−'}${Math.ceil(item.amount)}`;
      ctx.save();
      ctx.globalAlpha = Math.min(1, item.life * 4);
      ctx.font = item.type === 'status'
        ? '800 13px system-ui, sans-serif'
        : `800 ${item.crit ? 29 : 24}px Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = item.type === 'status' ? 3.5 : 4;
      ctx.strokeStyle = '#142429';
      const baseLift = item.type === 'status' ? 56 : 37;
      const textY =
        p.y - baseLift - (enabled && !reduced ? (1 - item.life / (item.type === 'status' ? 0.95 : 0.85)) * 38 : 0);
      ctx.strokeText(text, p.x, textY);
      ctx.fillStyle =
        item.type === 'status'
          ? item.color
          : item.type === 'miss'
            ? '#8ef5e0'
          : item.type === 'heal'
            ? '#acffcc'
            : item.statusType === 'poison'
              ? '#b4e765'
              : item.statusType === 'burn'
                ? '#ffb275'
                : item.statusType === 'bleed'
                  ? '#ff5c7a'
                  : item.crit
                    ? '#ffe18a'
                    : item.damageType === 'magical'
                      ? '#d9b2ff'
                      : '#ffb1a3';
      ctx.fillText(text, p.x, textY);
      ctx.restore();
    }
    ctx.restore();
  }
  fighterImage(unit) {
    const id = fighterKey(unit);
    if (!id) return null;
    if (!this.fighters.has(id)) {
      const img = new Image();
      img.src = fighterURL(id);
      this.fighters.set(id, img);
    }
    return this.fighters.get(id);
  }
  drawFighter(unit, p, image, frame, motion, progress = null, facingOverride = null, extraLean = 0, kindOverride = null) {
    const key = fighterKey(unit);
    const portrait = fighterUsesPortrait(key);
    const grid = fighterGrid(key);
    const is12 = grid.frames === 12;
    const cols = portrait ? 1 : grid.cols;
    const rows = portrait ? 1 : grid.rows;
    const bossMul = unit.isBoss ? 1.18 : 1.0;
    const ctx = this.ctx,
      sw = image.naturalWidth / cols,
      sh = image.naturalHeight / rows,
      w = Math.round((this.afkPortrait ? 216 : (this.portrait ? 194 : 186)) * bossMul),
      h = w;
    const facing = facingOverride ?? (unit.team === 'home' ? 1 : -1);
    const phase = String(unit.id).split('').reduce((sum, c) => sum + c.charCodeAt(0), 0) * 0.37;
    const is24 = grid.frames === 24;
    const pose = fighterMotion(frame, this.visualTime, phase, !motion, progress, grid.frames, kindOverride);
    const sx = portrait ? 0 : (frame % cols) * sw;
    const sy = portrait ? 0 : Math.floor(frame / cols) * sh;
    if (motion && kindOverride === 'dodge') {
      for (const [offset, alpha] of [[18, 0.16], [9, 0.28]]) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x + facing * (pose.x + offset), p.y + 31 + pose.y * 0.7);
        ctx.scale(facing * pose.scaleX, pose.scaleY);
        ctx.rotate(pose.rotation * 0.5);
        ctx.drawImage(image, sx, sy, sw, sh, -w / 2, -h, w, h);
        ctx.restore();
      }
    } else {
      const isAction = motion && (is24 ? (frame >= 6 && frame <= 21) : is12 ? (frame >= 2 && frame <= 8) : (frame >= 1 && frame <= 3));
      if (isAction) {
        ctx.save();
        ctx.globalAlpha = 0.22;
        ctx.translate(p.x + facing * (pose.x - 7), p.y + 31 + pose.y);
        ctx.scale(facing * pose.scaleX, pose.scaleY);
        ctx.rotate(pose.rotation * 0.6);
        ctx.drawImage(image, sx, sy, sw, sh, -w / 2, -h, w, h);
        ctx.restore();
      }
    }
    ctx.save();
    if (unit.team === 'enemy' && !unit.isBoss && unit.factionId && !String(key ?? '').startsWith('faction_')) {
      const fac = unit.faction ?? getEnemyFaction(unit.factionId);
      if (fac?.spriteFilter && 'filter' in ctx) ctx.filter = fac.spriteFilter;
    }
    ctx.translate(p.x + facing * pose.x, p.y + 31 + pose.y);
    ctx.scale(facing * pose.scaleX, pose.scaleY);
    ctx.rotate(pose.rotation + extraLean);
    ctx.drawImage(image, sx, sy, sw, sh, -w / 2, -h, w, h);
    ctx.restore();
    if (motion && kindOverride === 'block') {
      const bp = progress ?? 0.5;
      const arcAlpha = Math.sin(Math.min(1, Math.max(0, bp)) * Math.PI);
      const ax = p.x + facing * (w * 0.22);
      const ay = p.y - h * 0.36;
      ctx.save();
      ctx.globalAlpha = arcAlpha * 0.9;
      ctx.strokeStyle = '#ffe58f';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (facing >= 0) ctx.arc(ax, ay, 34 + bp * 12, -Math.PI * 0.38, Math.PI * 0.38);
      else ctx.arc(ax, ay, 34 + bp * 12, Math.PI * 0.62, Math.PI * 1.38);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (facing >= 0) ctx.arc(ax, ay, 28 + bp * 8, -Math.PI * 0.28, Math.PI * 0.28);
      else ctx.arc(ax, ay, 28 + bp * 8, Math.PI * 0.72, Math.PI * 1.28);
      ctx.stroke();
      ctx.restore();
    }
  }
  drawUnitStatuses(ctx, unit, p, w, h, top, motion) {
    const active = new Set(unit.statusEffects.filter((e) => e.remaining > 0).map((e) => e.type));
    if (!active.size) return;
    const t = motion ? this.visualTime : 0;
    ctx.save();
    // Freeze: translucent crystalline ice cage + frost shards
    if (active.has('freeze')) {
      ctx.save();
      ctx.fillStyle = 'rgba(130, 232, 255, 0.28)';
      ctx.strokeStyle = '#aef4ff';
      ctx.lineWidth = 2.2;
      ctx.shadowColor = '#7ce8ff';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(p.x, top - 8);
      ctx.lineTo(p.x + w * 0.56, top + h * 0.24);
      ctx.lineTo(p.x + w * 0.48, p.y + 26);
      ctx.lineTo(p.x - w * 0.48, p.y + 26);
      ctx.lineTo(p.x - w * 0.56, top + h * 0.24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const a = t * 1.1 + i * Math.PI * 0.5;
        const sx = p.x + Math.cos(a) * w * 0.52, sy = p.y - 10 + Math.sin(a) * 26;
        ctx.fillStyle = '#e8fbff';
        ctx.beginPath();
        ctx.moveTo(sx, sy - 4); ctx.lineTo(sx + 3, sy); ctx.lineTo(sx, sy + 4); ctx.lineTo(sx - 3, sy);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
    // Silence: glowing violet-crimson forbidden seal above head
    if (active.has('silence')) {
      ctx.save();
      const sy = top - 14 + Math.sin(t * 4) * 2;
      ctx.strokeStyle = '#e38cff';
      ctx.fillStyle = 'rgba(42, 14, 58, 0.78)';
      ctx.lineWidth = 2.2;
      ctx.shadowColor = '#d26bff';
      ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(p.x, sy, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#ff7da8';
      ctx.beginPath(); ctx.moveTo(p.x - 6, sy - 6); ctx.lineTo(p.x + 6, sy + 6); ctx.stroke();
      ctx.restore();
    }
    const drawVfxSprite = (key, dx, dy, sw, sh, alpha = 0.9) => {
      const im = this.vfx910?.get(key);
      if (!im?.complete || !im.naturalWidth) return false;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = alpha;
      ctx.drawImage(im, dx - sw / 2, dy - sh / 2, sw, sh);
      ctx.restore();
      return true;
    };
    if (active.has('poison')) {
      drawVfxSprite('poison', p.x, p.y - h * 0.28 + Math.sin(t * 3) * 3, w * 0.95, w * 0.95, 0.78);
    }
    if (active.has('burn')) {
      drawVfxSprite('burn', p.x, p.y - h * 0.25 + Math.sin(t * 7) * 2, w * 1.0, w * 1.0, 0.86);
    }
    // Stun: painted golden halo sprite (fallback to orbiting stars while loading)
    if (active.has('stun')) {
      if (!drawVfxSprite('stun', p.x, top - 6 + Math.sin(t * 4) * 2, 54, 34, 0.95)) {
        ctx.save();
        ctx.fillStyle = '#ffe178';
        ctx.shadowColor = '#ffcc44';
        ctx.shadowBlur = 8;
        for (let i = 0; i < 3; i++) {
          const a = t * 4.2 + (i * Math.PI * 2) / 3;
          const sx = p.x + Math.cos(a) * 20, sy = top - 8 + Math.sin(a) * 6;
          ctx.beginPath(); ctx.arc(sx, sy, 3.2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
    }
    // Root: jade binding rings around feet
    if (active.has('root')) {
      ctx.save();
      ctx.strokeStyle = '#6fe397';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(p.x, p.y + 22, w * 0.48, 8, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(p.x, p.y + 15, w * 0.38, 6, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    // Charm: rose-pink swirling silk ring
    if (active.has('charm')) {
      ctx.save();
      ctx.strokeStyle = '#ff99cc';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p.x, top + 6, 22, t * 2, t * 2 + 4.2); ctx.stroke();
      ctx.restore();
    }
    // Taunt: pulsing crimson-orange ring at base
    if (active.has('taunt')) {
      ctx.save();
      ctx.strokeStyle = '#ff7d54';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.ellipse(p.x, p.y + 25, w * 0.68, 12, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    // Haste: rising cyan-gold wind streaks
    if (active.has('haste')) {
      ctx.save();
      ctx.strokeStyle = '#7ef5d8';
      ctx.lineWidth = 2;
      for (let i = -1; i <= 1; i += 2) {
        const offset = ((t * 55 + (i > 0 ? 18 : 0)) % 36);
        ctx.globalAlpha = 1 - offset / 36;
        ctx.beginPath();
        ctx.moveTo(p.x + i * (w * 0.45), p.y + 18 - offset);
        ctx.lineTo(p.x + i * (w * 0.45), p.y + 4 - offset);
        ctx.stroke();
      }
      ctx.restore();
    }
    // Slow: heavy deep-violet chain arc at feet
    if (active.has('slow')) {
      ctx.save();
      ctx.strokeStyle = '#a78bfa';
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(p.x, p.y + 24, w * 0.56, 10, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    // Lifesteal Up: orbiting ruby-crimson aura sparks
    if (active.has('lifesteal_up')) {
      ctx.save();
      ctx.fillStyle = '#ff4d6d';
      ctx.shadowColor = '#ff3358';
      ctx.shadowBlur = 8;
      for (let i = 0; i < 3; i++) {
        const a = -t * 2.8 + (i * Math.PI * 2) / 3;
        ctx.beginPath(); ctx.arc(p.x + Math.cos(a) * w * 0.46, p.y - 6 + Math.sin(a) * 22, 2.8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    // Crit Up: golden crit glints
    if (active.has('crit_up')) {
      ctx.save();
      ctx.strokeStyle = '#ffe066';
      ctx.lineWidth = 1.8;
      const pulse = 5 + Math.sin(t * 7) * 2;
      const gx = p.x + w * 0.42, gy = top + 12;
      ctx.beginPath();
      ctx.moveTo(gx - pulse, gy); ctx.lineTo(gx + pulse, gy);
      ctx.moveTo(gx, gy - pulse); ctx.lineTo(gx, gy + pulse);
      ctx.stroke();
      ctx.restore();
    }
    // Bleed: painted crimson slash sprite (fallback to droplets)
    if (active.has('bleed')) {
      if (!drawVfxSprite('bleed', p.x, p.y - h * 0.25, w * 0.95, w * 0.95, 0.84)) {
        ctx.save();
        ctx.fillStyle = '#e63950';
        for (let i = 0; i < 2; i++) {
          const drop = ((t * 42 + i * 16) % 28);
          ctx.globalAlpha = 1 - drop / 28;
          ctx.beginPath(); ctx.arc(p.x + (i ? 14 : -14), top + 20 + drop, 2.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
    }
    // Defense / Attack Down subtle debuff ring
    if (active.has('attack_down') || active.has('magical_defense_down') || active.has('physical_defense_down')) {
      ctx.save();
      ctx.strokeStyle = active.has('magical_defense_down') ? '#c084fc' : '#fb923c';
      ctx.lineWidth = 1.8;
      ctx.globalAlpha = 0.72;
      ctx.beginPath(); ctx.ellipse(p.x, p.y + 27, w * 0.52, 8, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  drawBondCombo(ctx, combo, t, reduced) {
    const a = this.positions.get(combo.actorId) ?? (combo.originA ? this.project(combo.originA) : null);
    const b = this.positions.get(combo.partnerId) ?? (combo.originB ? this.project(combo.originB) : null);
    const c = combo.thirdPartnerId
      ? (this.positions.get(combo.thirdPartnerId) ?? (combo.originC ? this.project(combo.originC) : null))
      : null;
    const partners = [a, b, c].filter(Boolean);
    const primary = combo.primary || '#d49a2a';
    const secondary = combo.secondary || '#fde68a';
    const vfxStyle = combo.vfxStyle || 'sword_rain';

    const targetPts = [];
    for (const tgt of (combo.targets || []).slice(0, 8)) {
      const tp = this.positions.get(tgt.id) ?? (tgt.position ? this.project(tgt.position) : null);
      if (tp) targetPts.push(tp);
    }
    const focusX = targetPts.length
      ? targetPts.reduce((s, p) => s + p.x, 0) / targetPts.length
      : this.width * 0.68;
    const focusY = targetPts.length
      ? targetPts.reduce((s, p) => s + p.y, 0) / targetPts.length
      : this.height * 0.56;

    const STYLE_LABELS = {
      lightning: 'Thiên Lôi Sét Đánh',
      storm: 'Cuồng Phong Bão Kiếm',
      vortex: 'Lốc Xoáy Phá Trận',
      flame: 'Long Hỏa Phần Thiên',
      water_lotus: 'Thanh Liên Tịnh Thủy',
      poison_rain: 'Thiên La Độc Châm',
      gold_bell: 'Kim Chung Chấn Địa',
      sword_rain: 'Vạn Kiếm Quy Tông',
    };

    ctx.save();

    // 0. Full-arena atmospheric tint matched to elemental vfxStyle
    if (t < 0.78) {
      const atm = Math.sin(Math.min(1, t / 0.78) * Math.PI) * (reduced ? 0.14 : 0.34);
      const tintMap = {
        lightning: `rgba(14, 34, 68, ${atm})`,
        storm: `rgba(20, 26, 56, ${atm})`,
        vortex: `rgba(14, 48, 42, ${atm})`,
        flame: `rgba(68, 18, 10, ${atm})`,
        water_lotus: `rgba(10, 48, 46, ${atm})`,
        poison_rain: `rgba(34, 14, 52, ${atm})`,
        gold_bell: `rgba(58, 40, 10, ${atm})`,
        sword_rain: `rgba(16, 28, 52, ${atm})`,
      };
      ctx.fillStyle = tintMap[vfxStyle] || tintMap.sword_rain;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    // 1. 2-Hero or 3-Hero Convergence Resonance Lattice (t in 0..0.52)
    if (partners.length >= 2 && t < 0.56) {
      const p = Math.min(1, t / 0.56);
      const fade = p < 0.2 ? p / 0.2 : 1 - (p - 0.2) / 0.8;
      const mx = partners.reduce((s, pt) => s + pt.x, 0) / partners.length;
      const my = partners.reduce((s, pt) => s + pt.y, 0) / partners.length - 48;

      ctx.save();
      ctx.lineCap = 'round';
      for (let i = 0; i < partners.length; i++) {
        const p1 = partners[i];
        const p2 = partners[(i + 1) % partners.length];
        if (partners.length === 2 && i > 0) break;
        ctx.globalAlpha = fade * 0.92;
        ctx.strokeStyle = primary;
        ctx.lineWidth = 10 * (1 - p * 0.35);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y - 36);
        ctx.quadraticCurveTo(mx, my - 18, p2.x, p2.y - 36);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3 * (1 - p * 0.3);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y - 36);
        ctx.quadraticCurveTo(mx, my + 6, p2.x, p2.y - 36);
        ctx.stroke();
      }
      for (const pt of partners) {
        ctx.globalAlpha = fade * 0.88;
        ctx.strokeStyle = secondary;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(pt.x, pt.y + 8, 28 + p * 44, 12 + p * 18, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 2. Dedicated Elemental Arena VFX (8 distinct styles, t in 0.10..0.88)
    if (!reduced && t >= 0.08 && t <= 0.88) {
      const ep = (t - 0.08) / 0.80;
      const fade = ep < 0.15 ? ep / 0.15 : ep > 0.72 ? Math.max(0, (1 - ep) / 0.28) : 1;
      const pts = targetPts.length ? targetPts : [{ x: focusX, y: focusY }];
      ctx.save();

      if (vfxStyle === 'lightning') {
        // Branching sky-to-ground thunderbolts + electric shock arcs
        if (ep < 0.28) {
          ctx.fillStyle = `rgba(210, 240, 255, ${(1 - ep / 0.28) * 0.38})`;
          ctx.fillRect(0, 0, this.width, this.height);
        }
        for (let idx = 0; idx < pts.length; idx++) {
          const tp = pts[idx];
          const topX = tp.x + Math.sin(idx * 2.1 + ep * 8) * 48;
          const segs = 7;
          ctx.globalAlpha = fade;
          for (const [col, lw] of [[primary, 13], [secondary, 6], ['#ffffff', 2.6]]) {
            ctx.strokeStyle = col;
            ctx.lineWidth = lw * (1 - ep * 0.35);
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(topX, 0);
            for (let s = 1; s <= segs; s++) {
              const frac = s / segs;
              const jx = s === segs ? 0 : Math.sin(idx * 13 + s * 7.3 + Math.floor(ep * 14)) * 34;
              ctx.lineTo(topX + (tp.x - topX) * frac + jx, (tp.y - 10) * frac);
            }
            ctx.stroke();
          }
          // Ground electric shatter ring
          ctx.strokeStyle = '#e0f2fe';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.ellipse(tp.x, tp.y + 8, 22 + ep * 88, 10 + ep * 36, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (vfxStyle === 'storm') {
        // Sweeping gale slashes + diagonal tempest rain ribbons across the battlefield
        ctx.globalAlpha = fade * 0.82;
        for (let i = 0; i < 24; i++) {
          const prog = (ep * 2.2 + i * 0.09) % 1;
          const sx = this.width * (1.15 - prog * 1.35) + (i % 5) * 44;
          const sy = ((i * 73) % this.height) * 0.85 + 60;
          ctx.strokeStyle = i % 3 === 0 ? '#ffffff' : (i % 2 === 0 ? secondary : primary);
          ctx.lineWidth = i % 3 === 0 ? 3.2 : 2;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx - 125, sy + 56);
          ctx.stroke();
        }
        for (const tp of pts) {
          ctx.globalAlpha = fade * 0.92;
          const r = 34 + ep * 74;
          ctx.strokeStyle = primary;
          ctx.lineWidth = 4.5 * (1 - ep * 0.4);
          ctx.beginPath();
          ctx.moveTo(tp.x - r, tp.y - r * 0.55);
          ctx.lineTo(tp.x + r, tp.y + r * 0.4);
          ctx.moveTo(tp.x + r * 0.85, tp.y - r * 0.65);
          ctx.lineTo(tp.x - r * 0.85, tp.y + r * 0.45);
          ctx.stroke();
        }
      } else if (vfxStyle === 'vortex') {
        // Multi-ring spinning cyclone funnel centered on the target cluster
        const cx = focusX;
        const baseY = focusY + 28;
        ctx.globalAlpha = fade * 0.92;
        for (let k = 0; k < 12; k++) {
          const hFrac = k / 11;
          const ry = baseY - hFrac * 290;
          const rx = (28 + hFrac * 155) * (0.75 + 0.35 * Math.sin(ep * 6 + k * 0.6));
          const spin = ep * 14 + k * 0.7;
          ctx.strokeStyle = k % 2 === 0 ? primary : secondary;
          ctx.lineWidth = (5.5 - hFrac * 2.5) * (1 - ep * 0.25);
          ctx.beginPath();
          ctx.ellipse(cx + Math.sin(spin) * 14, ry, rx, rx * 0.26, 0, spin, spin + Math.PI * 1.45);
          ctx.stroke();
        }
        // Swirling wind debris blades
        for (let i = 0; i < 14; i++) {
          const ang = ep * 11 + i * (Math.PI * 2 / 14);
          const rad = 45 + (i % 5) * 32 + ep * 40;
          const dx = cx + Math.cos(ang) * rad;
          const dy = focusY - 40 - (i % 6) * 36 + Math.sin(ang) * 26;
          ctx.fillStyle = i % 2 === 0 ? '#ffffff' : secondary;
          ctx.beginPath();
          ctx.ellipse(dx, dy, 9, 3, ang, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (vfxStyle === 'flame') {
        // Rising dragon-fire pillars + radial heat bloom + soaring embers
        for (const tp of pts) {
          const colH = 260 * Math.sin(Math.min(1, ep * 1.25) * Math.PI * 0.65);
          const colW = 48 + ep * 46;
          const fg = ctx.createLinearGradient(tp.x, tp.y + 24, tp.x, tp.y - colH);
          fg.addColorStop(0, 'rgba(255, 248, 196, 0.95)');
          fg.addColorStop(0.35, 'rgba(249, 115, 22, 0.85)');
          fg.addColorStop(0.75, 'rgba(220, 38, 38, 0.55)');
          fg.addColorStop(1, 'rgba(127, 29, 29, 0)');
          ctx.globalAlpha = fade * 0.9;
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.ellipse(tp.x, tp.y - colH * 0.42, colW * 0.62, Math.max(24, colH * 0.58), 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#fde68a';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(tp.x, tp.y + 12, 24 + ep * 82, 10 + ep * 32, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        for (let i = 0; i < 20; i++) {
          const ex = focusX + Math.sin(i * 4.2 + ep * 5) * 180;
          const ey = focusY + 40 - ((ep * 320 + i * 31) % 300);
          ctx.globalAlpha = fade * 0.9;
          ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#fb923c';
          ctx.beginPath();
          ctx.arc(ex, ey, 3.2 + (i % 3), 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (vfxStyle === 'water_lotus') {
        // Blooming jade lotus mandala + concentric healing/purifying ripples
        const cx = focusX;
        const cy = focusY - 12;
        ctx.globalAlpha = fade * 0.88;
        for (let r = 0; r < 3; r++) {
          const rp = (ep + r * 0.22) % 1;
          ctx.strokeStyle = r % 2 === 0 ? secondary : primary;
          ctx.lineWidth = 3 * (1 - rp * 0.6);
          ctx.beginPath();
          ctx.ellipse(cx, cy + 20, 36 + rp * 190, 14 + rp * 74, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        const petals = 8;
        for (let i = 0; i < petals; i++) {
          const ang = ep * 2.2 + (i * Math.PI * 2) / petals;
          ctx.save();
          ctx.translate(cx, cy + 16);
          ctx.rotate(ang);
          ctx.fillStyle = i % 2 === 0 ? 'rgba(52, 211, 153, 0.42)' : 'rgba(167, 243, 208, 0.48)';
          ctx.strokeStyle = '#d1fae5';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.ellipse(54 + ep * 38, 0, 38, 15, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      } else if (vfxStyle === 'poison_rain') {
        // Angled emerald-violet needle barrage + toxic cloud blooms
        for (let i = 0; i < 22; i++) {
          const tp = pts[i % pts.length];
          const fall = Math.min(1, ep * 1.65 - (i % 5) * 0.08);
          if (fall <= 0) continue;
          const sx = tp.x - 120 + (i % 7) * 38;
          const sy = tp.y - 260 + fall * 260;
          ctx.globalAlpha = fade * 0.92;
          ctx.strokeStyle = i % 2 === 0 ? '#4ade80' : '#c084fc';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(sx - 12, sy - 34);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        }
        for (const tp of pts) {
          const mg = ctx.createRadialGradient(tp.x, tp.y - 6, 8, tp.x, tp.y - 6, 46 + ep * 64);
          mg.addColorStop(0, 'rgba(168, 85, 247, 0.56)');
          mg.addColorStop(0.55, 'rgba(34, 197, 94, 0.34)');
          mg.addColorStop(1, 'rgba(34, 197, 94, 0)');
          ctx.globalAlpha = fade;
          ctx.fillStyle = mg;
          ctx.beginPath();
          ctx.arc(tp.x, tp.y - 6, 46 + ep * 64, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (vfxStyle === 'gold_bell') {
        // Monumental translucent golden temple bell descending + sonic shockwaves
        const drop = Math.min(1, ep / 0.32);
        const bellX = focusX;
        const bellY = focusY - 16 - (1 - drop) * 210;
        ctx.globalAlpha = fade * 0.86;
        const bgBell = ctx.createLinearGradient(bellX, bellY - 140, bellX, bellY + 40);
        bgBell.addColorStop(0, 'rgba(254, 243, 199, 0.82)');
        bgBell.addColorStop(0.5, 'rgba(217, 155, 38, 0.52)');
        bgBell.addColorStop(1, 'rgba(180, 110, 18, 0.18)');
        ctx.fillStyle = bgBell;
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(bellX - 96, bellY + 34);
        ctx.quadraticCurveTo(bellX - 78, bellY - 115, bellX, bellY - 134);
        ctx.quadraticCurveTo(bellX + 78, bellY - 115, bellX + 96, bellY + 34);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Sonic shockwave rings after impact
        if (ep >= 0.28) {
          const sp = (ep - 0.28) / 0.72;
          for (let r = 0; r < 3; r++) {
            const rp = Math.max(0, sp - r * 0.14);
            if (rp <= 0) continue;
            ctx.globalAlpha = (1 - rp) * 0.9;
            ctx.strokeStyle = r === 0 ? '#fffbeb' : '#fbbf24';
            ctx.lineWidth = 5 * (1 - rp * 0.5);
            ctx.beginPath();
            ctx.ellipse(bellX, focusY + 24, 54 + rp * 220, 20 + rp * 82, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      } else {
        // 'sword_rain' (Vạn Kiếm Quy Tông): plunging spectral swords + cross-slashes
        for (let i = 0; i < 16; i++) {
          const tp = pts[i % pts.length];
          const sp = Math.min(1, ep * 1.55 - (i % 4) * 0.08);
          if (sp <= 0) continue;
          const sx = tp.x + ((i % 5) - 2) * 34;
          const sy = tp.y - 250 + sp * 255;
          ctx.save();
          ctx.globalAlpha = fade * 0.94;
          ctx.translate(sx, sy);
          ctx.rotate(0.18 * ((i % 3) - 1));
          ctx.strokeStyle = primary;
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(0, -64);
          ctx.lineTo(0, 12);
          ctx.stroke();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(0, -66);
          ctx.lineTo(0, 14);
          ctx.stroke();
          ctx.strokeStyle = secondary;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-12, -46);
          ctx.lineTo(12, -46);
          ctx.stroke();
          ctx.restore();
        }
        for (const tp of pts) {
          ctx.globalAlpha = fade * 0.85;
          ctx.strokeStyle = secondary;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(tp.x, tp.y + 8, 22 + ep * 76, 10 + ep * 32, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 3. Dedicated 2-Hero / 3-Hero Diagonal-Sliced Wuxia Portrait Cut-In Artwork
    const enter = Math.min(1, t / 0.14);
    const exit = t > 0.78 ? Math.max(0, 1 - (t - 0.78) / 0.22) : 1;
    const ease = 1 - Math.pow(1 - enter, 3);
    const alpha = enter * exit;
    const bandH = this.afkPortrait ? 156 : 136;
    const bandY = Math.round(this.height * 0.115);

    ctx.save();
    ctx.globalAlpha = alpha * 0.98;

    // Cinematic full-width backdrop bar with elemental glow
    const bg = ctx.createLinearGradient(0, bandY, this.width, bandY + bandH);
    bg.addColorStop(0, 'rgba(10, 10, 16, 0.92)');
    bg.addColorStop(0.5, 'rgba(32, 18, 16, 0.95)');
    bg.addColorStop(1, 'rgba(10, 10, 16, 0.92)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, bandY, this.width, bandH);

    const glowGrad = ctx.createLinearGradient(0, bandY, this.width, bandY);
    glowGrad.addColorStop(0, 'rgba(0,0,0,0)');
    glowGrad.addColorStop(0.25, `${primary}44`);
    glowGrad.addColorStop(0.5, `${secondary}55`);
    glowGrad.addColorStop(0.75, `${primary}44`);
    glowGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glowGrad;
    ctx.fillRect(0, bandY, this.width, bandH);

    // Animated diagonal speedlines across the cut-in band
    if (!reduced) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, bandY, this.width, bandH);
      ctx.clip();
      ctx.strokeStyle = 'rgba(255, 240, 195, 0.24)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 12; i++) {
        const lx = ((i * 110 + t * 520) % (this.width + 180)) - 90;
        ctx.beginPath();
        ctx.moveTo(lx, bandY + bandH);
        ctx.lineTo(lx + 72, bandY);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 2 or 3 large diagonal-sliced hero portrait panels
    const heroEntries = [
      { id: combo.actorId, name: combo.actorName || '', color: primary },
      { id: combo.partnerId, name: combo.partnerName || '', color: secondary },
    ];
    if (combo.thirdPartnerId) {
      heroEntries.push({ id: combo.thirdPartnerId, name: combo.thirdPartnerName || '', color: '#fde68a' });
    }
    const count = heroEntries.length;
    const panelW = count === 3 ? Math.round(this.width * 0.23) : Math.round(this.width * 0.29);
    const skew = 26;
    const totalW = panelW * count + (count - 1) * 14;
    const startX = (this.width - totalW) / 2;
    const slideBase = reduced ? 0 : (1 - ease) * 84;

    heroEntries.forEach((h, idx) => {
      const dir = idx === 0 ? -1 : idx === count - 1 ? 1 : 0;
      const px = startX + idx * (panelW + 14) + dir * slideBase;
      const py = bandY + 8;
      const ph = bandH - 46;
      const img = this.unitPortraitImage(h.id);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(px + skew, py);
      ctx.lineTo(px + panelW, py);
      ctx.lineTo(px + panelW - skew, py + ph);
      ctx.lineTo(px, py + ph);
      ctx.closePath();
      ctx.fillStyle = '#1b1312';
      ctx.fill();
      ctx.save();
      ctx.clip();
      if (img?.complete && img.naturalWidth) {
        const aspect = img.naturalWidth / img.naturalHeight;
        let dw = panelW + 12;
        let dh = dw / aspect;
        if (dh < ph + 12) {
          dh = ph + 12;
          dw = dh * aspect;
        }
        ctx.drawImage(img, px + (panelW - dw) / 2, py - 4, dw, dh);
      } else {
        ctx.fillStyle = '#f5d27a';
        ctx.font = '800 32px "Be Vietnam Pro", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(h.name || 'H')[0].toUpperCase(), px + panelW / 2, py + ph / 2);
      }
      // Subtle lower dark vignette inside portrait panel
      const pv = ctx.createLinearGradient(0, py + ph * 0.55, 0, py + ph);
      pv.addColorStop(0, 'rgba(0,0,0,0)');
      pv.addColorStop(1, 'rgba(10,6,6,0.72)');
      ctx.fillStyle = pv;
      ctx.fillRect(px, py, panelW, ph);
      ctx.restore();

      ctx.strokeStyle = h.color;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    });

    // Gold ink top & bottom rules
    ctx.strokeStyle = primary;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, bandY); ctx.lineTo(this.width, bandY);
    ctx.moveTo(0, bandY + bandH); ctx.lineTo(this.width, bandY + bandH);
    ctx.stroke();
    ctx.strokeStyle = secondary;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, bandY + 4); ctx.lineTo(this.width, bandY + 4);
    ctx.moveTo(0, bandY + bandH - 4); ctx.lineTo(this.width, bandY + bandH - 4);
    ctx.stroke();

    // Calligraphic Title Crest & Hero Names + Elemental Style Tag
    const namesStr = heroEntries.map((h) => String(h.name || '').replace(' (hỗ trợ)', '')).filter(Boolean).join(' × ');
    const styleLabel = STYLE_LABELS[vfxStyle] || 'Hợp Kích';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#fff3c4';
    ctx.font = `900 ${this.afkPortrait ? 24 : 21}px "Noto Serif", "Be Vietnam Pro", serif`;
    ctx.fillText(`HỢP KÍCH · ${combo.name}`, this.width / 2, bandY + bandH - 24);
    ctx.shadowBlur = 4;
    ctx.fillStyle = secondary;
    ctx.font = `700 ${this.afkPortrait ? 13.5 : 12.5}px "Be Vietnam Pro", sans-serif`;
    ctx.fillText(`${namesStr}  ·  ${styleLabel}`, this.width / 2, bandY + bandH - 8);
    ctx.restore();

    ctx.restore();
  }

  unitPortraitImage(unitId) {
    if (!unitId) return null;
    const unit = this.battle?.units?.find((u) => u.id === unitId);
    if (!unit) return null;
    const portraitPath = unit.portrait ?? COMPANIONS_BY_ID[unit.templateId]?.portrait;
    if (!portraitPath) return null;
    const key = unit.characterId ?? unit.templateId ?? unit.id;
    let img = this.portraitCache.get(key) ?? this.companionImages.get(key);
    if (!img && typeof Image === 'function') {
      img = new Image();
      img.src = portraitURL(portraitPath);
      this.portraitCache.set(key, img);
    }
    return img ?? null;
  }

  drawBossPhaseFlash(ctx, flash, t, reduced) {
    ctx.save();
    // 1. Full-arena crimson/gold cinematic flash pulse
    if (t < 0.42) {
      const p = t / 0.42;
      const pulse = reduced ? 0.14 : Math.sin(p * Math.PI) * 0.34;
      const g = ctx.createRadialGradient(
        this.width / 2,
        this.height / 2,
        this.width * 0.14,
        this.width / 2,
        this.height / 2,
        this.width * 0.65
      );
      g.addColorStop(0, `rgba(255, 210, 102, ${pulse * 0.45})`);
      g.addColorStop(0.6, `rgba(178, 30, 24, ${pulse * 0.72})`);
      g.addColorStop(1, `rgba(42, 8, 12, ${pulse})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    // 2. Expanding boss shockwave ring
    const pos = flash.actorId ? this.positions.get(flash.actorId) : null;
    if (pos && !reduced && t < 0.7) {
      const rp = t / 0.7;
      ctx.globalAlpha = (1 - rp) * 0.9;
      ctx.strokeStyle = '#ff4d3b';
      ctx.lineWidth = 6 * (1 - rp * 0.6);
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y - 18, 28 + rp * 175, 16 + rp * 82, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#ffe082';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y - 18, 16 + rp * 125, 10 + rp * 58, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 3. Calligraphic Phase Banner
    const enter = Math.min(1, t / 0.15);
    const exit = t > 0.78 ? Math.max(0, 1 - (t - 0.78) / 0.22) : 1;
    const alpha = enter * exit;
    const bw = Math.min(this.width - 36, 460);
    const bh = flash.dialogue ? 68 : 54;
    const bx = (this.width - bw) / 2;
    const by = (reduced ? 108 : 108 - (1 - enter) * 16);

    ctx.globalAlpha = alpha * 0.95;
    const bg = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
    bg.addColorStop(0, 'rgba(54, 12, 14, 0.94)');
    bg.addColorStop(0.5, 'rgba(116, 22, 20, 0.96)');
    bg.addColorStop(1, 'rgba(54, 12, 14, 0.94)');
    rounded(ctx, bx, by, bw, bh, 12);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = '#f5c76b';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffe18a';
    ctx.font = '800 15px "Be Vietnam Pro", serif';
    const heading = flash.isWave
      ? `ĐỢT ${flash.phase}/3 · ${flash.name || (flash.phase >= 3 ? 'BOSS CUỐI' : `MINI BOSS ${flash.phase}`)}`
      : (flash.name
        ? `GIAI ĐOẠN ${flash.phase} · ${flash.name}`
        : `CHUYỂN GIAI ĐOẠN ${flash.phase}`);
    ctx.fillText(heading, bx + bw / 2, by + (flash.dialogue ? 22 : bh / 2));
    if (flash.dialogue) {
      ctx.fillStyle = '#fff3dc';
      ctx.font = '600 12px "Be Vietnam Pro", sans-serif';
      const line = flash.dialogue.length > 58 ? `${flash.dialogue.slice(0, 57)}…` : flash.dialogue;
      ctx.fillText(line, bx + bw / 2, by + 47);
    }
    ctx.restore();
  }
}
