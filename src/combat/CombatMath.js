import { LIMITS, elementMultiplier } from '../data/StrategyData.js';
import { AGILITY_TEMPO } from '../data/ProgressionBalance.js';
import { CONFIG } from '../config.js';
export function modifier(unit, type) {
  return (unit?.statusEffects || [])
    .filter((e) => e.type === type && e.remaining > 0)
    .reduce((sum, e) => sum + (Number.isFinite(e.ratio) ? e.ratio : Number.isFinite(e.value) ? e.value : 0), 0);
}
export function attackInterval(unit) {
  const agility = unit.attributes?.thanPhap ?? 0;
  const speedMod = Math.max(
    0.45,
    1 + modifier(unit, 'haste') - modifier(unit, 'slow')
  );
  return (
    CONFIG.COMBAT.BASE_ATTACK_INTERVAL /
    1000 /
    (1 + agility * AGILITY_TEMPO) /
    (unit.stats.attackSpeed * speedMod)
  );
}
export function calculateDamage(attacker, defender, skill, random) {
  const missed =
    random() <
    Math.min(
      LIMITS.dodge,
      defender.stats.dodgeRate +
        modifier(defender, 'dodge_up') +
        modifier(attacker, 'accuracy_down')
    );
  if (missed) return { amount: 0, missed: true, crit: false, blocked: false };
  const crit =
    random() <
    Math.min(
      LIMITS.crit,
      attacker.stats.critRate + modifier(attacker, 'crit_up') + (attacker._flankCritBonus || 0)
    );
  const blocked = random() < defender.stats.blockRate;
  const physical = skill.type === 'physical';
  const atkMod = Math.max(
    0.35,
    1 + modifier(attacker, 'attack_up') - modifier(attacker, 'attack_down')
  );
  const attack = attacker.stats[physical ? 'physicalAtk' : 'magicalAtk'] * atkMod;
  const defShred = physical
    ? modifier(defender, 'physical_defense_down')
    : modifier(defender, 'magical_defense_down');
  const defense =
    defender.stats[physical ? 'physicalDef' : 'magicalDef'] *
    Math.max(0.25, 1 - defShred);
  const critMultiplier = Math.min(
    LIMITS.critDamage,
    attacker.stats.critDmg
  );
  const frozenBonus = defender.statusEffects.some(
    (e) => e.type === 'freeze' && e.remaining > 0
  )
    ? 1.15
    : 1;
  const amount =
    attack *
    skill.dmgMultiplier *
    elementMultiplier(attacker, defender) *
    (attacker.damageMultiplier ?? 1) *
    (1000 / (1000 + defense * CONFIG.MATH.ARMOR_CONSTANT)) *
    (crit ? critMultiplier : 1) *
    (blocked ? 0.5 : 1) *
    frozenBonus;
  return { amount, missed: false, crit, blocked };
}
export function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(value ^ (value >>> 15), value | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}
