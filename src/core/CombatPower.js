import { Hero } from '../entities/Hero.js';
import { Companion } from '../entities/Companion.js';
import { effectiveSignatureLevel } from './Loot.js';
import { applyAffinityMilestones } from '../data/AffinityMilestones.js';
import { applyBondVariant } from '../data/BondsData.js';
import { sectReady } from '../data/HeroIdentity.js';

/**
 * Deterministic Combat Power (Lực Chiến) formula for any Hero or Companion unit.
 */
export function computeUnitPower(unit) {
  if (!unit?.stats) return 0;
  const st = unit.stats;
  const raw =
    (st.maxHp ?? 0) * 0.22 +
    ((st.physicalAtk ?? 0) + (st.magicalAtk ?? 0)) * 3.8 +
    ((st.physicalDef ?? 0) + (st.magicalDef ?? 0)) * 2.4 +
    (st.critRate ?? 0) * 900 +
    ((st.critDmg ?? 1.5) - 1) * 260 +
    (st.dodgeRate ?? 0) * 650 +
    (st.attackSpeed ?? 1) * 220 +
    (unit.signatureLevel ?? 0) * 180;
  return Math.max(0, Math.round(raw));
}

/**
 * Computes Hero power, per-companion power, and total deployed squad Combat Power.
 */
export function computeTeamPower(session) {
  if (!session?.hero) return { hero: 0, companions: {}, total: 0 };
  const sect = sectReady(session) ? session.hero.sect : null;
  const hero = new Hero(sect, {
    profile: session.hero,
    inventory: session.inventory,
    enhancements: session.loot?.enhancements,
    reforges: session.loot?.reforges,
    signatureLevel: sect ? effectiveSignatureLevel(session, sect) : 0
  });
  const heroPower = computeUnitPower(hero);
  const companions = {};
  let total = heroPower;
  const level = session.hero.level ?? 1;
  for (const id of session.party?.active ?? []) {
    const comp = new Companion(id, {
      level,
      rank: session.party?.ranks?.[id],
      gearId: session.loot?.companionGear?.[id],
      trainingLevel: session.party?.training?.[id] ?? 0,
      signatureLevel: effectiveSignatureLevel(session, id)
    });
    applyBondVariant(comp, session.journey?.bonds?.modes?.[id] ?? 'base');
    applyAffinityMilestones(comp, session.companionsAffinity?.[id] ?? 0);
    const p = computeUnitPower(comp);
    companions[id] = p;
    total += p;
  }
  return { hero: heroPower, companions, total };
}
