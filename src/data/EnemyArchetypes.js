import { deepFreeze } from './DataUtils.js';
import { ENEMY_FACTIONS } from './EnemyFactionsData.js';

const mk = (id, name, type, targetType, dmgMultiplier, effects, extra = {}) => ({
  id,
  name,
  type,
  targetType,
  dmgMultiplier,
  effects,
  ...extra
});

/**
 * 8 human troop classes + 4 Wuxia mechanical/siege contraptions (Cơ Quan & Chiến Xa)
 * fitting Đại Việt historical-wuxia lore (Mặc Gia / Đường Môn / Công thành chiến).
 */
export const ENEMY_ARCHETYPES = deepFreeze({
  // --- 8 Human Troop Archetypes (5 Canonical Tactical Roles: Tanker, Fighter, Assassin, Marksman, Healer) ---
  troop_spear: {
    id: 'troop_spear',
    name: 'Trường Thương Binh',
    kind: 'human',
    element: 'Kim',
    role: 'Đấu sĩ',
    combatRole: 'Fighter',
    attackRange: 2,
    hpMult: 1.0,
    atkMult: 1.0,
    autoAttack: mk('enemy_troop_spear_basic', 'Đâm Thương', 'physical', 'nearest_enemy', 1.0, [], { energyGain: 15 }),
    ultimate: mk('enemy_troop_spear_ult', 'Loạn Thương Xuyên Trận', 'physical', 'front_enemy', 1.55, [
      { type: 'row_damage' },
      { type: 'physical_defense_down', ratio: 0.16, duration: 4 }
    ], { energyCost: 100 })
  },
  troop_saber: {
    id: 'troop_saber',
    name: 'Đao Phủ Xung Kích',
    kind: 'human',
    element: 'Hoa',
    role: 'Đấu sĩ',
    combatRole: 'Fighter',
    attackRange: 1,
    hpMult: 0.98,
    atkMult: 1.08,
    autoAttack: mk('enemy_troop_saber_basic', 'Chém Nặng', 'physical', 'nearest_enemy', 1.05, [], { energyGain: 15 }),
    ultimate: mk('enemy_troop_saber_ult', 'Huyết Đao Trảm', 'physical', 'nearest_enemy', 1.52, [
      { type: 'multi_hit', hits: 2 },
      { type: 'bleed', duration: 4 }
    ], { energyCost: 100 })
  },
  troop_archer: {
    id: 'troop_archer',
    name: 'Cung Thủ Hậu Tuyến',
    kind: 'human',
    element: 'Moc',
    role: 'Xạ thủ',
    combatRole: 'Marksman',
    attackRange: 4,
    hpMult: 0.86,
    atkMult: 1.1,
    autoAttack: mk('enemy_troop_archer_basic', 'Tiễn Xuyên Hậu Tuyến', 'physical', 'backline_enemy', 1.02, [], { energyGain: 16 }),
    ultimate: mk('enemy_troop_archer_ult', 'Mưa Tên Phá Tuyến', 'physical', 'farthest_enemy', 1.62, [
      { type: 'multi_hit', hits: 2 },
      { type: 'slow', ratio: 0.22, duration: 3.5 }
    ], { energyCost: 100 })
  },
  troop_medic: {
    id: 'troop_medic',
    name: 'Quân Y Trị Thương',
    kind: 'human',
    element: 'Thuy',
    role: 'Hỗ trợ',
    combatRole: 'Healer',
    attackRange: 3,
    hpMult: 0.92,
    atkMult: 0.96,
    autoAttack: mk('enemy_troop_medic_basic', 'Châm Cứu Tầm Xa', 'magical', 'nearest_enemy', 0.9, [], { energyGain: 18 }),
    ultimate: mk('enemy_troop_medic_ult', 'Hồi Xuân Dược Trận', 'magical', 'lowest_hp_ally', 0, [
      { type: 'heal', scalingStat: 'magicalAtk', multiplier: 1.55 },
      { type: 'cleanse' },
      { type: 'haste', ratio: 0.18, duration: 4 }
    ], { energyCost: 100 })
  },
  troop_raider: {
    id: 'troop_raider',
    name: 'Khinh Kỵ Đột Kích',
    kind: 'human',
    element: 'Hoa',
    role: 'Sát thủ',
    combatRole: 'Assassin',
    attackRange: 1,
    hpMult: 0.94,
    atkMult: 1.08,
    autoAttack: mk('enemy_troop_raider_basic', 'Đột Kích Sườn', 'physical', 'backline_enemy', 1.04, [], { energyGain: 16 }),
    ultimate: mk('enemy_troop_raider_ult', 'Thiết Kỵ Đoạt Hậu', 'physical', 'farthest_enemy', 1.56, [
      { type: 'blink' },
      { type: 'burn', duration: 3.5 }
    ], { energyCost: 100 })
  },
  troop_duelist: {
    id: 'troop_duelist',
    name: 'Kiếm Sĩ Đối Luyện',
    kind: 'human',
    element: 'Tho',
    role: 'Đấu sĩ',
    combatRole: 'Fighter',
    attackRange: 1,
    hpMult: 1.0,
    atkMult: 1.04,
    autoAttack: mk('enemy_troop_duelist_basic', 'Liên Hoàn Kiếm', 'physical', 'nearest_enemy', 1.0, [], { energyGain: 15 }),
    ultimate: mk('enemy_troop_duelist_ult', 'Phá Chiêu Kiếm Quyết', 'physical', 'lowest_hp_enemy', 1.52, [
      { type: 'multi_hit', hits: 2 },
      { type: 'crit_up', recipient: 'caster', ratio: 0.16, duration: 4 }
    ], { energyCost: 100 })
  },
  troop_heavy: {
    id: 'troop_heavy',
    name: 'Trọng Giáp Khiên Binh',
    kind: 'human',
    element: 'Kim',
    role: 'Đỡ đòn',
    combatRole: 'Tanker',
    attackRange: 1,
    hpMult: 1.18,
    atkMult: 0.92,
    autoAttack: mk('enemy_troop_heavy_basic', 'Đập Khiên', 'physical', 'nearest_enemy', 0.95, [], { energyGain: 15 }),
    ultimate: mk('enemy_troop_heavy_ult', 'Thiết Bích Trấn Sơn', 'physical', 'front_enemy', 1.35, [
      { type: 'shield', recipient: 'caster', maxHpRatio: 0.18, duration: 4.5 },
      { type: 'taunt', duration: 2.2 }
    ], { energyCost: 100 })
  },
  troop_shadow: {
    id: 'troop_shadow',
    name: 'Ám Sát Mật Thám',
    kind: 'human',
    element: 'Moc',
    role: 'Sát thủ',
    combatRole: 'Assassin',
    attackRange: 1,
    hpMult: 0.88,
    atkMult: 1.12,
    autoAttack: mk('enemy_troop_shadow_basic', 'Ám Đao Cắt Hậu', 'physical', 'backline_enemy', 1.04, [], { energyGain: 17 }),
    ultimate: mk('enemy_troop_shadow_ult', 'Ảnh Bộ Đoạt Mệnh', 'physical', 'farthest_enemy', 1.58, [
      { type: 'blink' },
      { type: 'poison', stacks: 2, duration: 4 }
    ], { energyCost: 100 })
  },

  // --- 4 Mechanical / Siege Contraptions (Cơ Quan & Chiến Xa) ---
  mech_chariot: {
    id: 'mech_chariot',
    name: 'Chiến Xa Húc Thành',
    kind: 'mech',
    element: 'Tho',
    role: 'Chiến xa',
    combatRole: 'Tanker',
    attackRange: 1,
    hpMult: 1.22,
    atkMult: 1.04,
    autoAttack: mk('enemy_mech_chariot_basic', 'Bánh Xe Thiết Giáp', 'physical', 'nearest_enemy', 1.05, [], { energyGain: 15 }),
    ultimate: mk('enemy_mech_chariot_ult', 'Chiến Xa Phá Trận', 'physical', 'front_enemy', 1.75, [
      { type: 'row_damage' },
      { type: 'knockback' },
      { type: 'shield', recipient: 'caster', maxHpRatio: 0.16, duration: 5 }
    ], { energyCost: 100 })
  },
  mech_ballista: {
    id: 'mech_ballista',
    name: 'Nỏ Liên Châu Cơ Quan',
    kind: 'mech',
    element: 'Kim',
    role: 'Cơ quan xạ kích',
    combatRole: 'Marksman',
    attackRange: 4,
    hpMult: 0.94,
    atkMult: 1.12,
    autoAttack: mk('enemy_mech_ballista_basic', 'Tiễn Đồng Xuyên Giáp', 'physical', 'backline_enemy', 1.04, [], { energyGain: 16 }),
    ultimate: mk('enemy_mech_ballista_ult', 'Liên Châu Thập Tiễn', 'physical', 'farthest_enemy', 1.7, [
      { type: 'multi_hit', hits: 3 },
      { type: 'physical_defense_down', ratio: 0.22, duration: 4 }
    ], { energyCost: 100 })
  },
  mech_automaton: {
    id: 'mech_automaton',
    name: 'Mộc Nhân Cơ Quan',
    kind: 'mech',
    element: 'Tho',
    role: 'Khôi lỗi',
    combatRole: 'Tanker',
    attackRange: 1,
    hpMult: 1.18,
    atkMult: 1.02,
    autoAttack: mk('enemy_mech_automaton_basic', 'Thiết Côn Trấn', 'physical', 'nearest_enemy', 1.02, [], { energyGain: 15 }),
    ultimate: mk('enemy_mech_automaton_ult', 'Bát Quái Mộc Trận', 'physical', 'enemy_area', 1.65, [
      { type: 'area_damage', width: 3, height: 3 },
      { type: 'stun', duration: 0.8 },
      { type: 'melee_reflect', recipient: 'caster', ratio: 0.22, duration: 4.5 }
    ], { energyCost: 100 })
  },
  mech_firecart: {
    id: 'mech_firecart',
    name: 'Hỏa Pháo Chiến Xa',
    kind: 'mech',
    element: 'Hoa',
    role: 'Pháo hỏa khí',
    combatRole: 'Marksman',
    attackRange: 3,
    hpMult: 1.0,
    atkMult: 1.12,
    autoAttack: mk('enemy_mech_firecart_basic', 'Hỏa Đạn Lưu Huỳnh', 'magical', 'backline_enemy', 1.05, [], { energyGain: 16 }),
    ultimate: mk('enemy_mech_firecart_ult', 'Long Hỏa Phần Thành', 'magical', 'enemy_area', 1.8, [
      { type: 'area_damage', width: 3, height: 3 },
      { type: 'burn', duration: 4.5 },
      { type: 'attack_down', ratio: 0.18, duration: 4 }
    ], { energyCost: 100 })
  }
});

export const MECH_SKINS = Object.freeze([
  'mech_chariot',
  'mech_ballista',
  'mech_automaton',
  'mech_firecart'
]);

/**
 * 5 Elite Affixes applied to milestone Dungeon / Endless Tower / late-chapter elites.
 */
export const ELITE_AFFIXES = deepFreeze([
  { id: 'blood_fury', label: 'Huyết Nộ', hpMult: 1.16, atkMult: 1.14, desc: 'Tăng công và hút máu nhẹ' },
  { id: 'iron_bulwark', label: 'Thiết Bích', hpMult: 1.22, defMult: 1.18, desc: 'Tăng mạnh giáp và sinh lực' },
  { id: 'venom_coat', label: 'Độc Châm', hpMult: 1.14, extraEffect: { type: 'poison', stacks: 2, duration: 4 }, desc: 'Tuyệt chiêu kèm độc sát' },
  { id: 'gale_stride', label: 'Tật Phong', hpMult: 1.12, speedMult: 1.15, desc: 'Tăng 15% tốc độ ra đòn' },
  { id: 'spirit_ward', label: 'Hộ Linh', hpMult: 1.15, mdefMult: 1.28, desc: 'Kháng nội công vượt trội' }
]);

/**
 * Selects a lore-appropriate enemy archetype for a given chapter & slot index.
 * - Chapters 1–4: Human troops only (early story / academy trials).
 * - Chapters 5–12: Adds Mộc Nhân Cơ Quan & Nỏ Liên Châu in select slots.
 * - Chapters 13–24 (siege wars) & Dungeons/Tower: Adds Chiến Xa Húc Thành & Hỏa Pháo Chiến Xa.
 */
export function pickEnemyArchetypeId({ chapter = 1, index = 0, drill = false, dungeonId = null, factionId = null } = {}) {
  if (drill) return 'troop_duelist';
  const ch = Math.max(1, Math.floor(Number(chapter) || 1));
  const faction = factionId ? ENEMY_FACTIONS[factionId] : null;
  const humans = faction?.rosterPool ?? [
    'troop_heavy', 'troop_spear', 'troop_archer', 'troop_medic',
    'troop_shadow', 'troop_saber', 'troop_raider', 'troop_duelist'
  ];
  const factionMechs = faction?.mechPool?.length ? faction.mechPool : MECH_SKINS;
  if (dungeonId) {
    const dungeonMechs = {
      phong_nha: ['mech_automaton', 'mech_ballista'],
      u_minh: ['mech_automaton', 'mech_firecart'],
      yen_tu: ['mech_automaton', 'mech_ballista'],
      hoa_lu: ['mech_chariot', 'mech_ballista'],
      son_doong: ['mech_automaton', 'mech_firecart']
    }[dungeonId] ?? factionMechs;
    if (index % 3 === 1) return dungeonMechs[(ch + index) % dungeonMechs.length];
    return humans[index % humans.length];
  }
  if (ch >= 13 && index % 4 === 3) {
    return factionMechs[(ch + index) % factionMechs.length];
  }
  if (ch >= 5 && ch <= 12 && index === 5) {
    return factionMechs[ch % factionMechs.length];
  }
  // Use faction's 5-role composition from slot 0 onward when factionId is known
  return faction ? humans[index % humans.length] : humans[(ch + index) % humans.length];
}

export function applyFactionCombatIdentity(unit, faction) {
  const trait = faction?.combatTrait;
  if (!unit || !trait || unit._factionTraitApplied === trait.id) return unit;
  unit._factionTraitApplied = trait.id;
  unit.factionTrait = trait.id;
  unit.factionTraitName = trait.name;
  if (unit.stats) {
    if (trait.hpMult) {
      unit.stats.maxHp = Math.round(unit.stats.maxHp * trait.hpMult);
      unit.stats.hp = unit.stats.maxHp;
    }
    if (trait.atkMult) {
      unit.stats.physicalAtk = Math.round(unit.stats.physicalAtk * trait.atkMult);
      unit.stats.magicalAtk = Math.round(unit.stats.magicalAtk * trait.atkMult);
    }
    if (trait.defMult) {
      unit.stats.physicalDef = Math.round(unit.stats.physicalDef * trait.defMult);
    }
    if (trait.speedMult) {
      unit.stats.attackSpeed = Number((unit.stats.attackSpeed * trait.speedMult).toFixed(3));
    }
    if (trait.frontlineStartShieldRatio && (unit.combatRole === 'Tanker' || (unit.stats.attackRange ?? 1) <= 1)) {
      unit.factionStartShieldRatio = trait.frontlineStartShieldRatio;
    }
    if (trait.startEnergy) {
      unit.factionStartEnergy = trait.startEnergy;
    }
  }
  const ult = unit.skills?.ultimate;
  if (ult && Array.isArray(ult.effects)) {
    if (trait.ultPrefix && ult.name && !ult.name.startsWith(trait.ultPrefix)) {
      ult.name = `${trait.ultPrefix}${ult.name}`;
    }
    const isAllyUlt = String(ult.targetType ?? '').includes('ally') || ult.effects.some((e) => e.type === 'heal');
    if (trait.ultimateEffect && !isAllyUlt && !ult.effects.some((e) => e.type === trait.ultimateEffect.type)) {
      ult.effects.push({ ...trait.ultimateEffect });
    }
    if (trait.secondaryEffect && !isAllyUlt && !ult.effects.some((e) => e.type === trait.secondaryEffect.type)) {
      ult.effects.push({ ...trait.secondaryEffect });
    }
    if (trait.selfEffect && !ult.effects.some((e) => e.type === trait.selfEffect.type && e.recipient === trait.selfEffect.recipient)) {
      ult.effects.push({ ...trait.selfEffect });
    }
  }
  return unit;
}

export function applyEnemyArchetype(unit, archetypeId, { keepName = false, eliteAffix = null, faction = null } = {}) {
  const arch = ENEMY_ARCHETYPES[archetypeId];
  if (!unit || !arch) return unit;
  unit.characterId = arch.id;
  unit.enemyKind = arch.kind;
  unit.sect = 'TuDo';
  unit.element = arch.element;
  unit.role = arch.role;
  unit.combatRole = arch.combatRole || 'Fighter';
  unit.portrait = `assets/images/enemies/${arch.id}.webp`;
  if (!keepName || arch.kind === 'mech') unit.name = arch.name;
  if (unit.stats) {
    unit.stats.attackRange = arch.attackRange;
    unit.stats.maxHp = Math.round(unit.stats.maxHp * arch.hpMult);
    unit.stats.hp = unit.stats.maxHp;
    unit.stats.physicalAtk = Math.round(unit.stats.physicalAtk * arch.atkMult);
    unit.stats.magicalAtk = Math.round(unit.stats.magicalAtk * arch.atkMult);
  }
  unit.skills = {
    autoAttack: { ...arch.autoAttack, effects: [...arch.autoAttack.effects] },
    ultimate: { ...arch.ultimate, effects: [...arch.ultimate.effects] }
  };
  if (eliteAffix && unit.stats) {
    unit.eliteAffix = eliteAffix.id;
    unit.name = `[Tinh Anh · ${eliteAffix.label}] ${unit.name}`;
    if (eliteAffix.hpMult) {
      unit.stats.maxHp = Math.round(unit.stats.maxHp * eliteAffix.hpMult);
      unit.stats.hp = unit.stats.maxHp;
    }
    if (eliteAffix.atkMult) {
      unit.stats.physicalAtk = Math.round(unit.stats.physicalAtk * eliteAffix.atkMult);
      unit.stats.magicalAtk = Math.round(unit.stats.magicalAtk * eliteAffix.atkMult);
    }
    if (eliteAffix.defMult) unit.stats.physicalDef = Math.round(unit.stats.physicalDef * eliteAffix.defMult);
    if (eliteAffix.mdefMult) unit.stats.magicalDef = Math.round(unit.stats.magicalDef * eliteAffix.mdefMult);
    if (eliteAffix.speedMult) unit.stats.attackSpeed = Number((unit.stats.attackSpeed * eliteAffix.speedMult).toFixed(3));
    if (eliteAffix.extraEffect) unit.skills.ultimate.effects.push({ ...eliteAffix.extraEffect });
  }
  if (faction) applyFactionCombatIdentity(unit, faction);
  return unit;
}
