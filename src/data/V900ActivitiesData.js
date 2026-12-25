/**
 * v9.0.0 Major Side-Content Data:
 * 1. Ngũ Hành Kiếm Các (5-Element Towers)
 * 2. Bát Quái Trận Đồ (3-Floor Roguelike Labyrinth + 12 Stacking Wuxia Relics)
 */

export const ELEMENTAL_TOWERS = Object.freeze([
  {
    element: 'Kim',
    name: 'Kim Kiếm Các',
    short: 'KIM',
    icon: '⚔',
    color: '#eab308',
    accentBg: 'linear-gradient(180deg, rgba(234,179,8,0.22), rgba(45,34,16,0.92))',
    openDays: [0, 1, 3, 4, 6], // CN, T2, T4, T5, T7
    openLabel: 'T2 · T4 · T5 · T7 · CN',
    enemyElement: 'Moc',
    bossTitle: 'Kim Giáp Kiếm Chủ',
    templates: ['companion_01', 'companion_06', 'companion_05']
  },
  {
    element: 'Moc',
    name: 'Mộc Linh Các',
    short: 'MỘC',
    icon: '🌿',
    color: '#22c55e',
    accentBg: 'linear-gradient(180deg, rgba(34,197,94,0.22), rgba(18,42,26,0.92))',
    openDays: [0, 1, 4], // CN, T2, T5
    openLabel: 'T2 · T5 · CN',
    enemyElement: 'Tho',
    bossTitle: 'Thanh Mộc Dược Tôn',
    templates: ['companion_03', 'companion_02', 'companion_04']
  },
  {
    element: 'Thuy',
    name: 'Thủy Vân Các',
    short: 'THỦY',
    icon: '💧',
    color: '#38bdf8',
    accentBg: 'linear-gradient(180deg, rgba(56,189,248,0.22), rgba(16,34,52,0.92))',
    openDays: [0, 2, 5], // CN, T3, T6
    openLabel: 'T3 · T6 · CN',
    enemyElement: 'Hoa',
    bossTitle: 'Hàn Giang Thủy Đế',
    templates: ['companion_02', 'companion_06', 'companion_03']
  },
  {
    element: 'Hoa',
    name: 'Hỏa Viêm Các',
    short: 'HỎA',
    icon: '🔥',
    color: '#ef4444',
    accentBg: 'linear-gradient(180deg, rgba(239,68,68,0.24), rgba(52,18,16,0.92))',
    openDays: [0, 2, 5], // CN, T3, T6
    openLabel: 'T3 · T6 · CN',
    enemyElement: 'Kim',
    bossTitle: 'Xích Diễm Hỏa Vương',
    templates: ['companion_05', 'companion_04', 'companion_01']
  },
  {
    element: 'Tho',
    name: 'Thổ Nhạc Các',
    short: 'THỔ',
    icon: '⛰',
    color: '#d97706',
    accentBg: 'linear-gradient(180deg, rgba(217,119,6,0.22), rgba(46,32,18,0.92))',
    openDays: [0, 3, 6], // CN, T4, T7
    openLabel: 'T4 · T7 · CN',
    enemyElement: 'Thuy',
    bossTitle: 'Thái Sơn Thạch Tướng',
    templates: ['companion_01', 'companion_04', 'companion_03']
  }
]);

export function vietnamWeekday(now = Date.now()) {
  const d = new Date(now + 7 * 3600000);
  return d.getUTCDay(); // 0 = Sunday .. 6 = Saturday
}

export function isElementalTowerOpen(element, now = Date.now()) {
  const def = ELEMENTAL_TOWERS.find((t) => t.element === element);
  if (!def) return false;
  return def.openDays.includes(vietnamWeekday(now));
}

export function openElementalTowersToday(now = Date.now()) {
  const wd = vietnamWeekday(now);
  return ELEMENTAL_TOWERS.filter((t) => t.openDays.includes(wd));
}

export const LABYRINTH_RELICS = Object.freeze([
  {
    id: 'loi_an',
    name: 'Lôi Ấn',
    rarity: 'epic',
    rarityLabel: 'Sử Thi',
    icon: '⚡',
    desc: '+50 Nộ đầu trận cho toàn đội',
    mods: { startEnergy: 50 }
  },
  {
    id: 'lien_hoa_ngoc',
    name: 'Liên Hoa Ngọc',
    rarity: 'epic',
    rarityLabel: 'Sử Thi',
    icon: '🪷',
    desc: '+15% HP tối đa & +25% Hồi phục',
    mods: { hpPct: 0.15, healPct: 0.25 }
  },
  {
    id: 'kim_chung_phu',
    name: 'Kim Chung Phù',
    rarity: 'epic',
    rarityLabel: 'Sử Thi',
    icon: '🔔',
    desc: 'Khiên 22% HP đầu trận cho toàn đội',
    mods: { startShieldPct: 0.22 }
  },
  {
    id: 'ngoc_lo_binh',
    name: 'Ngọc Lộ Bình',
    rarity: 'epic',
    rarityLabel: 'Sử Thi',
    icon: '🏺',
    desc: 'Hồi 15% HP sau mỗi trận thắng',
    mods: { postWinHealPct: 0.15 }
  },
  {
    id: 'huyet_ngoc',
    name: 'Huyết Ngọc',
    rarity: 'legendary',
    rarityLabel: 'Truyền Thuyết',
    icon: '🩸',
    desc: '+15% Hút máu & +12% Sát thương',
    mods: { lifesteal: 0.15, dmgPct: 0.12 }
  },
  {
    id: 'cuu_am_kinh',
    name: 'Cửu Âm Tàn Quyển',
    rarity: 'legendary',
    rarityLabel: 'Truyền Thuyết',
    icon: '📜',
    desc: '+12% Tỉ lệ chí mạng & +30% ST chí mạng',
    mods: { critRate: 0.12, critDmg: 0.30 }
  },
  {
    id: 'thai_cuc_bai',
    name: 'Thái Cực Bài',
    rarity: 'legendary',
    rarityLabel: 'Truyền Thuyết',
    icon: '☯',
    desc: '+20% Giáp vật lý & Kháng phép',
    mods: { defPct: 0.20 }
  },
  {
    id: 'tu_vi_ngoc',
    name: 'Tử Vi Ngọc Bội',
    rarity: 'legendary',
    rarityLabel: 'Truyền Thuyết',
    icon: '🔮',
    desc: '+12% HP, +12% Công & +25 Nộ đầu trận',
    mods: { hpPct: 0.12, atkPct: 0.12, startEnergy: 25 }
  },
  {
    id: 'thanh_phong_co',
    name: 'Thanh Phong Cổ',
    rarity: 'mythic',
    rarityLabel: 'Thần Thoại',
    icon: '🪈',
    desc: '+20% Tốc đánh & +10% Né tránh',
    mods: { atkSpeedPct: 0.20, dodgeRate: 0.10 }
  },
  {
    id: 'huyet_dao',
    name: 'Huyết Đao',
    rarity: 'mythic',
    rarityLabel: 'Thần Thoại',
    icon: '🗡',
    desc: '+22% Sát thương & +15% Chí mạng',
    mods: { dmgPct: 0.22, critRate: 0.15 }
  },
  {
    id: 'hoa_long_chau',
    name: 'Hỏa Long Châu',
    rarity: 'mythic',
    rarityLabel: 'Thần Thoại',
    icon: '🔥',
    desc: '+28% Công lực toàn đội',
    mods: { atkPct: 0.28 }
  },
  {
    id: 'bat_quai_kinh',
    name: 'Bát Quái Kính',
    rarity: 'mythic',
    rarityLabel: 'Thần Thoại',
    icon: '🪞',
    desc: '+15% Hút máu, +12% Né & +35 Nộ đầu trận',
    mods: { lifesteal: 0.15, dodgeRate: 0.12, startEnergy: 35 }
  }
]);

export const LABYRINTH_RELICS_BY_ID = Object.freeze(
  Object.fromEntries(LABYRINTH_RELICS.map((r) => [r.id, r]))
);

export const LABYRINTH_NODE_META = Object.freeze({
  ambush:   { label: 'Phục Kích',    icon: '⚔',  combat: true,  desc: 'Đánh bại phục binh nhận 1 Bảo Vật & tài nguyên.' },
  elite:    { label: 'Tinh Anh',     icon: '🔥', combat: true,  desc: 'Địch mạnh hơn nhưng tỉ lệ Bảo Vật Thần Thoại cao.' },
  spring:   { label: 'Suối Linh Tuyền', icon: '💧', combat: false, desc: 'Hồi 50% HP (hồi sinh đồng hành gục ngã) & +30 Nộ.' },
  merchant: { label: 'Thương Nhân',  icon: '🏮', combat: false, desc: 'Mua Bảo Vật giảm giá bằng Bạc hoặc nhận Linh Đan miễn phí.' },
  recruit:  { label: 'Chiêu Mộ Tạm', icon: '⛺', combat: false, desc: 'Mượn 1 cao thủ Bậc cao gia nhập suốt lượt Trận Đồ.' },
  boss:     { label: 'Trận Chủ',     icon: '👹', combat: true,  desc: 'Thủ lĩnh tầng! Hạ gục để mở tầng tiếp theo và nhận Mảnh Vạn Năng.' }
});
