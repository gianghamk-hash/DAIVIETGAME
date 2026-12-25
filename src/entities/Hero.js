import { ATTRIBUTE_BONUSES, SECT_PASSIVES } from '../data/ProgressionBalance.js';
import { Unit } from './Unit.js';
import { HERO_SKILLS, HERO_MMA_UNTRAINED_SKILL } from '../data/HeroSkillsData.js';
import { SECTS } from '../data/SectsData.js';
import { SKILLS_BY_ID } from '../data/SkillTreeData.js';
import { EQUIPMENT_BY_ID, EQUIPMENT_SETS } from '../data/EquipmentData.js';
import { enhancedGearStats } from '../data/GearCatalog.js';
import { signatureWeaponFor, scaledSignatureStats, signaturePassiveValue } from '../data/SignatureWeaponsData.js';
import { createHeroBuild, normalizeHeroBuild, allocateSkill, allocateAttribute, equipItem } from './HeroBuild.js';
const ROLES = { ThieuLam: 'Tank', VoDang: 'SubTank', CaiBang: 'Bruiser', NgaMi: 'Healer', DuongMon: 'RangedDPS' };
const UNTRAINED={baseStats:{...SECTS.ThieuLam.baseStats,maxHp:1450,hp:1450,physicalAtk:75,magicalAtk:20,physicalDef:55,magicalDef:40,attackSpeed:.85,blockRate:0,attackRange:1},growthPerLevel:SECTS.ThieuLam.growthPerLevel};
const BASIC_SKILLS={
  autoAttack:{id:'untrained_attack',icon:'assets/images/skills7/untrained_attack.webp',description:'Quyền cước MMA cơ bản gây 100% ngoại công lên địch gần nhất; nhận 15 nộ.',name:'Quyền Cước MMA',type:'physical',targetType:'nearest_enemy',dmgMultiplier:1,energyGain:15,effects:[]},
  ultimate:{...HERO_MMA_UNTRAINED_SKILL,effects:HERO_MMA_UNTRAINED_SKILL.effects.map(e=>({...e}))}
};
export class Hero extends Unit {
  constructor(sectId, { name = 'Tiểu Hiệp', profile, inventory = [], enhancements = {}, reforges = {}, signatureLevel = 0, ...options } = {}) {
    if (sectId!==null&&!Object.hasOwn(SECTS, sectId)) throw new Error('Môn phái chưa được hỗ trợ.');
    const build = normalizeHeroBuild(profile ?? createHeroBuild({ sect: sectId, name, level: options.level ?? 1 }), inventory);
    if (build.sect !== sectId) throw new Error('Hồ sơ không khớp môn phái chiến đấu.');
    const sect = sectId===null?UNTRAINED:SECTS[sectId];
    super({ id: 'hero', name: build.name, sect: sectId, role: ROLES[sectId]??'Bruiser', baseStats: sect.baseStats,
      growthPerLevel: sect.growthPerLevel }, { ...options, id: options.id ?? 'hero', level: build.level });
    this.passive = structuredClone(sect.passive??null); this.skills = structuredClone(sectId===null?BASIC_SKILLS:HERO_SKILLS[sectId]);
    this.profile = build; this.inventory = structuredClone(inventory);
    this.attributes = structuredClone(build.attributes); this.allocatedSkills = [...build.allocatedSkills];
    this.equippedGear = structuredClone(build.equippedGear); this.activeEquipmentSets = [];
    const add = bonuses => { for (const [key, amount] of Object.entries(bonuses)) this.stats[key] += amount; };
    const a = this.attributes;
    for (const [key, count] of Object.entries(a)) add(Object.fromEntries(Object.entries(ATTRIBUTE_BONUSES[key]).map(([stat, value]) => [stat, value * count])));
    for (const id of this.allocatedSkills) {
      const node = SKILLS_BY_ID[id]; add(node.stats);
      if (node.ultimate) this.skills.ultimate = structuredClone(node.ultimate);
    }
    this.gearEnhancements = structuredClone(enhancements ?? {});
    this.gearReforges = structuredClone(reforges ?? {});
    const items = Object.entries(this.equippedGear)
      .filter(([, id]) => Boolean(id && EQUIPMENT_BY_ID[id]))
      .map(([slot, id]) => ({ slot, item: EQUIPMENT_BY_ID[id] }));
    items.forEach(({ slot, item }) => {
      add(enhancedGearStats(item.stats, this.gearEnhancements?.[slot] ?? 0));
      const rf = this.gearReforges?.[slot];
      if (rf?.stats) add(rf.stats);
    });
    const itemList = items.map(x => x.item);
    for (const set of EQUIPMENT_SETS) if (itemList.filter(item => item.setId === (set.setId??set.id)).length >= set.requiredPieces) {
      add(set.stats); this.activeEquipmentSets.push(set.id);
    }
    this.sectPassives = (SECT_PASSIVES[sectId] ?? []).filter(p => build.level >= p.level);
    for (const passive of this.sectPassives) {
      for (const [key, ratio] of Object.entries(passive.ratios ?? {})) this.stats[key] *= 1 + ratio;
      add(passive.stats ?? {});
    }
    this.signatureLevel = Math.max(0, Math.min(5, Math.floor(Number(signatureLevel) || 0)));
    const sigDef = sectId ? signatureWeaponFor(sectId) : null;
    if (sigDef && this.signatureLevel > 0) {
      add(scaledSignatureStats(sigDef, this.signatureLevel));
      this.signatureWeapon = { ...sigDef, level: this.signatureLevel, passiveValue: signaturePassiveValue(sigDef, this.signatureLevel) };
    } else {
      this.signatureWeapon = null;
    }
    this.stats.hp = this.stats.maxHp;
  }
  getBuild() { return structuredClone(this.profile); }
  _replaceBuild(next) {
    if (this.inCombat) throw new Error('Không thể đổi kỹ năng hoặc trang bị trong trận.');
    const replacement = new Hero(this.sect, { profile: next, inventory: this.inventory, enhancements: this.gearEnhancements, reforges: this.gearReforges, signatureLevel: this.signatureLevel, id: this.id, team: this.team });
    // Recompute from base stats, never add bonuses repeatedly to an existing instance.
    for (const key of ['stats', 'skills', 'profile', 'attributes', 'allocatedSkills', 'equippedGear', 'activeEquipmentSets', 'sectPassives', 'signatureLevel', 'signatureWeapon']) this[key] = replacement[key];
    return this.getBuild();
  }
  learnSkill(id) { return this._replaceBuild(allocateSkill(this.profile, id, this.inventory)); }
  allocateAttribute(key) { return this._replaceBuild(allocateAttribute(this.profile, key, this.inventory)); }
  equip(slot, id) { return this._replaceBuild(equipItem(this.profile, slot, id, this.inventory)); }
}
