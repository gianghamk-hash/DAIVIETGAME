/**
 * DAIVIETGAME v2.18.0 — Story Adapter (Wave 2 Full Canonical Sync)
 * 530 Episodes (Ch 1 Bespoke + Ch 2–28 Canonical DaiVietStoryData)
 * Enriched with: BattleStoryScripts (313), BESPOKE_AFTERMATH (34),
 * DaiVietCombatStory (84 approaches + 36 extra combat), EnemyFactionsData (6 factions),
 * and AllCompanionsStoryArcs (136 companion story scenes).
 */
import { CHAPTER_1_EPISODES } from './ch1Data.js';
import { DAI_VIET_QUESTS } from './DaiVietStoryData.js';
import { BATTLE_STORY_SCRIPTS } from './BattleStoryScripts.js';
import { BESPOKE_AFTERMATH } from './BattleAftermathData.js';
import { COMBAT_APPROACHES, EXTRA_COMBAT } from './DaiVietCombatStory.js';
import { resolveEnemyFactionId, getEnemyFaction } from './EnemyFactionsData.js';
import { ALL_COMPANIONS_SCENES } from './AllCompanionsStoryArcs.js';

function normalizeLineEntry(entry) {
  if (Array.isArray(entry)) return [String(entry[0] || 'Người kể'), String(entry[1] || '')];
  if (entry && typeof entry === 'object') return [String(entry.speaker || 'Người kể'), String(entry.text || '')];
  return ['Người kể', String(entry || '')];
}

function tokenizeForDedup(text) {
  return new Set(
    String(text || '')
      .replace(/\([^)]*\)/g, ' ')
      .toLowerCase()
      .replace(/[^a-zà-ỹ0-9\s]/gi, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 2)
  );
}

function isNearDuplicateLine(candidatePair, existingPairs) {
  const [candSpk, candTxt] = candidatePair;
  const candTokens = tokenizeForDedup(candTxt);
  if (candTokens.size < 5) return false;
  const isNarrator = candSpk === 'Người kể';
  const threshold = isNarrator ? 0.56 : 0.45;
  for (const [exSpk, exTxt] of existingPairs) {
    if (exSpk !== candSpk) continue;
    const exTokens = tokenizeForDedup(exTxt);
    if (exTokens.size < 5) continue;
    let overlap = 0;
    for (const w of candTokens) {
      if (exTokens.has(w)) overlap++;
    }
    const ratio = overlap / Math.min(candTokens.size, exTokens.size);
    if (ratio >= threshold) return true;
  }
  return false;
}

function mergeUniqueLines(baseLines, extraLines) {
  const out = [];
  const seen = new Set();
  const push = (entry, checkSemanticDup = false) => {
    const pair = normalizeLineEntry(entry);
    const key = pair[1].trim().toLowerCase().replace(/\s+/g, ' ');
    if (!key || seen.has(key)) return;
    if (checkSemanticDup && isNearDuplicateLine(pair, out)) return;
    seen.add(key);
    out.push(pair);
  };
  (baseLines || []).forEach((e) => push(e, false));
  (extraLines || []).forEach((e) => push(e, true));
  return out;
}

const FACTION_ROSTER = {
  van_loi: {
    sprite: 'van_loi',
    bossSprite: 'ha_lap',
    bossTitle: 'Chưởng Quầy Vạn Lợi',
    front: 'Tuần Đinh Vạn Lợi',
    support: 'Hộ Vệ Thương Hội',
    flank: 'Đao Thủ Vạn Lợi',
  },
  hac_anh: {
    sprite: 'hac_anh',
    bossSprite: 'hac_anh',
    bossTitle: 'Ám Sứ Hắc Ảnh Minh',
    front: 'Sát Thủ Hắc Ảnh',
    support: 'Ám Tiêu Hắc Ảnh',
    flank: 'Ảnh Vệ Mật Tông',
  },
  huyet_sat: {
    sprite: 'huyet_sat_linh',
    bossSprite: 'huyet_sat_ton_gia',
    bossTitle: 'Huyết Sát Tôn Giả',
    front: 'Huyết Sát Cuồng Đồ',
    support: 'Huyết Độc Sứ',
    flank: 'Huyết Vụ Thích Khách',
  },
  bac_trieu: {
    sprite: 'thiet_ky',
    bossSprite: 'cao_le',
    bossTitle: 'Tướng Quân Bắc Triều',
    front: 'Thiết Kỵ Tiền Phong',
    support: 'Cung Thủ Bắc Triều',
    flank: 'Trọng Giáp Kỵ Binh',
  },
  son_tac: {
    sprite: 'son_tac',
    bossSprite: 'son_tac',
    bossTitle: 'Trại Chủ Lục Lâm',
    front: 'Sơn Tặc Bến Sông',
    support: 'Thảo Khấu Phục Kích',
    flank: 'Mã Tặc Đường Đèo',
  },
  ngu_vien: {
    sprite: 'ngu_vien',
    bossSprite: 'ngu_vien',
    bossTitle: 'Giáo Đầu Ngũ Viện',
    front: 'Đệ Tử Đối Luyện',
    support: 'Môn Sinh Võ Viện',
    flank: 'Võ Sinh Hộ Sân',
  },
};

function resolveFactionForQuest(q) {
  try {
    const fid = resolveEnemyFactionId({ chapter: q.chapter, quest: q });
    if (fid && FACTION_ROSTER[fid]) return { fid, faction: getEnemyFaction(fid), roster: FACTION_ROSTER[fid] };
  } catch {}
  const hay = `${q.title || ''} ${q.location || ''} ${q.objectiveText || ''} ${q.chapterTitle || ''}`.toLowerCase();
  let fid = 'van_loi';
  if (hay.includes('cao lệ') || hay.includes('bắc triều') || hay.includes('thiết kỵ') || hay.includes('biên ải')) fid = 'bac_trieu';
  else if (hay.includes('huyết sát') || hay.includes('huyết nguyệt') || hay.includes('tôn giả')) fid = 'huyet_sat';
  else if (hay.includes('hắc ảnh') || hay.includes('ám sát')) fid = 'hac_anh';
  else if (hay.includes('sơn tặc') || hay.includes('thảo khấu') || hay.includes('đèo')) fid = 'son_tac';
  else if (hay.includes('ngũ viện') || hay.includes('võ viện') || hay.includes('tỷ võ') || hay.includes('sát hạch')) fid = 'ngu_vien';
  return { fid, faction: getEnemyFaction(fid), roster: FACTION_ROSTER[fid] };
}

// v2.50.0 + v2.62.0: Canonical named opponents & strict duels (exactEnemies = no generic minion padding, isDuel = 1-wave showdown)
const CANONICAL_BATTLE_OVERRIDES = {
  D02H09: {
    factionId: 'ngu_vien',
    factionName: 'Đệ Tử Kiêu Ngạo Ngũ Viện',
    enemies: (hp, atk, def) => [
      { name: 'Sư Huynh Kiêu Ngạo', sprite: 'ngu_vien', hp: Math.round(hp * 1.0), atk: Math.round(atk * 0.95), def: def + 2, x: 2, y: 1 },
      { name: 'Đệ Tử Gây Sự', sprite: 'ngu_vien', hp: Math.round(hp * 0.82), atk: Math.round(atk * 0.88), def, x: 1, y: 2 },
    ],
  },
  D02H14: {
    factionId: 'van_loi',
    factionName: 'Hộ Vệ Thương Hội Vạn Lợi (Đỗ Mậu)',
    enemies: (hp, atk, def) => [
      { name: 'Đội Trưởng Hộ Vệ Vạn Lợi', sprite: 'van_loi', hp: Math.round(hp * 1.05), atk: Math.round(atk * 0.96), def: def + 3, x: 2, y: 1 },
      { name: 'Hộ Vệ Thương Hội', sprite: 'van_loi', hp: Math.round(hp * 0.82), atk: Math.round(atk * 0.9), def, x: 1, y: 2 },
    ],
  },
  D07H05: {
    factionId: 'ngu_vien',
    factionName: 'Tỷ Kiếm Bến Chương Dương',
    exactEnemies: true,
    isDuel: true,
    enemies: (hp, atk, def) => [
      { name: 'Lôi Nam · Kiếm Khách Bến Chương Dương', sprite: 'companion_01', templateId: 'companion_01', hp: Math.round(hp * 1.45), atk: Math.round(atk * 1.05), def: def + 6, isBoss: true, x: 2, y: 1 },
    ],
  },
  D07H14: {
    factionId: 'huyet_sat',
    factionName: 'Toán Sát Thủ Chiến Thuyền Huyết Sát',
    enemies: (hp, atk, def) => [
      { name: 'Huyết Vụ Thích Khách', sprite: 'huyet_sat_linh', hp: Math.round(hp * 0.98), atk: Math.round(atk * 1.0), def, x: 2, y: 1 },
      { name: 'Huyết Độc Sứ', sprite: 'huyet_sat_linh', hp: Math.round(hp * 0.85), atk: Math.round(atk * 0.95), def: Math.max(18, def - 3), x: 1, y: 2 },
      { name: 'Huyết Sát Cuồng Đồ', sprite: 'huyet_sat_linh', hp: Math.round(hp * 0.9), atk: Math.round(atk * 0.94), def, x: 3, y: 2 },
    ],
  },
  D15H12: {
    factionId: 'huyet_sat',
    factionName: 'Vòng Vây Sương Đỏ Huyết Sát',
    enemies: (hp, atk, def) => [
      { name: 'Huyết Sát Hộ Pháp', sprite: 'huyet_sat_linh', hp: Math.round(hp * 1.1), atk: Math.round(atk * 1.02), def: def + 4, x: 2, y: 1 },
      { name: 'Huyết Độc Sứ', sprite: 'huyet_sat_linh', hp: Math.round(hp * 0.82), atk: Math.round(atk * 0.95), def, x: 1, y: 2 },
      { name: 'Huyết Vụ Thích Khách', sprite: 'huyet_sat_linh', hp: Math.round(hp * 0.85), atk: Math.round(atk * 0.96), def: Math.max(18, def - 3), x: 3, y: 2 },
    ],
  },
  D20H18: {
    factionId: 'huyet_sat',
    factionName: 'Đội Đột Kích Đại Hộ Pháp Huyết Sát',
    enemies: (hp, atk, def) => [
      { name: 'Đại Hộ Pháp Áo Đỏ', sprite: 'huyet_sat_linh', hp: Math.round(hp * 1.2), atk: Math.round(atk * 1.06), def: def + 5, x: 2, y: 1 },
      { name: 'Huyết Vụ Thích Khách', sprite: 'huyet_sat_linh', hp: Math.round(hp * 0.84), atk: Math.round(atk * 0.96), def, x: 1, y: 2 },
      { name: 'Huyết Độc Sứ', sprite: 'huyet_sat_linh', hp: Math.round(hp * 0.8), atk: Math.round(atk * 0.95), def: Math.max(18, def - 3), x: 3, y: 2 },
    ],
  },
  D21H05: {
    factionId: 'huyet_sat',
    factionName: 'Trung Lộ · Phản Công Huyết Sát Tôn Giả',
    enemies: (hp, atk, def) => [
      { name: 'Huyết Sát Tôn Giả', sprite: 'huyet_sat_ton_gia', hp: Math.round(hp * 1.38), atk: Math.round(atk * 1.12), def: def + 6, x: 2, y: 1 },
      { name: 'Huyết Sát Cuồng Đồ', sprite: 'huyet_sat_linh', hp: Math.round(hp * 0.82), atk: Math.round(atk * 0.94), def, x: 1, y: 2 },
      { name: 'Huyết Vụ Thích Khách', sprite: 'huyet_sat_linh', hp: Math.round(hp * 0.8), atk: Math.round(atk * 0.96), def: Math.max(18, def - 3), x: 3, y: 2 },
    ],
  },
  D11H14: {
    factionId: 'hac_anh',
    factionName: 'Hắc Ảnh Minh · Thiết Diện Quỷ',
    enemies: (hp, atk, def) => [
      { name: 'Thiết Diện Quỷ · Trọng Đao Hắc Lôi', sprite: 'thiet_dien_quy', hp: Math.round(hp * 1.45), atk: Math.round(atk * 1.15), def: def + 8, isBoss: true, x: 2, y: 1 },
      { name: 'Sát Thủ Hắc Ảnh', sprite: 'hac_anh', hp: Math.round(hp * 0.65), atk: Math.round(atk * 0.85), def, x: 1, y: 2 },
      { name: 'Ám Tiêu Hắc Ảnh', sprite: 'hac_anh', hp: Math.round(hp * 0.58), atk: Math.round(atk * 0.88), def: Math.max(18, def - 3), x: 3, y: 2 },
    ],
  },
  D12H14: {
    factionId: 'huyet_sat',
    factionName: 'Huyết Sát Giáo · Đàn Huyết Nguyệt',
    enemies: (hp, atk, def) => [
      { name: 'Huyết Sát Tôn Giả', sprite: 'huyet_sat_ton_gia', hp: Math.round(hp * 1.5), atk: Math.round(atk * 1.18), def: def + 8, isBoss: true, x: 2, y: 1 },
      { name: 'Huyết Sát Cuồng Đồ', sprite: 'huyet_sat_linh', hp: Math.round(hp * 0.65), atk: Math.round(atk * 0.85), def, x: 1, y: 2 },
      { name: 'Huyết Độc Sứ', sprite: 'huyet_sat_linh', hp: Math.round(hp * 0.58), atk: Math.round(atk * 0.88), def: Math.max(18, def - 3), x: 3, y: 2 },
    ],
  },
  D17H14: {
    factionId: 'hac_anh',
    factionName: 'Đội Tập Kích Thiết Diện Quỷ',
    enemies: (hp, atk, def) => [
      { name: 'Thiết Diện Quỷ · Trọng Đao Hắc Lôi', sprite: 'thiet_dien_quy', hp: Math.round(hp * 1.45), atk: Math.round(atk * 1.15), def: def + 8, isBoss: true, x: 2, y: 1 },
      { name: 'Sát Thủ Hắc Ảnh', sprite: 'hac_anh', hp: Math.round(hp * 0.65), atk: Math.round(atk * 0.85), def, x: 1, y: 2 },
      { name: 'Ảnh Vệ Mật Tông', sprite: 'hac_anh', hp: Math.round(hp * 0.6), atk: Math.round(atk * 0.88), def: Math.max(18, def - 3), x: 3, y: 2 },
    ],
  },
  D17H19: {
    factionId: 'bac_trieu',
    factionName: 'Tinh Binh Thiết Diện Quỷ',
    enemies: (hp, atk, def) => [
      { name: 'Thiết Diện Quỷ · Trọng Đao Hắc Lôi', sprite: 'thiet_dien_quy', hp: Math.round(hp * 1.55), atk: Math.round(atk * 1.18), def: def + 10, isBoss: true, x: 2, y: 1 },
      { name: 'Thiết Kỵ Tiền Phong', sprite: 'thiet_ky', hp: Math.round(hp * 0.65), atk: Math.round(atk * 0.85), def, x: 1, y: 2 },
      { name: 'Cung Thủ Bắc Triều', sprite: 'thiet_ky', hp: Math.round(hp * 0.58), atk: Math.round(atk * 0.88), def: Math.max(18, def - 3), x: 3, y: 2 },
    ],
  },
  D19H12: {
    factionId: 'huyet_sat',
    factionName: 'Huyết Đàn Tiền Phương',
    enemies: (hp, atk, def) => [
      { name: 'Huyết Sát Tôn Giả', sprite: 'huyet_sat_ton_gia', hp: Math.round(hp * 1.45), atk: Math.round(atk * 1.15), def: def + 8, isBoss: true, x: 2, y: 1 },
      { name: 'Huyết Sát Cuồng Đồ', sprite: 'huyet_sat_linh', hp: Math.round(hp * 0.65), atk: Math.round(atk * 0.85), def, x: 1, y: 2 },
      { name: 'Huyết Độc Sứ', sprite: 'huyet_sat_linh', hp: Math.round(hp * 0.58), atk: Math.round(atk * 0.88), def: Math.max(18, def - 3), x: 3, y: 2 },
    ],
  },
  D21H06: {
    factionId: 'hac_anh',
    factionName: 'Đèo Bắc · Thiết Diện Quỷ',
    enemies: (hp, atk, def) => [
      { name: 'Thiết Diện Quỷ · Triệu Hổ', sprite: 'thiet_dien_quy', hp: Math.round(hp * 1.45), atk: Math.round(atk * 1.15), def: def + 8, isBoss: true, x: 2, y: 1 },
      { name: 'Hắc Y Vệ', sprite: 'hac_anh', hp: Math.round(hp * 0.65), atk: Math.round(atk * 0.85), def, x: 1, y: 2 },
      { name: 'Ám Tiêu Hắc Ảnh', sprite: 'hac_anh', hp: Math.round(hp * 0.58), atk: Math.round(atk * 0.88), def: Math.max(18, def - 3), x: 3, y: 2 },
    ],
  },
  D21H09: {
    factionId: 'bac_trieu',
    factionName: 'Đèo Bắc · Quyết Chiến',
    enemies: (hp, atk, def) => [
      { name: 'Thiết Diện Quỷ · Triệu Hổ', sprite: 'thiet_dien_quy', hp: Math.round(hp * 1.5), atk: Math.round(atk * 1.18), def: def + 9, isBoss: true, x: 2, y: 1 },
      { name: 'Thiết Kỵ Tiền Phong', sprite: 'thiet_ky', hp: Math.round(hp * 0.65), atk: Math.round(atk * 0.85), def, x: 1, y: 2 },
      { name: 'Trọng Giáp Kỵ Binh', sprite: 'thiet_ky', hp: Math.round(hp * 0.62), atk: Math.round(atk * 0.86), def, x: 3, y: 2 },
    ],
  },
  D21H14: {
    factionId: 'huyet_sat',
    factionName: 'Trung Lộ · Huyết Đàn',
    enemies: (hp, atk, def) => [
      { name: 'Huyết Sát Tôn Giả', sprite: 'huyet_sat_ton_gia', hp: Math.round(hp * 1.5), atk: Math.round(atk * 1.18), def: def + 9, isBoss: true, x: 2, y: 1 },
      { name: 'Huyết Sát Cuồng Đồ', sprite: 'huyet_sat_linh', hp: Math.round(hp * 0.65), atk: Math.round(atk * 0.85), def, x: 1, y: 2 },
      { name: 'Huyết Vụ Thích Khách', sprite: 'huyet_sat_linh', hp: Math.round(hp * 0.6), atk: Math.round(atk * 0.88), def: Math.max(18, def - 3), x: 3, y: 2 },
    ],
  },
  D21BH07: {
    factionId: 'ngu_vien',
    factionName: 'Động Bàn Nhược · Huyễn Ảnh Kim Cang',
    exactEnemies: true,
    isDuel: true,
    enemies: (hp, atk, def) => [
      { name: 'Huyễn Ảnh Kim Cang', sprite: 'cao_le', hp: Math.round(hp * 1.55), atk: Math.round(atk * 1.12), def: def + 10, isBoss: true, x: 2, y: 1 },
    ],
  },
  D22H07: {
    factionId: 'hac_anh',
    factionName: 'Vách Đá Chi Lăng · Quyết Đấu',
    exactEnemies: true,
    isDuel: true,
    enemies: (hp, atk, def) => [
      { name: 'Thiết Diện Quỷ · Triệu Hổ', sprite: 'thiet_dien_quy', hp: Math.round(hp * 1.55), atk: Math.round(atk * 1.12), def: def + 9, isBoss: true, x: 2, y: 1 },
    ],
  },
  D22H12: {
    factionId: 'van_loi',
    factionName: 'Hầm Thuốc Súng · Trịnh Nghiêm',
    enemies: (hp, atk, def) => [
      { name: 'Trịnh Nghiêm · Tổng Quản Vạn Lợi', sprite: 'trinh_nghiem', hp: Math.round(hp * 1.5), atk: Math.round(atk * 1.15), def: def + 8, isBoss: true, x: 2, y: 1 },
      { name: 'Tử Sĩ Vạn Lợi', sprite: 'van_loi', hp: Math.round(hp * 0.65), atk: Math.round(atk * 0.86), def, x: 1, y: 2 },
      { name: 'Hộ Vệ Thương Hội', sprite: 'van_loi', hp: Math.round(hp * 0.6), atk: Math.round(atk * 0.88), def: Math.max(18, def - 3), x: 3, y: 2 },
    ],
  },
  D22H13: {
    factionId: 'huyet_sat',
    factionName: 'Chi Lăng · Dứt Điểm Huyết Sát',
    enemies: (hp, atk, def) => [
      { name: 'Huyết Sát Tôn Giả · Tàn Trận', sprite: 'huyet_sat_ton_gia', hp: Math.round(hp * 1.55), atk: Math.round(atk * 1.18), def: def + 9, isBoss: true, x: 2, y: 1 },
      { name: 'Huyết Sát Cuồng Đồ', sprite: 'huyet_sat_linh', hp: Math.round(hp * 0.65), atk: Math.round(atk * 0.86), def, x: 1, y: 2 },
      { name: 'Huyết Độc Sứ', sprite: 'huyet_sat_linh', hp: Math.round(hp * 0.58), atk: Math.round(atk * 0.88), def: Math.max(18, def - 3), x: 3, y: 2 },
    ],
  },
  D22H16: {
    factionId: 'bac_trieu',
    factionName: 'Đỉnh Đài Chi Lăng · Quyết Đấu 1 vs 1',
    exactEnemies: true,
    isDuel: true,
    enemies: (hp, atk, def) => [
      { name: 'Cao Lệ · Kim Cang Bất Hoại', sprite: 'cao_le', hp: Math.round(hp * 1.55), atk: Math.round(atk * 1.05), def: def + 8, isBoss: true, x: 2, y: 1 },
    ],
  },
  D24H14: {
    factionId: 'ngu_vien',
    factionName: 'Sân Tập Ngũ Viện · Giao Hữu Tân Niên',
    exactEnemies: true,
    isDuel: true,
    enemies: (hp, atk, def) => [
      { name: 'Hùng Côn Đại Hiệp', sprite: 'companion_58', templateId: 'companion_58', hp: Math.round(hp * 1.15), atk: Math.round(atk * 0.95), def: def + 5, isBoss: true, x: 1, y: 1 },
      { name: 'Kim Cang Thánh Mẫu', sprite: 'companion_59', templateId: 'companion_59', hp: Math.round(hp * 1.05), atk: Math.round(atk * 0.9), def: def + 5, x: 1, y: 2 },
      { name: 'Bách Bộ', sprite: 'companion_10', templateId: 'companion_10', hp: Math.round(hp * 0.9), atk: Math.round(atk * 0.98), def, x: 3, y: 0 },
      { name: 'Truy Phong', sprite: 'companion_56', templateId: 'companion_56', hp: Math.round(hp * 0.92), atk: Math.round(atk * 0.96), def, x: 3, y: 2 },
    ],
  },
  D06H10: {
    factionId: 'hac_anh',
    factionName: 'Thích Khách Phóng Hỏa Kho Cổ Thư',
    enemies: (hp, atk, def) => [
      { name: 'Thích Khách Phóng Hỏa', sprite: 'hac_anh', hp: Math.round(hp * 1.02), atk: Math.round(atk * 0.96), def: def + 2, x: 2, y: 1 },
      { name: 'Sát Thủ Hắc Ảnh', sprite: 'hac_anh', hp: Math.round(hp * 0.84), atk: Math.round(atk * 0.92), def, x: 1, y: 2 },
    ],
  },
  D10H02: {
    factionId: 'van_loi',
    factionName: 'Côn Đồ Vạn Lợi Quán Bến Lục Đầu',
    enemies: (hp, atk, def) => [
      { name: 'Đầu Mục Áo Nâu Vạn Lợi', sprite: 'van_loi', hp: Math.round(hp * 1.04), atk: Math.round(atk * 0.96), def: def + 2, x: 2, y: 1 },
      { name: 'Đao Thủ Vạn Lợi', sprite: 'van_loi', hp: Math.round(hp * 0.84), atk: Math.round(atk * 0.92), def, x: 1, y: 2 },
      { name: 'Tuần Đinh Vạn Lợi', sprite: 'van_loi', hp: Math.round(hp * 0.8), atk: Math.round(atk * 0.9), def, x: 3, y: 2 },
    ],
  },
  D20H17: {
    factionId: 'bac_trieu',
    factionName: 'Toán Cảm Tử Phá Cầu Gỗ Bắc Triều',
    enemies: (hp, atk, def) => [
      { name: 'Đội Trưởng Phá Cầu Bắc Triều', sprite: 'thiet_ky', hp: Math.round(hp * 1.08), atk: Math.round(atk * 1.02), def: def + 4, x: 2, y: 1 },
      { name: 'Thiết Kỵ Tiền Phong', sprite: 'thiet_ky', hp: Math.round(hp * 0.84), atk: Math.round(atk * 0.95), def, x: 1, y: 2 },
      { name: 'Cung Thủ Bắc Triều', sprite: 'thiet_ky', hp: Math.round(hp * 0.8), atk: Math.round(atk * 0.96), def: Math.max(18, def - 3), x: 3, y: 2 },
    ],
  },
  D12H09: {
    factionId: 'van_loi',
    factionName: 'Lính Đánh Thuê Phá Cầu Vạn Lợi',
    enemies: (hp, atk, def) => [
      { name: 'Đội Trưởng Lính Đánh Thuê', sprite: 'van_loi', hp: Math.round(hp * 1.05), atk: Math.round(atk * 0.98), def: def + 3, x: 2, y: 1 },
      { name: 'Đao Thủ Vạn Lợi', sprite: 'van_loi', hp: Math.round(hp * 0.86), atk: Math.round(atk * 0.94), def, x: 1, y: 2 },
      { name: 'Hộ Vệ Thương Hội', sprite: 'van_loi', hp: Math.round(hp * 0.82), atk: Math.round(atk * 0.9), def, x: 3, y: 2 },
    ],
  },
  D12H19: {
    factionId: 'huyet_sat',
    factionName: 'Chốt Chặn Hộ Pháp Áo Đỏ · Đèo Hải Vân',
    enemies: (hp, atk, def) => [
      { name: 'Hộ Pháp Áo Đỏ Huyết Sát', sprite: 'huyet_sat_linh', hp: Math.round(hp * 1.38), atk: Math.round(atk * 1.12), def: def + 7, isBoss: true, x: 2, y: 1 },
      { name: 'Huyết Vụ Thích Khách', sprite: 'huyet_sat_linh', hp: Math.round(hp * 0.65), atk: Math.round(atk * 0.86), def, x: 1, y: 2 },
      { name: 'Huyết Độc Sứ', sprite: 'huyet_sat_linh', hp: Math.round(hp * 0.58), atk: Math.round(atk * 0.88), def: Math.max(18, def - 3), x: 3, y: 2 },
    ],
  },
  D13H02: {
    factionId: 'hac_anh',
    factionName: 'Sát Thủ Giả Dạng Thương Nhân · Miếu Cổ',
    enemies: (hp, atk, def) => [
      { name: 'Ám Sứ Giả Thương Nhân', sprite: 'hac_anh', hp: Math.round(hp * 1.08), atk: Math.round(atk * 1.0), def: def + 3, x: 2, y: 1 },
      { name: 'Sát Thủ Hắc Ảnh', sprite: 'hac_anh', hp: Math.round(hp * 0.84), atk: Math.round(atk * 0.94), def, x: 1, y: 2 },
      { name: 'Ám Tiêu Hắc Ảnh', sprite: 'hac_anh', hp: Math.round(hp * 0.8), atk: Math.round(atk * 0.96), def: Math.max(18, def - 3), x: 3, y: 2 },
    ],
  },
  D17H16: {
    factionId: 'ngu_vien',
    factionName: 'Đối Luyện Mưa Phùn · Thần Cung Bách Bộ',
    exactEnemies: true,
    isDuel: true,
    enemies: (hp, atk, def) => [
      { name: 'Bách Bộ · Thần Cung Đối Luyện', sprite: 'companion_10', templateId: 'companion_10', hp: Math.round(hp * 1.25), atk: Math.round(atk * 1.0), def: def + 5, isBoss: true, x: 2, y: 1 },
    ],
  },
  D18H18: {
    factionId: 'huyet_sat',
    factionName: 'Đoàn Xe Vật Liệu Huyết Đàn',
    enemies: (hp, atk, def) => [
      { name: 'Hộ Pháp Áp Tải Huyết Đàn', sprite: 'huyet_sat_linh', hp: Math.round(hp * 1.08), atk: Math.round(atk * 1.0), def: def + 4, x: 2, y: 1 },
      { name: 'Huyết Sát Cuồng Đồ', sprite: 'huyet_sat_linh', hp: Math.round(hp * 0.85), atk: Math.round(atk * 0.95), def, x: 1, y: 2 },
      { name: 'Huyết Độc Sứ', sprite: 'huyet_sat_linh', hp: Math.round(hp * 0.8), atk: Math.round(atk * 0.94), def: Math.max(18, def - 3), x: 3, y: 2 },
    ],
  },
  D19H09: {
    factionId: 'bac_trieu',
    factionName: 'Toán Kỵ Binh Truy Kích Rừng Đêm',
    enemies: (hp, atk, def) => [
      { name: 'Thiết Kỵ Truy Kích', sprite: 'thiet_ky', hp: Math.round(hp * 1.05), atk: Math.round(atk * 1.0), def: def + 3, x: 2, y: 1 },
      { name: 'Cung Thủ Bắc Triều', sprite: 'thiet_ky', hp: Math.round(hp * 0.84), atk: Math.round(atk * 0.96), def, x: 1, y: 2 },
      { name: 'Trọng Giáp Kỵ Binh', sprite: 'thiet_ky', hp: Math.round(hp * 0.88), atk: Math.round(atk * 0.94), def: def + 2, x: 3, y: 2 },
    ],
  },
  D20H15: {
    factionId: 'huyet_sat',
    factionName: 'Cuồng Đồ Huyết Sát · Tháp Chỉ Huy',
    enemies: (hp, atk, def) => [
      { name: 'Hộ Pháp Giữ Tháp Huyết Sát', sprite: 'huyet_sat_linh', hp: Math.round(hp * 1.12), atk: Math.round(atk * 1.04), def: def + 4, x: 2, y: 1 },
      { name: 'Huyết Sát Cuồng Đồ', sprite: 'huyet_sat_linh', hp: Math.round(hp * 0.85), atk: Math.round(atk * 0.96), def, x: 1, y: 2 },
      { name: 'Huyết Độc Sứ', sprite: 'huyet_sat_linh', hp: Math.round(hp * 0.8), atk: Math.round(atk * 0.95), def: Math.max(18, def - 3), x: 3, y: 2 },
    ],
  },
  D23H14: {
    factionId: 'bac_trieu',
    factionName: 'Tàn Quân Cuồng Tín · Sườn Núi Tây Bắc',
    enemies: (hp, atk, def) => [
      { name: 'Thủ Lĩnh Tàn Quân Bắc Triều', sprite: 'thiet_ky', hp: Math.round(hp * 1.38), atk: Math.round(atk * 1.1), def: def + 7, isBoss: true, x: 2, y: 1 },
      { name: 'Thiết Kỵ Tiền Phong', sprite: 'thiet_ky', hp: Math.round(hp * 0.68), atk: Math.round(atk * 0.88), def, x: 1, y: 2 },
      { name: 'Cung Thủ Bắc Triều', sprite: 'thiet_ky', hp: Math.round(hp * 0.6), atk: Math.round(atk * 0.9), def: Math.max(18, def - 3), x: 3, y: 2 },
    ],
  },
  D26H08: {
    factionId: 'ngu_vien',
    factionName: 'Đỉnh Hải Vân · Khảo Nghiệm Lõi Cổ Trận',
    enemies: (hp, atk, def) => [
      { name: 'Huyễn Ảnh Cổ Trận Hải Vân', sprite: 'ngu_vien', hp: Math.round(hp * 1.48), atk: Math.round(atk * 1.08), def: def + 8, isBoss: true, x: 2, y: 1 },
      { name: 'Hộ Vệ Cổ Trận', sprite: 'ngu_vien', hp: Math.round(hp * 0.65), atk: Math.round(atk * 0.86), def, x: 1, y: 2 },
      { name: 'Linh Ảnh Cổ Trận', sprite: 'ngu_vien', hp: Math.round(hp * 0.6), atk: Math.round(atk * 0.88), def: Math.max(18, def - 3), x: 3, y: 2 },
    ],
  },
  D28H05: {
    factionId: 'ngu_vien',
    factionName: 'Đài Luận Võ · Hoa Lư & Trúc Lâm',
    exactEnemies: true,
    isDuel: true,
    enemies: (hp, atk, def) => [
      { name: 'Quy Tức Lão Nhân', sprite: 'companion_13', templateId: 'companion_13', hp: Math.round(hp * 1.35), atk: Math.round(atk * 1.02), def: def + 6, isBoss: true, x: 2, y: 1 },
      { name: 'Đệ Tử Đối Luyện', sprite: 'ngu_vien', hp: Math.round(hp * 0.72), atk: Math.round(atk * 0.85), def, x: 1, y: 2 },
      { name: 'Môn Sinh Võ Viện', sprite: 'ngu_vien', hp: Math.round(hp * 0.72), atk: Math.round(atk * 0.85), def, x: 3, y: 2 },
    ],
  },
  D28H08: {
    factionId: 'ngu_vien',
    factionName: 'Thượng Đài · Ngũ Đại Huyền Thoại',
    exactEnemies: true,
    isDuel: true,
    enemies: (hp, atk, def) => [
      { name: 'Vô Cực Kiếm Thần', sprite: 'companion_19', templateId: 'companion_19', hp: Math.round(hp * 1.5), atk: Math.round(atk * 1.05), def: def + 8, isBoss: true, x: 2, y: 1 },
    ],
  },
};

function buildScaledBattlePack(q) {
  const ch = Math.max(2, Number(q.chapter) || 2);
  const lv = Math.max(ch * 2, Number(q.level) || ch * 2);
  const isBoss = Boolean(q.boss || q.kind === 'boss');
  const { fid, faction, roster } = resolveFactionForQuest(q);
  const baseHp = Math.round((130 + lv * 24) * (isBoss ? 1.55 : 1));
  const baseAtk = Math.round((20 + lv * 3.4) * (isBoss ? 1.22 : 1));
  const baseDef = Math.round(24 + lv * 1.6);

  const canonical = q?.id ? CANONICAL_BATTLE_OVERRIDES[q.id] : null;
  if (canonical) {
    return {
      title: `Chương ${ch} · ${q.title}`,
      factionId: canonical.factionId || fid,
      factionName: canonical.factionName || faction?.name || '',
      exactEnemies: Boolean(canonical.exactEnemies),
      isDuel: Boolean(canonical.isDuel),
      enemies: canonical.enemies(baseHp, baseAtk, baseDef),
    };
  }

  const hay = `${q.title || ''} ${q.objectiveText || ''}`.toLowerCase();
  let bossName = roster.bossTitle;
  let bossSprite = roster.bossSprite;
  // Dead-boss canon guards: Cao Lệ (captured D22H16), Trịnh Nghiêm (captured D22H12), Huyết Sát Tôn Giả (slain D22H13) never resurrect in Ch.23+
  if (ch <= 22 && hay.includes('cao lệ')) { bossName = 'Cao Lệ · Bắc Triều Tướng Quân'; bossSprite = 'cao_le'; }
  else if (ch <= 22 && hay.includes('trịnh nghiêm')) { bossName = 'Trịnh Nghiêm · Tổng Quản Vạn Lợi'; bossSprite = 'trinh_nghiem'; }
  else if (ch <= 22 && hay.includes('hà lập')) { bossName = 'Hà Lập · Vạn Lợi Hội'; bossSprite = 'ha_lap'; }
  else if (ch <= 22 && (hay.includes('huyết sát tôn giả') || (ch >= 7 && hay.includes('huyết nguyệt')))) { bossName = 'Huyết Sát Tôn Giả'; bossSprite = 'huyet_sat_ton_gia'; }
  else if (ch >= 23 && bossSprite === 'huyet_sat_ton_gia') { bossName = 'Hộ Pháp Tàn Dư Huyết Sát'; bossSprite = 'huyet_sat_linh'; }
  else if (ch >= 23 && bossSprite === 'cao_le') { bossName = 'Thủ Lĩnh Tàn Quân Bắc Triều'; bossSprite = 'thiet_ky'; }

  const enemies = isBoss
    ? [
        {
          name: bossName,
          sprite: bossSprite,
          hp: baseHp,
          atk: baseAtk,
          def: baseDef + 8,
          isBoss: true,
          x: 2,
          y: 1,
        },
        {
          name: roster.front,
          sprite: roster.sprite,
          hp: Math.round(baseHp * 0.58),
          atk: Math.round(baseAtk * 0.8),
          def: baseDef,
          x: 1,
          y: 2,
        },
        ...(ch >= 8 ? [{
          name: roster.support,
          sprite: roster.sprite,
          hp: Math.round(baseHp * 0.5),
          atk: Math.round(baseAtk * 0.85),
          def: Math.max(18, baseDef - 3),
          x: 3,
          y: 2,
        }] : []),
      ]
    : [
        {
          name: roster.front,
          sprite: roster.sprite,
          hp: baseHp,
          atk: baseAtk,
          def: baseDef,
          x: 1,
          y: 1,
        },
        {
          name: roster.support,
          sprite: roster.sprite,
          hp: Math.round(baseHp * 0.85),
          atk: Math.round(baseAtk * 0.92),
          def: Math.max(18, baseDef - 4),
          x: 2,
          y: 2,
        },
        ...(ch >= 10 ? [{
          name: roster.flank,
          sprite: roster.sprite,
          hp: Math.round(baseHp * 0.78),
          atk: Math.round(baseAtk * 0.95),
          def: Math.max(16, baseDef - 5),
          x: 3,
          y: 0,
        }] : []),
      ];

  return {
    title: `Chương ${ch} · ${q.title}`,
    factionId: fid,
    factionName: faction?.name || '',
    enemies,
  };
}

const GENERIC_AFTERMATH_RE = /Trận giao tranh khép lại\. Nhóm Trần Phong giữ vững thế trận|Trận giao tranh khép lại, đối thủ bị đẩy lùi/;

function enrichEpisodeScripts(ep, isBattle = false) {
  const extraPre = [];
  // Ch.2-24 & Ch.21B already received ALL_COMPANIONS_SCENES via enrichAllCompanions() in DaiVietStoryData.js.
  // Only inject here for Ch.1 (which comes from ch1Data.js) so we NEVER double-append companion cameos!
  if (ep.chapter === 1) {
    const compScene = ALL_COMPANIONS_SCENES[ep.id];
    if (Array.isArray(compScene) && compScene.length) {
      extraPre.push(...compScene);
    }
  }

  const hasBattle = Boolean(isBattle || ep.battlePack || ep.kind === 'battle' || ep.kind === 'boss');
  const atKey = `${ep.chapter}.${ep.episode}`;
  if (hasBattle) {
    // Only inject BATTLE_STORY_SCRIPTS / COMBAT_APPROACHES if DaiVietStoryData.js did NOT already stage them
    // (i.e. Ch.1 or promoted combat episodes not in COMBAT_APPROACHES/EXTRA_COMBAT).
    const alreadyStagedInDaiViet = ep.chapter >= 2 && ep.chapter <= 24 && (Boolean(COMBAT_APPROACHES[atKey]) || Boolean(EXTRA_COMBAT[atKey]));
    if (!alreadyStagedInDaiViet) {
      const bScript = BATTLE_STORY_SCRIPTS[ep.id];
      if (Array.isArray(bScript) && bScript.length) {
        extraPre.push(...bScript);
      }
    }
  }

  const mergedLines = extraPre.length ? mergeUniqueLines(ep.lines, extraPre) : ep.lines;

  let mergedAftermath = ep.aftermath;
  if (hasBattle) {
    const aScript = BESPOKE_AFTERMATH[ep.id];
    if (Array.isArray(aScript) && aScript.length) {
      // Bespoke aftermath ALWAYS replaces generic boilerplate or duplicate aftermath cleanly!
      mergedAftermath = aScript.map(normalizeLineEntry);
    } else if (Array.isArray(mergedAftermath) && mergedAftermath.length) {
      const cleaned = mergedAftermath.filter((row) => !GENERIC_AFTERMATH_RE.test(row?.[1] || ''));
      mergedAftermath = cleaned.length ? cleaned : mergedAftermath;
    }
  }

  return {
    ...ep,
    lines: mergedLines,
    aftermath: mergedAftermath && mergedAftermath.length ? mergedAftermath : null,
  };
}

// Verified active-combat story scenes promoted to real playable battles (v2.47.0 + v2.62.0 + v2.63.0 full 530-episode audit)
export const PROMOTED_COMBAT_EPISODE_IDS = Object.freeze([
  'D02H09', 'D02H14', 'D05H08', 'D06H10', 'D07H14', 'D09H05', 'D10H02', 'D10H18',
  'D13H02', 'D14H16', 'D15H12', 'D16H03', 'D18H03', 'D18H13', 'D18H18',
  'D19H03', 'D19H08', 'D19H16', 'D20H15', 'D20H17', 'D20H18', 'D21H05', 'D21H07',
]);
const PROMOTED_COMBAT_SET = new Set(PROMOTED_COMBAT_EPISODE_IDS);

function adaptCanonicalQuest(q) {
  const ch = Number(q.chapter) || 2;
  const isBattle = Boolean(q.boss || q.battle || q.kind === 'battle' || q.kind === 'boss' || PROMOTED_COMBAT_SET.has(q.id));
  const kind = q.boss || q.kind === 'boss' ? 'boss' : isBattle ? 'battle' : 'story';

  const rawLines = Array.isArray(q.lines) && q.lines.length
    ? q.lines
    : [
        ['Người kể', q.previous || q.chapterSummary || q.objectiveText || `Chương ${ch} · Hồi ${q.episode}: ${q.title}.`],
        ['Trần Phong', q.objectiveText || 'Đi thôi, phía trước còn nhiều chuyện cần làm rõ.'],
      ];

  const cleanLines = rawLines.map(normalizeLineEntry);
  const aftermath = Array.isArray(q.aftermath) && q.aftermath.length
    ? q.aftermath.map(normalizeLineEntry)
    : null;

  const baseEp = {
    id: q.id,
    chapter: ch,
    episode: q.episode || 1,
    chapterTitle: q.chapterTitle || `Chương ${ch}`,
    title: q.title || `Hồi ${q.episode || 1}`,
    location: q.location || 'Đại Việt Giang Hồ',
    objective: q.objectiveText || q.objective || q.location || 'Tiếp tục hành trình chính truyện.',
    objectiveText: q.objectiveText || q.objective || '',
    kind,
    boss: Boolean(q.boss || q.kind === 'boss'),
    level: q.level,
    isNight: /đêm|huyết nguyệt|sấm|ám sát|mật thất|rạng sáng/i.test(`${q.title} ${q.location}`),
    xp: Number(q.xp) || (15 + ch * 6),
    silver: Number(q.silver) || (5 + ch * 3),
    targetNpc: null,
    battlePack: null,
    lines: cleanLines,
    aftermath,
  };

  // Enrich dialogue FIRST so resolveEnemyFactionId sees 100% of BattleStoryScripts & COMBAT_APPROACHES!
  const enriched = enrichEpisodeScripts(baseEp, isBattle);
  if (isBattle) {
    enriched.battlePack = buildScaledBattlePack(enriched);
  }
  return enriched;
}

const ch1 = CHAPTER_1_EPISODES.map((ep) => {
  const isCh1Battle = Boolean(ep.battlePack || ep.kind === 'battle' || ep.kind === 'boss');
  const enriched = enrichEpisodeScripts({
    ...ep,
    chapter: 1,
    chapterTitle: 'Sấm Chớp Tây Bắc',
  }, isCh1Battle);
  if (enriched.battlePack && !enriched.battlePack.factionId) {
    const fid = resolveEnemyFactionId({ chapter: enriched.chapter, quest: enriched });
    enriched.battlePack = { ...enriched.battlePack, factionId: fid, factionName: getEnemyFaction(fid)?.name || '' };
  }
  return enriched;
});

const ch2Plus = DAI_VIET_QUESTS
  .filter((q) => (Number(q.chapter) || 1) >= 2)
  .map((q) => adaptCanonicalQuest(q));

export const ALL_EPISODES = [...ch1, ...ch2Plus];

const chapterMap = new Map();
ALL_EPISODES.forEach((ep, idx) => {
  const key = ep.chapter;
  if (!chapterMap.has(key)) {
    chapterMap.set(key, {
      chapter: key,
      title: ep.chapterTitle || `Chương ${key}`,
      startIndex: idx,
      count: 0,
    });
  }
  chapterMap.get(key).count += 1;
});
export const CHAPTER_INDEX = Array.from(chapterMap.values());
