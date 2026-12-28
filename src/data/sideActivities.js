import { DAI_VIET_CAST_BY_ID } from './DaiVietCast.js';
/**
 * DAIVIETGAME v2.5.0 — Wave 3 & v2.5.0 Systems
 * Pure data & deterministic logic for:
 * - Region Story-Progression Unlock Map (Fog of War thresholds)
 * - Boss / Maze Bonus Gear Drop Resolver
 * - Bầu Cua Dân Gian (Quán Chủ)
 * - Vòng Quay Rối Nước / Gacha (Chú Tễu)
 * - Câu Cá Sông Hồng (Lão Ngư Bàu Rách)
 * - Mê Cung Mật Khố (Vân Khách / Đạo Tĩnh)
 * - Đài Khiêu Chiến Boss Tuần (Tướng Thiết Giáp)
 * - Sổ Án & Đồ Giám Giang Hồ (Thầy Đồ Vũ Bình / Huyền Cơ Tử)
 */
import { COMPANIONS } from './CompanionsData.js';
import { ALL_GEAR, EQUIP_SLOTS, getGearIcon } from './rpgSystems.js';

export const REGION_UNLOCK_CHAPTER = {
  inn: 1,
  region2: 2,
  region3: 6,
  region4: 10,
  region5: 15,
  region6: 20,
  region7: 23,
};

export const REGION_NAMES = {
  inn: 'Vùng 1 · Quán Rồng Lửa & Tây Bắc',
  region2: 'Vùng 2 · Ngũ Đại Võ Viện & Thất Sơn',
  region3: 'Vùng 3 · Kinh Thành Thăng Long',
  region4: 'Vùng 4 · Sông Hồng & Đèo Hải Vân',
  region5: 'Vùng 5 · Biên Ải & Thiết Giáp Quân',
  region6: 'Vùng 6 · Hẻm Núi Đỏ Chi Lăng',
  region7: 'Vùng 7 · Đỉnh Tây Bắc Trăng Máu',
};

export function isRegionUnlockedByChapter(regionId, maxChapter, unlockAll = false) {
  if (unlockAll) return true;
  const req = REGION_UNLOCK_CHAPTER[regionId] ?? 1;
  return (Number(maxChapter) || 1) >= req;
}

export function rollBonusGearDrop(save, chance = 0.6) {
  if (Math.random() > chance) return null;
  const owned = new Set(save.ownedGear || []);
  const unowned = ALL_GEAR.filter((g) => !owned.has(g.id));
  if (!unowned.length) return null;
  const pick = unowned[Math.floor(Math.random() * unowned.length)];
  save.ownedGear.push(pick.id);
  const slotObj = EQUIP_SLOTS.find((s) => s.key === pick.slot);
  return { ...pick, slotLabel: slotObj ? slotObj.label : pick.slot };
}

export const BAUCUA_FACES = [
  { id: 'bau', name: 'Bầu', tag: 'Mộc', color: '#34d399' },
  { id: 'cua', name: 'Cua', tag: 'Thủy', color: '#38bdf8' },
  { id: 'tom', name: 'Tôm', tag: 'Hỏa', color: '#fb923c' },
  { id: 'ca', name: 'Cá', tag: 'Kim', color: '#fbbf24' },
  { id: 'ga', name: 'Gà', tag: 'Thổ', color: '#f87171' },
  { id: 'nai', name: 'Nai', tag: 'Phong', color: '#c084fc' },
];

export function rollBauCua(betFaceId, stake) {
  const dice = [0, 1, 2].map(() => BAUCUA_FACES[Math.floor(Math.random() * BAUCUA_FACES.length)]);
  const hits = dice.filter((d) => d.id === betFaceId).length;
  const payout = hits > 0 ? stake * (hits + 1) : 0;
  return { dice, hits, payout, net: payout - stake };
}

export function spinGacha(save, count = 1) {
  const results = [];
  let spins = Number(save.sideStats?.gachaSpins) || 0;
  for (let i = 0; i < count; i++) {
    spins += 1;
    const isPity = spins % 10 === 0;
    const roll = Math.random();
    const unrecruited = COMPANIONS.filter((c) => !save.recruited.includes(c.id));
    const unownedGear = ALL_GEAR.filter((g) => !save.ownedGear.includes(g.id));

    const recruitedComps = COMPANIONS.filter((c) => save.recruited.includes(c.id));
    if (isPity || roll < 0.30) {
      const pullDup = unrecruited.length === 0 || (recruitedComps.length > 0 && Math.random() < 0.38);
      if (!pullDup && unrecruited.length > 0) {
        const pick = unrecruited[Math.floor(Math.random() * unrecruited.length)];
        save.recruited.push(pick.id);
        save.compStars = save.compStars || {};
        save.compStars[pick.id] = save.compStars[pick.id] || 1;
        if (save.battleSquad.length < 4) save.battleSquad.push(pick.id);
        const dvName = DAI_VIET_CAST_BY_ID[pick.id]?.name || pick.name;
        const portrait = pick.portrait ? `./${pick.portrait}` : `./assets/images/companions/${pick.id}.webp`;
        results.push({ type: 'companion', compId: pick.id, portrait, title: dvName, sub: `Đồng hành mới (1 Sao) · ${pick.sect || 'Giang Hồ'}`, rare: true });
      } else if (recruitedComps.length > 0) {
        const pick = recruitedComps[Math.floor(Math.random() * recruitedComps.length)];
        save.compShards = save.compShards || {};
        save.compShards[pick.id] = (save.compShards[pick.id] || 0) + 20;
        const dvName = DAI_VIET_CAST_BY_ID[pick.id]?.name || pick.name;
        const portrait = pick.portrait ? `./${pick.portrait}` : `./assets/images/companions/${pick.id}.webp`;
        results.push({ type: 'shard', compId: pick.id, portrait, title: `${dvName} (+20 Mảnh)`, sub: `Tướng trùng hóa Mảnh Đột Phá · Đang có ${save.compShards[pick.id]} mảnh`, rare: true });
      }
    } else if (roll < 0.56 && unownedGear.length > 0) {
      const pick = unownedGear[Math.floor(Math.random() * unownedGear.length)];
      save.ownedGear.push(pick.id);
      const sl = EQUIP_SLOTS.find((s) => s.key === pick.slot)?.label || pick.slot;
      results.push({ type: 'gear', gearId: pick.id, portrait: getGearIcon(pick), title: pick.name, sub: `Ô ${sl} · Hành Trang`, rare: ['epic', 'excellent', 'legendary', 'exceptional'].includes(pick.rarity) });
    } else {
      const silver = 20 + Math.floor(Math.random() * 35);
      const xp = 30 + Math.floor(Math.random() * 45);
      results.push({ type: 'supply', portrait: './assets/images/v900/supply_chest.webp', title: `+${silver} Bạc · +${xp} KN`, sub: 'Rương Rối Nước', silver, xp, rare: false });
    }
  }
  return { results, totalSpins: spins };
}

export const FISH_TABLE = [
  { id: 'ca_bong', name: 'Cá Bống Sông Hồng', rarity: 'Thường', weight: 28, silver: 18, xp: 15 },
  { id: 'ca_chep', name: 'Cá Chép Vàng', rarity: 'Thường', weight: 24, silver: 26, xp: 22 },
  { id: 'ca_ro', name: 'Cá Rô Đồng Tây Bắc', rarity: 'Thường', weight: 18, silver: 22, xp: 18 },
  { id: 'ca_lang', name: 'Cá Lăng Đuôi Đỏ', rarity: 'Hiếm', weight: 13, silver: 45, xp: 40 },
  { id: 'ca_anh_vu', name: 'Cá Anh Vũ Tiến Vua', rarity: 'Hiếm', weight: 8, silver: 68, xp: 55 },
  { id: 'rua_vang', name: 'Rùa Vàng Cổ Sông Nhị', rarity: 'Cực Hiếm', weight: 5, silver: 110, xp: 90 },
  { id: 'hop_co', name: 'Hộp Cổ Vật Đời Trần', rarity: 'Truyền Thuyết', weight: 4, silver: 155, xp: 120 },
];

export function castFishingLine(bait = 'normal') {
  const bonusRare = bait === 'premium' ? 1.85 : 1.0;
  const weighted = FISH_TABLE.map((f) => ({
    ...f,
    w: f.rarity === 'Thường' ? f.weight : f.weight * bonusRare,
  }));
  const total = weighted.reduce((s, f) => s + f.w, 0);
  let r = Math.random() * total;
  for (const f of weighted) {
    r -= f.w;
    if (r <= 0) return f;
  }
  return FISH_TABLE[0];
}

export const MAZE_MAX_FLOOR = 5;

export function resolveMazeStep(floor, heroLevel) {
  const lv = Math.max(1, Number(heroLevel) || 1);
  if (floor >= MAZE_MAX_FLOOR) {
    return {
      kind: 'boss',
      title: `Tầng ${floor} · Thủ Vệ Mật Khố Vạn Lợi`,
      desc: 'Cánh cửa mật khố cuối cùng hé mở, đội hộ vệ tinh nhuệ chắn đường!',
      silver: 120 + lv * 12,
      xp: 160 + lv * 15,
      enemies: [
        { name: 'Tổng Quản Mật Khố', sprite: 'trinh_nghiem', hp: Math.round(240 + lv * 36), atk: Math.round(28 + lv * 4.2), def: 28 + lv * 2, x: 2, y: 1 },
        { name: 'Hộ Vệ Tinh Nhuệ', sprite: 'van_loi', hp: Math.round(160 + lv * 24), atk: Math.round(21 + lv * 3.2), def: 22 + lv, x: 1, y: 2 },
      ],
    };
  }
  const r = Math.random();
  if (r < 0.42) {
    const silver = 28 + floor * 14 + lv * 2;
    const xp = 25 + floor * 12;
    return {
      kind: 'chest',
      title: `Tầng ${floor} · Rương Cổ Mật Khố`,
      desc: `Phát hiện rương bạc giấu sau bức tường đá: nhận +${silver} Bạc và +${xp} Kinh nghiệm.`,
      silver,
      xp,
    };
  }
  if (r < 0.78) {
    return {
      kind: 'ambush',
      title: `Tầng ${floor} · Phục Kích Trong Mê Cung`,
      desc: 'Ám tiễn vụt ra từ hành lang tối — chuẩn bị bày trận 4×4!',
      silver: 42 + floor * 15,
      xp: 60 + floor * 18,
      enemies: [
        { name: 'Sát Thủ Mật Đạo', sprite: 'hac_anh', hp: Math.round(135 + (lv + floor) * 24), atk: Math.round(20 + (lv + floor) * 3.2), def: 20 + lv, x: 2, y: 1 },
        { name: 'Tuần Đinh Mật Khố', sprite: 'van_loi', hp: Math.round(115 + (lv + floor) * 20), atk: Math.round(17 + (lv + floor) * 2.8), def: 18 + lv, x: 1, y: 2 },
      ],
    };
  }
  return {
    kind: 'shrine',
    title: `Tầng ${floor} · Bia Đá Cổ Ngữ`,
    desc: 'Lĩnh ngộ một đoạn tâm pháp cổ trên vách đá: nhận +55 Kinh nghiệm & +18 Bạc.',
    silver: 18,
    xp: 55 + floor * 10,
  };
}

export const WEEKLY_BOSSES = [
  {
    id: 'wb_trinh_nghiem',
    unlockChapter: 8,
    name: 'Trịnh Nghiêm · Tổng Quản Vạn Lợi',
    tier: 'Bậc 1 · Sông Hồng',
    sprite: 'trinh_nghiem',
    minionSprite: 'van_loi',
    hpMult: 1.0,
    atkMult: 1.0,
    silver: 160,
    xp: 220,
    desc: 'Chủ mưu thương hội Vạn Lợi với đội hộ vệ thiết giáp bảo kê hai cánh.',
  },
  {
    id: 'wb_cao_le',
    unlockChapter: 10,
    name: 'Tướng Cao Lệ · Thiết Kỵ Bắc Triều',
    tier: 'Bậc 2 · Biên Ải',
    sprite: 'cao_le',
    minionSprite: 'thiet_ky',
    hpMult: 1.35,
    atkMult: 1.22,
    silver: 240,
    xp: 320,
    desc: 'Chủ tướng kỵ binh giáp nặng — phòng ngự cao, đòn quét tiền tuyến cực mạnh.',
  },
  {
    id: 'wb_huyet_sat',
    unlockChapter: 20,
    name: 'Huyết Sát Tôn Giả · Đêm Trăng Máu',
    tier: 'Bậc 3 · Tuyệt Đỉnh',
    sprite: 'huyet_sat_ton_gia',
    minionSprite: 'huyet_sat_linh',
    hpMult: 1.75,
    atkMult: 1.45,
    silver: 360,
    xp: 480,
    desc: 'Trùm cuối ma giáo trong Huyết Vụ — cần đội hình 6 người và Tâm Pháp cấp cao.',
  },
];

export function buildWeeklyBossPack(boss, heroLevel) {
  const lv = Math.max(1, Number(heroLevel) || 1);
  const baseHp = Math.round((360 + lv * 52) * boss.hpMult);
  const baseAtk = Math.round((32 + lv * 4.5) * boss.atkMult);
  return {
    id: `WEEKLY_${boss.id}`,
    title: `Boss Tuần: ${boss.name}`,
    isWeeklyBoss: true,
    bossId: boss.id,
    silver: boss.silver,
    xp: boss.xp,
    battlePack: {
      title: `Boss Tuần · ${boss.name}`,
      enemies: [
        { name: boss.name.split('·')[0].trim(), sprite: boss.sprite, hp: baseHp, atk: baseAtk, def: 32 + lv * 2, x: 2, y: 1 },
        { name: 'Hộ Pháp Cánh Trái', sprite: boss.minionSprite, hp: Math.round(baseHp * 0.48), atk: Math.round(baseAtk * 0.72), def: 22 + lv, x: 1, y: 0 },
        { name: 'Hộ Pháp Cánh Phải', sprite: boss.minionSprite, hp: Math.round(baseHp * 0.48), atk: Math.round(baseAtk * 0.72), def: 22 + lv, x: 1, y: 3 },
      ],
    },
  };
}

export const ACHIEVEMENTS = [
  { id: 'ach_ep10', name: 'Bước Chân Giang Hồ', desc: 'Hoàn thành 10 hồi chính truyện', check: (s) => Math.max(s.epIndex || 0, s.maxEpIndex || 0) >= 10, silver: 60, xp: 80 },
  { id: 'ach_squad6', name: 'Tụ Nghĩa Lục Hiệp', desc: 'Chiêu mộ từ 5 đồng hành trở lên', check: (s) => (s.recruited?.length || 0) >= 5, silver: 90, xp: 100 },
  { id: 'ach_gear10', name: 'Kho Binh Khí Đại Việt', desc: 'Sở hữu từ 10 món trang bị', check: (s) => (s.ownedGear?.length || 0) >= 10, silver: 100, xp: 120 },
  { id: 'ach_baucua', name: 'Tay Lắc Quán Rồng Lửa', desc: 'Thắng 3 ván Bầu Cua', check: (s) => (s.sideStats?.bauCuaWins || 0) >= 3, silver: 80, xp: 90 },
  { id: 'ach_fish', name: 'Lão Ngư Sông Hồng', desc: 'Câu được từ 4 loài cá khác nhau', check: (s) => (s.sideStats?.fishCaught?.length || 0) >= 4, silver: 110, xp: 120 },
  { id: 'ach_maze', name: 'Phá Đảo Mật Khố', desc: 'Chinh phục trọn vẹn 5 tầng Mê Cung', check: (s) => (s.sideStats?.mazeClears || 0) >= 1, silver: 140, xp: 160 },
  { id: 'ach_boss', name: 'Trảm Tướng Boss Tuần', desc: 'Hạ gục ít nhất 1 Boss Tuần', check: (s) => (s.sideStats?.bossKills?.length || 0) >= 1, silver: 180, xp: 220 },
  { id: 'ach_ch23', name: 'Quyết Định Huyết Nguyệt', desc: 'Đưa ra lựa chọn ngã rẽ Chương 23', check: (s) => Boolean(s.decisions?.D23H18), silver: 200, xp: 250 },
  { id: 'ach_bounty', name: 'Thợ Săn Lệnh Truy Nã', desc: 'Hoàn thành 3 lệnh truy nã trên Bảng Truy Nã', check: (s) => (s.sideStats?.bountyKills || 0) >= 3, silver: 150, xp: 180 },
  { id: 'ach_villager', name: 'Nghĩa Hiệp Dân Làng', desc: 'Hoàn thành 3 ủy thác phụ từ dân làng', check: (s) => (s.sideStats?.villagerQuestsDone?.length || 0) >= 3, silver: 180, xp: 210 },
];
