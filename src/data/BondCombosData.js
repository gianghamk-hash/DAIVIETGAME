import { deepFreeze } from './DataUtils.js';

/**
 * Tactical Bond Combos (Hợp Kích Liên Chiêu) between lore-bonded companions.
 * Triggered automatically in combat when either partner casts an Ultimate while
 * the other partner is alive, not stunned, has >= 60% energy, and the combo is off cooldown.
 */
export const BOND_COMBOS = deepFreeze([
  {
    id: 'hanh_duong_dong_tam',
    name: 'Hành Đường Đồng Tâm',
    pair: ['companion_01', 'companion_08'],
    vfxStyle: 'lightning',
    primary: '#38bdf8',
    secondary: '#fde047',
    cooldown: 10,
    partnerEnergyCost: 30,
    targetType: 'front_enemy',
    areaRadius: 1,
    dmgType: 'physical',
    dmgMultiplier: 1.35,
    allyEffects: [{ type: 'haste', ratio: 0.2, duration: 4 }],
    enemyEffects: [{ type: 'knockback', destination: 'enemy_back_row' }],
    description:
      'Lôi Minh Trường Kiếm hợp kích cùng ám khí (135% sát thương), giáng sét đẩy lùi địch và tăng 20% tốc độ toàn đội trong 4 giây.'
  },
  {
    id: 'thai_cuc_y_tam',
    name: 'Thái Cực Y Tâm',
    pair: ['companion_02', 'companion_03'],
    primary: '#1d7a5c',
    secondary: '#7ce8c8',
    cooldown: 11,
    partnerEnergyCost: 30,
    targetType: 'all_allies',
    dmgType: 'magical',
    dmgMultiplier: 0,
    allyEffects: [
      { type: 'heal', scalingStat: 'magicalAtk', multiplier: 1.3 },
      { type: 'shield', maxHpRatio: 0.14, duration: 4.5 },
      { type: 'cleanse' }
    ],
    enemyEffects: [],
    description:
      'Dựng kết giới âm dương hồi máu (130% nội công), ban khiên 14% sinh lực và giải hiệu ứng xấu cho toàn đội.'
  },
  {
    id: 'thien_la_dia_vong',
    name: 'Thiên La Địa Võng',
    pair: ['companion_04', 'companion_14'],
    primary: '#5aa63c',
    secondary: '#9b5de5',
    cooldown: 10,
    partnerEnergyCost: 30,
    targetType: 'lowest_hp_enemy',
    areaRadius: 1,
    dmgType: 'physical',
    dmgMultiplier: 1.25,
    allyEffects: [],
    enemyEffects: [
      { type: 'poison', stacks: 2, duration: 5 },
      { type: 'attack_down', ratio: 0.22, duration: 4 }
    ],
    description:
      'Bão ám khí kịch độc nổ diện rộng (125% sát thương), cộng 2 tầng Độc và giảm 22% công địch trong 4 giây.'
  },
  {
    id: 'kim_cang_ho_phap',
    name: 'Kim Cang Hộ Pháp',
    pair: ['companion_05', 'companion_13'],
    primary: '#d49a2a',
    secondary: '#f6d365',
    cooldown: 11,
    partnerEnergyCost: 30,
    targetType: 'front_enemy',
    areaRadius: 1,
    dmgType: 'physical',
    dmgMultiplier: 1.2,
    allyEffects: [{ type: 'shield', maxHpRatio: 0.18, duration: 5, selfPairOnly: true }],
    enemyEffects: [{ type: 'stun', duration: 1.6 }],
    description:
      'Kim Chung chấn địa gây 120% sát thương, làm Choáng hàng trước địch 1,6 giây và ban khiên 18% máu cho song tướng.'
  },
  {
    id: 'cam_kiem_giao_hoa',
    name: 'Cầm Kiếm Giao Hòa',
    pair: ['companion_07', 'companion_12'],
    primary: '#3c8ce7',
    secondary: '#8ec5fc',
    cooldown: 10,
    partnerEnergyCost: 30,
    targetType: 'backline_enemy',
    areaRadius: 1,
    dmgType: 'magical',
    dmgMultiplier: 1.45,
    allyEffects: [],
    enemyEffects: [
      { type: 'magical_defense_down', ratio: 0.28, duration: 4 },
      { type: 'silence', duration: 2.0 }
    ],
    description:
      'Sóng âm kiếm khí xuyên hậu tuyến (145% nội công), giảm 28% kháng phép và Câm Lặng địch 2 giây.'
  },
  {
    id: 'tinh_tam_tra_dao',
    name: 'Tịnh Tâm Trà Đạo',
    pair: ['companion_09', 'companion_11'],
    primary: '#2e9e6f',
    secondary: '#f4c261',
    cooldown: 11,
    partnerEnergyCost: 30,
    targetType: 'all_allies',
    dmgType: 'magical',
    dmgMultiplier: 0,
    allyEffects: [
      { type: 'energy_restore', amount: 25 },
      { type: 'crit_up', ratio: 0.2, duration: 5 }
    ],
    enemyEffects: [],
    description:
      'Hương trà thanh tâm hồi 25 nộ khí và tăng 20% tỷ lệ bạo kích cho toàn đội trong 5 giây.'
  },
  {
    id: 'bach_bo_truy_phong',
    name: 'Bách Bộ Truy Phong',
    pair: ['companion_10', 'companion_15'],
    primary: '#c44536',
    secondary: '#f2a65a',
    cooldown: 10,
    partnerEnergyCost: 30,
    targetType: 'lowest_hp_enemy',
    areaRadius: 0,
    dmgType: 'physical',
    dmgMultiplier: 1.65,
    allyEffects: [],
    enemyEffects: [
      { type: 'bleed', duration: 4 },
      { type: 'slow', ratio: 0.25, duration: 3.5 }
    ],
    description:
      'Loạt tiễn ảnh truy sát mục tiêu yếu nhất (165% sát thương), gây Chảy Máu 4 giây và Làm Chậm 25%.'
  },
  {
    id: 'vo_cuc_tuy_kiem',
    name: 'Vô Cực Túy Kiếm',
    pair: ['companion_19', 'companion_20'],
    primary: '#d43f3a',
    secondary: '#f4c542',
    cooldown: 10,
    partnerEnergyCost: 30,
    targetType: 'lowest_hp_enemy',
    areaRadius: 1,
    dmgType: 'physical',
    dmgMultiplier: 1.85,
    allyEffects: [{ type: 'lifesteal_up', ratio: 0.35, duration: 5, selfPairOnly: true }],
    enemyEffects: [{ type: 'physical_defense_down', ratio: 0.25, duration: 4 }],
    description:
      'Song tuyệt SSR chém liên hoàn 185% sát thương diện rộng, phá 25% giáp địch và tăng 35% hút máu cho song tướng.'
  },
  {
    id: 'lac_hong_thien_huong',
    name: 'Lạc Hồng Thiên Hương',
    pair: ['companion_48', 'companion_49'],
    primary: '#c92a2a',
    secondary: '#ffd166',
    cooldown: 12,
    partnerEnergyCost: 30,
    targetType: 'all_enemies',
    dmgType: 'magical',
    dmgMultiplier: 1.35,
    allyEffects: [
      { type: 'heal', scalingStat: 'magicalAtk', multiplier: 1.1 },
      { type: 'shield', maxHpRatio: 0.15, duration: 4.5 }
    ],
    enemyEffects: [{ type: 'stun', duration: 1.4 }],
    description:
      'Long Phụng hòa minh giáng 135% sát thương và Choáng 1,4 giây toàn địch, đồng thời hồi máu và ban khiên 15% cho toàn đội.'
  },
  {
    id: 'truong_son_nguyet_anh',
    name: 'Trường Sơn Nguyệt Ảnh',
    pair: ['companion_50', 'companion_57'],
    primary: '#38bdf8',
    secondary: '#e0f2fe',
    cooldown: 10,
    partnerEnergyCost: 30,
    targetType: 'lowest_hp_enemy',
    areaRadius: 1,
    dmgType: 'magical',
    dmgMultiplier: 1.65,
    allyEffects: [],
    enemyEffects: [{ type: 'freeze', duration: 1.8 }],
    description:
      'Hàn Nguyệt Trảm Sơn quét kiếm khí băng giá (165% sát thương diện rộng) và Đóng Băng mục tiêu 1,8 giây.'
  },
  {
    id: 'kim_cang_thien_am',
    name: 'Kim Cang Thiên Âm',
    pair: ['companion_59', 'companion_60'],
    primary: '#e6a817',
    secondary: '#52c4a0',
    cooldown: 12,
    partnerEnergyCost: 30,
    targetType: 'all_allies',
    dmgType: 'magical',
    dmgMultiplier: 0,
    allyEffects: [
      { type: 'shield', maxHpRatio: 0.2, duration: 5 },
      { type: 'energy_restore', amount: 30 }
    ],
    enemyEffects: [{ type: 'silence', duration: 2.2, targetBackline: true }],
    description:
      'Phạm Âm Kim Chung dựng khiên 20% máu và hồi 30 nộ khí toàn đội, đồng thời Câm Lặng hàng sau địch 2,2 giây.'
  },
  {
    id: 'yen_vu_phong_tran',
    name: 'Yên Vũ Phong Trần',
    pair: ['companion_45', 'companion_46'],
    primary: '#6c5ce7',
    secondary: '#00cec9',
    cooldown: 10,
    partnerEnergyCost: 30,
    targetType: 'lowest_hp_enemy',
    areaRadius: 0,
    dmgType: 'physical',
    dmgMultiplier: 1.55,
    allyEffects: [{ type: 'haste', ratio: 0.18, duration: 4, selfPairOnly: true }],
    enemyEffects: [
      { type: 'physical_defense_down', ratio: 0.3, duration: 4 },
      { type: 'bleed', duration: 4 }
    ],
    description:
      'Mưa Khói Đoạt Mệnh tập kích mục tiêu yếu nhất (155% sát thương), phá 30% giáp, gây Chảy Máu và tăng tốc song tướng.'
  },
  {
    id: 'doc_anh_huyen_cham',
    name: 'Độc Ảnh Huyền Châm',
    pair: ['companion_06', 'companion_42'],
    primary: '#4d9e3f',
    secondary: '#a855f7',
    cooldown: 10,
    partnerEnergyCost: 30,
    targetType: 'lowest_hp_enemy',
    areaRadius: 1,
    dmgType: 'magical',
    dmgMultiplier: 1.35,
    allyEffects: [],
    enemyEffects: [
      { type: 'poison', stacks: 2, duration: 5 },
      { type: 'magical_defense_down', ratio: 0.24, duration: 4 }
    ],
    description: 'Châm độc hợp kích diện rộng (135% nội công), cộng 2 tầng Độc và giảm 24% kháng phép địch 4 giây.'
  },
  {
    id: 'tuy_hoa_me_anh',
    name: 'Túy Hoa Mê Ảnh',
    pair: ['companion_16', 'companion_41'],
    primary: '#ec4899',
    secondary: '#f97316',
    cooldown: 10,
    partnerEnergyCost: 30,
    targetType: 'lowest_hp_enemy',
    areaRadius: 0,
    dmgType: 'physical',
    dmgMultiplier: 1.6,
    allyEffects: [{ type: 'crit_up', ratio: 0.2, duration: 4, selfPairOnly: true }],
    enemyEffects: [{ type: 'stun', duration: 1.5 }],
    description: 'Mê hương kết hợp tửu kiếm tập kích mục tiêu yếu nhất (160% sát thương), làm Choáng 1,5 giây và tăng 20% bạo kích song tướng.'
  },
  {
    id: 'linh_dan_duong_mach',
    name: 'Linh Đan Dưỡng Mạch',
    pair: ['companion_17', 'companion_33'],
    primary: '#14b8a6',
    secondary: '#fef08a',
    cooldown: 11,
    partnerEnergyCost: 30,
    targetType: 'all_allies',
    dmgType: 'magical',
    dmgMultiplier: 0,
    allyEffects: [
      { type: 'heal', scalingStat: 'magicalAtk', multiplier: 1.15 },
      { type: 'energy_restore', amount: 22 }
    ],
    enemyEffects: [],
    description: 'Luyện đan dẫn khí hồi máu (115% nội công) và tiếp thêm 22 nộ khí cho toàn đội.'
  },
  {
    id: 'bat_hoai_son_ha',
    name: 'Bất Hoại Sơn Hà',
    pair: ['companion_18', 'companion_40'],
    primary: '#d97706',
    secondary: '#94a3b8',
    cooldown: 11,
    partnerEnergyCost: 30,
    targetType: 'front_enemy',
    areaRadius: 1,
    dmgType: 'physical',
    dmgMultiplier: 1.25,
    allyEffects: [{ type: 'shield', maxHpRatio: 0.18, duration: 5, selfPairOnly: true }],
    enemyEffects: [{ type: 'stun', duration: 1.5 }],
    description: 'Thiết đầu trấn sơn gây 125% sát thương, làm Choáng hàng trước 1,5 giây và dựng khiên 18% máu cho song tướng.'
  },
  {
    id: 'cau_lang_chan_co',
    name: 'Cầu Làng Chấn Cổ',
    pair: ['companion_21', 'companion_26'],
    primary: '#ea580c',
    secondary: '#facc15',
    cooldown: 10,
    partnerEnergyCost: 30,
    targetType: 'front_enemy',
    areaRadius: 1,
    dmgType: 'physical',
    dmgMultiplier: 1.3,
    allyEffects: [],
    enemyEffects: [
      { type: 'knockback', destination: 'enemy_back_row' },
      { type: 'stun', duration: 1.3 }
    ],
    description: 'Tiếng mõ chấn cầu gây 130% sát thương hàng trước, đẩy lùi và làm Choáng địch 1,3 giây.'
  },
  {
    id: 'huong_sen_ho_menh',
    name: 'Hương Sen Hộ Mệnh',
    pair: ['companion_22', 'companion_30'],
    primary: '#10b981',
    secondary: '#a7f3d0',
    cooldown: 11,
    partnerEnergyCost: 30,
    targetType: 'all_allies',
    dmgType: 'magical',
    dmgMultiplier: 0,
    allyEffects: [
      { type: 'heal', scalingStat: 'magicalAtk', multiplier: 1.2 },
      { type: 'cleanse' }
    ],
    enemyEffects: [],
    description: 'Thảo dược sen non hồi máu (120% nội công) và giải trừ hiệu ứng bất lợi cho toàn đội.'
  },
  {
    id: 'tung_truc_dong_phong',
    name: 'Tùng Trúc Đồng Phòng',
    pair: ['companion_23', 'companion_29'],
    primary: '#64748b',
    secondary: '#cbd5e1',
    cooldown: 11,
    partnerEnergyCost: 30,
    targetType: 'all_allies',
    dmgType: 'physical',
    dmgMultiplier: 0,
    allyEffects: [
      { type: 'shield', maxHpRatio: 0.16, duration: 5 },
      { type: 'haste', ratio: 0.14, duration: 4 }
    ],
    enemyEffects: [],
    description: 'Vững như tùng trúc dựng khiên 16% sinh lực và tăng 14% tốc độ đánh cho toàn đội.'
  },
  {
    id: 'thanh_lieu_song_kiem',
    name: 'Thanh Liễu Song Kiếm',
    pair: ['companion_24', 'companion_32'],
    primary: '#0ea5e9',
    secondary: '#bae6fd',
    cooldown: 10,
    partnerEnergyCost: 30,
    targetType: 'lowest_hp_enemy',
    areaRadius: 0,
    dmgType: 'physical',
    dmgMultiplier: 1.5,
    allyEffects: [],
    enemyEffects: [{ type: 'physical_defense_down', ratio: 0.24, duration: 4 }],
    description: 'Song kiếm liên hoàn trảm mục tiêu yếu nhất (150% sát thương) và phá 24% ngoại phòng địch 4 giây.'
  },
  {
    id: 'tieu_coi_truy_anh',
    name: 'Tiêu Còi Truy Ảnh',
    pair: ['companion_25', 'companion_51'],
    primary: '#22c55e',
    secondary: '#86efac',
    cooldown: 10,
    partnerEnergyCost: 30,
    targetType: 'backline_enemy',
    areaRadius: 1,
    dmgType: 'physical',
    dmgMultiplier: 1.45,
    allyEffects: [{ type: 'haste', ratio: 0.18, duration: 4, selfPairOnly: true }],
    enemyEffects: [{ type: 'slow', ratio: 0.25, duration: 3.5 }],
    description: 'Tiêu ảnh xuyên hậu tuyến (145% sát thương), làm Chậm 25% và tăng 18% tốc độ cho song tướng.'
  },
  {
    id: 'ben_song_nghia_khi',
    name: 'Bến Sông Nghĩa Khí',
    pair: ['companion_27', 'companion_52'],
    primary: '#f59e0b',
    secondary: '#fde68a',
    cooldown: 10,
    partnerEnergyCost: 30,
    targetType: 'front_enemy',
    areaRadius: 1,
    dmgType: 'physical',
    dmgMultiplier: 1.35,
    allyEffects: [{ type: 'haste', ratio: 0.2, duration: 4 }],
    enemyEffects: [{ type: 'attack_down', ratio: 0.18, duration: 4 }],
    description: 'Nghĩa khí bến sông đánh hàng trước (135% sát thương), giảm 18% công địch và tăng 20% tốc độ toàn đội.'
  },
  {
    id: 'thach_vong_bo_tran',
    name: 'Thạch Võng Bố Trận',
    pair: ['companion_28', 'companion_34'],
    primary: '#84cc16',
    secondary: '#bef264',
    cooldown: 10,
    partnerEnergyCost: 30,
    targetType: 'front_enemy',
    areaRadius: 1,
    dmgType: 'physical',
    dmgMultiplier: 1.35,
    allyEffects: [],
    enemyEffects: [
      { type: 'slow', ratio: 0.3, duration: 4 },
      { type: 'attack_down', ratio: 0.2, duration: 4 }
    ],
    description: 'Cạm bẫy liên hoàn giáng 135% sát thương diện rộng, làm Chậm 30% và giảm 20% công địch 4 giây.'
  },
  {
    id: 'thiet_chuong_yen_phi',
    name: 'Thiết Chưởng Yến Phi',
    pair: ['companion_31', 'companion_53'],
    primary: '#b45309',
    secondary: '#fcd34d',
    cooldown: 10,
    partnerEnergyCost: 30,
    targetType: 'front_enemy',
    areaRadius: 1,
    dmgType: 'physical',
    dmgMultiplier: 1.45,
    allyEffects: [{ type: 'shield', maxHpRatio: 0.15, duration: 4.5, selfPairOnly: true }],
    enemyEffects: [{ type: 'physical_defense_down', ratio: 0.25, duration: 4 }],
    description: 'Thiết chưởng phá trận (145% sát thương), phá 25% giáp địch và tạo khiên 15% máu cho song tướng.'
  },
  {
    id: 'tuy_con_pha_tran',
    name: 'Túy Côn Phá Trận',
    pair: ['companion_35', 'companion_58'],
    primary: '#dc2626',
    secondary: '#fb923c',
    cooldown: 10,
    partnerEnergyCost: 30,
    targetType: 'front_enemy',
    areaRadius: 1,
    dmgType: 'physical',
    dmgMultiplier: 1.7,
    allyEffects: [{ type: 'lifesteal_up', ratio: 0.3, duration: 5, selfPairOnly: true }],
    enemyEffects: [{ type: 'knockback', destination: 'enemy_back_row' }],
    description: 'Túy quyền hợp hùng côn quét 170% sát thương diện rộng, đẩy lùi địch và tăng 30% hút máu cho song tướng.'
  },
  {
    id: 'hac_anh_thai_cuc',
    name: 'Hạc Ảnh Thái Cực',
    pair: ['companion_36', 'companion_54'],
    primary: '#3b82f6',
    secondary: '#93c5fd',
    cooldown: 11,
    partnerEnergyCost: 30,
    targetType: 'all_allies',
    dmgType: 'magical',
    dmgMultiplier: 0,
    allyEffects: [{ type: 'shield', maxHpRatio: 0.16, duration: 5 }],
    enemyEffects: [{ type: 'attack_down', ratio: 0.22, duration: 4, targetBackline: true }],
    description: 'Thái cực hạc ảnh dựng khiên 16% máu toàn đội và giảm 22% công hàng sau địch trong 4 giây.'
  },
  {
    id: 'bach_lien_tinh_thuy',
    name: 'Bạch Liên Tịnh Thủy',
    pair: ['companion_37', 'companion_55'],
    primary: '#06b6d4',
    secondary: '#a5f3fc',
    cooldown: 11,
    partnerEnergyCost: 30,
    targetType: 'all_allies',
    dmgType: 'magical',
    dmgMultiplier: 0,
    allyEffects: [
      { type: 'heal', scalingStat: 'magicalAtk', multiplier: 1.25 },
      { type: 'shield', maxHpRatio: 0.14, duration: 4.5 },
      { type: 'energy_restore', amount: 20 }
    ],
    enemyEffects: [],
    description: 'Bạch liên tịnh thủy hồi máu (125% nội công), ban khiên 14% và tiếp 20 nộ khí cho toàn đội.'
  },
  {
    id: 'hai_au_truy_phong',
    name: 'Hải Âu Truy Phong',
    pair: ['companion_38', 'companion_56'],
    primary: '#16a34a',
    secondary: '#fde047',
    cooldown: 10,
    partnerEnergyCost: 30,
    targetType: 'lowest_hp_enemy',
    areaRadius: 0,
    dmgType: 'physical',
    dmgMultiplier: 1.6,
    allyEffects: [{ type: 'crit_up', ratio: 0.18, duration: 4.5, selfPairOnly: true }],
    enemyEffects: [{ type: 'bleed', duration: 4 }],
    description: 'Phi tiêu truy phong xuyên mục tiêu yếu nhất (160% sát thương), gây Chảy Máu 4 giây và tăng 18% bạo kích song tướng.'
  },
  {
    id: 'minh_nguyet_kiem_cam',
    name: 'Minh Nguyệt Kiếm Cầm',
    pair: ['companion_39', 'companion_43'],
    primary: '#6366f1',
    secondary: '#c4b5fd',
    cooldown: 11,
    partnerEnergyCost: 30,
    targetType: 'backline_enemy',
    areaRadius: 1,
    dmgType: 'magical',
    dmgMultiplier: 1.65,
    allyEffects: [],
    enemyEffects: [
      { type: 'silence', duration: 2.0 },
      { type: 'magical_defense_down', ratio: 0.25, duration: 4 }
    ],
    description: 'Kiếm khí hòa cầm âm đánh hậu tuyến (165% nội công), Câm Lặng 2 giây và giảm 25% kháng phép địch.'
  },
  {
    id: 'loi_am_tinh_lien',
    name: 'Lôi Âm Tịnh Liên',
    pair: ['companion_44', 'companion_47'],
    primary: '#eab308',
    secondary: '#67e8f9',
    cooldown: 12,
    partnerEnergyCost: 30,
    targetType: 'all_enemies',
    dmgType: 'magical',
    dmgMultiplier: 1.4,
    allyEffects: [
      { type: 'heal', scalingStat: 'magicalAtk', multiplier: 1.05 },
      { type: 'shield', maxHpRatio: 0.15, duration: 4.5 }
    ],
    enemyEffects: [{ type: 'stun', duration: 1.4 }],
    description: 'Lôi âm chấn thiên gây 140% sát thương và Choáng 1,4 giây toàn địch, đồng thời hồi máu và dựng khiên 15% cho toàn đội.'
  },
  {
    id: 'thien_co_van_doc_tran',
    name: 'Thiên Cơ Vạn Độc Trận',
    pair: ['companion_61', 'companion_04'],
    primary: '#4fb868',
    secondary: '#b47aff',
    cooldown: 10,
    partnerEnergyCost: 30,
    targetType: 'backline_enemy',
    areaRadius: 1,
    dmgType: 'physical',
    dmgMultiplier: 1.5,
    allyEffects: [{ type: 'crit_up', ratio: 0.18, duration: 4.5 }],
    enemyEffects: [
      { type: 'poison', stacks: 3, duration: 5 },
      { type: 'physical_defense_down', ratio: 0.25, duration: 4.5 }
    ],
    description:
      'Song tuyệt Đường Môn khai mở lưới cơ quan bắn mưa ám khí (150% ngoại công), cộng 3 tầng Độc, phá 25% giáp địch và tăng 18% bạo kích toàn đội.'
  },
  {
    id: 'song_kiem_rong_lua',
    name: 'Song Kiếm Rồng Lửa',
    pair: ['hero', 'kha_van'],
    members: ['hero', 'kha_van'],
    minAffinity: 15,
    vfxStyle: 'flame',
    primary: '#ea580c',
    secondary: '#fde047',
    cooldown: 10,
    partnerEnergyCost: 30,
    targetType: 'front_enemy',
    areaRadius: 1,
    dmgType: 'physical',
    dmgMultiplier: 1.65,
    allyEffects: [{ type: 'haste', ratio: 0.18, duration: 4 }],
    enemyEffects: [{ type: 'burn', stacks: 2, duration: 4 }],
    description:
      'Trần Phong & Kha Vân song hợp kích hỏa long quét tuyến đầu (165% sát thương), thiêu đốt 4 giây và tăng 18% tốc độ toàn đội.'
  },
  {
    id: 'tam_anh_dai_viet',
    name: 'Tam Anh Lôi Đình Trảm',
    pair: ['hero', 'kha_van'],
    members: ['hero', 'kha_van', 'companion_01'],
    minAffinity: 20,
    vfxStyle: 'lightning',
    primary: '#38bdf8',
    secondary: '#fef08a',
    cooldown: 10,
    partnerEnergyCost: 30,
    targetType: 'all_enemies',
    areaRadius: 2,
    dmgType: 'physical',
    dmgMultiplier: 1.95,
    allyEffects: [{ type: 'crit_up', ratio: 0.22, duration: 5 }],
    enemyEffects: [{ type: 'stun', duration: 1.5 }],
    description:
      'Bộ ba Trần Phong · Kha Vân · Lôi Nam hợp lực dẫn Thiên Lôi giáng toàn sân (195% sát thương), làm Choáng 1,5 giây và tăng 22% bạo kích.'
  },
  {
    id: 'tam_hiep_thang_long',
    name: 'Tam Hiệp Cuồng Phong Trận',
    pair: ['hero', 'companion_01'],
    members: ['hero', 'companion_01', 'companion_08'],
    minAffinity: 20,
    vfxStyle: 'vortex',
    primary: '#f97316',
    secondary: '#38bdf8',
    cooldown: 10,
    partnerEnergyCost: 30,
    targetType: 'all_enemies',
    areaRadius: 2,
    dmgType: 'physical',
    dmgMultiplier: 1.9,
    allyEffects: [{ type: 'haste', ratio: 0.24, duration: 5 }],
    enemyEffects: [{ type: 'physical_defense_down', ratio: 0.25, duration: 4.5 }],
    description:
      'Trần Phong · Lôi Nam · Mai Tước dựng lốc xoáy kiếm ảnh quét toàn sân (190% sát thương), phá 25% giáp và tăng 24% tốc độ toàn đội.'
  },
  {
    id: 'ngu_vien_tinh_hoa',
    name: 'Thanh Liên Cửu Chuyển',
    pair: ['hero', 'kha_van'],
    members: ['hero', 'kha_van', 'companion_03'],
    minAffinity: 20,
    vfxStyle: 'water_lotus',
    primary: '#10b981',
    secondary: '#a7f3d0',
    cooldown: 11,
    partnerEnergyCost: 30,
    targetType: 'all_allies',
    dmgType: 'magical',
    dmgMultiplier: 0,
    allyEffects: [
      { type: 'heal', scalingStat: 'magicalAtk', multiplier: 1.45 },
      { type: 'shield', maxHpRatio: 0.2, duration: 5 },
      { type: 'cleanse' }
    ],
    enemyEffects: [],
    description:
      'Trần Phong · Kha Vân · Thanh Lan khai hoa sen tịnh thủy hồi 145% nội công, ban khiên 20% máu và giải mọi hiệu ứng xấu cho toàn đội.'
  },
  {
    id: 'thien_co_tam_tuyet',
    name: 'Phong Bạo Thiên Cơ Trận',
    pair: ['hero', 'companion_07'],
    members: ['hero', 'companion_07', 'companion_08'],
    minAffinity: 25,
    vfxStyle: 'storm',
    primary: '#6366f1',
    secondary: '#93c5fd',
    cooldown: 10,
    partnerEnergyCost: 30,
    targetType: 'all_enemies',
    areaRadius: 2,
    dmgType: 'magical',
    dmgMultiplier: 2.0,
    allyEffects: [{ type: 'energy_restore', amount: 22 }],
    enemyEffects: [
      { type: 'silence', duration: 1.8 },
      { type: 'magical_defense_down', ratio: 0.25, duration: 4.5 }
    ],
    description:
      'Trần Phong · Ngô Sách · Mai Tước triệu bão kiếm quét toàn sân (200% sát thương), Câm Lặng 1,8 giây và hồi 22 Nộ cho toàn đội.'
  }
]);

export const BOND_MIN_AFFINITY = 20;

export function getComboMembers(combo) {
  if (!combo) return [];
  if (Array.isArray(combo.members) && combo.members.length >= 2) return combo.members;
  if (Array.isArray(combo.pair) && combo.pair.length >= 2) return combo.pair;
  return [];
}

export function resolveBondComboVfxStyle(combo) {
  if (combo?.vfxStyle) return combo.vfxStyle;
  const txt = `${combo?.id || ''} ${combo?.name || ''} ${combo?.description || ''}`.toLowerCase();
  if (/lôi|sét|thiên lôi|chấn thiên/.test(txt)) return 'lightning';
  if (/lốc|cuồng phong|túy côn|truy phong|cạm bẫy/.test(txt)) return 'vortex';
  if (/bão|mưa khói|phong trần|thiên cơ/.test(txt)) return 'storm';
  if (/hỏa|lửa|rồng lửa|long phụng/.test(txt)) return 'flame';
  if (/độc|ám khí|châm|thiên la|vạn độc|mê hương/.test(txt)) return 'poison_rain';
  if (/kim cang|kim chung|phạm âm|mõ|thiết đầu|thiết chưởng/.test(txt)) return 'gold_bell';
  if (/sen|tịnh thủy|thái cực|y tâm|trà|đan|băng|nguyệt|hạc/.test(txt)) return 'water_lotus';
  return 'sword_rain';
}

export function getActiveBondCombos(templateIds = []) {
  const set = new Set(templateIds);
  return BOND_COMBOS.filter((c) => {
    const members = getComboMembers(c);
    return members.length >= 2 && members.every((id) => set.has(id));
  });
}

export function getPotentialBondCombos(activeIds = [], unlockedIds = []) {
  const active = new Set(activeIds);
  const unlocked = new Set(unlockedIds);
  return BOND_COMBOS.filter((c) => {
    const members = getComboMembers(c);
    const present = members.filter((id) => active.has(id));
    const missing = members.filter((id) => !active.has(id));
    if (!present.length || missing.length !== 1) return false;
    return unlocked.size === 0 || unlocked.has(missing[0]);
  }).map((c) => {
    const members = getComboMembers(c);
    const presentId = members.find((id) => active.has(id));
    const missingId = members.find((id) => !active.has(id));
    return { combo: c, presentId, missingId };
  });
}

