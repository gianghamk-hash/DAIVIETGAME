import { deepFreeze } from './DataUtils.js';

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
 * 5 vị Chưởng môn Ngũ Đại Võ Viện (Đại Việt Kỳ Hiệp Truyện)
 * Mỗi vị có bộ kỹ năng riêng + Tuyệt Thế Võ Học Trấn Phái riêng + 12-Sprite (fighters8/).
 */
export const SECT_MASTERS = deepFreeze({
  son_quan: {
    id: 'son_quan',
    name: 'Sơn Quân · Chưởng Môn Hoa Lư',
    shortName: 'Sơn Quân',
    sect: 'ThieuLam',
    academy: 'Viện Hoa Lư · Thiếu Lâm',
    element: 'Kim',
    role: 'Đỡ đòn · Trấn Sơn',
    attackRange: 1,
    templateId: 'companion_05',
    portrait: 'assets/images/npcs/son_quan.webp',
    hpMult: 1.42,
    atkMult: 1.18,
    defMult: 1.28,
    supremeTitle: 'Đại Nhật Như Lai Kim Cang Ấn',
    passiveTitle: 'Kim Cang Hộ Quốc',
    passiveDesc: 'Khí thế Bất Hoại hộ thể, tăng 28% ngoại phòng và phản đòn cận chiến khi tung tuyệt kỹ.',
    autoAttack: mk('master_son_quan_basic', 'Kim Cang Tích Trượng', 'physical', 'nearest_enemy', 1.15, [], { energyGain: 16 }),
    ultimate: mk('master_son_quan_ult', 'Đại Nhật Như Lai Kim Cang Ấn', 'physical', 'enemy_area', 2.05, [
      { type: 'area_damage', width: 3, height: 3 },
      { type: 'shield', recipient: 'all_allies', maxHpRatio: 0.24, duration: 5 },
      { type: 'stun', duration: 0.9 },
      { type: 'melee_reflect', recipient: 'caster', ratio: 0.25, duration: 5 }
    ], { energyCost: 100 }),
    vfx: ['goldenPeak', '#f7c948', '#fff3b0', 'wave', 1.85]
  },
  dao_tinh: {
    id: 'dao_tinh',
    name: 'Đạo Tĩnh · Chưởng Môn Trúc Lâm',
    shortName: 'Đạo Tĩnh',
    sect: 'VoDang',
    academy: 'Viện Trúc Lâm · Võ Đang',
    element: 'Thuy',
    role: 'Khống chế · Kiếm Đạo',
    attackRange: 2,
    templateId: 'companion_02',
    portrait: 'assets/images/npcs/dao_tinh.webp',
    hpMult: 1.25,
    atkMult: 1.24,
    defMult: 1.15,
    supremeTitle: 'Thái Cực Vô Cực Vạn Kiếm Quy Tông',
    passiveTitle: 'Tâm Tĩnh Như Thủy',
    passiveDesc: 'Dẫn khí Thái Cực điều hòa toàn đội, mỗi lần tung tuyệt kỹ tiếp thêm 20 nộ cho đồng minh.',
    autoAttack: mk('master_dao_tinh_basic', 'Trúc Lâm Ngự Kiếm', 'magical', 'nearest_enemy', 1.12, [], { energyGain: 17 }),
    ultimate: mk('master_dao_tinh_ult', 'Thái Cực Vô Cực Vạn Kiếm Quy Tông', 'magical', 'front_enemy', 2.1, [
      { type: 'row_damage' },
      { type: 'slow', ratio: 0.3, duration: 4.5 },
      { type: 'attack_down', ratio: 0.25, duration: 4.5 },
      { type: 'energy_restore', recipient: 'all_allies', amount: 20 }
    ], { energyCost: 100 }),
    vfx: ['voidTaiji', '#7ce8ff', '#f5f0d6', 'wave', 1.85]
  },
  bach_son: {
    id: 'bach_son',
    name: 'Bạch Sơn · Chưởng Môn Tản Viên',
    shortName: 'Bạch Sơn',
    sect: 'CaiBang',
    academy: 'Viện Tản Viên · Cái Bang',
    element: 'Hoa',
    role: 'Đấu sĩ · Bổng Pháp',
    attackRange: 1,
    templateId: 'companion_01',
    portrait: 'assets/images/npcs/bach_son.webp',
    hpMult: 1.28,
    atkMult: 1.28,
    defMult: 1.1,
    supremeTitle: 'Hàng Long Thập Bát Đả Cẩu Trận',
    passiveTitle: 'Tiêu Dao Nghĩa Khí',
    passiveDesc: 'Bổng pháp biến ảo phá giáp, liên kích thiêu đốt và đẩy lùi hàng tiền tuyến địch.',
    autoAttack: mk('master_bach_son_basic', 'Tiêu Dao Trúc Bổng', 'physical', 'nearest_enemy', 1.15, [], { energyGain: 16 }),
    ultimate: mk('master_bach_son_ult', 'Hàng Long Thập Bát Đả Cẩu Trận', 'physical', 'nearest_enemy', 2.25, [
      { type: 'multi_hit', hits: 3 },
      { type: 'burn', duration: 5 },
      { type: 'physical_defense_down', ratio: 0.25, duration: 4.5 },
      { type: 'knockback' }
    ], { energyCost: 100 }),
    vfx: ['dragonStaff', '#7be07b', '#ffd166', 'sweep', 1.85]
  },
  lien_su: {
    id: 'lien_su',
    name: 'Liên Sư · Chưởng Môn Thất Sơn',
    shortName: 'Liên Sư',
    sect: 'NgaMi',
    academy: 'Viện Thất Sơn · Nga Mi',
    element: 'Moc',
    role: 'Hỗ trợ · Y Đạo',
    attackRange: 3,
    templateId: 'companion_03',
    portrait: 'assets/images/npcs/lien_su.webp',
    hpMult: 1.22,
    atkMult: 1.2,
    defMult: 1.12,
    supremeTitle: 'Thất Sơn Bách Hoa Liên Trận Phổ Độ',
    passiveTitle: 'Liên Hoa Tế Thế',
    passiveDesc: 'Hồi phục toàn đội mạnh mẽ, thanh tẩy toàn bộ hiệu ứng bất lợi và thúc đẩy tốc độ ra đòn.',
    autoAttack: mk('master_lien_su_basic', 'Ngân Châm Phá Huyệt', 'magical', 'nearest_enemy', 1.05, [], { energyGain: 18 }),
    ultimate: mk('master_lien_su_ult', 'Thất Sơn Bách Hoa Liên Trận Phổ Độ', 'magical', 'all_allies', 0, [
      { type: 'heal', scalingStat: 'magicalAtk', multiplier: 2.4 },
      { type: 'cleanse' },
      { type: 'heal_over_time', scalingStat: 'magicalAtk', multiplier: 0.45, duration: 4.5 },
      { type: 'haste', ratio: 0.2, duration: 4.5 }
    ], { energyCost: 100 }),
    vfx: ['lotusSanctuary', '#8cf0c8', '#ffc2e2', 'petals', 1.9]
  },
  van_khach: {
    id: 'van_khach',
    name: 'Vân Khách · Chưởng Môn Vân Đồn',
    shortName: 'Vân Khách',
    sect: 'DuongMon',
    academy: 'Viện Vân Đồn · Đường Môn',
    element: 'Tho',
    role: 'Xạ thủ · Cơ Quan',
    attackRange: 4,
    templateId: 'companion_04',
    portrait: 'assets/images/npcs/van_khach.webp',
    hpMult: 1.16,
    atkMult: 1.32,
    defMult: 1.08,
    supremeTitle: 'Thiên La Địa Võng Cơ Quan Vạn Tiễn',
    passiveTitle: 'Thiên Cơ Ám Sát',
    passiveDesc: 'Khóa mục tiêu máu mỏng nhất với 4 loạt ám tiễn kịch độc kèm Câm Lặng 2 giây.',
    autoAttack: mk('master_van_khach_basic', 'Hắc Phiến Ám Tiễn', 'physical', 'nearest_enemy', 1.14, [], { energyGain: 17 }),
    ultimate: mk('master_van_khach_ult', 'Thiên La Địa Võng Cơ Quan Vạn Tiễn', 'physical', 'lowest_hp_enemy', 2.15, [
      { type: 'multi_hit', hits: 4 },
      { type: 'poison', stacks: 3, duration: 5 },
      { type: 'silence', duration: 2.0 }
    ], { energyCost: 100 }),
    vfx: ['hundredVenoms', '#c084fc', '#ffd166', 'projectile', 1.85]
  }
});

export const SECT_MASTER_IDS = Object.freeze([
  'son_quan',
  'dao_tinh',
  'bach_son',
  'lien_su',
  'van_khach'
]);

/** Thứ tự 5 tầng tỷ thí trong Bí cảnh Ký Ức Ngũ Viện */
export const ACADEMY_TRIAL_ORDER = Object.freeze([
  'lien_su',
  'bach_son',
  'van_khach',
  'dao_tinh',
  'son_quan'
]);

export function masterIdForSect(sect) {
  return {
    ThieuLam: 'son_quan',
    VoDang: 'dao_tinh',
    CaiBang: 'bach_son',
    NgaMi: 'lien_su',
    DuongMon: 'van_khach'
  }[sect] ?? 'dao_tinh';
}

export function applySectMasterKit(unit, masterId, { asGuest = false, asTrialBoss = false } = {}) {
  const m = SECT_MASTERS[masterId];
  if (!m || !unit) return unit;
  unit.characterId = m.id;
  unit.storyActorId = m.id;
  unit.canon = 'dai-viet';
  unit.sect = m.sect;
  unit.element = m.element;
  unit.portrait = m.portrait;
  unit.tier = 6;
  unit.isSectMaster = true;
  unit.isGuestAlly = Boolean(asGuest);
  unit.isBoss = Boolean(asTrialBoss);
  unit.name = asGuest ? `${m.shortName} (Khách mời)` : asTrialBoss ? `Chưởng Môn · ${m.shortName}` : m.name;
  unit.stats.attackRange = m.attackRange;
  const hpScale = asTrialBoss ? m.hpMult * 1.35 : m.hpMult;
  const atkScale = asTrialBoss ? m.atkMult * 1.15 : m.atkMult;
  unit.stats.maxHp = Math.round(unit.stats.maxHp * hpScale);
  unit.stats.hp = unit.stats.maxHp;
  unit.stats.physicalAtk = Math.round(unit.stats.physicalAtk * atkScale);
  unit.stats.magicalAtk = Math.round(unit.stats.magicalAtk * atkScale);
  unit.stats.physicalDef = Math.round((unit.stats.physicalDef ?? 20) * m.defMult);
  unit.skills = {
    autoAttack: structuredClone(m.autoAttack),
    ultimate: structuredClone(m.ultimate)
  };
  return unit;
}

/**
 * Chọn Chưởng môn khách mời cho Chương 15 (Tử thủ biên ải).
 * v9.10.3: Bỏ tự sinh Chưởng môn ở Chương 2 & Chương 4 để tránh phá vỡ độ khó đầu game.
 */
export function storyGuestMasterIds(quest, heroSect) {
  if (!quest || quest.canon !== 'dai-viet') return [];
  const ch = Number(quest.chapter ?? 0);
  const ep = Number(quest.episode ?? 1);
  const myMaster = masterIdForSect(heroSect);
  if (ch === 15) {
    // Cao trào Chương 15 tử thủ biên ải: trận Boss có 2 Chưởng môn cùng ra trận, ải thường có 1 vị luân phiên
    if (quest.boss) {
      const partner = myMaster === 'dao_tinh' ? 'son_quan' : 'dao_tinh';
      return [myMaster, partner];
    }
    return [SECT_MASTER_IDS[(ep - 1) % SECT_MASTER_IDS.length]];
  }
  return [];
}
