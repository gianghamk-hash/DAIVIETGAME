// Data definitions for upgraded & new non-story side activities

export const ESCORT_EVENTS = Object.freeze([
  {
    id: 'fog_bridge',
    title: 'Sương mù phủ Cầu Đá',
    desc: 'Phía trước sương dày bất thường, dấu bánh xe lạ cắt ngang lối đi. Xe tiêu có thể rơi vào ổ phục kích nếu đi thẳng.',
    choices: [
      { id: 'negotiate', label: 'Cử người dò đường & hối lộ trạm gác (-8 bạc)', desc: 'Giảm 20% sức mạnh địch chặng cuối, nhận thêm +2 thảo dược.', silverCost: 8, enemyScale: 0.8, bonusHerb: 2, bonusSilver: 0 },
      { id: 'detour', label: 'Đi đường vòng ven suối', desc: 'An toàn hơn (-10% sức địch), nhưng lộ trình dài giảm nhẹ 15 bạc thưởng.', silverCost: 0, enemyScale: 0.9, bonusHerb: 0, bonusSilver: -15 },
      { id: 'charge', label: 'Giữ nguyên tốc độ phá vây', desc: 'Địch mạnh hơn (+15%), nhưng thắng nhận thêm +45 bạc và +2 quặng.', silverCost: 0, enemyScale: 1.15, bonusOre: 2, bonusSilver: 45 }
    ]
  },
  {
    id: 'broken_axle',
    title: 'Trục xe gãy giữa đèo',
    desc: 'Một bánh xe tiêu sập xuống rãnh bùn, trong rừng thấp thoáng ánh đao của sơn tặc đang áp sát.',
    choices: [
      { id: 'negotiate', label: 'Dùng 1 quặng gia cố trục tức thì (-1 quặng)', desc: 'Toàn đội nhận Khiên +15% HP ở trận thủ tiêu và +25 bạc thưởng.', oreCost: 1, shieldPct: 0.15, enemyScale: 0.95, bonusSilver: 25 },
      { id: 'detour', label: 'Chuyển hàng sang ngựa thồ nhẹ', desc: 'Tăng +12% tốc độ đánh toàn đội chặng cuối, thưởng giữ nguyên.', spdBonus: 0.12, enemyScale: 1.0, bonusSilver: 0 },
      { id: 'charge', label: 'Dựng xe làm chiến lũy đón đánh', desc: 'Địch kéo đông (+15% lực), thắng nhận +50 bạc và +3 quặng.', enemyScale: 1.15, bonusOre: 3, bonusSilver: 50 }
    ]
  },
  {
    id: 'toll_bandits',
    title: 'Trạm thu mãi lộ bất ngờ',
    desc: 'Một toán đầu lĩnh chặn hẻm núi đòi nộp tiền qua đường trước khi trời sập tối.',
    choices: [
      { id: 'negotiate', label: 'Nộp 12 bạc mở đường êm thấm (-12 bạc)', desc: 'Địch chặng cuối giảm 25% sức mạnh, dễ bảo toàn hàng.', silverCost: 12, enemyScale: 0.75, bonusSilver: 0 },
      { id: 'detour', label: 'Đốt pháo hiệu gọi tiêu sư tiếp ứng', desc: 'Toàn đội tăng +12% công chặng cuối, thưởng giữ nguyên.', atkBonus: 0.12, enemyScale: 1.0, bonusSilver: 0 },
      { id: 'charge', label: 'Từ chối nộp lệ, rút binh khí tuyên chiến', desc: 'Địch nổi giận (+18% lực), thắng thưởng lớn +60 bạc và +2 quặng.', enemyScale: 1.18, bonusOre: 2, bonusSilver: 60 }
    ]
  },
  {
    id: 'merchant_convoy',
    title: 'Đoàn thương nhân xin đi nhờ',
    desc: 'Một đoàn buôn thuốc gặp cướp đang nấp bên miếu hoang, muốn nhập đoàn cùng xe tiêu của bạn.',
    choices: [
      { id: 'negotiate', label: 'Nhận bảo kê đoàn buôn', desc: 'Địch đông hơn (+12%), nhưng thắng nhận thêm +40 bạc và +3 thảo dược.', enemyScale: 1.12, bonusSilver: 40, bonusHerb: 3 },
      { id: 'detour', label: 'Chia sẻ thuốc trị thương và tách lối', desc: 'Toàn đội nhận +10% HP tối đa trận cuối, +15 bạc tạ lễ.', hpBonus: 0.1, enemyScale: 0.95, bonusSilver: 15 },
      { id: 'charge', label: 'Nhờ đoàn buôn đánh lạc hướng địch', desc: 'Giảm 15% sức địch chặng cuối, thưởng giữ nguyên.', enemyScale: 0.85, bonusSilver: 0 }
    ]
  }
]);

export const ARENA_RANKS = Object.freeze([
  { id: 'tan_tu', name: 'Tân Tú', minPoints: 0, silver: 30, ore: 2, title: 'Giang Hồ Tân Tú' },
  { id: 'hiep_si', name: 'Hiệp Sĩ', minPoints: 100, silver: 60, ore: 3, title: 'Nghĩa Hiệp Thanh Khê' },
  { id: 'cao_thu', name: 'Cao Thủ', minPoints: 250, silver: 100, ore: 5, title: 'Cao Thủ Nhất Phương' },
  { id: 'hao_kiet', name: 'Hào Kiệt', minPoints: 450, silver: 150, ore: 7, title: 'Hào Kiệt Đại Việt' },
  { id: 'tong_su', name: 'Tông Sư', minPoints: 700, silver: 220, ore: 10, title: 'Nhất Đại Tông Sư' },
  { id: 'dai_tong_su', name: 'Đại Tông Sư', minPoints: 1000, silver: 320, ore: 14, title: 'Võ Lâm Đại Tông Sư' },
  { id: 'tuyet_the', name: 'Tuyệt Thế', minPoints: 1400, silver: 500, ore: 20, title: 'Tuyệt Thế Kỳ Hiệp' }
]);

export const ARENA_WEEKLY_RULES = Object.freeze([
  {
    id: 'no_heal',
    name: 'Tuần Cấm Trị Liệu',
    desc: 'Hiệu quả hồi máu giảm 70% trong Đại Hội; khuyến khích đội hình dồn sát thương nhanh.',
    healMultiplier: 0.3
  },
  {
    id: 'combo_surge',
    name: 'Tuần Hợp Kích Bùng Nổ',
    desc: 'Tốc độ hồi Nộ tăng +35% và sát thương toàn đội tăng +18% trong Đại Hội.',
    energyGainBonus: 0.35,
    damageMultiplier: 1.18
  },
  {
    id: 'trio_elite',
    name: 'Tuần Tinh Anh Thiết Huyết',
    desc: 'Toàn đội nhận +20% Sinh Lực tối đa và Khiên khởi đầu 12% HP.',
    hpMultiplier: 1.2,
    shieldPct: 0.12
  },
  {
    id: 'swift_duel',
    name: 'Tuần Tốc Chiến Tốc Thắng',
    desc: 'Tốc độ đánh toàn đội tăng +22% và tỷ lệ chí mạng +12%.',
    spdMultiplier: 1.22,
    critBonus: 0.12
  }
]);

export const DUNGEON_DIFFICULTIES = Object.freeze({
  normal: { id: 'normal', label: 'Thường', enemyScale: 1.0, rewardScale: 1.0, minRank: 1, desc: 'Độ khó tiêu chuẩn, phù hợp lần đầu thám hiểm.' },
  hard: { id: 'hard', label: 'Khó', enemyScale: 1.25, rewardScale: 1.45, minRank: 2, desc: 'Quái mạnh hơn 25%, thưởng bạc/xu +45%, rớt đồ từ phẩm Hiếm.' },
  nightmare: { id: 'nightmare', label: 'Ác Mộng', enemyScale: 1.45, rewardScale: 2.0, minRank: 3, desc: 'Quái mạnh hơn 45%, thưởng x2, chắc chắn rớt đồ Xuất sắc trở lên.' }
});

export const DUNGEON_MERCHANT_OFFERS = Object.freeze([
  { id: 'm_heal', name: 'Hoàn Hồn Tán', cost: 25, desc: 'Hồi ngay 35% Sinh Lực cho tất cả tướng còn sống trong bí cảnh.' },
  { id: 'm_atk', name: 'Bùa Phá Quân', cost: 30, desc: 'Tăng +12% sát thương toàn đội đến hết lượt bí cảnh này.' },
  { id: 'm_shield', name: 'Bùa Kim Chung', cost: 30, desc: 'Nhận Khiên 15% HP mỗi đầu trận đến hết lượt bí cảnh này.' }
]);

export const TEAM_FORMATIONS = Object.freeze([
  {
    id: 'bat_quai',
    name: 'Bát Quái Trận',
    roleHint: 'Hàng trước vững, hàng sau bén',
    desc: 'Tướng hàng trước (cột 2) tăng HP/Phòng thủ; tướng hàng sau (cột 0-1) tăng Công.',
    unlockCost: 60,
    maxLevel: 5,
    perLevel: { frontHp: 0.04, frontDef: 0.04, backAtk: 0.04 }
  },
  {
    id: 'nhan_hanh',
    name: 'Nhạn Hành Trận',
    roleHint: 'Tốc độ & né tránh toàn đội',
    desc: 'Toàn đội tăng Tốc độ đánh và Né tránh theo bậc trận pháp.',
    unlockCost: 90,
    maxLevel: 5,
    perLevel: { spd: 0.035, dodge: 0.02 }
  },
  {
    id: 'huyen_vu',
    name: 'Huyền Vũ Trận',
    roleHint: 'Giáp dày & Khiên mở trận',
    desc: 'Toàn đội tăng Sinh Lực tối đa và nhận Khiên hộ thể đầu trận.',
    unlockCost: 110,
    maxLevel: 5,
    perLevel: { hp: 0.04, shield: 0.03 }
  },
  {
    id: 'bach_ho',
    name: 'Bạch Hổ Trận',
    roleHint: 'Sát thương & Chí mạng',
    desc: 'Toàn đội tăng Ngoại/Nội công và Tỷ lệ Chí mạng.',
    unlockCost: 130,
    maxLevel: 5,
    perLevel: { atk: 0.035, crit: 0.025 }
  },
  {
    id: 'thanh_long',
    name: 'Thanh Long Trận',
    roleHint: 'Tụ Nộ nhanh & Hồi phục',
    desc: 'Toàn đội tăng tốc độ hồi Nộ và hiệu quả Trị liệu.',
    unlockCost: 150,
    maxLevel: 5,
    perLevel: { energy: 0.05, heal: 0.05 }
  }
]);

export const BOUNTY_BOARD = Object.freeze([
  { id: 'bounty_son_tac', name: 'Truy nã: Hắc Phong Đạo Tặc', kind: 'combat', level: 2, bossId: 'tay_sai', templates: ['companion_05', 'companion_04', 'companion_01'], silver: 65, ore: 3, herb: 1, xp: 110, desc: 'Lẩn trốn ở bìa rừng Thanh Khê, chuyên cướp lương dân.' },
  { id: 'bounty_doc_su', name: 'Truy nã: Độc Sư Áo Tím', kind: 'combat', level: 5, bossId: 'doc_le', templates: ['companion_14', 'companion_09', 'companion_06'], silver: 95, ore: 4, herb: 3, xp: 160, desc: 'Gieo rắc độc chướng quanh bến đò đêm, cần triệt phá sớm.' },
  { id: 'bounty_huyet_ve', name: 'Truy nã: Huyết Vệ Ẩn Danh', kind: 'combat', level: 8, bossId: 'huyet_sat', templates: ['companion_18', 'companion_08', 'companion_12'], silver: 130, ore: 6, herb: 2, xp: 230, desc: 'Sát thủ Huyết Sát Giáo đang rình rập mật thư triều đình.' },
  { id: 'bounty_thiet_dien', name: 'Truy nã: Thiết Diện Đao Khách', kind: 'combat', level: 11, bossId: 'thiet_dien_quy', templates: ['companion_02', 'companion_10', 'companion_19'], silver: 170, ore: 8, herb: 3, xp: 310, desc: 'Cao thủ đeo mặt nạ sắt thách đấu khắp võ quán Hoa Lư.' },
  { id: 'bounty_kho_bau_1', name: 'Tin mật: Hầm bạc bỏ hoang', kind: 'intel', level: 1, silver: 45, ore: 3, herb: 2, xp: 60, desc: 'Từ lời đồn quán trà, tìm ra hầm lương cũ còn sót khoáng thạch.' },
  { id: 'bounty_kho_bau_2', name: 'Tin mật: Vườn thảo dược cổ', kind: 'intel', level: 3, silver: 35, ore: 1, herb: 6, xp: 75, desc: 'Lần theo bản đồ cũ của lão tiều phu tới khe suối mọc linh thảo.' }
]);

export const TOWER_BOSSES = Object.freeze([
  { name: 'Thiết Diện Hộ Pháp', bossId: 'thiet_dien_quy', templates: ['companion_05', 'companion_04', 'companion_06'] },
  { name: 'Độc Lệ Tôn Sứ', bossId: 'doc_le', templates: ['companion_14', 'companion_09', 'companion_12'] },
  { name: 'Huyền Cơ Kiếm Ảnh', bossId: 'huyen_co_tu', templates: ['companion_02', 'companion_03', 'companion_10'] },
  { name: 'Nguyệt Linh Huyễn Ảnh', bossId: 'nguyet_linh', templates: ['companion_08', 'companion_18', 'companion_13'] },
  { name: 'Huyết Sát Ma Tôn', bossId: 'huyet_sat', templates: ['companion_19', 'companion_07', 'companion_01'] }
]);

export const TOWER_MILESTONES = Object.freeze([
  { floor: 5, silver: 100, ore: 5, herb: 3, gearTier: 2, title: 'Kẻ Đăng Tháp' },
  { floor: 10, silver: 180, ore: 8, herb: 4, gearTier: 2, title: 'Phá Tháp Thanh Khê' },
  { floor: 15, silver: 260, ore: 12, herb: 6, gearTier: 3, title: 'Thông Thiên Hành Giả' },
  { floor: 20, silver: 360, ore: 16, herb: 8, gearTier: 3, title: 'Chí Tôn Tầng Hai Mươi' },
  { floor: 25, silver: 480, ore: 20, herb: 10, gearTier: 3, title: 'Kiếm Khí Xuyên Mây' },
  { floor: 30, silver: 650, ore: 25, herb: 12, gearTier: 4, title: 'Độc Bộ Thông Thiên' },
  { floor: 40, silver: 900, ore: 35, herb: 15, gearTier: 4, title: 'Vô Địch Thiên Tháp' },
  { floor: 50, silver: 1200, ore: 50, herb: 20, gearTier: 4, title: 'Truyền Thuyết Đại Việt' }
]);

export const DISPATCH_MISSIONS = Object.freeze([
  {
    id: 'patrol',
    name: 'Tuần Tra Trấn Thanh Khê',
    desc: 'Cử đồng hành dự bị giữ an ninh phố chợ, thu bạc và rèn kinh nghiệm.',
    requiredSect: 'ThieuLam',
    durationMin: 15,
    battlesRequired: 2,
    rewards: { silver: 55, xp: 90, ore: 2, herb: 0, affinity: 4 }
  },
  {
    id: 'herbal',
    name: 'Hái Linh Thảo Rừng Sâu',
    desc: 'Tìm thảo dược quý phục vụ Bếp Lửa và Luyện Đan.',
    requiredSect: 'NgaMi',
    durationMin: 20,
    battlesRequired: 2,
    rewards: { silver: 35, xp: 70, ore: 0, herb: 6, affinity: 5 }
  },
  {
    id: 'mining',
    name: 'Khai Khoáng Cổ Mỏ',
    desc: 'Đào khoáng thạch tinh luyện dùng cho Rèn vũ khí và nâng cấp Trận Pháp.',
    requiredSect: 'VoDang',
    durationMin: 25,
    battlesRequired: 3,
    rewards: { silver: 45, xp: 80, ore: 7, herb: 1, affinity: 4 }
  },
  {
    id: 'secret_letter',
    name: 'Hộ Tống Mật Thư Giang Hồ',
    desc: 'Đưa tin khẩn liên thành, tăng mạnh Thân Mật cho các đồng hành tham gia.',
    requiredSect: 'CaiBang',
    durationMin: 30,
    battlesRequired: 3,
    rewards: { silver: 80, xp: 110, ore: 3, herb: 2, affinity: 10 }
  }
]);

export const CAMP_RECIPES = Object.freeze([
  {
    id: 'dish_lotus_fish',
    name: 'Cá Nướng Lá Sen',
    cost: { food_fish: 1, silver: 6 },
    affinity: 10,
    preferredSects: ['CaiBang', 'TuDo'],
    mealBuff: { id: 'dish_lotus_fish', label: '+10% Sinh Lực toàn đội (1 trận)', hpMult: 1.1 },
    desc: 'Thơm lừng lá sen nướng than hồng; mời đồng hành tăng +10 Thân Mật hoặc ăn trước trận (+10% HP).'
  },
  {
    id: 'dish_wine_thanglong',
    name: 'Rượu Nếp Cẩm Thăng Long',
    cost: { herb: 2, silver: 12 },
    affinity: 14,
    preferredSects: ['CaiBang', 'ThieuLam'],
    mealBuff: { id: 'dish_wine_thanglong', label: '+10% Ngoại/Nội Công toàn đội (1 trận)', atkMult: 1.1 },
    desc: 'Rượu ủ chum đất nồng ấm; hợp với hiệp khách hào sảng (+14 Thân Mật) hoặc tăng +10% Công.'
  },
  {
    id: 'dish_ginseng_soup',
    name: 'Canh Sâm Bổ Khí',
    cost: { herb: 3, silver: 15 },
    affinity: 16,
    preferredSects: ['NgaMi', 'VoDang'],
    mealBuff: { id: 'dish_ginseng_soup', label: '+20% Nộ khởi đầu & +15% Trị liệu (1 trận)', startEnergy: 0.2, healMult: 1.15 },
    desc: 'Bồi bổ chân khí cho toàn đội (+20% Nộ đầu trận, +15% hồi máu) hoặc tặng đồng hành (+16 Thân Mật).'
  },
  {
    id: 'dish_march_jerky',
    name: 'Thịt Khô Hành Quân',
    cost: { silver: 18 },
    affinity: 9,
    preferredSects: ['DuongMon', 'TuDo'],
    mealBuff: { id: 'dish_march_jerky', label: '+12% Tốc độ đánh toàn đội (1 trận)', spdMult: 1.12 },
    desc: 'Lương khô gọn nhẹ cho các trận tốc chiến (+12% tốc đánh) hoặc chia sẻ bên lửa trại (+9 Thân Mật).'
  },
  {
    id: 'dish_yen_tu_tea',
    name: 'Trà Sen Yên Tử',
    cost: { herb: 2, silver: 10 },
    affinity: 15,
    preferredSects: ['VoDang', 'NgaMi'],
    mealBuff: { id: 'dish_yen_tu_tea', label: '+12% Khiên mở trận & +8% Né tránh (1 trận)', shieldPct: 0.12, dodgeBonus: 0.08 },
    desc: 'Thanh tâm định khí, rất hợp đạo gia và y sư (+15 Thân Mật) hoặc tạo Khiên đầu trận.'
  },
  {
    id: 'dish_dragon_feast',
    name: 'Tiệc Rượu Quán Rồng',
    cost: { food_fish: 2, herb: 2, silver: 28 },
    affinity: 25,
    preferredSects: ['ThieuLam', 'VoDang', 'CaiBang', 'NgaMi', 'DuongMon', 'TuDo'],
    mealBuff: { id: 'dish_dragon_feast', label: '+10% HP, +10% Công, +10% Tốc đánh (1 trận)', hpMult: 1.1, atkMult: 1.1, spdMult: 1.1 },
    desc: 'Thịnh soạn nhất doanh trại: tăng mạnh +25 Thân Mật cho mọi đồng hành hoặc buff toàn diện cho trận Boss!'
  }
]);

export const IDLE_CHEST_CONFIG = Object.freeze({
  maxHours: 12,
  maxMinutes: 720,
  minClaimMinutes: 5,
  silverPerHourBase: 18,
  silverPerChapter: 4,
  xpPerHourBase: 35,
  xpPerChapter: 12,
  orePer2HoursBase: 1,
  herbPer3HoursBase: 1
});
