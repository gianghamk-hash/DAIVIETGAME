import { getOwnerSignatureStats } from '../data/rpgSystems.js';
// Authentic Combat Adapter (v2.9.1) — runs 100% of game gốc's real
// CombatEngine, GridSystem, Hero, Companion, NPC_KITS7, and BattleRenderer
// on the unified Master Dai Viet Arena with full-screen AFK Arena party HUD.

import { CONFIG } from '../config.js';
import { CombatEngine } from '../combat/CombatEngine.js';
import { bossSequence, strengthenEnemy, bossSkin } from '../combat/BattleRules6.js';
import { bossGuide } from '../combat/BossDirector.js';
import { modeEnemyMultiplier } from '../combat/EnemyDifficulty.js';
import { GridSystem } from '../combat/GridSystem.js';
import { BattleRenderer } from '../ui/BattleRenderer.js';
import { resolveHeroAppearance } from './EpisodeMapDirector.js';
import { Hero } from '../entities/Hero.js';
import { Companion } from '../entities/Companion.js';
import { COMPANIONS_BY_ID } from '../data/CompanionsData.js';
import { DAI_VIET_CAST_BY_ID } from '../data/DaiVietCast.js';
import { STORY_ACTORS7 } from '../data/StoryActors7.js';
import { NPCS_BY_ID, applyStoryIdentity } from '../data/NPCData.js';
import { DAI_VIET_BY_ID } from '../data/DaiVietStoryData.js';
import { HERO_MMA_UNTRAINED_SKILL } from '../data/HeroSkillsData.js';
import { SKILLS_BY_ID } from '../data/SkillTreeData.js';
import { companionStarMultiplier } from '../data/rpgSystems.js';
import { applyAffinityMilestones } from '../data/AffinityMilestones.js';
import { getKarmaTier, getKarmaStartEnergy } from '../data/KarmaTiersData.js';
import { pickCombatCallout } from './directors/CompanionSoulDirector.js';

export const GRID_COLS = CONFIG.GRID.COLS; // 8
export const GRID_ROWS = CONFIG.GRID.ROWS; // 4
export const HOME_COLS = 4;

// Unified handcrafted Dai Viet Martial Arena used for every battle
const MASTER_ARENA_URL = new URL(
  '../../assets/images/arenas/arena_master_daiviet.webp',
  import.meta.url
).href;

const REGION_CHAPTER_FALLBACK = {
  ch1: 1,
  ch2: 2,
  ch6: 6,
  ch8: 8,
  ch10: 10,
  ch15: 15,
  ch20: 20,
  ch23: 23,
  ch28: 28,
  inn: 1,
  arena: 1,
  forge: 1,
  bamboo: 1,
  east_pass: 2,
  free_roam: 1,
  region2: 3,
  region2_hall: 4,
  region2_mountain: 4,
  region3: 7,
  region3_vault: 6,
  region3_prison: 6,
  region3_dock: 7,
  region4: 11,
  region4_haivan: 11,
  region4_bacgiang: 12,
  region5: 15,
  region5_refuge: 16,
  region5_supply: 17,
  region6: 19,
  region6_command: 20,
  region7: 23,
  region7_dawn: 25,
};

// Map ALL 9 DAIVIETGAME enemy sprites -> balanced game gốc faction/boss templates
// Non-boss troops use balanced Bruiser/SubTank/Tank bases + strengthenEnemy() for mixed archetypes
const ENEMY_IDENTITY_MAP = {
  ha_lap: { actorId: 'ha_lap', template: 'companion_01', fighterId: 'ha_lap', factionId: 'van_loi' },
  van_loi: { actorId: 'tay_sai', template: 'companion_01', factionId: 'van_loi' },
  son_tac: { actorId: 'tay_sai', template: 'companion_01', factionId: 'son_tac' },
  hac_anh: { actorId: 'tay_sai', template: 'companion_01', factionId: 'hac_anh' },
  ngu_vien: { actorId: 'tay_sai', template: 'companion_02', factionId: 'ngu_vien' },
  thiet_ky: { actorId: 'tay_sai', template: 'companion_05', factionId: 'bac_trieu' },
  cao_le: { actorId: 'doc_le', template: 'companion_05', fighterId: 'cao_le', factionId: 'bac_trieu' },
  huyet_sat_linh: { actorId: 'tay_sai', template: 'companion_01', factionId: 'huyet_sat' },
  huyet_sat_ton_gia: { actorId: 'huyet_sat', template: 'companion_01', fighterId: 'huyet_sat', factionId: 'huyet_sat' },
  doc_le: { actorId: 'doc_le', template: 'companion_02', fighterId: 'doc_le', factionId: 'bac_trieu' },
  tran_phong: { actorId: 'tay_sai', template: 'companion_01', factionId: 'van_loi' },
  kha_van: { actorId: 'kha_van', template: 'companion_01', fighterId: 'kha_van' },
};

export function parseChapterNumber(epId, regionId) {
  if (typeof epId === 'string') {
    if (/^D21BH/i.test(epId)) return 21.5;
    const m = epId.match(/^D(\d{2})[A-Z]?H/i);
    if (m) return Math.max(1, Math.min(28, Number(m[1])));
    if (epId.includes('wb_trinh_nghiem')) return 8;
    if (epId.includes('wb_cao_le')) return 10;
    if (epId.includes('wb_huyet_sat')) return 20;
  }
  if (typeof regionId === 'string') {
    const mCh = regionId.match(/^ch(\d+)$/i);
    if (mCh) return Math.max(1, Math.min(28, Number(mCh[1])));
    if (REGION_CHAPTER_FALLBACK[regionId]) return REGION_CHAPTER_FALLBACK[regionId];
  }
  return 1;
}

export function parseEpisodeNumber(epId) {
  if (typeof epId !== 'string') return 1;
  const m = epId.match(/H(\d{1,2})/i);
  return m ? Math.max(1, Number(m[1])) : 1;
}

// Story-synchronized enemy level (Ch.1-2 stay welcoming for new players; Ch.3+ ramps +1..+3 levels for rewarding RPG progression)
export function storyEnemyLevel(chapter, epNum = 1, isBoss = false, isWeeklyBoss = false) {
  const ch = Math.max(1, Math.min(28, Number(chapter) || 1));
  let lv = ch <= 2
    ? Math.round(1 + (ch - 1) * 1.04)
    : Math.round(1 + (ch - 1) * 1.12 + (ch >= 6 ? 1 : 0));
  if (epNum >= 12) lv += 1;
  if (isWeeklyBoss) lv += 2;
  else if (isBoss && ch >= 2) lv += (ch >= 10 ? 2 : 1);
  return Math.max(1, Math.min(30, lv));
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

function portraitForUnit(u) {
  if (u.id === 'hero') return u.portrait || './assets/images/hero/traveler.webp';
  if (u.id === 'kv' || u.storyActorId === 'kha_van') return './assets/images/portraits/kha_van.webp';
  const raw = u.portrait || COMPANIONS_BY_ID[u.templateId]?.portrait;
  if (raw) return raw.startsWith('./') || raw.startsWith('http') ? raw : `./${raw}`;
  return './assets/images/portraits/tran_phong.webp';
}

function shortUnitName(u) {
  if (u.id === 'hero') return 'Trần Phong';
  if (u.id === 'kv') return 'Kha Vân';
  const clean = String(u.name || '').replace(' (hỗ trợ)', '').trim();
  return clean.length > 12 ? clean.slice(0, 11) + '…' : clean;
}

function applyProgressionToHero(hero, prog) {
  if (!prog || !hero?.stats) return;
  // v2.48.3: Single Source of Truth — apply computeHeroProgression(save).fullStats 1:1
  // so HP, ATK, MAG, DEF, Crit, CritDmg, Dodge & AttackSpeed match the Character Info screen EXACTLY!
  const fs = prog.fullStats;
  if (fs && typeof fs === 'object') {
    if (Number.isFinite(fs.maxHp) && fs.maxHp > 0) {
      hero.stats.maxHp = Math.round(fs.maxHp);
      hero.stats.hp = hero.stats.maxHp;
    }
    if (Number.isFinite(fs.physicalAtk)) hero.stats.physicalAtk = Math.round(fs.physicalAtk);
    if (Number.isFinite(fs.magicalAtk)) hero.stats.magicalAtk = Math.round(fs.magicalAtk);
    if (Number.isFinite(fs.physicalDef)) hero.stats.physicalDef = Math.round(fs.physicalDef);
    if (Number.isFinite(fs.magicalDef)) hero.stats.magicalDef = Math.round(fs.magicalDef);
    if (Number.isFinite(fs.critRate)) hero.stats.critRate = Math.min(0.85, fs.critRate);
    if (Number.isFinite(fs.critDmg)) hero.stats.critDmg = Math.max(1.5, fs.critDmg);
    if (Number.isFinite(fs.dodgeRate)) hero.stats.dodgeRate = Math.min(0.65, fs.dodgeRate);
    if (Number.isFinite(fs.attackSpeed) && fs.attackSpeed > 0) hero.stats.attackSpeed = fs.attackSpeed;
  } else {
    // Legacy fallback if caller passed raw bonus fields
    const addHp = Number(prog.bonusHp || prog.gearHp || 0) + Number(prog.skillHp || 0);
    const addAtk = Number(prog.bonusAtk || prog.gearAtk || 0) + Number(prog.skillAtk || 0);
    const addDef = Number(prog.bonusDef || prog.gearDef || 0);
    const addCrit = Number(prog.bonusCrit || prog.gearCrit || 0) + Number(prog.skillCrit || 0);
    const addDodge = Number(prog.bonusDodge || prog.gearDodge || 0);
    if (addHp > 0) { hero.stats.maxHp = Math.round(hero.stats.maxHp + addHp); hero.stats.hp = hero.stats.maxHp; }
    if (addAtk > 0) { hero.stats.physicalAtk = Math.round(hero.stats.physicalAtk + addAtk); hero.stats.magicalAtk = Math.round(hero.stats.magicalAtk + addAtk); }
    if (addDef > 0) { hero.stats.physicalDef = Math.round(hero.stats.physicalDef + addDef); hero.stats.magicalDef = Math.round(hero.stats.magicalDef + addDef); }
    if (addCrit > 0) hero.stats.critRate = Math.min(0.85, (hero.stats.critRate || 0.10) + addCrit);
    if (addDodge > 0) hero.stats.dodgeRate = Math.min(0.65, (hero.stats.dodgeRate || 0.05) + addDodge);
  }
  const ultMult = Number(prog.ultMult || 0);
  if (ultMult > 1 && hero.skills?.ultimate?.dmgMultiplier) {
    hero.skills.ultimate.dmgMultiplier = Number(
      (hero.skills.ultimate.dmgMultiplier * ultMult).toFixed(3)
    );
  } else if (Number(prog.skillUlt || 0) > 0 && hero.skills?.ultimate?.dmgMultiplier) {
    hero.skills.ultimate.dmgMultiplier = Number(
      (hero.skills.ultimate.dmgMultiplier * (1 + Number(prog.skillUlt))).toFixed(3)
    );
  }
}

function applyExtraFormationBonuses(homeUnits, synergies) {
  const b = synergies?.bonuses;
  if (!b) return;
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

function applySideActivityModifiers(homeUnits, enemyUnits, squadExtra) {
  const fb = squadExtra?.formationBuff || null;
  const mb = squadExtra?.mealBuff || null;
  const mod = squadExtra?.battleModifiers || null;
  if (!fb && !mb && !mod) return;

  for (const u of homeUnits) {
    if (!u?.stats) continue;
    const isFront = (u.gridPosition?.x ?? u.x ?? 0) >= 2;
    let hpMul = 1;
    let atkMul = 1;
    let defMul = 1;
    let spdMul = 1;
    let critAdd = 0;
    let dodgeAdd = 0;
    let shieldPct = 0;
    let startEnergy = 0;
    let healMul = 1;
    let energyGainMul = 1;

    if (fb) {
      if (fb.hp) hpMul += fb.hp;
      if (fb.frontHp && isFront) hpMul += fb.frontHp;
      if (fb.frontDef && isFront) defMul += fb.frontDef;
      if (fb.backAtk && !isFront) atkMul += fb.backAtk;
      if (fb.atk) atkMul += fb.atk;
      if (fb.spd) spdMul += fb.spd;
      if (fb.crit) critAdd += fb.crit;
      if (fb.dodge) dodgeAdd += fb.dodge;
      if (fb.shield) shieldPct += fb.shield;
      if (fb.energy) energyGainMul *= (1 + fb.energy);
      if (fb.heal) healMul *= (1 + fb.heal);
    }
    if (mb) {
      if (mb.hpMult) hpMul *= mb.hpMult;
      if (mb.atkMult) atkMul *= mb.atkMult;
      if (mb.spdMult) spdMul *= mb.spdMult;
      if (mb.shieldPct) shieldPct += mb.shieldPct;
      if (mb.dodgeBonus) dodgeAdd += mb.dodgeBonus;
      if (mb.startEnergy) startEnergy += mb.startEnergy;
      if (mb.healMult) healMul *= mb.healMult;
    }
    if (mod) {
      if (mod.hpBonus) hpMul += mod.hpBonus;
      if (mod.atkBonus) atkMul += mod.atkBonus;
      if (mod.spdBonus) spdMul += mod.spdBonus;
      if (mod.critBonus) critAdd += mod.critBonus;
      if (mod.shieldPct) shieldPct += mod.shieldPct;
      if (mod.startEnergy) startEnergy += mod.startEnergy;
      if (mod.healMultiplier && mod.healMultiplier > 0) healMul *= mod.healMultiplier;
      if (mod.elemBonus && u.element && u.element === mod.elemBonus) {
        if (mod.elemBonus === 'Kim') { atkMul += 0.15; critAdd += 0.15; }
        else if (mod.elemBonus === 'Moc') { hpMul += 0.15; healMul *= 1.15; }
        else if (mod.elemBonus === 'Thuy') { dodgeAdd += 0.15; spdMul *= 1.15; }
        else if (mod.elemBonus === 'Hoa' && u.skills?.ultimate?.dmgMultiplier) {
          u.skills.ultimate.dmgMultiplier = Number((u.skills.ultimate.dmgMultiplier * 1.18).toFixed(3));
        } else if (mod.elemBonus === 'Tho') { defMul += 0.18; shieldPct += 0.12; }
      }
    }

    if (hpMul !== 1) {
      u.stats.maxHp = Math.max(10, Math.round(u.stats.maxHp * hpMul));
      u.stats.hp = u.stats.maxHp;
    }
    if (atkMul !== 1) {
      u.stats.physicalAtk = Math.max(5, Math.round(u.stats.physicalAtk * atkMul));
      u.stats.magicalAtk = Math.max(5, Math.round(u.stats.magicalAtk * atkMul));
    }
    if (defMul !== 1) {
      u.stats.physicalDef = Math.round(u.stats.physicalDef * defMul);
      u.stats.magicalDef = Math.round(u.stats.magicalDef * defMul);
    }
    if (spdMul !== 1) {
      u.stats.attackSpeed = Number(((u.stats.attackSpeed || 1) * spdMul).toFixed(3));
    }
    if (critAdd) u.stats.critRate = Math.min(0.85, (u.stats.critRate || 0.08) + critAdd);
    if (dodgeAdd) u.stats.dodgeRate = Math.min(0.65, (u.stats.dodgeRate || 0.05) + dodgeAdd);
    if (shieldPct > 0) {
      // Unit.prototype.shield is getter-only (derived from statusEffects); queue for combat.statuses.apply() after start()
      u._startShieldBonus = (u._startShieldBonus || 0) + Math.round(u.stats.maxHp * shieldPct);
    }
    if (startEnergy > 0) {
      u.stats.energy = Math.min(u.stats.maxEnergy || 100, (u.stats.energy || 0) + startEnergy);
    }
    if (energyGainMul !== 1) {
      u.energyGainMultiplier = Number(((u.energyGainMultiplier || 1) * energyGainMul).toFixed(3));
    }
    if (healMul !== 1) {
      u.healMultiplier = (u.healMultiplier ?? 1) * healMul;
    }
  }

  if (mod?.enemyScale && mod.enemyScale !== 1) {
    const sc = Math.max(0.55, Math.min(2.6, Number(mod.enemyScale) || 1));
    for (const e of enemyUnits) {
      if (!e?.stats) continue;
      e.stats.maxHp = Math.max(20, Math.round(e.stats.maxHp * sc));
      e.stats.hp = e.stats.maxHp;
      e.stats.physicalAtk = Math.max(8, Math.round(e.stats.physicalAtk * sc));
      e.stats.magicalAtk = Math.max(8, Math.round(e.stats.magicalAtk * sc));
    }
  }
}

function buildAuthenticHero(level, sectId, epId, prog, appearanceCtx = null) {
  const storyChapter = appearanceCtx?.storyChapter || parseChapterNumber(epId, null);
  const storyEpId = appearanceCtx?.storyEpId || epId;
  const validSect = ['ThieuLam', 'VoDang', 'CaiBang', 'NgaMi', 'DuongMon'].includes(sectId)
    ? sectId
    : 'CaiBang';
  const hasChosenSect = Boolean(prog?.hasChosenSect);
  const untrainedCh1 = storyChapter === 1 && !hasChosenSect;
  const appearance = resolveHeroAppearance({
    chapter: storyChapter,
    epId: storyEpId,
    sect: validSect,
    hasChosenSect,
    decisions: appearanceCtx?.decisions || null,
  });

  const hero = new Hero(untrainedCh1 ? null : validSect, {
    id: 'hero',
    name: 'Trần Phong',
    team: 'home',
    level: Math.max(1, Math.floor(Number(level) || 1)),
    signatureLevel: untrainedCh1 ? 0 : Math.max(0, Math.min(5, Math.floor(Number(prog?.signatureLevel || 0)))),
  });
  hero.name = 'Trần Phong';
  hero.canon = 'dai-viet';
  // Lock battle sprite & portrait 1:1 with Overworld Chibi via resolveHeroAppearance()
  hero.characterId = appearance.battleKey;
  hero.portrait = appearance.portraitUrl;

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
  } else if (Array.isArray(prog?.allocatedSkills) && prog.allocatedSkills.length) {
    // Apply learned Tier 4 Skill Tree Ultimate replacement!
    for (const sid of prog.allocatedSkills) {
      const node = SKILLS_BY_ID[sid];
      if (node?.ultimate) {
        hero.skills.ultimate = structuredClone(node.ultimate);
      }
    }
  }
  if (Array.isArray(prog?.activeEquipmentSets) && prog.activeEquipmentSets.length) {
    hero.activeEquipmentSets = [...prog.activeEquipmentSets];
  }

  applyProgressionToHero(hero, prog);
  return hero;
}

function buildAuthenticKhaVan(level) {
  const templateId = STORY_ACTORS7.kha_van?.template ?? 'companion_01';
  const kv = new Companion(templateId, {
    id: 'kv',
    team: 'home',
    level: Math.max(1, Math.floor(Number(level) || 1)),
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
  const sigLv = Math.max(0, Math.min(5, Math.floor(Number(member.signatureLevel || 0))));
  const unit = new Companion(compId, {
    id: member.id,
    team: 'home',
    level: Math.max(1, Math.floor(Number(level) || 1)),
    signatureLevel: sigLv,
  });
  unit.canon = 'dai-viet';
  if (DAI_VIET_CAST_BY_ID[compId]?.name) unit.name = DAI_VIET_CAST_BY_ID[compId].name;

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
  // Only add legacy flat sigStats if signatureLevel was not already applied by Companion constructor
  if (!unit.signatureWeapon && member.sigStats) {
    const st = member.sigStats;
    if (st.maxHp) { unit.stats.maxHp += Math.round(st.maxHp); unit.stats.hp = unit.stats.maxHp; }
    if (st.physicalAtk) unit.stats.physicalAtk += Math.round(st.physicalAtk);
    if (st.magicalAtk) unit.stats.magicalAtk += Math.round(st.magicalAtk);
    if (st.physicalDef) unit.stats.physicalDef += Math.round(st.physicalDef);
    if (st.magicalDef) unit.stats.magicalDef += Math.round(st.magicalDef);
    if (st.critRate) unit.stats.critRate = Math.min(0.85, (unit.stats.critRate || 0) + Number(st.critRate));
    if (st.critDmg) unit.stats.critDmg = Math.min(2.5, (unit.stats.critDmg || 1.5) + Number(st.critDmg));
    if (st.dodgeRate) unit.stats.dodgeRate = Math.min(0.65, (unit.stats.dodgeRate || 0) + Number(st.dodgeRate));
    if (st.attackSpeed) unit.stats.attackSpeed = Number(((unit.stats.attackSpeed || 1) + Number(st.attackSpeed)).toFixed(3));
    if (st.blockRate) unit.stats.blockRate = Math.min(0.6, (unit.stats.blockRate || 0) + Number(st.blockRate));
  }
  return unit;
}

function storyEnemyCount(epId, seed, phase = 1, chapter = 1) {
  let hash = 2166136261;
  for (const ch of `${epId || 'battle'}:${seed}:${phase}`) {
    hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619) >>> 0;
  }
  hash ^= hash >>> 16;
  if (chapter <= 1) return 3 + ((hash >>> 0) % 2); // Ch.1: 3-4 enemies
  return 4 + ((hash >>> 0) % 5); // Ch.2+: 4-8 enemies (matching game gốc)
}

function storyWaveCounts(epId, seed, chapter = 1) {
  return [1, 2, 3].map((p) => storyEnemyCount(epId, seed, p, chapter));
}

function resolveBossDirectorId(e, chapter, epId = '') {
  const hay = `${epId || ''} ${e?.sprite || ''} ${e?.name || ''}`.toLowerCase();
  if (hay.includes('huyet_sat') || hay.includes('huyết sát') || hay.includes('huyết nguyệt')) return 'huyet_sat';
  if (hay.includes('cao_le') || hay.includes('cao lệ') || hay.includes('bắc triều')) return 'cao_le';
  if (hay.includes('trinh_nghiem') || hay.includes('trịnh nghiêm')) return 'trinh_nghiem';
  if (hay.includes('doc_le') || hay.includes('độc lê') || hay.includes('hắc ảnh')) return 'doc_le';
  if (hay.includes('thiet_dien') || hay.includes('thiết diện')) return 'thiet_dien_quy';
  if (hay.includes('nguyet_linh') || hay.includes('nguyệt linh')) return 'nguyet_linh';
  if (hay.includes('huyen_co') || hay.includes('huyền cơ')) return 'huyen_co_tu';
  if (hay.includes('son_quan') || hay.includes('sơn quân')) return 'son_quan';
  if (hay.includes('ha_lap') || hay.includes('hà lập')) return 'ha_lap';
  if (hay.includes('vạn lợi')) return 'do_mau';
  return chapter >= 14 ? 'trinh_nghiem' : (chapter >= 6 ? 'doc_le' : 'doi_truong');
}


export function resolveEncounterBossRule(epId, battlePack, regionId = null, isWeeklyBoss = false) {
  const chapter = parseChapterNumber(epId, regionId);
  const enemies = Array.isArray(battlePack?.enemies) ? battlePack.enemies : [];
  const lead = enemies.find((e) => e.isBoss) || enemies[0];
  if (isWeeklyBoss) return resolveBossDirectorId(lead, chapter, epId);
  if (epId === 'D01H19') return 'ha_lap';
  return bossSkin(chapter);
}

function buildAuthenticEnemy(e, index, chapter, epNum, isWeeklyBoss, isMazeBattle, isBossPack, homeCount = 2, enemyCount = 2, quest = null, pack = null) {
  const mapped = ENEMY_IDENTITY_MAP[e.sprite] || { actorId: 'tay_sai', template: 'companion_01', factionId: 'van_loi' };
  const templateId = COMPANIONS_BY_ID[e.templateId] ? e.templateId : mapped.template;
  const isThisBoss = Boolean(e.isBoss || (isWeeklyBoss && index === 0) || /\(boss\)|boss|đầu lĩnh/i.test(e.name || ''));
  const explicitLv = Number(e.level || pack?.enemyLevel || 0);
  const enemyLevel = explicitLv > 0
    ? Math.max(1, Math.min(100, Math.round(explicitLv)))
    : storyEnemyLevel(chapter, epNum, isThisBoss, isWeeklyBoss);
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
  unit.name = e.name || unit.name;
  unit.isBoss = isThisBoss;
  const resolvedFactionId = e.factionId || pack?.factionId || mapped.factionId;
  if (resolvedFactionId) unit.factionId = resolvedFactionId;

  // Ensure every enemy resolves to a real animated fighter sprite & balanced kit
  const isCompanionEnemy = typeof e.sprite === 'string' && /^companion_\d+$/.test(e.sprite);
  if (isCompanionEnemy) {
    unit.characterId = e.sprite;
    unit.storyActorId = e.sprite;
    unit.portrait = `assets/images/companions/${e.sprite}.webp`;
  } else if (unit.isBoss) {
    const bossRuleId = resolveBossDirectorId(e, chapter);
    unit.characterId = mapped.fighterId && mapped.fighterId !== 'boss_captain' ? mapped.fighterId : bossRuleId;
    unit.storyActorId = unit.characterId;
  } else {
    unit.characterId = 'tay_sai';
    unit.storyActorId = 'tay_sai';
  }

  // Apply game gốc's 4-unit power budget to minions; Boss units keep commanding Boss stats
  const minionBudget = (chapter <= 2 || isBossPack)
    ? Math.min(1, 4 / Math.max(1, enemyCount))
    : Math.min(1, 4.2 / Math.max(1, enemyCount));
  const budget = unit.isBoss ? 1.0 : minionBudget;
  // Protect early 2-3 unit starting party (especially Ch.1 finale D01H19: Trần Phong Lv.1 + Kha Vân only),
  // eliminate impossible Ch.2-15 double-multiplied walls, and keep Ch.5-28 bosses demanding real RPG progression!
  const isCh1Duo = chapter === 1 && homeCount <= 2;
  const isStoryDuel = Boolean(pack?.isDuel);
  const earlyPartyMul = isCh1Duo
    ? (isBossPack
      ? (unit.isBoss ? 0.28 : 0.28)
      : (unit.isBoss ? 0.44 : 0.46))
    : (isStoryDuel && homeCount === 1
      ? (chapter >= 25 ? 1.48 : chapter >= 20 ? 0.96 : chapter >= 10 ? 0.78 : 0.58)
      : (isStoryDuel && homeCount === 2
        ? (chapter >= 20 ? 0.96 : 0.76)
        : (homeCount <= 2
          ? (chapter <= 3 ? 0.52 : 0.64)
          : homeCount === 3
            ? (chapter <= 3 ? 0.66 : 0.78)
            : (chapter <= 2 && isBossPack && homeCount >= 5 ? 1.18 : 1.0))));
  // v2.55.0 Dual-Curve Balance Calibration (complementing EnemyDifficulty.js without double-stacking walls):
  // Story-only hits real tactical walls from Ch.2-3+ (making Forge/Sect/Gear/Side activities essential),
  // Standard wins normal battles & tense bosses, Active/Grind conquers all 28 chapters smoothly.
  const storyRamp = (isCh1Duo || explicitLv > 0 || isWeeklyBoss)
    ? 1.0
    : (chapter <= 1
      ? 1.0
      : chapter <= 3
        ? 0.80 + (chapter - 2) * 0.04
        : chapter <= 8
          ? 0.86 + (chapter - 4) * 0.025
          : chapter <= 15
            ? 0.96 + (chapter - 9) * 0.015
            : Math.min(1.12, 1.05 + (chapter - 15) * 0.006));
  const baseHpScale = unit.isBoss
    ? (isWeeklyBoss ? 1.50 : (isCh1Duo ? (isBossPack ? 0.72 : 1.15) : (chapter <= 3 ? 1.24 : chapter <= 12 ? 1.28 : 1.32)))
    : (isCh1Duo ? (isBossPack ? 0.45 : 0.62) : (chapter <= 3 ? 0.85 : 0.90));
  const baseAtkScale = unit.isBoss
    ? (isWeeklyBoss ? 0.98 : (isCh1Duo ? (isBossPack ? 0.52 : 0.74) : (chapter <= 3 ? 0.88 : chapter <= 12 ? 0.90 : 0.94)))
    : (isCh1Duo ? (isBossPack ? 0.42 : 0.56) : (chapter <= 3 ? 0.75 : 0.78));
  const mazeMul = isMazeBattle ? 1.05 : 1.0;
  const modeScale = explicitLv > 0 ? Math.max(0.95, Math.min(3.2, Number(pack?.enemyScale || 1))) : 1.0;

  unit.stats.maxHp = Math.max(110, Math.round(unit.stats.maxHp * baseHpScale * budget * earlyPartyMul * storyRamp * mazeMul * modeScale));
  unit.stats.hp = unit.stats.maxHp;
  unit.stats.physicalAtk = Math.max(12, Math.round(unit.stats.physicalAtk * baseAtkScale * budget * earlyPartyMul * Math.min(1.12, storyRamp) * mazeMul * modeScale));
  unit.stats.magicalAtk = Math.max(12, Math.round(unit.stats.magicalAtk * baseAtkScale * budget * earlyPartyMul * Math.min(1.12, storyRamp) * mazeMul * modeScale));
  if (isCh1Duo) {
    unit.stats.physicalDef = Math.round((unit.stats.physicalDef || 15) * 0.78);
    unit.stats.magicalDef = Math.round((unit.stats.magicalDef || 15) * 0.78);
  } else if (unit.isBoss || explicitLv > 0) {
    unit.stats.physicalDef = Math.round((unit.stats.physicalDef || 15) * 1.08);
    unit.stats.magicalDef = Math.round((unit.stats.magicalDef || 15) * 1.08);
  } else {
    unit.stats.physicalDef = Math.round((unit.stats.physicalDef || 15) * 1.00);
    unit.stats.magicalDef = Math.round((unit.stats.magicalDef || 15) * 1.00);
  }

  // Assign mixed EnemyArchetypes (troop_spear/saber/archer/heavy/shadow) matching game gốc EncounterFactory
  if (!unit.isBoss && !isCompanionEnemy) {
    const customName = e.name;
    strengthenEnemy(unit, { chapter, index, quest, drill: false });
    if (customName && !unit.name.startsWith('[Tinh Anh')) {
      unit.name = customName;
    }
  }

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
    this.metrics = new Map();
    this._activeSynergyCount = 0;
    this._acc = 0;
    this._lastDt = 0;
    this._uiTimer = 0;
    this.activeBond = null;
    this.bondCharge = 0;
    this.bondCooldown = 0;
    this.bondCasts = 0;
    this.paused = false;
    this._inspectedUnitId = null;
    this._bossRuleId = null;
    this._boundResize = () => {
      if (this.combat && this.renderer) this.renderer.resize();
    };
    this._boundCanvasTap = (ev) => {
      if (!this.combat || this.state?.over || !this.renderer?.pickUnitAtClient) return;
      const picked = this.renderer.pickUnitAtClient(ev.clientX, ev.clientY);
      if (picked) {
        if (this._inspectedUnitId === picked.id) this.clearInspect();
        else this.inspectUnit(picked.id);
      } else if (this._inspectedUnitId) {
        this.clearInspect();
      }
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', this._boundResize);
    }
    if (this.canvas?.addEventListener) {
      this.canvas.addEventListener('pointerdown', this._boundCanvasTap);
    }
  }

  start(pack, heroLevel = 1, formation = null, epId = null, onVictory = null, squadExtra = null) {
    heroLevel = Math.max(1, Math.min(30, Math.round(Number(heroLevel) || 1)));
    this.stop();
    this.onVictory = onVictory;
    this.paused = false;
    this._inspectedUnitId = null;
    this._bossRuleId = resolveEncounterBossRule(epId, pack, squadExtra?.regionId || null, Boolean(squadExtra?.isWeeklyBoss));
    this._syncPauseBtn();
    this.clearInspect();
    this._acc = 0;
    this._lastDt = 0;
    this._uiTimer = 0;
    const rawBond = squadExtra?.activeBond || null;
    this.activeBond = rawBond && rawBond.unlocked !== false ? rawBond : null;
    this.bondCharge = this.activeBond ? (this.activeBond.startCharge || 0) : 0;
    this.bondCooldown = 0;
    this.bondCasts = 0;
    this._bondLastHitAt = new Map();
    this._bondLastUlt = null;
    this.tacticalOrder = 'balanced';
    this._syncOrderBtn();

    const lv = Math.max(1, Number(heroLevel) || 1);
    const chapter = parseChapterNumber(epId, squadExtra?.regionId);
    const epNum = parseEpisodeNumber(epId);
    const quest = epId ? DAI_VIET_BY_ID[epId] : null;
    const prog = squadExtra?.prog || null;
    const sectId = prog?.school?.id || prog?.sect || 'CaiBang';

    const grid = new GridSystem();
    const units = [];

    // 1. Trần Phong
    const hero = buildAuthenticHero(lv, sectId, epId, prog, {
      storyChapter: squadExtra?.storyChapter || chapter,
      storyEpId: squadExtra?.storyEpId || epId,
      decisions: squadExtra?.decisions || null,
    });
    placeSafely(grid, hero, formation?.hero || { x: 2, y: 1 }, 'home');
    units.push(hero);

    // 2. Kha Vân (hỗ trợ) — omitted when separated from Trần Phong by story arc (e.g. D05H01–D05H10)
    const includeKv = squadExtra?.includeKv !== false;
    if (includeKv) {
      const kv = buildAuthenticKhaVan(lv);
      placeSafely(grid, kv, formation?.kv || { x: 1, y: 2 }, 'home');
      units.push(kv);
    }

    // 3. Story Allies + recruited companions (strict max 6 total units on board)
    const maxExtra = includeKv ? 4 : 5;
    const extraMembers = Array.isArray(squadExtra?.members) ? squadExtra.members.slice(0, maxExtra) : [];
    const defaultSlots = [
      { x: 1, y: 2 },
      { x: 2, y: 2 },
      { x: 1, y: 1 },
      { x: 0, y: 1 },
      { x: 0, y: 2 },
    ];
    const affMap = squadExtra?.affinityById || {};
    extraMembers.forEach((m, idx) => {
      const comp = buildAuthenticCompanion(m, lv);
      const affVal = Number(affMap[m.id] ?? m.affinity ?? 0);
      if (affVal > 0) {
        try { applyAffinityMilestones(comp, Math.max(0, Math.min(100, affVal))); } catch {}
      }
      placeSafely(grid, comp, m.cell || defaultSlots[idx], 'home');
      units.push(comp);
    });
    this._cutIn = null;
    this._phaseBanner = null;
    this._callout = null;

    const homeUnits = units.filter((u) => u.team === 'home');
    applyExtraFormationBonuses(homeUnits, squadExtra?.synergies);

    // 4. Enemies — authentic game gốc headcount (storyEnemyCount) + 3-Phase Bosses (bossSequence)
    const battleSeed = hashSeed(`${epId || 'battle'}:${lv}:${pack?.title || ''}`);
    const baseEnemies = Array.isArray(pack?.enemies) && pack.enemies.length
      ? pack.enemies
      : [{ name: 'Địch thủ', sprite: 'van_loi', hp: 200, atk: 24, x: 2, y: 1 }];

    const isBossPack = Boolean(
      squadExtra?.isWeeklyBoss ||
      pack?.boss ||
      baseEnemies.some((e) => e.isBoss || /\(boss\)|boss|đầu lĩnh/i.test(e.name || '')) ||
      quest?.boss ||
      quest?.kind === 'boss'
    );
    // Ensure the authored Boss unit is at index 0 so bossSequence Wave 3 inherits its real stats & name
    const bossIdx = baseEnemies.findIndex((e) => e.isBoss || /\(boss\)|boss|đầu lĩnh/i.test(e.name || ''));
    const orderedBase = bossIdx > 0
      ? [baseEnemies[bossIdx], ...baseEnemies.slice(0, bossIdx), ...baseEnemies.slice(bossIdx + 1)]
      : baseEnemies;
    const isExactEnemies = Boolean(pack?.exactEnemies);
    const isStoryDuel = Boolean(pack?.isDuel);
    const isCh1DuoBoss = (epId === 'D01H19' || chapter === 1) && homeUnits.length <= 2;
    const waveCounts = (isBossPack && !isStoryDuel)
      ? (isCh1DuoBoss ? [2, 2, 2] : storyWaveCounts(epId, battleSeed, chapter))
      : null;
    const targetCount = isExactEnemies
      ? orderedBase.length
      : (isBossPack
        ? (isCh1DuoBoss ? 2 : Math.max(baseEnemies.length, waveCounts[0]))
        : Math.max(baseEnemies.length, storyEnemyCount(epId, battleSeed, 1, chapter)));

    const expandedEnemies = [];
    for (let i = 0; i < targetCount; i++) {
      if (i < orderedBase.length) {
        expandedEnemies.push(orderedBase[i]);
      } else {
        const tpl = orderedBase[orderedBase.length - 1];
        expandedEnemies.push({
          ...tpl,
          isBoss: false,
          x: (i % 4),
          y: Math.floor(i / 2) % GRID_ROWS,
        });
      }
    }

    const enemyUnits = [];
    const roleSlotIdx = { Tanker: 0, Fighter: 0, Assassin: 0, Marksman: 0, Healer: 0 };
    const rolePreferredCell = (unit, fallbackIdx) => {
      const r = unit.isBoss ? 'Tanker' : (unit.combatRole || 'Fighter');
      const k = roleSlotIdx[r] ?? 0;
      roleSlotIdx[r] = k + 1;
      if (r === 'Tanker') return { x: 4, y: [1, 2, 0, 3][k % 4] };
      if (r === 'Fighter') return { x: k < 2 ? 4 : 5, y: [2, 1, 0, 3][k % 4] };
      if (r === 'Assassin') return { x: 5, y: [0, 3, 1, 2][k % 4] };
      if (r === 'Marksman') return { x: 7, y: [0, 3, 1, 2][k % 4] };
      if (r === 'Healer') return { x: 6, y: [1, 2, 0, 3][k % 4] };
      return { x: HOME_COLS + (fallbackIdx % 4), y: fallbackIdx % GRID_ROWS };
    };
    expandedEnemies.forEach((e, idx) => {
      const enemy = buildAuthenticEnemy(
        e,
        idx,
        chapter,
        epNum,
        Boolean(squadExtra?.isWeeklyBoss),
        Boolean(squadExtra?.isMazeBattle),
        isBossPack,
        homeUnits.length,
        expandedEnemies.length,
        quest,
        pack
      );
      const cell = isStoryDuel && typeof e.x === 'number'
        ? { x: e.x >= HOME_COLS ? e.x : HOME_COLS + e.x, y: typeof e.y === 'number' ? e.y : idx % GRID_ROWS }
        : rolePreferredCell(enemy, idx);
      placeSafely(grid, enemy, cell, 'enemy');
      units.push(enemy);
      enemyUnits.push(enemy);
    });

    applySideActivityModifiers(homeUnits, enemyUnits, squadExtra);

    // v2.58.0: Tái Xuất Giang Hồ (NG+) scales story enemies to Lv.26–30+ Nightmare tier (untouched when ngPlusCycle === 0)
    const ngCycle = Math.max(0, Math.min(5, Math.floor(Number(squadExtra?.ngPlusCycle || 0))));
    if (ngCycle > 0 && !squadExtra?.isWeeklyBoss && !squadExtra?.isMazeBattle && !pack?.enemyLevel) {
      const targetNgLv = Math.min(30, 25 + ngCycle + Math.floor(chapter / 6));
      const hpMul = 1 + ngCycle * 0.28 + Math.max(0, 28 - chapter) * 0.055;
      const atkMul = 1 + ngCycle * 0.22 + Math.max(0, 28 - chapter) * 0.045;
      const defMul = 1 + ngCycle * 0.16 + Math.max(0, 28 - chapter) * 0.03;
      for (const u of enemyUnits) {
        u.level = Math.max(u.level || 1, targetNgLv);
        u.stats.maxHp = Math.max(1200, Math.round((u.stats.maxHp || 300) * hpMul));
        u.stats.hp = u.stats.maxHp;
        u.stats.physicalAtk = Math.max(85, Math.round((u.stats.physicalAtk || 30) * atkMul));
        u.stats.magicalAtk = Math.max(85, Math.round((u.stats.magicalAtk || 30) * atkMul));
        u.stats.physicalDef = Math.max(35, Math.round((u.stats.physicalDef || 15) * defMul));
        u.stats.magicalDef = Math.max(35, Math.round((u.stats.magicalDef || 15) * defMul));
      }
    }

    const isBossFight = isBossPack || enemyUnits.some((u) => u.isBoss);
    const bossSeqOpts = { normalizeWaveSize: true, waveCounts };
    if (squadExtra?.isWeeklyBoss) {
      const lead = orderedBase[0];
      bossSeqOpts.skin = resolveBossDirectorId(lead, chapter, epId);
      bossSeqOpts.title = lead?.name || pack?.title || 'Boss Tuần';
    } else if (epId === 'D01H19') {
      bossSeqOpts.skin = 'ha_lap';
      bossSeqOpts.title = 'Đầu Lĩnh Hà Lập · Vạn Lợi';
    }
    // v2.59.0: Full 3-round Chapter Boss architecture across all non-duel chapter bosses
    // (Round 1 Mini Boss 1 -> Round 2 Mini Boss 2 -> Round 3 Boss Cuối), including Ch.1 D01H19!
    const nextBossWave = (isBossFight && !isStoryDuel)
      ? bossSequence(enemyUnits, chapter, bossSeqOpts)
      : null;

    const diffMode = squadExtra?.isMazeBattle
      ? 'dungeon'
      : isBossFight
        ? 'chapterBoss'
        : 'main';
    // Avoid triple-stacking modeEnemyMultiplier on Tower / ElemTower / Arena packs that already author explicit enemyLevel & enemyScale
    const hasExplicitModeScale = Boolean(Number(pack?.enemyLevel || 0) > 0);
    const enemyStatMultiplier = hasExplicitModeScale ? 1.0 : modeEnemyMultiplier(diffMode, chapter);
    // BattleEngine owns manual Bond Gauge & Affinity-scaled casting; only pass explicit squadExtra.allowedBondComboIds if requested
    const allowedBondComboIds = Array.isArray(squadExtra?.allowedBondComboIds)
      ? squadExtra.allowedBondComboIds
      : [];

    const combat = new CombatEngine({
      units,
      grid,
      seed: battleSeed,
      maxDuration: isBossFight ? 360 : 150,
      enemyLimit: 8,
      nextBossWave,
      allowedBondComboIds,
      enemyStatMultiplier,
      onEvent: (ev) => this._handleCombatEvent(ev),
    });

    combat.encounterName = pack?.title || quest?.title || `Chương ${chapter}`;
    combat.autoUltimate = this.autoUlt;
    // Unified Master Dai Viet Martial Arena for all battles
    combat.scene = MASTER_ARENA_URL;

    this.grid = grid;
    this.combat = combat;
    this.state = {
      over: false,
      won: false,
      chapter,
      epId,
      title: combat.encounterName,
    };

    this.metrics.clear();
    this._activeSynergyCount = Array.isArray(squadExtra?.synergies?.active) ? squadExtra.synergies.active.length : 0;
    for (const u of homeUnits) {
      this.metrics.set(u.id, {
        id: u.id,
        name: shortUnitName(u),
        fullName: u.name.replace(' (hỗ trợ)', ''),
        portrait: portraitForUnit(u),
        role: u.role || 'Bruiser',
        sect: u.sect || 'TuDo',
        range: u.stats?.attackRange || 1,
        startX: u.gridPosition?.x ?? 0,
        dmg: 0,
        taken: 0,
        heal: 0,
        kills: 0,
        ults: 0,
      });
    }
    if (this.ui.resultEl) this.ui.resultEl.hidden = true;
    const karmaScore = Math.max(0, Number(squadExtra?.karmaScore || 0));
    const karmaTier = getKarmaTier(karmaScore);
    const karmaStartEn = getKarmaStartEnergy(karmaScore);
    const hasCampfireWarmth = Boolean(squadExtra?.campfireWarmth);
    this._renderBattleBuffs(homeUnits, squadExtra?.synergies, { karmaTier, karmaStartEn, hasCampfireWarmth });
    this._buildSkillBar(homeUnits);

    this.renderer.resize();
    this.renderer.setBattle(combat);
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        if (this.combat === combat && this.renderer) this.renderer.resize();
      });
    }

    combat.start();
    // Apply queued pre-battle shields (Huyền Vũ Trận, Trà Sen Yên Tử, Escort, Arena) via StatusEngine
    for (const u of homeUnits) {
      if (u.alive && u._startShieldBonus > 0) {
        combat.statuses.apply(u, {
          type: 'shield',
          amount: u._startShieldBonus,
          duration: 18,
          sourceId: u.id,
        });
        u._startShieldBonus = 0;
      }
    }
    if (karmaStartEn > 0) {
      const heroU = homeUnits.find((u) => u.id === 'hero' && u.alive);
      if (heroU?.stats) {
        heroU.stats.energy = Math.min(heroU.stats.maxEnergy ?? 100, (heroU.stats.energy ?? 0) + karmaStartEn);
      }
    }
    if (hasCampfireWarmth) {
      for (const u of homeUnits) {
        if (u.alive && u.stats) {
          u.stats.energy = Math.min(u.stats.maxEnergy ?? 100, (u.stats.energy ?? 0) + 10);
        }
      }
    }
    const minELv = Math.min(...enemyUnits.map((u) => u.level || 1));
    const maxELv = Math.max(...enemyUnits.map((u) => u.level || 1));
    const lvTag = minELv === maxELv ? `Cấp ${minELv}` : `Cấp ${minELv}–${maxELv}`;
    this._setLog(`Khai chiến! ${combat.encounterName} · Địch ${lvTag}`);
    this.syncButtons();
  }

  _renderBattleBuffs(homeUnits, synergies, extra = {}) {
    const el = this.ui.buffsEl;
    if (!el) return;
    el.replaceChildren();
    el.hidden = true;

    const active = Array.isArray(synergies?.active) ? synergies.active : [];
    const starred = homeUnits.filter((u) => (u.stars || 1) > 1);
    let extraCount = 0;

    if (active.length) {
      for (const s of active) {
        const chip = document.createElement('span');
        chip.className = 'buff-chip';
        chip.textContent = `${s.name}: ${s.desc}`;
        el.appendChild(chip);
      }
    } else {
      const chip = document.createElement('span');
      chip.className = 'buff-chip muted';
      chip.textContent = `Đội hình ${homeUnits.length}/6 · Chưa bật Kích Duyên (xếp 2+ đồng môn hoặc cặp phái để nhận buff)`;
      el.appendChild(chip);
    }

    if (starred.length) {
      const chip = document.createElement('span');
      chip.className = 'buff-chip star';
      chip.textContent = `Đột Phá Sao: ${starred.map((u) => `${shortUnitName(u)} ${u.stars} Sao`).join(', ')}`;
      el.appendChild(chip);
    }

    if (extra.karmaStartEn > 0 && extra.karmaTier) {
      extraCount++;
      const chip = document.createElement('span');
      chip.className = 'buff-chip';
      chip.textContent = `Nhân Nghĩa · ${extra.karmaTier.name}: Trần Phong +${extra.karmaStartEn} Nộ đầu trận`;
      el.appendChild(chip);
    }

    if (extra.hasCampfireWarmth) {
      extraCount++;
      const chip = document.createElement('span');
      chip.className = 'buff-chip star';
      chip.textContent = 'Hơi Ấm Lửa Trại (Zippo): Toàn đội +10 Nộ đầu trận';
      el.appendChild(chip);
    }

    if (this.ui.buffsBtn) {
      const count = active.length + (starred.length ? 1 : 0) + extraCount;
      this.ui.buffsBtn.textContent = count > 0 ? `Buff (${count})` : 'Buff';
      this.ui.buffsBtn.classList.remove('open');
    }
  }

  _buildSkillBar(homeUnits) {
    this.skillBtnMap.clear();
    const container = this.ui.skillsEl;
    if (!container) return;

    container.replaceChildren();
    container.classList.toggle('compact-6', homeUnits.length > 4);

    // AFK Arena style portrait cards: portrait + HP green bar + MP/Energy gold bar + Ready glow
    for (const u of homeUnits) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'afk-card';
      card.dataset.unitId = u.id;
      card.title = `${u.name} · ${u.skills?.ultimate?.name || 'Tuyệt Kỹ'}`;

      const frame = document.createElement('div');
      frame.className = 'afk-portrait-wrap';

      const img = document.createElement('img');
      img.className = 'afk-portrait';
      img.src = portraitForUnit(u);
      img.alt = shortUnitName(u);
      img.draggable = false;

      const badge = document.createElement('span');
      badge.className = 'afk-ult-badge';
      badge.textContent = 'CHIÊU!';

      const nameEl = document.createElement('span');
      nameEl.className = 'afk-name';
      nameEl.textContent = shortUnitName(u);

      frame.append(img, badge, nameEl);

      // HP bar (green)
      const hpTrack = document.createElement('div');
      hpTrack.className = 'afk-bar hp-bar';
      const hpFill = document.createElement('div');
      hpFill.className = 'afk-bar-fill hp-fill';
      hpFill.style.width = '100%';
      const hpTxt = document.createElement('span');
      hpTxt.className = 'afk-bar-txt';
      hpTxt.textContent = `${Math.round(u.stats?.hp || 0)}`;
      hpTrack.append(hpFill, hpTxt);

      // MP / Nộ bar (gold)
      const mpTrack = document.createElement('div');
      mpTrack.className = 'afk-bar mp-bar';
      const mpFill = document.createElement('div');
      mpFill.className = 'afk-bar-fill mp-fill';
      mpFill.style.width = '0%';
      const mpTxt = document.createElement('span');
      mpTxt.className = 'afk-bar-txt';
      mpTxt.textContent = `0/${u.stats?.maxEnergy || 100}`;
      mpTrack.append(mpFill, mpTxt);

      card.append(frame, hpTrack, mpTrack);
      card.addEventListener('click', () => this.castUltimate(u.id));
      container.appendChild(card);

      this.skillBtnMap.set(u.id, {
        btn: card,
        hpFill,
        hpTxt,
        mpFill,
        mpTxt,
        unit: u,
      });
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
        // Keep combat loop resilient
      }
    }

    if (ev.type === 'damage') {
      const dmgVal = Math.max(0, Math.round((ev.amount || 0) + (ev.absorbed || 0)));
      const srcM = this.metrics.get(ev.actorId);
      if (srcM) srcM.dmg += dmgVal;
      const tgtM = this.metrics.get(ev.targetId);
      if (tgtM) tgtM.taken += dmgVal;
      if (!ev.statusType) {
        this._addBondChargeForActor(ev.actorId, ev.crit ? 5 : 3, 'hit');
      }
    } else if (ev.type === 'heal') {
      const healVal = Math.max(0, Math.round(ev.amount || 0));
      const srcM = this.metrics.get(ev.actorId);
      if (srcM) srcM.heal += healVal;
      this._addBondChargeForActor(ev.actorId, 3, 'heal');
      const healer = this.combat?.units?.find((u) => u.id === ev.actorId);
      const patient = this.combat?.units?.find((u) => u.id === ev.targetId);
      if (healer && patient && healer.id !== patient.id && patient.team === 'home' && patient.hpRatio < 0.35 && !this._callout) {
        this._callout = { text: pickCombatCallout('rescue_heal', healer.name, patient.name), t: 0, dur: 2.0 };
      }
    } else if (ev.type === 'elemental:break') {
      this._addBondChargeForActor(ev.actorId, 6, 'break');
      const src = this.combat?.units?.find((u) => u.id === ev.actorId);
      const tgt = this.combat?.units?.find((u) => u.id === ev.targetId);
      if (src && tgt) {
        this._setLog(`[Ngũ Hành Phá Thế] ${src.name} phá thế ${tgt.name} (Choáng + Phá 18% Giáp)!`);
      }
    } else if (ev.type === 'zippo:grit') {
      this._setLog('[Bản Năng Cascadeur] Trần Phong bật tách Zippo giữ nhịp thở — giũ sạch khống chế & +14 Nộ!');
      this._callout = { text: 'Trần Phong: Giữ nhịp thở — cảnh khó tới đâu cũng chưa gục được!', t: 0, dur: 2.3 };
    } else if (ev.type === 'death') {
      const killerM = this.metrics.get(ev.actorId);
      if (killerM && !this.metrics.has(ev.targetId)) killerM.kills += 1;
    }

    if (ev.type === 'ultimate' || (ev.type === 'skill:cast' && ev.ultimate)) {
      const castM = this.metrics.get(ev.actorId ?? ev.unitId);
      if (castM && ev.type === 'ultimate') castM.ults += 1;
      if (ev.type === 'ultimate') this._addBondChargeForActor(ev.actorId ?? ev.unitId, 14, 'ultimate');
      const actor = this.combat?.units?.find((u) => u.id === (ev.actorId ?? ev.unitId));
      const skillName = ev.name || ev.skillName || ev.skill?.name || actor?.skills?.ultimate?.name || 'Tuyệt Kỹ';
      if (actor) this._setLog(`${actor.name} tung [${skillName}]!`);
    } else if (ev.type === 'bond:combo') {
      const names = Array.isArray(ev.memberNames) && ev.memberNames.length
        ? ev.memberNames.map((n) => String(n).replace(' (hỗ trợ)', '')).join(' · ')
        : `${ev.actorName || 'Đồng đội'} · ${ev.partnerName || ''}`;
      this._setLog(`Hợp Kích: ${ev.name || 'Liên Thủ'} (${names})!`);
      const b = this.activeBond;
      this._callout = {
        text: pickCombatCallout('bond_combo', b?.nameA || ev.actorName || 'Đồng đội', b?.nameB || ev.partnerName || ''),
        t: 0,
        dur: 2.2,
      };
    } else if (ev.type === 'affinity:proc') {
      const actor = this.combat?.units?.find((u) => u.id === ev.actorId);
      const label = ev.name || 'Sinh Tử Bất Phụ';
      this._setLog(`Nội Tại Thân Mật: ${actor?.name || 'Đồng hành'} kích hoạt [${label}]!`);
      this._callout = { text: pickCombatCallout('affinity_proc', actor?.name || 'Đồng hành'), t: 0, dur: 2.4 };
    } else if (ev.type === 'synergy') {
      if (ev.name) this._setLog(`Kích Duyên: ${ev.name}`);
    } else if (ev.type === 'boss:wave') {
      const p = ev.phase || 2;
      this._setLog(p >= 3 ? 'Đợt 3/3 — BOSS TRÙM CUỐI XUẤT TRẬN!' : `Đợt ${p}/3 — Mini Boss ${p} cùng viện binh áp sát!`);
    } else if (ev.type === 'boss:tell') {
      const bossUnit = this.combat?.units?.find((u) => u.id === ev.actorId);
      const bossTitle = bossUnit?.name || 'Boss';
      const tellSkill = ev.skill || ev.name || 'Tuyệt kỹ';
      this._setLog(`[Cảnh báo Boss] ${bossTitle} vận [${tellSkill}]! ${ev.counter || ''}`.trim());
    } else if (ev.type === 'boss:phase') {
      const tag = ev.phase >= 2 ? 'Pha Cuồng Nộ 35% HP' : 'Chuyển Pha Boss';
      this._setLog(`[${tag}] ${ev.name || 'Boss'}: ${ev.dialogue || ev.skill || 'Nội lực bùng phát!'}`);
    } else if (ev.type === 'boss:cast') {
      this._setLog(`[Boss Tung Chiêu] ${ev.name || 'Boss'} thi triển [${ev.skill || 'Tuyệt kỹ'}]!`);
    } else if (ev.type === 'death') {
      const dead = this.combat?.units?.find((u) => u.id === (ev.unitId ?? ev.targetId));
      if (dead) this._setLog(`${dead.name} đã bị hạ gục!`);
    } else if (ev.type === 'result') {
      this._finishBattle(ev.winner === 'home', ev.reason);
    }
  }

  _buildTacticalTips(won, reason, rows, mvp) {
    const tips = [];
    const totalUnits = rows.length;
    const fallen = rows.filter((r) => !r.alive);
    const totalHeal = rows.reduce((s, r) => s + r.heal, 0);
    const avgHpRatio = totalUnits
      ? rows.reduce((s, r) => s + (r.alive ? r.hp / Math.max(1, r.maxHp) : 0), 0) / totalUnits
      : 0;

    if (!won) {
      if (reason === 'timeout') {
        tips.push('Hết giờ giao đấu: ưu tiên nâng cấp Công / Chí Mạng trong Cây Kỹ Năng hoặc thêm đồng hành sát thương (Đường Môn, Cái Bang).');
      }
      if (fallen.length) {
        const tankiest = [...rows].sort((a, b) => b.taken - a.taken)[0];
        tips.push(`${tankiest.name} chịu tới ${tankiest.taken.toLocaleString('vi-VN')} sát thương. Hãy đặt tướng Thủ/Cận chiến ở cột 3–4 (tiền tuyến) và kéo tướng tầm xa về cột 1–2.`);
      }
    } else if (fallen.length > 0) {
      tips.push(`${fallen.map((f) => f.name).join(', ')} bị hạ gục trong trận. Cân nhắc kéo vị trí lùi 1 hàng hoặc bổ sung trang bị tăng Sinh Lực / Phòng Thủ.`);
    } else if (avgHpRatio >= 0.7) {
      tips.push(`Đội hình vận hành rất mượt (trung bình còn ${Math.round(avgHpRatio * 100)}% HP), ${mvp ? mvp.name : 'chủ lực'} kiểm soát nhịp trận tốt.`);
    }

    // Backline / squishy exposed tip
    const exposedRanged = rows.find((r) => r.range >= 2 && r.startX >= 2 && r.taken > r.dmg * 0.6);
    if (exposedRanged) {
      tips.push(`${exposedRanged.name} đánh tầm xa (${exposedRanged.range} ô) nhưng đang đứng quá sát tiền tuyến — kéo về cột 1–2 sẽ tránh bị địch áp sát sớm.`);
    }

    if (totalUnits < 4) {
      tips.push(`Đội hình hiện có ${totalUnits}/6 vị trí. Hãy ghé Đội Hình → Chiêu Mộ thêm đồng hành để tăng hỏa lực và mở Kích Duyên / Trận Pháp.`);
    } else if (this._activeSynergyCount === 0) {
      tips.push('Chưa kích hoạt Kích Duyên hay Trận Pháp nào — xếp 2+ đồng môn hoặc cặp phái tương hỗ (Thiếu Lâm + Võ Đang, Cái Bang + Đường Môn...) để nhận buff toàn đội.');
    }

    if (totalHeal === 0 && (!won || avgHpRatio < 0.6)) {
      tips.push('Đội hình chưa có nguồn hồi máu — ghép thêm đồng hành phái Nga Mi sẽ giúp trụ giao tranh dài hơi trước Boss.');
    }

    return tips.slice(0, 3);
  }

  _renderBattleResult(won, reason, msg) {
    const elapsed = Math.max(1, Math.round(this.combat?.elapsed || 0));
    const homeUnits = (this.combat?.units || []).filter((u) => u.team === 'home');
    const enemyUnits = (this.combat?.units || []).filter((u) => u.team === 'enemy');
    const aliveHome = homeUnits.filter((u) => u.alive).length;
    const aliveEnemy = enemyUnits.filter((u) => u.alive).length;

    if (this.ui.resultBanner) {
      this.ui.resultBanner.textContent = won ? 'CHIẾN THẮNG!' : 'THẤT BẠI!';
      this.ui.resultBanner.classList.toggle('defeat', !won);
    }
    if (this.ui.resultMeta) {
      this.ui.resultMeta.textContent = `Thời gian: ${elapsed}s · Ta còn ${aliveHome}/${homeUnits.length} · Địch còn ${aliveEnemy}/${enemyUnits.length}`;
    }
    if (this.ui.resultMsg) {
      this.ui.resultMsg.textContent = msg;
    }
    if (this.ui.btnContinue) {
      this.ui.btnContinue.hidden = !won;
    }
    if (this.ui.btnRetry) {
      this.ui.btnRetry.classList.toggle('primary', !won);
      this.ui.btnRetry.classList.toggle('subtle', Boolean(won));
    }

    const rows = homeUnits.map((u) => {
      const m = this.metrics.get(u.id) || {
        id: u.id, name: shortUnitName(u), fullName: u.name, portrait: portraitForUnit(u),
        role: u.role, sect: u.sect, range: u.stats?.attackRange || 1, startX: 0,
        dmg: 0, taken: 0, heal: 0, kills: 0, ults: 0,
      };
      const score = m.dmg + m.taken * 0.45 + m.heal * 0.85 + m.kills * 120;
      return {
        ...m,
        alive: Boolean(u.alive),
        hp: Math.max(0, Math.round(u.stats?.hp || 0)),
        maxHp: Math.max(1, Math.round(u.stats?.maxHp || 1)),
        score,
      };
    });
    rows.sort((a, b) => b.score - a.score);
    const mvp = rows[0] || null;
    const maxDmg = Math.max(1, ...rows.map((r) => r.dmg));
    const maxTaken = Math.max(1, ...rows.map((r) => r.taken));
    const maxHeal = Math.max(1, ...rows.map((r) => r.heal));

    // 1. MVP Card
    if (this.ui.resultMvp && mvp) {
      const highlights = [`Sát thương: ${mvp.dmg.toLocaleString('vi-VN')}`];
      if (mvp.taken > 0) highlights.push(`Chống chịu: ${mvp.taken.toLocaleString('vi-VN')}`);
      if (mvp.heal > 0) highlights.push(`Hồi phục: ${mvp.heal.toLocaleString('vi-VN')}`);
      if (mvp.kills > 0) highlights.push(`Hạ gục: ${mvp.kills}`);
      this.ui.resultMvp.innerHTML = `
        <img class="mvp-avatar" src="${mvp.portrait}" alt="${mvp.name}" />
        <div class="mvp-info">
          <div><span class="mvp-badge">MVP</span><span class="mvp-name">${mvp.fullName}</span></div>
          <div class="mvp-sub">${highlights.join(' · ')}</div>
        </div>
      `;
    }

    // 2. Per-unit Stats Table
    if (this.ui.resultStats) {
      this.ui.resultStats.replaceChildren();
      for (const r of rows) {
        const rowEl = document.createElement('div');
        rowEl.className = 'stat-row' + (mvp && r.id === mvp.id ? ' is-mvp' : '');
        const dmgPct = Math.round((r.dmg / maxDmg) * 100);
        const tankPct = Math.round((r.taken / maxTaken) * 100);
        const healPct = r.heal > 0 ? Math.round((r.heal / maxHeal) * 100) : 0;
        const statusTag = r.alive ? '' : ' (Ngã)';
        const healLine = r.heal > 0 ? `<div class="stat-bar-track"><div class="stat-bar-heal" style="width:${healPct}%"></div></div>` : '';
        const numParts = [`Công ${r.dmg.toLocaleString('vi-VN')}`, `Thủ ${r.taken.toLocaleString('vi-VN')}`];
        if (r.heal > 0) numParts.push(`Hồi ${r.heal.toLocaleString('vi-VN')}`);
        if (r.ults > 0) numParts.push(`${r.ults} chiêu`);

        rowEl.innerHTML = `
          <img class="stat-avatar" src="${r.portrait}" alt="${r.name}" />
          <div class="stat-body">
            <div class="stat-top">
              <span>${r.name}${statusTag}</span>
              <span class="stat-nums">${numParts.join(' · ')}</span>
            </div>
            <div class="stat-bars">
              <div class="stat-bar-track"><div class="stat-bar-dmg" style="width:${dmgPct}%"></div></div>
              <div class="stat-bar-track"><div class="stat-bar-tank" style="width:${tankPct}%"></div></div>
              ${healLine}
            </div>
          </div>
        `;
        this.ui.resultStats.appendChild(rowEl);
      }
    }

    // 3. Tactical Tips + Defeat Quick-Upgrade Shortcuts
    if (this.ui.resultTips) {
      this.ui.resultTips.replaceChildren();
      const tips = this._buildTacticalTips(won, reason, rows, mvp);
      for (const tip of tips) {
        const li = document.createElement('li');
        li.textContent = tip;
        this.ui.resultTips.appendChild(li);
      }
      if (!won && typeof this.ui.onDefeatShortcut === 'function') {
        const coach = document.createElement('div');
        coach.className = 'defeat-coach-bar';
        const actions = [
          ['bag', 'Lò Rèn & Cường Hóa'],
          ['hero', 'Tâm Pháp & Tiềm Năng'],
          ['camp', 'Lửa Trại & Trận Pháp'],
          ['party', 'Đội Hình & Đột Phá'],
        ];
        for (const [tabKey, label] of actions) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'defeat-coach-btn';
          btn.textContent = label;
          btn.addEventListener('click', () => this.ui.onDefeatShortcut(tabKey));
          coach.appendChild(btn);
        }
        this.ui.resultTips.appendChild(coach);
      }
    }
  }

  _finishBattle(won, reason) {
    if (!this.state || this.state.over) return;
    this.state.over = true;
    this.state.won = Boolean(won);

    const msg = won
      ? 'Đội hình đã hạ gục toàn bộ đối thủ!'
      : reason === 'timeout'
        ? 'Hết giờ giao đấu. Hãy nâng cấp trang bị hoặc sắp xếp lại trận hình.'
        : 'Đội hình đã gục ngã. Hãy cường hóa đồng hành hoặc xếp lại trận hình rồi thử lại.';

    this._setLog(msg);
    this.paused = false;
    this._syncPauseBtn();
    this.clearInspect();
    this.syncButtons();
    this._renderBattleResult(won, reason, msg);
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
    this.paused = false;
    this._inspectedUnitId = null;
    this._syncPauseBtn();
    this.clearInspect();
  }

  _syncPauseBtn() {
    const btn = this.ui?.pauseBtn;
    if (!btn) return;
    btn.textContent = this.paused ? 'Tiếp' : 'Dừng';
    btn.classList.toggle('paused', this.paused);
  }

  togglePause() {
    if (!this.combat || this.state?.over) return false;
    this.paused = !this.paused;
    this._syncPauseBtn();
    if (this.paused) {
      this._setLog('Đã tạm dừng trận đấu. Chạm vào nhân vật hoặc Boss để xem chỉ số & hiệu ứng.');
    } else {
      this._setLog('Tiếp tục giao đấu!');
    }
    return this.paused;
  }

  inspectUnit(unitId) {
    this._inspectedUnitId = unitId || null;
    this._lastInspectHtml = '';
    if (this.renderer) this.renderer.inspectedUnitId = this._inspectedUnitId;
    this._renderInspectCard();
  }

  clearInspect() {
    this._inspectedUnitId = null;
    this._lastInspectHtml = '';
    if (this.renderer) this.renderer.inspectedUnitId = null;
    if (this.ui?.inspectEl) this.ui.inspectEl.hidden = true;
  }

  _renderInspectCard() {
    const box = this.ui?.inspectEl;
    if (!box) return;
    if (!box._inspectDelegatedBound) {
      box._inspectDelegatedBound = true;
      box.addEventListener('pointerdown', (e) => {
        if (e.target?.closest?.('#btn-inspect-close')) {
          e.stopPropagation();
          this.clearInspect();
        }
      });
    }
    if (!this._inspectedUnitId || !this.combat?.units) {
      box.hidden = true;
      return;
    }
    const u = this.combat.units.find((x) => x.id === this._inspectedUnitId && x.alive);
    if (!u) {
      this.clearInspect();
      return;
    }
    const st = u.stats || {};
    const hp = Math.max(0, Math.round(st.hp || 0));
    const maxHp = Math.max(1, Math.round(st.maxHp || 1));
    const shield = Math.max(0, Math.round(u.shield || 0));
    const mp = Math.max(0, Math.floor(st.energy || 0));
    const maxMp = Math.max(1, Math.round(st.maxEnergy || 100));
    const atk = Math.round(Math.max(st.physicalAtk || 0, st.magicalAtk || 0));
    const def = Math.round(((st.physicalDef || 0) + (st.magicalDef || 0)) * 0.5);
    const critPct = Math.round((st.critRate || 0) * 100);
    const rangeCells = Math.max(1, Math.round(st.attackRange || 1));
    const ROLE_VN = {
      Tanker: 'Đỡ Đòn',
      Fighter: 'Đấu Sĩ',
      Assassin: 'Sát Thủ',
      Marksman: 'Xạ Thủ',
      Healer: 'Hỗ Trợ',
    };
    const rawRole = u.combatRole || u.role || 'Fighter';
    const roleLabel = ROLE_VN[rawRole] || rawRole;
    const teamTag = u.team === 'home' ? 'Phe Ta' : (u.isBoss ? 'BOSS' : 'Phe Địch');
    const elemTag = u.element ? ` · Hệ ${u.element}` : '';
    const STATUS_VN = {
      stun: 'Choáng', freeze: 'Đóng Băng', slow: 'Làm Chậm', haste: 'Tăng Tốc',
      bleed: 'Chảy Máu', poison: 'Trúng Độc', burn: 'Thiêu Đốt',
      internal_injury: 'Nội Thương (-Hồi)', shield: 'Khiên',
      attack_up: 'Tăng Công', attack_down: 'Giảm Công',
      physical_defense_down: 'Phá Giáp', magical_defense_down: 'Phá Nội Phòng',
      dodge_up: 'Tăng Né', accuracy_down: 'Giảm Chính Xác',
      crit_up: 'Tăng Bạo', lifesteal_up: 'Hút Máu', melee_reflect: 'Phản Đòn',
      regen: 'Hồi Phục', root: 'Trói Chân', silence: 'Câm Lặng',
      taunt: 'Khiêu Khích', charm: 'Mê Hoặc',
    };
    const activeFx = (u.statusEffects || [])
      .filter((s) => (s.remaining ?? 0) > 0)
      .slice(0, 5)
      .map((s) => `${STATUS_VN[s.type] || s.type} (${Math.ceil(s.remaining)}s)`);
    const bossRuleKey = u.isBoss ? (bossGuide(u.characterId, 'dai-viet') ? u.characterId : this._bossRuleId) : null;
    const guide = bossRuleKey ? bossGuide(bossRuleKey, 'dai-viet') : null;
    const nextHtml = `
      <div class="inspect-head">
        <div>
          <strong>${u.name}</strong>
          <span class="inspect-tag ${u.team === 'home' ? 'ally' : (u.isBoss ? 'boss' : 'enemy')}">${teamTag} · ${roleLabel}${elemTag}</span>
        </div>
        <button type="button" class="inspect-close-btn" id="btn-inspect-close" aria-label="Đóng">Đóng</button>
      </div>
      <div class="inspect-stats">
        <span>HP: <b>${hp.toLocaleString('vi-VN')}/${maxHp.toLocaleString('vi-VN')}</b>${shield > 0 ? ` (+${shield} Khiên)` : ''}</span>
        <span>Nộ: <b>${mp}/${maxMp}</b> · Tầm: <b>${rangeCells} ô</b></span>
        <span>Công: <b>${atk}</b> · Thủ: <b>${def}</b> · Bạo: <b>${critPct}%</b></span>
      </div>
      <div class="inspect-fx">${activeFx.length ? `Hiệu ứng: ${activeFx.join(' · ')}` : 'Hiệu ứng: Chưa có buff/debuff đặc biệt'}</div>
      ${guide ? `<div class="inspect-boss-tip">Cơ chế Boss: ${guide.text}</div>` : ''}
    `;
    if (this._lastInspectHtml !== nextHtml) {
      box.innerHTML = nextHtml;
      this._lastInspectHtml = nextHtml;
    }
    box.hidden = false;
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

  _syncOrderBtn() {
    const btn = this.ui?.orderBtn;
    if (!btn) return;
    const labels = {
      balanced: 'Lệnh: Cân',
      flank: 'Lệnh: Đột Kích',
      protect: 'Lệnh: Hộ Vệ',
    };
    btn.textContent = labels[this.tacticalOrder] || 'Lệnh: Cân';
    btn.classList.toggle('order-flank', this.tacticalOrder === 'flank');
    btn.classList.toggle('order-protect', this.tacticalOrder === 'protect');
  }

  cycleTacticalOrder() {
    const seq = ['balanced', 'flank', 'protect'];
    const next = seq[(seq.indexOf(this.tacticalOrder) + 1) % seq.length];
    this.tacticalOrder = next;
    if (this.combat?.setTacticalOrder) this.combat.setTacticalOrder(next);
    this._syncOrderBtn();
    const desc = {
      balanced: 'Chiến Lệnh [Cân Bằng]: Toàn đội chiến đấu theo vai trò mặc định.',
      flank: 'Chiến Lệnh [Đột Kích Hậu Tuyến]: Chủ lực ưu tiên đánh hậu tuyến địch (+10% Bạo kích hàng sau)!',
      protect: 'Chiến Lệnh [Hộ Vệ Chủ Lực]: Tiền tuyến chặn Sát thủ địch, hàng sau giảm 12% sát thương!',
    };
    this._setLog(desc[next]);
    return next;
  }

  castUltimate(id) {
    if (!this.combat || this.combat.finished) return false;
    return Boolean(this.combat.orderUltimate(id));
  }

  _findBondPartners() {
    if (!this.activeBond || !this.combat?.units) return [];
    const findU = (uid) => {
      const exact = this.combat.units.find((u) => u.team === 'home' && u.id === uid);
      if (exact) return exact;
      if (uid === 'kha_van') return this.combat.units.find((u) => u.team === 'home' && (u.id === 'kv' || u.storyActorId === 'kha_van'));
      // Exclude Kha Vân ('kv') from templateId fallback so companion_06 does not collide with Kha Vân
      return this.combat.units.find((u) => u.team === 'home' && u.id !== 'kv' && u.templateId === uid);
    };
    const ids = Array.isArray(this.activeBond.unitIds) && this.activeBond.unitIds.length >= 2
      ? this.activeBond.unitIds
      : [this.activeBond.unitIdA, this.activeBond.unitIdB, this.activeBond.unitIdC].filter(Boolean);
    return ids.map(findU);
  }

  _addBondChargeForActor(actorId, amount, source = 'hit') {
    if (!this.activeBond || this.bondCooldown > 0 || !this.combat) return;
    const partners = this._findBondPartners();
    if (partners.length < 2 || !partners.every((u) => u?.alive)) return;
    if (!partners.some((u) => u.id === actorId)) return;

    const now = this.combat.elapsed || 0;
    const maxC = this.activeBond.maxCharge || 140;
    if (source === 'hit' || source === 'heal') {
      const lastT = this._bondLastHitAt?.get(actorId) ?? -9;
      if (now - lastT < 0.45) return; // Throttle multi-hit AoE bursts
      this._bondLastHitAt?.set(actorId, now);
    }

    let gain = amount;
    if (source === 'ultimate') {
      // Liên Chiêu Cộng Hưởng: two different bonded members casting Ultimates within 4.5s earn +12 bonus!
      if (this._bondLastUlt && this._bondLastUlt.actorId !== actorId && (now - this._bondLastUlt.at) <= 4.5) {
        gain += 12;
        this._bondLastUlt = null;
        this._setLog('Liên Chiêu Cộng Hưởng! Thanh Hợp Kích tăng tốc (+12)!');
      } else {
        this._bondLastUlt = { actorId, at: now };
      }
    }
    this.bondCharge = Math.min(maxC, this.bondCharge + gain);
  }

  castBondCombo() {
    if (!this.combat || this.combat.finished || !this.activeBond || this.bondCooldown > 0) return false;
    const partners = this._findBondPartners();
    if (partners.length < 2 || !partners.every((u) => u?.alive && !u.stunned && !u.silenced)) return false;
    const maxC = this.activeBond.maxCharge || 140;
    if (this.bondCharge < maxC) return false;
    const comboDef = this.activeBond.combo;
    // For magical-scaling team heal bond combos (e.g. Thanh Liên Cửu Chuyển), pick the highest-magicalAtk partner as actor
    const isMagHeal = Array.isArray(comboDef?.effects) && comboDef.effects.some((e) => (e.type === 'heal' || e.type === 'regen') && e.scalingStat === 'magicalAtk');
    let ordered = [...partners];
    if (isMagHeal) {
      ordered.sort((a, b) => (b.stats?.magicalAtk || 0) - (a.stats?.magicalAtk || 0));
    }
    const [uA, uB, uC] = ordered;
    const ok = this.combat.executeCustomBondCombo(uA, uB, comboDef, uC || null);
    if (!ok) return false;
    this.bondCharge = 0;
    this.bondCooldown = 10.0;
    this._bondLastUlt = null;
    this.bondCasts += 1;
    const bonusTxt = this.activeBond.bonusPct > 0 ? ` (+${this.activeBond.bonusPct}% Duyên Phận)` : '';
    const who = partners.map((u) => shortUnitName(u)).join(' · ');
    this._setLog(`Hợp Kích [${this.activeBond.name}]${bonusTxt} — ${who} liên thủ!`);
    this.syncButtons();
    return true;
  }

  syncButtons() {
    if (!this.combat) return;
    if (this.ui.roundEl) {
      const sec = Math.floor(this.combat.elapsed || 0);
      const aliveHome = this.combat.units.filter((u) => u.team === 'home' && u.alive).length;
      const aliveEnemy = this.combat.units.filter((u) => u.team === 'enemy' && u.alive).length;
      const bp = this.combat.bossPhase || 0;
      const waveTag = bp > 0
        ? `Đợt ${bp}/3 · ${bp < 3 ? `Mini Boss ${bp}` : 'Boss Cuối'} · `
        : '';
      this.ui.roundEl.textContent = `${waveTag}${sec}s · Ta ${aliveHome} vs Địch ${aliveEnemy}${this.paused ? ' · TẠM DỪNG' : ''}`;
    }

    for (const [, entry] of this.skillBtnMap.entries()) {
      const u = entry.unit;
      const alive = Boolean(u?.alive);
      const hp = Math.max(0, Math.round(u?.stats?.hp || 0));
      const maxHp = Math.max(1, Math.round(u?.stats?.maxHp || 1));
      const hpPct = alive ? Math.max(0, Math.min(100, (hp / maxHp) * 100)) : 0;

      const energy = Math.max(0, Math.floor(u?.stats?.energy || 0));
      const maxE = Math.max(1, u?.stats?.maxEnergy || 100);
      const mpPct = alive ? Math.max(0, Math.min(100, (energy / maxE) * 100)) : 0;

      const ready = alive && Boolean(this.combat.readySkillFor(u));
      entry.btn.disabled = !ready;
      entry.btn.classList.toggle('ready', ready);
      entry.btn.classList.toggle('ko', !alive);

      entry.hpFill.style.width = `${hpPct.toFixed(1)}%`;
      entry.hpTxt.textContent = alive ? `${hp}` : '0';
      entry.mpFill.style.width = `${mpPct.toFixed(1)}%`;
      entry.mpTxt.textContent = alive ? `${energy}/${maxE}` : 'KO';
    }

    const btnBond = this.ui.btnBond;
    if (btnBond) {
      if (!this.activeBond) {
        btnBond.hidden = true;
      } else {
        btnBond.hidden = false;
        const partners = this._findBondPartners();
        const allAlive = partners.length >= 2 && partners.every((u) => u?.alive);
        const anyControlled = allAlive && partners.some((u) => u.stunned || u.silenced);
        const maxC = Math.max(1, this.activeBond.maxCharge || 140);
        const curC = Math.min(maxC, Math.floor(this.bondCharge));
        const pct = allAlive ? Math.max(0, Math.min(100, (curC / maxC) * 100)) : 0;
        const ready = allAlive && !anyControlled && curC >= maxC && this.bondCooldown <= 0;
        btnBond.disabled = !ready;
        btnBond.classList.toggle('ready', ready);
        btnBond.classList.toggle('ko', !allAlive);
        if (this.ui.bondImgA && this.ui.bondImgA.getAttribute('src') !== this.activeBond.portraitA) {
          this.ui.bondImgA.src = this.activeBond.portraitA;
        }
        if (this.ui.bondImgB && this.ui.bondImgB.getAttribute('src') !== this.activeBond.portraitB) {
          this.ui.bondImgB.src = this.activeBond.portraitB;
        }
        if (this.ui.bondImgC) {
          if (this.activeBond.portraitC) {
            if (this.ui.bondImgC.getAttribute('src') !== this.activeBond.portraitC) {
              this.ui.bondImgC.src = this.activeBond.portraitC;
            }
            this.ui.bondImgC.hidden = false;
          } else {
            this.ui.bondImgC.hidden = true;
          }
        }
        if (this.ui.bondTitle) {
          const bonusTag = this.activeBond.bonusPct > 0 ? ` · ${this.activeBond.tier.label} +${this.activeBond.bonusPct}%` : ` · ${this.activeBond.tier.label}`;
          this.ui.bondTitle.textContent = `${this.activeBond.name}${bonusTag}`;
        }
        if (this.ui.bondSub) {
          this.ui.bondSub.textContent = !allAlive
            ? 'Đã gục'
            : this.bondCooldown > 0
              ? `Hồi ${Math.ceil(this.bondCooldown)}s`
              : anyControlled
                ? 'Bị khống chế'
                : ready
                  ? 'KÍCH HOẠT!'
                  : `${curC}/${maxC}`;
        }
        if (this.ui.bondFill) this.ui.bondFill.style.width = `${pct.toFixed(1)}%`;
      }
    }
    if (this._inspectedUnitId) this._renderInspectCard();
  }

  update(dt) {
    if (!this.combat || this.state?.over) return;
    if (this.paused) {
      this._lastDt = 0;
      return;
    }
    const raw = Math.min(CONFIG.TIME.MAX_FRAME_DELTA, Math.max(0, Number(dt) || 0));
    const scaled = raw * this.speed;
    this._lastDt = scaled;
    this._acc += scaled;

    const step = CONFIG.TIME.FIXED_STEP;
    let steps = 0;
    while (this._acc >= step && steps < CONFIG.TIME.MAX_STEPS_PER_FRAME && !this.combat.finished) {
      this.combat.update(step);
      // Reworked Bond Charge: 0 passive drip — must earn charge via active hits/heals/ult-chains!
      if (this.activeBond && this.bondCooldown > 0) {
        this.bondCooldown = Math.max(0, this.bondCooldown - step);
      }
      this._acc -= step;
      steps += 1;
    }

    if (this.combat.finished && !this.state.over) {
      this._finishBattle(this.combat.winner === 'home', this.combat.resultReason);
    }

    if (this._cutIn) { this._cutIn.t += raw; if (this._cutIn.t >= this._cutIn.dur) this._cutIn = null; }
    if (this._phaseBanner) { this._phaseBanner.t += raw; if (this._phaseBanner.t >= this._phaseBanner.dur) this._phaseBanner = null; }
    if (this._callout) { this._callout.t += raw; if (this._callout.t >= this._callout.dur) this._callout = null; }
    this._uiTimer += raw;
    if (this._uiTimer >= 0.08) {
      this._uiTimer = 0;
      this.syncButtons();
    }
  }

  _getOverlayImg(url) {
    if (!url) return null;
    if (!this._ovImgCache) this._ovImgCache = new Map();
    if (!this._ovImgCache.has(url)) {
      const im = new Image();
      im.src = url;
      this._ovImgCache.set(url, im);
    }
    const im = this._ovImgCache.get(url);
    return im && im.complete && im.naturalWidth > 0 ? im : null;
  }

  _renderCombatOverlays() {
    const ctx = this.canvas?.getContext?.('2d');
    if (!ctx) return;
    const W = this.renderer?.width || this.canvas.width || 756;
    const H = this.renderer?.height || this.canvas.height || 1344;

    // 1. Dual-Portrait Bond Combo Cut-In Splash (skip if BattleRenderer already draws rich diagonal Bond VFX)
    if (this._cutIn && !this.renderer?.bondEffects?.length) {
      const c = this._cutIn;
      const p = c.t / c.dur;
      const alpha = p < 0.16 ? p / 0.16 : p > 0.8 ? (1 - p) / 0.2 : 1;
      const slide = p < 0.18 ? (1 - p / 0.18) * 90 : 0;
      const cy = H * 0.38;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.fillStyle = 'rgba(12, 8, 6, 0.72)';
      ctx.fillRect(0, cy - 58, W, 116);
      const grad = ctx.createLinearGradient(0, cy - 58, W, cy + 58);
      grad.addColorStop(0, 'rgba(180, 118, 28, 0.25)');
      grad.addColorStop(0.5, 'rgba(245, 200, 102, 0.42)');
      grad.addColorStop(1, 'rgba(180, 118, 28, 0.25)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, cy - 54, W, 108);
      ctx.strokeStyle = '#f5d07a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, cy - 56); ctx.lineTo(W, cy - 56);
      ctx.moveTo(0, cy + 56); ctx.lineTo(W, cy + 56);
      ctx.stroke();

      const imgA = this._getOverlayImg(c.portraitA);
      const imgB = this._getOverlayImg(c.portraitB);
      const rPort = Math.min(40, W * 0.09);
      if (imgA) {
        ctx.save();
        ctx.beginPath(); ctx.arc(rPort + 18 - slide, cy, rPort, 0, Math.PI * 2); ctx.clip();
        ctx.drawImage(imgA, 18 - slide, cy - rPort, rPort * 2, rPort * 2);
        ctx.restore();
      }
      if (imgB) {
        ctx.save();
        ctx.beginPath(); ctx.arc(W - rPort - 18 + slide, cy, rPort, 0, Math.PI * 2); ctx.clip();
        ctx.drawImage(imgB, W - rPort * 2 - 18 + slide, cy - rPort, rPort * 2, rPort * 2);
        ctx.restore();
      }
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `800 ${Math.max(15, Math.min(20, Math.round(W * 0.042)))}px "Noto Serif", Georgia, serif`;
      ctx.fillStyle = '#fff3d1';
      ctx.fillText(c.title, W / 2, cy - 11);
      ctx.font = '600 12px sans-serif';
      ctx.fillStyle = '#f8d27d';
      ctx.fillText(c.sub, W / 2, cy + 16);
      ctx.restore();
    }

    // 2. Boss Phase Transition Banner
    if (this._phaseBanner) {
      const b = this._phaseBanner;
      const p = b.t / b.dur;
      const alpha = p < 0.15 ? p / 0.15 : p > 0.8 ? (1 - p) / 0.2 : 1;
      const cy = H * 0.24;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.fillStyle = 'rgba(72, 12, 12, 0.86)';
      ctx.fillRect(0, cy - 34, W, 68);
      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, cy - 34); ctx.lineTo(W, cy - 34);
      ctx.moveTo(0, cy + 34); ctx.lineTo(W, cy + 34);
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `800 ${Math.max(14, Math.min(18, Math.round(W * 0.04)))}px "Noto Serif", Georgia, serif`;
      ctx.fillStyle = '#fee2e2';
      ctx.fillText(b.title, W / 2, cy - 9);
      ctx.font = '500 12px sans-serif';
      ctx.fillStyle = '#fca5a5';
      ctx.fillText(b.sub, W / 2, cy + 14);
      ctx.restore();
    }

    // 3. Companion In-Battle Callout Pill
    if (this._callout) {
      const co = this._callout;
      const p = co.t / co.dur;
      const alpha = p < 0.12 ? p / 0.12 : p > 0.82 ? (1 - p) / 0.18 : 1;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.font = '700 12.5px sans-serif';
      const tw = Math.min(W - 32, Math.max(170, ctx.measureText(co.text).width + 28));
      const bx = (W - tw) / 2;
      const by = H * 0.16;
      ctx.fillStyle = 'rgba(22, 17, 13, 0.88)';
      ctx.strokeStyle = 'rgba(245, 206, 120, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(bx, by, tw, 30, 15); else ctx.rect(bx, by, tw, 30);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fef3c7';
      ctx.fillText(co.text, W / 2, by + 15, tw - 16);
      ctx.restore();
    }

    // 4. Crisp Pause Banner
    if (this.paused && !this.state?.over) {
      ctx.save();
      const label = 'TẠM DỪNG · Chạm tướng hoặc Boss để xem chỉ số';
      ctx.font = '700 14px system-ui, sans-serif';
      const tw = Math.min(W - 32, ctx.measureText(label).width + 30);
      const bx = (W - tw) / 2;
      const by = H * 0.14;
      ctx.fillStyle = 'rgba(15, 11, 8, 0.88)';
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(bx, by, tw, 34, 17); else ctx.rect(bx, by, tw, 34);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, W / 2, by + 17, tw - 16);
      ctx.restore();
    }
  }

  render(_now) {
    if (!this.combat || !this.renderer) return;
    this.renderer.render(this.paused ? 0 : (this._lastDt || 0.016));
    this._renderCombatOverlays();
    this._lastDt = 0;
  }
}
