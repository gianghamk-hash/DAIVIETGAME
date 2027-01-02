// Expanded Side Activities ported from game gốc (wuxia-autobattler):
// Cluster 1: Áp Tiêu Đường Dài (Escort), Lửa Trại Nấu Ăn (Camp), Trận Pháp Đội Hình (Formations)
// Cluster 2: Lôi Đài Luận Võ (Arena), Tháp Thí Luyện 100 Tầng (Tower), Ngũ Hành Các (Elemental Towers)

export const ESCORT_TIERS = Object.freeze([
  { id: 'escort_thanhkhe', name: 'Tuyến Thanh Khê', minChapter: 1, silver: 75, xp: 110, enemyMul: 0.92, region: 'inn', desc: 'Chặng ngắn ven trấn, sơn tặc quấy phá.' },
  { id: 'escort_thanglong', name: 'Tuyến Thăng Long', minChapter: 4, silver: 135, xp: 190, enemyMul: 1.08, region: 'region3', desc: 'Tuyến thương lộ chính, hộ vệ Vạn Lợi phục kích.' },
  { id: 'escort_chilang', name: 'Tuyến Ải Chi Lăng', minChapter: 10, silver: 220, xp: 310, enemyMul: 1.24, region: 'region5', desc: 'Đường đèo hiểm trở, Thiết Kỵ Bắc Triều chặn cướp.' },
]);

export const ESCORT_EVENTS = Object.freeze([
  {
    id: 'fog_bridge',
    title: 'Sương mù phủ Cầu Đá',
    desc: 'Phía trước sương dày bất thường, dấu bánh xe lạ cắt ngang lối đi. Xe tiêu có thể rơi vào ổ phục kích.',
    choices: [
      { id: 'negotiate', label: 'Hối lộ trạm gác (-8 Bạc)', desc: '-20% sức địch chặng cuối, +2 Thảo Dược.', silverCost: 8, enemyScale: 0.8, bonusHerb: 2, bonusSilver: 0 },
      { id: 'detour', label: 'Đi đường vòng ven suối', desc: '-10% sức địch, giảm 15 Bạc thưởng.', silverCost: 0, enemyScale: 0.9, bonusHerb: 0, bonusSilver: -15 },
      { id: 'charge', label: 'Giữ tốc độ phá vây', desc: '+15% sức địch, thắng thêm +45 Bạc & +1 Thảo Dược.', silverCost: 0, enemyScale: 1.15, bonusHerb: 1, bonusSilver: 45 },
    ],
  },
  {
    id: 'broken_axle',
    title: 'Trục xe gãy giữa đèo',
    desc: 'Bánh xe tiêu sập xuống rãnh bùn, trong rừng thấp thoáng ánh đao sơn tặc đang áp sát.',
    choices: [
      { id: 'negotiate', label: 'Gia cố trục ngay (-10 Bạc)', desc: 'Toàn đội nhận Khiên +15% HP trận cuối & +25 Bạc.', silverCost: 10, shieldPct: 0.15, enemyScale: 0.95, bonusSilver: 25 },
      { id: 'detour', label: 'Chuyển sang ngựa thồ nhẹ', desc: '+12% Tốc đánh toàn đội chặng cuối.', spdBonus: 0.12, enemyScale: 1.0, bonusSilver: 0 },
      { id: 'charge', label: 'Dựng xe làm chiến lũy', desc: '+15% sức địch, thắng thêm +55 Bạc & +2 Thảo Dược.', enemyScale: 1.15, bonusHerb: 2, bonusSilver: 55 },
    ],
  },
  {
    id: 'toll_bandits',
    title: 'Trạm thu mãi lộ bất ngờ',
    desc: 'Một toán đầu lĩnh chặn hẻm núi đòi nộp tiền qua đường trước khi trời sập tối.',
    choices: [
      { id: 'negotiate', label: 'Nộp lệ mở đường (-12 Bạc)', desc: '-25% sức địch chặng cuối.', silverCost: 12, enemyScale: 0.75, bonusSilver: 0 },
      { id: 'detour', label: 'Bắn pháo hiệu gọi tiếp ứng', desc: '+12% Công toàn đội chặng cuối.', atkBonus: 0.12, enemyScale: 1.0, bonusSilver: 0 },
      { id: 'charge', label: 'Rút binh khí tuyên chiến', desc: '+18% sức địch, thắng thêm +65 Bạc & +2 Thảo Dược.', enemyScale: 1.18, bonusHerb: 2, bonusSilver: 65 },
    ],
  },
  {
    id: 'merchant_convoy',
    title: 'Đoàn thương nhân xin đi nhờ',
    desc: 'Một đoàn buôn thuốc gặp cướp nấp bên miếu hoang, muốn nhập đoàn cùng xe tiêu.',
    choices: [
      { id: 'negotiate', label: 'Nhận bảo kê đoàn buôn', desc: '+12% sức địch, thắng thêm +40 Bạc & +3 Thảo Dược.', enemyScale: 1.12, bonusSilver: 40, bonusHerb: 3 },
      { id: 'detour', label: 'Chia thuốc và tách lối', desc: '+10% HP tối đa trận cuối, +15 Bạc tạ lễ.', hpBonus: 0.1, enemyScale: 0.95, bonusSilver: 15 },
      { id: 'charge', label: 'Nhờ đoàn buôn đánh lạc hướng', desc: '-15% sức địch chặng cuối.', enemyScale: 0.85, bonusSilver: 0 },
    ],
  },
]);

export function buildEscortBattlePack(tier, choice, heroLevel = 1) {
  const lv = Math.max(1, Number(heroLevel) || 1);
  const scale = (tier.enemyMul || 1) * (choice?.enemyScale || 1);
  const baseHp = Math.round((150 + lv * 28) * scale);
  const baseAtk = Math.round((22 + lv * 3.8) * scale);
  const rewardSilver = Math.max(20, (tier.silver || 75) + (choice?.bonusSilver || 0));
  return {
    id: `ESCORT_${tier.id}_${Date.now()}`,
    title: `Áp Tiêu · ${tier.name}`,
    chapter: Math.max(1, tier.minChapter || 1),
    episode: 10,
    kind: 'battle',
    isEscort: true,
    escortTierId: tier.id,
    silver: rewardSilver,
    xp: tier.xp || 110,
    bonusHerb: choice?.bonusHerb || 1,
    regionId: tier.region || 'inn',
    battleModifiers: {
      enemyScale: scale,
      shieldPct: choice?.shieldPct || 0,
      atkBonus: choice?.atkBonus || 0,
      spdBonus: choice?.spdBonus || 0,
      hpBonus: choice?.hpBonus || 0,
      label: `Áp Tiêu: ${choice?.label || tier.name}`,
    },
    battlePack: {
      title: `Thủ Tiêu · ${tier.name}`,
      enemies: [
        { name: 'Đầu Lĩnh Cướp Tiêu', sprite: 'son_tac', hp: Math.round(baseHp * 1.25), atk: Math.round(baseAtk * 1.1), isBoss: false, x: 2, y: 1 },
        { name: 'Sơn Tặc Mai Phục', sprite: 'son_tac', hp: baseHp, atk: baseAtk, x: 1, y: 0 },
        { name: 'Sơn Tặc Phục Kích', sprite: 'tay_sai', hp: baseHp, atk: baseAtk, x: 1, y: 2 },
      ],
    },
  };
}

export const TEAM_FORMATIONS = Object.freeze([
  {
    id: 'bat_quai',
    name: 'Bát Quái Trận',
    roleHint: 'Tiền tuyến vững · Hậu phương bén',
    desc: 'Hàng trước (cột 2–3) +HP/Thủ; hàng sau (cột 0–1) +Công.',
    unlockCost: 60,
    maxLevel: 5,
    icon: './assets/images/icons/focus.webp',
    perLevel: { frontHp: 0.04, frontDef: 0.04, backAtk: 0.04 },
  },
  {
    id: 'nhan_hanh',
    name: 'Nhạn Hành Trận',
    roleHint: 'Tốc đánh & Né tránh toàn đội',
    desc: 'Toàn đội tăng Tốc độ đánh và Né tránh theo bậc trận.',
    unlockCost: 90,
    maxLevel: 5,
    icon: './assets/images/icons/speed.webp',
    perLevel: { spd: 0.035, dodge: 0.02 },
  },
  {
    id: 'huyen_vu',
    name: 'Huyền Vũ Trận',
    roleHint: 'Giáp dày & Khiên mở trận',
    desc: 'Toàn đội tăng Sinh Lực tối đa và Khiên hộ thể đầu trận.',
    unlockCost: 110,
    maxLevel: 5,
    icon: './assets/images/icons/shield.webp',
    perLevel: { hp: 0.04, shield: 0.03 },
  },
  {
    id: 'bach_ho',
    name: 'Bạch Hổ Trận',
    roleHint: 'Sát thương & Chí mạng',
    desc: 'Toàn đội tăng Công kích và Tỷ lệ Chí mạng.',
    unlockCost: 130,
    maxLevel: 5,
    icon: './assets/images/icons/sword.webp',
    perLevel: { atk: 0.035, crit: 0.025 },
  },
  {
    id: 'thanh_long',
    name: 'Thanh Long Trận',
    roleHint: 'Tụ Nộ nhanh & Hồi phục',
    desc: 'Toàn đội tăng tốc độ hồi Nộ và hiệu quả Trị liệu.',
    unlockCost: 150,
    maxLevel: 5,
    icon: './assets/images/icons/star.webp',
    perLevel: { energy: 0.05, heal: 0.05 },
  },
]);

export function formationUpgradeCost(def, curLv = 0) {
  if (curLv <= 0) return def.unlockCost;
  return Math.round(def.unlockCost * (0.85 + curLv * 0.55));
}

export function computeActiveFormationBuff(sideStats) {
  const fid = sideStats?.activeFormation || null;
  if (!fid) return null;
  const lv = Number(sideStats?.formationLevels?.[fid]) || 0;
  if (lv <= 0) return null;
  const def = TEAM_FORMATIONS.find((f) => f.id === fid);
  if (!def) return null;
  const out = { id: def.id, name: def.name, level: lv };
  for (const [k, v] of Object.entries(def.perLevel)) {
    out[k] = Number((v * lv).toFixed(4));
  }
  return out;
}

export const CAMP_RECIPES = Object.freeze([
  {
    id: 'dish_lotus_fish',
    name: 'Cá Nướng Lá Sen',
    cost: { fish: 1, silver: 6 },
    affinity: 10,
    icon: './assets/images/icons/fish.webp',
    mealBuff: { id: 'dish_lotus_fish', name: 'Cá Nướng Lá Sen', label: '+10% HP toàn đội (1 trận)', hpMult: 1.1 },
    desc: 'Mời đồng hành +10 Hữu Hảo hoặc ăn trước trận (+10% HP).',
  },
  {
    id: 'dish_wine_thanglong',
    name: 'Rượu Nếp Cẩm Thăng Long',
    cost: { herb: 2, silver: 12 },
    affinity: 14,
    icon: './assets/images/icons/tea.webp',
    mealBuff: { id: 'dish_wine_thanglong', name: 'Rượu Nếp Cẩm', label: '+10% Công toàn đội (1 trận)', atkMult: 1.1 },
    desc: 'Mời đồng hành +14 Hữu Hảo hoặc tăng +10% Công.',
  },
  {
    id: 'dish_ginseng_soup',
    name: 'Canh Sâm Bổ Khí',
    cost: { herb: 3, silver: 15 },
    affinity: 16,
    icon: './assets/images/v900/loot_herb.webp',
    mealBuff: { id: 'dish_ginseng_soup', name: 'Canh Sâm Bổ Khí', label: '+20 Nộ đầu trận & +15% Hồi máu', startEnergy: 20, healMult: 1.15 },
    desc: 'Bồi bổ chân khí (+20 Nộ đầu trận) hoặc tặng đồng hành (+16 Hữu Hảo).',
  },
  {
    id: 'dish_march_jerky',
    name: 'Thịt Khô Hành Quân',
    cost: { silver: 18 },
    affinity: 9,
    icon: './assets/images/icons/camp.webp',
    mealBuff: { id: 'dish_march_jerky', name: 'Thịt Khô Hành Quân', label: '+12% Tốc đánh toàn đội (1 trận)', spdMult: 1.12 },
    desc: 'Lương khô tốc chiến (+12% Tốc đánh) hoặc chia sẻ bên lửa trại (+9 Hữu Hảo).',
  },
  {
    id: 'dish_yen_tu_tea',
    name: 'Trà Sen Yên Tử',
    cost: { herb: 2, silver: 10 },
    affinity: 15,
    icon: './assets/images/icons/tea.webp',
    mealBuff: { id: 'dish_yen_tu_tea', name: 'Trà Sen Yên Tử', label: '+12% Khiên mở trận & +8% Né', shieldPct: 0.12, dodgeBonus: 0.08 },
    desc: 'Thanh tâm định khí (+15 Hữu Hảo) hoặc tạo Khiên đầu trận.',
  },
  {
    id: 'dish_dragon_feast',
    name: 'Tiệc Rượu Quán Rồng',
    cost: { fish: 2, herb: 2, silver: 28 },
    affinity: 25,
    icon: './assets/images/icons/trophy.webp',
    mealBuff: { id: 'dish_dragon_feast', name: 'Tiệc Rượu Quán Rồng', label: '+10% HP, +10% Công, +10% Tốc đánh', hpMult: 1.1, atkMult: 1.1, spdMult: 1.1 },
    desc: 'Thịnh soạn nhất doanh trại: +25 Hữu Hảo hoặc buff toàn diện cho trận Boss.',
  },
]);

export const ARENA_RANKS = Object.freeze([
  { id: 'tan_tu', name: 'Tân Tú', minPoints: 0, silver: 40, title: 'Giang Hồ Tân Tú' },
  { id: 'hiep_si', name: 'Hiệp Sĩ', minPoints: 100, silver: 65, title: 'Nghĩa Hiệp Thanh Khê' },
  { id: 'cao_thu', name: 'Cao Thủ', minPoints: 250, silver: 95, title: 'Cao Thủ Nhất Phương' },
  { id: 'hao_kiet', name: 'Hào Kiệt', minPoints: 450, silver: 130, title: 'Hào Kiệt Đại Việt' },
  { id: 'tong_su', name: 'Tông Sư', minPoints: 700, silver: 175, title: 'Nhất Đại Tông Sư' },
  { id: 'dai_tong_su', name: 'Đại Tông Sư', minPoints: 1000, silver: 230, title: 'Võ Lâm Đại Tông Sư' },
  { id: 'tuyet_the', name: 'Tuyệt Thế', minPoints: 1400, silver: 320, title: 'Tuyệt Thế Kỳ Hiệp' },
]);

export const ARENA_WEEKLY_RULES = Object.freeze([
  { id: 'no_heal', name: 'Tuần Cấm Trị Liệu', desc: 'Hồi máu giảm 70%; khuyến khích đội hình dồn sát thương.', healMultiplier: 0.3 },
  { id: 'combo_surge', name: 'Tuần Hợp Kích Bùng Nổ', desc: '+25 Nộ khởi đầu & +18% Công toàn đội.', startEnergy: 25, atkBonus: 0.18 },
  { id: 'trio_elite', name: 'Tuần Thiết Huyết', desc: '+20% HP tối đa & Khiên khởi đầu 12% HP.', hpBonus: 0.2, shieldPct: 0.12 },
  { id: 'swift_duel', name: 'Tuần Tốc Chiến', desc: '+22% Tốc đánh & +12% Chí mạng toàn đội.', spdBonus: 0.22, critBonus: 0.12 },
]);

export function currentArenaRule(now = Date.now()) {
  const weekIdx = Math.floor(now / (7 * 86400000));
  return ARENA_WEEKLY_RULES[Math.abs(weekIdx) % ARENA_WEEKLY_RULES.length];
}

export function arenaRankFor(points = 0) {
  let rank = ARENA_RANKS[0];
  for (const r of ARENA_RANKS) {
    if (points >= r.minPoints) rank = r;
  }
  return rank;
}

const ARENA_CHALLENGERS = Object.freeze([
  { name: 'Chưởng Môn Sơn Quân (Tỷ Thí)', sprite: 'son_quan', mates: ['ngu_vien', 'ngu_vien'] },
  { name: 'Đạo Tĩnh Chân Nhân (Luận Kiếm)', sprite: 'dao_tinh', mates: ['ngu_vien', 'thiet_giap_linh'] },
  { name: 'Bạch Sơn Trưởng Lão (Diễn Võ)', sprite: 'bach_son', mates: ['ngu_vien', 'son_tac'] },
  { name: 'Vân Khách Ám Tiễn (Lôi Đài)', sprite: 'van_khach', mates: ['hac_anh', 'ngu_vien'] },
  { name: 'Liên Sư Kiếm Phổ (Lôi Đài)', sprite: 'lien_su', mates: ['ngu_vien', 'ngu_vien'] },
]);

export function buildArenaBattlePack(points = 0, heroLevel = 1) {
  const rank = arenaRankFor(points);
  const rule = currentArenaRule();
  const tierIdx = ARENA_RANKS.findIndex((r) => r.id === rank.id);
  const ch = ARENA_CHALLENGERS[(tierIdx + Math.floor(points / 35)) % ARENA_CHALLENGERS.length];
  const lv = Math.max(1, Number(heroLevel) || 1);
  const enemyLevel = Math.min(60, Math.max(lv + 1, 4 + tierIdx * 4 + Math.floor(points / 100)));
  const scale = 1.08 + tierIdx * 0.18 + Math.min(0.75, points / 1400);
  const baseHp = Math.round((165 + enemyLevel * 32) * scale);
  const baseAtk = Math.round((24 + enemyLevel * 4.2) * scale);
  return {
    id: `ARENA_${rank.id}_${Date.now()}`,
    title: `Lôi Đài · ${rank.name} (Cấp ${enemyLevel})`,
    chapter: Math.min(28, 2 + tierIdx * 3),
    episode: 12,
    kind: 'battle',
    isArena: true,
    arenaPointsGain: 35 + tierIdx * 5,
    silver: rank.silver,
    xp: 90 + tierIdx * 35,
    regionId: 'region2',
    battleModifiers: {
      hpBonus: rule.hpBonus || 0,
      atkBonus: rule.atkBonus || 0,
      spdBonus: rule.spdBonus || 0,
      critBonus: rule.critBonus || 0,
      shieldPct: rule.shieldPct || 0,
      startEnergy: rule.startEnergy || 0,
      healMultiplier: rule.healMultiplier || 0,
      label: `Luật Lôi Đài: ${rule.name}`,
    },
    battlePack: {
      title: `Lôi Đài · ${ch.name} (Cấp ${enemyLevel})`,
      enemyLevel,
      enemyScale: Number(Math.min(1.85, 1.0 + tierIdx * 0.10 + Math.min(0.35, points / 2200)).toFixed(3)),
      factionId: 'ngu_vien',
      enemies: [
        { name: ch.name, sprite: ch.sprite, level: enemyLevel + 1, hp: Math.round(baseHp * 1.28), atk: Math.round(baseAtk * 1.12), isBoss: tierIdx >= 3, x: 2, y: 1 },
        { name: 'Đệ Tử Lôi Đài', sprite: ch.mates[0], level: enemyLevel, hp: baseHp, atk: baseAtk, x: 1, y: 0 },
        { name: 'Cao Thủ Trợ Trận', sprite: ch.mates[1], level: enemyLevel, hp: baseHp, atk: baseAtk, x: 1, y: 2 },
      ],
    },
  };
}

export const TOWER_MAX_FLOOR = 100;

export const TOWER_BOSSES = Object.freeze([
  { name: 'Thiết Diện Hộ Pháp', sprite: 'thiet_dien_quy' },
  { name: 'Độc Lệ Tôn Sứ', sprite: 'doc_le' },
  { name: 'Huyền Cơ Kiếm Ảnh', sprite: 'huyen_co_tu' },
  { name: 'Tướng Quân Cao Lệ (Ảo Ảnh)', sprite: 'cao_le' },
  { name: 'Huyết Sát Ma Tôn', sprite: 'huyet_sat_ton_gia' },
]);

export const TOWER_MILESTONES = Object.freeze([
  { floor: 5, silver: 100, herb: 3, title: 'Kẻ Đăng Tháp' },
  { floor: 10, silver: 180, herb: 4, title: 'Phá Tháp Thanh Khê' },
  { floor: 20, silver: 340, herb: 6, title: 'Chí Tôn Tầng Hai Mươi' },
  { floor: 30, silver: 520, herb: 8, title: 'Độc Bộ Thông Thiên' },
  { floor: 50, silver: 900, herb: 12, title: 'Truyền Thuyết Đại Việt' },
  { floor: 75, silver: 1400, herb: 16, title: 'Vô Địch Thiên Tháp' },
  { floor: 100, silver: 2200, herb: 24, title: 'Đỉnh Phong Bách Tầng' },
]);

export function buildTowerBattlePack(floor = 1, heroLevel = 1) {
  const fl = Math.max(1, Math.min(TOWER_MAX_FLOOR, Number(floor) || 1));
  const isBossFloor = fl % 5 === 0;
  const boss = TOWER_BOSSES[Math.floor((fl - 1) / 5) % TOWER_BOSSES.length];
  const enemyLevel = Math.min(100, 3 + fl + (isBossFloor ? 2 : 0));
  const scale = Number(Math.min(2.15, 0.96 + fl * 0.011 + (isBossFloor ? 0.12 : 0)).toFixed(3));
  const baseHp = Math.round((145 + enemyLevel * 28) * scale);
  const baseAtk = Math.round((21 + enemyLevel * 3.5) * scale);
  return {
    id: `TOWER_F${fl}`,
    title: `Tháp Thí Luyện · Tầng ${fl} (Cấp ${enemyLevel})`,
    chapter: Math.min(28, 1 + Math.floor(fl / 4)),
    episode: isBossFloor ? 19 : 10,
    kind: isBossFloor ? 'boss' : 'battle',
    isTower: true,
    towerFloor: fl,
    silver: 32 + fl * 9 + (isBossFloor ? 55 : 0),
    xp: 65 + fl * 18 + (isBossFloor ? 90 : 0),
    regionId: fl >= 50 ? 'region6' : fl >= 25 ? 'region4' : 'region2',
    battleModifiers: { label: `Tháp Tầng ${fl} · Cấp ${enemyLevel}` },
    battlePack: {
      title: isBossFloor ? `Boss Tầng ${fl} · ${boss.name} (Cấp ${enemyLevel})` : `Tháp Thí Luyện · Tầng ${fl} (Cấp ${enemyLevel})`,
      boss: isBossFloor,
      enemyLevel,
      enemyScale: scale,
      enemies: isBossFloor
        ? [
            { name: `${boss.name} (Tầng ${fl})`, sprite: boss.sprite, level: enemyLevel, hp: Math.round(baseHp * 1.45), atk: Math.round(baseAtk * 1.15), isBoss: true, x: 2, y: 1 },
            { name: 'Tháp Vệ Tinh Nhuệ', sprite: 'hac_anh', level: Math.max(1, enemyLevel - 1), hp: Math.round(baseHp * 0.78), atk: baseAtk, x: 1, y: 0 },
            { name: 'Tháp Vệ Hộ Trận', sprite: 'ho_ve', level: Math.max(1, enemyLevel - 1), hp: Math.round(baseHp * 0.78), atk: baseAtk, x: 1, y: 2 },
          ]
        : [
            { name: `Thủ Tháp Tầng ${fl}`, sprite: 'ho_ve', level: enemyLevel, hp: baseHp, atk: baseAtk, x: 2, y: 1 },
            { name: 'Hộ Vệ Tháp', sprite: 'tay_sai', level: enemyLevel, hp: Math.round(baseHp * 0.88), atk: Math.round(baseAtk * 0.94), x: 1, y: 0 },
            { name: 'Ám Vệ Tháp', sprite: 'hac_anh', level: enemyLevel, hp: Math.round(baseHp * 0.88), atk: Math.round(baseAtk * 0.94), x: 1, y: 2 },
          ],
    },
  };
}

export const ELEMENTAL_TOWERS = Object.freeze([
  {
    element: 'Kim',
    name: 'Kim Kiếm Các',
    short: 'KIM',
    icon: './assets/images/v900/tower_kim.webp',
    color: '#eab308',
    openDays: [0, 1, 3, 4, 6],
    openLabel: 'T2 · T4 · T5 · T7 · CN',
    bossTitle: 'Kim Giáp Kiếm Chủ',
    sprite: 'cao_le',
    bonusHint: '+15% Công & Chí Mạng cho hệ Kim',
  },
  {
    element: 'Moc',
    name: 'Mộc Linh Các',
    short: 'MỘC',
    icon: './assets/images/v900/tower_moc.webp',
    color: '#22c55e',
    openDays: [0, 1, 4],
    openLabel: 'T2 · T5 · CN',
    bossTitle: 'Thanh Mộc Dược Tôn',
    sprite: 'doc_le',
    bonusHint: '+15% Hồi máu & HP cho hệ Mộc',
  },
  {
    element: 'Thuy',
    name: 'Thủy Vân Các',
    short: 'THỦY',
    icon: './assets/images/v900/tower_thuy.webp',
    color: '#38bdf8',
    openDays: [0, 2, 5],
    openLabel: 'T3 · T6 · CN',
    bossTitle: 'Hàn Giang Thủy Đế',
    sprite: 'trinh_nghiem',
    bonusHint: '+15% Né tránh & Tốc đánh cho hệ Thủy',
  },
  {
    element: 'Hoa',
    name: 'Hỏa Viêm Các',
    short: 'HỎA',
    icon: './assets/images/v900/tower_hoa.webp',
    color: '#ef4444',
    openDays: [0, 2, 5],
    openLabel: 'T3 · T6 · CN',
    bossTitle: 'Xích Diễm Hỏa Vương',
    sprite: 'huyet_sat_ton_gia',
    bonusHint: '+18% Sát thương Nộ cho hệ Hỏa',
  },
  {
    element: 'Tho',
    name: 'Thổ Nhạc Các',
    short: 'THỔ',
    icon: './assets/images/v900/tower_tho.webp',
    color: '#d97706',
    openDays: [0, 3, 6],
    openLabel: 'T4 · T7 · CN',
    bossTitle: 'Thái Sơn Thạch Tướng',
    sprite: 'thiet_dien_quy',
    bonusHint: '+18% Giáp & Khiên cho hệ Thổ',
  },
]);

export function vietnamWeekday(now = Date.now()) {
  const d = new Date(now + 7 * 3600000);
  return d.getUTCDay();
}

export function isElementalTowerOpen(element, now = Date.now()) {
  const def = ELEMENTAL_TOWERS.find((t) => t.element === element);
  if (!def) return false;
  return def.openDays.includes(vietnamWeekday(now));
}

export function buildElemTowerBattlePack(tower, floor = 1, heroLevel = 1) {
  const fl = Math.max(1, Math.min(50, Number(floor) || 1));
  const isBossFloor = fl % 5 === 0;
  const enemyLevel = Math.min(80, 4 + fl * 2 + (isBossFloor ? 2 : 0));
  const scale = Number(Math.min(2.05, 0.98 + fl * 0.018 + (isBossFloor ? 0.12 : 0)).toFixed(3));
  const baseHp = Math.round((150 + enemyLevel * 28) * scale);
  const baseAtk = Math.round((22 + enemyLevel * 3.6) * scale);
  return {
    id: `ELEM_${tower.element}_F${fl}`,
    title: `${tower.name} · Tầng ${fl} (Cấp ${enemyLevel})`,
    chapter: Math.min(28, 4 + Math.floor(fl / 2)),
    episode: isBossFloor ? 19 : 11,
    kind: isBossFloor ? 'boss' : 'battle',
    isElemTower: true,
    elemKey: tower.element,
    elemFloor: fl,
    silver: 40 + fl * 11,
    xp: 75 + fl * 22,
    bonusHerb: 1 + Math.floor(fl / 5),
    regionId: 'region4',
    battleModifiers: { elemBonus: tower.element, label: `${tower.name} · Tầng ${fl} · ${tower.bonusHint}` },
    battlePack: {
      title: `${tower.name} · Tầng ${fl} (Cấp ${enemyLevel})`,
      boss: isBossFloor,
      enemyLevel,
      enemyScale: scale,
      enemies: [
        { name: isBossFloor ? `${tower.bossTitle} (Tầng ${fl})` : `Hộ Các ${tower.short} · T${fl}`, sprite: tower.sprite, level: enemyLevel, hp: Math.round(baseHp * (isBossFloor ? 1.4 : 1.1)), atk: baseAtk, isBoss: isBossFloor, x: 2, y: 1 },
        { name: `Đệ Tử ${tower.name}`, sprite: 'hac_anh', level: Math.max(1, enemyLevel - 1), hp: Math.round(baseHp * 0.82), atk: Math.round(baseAtk * 0.92), x: 1, y: 0 },
        { name: `Vệ Binh ${tower.name}`, sprite: 'ho_ve', level: Math.max(1, enemyLevel - 1), hp: Math.round(baseHp * 0.82), atk: Math.round(baseAtk * 0.92), x: 1, y: 2 },
      ],
    },
  };
}
