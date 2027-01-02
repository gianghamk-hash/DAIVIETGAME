import { attackInterval } from './CombatMath.js';
import { bossNextThreshold } from './BossDirector.js';

/**
 * Fixed-step FSM. Windups resolve at impact; dead/invalid targets cancel without spending rage.
 * Supports Hero dual-tier energy skills (v9.9.0):
 *   - 50% MP (50 energy): MMA Skill (Liên Hoàn MMA)
 *   - 100% MP (100 energy): Sect Ultimate Skill (Ngũ Đại Võ Viện)
 */
export class AIBehavior {
  constructor(unit) {
    this.unit = unit;
    this.cooldown = 0;
    this.moveCredit = 0;
    this.action = null;
    this.targetId = null;
    this.mmaUsedInCycle = false;
  }
  update(dt, combat) {
    const unit = this.unit;
    if (!unit.alive) {
      unit.state = 'DEAD';
      this.action = null;
      this.targetId = null;
      return;
    }
    if (unit.stunned) {
      unit.state = 'STUNNED';
      this.action = null;
      this.moveCredit = 0;
      return;
    }
    if(unit.isObject || unit.bossCasting) {unit.state='IDLE';return;}
    if(combat.mission?.control(unit,dt))return;
    this.cooldown = Math.max(0, this.cooldown - dt);
    if (this.action) {
      const { target, skill, ultimate, skillTier } = this.action;
      if (
        !combat.validTarget(unit, target, skill) ||
        !combat.inRange(unit, target, skill)
      ) {
        this.action = null;
        this.targetId = null;
        unit.state = 'IDLE';
        return;
      }
      this.action.remaining -= dt;
      if (this.action.remaining <= 1e-9) {
        if (!ultimate || (unit.stats.energy >= skill.energyCost && !unit.silenced)) {
          if (ultimate) {
            unit.stats.energy = Math.max(
              0,
              unit.stats.energy - skill.energyCost
            );
            combat.manualOrders.delete(unit.id);
            combat.manualSkillOrders?.delete(unit.id);
            if (unit.skills.mmaSkill) {
              this.mmaUsedInCycle = skillTier === 'mma';
            }
          }
          combat.resolveSkill(unit, target, skill, ultimate);
        }
        this.action = null;
        this.cooldown = attackInterval(unit);
        unit.state = unit.alive ? 'IDLE' : 'DEAD';
      }
      return;
    }

    const manualOverride = unit.team === 'home' && combat.manualOrders.has(unit.id);
    const manualTier = manualOverride ? (combat.manualSkillOrders?.get(unit.id) ?? 'auto') : null;
    const mmaSkill = unit.skills.mmaSkill ?? null;
    const ultSkill = unit.skills.ultimate ?? null;
    const canCastUlt = !unit.silenced && Boolean(ultSkill) && unit.stats.energy >= (ultSkill.energyCost ?? Infinity);
    const canCastMma = !unit.silenced && Boolean(mmaSkill) && unit.stats.energy >= (mmaSkill.energyCost ?? Infinity);

    let ultimate = false;
    let skillTier = null;
    let chosenSkill = unit.skills.autoAttack;

    if (!unit.silenced && (unit.team !== 'home' || combat.autoUltimate || manualOverride)) {
      if (manualOverride) {
        if ((manualTier === 'ultimate' || manualTier === 'auto') && canCastUlt) {
          ultimate = true;
          skillTier = 'ultimate';
          chosenSkill = ultSkill;
        } else if ((manualTier === 'mma' || manualTier === 'auto') && canCastMma) {
          ultimate = true;
          skillTier = 'mma';
          chosenSkill = mmaSkill;
        }
      } else {
        // Auto mode
        const effs = ultSkill?.effects ?? [];
        const isHealerUlt =
          (ultSkill?.targetType === 'lowest_hp_ally' || ultSkill?.targetType === 'all_allies') &&
          effs.some((e) => e.type === 'heal') &&
          (ultSkill?.dmgMultiplier ?? 0) <= 0.5;
        const allies = isHealerUlt
          ? combat.units.filter((u) => u.team === unit.team && u.alive && !u.missionAsset)
          : [];
        const allyNeedsHeal = isHealerUlt && allies.some((a) => a.hpRatio < 0.75);

        const activeBosses = (combat.director?.bosses ?? []).filter((b) => b.unit?.alive);
        const bossTelegraphing = activeBosses.some((b) => Boolean(b.tell));
        const bossAlmostDead = activeBosses.length > 0 && activeBosses.every((b) => b.unit.hpRatio <= 0.2);

        if (canCastUlt) {
          let holdUlt = false;
          if (isHealerUlt && !allyNeedsHeal) holdUlt = true;
          if (unit.team === 'home' && combat.autoUltimate) {
            if (!holdUlt && combat.smartHoldStun && effs.some((e) => e.type === 'stun')) {
              const bossNearTelegraph = activeBosses.some((b) => {
                const th = bossNextThreshold(b);
                if (th !== null && b.unit.hpRatio <= th + 0.12) return true;
                if (b.unit.characterId === 'doc_le' && b.phase > 0 && combat.elapsed >= b.next - 4) return true;
                return false;
              });
              if (bossNearTelegraph && !bossTelegraphing && !bossAlmostDead && unit.hpRatio >= 0.35) {
                holdUlt = true;
              }
            }
          }
          if (!holdUlt) {
            ultimate = true;
            skillTier = 'ultimate';
            chosenSkill = ultSkill;
          }
        } else if (canCastMma && unit.team === 'home' && combat.autoUltimate) {
          // Hero with both 50% MMA & 100% Sect Ultimate:
          // Cast 50% MMA immediately to interrupt boss telegraph, or alternate 50% MMA -> 100% Sect Ult
          // (Healer holds MP for 100% heal when an ally is below 75% HP)
          const shouldInterruptBoss = bossTelegraphing && (mmaSkill.effects ?? []).some((e) => e.type === 'stun');
          if (shouldInterruptBoss || (!this.mmaUsedInCycle && !allyNeedsHeal)) {
            ultimate = true;
            skillTier = 'mma';
            chosenSkill = mmaSkill;
          }
        }
      }
    }

    let skill = chosenSkill;
    let target = skill && combat.chooseTarget(unit, skill, !ultimate);
    if (!target && ultimate) {
      ultimate = false;
      skillTier = null;
      skill = unit.skills.autoAttack;
      target = combat.chooseTarget(unit, skill, true);
    }
    this.targetId = target?.id ?? null;
    if (!target) {
      unit.state = 'IDLE';
      this.moveCredit = 0;
      return;
    }
    if (!combat.inRange(unit, target, skill)) {
      if (unit.statusEffects.some((e) => e.type === 'root' && e.remaining > 0)) {
        // Rooted units cannot move or blink, but CAN still attack a valid target already inside their locked range!
        const inRangeFallback = combat.inRangeAlternative(unit, skill);
        if (inRangeFallback) {
          target = inRangeFallback;
          this.targetId = target.id;
        } else {
          unit.state = 'ROOTED';
          this.moveCredit = 0;
          return;
        }
      } else {
        const path = combat.grid.pathToRange(
          unit,
          target,
          combat.range(unit, skill)
        );
        if (path === null) {
          // A rear target may be screened by a tank. Reach a valid alternative instead of freezing.
          target = combat.reachableAlternative(unit, skill);
          this.targetId = target?.id ?? null;
          if (!target) {
            combat.yieldPath(unit, skill);
            combat.records.get(unit.id).blockedTime += dt;
            unit.state = 'IDLE';
            this.moveCredit = 0;
            return;
          }
        }
        const route = combat.grid.pathToRange(
          unit,
          target,
          combat.range(unit, skill)
        );
        if (route?.length) {
          unit.state = 'MOVE';
          const moveSpeedMod = Math.max(
            0.4,
            1 +
              (unit.statusEffects || [])
                .filter((e) => e.remaining > 0 && (e.type === 'haste' || e.type === 'slow'))
                .reduce((s, e) => s + (e.type === 'haste' ? (e.ratio ?? 0.2) : -(e.ratio ?? 0.2)), 0)
          );
          this.moveCredit += dt * unit.stats.moveSpeed * moveSpeedMod;
          if (this.moveCredit >= 1 - 1e-9) {
            this.moveCredit = Math.max(0, this.moveCredit - 1);
            combat.grid.move(unit, route[0]);
          }
          return;
        }
      }
    }
    this.moveCredit = 0;
    if (this.cooldown > 1e-9) {
      unit.state = 'IDLE';
      return;
    }
    unit.state = ultimate ? 'ULTIMATE' : 'ATTACK';
    this.action = { skill, target, ultimate, skillTier, remaining: ultimate ? 0.35 : 0.2 };
    combat.emit({
      type: 'cast',
      actorId: unit.id,
      targetId: target.id,
      skill: skill.name,
      ultimate,
      skillTier
    });
  }
}
