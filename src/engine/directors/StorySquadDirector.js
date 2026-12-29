/**
 * DAIVIETGAME v2.37.0 — StorySquadDirector (Assistant Director #4)
 * Guarantees story-faithful battle squads (max 6 units/battle):
 * - Excludes Kha Vân when she is separated from Trần Phong by plot (D01H01–02, D05H01–10).
 * - Automatically stages mandatory story allies fighting alongside Phong (e.g., Mai Tước in Ch.5)
 *   as [CỐT TRUYỆN] Guest Allies even if not yet recruited or not placed in save.battleSquad.
 * - Fills remaining slots (up to strict max 6 units) from the player's save.battleSquad.
 */
import { DAI_VIET_CAST_BY_ID } from '../../data/DaiVietCast.js';

export const MAX_BATTLE_SQUAD = 6;

// Episodes where Kha Vân is NOT traveling with Trần Phong
const KV_ABSENT_EPISODES = new Set([
  'D01H01', 'D01H02',
  'D05H01', 'D05H02', 'D05H03', 'D05H04', 'D05H05',
  'D05H06', 'D05H07', 'D05H08', 'D05H09', 'D05H10',
]);

// Curated mandatory story combat allies per episode (companion_XX ids)
// Used when an episode's narrative explicitly has specific allies fighting alongside Phong
const CURATED_STORY_ALLIES = {
  // Ch.5: Mật Các Kho Đông — Phong & Mai Tước cùng điều tra, bị vu oan và phá vòng vây
  D05H04: ['companion_08'],
  D05H05: ['companion_08'],
  D05H06: ['companion_08'],
  D05H07: ['companion_08'],
  D05H08: ['companion_08'],
  D05H09: ['companion_08'],
  D05H10: ['companion_08'],
  // Ch.3–4: Lôi Nam đồng hành tại Ngũ Viện & tuyến núi
  D03H10: ['companion_05'],
  D03H18: ['companion_05'],
  D04H12: ['companion_05'],
};

// Build lookup table of companion names -> companion_XX id
const COMPANION_NAME_ENTRIES = Object.entries(DAI_VIET_CAST_BY_ID || {})
  .filter(([id, info]) => /^companion_\d+$/.test(id) && info?.name)
  .map(([id, info]) => ({
    id,
    name: String(info.name).trim(),
    lower: String(info.name).trim().toLowerCase(),
  }))
  // Longest names first to avoid partial collisions
  .sort((a, b) => b.lower.length - a.lower.length);

// Explicit aliases for story companions that may be addressed by short title in dialogue
const STORY_ALLY_ALIASES = [
  { re: /mai tước/i, id: 'companion_08' },
  { re: /lôi nam/i, id: 'companion_05' },
  { re: /yên vũ thiên cơ|yên vũ/i, id: 'companion_03' },
  { re: /hàn tuyết/i, id: 'companion_01' },
  { re: /thanh vân/i, id: 'companion_02' },
  { re: /lâm thanh/i, id: 'companion_04' },
  { re: /bạch liên/i, id: 'companion_06' },
  { re: /mộ dung/i, id: 'companion_07' },
  { re: /huyền thanh/i, id: 'companion_09' },
  { re: /tử vi/i, id: 'companion_10' },
];

export function isKhaVanAbsentInEpisode(ep) {
  if (!ep || !ep.id) return false;
  if (ep.isWeeklyBoss || ep.isMazeBattle || ep.isArena || ep.isTower || ep.isBounty || ep.isVillagerQuest) {
    return false;
  }
  if (ep.kvAbsent === true) return true;
  return KV_ABSENT_EPISODES.has(ep.id);
}

export function getKhaVanAbsentReason(ep) {
  if (!ep?.id) return '';
  if (ep.id === 'D01H01' || ep.id === 'D01H02') {
    return 'Kha Vân chưa xuất hiện trong mạch truyện lúc này.';
  }
  if (/^D05H(0[1-9]|10)$/.test(ep.id)) {
    return 'Kha Vân đang tách tuyến ở ngoại ô (hội ngộ lại ở Hồi 11).';
  }
  return 'Kha Vân tạm tách khỏi tuyến truyện ở hồi này.';
}

/**
 * Extracts companion IDs that actively speak or fight alongside Trần Phong in this story episode.
 */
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

  // 2) Scan ep.lines speakers for named companion allies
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

    // Skip if this speaker is actually an enemy in this episode's battlePack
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

/**
 * Resolves the exact battle squad for an episode (or general formation view when ep is null).
 * Always respects MAX_BATTLE_SQUAD = 6 (Hero + optional Kha Vân + mandatory Story Allies + player's battleSquad).
 */
export function resolveStoryPartyForEpisode(ep, save, companionsCatalog = []) {
  const catalogIds = new Set(companionsCatalog.map((c) => c.id));
  const includeKv = !isKhaVanAbsentInEpisode(ep);
  const kvAbsentReason = includeKv ? '' : getKhaVanAbsentReason(ep);

  const mandatoryIds = detectStoryAlliesFromEpisode(ep)
    .filter((cid) => catalogIds.size === 0 || catalogIds.has(cid));

  const maxCompanionSlots = MAX_BATTLE_SQUAD - 1 - (includeKv ? 1 : 0); // 4 if kv present, 5 if kv absent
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
