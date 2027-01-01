import { deepFreeze } from './DataUtils.js';

/**
 * 6 Distinct Opposing / Sparring Factions in Đại Việt Kỳ Hiệp Truyện (v9.10.3).
 * Each faction carries lore origin, uniform description, canvas color/filter palette,
 * geometric emblem type, and faction-specific troop titles for all 8 human archetypes.
 */
export const ENEMY_FACTIONS = deepFreeze({
  van_loi: {
    id: 'van_loi',
    portrait: 'assets/images/enemies/faction_van_loi.webp',
    spriteKey: 'faction_van_loi',
    name: 'Thương Hội Vạn Lợi (Vạn Lợi Hội)',
    shortTag: 'VẠN LỢI',
    emblem: 'coin',
    primary: '#c88a2e',
    accent: '#fde08d',
    dark: '#351f08',
    spriteFilter: 'sepia(0.36) saturate(1.48) hue-rotate(-10deg) brightness(1.03)',
    origin: 'Khởi nguồn là thương bang buôn muối và lúa gạo dọc bến sông Hồng, mười năm gần đây phất lên nhờ thầu kho lương triều đình dưới sự chống lưng ngầm của quan giám sát Trịnh Nghiêm. Bề ngoài hào phóng tài trợ hội võ, thực chất cho vay cắt cổ, thâu tóm bến đò và làm hậu cần tài chính cho Hắc Ảnh Minh.',
    uniform: 'Áo gấm nâu đồng viền chỉ vàng, đai lưng thêu ấn đồng tiền cổ vuông lỗ; hộ vệ mang giáp da nạm đồng sáng.',
    leaders: 'Trịnh Nghiêm (chống lưng), Đỗ Mậu (quản sự), Hà Lập (đội trưởng tuần đinh)',
    doctrine: 'Lấy tiền mua đao khách và tuần đinh tinh nhuệ, đánh đội hình bảo vệ hàng hóa và áp đảo quân số.',
    rosterPool: ['troop_heavy', 'troop_spear', 'troop_archer', 'troop_medic', 'troop_shadow', 'troop_saber', 'troop_heavy', 'troop_duelist'],
    mechPool: ['mech_automaton', 'mech_ballista'],
    combatTrait: {
      id: 'escort_ward',
      name: 'Hộ Hàng Kiên Cố',
      ultPrefix: 'Vạn Lợi · ',
      desc: 'Tiền tuyến vào trận có sẵn khiên 12% sinh lực; tuyệt kỹ giảm 15% công & phá 12% giáp mục tiêu.',
      frontlineStartShieldRatio: 0.12,
      ultimateEffect: { type: 'attack_down', ratio: 0.15, duration: 4.0 },
      secondaryEffect: { type: 'physical_defense_down', ratio: 0.12, duration: 3.5 }
    },
    troopNames: {
      troop_spear: 'Tuần Đinh Vạn Lợi',
      troop_saber: 'Đao Khách Vạn Lợi',
      troop_archer: 'Cung Thủ Vạn Lợi',
      troop_medic: 'Dược Sư Vạn Lợi',
      troop_raider: 'Kỵ Sứ Vạn Lợi',
      troop_duelist: 'Kiếm Vệ Vạn Lợi',
      troop_heavy: 'Trọng Vệ Vạn Lợi',
      troop_shadow: 'Mật Thám Vạn Lợi'
    }
  },
  hac_anh: {
    id: 'hac_anh',
    portrait: 'assets/images/enemies/faction_hac_anh.webp',
    spriteKey: 'faction_hac_anh',
    name: 'Hắc Ảnh Minh',
    shortTag: 'HẮC ẢNH',
    emblem: 'crescent',
    primary: '#a61b34',
    accent: '#ff6b81',
    dark: '#140814',
    spriteFilter: 'saturate(1.25) contrast(1.15) brightness(0.82) hue-rotate(-16deg)',
    origin: 'Tổ chức sát thủ và tình báo ngầm tách ra từ tàn dư tà giáo Bắc vực hai mươi năm trước, nay quy phục làm cánh tay bóng tối cho Huyết Sát Tôn Giả. Chúng rải tai mắt khắp trà quán, bến đò và miếu hoang Đại Việt để ám sát nhân chứng, phá đường tiếp tế và săn lùng Mật Ấn Lôi Quang.',
    uniform: 'Hắc y bó sát viền đỏ huyết nguyệt, khăn đen che nửa mặt, vai áo và lệnh bài sắt khắc dấu Trăng Khuyết Đỏ.',
    leaders: 'Thiết Diện Quỷ (đại hộ pháp), Độc Lệ (độc sư), các Ảnh Sứ giấu mặt',
    doctrine: 'Tập kích đêm, ám tiễn tẩm độc, cắt đứt hậu tuyến và rút nhanh không để lại nhân chứng.',
    rosterPool: ['troop_heavy', 'troop_shadow', 'troop_archer', 'troop_medic', 'troop_raider', 'troop_shadow', 'troop_duelist', 'troop_saber'],
    mechPool: ['mech_ballista', 'mech_automaton'],
    combatTrait: {
      id: 'crescent_venom',
      name: 'Độc Ảnh Trăng Khuyết',
      ultPrefix: 'Hắc Ảnh · ',
      desc: 'Tăng 9% tốc độ ra đòn; tuyệt kỹ đính kèm 2 tầng Độc (4s) và có 45% Câm Lặng mục tiêu 1,4s.',
      speedMult: 1.09,
      hpMult: 0.96,
      ultimateEffect: { type: 'poison', stacks: 2, duration: 4 },
      secondaryEffect: { type: 'silence', duration: 1.4, chance: 0.45 }
    },
    troopNames: {
      troop_spear: 'Hắc Ảnh Thương Sĩ',
      troop_saber: 'Hắc Ảnh Đao Khách',
      troop_archer: 'Hắc Ảnh Ám Tiễn',
      troop_medic: 'Hắc Ảnh Độc Y',
      troop_raider: 'Hắc Ảnh Đột Kích',
      troop_duelist: 'Hắc Ảnh Kiếm Ảnh',
      troop_heavy: 'Hắc Ảnh Thiết Vệ',
      troop_shadow: 'Hắc Ảnh Sát Thủ'
    }
  },
  huyet_sat: {
    id: 'huyet_sat',
    portrait: 'assets/images/enemies/faction_huyet_sat.webp',
    spriteKey: 'faction_huyet_sat',
    name: 'Huyết Sát Giáo',
    shortTag: 'HUYẾT SÁT',
    emblem: 'flame',
    primary: '#dc2626',
    accent: '#fca5a5',
    dark: '#280707',
    spriteFilter: 'sepia(0.28) saturate(2.05) hue-rotate(-32deg) contrast(1.12)',
    origin: 'Tà phái cực đoan do Huyết Sát Tôn Giả sáng lập ở vùng biên ải phương Bắc, tu luyện Huyết Sát Tâm Pháp — lấy tinh huyết đổi sức mạnh tức thời. Giáo phái đứng sau thao túng cả Hắc Ảnh Minh lẫn đường dây Vạn Lợi để đoạt Mật Ấn Lôi Quang và áp đặt luật kẻ mạnh lên võ lâm Đại Việt.',
    uniform: 'Huyết bào đỏ sẫm thêu văn hỏa huyết, giáp vai sắt đen nạm phù ấn đỏ rực.',
    leaders: 'Huyết Sát Tôn Giả (giáo chủ), Thiết Diện Quỷ, Độc Lệ',
    doctrine: 'Cuồng sát áp đảo, gây chảy máu và sát thương diện rộng bất chấp sinh mạng giáo đồ.',
    rosterPool: ['troop_heavy', 'troop_saber', 'troop_archer', 'troop_medic', 'troop_raider', 'troop_shadow', 'troop_spear', 'troop_saber'],
    mechPool: ['mech_firecart', 'mech_automaton'],
    combatTrait: {
      id: 'blood_frenzy',
      name: 'Huyết Sát Tâm Pháp',
      ultPrefix: 'Huyết Sát · ',
      desc: 'Tăng 8% công kích; tuyệt kỹ gây Chảy Máu, Nội Thương giảm 35% hồi máu và tự nhận 18% Hút Máu.',
      atkMult: 1.08,
      defMult: 0.95,
      ultimateEffect: { type: 'bleed', duration: 4 },
      secondaryEffect: { type: 'internal_injury', ratio: 0.35, duration: 4 },
      selfEffect: { type: 'lifesteal_up', recipient: 'caster', ratio: 0.18, duration: 4 }
    },
    troopNames: {
      troop_spear: 'Huyết Sát Giáo Đồ',
      troop_saber: 'Huyết Đao Cuồng Sĩ',
      troop_archer: 'Huyết Tiễn Thủ',
      troop_medic: 'Huyết Dược Sư',
      troop_raider: 'Huyết Kỵ Sát Thủ',
      troop_duelist: 'Huyết Kiếm Sứ',
      troop_heavy: 'Huyết Giáp Hộ Pháp',
      troop_shadow: 'Huyết Ảnh Thích Khách'
    }
  },
  bac_trieu: {
    id: 'bac_trieu',
    portrait: 'assets/images/enemies/faction_bac_trieu.webp',
    spriteKey: 'faction_bac_trieu',
    name: 'Thiết Kỵ Bắc Triều (Quân Cao Lệ)',
    shortTag: 'BẮC TRIỀU',
    emblem: 'shield',
    primary: '#3b82f6',
    accent: '#cbd5e1',
    dark: '#0f1d36',
    spriteFilter: 'saturate(0.84) hue-rotate(178deg) contrast(1.12) brightness(0.95)',
    origin: 'Đạo quân tinh nhuệ phương Bắc do đại tướng Cao Lệ thống lĩnh. Lợi dụng lúc nội triều bất ổn và đường lương sông Hồng bị Vạn Lợi Hội rút ruột, đại quân Bắc triều tiến sát ải Chi Lăng với thiết giáp, chiến xa và nỏ liên châu hòng đánh sập phòng tuyến Đại Việt.',
    uniform: 'Giáp sắt xanh thép đồng bộ, mũ trụ có chóp sắt, áo choàng xanh thẫm viền bạc và cờ hiệu đầu lang.',
    leaders: 'Cao Lệ (Tổng soái Thiết Kỵ), các Hiệu úy tiền tuyến',
    doctrine: 'Kỷ luật thiết quân chặt chẽ, khiên binh dàn hàng trước bảo vệ nỏ liên châu và chiến xa công thành.',
    rosterPool: ['troop_heavy', 'troop_spear', 'troop_archer', 'troop_medic', 'troop_raider', 'troop_heavy', 'troop_shadow', 'troop_duelist'],
    mechPool: ['mech_chariot', 'mech_ballista', 'mech_firecart'],
    combatTrait: {
      id: 'iron_discipline',
      name: 'Thiết Quân Kỷ Luật',
      ultPrefix: 'Thiết Kỵ · ',
      desc: 'Tăng 12% giáp vật lý và 6% sinh lực; tuyệt kỹ phá 18% giáp và có 40% Choáng mục tiêu 1 giây.',
      defMult: 1.12,
      hpMult: 1.06,
      speedMult: 0.96,
      ultimateEffect: { type: 'physical_defense_down', ratio: 0.18, duration: 4 },
      secondaryEffect: { type: 'stun', duration: 1.0, chance: 0.40 }
    },
    troopNames: {
      troop_spear: 'Thiết Kỵ Trường Thương',
      troop_saber: 'Bắc Triều Đao Phủ',
      troop_archer: 'Bắc Triều Nỏ Binh',
      troop_medic: 'Quân Y Bắc Triều',
      troop_raider: 'Thiết Kỵ Tiên Phong',
      troop_duelist: 'Bắc Triều Hiệu Úy',
      troop_heavy: 'Trọng Giáp Thiết Kỵ',
      troop_shadow: 'Trinh Sát Bắc Triều'
    }
  },
  son_tac: {
    id: 'son_tac',
    portrait: 'assets/images/enemies/faction_son_tac.webp',
    spriteKey: 'faction_son_tac',
    name: 'Lục Lâm & Sơn Tặc Bến Sông',
    shortTag: 'LỤC LÂM',
    emblem: 'bandana',
    primary: '#9a5b32',
    accent: '#f0c28b',
    dark: '#26150b',
    spriteFilter: 'sepia(0.26) saturate(1.12) brightness(0.94)',
    origin: 'Các toán thảo khấu đường đèo, cướp bến đò và hải tặc vùng vịnh hoạt động rải rác thời loạn. Nhiều toán bị Vạn Lợi Hội trả bạc ngầm để chặn cướp xe thuốc, quấy rối bến Chương Dương và gây hỗn loạn ven biển Vân Đồn.',
    uniform: 'Áo vải thô nâu đất, giáp da vá, khăn rằn đỏ nâu buộc trán hoặc cổ tay.',
    leaders: 'Các đầu lĩnh bến đò và trại cướp địa phương',
    doctrine: 'Phục kích bất ngờ ở đường hẹp, đánh nhanh cướp hàng rồi rút vào rừng núi.',
    rosterPool: ['troop_heavy', 'troop_saber', 'troop_archer', 'troop_medic', 'troop_shadow', 'troop_raider', 'troop_spear', 'troop_saber'],
    mechPool: ['mech_firecart', 'mech_ballista'],
    combatTrait: {
      id: 'pass_ambush',
      name: 'Phục Kích Đường Đèo',
      ultPrefix: 'Lục Lâm · ',
      desc: 'Vào trận sẵn +22 Nộ đánh phủ đầu; tuyệt kỹ Làm Chậm 22% và có 45% Trói Chân 1,5 giây.',
      startEnergy: 22,
      hpMult: 0.96,
      ultimateEffect: { type: 'slow', ratio: 0.22, duration: 3.5 },
      secondaryEffect: { type: 'root', duration: 1.5, chance: 0.45 }
    },
    troopNames: {
      troop_spear: 'Sơn Tặc Trường Thương',
      troop_saber: 'Thảo Khấu Đao Phủ',
      troop_archer: 'Sơn Tặc Cung Thủ',
      troop_medic: 'Lang Y Thảo Khấu',
      troop_raider: 'Kỵ Tặc Bến Đò',
      troop_duelist: 'Thảo Khấu Kiếm Sĩ',
      troop_heavy: 'Khiên Binh Lục Lâm',
      troop_shadow: 'Thám Tử Lục Lâm'
    }
  },
  ngu_vien: {
    id: 'ngu_vien',
    portrait: 'assets/images/enemies/faction_ngu_vien.webp',
    spriteKey: 'faction_ngu_vien',
    name: 'Đệ Tử Đối Luyện Ngũ Viện',
    shortTag: 'NGŨ VIỆN',
    emblem: 'lotus',
    primary: '#10b981',
    accent: '#a7f3d0',
    dark: '#072a20',
    spriteFilter: 'saturate(1.15) hue-rotate(96deg) brightness(1.04)',
    origin: 'Đệ tử năm đại võ viện Đại Việt (Hoa Lư, Tản Viên, Trúc Lâm, Vân Đồn, Thất Sơn) tham gia khảo hạch nhập môn, tỷ thí giao hữu và diễn tập đội hình.',
    uniform: 'Võ phục xanh ngọc viền trắng, đai lưng khắc ấn Ngũ Hành của võ viện.',
    leaders: 'Ngũ Vị Chưởng Môn và các Giám khảo võ viện',
    doctrine: 'Tỷ thí theo quy củ môn phái, rèn phối hợp ngũ hành và giữ chừng mực điểm đến là dừng.',
    rosterPool: ['troop_heavy', 'troop_duelist', 'troop_archer', 'troop_medic', 'troop_shadow', 'troop_spear', 'troop_saber', 'troop_raider'],
    mechPool: ['mech_automaton'],
    combatTrait: {
      id: 'sect_sparring',
      name: 'Quy Củ Võ Viện',
      ultPrefix: 'Ngũ Viện · ',
      desc: 'Tăng 6% giáp; tuyệt kỹ làm giảm 14% chính xác mục tiêu và dựng khiên 10% máu tự vệ.',
      defMult: 1.06,
      ultimateEffect: { type: 'accuracy_down', ratio: 0.14, duration: 3.5 },
      selfEffect: { type: 'shield', recipient: 'caster', maxHpRatio: 0.10, duration: 4.0 }
    },
    troopNames: {
      troop_spear: 'Đệ Tử Thương Pháp',
      troop_saber: 'Đệ Tử Đao Pháp',
      troop_archer: 'Đệ Tử Tiễn Pháp',
      troop_medic: 'Đệ Tử Y Quán',
      troop_raider: 'Đệ Tử Khinh Công',
      troop_duelist: 'Đệ Tử Kiếm Pháp',
      troop_heavy: 'Đệ Tử Thiết Bích',
      troop_shadow: 'Đệ Tử Ám Khí'
    }
  }
});

export const ENEMY_FACTION_LIST = Object.freeze(Object.values(ENEMY_FACTIONS));

/**
 * Resolves the canonical enemy faction ID for a battle unit based on chapter, quest context,
 * drill mode, dungeon, or named boss identity.
 */
export function resolveEnemyFactionId({
  chapter = 1,
  drill = false,
  quest = null,
  dungeonId = null,
  bossId = null,
  unitName = ''
} = {}) {
  const id = String(bossId ?? '').toLowerCase();
  const title = `${quest?.title ?? ''} ${quest?.objectiveText ?? ''} ${quest?.objective ?? ''} ${quest?.summary ?? ''} ${unitName ?? ''}`.toLowerCase();
  const ch = Math.max(1, Math.floor(Number(chapter) || 1));
  const ep = Number(quest?.episode ?? 0);

  // 1. Explicit named boss identity
  if (id === 'doc_le' && (title.includes('độc lệ') || title.includes('độc sư'))) return 'huyet_sat';
  if (id === 'cao_le' || id === 'doc_le') return 'bac_trieu';
  if (id === 'huyet_sat') return 'huyet_sat';
  if (id === 'thiet_dien_quy') return ch >= 17 ? 'huyet_sat' : 'hac_anh';
  if (id === 'trinh_nghiem' || id === 'do_mau' || id === 'ha_lap') return 'van_loi';

  // 2. Explicit training/sparring mode flag
  const qid = String(quest?.id ?? '');
  if (qid === 'D01H17') return 'ngu_vien';
  if (qid === 'D01H10') return 'son_tac';
  // v2.51.0 + v2.62.0 + v2.63.0: Exact canonical episode faction pins (100% match story dialogue -> overworld chibi -> battle!)
  if (qid === 'D06H06' || qid === 'D06H10' || qid === 'D06H18' || qid === 'D13H02' || qid === 'D14H19' || qid === 'D16H16' || qid === 'D19H19') return 'hac_anh';
  if (qid === 'D11H04') return 'son_tac';
  if (qid === 'D02H09' || qid === 'D07H03' || qid === 'D08H04' || qid === 'D17H06' || qid === 'D17H16' || qid === 'D26H08') return 'ngu_vien';
  if (qid === 'D02H14' || qid === 'D10H02' || qid === 'D12H09') return 'van_loi';
  if (qid === 'D07H14' || qid === 'D11H07' || qid === 'D12H19' || qid === 'D15H12' || qid === 'D18H18' || qid === 'D20H15' || qid === 'D20H18' || qid === 'D21H05') return 'huyet_sat';
  if (qid === 'D17H04' || qid === 'D18H03' || qid === 'D19H03' || qid === 'D19H09' || qid === 'D19H16' || qid === 'D20H17' || qid === 'D23H14') return 'bac_trieu';
  if (drill) return 'ngu_vien';

  // 3. Dungeon-specific factions
  if (dungeonId) {
    return {
      phong_nha: 'hac_anh',
      u_minh: 'huyet_sat',
      yen_tu: 'ngu_vien',
      hoa_lu: 'bac_trieu',
      son_doong: 'huyet_sat'
    }[dungeonId] ?? 'hac_anh';
  }

  // 4. High-signal title / objective / unitName matching (checked BEFORE combatType & chapter fallback)
  if (
    title.includes('đối luyện') ||
    title.includes('khảo hạch') ||
    title.includes('tỷ thí') ||
    title.includes('tỉ thí') ||
    title.includes('diễn tập') ||
    title.includes('giao hữu') ||
    title.includes('khảo sát cuối tuần') ||
    title.includes('bài học từ đạo tĩnh') ||
    title.includes('cơn nóng vội tai hại') ||
    title.includes('trận thử kiếm') || title.includes('trận thử côn') ||
    title.includes('trận tập phối hợp') ||
    title.includes('võ đài') ||
    title.includes('đại hội võ lâm') ||
    title.includes('chiến thuật phá thế vây chung kết') ||
    title.includes('bát quái mộc nhân') ||
    title.includes('khảo lực kiếm ý') ||
    title.includes('huyễn ảnh kim cang')
  ) {
    return 'ngu_vien';
  }

  if (
    title.includes('cao lệ') ||
    title.includes('thiết kỵ') ||
    title.includes('bắc triều') ||
    title.includes('chi lăng') ||
    title.includes('kỵ binh') ||
    title.includes('đô hộ bến sông') ||
    title.includes('viên đô úy') ||
    title.includes('cầu phao') ||
    title.includes('tiền đồn') ||
    title.includes('tiền trạm') ||
    title.includes('đoàn xe bổ lương')
  ) {
    return 'bac_trieu';
  }
  if (title.includes('huyết sát') || title.includes('huyết đàn') || title.includes('huyết độc') || title.includes('huyết nguyệt ma công')) return 'huyet_sat';
  if (
    title.includes('hắc ảnh') ||
    title.includes('ám sát') ||
    title.includes('sát thủ') ||
    title.includes('trăng máu') ||
    title.includes('trăng khuyết') ||
    title.includes('bóng đen') ||
    title.includes('áo đen') ||
    title.includes('thiết diện') ||
    title.includes('giấu mặt') ||
    title.includes('hỏa công')
  ) {
    return 'hac_anh';
  }
  if (
    title.includes('vạn lợi') ||
    (title.includes('hà lập') && !`${(quest?.lines ?? []).map(l => Array.isArray(l) ? l[1] : '').join(' ')}`.toLowerCase().includes('áo đen')) ||
    title.includes('đỗ mậu') ||
    title.includes('trịnh nghiêm') ||
    title.includes('tuần đinh') ||
    title.includes('hầm thuốc súng') ||
    title.includes('côn đồ vạn lợi')
  ) {
    return 'van_loi';
  }
  if (
    title.includes('sơn tặc') ||
    title.includes('thảo khấu') ||
    title.includes('hải tặc') ||
    title.includes('lục lâm') ||
    title.includes('toán cướp')
  ) {
    return 'son_tac';
  }

  // 5. Story dialogue context (includes both speaker names AND dialogue text!)
  const rawLines = [...(quest?.lines ?? []), ...(quest?.fullLines ?? [])];
  if (rawLines.length > 0) {
    const storyText = rawLines
      .map(l => (Array.isArray(l) ? `${l[0] || ''} ${l[1] || ''}` : `${l?.speaker || ''} ${l?.text ?? l?.line ?? l ?? ''}`))
      .join(' ')
      .toLowerCase();
    if (storyText.includes('hải tặc') || (storyText.includes('sơn tặc') && (storyText.includes('toán cướp') || storyText.includes('xe dược liệu')))) {
      return 'son_tac';
    }
    if (storyText.includes('kỵ binh') || storyText.includes('cao lệ') || storyText.includes('thiết kỵ') || storyText.includes('bắc triều') || storyText.includes('quân xâm lược')) {
      return 'bac_trieu';
    }
    if (storyText.includes('huyết sát tôn giả') || storyText.includes('huyết sát giáo') || storyText.includes('huyết đàn') || storyText.includes('huyết độc')) {
      return 'huyet_sat';
    }
    const hacAnhHits = (storyText.match(/hắc ảnh|sát thủ áo đen|cao thủ áo đen|bóng áo đen|ám sứ|thiết diện|bóng đen|áo đen viền đỏ/g) || []).length;
    const vanLoiHits = (storyText.match(/vạn lợi|hà lập|đỗ mậu|trịnh nghiêm|tuần đinh|thương hội/g) || []).length;
    if (hacAnhHits > 0 && hacAnhHits >= vanLoiHits) {
      return 'hac_anh';
    }
    if (vanLoiHits > 0) {
      return 'van_loi';
    }
    if (storyText.includes('sơn tặc') || storyText.includes('thảo khấu') || storyText.includes('lục lâm')) {
      return 'son_tac';
    }
  }

  // 6. Chapter-aligned canonical defaults
  if (ch === 1) return ep >= 13 ? 'hac_anh' : 'van_loi';
  if (ch === 2 || ch === 4 || ch === 14 || ch === 24 || ch === 25 || ch === 28) return 'ngu_vien';
  if (ch === 3 || ch === 6 || ch === 11 || ch === 12) return 'hac_anh';
  if ((ch >= 5 && ch <= 10) || ch === 13) return 'van_loi';
  if (ch === 15 || ch === 16 || ch === 18 || ch === 20 || ch === 21 || ch === 22) return 'bac_trieu';
  if (ch === 17 || ch === 19 || ch === 23) return 'huyet_sat';
  if (ch === 27) return 'son_tac';
  return 'huyet_sat';
}

export function getEnemyFaction(factionId) {
  return ENEMY_FACTIONS[factionId] ?? ENEMY_FACTIONS.son_tac;
}
