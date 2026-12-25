import { scalePromotedSkill } from '../data/ProgressionBalance.js';
import { Unit } from './Unit.js';
import { COMPANIONS_BY_ID } from '../data/CompanionsData.js';
import { EQUIPMENT_BY_ID } from '../data/EquipmentData.js';
import { signatureWeaponFor, scaledSignatureStats, signaturePassiveValue } from '../data/SignatureWeaponsData.js';
export class Companion extends Unit {
  constructor(companionId, options = {}) {
    if (!Object.hasOwn(COMPANIONS_BY_ID, companionId)) throw new Error('Đồng đội không tồn tại.');
    const definition = COMPANIONS_BY_ID[companionId];
    super(definition, options);
    this.element=definition.element;this.portrait=definition.portrait;this.tier=options.rank ?? definition.tier;
    if (!Number.isInteger(this.tier) || this.tier < definition.tier || this.tier > 6) throw Error('Bậc đồng hành không hợp lệ.');
    const steps=this.tier-definition.tier, divine=this.tier===6;
    const trainingLv=Math.max(0,Math.min(10,Math.floor(options.trainingLevel??0)));
    this.trainingLevel=trainingLv;
    const boost=(1+steps*.22)*(divine?1.4:1)*(1+trainingLv*.06), skillBoost=(1+steps*.1)*(divine?1.3:1);
    for(const key of ['maxHp','physicalAtk','magicalAtk','physicalDef','magicalDef'])this.stats[key]*=boost;
    this.equippedRelic = options.gearId && EQUIPMENT_BY_ID[options.gearId] ? options.gearId : null;
    if (this.equippedRelic) {
      for (const [k, v] of Object.entries(EQUIPMENT_BY_ID[this.equippedRelic].stats ?? {})) {
        if (k in this.stats) this.stats[k] += v;
      }
    }
    this.signatureLevel = Math.max(0, Math.min(5, Math.floor(Number(options.signatureLevel) || 0)));
    const sigDef = signatureWeaponFor(companionId);
    if (sigDef && this.signatureLevel > 0) {
      for (const [k, v] of Object.entries(scaledSignatureStats(sigDef, this.signatureLevel))) {
        if (k in this.stats) this.stats[k] += v;
      }
      this.signatureWeapon = { ...sigDef, level: this.signatureLevel, passiveValue: signaturePassiveValue(sigDef, this.signatureLevel) };
    } else {
      this.signatureWeapon = null;
    }
    this.stats.hp=this.stats.maxHp;this.promotionSkillBoost=skillBoost;
    for(const skill of Object.values(this.skills))scalePromotedSkill(skill,skillBoost);
    this.biography=definition.biography;this.legacyName=definition.legacyName;
    this.recruitment = structuredClone(definition.recruitment);
  }
}
