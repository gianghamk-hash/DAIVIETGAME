import { deepFreeze } from './DataUtils.js';

/**
 * 65 Bản Mệnh Thần Binh (Signature Weapons / Relics — V8.0)
 * - 5 Bản Mệnh Môn Phái cho Nhân Vật Chính (ThieuLam, VoDang, CaiBang, NgaMi, DuongMon)
 * - 60 Bản Mệnh độc quyền cho toàn bộ 60 Đồng Hành (companion_01 .. companion_60)
 *
 * Cấp Tinh Luyện: 0 (chưa kích hoạt) -> 1..5 (mỗi cấp +28% chỉ số, mốc Bậc 3 & 5 cường hóa Nội tại).
 */
export const SIGNATURE_MAX_LEVEL = 5;
export const SIGNATURE_BONUS_PER_LEVEL = 0.28;
export const SIGNATURE_FREE_AFFINITY = 50;
export const RELIC_GACHA_CONFIG = deepFreeze({
  singleCost: 120,
  fiveCost: 540,
  pityNew: 10,
  ownedWeight: 0.65,
  maxRefundRatio: 0.8,
  maxRefundOre: 4
});

export const SIGNATURE_COSTS = deepFreeze([
  { level: 1, silver: 120, ore: 5, label: 'Rèn Bản Mệnh (1★)' },
  { level: 2, silver: 220, ore: 10, label: 'Tinh Luyện 2★' },
  { level: 3, silver: 380, ore: 18, label: 'Tinh Luyện 3★ (Cường hóa Nội tại)' },
  { level: 4, silver: 600, ore: 28, label: 'Tinh Luyện 4★' },
  { level: 5, silver: 920, ore: 42, label: 'Thức Tỉnh 5★ (Cực hạn Nội tại)' }
]);

const PASSIVE_TEMPLATES = Object.freeze({
  low_hp_shield: {
    id: 'low_hp_shield',
    trigger: 'on_low_hp',
    baseValue: 0.18,
    step: 0.025,
    format: (v) => `Khi HP < 50%, tự dựng Khiên ${Math.round(v * 100)}% HP tối đa (5s, 1 lần/trận).`
  },
  ult_energy_haste: {
    id: 'ult_energy_haste',
    trigger: 'on_ultimate',
    baseValue: 18,
    step: 2.5,
    format: (v) => `Sau khi tung Tuyệt kỹ, hồi ngay ${Math.round(v)} nộ và tăng 16% tốc đánh trong 4s.`
  },
  crit_lifesteal: {
    id: 'crit_lifesteal',
    trigger: 'on_crit',
    baseValue: 0.04,
    step: 0.008,
    format: (v) => `Mỗi đòn Bạo kích hồi ngay ${(v * 100).toFixed(1)}% HP tối đa.`
  },
  ult_team_heal: {
    id: 'ult_team_heal',
    trigger: 'on_ultimate',
    baseValue: 0.08,
    step: 0.015,
    format: (v) => `Khi tung Tuyệt kỹ, hồi thêm ${Math.round(v * 100)}% HP tối đa cho đồng minh ít máu nhất.`
  },
  hit_poison: {
    id: 'hit_poison',
    trigger: 'on_hit',
    baseValue: 0.35,
    step: 0.04,
    format: (v) => `Đòn đánh thường có ${Math.round(v * 100)}% cơ hội gắn thêm 1 tầng Độc (4s).`
  },
  start_energy: {
    id: 'start_energy',
    trigger: 'battle_start',
    baseValue: 25,
    step: 5,
    format: (v) => `Vào trận nhận ngay ${Math.round(v)} điểm nộ để tung Tuyệt kỹ sớm.`
  },
  start_shield: {
    id: 'start_shield',
    trigger: 'battle_start',
    baseValue: 0.14,
    step: 0.025,
    format: (v) => `Vào trận tự dựng Khiên hộ thân ${Math.round(v * 100)}% HP tối đa (6s).`
  },
  ult_burn: {
    id: 'ult_burn',
    trigger: 'on_ultimate',
    baseValue: 4,
    step: 0.5,
    format: (v) => `Tuyệt kỹ kèm Thiêu đốt mục tiêu chính trong ${v.toFixed(1)}s.`
  },
  low_hp_fury: {
    id: 'low_hp_fury',
    trigger: 'on_low_hp',
    baseValue: 0.22,
    step: 0.03,
    format: (v) => `Khi HP < 50%, kích phát Cuồng Ý tăng ${Math.round(v * 100)}% tốc đánh trong 6s (1 lần/trận).`
  },
  ult_ally_energy: {
    id: 'ult_ally_energy',
    trigger: 'on_ultimate',
    baseValue: 15,
    step: 2.5,
    format: (v) => `Khi tung Tuyệt kỹ, truyền thêm ${Math.round(v)} nộ cho đồng minh có nộ cao nhất.`
  }
});

const ROLE_STATS = {
  Tank: { maxHp: 240, physicalDef: 28, blockRate: 0.05 },
  ReflectTank: { maxHp: 230, physicalDef: 30, magicalDef: 22 },
  SubTank: { maxHp: 190, physicalAtk: 28, dodgeRate: 0.05 },
  Bruiser: { maxHp: 165, physicalAtk: 36, critRate: 0.05 },
  Disruptor: { maxHp: 185, physicalAtk: 32, physicalDef: 20 },
  Assassin: { physicalAtk: 42, critRate: 0.07, critDmg: 0.12 },
  DualDPS: { physicalAtk: 38, attackSpeed: 0.06, critRate: 0.06 },
  Finisher: { physicalAtk: 46, critRate: 0.08, critDmg: 0.15 },
  EvasionDPS: { physicalAtk: 34, dodgeRate: 0.07, attackSpeed: 0.06 },
  RangedDPS: { physicalAtk: 40, attackSpeed: 0.06, critRate: 0.06 },
  BurstMage: { magicalAtk: 46, critRate: 0.06, magicalDef: 18 },
  Poisoner: { physicalAtk: 34, magicalAtk: 26, attackSpeed: 0.05 },
  Debuffer: { magicalAtk: 36, maxHp: 130, attackSpeed: 0.05 },
  CrowdControl: { magicalAtk: 34, maxHp: 140, dodgeRate: 0.05 },
  Healer: { magicalAtk: 40, maxHp: 150, magicalDef: 24 },
  Buffer: { magicalAtk: 34, maxHp: 160, physicalDef: 18 },
  Support: { magicalAtk: 32, maxHp: 150, dodgeRate: 0.05 },
  Battery: { magicalAtk: 32, maxHp: 140, attackSpeed: 0.07 },
  Wildcard: { physicalAtk: 36, critRate: 0.07, dodgeRate: 0.06 }
};

function tierScale(tier) {
  return 0.78 + Math.max(1, Math.min(5, tier)) * 0.11;
}

function buildStats(role, tier, custom = null) {
  if (custom) return custom;
  const base = ROLE_STATS[role] ?? ROLE_STATS.Bruiser;
  const m = tierScale(tier);
  const out = {};
  for (const [k, v] of Object.entries(base)) {
    out[k] = Math.abs(v) < 1 ? Number((v * m).toFixed(3)) : Math.round(v * m);
  }
  return out;
}

function mkWeapon(ownerId, name, weaponType, tier, role, passiveId, passiveName, kind = 'companion', customStats = null) {
  const tpl = PASSIVE_TEMPLATES[passiveId] ?? PASSIVE_TEMPLATES.start_energy;
  return {
    id: `sig_${ownerId}`,
    ownerId,
    name,
    weaponType,
    icon: `assets/images/signatures/sig_${ownerId}.webp`,
    kind,
    tier,
    role,
    stats: buildStats(role, tier, customStats),
    passive: {
      id: tpl.id,
      name: passiveName,
      trigger: tpl.trigger,
      baseValue: tpl.baseValue,
      step: tpl.step
    }
  };
}

// 5 Hero Sect Signature Weapons + 60 Companion Signature Weapons = 65 total
const RAW_WEAPONS = [
  // === 5 BẢN MỆNH MÔN PHÁI NHÂN VẬT CHÍNH ===
  mkWeapon('ThieuLam', 'Kim Cang Hàng Ma Trượng', 'Thiền Trượng', 5, 'Tank', 'low_hp_shield', 'Kim Cang Bất Hoại', 'hero_sect', { maxHp: 280, physicalDef: 34, blockRate: 0.06 }),
  mkWeapon('VoDang', 'Thái Cực Lưỡng Nghi Kiếm', 'Đạo Kiếm', 5, 'SubTank', 'ult_energy_haste', 'Lưỡng Nghi Lưu Chuyển', 'hero_sect', { physicalAtk: 38, magicalAtk: 38, dodgeRate: 0.06 }),
  mkWeapon('CaiBang', 'Thanh Trúc Đả Cẩu Bổng', 'Trúc Bổng', 5, 'Bruiser', 'crit_lifesteal', 'Khất Cái Bất Khuất', 'hero_sect', { physicalAtk: 46, maxHp: 190, critRate: 0.07 }),
  mkWeapon('NgaMi', 'Tố Tâm Liên Hoa Kiếm', 'Liên Kiếm', 5, 'Healer', 'ult_team_heal', 'Liên Hoa Từ Bi', 'hero_sect', { magicalAtk: 48, maxHp: 170, magicalDef: 28 }),
  mkWeapon('DuongMon', 'Khổng Tước Thiên Cơ Nỏ', 'Cơ Quan Nỏ', 5, 'RangedDPS', 'hit_poison', 'Thiên Cơ Độc Tiễn', 'hero_sect', { physicalAtk: 50, attackSpeed: 0.08, critRate: 0.08 }),

  // === 60 BẢN MỆNH THẦN BINH ĐỒNG HÀNH ===
  mkWeapon('companion_01', 'Lôi Minh Trường Kiếm', 'Trường Kiếm', 3, 'Bruiser', 'low_hp_fury', 'Lôi Kiếm Bất Khuất'),
  mkWeapon('companion_02', 'Huyền Hư Thái Cực Phất Trần', 'Phất Trần', 3, 'SubTank', 'start_shield', 'Huyền Môn Hộ Thể'),
  mkWeapon('companion_03', 'Thanh Liên Ngọc Địch', 'Ngọc Địch', 3, 'Healer', 'ult_team_heal', 'Thanh Tâm Phổ Độ'),
  mkWeapon('companion_04', 'Thập Nhị Ngân Châm Hộp', 'Ám Khí', 3, 'RangedDPS', 'hit_poison', 'Đường Gia Thất Bộ Độc'),
  mkWeapon('companion_05', 'Phục Ma Hàng Long Côn', 'Thiết Côn', 4, 'Tank', 'low_hp_shield', 'Kim Cang Hộ Pháp'),
  mkWeapon('companion_06', 'Ngũ Độc Bích Xà Trảo', 'Độc Trảo', 2, 'Debuffer', 'hit_poison', 'Bích Xà Thực Cốt'),
  mkWeapon('companion_07', 'Thôi Mệnh Phán Quan Bút', 'Thiết Bút', 3, 'BurstMage', 'start_energy', 'Nhất Bút Định Sinh Tử'),
  mkWeapon('companion_08', 'Xích Luyện Song Luân', 'Hỏa Luân', 4, 'Assassin', 'crit_lifesteal', 'Hồng Diễm Đoạt Hồn'),
  mkWeapon('companion_09', 'Tịnh Thủy Bạch Ngọc Bình', 'Pháp Bình', 4, 'Buffer', 'ult_team_heal', 'Từ Bi Cam Lộ'),
  mkWeapon('companion_10', 'Bách Bộ Xuyên Vân Thương', 'Trường Thương', 3, 'RangedDPS', 'start_energy', 'Nhất Thương Xuyên Giáp'),
  mkWeapon('companion_11', 'Vân Vụ Thanh Trà Ấm', 'Trà Cụ', 2, 'Support', 'ult_ally_energy', 'Hương Trà Tỉnh Thần'),
  mkWeapon('companion_12', 'Bất Khắc Huyền Thiết Trọng Kiếm', 'Trọng Kiếm', 4, 'DualDPS', 'crit_lifesteal', 'Kiếm Ý Bất Khuất'),
  mkWeapon('companion_13', 'Huyền Quy Bát Quái Thuẫn', 'Quy Thuẫn', 4, 'ReflectTank', 'start_shield', 'Quy Tức Phản Chấn'),
  mkWeapon('companion_14', 'Kim Thiềm Huyền Độc Đỉnh', 'Độc Đỉnh', 4, 'Poisoner', 'hit_poison', 'Vạn Cổ Độc Chướng'),
  mkWeapon('companion_15', 'Phi Thiên Ngân Câu Trảo', 'Phi Câu', 2, 'EvasionDPS', 'ult_energy_haste', 'Thân Pháp Như Ảnh'),
  mkWeapon('companion_16', 'Mị Ảnh Tố Cầm Phiến', 'Lụa Phiến', 3, 'CrowdControl', 'start_energy', 'Hương Sắc Mê Hồn'),
  mkWeapon('companion_17', 'Cửu Chuyển Tử Kim Đan Lô', 'Đan Lô', 2, 'Battery', 'ult_ally_energy', 'Tụ Linh Hoàn Đan'),
  mkWeapon('companion_18', 'Thiết Hầu Kim Cang Khôi', 'Thiết Khôi', 3, 'Disruptor', 'low_hp_shield', 'Đầu Đồng Da Sắt'),
  mkWeapon('companion_19', 'Vô Cực Thiên Mệnh Thần Kiếm', 'Thần Kiếm', 5, 'Finisher', 'crit_lifesteal', 'Vô Cực Nhất Kiếm'),
  mkWeapon('companion_20', 'Túy Tiên Bích Ngọc Hồ Lô', 'Tửu Hồ Lô', 5, 'Wildcard', 'ult_energy_haste', 'Túy Ý Vô Ảnh'),
  mkWeapon('companion_21', 'Hương Làng Hồng Mộc Bổng', 'Mộc Bổng', 1, 'Bruiser', 'low_hp_fury', 'Giữ Cầu Bất Nhượng'),
  mkWeapon('companion_22', 'Bách Thảo Trúc Quả Gánh', 'Dược Nang', 1, 'Healer', 'ult_team_heal', 'Hương Sen Cứu Khổ'),
  mkWeapon('companion_23', 'Tĩnh Tâm Thiết Trúc Chổi', 'Thiền Chổi', 1, 'Tank', 'start_shield', 'Quét Sạch Trần Ai'),
  mkWeapon('companion_24', 'Thanh Lam Luyện Tâm Kiếm', 'Thanh Kiếm', 1, 'DualDPS', 'ult_energy_haste', 'Sơ Tâm Kiếm Ý'),
  mkWeapon('companion_25', 'Truy Phong Đồng Tiêu Ống', 'Ám Tiêu', 1, 'RangedDPS', 'start_energy', 'Tin Nhanh Như Chớp'),
  mkWeapon('companion_26', 'Trấn Hồn Mộc Ngư Mõ', 'Mộc Mõ', 1, 'CrowdControl', 'start_energy', 'Một Tiếng Kinh Hồn'),
  mkWeapon('companion_27', 'Trường Giang Thiết Mỏ Neo', 'Thiết Neo', 1, 'Bruiser', 'low_hp_shield', 'Vững Như Bến Đò'),
  mkWeapon('companion_28', 'Sơn Thạch Liên Châu Túi', 'Phi Thạch', 1, 'RangedDPS', 'ult_burn', 'Đá Ném Chớp Nhoáng'),
  mkWeapon('companion_29', 'Hộ Môn Thiết Bích Đao', 'Hộ Đao', 1, 'Tank', 'low_hp_shield', 'Gác Cổng Kiên Cố'),
  mkWeapon('companion_30', 'Ngân Châm Cẩm Tú Khung', 'Ngân Châm', 1, 'Support', 'ult_ally_energy', 'Đường Kim Nối Khí'),
  mkWeapon('companion_31', 'Thiết Sa Đồng Thủ Sáo', 'Thiết Thủ', 2, 'Disruptor', 'low_hp_fury', 'Thiết Chưởng Phá Giáp'),
  mkWeapon('companion_32', 'Liễu Diệp Thanh Phong Kiếm', 'Liễu Kiếm', 2, 'DualDPS', 'crit_lifesteal', 'Liễu Rủ Tung Hoa'),
  mkWeapon('companion_33', 'Trúc Diệp Thanh Y Hộp', 'Châm Hộp', 2, 'Healer', 'ult_team_heal', 'Y Tâm Tế Thế'),
  mkWeapon('companion_34', 'Thiên La Trúc Võng Cơ', 'Bẫy Cơ', 2, 'RangedDPS', 'hit_poison', 'Lưới Trời Khó Thoát'),
  mkWeapon('companion_35', 'Lục Bôi Túy Hổ Bầu', 'Tửu Bầu', 2, 'Bruiser', 'low_hp_fury', 'Sáu Chén Khí Cuồng'),
  mkWeapon('companion_36', 'Bạch Hạc Tĩnh Khí Phất', 'Đạo Phất', 2, 'SubTank', 'start_shield', 'Hạc Vũ An Nhiên'),
  mkWeapon('companion_37', 'Bạch Liên Cửu Chuyển Châm', 'Ngân Châm', 3, 'Healer', 'ult_team_heal', 'Bạch Liên Sinh Huyết'),
  mkWeapon('companion_38', 'Hải Âu Xuyên Lãng Phi Đao', 'Phi Đao', 3, 'RangedDPS', 'ult_energy_haste', 'Phi Đao Rẽ Sóng'),
  mkWeapon('companion_39', 'Minh Khuê Lịch Sử Kiếm', 'Văn Kiếm', 3, 'BurstMage', 'start_energy', 'Khuê Tinh Chiếu Diệu'),
  mkWeapon('companion_40', 'Sơn Lâm Cổ Tự Thiền Trượng', 'Cổ Trượng', 3, 'ReflectTank', 'low_hp_shield', 'Sơn Tự Bất Động'),
  mkWeapon('companion_41', 'Đào Hoa Túy Ảnh Song Đao', 'Song Đao', 3, 'Assassin', 'crit_lifesteal', 'Đào Hồng Đoạt Mệnh'),
  mkWeapon('companion_42', 'Đỗ Quyên Huyền Độc Châm', 'Độc Châm', 3, 'Poisoner', 'hit_poison', 'Huyền Châm Thấm Cốt'),
  mkWeapon('companion_43', 'Nguyệt Hạ Cửu Huyền Cầm', 'Cổ Cầm', 4, 'BurstMage', 'start_energy', 'Nguyệt Cầm Đoạn Trường'),
  mkWeapon('companion_44', 'Lôi Công Kim Cang Hàng Ma Chử', 'Kim Cang Chử', 4, 'Tank', 'low_hp_shield', 'Lôi Chấn Bát Hoang'),
  mkWeapon('companion_45', 'Yên Vũ Bách Biến Cơ Quan Hộp', 'Cơ Quan Hộp', 4, 'RangedDPS', 'ult_burn', 'Yên Vũ Loạn Tiễn'),
  mkWeapon('companion_46', 'Phong Trần Phá Lãng Đao', 'Lãng Đao', 4, 'Assassin', 'low_hp_fury', 'Phong Trần Trảm Nguyệt'),
  mkWeapon('companion_47', 'Tố Tâm Bạch Liên Đăng', 'Liên Đăng', 4, 'Buffer', 'ult_ally_energy', 'Tố Tâm Chiếu Thế'),
  mkWeapon('companion_48', 'Lạc Hồng Chân Long Phá Thiên Kích', 'Long Kích', 5, 'Disruptor', 'ult_burn', 'Long Uy Chấn Thế'),
  mkWeapon('companion_49', 'Thiên Hương Cửu Phẩm Liên Đài', 'Liên Đài', 5, 'Healer', 'ult_team_heal', 'Thiên Hương Hồi Sinh'),
  mkWeapon('companion_50', 'Trường Sơn Thái A Thần Kiếm', 'Thái A Kiếm', 5, 'DualDPS', 'crit_lifesteal', 'Trường Sơn Nhất Kiếm'),
  mkWeapon('companion_51', 'Trúc Thanh Lệ Phong Sáo', 'Trúc Sáo', 1, 'RangedDPS', 'start_energy', 'Tiếng Sáo Dẫn Tiễn'),
  mkWeapon('companion_52', 'Hồng Lụa Thất Sắc Đai', 'Lụa Đai', 1, 'Buffer', 'ult_ally_energy', 'Lụa Múa Cổ Vũ'),
  mkWeapon('companion_53', 'Thiết Yến Huyền Thiết Thuẫn', 'Thiết Thuẫn', 2, 'Tank', 'start_shield', 'Yến Sắt Chắn Tên'),
  mkWeapon('companion_54', 'Vệ Thanh Cổ Ngọc Kiếm', 'Ngọc Kiếm', 2, 'SubTank', 'low_hp_shield', 'Chính Khí Hộ Thân'),
  mkWeapon('companion_55', 'Thanh Tâm Lưu Ly Phất', 'Lưu Ly Phất', 3, 'Healer', 'ult_team_heal', 'Lưu Ly Tịnh Tâm'),
  mkWeapon('companion_56', 'Truy Phong Liệt Vũ Cung', 'Liệt Cung', 3, 'RangedDPS', 'ult_energy_haste', 'Tiễn Đuổi Gió Lốc'),
  mkWeapon('companion_57', 'Nguyệt Ảnh Hàn Sương Kiếm', 'Sương Kiếm', 4, 'BurstMage', 'start_energy', 'Hàn Nguyệt Khai Trận'),
  mkWeapon('companion_58', 'Hùng Bá Phá Sơn Thiết Côn', 'Hùng Côn', 4, 'Bruiser', 'low_hp_fury', 'Hùng Côn Chấn Nhạc'),
  mkWeapon('companion_59', 'Kim Cang Bát Nhã Bảo Luân', 'Bảo Luân', 5, 'ReflectTank', 'low_hp_shield', 'Bát Nhã Kim Thân'),
  mkWeapon('companion_60', 'Thiên Âm Phượng Hoàng Cầm', 'Phượng Cầm', 5, 'Battery', 'ult_ally_energy', 'Thiên Âm Chấn Hồn'),
  mkWeapon('companion_61', 'Thiên Cơ Vạn Độc Phiến', 'Thiết Phiến', 5, 'RangedDPS', 'hit_poison', 'Vạn Cơ Trúng Độc')
];

export const SIGNATURE_WEAPONS = deepFreeze(RAW_WEAPONS);
export const SIGNATURE_WEAPONS_BY_OWNER = deepFreeze(
  Object.fromEntries(RAW_WEAPONS.map((w) => [w.ownerId, w]))
);

export function signatureWeaponFor(ownerId) {
  return SIGNATURE_WEAPONS_BY_OWNER[ownerId] ?? null;
}

export function scaledSignatureStats(weapon, level = 0) {
  const lv = Math.max(0, Math.min(SIGNATURE_MAX_LEVEL, Math.floor(Number(level) || 0)));
  if (!weapon || lv <= 0) return {};
  const mult = 1 + (lv - 1) * SIGNATURE_BONUS_PER_LEVEL;
  const out = {};
  for (const [k, v] of Object.entries(weapon.stats ?? {})) {
    out[k] = Math.abs(v) < 1 ? Number((v * mult).toFixed(4)) : Math.round(v * mult);
  }
  return out;
}

export function signaturePassiveValue(weapon, level = 1) {
  if (!weapon?.passive) return 0;
  const lv = Math.max(1, Math.min(SIGNATURE_MAX_LEVEL, Math.floor(Number(level) || 1)));
  return weapon.passive.baseValue + (lv - 1) * weapon.passive.step;
}

export function signaturePassiveDescription(weapon, level = 1) {
  if (!weapon?.passive) return '';
  const tpl = PASSIVE_TEMPLATES[weapon.passive.id];
  const val = signaturePassiveValue(weapon, level);
  return tpl ? tpl.format(val) : '';
}
