const asset = (path) =>
  new URL('../../assets/images/' + path, import.meta.url).href;
export function sceneFor(quest = {}) {
  if(quest.canon==='dai-viet'){
    if(quest.scene==='modern')return asset('chapters7/'+(quest.chapter===1?'modern_set':'modern_home')+'.webp');
    const ch=Math.min(24,Math.max(1,Math.floor(Number(quest.chapter)||1)));
    return ch>20?asset('arenas/arena_ch'+String(ch).padStart(2,'0')+'.webp'):asset('chapters7/chapter'+String(ch).padStart(2,'0')+'.webp');
  }
  if (quest.location?.includes('Quán Rồng Lửa'))
    return asset('jianghu-village.webp');
  const chapter = quest.chapter ?? 1;
  const scene =
    chapter <= 1
      ? null
      : chapter <= 3
        ? 'willow_ferry'
        : chapter === 4
          ? 'u_minh'
          : chapter === 5
            ? 'binh_dinh'
            : chapter <= 8
              ? 'hoa_lu'
              : 'yen_tu';
  return asset(scene ? 'scenes/' + scene + '.webp' : 'jianghu-village.webp');
}
export function chapterArena(chapter = 1) {
  const ch = Math.min(24, Math.max(1, Math.floor(Number(chapter) || 1)));
  return asset('arenas/arena_ch' + String(ch).padStart(2, '0') + '.webp');
}
export function battleScene(pending, quest, dungeonId) {
  if (pending?.kind === 'main') {
    if (quest?.canon === 'dai-viet') return chapterArena(quest.chapter ?? 1);
    return sceneFor(quest);
  }
  if (pending?.kind === 'chapterBoss') {
    return chapterArena(pending.questId ?? quest?.chapter ?? 1);
  }
  if (pending?.kind === 'arena') return asset('scenes/binh_dinh.webp');
  if (pending?.kind === 'escort') return asset('scenes/willow_ferry.webp');
  if (pending?.kind === 'tower') return asset('scenes/thong_thien_thap.webp');
  if (pending?.kind === 'bounty') return asset('scenes/uy_thac_giang_ho.webp');
  if (pending?.kind === 'dungeon' && dungeonId === 'ky_uc_ngu_vien') return asset('scenes/hoa_lu.webp');
  if (
    pending?.kind === 'dungeon' &&
    ['u_minh', 'hoa_lu', 'yen_tu', 'phong_nha', 'son_doong'].includes(dungeonId)
  )
    return asset('scenes/' + dungeonId + '.webp');
  return asset('jianghu-village.webp');
}
// 6-emotion rendered oil-painting expression roster (480x720 WebP per emotion)
export const EXPRESSION_EMOTIONS = Object.freeze([
  'happy',
  'angry',
  'suspicious',
  'shocked',
  'devastated',
  'determined'
]);
export const EXPRESSION_ROSTER = Object.freeze([
  'hero',
  'companion_08',
  'companion_01',
  'kha_van',
  'huyen_co_tu',
  'nguyet_linh',
  'companion_23',
  'truong_xom',
  'huyet_sat',
  'trinh_nghiem',
  'companion_07',
  'companion_10'
]);
export const EMOTION_META = Object.freeze({
  happy: { label: 'Vui vẻ', tone: 'happy' },
  angry: { label: 'Phẫn nộ', tone: 'angry' },
  suspicious: { label: 'Nghi ngờ', tone: 'suspicious' },
  shocked: { label: 'Hoảng hốt', tone: 'shocked' },
  devastated: { label: 'Suy sụp', tone: 'devastated' },
  determined: { label: 'Kiên định', tone: 'determined' }
});
const EMOTION_PATTERNS = {
  shocked:
    /trời ơi|không thể nào|cái gì|sao lại|chết rồi|nguy rồi|sao có thể|kinh hãi|hoảng|chạy mau|cẩn thận|phục kích|trúng độc|bất ngờ|sững|giật mình|hả\?|không xong|\?!|!\?|khoan đã.*!/i,
  devastated:
    /xin lỗi|lỗi tại|đã muộn|không cứu được|hy sinh|chết hết|tan nát|đau lòng|nước mắt|khóc|mất hết|tuyệt vọng|sụp đổ|hối hận|thất bại|ân hận|vĩnh biệt|không còn kịp|bi thương|thương tâm|gục ngã|đổ máu|ngã xuống|tội lỗi|xấu hổ/i,
  angry:
    /khốn nạn|đồ hèn|bỉ ổi|phản bội|đủ rồi|câm miệng|đừng hòng|giết|chém|xuất chiêu|rút kiếm|tính sổ|trả giá|không tha|láo xược|đồ chó|phẫn nộ|tức chết|xông lên|tử chiến|quyết chiến|đập tan|dám động|đánh đi|ra tay/i,
  suspicious:
    /nghi ngờ|đáng ngờ|có gì đó|tại sao|vì sao|thật không|ai biết|dối trá|giả mạo|mưu đồ|gài bẫy|lừa|đừng tin|cẩn trọng|dè chừng|không đơn giản|kỳ lạ|mập mờ|giấu giếm|ngươi là ai|hắn là ai|liệu có|có thật|phải chăng|khoan đã|chờ chút|nói rõ|bằng chứng|đừng vội tin/i,
  happy:
    /cảm ơn|đa tạ|may quá|tốt quá|tuyệt vời|vui quá|cười|hả hê|mừng quá|thành công|thắng rồi|ổn rồi|nhẹ nhõm|uống rượu|chúc mừng|ha ha|haha|khá lắm|giỏi lắm|hay lắm|yên tâm|bình an|hòa bình|về nhà|tốt rồi|thật may|đáng mừng/i,
  determined:
    /nhất định|phải giữ|đi thôi|lên đường|quyết tâm|xin thề|bảo vệ|giữ vững|không lùi|tiến lên|rõ rồi|tuân lệnh|sẵn sàng|bắt đầu|chỉ còn cách|không bỏ cuộc|dốc sức|đồng lòng/i
};
const LEGACY_EMOTION_MAP = Object.freeze({
  be_na: { happy: 'happy', determined: 'happy', angry: 'worried', suspicious: 'worried', shocked: 'worried', devastated: 'worried' },
  ba_tu: { happy: 'relieved', determined: 'relieved', angry: 'angry', suspicious: 'angry', shocked: 'angry', devastated: 'angry' },
  vu_binh: { happy: 'resolved', determined: 'resolved', angry: 'resolved', suspicious: 'worried', shocked: 'worried', devastated: 'worried' },
  tho_bay: { happy: 'resolved', determined: 'resolved', angry: 'resolved', suspicious: 'ashamed', shocked: 'ashamed', devastated: 'ashamed' },
  cam_tu: { happy: 'resolved', determined: 'resolved', angry: 'resolved', suspicious: 'worried', shocked: 'worried', devastated: 'worried' },
  quan_chu: { happy: 'relieved', determined: 'serious', angry: 'serious', suspicious: 'serious', shocked: 'serious', devastated: 'serious' },
  doc_le: { happy: 'angry', determined: 'angry', angry: 'angry', suspicious: 'angry', shocked: 'defeated', devastated: 'defeated' },
  trinh_nghiem: { happy: 'smirk', determined: 'smirk', angry: 'angry', suspicious: 'smirk', shocked: 'angry', devastated: 'angry' },
  do_mau: { happy: 'resigned', determined: 'worried', angry: 'worried', suspicious: 'worried', shocked: 'worried', devastated: 'resigned' },
  companion_03: { happy: 'relieved', determined: 'relieved', angry: 'worried', suspicious: 'worried', shocked: 'worried', devastated: 'worried' }
});
export function detectDialogueEmotion(line = '', speaker = '', quest = {}) {
  const text = String(line ?? '').trim();
  if (text) {
    for (const emo of ['shocked', 'devastated', 'angry', 'suspicious', 'happy', 'determined']) {
      if (EMOTION_PATTERNS[emo].test(text)) return emo;
    }
    if (text.includes('!')) return quest?.encounter ? 'angry' : 'determined';
    if (text.includes('?')) return 'suspicious';
  }
  const ch = Number(quest?.chapter ?? 1);
  if (quest?.encounter) return 'determined';
  if (ch >= 19) return 'happy';
  if (ch === 14) return 'devastated';
  if (ch <= 2 && String(speaker).includes('Kha Vân')) return 'suspicious';
  return 'determined';
}
export function expressionFor(id, quest = {}, line = '', speaker = '') {
  const normalizedId = id;
  const hasLine = Boolean(String(line ?? '').trim());
  if (EXPRESSION_ROSTER.includes(normalizedId)) {
    if (hasLine) {
      const emo = detectDialogueEmotion(line, speaker, quest);
      return asset(`expressions/${normalizedId}-${emo}.webp`);
    }
    // Preserve legacy chapter-level defaults when called without a dialogue line
    if (normalizedId === 'kha_van' && quest?.chapter) {
      const legacy = quest.canon === 'dai-viet'
        ? (quest.chapter >= 6 ? 'resolved' : 'worried')
        : (quest.chapter === 5 && (quest.episode ?? 1) < 14 ? 'worried' : 'resolved');
      return asset(`expressions/kha_van-${legacy}.webp`);
    }
    if (normalizedId === 'companion_01' && quest?.chapter) {
      const legacy = quest.canon === 'dai-viet'
        ? (quest.chapter === 14 ? 'ashamed' : 'serious')
        : ([2, 3, 12].includes(quest.chapter) ? 'ashamed' : 'serious');
      return asset(`expressions/companion_01-${legacy}.webp`);
    }
    const emo = detectDialogueEmotion('', speaker, quest);
    return asset(`expressions/${normalizedId}-${emo}.webp`);
  }
  if (hasLine && LEGACY_EMOTION_MAP[normalizedId]) {
    const emo = detectDialogueEmotion(line, speaker, quest);
    const mapped = LEGACY_EMOTION_MAP[normalizedId][emo];
    if (mapped) return asset(`expressions/${normalizedId}-${mapped}.webp`);
  }
  if(quest.canon==='dai-viet'){
    const c=quest.chapter,e=quest.episode;
    const emotion=({be_na:c>=19?'happy':'worried',ba_tu:c>=19?'relieved':'angry',vu_binh:c>=12?'resolved':'worried',tho_bay:c>=15?'resolved':'ashamed',kha_van:c>=6?'resolved':'worried',cam_tu:c>=19?'resolved':'worried',quan_chu:c>=19?'relieved':'serious',doc_le:c>=19?'defeated':'angry',trinh_nghiem:c>=12?'angry':'smirk',do_mau:c>=12?'resigned':'worried',companion_01:c===14?'ashamed':'serious'})[normalizedId];
    return emotion?asset(`expressions/${normalizedId}-${emotion}.webp`):null;
  }
  const c = quest.chapter ?? 1,
    e = quest.episode ?? 1;
  let emotion;
  if (normalizedId === 'be_na') emotion = c === 12 ? 'happy' : 'worried';
  if (normalizedId === 'ba_tu') emotion = c === 12 ? 'relieved' : 'angry';
  if (normalizedId === 'trinh_nghiem') emotion = c >= 11 && e >= 6 ? 'angry' : 'smirk';
  if (normalizedId === 'do_mau')
    emotion = c >= 12 || (c === 8 && e >= 15) ? 'resigned' : 'worried';
  if (normalizedId === 'companion_01')
    emotion = [2, 3, 12].includes(c) ? 'ashamed' : 'serious';
  if (normalizedId === 'companion_03')
    emotion = c >= 5 || (c === 4 && e >= 7) ? 'relieved' : 'worried';
  if(normalizedId==='vu_binh')emotion=c<=3&&e<12?'worried':'resolved';
  if(normalizedId==='tho_bay')emotion=c===7&&e<15?'ashamed':'resolved';
  if(normalizedId==='kha_van')emotion=c===5&&e<14?'worried':'resolved';
  if(normalizedId==='cam_tu')emotion=c<10||(c===10&&e<15)?'worried':'resolved';
  if(normalizedId==='quan_chu')emotion=c===1?'serious':c===12?'relieved':undefined;
  if(normalizedId==='doc_le')emotion=c<=4?'angry':'defeated';
  return emotion ? asset('expressions/' + normalizedId + '-' + emotion + '.webp') : null;
}
const CAST_FIGHTERS7=Array.from({length:61},(_,i)=>'companion_'+String(i+1).padStart(2,'0'));
const NPC_FIGHTERS7=['kha_van','quan_chu','be_na','ba_tu','vu_binh','tay_sai','dao_tinh','tho_bay','son_quan','bach_son','van_khach','lien_su','nguoi_danh_xe','nguoi_lai_do','do_mau','trinh_nghiem','nguoi_phu','cam_tu','cao_le','luc_thu'];
// 24-pose (6x4) ultra-fluid battle atlases in assets/images/fighters24/ (Trio: Trần Phong, Mai Tước, Lôi Nam)
export const FIGHTERS_24 = Object.freeze(['companion_01', 'companion_08', 'hero_commander', 'hero_traveler', 'hero_ThieuLam', 'hero_VoDang', 'hero_CaiBang', 'hero_NgaMi', 'hero_DuongMon']);
// 12-pose (4x3) high-fluidity battle atlases in assets/images/fighters8/
export const FIGHTERS_12 = Object.freeze([...CAST_FIGHTERS7,'huyen_co_tu','nguyet_linh','huyet_sat','thiet_dien_quy','hero_commander','trinh_nghiem','cao_le','mech_chariot','mech_ballista','mech_automaton','mech_firecart','troop_spear','troop_saber','troop_archer','troop_medic','troop_raider','troop_duelist','troop_heavy','troop_shadow','boss_examiner','boss_captain','boss_river','boss_marshal','son_quan','doi_truong','doc_le','do_mau','dao_tinh','bach_son','lien_su','van_khach']);
// These older-story identities share the exact portrait used to author the 7.0 atlas.
// Resolve their model only; never change a character's story name or combat kit.
const LEGACY_FIGHTERS = Object.freeze({truong_xom:'dao_tinh',doi_truong:'son_quan',cha_tieu_muoi:'van_khach',ba_cu_giu_kho:'bach_son',thu_lai:'luc_thu',co_gai:'lien_su'});
export const FACTION_FIGHTERS = Object.freeze(['faction_van_loi','faction_hac_anh','faction_huyet_sat','faction_bac_trieu','faction_son_tac','faction_ngu_vien']);
export const FIGHTERS = Object.freeze([...new Set([...CAST_FIGHTERS7,...NPC_FIGHTERS7,...FIGHTERS_12,...FACTION_FIGHTERS,...Object.keys(LEGACY_FIGHTERS),'tho_giay',
  'troop_spear','troop_saber','troop_archer','troop_medic','troop_raider','troop_duelist','troop_heavy','troop_shadow','boss_captain','boss_river','boss_marshal','boss_examiner',
  ...['modern','traveler','ThieuLam','VoDang','CaiBang','NgaMi','DuongMon','grief','commander','peace'].map(id=>'hero_'+id),
  'ThieuLam',
  'VoDang',
  'CaiBang',
  'NgaMi',
  'DuongMon',
  'companion_01',
  'companion_03',
  'trinh_nghiem',
  'ha_lap','tay_sai','kha_van','do_mau','doc_le','quan_chu','companion_02','companion_04','companion_08','nguoi_phu'
])]);
export function fighterGrid(id) {
  const m = LEGACY_FIGHTERS[id] ?? id;
  if (FIGHTERS_24.includes(m) || FIGHTERS_24.includes(id)) return { cols: 6, rows: 4, frames: 24 };
  return FIGHTERS_12.includes(m) || FIGHTERS_12.includes(id) ? { cols: 4, rows: 3, frames: 12 } : { cols: 3, rows: 2, frames: 6 };
}
export function fighterKey(unit) {
  if(unit.team==='enemy'&&!unit.isBoss&&unit.factionId&&(!unit.characterId||unit.characterId==='tay_sai'||unit.characterId.startsWith('troop_'))){
    const fk = 'faction_' + unit.factionId;
    if (FACTION_FIGHTERS.includes(fk)) return fk;
  }
  if(unit.canon==='dai-viet'&&(NPC_FIGHTERS7.includes(unit.storyActorId)||FIGHTERS_12.includes(unit.storyActorId))&&!unit.characterId?.startsWith('boss_')&&!unit.characterId?.startsWith('troop_')&&!unit.characterId?.startsWith('mech_'))return unit.storyActorId;
  const heroFallback = unit.sect && FIGHTERS.includes('hero_' + unit.sect) ? ('hero_' + unit.sect) : 'hero_traveler';
  const id =
    (unit.characterId==='mission_captive'?'nguoi_phu':unit.characterId) ??
    (unit.id === 'hero' || unit.profile ? heroFallback : unit.templateId??unit.id);
  return FIGHTERS.includes(id) ? id : null;
}
export const fighterURL = (id) => {
  const modelId=LEGACY_FIGHTERS[id]??id;
  if (FIGHTERS_24.includes(modelId)) return asset('fighters24/' + modelId + '.webp');
  if (FIGHTERS_12.includes(modelId)) return asset('fighters8/' + modelId + '.webp');
  return asset((CAST_FIGHTERS7.includes(modelId)?'fighters7/':NPC_FIGHTERS7.includes(modelId)||modelId==='tho_giay'?'fighters7/npc_':'fighters/') + modelId + '.webp');
};
// All registered characters now resolve multi-pose atlases (6-pose or 12-pose).
export const fighterUsesPortrait = () => false;
