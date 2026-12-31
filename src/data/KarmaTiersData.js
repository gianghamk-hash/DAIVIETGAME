import { deepFreeze } from './DataUtils.js';

/**
 * 4-tier Nhân Nghĩa (Karma) reputation system.
 * Rewards players meaningfully for story choices across combat, economy, and companion affinity.
 */
export const KARMA_TIERS = deepFreeze([
  {
    tier: 1,
    minKarma: 0,
    name: 'Hiệp Khách Tập Sự',
    shortDesc: 'Chưa mở phúc lợi danh vọng (đạt 20 Nhân nghĩa để thăng bậc).',
    combatStatRatio: 0,
    heroStartEnergy: 0,
    rewardBonusRatio: 0,
    shopDiscountRatio: 0,
    giftAffinityBonus: 0
  },
  {
    tier: 2,
    minKarma: 20,
    name: 'Hành Hiệp Trượng Nghĩa',
    shortDesc: 'Toàn đội +3% Công & HP · +8% Bạc/XP cốt truyện · Giảm 10% giá tiệm.',
    combatStatRatio: 0.03,
    heroStartEnergy: 0,
    rewardBonusRatio: 0.08,
    shopDiscountRatio: 0.1,
    giftAffinityBonus: 0
  },
  {
    tier: 3,
    minKarma: 50,
    name: 'Nghĩa Khí Lừng Danh',
    shortDesc: 'Toàn đội +6% Công & HP · NV chính +15 Nộ đầu trận · +15% Bạc/XP · Giảm 20% giá tiệm · +1 Duyên tặng trà.',
    combatStatRatio: 0.06,
    heroStartEnergy: 15,
    rewardBonusRatio: 0.15,
    shopDiscountRatio: 0.2,
    giftAffinityBonus: 1
  },
  {
    tier: 4,
    minKarma: 100,
    name: 'Nhất Đại Hiệp Thánh',
    shortDesc: 'Toàn đội +10% Công & HP · NV chính +25 Nộ đầu trận · +25% Bạc/XP · Giảm 30% giá tiệm · +2 Duyên tặng trà.',
    combatStatRatio: 0.1,
    heroStartEnergy: 25,
    rewardBonusRatio: 0.25,
    shopDiscountRatio: 0.3,
    giftAffinityBonus: 2
  }
]);

export function getKarmaTier(karmaScore = 0) {
  const score = Number.isFinite(karmaScore) ? karmaScore : 0;
  let current = KARMA_TIERS[0];
  for (const tier of KARMA_TIERS) {
    if (score >= tier.minKarma) current = tier;
  }
  return current;
}

export function getNextKarmaTier(karmaScore = 0) {
  const score = Number.isFinite(karmaScore) ? karmaScore : 0;
  return KARMA_TIERS.find((t) => t.minKarma > score) ?? null;
}

export function choiceEffectBadge(choiceId, hasEncounter = false) {
  if (choiceId === 'tactic_flank') return 'Bọc Hậu: +12% Nộ đầu trận, +6% Né';
  if (choiceId === 'tactic_guard') return 'Thủ Vững: +10% Khiên đầu trận, +8% Phòng thủ';
  if (choiceId === 'continue' && hasEncounter) return 'Xung Phong: +8% Công toàn đội';
  if (choiceId === 'heart_wit') return 'Linh Hoạt: +8 Bạc giao hảo';
  if (choiceId === 'heart_cautious') return 'Thận Trọng: +2 Duyên đội xuất chiến';
  return '';
}

export function getKarmaStartEnergy(karmaScore = 0) {
  const tier = getKarmaTier(karmaScore);
  if (tier.heroStartEnergy > 0) return tier.heroStartEnergy;
  return tier.tier >= 2 ? 8 : 0;
}

export function applyKarmaBonusToBattle(battle, karmaScore = 0, { statsOnlyEnergy = false } = {}) {
  const tier = getKarmaTier(karmaScore);
  const startEnergy = getKarmaStartEnergy(karmaScore);
  if (!battle || (tier.combatStatRatio <= 0 && startEnergy <= 0)) return tier;
  const mult = 1 + tier.combatStatRatio;
  for (const u of battle.units) {
    if (u.team !== 'home') continue;
    if (!statsOnlyEnergy && tier.combatStatRatio > 0) {
      u.stats.maxHp = Math.round(u.stats.maxHp * mult);
      u.stats.hp = Math.round(u.stats.hp * mult);
      u.stats.physicalAtk *= mult;
      u.stats.magicalAtk *= mult;
    }
    if (u.id === 'hero' && startEnergy > 0 && u.stats) {
      u.stats.energy = Math.min(u.stats.maxEnergy ?? 100, (u.stats.energy ?? 0) + startEnergy);
    }
  }
  return tier;
}


/**
 * Tailored Chapter 24 ending epilogue lines reflecting the player's accumulated Nhân Nghĩa tier.
 */
export function karmaEndingEpilogue(endingId, karmaScore = 0) {
  const tier = getKarmaTier(karmaScore);
  const byTier = {
    4: {
      home: ['Người kể', `Danh hiệu ${tier.name} (${karmaScore} Nhân nghĩa) vẫn được dân Đại Việt khắc bia ghi nhớ suốt trăm năm; nơi hiện đại, mỗi khi trời nổi gió thu, Trần Phong lại thấy lòng ấm áp như có lời chúc phúc từ cố nhân.`],
      actor: ['Người kể', `Với uy đức bậc ${tier.name} (${karmaScore} Nhân nghĩa), mọi sắc lệnh công minh của Trần Phong đều được thiên hạ đồng lòng hưởng ứng, mở ra thời đại thái bình thịnh trị bậc nhất sử xanh.`],
      justice: ['Người kể', `Tiếng tăm ${tier.name} (${karmaScore} Nhân nghĩa) đi trước bước chân anh khắp bốn phương — chỉ cần nghe tên Trần Phong, kẻ cường hào đã tự thu tay, còn dân lành luôn mở sẵn cửa đón tiếp.`],
      retire: ['Người kể', `Dù ẩn mình bên bếp lửa quán Rồng Lửa, bậc ${tier.name} (${karmaScore} Nhân nghĩa) vẫn là ngọn hải đăng tinh thần để thế hệ võ sinh Ngũ Viện tìm về xin một lời chỉ dạy.`]
    },
    3: {
      home: ['Người kể', `Thanh danh ${tier.name} (${karmaScore} Nhân nghĩa) ở lại cùng những bài dân ca ven sông Hồng, trở thành khúc vĩ thanh đẹp nhất cho một năm thanh xuân rực rỡ.`],
      actor: ['Người kể', `Uy tín của một ${tier.name} (${karmaScore} Nhân nghĩa) giúp Hội Đồng Ngũ Viện nhanh chóng hóa giải bất đồng và giữ vững kỷ cương trong những năm đầu tái thiết.`],
      justice: ['Người kể', `Mang danh ${tier.name} (${karmaScore} Nhân nghĩa), mỗi chuyến hành hiệp của Trần Phong và bạn bè đều để lại những mái nhà yên ấm và niềm tin vào công lý.`],
      retire: ['Người kể', `Khách giang hồ ghé quán Rồng Lửa vẫn kính cẩn gọi anh là ${tier.name} (${karmaScore} Nhân nghĩa), dù anh chỉ cười xòa mời thêm bát trà nóng.`]
    },
    2: {
      home: ['Người kể', `Những việc nghĩa anh làm với tư cách ${tier.name} (${karmaScore} Nhân nghĩa) vẫn âm thầm nảy mầm nơi những ngôi làng từng đi qua.`],
      actor: ['Người kể', `Dẫu còn không ít thử thách chốn quan trường, tâm niệm ${tier.name} (${karmaScore} Nhân nghĩa) giúp anh giữ vững lằn ranh giữa quyền lực và trách nhiệm.`],
      justice: ['Người kể', `Con đường ${tier.name} (${karmaScore} Nhân nghĩa) vẫn còn dài phía trước, nhưng anh biết mình không bao giờ phải bước đi đơn độc.`],
      retire: ['Người kể', `Một đời ${tier.name} (${karmaScore} Nhân nghĩa) khép lại êm đềm trong tiếng cười thân thuộc nơi bến sông quê.`]
    },
    1: {
      home: ['Người kể', `Hành trình Đại Việt kết thúc lặng lẽ nhưng đủ sâu sắc để chàng diễn viên đóng thế ngày nào trưởng thành hơn trước cuộc đời hiện đại (${karmaScore} Nhân nghĩa).`],
      actor: ['Người kể', `Không dựa vào hư danh mà bằng hành động thực tế từng ngày, anh từng bước chứng minh năng lực trước Hội Đồng và bách tính (${karmaScore} Nhân nghĩa).`],
      justice: ['Người kể', `Chọn lối đi tự do không ràng buộc danh tiếng, anh tiếp tục lặng lẽ hành hiệp theo cách riêng của mình (${karmaScore} Nhân nghĩa).`],
      retire: ['Người kể', `Bỏ lại mọi ồn ào giang hồ phía sau, anh chọn sự bình yên giản dị bên những người bạn tri kỷ (${karmaScore} Nhân nghĩa).`]
    }
  };
  const line = byTier[tier.tier]?.[endingId] ?? byTier[tier.tier]?.justice;
  return line ? [line] : [];
}
