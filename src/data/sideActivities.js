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
