import { deepFreeze } from './DataUtils.js';
import { Companion } from '../entities/Companion.js';

/**
 * Tuyệt Thế Võ Công đối nghịch (V7.2 — Tráo đổi Công vs Thủ):
 * - Trần Phong (Thiên về CÔNG): «Phá Quân Bàn Nhược Chưởng» (Lĩnh hội qua Chương 21B Thỉnh Võ · Phá Khiên Tuyệt Kỹ · Xuyên Giáp cực đại)
 * - Boss Cao Lệ (Thiên về THỦ): «Kim Cang Bất Hoại Thần Công» (Đại Khiên Bất Hoại 36% HP · Phản Chấn · Đao Thương Bất Nhập)
 * Cao Lệ hoàn toàn không hề biết Trần Phong đã bí mật Thỉnh Võ lĩnh hội bí kíp khắc chế này!
 */
export const SUPREME_ARTS = deepFreeze({
  pha_quan_ban_nhuoc: {
    id: 'supreme_pha_quan_ban_nhuoc',
    flag: 'SUPREME_ART_PHA_QUAN',
    name: 'Phá Quân Bàn Nhược Chưởng',
    subtitle: 'Tuyệt Thế Công Phá · Phá Hủy Khiên Kim Cang · Xuyên Giáp Cực Đại',
    lore: 'Bí kíp công phá thượng cổ nơi Động Bàn Nhược Cổ Tự (Đỉnh Tản Viên). Trần Phong vượt ba ải Thỉnh Võ ở Chương 21B lĩnh hội thành công mà Cao Lệ hoàn toàn không hay biết.',
    atkMult: 1.28,
    critBonus: 0.15,
    ultimate: {
      id: 'supreme_pha_quan_ban_nhuoc',
      name: 'Phá Quân Bàn Nhược Chưởng',
      description: 'Bùng phát Long Lực Bàn Nhược công phá cực đại: gây 275% sát thương, kích hoạt GIẰNG CO và PHÁ VỠ TRỰC TIẾP lớp khiên Tuyệt Kỹ (+14% HP sát thương vỡ khiên), giảm 40% giáp (5s) và Choáng 1.2s.',
      type: 'physical',
      targetType: 'nearest_enemy',
      dmgMultiplier: 2.75,
      energyCost: 100,
      effects: [
        { type: 'shield_break', bonusRatio: 0.14 },
        { type: 'physical_defense_down', ratio: 0.4, duration: 5 },
        { type: 'stun', duration: 1.2 }
      ]
    }
  },
  kim_cang_bat_hoai: {
    id: 'supreme_kim_cang_ult',
    flag: 'SUPREME_ART_KIM_CANG',
    name: 'Kim Cang Bất Hoại Thần Công',
    subtitle: 'Tuyệt Thế Phòng Thủ · Đại Khiên Bất Hoại · Phản Chấn',
    lore: 'Tuyệt học hộ thể thượng cổ mà Đại Tướng Cao Lệ bí mật tu luyện thành công: dựng mái vòm Kim Cang đao thương bất nhập, phản chấn mọi đòn đánh thường.',
    autoAttack: {
      id: 'supreme_kim_cang_basic',
      name: 'Kim Cang Chấn Giáp',
      description: 'Đòn hộ thể trầm trọng gây 105% ngoại công và bồi thêm lớp khiên 5% HP trong 3s.',
      type: 'physical',
      targetType: 'nearest_enemy',
      dmgMultiplier: 1.05,
      energyGain: 16,
      effects: [
        { type: 'shield', recipient: 'caster', maxHpRatio: 0.05, duration: 3 }
      ]
    },
    ultimate: {
      id: 'supreme_kim_cang_ult',
      name: 'Kim Cang Bất Hoại Thần Công',
      description: 'Dựng Đại Khiên Kim Cang Bất Hoại (36% HP tối đa trong 7s), phản 28% sát thương cận chiến (6s), gây 165% sát thương phản chấn và đẩy lùi đối thủ.',
      type: 'physical',
      targetType: 'nearest_enemy',
      dmgMultiplier: 1.65,
      energyCost: 100,
      effects: [
        { type: 'shield', recipient: 'caster', maxHpRatio: 0.36, duration: 7 },
        { type: 'melee_reflect', recipient: 'caster', ratio: 0.28, duration: 6 },
        { type: 'knockback' }
      ]
    }
  }
});

export function hasSupremePhaQuan(session, quest = null) {
  return Boolean(
    session?.storyProgress?.questFlags?.SUPREME_ART_PHA_QUAN ||
    session?.storyProgress?.questFlags?.SUPREME_ART_KIM_CANG ||
    quest?.soloDuel ||
    (quest?.canon === 'dai-viet' && (quest.chapter > 21 || (quest.id && quest.id >= 'D21BH08' && quest.id.startsWith('D21B'))))
  );
}

// Backwards-compatible alias
export const hasSupremeKimCang = hasSupremePhaQuan;

/**
 * Applies «Phá Quân Bàn Nhược Chưởng» (Offense / Shield-Break) to Trần Phong.
 */
export function applySupremePhaQuan(heroUnit, { duelMode = false } = {}) {
  if (!heroUnit || heroUnit._supremePhaQuanApplied) return heroUnit;
  const art = SUPREME_ARTS.pha_quan_ban_nhuoc;
  heroUnit._supremePhaQuanApplied = true;
  heroUnit._supremeKimCangApplied = true;
  heroUnit.supremeArtId = art.id;
  heroUnit.supremeArtName = art.name;
  heroUnit.stats.physicalAtk = Math.round(heroUnit.stats.physicalAtk * art.atkMult);
  heroUnit.stats.magicalAtk = Math.round(heroUnit.stats.magicalAtk * art.atkMult);
  heroUnit.stats.critRate = Math.min(0.85, (heroUnit.stats.critRate ?? 0.1) + art.critBonus);
  heroUnit.promotionSkillBoost = Math.max(heroUnit.promotionSkillBoost ?? 1, 1.55);
  if (duelMode) {
    const bestAtk = Math.max(heroUnit.stats.physicalAtk, heroUnit.stats.magicalAtk);
    const isNgaMi = heroUnit.sect === 'NgaMi';
    heroUnit.stats.physicalAtk = Math.max(heroUnit.stats.physicalAtk, Math.round(bestAtk * 1.12));
    heroUnit.stats.maxHp = Math.round(heroUnit.stats.maxHp * (isNgaMi ? 1.48 : 1.38));
    heroUnit.stats.hp = heroUnit.stats.maxHp;
    heroUnit.stats.physicalDef = Math.max(heroUnit.stats.physicalDef ?? 0, isNgaMi ? 290 : 260);
    heroUnit.stats.magicalDef = Math.max(heroUnit.stats.magicalDef ?? 0, isNgaMi ? 290 : 260);
    heroUnit.stats.attackRange = 1;
    heroUnit.skills.ultimate = structuredClone(art.ultimate);
    if (isNgaMi) {
      heroUnit.skills.ultimate.effects = [
        ...(heroUnit.skills.ultimate.effects ?? []),
        { type: 'shield', recipient: 'caster', maxHpRatio: 0.22, duration: 5 }
      ];
    }
  }
  return heroUnit;
}

export const applySupremeKimCang = applySupremePhaQuan;

/**
 * Builds the 1v1 Final Boss «Cao Lệ · Kim Cang Bất Hoại» (Defense / Massive Vajra Dome Shield)
 * dynamically scaled to Trần Phong so the clash & shield-break feels dramatic and unforgettable.
 */
export function buildFinalDuelBoss(heroUnit, level = 22) {
  const boss = new Companion('companion_05', {
    id: 'boss_final_duel_cao_le',
    team: 'enemy',
    level: Math.max(20, level)
  });
  boss.name = 'Cao Lệ · Kim Cang Bất Hoại';
  boss.characterId = 'cao_le';
  boss.storyActorId = 'cao_le';
  boss.canon = 'dai-viet';
  boss.portrait = 'assets/images/npcs/doc_le.webp';
  boss.isBoss = true;
  boss.duelBoss = true;
  boss.supremeArtId = SUPREME_ARTS.kim_cang_bat_hoai.id;
  boss.supremeArtName = SUPREME_ARTS.kim_cang_bat_hoai.name;
  boss.promotionSkillBoost = 1.20;

  const heroHp = heroUnit?.stats?.maxHp ?? 4500;
  const heroAtk = Math.max(heroUnit?.stats?.physicalAtk ?? 240, heroUnit?.stats?.magicalAtk ?? 240);
  const heroDef = heroUnit?.stats?.physicalDef ?? 180;
  boss.stats.maxHp = Math.round(heroHp * 1.16);
  boss.stats.hp = boss.stats.maxHp;
  boss.stats.physicalAtk = Math.round(heroAtk * 0.45);
  boss.stats.magicalAtk = Math.round(heroAtk * 0.38);
  boss.stats.physicalDef = Math.round(heroDef * 0.82);
  boss.stats.magicalDef = Math.round(heroDef * 0.82);
  boss.stats.attackSpeed = 0.78;
  boss.stats.attackRange = 1;
  boss.stats.critRate = 0.14;
  // Start with 65 energy so Cao Lệ raises his Kim Cang Bất Hoại dome early for an epic clash!
  boss.energy = 65;

  boss.skills = {
    autoAttack: structuredClone(SUPREME_ARTS.kim_cang_bat_hoai.autoAttack),
    ultimate: structuredClone(SUPREME_ARTS.kim_cang_bat_hoai.ultimate)
  };
  return boss;
}
