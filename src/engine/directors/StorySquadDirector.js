/**
 * DAIVIETGAME v2.38.0 — StorySquadDirector (Assistant Director #4)
 * Full 28-chapter (530-episode) story-faithful battle squad resolver (strict max 6 units/battle):
 * - Excludes Kha Vân whenever she is separated from Trần Phong by plot across Ch.1–28.
 * - Automatically includes mandatory [CỐT TRUYỆN] allies fighting alongside Phong (using exact
 *   verified DaiVietCast companion_XX IDs) even if not yet recruited or not in save.battleSquad.
 * - Fills remaining slots (up to max 6 units) from the player's gacha/recruited battleSquad.
 */
import { DAI_VIET_CAST_BY_ID } from '../../data/DaiVietCast.js';

export const MAX_BATTLE_SQUAD = 6;

// Chapters where Kha Vân is completely away on separate missions (0 speaking lines in chapter)
const KV_ABSENT_CHAPTERS = new Set([7, 11, 12, 17, 18, 19, 21, 26, 27]);

// Specific episodes where Kha Vân is absent even inside chapters where she appears elsewhere
const KV_ABSENT_EPISODES = new Set([
  'D01H01', 'D01H02',
  'D05H01', 'D05H02', 'D05H03', 'D05H04', 'D05H05',
  'D05H06', 'D05H07', 'D05H08', 'D05H09', 'D05H10',
]);

// Curated mandatory story combat allies per episode (exact verified companion_XX IDs)
const CURATED_STORY_ALLIES = {
  // Ch.3: Ngũ Viện — Thiết Yến & Mộc An đồng hành khảo hạch
  D03H18: ['companion_53', 'companion_23'],
  // Ch.4: Đường núi Tây Bắc — Mộc An
  D04H19: ['companion_23'],
  // Ch.5: Mật Các Kho Đông — Mai Tước (companion_08) kề vai tác chiến cùng Phong
  D05H04: ['companion_08'],
  D05H05: ['companion_08'],
  D05H06: ['companion_08'],
  D05H07: ['companion_08'],
  D05H08: ['companion_08'],
  D05H09: ['companion_08'],
  D05H10: ['companion_08'],
  D05H17: ['companion_08', 'companion_54'], // Mai Tước + Vệ Thanh bảo vệ nhân chứng giữa biển lửa
  // Ch.6: Thăng Long — Mai Tước
  D06H18: ['companion_08'],
  // Ch.7–10: Sông Hồng & Bến Đò — Lôi Nam (companion_01) + Mai Tước (companion_08)
  D07H19: ['companion_01', 'companion_08'],
  D08H18: ['companion_08', 'companion_01'],
  D09H19: ['companion_08', 'companion_01'],
  D10H19: ['companion_08', 'companion_01'],
  // Ch.11–12: Đỉnh Hải Vân — Mai Tước + Lôi Nam + Bách Bộ
  D11H19: ['companion_08', 'companion_01'],
  D12H19: ['companion_08', 'companion_10'],
  // Ch.13–14: Bắc Giang & Thăng Long — Mai Tước + Lôi Nam
  D13H19: ['companion_08', 'companion_01'],
  D14H19: ['companion_08', 'companion_01'],
  // Ch.15–19: Biên Ải Thiết Giáp & Lạng Sơn — Lôi Nam + Mai Tước (+ Ngô Sách / Thiết Yến)
  D15H19: ['companion_01', 'companion_08', 'companion_07'],
  D16H16: ['companion_08', 'companion_01'],
  D17H19: ['companion_01', 'companion_08', 'companion_53'],
  D18H19: ['companion_08', 'companion_01', 'companion_10'],
  D19H19: ['companion_01', 'companion_08'],
  // Ch.20–24: Chi Lăng & Huyết Đàn & Bình Minh — Lôi Nam + Mai Tước
  D20H19: ['companion_01', 'companion_08'],
  D21H19: ['companion_01', 'companion_08', 'companion_07'],
  D23H14: ['companion_01', 'companion_08'],
  D24H14: ['companion_08', 'companion_01'],
  // Ch.26–28: Hậu chiến — Mai Tước + Lôi Nam + Yên Vũ Thiên Cơ (companion_45)
  D26H08: ['companion_08', 'companion_01', 'companion_07'],
  D27H08: ['companion_08', 'companion_45', 'companion_04'],
  D28H08: ['companion_01', 'companion_08'],
};

// Build lookup table of ALL companion names -> exact companion_XX id
const COMPANION_NAME_ENTRIES = Object.entries(DAI_VIET_CAST_BY_ID || {})
  .filter(([id, info]) => /^companion_\d+$/.test(id) && info?.name)
  .map(([id, info]) => ({
    id,
    name: String(info.name).trim(),
    lower: String(info.name).trim().toLowerCase(),
  }))
  .sort((a, b) => b.lower.length - a.lower.length);

// Verified exact aliases from DaiVietCast.js
const STORY_ALLY_ALIASES = [
  { re: /mai tước/i, id: 'companion_08' },
  { re: /lôi nam/i, id: 'companion_01' },
  { re: /thanh lan/i, id: 'companion_03' },
  { re: /đường thập nhị/i, id: 'companion_04' },
  { re: /ngô sách/i, id: 'companion_07' },
  { re: /bách bộ/i, id: 'companion_10' },
  { re: /phi thiên đạo tặc/i, id: 'companion_15' },
  { re: /mộc an/i, id: 'companion_23' },
  { re: /yên vũ thiên cơ|yên vũ/i, id: 'companion_45' },
  { re: /tiểu sáo/i, id: 'companion_51' },
  { re: /a lụa/i, id: 'companion_52' },
  { re: /thiết yến/i, id: 'companion_53' },
  { re: /vệ thanh/i, id: 'companion_54' },
  { re: /thanh tâm/i, id: 'companion_55' },
  { re: /truy phong/i, id: 'companion_56' },
  { re: /nguyệt ảnh kiếm cơ/i, id: 'companion_57' },
  { re: /hùng côn đại hiệp/i, id: 'companion_58' },
  { re: /kim cang thánh mẫu/i, id: 'companion_59' },
];

export function isKhaVanAbsentInEpisode(ep) {
  if (!ep || !ep.id) return false;
  if (ep.isWeeklyBoss || ep.isMazeBattle || ep.isArena || ep.isTower || ep.isBounty || ep.isVillagerQuest) {
    return false;
  }
  if (ep.kvAbsent === true) return true;
  if (KV_ABSENT_EPISODES.has(ep.id)) return true;
  const ch = Number(ep.chapter) || 1;
  if (KV_ABSENT_CHAPTERS.has(ch)) {
    // Double check: if Kha Vân explicitly speaks in this episode, keep her!
    const kvSpeaks = (ep.lines || []).some((l) => Array.isArray(l) && /kha vân/i.test(String(l[0] || '')));
    return !kvSpeaks;
  }
  return false;
}

export function getKhaVanAbsentReason(ep) {
  if (!ep?.id) return '';
  if (ep.id === 'D01H01' || ep.id === 'D01H02') {
    return 'Kha Vân chưa xuất hiện trong mạch truyện lúc này.';
  }
  if (/^D05H(0[1-9]|10)$/.test(ep.id)) {
    return 'Kha Vân đang tách tuyến ở ngoại ô Thăng Long (hội ngộ lại ở Hồi 11).';
  }
  const ch = Number(ep.chapter) || 1;
  if (ch === 7) return 'Kha Vân giữ tuyến hậu phương; Lôi Nam & Mai Tước cùng Phong xuôi bến sông.';
  if (ch === 11 || ch === 12) return 'Kha Vân đang trinh sát tuyến khác (sẽ tái ngộ tại Bắc Giang Chương 13).';
  if (ch >= 17 && ch <= 19) return 'Kha Vân đang hỗ trợ tuyến hậu phương trong chiến dịch Lạng Sơn.';
  if (ch === 21) return 'Kha Vân bọc hậu cánh quân khác trong chiến dịch Chi Lăng.';
  if (ch === 26 || ch === 27) return 'Kha Vân không đi cùng trong chuyến công du Hải Vân / Vân Đồn này.';
  return 'Kha Vân tạm tách khỏi tuyến truyện ở hồi này.';
}

function detectStoryAlliesFromEpisode(ep) {
  if (!ep || !ep.id) return [];
  if (ep.isWeeklyBoss || ep.isMazeBattle || ep.isArena || ep.isTower || ep.isBounty || ep.isVillagerQuest) {
    return [];
  }
  const found = [];
  const addId = (cid) => {
    if (cid && !found.includes(cid)) found.push(cid);
  };

  // 1) Curated story overrides first
  const curated = CURATED_STORY_ALLIES[ep.id];
  if (Array.isArray(curated)) {
    curated.forEach(addId);
  }

  // 2) Scan ep.lines speakers for named companion allies fighting in this episode
  const lines = Array.isArray(ep.lines) ? ep.lines : [];
  const enemyNames = new Set(
    (Array.isArray(ep.battlePack?.enemies) ? ep.battlePack.enemies : [])
      .map((e) => String(e?.name || '').toLowerCase())
      .filter(Boolean)
  );

  for (const row of lines) {
    const sp = Array.isArray(row) ? String(row[0] || '') : String(row?.speaker || '');
    const low = sp.trim().toLowerCase();
    if (!low || /^(trần phong|bạn|người kể|hệ thống|dẫn chuyện|kha vân)$/i.test(low)) continue;

    let isBattleEnemy = false;
    for (const en of enemyNames) {
      if (en.includes(low) || low.includes(en)) { isBattleEnemy = true; break; }
    }
    if (isBattleEnemy) continue;

    let matchedId = null;
    for (const al of STORY_ALLY_ALIASES) {
      if (al.re.test(sp)) { matchedId = al.id; break; }
    }
    if (!matchedId) {
      for (const c of COMPANION_NAME_ENTRIES) {
        if (low === c.lower || (c.lower.length >= 5 && low.includes(c.lower))) {
          matchedId = c.id;
          break;
        }
      }
    }
    if (matchedId) addId(matchedId);
    if (found.length >= 3) break;
  }

  return found;
}

export function resolveStoryPartyForEpisode(ep, save, companionsCatalog = []) {
  const catalogIds = new Set(companionsCatalog.map((c) => c.id));
  const includeKv = !isKhaVanAbsentInEpisode(ep);
  const kvAbsentReason = includeKv ? '' : getKhaVanAbsentReason(ep);

  const mandatoryIds = detectStoryAlliesFromEpisode(ep)
    .filter((cid) => catalogIds.size === 0 || catalogIds.has(cid));

  const maxCompanionSlots = MAX_BATTLE_SQUAD - 1 - (includeKv ? 1 : 0);
  const ownedSet = new Set(Array.isArray(save?.ownedCompanions) ? save.ownedCompanions : []);
  const playerSquad = Array.isArray(save?.battleSquad) ? save.battleSquad : [];

  const effectiveCompanionIds = [];
  const guestCompanionIds = [];

  // 1) Mandatory story allies ALWAYS get priority slots
  for (const cid of mandatoryIds) {
    if (effectiveCompanionIds.length >= maxCompanionSlots) break;
    if (!effectiveCompanionIds.includes(cid)) {
      effectiveCompanionIds.push(cid);
      if (!ownedSet.has(cid) || !playerSquad.includes(cid)) {
        guestCompanionIds.push(cid);
      }
    }
  }

  // 2) Fill remaining slots from player's chosen battleSquad (gacha / recruited companions)
  for (const cid of playerSquad) {
    if (effectiveCompanionIds.length >= maxCompanionSlots) break;
    if (!effectiveCompanionIds.includes(cid) && (catalogIds.size === 0 || catalogIds.has(cid))) {
      effectiveCompanionIds.push(cid);
    }
  }

  return {
    includeKv,
    kvAbsentReason,
    mandatoryIds,
    effectiveCompanionIds,
    guestCompanionIds,
    totalUnits: 1 + (includeKv ? 1 : 0) + effectiveCompanionIds.length,
    maxUnits: MAX_BATTLE_SQUAD,
  };
}
