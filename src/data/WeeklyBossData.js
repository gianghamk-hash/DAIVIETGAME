import { deepFreeze } from './DataUtils.js';

/**
 * 5 rotating Weekly Elemental Bosses (Kim / Mộc / Thủy / Hỏa / Thổ).
 * Encourages rotating diverse companions across the 61-unit roster.
 */
export const WEEKLY_BOSSES = deepFreeze([
  {
    id: 'wb_kim',
    element: 'Kim',
    elementLabel: 'Hệ Kim',
    weakTo: 'Hỏa',
    name: 'Thiết Giáp Đại Tướng',
    title: 'Boss Tuần · Kim Cang Chiến Xa',
    desc: 'Giáp sắt dày, khắc hệ Mộc (+25%). Dùng đội hình hệ Hỏa để xuyên giáp nhanh.',
    templateId: 'boss_cao_le',
    guards: ['mech_shieldcart', 'troop_halberd'],
    weeklyLimit: 3,
    rewards: { xp: 240, silver: 120, ore: 4, omniShard: 2 }
  },
  {
    id: 'wb_moc',
    element: 'Moc',
    elementLabel: 'Hệ Mộc',
    weakTo: 'Kim',
    name: 'Vạn Độc Dược Vương',
    title: 'Boss Tuần · Độc Sương Quỷ Y',
    desc: 'Găm độc diện rộng, khắc hệ Thổ (+25%). Dùng đội hình hệ Kim và Hồi phục giải độc.',
    templateId: 'boss_trinh_nghiem',
    guards: ['troop_poisoner', 'troop_medic'],
    weeklyLimit: 3,
    rewards: { xp: 240, silver: 120, ore: 4, omniShard: 2 }
  },
  {
    id: 'wb_thuy',
    element: 'Thuy',
    elementLabel: 'Hệ Thủy',
    weakTo: 'Thổ',
    name: 'Huyết Hà Thủy Sư',
    title: 'Boss Tuần · Sóng Ngầm Trấn Giang',
    desc: 'Khống chế nhịp đánh & hồi phục bền bỉ, khắc hệ Hỏa (+25%). Dùng đội hình hệ Thổ áp chế.',
    templateId: 'boss_huyet_sat',
    guards: ['troop_archer', 'troop_medic'],
    weeklyLimit: 3,
    rewards: { xp: 240, silver: 120, ore: 4, omniShard: 2 }
  },
  {
    id: 'wb_hoa',
    element: 'Hoa',
    elementLabel: 'Hệ Hỏa',
    weakTo: 'Thủy',
    name: 'Xích Diễm Cơ Quan Tướng',
    title: 'Boss Tuần · Hỏa Lôi Chiến Xa',
    desc: 'Thiêu đốt toàn hàng, khắc hệ Kim (+25%). Dùng đội hình hệ Thủy dập hỏa lực.',
    templateId: 'boss_thiet_dien',
    guards: ['mech_firecart', 'mech_ballista'],
    weeklyLimit: 3,
    rewards: { xp: 240, silver: 120, ore: 4, omniShard: 2 }
  },
  {
    id: 'wb_tho',
    element: 'Tho',
    elementLabel: 'Hệ Thổ',
    weakTo: 'Mộc',
    name: 'Bàn Thạch Trấn Sơn Vương',
    title: 'Boss Tuần · Khiên Đá Bất Động',
    desc: 'Tạo khiên dày & phản sát thương cận chiến, khắc hệ Thủy (+25%). Dùng đội hình hệ Mộc bào mòn.',
    templateId: 'boss_cao_le',
    guards: ['mech_shieldcart', 'troop_halberd'],
    weeklyLimit: 3,
    rewards: { xp: 240, silver: 120, ore: 4, omniShard: 2 }
  }
]);

export function vietnamWeekKey(timestamp = Date.now()) {
  const d = new Date(timestamp + 7 * 3600 * 1000);
  const year = d.getUTCFullYear();
  const jan1 = Date.UTC(year, 0, 1);
  const days = Math.floor((d.getTime() - jan1) / 86400000);
  const week = Math.floor((days + new Date(jan1).getUTCDay()) / 7) + 1;
  return `${year}-W${String(week).padStart(2, '0')}`;
}

export function getCurrentWeeklyBoss(timestamp = Date.now()) {
  const key = vietnamWeekKey(timestamp);
  const [yStr, wStr] = key.split('-W');
  const idx = (Number(yStr) * 53 + Number(wStr)) % WEEKLY_BOSSES.length;
  return { ...WEEKLY_BOSSES[idx], weekKey: key };
}
