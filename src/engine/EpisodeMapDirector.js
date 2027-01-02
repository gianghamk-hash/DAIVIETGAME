import { isWalkablePoint } from './MapNavigation.js';
import { DAI_VIET_CAST_BY_ID } from '../data/DaiVietCast.js';
import { buildCuratedStoryBeat } from './directors/StoryBeatsDirector.js';
import { applyInvestigationStaging } from './directors/InvestigationDirector.js';
import { applyWarfrontAndCouncilStaging } from './directors/WarfrontCouncilDirector.js';
import { runStudioDirectingPipeline } from './directors/StudioHierarchyDirector.js';
/**
 * DAIVIETGAME v2.7.0 — EpisodeMapDirector
 * Maps ALL 530 episodes across Chapters 1–28 onto the 7 compact portrait Regions
 * with FULL SceneDirector choreography:
 * - 6 Signature Handcrafted Climax Boss Cutscenes (Ch.6, 10, 15, 20, 23, 28)
 * - Universal Dynamic Director Cutscenes for ALL other Ch.2–28 episodes
 *   (Chapter Openers, Boss Entries, Battle Ambushes, Climactic Story Beats & Post-Battle)
 * - Automatic Trần Phong costume progression (Modern Ch 1 → Thiếu Lâm Ch 2–15 → Thiết Giáp Ch 16+)
 * - Obstacle-free spawn solver guaranteeing 0 stuck NPCs across all 530 episodes
 */

export const ALL_CHIBI_KEYS = [
  'tran_phong', 'tran_phong_modern', 'tran_phong_traveler',
  'tran_phong_thieulam', 'tran_phong_vodang', 'tran_phong_caibang',
  'tran_phong_ngami', 'tran_phong_duongmon',
  'tran_phong_thietgiap', 'tran_phong_grief', 'tran_phong_peace',
  'kha_van', 'quan_chu', 'be_na', 'huyen_co_tu', 'ha_lap', 'van_loi',
  'ho_ve', 'hac_anh', 'bau_rach', 'vu_binh', 'tho_bay',
  'dao_tinh', 'son_tac', 'ngu_vien', 'chu_teu', 'ba_tu',
  'son_quan', 'bach_son', 'lien_su', 'van_khach',
  'trinh_nghiem', 'cao_le', 'huyet_sat_ton_gia', 'huyet_sat',
  'huyet_sat_linh', 'thiet_ky', 'thiet_giap_linh',
  'nguyet_linh', 'doc_le', 'thiet_dien_quy', 'do_mau',
  'cam_tu', 'nguoi_lai_do', 'nguoi_danh_xe', 'nguoi_phu', 'tay_sai',
  'companion_01', 'companion_02', 'companion_03', 'companion_04', 'companion_05',
  'companion_06', 'companion_07', 'companion_08', 'companion_09', 'companion_10',
  'companion_11', 'companion_12', 'companion_13', 'companion_14', 'companion_15',
  'companion_16', 'companion_17', 'companion_18', 'companion_19', 'companion_20',
  'companion_21', 'companion_22', 'companion_23', 'companion_24', 'companion_25',
  'companion_26', 'companion_27', 'companion_28', 'companion_29', 'companion_30',
  'companion_31', 'companion_32', 'companion_33', 'companion_34', 'companion_35',
  'companion_36', 'companion_37', 'companion_38', 'companion_39', 'companion_40',
  'companion_41', 'companion_42', 'companion_43', 'companion_44', 'companion_45',
  'companion_46', 'companion_47', 'companion_48', 'companion_49', 'companion_50',
  'companion_51', 'companion_52', 'companion_53', 'companion_54', 'companion_55',
  'companion_56', 'companion_57', 'companion_58', 'companion_59', 'companion_60',
  'companion_61',
];

export const SIGNATURE_BOSS_CUTSCENES = {
  D06H18: 'climax_ch06_thanglong',
  D10H19: 'climax_ch10_riverpass',
  D15H19: 'climax_ch15_border',
  D20H19: 'climax_ch20_redcanyon',
  D23H14: 'climax_ch23_bloodmoon',
  D28H08: 'climax_ch28_five_legends',
};

const CLIMAX_STORY_EP_IDS = new Set(['D23H12', 'D23H18', 'D28H10']);

const VALID_HERO_SECTS = new Set(['ThieuLam', 'VoDang', 'CaiBang', 'NgaMi', 'DuongMon']);

const SECT_CHIBI_MAP = {
  ThieuLam: 'tran_phong_thieulam',
  VoDang: 'tran_phong_vodang',
  CaiBang: 'tran_phong_caibang',
  NgaMi: 'tran_phong_ngami',
  DuongMon: 'tran_phong_duongmon',
};

const STAGE_CHIBI_MAP = {
  modern: 'tran_phong_modern',
  traveler: 'tran_phong_traveler',
  ThieuLam: 'tran_phong_thieulam',
  VoDang: 'tran_phong_vodang',
  CaiBang: 'tran_phong_caibang',
  NgaMi: 'tran_phong_ngami',
  DuongMon: 'tran_phong_duongmon',
  grief: 'tran_phong_grief',
  commander: 'tran_phong_thietgiap',
  peace: 'tran_phong_peace',
};

export function heroCostumeForSect(sect) {
  return SECT_CHIBI_MAP[sect] || 'tran_phong_traveler';
}

/**
 * Single source of truth for Trần Phong's Overworld Chibi, Battle Fighter Sprite, and UI Portrait.
 * Guarantees 1:1 visual consistency across all 530 episodes and all 5 sects,
 * and NEVER defaults to Thiếu Lâm robes or generic NPC sprites when no sect has been chosen.
 */
export function resolveHeroAppearance({ chapter = 1, epId = null, sect = null, hasChosenSect = false, decisions = null } = {}) {
  const ch = Number(chapter) || 1;
  const m = typeof epId === 'string' ? epId.match(/H(\d{1,2})/i) : null;
  const epNum = m ? Number(m[1]) : 1;
  const validSect = VALID_HERO_SECTS.has(sect) ? sect : null;
  const enrolled = Boolean(hasChosenSect && validSect);
  const choseHome = (decisions?.D23H18 ?? decisions?.D19H18) === 'home';

  let stage;
  if (ch <= 1) {
    // Ch.1 Ep.1–6: stuntman modern clothes; Ch.1 Ep.7–20: traveler clothes (unless player explicitly picked a sect)
    stage = enrolled ? validSect : (epNum <= 6 ? 'modern' : 'traveler');
  } else if (ch === 2 && epNum <= 10) {
    // D02H01..D02H10: Pre-enrollment at Ngũ Đại Võ Viện -> traveler unless player explicitly picked a sect
    stage = enrolled ? validSect : 'traveler';
  } else if (ch <= 15) {
    // Ch.2 Ep.11..Ch.15: Sect robe ONLY if player has chosen a sect; otherwise stay traveler (never force Thiếu Lâm!)
    stage = enrolled ? validSect : 'traveler';
  } else if (ch === 16 && epNum < 20) {
    stage = 'grief';
  } else if (ch <= 22 || (ch === 23 && epNum <= 14)) {
    stage = 'commander';
  } else {
    stage = (choseHome && (ch >= 24 || (ch === 23 && epNum >= 20))) ? 'modern' : 'peace';
  }

  return {
    stage,
    chibiKey: STAGE_CHIBI_MAP[stage] || 'tran_phong_traveler',
    battleKey: `hero_${stage}`,
    portraitUrl: `./assets/images/hero/${stage}.webp`,
  };
}

export function heroCostumeForChapter(chapter, sect = null, epId = null, hasChosenSect = false, decisions = null) {
  return resolveHeroAppearance({ chapter, epId, sect, hasChosenSect, decisions }).chibiKey;
}

export function regionForChapter(chapter) {
  const ch = Number(chapter) || 1;
  if (ch <= 1) return 'inn';
  if (ch <= 4) return 'region2';
  if (ch <= 10 || ch === 14 || ch === 27) return 'region3';
  if (ch <= 13 || ch === 26) return 'region4';
  if (ch <= 19) return 'region5';
  if (ch <= 22) return 'region6';
  return 'region7';
}

export function resolveEpisodeSceneId(ep) {
  if (!ep) return 'inn';
  const ch = Number(ep.chapter) || 1;
  const epNum = Number(ep.episode) || 1;
  const loc = String(ep.location || '').toLowerCase();
  const title = String(ep.title || '').toLowerCase();
  const obj = String(ep.objective || '').toLowerCase();
  const leadNarr = (Array.isArray(ep.lines) && ep.lines[0] && String(ep.lines[0][0] || '').toLowerCase().includes('người kể'))
    ? String(ep.lines[0][1] || '').toLowerCase()
    : '';
  const titleObj = `${title} ${obj}`;
  const sceneCue = `${title} ${obj} ${leadNarr}`;
  const combined = `${loc} ${title} ${obj}`;

  // 1) Explicit Lò Rèn Thợ Bảy episodes -> forge (Vùng 1)
  if (/lò rèn|xưởng rèn.*thợ bảy|rèn binh khí cùng thợ bảy|xưởng rèn mới của thợ bảy/.test(loc + ' ' + title)) {
    return 'forge';
  }

  // 2) Explicit Quán Rồng Lửa / hometown return episodes ONLY (no accidental ping-pong just because an inn NPC speaks!)
  if (
    /quán rồng lửa|cánh đồng tây bắc|bức thư đầu tiên/.test(title) ||
    /sân sau quán rồng lửa|quán rồng lửa ·/.test(loc) ||
    (ep.id === 'D02H19' || ep.id === 'D04H18' || ep.id === 'D08H01' || ep.id === 'D08H02' || ep.id === 'D09H16' || ep.id === 'D23H04' || ep.id === 'D24H05' || ep.id === 'D25H08' || ep.id === 'D28H09')
  ) {
    return 'inn';
  }

  // 2b) Explicit river-dock epilogue / reunion scene & Ngũ Viện memorial (D23H03)
  if (ep.id === 'D23H03') {
    return 'region2';
  }
  if (ep.id === 'D23H11' || (/bến thuyền/.test(title) && ch >= 23)) {
    return 'region3_dock';
  }

  // Sub-map beat rotation helper: changes sub-map every 2-3 episodes when no hard location keyword locks it
  const beat3 = Math.floor((epNum - 1) / 3) % 3;
  const beat2 = Math.floor((epNum - 1) / 3) % 2;

  const refineRegion2 = () => {
    // Check title/objective FIRST so Ch.3 generic mountain location doesn't trap all 20 episodes in 1 sub-map
    if (/điện|tàng kinh|phòng kín|nghị sự|trưởng lão|bàn bạc|chính điện|thư phòng|sổ sách|tâm pháp|nhập môn|khai tâm|ngũ đại chưởng môn|họp|chọn môn phái|bài học|khảo sát|mật ấn|đan điền/i.test(titleObj)) {
      return 'region2_hall';
    }
    if (/đường núi|chân núi|rời núi|xuống kinh|bến đò|trên đường|ngoài cổng|ngoài tường|rừng trúc|dốc núi|sườn núi|lên đường|trạm trung chuyển|tuyến dược liệu|vách đá|trục xe|trạm kiểm soát/i.test(titleObj)) {
      return 'region2_mountain';
    }
    if (/sân lớn|sân tập|đối luyện|khảo hạch|sát hạch|tỷ thí|đồng đội|hồi trống|lịch tập/i.test(titleObj)) {
      return 'region2';
    }
    return ['region2', 'region2_hall', 'region2_mountain'][beat3];
  };

  const refineRegion3 = () => {
    // 1) Outdoor rooftop / street chase MUST NOT be trapped inside prison by generic 'vu oan' location text
    if (/nóc mái|mái nhà/i.test(title) || ep.id === 'D05H08' || ep.id === 'D05H10') {
      return 'region3_dock';
    }
    // 2) Prison / jail / captive rescue scenes (checked against title, objective & opening narration)
    if (
      ep.id === 'D05H13' || ep.id === 'D08H09' || ep.id === 'D09H04' ||
      /phòng giam|đại lao|nhà giam|bị giam cầm|bị giam|giải cứu.*giam|thẩm vấn|ngục tối|song sắt/i.test(sceneCue)
    ) {
      return 'region3_prison';
    }
    // 3) River, dock, boat, bridge, water-channel scenes (checked against title, objective & opening narration)
    if (
      /bến sông|chương dương|bến cảng|bến thuyền|cầu gỗ|chiến thuyền|khoang thuyền|mũi thuyền|đoàn thuyền|nhổ neo|xuôi dòng sông hồng|cập bến|bảo vệ bến|luồng lạch dưới nước|trên mặt sông|rẽ sóng.*sông hồng/i.test(sceneCue) ||
      /phố cổ|ngõ nhỏ|phá vòng vây|rút lui|thuyền/i.test(titleObj)
    ) {
      return 'region3_dock';
    }
    // 4) Tavern / street / market / tournament square scenes must not fall into underground vault
    if (/tửu lâu|đại hội|chợ|thương cảng|quảng trường|phố lớn|lôi đài|hành quân|thử sức|gia nhập/i.test(titleObj)) {
      return 'region3';
    }
    // 5) Underground vault, secret tunnel, archive & hidden warehouse scenes
    if (
      /mật các|kho đông|phủ kiểm sát|phòng kín|huyết án|lục thư|sổ sách|án thư|nhà kho|kho ẩn|kho vạn lợi|mật khố|đường hầm|mật thất|phòng chờ/i.test(titleObj) ||
      ep.id === 'D05H05' || ep.id === 'D05H06' || ep.id === 'D05H07'
    ) {
      return 'region3_vault';
    }
    return ['region3', 'region3_vault', 'region3_dock'][beat3];
  };

  const refineRegion4 = () => {
    if (/hải vân|đền cổ trận|cổ trận|trạm y quán|đài quan trắc|vườn thuốc|đỉnh đèo|đỉnh núi/i.test(titleObj)) {
      return 'region4_haivan';
    }
    if (/bắc giang|cổ thành|cổng kiểm soát|bến đò|ngoại vi|trạm gác/i.test(titleObj)) {
      return 'region4_bacgiang';
    }
    if (/sông hồng|thủy trại|bến sông|bờ sông|thuyền chiến/i.test(titleObj)) {
      return 'region4';
    }
    if (/hải vân|đền cổ trận/i.test(loc)) {
      return 'region4_haivan';
    }
    if (/bắc giang|cổ thành/i.test(loc)) {
      return 'region4_bacgiang';
    }
    return ['region4', 'region4_haivan', 'region4_bacgiang'][beat3];
  };

  const refineRegion5 = () => {
    if (/hậu tuyến|trại tị nạn|tị nạn|cứu trợ|dân làng|thương binh|y trại/i.test(titleObj)) {
      return 'region5_refuge';
    }
    if (/lạng sơn|tuyến tiếp tế|tiếp tế|làng ven rừng|đèo đá|rừng đá|lương thảo|kho lương/i.test(titleObj)) {
      return 'region5_supply';
    }
    if (/doanh trại|thiết giáp|biên ải|cổng thành|tiền tuyến|đột kích/i.test(titleObj)) {
      return 'region5';
    }
    return ['region5', 'region5_supply', 'region5_refuge'][beat3];
  };

  const refineRegion6 = () => {
    if (/lều chỉ huy|đại doanh|cửa ải phụ|trại tiền tiêu|trạm trung lộ|đường núi|sườn núi|bàn chiến lược|mệnh lệnh|họp quân/i.test(titleObj)) {
      return 'region6_command';
    }
    if (/chi lăng|hẻm núi|công thành|quyết chiến|đột phá|phục kích/i.test(titleObj)) {
      return 'region6';
    }
    return ['region6', 'region6_command'][beat2];
  };

  const refineRegion7 = () => {
    if (ch >= 24 || /bình minh|luận võ|ngũ đại huyền thoại|giao hữu|ánh trăng thanh|hội quán|khai giảng|sáng sớm/i.test(titleObj)) {
      return 'region7_dawn';
    }
    if (/huyết đàn|trăng máu|huyết nguyệt|tế đàn|huyết sát|quyết chiến|tử chiến/i.test(titleObj)) {
      return 'region7';
    }
    return ['region7', 'region7_dawn'][beat2];
  };

  // 3) Per-episode specific locations (only for late epilogue/revisit chapters Ch.24–28 or explicit cross-chapter venues)
  if (/ngũ đại võ viện|viện trúc lâm|viện hoa lư|động bàn nhược|đỉnh tản viên|sơn môn/.test(loc) && ch >= 24) {
    return refineRegion2();
  }
  if (
    ch >= 24 &&
    /thăng long|chương dương|vân đồn|phủ kiểm sát|mật các kho đông|kho ẩn thương hội|bến cảng ngoại ô|đại hội võ lâm/.test(loc)
  ) {
    return refineRegion3();
  }

  // 4) Chapter-level canonical region + natural sub-map pacing
  const baseRegion = regionForChapter(ch);
  if (baseRegion === 'region2') return refineRegion2();
  if (baseRegion === 'region3') return refineRegion3();
  if (baseRegion === 'region4') return refineRegion4();
  if (baseRegion === 'region5') return refineRegion5();
  if (baseRegion === 'region6') return refineRegion6();
  if (baseRegion === 'region7') return refineRegion7();
  return baseRegion;
}

const CHARACTER_MATCHERS = [
  { re: /huyết sát tôn giả/i, id: 'huyet_sat_ton_gia', name: 'Huyết Sát Tôn Giả', sprite: 'huyet_sat_ton_gia', isEnemy: true, minChapter: 7 },
  { re: /cao lệ|bắc triều|tướng địch|chủ tướng/i, id: 'cao_le', name: 'Tướng Cao Lệ', sprite: 'cao_le', isEnemy: true },
  { re: /trịnh nghiêm|chủ vạn lợi|tổng quản vạn lợi/i, id: 'trinh_nghiem', name: 'Trịnh Nghiêm', sprite: 'trinh_nghiem', isEnemy: true },
  { re: /hà lập/i, id: 'ha_lap', name: 'Hà Lập', sprite: 'ha_lap', isEnemy: true },
  { re: /huyết sát|huyết vụ|huyết nguyệt|ma công|tà giáo/i, id: 'huyet_sat_linh', name: 'Hộ Pháp Huyết Sát', sprite: 'huyet_sat_linh', isEnemy: true },
  { re: /thiết kỵ|kỵ binh|đột kích biên/i, id: 'thiet_ky', name: 'Thiết Kỵ Bắc Triều', sprite: 'thiet_ky', isEnemy: true },
  { re: /hắc ảnh|sát thủ|mật thám|ám sát|bóng áo đỏ/i, id: 'hac_anh', name: 'Hắc Ảnh Minh', sprite: 'hac_anh', isEnemy: true },
  { re: /sơn tặc|thảo khấu|cướp|lục lâm/i, id: 'son_tac', name: 'Sơn Tặc', sprite: 'son_tac', isEnemy: true },
  { re: /vạn lợi|hộ vệ|tuần đinh|mật khố/i, id: 'ho_ve', name: 'Hộ vệ Vạn Lợi', sprite: 'ho_ve', isEnemy: true },
  { re: /sơn quân|hoa lư|thiếu lâm/i, id: 'son_quan', name: 'Sơn Quân', sprite: 'son_quan', isEnemy: false },
  { re: /đạo tĩnh|trúc lâm|võ đang/i, id: 'dao_tinh', name: 'Đạo Tĩnh', sprite: 'dao_tinh', isEnemy: false },
  { re: /bạch sơn|tản viên|cái bang/i, id: 'bach_son', name: 'Bạch Sơn', sprite: 'bach_son', isEnemy: false },
  { re: /liên sư|thất sơn|nga mi|thiên hương/i, id: 'lien_su', name: 'Liên Sư', sprite: 'lien_su', isEnemy: false },
  { re: /vân khách|vân đồn|đường môn/i, id: 'van_khach', name: 'Vân Khách', sprite: 'van_khach', isEnemy: false },
  { re: /huyền cơ/i, id: 'huyen_co_tu', name: 'Huyền Cơ Tử', sprite: 'huyen_co_tu', isEnemy: false },
  { re: /kha vân/i, id: 'kha_van', name: 'Kha Vân', sprite: 'kha_van', isEnemy: false },
  { re: /thiết giáp|doanh trại|biên ải|chi lăng|quân sĩ/i, id: 'thiet_giap_linh', name: 'Quân Thiết Giáp', sprite: 'thiet_giap_linh', isEnemy: false },
  { re: /quán chủ|rồng lửa/i, id: 'quan_chu', name: 'Quán chủ', sprite: 'quan_chu', isEnemy: false },
  { re: /bé na/i, id: 'be_na', name: 'Bé Na', sprite: 'be_na', isEnemy: false },
  { re: /thợ bảy|lò rèn/i, id: 'tho_bay', name: 'Thợ Bảy', sprite: 'tho_bay', isEnemy: false },
  { re: /vũ bình/i, id: 'vu_binh', name: 'Thầy đồ Vũ Bình', sprite: 'vu_binh', isEnemy: false },
  { re: /bà tư/i, id: 'ba_tu', name: 'Bà Tư', sprite: 'ba_tu', isEnemy: false },
  { re: /nguyệt linh/i, id: 'nguyet_linh', name: 'Nguyệt Linh', sprite: 'nguyet_linh', isEnemy: false },
  { re: /độc lệ/i, id: 'doc_le', name: 'Độc Lệ', sprite: 'doc_le', isEnemy: true },
  { re: /thiết diện quỷ|thiết diện/i, id: 'thiet_dien_quy', name: 'Thiết Diện Quỷ', sprite: 'thiet_dien_quy', isEnemy: true },
  { re: /đỗ mậu|đồ mậu/i, id: 'do_mau', name: 'Đỗ Mậu', sprite: 'do_mau', isEnemy: true },
  { re: /cẩm tú/i, id: 'cam_tu', name: 'Cẩm Tú', sprite: 'cam_tu', isEnemy: false },
  { re: /người lái đò|lái đò|ông đò/i, id: 'nguoi_lai_do', name: 'Người Lái Đò', sprite: 'nguoi_lai_do', isEnemy: false },
  { re: /người đánh xe|đánh xe|phu xe/i, id: 'nguoi_danh_xe', name: 'Người Đánh Xe', sprite: 'nguoi_danh_xe', isEnemy: false },
  { re: /người phụ|phụ bếp|tiểu nhị|thợ may/i, id: 'nguoi_phu', name: 'Người Phụ', sprite: 'nguoi_phu', isEnemy: false },
  { re: /tay sai|côn đồ|du côn/i, id: 'tay_sai', name: 'Tay Sai', sprite: 'tay_sai', isEnemy: true },
  { re: /ngũ viện|đệ tử|sát hạch|đối luyện/i, id: 'ngu_vien', name: 'Đệ tử Ngũ Viện', sprite: 'ngu_vien', isEnemy: false },
];

const REGION_DEFAULTS = {
  inn: {
    story: { id: 'quan_chu', name: 'Quán chủ', sprite: 'quan_chu', isEnemy: false },
    battle: { id: 'ho_ve', name: 'Hộ vệ Vạn Lợi', sprite: 'ho_ve', isEnemy: true },
    boss: { id: 'ha_lap', name: 'Hà Lập', sprite: 'ha_lap', isEnemy: true },
    support: { id: 'be_na', name: 'Bé Na', sprite: 'be_na', isEnemy: false },
    minion: { id: 'son_tac', name: 'Sơn Tặc', sprite: 'son_tac', isEnemy: true },
    propName: 'Bàn Trà Quán Rồng Lửa',
  },
  forge: {
    story: { id: 'tho_bay', name: 'Thợ Bảy', sprite: 'tho_bay', isEnemy: false },
    battle: { id: 'ho_ve', name: 'Hộ vệ Vạn Lợi', sprite: 'ho_ve', isEnemy: true },
    boss: { id: 'ha_lap', name: 'Hà Lập', sprite: 'ha_lap', isEnemy: true },
    support: { id: 'kha_van', name: 'Kha Vân', sprite: 'kha_van', isEnemy: false },
    minion: { id: 'ho_ve', name: 'Hộ vệ Vạn Lợi', sprite: 'ho_ve', isEnemy: true },
    propName: 'Lò Rèn Thợ Bảy',
  },
  arena: {
    story: { id: 'kha_van', name: 'Kha Vân', sprite: 'kha_van', isEnemy: false },
    battle: { id: 'ngu_vien', name: 'Võ Sinh Sân Hội', sprite: 'ngu_vien', isEnemy: true },
    boss: { id: 'ha_lap', name: 'Hà Lập', sprite: 'ha_lap', isEnemy: true },
    support: { id: 'be_na', name: 'Bé Na', sprite: 'be_na', isEnemy: false },
    minion: { id: 'ngu_vien', name: 'Võ Sinh Sân Hội', sprite: 'ngu_vien', isEnemy: true },
    propName: 'Trống Lôi Đài',
  },
  region2: {
    story: { id: 'son_quan', name: 'Chưởng Môn Sơn Quân', sprite: 'son_quan', isEnemy: false },
    battle: { id: 'ngu_vien', name: 'Đệ tử Ngũ Viện', sprite: 'ngu_vien', isEnemy: true },
    boss: { id: 'son_quan', name: 'Sơn Quân (Sát Hạch)', sprite: 'son_quan', isEnemy: true },
    support: { id: 'kha_van', name: 'Kha Vân', sprite: 'kha_van', isEnemy: false },
    minion: { id: 'ngu_vien', name: 'Đệ tử Ngũ Viện', sprite: 'ngu_vien', isEnemy: true },
    propName: 'Bia Đá Ngũ Viện',
  },
  region2_hall: {
    story: { id: 'son_quan', name: 'Chưởng Môn Sơn Quân', sprite: 'son_quan', isEnemy: false },
    battle: { id: 'ngu_vien', name: 'Đệ tử Ngũ Viện', sprite: 'ngu_vien', isEnemy: true },
    boss: { id: 'son_quan', name: 'Sơn Quân (Sát Hạch)', sprite: 'son_quan', isEnemy: true },
    support: { id: 'dao_tinh', name: 'Đạo Tĩnh', sprite: 'dao_tinh', isEnemy: false },
    minion: { id: 'ngu_vien', name: 'Đệ tử Ngũ Viện', sprite: 'ngu_vien', isEnemy: true },
    propName: 'Án Thư Tàng Kinh Các',
  },
  region2_mountain: {
    story: { id: 'kha_van', name: 'Kha Vân', sprite: 'kha_van', isEnemy: false },
    battle: { id: 'son_tac', name: 'Sơn Tặc Đường Núi', sprite: 'son_tac', isEnemy: true },
    boss: { id: 'hac_anh', name: 'Sát Thủ Hắc Ảnh', sprite: 'hac_anh', isEnemy: true },
    support: { id: 'nguoi_lai_do', name: 'Người Lái Đò', sprite: 'nguoi_lai_do', isEnemy: false },
    minion: { id: 'son_tac', name: 'Sơn Tặc', sprite: 'son_tac', isEnemy: true },
    propName: 'Bia Đường Núi Tây Bắc',
  },
  region3: {
    story: { id: 'van_khach', name: 'Vân Khách', sprite: 'van_khach', isEnemy: false },
    battle: { id: 'ho_ve', name: 'Hộ vệ Vạn Lợi', sprite: 'ho_ve', isEnemy: true },
    boss: { id: 'trinh_nghiem', name: 'Trịnh Nghiêm', sprite: 'trinh_nghiem', isEnemy: true },
    support: { id: 'bach_son', name: 'Bạch Sơn', sprite: 'bach_son', isEnemy: false },
    minion: { id: 'ho_ve', name: 'Hộ vệ Vạn Lợi', sprite: 'ho_ve', isEnemy: true },
    propName: 'Đèn Lồng Thăng Long',
  },
  region3_vault: {
    story: { id: 'companion_08', name: 'Mai Tước', sprite: 'companion_08', isEnemy: false },
    battle: { id: 'ho_ve', name: 'Hộ vệ Vạn Lợi', sprite: 'ho_ve', isEnemy: true },
    boss: { id: 'do_mau', name: 'Đỗ Mậu', sprite: 'do_mau', isEnemy: true },
    support: { id: 'companion_08', name: 'Mai Tước', sprite: 'companion_08', isEnemy: false },
    minion: { id: 'ho_ve', name: 'Hộ vệ Vạn Lợi', sprite: 'ho_ve', isEnemy: true },
    propName: 'Hòm Chứng Cứ Kho Đông',
  },
  region3_dock: {
    story: { id: 'companion_08', name: 'Mai Tước', sprite: 'companion_08', isEnemy: false },
    battle: { id: 'hac_anh', name: 'Sát Thủ Hắc Ảnh', sprite: 'hac_anh', isEnemy: true },
    boss: { id: 'trinh_nghiem', name: 'Trịnh Nghiêm', sprite: 'trinh_nghiem', isEnemy: true },
    support: { id: 'nguoi_lai_do', name: 'Người Lái Đò', sprite: 'nguoi_lai_do', isEnemy: false },
    minion: { id: 'ho_ve', name: 'Hộ vệ Vạn Lợi', sprite: 'ho_ve', isEnemy: true },
    propName: 'Cọc Neo Bến Chương Dương',
  },
  region4: {
    story: { id: 'lien_su', name: 'Liên Sư', sprite: 'lien_su', isEnemy: false },
    battle: { id: 'hac_anh', name: 'Sát thủ Hắc Ảnh', sprite: 'hac_anh', isEnemy: true },
    boss: { id: 'trinh_nghiem', name: 'Trịnh Nghiêm (Mật Khố)', sprite: 'trinh_nghiem', isEnemy: true },
    support: { id: 'kha_van', name: 'Kha Vân', sprite: 'kha_van', isEnemy: false },
    minion: { id: 'son_tac', name: 'Thảo Khấu Bến Sông', sprite: 'son_tac', isEnemy: true },
    propName: 'Bia Bến Sông Hồng',
  },
  region4_haivan: {
    story: { id: 'nguyet_linh', name: 'Nguyệt Linh', sprite: 'nguyet_linh', isEnemy: false },
    battle: { id: 'huyet_sat_linh', name: 'Hộ Pháp Huyết Sát', sprite: 'huyet_sat_linh', isEnemy: true },
    boss: { id: 'huyet_sat_linh', name: 'Hộ Pháp Cổ Trận', sprite: 'huyet_sat_linh', isEnemy: true },
    support: { id: 'companion_08', name: 'Mai Tước', sprite: 'companion_08', isEnemy: false },
    minion: { id: 'hac_anh', name: 'Mật Thám Huyết Nguyệt', sprite: 'hac_anh', isEnemy: true },
    propName: 'Bệ Đá Cổ Trận Hải Vân',
  },
  region4_bacgiang: {
    story: { id: 'kha_van', name: 'Kha Vân', sprite: 'kha_van', isEnemy: false },
    battle: { id: 'ho_ve', name: 'Lính Cổng Kiểm Soát', sprite: 'ho_ve', isEnemy: true },
    boss: { id: 'trinh_nghiem', name: 'Trịnh Nghiêm', sprite: 'trinh_nghiem', isEnemy: true },
    support: { id: 'companion_01', name: 'Lôi Nam', sprite: 'companion_01', isEnemy: false },
    minion: { id: 'ho_ve', name: 'Hộ Vệ Cổ Thành', sprite: 'ho_ve', isEnemy: true },
    propName: 'Bến Đò Bắc Giang',
  },
  region5: {
    story: { id: 'thiet_giap_linh', name: 'Quân Thiết Giáp', sprite: 'thiet_giap_linh', isEnemy: false },
    battle: { id: 'thiet_ky', name: 'Thiết Kỵ Bắc Triều', sprite: 'thiet_ky', isEnemy: true },
    boss: { id: 'cao_le', name: 'Tướng Cao Lệ', sprite: 'cao_le', isEnemy: true },
    support: { id: 'son_quan', name: 'Sơn Quân', sprite: 'son_quan', isEnemy: false },
    minion: { id: 'thiet_ky', name: 'Thiết Kỵ Bắc Triều', sprite: 'thiet_ky', isEnemy: true },
    propName: 'Trạm Gió Biên Ải',
  },
  region5_refuge: {
    story: { id: 'companion_55', name: 'Thanh Tâm', sprite: 'companion_55', isEnemy: false },
    battle: { id: 'thiet_ky', name: 'Trinh Sát Bắc Triều', sprite: 'thiet_ky', isEnemy: true },
    boss: { id: 'cao_le', name: 'Tướng Đột Kích', sprite: 'cao_le', isEnemy: true },
    support: { id: 'companion_08', name: 'Mai Tước', sprite: 'companion_08', isEnemy: false },
    minion: { id: 'thiet_ky', name: 'Kỵ Binh Địch', sprite: 'thiet_ky', isEnemy: true },
    propName: 'Lều Cứu Trợ Trại Tị Nạn',
  },
  region5_supply: {
    story: { id: 'companion_01', name: 'Lôi Nam', sprite: 'companion_01', isEnemy: false },
    battle: { id: 'thiet_ky', name: 'Đội Áp Tải Cao Lệ', sprite: 'thiet_ky', isEnemy: true },
    boss: { id: 'cao_le', name: 'Viên Đô Úy Giữ Đèo', sprite: 'cao_le', isEnemy: true },
    support: { id: 'companion_10', name: 'Bách Bộ', sprite: 'companion_10', isEnemy: false },
    minion: { id: 'thiet_ky', name: 'Thiết Kỵ Bắc Triều', sprite: 'thiet_ky', isEnemy: true },
    propName: 'Xe Lương Tuyến Tiếp Tế',
  },
  region6: {
    story: { id: 'thiet_giap_linh', name: 'Quân Thiết Giáp', sprite: 'thiet_giap_linh', isEnemy: false },
    battle: { id: 'huyet_sat_linh', name: 'Đệ tử Huyết Sát', sprite: 'huyet_sat_linh', isEnemy: true },
    boss: { id: 'huyet_sat_ton_gia', name: 'Huyết Sát Tôn Giả', sprite: 'huyet_sat_ton_gia', isEnemy: true },
    support: { id: 'dao_tinh', name: 'Đạo Tĩnh', sprite: 'dao_tinh', isEnemy: false },
    minion: { id: 'huyet_sat_linh', name: 'Đệ tử Huyết Sát', sprite: 'huyet_sat_linh', isEnemy: true },
    propName: 'Cờ Hiệu Chi Lăng',
  },
  region6_command: {
    story: { id: 'companion_07', name: 'Ngô Sách', sprite: 'companion_07', isEnemy: false },
    battle: { id: 'thiet_ky', name: 'Tiền Quân Bắc Triều', sprite: 'thiet_ky', isEnemy: true },
    boss: { id: 'cao_le', name: 'Tướng Cao Lệ', sprite: 'cao_le', isEnemy: true },
    support: { id: 'companion_01', name: 'Lôi Nam', sprite: 'companion_01', isEnemy: false },
    minion: { id: 'thiet_ky', name: 'Thiết Kỵ Bắc Triều', sprite: 'thiet_ky', isEnemy: true },
    propName: 'Sa Bàn Đại Doanh Chi Lăng',
  },
  region7: {
    story: { id: 'huyen_co_tu', name: 'Huyền Cơ Tử', sprite: 'huyen_co_tu', isEnemy: false },
    battle: { id: 'huyet_sat_linh', name: 'Hộ pháp Huyết Nguyệt', sprite: 'huyet_sat_linh', isEnemy: true },
    boss: { id: 'huyet_sat_ton_gia', name: 'Huyết Sát Tôn Giả', sprite: 'huyet_sat_ton_gia', isEnemy: true },
    support: { id: 'kha_van', name: 'Kha Vân', sprite: 'kha_van', isEnemy: false },
    minion: { id: 'hac_anh', name: 'Hắc Ảnh Tinh Nhuệ', sprite: 'hac_anh', isEnemy: true },
    propName: 'Bản Đồ Thiên Văn',
  },
  region7_dawn: {
    story: { id: 'son_quan', name: 'Sơn Quân', sprite: 'son_quan', isEnemy: false },
    battle: { id: 'companion_01', name: 'Lôi Nam (Giao Hữu)', sprite: 'companion_01', isEnemy: true },
    boss: { id: 'son_quan', name: 'Ngũ Đại Huyền Thoại', sprite: 'son_quan', isEnemy: true },
    support: { id: 'kha_van', name: 'Kha Vân', sprite: 'kha_van', isEnemy: false },
    minion: { id: 'ngu_vien', name: 'Cao Thủ Giang Hồ', sprite: 'ngu_vien', isEnemy: true },
    propName: 'Đài Luận Võ Bình Minh',
  },
  region3_prison: {
    story: { id: 'companion_08', name: 'Mai Tước', sprite: 'companion_08', isEnemy: false },
    battle: { id: 'hac_anh', name: 'Cai Ngục Hắc Ảnh', sprite: 'hac_anh', isEnemy: true },
    boss: { id: 'hac_anh', name: 'Ám Sứ Đại Lao', sprite: 'hac_anh', isEnemy: true },
    support: { id: 'companion_01', name: 'Lôi Nam', sprite: 'companion_01', isEnemy: false },
    minion: { id: 'hac_anh', name: 'Ngục Tốt Hắc Ảnh', sprite: 'hac_anh', isEnemy: true },
    propName: 'Song Sắt Đại Lao Kinh Thành',
  },
  bamboo: {
    story: { id: 'huyen_co_tu', name: 'Huyền Cơ Tử', sprite: 'huyen_co_tu', isEnemy: false },
    battle: { id: 'hac_anh', name: 'Ám Thám Rừng Trúc', sprite: 'hac_anh', isEnemy: true },
    boss: { id: 'hac_anh', name: 'Sát Thủ Hắc Ảnh', sprite: 'hac_anh', isEnemy: true },
    support: { id: 'kha_van', name: 'Kha Vân', sprite: 'kha_van', isEnemy: false },
    minion: { id: 'hac_anh', name: 'Ám Thám Hắc Ảnh', sprite: 'hac_anh', isEnemy: true },
    propName: 'Lối Mòn Rừng Trúc',
  },
  east_pass: {
    story: { id: 'kha_van', name: 'Kha Vân', sprite: 'kha_van', isEnemy: false },
    battle: { id: 'van_loi', name: 'Hộ Vệ Đường Đèo', sprite: 'van_loi', isEnemy: true },
    boss: { id: 'ha_lap', name: 'Hà Lập · Vạn Lợi', sprite: 'ha_lap', isEnemy: true },
    support: { id: 'kha_van', name: 'Kha Vân', sprite: 'kha_van', isEnemy: false },
    minion: { id: 'van_loi', name: 'Đao Thủ Vạn Lợi', sprite: 'van_loi', isEnemy: true },
    propName: 'Cột Mốc Đường Núi Đông',
  },
};

function isBlockedInScene(scene, x, y, pad = 22) {
  const b = scene.bounds;
  if (x < b.minX + pad || x > b.maxX - pad || y < b.minY + pad || y > b.maxY - pad) return true;
  const navOk = isWalkablePoint(scene.id, x, y, Math.min(12, pad), b);
  if (navOk !== null) return !navOk;
  for (const o of scene.obstacles || []) {
    if (x > o.x - pad && x < o.x + o.w + pad && y > o.y - pad && y < o.y + o.h + pad) return true;
  }
  return false;
}

export function findClearSpot(scene, prefX, prefY, pad = 22) {
  if (!isBlockedInScene(scene, prefX, prefY, pad)) return { x: Math.round(prefX), y: Math.round(prefY) };
  for (let r = 24; r <= 280; r += 24) {
    for (let a = 0; a < 16; a++) {
      const ang = (a / 16) * Math.PI * 2;
      const tx = prefX + Math.cos(ang) * r;
      const ty = prefY + Math.sin(ang) * r;
      if (!isBlockedInScene(scene, tx, ty, pad)) return { x: Math.round(tx), y: Math.round(ty) };
    }
  }
  const b = scene.bounds;
  return { x: Math.round((b.minX + b.maxX) * 0.5), y: Math.round((b.minY + b.maxY) * 0.5) };
}

/**
 * Generates a complete, obstacle-safe, SceneDirector-choreographed stage
 * for ANY episode in Chapters 2–28 (all 510 episodes).
 */
const COMPANION_MATCHERS = Object.entries(DAI_VIET_CAST_BY_ID || {})
  .filter(([id, info]) => /^companion_\d+$/.test(id) && info?.name)
  .map(([id, info]) => ({
    id,
    name: info.name,
    sprite: id,
    isEnemy: false,
    lower: String(info.name).toLowerCase(),
  }));

function matchSpeakerEntity(speakerName) {
  const raw = String(speakerName || '').trim();
  if (!raw) return null;
  const low = raw.toLowerCase();
  if (/^(trần phong|bạn|người kể|hệ thống|dẫn chuyện|toàn quân|đám đông)$/i.test(low)) return null;
  // Check exact companion roster FIRST (so Mai Tước -> companion_08, Lôi Nam -> companion_05, Yên Vũ -> companion_03, etc.)
  for (const c of COMPANION_MATCHERS) {
    if (low === c.lower || (c.lower.length >= 4 && low.includes(c.lower))) {
      return { id: c.id, name: c.name, sprite: c.sprite, isEnemy: false };
    }
  }
  for (const m of CHARACTER_MATCHERS) {
    if (m.re.test(raw)) return { ...m, name: raw.length <= 28 ? raw : m.name };
  }
  return null;
}

function extractDialogueCast(ep) {
  const lines = Array.isArray(ep?.lines) ? ep.lines : [];
  const found = [];
  const seen = new Set();
  for (const row of lines) {
    if (!Array.isArray(row) || row.length < 2) continue;
    const [sp, tx] = row;
    const ent = matchSpeakerEntity(sp);
    if (!ent || seen.has(ent.id)) continue;
    seen.add(ent.id);
    const cleanLine = String(tx || '').replace(/\s+/g, ' ').trim();
    const ambient = cleanLine.length > 86 ? `${cleanLine.slice(0, 83)}...` : cleanLine;
    found.push({ ...ent, ambient });
    if (found.length >= 4) break;
  }
  return found;
}

function pickScenePropName(text, defs) {
  if (/sổ sách|mật thư|chứng cứ|tờ trình|hồ sơ|trát/i.test(text)) return 'Án Thư Mật Lệnh';
  if (/lò rèn|rèn|vũ khí|quân khí|đúc/i.test(text)) return 'Lò Rèn Quân Khí';
  if (/bến|thuyền|đò|sông hồng|chương dương/i.test(text)) return 'Bến Thuyền Mật';
  if (/trống|luận võ|tỷ thí|sát hạch|đài/i.test(text)) return 'Bia Đá Tỷ Võ';
  if (/huyết đàn|tế đàn|trăng máu|huyết nguyệt|cổ trận/i.test(text)) return 'Huyết Đàn Cổ Trận';
  if (/cờ|doanh trại|biên ải|chi lăng|đột kích/i.test(text)) return 'Cờ Lệnh Biên Ải';
  if (/mật khố|kho|rương|bạc|vạn lợi/i.test(text)) return 'Hòm Chứng Cứ Vạn Lợi';
  return defs.propName || 'Dấu Vết Nhiệm Vụ';
}

let _lastDirectedStageCtx = null;

export function buildAutoEpisodeStage(ep, scenesMap, prevStageCtx = _lastDirectedStageCtx) {
  // Assistant Director #3: Curated signature stages for key Ch.3–28 story beats
  const curated = buildCuratedStoryBeat(ep, scenesMap, findClearSpot);
  if (curated) {
    const cScene = scenesMap[curated.sceneId] || scenesMap.region2;
    runStudioDirectingPipeline(curated, ep, cScene, findClearSpot, prevStageCtx);
    const cPrim = curated.cast?.[0];
    _lastDirectedStageCtx = cPrim ? { sceneId: curated.sceneId, primaryX: cPrim.x, primaryY: cPrim.y, epId: ep.id } : null;
    return curated;
  }

  const sceneId = resolveEpisodeSceneId(ep);
  const scene = scenesMap[sceneId] || scenesMap.region2;
  const defs = REGION_DEFAULTS[sceneId] || REGION_DEFAULTS.region2;

  const text = `${ep.title || ''} ${ep.location || ''} ${ep.objective || ''} ${ep.bossName || ''} ${ep.speakerHint || ''}`;
  const isBoss = ep.kind === 'boss';
  const isBattle = ep.kind === 'battle' || isBoss;
  const sigCutscene = SIGNATURE_BOSS_CUTSCENES[ep.id] || null;

  // 1) Extract real speakers from ep.lines FIRST (Chapter 1 fidelity for Ch.2–28!)
  const dialogueCast = extractDialogueCast(ep);
  let primary = null;
  if (isBattle) {
    const dlgEnemy = dialogueCast.find((c) => c.isEnemy);
    if (dlgEnemy) primary = { ...dlgEnemy, isEnemy: true };
  } else {
    primary = dialogueCast.find((c) => !c.isEnemy) || dialogueCast[0] || null;
  }
  const epChapter = Number(ep.chapter) || 1;
  if (!primary) {
    for (const m of CHARACTER_MATCHERS) {
      if (m.minChapter && epChapter < m.minChapter) continue;
      if (m.re.test(text)) {
        if (isBattle && !m.isEnemy && !/sơn quân|đạo tĩnh|bạch sơn|liên sư|vân khách|ngũ viện/i.test(m.name)) continue;
        primary = { ...m, isEnemy: isBattle ? true : m.isEnemy };
        break;
      }
    }
  }
  if (!primary) {
    if (isBoss && sceneId === 'region4' && epChapter >= 12) {
      primary = { id: 'huyet_sat_linh', name: 'Hộ Pháp Huyết Sát', sprite: 'huyet_sat_linh', isEnemy: true };
    } else {
      primary = isBoss ? { ...defs.boss } : isBattle ? { ...defs.battle } : { ...defs.story };
    }
  }

  const epNum = Number(ep.episode) || 1;
  const b = scene.bounds;
  const spanX = Math.max(120, b.maxX - b.minX);
  const spanY = Math.max(180, b.maxY - b.minY);

  // Distinct multi-zone landmarks per scene so consecutive episodes ALWAYS move across the map (>= 130px)
  const BESPOKE_ZONES = {
    region3_prison: [
      [275, 625], [475, 595], [355, 765], [165, 865], [445, 985], [270, 965],
    ],
    region3: [
      [445, 295], [265, 515], [565, 615], [210, 865], [495, 815], [335, 1025],
    ],
    region4: [
      [345, 145], [515, 395], [255, 485], [415, 645], [535, 865], [255, 1065],
    ],
    region5: [
      [420, 365], [615, 545], [265, 645], [565, 835], [235, 945], [425, 1065],
    ],
    region6: [
      [375, 345], [495, 545], [245, 585], [465, 865], [255, 1025], [375, 1185],
    ],
  };

  const DEFAULT_NORM_ZONES = [
    [0.24, 0.24],
    [0.74, 0.28],
    [0.22, 0.52],
    [0.76, 0.56],
    [0.48, 0.34],
    [0.30, 0.76],
    [0.70, 0.74],
  ];

  const zoneList = BESPOKE_ZONES[sceneId]
    ? BESPOKE_ZONES[sceneId]
    : DEFAULT_NORM_ZONES.map(([nx, ny]) => [b.minX + spanX * nx, b.minY + spanY * ny]);

  // Coprime stride (3 on 6 or 7 zones, shifted by chapter) guarantees consecutive episodes never repeat the same zone
  const stride = zoneList.length % 3 === 0 ? 2 : 3;
  const mainZoneIdx = sigCutscene ? 0 : (Math.abs(Math.round(epChapter * 2) * 3 + Math.round(epNum) * stride + (epNum === 1 ? 1 : 0)) % zoneList.length);
  const playerZoneIdx = (mainZoneIdx + Math.floor(zoneList.length / 2)) % zoneList.length;

  const [prefNpcX, prefNpcY] = zoneList[mainZoneIdx];
  const [prefPlX, prefPlY] = zoneList[playerZoneIdx];

  const mainPos = findClearSpot(scene, prefNpcX, prefNpcY, 26);
  const playerStart = findClearSpot(scene, prefPlX, prefPlY, 24);
  const triggerPos = findClearSpot(scene, (playerStart.x + mainPos.x) * 0.5, (playerStart.y + mainPos.y) * 0.52, 24);

  const cast = [];
  const props = [];
  let triggerZone = null;
  let ambientTrigger = null;
  let autoCutscene = null;

  const isStealthOrMystery = /hắc ảnh|mật thám|rình rập|lén|ám sát|bóng đen|dấu vết|điều tra|mật thư/i.test(text);
  const isMartialDuel = /tỷ thí|sát hạch|đối luyện|luận võ|võ viện|thi đấu|so chiêu/i.test(text);
  const isSiegeWar = sceneId === 'region5' || sceneId === 'region6' || /đột kích|biên ải|thiết kỵ|công thành|chi lăng|phục kích quân/i.test(text);

  if (sigCutscene) {
    // 6 Signature Climax Boss Episodes (Ch.6, 10, 15, 20, 23, 28):
    // Dramatic arrival triggered as Trần Phong steps onto the battleground!
    const scoutPos = findClearSpot(scene, mainPos.x - 105, mainPos.y + 85, 24);
    cast.push({
      id: defs.support.id,
      name: defs.support.name,
      sprite: defs.support.sprite,
      x: scoutPos.x,
      y: scoutPos.y,
      facingX: 1,
      scale: 0.98,
      isEnemy: false,
      ambient: 'Cẩn thận phía trước — sát khí đang tụ rất mạnh!',
    });
    props.push({
      id: `climax_mark_${ep.id}`,
      name: ep.chapter === 28 ? 'Đài Luận Võ Đỉnh Tây Bắc' : 'Điểm Quyết Chiến BOSS',
      x: triggerPos.x,
      y: triggerPos.y,
      target: true,
      hint: ep.title,
    });
    triggerZone = {
      x: triggerPos.x,
      y: triggerPos.y,
      r: 96,
      cutscene: sigCutscene,
    };
  } else if (isBattle) {
    // All other Ch.2-28 Boss & Battle Episodes:
    // Non-climax Bosses stay hidden (alpha: 0) until triggerZone fires auto_boss_entry!
    const enemyInitAlpha = isBoss ? 0 : 1;
    cast.push({
      id: primary.id,
      name: primary.name,
      sprite: primary.sprite,
      x: mainPos.x,
      y: mainPos.y,
      facingX: mainPos.x >= playerStart.x ? -1 : 1,
      scale: isBoss ? 1.15 : 1.0,
      alpha: enemyInitAlpha,
      isEnemy: true,
      ambient: ep.title || 'Đứng lại!',
    });
    const flankA = findClearSpot(scene, mainPos.x - 88, mainPos.y + 42, 24);
    cast.push({
      id: `${defs.minion.id}_1`,
      name: defs.minion.name,
      sprite: defs.minion.sprite,
      x: flankA.x,
      y: flankA.y,
      facingX: 1,
      scale: 0.96,
      alpha: enemyInitAlpha,
      isEnemy: true,
      ambient: 'Đứng lại! Không qua được ải này đâu!',
    });
    if (isBoss) {
      const flankB = findClearSpot(scene, mainPos.x + 88, mainPos.y + 42, 24);
      cast.push({
        id: `${defs.minion.id}_2`,
        name: defs.minion.name,
        sprite: defs.minion.sprite,
        x: flankB.x,
        y: flankB.y,
        facingX: -1,
        scale: 0.96,
        alpha: enemyInitAlpha,
        isEnemy: true,
        ambient: 'Bảo vệ chủ tướng!',
      });
      props.push({
        id: `boss_mark_${ep.id}`,
        name: 'Điểm Phục Kích BOSS',
        x: triggerPos.x,
        y: triggerPos.y,
        target: true,
        hint: ep.title,
      });
    }
    const battleCutscene = isBoss
      ? 'auto_boss_entry'
      : isMartialDuel
        ? 'assistant_martial_duel'
        : isStealthOrMystery
          ? 'assistant_night_ambush'
          : isSiegeWar
            ? 'assistant_war_front'
            : 'auto_battle_ambush';

    // Stage up to 2 real speaking ally companions from ep.lines on battle stages
    const witnesses = dialogueCast.filter((c) => !c.isEnemy && c.id !== primary.id).slice(0, 2);
    witnesses.forEach((witness, idx) => {
      const ox = idx === 0 ? -86 : 88;
      const oy = idx === 0 ? -45 : -38;
      const wPos = findClearSpot(scene, playerStart.x + ox, playerStart.y + oy, 24);
      cast.push({
        id: witness.id,
        name: witness.name,
        sprite: witness.sprite,
        x: wPos.x,
        y: wPos.y,
        facingX: idx === 0 ? 1 : -1,
        scale: 0.96,
        alpha: 1,
        isEnemy: false,
        ambient: witness.ambient || 'Cẩn thận phía trước — địch đã bày trận sẵn!',
      });
    });

    triggerZone = {
      x: triggerPos.x,
      y: triggerPos.y,
      r: isBoss ? 96 : 86,
      cutscene: battleCutscene,
      autoTargetNpc: primary.id,
    };
  } else {
    // Story Episodes across Ch.2–28: cast real dialogue speakers + themed prop + stealth ambientTrigger
    cast.push({
      id: primary.id,
      name: primary.name,
      sprite: primary.sprite,
      x: mainPos.x,
      y: mainPos.y,
      facingX: mainPos.x >= playerStart.x ? -1 : 1,
      scale: 1.0,
      isEnemy: false,
      ambient: primary.ambient || ep.title || 'Hãy tiến lại gần để tiếp tục chính truyện.',
    });

    // Add up to 2 real co-speakers from ep.lines (fallback to region support if none)
    const coSpeakers = dialogueCast.filter((c) => c.id !== primary.id).slice(0, 2);
    if (coSpeakers.length === 0 && defs.support.id !== primary.id) {
      coSpeakers.push({ ...defs.support, ambient: `${scene.label} đang có biến động, ta cần bàn gấp.` });
    }
    coSpeakers.forEach((ally, idx) => {
      const offsetX = idx === 0 ? -105 : 108;
      const offsetY = idx === 0 ? 58 : 42;
      const allyPos = findClearSpot(scene, mainPos.x + offsetX, mainPos.y + offsetY, 24);
      cast.push({
        id: ally.id,
        name: ally.name,
        sprite: ally.sprite,
        x: allyPos.x,
        y: allyPos.y,
        facingX: allyPos.x <= mainPos.x ? 1 : -1,
        scale: 0.96,
        isEnemy: false,
        ambient: ally.ambient || `${ep.title || scene.label}.`,
      });
    });

    // Context-matched interactive stage prop (like Ch.1's Bếp Củi / Quầy Trà / Bia Đá)
    const propPos = findClearSpot(scene, mainPos.x + 88, mainPos.y - 36, 22);
    props.push({
      id: `prop_${ep.id}`,
      name: pickScenePropName(text, defs),
      x: propPos.x,
      y: propPos.y,
      target: false,
      hint: ep.title,
    });

    // Ch.1 D01H13-style shadowy spy vanish on stealth/espionage story episodes (skip peaceful Ch.24–25 epilogue)
    const isPeacefulEpilogue = epChapter >= 24 && epChapter <= 25;
    if (isStealthOrMystery && !isPeacefulEpilogue) {
      const spyPos = findClearSpot(scene, mainPos.x + 120, mainPos.y - 75, 22);
      cast.push({
        id: 'shadow_peek',
        name: 'Bóng Đen Lảng Vảng',
        sprite: 'hac_anh',
        x: spyPos.x,
        y: spyPos.y,
        facingX: -1,
        scale: 0.92,
        isEnemy: true,
        interactable: false,
        ambient: '...',
      });
      ambientTrigger = { x: spyPos.x, y: spyPos.y, r: 210, type: 'shadow_vanish' };
    }

    // Chapter Openers (Hồi 1), Climactic Beats & Stealth Investigation get automatic cinematic camera entry
    if (epNum === 1 && ep.chapter >= 2) {
      autoCutscene = 'auto_chapter_open';
    } else if (CLIMAX_STORY_EP_IDS.has(ep.id) || epNum === 20) {
      autoCutscene = 'auto_story_climax';
    } else if (isStealthOrMystery && !isPeacefulEpilogue) {
      autoCutscene = 'auto_stealth_clue';
    }
  }

  const openingText = `${ep.title || ''} ${ep.location || ''} ${(ep.lines || []).slice(0, 2).map((r) => (Array.isArray(r) ? r[1] : (r?.text || ''))).join(' ')}`;
  const explicitDay = /\b(sáng sớm|bình minh|nắng sớm|giữa trưa|buổi trưa|buổi sáng|trời hửng sáng|nắng rực rỡ|sáng hôm sau)\b/i.test(openingText);
  const explicitNight = /\b(nửa đêm|đêm khuya|đêm hôm đó|canh ba|canh tư|đêm tối|trăng khuya|dưới ánh trăng|ánh trăng mờ|ánh trăng thanh|bóng đêm|đêm mưa|giữa đêm|bữa cơm tối|đêm hội)\b/i.test(openingText);
  const explicitStorm = /\b(mưa bão|giông bão|mưa giông|bão tố|sấm sét|mưa xối xả|mưa như trút|trời nổi gió bão|bão tuyết)\b/i.test(openingText);

  let isNight = sceneId === 'region7'
    || ep.id === 'D10H19'
    || Boolean(ep.isNight)
    || /đêm|khuya|trăng|huyết nguyệt|mật khố|lén|nửa đêm/i.test(text);
  if (explicitDay && !explicitNight) isNight = false;
  else if (explicitNight && !explicitDay) isNight = true;

  const isStorm = !explicitDay && !isNight && explicitStorm;
  const isDusk = !isNight && !isStorm && !explicitDay && (
    ep.id === 'D20H19'
    || sceneId === 'region6'
    || /hoàng hôn|chiều tà|chập tối|ráng chiều|khói lửa/i.test(text)
  );

  const stage = {
    sceneId,
    lighting: isNight ? 'night' : isStorm ? 'storm' : isDusk ? 'dusk' : 'day',
    trackerHint: sigCutscene
      ? `CAO TRÀO CH.${ep.chapter}: Tiến vào ${ep.title}`
      : isBoss
        ? `BOSS: Tiến tới đối đầu ${primary.name}`
        : isBattle
          ? `CHIẾN ĐẤU: Tiến lại gần ${primary.name} để khai chiến`
          : `Gặp ${primary.name} để tiếp tục Hồi ${epNum}`,
    playerStart,
    targetNpc: sigCutscene ? null : primary.id,
    cast,
    props,
    triggerZone,
    ambientTrigger,
    autoCutscene,
    epMeta: {
      id: ep.id,
      chapter: ep.chapter,
      episode: epNum,
      title: ep.title,
      kind: ep.kind,
      sceneId,
      primary,
      defs,
      mainPos,
      playerStart,
      triggerPos,
    },
  };
  // Assistant Director #1: Crime scenes, fallen victims, blood-seal/fire clues & guard raids
  applyInvestigationStaging(stage, ep, scene, findClearSpot);
  // Assistant Director #5: Hostage rescues, ancient rituals, war councils & arson scenes across Ch.3–28
  applyWarfrontAndCouncilStaging(stage, ep, scene, findClearSpot);
  // 3-Tier Studio Directing Hierarchy: Episode Assistant -> Chapter Director -> Trilogy Chief Director (auto-fix)
  runStudioDirectingPipeline(stage, ep, scene, findClearSpot, prevStageCtx);
  const finalPrimary = stage.cast?.[0];
  _lastDirectedStageCtx = finalPrimary
    ? { sceneId: stage.sceneId, primaryX: finalPrimary.x, primaryY: finalPrimary.y, epId: ep.id }
    : null;
  return stage;
}

/**
 * v2.44.0 — Story-Driven Overworld Followers Only (Trần Phong độc hành mặc định).
 * NEVER uses save.battleSquad; only canon story companions travelling with Trần Phong
 * in the active chapter/episode (Kha Vân, Thanh Lan, Mộc An, Mai Tước, Lôi Nam) walk beside him.
 */
export function resolveStoryOverworldFollowers(ep, save) {
  const epId = ep?.id || '';
  const ch = Number(ep?.chapter || save?.chapter || 1);
  const m = epId.match(/H(\d{1,2})/i);
  const epNum = m ? Number(m[1]) : 1;

  // Explicit solo beats: Ch.1 Ep.1-2 (before meeting Kha Vân) & Ch.16 Ep.1-10 (grief arc)
  if (ch === 1 && epNum <= 2) return [];
  if (ch === 16 && epNum <= 10) return [];

  const list = [];
  const add = (id) => { if (id && !list.includes(id)) list.push(id); };

  if (ch <= 2) {
    add('kha_van');
  } else if (ch === 3) {
    add('kha_van');
    add('companion_03'); // Thanh Lan
  } else if (ch === 4) {
    add('companion_03'); // Thanh Lan
    if (epNum >= 15) add('companion_23'); // Mộc An
    else add('kha_van');
  } else if (ch === 5) {
    if (epNum <= 1) {
      // Vừa vào cửa thành Thăng Long — Trần Phong đi một mình gặp Vệ Thanh
      return [];
    } else if (epNum <= 9) {
      add('companion_23'); // Mộc An
    } else if (epNum <= 15) {
      add('companion_08'); // Mai Tước (từ Mật Các Kho Đông & Phòng Giam D05H13)
    } else {
      add('companion_08'); // Mai Tước
      add('kha_van');      // Kha Vân bảo lãnh
    }
  } else if (ch === 6) {
    add('companion_08'); // Mai Tước
    add('kha_van');
  } else if (ch === 7) {
    add('companion_08'); // Mai Tước
    if (epNum >= 20) add('companion_01'); // Lôi Nam gia nhập cuối Ch.7
  } else if (ch <= 15) {
    // Bộ ba nhân vật chính: Mai Tước + Lôi Nam
    add('companion_08');
    add('companion_01');
  } else if (ch <= 24) {
    // Thiết Giáp Quân & Chiến dịch Biên Ải: Bộ ba + Kha Vân
    add('companion_08');
    add('companion_01');
    add('kha_van');
  } else {
    // Hậu truyện Ch.25-28: Bộ ba đồng hành
    add('companion_08');
    add('companion_01');
  }

  // Also include story companion if they actively speak in this exact episode
  const speakers = (ep?.lines || ep?.dialogue || [])
    .map((d) => String(Array.isArray(d) ? d[0] : (d?.speaker || '')).toLowerCase())
    .join(' ');
  if (ch >= 3 && /thanh lan/.test(speakers)) add('companion_03');
  if (ch >= 4 && /mộc an/.test(speakers)) add('companion_23');
  if (ch >= 1 && epNum >= 3 && /kha vân/.test(speakers)) add('kha_van');

  return list.slice(0, 4);
}
