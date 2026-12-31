import { COMPANIONS } from './CompanionsData.js';
import { DAI_VIET_CAST_BY_ID, applyDaiVietName } from './DaiVietCast.js';
import { MAI_TUOC_PHONG_BANTER_100, TRIO_STORY_BANTER, STORY_COMPANIONS_BANTER } from './MaiTuocPhongBanter100.js';

export const AFFINITY_TIERS = [
  { id: 'so_giao', label: 'Sơ Giao', min: 0, max: 24, color: '#a8a29e' },
  { id: 'dong_dao', label: 'Đồng Đạo', min: 25, max: 54, color: '#60a5fa' },
  { id: 'tri_ky', label: 'Tri Kỷ', min: 55, max: 84, color: '#f59e0b' },
  { id: 'sinh_tu', label: 'Sinh Tử Chi Giao', min: 85, max: 100, color: '#34d399' },
];

export function getPairKey(idA, idB) {
  return idA < idB ? `${idA}__${idB}` : `${idB}__${idA}`;
}

export function getAffinityTier(score) {
  const s = Math.max(0, Math.min(100, Number(score) || 0));
  for (let i = AFFINITY_TIERS.length - 1; i >= 0; i--) {
    if (s >= AFFINITY_TIERS[i].min) return AFFINITY_TIERS[i];
  }
  return AFFINITY_TIERS[0];
}

export function getDefaultPairAffinity(idA, idB) {
  const key = getPairKey(idA, idB);
  if (key === 'hero__kha_van') return 30;
  if (key === 'companion_01__hero' || key === 'companion_23__hero') return 20;
  const pA = getCharacterProfile(idA);
  const pB = getCharacterProfile(idB);
  if (pA.sect && pB.sect && pA.sect === pB.sect && pA.sect !== 'TuDo') return 15;
  return 5;
}

export function getPairAffinity(save, idA, idB) {
  const key = getPairKey(idA, idB);
  const stored = save?.pairAffinity?.[key];
  if (typeof stored === 'number' && Number.isFinite(stored)) {
    return Math.max(0, Math.min(100, Math.round(stored)));
  }
  return getDefaultPairAffinity(idA, idB);
}

export function addPairAffinity(save, idA, idB, delta = 2) {
  if (!save || !idA || !idB || idA === idB) return null;
  if (!save.pairAffinity || typeof save.pairAffinity !== 'object') save.pairAffinity = {};
  const key = getPairKey(idA, idB);
  const prev = getPairAffinity(save, idA, idB);
  const next = Math.max(0, Math.min(100, prev + delta));
  save.pairAffinity[key] = next;
  const prevTier = getAffinityTier(prev);
  const nextTier = getAffinityTier(next);
  return {
    key,
    prev,
    next,
    tier: nextTier,
    leveledUp: nextTier.id !== prevTier.id && next > prev,
  };
}

const ARCHETYPE_BY_ID = {
  hero: 'pragmatic',
  kha_van: 'inspector',
  companion_01: 'protector',
  companion_02: 'sword_scholar',
  companion_03: 'healer',
  companion_04: 'artisan',
  companion_05: 'stoic_monk',
  companion_06: 'trickster',
  companion_07: 'sword_scholar',
  companion_08: 'streetwise',
  companion_09: 'elder',
  companion_10: 'scout',
  companion_11: 'streetwise',
  companion_12: 'sword_scholar',
  companion_13: 'elder',
  companion_14: 'elder',
  companion_15: 'trickster',
  companion_16: 'streetwise',
  companion_17: 'artisan',
  companion_18: 'stoic_monk',
  companion_19: 'sword_scholar',
  companion_20: 'drunkard',
  companion_21: 'trickster',
  companion_22: 'healer',
  companion_23: 'protector',
  companion_24: 'sword_scholar',
  companion_25: 'scout',
  companion_26: 'trickster',
  companion_27: 'protector',
  companion_28: 'trickster',
  companion_29: 'stoic_monk',
  companion_30: 'healer',
  companion_31: 'artisan',
  companion_32: 'sword_scholar',
  companion_33: 'healer',
  companion_34: 'artisan',
  companion_35: 'drunkard',
  companion_36: 'sword_scholar',
  companion_37: 'healer',
  companion_38: 'scout',
  companion_39: 'sword_scholar',
  companion_40: 'stoic_monk',
  companion_41: 'drunkard',
  companion_42: 'artisan',
  companion_43: 'elder',
  companion_44: 'elder',
  companion_45: 'artisan',
  companion_46: 'scout',
  companion_47: 'healer',
  companion_48: 'elder',
  companion_49: 'healer',
  companion_50: 'elder',
  companion_51: 'scout',
  companion_52: 'streetwise',
  companion_53: 'artisan',
  companion_54: 'protector',
  companion_55: 'healer',
  companion_56: 'scout',
  companion_57: 'sword_scholar',
  companion_58: 'protector',
  companion_59: 'elder',
  companion_60: 'elder',
  companion_61: 'artisan',
};

const COMP_BY_ID = new Map(COMPANIONS.map((c) => [c.id, c]));

export function getCharacterProfile(id) {
  if (id === 'hero') {
    return {
      id: 'hero',
      name: 'Trần Phong',
      shortName: 'Trần Phong',
      sect: 'CaiBang',
      role: 'Hero',
      archetype: 'pragmatic',
    };
  }
  if (id === 'kha_van') {
    return {
      id: 'kha_van',
      name: 'Kha Vân',
      shortName: 'Kha Vân',
      sect: 'TuDo',
      role: 'Inspector',
      archetype: 'inspector',
    };
  }
  const comp = COMP_BY_ID.get(id);
  const cast = DAI_VIET_CAST_BY_ID[id];
  const fullName = cast?.name || (comp ? applyDaiVietName(comp.name) : id);
  const words = fullName.split(' ');
  const shortName = words.length <= 2 ? fullName : words.slice(0, 2).join(' ');
  return {
    id,
    name: fullName,
    shortName,
    sect: comp?.sect || 'TuDo',
    role: comp?.role || 'Companion',
    archetype: ARCHETYPE_BY_ID[id] || 'streetwise',
  };
}

// Curated pair banter: each entry has pair [idA, idB], minTier (0..3), and 2-3 turns
// Indices of lines use 'A' (pair[0]) or 'B' (pair[1])
const CURATED_PAIR_BANTER = [
  // Trần Phong & Kha Vân
  {
    id: 'pair_hero_kv_1',
    pair: ['hero', 'kha_van'],
    minTier: 0,
    lines: [
      { who: 'B', text: 'Đi chậm chút, cậu cứ đi như sắp trễ giờ chấm công vậy.' },
      { who: 'A', text: 'Quen nhịp chân rồi. Đứng lâu giữa đường dễ ăn gạch lắm.' },
    ],
  },
  {
    id: 'pair_hero_kv_2',
    pair: ['hero', 'kha_van'],
    minTier: 1,
    lines: [
      { who: 'B', text: 'Cái hộp đồng cậu hay bật tách tách trong túi là ám khí gì thế?' },
      { who: 'A', text: 'Bật lửa cũ của bố tôi. Không đánh chết ai được, nhưng châm bếp thì nhạy.' },
      { who: 'B', text: 'Hèn chi tối qua nhóm lửa nhanh hơn cả đám bếp núc.' },
    ],
  },
  {
    id: 'pair_hero_kv_3',
    pair: ['hero', 'kha_van'],
    minTier: 2,
    lines: [
      { who: 'A', text: 'Bà đi kiểm hội mà bước chân nhẹ thế, chắc hồi trẻ cũng hay lẻn trốn trực.' },
      { who: 'B', text: 'Nói xấu bề trên là bị trừ tiền cơm đấy, Trần Phong.' },
      { who: 'A', text: 'Trừ cơm thì thôi, tôi xin rút lại nửa câu.' },
    ],
  },
  {
    id: 'pair_hero_kv_4',
    pair: ['hero', 'kha_van'],
    minTier: 3,
    lines: [
      { who: 'B', text: 'Lưng cậu bên trái vẫn hay hở nửa nhịp khi xoay trụ.' },
      { who: 'A', text: 'Biết rồi, nhưng có bà đứng chếch sau lưng nên tôi mới dám xoay gọn.' },
      { who: 'B', text: 'Khéo nịnh. Cứ giữ cái đầu lạnh như thế là được.' },
    ],
  },

  // Trần Phong & Lôi Nam
  {
    id: 'pair_hero_loinam_1',
    pair: ['hero', 'companion_01'],
    minTier: 0,
    lines: [
      { who: 'B', text: 'Này, bộ pháp ông lúc nãy lạ hoắc, không giống môn nào quanh đây.' },
      { who: 'A', text: 'Đòn đánh thực dụng thôi, cốt giữ vững trọng tâm khỏi ngã trước đã.' },
    ],
  },
  {
    id: 'pair_hero_loinam_2',
    pair: ['hero', 'companion_01'],
    minTier: 1,
    lines: [
      { who: 'B', text: 'Đi thêm đoạn nữa mà gặp quán bún bò thì dừng nhé, bụng tôi kêu như trống hội rồi.' },
      { who: 'A', text: 'Bụng ông lúc nào chẳng kêu. Thôi lát ghé quán, tôi mời một bát.' },
      { who: 'B', text: 'Nói thế nghe mát ruột hẳn, đi nhanh lên nào!' },
    ],
  },
  {
    id: 'pair_hero_loinam_3',
    pair: ['hero', 'companion_01'],
    minTier: 2,
    lines: [
      { who: 'A', text: 'Lôi Nam, bữa nay đánh gọn hơn rồi đấy, không còn lao đầu vào trước nữa.' },
      { who: 'B', text: 'Học ông cả thôi. Giờ có anh em sau lưng, đâu cần một mình liều mạng.' },
    ],
  },

  // Trần Phong & Thanh Lan
  {
    id: 'pair_hero_thanhlan_1',
    pair: ['hero', 'companion_03'],
    minTier: 0,
    lines: [
      { who: 'B', text: 'Vai anh còn bầm từ trận trước mà đã vác đồ đi băng băng thế à?' },
      { who: 'A', text: 'Xước ngoài da thôi, hồi đóng thế tôi ngã còn nặng hơn nhiều.' },
      { who: 'B', text: 'Lại nói cứng. Tối nay không bôi thuốc thì đừng trách tôi phạt uống thang đắng.' },
    ],
  },
  {
    id: 'pair_hero_thanhlan_2',
    pair: ['hero', 'companion_03'],
    minTier: 2,
    lines: [
      { who: 'A', text: 'Cô cứ nhìn chằm chằm chân tôi thế, tôi đi có bị cà nhắc đâu.' },
      { who: 'B', text: 'Nhịp thở anh hụt nhẹ lúc lên dốc. Nghỉ năm phút không chết ai đâu.' },
    ],
  },

  // Trần Phong & Mai Tước
  {
    id: 'pair_hero_maituoc_1',
    pair: ['hero', 'companion_08'],
    minTier: 0,
    lines: [
      { who: 'B', text: 'Đi qua ngõ lạ mà anh cứ ngó thẳng phía trước, không sợ người ta núp trên mái à?' },
      { who: 'A', text: 'Tôi để ý bóng đổ dưới đất rồi. Có ai động đậy là thấy ngay.' },
    ],
  },
  {
    id: 'pair_hero_maituoc_2',
    pair: ['hero', 'companion_08'],
    minTier: 2,
    lines: [
      { who: 'B', text: 'Lần sau đừng có tự ý đỡ đòn thay người khác như thế.' },
      { who: 'A', text: 'Phản xạ thôi. Mà cô cũng đâu chịu đứng yên nhìn tôi ăn đòn.' },
      { who: 'B', text: '...Cũng biết nói lý đấy.' },
    ],
  },

  // Trần Phong & Mộc An
  {
    id: 'pair_hero_mocan_1',
    pair: ['hero', 'companion_23'],
    minTier: 1,
    lines: [
      { who: 'B', text: 'Phong ơi, cổ tay cậu hết nhức chưa? Hôm qua tập quá tay rồi đấy.' },
      { who: 'A', text: 'Ổn rồi, nẹp chặt một vòng vải là đánh tiếp được.' },
      { who: 'B', text: 'Chứng nào tật nấy, lát tôi chỉnh lại lịch tập cho cậu.' },
    ],
  },

  // Trần Phong & Tửu Tiên Vô Ảnh
  {
    id: 'pair_hero_tuutien_1',
    pair: ['hero', 'companion_20'],
    minTier: 0,
    lines: [
      { who: 'B', text: 'Tiểu tử, đi đường núi mà mặt căng như dây đàn thế, làm ngụm rượu cho giãn gân không?' },
      { who: 'A', text: 'Cháu xin kiếu, uống xong trượt chân xuống suối ai vớt cho.' },
      { who: 'B', text: 'Chà, tuổi trẻ mà kỹ tính hơn cả lão già này.' },
    ],
  },

  // Đại Lực Kim Cang & Thiết Đầu Công
  {
    id: 'pair_kimcang_thietdau_1',
    pair: ['companion_05', 'companion_18'],
    minTier: 0,
    lines: [
      { who: 'B', text: 'Sư huynh, gặp cửa gỗ khóa chặt thì húc bằng vai hay húc bằng đầu gọn hơn?' },
      { who: 'A', text: 'Cửa thường thì mở chốt. Cửa giặc thì sư đệ cứ dùng đầu, ta đỡ phía sau.' },
      { who: 'B', text: 'Thế thì hay quá, đầu đệ ngứa từ sáng đến giờ!' },
    ],
  },

  // Chú Tễu Giữ Cầu & Bàu Rách Gõ Mõ
  {
    id: 'pair_chuteu_baurach_1',
    pair: ['companion_21', 'companion_26'],
    minTier: 0,
    lines: [
      { who: 'A', text: 'Lão Bàu, mõ của lão gõ nhịp thế kia là báo cơm chín hay báo giặc tới vậy?' },
      { who: 'B', text: 'Ba tiếng nhanh là cơm chín, hai tiếng chậm là giặc tới. Nhầm thì... vừa ăn vừa chạy!' },
      { who: 'A', text: 'Chịu lão luôn, đi với lão chẳng bao giờ lo buồn ngủ.' },
    ],
  },

  // Tửu Tiên Vô Ảnh & Sáu Chén Túy Quyền
  {
    id: 'pair_tuutien_sauchen_1',
    pair: ['companion_20', 'companion_35'],
    minTier: 0,
    lines: [
      { who: 'B', text: 'Tiền bối, bầu hồ lô bên hông ngài hôm nay thơm mùi nếp cái quá nhỉ.' },
      { who: 'A', text: 'Mũi thính lắm! Nhưng ta chỉ còn nửa bầu, đánh xong trận này mới chia.' },
      { who: 'B', text: 'Thế thì trận tới tôi đánh nhanh gấp đôi cho kịp giờ rót!' },
    ],
  },

  // Sáu Chén Túy Quyền & Đào Hồng Tửu Hiệp
  {
    id: 'pair_sauchen_daohong_1',
    pair: ['companion_35', 'companion_41'],
    minTier: 0,
    lines: [
      { who: 'B', text: 'Sáu Chén, rượu ở quán tôi ông còn nợ ba vò từ tháng trước đấy nhé.' },
      { who: 'A', text: 'Ấy chà, đồng đội đi chung đường ai lại nhắc chuyện nợ nần giữa thanh thiên bạch nhật!' },
      { who: 'B', text: 'Không nhắc thì ông uống xong lại giả say quên sạch.' },
    ],
  },

  // Đường Thập Nhị & Mận Chua Tung Đá
  {
    id: 'pair_thapnhi_manchua_1',
    pair: ['companion_04', 'companion_28'],
    minTier: 0,
    lines: [
      { who: 'B', text: 'Sư huynh, mấy viên sỏi em nhặt bên suối tròn vo, ném trúng gáy giặc chắc kêu cốp một tiếng.' },
      { who: 'A', text: 'Đừng có thử lên đầu anh em trong đội là được. Giữ kỹ túi sỏi đấy.' },
    ],
  },

  // Đường Thập Nhị & Vân Rổ Đan Bẫy
  {
    id: 'pair_thapnhi_vanro_1',
    pair: ['companion_04', 'companion_34'],
    minTier: 1,
    lines: [
      { who: 'B', text: 'Dây bẫy cháu giăng ở đầu dốc hôm qua có chừa lối dân gánh củi không đấy?' },
      { who: 'A', text: 'Dạ có, cháu buộc thêm dải vải đỏ thấp dưới gốc cây như bà dặn rồi.' },
    ],
  },

  // Thanh Lan & Trúc Yên Y Sư
  {
    id: 'pair_thanhlan_trucyen_1',
    pair: ['companion_03', 'companion_33'],
    minTier: 0,
    lines: [
      { who: 'A', text: 'Sư tỷ, đội mình toàn người thích lao lên trước, túi bông băng sắp cạn rồi.' },
      { who: 'B', text: 'Cứ ghi sổ lại, ai tự ý lao bừa thì tối nay bắt giã thuốc trừ công.' },
    ],
  },

  // Thanh Lan & Sen Non Gánh Thuốc
  {
    id: 'pair_thanhlan_sennon_1',
    pair: ['companion_03', 'companion_22'],
    minTier: 0,
    lines: [
      { who: 'B', text: 'Tỷ ơi, gánh thuốc em nặng quá mà anh nào cũng bảo để em tự gánh cho quen.' },
      { who: 'A', text: 'Đưa bớt sang đây cho tỷ. Lát gặp ai to con nhất đội ta nhờ vác hộ một đoạn.' },
    ],
  },

  // Huyền Đạo Trưởng & Liễu Thanh Kiếm Khách
  {
    id: 'pair_huyendao_lieuthanh_1',
    pair: ['companion_02', 'companion_32'],
    minTier: 0,
    lines: [
      { who: 'B', text: 'Đạo trưởng, bản sao sổ viện đệ cất trong áo vẫn khô ráo nguyên vẹn.' },
      { who: 'A', text: 'Tốt. Kiếm có thể mẻ, nhưng chữ trên sổ đối chiếu tuyệt đối không được nhòe.' },
    ],
  },

  // Huyền Đạo Trưởng & Ngô Sách
  {
    id: 'pair_huyendao_ngosach_1',
    pair: ['companion_02', 'companion_07'],
    minTier: 1,
    lines: [
      { who: 'B', text: 'Mây phía Tây đang dồn thấp, chiều nay dễ có mưa rào.' },
      { who: 'A', text: 'Vậy nhắc cả đội bọc kín thuốc và lương khô trước khi trời đổ hạt.' },
    ],
  },

  // Phi Thiên Đạo Tặc & Hoa Khôi Lầu Xanh
  {
    id: 'pair_phithien_hoakhoi_1',
    pair: ['companion_15', 'companion_16'],
    minTier: 0,
    lines: [
      { who: 'A', text: 'Cô nương đi đường bụi bặm thế này mà vạt áo vẫn phẳng phiu, tài thật đấy.' },
      { who: 'B', text: 'Còn hơn ai kia leo mái ngói xong dính đầy mạng nhện trên vai mà không hay.' },
      { who: 'A', text: 'Ủa đâu? Sao không nhắc sớm!' },
    ],
  },

  // Kha Vân & Lôi Nam
  {
    id: 'pair_kv_loinam_1',
    pair: ['kha_van', 'companion_01'],
    minTier: 0,
    lines: [
      { who: 'A', text: 'Lôi Nam, đi tuần mà cậu cứ vừa đi vừa huýt sáo thế, giặc nghe thấy từ nửa dặm.' },
      { who: 'B', text: 'Cho chúng nó biết ta tới khỏi mất công trốn chứ sao!' },
    ],
  },

  // Kha Vân & Mai Tước
  {
    id: 'pair_kv_maituoc_1',
    pair: ['kha_van', 'companion_08'],
    minTier: 1,
    lines: [
      { who: 'A', text: 'Tuyến đường này cô rành hơn tôi, phía trước có lối tắt nào tránh trạm gác không?' },
      { who: 'B', text: 'Rẽ trái sau gốc đa là ra bờ suối. Nhưng đường hẹp, cả đội đi hàng một thôi.' },
    ],
  },

  // Kha Vân & Đường Thập Nhị
  {
    id: 'pair_kv_thapnhi_1',
    pair: ['kha_van', 'companion_04'],
    minTier: 0,
    lines: [
      { who: 'A', text: 'Đường Thập Nhị, trong ống tay áo cậu lúc nào cũng kêu lạch cạch thế không nặng à?' },
      { who: 'B', text: 'Đồ nghề cả đấy. Thiếu một cây đinh sắt lúc cần mới là nặng lòng.' },
    ],
  },

  // Lôi Nam & Bảy Cò Giữ Bến
  {
    id: 'pair_loinam_bayco_1',
    pair: ['companion_01', 'companion_27'],
    minTier: 0,
    lines: [
      { who: 'A', text: 'Bảy Cò, nhớ dây neo bến cũ không? Giờ đi bộ mãi cũng hơi nhớ mùi nước sông.' },
      { who: 'B', text: 'Đợi xong việc này anh em mình về bến làm nồi cá kho, ăn cho đã!' },
    ],
  },
];

// Archetype & Tier-based dynamic 2-turn banter templates (covers all 63 characters naturally)
// tierIndex: 0 (Sơ Giao), 1 (Đồng Đạo), 2 (Tri Kỷ), 3 (Sinh Tử Chi Giao)
const ARCHETYPE_BANTER = {
  drunkard: [
    {
      minTier: 0,
      lines: [
        { who: 'A', text: 'Đi bộ nãy giờ khô cổ quá, lát tới trạm có quán rượu nào gần đây không?' },
        { who: 'B', text: 'Chưa xong việc đâu, giữ tỉnh táo kẻo lát lại đánh nhầm cột nhà.' },
      ],
    },
    {
      minTier: 1,
      lines: [
        { who: 'A', text: 'Này {B}, mặt nghiêm thế kia là sắp có chuyện hay đói bụng rồi?' },
        { who: 'B', text: 'Cả hai. Mà ông cất bầu rượu đi trước khi cả đội bị mùi nếp làm mất tập trung.' },
      ],
    },
    {
      minTier: 2,
      lines: [
        { who: 'A', text: 'Hôm nào rảnh ta dạy {B} chiêu vừa uống vừa né đòn, bảo đảm hữu dụng.' },
        { who: 'B', text: 'Thôi xin, tôi chỉ cần ông đứng vững khi vào trận là mừng lắm rồi.' },
      ],
    },
  ],
  healer: [
    {
      minTier: 0,
      lines: [
        { who: 'A', text: '{B} đi có thấy mỏi chân không? Cần thì nghỉ một nhịp rồi đi tiếp.' },
        { who: 'B', text: 'Vẫn ổn, cảm ơn đã để tâm. Có người lo thuốc men sau lưng cũng yên tâm hẳn.' },
      ],
    },
    {
      minTier: 1,
      lines: [
        { who: 'A', text: 'Nhắc trước nhé {B}, trận tới mà liều mạng quá đà là tối nay tôi bắt uống thuốc đắng gấp đôi.' },
        { who: 'B', text: 'Nghe còn đáng sợ hơn cả đối thủ phía trước nữa đấy.' },
      ],
    },
    {
      minTier: 2,
      lines: [
        { who: 'A', text: 'Đi với {B} lâu mới thấy, ngoài mặt cứng rắn thế thôi chứ cũng biết giữ sức rồi.' },
        { who: 'B', text: 'Sợ bị mắng chứ gì nữa. Thôi, đi sát nhau cho an toàn.' },
      ],
    },
  ],
  stoic_monk: [
    {
      minTier: 0,
      lines: [
        { who: 'A', text: 'A di đà phật, đường phía trước hơi gồ ghề, {B} bước cẩn thận kẻo trượt chân.' },
        { who: 'B', text: 'Đa tạ nhắc nhở. Đi cạnh người vững chãi như vậy cũng đỡ lo.' },
      ],
    },
    {
      minTier: 1,
      lines: [
        { who: 'B', text: '{A} vác thân cao lớn đi mãi không thấy thở dốc, tập kiểu gì hay thế?' },
        { who: 'A', text: 'Ngày nào cũng gánh nước lên dốc trăm lượt, tự khắc quen thôi.' },
      ],
    },
    {
      minTier: 2,
      lines: [
        { who: 'A', text: 'Lát có biến, {B} cứ lùi nửa bước, hàng đầu để ta chắn cho.' },
        { who: 'B', text: 'Một nửa thôi, nửa còn lại tôi lo bên sườn cho ông.' },
      ],
    },
  ],
  trickster: [
    {
      minTier: 0,
      lines: [
        { who: 'A', text: 'Ê {B}, cá không? Quá ba chục bước nữa kiểu gì cũng có kẻ lấp ló dòm ngó.' },
        { who: 'B', text: 'Cái miệng gở thật đấy, đừng có gọi xui giữa đường.' },
      ],
    },
    {
      minTier: 1,
      lines: [
        { who: 'A', text: 'Đi với {B} vui phết, mỗi tội mặt lúc nào cũng nghiêm như sắp ra công đường.' },
        { who: 'B', text: 'Tại có người bên cạnh cứ cười tủm tỉm nên tôi phải giữ thể diện cho cả đội.' },
      ],
    },
    {
      minTier: 2,
      lines: [
        { who: 'A', text: 'Này, hôm nay ta nghĩ ra một mẹo đánh lạc hướng cực gọn, nghe không?' },
        { who: 'B', text: 'Miễn không làm cháy áo anh em trong đội như lần trước là được.' },
      ],
    },
  ],
  artisan: [
    {
      minTier: 0,
      lines: [
        { who: 'A', text: 'Khớp đai vai của {B} hơi lỏng rồi kìa, lát dừng chân tôi siết lại cho.' },
        { who: 'B', text: 'Mắt tinh thật đấy, tôi còn chưa kịp để ý.' },
      ],
    },
    {
      minTier: 1,
      lines: [
        { who: 'B', text: 'Trong túi đồ nghề của {A} có gì mà nặng trịch thế?' },
        { who: 'A', text: 'Đinh chốt, dây gai, thuốc mồi... thiếu thứ nào lúc cấp bách là khóc tiếng mán.' },
      ],
    },
    {
      minTier: 2,
      lines: [
        { who: 'A', text: 'Đoạn đường này mà giăng hai sợi dây báo động thì chẳng con chuột nào lọt qua nổi.' },
        { who: 'B', text: 'Nhớ đánh dấu chỗ giăng kẻo chính người nhà vấp trước nhé.' },
      ],
    },
  ],
  sword_scholar: [
    {
      minTier: 0,
      lines: [
        { who: 'A', text: 'Gió đổi chiều rồi, {B} để ý bên sườn trái.' },
        { who: 'B', text: 'Rõ. Đi cùng người nhạy bén như vậy đỡ phải đoán mò.' },
      ],
    },
    {
      minTier: 1,
      lines: [
        { who: 'B', text: '{A} lúc nào cũng giữ chuôi kiếm sẵn thế không mỏi tay à?' },
        { who: 'A', text: 'Thói quen thôi. Rút chậm một nhịp là trả giá cả đời.' },
      ],
    },
    {
      minTier: 2,
      lines: [
        { who: 'A', text: 'Nhịp bước của {B} hôm nay ăn khớp với ta lắm, vào trận chắc khỏi cần hô khẩu lệnh.' },
        { who: 'B', text: 'Đi chung mãi rồi, nhìn vai nhúc nhích là đoán ra ý ngay.' },
      ],
    },
  ],
  scout: [
    {
      minTier: 0,
      lines: [
        { who: 'A', text: 'Phía trước có vết bánh xe mới, chắc vừa qua chưa đầy nửa canh giờ.' },
        { who: 'B', text: 'Tốt, vậy ta bám sát thêm chút nữa nhưng đừng để lộ tiếng động.' },
      ],
    },
    {
      minTier: 1,
      lines: [
        { who: 'B', text: '{A} đi nhanh thật, không sợ lạc đội à?' },
        { who: 'A', text: 'Yên tâm, tôi chỉ đi trước nửa tầm mắt, quay lại lúc nào cũng kịp.' },
      ],
    },
  ],
  elder: [
    {
      minTier: 0,
      lines: [
        { who: 'A', text: 'Đường dài mới biết sức ngựa. {B} cứ giữ nhịp thở đều, đừng vội.' },
        { who: 'B', text: 'Vâng, cháu nhớ lời tiền bối dặn.' },
      ],
    },
    {
      minTier: 2,
      lines: [
        { who: 'A', text: 'Già rồi đi với đám trẻ như {B} lại thấy gân cốt dẻo dai ra.' },
        { who: 'B', text: 'Tiền bối bước còn nhanh hơn cả bọn cháu, đâu có già chút nào.' },
      ],
    },
  ],
  pragmatic: [
    {
      minTier: 0,
      lines: [
        { who: 'A', text: '{B} đi sát một chút nhưng giữ khoảng cách vừa đủ xoay trở nhé.' },
        { who: 'B', text: 'Hiểu rồi, không để bị kẹt góc đâu.' },
      ],
    },
    {
      minTier: 1,
      lines: [
        { who: 'A', text: 'Đi cả buổi rồi, lát gặp chỗ râm ta nghỉ uống ngụm nước.' },
        { who: 'B', text: 'Đồng ý hai tay. Đi với cậu được cái không bắt anh em chạy thục mạng.' },
      ],
    },
    {
      minTier: 2,
      lines: [
        { who: 'A', text: 'Có {B} đi cùng tuyến này, tôi đỡ phải ngoái đầu nhìn sau lưng hẳn.' },
        { who: 'B', text: 'Cứ lo phía trước đi, phía sau có tôi trông cho.' },
      ],
    },
    {
      minTier: 3,
      lines: [
        { who: 'A', text: 'Hết vụ này mà còn nguyên vẹn, tôi mời {B} một bữa ra trò.' },
        { who: 'B', text: 'Nói được làm được đấy nhé, tôi nhớ dai lắm.' },
      ],
    },
  ],
};

// Same-sect camaraderie banter
const SECT_BANTER = {
  CaiBang: [
    {
      lines: [
        { who: 'A', text: 'Đồng môn Cái Bang đi với nhau có khác, bước chân cứ gọi là ăn rơ.' },
        { who: 'B', text: 'Gặp quán ăn ven đường là còn ăn rơ hơn nữa ấy chứ!' },
      ],
    },
  ],
  ThieuLam: [
    {
      lines: [
        { who: 'A', text: 'Sư huynh đệ đồng hành, tâm vững thì đường xa cũng hóa gần.' },
        { who: 'B', text: 'Đúng vậy, gặp kẻ cản đường ta cứ bình tĩnh mà hóa giải.' },
      ],
    },
  ],
  VoDang: [
    {
      lines: [
        { who: 'A', text: 'Lấy tĩnh chế động, đi đường cũng là một cách luyện tâm.' },
        { who: 'B', text: 'Đồng ý, nhưng lát tới ngã rẽ nhớ nhắc ta kẻo mải nghĩ lại đi quá lối.' },
      ],
    },
  ],
  NgaMi: [
    {
      lines: [
        { who: 'A', text: 'Túi thảo dược bên cô còn đủ cầm máu không?' },
        { who: 'B', text: 'Đủ dùng cả tuần. Đám võ phu đội mình có bị trầy xước cũng không lo.' },
      ],
    },
  ],
  DuongMon: [
    {
      lines: [
        { who: 'A', text: 'Người Đường Môn đi qua chỗ nào là phải nhớ ngay ba lối thoát chỗ đó.' },
        { who: 'B', text: 'Tôi đếm xong từ lúc mới bước qua cổng rồi.' },
      ],
    },
  ],
};

// Tier-based universal banter fallback (ensures rich variety at every Hữu Hảo level)
const TIER_UNIVERSAL_BANTER = [
  // Tier 0: Sơ Giao
  [
    {
      lines: [
        { who: 'A', text: 'Mới đi chung đội với {B}, có gì chưa quen nhịp cứ nói thẳng nhé.' },
        { who: 'B', text: 'Được, cứ thẳng tính vậy cho dễ phối hợp.' },
      ],
    },
    {
      lines: [
        { who: 'A', text: 'Đường vùng này nhìn yên ắng vậy chứ hay có kẻ rình rập lắm.' },
        { who: 'B', text: 'Cẩn tắc vô áy náy, cứ giữ tầm mắt rộng là ổn.' },
      ],
    },
  ],
  // Tier 1: Đồng Đạo
  [
    {
      lines: [
        { who: 'A', text: 'Đi mấy trận cùng {B} thấy cũng hợp cạ phết.' },
        { who: 'B', text: 'Hợp cạ thì lát chia chiến lợi phẩm nhớ chia đều đấy nhé.' },
      ],
    },
    {
      lines: [
        { who: 'A', text: 'Này {B}, nãy giờ có nghe tiếng gì lạ trong bụi cây không?' },
        { who: 'B', text: 'Chắc tiếng gió... hoặc tiếng bụng ai đó trong đội mình.' },
      ],
    },
  ],
  // Tier 2: Tri Kỷ
  [
    {
      lines: [
        { who: 'A', text: 'Không ngờ đi giang hồ một vòng lại gặp được người hợp ý như {B}.' },
        { who: 'B', text: 'Đừng nói lời sến sớm thế, còn nhiều chặng phía trước lắm.' },
      ],
    },
    {
      lines: [
        { who: 'A', text: 'Trận sau {B} đánh mở đường hay bọc hậu?' },
        { who: 'B', text: 'Tùy ánh mắt của cậu. Nháy một cái là tôi tự biết chỗ đứng.' },
      ],
    },
  ],
  // Tier 3: Sinh Tử Chi Giao
  [
    {
      lines: [
        { who: 'A', text: 'Đi tới nước này rồi, sau lưng có {B} là tôi chẳng ngán trận nào.' },
        { who: 'B', text: 'Nói thế thôi chứ vẫn phải giữ mạng về ăn bữa cơm tử tế đấy.' },
      ],
    },
    {
      lines: [
        { who: 'A', text: 'Có lúc mệt muốn buông, mà nhìn {B} vẫn bước tiếp nên lại có sức.' },
        { who: 'B', text: 'Đồng đội là để kéo nhau dậy lúc đó mà. Đi tiếp thôi.' },
      ],
    },
  ],
];

function fillTemplate(text, profA, profB) {
  return text
    .replace(/\{A\}/g, profA.shortName)
    .replace(/\{B\}/g, profB.shortName);
}

function tierIndexForScore(score) {
  if (score >= 85) return 3;
  if (score >= 55) return 2;
  if (score >= 25) return 1;
  return 0;
}

/**
 * Picks a natural, personality- & affinity-matched 2-3 turn banter exchange
 * between two currently visible party members (including 'hero' and active followers).
 */
export function pickPartyBanter(memberIds, save, recentIds = [], chapterHint = null) {
  const unique = Array.from(new Set(memberIds || [])).filter(Boolean);
  if (unique.length < 2) return null;

  const recentSet = new Set(recentIds || []);
  const pairs = [];
  for (let i = 0; i < unique.length; i++) {
    for (let j = i + 1; j < unique.length; j++) {
      pairs.push([unique[i], unique[j]]);
    }
  }
  // Shuffle pairs so every pair in the squad gets airtime
  for (let i = pairs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
  }

  const inferredCh = Number.isFinite(Number(save?.epIndex))
    ? Math.min(28, Math.max(1, Math.floor(Number(save.epIndex) / 20) + 1))
    : 1;
  const curCh = Math.max(1, Number(chapterHint) || Number(save?.chapter) || inferredCh);

  // 0. Main Trio 3-way story-progressive banter when Trần Phong + Lôi Nam + Mai Tước travel together
  if (unique.includes('hero') && unique.includes('companion_01') && unique.includes('companion_08') && Math.random() < 0.42) {
    const trioMatches = TRIO_STORY_BANTER.filter(
      (b) => Array.isArray(b.trio) && curCh >= (b.minCh || 1) && curCh <= (b.maxCh || 28) && !recentSet.has(b.id)
    );
    if (trioMatches.length) {
      const chosen = trioMatches[Math.floor(Math.random() * trioMatches.length)];
      const pA = getCharacterProfile(chosen.trio[0]);
      const pB = getCharacterProfile(chosen.trio[1]);
      const pC = getCharacterProfile(chosen.trio[2]);
      const score = getPairAffinity(save, pA.id, pC.id);
      return {
        id: chosen.id,
        pairKey: getPairKey(pA.id, pC.id),
        idA: pA.id,
        idB: pC.id,
        tier: getAffinityTier(score),
        lines: chosen.lines.map((ln) => {
          const sp = ln.who === 'A' ? pA : (ln.who === 'B' ? pB : pC);
          return { speakerId: sp.id, speakerName: sp.name, text: fillTemplate(ln.text, pA, pC) };
        }),
      };
    }
  }

  // 0b. 100 chapter-progressive Trần Phong <-> Mai Tước + Trio duo + Story Companions banter
  const STORY_PAIR_POOL = [
    ...MAI_TUOC_PHONG_BANTER_100,
    ...TRIO_STORY_BANTER.filter((b) => Array.isArray(b.pair)),
    ...STORY_COMPANIONS_BANTER,
  ];
  for (const [idA, idB] of pairs) {
    const key = getPairKey(idA, idB);
    const score = getPairAffinity(save, idA, idB);
    const tIdx = tierIndexForScore(score);
    const storyMatches = STORY_PAIR_POOL.filter(
      (b) =>
        getPairKey(b.pair[0], b.pair[1]) === key &&
        curCh >= (b.minCh || 1) &&
        curCh <= (b.maxCh || 28) &&
        (b.minTier || 0) <= tIdx &&
        !recentSet.has(b.id)
    );
    if (storyMatches.length) {
      const chosen = storyMatches[Math.floor(Math.random() * storyMatches.length)];
      const pA = getCharacterProfile(chosen.pair[0]);
      const pB = getCharacterProfile(chosen.pair[1]);
      return {
        id: chosen.id,
        pairKey: key,
        idA: pA.id,
        idB: pB.id,
        tier: getAffinityTier(score),
        lines: chosen.lines.map((ln) => {
          const sp = ln.who === 'A' ? pA : pB;
          return { speakerId: sp.id, speakerName: sp.name, text: fillTemplate(ln.text, pA, pB) };
        }),
      };
    }
  }

  // 1. Prioritize curated pair banter matching current affinity tier
  for (const [idA, idB] of pairs) {
    const key = getPairKey(idA, idB);
    const score = getPairAffinity(save, idA, idB);
    const tIdx = tierIndexForScore(score);
    const matches = CURATED_PAIR_BANTER.filter(
      (b) => getPairKey(b.pair[0], b.pair[1]) === key && b.minTier <= tIdx && !recentSet.has(b.id)
    );
    if (matches.length) {
      // Prefer highest unlocked tier banter slightly more often
      matches.sort((x, y) => y.minTier - x.minTier);
      const chosen = matches[Math.random() < 0.65 ? 0 : Math.floor(Math.random() * matches.length)];
      const pA = getCharacterProfile(chosen.pair[0]);
      const pB = getCharacterProfile(chosen.pair[1]);
      return {
        id: chosen.id,
        pairKey: key,
        idA: pA.id,
        idB: pB.id,
        tier: getAffinityTier(score),
        lines: chosen.lines.map((ln) => {
          const sp = ln.who === 'A' ? pA : pB;
          return {
            speakerId: sp.id,
            speakerName: sp.name,
            text: fillTemplate(ln.text, pA, pB),
          };
        }),
      };
    }
  }

  // 2. Otherwise pick a pair and synthesize from archetype, same-sect, or affinity-tier pools
  const [rawA, rawB] = pairs[0];
  const swap = Math.random() < 0.5;
  const pA = getCharacterProfile(swap ? rawB : rawA);
  const pB = getCharacterProfile(swap ? rawA : rawB);
  const key = getPairKey(pA.id, pB.id);
  const score = getPairAffinity(save, pA.id, pB.id);
  const tIdx = tierIndexForScore(score);

  const candidates = [];
  const archPool = ARCHETYPE_BANTER[pA.archetype] || [];
  archPool.forEach((item, idx) => {
    if (item.minTier <= tIdx) {
      candidates.push({ id: `arch_${pA.archetype}_${idx}_${key}`, lines: item.lines, weight: 3 });
    }
  });
  if (pA.sect && pA.sect === pB.sect && SECT_BANTER[pA.sect]) {
    SECT_BANTER[pA.sect].forEach((item, idx) => {
      candidates.push({ id: `sect_${pA.sect}_${idx}_${key}`, lines: item.lines, weight: 2 });
    });
  }
  const univPool = TIER_UNIVERSAL_BANTER[tIdx] || TIER_UNIVERSAL_BANTER[0];
  univPool.forEach((item, idx) => {
    candidates.push({ id: `tier_${tIdx}_${idx}_${key}`, lines: item.lines, weight: 1 });
  });

  const fresh = candidates.filter((c) => !recentSet.has(c.id));
  const pool = fresh.length ? fresh : candidates;
  const pick = pool[Math.floor(Math.random() * pool.length)];

  return {
    id: pick.id,
    pairKey: key,
    idA: pA.id,
    idB: pB.id,
    tier: getAffinityTier(score),
    lines: pick.lines.map((ln) => {
      const sp = ln.who === 'A' ? pA : pB;
      return {
        speakerId: sp.id,
        speakerName: sp.name,
        text: fillTemplate(ln.text, pA, pB),
      };
    }),
  };
}
