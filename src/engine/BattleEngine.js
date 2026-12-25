/**
 * DAIVIETGAME v2.6.0 — Authentic wuxia-autobattler 8x4 Tactical Combat Engine
 * Full 5-Sect Hero Skill Kits (HeroSkillsData.js), Full 61-Companion Canonical Ultimates & VFX
 * (CompanionsData.js + SkillVisualsData.js + SkillEffects.js + skill-fx7), 7-Region Battle Arenas,
 * 6-Unit Dynamic Ultimate Bar, FighterMotion.js 6-pose animation, CombatMath & Ngũ Hành.
 */
import { resolvePoseFrame, fighterMotion } from './FighterMotion.js';
import { paintSkillEffect, preloadSkillArt7 } from './SkillEffects.js';
import { HERO_SKILLS } from '../data/HeroSkillsData.js';
import { COMPANIONS } from '../data/CompanionsData.js';
import { getSkillVisual } from '../data/SkillVisualsData.js';
import { companionStarMultiplier } from '../data/rpgSystems.js';

export const GRID_COLS = 8;
export const GRID_ROWS = 4;
export const HOME_COLS = 4;

const FIGHTER_KEYS = ['tran_phong', 'kha_van', 'ha_lap', 'van_loi', 'son_tac', 'hac_anh', 'ngu_vien'];
const COMP_MAP = Object.fromEntries(COMPANIONS.map((c) => [c.id, c]));

// Exact wuxia-autobattler CONFIG constants
const COMBAT_CFG = {
  BASE_ATTACK_INTERVAL: 2.0,
  MAX_ENERGY: 100,
  ENERGY_PER_HIT: 15,
  ENERGY_ON_KILL: 25,
  ENERGY_ON_DAMAGE_RATIO: 65,
  ENERGY_ON_DAMAGE_MIN: 3,
  ENERGY_ON_DAMAGE_MAX: 22,
  ENERGY_ON_DAMAGE_SHIELD_FACTOR: 0.5,
  ENERGY_ON_DAMAGE_ENEMY_SCALE: 0.5,
  ARMOR_CONSTANT: 3.5,
  BASE_CRIT_DMG: 1.5,
};

// Ngũ Hành counter cycle: Kim > Mộc > Thổ > Thủy > Hỏa > Kim
const ELEMENT_COUNTERS = {
  Kim: 'Mộc',
  Mộc: 'Thổ',
  Thổ: 'Thủy',
  Thủy: 'Hỏa',
  Hỏa: 'Kim',
};

const ELEMENT_COLORS = {
  Kim: '#f4d37a',
  Mộc: '#72d98c',
  Thủy: '#6bc9ff',
  Hỏa: '#ff7d5c',
  Thổ: '#d4a36a',
};

function elementMultiplier(attacker, defender) {
  if (!attacker?.element || !defender?.element) return 1;
  if (ELEMENT_COUNTERS[attacker.element] === defender.element) return 1.2;
  if (ELEMENT_COUNTERS[defender.element] === attacker.element) return 0.9;
  return 1;
}

// 7-Region Battle Arenas (sourced from canonical wuxia-autobattler arenas)
const REGION_ARENAS = {
  r1: { src: './assets/images/arenas/arena_ch01.webp', tint: 'rgba(20, 14, 8, 0.22)', label: 'Quán Rồng Lửa · Tây Bắc' },
  r2: { src: './assets/images/arenas/arena_ch02.webp', tint: 'rgba(14, 22, 18, 0.20)', label: 'Sân Tập Ngũ Đại Võ Viện' },
  r3: { src: './assets/images/arenas/arena_ch06.webp', tint: 'rgba(24, 14, 10, 0.22)', label: 'Kinh Thành Thăng Long' },
  r4: { src: './assets/images/arenas/arena_ch10.webp', tint: 'rgba(10, 20, 32, 0.24)', label: 'Bến Sông Hồng & Hải Đạo' },
  r5: { src: './assets/images/arenas/arena_ch15.webp', tint: 'rgba(28, 16, 10, 0.24)', label: 'Ải Bắc · Chiến Trường Biên Ải' },
  r6: { src: './assets/images/arenas/arena_ch20.webp', tint: 'rgba(32, 12, 10, 0.26)', label: 'Hẻm Núi Đỏ · Thiết Giáp' },
  r7: { src: './assets/images/arenas/arena_ch23.webp', tint: 'rgba(26, 8, 18, 0.30)', label: 'Huyết Nguyệt Đài · Quyết Chiến' },
};

const BATTLE_TINTS = {
  D01H06: { arenaKey: 'r1', tint: 'rgba(20, 14, 8, 0.22)', label: 'Sân Quán Rồng Lửa' },
  D01H10: { arenaKey: 'r1', tint: 'rgba(34, 18, 8, 0.28)', label: 'Sân Bếp Quán Rồng Lửa' },
  D01H14: { arenaKey: 'r1', tint: 'rgba(10, 18, 46, 0.46)', label: 'Sân Quán Rồng Lửa · Nửa Đêm' },
  D01H17: { arenaKey: 'r1', tint: 'rgba(10, 26, 44, 0.42)', label: 'Rừng Trúc Sau Miếu · Đêm' },
  D01H19: { arenaKey: 'r1', tint: 'rgba(36, 18, 10, 0.28)', label: 'Lối Núi Phía Đông · BOSS' },
};

function resolveBattleStage(epId, squadExtra) {
  if (epId && BATTLE_TINTS[epId]) return BATTLE_TINTS[epId];
  if (squadExtra?.isWeeklyBoss) return { arenaKey: 'r7', ...REGION_ARENAS.r7, label: 'Đài Boss Tuần · Huyết Nguyệt' };
  if (squadExtra?.isMazeBattle) return { arenaKey: 'r6', ...REGION_ARENAS.r6, label: 'Mê Cung Cổ Mộ · Thiết Giáp' };

  const rid = squadExtra?.regionId;
  const ridMap = {
    inn: 'r1', ch1: 'r1', filmset: 'r1', forge: 'r1',
    region2: 'r2', region3: 'r3', region4: 'r4',
    region5: 'r5', region6: 'r6', region7: 'r7',
  };
  if (rid && ridMap[rid]) {
    const k = ridMap[rid];
    return { arenaKey: k, ...REGION_ARENAS[k] };
  }

  const m = String(epId || '').match(/^D(\d+)H/i);
  if (m) {
    const ch = parseInt(m[1], 10);
    const k = ch <= 1 ? 'r1' : ch <= 5 ? 'r2' : ch <= 9 ? 'r3' : ch <= 14 ? 'r4' : ch <= 19 ? 'r5' : ch <= 22 ? 'r6' : 'r7';
    return { arenaKey: k, ...REGION_ARENAS[k] };
  }
  return { arenaKey: 'r1', ...REGION_ARENAS.r1 };
}

// Fallback visual profiles for Ch.1 core fighters & enemies
const SKILL_PROFILES = {
  tran_phong_basic: { motif: 'dragonFist', primary: '#f5b963', secondary: '#fff2cc', path: 'dash', duration: 0.55, ultimate: false },
  tran_phong_ult: { motif: 'ironCharge', primary: '#f5b963', secondary: '#8ad7ff', path: 'dash', duration: 0.92, ultimate: true },
  kha_van_basic: { motif: 'swordPause', primary: '#ed9f96', secondary: '#d3ede9', path: 'sweep', duration: 0.52, ultimate: false },
  kha_van_ult: { motif: 'duelBlade', primary: '#ed9f96', secondary: '#7bf0d4', path: 'sweep', duration: 1.05, ultimate: true },
  van_loi_basic: { motif: 'guardSpear', primary: '#d1b99a', secondary: '#c0d9d4', path: 'sweep', duration: 0.55, ultimate: false, image: 'assets/images/skill-fx7/enemy_spear_shield.webp' },
  van_loi_ult: { motif: 'guardSpear', primary: '#e4b778', secondary: '#fff1cc', path: 'wave', duration: 0.9, ultimate: true, image: 'assets/images/skill-fx7/enemy_spear_shield.webp' },
  son_tac_basic: { motif: 'twinSlash', primary: '#e85a4f', secondary: '#ffd08a', path: 'sweep', duration: 0.52, ultimate: false, image: 'assets/images/skill-fx7/enemy_slash_crimson.webp' },
  son_tac_ult: { motif: 'twinSlash', primary: '#ff5c4d', secondary: '#ffe082', path: 'sweep', duration: 0.92, ultimate: true, image: 'assets/images/skill-fx7/enemy_slash_crimson.webp' },
  hac_anh_basic: { motif: 'shadowDash', primary: '#9b7bff', secondary: '#d4c4ff', path: 'projectile', duration: 0.52, ultimate: false, image: 'assets/images/skill-fx7/enemy_arrow_shadow.webp' },
  hac_anh_ult: { motif: 'phantomStep', primary: '#a87cff', secondary: '#ff7096', path: 'projectile', duration: 0.98, ultimate: true, image: 'assets/images/skill-fx7/enemy_arrow_shadow.webp' },
  ngu_vien_basic: { motif: 'woodenBlade', primary: '#7ce8ff', secondary: '#fff2cc', path: 'sweep', duration: 0.52, ultimate: false },
  ngu_vien_ult: { motif: 'rainSword', primary: '#7ce8ff', secondary: '#ffffff', path: 'sweep', duration: 0.95, ultimate: true },
  ha_lap_basic: { motif: 'guardSpear', primary: '#e49a85', secondary: '#e9c580', path: 'sweep', duration: 0.58, ultimate: false },
  ha_lap_ult: { motif: 'commandFlag', primary: '#e49a85', secondary: '#ffd166', path: 'wave', duration: 1.15, ultimate: true, image: 'assets/images/skill-fx7/boss_doi_truong.webp' },
};

const ENEMY_TEMPLATES = {
  van_loi: { element: 'Thổ', def: 34, critRate: 0.08, dodgeRate: 0.05, blockRate: 0.12, attackSpeed: 0.85, range: 1, moveSpeed: 1.45, ultName: 'Trường Thương Áp Trận', ultMul: 1.55 },
  son_tac: { element: 'Mộc', def: 28, critRate: 0.13, dodgeRate: 0.08, blockRate: 0.05, attackSpeed: 0.96, range: 1, moveSpeed: 1.65, ultName: 'Loạn Đao Xẻ Rừng', ultMul: 1.6, bleed: true },
  hac_anh: { element: 'Thủy', def: 30, critRate: 0.18, dodgeRate: 0.14, blockRate: 0.04, attackSpeed: 1.02, range: 2, moveSpeed: 1.7, ultName: 'Ám Tiễn Trăng Khuyết', ultMul: 1.65, bleed: true },
  ngu_vien: { element: 'Kim', def: 44, critRate: 0.12, dodgeRate: 0.1, blockRate: 0.12, attackSpeed: 0.94, range: 1, moveSpeed: 1.55, ultName: 'Kiếm Pháp Ngũ Viện', ultMul: 1.55 },
  ha_lap: { element: 'Thổ', def: 52, critRate: 0.16, dodgeRate: 0.09, blockRate: 0.15, attackSpeed: 0.92, range: 1, moveSpeed: 1.5, ultName: 'Hiệu Lệnh Thương Hội', ultMul: 1.85, isBoss: true },
};

const BOARD = { x: 48, y: 140, w: 864, h: 404 };
const CELL_W = BOARD.w / GRID_COLS;
const CELL_H = BOARD.h / GRID_ROWS;

function projectCell(pos) {
  return {
    x: BOARD.x + (pos.x + 0.5) * CELL_W,
    y: BOARD.y + (pos.y + 0.5) * CELL_H,
  };
}

function chebyshev(a, b) {
  return Math.max(Math.abs(a.gx - b.gx), Math.abs(a.gy - b.gy));
}

const DEBUFF_TYPES = new Set([
  'poison', 'burn', 'bleed', 'stun', 'root', 'freeze', 'silence',
  'internal_injury', 'slow', 'attack_down', 'physical_defense_down',
  'magical_defense_down', 'accuracy_down', 'charm', 'taunt',
]);

export class BattleEngine {
  constructor(canvas, _fallbackImg, audio, ui) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.audio = audio;
    this.ui = ui;

    // 7-Region Battle Arena cache (preload r1 immediately, lazy-load r2..r7 on demand)
    this.arenaImgs = {};
    this._getArenaImg('r1');

    // 6-pose (3x2) HD fighter sheets
    this.sheets = {};
    this.chibiCache = {};
    for (const k of FIGHTER_KEYS) {
      const im = new Image();
      im.src = `./assets/images/fighters/${k}.webp`;
      this.sheets[k] = im;
    }

    // Status & aura VFX icons
    this.vfxIcons = {};
    for (const k of ['vfx_aura_ring', 'vfx_stun', 'vfx_shield', 'vfx_burn', 'vfx_bleed']) {
      const im = new Image();
      im.src = `./assets/images/v910/${k}.webp`;
      this.vfxIcons[k] = im;
    }

    preloadSkillArt7(Object.values(SKILL_PROFILES));

    this.speed = 1;
    this.autoUltimate = true;
    this.state = null;
    this.onVictory = null;
    this._skillBtns = new Map();

    // Tap enemy on 8x4 grid to set Focus Target
    this.canvas.addEventListener('pointerdown', (e) => {
      if (!this.state || this.state.over) return;
      const rect = this.canvas.getBoundingClientRect();
      const sx = ((e.clientX - rect.left) / rect.width) * this.canvas.width;
      const sy = ((e.clientY - rect.top) / rect.height) * this.canvas.height;
      const hit = this.state.units.find(
        (u) => u.side === 'enemy' && u.hp > 0 && Math.hypot(sx - u.vx, sy - (u.vy - 26)) < 54
      );
      if (hit) {
        this.state.focusId = this.state.focusId === hit.id ? null : hit.id;
        this.ui.logEl.textContent = this.state.focusId
          ? `Tập trung hỏa lực vào ${hit.name}!`
          : 'Đã hủy khóa mục tiêu tập trung.';
      }
    });
  }

  _getArenaImg(key) {
    const k = REGION_ARENAS[key] ? key : 'r1';
    if (!this.arenaImgs[k]) {
      const im = new Image();
      im.decoding = 'async';
      im.src = REGION_ARENAS[k].src;
      this.arenaImgs[k] = im;
    }
    return this.arenaImgs[k];
  }

  _getChibiImg(key) {
    const k = key || 'kha_van';
    if (!this.chibiCache[k]) {
      const im = new Image();
      im.decoding = 'async';
      im.src = `./assets/images/chibi/${k}.webp`;
      this.chibiCache[k] = im;
    }
    return this.chibiCache[k];
  }

  start(pack, heroLevel, formation, epId, onVictory, squadExtra = null) {
    this.onVictory = onVictory;
    this.canvas.width = 960;
    this.canvas.height = 600;
    this.ui.resultEl.hidden = true;

    const lv = Math.max(1, heroLevel || 1);
    const hpScale = 1 + (lv - 1) * 0.12;
    const atkScale = 1 + (lv - 1) * 0.10;
    const defScale = 1 + (lv - 1) * 0.08;
    const form = formation || { hero: { x: 3, y: 1 }, kv: { x: 1, y: 2 } };
    const hc = form.hero || { x: 3, y: 1 };
    const kc = form.kv || { x: 1, y: 2 };

    const makeUnit = (cfg, idx) => {
      const pos = projectCell({ x: cfg.gx, y: cfg.gy });
      return {
        ...cfg,
        vx: pos.x,
        vy: pos.y,
        phase: idx * 1.37,
        maxHp: cfg.hp,
        shield: 0,
        statusEffects: [],
        state: 'IDLE',
        poseInfo: null,
        lunge: null,
        hitFlash: 0,
        attackCd: 0.35 + (idx % 3) * 0.14,
        moveCredit: 0,
        bossTell: null,
        bossTellUsed: false,
      };
    };

    const heroIsFront = hc.x >= 2;
    const kvIsFront = kc.x >= 2;

    const prog = squadExtra?.prog || null;
    const synergies = squadExtra?.synergies || { active: [], bonuses: {} };
    const sb = synergies.bonuses || {};
    const sectId = prog?.school?.id || 'CaiBang';
    const heroKit = HERO_SKILLS[sectId] || HERO_SKILLS.CaiBang;
    const heroBasicVis = getSkillVisual({ ownerId: sectId, skillId: heroKit.autoAttack.id }) || SKILL_PROFILES.tran_phong_basic;
    const heroUltVis = getSkillVisual({ ownerId: sectId, skillId: heroKit.ultimate.id }) || SKILL_PROFILES.tran_phong_ult;
    const heroIsRanged = sectId === 'DuongMon' || sectId === 'NgaMi';

    const heroHp = Math.round((1450 * hpScale + (prog?.bonusHp || 0)) * (prog?.hpPct || 1));
    const heroAtk = Math.round((92 * atkScale + (prog?.bonusAtk || 0)) * (prog?.atkPct || 1) * (heroIsFront ? 1.0 : 1.1));
    const heroDef = Math.round((55 * defScale + (prog?.bonusDef || 0)) * (prog?.defPct || 1));

    const allies = [
      makeUnit({
        id: 'hero',
        side: 'ally',
        name: 'Trần Phong',
        sprite: 'tran_phong',
        thumb: './assets/images/portraits/tran_phong.webp',
        sectId,
        element: prog?.school?.element || 'Hỏa',
        gx: Math.max(0, Math.min(3, hc.x)),
        gy: Math.max(0, Math.min(3, hc.y)),
        hp: heroHp,
        mp: 30,
        ultCost: epId === 'D01H19' ? 50 : 75,
        ultMul: prog?.ultMult || 1,
        ultName: heroKit.ultimate.name,
        basicSkill: heroKit.autoAttack,
        ultSkill: heroKit.ultimate,
        basicVisual: heroBasicVis,
        ultVisual: heroUltVis,
        atk: heroAtk,
        def: heroDef,
        defMul: heroIsFront ? 0.88 : 1.0,
        critRate: Math.min(0.65, 0.15 + (prog?.bonusCrit || 0)),
        dodgeRate: Math.min(0.45, 0.08 + (prog?.bonusDodge || 0)),
        blockRate: sectId === 'ThieuLam' ? 0.14 : 0.08,
        attackSpeed: sectId === 'DuongMon' ? 1.04 : 0.94,
        moveSpeed: 1.75,
        range: heroIsRanged ? 2 : 1,
        isBoss: false,
      }, 0),
      makeUnit({
        id: 'kv',
        side: 'ally',
        name: 'Kha Vân',
        sprite: 'kha_van',
        thumb: './assets/images/portraits/kha_van.webp',
        element: 'Kim',
        gx: Math.max(0, Math.min(3, kc.x)),
        gy: Math.max(0, Math.min(3, kc.y)),
        hp: Math.round(1280 * hpScale),
        mp: 40,
        ultCost: 100,
        ultName: 'Kiếm Ảnh Ngũ Viện',
        basicVisual: SKILL_PROFILES.kha_van_basic,
        ultVisual: SKILL_PROFILES.kha_van_ult,
        atk: Math.round(84 * atkScale * (kvIsFront ? 1.0 : 1.12)),
        def: Math.round(46 * defScale),
        defMul: kvIsFront ? 0.88 : 1.0,
        critRate: 0.17,
        dodgeRate: 0.12,
        blockRate: 0.06,
        attackSpeed: 0.98,
        moveSpeed: 1.65,
        range: 2,
        isBoss: false,
      }, 1),
    ];

    // Spawn up to 4 additional recruited companions with FULL canonical skills & VFX
    const extraMembers = (squadExtra?.members || []).slice(0, 4);
    const usedCells = new Set([`${hc.x},${hc.y}`, `${kc.x},${kc.y}`]);
    const fallbackCells = [
      { x: 2, y: 0 }, { x: 2, y: 3 }, { x: 0, y: 1 }, { x: 0, y: 2 },
      { x: 1, y: 0 }, { x: 1, y: 3 }, { x: 3, y: 0 }, { x: 3, y: 3 },
    ];
    const profilesToPreload = [heroBasicVis, heroUltVis];

    extraMembers.forEach((m, idx) => {
      let cell = m.cell && !usedCells.has(`${m.cell.x},${m.cell.y}`)
        ? m.cell
        : fallbackCells.find((c) => !usedCells.has(`${c.x},${c.y}`)) || { x: 0, y: idx % 4 };
      usedCells.add(`${cell.x},${cell.y}`);
      const isFront = cell.x >= 2;
      const comp = COMP_MAP[m.id] || null;
      const base = comp?.baseStats || {};
      const sect = comp?.sect || m.sect || 'CaiBang';
      const role = comp?.role || m.role || 'Bruiser';
      const isHealer = role === 'Healer' || role === 'Support' || sect === 'NgaMi';
      const isRanged = isHealer || (base.attackRange || 1) >= 2 || ['RangedDPS', 'BurstMage', 'Poisoner', 'Debuffer'].includes(role) || sect === 'DuongMon';
      const elemMap = { ThieuLam: 'Thổ', VoDang: 'Kim', CaiBang: 'Hỏa', NgaMi: 'Thủy', DuongMon: 'Mộc' };

      const basicSkill = comp?.skills?.autoAttack || { id: `${m.id}_basic`, name: 'Đánh thường', dmgMultiplier: 1.0, effects: [] };
      const ultSkill = comp?.skills?.ultimate || null;
      const basicVisual = getSkillVisual({ ownerId: m.id, skillId: basicSkill.id }) || SKILL_PROFILES.kha_van_basic;
      const ultVisual = (ultSkill && getSkillVisual({ ownerId: m.id, skillId: ultSkill.id })) || SKILL_PROFILES.kha_van_ult;
      profilesToPreload.push(basicVisual, ultVisual);

      const baseAtk = Math.max(base.physicalAtk || 0, base.magicalAtk || 0) || 82;
      const baseHp = base.maxHp || 1150;
      const baseDef = Math.max(base.physicalDef || 0, base.magicalDef || 0) || 44;

      allies.push(makeUnit({
        id: `ally_${m.id}`,
        compId: m.id,
        side: 'ally',
        name: comp?.name || m.name,
        sprite: 'kha_van',
        chibi: m.chibi || 'kha_van',
        thumb: `./assets/images/chibi/${m.chibi || 'kha_van'}.webp`,
        isCompanion: true,
        isHealer,
        sectId: sect,
        element: elemMap[sect] || 'Kim',
        gx: Math.max(0, Math.min(3, cell.x)),
        gy: Math.max(0, Math.min(3, cell.y)),
        stars: m.stars || 1,
        hp: Math.round((baseHp + (isFront ? 140 : 0)) * hpScale * companionStarMultiplier(m.stars || 1).statMul),
        mp: 30,
        ultCost: ultSkill?.energyCost || 100,
        ultMul: companionStarMultiplier(m.stars || 1).ultMul,
        ultName: ultSkill?.name || m.ultName || 'Tuyệt Kỹ Đồng Hành',
        basicSkill,
        ultSkill,
        basicVisual,
        ultVisual,
        atk: Math.round((baseAtk * 0.88 + (isRanged ? 5 : 0)) * atkScale * companionStarMultiplier(m.stars || 1).statMul),
        def: Math.round((baseDef + (isFront ? 8 : 0)) * defScale * companionStarMultiplier(m.stars || 1).statMul),
        defMul: isFront ? 0.88 : 1.0,
        critRate: base.critRate ?? 0.14,
        dodgeRate: base.dodgeRate ?? 0.10,
        blockRate: base.blockRate ?? (isFront ? 0.10 : 0.05),
        attackSpeed: base.attackSpeed ?? 0.96,
        moveSpeed: base.moveSpeed ?? 1.65,
        range: Math.max(1, Math.min(3, base.attackRange || (isRanged ? 2 : 1))),
        isBoss: false,
      }, idx + 2));
    });

    preloadSkillArt7(profilesToPreload.filter(Boolean));

    const enemyCells = pack.enemies.length === 2
      ? [{ x: 4, y: 1 }, { x: 5, y: 2 }]
      : [{ x: 4, y: 0 }, { x: 5, y: 1 }, { x: 4, y: 3 }];

    const enemies = pack.enemies.map((e, i) => {
      const tpl = ENEMY_TEMPLATES[e.sprite] || ENEMY_TEMPLATES.van_loi;
      const c = enemyCells[i] || { x: 5, y: i % 4 };
      return makeUnit({
        id: `e${i}`,
        side: 'enemy',
        name: e.name,
        sprite: e.sprite,
        element: tpl.element,
        gx: c.x,
        gy: c.y,
        hp: e.hp,
        mp: 0,
        ultCost: 100,
        atk: e.atk,
        def: e.def ?? tpl.def,
        defMul: 1.0,
        critRate: tpl.critRate,
        dodgeRate: tpl.dodgeRate,
        blockRate: tpl.blockRate,
        attackSpeed: tpl.attackSpeed,
        moveSpeed: tpl.moveSpeed,
        range: tpl.range,
        ultName: tpl.ultName,
        ultMul: tpl.ultMul,
        bleed: Boolean(tpl.bleed),
        isBoss: Boolean(tpl.isBoss || (pack.boss && e.sprite === 'ha_lap')),
      }, i + 2);
    });

    const stage = resolveBattleStage(epId, squadExtra);
    this._getArenaImg(stage.arenaKey);

    // Apply active Kích Duyên & Trận Pháp bonuses to all allies
    for (const a of allies) {
      if (sb.hpMul && sb.hpMul > 1) {
        a.hp = Math.round(a.hp * sb.hpMul);
        a.maxHp = a.hp;
      }
      if (sb.atkMul && sb.atkMul > 1) a.atk = Math.round(a.atk * sb.atkMul);
      if (sb.defMul && sb.defMul > 1) a.def = Math.round(a.def * sb.defMul);
      if (sb.critBonus) a.critRate = Math.min(0.8, (a.critRate || 0.1) + sb.critBonus);
      if (sb.dodgeBonus) a.dodgeRate = Math.min(0.55, (a.dodgeRate || 0.08) + sb.dodgeBonus);
      if (sb.speedMul && sb.speedMul > 1) a.attackSpeed = +(a.attackSpeed * sb.speedMul).toFixed(2);
      if (sb.startShieldPct && sb.startShieldPct > 0) {
        a.shield = Math.max(a.shield, Math.round(a.maxHp * sb.startShieldPct));
      }
    }

    this.state = {
      pack,
      stage,
      synergies,
      epId,
      introT: 0.9,
      elapsed: 0,
      over: false,
      won: false,
      focusId: null,
      shake: 0,
      hitPause: 0,
      units: [...allies, ...enemies],
      skillEffects: [],
      fallen: [],
      floats: [],
      ultBanner: null,
    };

    this._buildSkillBar(allies);
    const synNames = (synergies.active || []).map((s) => s.name).slice(0, 2).join(' · ');
    this.ui.logEl.textContent = synNames
      ? `${stage.label} — Kích hoạt: ${synNames}!`
      : `${stage.label} — Bàn cờ 8×4 khai trận! Chạm địch để khóa mục tiêu.`;
    this.ui.roundEl.textContent = '00:00';
    this.syncButtons();
  }

  _buildSkillBar(allies) {
    this._skillBtns.clear();
    const wrap = this.ui.skillsEl;
    if (!wrap) return;
    wrap.innerHTML = '';
    wrap.classList.toggle('compact-6', allies.length > 2);
    for (const u of allies) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'skill-card';
      btn.disabled = true;
      btn.dataset.uid = u.id;
      const thumb = u.thumb || './assets/images/portraits/kha_van.webp';
      btn.innerHTML = `
        <img src="${thumb}" alt="${u.name}" />
        <div class="skill-info">
          <div class="skill-title">${u.ultName} (${u.element})</div>
          <div class="skill-sub">Nộ: ${Math.round(u.mp)} / ${u.ultCost}</div>
        </div>
      `;
      btn.addEventListener('click', () => this.castUltimate(u.id));
      wrap.appendChild(btn);
      this._skillBtns.set(u.id, { btn, sub: btn.querySelector('.skill-sub') });
    }
  }

  stop() {
    this.state = null;
  }

  toggleSpeed() {
    this.speed = this.speed === 1 ? 2 : this.speed === 2 ? 3 : 1;
    return this.speed;
  }

  toggleAutoUltimate() {
    this.autoUltimate = !this.autoUltimate;
    return this.autoUltimate;
  }

  hasStatus(u, type) {
    return u.statusEffects.some((e) => e.type === type && e.remaining > 0);
  }

  isStunned(u) {
    return this.hasStatus(u, 'stun') || this.hasStatus(u, 'freeze');
  }

  isSilenced(u) {
    return this.hasStatus(u, 'silence');
  }

  isRooted(u) {
    return this.hasStatus(u, 'root');
  }

  isCellOccupied(gx, gy, excludeId = null) {
    return this.state.units.some((u) => u.hp > 0 && u.id !== excludeId && u.gx === gx && u.gy === gy);
  }

  nextStepToward(unit, target) {
    const startKey = `${unit.gx},${unit.gy}`;
    const q = [{ gx: unit.gx, gy: unit.gy, first: null }];
    const seen = new Set([startKey]);
    const dirs = [[1, 0], [-1, 0], [0, -1], [0, 1], [1, -1], [1, 1], [-1, -1], [-1, 1]];

    while (q.length) {
      const cur = q.shift();
      if (Math.max(Math.abs(cur.gx - target.gx), Math.abs(cur.gy - target.gy)) <= unit.range) {
        return cur.first;
      }
      for (const [dx, dy] of dirs) {
        const nx = cur.gx + dx;
        const ny = cur.gy + dy;
        if (nx < 0 || nx >= GRID_COLS || ny < 0 || ny >= GRID_ROWS) continue;
        const key = `${nx},${ny}`;
        if (seen.has(key)) continue;
        if (this.isCellOccupied(nx, ny, unit.id)) continue;
        seen.add(key);
        q.push({ gx: nx, gy: ny, first: cur.first || { gx: nx, gy: ny } });
      }
    }
    return null;
  }

  pickTarget(unit) {
    const opps = this.state.units.filter((u) => u.side !== unit.side && u.hp > 0);
    if (!opps.length) return null;
    const taunter = opps.find((o) => this.hasStatus(o, 'taunt'));
    if (taunter) return taunter;
    if (unit.side === 'ally' && this.state.focusId) {
      const focused = opps.find((o) => o.id === this.state.focusId);
      if (focused) return focused;
    }
    opps.sort((a, b) => chebyshev(unit, a) - chebyshev(unit, b) || a.hp - b.hp);
    return opps[0];
  }

  gainEnergy(u, amount) {
    if (!u || u.hp <= 0) return;
    const mul = u.side === 'ally' ? (this.state?.synergies?.bonuses?.energyGainMul || 1) : 1;
    u.mp = Math.min(COMBAT_CFG.MAX_ENERGY, u.mp + amount * mul);
  }

  addMeleeLunge(actor, target, isUlt) {
    if (!actor || !target || actor.range > 1) return;
    const dx = target.vx - actor.vx;
    const dy = target.vy - actor.vy;
    const dist = Math.hypot(dx, dy);
    if (dist > 12) {
      const reach = Math.min(isUlt ? 46 : 32, dist * 0.34);
      const dur = isUlt ? 0.46 : 0.32;
      actor.lunge = { dx: (dx / dist) * reach, dy: (dy / dist) * reach * 0.65, life: dur, duration: dur };
    }
  }

  spawnSkillFx(profileOrKey, actor, targets, bossTier = 0) {
    const profile = typeof profileOrKey === 'string'
      ? (SKILL_PROFILES[profileOrKey] || SKILL_PROFILES.tran_phong_basic)
      : (profileOrKey || SKILL_PROFILES.tran_phong_basic);
    const dur = Math.max(0.34, profile.duration || (profile.ultimate ? 0.95 : 0.52));
    const safeTargets = (targets && targets.length) ? targets : [actor];
    this.state.skillEffects.push({
      profile,
      origin: { x: actor.gx, y: actor.gy },
      targets: safeTargets.map((t) => ({ position: { x: t.gx, y: t.gy } })),
      promotionScale: profile.ultimate ? 1.18 : 0.95,
      bossTier,
      life: dur,
      duration: dur,
    });
    if (this.state.skillEffects.length > 16) this.state.skillEffects.shift();
  }

  /** Exact wuxia-autobattler CombatMath with active buff/debuff modifiers */
  computeHit(attacker, defender, dmgMultiplier) {
    const accPenalty = this.hasStatus(attacker, 'accuracy_down') ? 0.2 : 0;
    const dodgeBonus = this.hasStatus(defender, 'dodge_up') ? 0.18 : 0;
    if (Math.random() < Math.min(0.55, (defender.dodgeRate || 0) + dodgeBonus + accPenalty)) {
      return { amount: 0, missed: true, crit: false, blocked: false, em: 1 };
    }
    const critBonus = this.hasStatus(attacker, 'crit_up') ? 0.2 : 0;
    const crit = Math.random() < Math.min(0.75, (attacker.critRate || 0.1) + critBonus);
    const blocked = Math.random() < (defender.blockRate || 0);
    const em = elementMultiplier(attacker, defender);

    let atk = attacker.atk;
    if (this.hasStatus(attacker, 'attack_up')) atk *= 1.25;
    if (this.hasStatus(attacker, 'attack_down')) atk *= 0.80;

    let def = defender.def || 0;
    if (this.hasStatus(defender, 'physical_defense_down') || this.hasStatus(defender, 'magical_defense_down')) def *= 0.72;
    if (this.hasStatus(defender, 'internal_injury')) def *= 0.80;

    const armorFactor = 1000 / (1000 + def * COMBAT_CFG.ARMOR_CONSTANT);
    const synDmg = attacker.side === 'ally' ? (this.state?.synergies?.bonuses?.dmgMul || 1) : 1;
    const amount = atk * synDmg *
      dmgMultiplier *
      em *
      armorFactor *
      (crit ? COMBAT_CFG.BASE_CRIT_DMG : 1) *
      (blocked ? 0.5 : 1) *
      (0.94 + Math.random() * 0.12);
    return { amount: Math.max(1, Math.round(amount)), missed: false, crit, blocked, em };
  }

  applyDamage(attacker, target, rawDmg, opts = {}) {
    const { color = '#fff2d0', tag = '', crit = false, blocked = false, missed = false, isUlt = false } = opts;
    if (missed) {
      target.poseInfo = { frame: 1, kind: 'dodge', life: 0.34, duration: 0.34 };
      this.state.floats.push({ x: target.vx, y: target.vy - 68, text: 'NÉ TRÁNH', color: '#9ee8ff', scale: 0.92, t: 0 });
      return 0;
    }

    let dmg = Math.max(1, Math.round(rawDmg * (target.defMul ?? 1)));
    let absorbed = 0;
    if (target.shield > 0) {
      absorbed = Math.min(target.shield, dmg);
      target.shield -= absorbed;
      dmg -= absorbed;
    }

    target.hp = Math.max(0, target.hp - dmg);

    // Lifesteal & melee reflect
    if (dmg > 0 && attacker && attacker.hp > 0 && this.hasStatus(attacker, 'lifesteal_up')) {
      const ls = Math.max(1, Math.round(dmg * 0.22));
      attacker.hp = Math.min(attacker.maxHp, attacker.hp + ls);
      this.state.floats.push({ x: attacker.vx, y: attacker.vy - 52, text: `+${ls}`, color: '#6ee7b7', scale: 0.85, t: 0 });
    }
    if (dmg > 0 && attacker && attacker.range <= 1 && this.hasStatus(target, 'melee_reflect')) {
      const ref = Math.max(1, Math.round(dmg * 0.2));
      attacker.hp = Math.max(1, attacker.hp - ref);
      this.state.floats.push({ x: attacker.vx, y: attacker.vy - 56, text: `PHẢN -${ref}`, color: '#fbbf24', scale: 0.85, t: 0 });
    }

    // AFK Arena damage-taken energy gain
    const effDmg = dmg + absorbed * COMBAT_CFG.ENERGY_ON_DAMAGE_SHIELD_FACTOR;
    const rawGain = (effDmg / target.maxHp) * COMBAT_CFG.ENERGY_ON_DAMAGE_RATIO;
    const clampedGain = Math.max(COMBAT_CFG.ENERGY_ON_DAMAGE_MIN, Math.min(COMBAT_CFG.ENERGY_ON_DAMAGE_MAX, rawGain));
    const finalGain = target.side === 'enemy' ? clampedGain * COMBAT_CFG.ENERGY_ON_DAMAGE_ENEMY_SCALE : clampedGain;
    this.gainEnergy(target, finalGain);

    if (absorbed > 0 && dmg <= 0) {
      target.poseInfo = { frame: 0, kind: 'block', life: 0.28, duration: 0.28 };
      this.state.floats.push({ x: target.vx, y: target.vy - 68, text: `KHIÊN -${absorbed}`, color: '#7bf0d4', scale: 0.92, t: 0 });
    } else if (blocked) {
      target.poseInfo = { frame: 0, kind: 'block', life: 0.28, duration: 0.28 };
      target.hitFlash = 0.06;
      this.state.floats.push({ x: target.vx, y: target.vy - 68, text: `ĐỠ -${dmg}`, color: '#cbd5e1', scale: 0.95, t: 0 });
    } else {
      target.poseInfo = { frame: 4, kind: 'hurt', life: 0.22, duration: 0.22 };
      target.hitFlash = 0.08;
      if (crit || isUlt) {
        this.state.hitPause = Math.max(this.state.hitPause, crit ? 0.045 : 0.035);
        this.state.shake = Math.max(this.state.shake, crit ? 9 : 11);
      }
      const prefix = crit ? 'BẠO! ' : tag ? `${tag} ` : '';
      this.state.floats.push({
        x: target.vx,
        y: target.vy - 70,
        text: `${prefix}-${dmg}`,
        color: crit ? '#ffe066' : color,
        scale: crit || isUlt ? 1.2 : 1.0,
        t: 0,
      });
    }

    if (target.hp <= 0) {
      target.state = 'DEAD';
      target.bossTell = null;
      this.gainEnergy(attacker, COMBAT_CFG.ENERGY_ON_KILL);
      this.state.fallen.push({ unit: target, x: target.vx, y: target.vy, life: 1.0 });
    }
    return dmg;
  }

  syncButtons() {
    if (!this.state) return;
    if (this._skillBtns.size > 0) {
      for (const [uid, refs] of this._skillBtns.entries()) {
        const u = this.state.units.find((x) => x.id === uid);
        if (!u) continue;
        const alive = u.hp > 0;
        const ready = !this.state.over && this.state.introT <= 0 && alive && u.mp >= u.ultCost && !this.isStunned(u) && !this.isSilenced(u);
        refs.btn.disabled = !ready;
        refs.btn.classList.toggle('ready', ready);
        refs.btn.classList.toggle('dead', !alive);
        refs.sub.textContent = !alive
          ? 'Đã gục'
          : ready
            ? `Sẵn sàng! (${u.ultCost} Nộ)`
            : `Nộ: ${Math.min(u.ultCost, Math.round(u.mp))} / ${u.ultCost}`;
      }
      return;
    }
    // Legacy fallback if skillsEl was not supplied
    const h = this.state.units.find((u) => u.id === 'hero');
    const k = this.state.units.find((u) => u.id === 'kv');
    if (h && this.ui.btnHero) {
      const hReady = !this.state.over && this.state.introT <= 0 && h.hp > 0 && h.mp >= h.ultCost && !this.isStunned(h);
      this.ui.btnHero.disabled = !hReady;
      this.ui.btnHero.classList.toggle('ready', hReady);
      this.ui.heroSub.textContent = hReady ? 'Sẵn sàng!' : `Nộ: ${Math.round(h.mp)} / ${h.ultCost}`;
    }
    if (k && this.ui.btnKv) {
      const kReady = !this.state.over && this.state.introT <= 0 && k.hp > 0 && k.mp >= k.ultCost && !this.isStunned(k);
      this.ui.btnKv.disabled = !kReady;
      this.ui.btnKv.classList.toggle('ready', kReady);
      this.ui.kvSub.textContent = kReady ? 'Sẵn sàng!' : `Nộ: ${Math.round(k.mp)} / ${k.ultCost}`;
    }
  }

  /** Execute any canonical HeroSkillsData or CompanionsData ultimate skill faithfully */
  executeCanonicalSkill(u, skill, visual, powerMul = 1.0) {
    const foes = this.state.units.filter((x) => x.side !== u.side && x.hp > 0);
    const friends = this.state.units.filter((x) => x.side === u.side && x.hp > 0);
    const effects = skill?.effects || [];
    const targetType = skill?.targetType || 'nearest_enemy';

    // 1. Resolve target list
    let primaryTarget = null;
    let targets = [];

    if (targetType === 'all_allies') {
      targets = friends;
    } else if (targetType === 'lowest_hp_ally') {
      const sortedF = [...friends].sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp));
      targets = sortedF.slice(0, 2);
      primaryTarget = targets[0];
    } else if (targetType === 'hero_ally') {
      const hero = friends.find((a) => a.id === 'hero') || friends[0];
      targets = hero ? [hero] : [u];
      primaryTarget = targets[0];
    } else if (targetType === 'self') {
      targets = [u];
      primaryTarget = u;
    } else {
      // Enemy-targeted skills
      if (!foes.length) return;
      if (targetType === 'farthest_enemy') {
        primaryTarget = [...foes].sort((a, b) => chebyshev(u, b) - chebyshev(u, a))[0];
      } else if (targetType === 'lowest_hp_enemy') {
        primaryTarget = [...foes].sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0];
      } else {
        primaryTarget = this.pickTarget(u);
      }

      const areaEf = effects.find((e) => e.type === 'area_damage');
      const rowEf = effects.find((e) => e.type === 'row_damage');
      const pierceEf = effects.find((e) => e.type === 'piercing_projectiles');

      if (targetType === 'enemy_area' || areaEf) {
        const rad = Math.max(1, Math.ceil(((areaEf?.width || 3) - 1) / 2));
        targets = foes.filter((f) => chebyshev(primaryTarget, f) <= rad);
        if (!targets.length) targets = [primaryTarget];
      } else if (rowEf) {
        targets = foes.filter((f) => f.gy === primaryTarget.gy);
        if (targets.length < 2) targets = foes.slice(0, 3);
      } else if (pierceEf) {
        const cnt = pierceEf.count || 3;
        targets = [...foes].sort((a, b) => chebyshev(u, a) - chebyshev(u, b)).slice(0, cnt);
      } else {
        targets = [primaryTarget];
      }
    }

    const isFriendly = ['all_allies', 'lowest_hp_ally', 'hero_ally', 'self'].includes(targetType);
    const fxProfile = visual || SKILL_PROFILES.tran_phong_ult;
    if (!isFriendly && primaryTarget) this.addMeleeLunge(u, primaryTarget, true);
    this.spawnSkillFx(fxProfile, u, targets, u.id === 'hero' ? 1 : 0);

    // 2. Blink & Knockback positioning
    if (effects.some((e) => e.type === 'blink') && primaryTarget && !isFriendly) {
      const adj = [[primaryTarget.gx - 1, primaryTarget.gy], [primaryTarget.gx + 1, primaryTarget.gy], [primaryTarget.gx, primaryTarget.gy - 1], [primaryTarget.gx, primaryTarget.gy + 1]];
      const open = adj.find(([gx, gy]) => gx >= 0 && gx < GRID_COLS && gy >= 0 && gy < GRID_ROWS && !this.isCellOccupied(gx, gy, u.id));
      if (open) { u.gx = open[0]; u.gy = open[1]; }
    }

    // 3. Damage hits (supports multi_hit & execute)
    const dmgMul = Number(skill?.dmgMultiplier || 0) * powerMul;
    const multiEf = effects.find((e) => e.type === 'multi_hit');
    const hitsCount = multiEf ? Math.max(2, multiEf.hits || 2) : 1;
    const hasExecute = effects.some((e) => e.type === 'execute');
    let totalDealt = 0;
    let interruptedBoss = false;

    if (dmgMul > 0 && !isFriendly) {
      for (const t of targets) {
        for (let h = 0; h < hitsCount; h++) {
          if (t.hp <= 0) break;
          const execBonus = (hasExecute && (t.hp / t.maxHp) < 0.35) ? 1.45 : 1.0;
          const hit = this.computeHit(u, t, dmgMul * execBonus);
          totalDealt += this.applyDamage(u, t, hit.amount, {
            color: fxProfile.primary || '#ffd15c',
            tag: hit.em > 1 ? 'KHẮC HỆ' : (h === 0 ? 'TUYỆT KỸ' : ''),
            crit: hit.crit,
            blocked: hit.blocked,
            missed: hit.missed,
            isUlt: true,
          });
        }
      }
    }

    // 4. Apply all canonical effects
    const notes = [];
    const applyStatus = (dest, ef) => {
      if (!dest || dest.hp <= 0) return;
      const dur = ef.duration || 3.5;
      switch (ef.type) {
        case 'stun':
        case 'freeze': {
          dest.statusEffects.push({ type: ef.type, remaining: Math.max(0.8, dur) });
          if (dest.bossTell) {
            dest.bossTell = null;
            interruptedBoss = true;
            this.state.floats.push({ x: dest.vx, y: dest.vy - 102, text: 'NGẮT CHIÊU BOSS!', color: '#38bdf8', scale: 1.18, t: 0 });
          }
          notes.push(ef.type === 'freeze' ? 'Đóng băng' : 'Choáng');
          break;
        }
        case 'root':
        case 'silence':
        case 'charm':
        case 'taunt':
          dest.statusEffects.push({ type: ef.type, remaining: dur });
          if (ef.type === 'silence' && dest.bossTell) {
            dest.bossTell = null;
            interruptedBoss = true;
          }
          notes.push({ root: 'Trói chân', silence: 'Câm lặng', charm: 'Mê hoặc', taunt: 'Khiêu khích' }[ef.type]);
          break;
        case 'burn':
        case 'bleed':
        case 'poison':
        case 'internal_injury': {
          const stacks = ef.stacks || 1;
          const ratio = ef.ratio || (ef.type === 'poison' ? 0.16 * stacks : 0.20);
          dest.statusEffects.push({ type: ef.type, remaining: dur, dps: Math.max(8, Math.round(u.atk * ratio)) });
          notes.push({ burn: 'Thiêu đốt', bleed: 'Chảy máu', poison: 'Trúng độc', internal_injury: 'Nội thương' }[ef.type]);
          break;
        }
        case 'heal': {
          const healMul = u.side === 'ally' ? (this.state?.synergies?.bonuses?.healMul || 1) : 1;
          const healAmt = Math.round(u.atk * (ef.multiplier || 1.4) * powerMul * healMul);
          dest.hp = Math.min(dest.maxHp, dest.hp + healAmt);
          this.state.floats.push({ x: dest.vx, y: dest.vy - 56, text: `+${healAmt}`, color: '#6ee7b7', scale: 1.05, t: 0 });
          notes.push(`Hồi +${healAmt}`);
          break;
        }
        case 'heal_over_time': {
          const hps = Math.max(12, Math.round(u.atk * (ef.multiplier || 0.3) * powerMul));
          dest.statusEffects.push({ type: 'heal_over_time', remaining: dur, hps });
          notes.push('Hồi dần');
          break;
        }
        case 'shield': {
          const shMul = u.side === 'ally' ? (this.state?.synergies?.bonuses?.healMul || 1) : 1;
          const sh = Math.round(dest.maxHp * (ef.maxHpRatio || 0.16) * powerMul * shMul);
          dest.shield = Math.max(dest.shield, sh);
          this.state.floats.push({ x: dest.vx, y: dest.vy - 56, text: `KHIÊN +${sh}`, color: '#7bf0d4', scale: 0.98, t: 0 });
          notes.push('Hộ thuẫn');
          break;
        }
        case 'cleanse': {
          dest.statusEffects = dest.statusEffects.filter((s) => !DEBUFF_TYPES.has(s.type));
          this.state.floats.push({ x: dest.vx, y: dest.vy - 68, text: 'GIẢI KHỐNG CHẾ', color: '#a5f3fc', scale: 0.92, t: 0 });
          notes.push('Giải trạng thái');
          break;
        }
        case 'energy_restore': {
          const amt = ef.amount || 15;
          this.gainEnergy(dest, amt);
          this.state.floats.push({ x: dest.vx, y: dest.vy - 54, text: `+${amt} NỘ`, color: '#fde047', scale: 0.9, t: 0 });
          notes.push(`+${amt} Nộ`);
          break;
        }
        case 'knockback': {
          const dir = dest.side === 'enemy' ? 1 : -1;
          const nx = Math.max(0, Math.min(GRID_COLS - 1, dest.gx + dir));
          if (!this.isCellOccupied(nx, dest.gy, dest.id)) dest.gx = nx;
          if (dest.bossTell) { dest.bossTell = null; interruptedBoss = true; }
          notes.push('Đẩy lùi');
          break;
        }
        case 'attack_up':
        case 'attack_down':
        case 'physical_defense_down':
        case 'magical_defense_down':
        case 'dodge_up':
        case 'crit_up':
        case 'accuracy_down':
        case 'haste':
        case 'slow':
        case 'lifesteal_up':
        case 'melee_reflect':
          dest.statusEffects.push({ type: ef.type, remaining: dur });
          break;
        default:
          break;
      }
    };

    for (const ef of effects) {
      if (['area_damage', 'row_damage', 'multi_hit', 'piercing_projectiles', 'execute', 'blink'].includes(ef.type)) continue;
      if (ef.recipient === 'caster' || ef.type === 'taunt' || ef.type === 'melee_reflect') {
        applyStatus(u, ef);
      } else if (['shield', 'heal', 'heal_over_time', 'cleanse', 'energy_restore', 'attack_up', 'dodge_up', 'crit_up', 'haste', 'lifesteal_up'].includes(ef.type)) {
        const allyTargets = isFriendly ? targets : [u];
        allyTargets.forEach((a) => applyStatus(a, ef));
      } else {
        targets.forEach((t) => applyStatus(t, ef));
      }
    }

    // Ch.1 Boss tutorial safety: Hero ult always interrupts Hà Lập's telegraph on D01H19
    if (u.id === 'hero' && this.state.epId === 'D01H19') {
      foes.forEach((f) => {
        if (f.bossTell) {
          f.bossTell = null;
          interruptedBoss = true;
          this.state.floats.push({ x: f.vx, y: f.vy - 102, text: 'NGẮT CHIÊU BOSS!', color: '#38bdf8', scale: 1.18, t: 0 });
        }
      });
    }

    const skillTitle = (skill?.name || u.ultName || 'TUYỆT KỸ').toUpperCase();
    this.state.ultBanner = { name: skillTitle, actor: u.name, color: fxProfile.primary || '#f5b963', life: 1.05, duration: 1.05 };
    const uniqNotes = [...new Set(notes)].slice(0, 3).join(', ');
    if (interruptedBoss) {
      this.ui.logEl.textContent = `${u.name} tung ${skill?.name || u.ultName} ngắt chiêu Boss!${totalDealt ? ` (-${totalDealt})` : ''}`;
    } else if (totalDealt > 0) {
      this.ui.logEl.textContent = `${u.name} tung ${skill?.name || u.ultName} gây ${totalDealt} sát thương${uniqNotes ? ` · ${uniqNotes}` : ''}!`;
    } else {
      this.ui.logEl.textContent = `${u.name} vận công ${skill?.name || u.ultName}${uniqNotes ? ` (${uniqNotes})` : ''}!`;
    }
  }

  castUltimate(id) {
    if (!this.state || this.state.over || this.state.introT > 0) return;
    const u = this.state.units.find((x) => x.id === id);
    if (!u || u.hp <= 0 || u.mp < u.ultCost || this.isStunned(u) || this.isSilenced(u)) return;

    u.mp = Math.max(0, u.mp - u.ultCost);
    u.state = 'ULTIMATE';
    u.poseInfo = { frame: 3, kind: 'ult', life: 0.62, duration: 0.62 };
    u.attackCd = COMBAT_CFG.BASE_ATTACK_INTERVAL / u.attackSpeed;
    this.state.shake = Math.max(this.state.shake, 11);

    const foes = this.state.units.filter((x) => x.side !== u.side && x.hp > 0);
    if (!foes.length) return;

    if (u.id === 'hero' && u.ultSkill) {
      this.executeCanonicalSkill(u, u.ultSkill, u.ultVisual, u.ultMul || 1.0);
    } else if (u.id === 'kv') {
      u.shield = Math.round(u.maxHp * 0.22);
      this.spawnSkillFx(u.ultVisual || 'kha_van_ult', u, foes, 0);
      foes.forEach((e) => {
        const hit = this.computeHit(u, e, 1.55);
        this.applyDamage(u, e, hit.amount, {
          color: '#7bf0d4',
          tag: hit.em > 1 ? 'KHẮC HỆ' : 'KIẾM ẢNH',
          crit: hit.crit,
          blocked: hit.blocked,
          missed: hit.missed,
          isUlt: true,
        });
      });
      this.state.ultBanner = { name: 'KIẾM ẢNH NGŨ VIỆN', actor: u.name, color: '#7bf0d4', life: 1.05, duration: 1.05 };
      this.ui.logEl.textContent = 'Kha Vân quét Kiếm Ảnh Ngũ Viện toàn sân và dựng Hộ Thuẫn!';
    } else if (u.side === 'ally' && u.isCompanion && u.ultSkill) {
      this.executeCanonicalSkill(u, u.ultSkill, u.ultVisual, u.ultMul || 1.0);
    } else {
      // Enemy / Boss Ultimate
      const targets = u.isBoss ? foes : [this.pickTarget(u)].filter(Boolean);
      const fxKey = `${u.sprite}_ult`;
      this.addMeleeLunge(u, targets[0], true);
      this.spawnSkillFx(fxKey, u, targets, u.isBoss ? 2 : 0);
      targets.forEach((t) => {
        const hit = this.computeHit(u, t, u.ultMul || 1.55);
        if (!hit.missed && u.bleed) {
          t.statusEffects.push({ type: 'bleed', remaining: 3.0, dps: Math.round(u.atk * 0.22) });
        }
        this.applyDamage(u, t, hit.amount, {
          color: '#ff7066',
          tag: u.isBoss ? 'BOSS!' : 'CHIÊU!',
          crit: hit.crit,
          blocked: hit.blocked,
          missed: hit.missed,
          isUlt: true,
        });
      });
      if (u.isBoss) {
        this.state.ultBanner = { name: (u.ultName || 'HIỆU LỆNH THƯƠNG HỘI').toUpperCase(), actor: u.name, color: '#ff6b5c', life: 1.15, duration: 1.15 };
      }
      this.ui.logEl.textContent = `${u.name} tung tuyệt kỹ ${u.ultName || 'Công kích'}!`;
    }

    this.checkEnd();
    this.syncButtons();
  }

  checkEnd() {
    if (!this.state || this.state.over) return;
    const alliesAlive = this.state.units.some((u) => u.side === 'ally' && u.hp > 0);
    const enemiesAlive = this.state.units.some((u) => u.side === 'enemy' && u.hp > 0);
    if (!enemiesAlive) {
      this.state.over = true;
      this.state.won = true;
      this.ui.resultMsg.textContent = 'Chiến thắng! Địch đã bị đánh bật khỏi trận địa.';
      this.ui.resultEl.hidden = false;
      this.onVictory?.();
    } else if (!alliesAlive) {
      this.state.over = true;
      this.state.won = false;
      this.ui.resultMsg.textContent = 'Thất bại! Thử đổi vị trí trên bàn cờ 4×4 hoặc đổi Môn Phái rồi đấu lại.';
      this.ui.resultEl.hidden = false;
    }
  }

  update(dt) {
    const st = this.state;
    if (!st) return;
    if (st.introT > 0) {
      st.introT = Math.max(0, st.introT - dt);
      if (st.introT === 0) this.syncButtons();
      return;
    }

    if (st.hitPause > 0) {
      st.hitPause = Math.max(0, st.hitPause - dt);
      return;
    }

    const sdt = dt * this.speed;
    if (st.shake > 0) st.shake = Math.max(0, st.shake - dt * 28);
    if (st.ultBanner) {
      st.ultBanner.life -= dt;
      if (st.ultBanner.life <= 0) st.ultBanner = null;
    }

    // Visual interpolation, pose timers, lunges, status effects (DoT & HoT)
    for (const u of st.units) {
      const targetPos = projectCell({ x: u.gx, y: u.gy });
      const dx = targetPos.x - u.vx;
      const dy = targetPos.y - u.vy;
      const moving = Math.hypot(dx, dy) > 4;
      u.vx += dx * Math.min(1, sdt * 11);
      u.vy += dy * Math.min(1, sdt * 11);

      if (u.hitFlash > 0) u.hitFlash = Math.max(0, u.hitFlash - dt);
      if (u.poseInfo) {
        u.poseInfo.life -= sdt;
        if (u.poseInfo.life <= 0) u.poseInfo = null;
      }
      if (u.lunge) {
        u.lunge.life -= sdt;
        if (u.lunge.life <= 0) u.lunge = null;
      }

      if (u.hp > 0) {
        for (let i = u.statusEffects.length - 1; i >= 0; i--) {
          const ef = u.statusEffects[i];
          ef.remaining -= sdt;
          if ((ef.type === 'bleed' || ef.type === 'burn' || ef.type === 'poison' || ef.type === 'internal_injury') && ef.dps) {
            ef._acc = (ef._acc || 0) + sdt;
            if (ef._acc >= 1.0) {
              ef._acc -= 1.0;
              u.hp = Math.max(1, u.hp - ef.dps);
              const dotCol = { bleed: '#f87171', burn: '#fb923c', poison: '#a3e635', internal_injury: '#c084fc' }[ef.type];
              st.floats.push({ x: u.vx, y: u.vy - 56, text: `-${ef.dps}`, color: dotCol, scale: 0.85, t: 0 });
            }
          } else if (ef.type === 'heal_over_time' && ef.hps) {
            ef._acc = (ef._acc || 0) + sdt;
            if (ef._acc >= 1.0) {
              ef._acc -= 1.0;
              u.hp = Math.min(u.maxHp, u.hp + ef.hps);
              st.floats.push({ x: u.vx, y: u.vy - 56, text: `+${ef.hps}`, color: '#6ee7b7', scale: 0.85, t: 0 });
            }
          }
          if (ef.remaining <= 0) u.statusEffects.splice(i, 1);
        }

        if (this.isStunned(u)) u.state = 'STUNNED';
        else if (moving) u.state = 'MOVE';
        else if (!u.poseInfo) u.state = 'IDLE';
      }
    }

    st.skillEffects.forEach((e) => { e.life -= sdt; });
    st.skillEffects = st.skillEffects.filter((e) => e.life > 0);
    st.fallen.forEach((f) => { f.life -= dt * 0.9; });
    st.fallen = st.fallen.filter((f) => f.life > 0);
    st.floats.forEach((f) => { f.t += sdt; f.y -= sdt * 42; });
    st.floats = st.floats.filter((f) => f.t < 1);

    if (st.over) return;
    st.elapsed += sdt;
    const mins = String(Math.floor(st.elapsed / 60)).padStart(2, '0');
    const secs = String(Math.floor(st.elapsed % 60)).padStart(2, '0');
    this.ui.roundEl.textContent = `${mins}:${secs}`;

    const initiative = [...st.units].sort((a, b) => b.attackSpeed - a.attackSpeed || a.id.localeCompare(b.id));
    for (const u of initiative) {
      if (u.hp <= 0 || this.isStunned(u)) continue;

      if (u.isBoss && !u.bossTellUsed && u.hp / u.maxHp <= 0.55 && !u.bossTell) {
        u.bossTellUsed = true;
        u.bossTell = { name: u.ultName || 'HIỆU LỆNH THƯƠNG HỘI', remaining: 2.4, duration: 2.4 };
        this.ui.logEl.textContent = `Cảnh báo: ${u.name} đang tụ lực! Tung tuyệt kỹ Trần Phong để ngắt chiêu!`;
      }
      if (u.bossTell) {
        u.bossTell.remaining -= sdt;
        if (u.bossTell.remaining <= 0) {
          u.bossTell = null;
          u.mp = u.ultCost;
          this.castUltimate(u.id);
          if (st.over) return;
        }
        continue;
      }

      if (u.mp >= u.ultCost && !this.isSilenced(u)) {
        if (u.side === 'enemy' || this.autoUltimate) {
          this.castUltimate(u.id);
          if (st.over) return;
          continue;
        }
      }

      const target = this.pickTarget(u);
      if (!target) continue;

      const dist = chebyshev(u, target);
      if (dist > u.range) {
        if (!this.isRooted(u)) {
          u.state = 'MOVE';
          u.moveCredit += sdt * u.moveSpeed;
          if (u.moveCredit >= 1.0) {
            u.moveCredit -= 1.0;
            const step = this.nextStepToward(u, target);
            if (step) {
              u.gx = step.gx;
              u.gy = step.gy;
            }
          }
        }
      } else {
        const spdMul = this.hasStatus(u, 'haste') ? 1.25 : this.hasStatus(u, 'slow') ? 0.75 : 1.0;
        u.attackCd -= sdt * spdMul;
        if (u.attackCd <= 0) {
          u.attackCd = COMBAT_CFG.BASE_ATTACK_INTERVAL / u.attackSpeed;
          u.state = 'ATTACK';
          u.poseInfo = { frame: 2, kind: 'attack', life: 0.34, duration: 0.34 };
          this.addMeleeLunge(u, target, false);
          this.spawnSkillFx(u.basicVisual || `${u.sprite}_basic`, u, [target], 0);

          const basicMul = u.basicSkill?.dmgMultiplier || 1.0;
          const hit = this.computeHit(u, target, basicMul);
          if (!hit.missed) {
            this.gainEnergy(u, u.basicSkill?.energyGain || COMBAT_CFG.ENERGY_PER_HIT);
            const abChance = u.side === 'ally' ? (st.synergies?.bonuses?.armorBreakChance || 0) : 0;
            if (abChance > 0 && Math.random() < abChance) {
              target.statusEffects.push({ type: 'physical_defense_down', remaining: 3.0 });
              st.floats.push({ x: target.vx, y: target.vy - 86, text: 'PHÁ GIÁP!', color: '#fbbf24', scale: 0.9, t: 0 });
            }
          }
          const dealt = this.applyDamage(u, target, hit.amount, {
            color: u.side === 'ally' ? '#ffe082' : '#ff8a80',
            tag: hit.em > 1 ? 'Khắc hệ' : '',
            crit: hit.crit,
            blocked: hit.blocked,
            missed: hit.missed,
            isUlt: false,
          });
          if (!hit.missed) {
            this.ui.logEl.textContent = `${u.name} đánh ${target.name} (-${dealt}${hit.crit ? ' · Bạo kích' : hit.em > 1 ? ' · Khắc hệ' : ''}).`;
          }
          this.checkEnd();
          this.syncButtons();
          if (st.over) return;
        }
      }
    }
  }

  render(now) {
    const st = this.state;
    if (!st) return;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const tSec = now * 0.001;

    ctx.save();
    if (st.shake > 0) {
      ctx.translate((Math.random() - 0.5) * st.shake, (Math.random() - 0.5) * st.shake);
    }

    // 1. Dynamic 7-Region Battle Arena background
    const arenaImg = this._getArenaImg(st.stage.arenaKey);
    const fallbackArena = this._getArenaImg('r1');
    if (arenaImg && arenaImg.complete && arenaImg.naturalWidth > 0) {
      ctx.drawImage(arenaImg, 0, 0, w, h);
    } else if (fallbackArena && fallbackArena.complete && fallbackArena.naturalWidth > 0) {
      ctx.drawImage(fallbackArena, 0, 0, w, h);
    } else {
      ctx.fillStyle = '#221a13';
      ctx.fillRect(0, 0, w, h);
    }
    ctx.fillStyle = st.stage.tint;
    ctx.fillRect(0, 0, w, h);

    // 2. 8x4 Tactical Grid
    ctx.save();
    for (let gy = 0; gy < GRID_ROWS; gy++) {
      for (let gx = 0; gx < GRID_COLS; gx++) {
        const px = BOARD.x + gx * CELL_W;
        const py = BOARD.y + gy * CELL_H;
        const isHome = gx < HOME_COLS;
        ctx.fillStyle = isHome ? 'rgba(30, 91, 77, 0.14)' : 'rgba(168, 44, 36, 0.12)';
        ctx.fillRect(px + 2, py + 2, CELL_W - 4, CELL_H - 4);
        ctx.strokeStyle = isHome ? 'rgba(140, 236, 199, 0.24)' : 'rgba(255, 168, 158, 0.24)';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(px + 2, py + 2, CELL_W - 4, CELL_H - 4);
      }
    }
    ctx.strokeStyle = 'rgba(244, 201, 107, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(BOARD.x + HOME_COLS * CELL_W, BOARD.y);
    ctx.lineTo(BOARD.x + HOME_COLS * CELL_W, BOARD.y + BOARD.h);
    ctx.stroke();
    ctx.restore();

    // 3. Fallen corpses fading
    for (const f of st.fallen) {
      const sheet = this.sheets[f.unit.sprite];
      if (!sheet || !sheet.complete || !sheet.naturalWidth) continue;
      const sw = sheet.naturalWidth / 3;
      const sh = sheet.naturalHeight / 2;
      ctx.save();
      ctx.globalAlpha = Math.max(0, f.life * 0.85);
      ctx.translate(f.x, f.y);
      if (f.unit.side === 'enemy') ctx.scale(-1, 1);
      ctx.drawImage(sheet, 2 * sw, 1 * sh, sw, sh, -62, -88, 124, 124);
      ctx.restore();
    }

    // 4. Living units sorted by Y with FighterMotion animation
    const sorted = [...st.units].filter((u) => u.hp > 0).sort((a, b) => a.vy - b.vy);
    for (const u of sorted) {
      const dir = u.side === 'ally' ? 1 : -1;
      const frame = resolvePoseFrame(u.state, u.poseInfo, tSec, u.phase, false, u);
      const progress = u.poseInfo && u.poseInfo.duration > 0
        ? Math.min(1, Math.max(0, 1 - u.poseInfo.life / u.poseInfo.duration))
        : null;
      const kindOverride = u.poseInfo?.kind || (this.isStunned(u) ? 'stun' : null);
      const m = fighterMotion(frame, tSec, u.phase, false, progress, false, kindOverride);

      let lx = 0;
      let ly = 0;
      if (u.lunge && u.lunge.duration > 0) {
        const lp = Math.sin((1 - u.lunge.life / u.lunge.duration) * Math.PI);
        lx = u.lunge.dx * lp;
        ly = u.lunge.dy * lp;
      }

      const ux = u.vx + lx + m.x * dir;
      const uy = u.vy + ly + m.y;

      if (st.focusId === u.id) {
        ctx.save();
        ctx.strokeStyle = '#ff6b5c';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(ux, u.vy + 24, 46, 15, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (u.mp >= u.ultCost && this.vfxIcons.vfx_aura_ring.complete) {
        ctx.save();
        ctx.globalAlpha = 0.55 + Math.sin(tSec * 6) * 0.2;
        ctx.drawImage(this.vfxIcons.vfx_aura_ring, ux - 46, u.vy - 4, 92, 46);
        ctx.restore();
      }

      ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
      ctx.beginPath();
      ctx.ellipse(ux, u.vy + 26, 36, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      if (u.isCompanion && u.chibi) {
        const cim = this._getChibiImg(u.chibi);
        if (cim && cim.complete && cim.naturalWidth > 0) {
          const size = 104;
          ctx.save();
          ctx.translate(ux, uy);
          ctx.rotate(m.rotation * dir);
          ctx.scale(dir * m.scaleX, m.scaleY);
          if (u.hitFlash > 0) ctx.filter = 'brightness(2.05)';
          ctx.drawImage(cim, -size / 2, -size * 0.78, size, size);
          ctx.restore();
        }
      } else {
        const sheet = this.sheets[u.sprite];
        if (sheet && sheet.complete && sheet.naturalWidth > 0) {
          const sw = sheet.naturalWidth / 3;
          const sh = sheet.naturalHeight / 2;
          const sx = (frame % 3) * sw;
          const sy = Math.floor(frame / 3) * sh;
          const size = u.isBoss ? 138 : 122;

          ctx.save();
          ctx.translate(ux, uy);
          ctx.rotate(m.rotation * dir);
          ctx.scale(dir * m.scaleX, m.scaleY);
          if (u.hitFlash > 0) ctx.filter = 'brightness(2.05)';
          ctx.drawImage(sheet, sx, sy, sw, sh, -size / 2, -size * 0.72, size, size);
          ctx.restore();
        }
      }

      if (u.shield > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(123, 240, 212, 0.85)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(ux, uy - 24, 46, 0, Math.PI * 2);
        ctx.stroke();
        if (this.vfxIcons.vfx_shield.complete) {
          ctx.drawImage(this.vfxIcons.vfx_shield, ux + 28, uy - 78, 22, 22);
        }
        ctx.restore();
      }

      if (u.bossTell) {
        const pct = Math.max(0, 1 - u.bossTell.remaining / u.bossTell.duration);
        ctx.save();
        ctx.fillStyle = 'rgba(140, 20, 20, 0.9)';
        ctx.fillRect(ux - 58, uy - 122, 116, 18);
        ctx.fillStyle = '#ffcf54';
        ctx.fillRect(ux - 56, uy - 107, 112 * pct, 3);
        ctx.font = '800 10px Inter, system-ui, sans-serif';
        ctx.fillStyle = '#fff5cc';
        ctx.textAlign = 'center';
        ctx.fillText('TỤ LỰC · NGẮT NGAY!', ux, uy - 110);
        ctx.restore();
      }

      // HP + Element + Energy + Status icons
      const bw = 96;
      const bx = ux - bw / 2;
      const by = uy - 96;
      ctx.fillStyle = 'rgba(15, 11, 8, 0.86)';
      ctx.fillRect(bx - 2, by - 18, bw + 4, 32);
      ctx.font = '700 11px Inter, system-ui, sans-serif';
      ctx.fillStyle = ELEMENT_COLORS[u.element] || '#f9e3ad';
      ctx.textAlign = 'left';
      ctx.fillText(`[${u.element}]`, bx + 1, by - 6);
      ctx.fillStyle = u.side === 'ally' ? '#f9e3ad' : '#ffc9c2';
      ctx.textAlign = 'right';
      ctx.fillText(u.name.slice(0, 11), bx + bw - 1, by - 6);

      ctx.fillStyle = '#3b241d';
      ctx.fillRect(bx, by, bw, 6.5);
      ctx.fillStyle = u.side === 'ally' ? '#3ec48f' : '#e04f44';
      ctx.fillRect(bx, by, bw * (u.hp / u.maxHp), 6.5);
      if (u.shield > 0) {
        ctx.fillStyle = '#7bf0d4';
        ctx.fillRect(bx, by, bw * Math.min(1, u.shield / u.maxHp), 2.5);
      }

      ctx.fillStyle = '#24201c';
      ctx.fillRect(bx, by + 7.5, bw, 4);
      ctx.fillStyle = u.id === 'hero' ? '#38bdf8' : u.side === 'ally' ? '#f4c96b' : '#f97316';
      ctx.fillRect(bx, by + 7.5, bw * Math.min(1, u.mp / u.ultCost), 4);

      if (this.isStunned(u) && this.vfxIcons.vfx_stun.complete) {
        ctx.drawImage(this.vfxIcons.vfx_stun, ux - 13, by - 42, 26, 26);
      } else if (this.hasStatus(u, 'burn') && this.vfxIcons.vfx_burn.complete) {
        ctx.drawImage(this.vfxIcons.vfx_burn, bx - 22, by - 14, 18, 18);
      } else if (this.hasStatus(u, 'bleed') && this.vfxIcons.vfx_bleed.complete) {
        ctx.drawImage(this.vfxIcons.vfx_bleed, bx - 22, by - 14, 18, 18);
      }
    }

    // 5. SkillEffects.js rendering (authored canvas motifs + skill-fx7 art)
    for (const ef of st.skillEffects) {
      const t = Math.min(1, Math.max(0, 1 - ef.life / ef.duration));
      paintSkillEffect(ctx, ef, t, projectCell, false);
    }

    // 6. Floating combat numbers & callouts
    for (const fl of st.floats) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - fl.t);
      const fontSize = Math.round(18 * (fl.scale || 1));
      ctx.font = `900 ${fontSize}px Inter, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#140c08';
      ctx.lineWidth = 4;
      ctx.strokeText(fl.text, fl.x, fl.y);
      ctx.fillStyle = fl.color;
      ctx.fillText(fl.text, fl.x, fl.y);
      ctx.restore();
    }

    // 7. Ultimate skill banner strip
    if (st.ultBanner) {
      const p = 1 - st.ultBanner.life / st.ultBanner.duration;
      const alpha = p < 0.15 ? p / 0.15 : p > 0.78 ? (1 - p) / 0.22 : 1;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.fillStyle = 'rgba(14, 10, 8, 0.82)';
      ctx.fillRect(0, 56, w, 46);
      ctx.strokeStyle = st.ultBanner.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 56); ctx.lineTo(w, 56);
      ctx.moveTo(0, 102); ctx.lineTo(w, 102);
      ctx.stroke();
      ctx.font = '900 20px Inter, system-ui, sans-serif';
      ctx.fillStyle = st.ultBanner.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${st.ultBanner.actor} · ${st.ultBanner.name}`, w / 2, 79);
      ctx.restore();
    }

    // 8. KHAI CHIẾN intro banner
    if (st.introT > 0) {
      const alpha = Math.min(1, st.introT * 2.2);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(12, 8, 6, 0.76)';
      ctx.fillRect(0, h / 2 - 66, w, 132);
      ctx.strokeStyle = '#f4c96b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, h / 2 - 66); ctx.lineTo(w, h / 2 - 66);
      ctx.moveTo(0, h / 2 + 66); ctx.lineTo(w, h / 2 + 66);
      ctx.stroke();
      ctx.font = '900 42px Inter, system-ui, sans-serif';
      ctx.fillStyle = '#ffe59c';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('KHAI CHIẾN', w / 2, h / 2 - 14);
      ctx.font = '700 19px Inter, system-ui, sans-serif';
      ctx.fillStyle = '#f6d8be';
      ctx.fillText(`${st.stage.label} · ${st.pack.title}`, w / 2, h / 2 + 30);
      ctx.restore();
    }

    ctx.restore();
  }
}
