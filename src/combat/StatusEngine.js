/** Durations and periodic damage use simulation seconds, so pause/time scale work naturally. */
export class StatusEngine {
  constructor({ onPeriodic } = {}) {
    this.onPeriodic = onPeriodic;
  }
  apply(unit, definition) {
    let { type, duration } = definition ?? {};
    if (
      ![
        'poison',
        'burn',
        'internal_injury',
        'bleed',
        'stun',
        'freeze',
        'silence',
        'root',
        'shield',
        'taunt',
        'regen',
        'attack_up',
        'attack_down',
        'dodge_up',
        'accuracy_down',
        'physical_defense_down',
        'magical_defense_down',
        'haste',
        'slow',
        'crit_up',
        'lifesteal_up',
        'melee_reflect',
        'charm'
      ].includes(type) ||
      !Number.isFinite(duration) ||
      duration <= 0
    )
      throw new Error('Hiệu ứng không hợp lệ.');
    if (!unit.alive) return null;
    if (type === 'stun' || type === 'freeze' || type === 'silence') {
      duration *= 1 - (unit.controlResistance ?? 0);
      if (!Number.isFinite(duration) || duration <= 0.05) return null;
    }
    let effect = {
      type,
      remaining: duration,
      ...(definition.sourceId ? { sourceId: definition.sourceId } : {})
    };
    if (
      [
        'internal_injury',
        'attack_up',
        'attack_down',
        'dodge_up',
        'accuracy_down',
        'physical_defense_down',
        'magical_defense_down',
        'haste',
        'slow',
        'crit_up',
        'lifesteal_up',
        'melee_reflect'
      ].includes(type)
    ) {
      if (
        !Number.isFinite(definition.ratio) ||
        definition.ratio < 0 ||
        definition.ratio > 1
      )
        throw new Error('Tỷ lệ hiệu ứng không hợp lệ.');
      const existing = unit.statusEffects.find(
        (e) => e.type === type && e.remaining > 0
      );
      if (existing) {
        existing.ratio = Math.max(existing.ratio, definition.ratio);
        existing.remaining = Math.max(existing.remaining, duration);
        return existing;
      }
      effect.ratio = definition.ratio;
      unit.statusEffects.push(effect);
      return effect;
    }
    if (
      type === 'charm' &&
      (typeof definition.sourceId !== 'string' || !definition.sourceId)
    )
      throw new Error('Thiếu nguồn mê hoặc.');
    if (
      type === 'poison' ||
      type === 'burn' ||
      type === 'bleed' ||
      type === 'regen'
    ) {
      const { damagePerStack, stacks = 1 } = definition;
      if (
        !Number.isFinite(damagePerStack) ||
        damagePerStack < 0 ||
        !Number.isSafeInteger(stacks) ||
        stacks < 1
      )
        throw new Error('Sát thương hiệu ứng không hợp lệ.');
      const maxStacks = type === 'poison' ? 5 : type === 'bleed' ? 3 : 1;
      const existing = unit.statusEffects.find(
        (e) => e.type === type && e.remaining > 0
      );
      if (existing) {
        existing.stacks = Math.min(maxStacks, existing.stacks + stacks);
        existing.remaining = Math.max(existing.remaining, duration);
        existing.damagePerStack = Math.max(
          existing.damagePerStack,
          damagePerStack
        );
        existing.sourceId = definition.sourceId ?? existing.sourceId;
        return existing;
      }
      effect = {
        ...effect,
        stacks: Math.min(stacks, maxStacks),
        damagePerStack,
        tickAccumulator: 0
      };
    } else if (type === 'shield') {
      if (!Number.isFinite(definition.amount) || definition.amount <= 0)
        throw new Error('Giá trị khiên không hợp lệ.');
      effect.amount = definition.amount;
    } else if (type === 'taunt' || type === 'charm') {
      if (typeof definition.sourceId !== 'string' || !definition.sourceId)
        throw new Error('Thiếu nguồn khiêu khích.');
      effect.sourceId = definition.sourceId;
    } else if (type === 'silence' || type === 'root') {
      const existing = unit.statusEffects.find(
        (e) => e.type === type && e.remaining > 0
      );
      if (existing) {
        existing.remaining = Math.max(existing.remaining, duration);
        return existing;
      }
    } else {
      const existing = unit.statusEffects.find(
        (e) => e.type === type && e.remaining > 0
      );
      if (existing) {
        existing.remaining = Math.max(existing.remaining, duration);
        return existing;
      }
      unit.state = 'STUNNED';
    }
    unit.statusEffects.push(effect);
    return effect;
  }
  update(unit, dt) {
    if (!Number.isFinite(dt) || dt < 0)
      throw new Error('Thời gian hiệu ứng không hợp lệ.');
    if (!unit.alive || dt === 0) return;
    let remaining = dt;
    while (remaining > 1e-9 && unit.alive && unit.statusEffects.length) {
      const effects = [...unit.statusEffects];
      const step = Math.min(
        remaining,
        ...effects.map((effect) =>
          Math.min(
            effect.remaining,
            ['poison', 'burn', 'bleed', 'regen'].includes(effect.type)
              ? 1 - effect.tickAccumulator
              : Infinity
          )
        )
      );
      if (!Number.isFinite(step) || step <= 1e-9) {
        unit.statusEffects = unit.statusEffects.filter((e) => e.remaining > 1e-9);
        break;
      }
      for (const effect of effects) {
        effect.remaining = Math.max(0, effect.remaining - step);
        if (
          effect.type === 'poison' ||
          effect.type === 'burn' ||
          effect.type === 'bleed' ||
          effect.type === 'regen'
        )
          effect.tickAccumulator += step;
      }
      remaining = Math.max(0, remaining - step);
      for (const effect of effects) {
        if (
          (effect.type === 'poison' ||
            effect.type === 'burn' ||
            effect.type === 'bleed' ||
            effect.type === 'regen') &&
          effect.tickAccumulator >= 1 - 1e-9 &&
          unit.alive
        ) {
          effect.tickAccumulator = Math.max(0, effect.tickAccumulator - 1);
          if (this.onPeriodic)
            this.onPeriodic(
              unit,
              effect.damagePerStack * effect.stacks,
              effect
            );
          else if (effect.type === 'regen')
            unit.heal(effect.damagePerStack * effect.stacks);
          else unit.takeDamage(effect.damagePerStack * effect.stacks);
        }
      }
      unit.statusEffects = unit.statusEffects.filter(
        (effect) =>
          effect.remaining > 1e-9 &&
          (effect.type !== 'shield' || effect.amount > 0)
      );
    }
    if (unit.alive && !unit.stunned && unit.state === 'STUNNED')
      unit.state = 'IDLE';
  }
  cleanse(
    unit,
    types = [
      'poison',
      'burn',
      'internal_injury',
      'bleed',
      'stun',
      'freeze',
      'silence',
      'root',
      'taunt',
      'charm',
      'accuracy_down',
      'attack_down',
      'slow',
      'physical_defense_down',
      'magical_defense_down'
    ]
  ) {
    unit.statusEffects = unit.statusEffects.filter(
      (e) => !types.includes(e.type)
    );
    if (unit.alive && !unit.stunned && unit.state === 'STUNNED')
      unit.state = 'IDLE';
  }
}
