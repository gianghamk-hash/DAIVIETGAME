// Authentic Combat Adapter (v2.9.0) — runs 100% of game gốc's real
// CombatEngine, GridSystem, Hero, Companion, NPC_KITS7, and BattleRenderer
// inside DAIVIETGAME's clean dark-wuxia battle overlay.

import { CONFIG } from '../config.js';
import { CombatEngine } from '../combat/CombatEngine.js';
import { GridSystem } from '../combat/GridSystem.js';
import { BattleRenderer } from '../ui/BattleRenderer.js';
import { Hero } from '../entities/Hero.js';
import { Companion } from '../entities/Companion.js';
import { COMPANIONS_BY_ID } from '../data/CompanionsData.js';
import { DAI_VIET_CAST_BY_ID } from '../data/DaiVietCast.js';
import { STORY_ACTORS7 } from '../data/StoryActors7.js';
import { NPCS_BY_ID, applyStoryIdentity } from '../data/NPCData.js';
import { DAI_VIET_BY_ID } from '../data/DaiVietStoryData.js';
import { chapterArena } from '../data/PresentationData.js';
import { HERO_MMA_UNTRAINED_SKILL } from '../data/HeroSkillsData.js';
import { companionStarMultiplier } from '../data/rpgSystems.js';

export const GRID_COLS = CONFIG.GRID.COLS; // 8
export const GRID_ROWS = CONFIG.GRID.ROWS; // 4
export const HOME_COLS = 4;

const REGION_CHAPTER_FALLBACK = {
  ch1: 1,
  ch2: 2,
  ch6: 6,
  ch10: 10,
  ch15: 15,
  ch20: 20,
  ch23: 23,
  ch28: 28,
};

// Map DAIVIETGAME enemy sprite keys -> game gốc NPC / StoryActor / Companion IDs
const ENEMY_IDENTITY_MAP = {
  ha_lap: { actorId: 'ha_lap', template: 'companion_02' },
  van_loi: { actorId: 'tay_sai', template: 'companion_03' },
  son_tac: { actorId: 'son_tac', template: 'companion_05' },
  hac_anh: { actorId: 'hac_anh', template: 'companion_04' },
  ngu_vien: { actorId: 'doc_le', template: 'companion_06' },
  doc_le: { actorId: 'doc_le', template: 'companion_06' },
  tran_phong: { actorId: 'tran_phong', template: 'companion_01' },
  kha_van: { actorId: 'kha_van', template: 'companion_01' },
};

function parseChapterNumber(epId, regionId) {
  if (typeof epId === 'string') {
    const m = epId.match(/^D(\d{2})H/i);
    if (m) return Math.max(1, Math.min(28, Number(m[1])));
  }
  if (regionId && REGION_CHAPTER_FALLBACK[regionId]) {
    return REGION_CHAPTER_FALLBACK[regionId];
  }
  return 1;
}

function hashSeed(str) {
  let h = 2166136261 >>> 0;
  const s = String(str || 'daiviet');
  for (let i = 0; i < s.length; i += 1) {
    h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  }
  return (h >>> 0) || 20261105;
}

function clampCell(cell, team) {
  const minX = team === 'home' ? 0 : HOME_COLS;
  const maxX = team === 'home' ? HOME_COLS - 1 : GRID_COLS - 1;
  const x = Math.max(minX, Math.min(maxX, Math.round(Number(cell?.x ?? minX))));
  const y = Math.max(0, Math.min(GRID_ROWS - 1, Math.round(Number(cell?.y ?? 1))));
  return { x, y };
}

function placeSafely(grid, unit, preferredCell, team) {
  const pref = clampCell(preferredCell, team);
  if (!grid.at(pref)) {
    grid.place(unit, pref);
    return pref;
  }
  const minX = team === 'home' ? 0 : HOME_COLS;
  const maxX = team === 'home' ? HOME_COLS - 1 : GRID_COLS - 1;
  // Prefer cells closest to the requested slot
  const candidates = [];
  for (let x = minX; x <= maxX; x += 1) {
    for (let y = 0; y < GRID_ROWS; y += 1) {
      candidates.push({ x, y, d: Math.abs(x - pref.x) + Math.abs(y - pref.y) });
    }
  }
  candidates.sort((a, b) => a.d - b.d);
  for (const c of candidates) {
    if (!grid.at(c)) {
      grid.place(unit, { x: c.x, y: c.y });
      return { x: c.x, y: c.y };
    }
  }
  return null;
}

function applyProgressionToHero(hero, prog) {
  if (!prog || !hero?.stats) return;
  const addHp = Number(prog.gearHp || 0) + Number(prog.skillHp || 0);
  const addAtk = Number(prog.gearAtk || 0) + Number(prog.skillAtk || 0);
  const addDef = Number(prog.gearDef || 0);
  const addCrit = Number(prog.gearCrit || 0) + Number(prog.skillCrit || 0);
  const addDodge = Number(prog.gearDodge || 0);
  const ultBonus = Number(prog.skillUlt || 0);

  if (addHp > 0) {
    hero.stats.maxHp = Math.round(hero.stats.maxHp + addHp * 3);
    hero.stats.hp = hero.stats.maxHp;
  }
  if (addAtk > 0) {
    hero.stats.physicalAtk = Math.round(hero.stats.physicalAtk + addAtk * 1.4);
    hero.stats.magicalAtk = Math.round(hero.stats.magicalAtk + addAtk * 1.4);
  }
  if (addDef > 0) {
    hero.stats.physicalDef = Math.round(hero.stats.physicalDef + addDef);
    hero.stats.magicalDef = Math.round(hero.stats.magicalDef + addDef);
  }
  if (addCrit > 0) {
    hero.stats.critRate = Math.min(0.65, (hero.stats.critRate || 0.08) + addCrit);
  }
  if (addDodge > 0) {
    hero.stats.dodgeRate = Math.min(0.45, (hero.stats.dodgeRate || 0.05) + addDodge);
  }
  if (ultBonus > 0 && hero.skills?.ultimate?.dmgMultiplier) {
    hero.skills.ultimate.dmgMultiplier = Number(
      (hero.skills.ultimate.dmgMultiplier * (1 + ultBonus)).toFixed(3)
    );
  }
}

function applyExtraFormationBonuses(homeUnits, synergies) {
  const b = synergies?.bonuses;
  if (!b) return;
  // CombatEngine natively applies canonical SynergiesData (4 Kích Duyên) + sectBonuses.
  // Only apply DAIVIETGAME v2.8.0's extra formation bonuses (Trận Pháp / Ngũ Viện Hợp Nhất) cleanly.
  const hasFormation = (synergies.active || []).some((s) => s.kind !== 'Kích Duyên');
  if (!hasFormation) return;

  for (const u of homeUnits) {
    if (!u?.stats) continue;
    if (b.hpMul > 1) {
      u.stats.maxHp = Math.round(u.stats.maxHp * b.hpMul);
      u.stats.hp = u.stats.maxHp;
    }
    if (b.atkMul > 1) {
      u.stats.physicalAtk = Math.round(u.stats.physicalAtk * b.atkMul);
      u.stats.magicalAtk = Math.round(u.stats.magicalAtk * b.atkMul);
    }
    if (b.defMul > 1) {
      u.stats.physicalDef = Math.round(u.stats.physicalDef * b.defMul);
      u.stats.magicalDef = Math.round(u.stats.magicalDef * b.defMul);
    }
    if (b.critBonus > 0) u.stats.critRate = Math.min(0.7, (u.stats.critRate || 0.08) + b.critBonus);
    if (b.dodgeBonus > 0) u.stats.dodgeRate = Math.min(0.45, (u.stats.dodgeRate || 0.05) + b.dodgeBonus);
    if (b.speedMul > 1) u.stats.attackSpeed = Number(((u.stats.attackSpeed || 1) * b.speedMul).toFixed(3));
    if (b.healMul > 1) u.healMultiplier = (u.healMultiplier ?? 1) * b.healMul;
  }
}

function buildAuthenticHero(level, sectId, epId, prog) {
  const chapter = parseChapterNumber(epId, null);
  const validSect = ['ThieuLam', 'VoDang', 'CaiBang', 'NgaMi', 'DuongMon'].includes(sectId)
    ? sectId
    : 'CaiBang';
  const untrainedCh1 = chapter === 1 && level <= 2 && !prog?.hasManualSect;

  const hero = new Hero(untrainedCh1 ? null : validSect, {
    id: 'hero',
    name: 'Trần Phong',
    team: 'home',
    level: Math.max(1, Number(level) || 1),
  });
  hero.name = 'Trần Phong';
  hero.canon = 'dai-viet';
  hero.storyActorId = 'tran_phong';
  hero.characterId = 'tran_phong';

  if (untrainedCh1) {
    hero.passive = null;
    hero.stats.attackRange = 1;
    hero.skills.autoAttack = {
      id: 'untrained_attack',
      icon: 'assets/images/skills7/untrained_attack.webp',
      description: 'Quyền cước MMA cơ bản gây 100% ngoại công lên địch gần nhất; nhận 15 nộ.',
      name: 'Quyền Cước MMA',
      type: 'physical',
      targetType: 'nearest_enemy',
      dmgMultiplier: 1,
      energyGain: 15,
      effects: [],
    };
    hero.skills.ultimate = {
      ...HERO_MMA_UNTRAINED_SKILL,
      effects: HERO_MMA_UNTRAINED_SKILL.effects.map((e) => ({ ...e })),
    };
  }

  applyProgressionToHero(hero, prog);
  return hero;
}

function buildAuthenticKhaVan(level) {
  // Exact 1:1 construction from game gốc Campaign.js + NPCKits7.kha_van
  const templateId = STORY_ACTORS7.kha_van?.template ?? 'companion_01';
  const kv = new Companion(templateId, {
    id: 'kv',
    team: 'home',
    level: Math.max(1, Number(level) || 1),
  });
  const person = DAI_VIET_CAST_BY_ID.kha_van;
  if (person) {
    applyStoryIdentity(kv, {
      ...person,
      actorId: person.id,
      id: person.assetId ?? person.id,
    });
  } else if (NPCS_BY_ID.kha_van) {
    applyStoryIdentity(kv, NPCS_BY_ID.kha_van);
  }
  kv.name = 'Kha Vân (hỗ trợ)';
  kv.canon = 'dai-viet';
  kv.storyActorId = 'kha_van';
  kv.characterId = 'kha_van';
  return kv;
}

function buildAuthenticCompanion(member, level) {
  const compId = COMPANIONS_BY_ID[member.id] ? member.id : 'companion_01';
  const unit = new Companion(compId, {
    id: member.id,
    team: 'home',
    level: Math.max(1, Number(level) || 1),
  });
  unit.canon = 'dai-viet';

  // Apply DAIVIETGAME v2.8.0 Star-Up progression (1–5 Sao)
  const stars = Math.max(1, Number(member.stars || 1));
  if (stars > 1) {
    const { statMul, ultMul } = companionStarMultiplier(stars);
    unit.stars = stars;
    unit.stats.maxHp = Math.round(unit.stats.maxHp * statMul);
    unit.stats.hp = unit.stats.maxHp;
    unit.stats.physicalAtk = Math.round(unit.stats.physicalAtk * statMul);
    unit.stats.magicalAtk = Math.round(unit.stats.magicalAtk * statMul);
    unit.stats.physicalDef = Math.round(unit.stats.physicalDef * statMul);
    unit.stats.magicalDef = Math.round(unit.stats.magicalDef * statMul);
    if (unit.skills?.ultimate?.dmgMultiplier) {
      unit.skills.ultimate.dmgMultiplier = Number(
        (unit.skills.ultimate.dmgMultiplier * ultMul).toFixed(3)
      );
    }
  }
  return unit;
}

function buildAuthenticEnemy(e, index, level, chapter, isWeeklyBoss, isMazeBattle) {
  const mapped = ENEMY_IDENTITY_MAP[e.sprite] || { actorId: 'tay_sai', template: 'companion_03' };
  const templateId = COMPANIONS_BY_ID[e.templateId]
    ? e.templateId
    : mapped.template;
  const enemyLevel = Math.max(1, Math.round(level + (chapter > 2 ? 0 : 0)));
  const unit = new Companion(templateId, {
    id: `enemy_${index}`,
    team: 'enemy',
    level: enemyLevel,
  });

  const actor =
    DAI_VIET_CAST_BY_ID[mapped.actorId] ||
    NPCS_BY_ID[mapped.actorId] ||
    STORY_ACTORS7[mapped.actorId] ||
    null;

  if (actor) {
    applyStoryIdentity(unit, {
      ...actor,
      actorId: actor.id ?? mapped.actorId,
      id: actor.assetId ?? actor.id ?? mapped.actorId,
    });
  }

  unit.canon = 'dai-viet';
  unit.storyActorId = mapped.actorId;
  unit.name = e.name || unit.name;
  unit.isBoss = Boolean(e.isBoss || isWeeklyBoss && index === 0);

  // Calibrate enemy scale to keep Ch.1–28, Weekly Boss & Maze balanced with Hero+KhaVan+Companions
  const bossMul = unit.isBoss ? (isWeeklyBoss ? 2.1 : 1.45) : 0.85;
  const mazeMul = isMazeBattle ? 1.15 : 1.0;
  const scale = bossMul * mazeMul;
  unit.stats.maxHp = Math.max(120, Math.round(unit.stats.maxHp * scale));
  unit.stats.hp = unit.stats.maxHp;
  unit.stats.physicalAtk = Math.max(14, Math.round(unit.stats.physicalAtk * (unit.isBoss ? 1.12 : 0.88) * mazeMul));
  unit.stats.magicalAtk = Math.max(14, Math.round(unit.stats.magicalAtk * (unit.isBoss ? 1.12 : 0.88) * mazeMul));

  return unit;
}

export class BattleEngine {
  constructor(canvas, _fallbackImg, audio, ui) {
    this.canvas = canvas;
    this.audio = audio;
    this.ui = ui || {};
    this.renderer = new BattleRenderer(canvas);

    this.combat = null;
    this.grid = null;
    this.state = null;
    this.onVictory = null;
    this.speed = 1;
    this.autoUlt = true;
    this.skillBtnMap = new Map();
    this._acc = 0;
    this._lastDt = 0;
    this._uiTimer = 0;
    this._boundResize = () => {
      if (this.combat && this.renderer) this.renderer.resize();
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', this._boundResize);
    }
  }

  start(pack, heroLevel = 1, formation = null, epId = null, onVictory = null, squadExtra = null) {
    this.stop();
    this.onVictory = onVictory;
    this._acc = 0;
    this._lastDt = 0;
    this._uiTimer = 0;

    const lv = Math.max(1, Number(heroLevel) || 1);
    const chapter = parseChapterNumber(epId, squadExtra?.regionId);
    const quest = epId ? DAI_VIET_BY_ID[epId] : null;
    const prog = squadExtra?.prog || null;
    const sectId = prog?.sect || 'CaiBang';

    const grid = new GridSystem();
    const units = [];

    // 1. Trần Phong (real Hero from game gốc)
    const hero = buildAuthenticHero(lv, sectId, epId, prog);
    const heroCell = formation?.hero || { x: 2, y: 1 };
    placeSafely(grid, hero, heroCell, 'home');
    units.push(hero);

    // 2. Kha Vân (hỗ trợ) — exact 1:1 NPC_KITS7.kha_van from game gốc
    const kv = buildAuthenticKhaVan(lv);
    const kvCell = formation?.kv || { x: 1, y: 2 };
    placeSafely(grid, kv, kvCell, 'home');
    units.push(kv);

    // 3. Up to 4 recruited companions (real Companion from game gốc + v2.8.0 Star-Up)
    const extraMembers = Array.isArray(squadExtra?.members) ? squadExtra.members.slice(0, 4) : [];
    const defaultSlots = [
      { x: 2, y: 2 },
      { x: 1, y: 1 },
      { x: 0, y: 1 },
      { x: 0, y: 2 },
    ];
    extraMembers.forEach((m, idx) => {
      const comp = buildAuthenticCompanion(m, lv);
      placeSafely(grid, comp, m.cell || defaultSlots[idx], 'home');
      units.push(comp);
    });

    // Apply v2.8.0 extra Trận Pháp bonuses on home team
    const homeUnits = units.filter((u) => u.team === 'home');
    applyExtraFormationBonuses(homeUnits, squadExtra?.synergies);

    // 4. Enemies (real Companion + applyStoryIdentity from game gốc)
    const rawEnemies = Array.isArray(pack?.enemies) && pack.enemies.length
      ? pack.enemies
      : [{ name: 'Địch thủ', sprite: 'van_loi', hp: 200, atk: 24, x: 2, y: 1 }];

    rawEnemies.forEach((e, idx) => {
      const enemy = buildAuthenticEnemy(
        e,
        idx,
        lv,
        chapter,
        Boolean(squadExtra?.isWeeklyBoss),
        Boolean(squadExtra?.isMazeBattle)
      );
      // pack.enemies x is 0..3 relative to enemy side (4..7 on 8x4 grid)
      const ex = typeof e.x === 'number' ? (e.x >= HOME_COLS ? e.x : HOME_COLS + e.x) : HOME_COLS + (idx % 3);
      const ey = typeof e.y === 'number' ? e.y : idx % GRID_ROWS;
      placeSafely(grid, enemy, { x: ex, y: ey }, 'enemy');
      units.push(enemy);
    });

    const isBossFight = units.some((u) => u.team === 'enemy' && u.isBoss);
    const combat = new CombatEngine({
      units,
      grid,
      seed: hashSeed(`${epId || 'battle'}:${lv}:${pack?.title || ''}`),
      maxDuration: isBossFight ? 240 : 150,
      enemyLimit: 8,
      enemyStatMultiplier: 1,
      onEvent: (ev) => this._handleCombatEvent(ev),
    });

    combat.encounterName = pack?.title || quest?.title || `Chương ${chapter}`;
    combat.autoUltimate = this.autoUlt;
    combat.scene = chapterArena(chapter);

    this.grid = grid;
    this.combat = combat;
    this.state = {
      over: false,
      won: false,
      chapter,
      epId,
      title: combat.encounterName,
    };

    if (this.ui.resultEl) this.ui.resultEl.hidden = true;
    this._buildSkillBar(homeUnits);

    // Resize renderer & attach live combat instance
    this.renderer.resize();
    this.renderer.setBattle(combat);
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        if (this.combat === combat && this.renderer) this.renderer.resize();
      });
    }

    combat.start();
    this._setLog(`Khai chiến! ${combat.encounterName} · Đội hình ${homeUnits.length} người`);
    this.syncButtons();
  }

  _buildSkillBar(homeUnits) {
    this.skillBtnMap.clear();
    const container = this.ui.skillsEl;
    if (!container) return;

    container.replaceChildren();
    container.classList.toggle('compact-6', homeUnits.length > 2);

    for (const u of homeUnits) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'skill-btn';
      btn.dataset.unitId = u.id;
      const ultName = u.skills?.ultimate?.name || 'Tuyệt Kỹ';
      const titleSpan = document.createElement('span');
      titleSpan.className = 'skill-title';
      titleSpan.textContent = `${u.name.replace(' (hỗ trợ)', '')} · ${ultName}`;
      const subSpan = document.createElement('span');
      subSpan.className = 'skill-sub';
      subSpan.textContent = `Nộ 0/${u.stats?.maxEnergy || 100}`;
      btn.append(titleSpan, subSpan);
      btn.addEventListener('click', () => this.castUltimate(u.id));
      container.appendChild(btn);
      this.skillBtnMap.set(u.id, { btn, sub: subSpan, unit: u });
    }
  }

  _setLog(text) {
    if (this.ui.logEl && text) {
      this.ui.logEl.textContent = text;
    }
  }

  _handleCombatEvent(ev) {
    if (!ev) return;
    if (this.renderer) {
      try {
        this.renderer.event(ev);
      } catch {
        // Keep combat loop resilient even in headless test environments
      }
    }

    if (ev.type === 'ultimate' || (ev.type === 'skill:cast' && ev.ultimate)) {
      const actor = this.combat?.units?.find((u) => u.id === (ev.actorId ?? ev.unitId));
      const skillName = ev.skillName || ev.skill?.name || actor?.skills?.ultimate?.name || 'Tuyệt Kỹ';
      if (actor) this._setLog(`${actor.name} thi triển [${skillName}]!`);
    } else if (ev.type === 'bond:combo') {
      this._setLog(`Hợp Kích: ${ev.name || 'Liên Thủ'}!`);
    } else if (ev.type === 'synergy') {
      if (ev.name) this._setLog(`Kích Duyên: ${ev.name}`);
    } else if (ev.type === 'boss:wave') {
      this._setLog(`Đợt viện binh địch xuất hiện!`);
    } else if (ev.type === 'death') {
      const dead = this.combat?.units?.find((u) => u.id === (ev.unitId ?? ev.targetId));
      if (dead) this._setLog(`${dead.name} đã bị hạ gục!`);
    } else if (ev.type === 'result') {
      this._finishBattle(ev.winner === 'home', ev.reason);
    }
  }

  _finishBattle(won, reason) {
    if (!this.state || this.state.over) return;
    this.state.over = true;
    this.state.won = Boolean(won);

    const msg = won
      ? 'Chiến thắng! Đội hình đã hạ gục toàn bộ đối thủ.'
      : reason === 'timeout'
        ? 'Hết giờ giao đấu. Hãy nâng cấp trang bị hoặc sắp xếp lại trận hình.'
        : 'Thất bại! Hãy cường hóa đồng hành hoặc đổi đội hình rồi thử lại.';

    this._setLog(msg);
    if (this.ui.resultMsg) this.ui.resultMsg.textContent = msg;
    if (this.ui.resultEl) this.ui.resultEl.hidden = false;
    if (won && typeof this.onVictory === 'function') {
      try {
        this.onVictory();
      } catch {
        // Ignore callback error
      }
    }
  }

  stop() {
    if (this.combat && !this.combat.finished) {
      try {
        this.combat.abort();
      } catch {
        // Ignore abort errors
      }
    }
    this.combat = null;
    this.grid = null;
    this.state = null;
    this._acc = 0;
  }

  toggleSpeed() {
    this.speed = this.speed === 1 ? 2 : this.speed === 2 ? 3 : 1;
    return this.speed;
  }

  toggleAutoUltimate() {
    this.autoUlt = !this.autoUlt;
    if (this.combat) this.combat.autoUltimate = this.autoUlt;
    return this.autoUlt;
  }

  castUltimate(id) {
    if (!this.combat || this.combat.finished) return false;
    return Boolean(this.combat.orderUltimate(id));
  }

  syncButtons() {
    if (!this.combat) return;
    if (this.ui.roundEl) {
      const sec = Math.floor(this.combat.elapsed || 0);
      const aliveHome = this.combat.units.filter((u) => u.team === 'home' && u.alive).length;
      const aliveEnemy = this.combat.units.filter((u) => u.team === 'enemy' && u.alive).length;
      this.ui.roundEl.textContent = `${sec}s · Ta ${aliveHome} vs Địch ${aliveEnemy}`;
    }

    for (const [id, entry] of this.skillBtnMap.entries()) {
      const u = entry.unit;
      const alive = Boolean(u?.alive);
      const energy = Math.floor(u?.stats?.energy || 0);
      const maxE = u?.stats?.maxEnergy || 100;
      const ready = alive && Boolean(this.combat.readySkillFor(u));
      entry.btn.disabled = !ready;
      entry.btn.classList.toggle('ready', ready);
      entry.btn.classList.toggle('ko', !alive);
      entry.sub.textContent = alive ? (ready ? 'SẴN SÀNG!' : `Nộ ${energy}/${maxE}`) : 'Đã ngã';
    }
  }

  update(dt) {
    if (!this.combat || this.state?.over) return;
    const raw = Math.min(CONFIG.TIME.MAX_FRAME_DELTA, Math.max(0, Number(dt) || 0));
    const scaled = raw * this.speed;
    this._lastDt = scaled;
    this._acc += scaled;

    const step = CONFIG.TIME.FIXED_STEP;
    let steps = 0;
    while (this._acc >= step && steps < CONFIG.TIME.MAX_STEPS_PER_FRAME && !this.combat.finished) {
      this.combat.update(step);
      this._acc -= step;
      steps += 1;
    }

    if (this.combat.finished && !this.state.over) {
      this._finishBattle(this.combat.winner === 'home', this.combat.resultReason);
    }

    this._uiTimer += raw;
    if (this._uiTimer >= 0.1) {
      this._uiTimer = 0;
      this.syncButtons();
    }
  }

  render(_now) {
    if (!this.combat || !this.renderer) return;
    this.renderer.render(this._lastDt || 0.016);
    this._lastDt = 0;
  }
}
