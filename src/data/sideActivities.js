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
  region3: 5,
  region4: 11,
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

// === 10 ĐỒNG HÀNH CỐT TRUYỆN (Nhận tự động theo mạch truyện chính, không nằm trong pool quay tướng) ===
export const STORY_RECRUITS_10 = Object.freeze([
  { id: 'companion_03', meet: 'D03H01', chapter: 3, episode: 1, name: 'Thanh Lan' },
  { id: 'companion_51', meet: 'D03H02', chapter: 3, episode: 2, name: 'Tiểu Sáo' },
  { id: 'companion_53', meet: 'D03H10', chapter: 3, episode: 10, name: 'Thiết Yến' },
  { id: 'companion_52', meet: 'D04H12', chapter: 4, episode: 12, name: 'A Lụa' },
  { id: 'companion_23', meet: 'D04H20', chapter: 4, episode: 20, name: 'Mộc An' },
  { id: 'companion_54', meet: 'D05H01', chapter: 5, episode: 1, name: 'Vệ Thanh' },
  { id: 'companion_08', meet: 'D05H10', chapter: 5, episode: 10, name: 'Mai Tước' },
  { id: 'companion_55', meet: 'D06H01', chapter: 6, episode: 1, name: 'Thanh Tâm' },
  { id: 'companion_01', meet: 'D07H20', chapter: 7, episode: 20, name: 'Lôi Nam' },
  { id: 'companion_07', meet: 'D15H03', chapter: 15, episode: 3, name: 'Ngô Sách' },
]);
export const STORY_RECRUIT_ID_SET = new Set(STORY_RECRUITS_10.map((r) => r.id));

// === VÒNG QUAY NHÂN VẬT — Chuẩn 100% GachaData.js từ game gốc ===
export const HERO_GACHA_RARITIES = Object.freeze([
  { tier: 1, name: 'Mộc', color: '#94a3b8', rate: 46, refund: 4 },
  { tier: 2, name: 'Đồng', color: '#4ade80', rate: 28, refund: 6 },
  { tier: 3, name: 'Ngân', color: '#38bdf8', rate: 16, refund: 8 },
  { tier: 4, name: 'Tử Ngọc', color: '#c084fc', rate: 8, refund: 10 },
  { tier: 5, name: 'Long Phượng', color: '#fbbf24', rate: 2, refund: 12 },
]);
export const HERO_GACHA_CONFIG = Object.freeze({
  singleCost: 35,
  fiveCost: 150,
  epicPity: 10,
  legendaryPity: 80,
});

// === VÒNG QUAY TRANG BỊ — Chuẩn 100% GearCatalog.js từ game gốc ===
export const GEAR_GACHA_RARITIES = Object.freeze([
  { rank: 1, id: 'common', name: 'Thường', color: '#aeb9b5', rate: 55 },
  { rank: 2, id: 'rare', name: 'Hiếm', color: '#65b6ee', rate: 29 },
  { rank: 3, id: 'excellent', name: 'Xuất Sắc', color: '#bd8beb', rate: 13 },
  { rank: 4, id: 'exceptional', name: 'Trác Việt', color: '#e7bd62', rate: 3 },
]);
export const GEAR_GACHA_CONFIG = Object.freeze({
  singleCost: 90,
  fiveCost: 400,
  excellentPity: 10,
  exceptionalPity: 50,
});

export function gearTierRank(item) {
  const r = item?.rarity || 'common';
  if (r === 'exceptional' || r === 'legendary') return 4;
  if (r === 'excellent' || r === 'epic') return 3;
  if (r === 'rare') return 2;
  return 1;
}

export function unlockStoryRecruitsUpTo(save, reachedEpIndex, allEpisodes) {
  const joined = [];
  if (!Array.isArray(allEpisodes) || !allEpisodes.length) return joined;
  const maxIdx = Math.max(0, Number(reachedEpIndex) || 0);
  for (const sr of STORY_RECRUITS_10) {
    if (save.recruited.includes(sr.id)) continue;
    const epIdx = allEpisodes.findIndex((e) => e.id === sr.meet);
    if (epIdx >= 0 && maxIdx > epIdx) {
      save.recruited.push(sr.id);
      save.compStars = save.compStars || {};
      save.compStars[sr.id] = save.compStars[sr.id] || 1;
      if (save.battleSquad.length < 4) save.battleSquad.push(sr.id);
      joined.push(sr);
    }
  }
  return joined;
}

export function spinHeroGacha(save, count = 1) {
  const results = [];
  const ss = save.sideStats || (save.sideStats = {});
  let total = Number(ss.gachaSpins) || 0;
  let sinceEpic = Number(ss.gachaSinceEpic) || 0;
  let sinceLeg = Number(ss.gachaSinceLegendary) || 0;
  const gachaPool = COMPANIONS.filter((c) => !STORY_RECRUIT_ID_SET.has(c.id));

  for (let i = 0; i < count; i++) {
    const guarantee = sinceLeg >= HERO_GACHA_CONFIG.legendaryPity - 1
      ? 'legendary'
      : sinceEpic >= HERO_GACHA_CONFIG.epicPity - 1
        ? 'epic'
        : 'none';
    let ticket = Math.random() * 100;
    let tier = 5;
    for (const r of HERO_GACHA_RARITIES) {
      ticket -= r.rate;
      if (ticket < 0) { tier = r.tier; break; }
    }
    if (guarantee === 'legendary') tier = 5;
    else if (guarantee === 'epic') tier = Math.max(4, tier);

    let pool = gachaPool.filter((c) => (c.tier || 1) === tier);
    if (!pool.length) pool = gachaPool;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const actualTier = pick.tier || tier;
    const tierMeta = HERO_GACHA_RARITIES[actualTier - 1] || HERO_GACHA_RARITIES[0];
    const duplicate = save.recruited.includes(pick.id);
    const dvName = DAI_VIET_CAST_BY_ID[pick.id]?.name || pick.name;
    const portrait = pick.portrait ? `./${pick.portrait}` : `./assets/images/companions/${pick.id}.webp`;

    let refund = 0;
    if (duplicate) {
      save.compShards = save.compShards || {};
      save.compShards[pick.id] = (save.compShards[pick.id] || 0) + 20;
      refund = tierMeta.refund;
      save.silver = (save.silver || 0) + refund;
    } else {
      save.recruited.push(pick.id);
      save.compStars = save.compStars || {};
      save.compStars[pick.id] = Math.max(1, actualTier >= 5 ? 2 : 1);
      if (save.battleSquad.length < 4) save.battleSquad.push(pick.id);
    }

    total += 1;
    sinceEpic = (guarantee === 'epic' || guarantee === 'legendary' || actualTier >= 4) ? 0 : sinceEpic + 1;
    sinceLeg = (guarantee === 'legendary' || actualTier === 5) ? 0 : sinceLeg + 1;

    results.push({
      kind: 'hero',
      compId: pick.id,
      portrait,
      title: duplicate ? `${dvName} (+20 Mảnh)` : dvName,
      sub: duplicate
        ? `Bậc ${actualTier} · ${tierMeta.name} · Trùng (+${refund}B & +20 Mảnh)`
        : `Bậc ${actualTier} · ${tierMeta.name} · ${pick.sect || 'Giang Hồ'} · Mới`,
      tier: actualTier,
      tierName: tierMeta.name,
      tierColor: tierMeta.color,
      guarantee,
      rare: actualTier >= 4,
    });
  }

  ss.gachaSpins = total;
  ss.gachaSinceEpic = sinceEpic;
  ss.gachaSinceLegendary = sinceLeg;
  return { results, totalSpins: total, sinceEpic, sinceLegendary: sinceLeg };
}

export function spinGearGacha(save, count = 1, pricePaid = 90) {
  const results = [];
  const ss = save.sideStats || (save.sideStats = {});
  let total = Number(ss.gearGachaSpins) || 0;
  let sinceEx = Number(ss.gearSinceExcellent) || 0;
  let sinceTop = Number(ss.gearSinceExceptional) || 0;

  for (let i = 0; i < count; i++) {
    const guarantee = sinceTop >= GEAR_GACHA_CONFIG.exceptionalPity - 1
      ? 'exceptional'
      : sinceEx >= GEAR_GACHA_CONFIG.excellentPity - 1
        ? 'excellent'
        : 'none';
    let ticket = Math.random() * 100;
    let rank = 4;
    for (const r of GEAR_GACHA_RARITIES) {
      ticket -= r.rate;
      if (ticket < 0) { rank = r.rank; break; }
    }
    if (guarantee === 'exceptional') rank = 4;
    else if (guarantee === 'excellent') rank = Math.max(3, rank);

    let pool = ALL_GEAR.filter((g) => gearTierRank(g) === rank);
    if (!pool.length) pool = ALL_GEAR;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const actualRank = gearTierRank(pick);
    const meta = GEAR_GACHA_RARITIES[actualRank - 1] || GEAR_GACHA_RARITIES[0];
    const duplicate = save.ownedGear.includes(pick.id);
    const sl = EQUIP_SLOTS.find((s) => s.key === pick.slot)?.label || pick.slot;

    let refund = 0;
    if (duplicate) {
      refund = Math.round((pricePaid * 0.8) / count);
      save.silver = (save.silver || 0) + refund;
    } else {
      save.ownedGear.push(pick.id);
    }

    total += 1;
    sinceEx = (guarantee === 'excellent' || guarantee === 'exceptional' || actualRank >= 3) ? 0 : sinceEx + 1;
    sinceTop = (guarantee === 'exceptional' || actualRank === 4) ? 0 : sinceTop + 1;

    results.push({
      kind: 'gear',
      gearId: pick.id,
      portrait: getGearIcon(pick),
      title: pick.name,
      sub: duplicate
        ? `Bậc ${actualRank} · ${meta.name} · Ô ${sl} · Trùng (Hoàn +${refund}B)`
        : `Bậc ${actualRank} · ${meta.name} · Ô ${sl} · Hành Trang`,
      tier: actualRank,
      tierName: meta.name,
      tierColor: meta.color,
      guarantee,
      rare: actualRank >= 3,
    });
  }

  ss.gearGachaSpins = total;
  ss.gearSinceExcellent = sinceEx;
  ss.gearSinceExceptional = sinceTop;
  return { results, totalSpins: total, sinceExcellent: sinceEx, sinceExceptional: sinceTop };
}

export function spinGacha(save, count = 1) {
  return spinHeroGacha(save, count);
}

// === GIỚI HẠN KINH TẾ NGÀY / TUẦN (Giờ Việt Nam UTC+7 — chống spam tiền & EXP vô hạn) ===
export const FISHING_DAILY_LIMIT = 10;
export const FISHING_PREMIUM_COST = 20;
export const MAZE_DAILY_RUNS = 3;
export const ESCORT_DAILY_LIMIT = 5;
export const ARENA_DAILY_REWARD_LIMIT = 5;
export const BOUNTY_DAILY_LIMIT = 5;

export function getVnDayKey(now = Date.now()) {
  const vn = new Date(now + 7 * 3600 * 1000);
  const y = vn.getUTCFullYear();
  const m = String(vn.getUTCMonth() + 1).padStart(2, '0');
  const d = String(vn.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getVnWeekKey(now = Date.now()) {
  const vn = new Date(now + 7 * 3600 * 1000);
  const day = (vn.getUTCDay() + 6) % 7; // Mon=0..Sun=6
  const thursday = new Date(vn.getTime() + (3 - day) * 86400000);
  const yearStart = new Date(Date.UTC(thursday.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((thursday - yearStart) / 86400000) + 1) / 7);
  return `${thursday.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export const FISH_TABLE = [
  { id: 'ca_bong', name: 'Cá Bống Sông Hồng', rarity: 'Thường', weight: 30, silver: 8, xp: 6 },
  { id: 'ca_chep', name: 'Cá Chép Vàng', rarity: 'Thường', weight: 25, silver: 12, xp: 9 },
  { id: 'ca_ro', name: 'Cá Rô Đồng Tây Bắc', rarity: 'Thường', weight: 20, silver: 10, xp: 8 },
  { id: 'ca_lang', name: 'Cá Lăng Đuôi Đỏ', rarity: 'Hiếm', weight: 12, silver: 20, xp: 14 },
  { id: 'ca_anh_vu', name: 'Cá Anh Vũ Tiến Vua', rarity: 'Hiếm', weight: 7, silver: 30, xp: 20 },
  { id: 'rua_vang', name: 'Rùa Vàng Cổ Sông Nhị', rarity: 'Cực Hiếm', weight: 4, silver: 48, xp: 30 },
  { id: 'hop_co', name: 'Hộp Cổ Vật Đời Trần', rarity: 'Truyền Thuyết', weight: 2, silver: 75, xp: 45 },
];

export function castFishingLine(bait = 'normal') {
  const bonusRare = bait === 'premium' ? 2.0 : 1.0;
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

// === RƯƠNG TU LUYỆN NGOẠI TUYẾN (AFK IDLE CHEST — Tích lũy tối đa 12 giờ, chống tua đồng hồ) ===
export const AFK_MAX_MINUTES = 12 * 60; // 720 phút (12 giờ)
export const AFK_MIN_CLAIM_MINUTES = 5;

export function computeAfkChestStatus(save, maxChapter = 1, now = Date.now()) {
  const ch = Math.max(1, Math.min(28, Number(maxChapter) || 1));
  const lastRaw = Number(save?.sideStats?.afkLastClaimAt || 0);
  const safeLast = lastRaw > 0 && lastRaw <= now ? lastRaw : now;
  const elapsedMs = Math.max(0, now - safeLast);
  const elapsedMinutes = Math.min(AFK_MAX_MINUTES, Math.floor(elapsedMs / 60000));
  const hours = elapsedMinutes / 60;
  const silverPerHour = 12 + (ch - 1) * 4;
  const xpPerHour = 18 + (ch - 1) * 7;
  const silver = Math.floor(hours * silverPerHour);
  const xp = Math.floor(hours * xpPerHour);
  const supplyBundles = Math.min(6, Math.floor(elapsedMinutes / 120));
  const ready = elapsedMinutes >= AFK_MIN_CLAIM_MINUTES && (silver > 0 || xp > 0);
  const full = elapsedMinutes >= AFK_MAX_MINUTES;
  return {
    elapsedMinutes,
    maxMinutes: AFK_MAX_MINUTES,
    pct: Math.min(100, Math.round((elapsedMinutes / AFK_MAX_MINUTES) * 100)),
    silverPerHour,
    xpPerHour,
    silver,
    xp,
    fish: supplyBundles,
    herbs: supplyBundles,
    ready,
    full,
  };
}

export function claimAfkChest(save, maxChapter = 1, now = Date.now()) {
  if (!save.sideStats || typeof save.sideStats !== 'object') save.sideStats = {};
  const st = computeAfkChestStatus(save, maxChapter, now);
  if (!st.ready) {
    return { ok: false, status: st, msg: `Cần tích lũy ít nhất ${AFK_MIN_CLAIM_MINUTES} phút để mở Rương Lữ Hành.` };
  }
  save.sideStats.afkLastClaimAt = now;
  save.sideStats.fishStock = Math.max(0, Number(save.sideStats.fishStock || 0)) + st.fish;
  save.sideStats.herbs = Math.max(0, Number(save.sideStats.herbs || 0)) + st.herbs;
  save.sideStats.afkClaimsTotal = Math.max(0, Number(save.sideStats.afkClaimsTotal || 0)) + 1;
  return {
    ok: true,
    silver: st.silver,
    xp: st.xp,
    fish: st.fish,
    herbs: st.herbs,
    elapsedMinutes: st.elapsedMinutes,
    msg: `Mở Rương Lữ Hành (${Math.floor(st.elapsedMinutes / 60)}g${st.elapsedMinutes % 60}p): +${st.silver} Bạc · +${st.xp} XP${st.fish > 0 ? ` · +${st.fish} Cá · +${st.herbs} Thảo Dược` : ''}!`,
  };
}

// === NHIỆM VỤ NGÀY (DAILY MISSIONS — Reset 00:00 giờ VN UTC+7) ===
export const DAILY_MISSIONS = Object.freeze([
  { id: 'daily_fish', key: 'fish', name: 'Thả Cần Sông Hồng', desc: 'Câu cá 2 lần trong ngày', target: 2, points: 20, silver: 15, xp: 15, tab: 'fishing' },
  { id: 'daily_forge', key: 'forge', name: 'Rèn Binh Cường Hóa', desc: 'Nâng Lò Rèn hoặc Cường hóa trang bị 1 lần', target: 1, points: 20, silver: 20, xp: 20, tab: 'bag' },
  { id: 'daily_camp', key: 'camp', name: 'Bếp Lửa Trại Quân', desc: 'Nấu ăn hoặc nâng Trận Pháp 1 lần', target: 1, points: 20, silver: 20, xp: 20, tab: 'camp' },
  { id: 'daily_battle', key: 'battle', name: 'Xuất Trận Hành Hiệp', desc: 'Thắng 2 trận chiến bất kỳ', target: 2, points: 20, silver: 25, xp: 30, tab: 'bounties' },
  { id: 'daily_arena_tower', key: 'arena_tower', name: 'Thử Sức Cao Thủ', desc: 'Đánh 1 trận Lôi Đài, Tháp 100 hoặc Ngũ Hành Các', target: 1, points: 20, silver: 25, xp: 30, tab: 'arena' },
]);

export const DAILY_MILESTONES = Object.freeze([
  { id: 'dm_60', points: 60, name: 'Rương Năng Động 60', silver: 45, xp: 40, herbs: 2, shards: 0 },
  { id: 'dm_100', points: 100, name: 'Rương Năng Động 100', silver: 80, xp: 80, herbs: 3, shards: 5 },
]);

export function ensureDailyMissionsState(save, now = Date.now()) {
  if (!save.sideStats || typeof save.sideStats !== 'object') save.sideStats = {};
  const ss = save.sideStats;
  const today = getVnDayKey(now);
  if (ss.dailyMissionsDate !== today) {
    ss.dailyMissionsDate = today;
    ss.dailyProgress = { fish: 0, forge: 0, camp: 0, battle: 0, arena_tower: 0 };
    ss.dailyClaimed = [];
    ss.dailyMilestoneClaimed = [];
  }
  if (!ss.dailyProgress || typeof ss.dailyProgress !== 'object') {
    ss.dailyProgress = { fish: 0, forge: 0, camp: 0, battle: 0, arena_tower: 0 };
  }
  if (!Array.isArray(ss.dailyClaimed)) ss.dailyClaimed = [];
  if (!Array.isArray(ss.dailyMilestoneClaimed)) ss.dailyMilestoneClaimed = [];
  return ss;
}

export function recordDailyProgress(save, key, amount = 1, now = Date.now()) {
  const ss = ensureDailyMissionsState(save, now);
  if (!key) return;
  ss.dailyProgress[key] = Math.max(0, Number(ss.dailyProgress[key] || 0)) + Math.max(1, Math.round(Number(amount) || 1));
}

export function getDailyMissionSummary(save, now = Date.now()) {
  const ss = ensureDailyMissionsState(save, now);
  let points = 0;
  let claimableTasks = 0;
  const tasks = DAILY_MISSIONS.map((m) => {
    const cur = Math.min(m.target, Math.max(0, Number(ss.dailyProgress[m.key] || 0)));
    const claimed = ss.dailyClaimed.includes(m.id);
    if (claimed) points += m.points;
    const ready = !claimed && cur >= m.target;
    if (ready) claimableTasks++;
    return { ...m, cur, claimed, ready };
  });
  let claimableMilestones = 0;
  const milestones = DAILY_MILESTONES.map((ms) => {
    const claimed = ss.dailyMilestoneClaimed.includes(ms.id);
    const ready = !claimed && points >= ms.points;
    if (ready) claimableMilestones++;
    return { ...ms, claimed, ready };
  });
  return {
    dayKey: ss.dailyMissionsDate,
    points,
    maxPoints: 100,
    tasks,
    milestones,
    claimableCount: claimableTasks + claimableMilestones,
  };
}

export function claimDailyMission(save, missionId, now = Date.now()) {
  const ss = ensureDailyMissionsState(save, now);
  const m = DAILY_MISSIONS.find((x) => x.id === missionId);
  if (!m) return { ok: false, msg: 'Nhiệm vụ không tồn tại.' };
  if (ss.dailyClaimed.includes(m.id)) return { ok: false, msg: 'Đã nhận thưởng nhiệm vụ này hôm nay.' };
  const cur = Math.max(0, Number(ss.dailyProgress[m.key] || 0));
  if (cur < m.target) return { ok: false, msg: `Cần hoàn thành ${m.target} lượt (${cur}/${m.target}).` };
  ss.dailyClaimed.push(m.id);
  return { ok: true, silver: m.silver, xp: m.xp, points: m.points, msg: `Hoàn thành [${m.name}]: +${m.silver} Bạc · +${m.xp} XP · +${m.points} điểm ngày!` };
}

export function claimDailyMilestone(save, milestoneId, now = Date.now()) {
  const summary = getDailyMissionSummary(save, now);
  const ms = summary.milestones.find((x) => x.id === milestoneId);
  if (!ms) return { ok: false, msg: 'Mốc thưởng không tồn tại.' };
  if (ms.claimed) return { ok: false, msg: 'Đã nhận mốc này hôm nay.' };
  if (!ms.ready) return { ok: false, msg: `Cần đạt ${ms.points} điểm năng động (${summary.points}/${ms.points}).` };
  save.sideStats.dailyMilestoneClaimed.push(ms.id);
  save.sideStats.herbs = Math.max(0, Number(save.sideStats.herbs || 0)) + (ms.herbs || 0);
  let shardHeroId = null;
  if ((ms.shards || 0) > 0) {
    const ownedComps = (save.recruited || []).filter((id) => id && id !== 'kha_van');
    if (ownedComps.length) {
      shardHeroId = ownedComps[Math.floor(Math.random() * ownedComps.length)];
      if (!save.compShards || typeof save.compShards !== 'object') save.compShards = {};
      save.compShards[shardHeroId] = Math.max(0, Number(save.compShards[shardHeroId] || 0)) + ms.shards;
    }
  }
  return {
    ok: true,
    silver: ms.silver,
    xp: ms.xp,
    herbs: ms.herbs || 0,
    shards: shardHeroId ? ms.shards : 0,
    shardHeroId,
    msg: `Mở [${ms.name}]: +${ms.silver} Bạc · +${ms.xp} XP${ms.herbs ? ` · +${ms.herbs} Thảo Dược` : ''}${shardHeroId ? ` · +${ms.shards} Mảnh Đồng Hành` : ''}!`,
  };
}

// === 18 RƯƠNG ẨN KHÁM PHÁ BẢN ĐỒ CON (Mở 1 lần duy nhất mỗi bản lưu — tọa độ đã xác minh đi được) ===
export const SUBMAP_TREASURES = Object.freeze([
  { id: 'tr_inn_1', sceneId: 'inn', x: 295, y: 790, kind: 'chest', name: 'Hòm Gỗ Sân Sau Quán', silver: 35, xp: 25, fish: 1, herbs: 1 },
  { id: 'tr_forge_1', sceneId: 'forge', x: 170, y: 430, kind: 'chest', name: 'Rương Thiết Khoáng Thợ Bảy', silver: 40, xp: 30, fish: 0, herbs: 2 },
  { id: 'tr_arena_1', sceneId: 'arena', x: 1230, y: 465, kind: 'chest', name: 'Túi Thưởng Lôi Đài Cổ', silver: 45, xp: 35, fish: 1, herbs: 1 },
  { id: 'tr_bamboo_1', sceneId: 'bamboo', x: 1090, y: 395, kind: 'herb', name: 'Bó Thảo Dược Rừng Trúc', silver: 40, xp: 35, fish: 0, herbs: 3 },
  { id: 'tr_eastpass_1', sceneId: 'east_pass', x: 1250, y: 470, kind: 'chest', name: 'Hành Nang Thương Khách Đèo Đông', silver: 50, xp: 40, fish: 1, herbs: 2 },
  { id: 'tr_r2_1', sceneId: 'region2', x: 555, y: 495, kind: 'chest', name: 'Tráp Bạc Sân Võ Viện', silver: 55, xp: 45, fish: 1, herbs: 2 },
  { id: 'tr_r2_mtn_1', sceneId: 'region2_mountain', x: 575, y: 535, kind: 'herb', name: 'Nhân Sâm Sườn Núi Tây Bắc', silver: 60, xp: 55, fish: 0, herbs: 4 },
  { id: 'tr_r3_1', sceneId: 'region3', x: 245, y: 810, kind: 'chest', name: 'Kiện Hàng Bỏ Quên Thương Cảng', silver: 65, xp: 60, fish: 2, herbs: 1 },
  { id: 'tr_r3_dock_1', sceneId: 'region3_dock', x: 540, y: 590, kind: 'chest', name: 'Hòm Thuyền Bến Chương Dương', silver: 65, xp: 60, fish: 3, herbs: 1 },
  { id: 'tr_r3_vault_1', sceneId: 'region3_vault', x: 330, y: 590, kind: 'chest', name: 'Ngân Khố Cổ Kho Đông', silver: 80, xp: 70, fish: 0, herbs: 2 },
  { id: 'tr_r4_1', sceneId: 'region4', x: 275, y: 1000, kind: 'herb', name: 'Giỏ Cá & Quế Bến Sông Hồng', silver: 70, xp: 65, fish: 3, herbs: 2 },
  { id: 'tr_r4_hv_1', sceneId: 'region4_haivan', x: 535, y: 325, kind: 'chest', name: 'Hộp Cổ Vật Đỉnh Hải Vân', silver: 85, xp: 80, fish: 1, herbs: 3 },
  { id: 'tr_r4_bg_1', sceneId: 'region4_bacgiang', x: 130, y: 585, kind: 'chest', name: 'Bọc Quân Lương Bến Bắc Giang', silver: 75, xp: 70, fish: 2, herbs: 2 },
  { id: 'tr_r5_1', sceneId: 'region5', x: 295, y: 1115, kind: 'chest', name: 'Hòm Quân Nhu Biên Ải', silver: 85, xp: 80, fish: 2, herbs: 2 },
  { id: 'tr_r5_sup_1', sceneId: 'region5_supply', x: 275, y: 560, kind: 'herb', name: 'Dược Liệu Rừng Đá Lạng Sơn', silver: 85, xp: 85, fish: 1, herbs: 4 },
  { id: 'tr_r6_1', sceneId: 'region6', x: 215, y: 585, kind: 'chest', name: 'Ấn Ký Cổ Chiến Trường Chi Lăng', silver: 95, xp: 95, fish: 2, herbs: 3 },
  { id: 'tr_r7_1', sceneId: 'region7', x: 175, y: 780, kind: 'chest', name: 'Bí Bảo Thạch Đàn Trăng Máu', silver: 105, xp: 105, fish: 2, herbs: 3 },
  { id: 'tr_r7_dawn_1', sceneId: 'region7_dawn', x: 165, y: 560, kind: 'chest', name: 'Bảo Hạp Bình Minh Tây Bắc', silver: 120, xp: 120, fish: 3, herbs: 4 },
]);

export function getTreasuresForScene(sceneId, openedList = []) {
  const opened = new Set(Array.isArray(openedList) ? openedList : []);
  return SUBMAP_TREASURES.filter((t) => t.sceneId === sceneId && !opened.has(t.id));
}

