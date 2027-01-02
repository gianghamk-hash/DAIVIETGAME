import { ALL_EPISODES, CHAPTER_INDEX } from './data/storyAdapter.js';
import { COMPANIONS } from './data/CompanionsData.js';
import { DAI_VIET_CAST, DAI_VIET_CAST_BY_ID, DAI_VIET_CAST_BY_NAME } from './data/DaiVietCast.js';
import { findNPC } from './data/NPCData.js';
import {
  EQUIP_SLOTS, ALL_GEAR, GEAR_BY_ID, gearPrice,
  SECT_SCHOOLS, SKILL_BRANCHES, computeHeroProgression, getHeroSkillBar, resolveActiveBondCombo, getUnlockedBondComboIds,
  getChoicesForEpisode, getReactionForChoice, karmaTitle,
  computeSquadSynergies, getCompanionStars, getCompanionShards, upgradeCompanionStar,
  STAR_SHARD_COST, STAR_SILVER_COST, MAX_COMPANION_STARS, companionStarMultiplier,
  GEAR_MAX_ENHANCE,
  getGearEnhanceLevel,
  getGearEnhanceCost,
  enhanceGearItem,
  getGearSellValue,
  sellGearItem,
  sellUnusedCommonGear,
  autoEquipBestGear,
  hasBetterGearInBag,
  getSignatureLevel,
  getOwnerSignatureStats,
  upgradeSignatureWeapon,
  SUPREME_ART_LIST,
  learnSupremeArt,
  resolveStoryEnding,
  getEndingByKey,
  getGearIcon,
  getGearRarityMeta,
  getSignatureIcon,
  UI_ICONS,
  HERO_ATTRIBUTES,
  defaultHeroAttributes,
  allocateHeroAttribute,
  resetHeroAttributes,
  learnHeroSkillNode,
  resetHeroSkillTree,
} from './data/rpgSystems.js';
import { BOND_COMBOS } from './data/BondCombosData.js';
import { renderAfkRosterTab } from './ui/RosterAfkView.js';
import { renderCodexAndCasebookDrawer, canStartNewGamePlus, NG_PLUS_MAX_CYCLE } from './ui/CodexCasebookView.js';
import { SIGNATURE_WEAPONS_BY_OWNER, SIGNATURE_COSTS, SIGNATURE_MAX_LEVEL, signaturePassiveDescription } from './data/SignatureWeaponsData.js';
import {
  REGION_UNLOCK_CHAPTER, REGION_NAMES, isRegionUnlockedByChapter, rollBonusGearDrop,
  BAUCUA_FACES, rollBauCua, spinGacha,
  STORY_RECRUITS_10, HERO_GACHA_RARITIES, HERO_GACHA_CONFIG,
  GEAR_GACHA_RARITIES, GEAR_GACHA_CONFIG,
  spinHeroGacha, spinGearGacha, unlockStoryRecruitsUpTo,
  FISH_TABLE, castFishingLine,
  FISHING_DAILY_LIMIT, FISHING_PREMIUM_COST,
  MAZE_DAILY_RUNS, ESCORT_DAILY_LIMIT, ARENA_DAILY_REWARD_LIMIT, BOUNTY_DAILY_LIMIT,
  getVnDayKey, getVnWeekKey,
  MAZE_MAX_FLOOR, resolveMazeStep,
  WEEKLY_BOSSES, buildWeeklyBossPack,
  ACHIEVEMENTS,
  AFK_MAX_MINUTES, AFK_MIN_CLAIM_MINUTES, computeAfkChestStatus, claimAfkChest,
  DAILY_MISSIONS, DAILY_MILESTONES, ensureDailyMissionsState, recordDailyProgress,
  getDailyMissionSummary, claimDailyMission, claimDailyMilestone,
  SUBMAP_TREASURES, getTreasuresForScene,
} from './data/sideActivities.js';
import {
  BOUNTY_CONTRACTS,
  VILLAGER_QUESTS,
  buildBountyEpisode,
  buildVillagerQuestEpisode,
} from './data/bountyBoardData.js';
import { AudioEngine } from './engine/AudioEngine.js';
import { OverworldEngine } from './engine/OverworldEngine.js';
import { resolveHeroAppearance, resolveStoryOverworldFollowers } from './engine/EpisodeMapDirector.js';
import { resolveStoryPartyForEpisode } from './engine/directors/StorySquadDirector.js';
import { BattleEngine, HOME_COLS, GRID_ROWS, storyEnemyLevel, parseChapterNumber, parseEpisodeNumber, resolveEncounterBossRule } from './engine/BattleEngine.js';
import { bossGuide } from './combat/BossDirector.js';
import { formationAdvice, recommendBattleSquad, recommendFormationCells } from './combat/TeamAdvisor.js';
import { AMBIENT_NPCS_BY_SCENE, getAmbientDialogue } from './data/AmbientNpcData.js';
import {
  pickPartyBanter, getPairAffinity, addPairAffinity,
  getAffinityTier, getCharacterProfile,
} from './data/PartyBanterData.js';
import { getChapterCutsceneByQuest } from './data/ChapterCutscenesData.js';
import { getCompanionStory } from './data/CompanionStoriesData.js';
import {
  ESCORT_TIERS, ESCORT_EVENTS, buildEscortBattlePack,
  TEAM_FORMATIONS, formationUpgradeCost, computeActiveFormationBuff,
  CAMP_RECIPES,
  ARENA_RANKS, currentArenaRule, arenaRankFor, buildArenaBattlePack,
  TOWER_MAX_FLOOR, TOWER_MILESTONES, buildTowerBattlePack,
  ELEMENTAL_TOWERS, isElementalTowerOpen, buildElemTowerBattlePack,
} from './data/expandedActivities.js';
import {
  buildCampfireDialogue,
  COMPANION_GIFTS,
  buildFollowerGreeting,
  giftCompanion,
  getCompanionMemoryOverview,
} from './engine/directors/CompanionSoulDirector.js';
import { ENEMY_FACTIONS, resolveEnemyFactionId } from './data/EnemyFactionsData.js';
import { getKarmaTier } from './data/KarmaTiersData.js';

const APP_VERSION = '2.64.0';
const SAVE_KEY = 'daivietgame_save_v1';
const SAVE_BACKUP_KEY = 'daivietgame_save_backup_v1';
const CINEMATIC_EP_IDS = new Set(['D01H01', 'D01H04', 'D01H06', 'D01H10', 'D01H12', 'D01H14', 'D01H17', 'D01H19', 'D06H18', 'D10H19', 'D15H19', 'D20H19', 'D23H14', 'D28H08']);

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const PORTAL_REGIONS = [
  { id: 'story', name: 'Quay về Hồi đang chơi', sub: 'Tự động đưa về đúng vùng cốt truyện hiện tại' },
  { id: 'inn', name: 'Vùng 1 · Quán Rồng Lửa & Tây Bắc', sub: 'NPC: Quán Chủ (Bầu Cua), Bà Tư (Lửa Trại), Thợ Bảy (Lò Rèn), Bảng Truy Nã' },
  { id: 'region2', name: 'Vùng 2 · Ngũ Đại Võ Viện & Thất Sơn', sub: 'NPC: Võ Viện (Tâm Pháp), Lôi Đài Võ Lâm, Sổ Án & Bảo Tàng' },
  { id: 'region3', name: 'Vùng 3 · Kinh Thành Thăng Long', sub: 'NPC: Chú Tễu (Vòng Quay), Tiêu Sư (Áp Tiêu Đường Dài)' },
  { id: 'region4', name: 'Vùng 4 · Sông Hồng & Đèo Hải Vân', sub: 'NPC: Lão Ngư (Câu Cá), Đường Môn Thủ Vệ (Mê Cung Mật Khố)' },
  { id: 'region5', name: 'Vùng 5 · Biên Ải Chi Lăng', sub: 'NPC: Tướng Quân (Đài Boss Tuần)' },
  { id: 'region6', name: 'Vùng 6 · Hẻm Núi Đỏ', sub: 'NPC: Hùng Côn Đại Hiệp (Tháp Thí Luyện 100 Tầng)' },
  { id: 'region7', name: 'Vùng 7 · Đỉnh Tây Bắc Trăng Máu', sub: 'NPC: Nguyệt Linh (Ngũ Hành Các 5 Hệ)' },
];

const CHIBI_POOL_BY_SECT = {
  ThieuLam: 'son_quan',
  VoDang: 'dao_tinh',
  CaiBang: 'bach_son',
  NgaMi: 'lien_su',
  DuongMon: 'van_khach',
};

const STAT_LABELS = {
  maxHp: 'HP',
  hp: 'HP',
  physicalAtk: 'Công',
  magicalAtk: 'Nội Công',
  atk: 'Công',
  physicalDef: 'Thủ',
  magicalDef: 'Nội Phòng',
  def: 'Thủ',
  critRate: 'Bạo',
  dodgeRate: 'Né',
  dodge: 'Né',
  attackSpeed: 'Tốc Đánh',
};

function chibiForCompanion(comp) {
  if (!comp) return 'kha_van';
  if (comp.id === 'kha_van') return 'kha_van';
  if (typeof comp.id === 'string' && /^companion_\d{2}$/.test(comp.id)) return comp.id;
  const n = String(comp.name || '').toLowerCase();
  if (n.includes('kha vân')) return 'kha_van';
  if (n.includes('bé na')) return 'be_na';
  if (n.includes('vũ bình')) return 'vu_binh';
  if (n.includes('huyền cơ')) return 'huyen_co_tu';
  if (n.includes('thợ bảy')) return 'tho_bay';
  if (n.includes('bàu rách')) return 'bau_rach';
  if (n.includes('chú tễu')) return 'chu_teu';
  if (n.includes('bà tư')) return 'ba_tu';
  if (n.includes('đạo tĩnh')) return 'dao_tinh';
  if (n.includes('sơn quân')) return 'son_quan';
  if (n.includes('bạch sơn')) return 'bach_son';
  if (n.includes('liên sư')) return 'lien_su';
  if (n.includes('vân khách')) return 'van_khach';
  return CHIBI_POOL_BY_SECT[comp.sect] || 'kha_van';
}

const CAST_PORTRAIT_LOWER = new Map();
for (const c of DAI_VIET_CAST) {
  if (c?.name && c?.portrait) {
    CAST_PORTRAIT_LOWER.set(c.name.trim().normalize('NFC').toLowerCase(), c.portrait);
  }
}

const AMBIENT_SPRITE_PORTRAIT = Object.freeze({
  cam_tu: 'assets/images/npcs/cam_tu.webp',
  nguoi_phu: 'assets/images/npcs/nguoi_phu.webp',
  nguoi_danh_xe: 'assets/images/npcs/nguoi_danh_xe.webp',
  nguoi_lai_do: 'assets/images/npcs/nguoi_lai_do.webp',
  ngu_vien: 'assets/images/enemies/faction_ngu_vien.webp',
  ho_ve: 'assets/images/enemies/faction_van_loi.webp',
  thiet_giap_linh: 'assets/images/enemies/faction_van_loi.webp',
});
const AMBIENT_PORTRAIT_LOWER = new Map();
for (const list of Object.values(AMBIENT_NPCS_BY_SCENE || {})) {
  for (const n of (list || [])) {
    if (n?.name && AMBIENT_SPRITE_PORTRAIT[n.sprite]) {
      AMBIENT_PORTRAIT_LOWER.set(n.name.trim().normalize('NFC').toLowerCase(), AMBIENT_SPRITE_PORTRAIT[n.sprite]);
    }
  }
}

function toRelAsset(p) {
  if (!p) return './assets/images/portraits/narrator.webp';
  return p.startsWith('./') || p.startsWith('/') || p.startsWith('http') ? p : `./${p}`;
}

function portraitForSpeaker(speaker) {
  const raw = String(speaker || '').trim().normalize('NFC');
  const s = raw.toLowerCase();
  if (!raw || ['người kể', 'trước đó', 'hậu truyện', 'ký ức', 'hệ thống', 'dẫn chuyện'].includes(s)) {
    return './assets/images/portraits/narrator.webp';
  }
  if (raw === 'Bạn' || s.includes('trần phong')) return currentHeroAppearance().portraitUrl;

  // 1. Exact & case-insensitive lookup in DAI_VIET_CAST (all 85 canon companions, sect masters, bosses & story NPCs)
  if (DAI_VIET_CAST_BY_NAME[raw]?.portrait) return toRelAsset(DAI_VIET_CAST_BY_NAME[raw].portrait);
  if (CAST_PORTRAIT_LOWER.has(s)) return toRelAsset(CAST_PORTRAIT_LOWER.get(s));

  // 2. Strip role suffix like " · ...", " (...)", " — ..." and retry DAI_VIET_CAST
  const baseRaw = raw.split(/\s*[·(—-]\s*/)[0].trim();
  const baseLow = baseRaw.toLowerCase();
  if (baseRaw && baseRaw !== raw) {
    if (DAI_VIET_CAST_BY_NAME[baseRaw]?.portrait) return toRelAsset(DAI_VIET_CAST_BY_NAME[baseRaw].portrait);
    if (CAST_PORTRAIT_LOWER.has(baseLow)) return toRelAsset(CAST_PORTRAIT_LOWER.get(baseLow));
  }

  // 3. COMPANIONS lookup (exact, legacyName, or prefix match — matching game gốc DialogueUI.js)
  const comp = COMPANIONS.find(
    (c) =>
      c.name === raw ||
      c.legacyName === raw ||
      c.legacyName?.startsWith(raw + ' ') ||
      (raw.length >= 3 && c.name.startsWith(raw + ' ')) ||
      (baseRaw.length >= 3 && (c.name === baseRaw || c.name.startsWith(baseRaw + ' ')))
  );
  if (comp?.portrait) return toRelAsset(comp.portrait);

  // 4. Story NPCs lookup (NPCData.js — Liên Sư, Vân Khách, Trịnh Nghiêm, Bạch Sơn, Đỗ Mậu, Nguyệt Linh, etc.)
  const npc = findNPC(raw) || (baseRaw !== raw ? findNPC(baseRaw) : null);
  if (npc?.portrait) return toRelAsset(npc.portrait);

  // 5. Ambient NPCs lookup (all 27 overworld crowd NPCs)
  if (AMBIENT_PORTRAIT_LOWER.has(s)) return toRelAsset(AMBIENT_PORTRAIT_LOWER.get(s));

  // 6. Specific named NPCs / Factions / Bosses (matching game gốc DialogueUI.js)
  if (s.includes('liên sư')) return './assets/images/npcs/lien_su.webp';
  if (s.includes('vân khách')) return './assets/images/npcs/van_khach.webp';
  if (s.includes('trịnh nghiêm')) return './assets/images/npcs/trinh_nghiem.webp';
  if (s.includes('bạch sơn')) return './assets/images/npcs/bach_son.webp';
  if (s.includes('đỗ mậu')) return './assets/images/npcs/do_mau.webp';
  if (s.includes('thiết diện')) return './assets/images/npcs/thiet_dien_quy.webp';
  if (s.includes('nguyệt linh')) return './assets/images/npcs/nguyet_linh.webp';
  if (s.includes('cẩm tú')) return './assets/images/npcs/cam_tu.webp';
  if (s.includes('độc lễ')) return './assets/images/npcs/doc_le.webp';
  if (s.includes('kha vân')) return './assets/images/portraits/kha_van.webp';
  if (s.includes('quán chủ')) return './assets/images/portraits/quan_chu.webp';
  if (s.includes('bé na')) return './assets/images/portraits/be_na.webp';
  if (s.includes('huyền cơ')) return './assets/images/portraits/huyen_co_tu.webp';
  if (s.includes('hà lập')) return './assets/images/portraits/ha_lap.webp';
  if (s.includes('cao lệ')) return './assets/images/enemies/boss_marshal.webp';
  if (s.includes('thợ bảy')) return './assets/images/portraits/tho_bay.webp';
  if (s.includes('bàu rách')) return './assets/images/portraits/bau_rach.webp';
  if (s.includes('vũ bình')) return './assets/images/portraits/vu_binh.webp';
  if (s.includes('chú tễu')) return './assets/images/portraits/chu_teu.webp';
  if (s.includes('bà tư')) return './assets/images/portraits/ba_tu.webp';
  if (s.includes('đạo tĩnh')) return './assets/images/portraits/dao_tinh.webp';
  if (s.includes('sơn quân')) return './assets/images/portraits/son_quan.webp';
  if (s.includes('bóng áo đỏ') || s.includes('huyết sát') || s.includes('giáo đồ')) return './assets/images/enemies/faction_huyet_sat.webp';
  if (s.includes('hắc ảnh') || s.includes('sát thủ')) return './assets/images/enemies/faction_hac_anh.webp';
  if (s.includes('sơn tặc') || s.includes('thảo khấu') || s.includes('cướp')) return './assets/images/enemies/faction_son_tac.webp';
  if (s.includes('bắc triều') || s.includes('kỵ binh') || s.includes('tướng giặc')) return './assets/images/enemies/faction_bac_trieu.webp';
  if (s.includes('vạn lợi') || s.includes('tuần đinh') || s.includes('hộ vệ') || s.includes('thiết kỵ') || s.includes('thiết giáp')) return './assets/images/enemies/faction_van_loi.webp';
  if (s.includes('ngũ viện') || s.includes('đệ tử')) return './assets/images/enemies/faction_ngu_vien.webp';
  if (s.includes('thợ may') || s.includes('thợ giấy')) return './assets/images/npcs/tho_giay.webp';
  if (s.includes('lái đò') || s.includes('lão ngư')) return './assets/images/npcs/nguoi_lai_do.webp';
  if (s.includes('tiêu sư') || s.includes('phu xe') || s.includes('đánh xe')) return './assets/images/npcs/nguoi_danh_xe.webp';
  if (s.includes('tướng quân')) return './assets/images/enemies/boss_marshal.webp';
  if (s.includes('trưởng xóm') || s.includes('dân làng')) return './assets/images/npcs/truong_xom.webp';
  if (s.includes('thư lại')) return './assets/images/npcs/thu_lai.webp';
  if (s.includes('đội trưởng')) return './assets/images/npcs/doi_truong.webp';
  if (s.includes('bà cụ')) return './assets/images/npcs/ba_cu_giu_kho.webp';
  if (s.includes('cha tiểu muội')) return './assets/images/npcs/cha_tieu_muoi.webp';
  if (s.includes('tay sai')) return './assets/images/npcs/tay_sai.webp';
  if (s.includes('cô gái') || s.includes('sư muội') || s.includes('cô hàng')) return './assets/images/npcs/co_gai.webp';
  if (s.includes('người phu') || s.includes('tiểu nhị') || s.includes('tiểu đồng') || s.includes('thợ phụ')) return './assets/images/npcs/nguoi_phu.webp';
  return './assets/images/portraits/narrator.webp';
}

function portraitForEnemySprite(sprite) {
  const sp = String(sprite || '');
  if (/^companion_\d+$/.test(sp)) return `./assets/images/companions/${sp}.webp${sp === 'companion_01' ? '?art=2.49' : ''}`;
  if (sp === 'trinh_nghiem') return './assets/images/npcs/trinh_nghiem.webp';
  if (sp === 'do_mau') return './assets/images/npcs/do_mau.webp';
  if (sp === 'thiet_dien_quy') return './assets/images/npcs/thiet_dien_quy.webp';
  if (sp === 'doc_le') return './assets/images/npcs/doc_le.webp';
  if (sp === 'huyet_sat' || sp === 'huyet_sat_ton_gia') return './assets/images/npcs/huyet_sat.webp';
  if (sp === 'huyet_sat_linh') return './assets/images/enemies/faction_huyet_sat.webp';
  if (sp === 'hac_anh') return './assets/images/enemies/faction_hac_anh.webp';
  if (sp === 'ha_lap') return './assets/images/portraits/ha_lap.webp';
  if (sp === 'cao_le') return './assets/images/enemies/boss_marshal.webp';
  if (sp === 'van_loi' || sp === 'thiet_ky' || sp === 'thiet_giap_linh') return './assets/images/enemies/faction_van_loi.webp';
  if (sp === 'son_tac') return './assets/images/enemies/faction_son_tac.webp';
  if (sp === 'ngu_vien') return './assets/images/enemies/faction_ngu_vien.webp';
  return './assets/images/enemies/faction_van_loi.webp';
}

const CAST_ROLE_LOWER = new Map();
for (const c of DAI_VIET_CAST) {
  if (c?.name && c?.role) {
    CAST_ROLE_LOWER.set(c.name.trim().normalize('NFC').toLowerCase(), String(c.role).trim());
  }
}

function roleForSpeaker(speaker) {
  const raw = String(speaker || '').trim().normalize('NFC');
  const s = raw.toLowerCase();
  if (!raw || ['người kể', 'trước đó', 'hậu truyện', 'ký ức', 'hệ thống', 'dẫn chuyện'].includes(s)) return '';
  if (raw === 'Bạn' || s.includes('trần phong')) {
    const sectObj = save?.skills?.hasChosenSect
      ? SECT_SCHOOLS.find((sc) => sc.id === save.skills.sect)
      : null;
    const sectName = sectObj?.name ? ` · ${sectObj.name}` : '';
    return `Nhân vật chính · Cấp ${save?.level || 1}${sectName}`;
  }
  const clip = (txt) => {
    const t = String(txt || '').replace(/\s+/g, ' ').trim();
    return t.length > 68 ? t.slice(0, 65).trimEnd() + '…' : t;
  };
  if (DAI_VIET_CAST_BY_NAME[raw]?.role) return clip(DAI_VIET_CAST_BY_NAME[raw].role);
  if (CAST_ROLE_LOWER.has(s)) return clip(CAST_ROLE_LOWER.get(s));
  const baseRaw = raw.split(/\s*[·(—-]\s*/)[0].trim();
  if (baseRaw && baseRaw !== raw) {
    if (DAI_VIET_CAST_BY_NAME[baseRaw]?.role) return clip(DAI_VIET_CAST_BY_NAME[baseRaw].role);
    if (CAST_ROLE_LOWER.has(baseRaw.toLowerCase())) return clip(CAST_ROLE_LOWER.get(baseRaw.toLowerCase()));
  }
  const comp = COMPANIONS.find(
    (c) => c.name === raw || c.legacyName === raw || (baseRaw.length >= 3 && c.name === baseRaw)
  );
  if (comp) {
    const parts = [comp.sect, comp.role].filter(Boolean);
    if (parts.length) return clip(parts.join(' · '));
  }
  const npc = findNPC(raw) || (baseRaw !== raw ? findNPC(baseRaw) : null);
  if (npc?.role) return clip(npc.role);
  if (s.includes('bóng áo đỏ')) return 'Nhân vật bí ẩn sau bức bình phong';
  if (s.includes('sát thủ') || s.includes('hắc ảnh')) return 'Thích khách Hắc Ảnh';
  if (s.includes('huyết sát')) return 'Huyết Sát Giáo';
  return '';
}

function normalizeFormation(raw) {
  const validCell = (c) => c && Number.isInteger(c.x) && Number.isInteger(c.y) && c.x >= 0 && c.x < HOME_COLS && c.y >= 0 && c.y < GRID_ROWS;
  const out = {};
  out.hero = validCell(raw?.hero) ? { x: raw.hero.x, y: raw.hero.y } : { x: 3, y: 1 };
  let kv = validCell(raw?.kv) ? { x: raw.kv.x, y: raw.kv.y } : { x: 1, y: 2 };
  if (kv.x === out.hero.x && kv.y === out.hero.y) kv = { x: out.hero.x === 1 ? 0 : 1, y: out.hero.y };
  out.kv = kv;
  if (raw && typeof raw === 'object') {
    for (const [k, v] of Object.entries(raw)) {
      if (k !== 'hero' && k !== 'kv' && validCell(v)) out[k] = { x: v.x, y: v.y };
    }
  }
  return out;
}

function defaultSideStats() {
  const dayKey = getVnDayKey();
  const weekKey = getVnWeekKey();
  return {
    fishCaught: [],
    fishStock: 0,
    herbs: 2,
    fishDay: dayKey,
    fishCastsLeft: FISHING_DAILY_LIMIT,
    mazeDay: dayKey,
    mazeRunsLeft: MAZE_DAILY_RUNS,
    escortDay: dayKey,
    escortRunsLeft: ESCORT_DAILY_LIMIT,
    arenaDay: dayKey,
    arenaRewardLeft: ARENA_DAILY_REWARD_LIMIT,
    bountyDay: dayKey,
    bountyRunsLeft: BOUNTY_DAILY_LIMIT,
    weeklyBossWeek: weekKey,
    weeklyBossClaimed: [],
    bauCuaWins: 0,
    gachaSpins: 0,
    gachaSinceEpic: 0,
    gachaSinceLegendary: 0,
    gearGachaSpins: 0,
    gearSinceExcellent: 0,
    gearSinceExceptional: 0,
    mazeClears: 0,
    bossKills: [],
    bountyKills: 0,
    bountyCleared: [],
    villagerQuestsDone: [],
    claimedAch: [],
    escortClears: 0,
    activeFormation: null,
    formationLevels: {},
    activeMeal: null,
    arenaPoints: 0,
    arenaWins: 0,
    towerFloor: 1,
    towerMilestonesClaimed: [],
    elemFloors: { Kim: 1, Moc: 1, Thuy: 1, Hoa: 1, Tho: 1 },
  };
}

function ensureDailyEconomyQuotas(s) {
  if (!s) return;
  if (!s.sideStats) s.sideStats = defaultSideStats();
  const ss = s.sideStats;
  const dayKey = getVnDayKey();
  const weekKey = getVnWeekKey();
  if (ss.fishDay !== dayKey) { ss.fishDay = dayKey; ss.fishCastsLeft = FISHING_DAILY_LIMIT; }
  if (ss.mazeDay !== dayKey) { ss.mazeDay = dayKey; ss.mazeRunsLeft = MAZE_DAILY_RUNS; }
  if (ss.escortDay !== dayKey) { ss.escortDay = dayKey; ss.escortRunsLeft = ESCORT_DAILY_LIMIT; }
  if (ss.arenaDay !== dayKey) { ss.arenaDay = dayKey; ss.arenaRewardLeft = ARENA_DAILY_REWARD_LIMIT; }
  if (ss.bountyDay !== dayKey) { ss.bountyDay = dayKey; ss.bountyRunsLeft = BOUNTY_DAILY_LIMIT; }
  if (ss.weeklyBossWeek !== weekKey) { ss.weeklyBossWeek = weekKey; ss.weeklyBossClaimed = []; }
  ss.fishCastsLeft = Math.max(0, Math.min(FISHING_DAILY_LIMIT, Number(ss.fishCastsLeft ?? FISHING_DAILY_LIMIT)));
  ss.mazeRunsLeft = Math.max(0, Math.min(MAZE_DAILY_RUNS, Number(ss.mazeRunsLeft ?? MAZE_DAILY_RUNS)));
  ss.escortRunsLeft = Math.max(0, Math.min(ESCORT_DAILY_LIMIT, Number(ss.escortRunsLeft ?? ESCORT_DAILY_LIMIT)));
  ss.arenaRewardLeft = Math.max(0, Math.min(ARENA_DAILY_REWARD_LIMIT, Number(ss.arenaRewardLeft ?? ARENA_DAILY_REWARD_LIMIT)));
  ss.bountyRunsLeft = Math.max(0, Math.min(BOUNTY_DAILY_LIMIT, Number(ss.bountyRunsLeft ?? BOUNTY_DAILY_LIMIT)));
  if (!Array.isArray(ss.weeklyBossClaimed)) ss.weeklyBossClaimed = [];
  const now = Date.now();
  const lastAfk = Number(ss.afkLastClaimAt || 0);
  if (!Number.isFinite(lastAfk) || lastAfk <= 0 || lastAfk > now) ss.afkLastClaimAt = now;
  ensureDailyMissionsState(s, now);
}

function defaultSave() {
  return {
    epIndex: 0,
    maxEpIndex: 0,
    ngPlusCycle: 0,
    ngPlusMaxEp: 0,
    unlockedEndings: [],
    unlockAllRegions: false,
    level: 1,
    xp: 0,
    silver: 60,
    forgeLv: 0,
    karma: 0,
    decisions: {},
    recruited: ['kha_van'],
    battleSquad: [],
    compStars: {},
    compShards: {},
    gearEnhance: {},
    signatureWeapons: {},
    supremeArts: [],
    openedTreasures: [],
    activeFollowers: ['kha_van'],
    pairAffinity: {},
    readCompStories: [],
    equipped: {
      weapon: null,
      helmet: 'starter_helmet',
      armor: null,
      boots: 'starter_boots',
      accessory: null,
      relic: 'relic_zippo',
    },
    ownedGear: ['starter_helmet', 'starter_boots', 'relic_zippo'],
    skills: { sect: 'CaiBang', hasChosenSect: false, atkLv: 0, hpLv: 0, critLv: 0, ultLv: 0 },
    attributes: defaultHeroAttributes(),
    allocatedSkills: [],
    formation: { hero: { x: 3, y: 1 }, kv: { x: 1, y: 2 } },
    sideStats: defaultSideStats(),
  };
}

function sanitizeSaveObject(p) {
  const def = defaultSave();
  const epIndex = Math.max(0, Math.min(ALL_EPISODES.length, Number(p?.epIndex) || 0));
  const maxEpIndex = Math.max(epIndex, Math.min(ALL_EPISODES.length, Number(p?.maxEpIndex) || 0));
  const ngPlusCycle = Math.max(0, Math.min(NG_PLUS_MAX_CYCLE, Math.floor(Number(p?.ngPlusCycle) || 0)));
  const ngPlusMaxEp = Math.max(0, Math.min(ALL_EPISODES.length, Math.floor(Number(p?.ngPlusMaxEp) || 0)));
  const cleanNumMap = (obj, minVal = 0, maxVal = 9999) => {
    const out = {};
    if (obj && typeof obj === 'object') {
      for (const [k, v] of Object.entries(obj)) {
        const n = Math.floor(Number(v));
        if (Number.isFinite(n) && n >= minVal) out[k] = Math.min(maxVal, n);
      }
    }
    return out;
  };
  const validCompIds = new Set(COMPANIONS.map((c) => c.id));
  const validSectIds = new Set(SECT_SCHOOLS.map((s) => s.id));
  const validSupremeIds = new Set(SUPREME_ART_LIST.map((a) => a.key));
  const validTreasureIds = new Set(SUBMAP_TREASURES.map((t) => t.id));
  const validGearIds = new Set(ALL_GEAR.map((g) => g.id));
  const cleanStrArr = (arr) => (Array.isArray(arr) ? [...new Set(arr.filter((x) => typeof x === 'string' && x.length > 0))] : []);
  const cleanRecruited = (() => {
    const raw = Array.isArray(p?.recruited) ? p.recruited : [];
    const list = ['kha_van'];
    for (const id of raw) {
      if (typeof id === 'string' && id !== 'kha_van' && validCompIds.has(id) && !list.includes(id)) list.push(id);
    }
    return list;
  })();
  const recruitedSet = new Set(cleanRecruited);
  const cleanBattleSquad = Array.isArray(p?.battleSquad)
    ? [...new Set(p.battleSquad.filter((id) => typeof id === 'string' && id !== 'kha_van' && recruitedSet.has(id)))].slice(0, 4)
    : [];
  const cleanAttrs = (() => {
    const base = defaultHeroAttributes();
    if (p?.attributes && typeof p.attributes === 'object') {
      for (const k of Object.keys(base)) {
        const n = Math.floor(Number(p.attributes[k]));
        base[k] = Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : 0;
      }
    }
    return base;
  })();
  const out = {
    ...def,
    epIndex,
    maxEpIndex,
    ngPlusCycle,
    ngPlusMaxEp,
    unlockedEndings: cleanStrArr(p?.unlockedEndings),
    unlockAllRegions: Boolean(p?.unlockAllRegions),
    level: Math.max(1, Math.min(30, Math.floor(Number(p?.level) || 1))),
    xp: Math.max(0, Math.floor(Number(p?.xp) || 0)),
    silver: p?.silver != null ? Math.max(0, Math.floor(Number(p.silver) || 0)) : 60,
    forgeLv: Math.max(0, Math.min(50, Math.floor(Number(p?.forgeLv) || 0))),
    karma: Number.isFinite(Number(p?.karma)) ? Math.max(-500, Math.min(500, Math.round(Number(p.karma)))) : 0,
    decisions: p?.decisions && typeof p.decisions === 'object' ? { ...p.decisions } : {},
    recruited: cleanRecruited,
    battleSquad: cleanBattleSquad,
    compStars: cleanNumMap(p?.compStars, 1, 5),
    compShards: cleanNumMap(p?.compShards, 0, 9999),
    gearEnhance: cleanNumMap(p?.gearEnhance, 0, 10),
    signatureWeapons: cleanNumMap(p?.signatureWeapons, 0, 10),
    supremeArts: cleanStrArr(p?.supremeArts).filter((k) => validSupremeIds.has(k)),
    openedTreasures: cleanStrArr(p?.openedTreasures).filter((id) => validTreasureIds.has(id)),
    activeFollowers: ['kha_van', ...cleanBattleSquad].slice(0, 5),
    pairAffinity: cleanNumMap(p?.pairAffinity, 0, 100),
    readCompStories: cleanStrArr(p?.readCompStories),
    equipped: (() => {
      const eq = { ...def.equipped };
      if (p?.equipped && typeof p.equipped === 'object') {
        for (const k of Object.keys(eq)) {
          const val = p.equipped[k];
          eq[k] = typeof val === 'string' && validGearIds.has(val) ? val : null;
        }
      }
      if (epIndex < 2 && !p?.skills?.hasChosenSect && eq.weapon === 'thieulam_weapon') eq.weapon = null;
      return eq;
    })(),
    ownedGear: (() => {
      const og = Array.isArray(p?.ownedGear) && p.ownedGear.length
        ? p.ownedGear.filter((id) => typeof id === 'string' && validGearIds.has(id))
        : def.ownedGear.slice();
      const safe = og.length ? og : def.ownedGear.slice();
      return (epIndex < 2 && !p?.skills?.hasChosenSect) ? safe.filter((id) => id !== 'thieulam_weapon') : safe;
    })(),
    skills: (() => {
      const merged = { ...def.skills };
      const ps = p?.skills || {};
      merged.sect = validSectIds.has(ps.sect) ? ps.sect : 'CaiBang';
      merged.atkLv = Math.max(0, Math.min(10, Math.floor(Number(ps.atkLv) || 0)));
      merged.hpLv = Math.max(0, Math.min(10, Math.floor(Number(ps.hpLv) || 0)));
      merged.critLv = Math.max(0, Math.min(10, Math.floor(Number(ps.critLv) || 0)));
      merged.ultLv = Math.max(0, Math.min(10, Math.floor(Number(ps.ultLv) || 0)));
      const enrollIdx = Math.max(0, ALL_EPISODES.findIndex((e) => e.id === 'D02H10'));
      const reachedEnrollment = maxEpIndex >= enrollIdx;
      if (!reachedEnrollment && ngPlusCycle === 0) {
        merged.hasChosenSect = false;
      } else if (typeof ps.hasChosenSect === 'boolean') {
        merged.hasChosenSect = ps.hasChosenSect;
      } else {
        merged.hasChosenSect = Boolean(maxEpIndex > enrollIdx && ps.sect);
      }
      return merged;
    })(),
    attributes: cleanAttrs,
    allocatedSkills: cleanStrArr(p?.allocatedSkills),
    formation: normalizeFormation(p?.formation),
    sideStats: (() => {
      const ds = defaultSideStats();
      const ps = p?.sideStats && typeof p.sideStats === 'object' ? p.sideStats : {};
      const cleanInt = (v, fb = 0, max = 999999) => {
        const n = Math.floor(Number(v));
        return Number.isFinite(n) && n >= 0 ? Math.min(max, n) : fb;
      };
      const cleanMeal = (() => {
        const m = ps.activeMeal;
        if (!m || typeof m !== 'object') return null;
        const matched = CAMP_RECIPES.find((r) => r.id === m.id || r.name === m.name);
        if (matched) return { ...matched };
        return {
          id: typeof m.id === 'string' ? m.id.slice(0, 40) : 'custom',
          name: String(m.name || 'Món Lửa Trại').replace(/[<>]/g, '').slice(0, 60),
          label: String(m.label || '').replace(/[<>]/g, '').slice(0, 120),
          hpMult: Number.isFinite(Number(m.hpMult)) ? Math.max(0.8, Math.min(1.5, Number(m.hpMult))) : 0,
          atkMult: Number.isFinite(Number(m.atkMult)) ? Math.max(0.8, Math.min(1.5, Number(m.atkMult))) : 0,
          spdMult: Number.isFinite(Number(m.spdMult)) ? Math.max(0.8, Math.min(1.5, Number(m.spdMult))) : 0,
          shieldPct: Number.isFinite(Number(m.shieldPct)) ? Math.max(0, Math.min(0.3, Number(m.shieldPct))) : 0,
          dodgeBonus: Number.isFinite(Number(m.dodgeBonus)) ? Math.max(0, Math.min(0.25, Number(m.dodgeBonus))) : 0,
          startEnergy: cleanInt(m.startEnergy, 0, 50),
          healMult: Number.isFinite(Number(m.healMult)) ? Math.max(0.8, Math.min(1.5, Number(m.healMult))) : 0,
        };
      })();
      return {
        ...ds,
        ...ps,
        bauCuaWins: cleanInt(ps.bauCuaWins, 0),
        gachaPulls: cleanInt(ps.gachaPulls, 0),
        gachaSinceEpic: cleanInt(ps.gachaSinceEpic, 0, 200),
        gachaSinceLegendary: cleanInt(ps.gachaSinceLegendary, 0, 200),
        gearSinceExcellent: cleanInt(ps.gearSinceExcellent, 0, 200),
        gearSinceExceptional: cleanInt(ps.gearSinceExceptional, 0, 200),
        fishStock: cleanInt(ps.fishStock, 0, 9999),
        herbs: cleanInt(ps.herbs, 0, 9999),
        bountyKills: cleanInt(ps.bountyKills, 0),
        mazeClears: cleanInt(ps.mazeClears, 0),
        escortClears: cleanInt(ps.escortClears, 0),
        arenaPoints: cleanInt(ps.arenaPoints, 0, 99999),
        towerBestFloor: cleanInt(ps.towerBestFloor, 0, 100),
        fishCaught: cleanStrArr(ps.fishCaught),
        bossKills: cleanStrArr(ps.bossKills),
        claimedAch: cleanStrArr(ps.claimedAch),
        bountyCleared: cleanStrArr(ps.bountyCleared),
        villagerQuestsDone: cleanStrArr(ps.villagerQuestsDone),
        activeMeal: cleanMeal,
        formationLevels: cleanNumMap(ps.formationLevels, 0, 10),
        towerMilestonesClaimed: Array.isArray(ps.towerMilestonesClaimed) ? ps.towerMilestonesClaimed.map((x) => Number(x)).filter((x) => Number.isFinite(x)) : [],
        weeklyBossClaimed: cleanStrArr(ps.weeklyBossClaimed),
        dailyProgress: cleanNumMap(ps.dailyProgress, 0, 9999),
        dailyClaimed: cleanStrArr(ps.dailyClaimed),
        dailyMilestoneClaimed: cleanStrArr(ps.dailyMilestoneClaimed),
        elemFloors: { ...ds.elemFloors, ...cleanNumMap(ps.elemFloors, 0, 50) },
      };
    })(),
  };
  ensureDailyEconomyQuotas(out);
  return out;
}

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return sanitizeSaveObject(JSON.parse(raw));
  } catch {}
  return defaultSave();
}

function writeSave(s) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch {}
}

function backupCurrentSave(s) {
  try {
    localStorage.setItem(SAVE_BACKUP_KEY, JSON.stringify({
      savedAt: Date.now(),
      version: APP_VERSION,
      save: sanitizeSaveObject(s),
    }));
  } catch {}
}

function loadBackupSave() {
  try {
    const raw = localStorage.getItem(SAVE_BACKUP_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.save || typeof parsed.save !== 'object') return null;
    return { savedAt: Number(parsed.savedAt || 0), version: parsed.version || APP_VERSION, save: sanitizeSaveObject(parsed.save) };
  } catch {
    return null;
  }
}

function encodeSaveCode(s) {
  const json = JSON.stringify(s);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return 'DVG2:' + btoa(bin);
}

function decodeSaveCode(code) {
  const clean = String(code || '').trim();
  if (!clean.startsWith('DVG2:')) throw new Error('Mã lưu phải bắt đầu bằng DVG2:');
  const bin = atob(clean.slice(5));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const json = new TextDecoder().decode(bytes);
  const parsed = JSON.parse(json);
  if (!parsed || typeof parsed !== 'object') throw new Error('Dữ liệu bản lưu không hợp lệ');
  return sanitizeSaveObject(parsed);
}

function getMaxChapterReached(s) {
  const idx = Math.max(s.epIndex || 0, s.maxEpIndex || 0);
  if (idx >= ALL_EPISODES.length) return 28;
  return Number(ALL_EPISODES[idx]?.chapter) || 1;
}

function isRegionUnlocked(regionId) {
  return isRegionUnlockedByChapter(regionId, getMaxChapterReached(save), save.unlockAllRegions);
}

function formatGearStatComparison(item, equippedItem) {
  const itemStats = item?.stats || {};
  const eqStats = equippedItem?.stats || {};
  const keys = Array.from(new Set([...Object.keys(itemStats), ...Object.keys(eqStats)]));
  if (!keys.length) return item?.description || '';
  const parts = [];
  for (const k of keys) {
    const val = Number(itemStats[k]) || 0;
    const eqVal = Number(eqStats[k]) || 0;
    if (val === 0 && eqVal === 0) continue;
    const isPct = k.includes('Rate') || (val > 0 && val < 1) || (eqVal > 0 && eqVal < 1);
    const fmt = (n) => (isPct ? `${Math.round(n * 100)}%` : `${Math.round(n)}`);
    const lbl = STAT_LABELS[k] || k;
    const diff = val - eqVal;
    if (!equippedItem || equippedItem.id === item.id || Math.abs(diff) < 1e-6) {
      parts.push(`${lbl} +${fmt(val)}`);
    } else if (diff > 0) {
      parts.push(`${lbl} +${fmt(val)} <span class="stat-up">(+${fmt(diff)})</span>`);
    } else {
      parts.push(`${lbl} +${fmt(val)} <span class="stat-down">(${fmt(diff)})</span>`);
    }
  }
  return parts.join(' · ');
}

const save = loadSave();
const audio = new AudioEngine(); // 100% Silent mode

const el = (id) => document.getElementById(id);
const appRoot = el('app');
const hudLv = el('hud-lv');
const hudZone = el('hud-zone');
const hudSilver = el('hud-silver-val') || el('hud-silver');
const hudPower = el('hud-power');
const hudExpFill = el('hud-exp-fill');
const qtBadge = el('qt-badge');
const qtTitle = el('qt-title');
const qtHint = el('qt-hint');
const interactCta = el('interact-cta');
const ambientBubble = el('ambient-bubble');
const gameToast = el('game-toast');

const dlgOverlay = el('dialogue-overlay');
const dlgPortrait = el('dlg-portrait');
const dlgSpeaker = el('dlg-speaker');
const dlgRole = el('dlg-role');
const dlgCounter = el('dlg-counter');
const dlgText = el('dlg-text');
const dlgChoices = el('dlg-choices');
const dlgPrev = el('dlg-prev');
const dlgNext = el('dlg-next');
const dlgSkip = el('dlg-skip');

const prepOverlay = el('prep-overlay');
const prepTitle = el('prep-title');
const prepGrid = el('prep-grid');
const prepEnemies = el('prep-enemies');

const battleOverlay = el('battle-overlay');
const battleTitle = el('battle-title');
const drawerBackdrop = el('drawer-backdrop');
const drawerTitle = el('drawer-title');
const drawerBody = el('drawer-body');

let nearTarget = null;
let bubbleTimer = null;
let toastTimer = null;
let activeDialogue = null;
let pendingPrepEp = null;
let selectedUnitKey = 'hero';
let selectedJournalChapter = 1;
let partySubTab = 'board';
let bagSlotFilter = 'weapon';

let bauCuaFace = 'bau';
let bauCuaStake = 10;
let lastBauCuaResult = null;
let lastGachaResults = [];
let lastFishCatch = null;
let mazeState = { floor: 1, inRun: false, pendingBattle: null, lastLog: 'Chọn một lối đi trong Mật Khố để tiến sâu vào tầng 5.' };
let campSubTab = 'cook';
let gachaSubTab = 'hero';
let codexSubTab = 'ach';

function resetTransientSessionState() {
  activeSideMission = null;
  escortRunState = null;
  for (const k of Object.keys(escortPendingByTier)) delete escortPendingByTier[k];
  mazeState = { floor: 1, inRun: false, pendingBattle: null, lastLog: 'Chọn một lối đi trong Mật Khố để tiến sâu vào tầng 5.' };
}

function startNewGamePlus() {
  const maxCh = getMaxChapterReached(save);
  if (!canStartNewGamePlus(save, maxCh)) {
    showToast('Cần hoàn thành Chương 28 để mở khóa Tái Xuất Giang Hồ (NG+)!');
    return false;
  }
  backupCurrentSave(save);
  const nextCycle = Math.min(NG_PLUS_MAX_CYCLE, Math.max(0, Number(save.ngPlusCycle || 0)) + 1);
  save.ngPlusCycle = nextCycle;
  save.epIndex = 0;
  save.maxEpIndex = 0;
  save.ngPlusMaxEp = 0;
  save.decisions = {};
  save.karma = 0;
  save.openedTreasures = [];
  if (save.sideStats) {
    save.sideStats.campfireWarmth = false;
    save.sideStats.campfireDays = {};
  }
  resetTransientSessionState();
  writeSave(save);
  closeDrawer();
  overworld.syncEpisode(currentEpisode(), { reposition: true, snapCamera: true, forceBanner: true });
  syncFollowers();
  syncHud();
  showToast(`Tái Xuất Giang Hồ Vòng NG+${nextCycle}! Địch Lv.26–30+, thưởng +${nextCycle * 35}% Bạc (đã sao lưu bản cũ).`);
  return true;
}
let escortRunState = null;
const escortPendingByTier = {};

function currentEpisode() {
  return ALL_EPISODES[save.epIndex] || null;
}
function currentHeroAppearance(epOverride = null) {
  const ep = epOverride || currentEpisode() || ALL_EPISODES[ALL_EPISODES.length - 1];
  return resolveHeroAppearance({
    chapter: ep?.chapter || 1,
    epId: ep?.id || 'D01H01',
    sect: save?.skills?.sect || null,
    hasChosenSect: Boolean(save?.skills?.hasChosenSect),
    decisions: save?.decisions || null,
  });
}
const ENROLLMENT_EP_INDEX = Math.max(0, ALL_EPISODES.findIndex((e) => e.id === 'D02H10'));
function isSectEnrollmentUnlocked(s = save) {
  const reached = Math.max(Number(s?.epIndex) || 0, Number(s?.maxEpIndex) || 0);
  return reached >= ENROLLMENT_EP_INDEX;
}

function showToast(msg) {
  gameToast.textContent = msg;
  gameToast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => gameToast.classList.remove('show'), 2900);
}

function showBubble(speaker, text) {
  ambientBubble.innerHTML = `<strong>${escHtml(speaker)}:</strong> ${escHtml(text)}`;
  ambientBubble.classList.add('show');
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => ambientBubble.classList.remove('show'), 3200);
}

function syncFollowers() {
  if (!overworld) return;
  // v2.50.0: Trần Phong độc hành mặc định; CHỈ các đồng hành cốt truyện của hồi hiện tại mới đi theo
  const ep = ALL_EPISODES[save.epIndex || 0] || null;
  const storyIds = resolveStoryOverworldFollowers(ep, save);
  save.activeFollowers = storyIds;
  const list = storyIds.map((id) => {
    if (id === 'kha_van') return { id: 'kha_van', name: 'Kha Vân', sprite: 'kha_van' };
    const comp = COMPANIONS.find((c) => c.id === id);
    return {
      id,
      name: companionDisplayName(comp),
      sprite: chibiForCompanion(comp),
    };
  });
  overworld.setFollowers(list);
}

function canEnrollSectNow() {
  if (save?.skills?.hasChosenSect) return false;
  const enrollIdx = Math.max(0, ALL_EPISODES.findIndex((e) => e.id === 'D02H10'));
  const reachedIdx = Math.max(Number(save?.maxEpIndex || 0), Number(save?.epIndex || 0));
  return reachedIdx >= enrollIdx;
}

function syncHud() {
  const prog = computeHeroProgression(save);
  const totalFreePts = (prog.freeAttrPoints || 0) + (prog.freeSkillPoints || 0);
  const needsSect = canEnrollSectNow();
  hudLv.textContent = needsSect
    ? `Cấp ${save.level} · CHỌN PHÁI!`
    : `Cấp ${save.level}${totalFreePts > 0 ? ` · +${totalFreePts}` : ''}`;
  hudLv.style.color = needsSect ? '#fbbf24' : '';
  const shImg = el('skill-hero-img');
  const shTitle = el('skill-hero-title');
  if (shImg && prog.skillBar?.ultimate?.icon) shImg.src = prog.skillBar.ultimate.icon;
  if (shTitle && prog.skillBar?.ultimate?.name) shTitle.textContent = prog.skillBar.ultimate.name;
  hudSilver.textContent = `${save.silver}`;
  const xpNeed = Math.max(100, (save.level || 1) * 120);
  const xpPct = Math.max(0, Math.min(100, Math.round(((save.xp || 0) / xpNeed) * 100)));
  if (hudExpFill) hudExpFill.style.width = `${xpPct}%`;
  if (hudPower) {
    const fs = prog.fullStats || {};
    const heroAtk = Math.max(fs.physicalAtk || 0, fs.magicalAtk || 0, prog.atk || 30);
    const heroHp = fs.maxHp || prog.maxHp || 180;
    const heroDef = ((fs.physicalDef || 0) + (fs.magicalDef || 0)) * 0.5;
    const heroPower = Math.round(heroAtk * 4.2 + heroHp * 0.24 + heroDef * 2.1 + (save.forgeLv || 0) * 18);
    const squadCnt = 1 + (save.battleSquad?.length || 0);
    const squadPower = squadCnt * Math.round(45 + (save.level || 1) * 16);
    hudPower.textContent = `LC ${(heroPower + squadPower).toLocaleString('vi-VN')}`;
  }
  const heroAvatarImg = document.querySelector('#btn-open-hero .hero-avatar');
  const heroApp = currentHeroAppearance();
  if (heroAvatarImg && heroApp?.portraitUrl) heroAvatarImg.src = heroApp.portraitUrl;
  const maxChNow = getMaxChapterReached(save);
  if (overworld?.setHeroSect) {
    overworld.setHeroSect(save.skills?.sect || null, currentEpisode(), Boolean(save.skills?.hasChosenSect), save.decisions, maxChNow);
  }
  if (overworld?.setWorldContext) {
    overworld.setWorldContext({
      chapter: Math.max(maxChNow, currentEpisode()?.chapter || 1),
      karma: save.karma || 0,
      karmaTitle: karmaTitle(save.karma || 0),
      level: save.level || 1,
    });
  }
  const ep = getActiveOverworldEpisode();
  if (ep) {
    const hasAmbush = Boolean(overworld?.director?.triggerZone && !overworld.director.triggerZone.fired);
    if (ep.isBounty || ep.isVillagerQuest) {
      qtBadge.textContent = ep.isBounty ? `LỆNH TRUY NÃ · CHƯƠNG ${ep.chapter}` : `ỦY THÁC DÂN LÀNG · CHƯƠNG ${ep.chapter}`;
      qtTitle.textContent = ep.title;
      qtHint.textContent = overworld ? overworld.getTrackerHint() : 'Di chuyển tới điểm phục kích trên bản đồ';
    } else {
      const kindTxt = hasAmbush
        ? 'KHÁM PHÁ'
        : ep.kind === 'boss'
          ? 'BOSS'
          : ep.kind === 'battle'
            ? 'CHIẾN ĐẤU'
            : 'CỐT TRUYỆN';
      qtBadge.textContent = `CHƯƠNG ${ep.chapter} · HỒI ${ep.episode} (${kindTxt})`;
      qtTitle.textContent = ep.title;
      const curScId = overworld?.getActiveScene?.()?.id;
      const epScId = overworld?.director?.getEpisodeSceneId?.(ep);
      if (epScId && curScId && curScId !== epScId) {
        const SCENE_NAMES_VN = {
          inn: 'Quán Rồng Lửa (Vùng 1)',
          forge: 'Lò Rèn Thợ Bảy (Vùng 1)',
          arena: 'Sân Hội Làng (Vùng 1)',
          bamboo: 'Rừng Trúc Tây Bắc (Vùng 1)',
          east_pass: 'Đèo Đông (Vùng 1)',
          region2: 'Ngũ Đại Võ Viện (Vùng 2)',
          region2_hall: 'Điện Nghị Sự Ngũ Viện (Vùng 2)',
          region2_mountain: 'Đường Núi Tây Bắc (Vùng 2)',
          region3: 'Thương Cảng Thăng Long (Vùng 3)',
          region3_vault: 'Mật Các Kho Đông (Vùng 3)',
          region3_prison: 'Phòng Giam Đại Lao (Vùng 3)',
          region3_dock: 'Bến Sông Chương Dương (Vùng 3)',
          region4: 'Bến Sông Hồng (Vùng 4)',
          region4_haivan: 'Đỉnh Hải Vân & Đền Cổ Trận (Vùng 4)',
          region4_bacgiang: 'Bến Đò Bắc Giang (Vùng 4)',
          region5: 'Biên Ải Thiết Giáp (Vùng 5)',
          region5_refuge: 'Trại Tị Nạn Hậu Tuyến (Vùng 5)',
          region5_supply: 'Rừng Đá Lạng Sơn & Tiếp Tế (Vùng 5)',
          region6: 'Tuyệt Đỉnh Chi Lăng (Vùng 6)',
          region6_command: 'Đại Doanh Chỉ Huy Chi Lăng (Vùng 6)',
          region7: 'Bí Cảnh Huyết Đàn (Vùng 7)',
          region7_dawn: 'Đài Bình Minh Tây Bắc (Vùng 7)',
        };
        const destName = SCENE_NAMES_VN[epScId] || REGION_NAMES[epScId] || epScId;
        qtHint.textContent = `Đi tới ${destName} · Chạm để dẫn đường`;
      } else {
        qtHint.textContent = overworld ? overworld.getTrackerHint() : 'Chạm để tự dẫn đường tới mục tiêu';
      }
      selectedJournalChapter = ep.chapter;
    }
  } else {
    qtBadge.textContent = `HOÀN THÀNH ${ALL_EPISODES.length}/${ALL_EPISODES.length} HỒI`;
    qtTitle.textContent = 'Đại Việt Thanh Bình';
    qtHint.textContent = 'Tự do dạo 7 vùng bản đồ, gặp NPC hoạt động phụ hoặc mở Nhật Ký';
  }
  const mapDockBtn = document.querySelector('.dock-btn[data-tab="map"]');
  if (mapDockBtn && overworld) {
    const onWorld = overworld.getActiveScene()?.id === 'world';
    const lbl = mapDockBtn.querySelector('span');
    if (lbl) lbl.textContent = onWorld ? 'Vào Vùng' : 'Thế Giới';
    else mapDockBtn.textContent = onWorld ? 'Vào Vùng' : 'Thế Giới';
  }
  syncHudRedDots(prog);
}

function computeHudRedDots(prog = computeHeroProgression(save)) {
  ensureDailyEconomyQuotas(save);
  const ss = save.sideStats || {};
  const maxChNow = getMaxChapterReached(save);
  const heroDot = Boolean((prog.freeAttrPoints || 0) > 0 || (prog.freeSkillPoints || 0) > 0 || canEnrollSectNow());
  const forgeCost = 25 + (save.forgeLv || 0) * 20;
  const bagDot = Boolean(hasBetterGearInBag(save) || (save.silver || 0) >= forgeCost);
  const recruitedNonKv = (save.recruited || []).filter((id) => id && id !== 'kha_van');
  const canStarUp = recruitedNonKv.some((id) => {
    const st = getCompanionStars(save, id);
    if (st >= MAX_COMPANION_STARS) return false;
    return getCompanionShards(save, id) >= (STAR_SHARD_COST[st] || 999) && (save.silver || 0) >= (STAR_SILVER_COST[st] || 99999);
  });
  const emptySquadSlot = (save.battleSquad?.length || 0) < Math.min(4, recruitedNonKv.length);
  const partyDot = Boolean(canStarUp || emptySquadSlot);
  const weekKey = getVnWeekKey();
  const claimedBossIds = ss.weeklyBossWeek === weekKey && Array.isArray(ss.weeklyBossClaimed) ? ss.weeklyBossClaimed : [];
  const hasUnclaimedWeeklyBoss = WEEKLY_BOSSES.some((wb) =>
    (save.unlockAllRegions || maxChNow >= (wb.unlockChapter || 8)) && !claimedBossIds.includes(wb.id)
  );
  const fishLeft = Math.max(0, Number(ss.fishCastsLeft ?? 0));
  const mazeLeft = Math.max(0, Number(ss.mazeRunsLeft ?? 0));
  const afkSt = computeAfkChestStatus(save, maxChNow);
  const dailySum = getDailyMissionSummary(save);
  const questsDot = Boolean(dailySum.claimableCount > 0 || afkSt.elapsedMinutes >= 60);
  const activitiesDot = Boolean(questsDot || hasUnclaimedWeeklyBoss || fishLeft > 0 || mazeLeft > 0);
  return { hero: heroDot, bag: bagDot, party: partyDot, quests: questsDot, activities: activitiesDot };
}

function syncHudRedDots(prog) {
  const dots = computeHudRedDots(prog);
  const toggleDot = (node, on) => { if (node) node.classList.toggle('has-red-dot', Boolean(on)); };
  toggleDot(el('btn-open-hero'), dots.hero);
  toggleDot(document.querySelector('.dock-btn[data-tab="hero"]'), dots.hero);
  toggleDot(document.querySelector('.dock-btn[data-tab="bag"]'), dots.bag);
  toggleDot(document.querySelector('.dock-btn[data-tab="party"]'), dots.party);
  toggleDot(document.querySelector('.dock-btn[data-tab="quests"]'), dots.quests);
  toggleDot(el('btn-quick-activities'), dots.activities);
}

function grantRewards(silver, xp, label) {
  const safeSilver = Math.max(0, Math.round(Number(silver) || 0));
  const safeXp = Math.max(0, Math.round(Number(xp) || 0));
  save.silver = Math.max(0, Math.round((Number(save.silver) || 0) + safeSilver));
  if (save.level < 30) {
    save.xp = Math.max(0, Math.round((Number(save.xp) || 0) + safeXp));
    while (save.level < 30 && save.xp >= save.level * 120) {
      save.xp -= save.level * 120;
      save.level += 1;
      showToast(`Lên Cấp ${save.level}! Nhận +2 Điểm Tiềm Năng & +1 Kỹ Năng.`);
    }
    if (save.level >= 30) save.xp = 0;
  }
  writeSave(save);
  syncHud();
  if (label) {
    const parts = [];
    if (safeSilver > 0) parts.push(`+${safeSilver} Bạc`);
    if (safeXp > 0) parts.push(`+${safeXp} Kinh nghiệm`);
    showToast(parts.length ? `${label}: ${parts.join(', ')}` : label);
  }
}

function completeEpisode(ep) {
  ensureDailyEconomyQuotas(save);
  if (ep.isBounty) {
    save.sideStats.bountyKills = (save.sideStats.bountyKills || 0) + 1;
    if (!Array.isArray(save.sideStats.bountyCleared)) save.sideStats.bountyCleared = [];
    if (ep.bountyId && !save.sideStats.bountyCleared.includes(ep.bountyId)) {
      save.sideStats.bountyCleared.push(ep.bountyId);
    }
    if (save.sideStats.bountyRunsLeft > 0) {
      save.sideStats.bountyRunsLeft = Math.max(0, save.sideStats.bountyRunsLeft - 1);
      save.karma = (save.karma || 0) + (ep.karma || 3);
      const drop = rollBonusGearDrop(save, ep.gearChance || 0.35);
      let shardNote = '';
      const recComps = save.recruited.filter((id) => id !== 'kha_van');
      if (ep.shards > 0 && recComps.length) {
        const pickId = recComps[Math.floor(Math.random() * recComps.length)];
        save.compShards[pickId] = (save.compShards[pickId] || 0) + ep.shards;
        const cname = COMPANIONS.find((c) => c.id === pickId)?.name || 'Đồng hành';
        shardNote = ` & +${ep.shards} Mảnh ${cname}`;
      }
      grantRewards(
        ep.silver,
        ep.xp,
        `Hoàn thành ${ep.title} (+${ep.karma || 3} Danh vọng)${drop ? ` · Rơi [${drop.name}]` : ''}${shardNote}`
      );
    } else {
      grantRewards(0, 0, `Hoàn thành ${ep.title} (Hết lượt thưởng Truy Nã hôm nay)`);
    }
    return;
  }
  if (ep.isVillagerQuest) {
    if (!Array.isArray(save.sideStats.villagerQuestsDone)) save.sideStats.villagerQuestsDone = [];
    const firstTime = Boolean(ep.villagerQuestId && !save.sideStats.villagerQuestsDone.includes(ep.villagerQuestId));
    if (!firstTime) {
      grantRewards(0, 0, `Ôn lại ${ep.title} (Đã nhận thưởng ủy thác này)`);
      return;
    }
    save.sideStats.villagerQuestsDone.push(ep.villagerQuestId);
    save.karma = (save.karma || 0) + (ep.karma || 8);
    const foughtSquad = buildActiveSquadDescriptors(ep);
    const activeIds = foughtSquad.map((u) => (u.isHero ? 'hero' : u.isKv ? 'kha_van' : u.compId)).filter(Boolean);
    if (ep.affinityBonus > 0) {
      for (let i = 1; i < activeIds.length; i++) {
        addPairAffinity(save, 'hero', activeIds[i], ep.affinityBonus);
      }
    }
    const drop = rollBonusGearDrop(save, ep.gearChance || 0.45);
    let shardNote = '';
    const recComps = save.recruited.filter((id) => id !== 'kha_van');
    if (ep.shards > 0 && recComps.length) {
      const pickId = recComps[Math.floor(Math.random() * recComps.length)];
      save.compShards[pickId] = (save.compShards[pickId] || 0) + ep.shards;
      const cname = COMPANIONS.find((c) => c.id === pickId)?.name || 'Đồng hành';
      shardNote = ` & +${ep.shards} Mảnh ${cname}`;
    }
    grantRewards(
      ep.silver,
      ep.xp,
      `Xong ${ep.title} (+${ep.karma || 8} Danh vọng)${drop ? ` · Rơi [${drop.name}]` : ''}${shardNote}`
    );
    return;
  }
  if (ep.isWeeklyBoss) {
    if (ep.bossId && !save.sideStats.bossKills.includes(ep.bossId)) {
      save.sideStats.bossKills.push(ep.bossId);
    }
    const alreadyClaimedWeek = Boolean(ep.bossId && save.sideStats.weeklyBossClaimed.includes(ep.bossId));
    if (alreadyClaimedWeek) {
      grantRewards(0, 0, `Tái đấu thắng ${ep.title} (Đã nhận thưởng tuần này)`);
      return;
    }
    if (ep.bossId) save.sideStats.weeklyBossClaimed.push(ep.bossId);
    const drop = rollBonusGearDrop(save, 0.65);
    let shardNote = '';
    const recComps = save.recruited.filter((id) => id !== 'kha_van');
    if (recComps.length) {
      const pickId = recComps[Math.floor(Math.random() * recComps.length)];
      save.compShards[pickId] = (save.compShards[pickId] || 0) + 10;
      const cname = COMPANIONS.find((c) => c.id === pickId)?.name || 'Đồng hành';
      shardNote = ` & +10 Mảnh ${cname}`;
    }
    grantRewards(ep.silver, ep.xp, (drop ? `Hạ Boss Tuần & rơi [${drop.name}]` : `Hạ gục ${ep.title}`) + shardNote);
    return;
  }
  if (ep.isMazeBattle) {
    let drop = null;
    if (ep.mazeFloor >= MAZE_MAX_FLOOR) {
      save.sideStats.mazeClears = (save.sideStats.mazeClears || 0) + 1;
      drop = rollBonusGearDrop(save, 1.0);
      mazeState = {
        floor: 1,
        inRun: false,
        pendingBattle: null,
        lastLog: drop
          ? `Phá đảo 5 tầng Mê Cung! Rơi trang bị [${drop.name}] (${drop.slotLabel}).`
          : `Chúc mừng phá đảo trọn vẹn 5 tầng Mê Cung! (Tổng lần phá đảo: ${save.sideStats.mazeClears})`,
      };
    } else {
      mazeState = {
        floor: ep.mazeFloor + 1,
        inRun: true,
        pendingBattle: null,
        lastLog: `Đã dọn sạch phục kích tầng ${ep.mazeFloor}! Tiến lên tầng ${ep.mazeFloor + 1}.`,
      };
    }
    grantRewards(ep.silver, ep.xp, drop ? `Phá đảo Mê Cung · Rơi [${drop.name}]` : `Thắng Mê Cung Tầng ${ep.mazeFloor}`);
    writeSave(save);
    openDrawer('maze');
    return;
  }
  if (ep.isEscort) {
    save.sideStats.escortClears = (save.sideStats.escortClears || 0) + 1;
    if (ep.escortTierId && escortPendingByTier[ep.escortTierId]) {
      delete escortPendingByTier[ep.escortTierId];
    }
    escortRunState = null;
    if (save.sideStats.escortRunsLeft > 0) {
      save.sideStats.escortRunsLeft = Math.max(0, save.sideStats.escortRunsLeft - 1);
      const addH = Math.max(1, Number(ep.bonusHerb) || 1);
      save.sideStats.herbs = (save.sideStats.herbs || 0) + addH;
      const drop = rollBonusGearDrop(save, 0.35);
      grantRewards(
        ep.silver,
        ep.xp,
        `Áp tiêu thành công! +${addH} Thảo Dược${drop ? ` · Rơi [${drop.name}]` : ''}`
      );
    } else {
      grantRewards(0, 0, 'Áp tiêu hoàn tất (Đã hết lượt thưởng hôm nay)');
    }
    writeSave(save);
    openDrawer('escort');
    return;
  }
  if (ep.isArena) {
    const prevRank = arenaRankFor(save.sideStats.arenaPoints || 0);
    const gain = Number(ep.arenaPointsGain) || 35;
    save.sideStats.arenaPoints = (save.sideStats.arenaPoints || 0) + gain;
    save.sideStats.arenaWins = (save.sideStats.arenaWins || 0) + 1;
    const nextRank = arenaRankFor(save.sideStats.arenaPoints);
    const rankMsg = nextRank.id !== prevRank.id ? ` · Thăng hạng [${nextRank.name}]!` : '';
    if (save.sideStats.arenaRewardLeft > 0) {
      save.sideStats.arenaRewardLeft = Math.max(0, save.sideStats.arenaRewardLeft - 1);
      grantRewards(ep.silver, ep.xp, `Thắng Lôi Đài (+${gain} Điểm)${rankMsg}`);
    } else {
      grantRewards(0, 0, `Thắng Lôi Đài (+${gain} Điểm · Hết thưởng Bạc/KN hôm nay)${rankMsg}`);
    }
    writeSave(save);
    openDrawer('arena');
    return;
  }
  if (ep.isTower) {
    const fl = Number(ep.towerFloor) || 1;
    save.sideStats.towerFloor = Math.min(TOWER_MAX_FLOOR + 1, Math.max(save.sideStats.towerFloor || 1, fl + 1));
    const drop = fl % 5 === 0 ? rollBonusGearDrop(save, 0.5) : null;
    grantRewards(ep.silver, ep.xp, `Vượt Tháp Tầng ${fl}${drop ? ` · Rơi [${drop.name}]` : ''}`);
    writeSave(save);
    openDrawer('tower');
    return;
  }
  if (ep.isElemTower) {
    const ek = ep.elemKey || 'Kim';
    const fl = Number(ep.elemFloor) || 1;
    if (!save.sideStats.elemFloors) save.sideStats.elemFloors = { Kim: 1, Moc: 1, Thuy: 1, Hoa: 1, Tho: 1 };
    save.sideStats.elemFloors[ek] = Math.min(51, Math.max(save.sideStats.elemFloors[ek] || 1, fl + 1));
    const addH = Math.max(1, Number(ep.bonusHerb) || 1);
    save.sideStats.herbs = (save.sideStats.herbs || 0) + addH;
    grantRewards(ep.silver, ep.xp, `Vượt ${ep.title} (+${addH} Thảo Dược)`);
    writeSave(save);
    openDrawer('elem_tower');
    return;
  }
  if (ep.isDungeon) {
    grantRewards(ep.silver, ep.xp, `Hoàn thành ${ep.title}`);
    return;
  }

  const prevMaxCh = getMaxChapterReached(save);
  const ngCycle = Math.max(0, Number(save.ngPlusCycle || 0));
  const isFirstClear = ngCycle > 0
    ? save.epIndex >= (save.ngPlusMaxEp || 0)
    : save.epIndex >= (save.maxEpIndex || 0);
  save.epIndex = Math.min(ALL_EPISODES.length, save.epIndex + 1);
  save.maxEpIndex = Math.max(save.maxEpIndex || 0, save.epIndex);
  if (ngCycle > 0) save.ngPlusMaxEp = Math.max(save.ngPlusMaxEp || 0, save.epIndex);
  const newStoryComps = unlockStoryRecruitsUpTo(save, save.maxEpIndex, ALL_EPISODES);
  if (newStoryComps.length) {
    // Overworld followers follow story progression only (v2.50.0)
    syncFollowers();
    showToast(`Đồng hành cốt truyện gia nhập: ${newStoryComps.map((x) => x.name).join(', ')}!`);
  }
  const newMaxCh = getMaxChapterReached(save);

  if (isFirstClear) {
    if (save.sideStats.fishCastsLeft < FISHING_DAILY_LIMIT) {
      save.sideStats.fishCastsLeft = Math.min(FISHING_DAILY_LIMIT, save.sideStats.fishCastsLeft + 1);
    }
    const bossDrop = ep.kind === 'boss' ? rollBonusGearDrop(save, 0.55) : null;
    const ngSilverMul = 1 + ngCycle * 0.35;
    const ngXpMul = 1 + ngCycle * 0.25;
    grantRewards(
      Math.round((Number(ep.silver) || 0) * ngSilverMul),
      Math.round((Number(ep.xp) || 0) * ngXpMul),
      bossDrop
        ? `Thắng Boss Ch.${ep.chapter} · Rơi [${bossDrop.name}]`
        : ngCycle > 0
          ? `Hoàn thành Ch.${ep.chapter} Hồi ${ep.episode} (NG+${ngCycle})`
          : `Hoàn thành Ch.${ep.chapter} Hồi ${ep.episode}`
    );
  } else {
    writeSave(save);
    syncHud();
    showToast(`Ôn lại Ch.${ep.chapter} Hồi ${ep.episode} (Đã nhận thưởng lần đầu)`);
  }

  // Check if one or more World Map regions just cleared their Fog of War
  const newlyUnlockedRegions = [];
  if (newMaxCh > prevMaxCh) {
    for (const [rid, reqCh] of Object.entries(REGION_UNLOCK_CHAPTER)) {
      if (reqCh > prevMaxCh && reqCh <= newMaxCh) {
        newlyUnlockedRegions.push(rid);
      }
    }
    if (newlyUnlockedRegions.length) {
      overworld.triggerFogReveal(newlyUnlockedRegions);
      const firstName = REGION_NAMES[newlyUnlockedRegions[0]] || newlyUnlockedRegions[0];
      setTimeout(() => showToast(`Sương mù tan biến! Đã khai mở ${firstName}`), 1500);
    }
  }

  const openStoryEndingScreen = () => {
    const ending = resolveStoryEnding(save);
    if (!Array.isArray(save.unlockedEndings)) save.unlockedEndings = [];
    if (!save.unlockedEndings.includes(ending.key)) {
      save.unlockedEndings.push(ending.key);
      writeSave(save);
    }
    const endLines = [
      [ending.title, ending.subtitle],
      ...ending.lines.map(([sp, tx]) => [sp === 'Bạn' ? 'Trần Phong' : sp, String(tx || '')]),
    ];
    openDialogue(endLines, () => {
      overworld.syncEpisode(currentEpisode(), { reposition: true });
      syncFollowers();
      syncHud();
      showToast(`Đã mở khóa ${ending.title}!`);
    }, 'Kết thúc Đại Việt Kỳ Hiệp', false, null);
  };

  const finishTransition = () => {
    if (Number(ep?.chapter) >= 28 && !currentEpisode()) {
      openStoryEndingScreen();
      return;
    }
    const nextEp = currentEpisode();
    const curSceneId = overworld.getActiveScene()?.id;
    const nextSceneId = nextEp ? overworld.director.getEpisodeSceneId(nextEp) : null;
    const isCinematicForced = curSceneId === 'filmset' || !nextSceneId;

    const regionGroupOf = (sid) => {
      if (!sid) return '';
      if (['filmset', 'inn', 'forge', 'arena', 'bamboo', 'east_pass'].includes(sid)) return 'r1';
      const m = String(sid).match(/^(region\d+)/);
      return m ? m[1] : sid;
    };
    const isCrossRegionJump = Boolean(nextSceneId && curSceneId && regionGroupOf(nextSceneId) !== regionGroupOf(curSceneId));

    const SCENE_NAMES_VN = {
      inn: 'Quán Rồng Lửa (Vùng 1)',
      forge: 'Lò Rèn Thợ Bảy (Vùng 1)',
      arena: 'Sân Hội Làng (Vùng 1)',
      bamboo: 'Rừng Trúc (Vùng 1)',
      east_pass: 'Đèo Đông (Vùng 1)',
      region2: 'Ngũ Đại Võ Viện (Vùng 2)',
      region2_hall: 'Điện Nghị Sự Ngũ Viện (Vùng 2)',
      region2_mountain: 'Đường Núi Tây Bắc (Vùng 2)',
      region3: 'Thương Cảng Thăng Long (Vùng 3)',
      region3_vault: 'Mật Các Kho Đông (Vùng 3)',
      region3_prison: 'Phòng Giam Đại Lao (Vùng 3)',
      region3_dock: 'Bến Sông Chương Dương (Vùng 3)',
      region4: 'Bến Sông Hồng (Vùng 4)',
      region4_haivan: 'Đỉnh Hải Vân & Đền Cổ Trận (Vùng 4)',
      region4_bacgiang: 'Bến Đò Bắc Giang (Vùng 4)',
      region5: 'Biên Ải Thiết Giáp (Vùng 5)',
      region5_refuge: 'Trại Tị Nạn Hậu Tuyến (Vùng 5)',
      region5_supply: 'Rừng Đá Lạng Sơn & Tiếp Tế (Vùng 5)',
      region6: 'Tuyệt Đỉnh Chi Lăng (Vùng 6)',
      region6_command: 'Đại Doanh Chỉ Huy Chi Lăng (Vùng 6)',
      region7: 'Bí Cảnh Huyết Đàn (Vùng 7)',
      region7_dawn: 'Đài Bình Minh Tây Bắc (Vùng 7)',
    };

    if (!nextEp || isCinematicForced || nextSceneId === curSceneId) {
      overworld.syncEpisode(nextEp, { reposition: curSceneId === 'filmset' });
    } else if (isCrossRegionJump) {
      // Cross-region story beat (e.g. new chapter or hometown return): transition cleanly instead of stranding the player!
      overworld.syncEpisode(nextEp, { reposition: true });
      const destLabel = SCENE_NAMES_VN[nextSceneId] || REGION_NAMES[nextSceneId] || nextSceneId;
      showToast(`Chuyển cảnh tới ${destLabel} — ${nextEp.title}`);
    } else {
      // Sibling sub-map within the SAME region: keep player on current map to walk through the nearby portal!
      overworld.clearStoryStage();
      const destLabel = SCENE_NAMES_VN[nextSceneId] || REGION_NAMES[nextSceneId] || nextSceneId;
      showToast(`Hồi tiếp theo tại ${destLabel} — đi qua cổng hoặc chạm khung nhiệm vụ để dẫn đường!`);
    }
    overworld.setHeroSect(save.skills?.sect || null, nextEp, Boolean(save.skills?.hasChosenSect), save.decisions, getMaxChapterReached(save));
    syncFollowers();
    syncHud();
    if (canEnrollSectNow() && (ep?.id === 'D02H10' || ep?.episode === 1)) {
      heroSubTab = 'skills';
      openDrawer('hero');
      showToast('Giờ phút nhập môn Ngũ Viện! Chọn 1 môn phái duy nhất cho cả hành trình.');
    }
  };

  // Play canonical Chapter Transition Cutscene (25 cutscenes from ChapterCutscenesData.js)
  const cut = getChapterCutsceneByQuest(ep.id);
  if (cut && Array.isArray(cut.acts) && cut.acts.length) {
    const cutLines = [];
    if (cut.epigraph) {
      cutLines.push([cut.title || `CHƯƠNG ${ep.chapter}`, cut.epigraph.replace(/\{hero\}/g, 'Trần Phong')]);
    }
    for (const act of cut.acts) {
      const spk = String(act.speaker || 'Người kể').replace(/\{hero\}/g, 'Trần Phong');
      const txt = String(act.text || '').replace(/\{hero\}/g, 'Trần Phong').trim();
      if (txt) cutLines.push([spk, txt]);
    }
    if (cutLines.length) {
      openDialogue(cutLines, finishTransition, 'Sang chương mới', false, null);
      return;
    }
  }

  finishTransition();
}

function jumpToEpisode(index) {
  const clamped = Math.max(0, Math.min(ALL_EPISODES.length - 1, Number(index) || 0));
  const maxReached = Math.max(save.epIndex || 0, save.maxEpIndex || 0);
  if (!save.unlockAllRegions && clamped > maxReached) {
    showToast('Hồi này chưa mở! Hãy hoàn thành hồi hiện tại hoặc bật Mở Toàn Bộ 7 Vùng trong Hệ Thống.');
    return false;
  }
  activeSideMission = null;
  const prevMaxCh = getMaxChapterReached(save);
  save.epIndex = clamped;
  // Preserve highest progress when replaying older episodes
  save.maxEpIndex = Math.max(save.maxEpIndex || 0, save.epIndex);
  const newMaxCh = getMaxChapterReached(save);
  if (newMaxCh > prevMaxCh) {
    const unlocked = Object.entries(REGION_UNLOCK_CHAPTER)
      .filter(([, reqCh]) => reqCh > prevMaxCh && reqCh <= newMaxCh)
      .map(([rid]) => rid);
    if (unlocked.length) overworld.triggerFogReveal(unlocked);
  }
  writeSave(save);
  const ep = currentEpisode();
  overworld.syncEpisode(ep, { reposition: true, snapCamera: true, forceBanner: true });
  syncFollowers();
  syncHud();
  showToast(`Ch.${ep.chapter} · Hồi ${ep.episode}: ${ep.title}`);
  return true;
}

function triggerEpisodeNow() {
  const ep = getActiveOverworldEpisode();
  if (ep && !activeDialogue && battleOverlay.hidden && prepOverlay.hidden) {
    syncHud();
    startEpisode(ep);
  }
}

function companionDisplayName(comp) {
  if (!comp) return 'Đồng hành';
  return DAI_VIET_CAST_BY_ID[comp.id]?.name || comp.name;
}
function companionPortrait(comp) {
  if (!comp) return currentHeroAppearance().portraitUrl;
  const raw = comp.portrait || `assets/images/companions/${comp.id}.webp`;
  return raw.startsWith('./') || raw.startsWith('http') ? raw : `./${raw}`;
}

function buildActiveSquadDescriptors(ep = null) {
  const prog = computeHeroProgression(save);
  const party = resolveStoryPartyForEpisode(ep, save, COMPANIONS);
  const list = [
    {
      key: 'hero',
      name: 'Trần Phong',
      shortName: 'Phong',
      portrait: currentHeroAppearance().portraitUrl,
      role: prog.hasChosenSect ? `${prog.school.element} · ${prog.school.name.split('·')[0].trim()}` : 'Chưa nhập môn · MMA',
      isHero: true,
    },
  ];
  if (party.includeKv) {
    list.push({
      key: 'kv',
      name: 'Kha Vân',
      shortName: 'Kha Vân',
      portrait: './assets/images/portraits/kha_van.webp',
      role: 'Khống Chế · Tự Do',
      isKv: true,
    });
  }
  const fallbackCells = [
    { x: 1, y: 2 },
    { x: 2, y: 0 },
    { x: 2, y: 3 },
    { x: 0, y: 1 },
    { x: 0, y: 2 },
  ];
  const mandatorySet = new Set(party.mandatoryIds);
  const guestSet = new Set(party.guestCompanionIds);
  party.effectiveCompanionIds.forEach((cid, idx) => {
    const comp = COMPANIONS.find((c) => c.id === cid);
    if (!comp) return;
    const key = `c_${cid}`;
    if (!save.formation[key]) {
      save.formation[key] = fallbackCells[idx] || { x: 0, y: idx % 4 };
    }
    const chibi = chibiForCompanion(comp);
    const dvName = companionDisplayName(comp);
    const isStoryMandatory = mandatorySet.has(cid);
    const isStoryGuest = guestSet.has(cid);
    list.push({
      key,
      compId: cid,
      name: dvName,
      shortName: dvName.split(' ').slice(-1)[0],
      portrait: companionPortrait(comp),
      chibi,
      sect: comp.sect,
      role: isStoryMandatory ? `CỐT TRUYỆN · ${comp.role || 'Đồng hành'}` : (comp.role || 'Đồng hành'),
      ultName: comp.ultimate?.name || 'Tuyệt Kỹ Đồng Hành',
      isStoryMandatory,
      isStoryGuest,
    });
  });
  list._partyMeta = party;
  return list;
}

// === 4x4 TACTICAL FORMATION BOARD (UP TO 6 UNITS) ===
function renderFormationBoard(containerEl, ep = null) {
  containerEl.replaceChildren();
  const squad = buildActiveSquadDescriptors(ep);
  const partyMeta = squad._partyMeta;
  if (!squad.some((u) => u.key === selectedUnitKey)) selectedUnitKey = 'hero';

  if (ep && (partyMeta?.strictStorySquad || partyMeta?.kvAbsentReason || (partyMeta?.mandatoryIds?.length || 0) > 0)) {
    const note = document.createElement('div');
    note.className = 'synergy-pill';
    note.style.marginBottom = '8px';
    note.style.border = partyMeta?.strictStorySquad ? '1px solid rgba(251, 191, 36, 0.8)' : '1px solid rgba(244, 201, 107, 0.45)';
    note.style.background = partyMeta?.strictStorySquad ? 'rgba(251, 191, 36, 0.16)' : 'rgba(244, 201, 107, 0.1)';
    note.style.padding = '7px 10px';
    note.style.borderRadius = '10px';
    const parts = [];
    if (partyMeta?.strictStorySquad) {
      parts.push(`<strong style="color:#fde68a">KHÓA ĐỘI HÌNH CỐT TRUYỆN:</strong> <span style="color:#fef3c7">${partyMeta.strictSquadReason || 'Khóa toàn bộ đồng đội chiêu mộ khác trong phân cảnh này.'}</span>`);
      parts.push(`<span style="color:#cbd5e1">Xuất trận cố định: ${squad.length}/${partyMeta.maxUnits || squad.length} tướng (chạm ô 4×4 để đổi vị trí).</span>`);
    } else {
      if (partyMeta.mandatoryIds.length) {
        const names = partyMeta.mandatoryIds
          .map((cid) => companionDisplayName(COMPANIONS.find((c) => c.id === cid)))
          .join(', ');
        parts.push(`<strong style="color:#fde68a">Đồng hành cốt truyện xuất chiến:</strong> ${names}`);
      }
      if (partyMeta.kvAbsentReason) {
        parts.push(`<span style="color:#fca5a5">${partyMeta.kvAbsentReason}</span>`);
      }
      parts.push(`<span style="color:#cbd5e1">Đội hình trận này: ${squad.length}/6 tướng.</span>`);
    }
    note.innerHTML = parts.join(' · ');
    containerEl.appendChild(note);
  }

  const isStrict = Boolean(partyMeta?.strictStorySquad);
  const advRow = document.createElement('div');
  advRow.className = 'prep-advisor-row';
  const advBtn = document.createElement('button');
  advBtn.type = 'button';
  advBtn.className = 'jump-btn cinematic';
  advBtn.textContent = isStrict ? 'Xếp vị trí tối ưu' : 'Đề xuất đội & Trận';
  advBtn.addEventListener('click', () => {
    if (!isStrict) {
      const recIds = recommendBattleSquad(save, COMPANIONS, 4);
      if (recIds.length) save.battleSquad = recIds;
    }
    const freshSquad = buildActiveSquadDescriptors(ep);
    const cells = recommendFormationCells(freshSquad);
    Object.assign(save.formation, cells);
    writeSave(save);
    syncHud();
    showToast(isStrict ? 'Đã xếp vị trí 4×4 tối ưu!' : `Đã đề xuất đội mạnh nhất (${freshSquad.length} tướng) & xếp trận 4×4!`);
    if (ep && !prepOverlay.hidden && pendingPrepEp === ep) {
      openBattlePrep(ep);
    } else {
      renderFormationBoard(containerEl, ep);
    }
  });
  const advMeta = document.createElement('span');
  advMeta.className = 'prep-advisor-meta';
  advMeta.textContent = isStrict
    ? 'Đội hình cốt truyện cố định · Tự động tối ưu ô đứng'
    : 'Tự chọn Tank trước · DPS/Hồi máu sau theo lực chiến';
  advRow.append(advMeta, advBtn);
  containerEl.appendChild(advRow);

  const bar = document.createElement('div');
  bar.className = 'unit-selector-bar';
  bar.style.flexWrap = 'wrap';
  for (const u of squad) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `unit-sel-btn${selectedUnitKey === u.key ? ' active' : ''}`;
    btn.style.minWidth = '46%';
    const storyTag = u.isStoryMandatory ? ' <em style="font-style:normal;color:#fbbf24;font-size:10px">[CỐT TRUYỆN]</em>' : '';
    btn.innerHTML = `<img src="${u.portrait}" alt="${u.name}" /><div><strong>${u.name}${storyTag}</strong><span>${u.role}</span></div>`;
    btn.addEventListener('click', () => {
      selectedUnitKey = u.key;
      renderFormationBoard(containerEl, ep);
    });
    bar.appendChild(btn);
  }
  containerEl.appendChild(bar);

  const board = document.createElement('div');
  board.className = 'board-4x4';
  for (let y = 0; y < GRID_ROWS; y++) {
    for (let x = 0; x < HOME_COLS; x++) {
      const occUnit = squad.find((u) => save.formation[u.key]?.x === x && save.formation[u.key]?.y === y) || null;
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = `board-cell${occUnit ? ' occupied' : ''}${x === 3 ? ' front-col' : ''}`;
      if (occUnit) {
        cell.innerHTML = `<img src="${occUnit.portrait}" alt="${escHtml(occUnit.name)}" /><span class="cell-name">${escHtml(occUnit.shortName)}</span>`;
      } else {
        cell.innerHTML = `<span class="cell-coord">${x === 3 ? 'Tuyến đầu' : x === 0 ? 'Hậu quân' : `${x + 1}-${y + 1}`}</span>`;
      }
      cell.addEventListener('click', () => {
        const curPos = save.formation[selectedUnitKey] ? { ...save.formation[selectedUnitKey] } : { x: 0, y: 0 };
        if (occUnit && occUnit.key !== selectedUnitKey) {
          save.formation[occUnit.key] = curPos;
        }
        save.formation[selectedUnitKey] = { x, y };
        writeSave(save);
        renderFormationBoard(containerEl, ep);
      });
      board.appendChild(cell);
    }
  }
  containerEl.appendChild(board);

  const mappedForAdvice = squad.map((u) => {
    const r = String(u.role || '').toLowerCase();
    const normRole = /tank|đỡ đòn|chống chịu|tiên phong|hộ vệ|đấu sĩ/.test(r)
      ? 'Tank'
      : /healer|hồi phục|trị liệu/.test(r)
        ? 'Healer'
        : /ranged|tầm xa|ám khí|hỗ trợ/.test(r)
          ? 'RangedDPS'
          : 'Fighter';
    return {
      name: u.shortName || u.name,
      role: normRole,
      position: save.formation[u.key] || { x: 0, y: 0 },
      skills: { a: { dmgMultiplier: 1 } },
    };
  });
  const advNotes = formationAdvice(mappedForAdvice);
  if (advNotes.length) {
    const tip = document.createElement('div');
    tip.className = 'formation-advice-pill';
    tip.textContent = `Cố vấn trận pháp: ${advNotes[0]}`;
    containerEl.appendChild(tip);
  }
}

// === SUB-MAP QUICK RETURN & CAMPFIRE GATHERING (v2.61.0) ===
const SUBMAP_PARENT_HUB = Object.freeze({
  forge: 'inn',
  arena: 'inn',
  bamboo: 'inn',
  east_pass: 'inn',
  region2_hall: 'region2',
  region2_mountain: 'region2',
  region3_vault: 'region3',
  region3_dock: 'region3',
  region3_prison: 'region3',
  region4_haivan: 'region4',
  region4_bacgiang: 'region4',
  region5_refuge: 'region5',
  region5_supply: 'region5',
  region6_command: 'region6',
  region7_dawn: 'region7',
});
const btnSubmapReturn = el('btn-submap-return');
const btnCampfireTalk = el('btn-campfire-talk');
let activeNearCampfire = null;
let activeSubmapParent = null;

function syncFloatingMapBtns(sceneId) {
  activeSubmapParent = SUBMAP_PARENT_HUB[sceneId] || null;
  if (btnSubmapReturn) {
    const busy = Boolean(activeDialogue || !battleOverlay.hidden || !prepOverlay.hidden || !drawerBackdrop.hidden || overworld?.director?.isCutsceneActive?.());
    btnSubmapReturn.hidden = !activeSubmapParent || busy;
  }
  if (btnCampfireTalk) {
    const busy = Boolean(activeDialogue || !battleOverlay.hidden || !prepOverlay.hidden || !drawerBackdrop.hidden || overworld?.director?.isCutsceneActive?.());
    btnCampfireTalk.hidden = !activeNearCampfire || busy;
  }
}

btnSubmapReturn?.addEventListener('click', () => {
  if (!activeSubmapParent) return;
  overworld.teleportToScene(activeSubmapParent);
  syncFollowers();
  syncHud();
  showToast(`Đã quay về khu vực chính: ${REGION_NAMES[activeSubmapParent] || 'Bản đồ chính'}.`);
});

btnCampfireTalk?.addEventListener('click', () => {
  if (!activeNearCampfire || activeDialogue) return;
  const ep = currentEpisode();
  const sc = overworld.getActiveScene();
  const activeIds = ['kha_van', ...(save.battleSquad || []).slice(0, 3)].filter((id) => id && id !== 'hero');
  const lines = buildCampfireDialogue(activeIds, {
    chapter: ep?.chapter || 1,
    epTitle: ep?.title || '',
    sceneName: sc?.label || activeNearCampfire.label || 'Lửa Trại',
  });
  const sceneKey = `${sc?.id || 'inn'}_${getVnDayKey()}`;
  openDialogue(lines, () => {
    if (!save.sideStats) save.sideStats = {};
    if (!save.sideStats.campfireDays || typeof save.sideStats.campfireDays !== 'object') {
      save.sideStats.campfireDays = {};
    }
    const firstToday = !save.sideStats.campfireDays[sceneKey];
    save.sideStats.campfireDays[sceneKey] = true;
    save.sideStats.campfireWarmth = true;
    if (firstToday) {
      const affTargets = activeIds.slice(0, 3);
      for (const cid of affTargets) addPairAffinity(save, 'hero', cid, 3);
      writeSave(save);
      showToast('Họp Lửa Trại: +3 Hữu Hảo đồng hành & Hơi Ấm Zippo (+10 Nộ đầu trận kế tiếp)!');
    } else {
      writeSave(save);
      showToast('Hơi Ấm Lửa Trại (Zippo) đã sẵn sàng: Toàn đội +10 Nộ đầu trận kế tiếp!');
    }
    syncHud();
  }, 'Đứng dậy lên đường', false, null);
});

// === OVERWORLD ENGINE ===
const overworld = new OverworldEngine(el('world-canvas'), audio, {
  getEpisode: () => getActiveOverworldEpisode(),
  isRegionUnlocked: (rid) => isRegionUnlocked(rid),
  getTreasures: (sid) => getTreasuresForScene(sid, save.openedTreasures),
  onZoneChange: (label, sceneId) => {
    if (hudZone.textContent !== label) hudZone.textContent = label;
    syncFloatingMapBtns(sceneId || overworld.getActiveScene()?.id);
  },
  onCampfireState: (nearCf) => {
    activeNearCampfire = nearCf || null;
    syncFloatingMapBtns(overworld.getActiveScene()?.id);
  },
  onCutsceneChange: (active) => {
    appRoot.classList.toggle('cutscene-mode', active);
    syncFloatingMapBtns(overworld.getActiveScene()?.id);
  },
  onTriggerEpisode: () => triggerEpisodeNow(),
  onRequestBanter: (memberIds, recentIds) => pickPartyBanter(memberIds, save, recentIds, currentEpisode()?.chapter || 1),
  onBanterComplete: (banter) => {
    if (!banter?.idA || !banter?.idB) return;
    const res = addPairAffinity(save, banter.idA, banter.idB, 2);
    writeSave(save);
    if (res?.leveledUp) {
      const nA = getCharacterProfile(banter.idA).name;
      const nB = getCharacterProfile(banter.idB).name;
      showToast(`Hữu hảo ${nA} & ${nB} đạt mức: ${res.tier.label}`);
    }
  },
  onNearChange: (target) => {
    nearTarget = target;
    const ep = currentEpisode();
    if (target && !activeDialogue && battleOverlay.hidden && prepOverlay.hidden && drawerBackdrop.hidden && !overworld.director.isCutsceneActive()) {
      interactCta.classList.add('show');
      if (target.kind === 'treasure') {
        interactCta.classList.remove('battle');
        interactCta.textContent = `Mở Rương Ẩn: ${target.item.name}`;
      } else if (target.kind === 'facility') {
        const locked = target.item.regionId && !isRegionUnlocked(target.item.regionId);
        interactCta.classList.toggle('battle', !locked && (target.item.action === 'view:weekly_boss' || target.item.action === 'view:maze'));
        if (locked) {
          const req = REGION_UNLOCK_CHAPTER[target.item.regionId] || 1;
          interactCta.textContent = `Sương mù che phủ (Mở ở Ch.${req})`;
        } else {
          interactCta.textContent = target.item.cta || `Mở: ${target.item.name}`;
        }
      } else if (target.kind === 'ambient') {
        interactCta.classList.remove('battle');
        interactCta.textContent = `Trò chuyện · ${target.item.name}`;
      } else if (target.kind === 'prop') {
        interactCta.classList.remove('battle');
        interactCta.textContent = `Kiểm tra: ${target.item.name}`;
      } else {
        const npc = target.item;
        const targetId = overworld.director.targetNpc || ep?.targetNpc;
        const isTarget = ep && npc.id === targetId && !overworld.director.triggerZone;
        const isBattle = isTarget && (ep.kind === 'battle' || ep.kind === 'boss');
        interactCta.classList.toggle('battle', isBattle);
        interactCta.textContent = isBattle
          ? `Khiêu chiến: ${npc.name}`
          : isTarget
            ? `Hồi ${ep.episode}: Gặp ${npc.name}`
            : `Trò chuyện: ${npc.name}`;
      }
    } else {
      interactCta.classList.remove('show');
    }
  },
  onInteractFacility: (fac) => {
    if (!fac) return;
    if (fac.action === 'portal') {
      overworld.openWorldMap();
      syncHud();
      showToast('Đã ra Đại Bản Đồ Thế Giới — vùng chưa tới chương sẽ bị sương mù che phủ');
    } else if (fac.action.startsWith('enter:')) {
      const targetRegion = fac.action.slice(6);
      if (!isRegionUnlocked(targetRegion)) {
        const req = REGION_UNLOCK_CHAPTER[targetRegion] || 1;
        showToast(`Vùng này đang bị sương mù che phủ! Hoàn thành tới Chương ${req} để khai mở (hoặc bật Chế độ Tự Do trong Hệ Thống).`);
        return;
      }
      const ep = currentEpisode();
      const epSceneId = ep ? overworld.director.getEpisodeSceneId(ep) : null;
      if (ep && targetRegion === epSceneId) {
        overworld.syncEpisode(ep, { reposition: true, snapCamera: true, forceBanner: true });
      } else {
        overworld.teleportToScene(targetRegion);
      }
      syncFollowers();
      syncHud();
    } else if (fac.action === 'view:equipment') openDrawer('bag');
    else if (fac.action === 'view:tavern') openDrawer('tavern');
    else if (fac.action === 'view:dungeons') openDrawer('dungeons');
    else if (fac.action === 'view:baucua') openDrawer('baucua');
    else if (fac.action === 'view:gacha') openDrawer('gacha');
    else if (fac.action === 'view:sect_master') { heroSubTab = 'skills'; openDrawer('hero'); }
    else if (fac.action === 'view:codex') openDrawer('codex');
    else if (fac.action === 'view:fishing') openDrawer('fishing');
    else if (fac.action === 'view:maze') openDrawer('maze');
    else if (fac.action === 'view:weekly_boss') openDrawer('weekly_boss');
    else if (fac.action === 'view:bounties') openDrawer('bounties');
    else if (fac.action === 'view:escort') openDrawer('escort');
    else if (fac.action === 'view:camp') openDrawer('camp');
    else if (fac.action === 'view:arena') openDrawer('arena');
    else if (fac.action === 'view:tower') openDrawer('tower');
    else if (fac.action === 'view:elem_tower') openDrawer('elem_tower');
    else openDrawer('bag');
  },
  onPortalTransition: (portal) => {
    if (!portal) return;
    const ep = currentEpisode();
    const epSceneId = ep ? overworld.director.getEpisodeSceneId(ep) : null;
    if (ep && epSceneId === portal.toScene) {
      overworld.syncEpisode(ep, { reposition: false, snapCamera: true, forceBanner: true, skipAutoCutscene: true });
      if (Number.isFinite(portal.spawnX) && Number.isFinite(portal.spawnY)) {
        const sc = overworld.getActiveScene();
        const b = sc.bounds;
        overworld.player.x = Math.max(b.minX + 10, Math.min(b.maxX - 10, portal.spawnX));
        overworld.player.y = Math.max(b.minY + 10, Math.min(b.maxY - 10, portal.spawnY));
        overworld.portalCooldown = 1.25;
        overworld.resetFollowersNearPlayer();
        const clamped = overworld.clampCamera(overworld.player.x, overworld.player.y, overworld.cam.zoom);
        overworld.cam.x = clamped.x;
        overworld.cam.y = clamped.y;
      }
    } else {
      overworld.teleportToScene(portal.toScene, {
        spawnX: portal.spawnX,
        spawnY: portal.spawnY,
        fromPortal: true,
      });
    }
    syncFollowers();
    syncHud();
  },
  onPortalLocked: (portal) => {
    const req = REGION_UNLOCK_CHAPTER[portal?.reqRegion] || 1;
    showToast(`Lối sang ${portal?.label || 'khu vực mới'} mở khóa ở Chương ${req} (hoặc bật Chế độ Tự Do trong Hệ Thống).`);
  },
  onInteractAmbientNpc: (npc) => {
    if (!npc || activeDialogue || !battleOverlay.hidden) return;
    const ctx = {
      chapter: Math.max(getMaxChapterReached(save), currentEpisode()?.chapter || 1),
      karma: save.karma || 0,
      karmaTitle: karmaTitle(save.karma || 0),
      level: save.level || 1,
    };
    const lines = getAmbientDialogue(npc, ctx, npc.dialogueIdx || 0);
    npc.dialogueIdx = (npc.dialogueIdx || 0) + 1;
    openDialogue(lines, () => {}, 'Tạm biệt', false, null);
  },
  onInteractNpc: (npc) => {
    const ep = currentEpisode();
    const tz = overworld.director.triggerZone;
    if (tz && !tz.fired && tz.autoTargetNpc === npc.id) {
      tz.fired = true;
      overworld.director.startCutscene(tz.cutscene, overworld.player, audio, () => triggerEpisodeNow());
      return;
    }
    const targetId = overworld.director.targetNpc || ep?.targetNpc;
    if (ep && npc.id === targetId) startEpisode(ep);
    else showBubble(npc.name, npc.ambient || '...');
  },
  onInteractProp: (prop) => {
    const tz = overworld.director.triggerZone;
    if (prop.target && tz && !tz.fired) {
      tz.fired = true;
      overworld.director.startCutscene(tz.cutscene, overworld.player, audio, () => triggerEpisodeNow());
      return;
    }
    showBubble(prop.name, prop.hint || 'Không có gì bất thường.');
  },
  onInteractTreasure: (tr) => {
    if (!tr || !tr.id) return;
    if (!Array.isArray(save.openedTreasures)) save.openedTreasures = [];
    if (save.openedTreasures.includes(tr.id)) {
      showToast('Rương ẩn này đã được mở.');
      return;
    }
    save.openedTreasures.push(tr.id);
    if (!save.sideStats) save.sideStats = defaultSideStats();
    save.sideStats.fishStock = Math.max(0, Number(save.sideStats.fishStock || 0)) + (tr.fish || 0);
    save.sideStats.herbs = Math.max(0, Number(save.sideStats.herbs || 0)) + (tr.herbs || 0);
    grantRewards(tr.silver || 0, tr.xp || 0, tr.name);
    const extra = [tr.fish ? `+${tr.fish} Cá` : '', tr.herbs ? `+${tr.herbs} Thảo Dược` : ''].filter(Boolean).join(' · ');
    showToast(`Mở [${tr.name}] (${save.openedTreasures.length}/${SUBMAP_TREASURES.length}): +${tr.silver}B · +${tr.xp}XP${extra ? ` · ${extra}` : ''}!`);
    nearTarget = null;
    interactCta.classList.remove('show');
    syncHud();
  },
  onTapCompanion: (follower) => {
    if (!follower || activeDialogue || !battleOverlay.hidden) return;
    const cid = follower.id || 'kha_van';
    const aff = getPairAffinity(save, 'hero', cid);
    const sc = overworld.getActiveScene();
    const greeting = buildFollowerGreeting(cid, {
      chapter: Math.max(getMaxChapterReached(save), currentEpisode()?.chapter || 1),
      sceneName: sc?.name || 'Quán Rồng Lửa',
      affinity: aff,
    });
    showBubble(follower.name || 'Đồng hành', greeting);
  },
});

// === BATTLE & PRE-BATTLE STAGING (UP TO 6 ALLIES) ===
const battle = new BattleEngine(el('battle-canvas'), overworld.maps.ch1, audio, {
  logEl: el('battle-log'),
  roundEl: el('battle-round'),
  skillsEl: el('battle-skills'),
  buffsEl: el('battle-buffs'),
  buffsBtn: el('btn-battle-buffs'),
  orderBtn: el('btn-battle-order'),
  pauseBtn: el('btn-battle-pause'),
  inspectEl: el('battle-inspect'),
  btnHero: el('skill-hero'),
  btnKv: el('skill-kv'),
  btnBond: el('btn-bond-combo'),
  bondImgA: el('bond-img-a'),
  bondImgB: el('bond-img-b'),
  bondImgC: el('bond-img-c'),
  bondTitle: el('bond-combo-title'),
  bondSub: el('bond-combo-sub'),
  bondFill: el('bond-combo-fill'),
  heroSub: el('skill-hero-sub'),
  kvSub: el('skill-kv-sub'),
  resultEl: el('battle-result'),
  resultBanner: el('battle-result-banner'),
  resultMeta: el('battle-result-meta'),
  resultMsg: el('battle-result-msg'),
  resultMvp: el('battle-result-mvp'),
  resultStats: el('battle-result-stats'),
  resultTips: el('battle-result-tips'),
  btnContinue: el('btn-battle-continue'),
  btnRetry: el('btn-battle-retry'),
  onDefeatShortcut: (tabKey) => {
    closeBattle(false);
    openDrawer(tabKey);
  },
});

let activeBattleEp = null;
let activeSideMission = null;

function getActiveOverworldEpisode() {
  return activeSideMission || currentEpisode();
}

function exitSideMissionToStory(toastMsg = null) {
  activeSideMission = null;
  const mainEp = currentEpisode();
  overworld.syncEpisode(mainEp, { reposition: true, snapCamera: true, forceBanner: true, skipAutoCutscene: true });
  syncFollowers();
  syncHud();
  if (toastMsg) showToast(toastMsg);
}

function estimateSquadCombatPower(ep = null) {
  const prog = computeHeroProgression(save);
  const fs = prog.fullStats || {};
  const heroPow = Math.round(
    (fs.maxHp || 1200) * 0.22 +
    Math.max(fs.physicalAtk || 80, fs.magicalAtk || 80) * 4.5 +
    ((fs.physicalDef || 40) + (fs.magicalDef || 40)) * 2.2 +
    (fs.critRate || 0.1) * 1000 +
    (fs.dodgeRate || 0.05) * 800
  );
  const squad = buildActiveSquadDescriptors(ep);
  const lv = Math.max(1, Number(save.level) || 1);
  let total = heroPow;
  for (const u of squad) {
    if (u.isHero) continue;
    const stars = u.compId ? Math.max(1, Number(save.compStars?.[u.compId] || 1)) : 1;
    const starMul = 1 + (stars - 1) * 0.16;
    const tierMul = u.compId ? (1 + ((COMPANIONS.find((c) => c.id === u.compId)?.tier || 2) - 1) * 0.07) : 1.05;
    total += Math.round((880 + lv * 145) * starMul * tierMul);
  }
  const activeForm = computeActiveFormationBuff(save.sideStats);
  if (activeForm?.level) total = Math.round(total * (1 + activeForm.level * 0.035));
  if (save.sideStats?.activeMeal) total = Math.round(total * 1.12);
  const compUnits = squad.filter((u) => u.compId);
  const syn = computeSquadSynergies(save, compUnits);
  if (syn.active?.length) total = Math.round(total * (1 + Math.min(0.18, syn.active.length * 0.05)));
  return total;
}

function estimateRecommendedPower(ch, isBossFight, isStoryDuel, ep) {
  const explicitLv = Number(ep?.battlePack?.enemyLevel || 0);
  const effCh = explicitLv > 0 ? Math.min(28, Math.max(1, Math.round(explicitLv * 0.6))) : Math.max(1, Math.min(28, ch));
  if (effCh === 1) return isBossFight ? 2000 : 1500;
  if (isStoryDuel) return Math.round((2400 + effCh * 490) * (effCh >= 25 ? 1.15 : 0.92));
  const base = 2400 + (effCh - 1) * 1420;
  return Math.round(base * (isBossFight ? 1.28 : 0.94));
}

function renderSynergyBox(container, ep = null) {
  const squad = buildActiveSquadDescriptors(ep);
  const includeKv = squad._partyMeta ? squad._partyMeta.includeKv : true;
  const compUnits = squad.filter((u) => u.compId);
  const syn = computeSquadSynergies(save, compUnits);
  const box = document.createElement('div');
  box.className = 'synergy-box';
  if (syn.active.length) {
    box.innerHTML = `<div class="synergy-head">Kích Duyên &amp; Trận Pháp (${syn.active.length} đang bật)</div>` +
      syn.active.map((s) => `<div class="synergy-pill"><strong>[${s.kind}] ${s.name}:</strong> ${s.desc}</div>`).join('');
  } else {
    box.innerHTML = '<div class="synergy-head">Kích Duyên &amp; Trận Pháp (Chưa kích hoạt)</div><div class="synergy-pill muted">Xếp đủ 2+ đồng môn hoặc cặp phái (Thiếu Lâm+Võ Đang, Cái Bang+Đường Môn, Võ Đang+Nga Mi...) để kích hoạt buff toàn đội.</div>';
  }
  const activeBond = resolveActiveBondCombo(
    save,
    compUnits.map((u) => ({ id: u.compId, name: u.name, sect: u.sect })),
    currentHeroAppearance().portraitUrl,
    includeKv,
  );
  if (activeBond) {
    const bRow = document.createElement('div');
    bRow.className = 'prep-bond-row' + (activeBond.unlocked ? '' : ' locked');
    const avatarsHtml = (activeBond.portraits || [activeBond.portraitA, activeBond.portraitB])
      .filter(Boolean)
      .map((src) => `<img src="${src}" alt="" />`)
      .join('');
    if (activeBond.unlocked) {
      const bonusTxt = activeBond.bonusPct > 0
        ? ` · ${activeBond.tier.label} (+${activeBond.bonusPct}%)`
        : ` · ${activeBond.tier.label}`;
      bRow.innerHTML = `<div class="bond-combo-avatars">${avatarsHtml}</div><div style="flex:1;min-width:0;"><div style="font-size:11.5px;font-weight:800;color:#fde68a;">Hợp Kích (${activeBond.memberCount} tướng): ${activeBond.name}${bonusTxt} · ${activeBond.vfxLabel}</div><p>${activeBond.description}</p></div>`;
    } else {
      bRow.innerHTML = `<div class="bond-combo-avatars" style="opacity:0.65;">${avatarsHtml}</div><div style="flex:1;min-width:0;"><div style="font-size:11.5px;font-weight:800;color:#cbd5e1;">Hợp Kích Chưa Mở (${activeBond.memberCount} tướng): ${activeBond.name}</div><p style="color:#fcd34d;">Cần đạt tối thiểu ${activeBond.requiredAffinity} điểm Duyên Phận giữa các tướng trong nhóm (hiện có ${activeBond.currentAffinity}/${activeBond.requiredAffinity}). Hãy chiến đấu chung, ăn tại Lửa Trại hoặc tặng quà để mở khóa.</p></div>`;
    }
    box.appendChild(bRow);
  } else {
    const hint = document.createElement('div');
    hint.className = 'synergy-pill muted';
    hint.textContent = 'Hợp Kích: Xếp đủ 2–3 tướng thuộc cùng nhóm Hợp Kích và đạt đủ điểm Duyên Phận để kích hoạt tuyệt chiêu liên thủ.';
    box.appendChild(hint);
  }
  const activeForm = computeActiveFormationBuff(save.sideStats);
  if (activeForm) {
    const fDiv = document.createElement('div');
    fDiv.className = 'synergy-pill';
    fDiv.innerHTML = `<strong>[Trận Pháp] ${activeForm.name} Lv.${activeForm.level}:</strong> Đang kích hoạt cho toàn đội.`;
    box.appendChild(fDiv);
  }
  if (save.sideStats?.activeMeal) {
    const mDiv = document.createElement('div');
    mDiv.className = 'synergy-pill';
    mDiv.style.color = '#86efac';
    mDiv.innerHTML = `<strong>[Lửa Trại] ${escHtml(save.sideStats.activeMeal.name)}:</strong> ${escHtml(save.sideStats.activeMeal.label)}`;
    box.appendChild(mDiv);
  }
  container.appendChild(box);
}

function openBattlePrep(ep) {
  pendingPrepEp = ep;
  selectedUnitKey = 'hero';
  overworld.paused = true;
  const ch = parseChapterNumber(ep.id, ep.regionId || overworld.currentMapId || null);
  const epNum = parseEpisodeNumber(ep.id);
  const isWeekly = Boolean(ep.isWeeklyBoss);
  const enemies = Array.isArray(ep.battlePack?.enemies) ? ep.battlePack.enemies : [];
  const isBossFight = Boolean(isWeekly || ep.kind === 'boss' || enemies.some((e) => e.isBoss));
  const isStoryDuel = Boolean(ep.battlePack?.isDuel);
  const baseLv = storyEnemyLevel(ch, epNum, isBossFight, isWeekly);
  const maxLv = isBossFight ? Math.min(30, baseLv + 1) : baseLv;
  prepTitle.textContent = `${ep.battlePack.title} · Địch Cấp ${baseLv === maxLv ? baseLv : `${baseLv}–${maxLv}`}`;
  renderFormationBoard(prepGrid, ep);

  const myPow = estimateSquadCombatPower(ep);
  const recPow = estimateRecommendedPower(ch, isBossFight, isStoryDuel, ep);
  const ratio = myPow / Math.max(1, recPow);
  const [badgeCls, badgeTxt] = ratio >= 1.15
    ? ['easy', 'Áp Đảo']
    : ratio >= 0.92
      ? ['even', 'Cân Sức']
      : ratio >= 0.72
        ? ['hard', 'Thử Thách']
        : ['danger', 'Nguy Hiểm'];
  const powBox = document.createElement('div');
  powBox.className = 'prep-power-box';
  powBox.innerHTML = `<div class="prep-power-vals"><span>Lực Chiến Đội Ta: <strong>${myPow.toLocaleString('vi-VN')}</strong></span><span>Đề Xuất Trận Này: ${recPow.toLocaleString('vi-VN')}</span></div><span class="prep-power-badge ${badgeCls}">${badgeTxt}</span>`;
  prepGrid.prepend(powBox);

  renderSynergyBox(prepGrid, ep);
  prepEnemies.replaceChildren();
  if (isStoryDuel) {
    const intel = document.createElement('div');
    intel.className = 'enemy-pill';
    intel.style.borderColor = '#fbbf24';
    intel.style.background = 'rgba(251, 191, 36, 0.14)';
    intel.innerHTML = `
      <div>
        <h4 style="color:#fde68a">Trận Quyết Đấu Cốt Truyện (1 Đợt · Đúng Nhân Vật Nguyên Tác)</h4>
        <p style="color:#fef3c7">Trận đấu diễn ra trực tiếp giữa đội hình cốt truyện và đối thủ chỉ định — không gọi thêm tạp binh ngoài cốt truyện.</p>
      </div>
    `;
    prepEnemies.appendChild(intel);
  } else if (isBossFight) {
    const ruleId = resolveEncounterBossRule(ep.id, ep.battlePack, ep.regionId || overworld.currentMapId || null, isWeekly);
    const guide = bossGuide(ruleId, 'dai-viet');
    const intel = document.createElement('div');
    intel.className = 'enemy-pill';
    intel.style.borderColor = '#d4a24c';
    intel.style.background = 'rgba(212, 162, 76, 0.12)';
    intel.innerHTML = `
      <div>
        <h4 style="color:#f5c86b">Cảnh Báo Boss 3 Đợt (Đợt 1 Mini Boss · Đợt 2 Mini Boss · Đợt 3 Boss Cuối)</h4>
        <p style="color:#efe3c6">${guide ? guide.text : 'Boss gồm 3 đợt liên tiếp và tung tuyệt kỹ ở mốc 65–70% HP cùng pha Cuồng Nộ 35% HP. Nên mang tướng Choáng và Nga Mi hồi phục.'}</p>
      </div>
    `;
    prepEnemies.appendChild(intel);
  }

  // Sổ Tay Phá Trận: Tình Báo Bang Phái Địch & Gợi Ý Khắc Chế (v2.61.0)
  const factionId = resolveEnemyFactionId({
    chapter: ch,
    questId: ep.id,
    regionId: ep.regionId || overworld.currentMapId || null,
    enemies,
    isDrill: Boolean(ep.isArena || ep.isTower || ep.isElemTower),
  });
  const fDef = ENEMY_FACTIONS[factionId];
  if (fDef?.combatTrait) {
    const tacticHints = {
      van_loi: 'Hộ vệ có Khiên đầu trận & phá giáp — mang tướng khắc hệ Ngũ Hành kích Phá Thế để bẻ khiên nhanh.',
      hac_anh: 'Sát thủ bọc hậu & gây Độc/Nội Thương — bật [Lệnh: Hộ Vệ] che hàng sau và mang tướng Giải Hiệu Ứng.',
      huyet_sat: 'Hút máu & Chảy máu mạnh — tập trung dồn sát thương [Lệnh: Đột Kích] hạ nguồn hồi phục trước.',
      bac_trieu: 'Thiết kỵ giáp dày + Choáng — ghép khắc hệ Ngũ Hành kích Phá Thế (-18% Giáp) và tách dàn sau khỏi tiền tuyến.',
      son_tac: 'Đánh nhanh & gây Chảy máu — đặt Tanker Khiêu khích hút đòn đầu và giữ nhịp hồi phục Nga Mi.',
      ngu_vien: 'Đội hình chuẩn 5 vai trò có giảm chính xác & tự dựng khiên — cân bằng công thủ hoặc [Lệnh: Đột Kích] Y sư địch.',
    };
    const fIntel = document.createElement('div');
    fIntel.className = 'enemy-pill';
    fIntel.style.borderColor = fDef.primary || '#d4a24c';
    fIntel.style.background = 'rgba(24, 18, 14, 0.72)';
    fIntel.innerHTML = `
      <div>
        <h4 style="color:${fDef.accent || '#fde68a'}">Tình Báo Phe Địch · ${fDef.name} (${fDef.combatTrait.name})</h4>
        <p style="color:#e7dcc6">${fDef.combatTrait.desc} <strong>Khắc chế:</strong> ${tacticHints[factionId] || 'Dùng Lệnh Kỳ Chiến Trận & Ngũ Hành Phá Thế để nắm thế chủ động.'}</p>
      </div>
    `;
    prepEnemies.appendChild(fIntel);
  }

  for (const [idx, e] of enemies.entries()) {
    const isThisBoss = Boolean(e.isBoss || (isWeekly && idx === 0));
    const eLv = storyEnemyLevel(ch, epNum, isThisBoss, isWeekly);
    const row = document.createElement('div');
    row.className = 'enemy-pill';
    row.innerHTML = `
      <img src="${portraitForEnemySprite(e.sprite)}" alt="${e.name}" />
      <div>
        <h4>${e.name} <span style="color:#f5c86b">· Cấp ${eLv}</span>${isThisBoss ? ' <span style="color:#ff8b7b">[BOSS]</span>' : ''}</h4>
        <p>${isThisBoss ? 'Thủ lĩnh 3 Đợt · Kích hoạt kỹ năng theo % HP' : `Đội hình phe địch Chương ${ch} · Cấp ${eLv}`}</p>
      </div>
    `;
    prepEnemies.appendChild(row);
  }
  prepOverlay.hidden = false;
  syncFloatingMapBtns(overworld.getActiveScene()?.id);
}

let activeBattleUnits = [];

function closeBattlePrep() {
  if (pendingPrepEp?.isEscort && pendingPrepEp._escortPaidSilver > 0) {
    save.silver = (save.silver || 0) + pendingPrepEp._escortPaidSilver;
    pendingPrepEp._escortPaidSilver = 0;
    writeSave(save);
    syncHud();
    showToast('Đã hủy xuất trận Áp Tiêu và hoàn lại Bạc chi phí.');
  }
  prepOverlay.hidden = true;
  pendingPrepEp = null;
  overworld.paused = false;
  syncFloatingMapBtns(overworld.getActiveScene()?.id);
}

function openBattle(ep) {
  prepOverlay.hidden = true;
  activeBattleEp = ep;
  overworld.paused = true;
  battleTitle.textContent = ep.battlePack.title;
  battleOverlay.hidden = false;
  syncFloatingMapBtns(overworld.getActiveScene()?.id);

  const squad = buildActiveSquadDescriptors(ep);
  const includeKv = squad._partyMeta ? squad._partyMeta.includeKv : true;
  const members = squad.filter((u) => u.compId).map((u) => ({
    id: u.compId,
    name: u.name,
    chibi: u.chibi,
    sect: u.sect,
    role: u.role,
    ultName: u.ultName,
    stars: u.isStoryGuest ? Math.max(1, getCompanionStars(save, u.compId)) : getCompanionStars(save, u.compId),
    signatureLevel: u.isStoryGuest ? 0 : getSignatureLevel(save, u.compId),
    sigStats: u.isStoryGuest ? null : getOwnerSignatureStats(save, u.compId),
    cell: save.formation[u.key],
  }));
  activeBattleUnits = ['hero', ...(includeKv ? ['kha_van'] : []), ...members.map((m) => m.id)];
  const affinityById = Object.fromEntries(
    activeBattleUnits.filter((id) => id !== 'hero').map((id) => [id, getPairAffinity(save, 'hero', id)])
  );
  const prog = computeHeroProgression(save);
  const synergies = computeSquadSynergies(save, members);
  const resolvedBond = resolveActiveBondCombo(save, members, currentHeroAppearance().portraitUrl, includeKv);
  const activeBond = resolvedBond && resolvedBond.unlocked ? resolvedBond : null;
  const allowedBondComboIds = getUnlockedBondComboIds(save, members, includeKv);
  battle.start(ep.battlePack, save.level, save.formation, ep.id, () => {}, {
    includeKv,
    members,
    prog,
    synergies,
    activeBond,
    allowedBondComboIds,
    affinityById,
    regionId: ep.regionId || overworld.currentMapId || null,
    storyChapter: currentEpisode()?.chapter || ep.chapter || 1,
    storyEpId: currentEpisode()?.id || ep.id,
    decisions: save.decisions || null,
    isWeeklyBoss: Boolean(ep.isWeeklyBoss),
    isMazeBattle: Boolean(ep.isMazeBattle),
    formationBuff: computeActiveFormationBuff(save.sideStats),
    mealBuff: save.sideStats?.activeMeal || null,
    karmaScore: Number(save.karma || 0),
    campfireWarmth: Boolean(save.sideStats?.campfireWarmth),
    battleModifiers: ep.battleModifiers || null,
    ngPlusCycle: Math.max(0, Number(save.ngPlusCycle || 0)),
  });
}

function closeBattle(advanceStory) {
  const ep = activeBattleEp;
  const won = Boolean(battle.state?.won);
  battle.stop();
  battleOverlay.hidden = true;
  activeBattleEp = null;
  if (!won && ep?.isEscort && ep._escortPaidSilver > 0) {
    save.silver = (save.silver || 0) + ep._escortPaidSilver;
    ep._escortPaidSilver = 0;
    writeSave(save);
    syncHud();
    showToast('Áp tiêu thất bại — đã hoàn lại Bạc chi phí sự kiện.');
  }
  if (save.sideStats?.activeMeal || save.sideStats?.campfireWarmth) {
    save.sideStats.activeMeal = null;
    save.sideStats.campfireWarmth = false;
    writeSave(save);
  }
  syncFloatingMapBtns(overworld.getActiveScene()?.id);
  if (won) {
    recordDailyProgress(save, 'battle', 1);
    if (ep?.isArena || ep?.isTower || ep?.isElemTower) {
      recordDailyProgress(save, 'arena_tower', 1);
    }
    const activeIds = activeBattleUnits.length ? [...activeBattleUnits] : ['hero', 'kha_van', ...(save.battleSquad || []).slice(0, 4)];
    const ups = [];
    for (let i = 0; i < activeIds.length; i++) {
      for (let j = i + 1; j < activeIds.length; j++) {
        const res = addPairAffinity(save, activeIds[i], activeIds[j], 3);
        if (res?.leveledUp) {
          ups.push(`${getCharacterProfile(activeIds[i]).shortName} & ${getCharacterProfile(activeIds[j]).shortName} (${res.tier.label})`);
        }
      }
    }
    writeSave(save);
    if (ups.length) showToast(`Hữu hảo thăng cấp: ${ups[0]}`);
  }
  if (advanceStory && won && ep) {
    overworld.paused = false;
    if (ep.isDungeon || ep.isWeeklyBoss || ep.isMazeBattle || ep.isEscort || ep.isArena || ep.isTower || ep.isElemTower) {
      completeEpisode(ep);
      return;
    }
    if (ep.isBounty || ep.isVillagerQuest) {
      const finishSide = () => {
        completeEpisode(ep);
        exitSideMissionToStory();
      };
      overworld.playPostBattle(ep.id, () => {
        if (ep.aftermath && ep.aftermath.length) {
          openDialogue(ep.aftermath, finishSide, 'Hoàn thành ủy thác dân làng', false, null);
        } else {
          finishSide();
        }
      });
      return;
    }
    overworld.playPostBattle(ep.id, () => {
      if (ep.aftermath && ep.aftermath.length) {
        openDialogue(ep.aftermath, () => completeEpisode(ep), 'Hoàn thành hồi', false, null);
      } else {
        completeEpisode(ep);
      }
    });
    return;
  }
  overworld.paused = false;
}

// === FLOATING IN-WORLD DIALOGUE WITH BRANCHING CHOICES, AUTO-READ & BACKLOG ===
let dlgAutoEnabled = Boolean(localStorage.getItem('dvg_dlg_auto') === '1');
let dlgAutoTimer = null;
const dlgAutoBtn = el('dlg-auto');
const dlgLogBtn = el('dlg-log');
const dlgHistoryPanel = el('dlg-history-panel');
const dlgHistoryList = el('dlg-history-list');
const dlgHistoryClose = el('dlg-history-close');

function clearDlgAutoTimer() {
  if (dlgAutoTimer) {
    clearTimeout(dlgAutoTimer);
    dlgAutoTimer = null;
  }
}

function syncDlgAutoBtn() {
  if (!dlgAutoBtn) return;
  dlgAutoBtn.classList.toggle('active', dlgAutoEnabled);
  dlgAutoBtn.textContent = dlgAutoEnabled ? 'Đang tự' : 'Tự';
}
syncDlgAutoBtn();

function scheduleDlgAutoAdvance(text, hasPendingChoices) {
  clearDlgAutoTimer();
  if (!dlgAutoEnabled || !activeDialogue || hasPendingChoices) return;
  if (dlgHistoryPanel && !dlgHistoryPanel.hidden) return;
  const delayMs = Math.max(2400, Math.min(6200, 1400 + String(text || '').length * 42));
  dlgAutoTimer = setTimeout(() => {
    dlgAutoTimer = null;
    if (!dlgAutoEnabled || !activeDialogue) return;
    if (dlgHistoryPanel && !dlgHistoryPanel.hidden) return;
    if (activeDialogue.idx < activeDialogue.lines.length - 1) {
      activeDialogue.idx++;
      renderDialogue();
    } else {
      finishDialogue();
    }
  }, delayMs);
}

function renderDialogueHistory() {
  if (!dlgHistoryList || !activeDialogue) return;
  dlgHistoryList.replaceChildren();
  const maxIdx = Math.min(activeDialogue.idx, activeDialogue.lines.length - 1);
  for (let i = 0; i <= maxIdx; i++) {
    const [sp, tx] = activeDialogue.lines[i] || ['Người kể', ''];
    const item = document.createElement('div');
    item.className = `dlg-history-row${i === maxIdx ? ' current' : ''}`;
    item.innerHTML = `<div class="dlg-history-spk">${sp} <span>#${i + 1}</span></div><p>${tx}</p>`;
    dlgHistoryList.appendChild(item);
  }
  dlgHistoryList.scrollTop = dlgHistoryList.scrollHeight;
}

function openDialogue(lines, onFinish, finishLabel = 'Hoàn tất', isBattle = false, epId = null) {
  clearDlgAutoTimer();
  if (dlgHistoryPanel) dlgHistoryPanel.hidden = true;
  overworld.gatherSpeakersForDialogue(lines);
  overworld.paused = true;
  const choices = epId ? getChoicesForEpisode(epId) : null;
  const alreadyChosen = Boolean(epId && save.decisions?.[epId]);
  activeDialogue = { lines, idx: 0, onFinish, finishLabel, isBattle, epId, choices, chosen: alreadyChosen };
  dlgOverlay.hidden = false;
  syncFloatingMapBtns(overworld.getActiveScene()?.id);
  renderDialogue();
}

function renderDialogue() {
  if (!activeDialogue) return;
  clearDlgAutoTimer();
  const { lines, idx, finishLabel, isBattle, choices, chosen, epId } = activeDialogue;
  const [spk, txt] = lines[idx] || ['Người kể', ''];
  dlgPortrait.src = portraitForSpeaker(spk);
  dlgSpeaker.textContent = spk;
  if (dlgRole) {
    const rTxt = roleForSpeaker(spk);
    dlgRole.textContent = rTxt;
    dlgRole.hidden = !rTxt;
  }
  dlgCounter.textContent = `${idx + 1} / ${lines.length}`;
  dlgText.textContent = txt;
  dlgPrev.disabled = idx === 0;
  const isLast = idx >= lines.length - 1;
  const hasPendingChoices = Boolean(isLast && choices && choices.length && !chosen);

  if (hasPendingChoices) {
    dlgChoices.hidden = false;
    dlgChoices.replaceChildren();
    dlgNext.hidden = true;
    for (const ch of choices) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      const tag = ch.branchLabel ? ch.branchLabel : (ch.karma ? `+${ch.karma} Đạo` : 'Lựa chọn');
      btn.innerHTML = `${ch.text} <span class="choice-tag">${tag}</span>`;
      btn.addEventListener('click', () => {
        if (!activeDialogue || activeDialogue.chosen || (epId && save.decisions?.[epId])) return;
        activeDialogue.chosen = true;
        dlgChoices.replaceChildren();
        dlgChoices.hidden = true;
        dlgNext.hidden = false;
        if (epId) save.decisions[epId] = ch.id;
        save.karma = (save.karma || 0) + (Number(ch.karma) || 0);
        writeSave(save);
        const react = getReactionForChoice(epId, ch.id);
        if (react) {
          activeDialogue.lines = [...activeDialogue.lines, [react.speaker, react.text]];
          activeDialogue.idx = activeDialogue.lines.length - 1;
          renderDialogue();
        } else {
          finishDialogue();
        }
        showToast(ch.branchLabel ? `Đã chọn ${ch.branchLabel}!` : `Điểm Đạo Nghiệp: ${save.karma} (${karmaTitle(save.karma)})`);
      });
      dlgChoices.appendChild(btn);
    }
  } else {
    dlgChoices.replaceChildren();
    dlgChoices.hidden = true;
    dlgNext.hidden = false;
    dlgNext.textContent = isLast ? finishLabel : 'Tiếp theo';
    dlgNext.className = 'dlg-btn ' + (isLast && isBattle ? 'danger' : 'primary');
  }
  overworld.focusSpeaker(spk);
  scheduleDlgAutoAdvance(txt, hasPendingChoices);
}

function finishDialogue() {
  clearDlgAutoTimer();
  if (dlgHistoryPanel) dlgHistoryPanel.hidden = true;
  if (!activeDialogue) return;
  const cb = activeDialogue.onFinish;
  activeDialogue = null;
  dlgOverlay.hidden = true;
  dlgChoices.hidden = true;
  dlgNext.hidden = false;
  overworld.clearSpeaker();
  overworld.paused = false;
  syncFloatingMapBtns(overworld.getActiveScene()?.id);
  cb?.();
}

function startEpisode(ep) {
  if (ep.battlePack) {
    openDialogue(ep.lines, () => openBattlePrep(ep), 'Bố trận 4×4!', true, ep.id);
  } else {
    openDialogue(ep.lines, () => completeEpisode(ep), 'Hoàn thành hồi', false, ep.id);
  }
}

dlgPrev.addEventListener('click', () => {
  if (!activeDialogue || activeDialogue.idx <= 0) return;
  activeDialogue.idx--;
  renderDialogue();
});
dlgNext.addEventListener('click', () => {
  if (!activeDialogue) return;
  if (activeDialogue.idx < activeDialogue.lines.length - 1) {
    activeDialogue.idx++;
    renderDialogue();
  } else {
    finishDialogue();
  }
});
dlgSkip.addEventListener('click', () => {
  if (!activeDialogue) return;
  if (activeDialogue.choices?.length && !activeDialogue.chosen) {
    activeDialogue.idx = Math.max(0, activeDialogue.lines.length - 1);
    renderDialogue();
    showToast('Hồi này có lựa chọn cốt truyện quan trọng — hãy chọn một phương án!');
    return;
  }
  finishDialogue();
});
dlgAutoBtn?.addEventListener('click', () => {
  dlgAutoEnabled = !dlgAutoEnabled;
  try { localStorage.setItem('dvg_dlg_auto', dlgAutoEnabled ? '1' : '0'); } catch {}
  syncDlgAutoBtn();
  if (activeDialogue) {
    const [, curTxt] = activeDialogue.lines[activeDialogue.idx] || ['', ''];
    const pendingChoices = Boolean(activeDialogue.idx >= activeDialogue.lines.length - 1 && activeDialogue.choices?.length && !activeDialogue.chosen);
    scheduleDlgAutoAdvance(curTxt, pendingChoices);
  }
  showToast(dlgAutoEnabled ? 'Đã bật Tự đọc thoại.' : 'Đã tắt Tự đọc thoại.');
});
dlgLogBtn?.addEventListener('click', () => {
  if (!dlgHistoryPanel || !activeDialogue) return;
  const opening = dlgHistoryPanel.hidden;
  dlgHistoryPanel.hidden = !opening;
  if (opening) {
    clearDlgAutoTimer();
    renderDialogueHistory();
  } else {
    const [, curTxt] = activeDialogue.lines[activeDialogue.idx] || ['', ''];
    const pendingChoices = Boolean(activeDialogue.idx >= activeDialogue.lines.length - 1 && activeDialogue.choices?.length && !activeDialogue.chosen);
    scheduleDlgAutoAdvance(curTxt, pendingChoices);
  }
});
dlgHistoryClose?.addEventListener('click', () => {
  if (!dlgHistoryPanel) return;
  dlgHistoryPanel.hidden = true;
  if (activeDialogue) {
    const [, curTxt] = activeDialogue.lines[activeDialogue.idx] || ['', ''];
    const pendingChoices = Boolean(activeDialogue.idx >= activeDialogue.lines.length - 1 && activeDialogue.choices?.length && !activeDialogue.chosen);
    scheduleDlgAutoAdvance(curTxt, pendingChoices);
  }
});

const dlgTopEl = document.querySelector('#dialogue-overlay .dlg-top');
if (dlgTopEl) {
  dlgTopEl.addEventListener('click', (e) => {
    if (e.target?.closest?.('.dlg-mini-tools')) return;
    if (!activeDialogue || !dlgChoices.hidden) return;
    if (activeDialogue.idx < activeDialogue.lines.length - 1) {
      activeDialogue.idx++;
      renderDialogue();
    } else {
      finishDialogue();
    }
  });
}

// === PREP & BATTLE CONTROLS ===
el('btn-prep-cancel').addEventListener('click', closeBattlePrep);
el('btn-prep-start').addEventListener('click', () => {
  if (pendingPrepEp) openBattle(pendingPrepEp);
});

el('skill-hero').addEventListener('click', () => battle.castUltimate('hero'));
el('skill-kv').addEventListener('click', () => battle.castUltimate('kv'));
el('btn-bond-combo').addEventListener('click', () => battle.castBondCombo());
el('btn-battle-buffs')?.addEventListener('click', (e) => {
  const panel = el('battle-buffs');
  if (!panel) return;
  panel.hidden = !panel.hidden;
  e.currentTarget.classList.toggle('open', !panel.hidden);
});
el('btn-battle-auto').addEventListener('click', (e) => {
  const on = battle.toggleAutoUltimate();
  e.target.textContent = on ? 'Tự chiêu' : 'Thủ công';
  e.target.classList.toggle('active', on);
  uiPrefs.autoUlt = on;
  saveUiPrefs(uiPrefs);
});
el('btn-battle-speed').addEventListener('click', (e) => {
  const spd = battle.toggleSpeed();
  e.target.textContent = `${spd}x`;
  uiPrefs.battleSpeed = spd;
  saveUiPrefs(uiPrefs);
});
el('btn-battle-order')?.addEventListener('click', () => {
  battle.cycleTacticalOrder();
});
el('btn-battle-pause')?.addEventListener('click', () => {
  battle.togglePause();
});
el('btn-battle-flee').addEventListener('click', () => closeBattle(false));
el('btn-battle-formation').addEventListener('click', () => {
  const ep = activeBattleEp;
  battle.stop();
  battleOverlay.hidden = true;
  activeBattleEp = null;
  if (ep) openBattlePrep(ep);
});
el('btn-battle-retry').addEventListener('click', () => {
  if (activeBattleEp) openBattle(activeBattleEp);
});
el('btn-battle-continue').addEventListener('click', () => closeBattle(true));

// === TOP HUD, ZOOM +/-, SYSTEM GEAR & COLLAPSIBLE QUEST/DOCK ===
const UI_PREFS_KEY = 'daivietgame_ui_prefs_v1';
function loadUiPrefs() {
  try {
    const raw = localStorage.getItem(UI_PREFS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { questCollapsed: false, dockCollapsed: false };
}
function saveUiPrefs(p) {
  try { localStorage.setItem(UI_PREFS_KEY, JSON.stringify(p)); } catch {}
}
const uiPrefs = loadUiPrefs();
const questTrackerEl = el('quest-tracker');
const hudBottomEl = el('hud-bottom');

function applyUiPrefs() {
  questTrackerEl.classList.toggle('collapsed', Boolean(uiPrefs.questCollapsed));
  hudBottomEl.classList.toggle('dock-collapsed', Boolean(uiPrefs.dockCollapsed));
  if ([1, 2, 3].includes(Number(uiPrefs.battleSpeed))) {
    battle.speed = Number(uiPrefs.battleSpeed);
    const spdBtn = el('btn-battle-speed');
    if (spdBtn) spdBtn.textContent = `${battle.speed}x`;
  }
  if (typeof uiPrefs.autoUlt === 'boolean') {
    battle.autoUlt = uiPrefs.autoUlt;
    const autoBtn = el('btn-battle-auto');
    if (autoBtn) {
      autoBtn.textContent = battle.autoUlt ? 'Tự chiêu' : 'Thủ công';
      autoBtn.classList.toggle('active', battle.autoUlt);
    }
  }
  if (Number.isFinite(Number(uiPrefs.zoomLevel)) && overworld?.setZoomLevel) {
    overworld.setZoomLevel(Number(uiPrefs.zoomLevel));
  }
}
applyUiPrefs();

el('btn-zoom-in').addEventListener('click', () => {
  overworld.zoomIn();
  uiPrefs.zoomLevel = overworld.zoomLevel;
  saveUiPrefs(uiPrefs);
});
el('btn-zoom-out').addEventListener('click', () => {
  overworld.zoomOut();
  uiPrefs.zoomLevel = overworld.zoomLevel;
  saveUiPrefs(uiPrefs);
});
el('btn-system').addEventListener('click', () => openDrawer('save'));
el('btn-region-npcs').addEventListener('click', () => openDrawer('region_npcs'));
const btnQuickAct = el('btn-quick-activities');
if (btnQuickAct) btnQuickAct.addEventListener('click', () => openDrawer('activities'));

el('btn-toggle-quest').addEventListener('click', (e) => {
  e.stopPropagation();
  uiPrefs.questCollapsed = !uiPrefs.questCollapsed;
  applyUiPrefs();
  saveUiPrefs(uiPrefs);
});

questTrackerEl.addEventListener('click', () => {
  if (uiPrefs.questCollapsed) {
    uiPrefs.questCollapsed = false;
    applyUiPrefs();
    saveUiPrefs(uiPrefs);
    return;
  }
  const ep = currentEpisode();
  if (ep) overworld.walkToObjective(ep);
  else openDrawer('quests');
});

el('btn-toggle-dock').addEventListener('click', () => {
  uiPrefs.dockCollapsed = !uiPrefs.dockCollapsed;
  applyUiPrefs();
  saveUiPrefs(uiPrefs);
});
interactCta.addEventListener('click', () => {
  if (!nearTarget) return;
  if (nearTarget.kind === 'treasure') overworld.cb.onInteractTreasure?.(nearTarget.item);
  else if (nearTarget.kind === 'facility') overworld.cb.onInteractFacility?.(nearTarget.item);
  else if (nearTarget.kind === 'ambient') overworld.cb.onInteractAmbientNpc?.(nearTarget.item);
  else if (nearTarget.kind === 'prop') overworld.cb.onInteractProp?.(nearTarget.item);
  else overworld.cb.onInteractNpc?.(nearTarget.item);
});

// === 5-BUTTON DOCK & REGIONAL NPC DRAWERS ===
function setActiveDock(tab) {
  document.querySelectorAll('.dock-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.tab === tab);
  });
}

function closeDrawer() {
  drawerBackdrop.hidden = true;
  overworld.paused = false;
  setActiveDock('map');
  syncFloatingMapBtns(overworld.getActiveScene()?.id);
}

function splitStoryIntoDialogueLines(speakerName, rawText) {
  const clean = String(rawText || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [[speakerName, '...']];
  const sentences = clean.split(/(?<=[.!?…])\s+/);
  const out = [];
  let buf = '';
  for (const s of sentences) {
    if ((buf + ' ' + s).trim().length > 175 && buf) {
      out.push([speakerName, buf.trim()]);
      buf = s;
    } else {
      buf = buf ? `${buf} ${s}` : s;
    }
  }
  if (buf.trim()) out.push([speakerName, buf.trim()]);
  return out;
}

function openCompanionSoulDrawer(cid) {
  const ov = getCompanionMemoryOverview(save, cid);
  const dvName = ov?.info?.name || getCharacterProfile(cid).name;
  drawerTitle.textContent = `Quà & Ký Ức · ${dvName}`;
  drawerBody.replaceChildren();
  drawerBody.classList.remove('wide-grid');

  const head = document.createElement('div');
  head.className = 'card-row';
  const greeting = buildFollowerGreeting(cid, {
    chapter: Math.max(getMaxChapterReached(save), currentEpisode()?.chapter || 1),
    sceneName: overworld.getActiveScene()?.name || 'Quán Rồng Lửa',
    affinity: ov.affinity,
  });
  head.innerHTML = `<div class="card-visual-lead"><img src="${ov.info.portrait}" class="card-thumb-portrait" alt="${escHtml(dvName)}" /><div><h3>${escHtml(dvName)} · <span style="color:${ov.tier.color}">${ov.affinity}/100 (${ov.tier.label})</span></h3><p style="font-style:italic;color:#e7dcc6;">"${escHtml(greeting)}"</p></div></div>`;
  const backBtn = document.createElement('button');
  backBtn.type = 'button';
  backBtn.className = 'jump-btn';
  backBtn.textContent = 'Truyện riêng';
  backBtn.addEventListener('click', () => openCompanionStoryView(cid));
  head.appendChild(backBtn);
  drawerBody.appendChild(head);

  const giftHdr = document.createElement('div');
  giftHdr.className = 'card-row';
  giftHdr.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.tea}" class="card-thumb-ic" alt="" /><div><h3>Tặng Quà Giao Hảo</h3><p>Bạc hiện có: <strong style="color:#fde68a">${save.silver} Bạc</strong> · Đạt mốc 25/50/75/100 mở nội tại &amp; ký ức.</p></div></div>`;
  drawerBody.appendChild(giftHdr);

  for (const g of COMPANION_GIFTS) {
    const gRow = document.createElement('div');
    gRow.className = 'card-row';
    gRow.innerHTML = `<div><h3>${escHtml(g.name)}</h3><p>${escHtml(g.note)}</p></div>`;
    const gBtn = document.createElement('button');
    gBtn.type = 'button';
    gBtn.className = `jump-btn${save.silver >= g.cost && ov.affinity < 100 ? ' cinematic' : ''}`;
    gBtn.textContent = ov.affinity >= 100 ? 'Tối đa' : `${g.cost}B`;
    gBtn.disabled = save.silver < g.cost || ov.affinity >= 100;
    gBtn.addEventListener('click', () => {
      const res = giftCompanion(save, cid, g.id);
      if (res.ok) {
        writeSave(save);
        syncHud();
        showToast(res.message);
        openCompanionSoulDrawer(cid);
      } else {
        showToast(res.reason || 'Không thể tặng quà.');
      }
    });
    gRow.appendChild(gBtn);
    drawerBody.appendChild(gRow);
  }

  for (const m of ov.milestones || []) {
    const mRow = document.createElement('div');
    mRow.className = 'card-row';
    if (m.unlocked) mRow.style.borderColor = 'rgba(251, 191, 36, 0.55)';
    const mDesc = m.description || m.chapter?.text || 'Mở khóa cột mốc giao hảo.';
    mRow.innerHTML = `<div><h3>Mốc ${m.at} · ${escHtml(m.title || m.chapter?.title || 'Duyên Phận')}</h3><p>${escHtml(mDesc)}</p></div><span class="choice-tag">${m.unlocked ? 'ĐÃ MỞ' : `${ov.affinity}/${m.at}`}</span>`;
    drawerBody.appendChild(mRow);
  }
}

function openCompanionStoryView(cid) {
  const comp = COMPANIONS.find((c) => c.id === cid);
  const story = getCompanionStory(cid);
  const dvName = comp ? companionDisplayName(comp) : getCharacterProfile(cid).name;
  drawerTitle.textContent = `Truyện Riêng · ${dvName}`;
  drawerBody.replaceChildren();
  drawerBody.classList.remove('wide-grid');

  const backRow = document.createElement('div');
  backRow.className = 'card-row';
  const curAff = getPairAffinity(save, 'hero', cid);
  const tier = getAffinityTier(curAff);
  backRow.innerHTML = `<div><h3>${dvName}${story?.hometown ? ` · ${story.hometown}` : ''}</h3><p>Hữu hảo cùng Trần Phong: <strong style="color:${tier.color};">${curAff}/100 (${tier.label})</strong></p></div>`;
  const backBtn = document.createElement('button');
  backBtn.type = 'button';
  backBtn.className = 'jump-btn';
  backBtn.textContent = 'Quay lại';
  backBtn.addEventListener('click', () => openDrawer('party'));
  const soulBtn = document.createElement('button');
  soulBtn.type = 'button';
  soulBtn.className = 'jump-btn cinematic';
  soulBtn.textContent = 'Quà & Ký Ức';
  soulBtn.addEventListener('click', () => openCompanionSoulDrawer(cid));
  backRow.append(soulBtn, backBtn);
  drawerBody.appendChild(backRow);

  const chapters = story?.chapters || [];
  if (!chapters.length) {
    const p = document.createElement('p');
    p.className = 'prep-tip';
    p.textContent = 'Chưa có dữ liệu truyện riêng cho đồng hành này.';
    drawerBody.appendChild(p);
    return;
  }

  for (const ch of chapters) {
    const req = Number(ch.affinityRequired) || 0;
    const unlocked = curAff >= req;
    const readKey = `${cid}:${ch.index}`;
    const alreadyRead = (save.readCompStories || []).includes(readKey);

    const row = document.createElement('div');
    row.className = 'card-row';
    row.innerHTML = `<div><h3>${ch.title || `Hồi ${ch.index + 1}`}</h3><p>${ch.subtitle || ''}${req > 0 ? ` · Yêu cầu Hữu hảo ${req}` : ' · Đã mở khóa'}${alreadyRead ? ' · Đã đọc' : ''}</p></div>`;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `jump-btn${unlocked && !alreadyRead ? ' cinematic' : ''}`;
    btn.textContent = unlocked ? (alreadyRead ? 'Đọc lại' : 'Đọc hồi') : `Cần ${req} HH`;
    btn.disabled = !unlocked;
    btn.addEventListener('click', () => {
      closeDrawer();
      const lines = splitStoryIntoDialogueLines(dvName, ch.text);
      openDialogue(lines, () => {
        if (!alreadyRead) {
          if (!Array.isArray(save.readCompStories)) save.readCompStories = [];
          save.readCompStories.push(readKey);
          const res = addPairAffinity(save, 'hero', cid, 4);
          writeSave(save);
          showToast(res?.leveledUp
            ? `Hoàn thành ký ức ${dvName}! Hữu hảo đạt ${res.tier.label}`
            : `Hoàn thành ký ức ${dvName} (+4 Hữu Hảo)`);
        }
      }, 'Khép lại ký ức', false, null);
    });
    row.appendChild(btn);
    drawerBody.appendChild(row);
  }
}

let heroSubTab = 'stats';
let skillBranchFilter = 'attack';
let selectedHeroSkillIdx = null;
let selectedTreeNodeId = null;
let pendingEnrollSect = 'ThieuLam';

function renderHeroSkillBarHtml(bar, activeIdx = selectedHeroSkillIdx) {
  const slots = [bar.autoAttack, bar.mmaSkill, bar.ultimate, bar.passive];
  const safeIdx = Number.isInteger(activeIdx) && activeIdx >= 0 && activeIdx < slots.length ? activeIdx : null;
  const sel = safeIdx !== null ? slots[safeIdx] : null;
  const detailHtml = sel
    ? `<div class="skill-detail-panel">
        <div class="skill-detail-head">
          <img src="${sel.icon}" alt="${sel.name}" />
          <div>
            <h4>${sel.name}</h4>
            <div class="skill-detail-meta">
              <span class="skill-detail-pill">${sel.tag}</span>
              ${(sel.meta || []).map((m) => `<span class="skill-detail-pill">${m}</span>`).join('')}
            </div>
          </div>
        </div>
        <p class="skill-detail-desc">${sel.desc || ''}</p>
      </div>`
    : '<div class="skill-tap-hint">Chạm vào biểu tượng kỹ năng để xem mô tả chi tiết</div>';
  return `<div class="hero-skill-bar">${slots.map((s, idx) => `<button type="button" class="hero-skill-slot${s.unlocked === false ? ' locked' : ''}${safeIdx === idx ? ' selected' : ''}" data-skill-slot="${idx}"><img src="${s.icon}" alt="${s.name}" /><strong>${s.name}</strong><span>${s.tag}</span></button>`).join('')}</div>${detailHtml}`;
}

function gearArtHtml(item, enhLv = 0, small = false) {
  const rm = getGearRarityMeta(item?.rarity);
  const ic = item ? getGearIcon(item) : UI_ICONS.bag;
  const cls = small ? 'gear-icon-frame sm' : 'gear-icon-frame';
  const style = item
    ? `border-color:${rm.border};box-shadow:inset 0 0 10px ${rm.glow};`
    : 'border-color:rgba(213,162,70,0.28);opacity:0.65;';
  const enh = enhLv > 0 ? `<span class="gear-enh-badge">+${enhLv}</span>` : '';
  return `<div class="${cls}" style="${style}"><img src="${ic}" alt="" />${enh}</div>`;
}

function statChip(icon, text) {
  return `<span class="stat-chip"><img src="${icon}" alt="" />${text}</span>`;
}

function facilityIconPath(action, locked = false) {
  if (locked) return UI_ICONS.lock;
  switch (action) {
    case 'view:equipment': return UI_ICONS.hammer;
    case 'view:tavern': return UI_ICONS.tea;
    case 'view:baucua': return UI_ICONS.baucua.bau;
    case 'view:gacha': return UI_ICONS.wheel;
    case 'view:sect_master': return UI_ICONS.focus;
    case 'view:codex': return UI_ICONS.codex;
    case 'view:fishing': return UI_ICONS.fish;
    case 'view:maze': return UI_ICONS.tower[0];
    case 'view:weekly_boss': return UI_ICONS.boss;
    case 'view:bounties': return UI_ICONS.ambush;
    case 'view:escort': return UI_ICONS.flag;
    case 'view:camp': return './assets/images/icons/camp.webp';
    case 'view:arena': return UI_ICONS.sword;
    case 'view:tower': return UI_ICONS.tower[0];
    case 'view:elem_tower': return './assets/images/v900/tower_kim.webp';
    default: return UI_ICONS.flag;
  }
}

function actorPortraitById(cid) {
  if (cid === 'hero') return currentHeroAppearance().portraitUrl;
  if (cid === 'kha_van') return './assets/images/portraits/kha_van.webp';
  const c = COMPANIONS.find((x) => x.id === cid);
  return c ? companionPortrait(c) : UI_ICONS.roster;
}

function openDrawer(tab) {
  if (tab === 'map') {
    if (!drawerBackdrop.hidden) {
      closeDrawer();
      return;
    }
    const curScene = overworld.getActiveScene()?.id;
    if (curScene === 'world') {
      overworld.syncEpisode(currentEpisode(), { reposition: true, snapCamera: true, forceBanner: true, skipAutoCutscene: true });
      syncFollowers();
      syncHud();
    } else {
      overworld.openWorldMap(curScene);
      syncHud();
    }
    return;
  }
  if (['hero', 'party', 'quests', 'bag', 'save'].includes(tab)) setActiveDock(tab);
  overworld.paused = true;
  drawerBackdrop.hidden = false;
  syncFloatingMapBtns(overworld.getActiveScene()?.id);
  drawerBody.replaceChildren();

  if (tab === 'hero') {
    const prog = computeHeroProgression(save);
    const st = prog.fullStats;
    const bar = prog.skillBar;
    const elemIc = UI_ICONS.elem[prog.school.element] || UI_ICONS.focus;
    drawerTitle.textContent = `Nhân Vật · Cấp ${save.level}`;

    // 3 visual subtabs: Chỉ Số | Kỹ Năng | Tâm Pháp
    const subBar = document.createElement('div');
    subBar.className = 'subtab-bar';
    const subDefs = [
      ['stats', `Chỉ Số${prog.freeAttrPoints > 0 ? ` (+${prog.freeAttrPoints})` : ''}`],
      ['skills', `Kỹ Năng${prog.freeSkillPoints > 0 ? ` (+${prog.freeSkillPoints})` : ''}`],
      ['mind', `Tâm Pháp${prog.availPoints > 0 ? ` (+${prog.availPoints})` : ''}`],
    ];
    for (const [k, lbl] of subDefs) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `subtab-btn${heroSubTab === k ? ' active' : ''}`;
      b.textContent = lbl;
      b.addEventListener('click', () => { heroSubTab = k; openDrawer('hero'); });
      subBar.appendChild(b);
    }
    drawerBody.appendChild(subBar);

    // Compact Hero Header Card + Dynamic 4-Slot Skill Bar (changes with Sect!)
    const xpNeed = Math.max(100, save.level * 120);
    const xpPct = Math.min(100, Math.round(((save.xp || 0) / xpNeed) * 100));
    const head = document.createElement('div');
    head.className = 'card-row';
    head.style.flexDirection = 'column';
    head.style.alignItems = 'stretch';
    head.innerHTML = `
      <div class="card-visual-lead">
        <img src="${currentHeroAppearance().portraitUrl}" class="card-thumb-portrait" alt="Trần Phong" />
        <div style="flex:1;min-width:0;">
          <h3>Trần Phong · ${prog.hasChosenSect ? prog.school.name.split('·')[0].trim() : 'Chưa nhập môn'}</h3>
          <div class="stat-chip-row">
            ${statChip(prog.hasChosenSect ? elemIc : UI_ICONS.focus, prog.hasChosenSect ? prog.school.element : 'MMA')}
            ${statChip(UI_ICONS.star, `Lv.${save.level}`)}
            ${statChip(UI_ICONS.xp, `${save.xp || 0}/${xpNeed}`)}
          </div>
          <div class="hero-xp-track"><div class="hero-xp-fill" style="width:${xpPct}%;"></div></div>
        </div>
      </div>
      ${renderHeroSkillBarHtml(bar, selectedHeroSkillIdx)}
    `;
    head.querySelectorAll('[data-skill-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.skillSlot);
        selectedHeroSkillIdx = selectedHeroSkillIdx === idx ? null : idx;
        openDrawer('hero');
      });
    });
    drawerBody.appendChild(head);

    if (heroSubTab === 'stats') {
      // 1) Detailed Hero Stats Grid (2x4 with real .webp icons)
      const statGrid = document.createElement('div');
      statGrid.className = 'hero-stat-grid';
      const statItems = [
        [UI_ICONS.shield, 'Sinh Lực', st.maxHp.toLocaleString('vi-VN')],
        [UI_ICONS.sword, 'Ngoại Công', st.physicalAtk],
        [UI_ICONS.lotus, 'Nội Công', st.magicalAtk],
        [UI_ICONS.focus, 'Ngoại / Nội Thủ', `${st.physicalDef} / ${st.magicalDef}`],
        [UI_ICONS.star, 'Bạo Kích', `${Math.round(st.critRate * 100)}%`],
        [UI_ICONS.sword, 'ST Bạo Kích', `${Math.round(st.critDmg * 100)}%`],
        [UI_ICONS.speed, 'Né Tránh', `${Math.round(st.dodgeRate * 100)}%`],
        [UI_ICONS.speed, 'Tốc Đánh', `${st.attackSpeed}/s`],
      ];
      statGrid.innerHTML = statItems.map(([ic, lbl, val]) => `<div class="hero-stat-cell"><span class="hero-stat-cell-l"><img src="${ic}" class="ui-ic-xs" alt="" />${lbl}</span><strong>${val}</strong></div>`).join('');
      drawerBody.appendChild(statGrid);

      // 2) Attribute Allocation Table (6 Canonical Game-Gốc Attributes)
      const attrHdr = document.createElement('div');
      attrHdr.className = 'card-row';
      attrHdr.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.star}" class="card-thumb-ic" alt="" /><div><h3>Tiềm Năng: <span style="color:#fde68a">${prog.freeAttrPoints}</span> điểm</h3><p>${prog.sectGuide || 'Mỗi cấp nhận +2 điểm tiềm năng.'}</p></div></div>`;
      const resetAttrBtn = document.createElement('button');
      resetAttrBtn.type = 'button';
      resetAttrBtn.className = 'jump-btn';
      resetAttrBtn.textContent = 'Tẩy điểm';
      resetAttrBtn.disabled = prog.attrSummary.spent <= 0;
      resetAttrBtn.addEventListener('click', () => {
        const res = resetHeroAttributes(save);
        if (res.ok) { writeSave(save); syncHud(); }
        showToast(res.msg);
        openDrawer('hero');
      });
      attrHdr.appendChild(resetAttrBtn);
      drawerBody.appendChild(attrHdr);

      for (const attr of HERO_ATTRIBUTES) {
        const curVal = prog.attrSummary.values[attr.key] || 0;
        const row = document.createElement('div');
        row.className = 'card-row';
        row.innerHTML = `<div class="card-visual-lead"><img src="${attr.icon}" class="card-thumb-ic" alt="" /><div><h3>${attr.label}<span class="attr-val-pill">${curVal}</span></h3><p>${attr.desc}</p></div></div>`;
        const btns = document.createElement('div');
        btns.className = 'attr-btns';
        const b1 = document.createElement('button');
        b1.type = 'button';
        b1.className = `jump-btn${prog.freeAttrPoints > 0 ? ' cinematic' : ''}`;
        b1.textContent = '+1';
        b1.disabled = prog.freeAttrPoints <= 0;
        b1.addEventListener('click', () => {
          const res = allocateHeroAttribute(save, attr.key, 1);
          if (res.ok) { writeSave(save); syncHud(); }
          showToast(res.msg);
          openDrawer('hero');
        });
        const b5 = document.createElement('button');
        b5.type = 'button';
        b5.className = 'jump-btn';
        b5.textContent = '+5';
        b5.disabled = prog.freeAttrPoints < 2;
        b5.addEventListener('click', () => {
          const res = allocateHeroAttribute(save, attr.key, 5);
          if (res.ok) { writeSave(save); syncHud(); }
          showToast(res.msg);
          openDrawer('hero');
        });
        btns.append(b1, b5);
        row.appendChild(btns);
        drawerBody.appendChild(row);
      }
    } else if (heroSubTab === 'skills') {
      const canEnroll = isSectEnrollmentUnlocked(save);
      if (!prog.hasChosenSect && !canEnroll) {
        // State A: Chưa tới mốc nhập môn D02H10 -> KHÓA chọn môn phái & Cây kỹ năng
        const lockCard = document.createElement('div');
        lockCard.className = 'card-row';
        lockCard.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.lock}" class="card-thumb-ic" alt="" /><div><h3>Chưa Nhập Môn Phái</h3><p>Hoàn thành <strong>Chương 2 · Hồi 10</strong> tại Ngũ Đại Võ Viện để bái sư <strong>1 môn phái duy nhất</strong> và mở khóa Cây Kỹ Năng.</p></div></div>`;
        drawerBody.appendChild(lockCard);
      } else if (!prog.hasChosenSect && canEnroll) {
        // State B: Đã tới D02H10 -> Cho phép xem trước 5 phái & xác nhận bái sư 1 LẦN DUY NHẤT
        const enrollBox = document.createElement('div');
        enrollBox.className = 'card-row';
        enrollBox.style.flexDirection = 'column';
        enrollBox.style.alignItems = 'stretch';
        enrollBox.style.gap = '8px';
        enrollBox.innerHTML = '<h3>Lễ Nhập Môn · Chọn 1 Môn Phái Duy Nhất</h3><p style="margin:0;font-size:12px;color:#fde68a;">Chạm để xem trước bộ kỹ năng. Sau khi bái sư sẽ cố định vĩnh viễn.</p>';
        const sBtns = document.createElement('div');
        sBtns.className = 'sect-btn-grid';
        for (const sc of SECT_SCHOOLS) {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = `sect-pick-btn${pendingEnrollSect === sc.id ? ' active' : ''}`;
          b.innerHTML = `<img src="${UI_ICONS.sectPassive[sc.id] || UI_ICONS.focus}" alt="" /><span>${sc.name.split('·')[0].trim()}</span>`;
          b.addEventListener('click', () => {
            pendingEnrollSect = sc.id;
            openDrawer('hero');
          });
          sBtns.appendChild(b);
        }
        const previewSchool = SECT_SCHOOLS.find((s) => s.id === pendingEnrollSect) || SECT_SCHOOLS[0];
        const previewBar = getHeroSkillBar(save, previewSchool.id);
        const prevWrap = document.createElement('div');
        prevWrap.innerHTML = `<div class="skill-detail-panel"><div class="skill-detail-head"><img src="${previewBar.ultimate.icon}" alt="" /><div><h4>${previewSchool.name} · Hệ ${previewSchool.element}</h4><div class="skill-detail-meta"><span class="skill-detail-pill">${previewBar.autoAttack.name}</span><span class="skill-detail-pill">${previewBar.ultimate.name}</span></div></div></div><p class="skill-detail-desc">${previewBar.ultimate.desc || ''}</p></div>`;
        const confirmBtn = document.createElement('button');
        confirmBtn.type = 'button';
        confirmBtn.className = 'dlg-btn primary';
        confirmBtn.textContent = `Bái Sư ${previewSchool.name.split('·')[0].trim()} (Cố Định Vĩnh Viễn)`;
        confirmBtn.addEventListener('click', () => {
          save.skills.sect = previewSchool.id;
          save.skills.hasChosenSect = true;
          save.allocatedSkills = [];
          overworld.setHeroSect(previewSchool.id, currentEpisode(), true, save.decisions, getMaxChapterReached(save));
          writeSave(save);
          syncHud();
          showToast(`Đã chính thức bái sư ${previewSchool.name}!`);
          openDrawer('hero');
        });
        enrollBox.append(sBtns, prevWrap, confirmBtn);
        drawerBody.appendChild(enrollBox);
      } else {
        // State C: Đã bái sư -> Cố định 1 môn phái duy nhất (KHÔNG cho đổi phái tự do!)
        const sectLockedCard = document.createElement('div');
        sectLockedCard.className = 'card-row';
        sectLockedCard.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.sectPassive[prog.school.id] || UI_ICONS.focus}" class="card-thumb-ic" alt="" /><div><h3>${prog.school.name}</h3><p>Hệ ${prog.school.element} · Môn phái đã bái sư cố định.</p></div></div><span class="sect-locked-badge">Đã Bái Sư</span>`;
        drawerBody.appendChild(sectLockedCard);

        // 2) Skill Tree Header + Respec
        const tree = prog.skillTree;
        const tHdr = document.createElement('div');
        tHdr.className = 'card-row';
        tHdr.innerHTML = `<div class="card-visual-lead"><img src="${bar.ultimate.icon}" class="card-thumb-ic" alt="" /><div><h3>Cây Kỹ Năng · <span style="color:#fde68a">${tree.free}</span> điểm</h3><p>Chạm biểu tượng kỹ năng để xem chi tiết. Tầng 4 mở Tuyệt Kỹ mới.</p></div></div>`;
        const respecBtn = document.createElement('button');
        respecBtn.type = 'button';
        respecBtn.className = 'jump-btn';
        respecBtn.textContent = 'Tẩy';
        respecBtn.disabled = !tree.learned.length;
        respecBtn.addEventListener('click', () => {
          const res = resetHeroSkillTree(save);
          if (res.ok) { writeSave(save); syncHud(); }
          showToast(res.msg);
          openDrawer('hero');
        });
        tHdr.appendChild(respecBtn);
        drawerBody.appendChild(tHdr);

        // 3) Branch Filter (Công Kích / Trung Hòa / Hộ Thể)
        const brBar = document.createElement('div');
        brBar.className = 'subtab-bar';
        for (const [bk, blbl] of [['attack', 'Công Kích'], ['balanced', 'Trung Hòa'], ['guard', 'Hộ Thể']]) {
          const bb = document.createElement('button');
          bb.type = 'button';
          bb.className = `subtab-btn${skillBranchFilter === bk ? ' active' : ''}`;
          bb.textContent = blbl;
          bb.addEventListener('click', () => { skillBranchFilter = bk; selectedTreeNodeId = null; openDrawer('hero'); });
          brBar.appendChild(bb);
        }
        drawerBody.appendChild(brBar);

        const branchNodes = tree.nodes.filter((n) => n.branch === skillBranchFilter);
        for (const node of branchNodes) {
          const learned = tree.learnedSet.has(node.id);
          const chk = tree.canLearn(node);
          const expanded = selectedTreeNodeId === node.id;
          const stTxt = Object.entries(node.stats || {})
            .map(([k, v]) => `${STAT_LABELS[k] || k}+${v < 1 ? Math.round(v * 100) + '%' : v}`)
            .join(' · ');
          const row = document.createElement('div');
          row.className = 'card-row';
          row.style.flexDirection = 'column';
          row.style.alignItems = 'stretch';
          if (learned) row.style.borderColor = 'rgba(251,191,36,0.72)';

          const topLine = document.createElement('div');
          topLine.style.display = 'flex';
          topLine.style.alignItems = 'center';
          topLine.style.justifyContent = 'space-between';
          topLine.style.gap = '10px';

          const lead = document.createElement('div');
          lead.className = 'card-visual-lead skill-node-clickable';
          lead.innerHTML = `<div class="gear-icon-frame sm" style="border-color:${learned ? 'rgba(251,191,36,0.85)' : 'rgba(213,162,70,0.35)'};"><img src="./${node.icon}" alt="" /><span class="gear-enh-badge">T${node.tier}</span></div><div><h3>${node.name}${node.ultimate ? ' ★' : ''}</h3><p>${stTxt || node.description}</p></div>`;
          lead.addEventListener('click', () => {
            selectedTreeNodeId = expanded ? null : node.id;
            openDrawer('hero');
          });

          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `jump-btn${learned || chk.ok ? ' cinematic' : ''}`;
          btn.textContent = learned ? 'Đã học' : chk.reason;
          btn.disabled = learned || !chk.ok;
          btn.addEventListener('click', () => {
            const res = learnHeroSkillNode(save, node.id);
            if (res.ok) { writeSave(save); syncHud(); }
            showToast(res.msg);
            openDrawer('hero');
          });
          topLine.append(lead, btn);
          row.appendChild(topLine);

          if (expanded) {
            const det = document.createElement('div');
            det.className = 'skill-detail-panel';
            const ultHtml = node.ultimate
              ? `<p class="skill-detail-desc" style="color:#fde68a;">★ Tuyệt Kỹ Biến Thể — ${node.ultimate.name}: ${node.ultimate.description}</p>`
              : '';
            det.innerHTML = `<p class="skill-detail-desc">${node.description || stTxt}</p>${stTxt ? `<div class="skill-detail-meta"><span class="skill-detail-pill">${stTxt}</span><span class="skill-detail-pill">Tầng ${node.tier}</span></div>` : ''}${ultHtml}`;
            row.appendChild(det);
          }
          drawerBody.appendChild(row);
        }
      }
    } else {
      // Tâm Pháp + Tuyệt Học Tối Thượng
      const head = document.createElement('div');
      head.className = 'card-row';
      head.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.focus}" class="card-thumb-ic" alt="" /><div><h3>Điểm Tâm Pháp: <span style="color:#fde68a">${prog.availPoints}</span></h3></div></div>`;
      drawerBody.appendChild(head);

      const branchIcons = { atkLv: UI_ICONS.sword, hpLv: UI_ICONS.shield, critLv: UI_ICONS.speed, ultLv: UI_ICONS.focus };
      for (const br of SKILL_BRANCHES) {
        const cur = save.skills[br.key] || 0;
        const row = document.createElement('div');
        row.className = 'card-row';
        row.innerHTML = `<div class="card-visual-lead"><img src="${branchIcons[br.key] || UI_ICONS.focus}" class="card-thumb-ic" alt="" /><div><h3>${br.name} <span style="color:#fbbf24">${cur}/${br.max}</span></h3><p>${br.desc}</p></div></div>`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `jump-btn${prog.availPoints > 0 && cur < br.max ? ' cinematic' : ''}`;
        btn.textContent = cur >= br.max ? 'Max' : '+1';
        btn.disabled = cur >= br.max || prog.availPoints <= 0;
        btn.addEventListener('click', () => {
          save.skills[br.key] = cur + 1;
          writeSave(save);
          syncHud();
          showToast(`${br.name} +1!`);
          openDrawer('hero');
        });
        row.appendChild(btn);
        drawerBody.appendChild(row);
      }

      const maxChReached = getMaxChapterReached(save);
      for (const art of SUPREME_ART_LIST) {
        const learned = Array.isArray(save.supremeArts) && save.supremeArts.includes(art.key);
        const locked = !learned && maxChReached < art.reqChapter && !save.unlockAllRegions;
        const aRow = document.createElement('div');
        aRow.className = 'card-row';
        aRow.innerHTML = `<div class="card-visual-lead"><img src="${locked ? UI_ICONS.lock : UI_ICONS.scroll}" class="card-thumb-ic" alt="" /><div><h3>${art.name}</h3><p>${art.effect}</p></div></div>`;
        const aBtn = document.createElement('button');
        aBtn.type = 'button';
        aBtn.className = `jump-btn${learned ? ' cinematic' : ''}`;
        aBtn.textContent = learned ? 'Đã học' : locked ? `Ch.${art.reqChapter}` : `${art.cost}B`;
        aBtn.disabled = learned || locked;
        aBtn.addEventListener('click', () => {
          const res = learnSupremeArt(save, art.key, maxChReached);
          if (res.ok) { writeSave(save); syncHud(); }
          showToast(res.msg);
          openDrawer('hero');
        });
        aRow.appendChild(aBtn);
        drawerBody.appendChild(aRow);
      }
    }
  } else if (tab === 'activities') {
    drawerTitle.textContent = 'Hoạt Động Giang Hồ & Vòng Quay';
    const maxChNow = getMaxChapterReached(save);
    const afk = computeAfkChestStatus(save, maxChNow);
    const afkRow = document.createElement('div');
    afkRow.className = 'card-row afk-chest-card';
    const hh = Math.floor(afk.elapsedMinutes / 60);
    const mm = afk.elapsedMinutes % 60;
    afkRow.innerHTML = `<div style="flex:1;min-width:0;"><h3>Rương Lữ Hành Ngoại Tuyến (${hh}g${String(mm).padStart(2, '0')}p / 12g)</h3><p>Tốc độ Ch.${maxChNow}: +${afk.silverPerHour}B/giờ · +${afk.xpPerHour} XP/giờ · Đang chờ: <strong>+${afk.silver}B · +${afk.xp} XP${afk.fish ? ` · +${afk.fish} Cá/Thảo` : ''}</strong></p><div class="afk-progress-track"><div class="afk-progress-fill" style="width:${afk.pct}%"></div></div></div>`;
    const afkBtn = document.createElement('button');
    afkBtn.type = 'button';
    afkBtn.className = `jump-btn${afk.ready ? ' cinematic' : ''}`;
    afkBtn.textContent = afk.ready ? 'Thu hoạch' : `Chờ ${AFK_MIN_CLAIM_MINUTES}p`;
    afkBtn.disabled = !afk.ready;
    afkBtn.addEventListener('click', () => {
      const res = claimAfkChest(save, maxChNow);
      if (res.ok) {
        grantRewards(res.silver, res.xp, 'Rương Lữ Hành');
        syncHud();
      }
      showToast(res.msg);
      openDrawer('activities');
    });
    afkRow.appendChild(afkBtn);
    drawerBody.appendChild(afkRow);

    const dailySum = getDailyMissionSummary(save);
    const dailyBanner = document.createElement('div');
    dailyBanner.className = 'card-row';
    dailyBanner.style.cssText = 'border-color:rgba(250,204,21,0.5);background:rgba(250,204,21,0.08);';
    dailyBanner.innerHTML = `<div style="flex:1;min-width:0;"><h3 style="font-size:13.5px;color:#fef08a;">Nhiệm Vụ Ngày (${dailySum.points}/100 điểm)${dailySum.claimableCount ? ` · Có ${dailySum.claimableCount} thưởng!` : ''}</h3><p style="font-size:11.5px;color:#d6c5a7;margin-top:2px;">Hoàn thành 5 việc mỗi ngày để mở Rương 60 &amp; Rương 100 (+Mảnh Đồng Hành) · Rương Ẩn bản đồ: ${(save.openedTreasures || []).length}/${SUBMAP_TREASURES.length}</p></div>`;
    const dailyBtn = document.createElement('button');
    dailyBtn.type = 'button';
    dailyBtn.className = `jump-btn${dailySum.claimableCount ? ' cinematic' : ''}`;
    dailyBtn.textContent = dailySum.claimableCount ? 'Nhận ngay' : 'Xem bảng';
    dailyBtn.addEventListener('click', () => openDrawer('daily'));
    dailyBanner.appendChild(dailyBtn);
    drawerBody.appendChild(dailyBanner);

    const items = [
      { title: 'Vòng Quay Nhân Vật & Trang Bị', sub: 'Quay 51 đồng hành & 111 trang bị chuẩn game gốc (có bảo hiểm)', tab: 'gacha', btn: 'Vào Quay', primary: true },
      { title: 'Lò Rèn & Hành Trang', sub: 'Cường hóa trang bị rơi từ Boss và phó bản', tab: 'bag', btn: 'Mở Lò Rèn' },
      { title: 'Lửa Trại & Trận Pháp', sub: 'Nấu ăn tăng chỉ số và nâng cấp Trận Pháp đội hình', tab: 'camp', btn: 'Vào Lửa Trại' },
      { title: 'Lôi Đài Luận Võ', sub: 'Thách đấu cao thủ, tích điểm hạng & nhận Bạc', tab: 'arena', btn: 'Vào Lôi Đài' },
      { title: 'Tháp 100 Tầng', sub: 'Leo tháp nhận thưởng mốc tầng và trang bị hiếm', tab: 'tower', btn: 'Leo Tháp' },
      { title: 'Ngũ Hành Các', sub: 'Khiêu chiến 5 tháp Kim · Mộc · Thủy · Hỏa · Thổ', tab: 'elem_tower', btn: 'Vào Các' },
      { title: 'Áp Tiêu Đường Dài', sub: 'Hộ tống tiêu xa nhận Bạc lớn & rơi trang bị', tab: 'escort', btn: 'Nhận Tiêu' },
      { title: 'Đài Boss Tuần', sub: 'Khiêu chiến đại cao thủ giang hồ rơi đồ quý', tab: 'weekly_boss', btn: 'Khiêu Chiến' },
      { title: 'Mê Cung Mật Khố', sub: 'Thám hiểm mê cung tìm rương kho báu', tab: 'maze', btn: 'Vào Mê Cung' },
      { title: 'Bảng Truy Nã & Ủy Thác', sub: 'Nhận lệnh truy nã và việc vặt dân làng', tab: 'bounties', btn: 'Xem Bảng' },
      { title: 'Bầu Cua Dân Gian', sub: 'Thử vận may cùng Quán Chủ Quán Rượu', tab: 'baucua', btn: 'Chơi Ngay' },
      { title: 'Câu Cá Sông Hồng', sub: 'Câu cá lấy nguyên liệu nấu ăn tăng buff trận', tab: 'fishing', btn: 'Đi Câu' },
      { title: 'Sổ Án, Đồ Giám & Tái Xuất NG+', sub: 'Theo dõi manh mối điều tra Chương 1–28, thành tựu và 4 Kết Cục', tab: 'codex', btn: 'Mở Sổ Án' },
    ];
    for (const it of items) {
      const row = document.createElement('div');
      row.className = 'card-row';
      row.innerHTML = `<div style="flex:1;min-width:0;"><h3 style="font-size:13.5px;color:#fae5b8;">${it.title}</h3><p style="font-size:11.5px;color:#cbbba0;margin-top:2px;">${it.sub}</p></div>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = it.primary ? 'jump-btn cinematic' : 'jump-btn';
      btn.textContent = it.btn;
      btn.addEventListener('click', () => openDrawer(it.tab));
      row.appendChild(btn);
      drawerBody.appendChild(row);
    }
  } else if (tab === 'daily') {
    const summary = getDailyMissionSummary(save);
    drawerTitle.textContent = `Nhiệm Vụ Ngày · ${summary.points}/100đ`;

    const msBox = document.createElement('div');
    msBox.className = 'card-row';
    msBox.style.cssText = 'flex-direction:column;align-items:stretch;gap:8px;border-color:rgba(250,204,21,0.45);background:rgba(24,18,12,0.92);';
    msBox.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;"><strong style="color:#fef08a;font-size:13px;">Điểm Năng Động Ngày (${summary.dayKey})</strong><span style="font-size:12px;color:#fde68a;font-weight:800;">${summary.points} / 100 điểm</span></div><div class="afk-progress-track"><div class="afk-progress-fill" style="width:${Math.min(100, summary.points)}%"></div></div>`;
    const msRow = document.createElement('div');
    msRow.style.cssText = 'display:flex;gap:8px;';
    for (const ms of summary.milestones) {
      const mBtn = document.createElement('button');
      mBtn.type = 'button';
      mBtn.className = `jump-btn${ms.ready ? ' cinematic' : ''}`;
      mBtn.style.flex = '1';
      mBtn.disabled = ms.claimed || !ms.ready;
      mBtn.textContent = ms.claimed
        ? `Đã mở ${ms.points}đ`
        : ms.ready
          ? `Mở Rương ${ms.points}đ (+${ms.silver}B)`
          : `Mốc ${ms.points}đ (+${ms.silver}B${ms.shards ? `+${ms.shards} Mảnh` : ''})`;
      mBtn.addEventListener('click', () => {
        const res = claimDailyMilestone(save, ms.id);
        if (res.ok) {
          grantRewards(res.silver, res.xp, ms.name);
          syncHud();
        }
        showToast(res.msg);
        openDrawer('daily');
      });
      msRow.appendChild(mBtn);
    }
    msBox.appendChild(msRow);
    drawerBody.appendChild(msBox);

    for (const t of summary.tasks) {
      const row = document.createElement('div');
      row.className = 'card-row';
      row.innerHTML = `<div style="flex:1;min-width:0;"><h3 style="font-size:13px;color:${t.claimed ? '#86efac' : '#fae5b8'};">${t.name} (${t.cur}/${t.target})</h3><p style="font-size:11.5px;color:#cbbba0;margin-top:2px;">${t.desc} · Thưởng: +${t.silver}B · +${t.xp} XP · +${t.points}đ</p></div>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `jump-btn${t.ready ? ' cinematic' : ''}`;
      btn.disabled = t.claimed;
      btn.textContent = t.claimed ? 'Đã nhận' : (t.ready ? 'Nhận' : 'Đi làm');
      btn.addEventListener('click', () => {
        if (t.ready) {
          const res = claimDailyMission(save, t.id);
          if (res.ok) {
            grantRewards(res.silver, res.xp, t.name);
            syncHud();
          }
          showToast(res.msg);
          openDrawer('daily');
        } else if (!t.claimed) {
          openDrawer(t.tab);
        }
      });
      row.appendChild(btn);
      drawerBody.appendChild(row);
    }
  } else if (tab === 'region_npcs') {
    const sc = overworld.getActiveScene();
    const isWorld = sc?.id === 'world';
    drawerTitle.textContent = isWorld ? 'Địa Danh Đại Việt' : `NPC · ${sc?.label || ''}`;
    const facs = overworld.getActiveFacilities({ includeHidden: true });
    if (!facs.length) {
      const empty = document.createElement('p');
      empty.className = 'prep-tip';
      empty.textContent = 'Đang diễn cảnh cốt truyện — ra Đại Bản Đồ để gặp NPC.';
      drawerBody.appendChild(empty);
      return;
    }
    for (const f of facs) {
      const locked = isWorld && f.regionId && !isRegionUnlocked(f.regionId);
      const reqCh = REGION_UNLOCK_CHAPTER[f.regionId] || 1;
      const ic = facilityIconPath(f.action, locked);
      const row = document.createElement('div');
      row.className = 'card-row';
      row.innerHTML = `<div class="card-visual-lead"><img src="${ic}" class="card-thumb-ic" alt="" /><div><h3><span class="npc-badge-pill" style="color:${locked ? '#94a3b8' : f.color}">${locked ? `Ch.${reqCh}` : f.badge}</span>${f.name}</h3><p>${locked ? `Mở ở Chương ${reqCh}` : f.cta}</p></div></div>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `jump-btn${locked ? '' : ' cinematic'}`;
      btn.textContent = locked ? `Ch.${reqCh}` : 'Đi tới';
      btn.disabled = locked;
      btn.addEventListener('click', () => {
        closeDrawer();
        overworld.walkToFacility(f);
      });
      row.appendChild(btn);
      drawerBody.appendChild(row);
    }
  } else if (tab === 'party') {
    drawerTitle.textContent = 'Đội Hình · Tâm Pháp';
    const subBar = document.createElement('div');
    subBar.className = 'subtab-bar';
    for (const [key, lbl] of [['board', 'Bàn Cờ 4×4'], ['skills', 'Tâm Pháp'], ['bonds', 'Trấn Phái'], ['roster', `Võ Hiệp (${save.battleSquad.length + 2}/6)`]]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `subtab-btn${partySubTab === key ? ' active' : ''}`;
      b.textContent = lbl;
      b.addEventListener('click', () => { partySubTab = key; openDrawer('party'); });
      subBar.appendChild(b);
    }
    drawerBody.appendChild(subBar);

    if (partySubTab === 'board') {
      const tip = document.createElement('p');
      tip.className = 'prep-tip';
      tip.innerHTML = 'Chạm võ hiệp rồi chạm ô 4×4 (tối đa <strong>6 người</strong>).';
      const wrap = document.createElement('div');
      wrap.className = 'formation-4x4-wrap';
      renderFormationBoard(wrap);
      renderSynergyBox(wrap);
      drawerBody.append(tip, wrap);
    } else if (partySubTab === 'skills') {
      const prog = computeHeroProgression(save);
      const elemIc = UI_ICONS.elem[prog.school.element] || UI_ICONS.focus;
      const head = document.createElement('div');
      head.className = 'card-row';
      head.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.sectPassive[prog.school.id] || UI_ICONS.focus}" class="card-thumb-ic" alt="" /><div><h3>${prog.school.name}</h3><div class="stat-chip-row">${statChip(elemIc, prog.school.element)}${statChip(UI_ICONS.star, `Điểm: ${prog.availPoints}`)}</div></div></div>`;
      drawerBody.appendChild(head);

      const sectBox = document.createElement('div');
      sectBox.className = 'card-row';
      sectBox.innerHTML = prog.hasChosenSect
        ? `<div class="card-visual-lead"><img src="${UI_ICONS.sectPassive[prog.school.id] || UI_ICONS.focus}" class="card-thumb-ic" alt="" /><div><h3>Môn Phái: ${prog.school.name}</h3><p>Đã bái sư cố định — không thể chuyển phái.</p></div></div><span class="sect-locked-badge">Cố Định</span>`
        : `<div class="card-visual-lead"><img src="${UI_ICONS.lock}" class="card-thumb-ic" alt="" /><div><h3>Chưa Nhập Môn</h3><p>Chọn 1 môn phái duy nhất khi hoàn thành Chương 2 · Hồi 10.</p></div></div>`;
      drawerBody.appendChild(sectBox);

      const branchIcons = { atkLv: UI_ICONS.sword, hpLv: UI_ICONS.shield, critLv: UI_ICONS.speed, ultLv: UI_ICONS.focus };
      for (const br of SKILL_BRANCHES) {
        const cur = save.skills[br.key] || 0;
        const row = document.createElement('div');
        row.className = 'card-row';
        row.innerHTML = `<div class="card-visual-lead"><img src="${branchIcons[br.key] || UI_ICONS.focus}" class="card-thumb-ic" alt="" /><div><h3>${br.name} <span style="color:#fbbf24">${cur}/${br.max}</span></h3><p>${br.desc}</p></div></div>`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `jump-btn${prog.availPoints > 0 && cur < br.max ? ' cinematic' : ''}`;
        btn.textContent = cur >= br.max ? 'Max' : '+1';
        btn.disabled = cur >= br.max || prog.availPoints <= 0;
        btn.addEventListener('click', () => {
          save.skills[br.key] = cur + 1;
          writeSave(save);
          syncHud();
          showToast(`${br.name} +1!`);
          openDrawer('party');
        });
        row.appendChild(btn);
        drawerBody.appendChild(row);
      }

      const maxChReached = getMaxChapterReached(save);
      for (const art of SUPREME_ART_LIST) {
        const learned = Array.isArray(save.supremeArts) && save.supremeArts.includes(art.key);
        const locked = !learned && maxChReached < art.reqChapter && !save.unlockAllRegions;
        const aRow = document.createElement('div');
        aRow.className = 'card-row';
        aRow.innerHTML = `<div class="card-visual-lead"><img src="${locked ? UI_ICONS.lock : UI_ICONS.scroll}" class="card-thumb-ic" alt="" /><div><h3>${art.name}</h3><p>${art.effect}</p></div></div>`;
        const aBtn = document.createElement('button');
        aBtn.type = 'button';
        aBtn.className = `jump-btn${learned ? ' cinematic' : ''}`;
        aBtn.textContent = learned ? 'Đã học' : locked ? `Ch.${art.reqChapter}` : `${art.cost}B`;
        aBtn.disabled = learned || locked;
        aBtn.addEventListener('click', () => {
          const res = learnSupremeArt(save, art.key, maxChReached);
          if (res.ok) { writeSave(save); syncHud(); }
          showToast(res.msg);
          openDrawer('party');
        });
        aRow.appendChild(aBtn);
        drawerBody.appendChild(aRow);
      }
    } else if (partySubTab === 'bonds') {
      const prog = computeHeroProgression(save);
      const activeIds = new Set(['hero', 'kha_van', ...(save.battleSquad || [])]);
      const ownedIds = new Set(['hero', 'kha_van', ...(save.recruited || [])]);
      const nameOf = (cid) => {
        if (cid === 'hero') return 'Trần Phong';
        if (cid === 'kha_van') return 'Kha Vân';
        const c = COMPANIONS.find((x) => x.id === cid);
        return c ? companionDisplayName(c) : cid;
      };

      const sigHead = document.createElement('div');
      sigHead.className = 'card-row';
      sigHead.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.sword}" class="card-thumb-ic" alt="" /><div><h3>Vũ Khí Trấn Phái</h3><div class="stat-chip-row">${statChip(UI_ICONS.coin, `${save.silver} Bạc`)}${statChip(UI_ICONS.star, `Tầng 1–${SIGNATURE_MAX_LEVEL}`)}</div></div></div>`;
      drawerBody.appendChild(sigHead);

      const sigOwners = [
        ...(prog.hasChosenSect ? [{ ownerId: prog.school.id, ownerName: 'Trần Phong' }] : []),
        ...(save.battleSquad || []).map((cid) => ({ ownerId: cid, ownerName: nameOf(cid) })),
      ];
      if (!prog.hasChosenSect) {
        const lockSig = document.createElement('div');
        lockSig.className = 'card-row';
        lockSig.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.lock}" class="card-thumb-ic" alt="" /><div><h3>Vũ Khí Trấn Phái · Trần Phong</h3><p>Hoàn thành lễ nhập môn Ngũ Đại Võ Viện (Ch.2 Hồi 10) để rèn vũ khí trấn phái.</p></div></div>`;
        drawerBody.appendChild(lockSig);
      }
      for (const { ownerId, ownerName } of sigOwners) {
        const w = SIGNATURE_WEAPONS_BY_OWNER[ownerId];
        if (!w) continue;
        const lv = getSignatureLevel(save, ownerId);
        const cost = (SIGNATURE_COSTS[lv]?.silver) || 180;
        const passTxt = lv > 0 ? signaturePassiveDescription(w, lv) : 'Chưa rèn';
        const sigImg = getSignatureIcon(ownerId);
        const sRow = document.createElement('div');
        sRow.className = 'card-row';
        sRow.innerHTML = `<div class="card-visual-lead"><div class="gear-icon-frame" style="border-color:rgba(251,191,36,0.75);box-shadow:inset 0 0 10px rgba(251,191,36,0.22);"><img src="${sigImg}" alt="" />${lv > 0 ? `<span class="gear-enh-badge">T${lv}</span>` : ''}</div><div><h3>${w.name}</h3><p><strong>${ownerName}</strong> · ${passTxt}</p></div></div>`;
        const sBtn = document.createElement('button');
        sBtn.type = 'button';
        sBtn.className = `jump-btn${lv > 0 ? ' cinematic' : ''}`;
        sBtn.textContent = lv >= SIGNATURE_MAX_LEVEL ? 'Max' : `${lv === 0 ? 'Rèn' : 'Nâng'} ${cost}B`;
        sBtn.disabled = lv >= SIGNATURE_MAX_LEVEL;
        sBtn.addEventListener('click', () => {
          const res = upgradeSignatureWeapon(save, ownerId);
          if (res.ok) { writeSave(save); syncHud(); }
          showToast(res.msg);
          openDrawer('party');
        });
        sRow.appendChild(sBtn);
        drawerBody.appendChild(sRow);
      }

      const sortedCombos = [...BOND_COMBOS].sort((a, b) => {
        const aAct = a.pair.every((id) => activeIds.has(id)) ? 0 : a.pair.every((id) => ownedIds.has(id)) ? 1 : 2;
        const bAct = b.pair.every((id) => activeIds.has(id)) ? 0 : b.pair.every((id) => ownedIds.has(id)) ? 1 : 2;
        return aAct - bAct;
      });
      const activeComboCount = sortedCombos.filter((c) => c.pair.every((id) => activeIds.has(id))).length;
      const bHead = document.createElement('div');
      bHead.className = 'card-row';
      bHead.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.lotus}" class="card-thumb-ic" alt="" /><div><h3>Hợp Kích Liên Duyên</h3><div class="stat-chip-row">${statChip(UI_ICONS.check, `Kích hoạt: ${activeComboCount}`)}</div></div></div>`;
      drawerBody.appendChild(bHead);

      for (const combo of sortedCombos.slice(0, 12)) {
        const isAct = combo.pair.every((id) => activeIds.has(id));
        const isOwned = combo.pair.every((id) => ownedIds.has(id));
        const pairTxt = combo.pair.map(nameOf).join(' + ');
        const tag = isAct ? 'KÍCH HOẠT' : isOwned ? 'Chờ ra trận' : 'Chưa đủ';
        const pA = actorPortraitById(combo.pair[0]);
        const pB = actorPortraitById(combo.pair[1]);
        const cRow = document.createElement('div');
        cRow.className = 'card-row';
        cRow.innerHTML = `<div class="card-visual-lead"><div style="display:flex;gap:2px;flex-shrink:0;"><img src="${pA}" class="card-thumb-portrait" style="width:34px!important;height:34px!important;" alt="" /><img src="${pB}" class="card-thumb-portrait" style="width:34px!important;height:34px!important;" alt="" /></div><div><h3>${combo.name}</h3><p>${pairTxt} · <span style="color:${isAct ? '#34d399' : '#94a3b8'}">${tag}</span></p></div></div>`;
        drawerBody.appendChild(cRow);
      }
    } else {
      renderAfkRosterTab(drawerBody, {
        save,
        maxChapter: getMaxChapterReached(save),
        companions: COMPANIONS,
        companionDisplayName,
        companionPortrait,
        heroPortraitUrl: currentHeroAppearance().portraitUrl,
        getCompanionStars,
        getCompanionShards,
        companionStarMultiplier,
        starShardCost: STAR_SHARD_COST,
        starSilverCost: STAR_SILVER_COST,
        maxStars: MAX_COMPANION_STARS,
        upgradeCompanionStar,
        openCompanionStoryView,
        showToast,
        writeSave,
        syncHud,
        rerenderDrawer: () => openDrawer('party'),
        toggleDeploy: (cid) => {
          const inSq = save.battleSquad.includes(cid);
          if (inSq) {
            save.battleSquad = save.battleSquad.filter((x) => x !== cid);
            showToast('Đã rút đồng hành khỏi đội hình.');
          } else {
            if (save.battleSquad.length >= 4) {
              showToast('Đội hình đã đủ 6 người.');
              return;
            }
            save.battleSquad.push(cid);
            showToast('Đã đưa đồng hành vào đội hình ra trận.');
          }
          // Overworld followers follow story progression only (v2.50.0)
          writeSave(save);
          syncFollowers();
          openDrawer('party');
        },
      });

      const activeIds = ['hero', 'kha_van', ...(save.battleSquad || []).slice(0, 4)];
      const bondHead = document.createElement('div');
      bondHead.className = 'card-row';
      bondHead.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.lotus}" class="card-thumb-ic" alt="" /><div><h3>Hữu Hảo Đội Hình</h3></div></div>`;
      drawerBody.appendChild(bondHead);

      const pairRows = [];
      for (let i = 0; i < activeIds.length; i++) {
        for (let j = i + 1; j < activeIds.length; j++) {
          const idA = activeIds[i];
          const idB = activeIds[j];
          const score = getPairAffinity(save, idA, idB);
          pairRows.push({ idA, idB, nameA: getCharacterProfile(idA).name, nameB: getCharacterProfile(idB).name, score, tier: getAffinityTier(score) });
        }
      }
      pairRows.sort((a, b) => b.score - a.score);
      const bondGrid = document.createElement('div');
      bondGrid.className = 'bond-affinity-list';
      for (const pr of pairRows) {
        const item = document.createElement('div');
        item.className = 'bond-affinity-row';
        item.innerHTML = `<div class="bond-affinity-top"><span class="bond-pair-names">${pr.nameA} &amp; ${pr.nameB}</span><span class="bond-tier-tag" style="color:${pr.tier.color};border-color:${pr.tier.color}55;">${pr.tier.label} · ${pr.score}</span></div><div class="bond-bar-track"><div class="bond-bar-fill" style="width:${pr.score}%;background:${pr.tier.color};"></div></div>`;
        bondGrid.appendChild(item);
      }
      drawerBody.appendChild(bondGrid);
    }
  } else if (tab === 'quests') {
    const maxCh = getMaxChapterReached(save);
    drawerTitle.textContent = `Nhật Ký · Ch.${maxCh}/28`;

    const dailyQ = getDailyMissionSummary(save);
    const afkQ = computeAfkChestStatus(save, maxCh);
    const dailyQBanner = document.createElement('div');
    dailyQBanner.className = 'card-row';
    dailyQBanner.style.cssText = 'border-color:rgba(250,204,21,0.48);background:rgba(250,204,21,0.08);';
    dailyQBanner.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.star}" class="card-thumb-ic" alt="" /><div><h3>Nhiệm Vụ Ngày (${dailyQ.points}/100đ) · Rương Lữ Hành</h3><div class="stat-chip-row">${statChip(UI_ICONS.coin, `AFK +${afkQ.silver}B`)}${statChip(UI_ICONS.scroll, `Rương ẩn: ${(save.openedTreasures || []).length}/${SUBMAP_TREASURES.length}`)}</div></div></div>`;
    const dailyQBtn = document.createElement('button');
    dailyQBtn.type = 'button';
    dailyQBtn.className = `jump-btn${(dailyQ.claimableCount > 0 || afkQ.ready) ? ' cinematic' : ''}`;
    dailyQBtn.textContent = dailyQ.claimableCount > 0 ? `Nhận (${dailyQ.claimableCount})` : 'Mở';
    dailyQBtn.addEventListener('click', () => openDrawer(dailyQ.claimableCount > 0 ? 'daily' : 'activities'));
    dailyQBanner.appendChild(dailyQBtn);
    drawerBody.appendChild(dailyQBanner);

    const doneVq = save.sideStats?.villagerQuestsDone || [];
    const availVq = VILLAGER_QUESTS.filter((q) => (save.unlockAllRegions || maxCh >= q.unlockChapter) && !doneVq.includes(q.id)).length;
    const bountyBanner = document.createElement('div');
    bountyBanner.className = 'card-row';
    bountyBanner.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.ambush}" class="card-thumb-ic" alt="" /><div><h3>Truy Nã &amp; Ủy Thác</h3><div class="stat-chip-row">${statChip(UI_ICONS.scroll, `Mới: ${availVq}`)}${statChip(UI_ICONS.sword, `Hạ: ${save.sideStats?.bountyKills || 0}`)}</div></div></div>`;
    const bountyBtn = document.createElement('button');
    bountyBtn.type = 'button';
    bountyBtn.className = 'jump-btn cinematic';
    bountyBtn.textContent = 'Mở';
    bountyBtn.addEventListener('click', () => openDrawer('bounties'));
    bountyBanner.appendChild(bountyBtn);
    drawerBody.appendChild(bountyBanner);

    const actHub = document.createElement('div');
    actHub.className = 'card-row';
    actHub.style.cssText = 'flex-direction:column;align-items:stretch;gap:8px;background:rgba(212,168,83,0.08);border-color:rgba(212,168,83,0.34);';
    const actRank = arenaRankFor(save.sideStats?.arenaPoints || 0);
    const curFl = Math.min(TOWER_MAX_FLOOR, save.sideStats?.towerFloor || 1);
    actHub.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;"><strong style="color:#f6d98c;font-size:13px;">Hoạt Động Giang Hồ</strong><span style="font-size:11px;color:#cbd5e1;">Lôi Đài: ${actRank.name} · Tháp T.${curFl}</span></div>`;
    const actGrid = document.createElement('div');
    actGrid.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:6px;';
    const hubItems = [
      ['escort', 'Áp Tiêu', UI_ICONS.flag],
      ['camp', 'Lửa Trại', './assets/images/icons/camp.webp'],
      ['arena', 'Lôi Đài', UI_ICONS.sword],
      ['tower', 'Tháp 100', UI_ICONS.tower[0]],
      ['elem_tower', 'Ngũ Hành', './assets/images/v900/tower_kim.webp'],
      ['gacha', 'Vòng Quay', UI_ICONS.wheel],
      ['weekly_boss', 'Boss Tuần', UI_ICONS.boss],
    ];
    for (const [tKey, tLbl, tIc] of hubItems) {
      const hb = document.createElement('button');
      hb.type = 'button';
      hb.className = 'dlg-btn subtle';
      hb.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:5px;padding:7px 6px;font-size:11.5px;';
      hb.innerHTML = `<img src="${tIc}" class="ui-ic-xs" alt="" /><span>${tLbl}</span>`;
      hb.addEventListener('click', () => openDrawer(tKey));
      actGrid.appendChild(hb);
    }
    actHub.appendChild(actGrid);
    drawerBody.appendChild(actHub);

    const chBar = document.createElement('div');
    chBar.className = 'card-row';
    chBar.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.scroll}" class="card-thumb-ic" alt="" /><div><h3>Chương</h3></div></div>`;
    const sel = document.createElement('select');
    sel.style.cssText = 'background:#241c13;color:#f8efd8;border:1px solid #d4a853;border-radius:8px;padding:6px 8px;font-weight:700;max-width:190px;';
    for (const ch of CHAPTER_INDEX) {
      const opt = document.createElement('option');
      opt.value = String(ch.chapter);
      opt.textContent = `Ch.${ch.chapter}: ${ch.title}`;
      if (ch.chapter === selectedJournalChapter) opt.selected = true;
      sel.appendChild(opt);
    }
    sel.addEventListener('change', () => {
      selectedJournalChapter = Number(sel.value) || 1;
      openDrawer('quests');
    });
    chBar.appendChild(sel);
    drawerBody.appendChild(chBar);

    const chInfo = CHAPTER_INDEX.find((c) => c.chapter === selectedJournalChapter) || CHAPTER_INDEX[0];
    const maxReachedEp = Math.max(save.epIndex || 0, save.maxEpIndex || 0);
    for (let i = chInfo.startIndex; i < chInfo.startIndex + chInfo.count; i++) {
      const ep = ALL_EPISODES[i];
      const done = i < maxReachedEp;
      const now = i === save.epIndex;
      const locked = !save.unlockAllRegions && i > maxReachedEp;
      const isCine = CINEMATIC_EP_IDS.has(ep.id) || ep.kind === 'boss' || ep.episode === 1;
      const hasChoice = Boolean(getChoicesForEpisode(ep.id));
      const epIc = locked ? UI_ICONS.lock : (ep.kind === 'boss' ? UI_ICONS.boss : (ep.kind === 'battle' ? UI_ICONS.sword : (done ? UI_ICONS.check : UI_ICONS.scroll)));
      const row = document.createElement('div');
      row.className = `card-row${locked ? ' locked-ep-row' : ''}`;
      row.innerHTML = `<div class="card-visual-lead"><img src="${epIc}" class="card-thumb-ic" alt="" /><div><h3>Hồi ${ep.episode} · ${locked ? 'Chưa mở khóa' : `${ep.title}${hasChoice ? ' [Nhánh]' : ''}`}</h3><p>${locked ? 'Hoàn thành hồi trước để mở' : ep.location}</p></div></div>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `jump-btn${!locked && (isCine || now) ? ' cinematic' : ''}`;
      btn.textContent = locked ? 'Khóa' : (now ? 'Đang mở' : (done ? 'Lại' : (isCine ? 'Cảnh' : 'Mở')));
      btn.disabled = locked;
      btn.addEventListener('click', () => {
        if (locked) return;
        closeDrawer();
        jumpToEpisode(i);
      });
      row.appendChild(btn);
      drawerBody.appendChild(row);
    }
  } else if (tab === 'bag') {
    const prog = computeHeroProgression(save);
    drawerTitle.textContent = `Hành Trang (${save.ownedGear.length}/${ALL_GEAR.length})`;

    const sum = document.createElement('div');
    sum.className = 'card-row';
    sum.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.hammer}" class="card-thumb-ic" alt="" /><div><h3>Lò Rèn +${save.forgeLv}</h3><div class="stat-chip-row">${statChip(UI_ICONS.shield, `+${prog.bonusHp} HP`)}${statChip(UI_ICONS.sword, `+${prog.bonusAtk} Công`)}${statChip(UI_ICONS.focus, `+${prog.bonusDef} Thủ`)}${statChip(UI_ICONS.coin, `${save.silver}`)}</div></div></div>`;
    const forgeCost = 25 + save.forgeLv * 20;
    const forgeBtn = document.createElement('button');
    forgeBtn.type = 'button';
    forgeBtn.className = 'jump-btn cinematic';
    forgeBtn.textContent = `Rèn ${forgeCost}B`;
    forgeBtn.addEventListener('click', () => {
      if (save.silver < forgeCost) { showToast(`Cần ${forgeCost} Bạc.`); return; }
      save.silver -= forgeCost;
      save.forgeLv += 1;
      recordDailyProgress(save, 'forge', 1);
      writeSave(save);
      syncHud();
      showToast(`Lò Rèn +${save.forgeLv}!`);
      openDrawer('bag');
    });
    const autoEqBtn = document.createElement('button');
    autoEqBtn.type = 'button';
    autoEqBtn.className = `jump-btn${hasBetterGearInBag(save) ? ' cinematic' : ''}`;
    autoEqBtn.textContent = 'Mặc nhanh';
    autoEqBtn.addEventListener('click', () => {
      const res = autoEquipBestGear(save);
      if (res.ok) { writeSave(save); syncHud(); }
      showToast(res.msg);
      openDrawer('bag');
    });
    const bulkBtn = document.createElement('button');
    bulkBtn.type = 'button';
    bulkBtn.className = 'jump-btn';
    bulkBtn.textContent = 'Phân giải';
    bulkBtn.addEventListener('click', () => {
      const res = sellUnusedCommonGear(save);
      if (res.ok) { writeSave(save); syncHud(); }
      showToast(res.msg);
      openDrawer('bag');
    });
    const topBtns = document.createElement('div');
    topBtns.style.cssText = 'display:flex;flex-direction:column;gap:5px;';
    topBtns.append(forgeBtn, autoEqBtn, bulkBtn);
    sum.appendChild(topBtns);
    drawerBody.appendChild(sum);

    const grid = document.createElement('div');
    grid.className = 'equip-grid-6';
    for (const sl of EQUIP_SLOTS) {
      const eq = GEAR_BY_ID[save.equipped[sl.key]];
      const rm = getGearRarityMeta(eq?.rarity);
      const eqEnh = eq ? getGearEnhanceLevel(save, eq.id) : 0;
      const card = document.createElement('div');
      card.className = `equip-slot-card${bagSlotFilter === sl.key ? ' active-slot' : ''}`;
      card.style.cursor = 'pointer';
      const stTxt = eq?.stats
        ? Object.entries(eq.stats).slice(0, 2).map(([k, v]) => `${STAT_LABELS[k] || k}+${v < 1 ? Math.round(v * 100) + '%' : v}`).join(' · ')
        : 'Trống';
      card.innerHTML = `${gearArtHtml(eq, eqEnh, true)}<div class="equip-slot-meta"><small>${sl.label}</small><strong style="color:${eq ? rm.color : '#94a3b8'}">${eq ? eq.name : '— Trống —'}</strong><span>${stTxt}</span></div>`;
      card.addEventListener('click', () => { bagSlotFilter = sl.key; openDrawer('bag'); });
      grid.appendChild(card);
    }
    drawerBody.appendChild(grid);

    const dropHint = document.createElement('div');
    dropHint.className = 'card-row';
    dropHint.style.cssText = 'background:rgba(212,168,83,0.09);border-color:rgba(212,168,83,0.32);';
    dropHint.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.wheel}" class="card-thumb-ic" alt="" /><div><h3>Nguồn Trang Bị</h3><p>Nhận qua Đấu Boss, Phó Bản (Boss Tuần, Mê Cung, Áp Tiêu, Tháp 100, Truy Nã) hoặc Vòng Quay Trang Bị.</p></div></div>`;
    const goGearGacha = document.createElement('button');
    goGearGacha.type = 'button';
    goGearGacha.className = 'jump-btn cinematic';
    goGearGacha.textContent = 'Quay Đồ';
    goGearGacha.addEventListener('click', () => { gachaSubTab = 'gear'; openDrawer('gacha'); });
    dropHint.appendChild(goGearGacha);
    drawerBody.appendChild(dropHint);

    const currentEq = GEAR_BY_ID[save.equipped[bagSlotFilter]] || null;
    const slotItems = ALL_GEAR
      .filter((g) => g.slot === bagSlotFilter && save.ownedGear.includes(g.id))
      .sort((a, b) => {
        const ae = save.equipped[a.slot] === a.id ? 0 : 1;
        const be = save.equipped[b.slot] === b.id ? 0 : 1;
        if (ae !== be) return ae - be;
        return gearPrice(b) - gearPrice(a);
      });

    if (!slotItems.length) {
      const emp = document.createElement('p');
      emp.className = 'prep-tip';
      emp.textContent = 'Chưa có trang bị cho ô này. Hãy săn Boss, đi Phó Bản hoặc quay Vòng Quay Trang Bị.';
      drawerBody.appendChild(emp);
    }

    for (const item of slotItems) {
      const owned = true;
      const isEq = save.equipped[item.slot] === item.id;
      const diffHtml = formatGearStatComparison(item, currentEq);
      const enhLv = getGearEnhanceLevel(save, item.id);
      const enhCost = getGearEnhanceCost(item, enhLv);
      const sellVal = getGearSellValue(item, enhLv);
      const rm = getGearRarityMeta(item.rarity);
      const row = document.createElement('div');
      row.className = 'card-row';
      if (isEq) row.style.borderColor = rm.border;
      row.innerHTML = `<div class="card-visual-lead">${gearArtHtml(item, enhLv, false)}<div><h3><span style="color:${rm.color}">${item.name}</span><span class="gear-rarity-pill" style="color:${rm.color};background:${rm.glow};border:1px solid ${rm.border};">${rm.label}</span></h3><p>${diffHtml}${enhLv > 0 ? ` · <strong style="color:#fbbf24">+${enhLv * 14}%</strong>` : ''}</p></div></div>`;
      const btnCol = document.createElement('div');
      btnCol.style.cssText = 'display:flex;flex-direction:column;gap:4px;flex-shrink:0;';

      const b = document.createElement('button');
      b.type = 'button';
      b.className = `jump-btn${isEq ? ' cinematic' : ''}`;
      b.textContent = isEq ? 'Đang mặc' : 'Mặc';
      b.disabled = isEq;
      b.addEventListener('click', () => {
        save.equipped[item.slot] = item.id;
        writeSave(save);
        syncHud();
        showToast(`Đã mặc ${item.name}!`);
        openDrawer('bag');
      });
      btnCol.appendChild(b);

      if (owned) {
        const enhBtn = document.createElement('button');
        enhBtn.type = 'button';
        enhBtn.className = 'jump-btn';
        enhBtn.textContent = enhLv >= GEAR_MAX_ENHANCE ? 'Max +10' : `+${enhLv + 1} (${enhCost}B)`;
        enhBtn.disabled = enhLv >= GEAR_MAX_ENHANCE;
        enhBtn.addEventListener('click', () => {
          const res = enhanceGearItem(save, item.id);
          if (res.ok) { recordDailyProgress(save, 'forge', 1); writeSave(save); syncHud(); }
          showToast(res.msg);
          openDrawer('bag');
        });
        btnCol.appendChild(enhBtn);

        if (!isEq) {
          const sellBtn = document.createElement('button');
          sellBtn.type = 'button';
          sellBtn.className = 'jump-btn';
          sellBtn.textContent = `Bán +${sellVal}B`;
          sellBtn.addEventListener('click', () => {
            const res = sellGearItem(save, item.id);
            if (res.ok) { writeSave(save); syncHud(); }
            showToast(res.msg);
            openDrawer('bag');
          });
          btnCol.appendChild(sellBtn);
        }
      }
      row.appendChild(btnCol);
      drawerBody.appendChild(row);
    }
  } else if (tab === 'baucua') {
    drawerTitle.textContent = 'Sới Bầu Cua';
    const top = document.createElement('div');
    top.className = 'card-row';
    top.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.baucua.bau}" class="card-thumb-ic" alt="" /><div><h3>Bầu Cua Dân Gian</h3><div class="stat-chip-row">${statChip(UI_ICONS.coin, `${save.silver} Bạc`)}${statChip(UI_ICONS.trophy, `Thắng: ${save.sideStats.bauCuaWins}`)}</div></div></div>`;
    const tavBtn = document.createElement('button');
    tavBtn.type = 'button';
    tavBtn.className = 'jump-btn';
    tavBtn.textContent = 'Quán Trà';
    tavBtn.addEventListener('click', () => openDrawer('tavern'));
    top.appendChild(tavBtn);
    drawerBody.appendChild(top);

    const grid = document.createElement('div');
    grid.className = 'baucua-grid';
    for (const f of BAUCUA_FACES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `baucua-face${bauCuaFace === f.id ? ' active' : ''}`;
      btn.style.borderColor = bauCuaFace === f.id ? f.color : 'rgba(213, 162, 70, 0.35)';
      btn.innerHTML = `<img src="${UI_ICONS.baucua[f.id]}" alt="${f.name}" /><strong style="color:${f.color}">${f.name}</strong>`;
      btn.addEventListener('click', () => { bauCuaFace = f.id; openDrawer('baucua'); });
      grid.appendChild(btn);
    }
    drawerBody.appendChild(grid);

    const stakeRow = document.createElement('div');
    stakeRow.className = 'subtab-bar';
    for (const st of [10, 25, 50]) {
      const sb = document.createElement('button');
      sb.type = 'button';
      sb.className = `subtab-btn${bauCuaStake === st ? ' active' : ''}`;
      sb.textContent = `${st}B`;
      sb.addEventListener('click', () => { bauCuaStake = st; openDrawer('baucua'); });
      stakeRow.appendChild(sb);
    }
    drawerBody.appendChild(stakeRow);

    const rollBtn = document.createElement('button');
    rollBtn.type = 'button';
    rollBtn.className = 'dlg-btn primary';
    rollBtn.style.width = '100%';
    rollBtn.textContent = `Lắc (${bauCuaStake}B)`;
    rollBtn.addEventListener('click', () => {
      if (save.silver < bauCuaStake) { showToast(`Cần ${bauCuaStake} Bạc.`); return; }
      save.silver -= bauCuaStake;
      const res = rollBauCua(bauCuaFace, bauCuaStake);
      if (res.payout > 0) {
        save.silver += res.payout;
        save.sideStats.bauCuaWins = (save.sideStats.bauCuaWins || 0) + 1;
        showToast(`Trúng ${res.hits} mặt! +${res.payout}B`);
      } else {
        showToast('Trượt ván này!');
      }
      lastBauCuaResult = res;
      writeSave(save);
      syncHud();
      openDrawer('baucua');
    });
    drawerBody.appendChild(rollBtn);

    if (lastBauCuaResult) {
      const tray = document.createElement('div');
      tray.className = 'dice-tray';
      tray.innerHTML = lastBauCuaResult.dice.map((d) => `<span class="dice-pill" style="border-color:${d.color};color:${d.color}"><img src="${UI_ICONS.baucua[d.id]}" alt="${d.name}" />${d.name}</span>`).join('');
      const msg = document.createElement('p');
      msg.className = 'prep-tip';
      msg.innerHTML = lastBauCuaResult.hits > 0
        ? `Trúng <strong>${lastBauCuaResult.hits}</strong> mặt · <strong>+${lastBauCuaResult.payout}B</strong>`
        : 'Không trùng linh vật đã đặt.';
      drawerBody.append(tray, msg);
    }
  } else if (tab === 'gacha') {
    drawerTitle.textContent = 'Vòng Quay · Nhân Vật & Trang Bị';
    const subBar = document.createElement('div');
    subBar.className = 'subtab-bar';
    for (const [k, lbl] of [['hero', 'Vòng Quay Nhân Vật'], ['gear', 'Vòng Quay Trang Bị']]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `subtab-btn${gachaSubTab === k ? ' active' : ''}`;
      b.textContent = lbl;
      b.addEventListener('click', () => { gachaSubTab = k; openDrawer('gacha'); });
      subBar.appendChild(b);
    }
    drawerBody.appendChild(subBar);

    if (gachaSubTab === 'hero') {
      const sEp = save.sideStats.gachaSinceEpic || 0;
      const sLg = save.sideStats.gachaSinceLegendary || 0;
      const storyGot = STORY_RECRUITS_10.filter((r) => save.recruited.includes(r.id)).length;
      const gachaOwned = save.recruited.filter((id) => id !== 'kha_van' && !STORY_RECRUITS_10.some((r) => r.id === id)).length;

      const head = document.createElement('div');
      head.className = 'card-row';
      head.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.wheel}" class="card-thumb-ic" alt="" /><div><h3>Chiêu Hiền Quán · 51 Võ Hiệp</h3><div class="stat-chip-row">${statChip(UI_ICONS.coin, `${save.silver}B`)}${statChip(UI_ICONS.star, `BH Bậc 4: ${sEp}/10`)}${statChip(UI_ICONS.trophy, `BH Bậc 5: ${sLg}/80`)}</div><p style="margin-top:4px;font-size:11px;color:#cbd5e1;">Đã có: ${gachaOwned}/51 tướng Quay · ${storyGot}/10 đồng hành Cốt Truyện</p></div></div>`;
      drawerBody.appendChild(head);

      const rateBox = document.createElement('div');
      rateBox.className = 'card-row';
      rateBox.style.cssText = 'flex-direction:column;align-items:stretch;gap:6px;background:rgba(212,168,83,0.08);';
      rateBox.innerHTML = `<div style="font-size:11.5px;font-weight:800;color:#f6d98c;">Cấp Bậc &amp; Tỉ Lệ Quay Nhân Vật (Chuẩn Game Gốc)</div>` +
        `<div style="display:flex;flex-wrap:wrap;gap:5px;">` +
        HERO_GACHA_RARITIES.map((r) => `<span style="font-size:11px;padding:3px 7px;border-radius:6px;border:1px solid ${r.color};color:${r.color};background:rgba(15,12,9,0.75);">Bậc ${r.tier} ${r.name}: <strong>${r.rate}%</strong></span>`).join('') +
        `</div><div style="font-size:10.5px;color:#cbd5e1;">Mốc 10 lượt đảm bảo Bậc 4 (Tử Ngọc)+ · Mốc 80 lượt đảm bảo Bậc 5 (Long Phượng). Trùng tướng hóa +20 Mảnh Đột Phá &amp; hoàn Bạc.</div>`;
      drawerBody.appendChild(rateBox);

      const actions = document.createElement('div');
      actions.className = 'subtab-bar';
      const doHeroPull = (cnt, cost) => {
        if (save.silver < cost) { showToast(`Cần ${cost} Bạc.`); return; }
        save.silver -= cost;
        const out = spinHeroGacha(save, cnt);
        // Overworld followers follow story progression only (v2.50.0)
        lastGachaResults = out.results;
        writeSave(save);
        syncFollowers();
        syncHud();
        openDrawer('gacha');
      };
      const b1 = document.createElement('button');
      b1.type = 'button';
      b1.className = 'dlg-btn primary';
      b1.style.flex = '1';
      b1.textContent = `Quay ×1 (${HERO_GACHA_CONFIG.singleCost}B)`;
      b1.addEventListener('click', () => doHeroPull(1, HERO_GACHA_CONFIG.singleCost));
      const b5 = document.createElement('button');
      b5.type = 'button';
      b5.className = 'dlg-btn danger';
      b5.style.flex = '1';
      b5.textContent = `Quay ×5 (${HERO_GACHA_CONFIG.fiveCost}B)`;
      b5.addEventListener('click', () => doHeroPull(5, HERO_GACHA_CONFIG.fiveCost));
      actions.append(b1, b5);
      drawerBody.appendChild(actions);
    } else {
      const sEx = save.sideStats.gearSinceExcellent || 0;
      const sTop = save.sideStats.gearSinceExceptional || 0;

      const head = document.createElement('div');
      head.className = 'card-row';
      head.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.chest}" class="card-thumb-ic" alt="" /><div><h3>Rương Trang Bị · ${save.ownedGear.length}/${ALL_GEAR.length}</h3><div class="stat-chip-row">${statChip(UI_ICONS.coin, `${save.silver}B`)}${statChip(UI_ICONS.star, `BH Xuất Sắc: ${sEx}/10`)}${statChip(UI_ICONS.trophy, `BH Trác Việt: ${sTop}/50`)}</div></div></div>`;
      drawerBody.appendChild(head);

      const rateBox = document.createElement('div');
      rateBox.className = 'card-row';
      rateBox.style.cssText = 'flex-direction:column;align-items:stretch;gap:6px;background:rgba(212,168,83,0.08);';
      rateBox.innerHTML = `<div style="font-size:11.5px;font-weight:800;color:#f6d98c;">Phẩm Chất &amp; Tỉ Lệ Quay Trang Bị (Chuẩn Game Gốc)</div>` +
        `<div style="display:flex;flex-wrap:wrap;gap:5px;">` +
        GEAR_GACHA_RARITIES.map((r) => `<span style="font-size:11px;padding:3px 7px;border-radius:6px;border:1px solid ${r.color};color:${r.color};background:rgba(15,12,9,0.75);">Bậc ${r.rank} ${r.name}: <strong>${r.rate}%</strong></span>`).join('') +
        `</div><div style="font-size:10.5px;color:#cbd5e1;">Mốc 10 lượt đảm bảo Xuất Sắc+ · Mốc 50 lượt đảm bảo Trác Việt. Trùng trang bị hoàn 80% Bạc.</div>`;
      drawerBody.appendChild(rateBox);

      const actions = document.createElement('div');
      actions.className = 'subtab-bar';
      const doGearPull = (cnt, cost) => {
        if (save.silver < cost) { showToast(`Cần ${cost} Bạc.`); return; }
        save.silver -= cost;
        const out = spinGearGacha(save, cnt, cost);
        lastGachaResults = out.results;
        writeSave(save);
        syncHud();
        openDrawer('gacha');
      };
      const b1 = document.createElement('button');
      b1.type = 'button';
      b1.className = 'dlg-btn primary';
      b1.style.flex = '1';
      b1.textContent = `Quay ×1 (${GEAR_GACHA_CONFIG.singleCost}B)`;
      b1.addEventListener('click', () => doGearPull(1, GEAR_GACHA_CONFIG.singleCost));
      const b5 = document.createElement('button');
      b5.type = 'button';
      b5.className = 'dlg-btn danger';
      b5.style.flex = '1';
      b5.textContent = `Quay ×5 (${GEAR_GACHA_CONFIG.fiveCost}B)`;
      b5.addEventListener('click', () => doGearPull(5, GEAR_GACHA_CONFIG.fiveCost));
      actions.append(b1, b5);
      drawerBody.appendChild(actions);
    }

    for (const r of lastGachaResults) {
      const row = document.createElement('div');
      row.className = 'card-row';
      row.style.borderColor = r.tierColor || (r.rare ? '#fbbf24' : '');
      const thumbSrc = r.portrait || UI_ICONS.chest;
      const badgeTxt = r.tierName ? `Bậc ${r.tier} · ${r.tierName}` : (r.rare ? 'HIẾM' : 'QUÀ');
      row.innerHTML = `<div class="card-visual-lead"><img src="${thumbSrc}" alt="${r.title}" class="card-thumb-portrait" /><div><h3 style="color:${r.tierColor || '#f8efd8'};">${r.title}</h3><p>${r.sub}</p></div></div><span class="choice-tag" style="border-color:${r.tierColor || '#d4a853'};color:${r.tierColor || '#fde68a'};">${badgeTxt}</span>`;
      drawerBody.appendChild(row);
    }

    if (gachaSubTab === 'hero') {
      const stBox = document.createElement('div');
      stBox.className = 'card-row';
      stBox.style.cssText = 'flex-direction:column;align-items:stretch;gap:5px;';
      stBox.innerHTML = `<div style="font-size:12px;font-weight:800;color:#fde68a;">10 Đồng Hành Nhận Qua Cốt Truyện Chính</div>` +
        `<div style="display:flex;flex-wrap:wrap;gap:4px;">` +
        STORY_RECRUITS_10.map((sr) => {
          const got = save.recruited.includes(sr.id);
          return `<span style="font-size:10.5px;padding:2px 6px;border-radius:5px;border:1px solid ${got ? '#4ade80' : 'rgba(255,255,255,0.18)'};color:${got ? '#86efac' : '#94a3b8'};">${sr.name} (Ch.${sr.chapter}${got ? ' ✓' : ''})</span>`;
        }).join('') + `</div>`;
      drawerBody.appendChild(stBox);
    }
  } else if (tab === 'fishing') {
    ensureDailyEconomyQuotas(save);
    const castsLeft = save.sideStats.fishCastsLeft;
    drawerTitle.textContent = `Câu Cá Sông Hồng (${castsLeft}/${FISHING_DAILY_LIMIT})`;
    const caught = save.sideStats.fishCaught || [];
    const head = document.createElement('div');
    head.className = 'card-row';
    head.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.fish}" class="card-thumb-ic" alt="" /><div><h3>Sổ Cá: ${caught.length}/${FISH_TABLE.length} · Lượt câu: ${castsLeft}/${FISHING_DAILY_LIMIT}</h3><p style="font-size:11px;color:#cbd5e1;margin:2px 0 4px;">Làm mới 10 lượt mỗi ngày · Hoàn thành hồi truyện mới +1 lượt</p><div class="stat-chip-row">${statChip(UI_ICONS.coin, `${save.silver}B`)}${statChip(UI_ICONS.fish, `Kho cá: ${save.sideStats.fishStock || 0}`)}${statChip('./assets/images/v900/loot_herb.webp', `Thảo: ${save.sideStats.herbs || 0}`)}</div></div></div>`;
    const campGo = document.createElement('button');
    campGo.type = 'button';
    campGo.className = 'jump-btn cinematic';
    campGo.textContent = 'Nấu Ăn';
    campGo.addEventListener('click', () => { campSubTab = 'cook'; openDrawer('camp'); });
    head.appendChild(campGo);
    drawerBody.appendChild(head);

    const bar = document.createElement('div');
    bar.className = 'subtab-bar';
    const bNorm = document.createElement('button');
    bNorm.type = 'button';
    bNorm.className = 'dlg-btn primary';
    bNorm.style.flex = '1';
    bNorm.textContent = castsLeft > 0 ? 'Mồi Thường (0B · -1 lượt)' : 'Hết lượt hôm nay';
    bNorm.disabled = castsLeft <= 0;
    bNorm.addEventListener('click', () => {
      ensureDailyEconomyQuotas(save);
      if (save.sideStats.fishCastsLeft <= 0) { showToast('Hết lượt câu hôm nay! Đánh thêm cốt truyện hoặc chờ qua ngày.'); return; }
      save.sideStats.fishCastsLeft -= 1;
      recordDailyProgress(save, 'fish', 1);
      const fish = castFishingLine('normal');
      if (!save.sideStats.fishCaught.includes(fish.id)) save.sideStats.fishCaught.push(fish.id);
      save.sideStats.fishStock = (save.sideStats.fishStock || 0) + 1;
      lastFishCatch = fish;
      grantRewards(fish.silver, fish.xp, `Câu được ${fish.name} (+1 Cá)`);
      openDrawer('fishing');
    });
    const bPrem = document.createElement('button');
    bPrem.type = 'button';
    bPrem.className = 'dlg-btn danger';
    bPrem.style.flex = '1';
    bPrem.textContent = castsLeft > 0 ? `Mồi Thơm (${FISHING_PREMIUM_COST}B · +2 Cá +1 Thảo)` : 'Hết lượt hôm nay';
    bPrem.disabled = castsLeft <= 0 || save.silver < FISHING_PREMIUM_COST;
    bPrem.addEventListener('click', () => {
      ensureDailyEconomyQuotas(save);
      if (save.sideStats.fishCastsLeft <= 0) { showToast('Hết lượt câu hôm nay!'); return; }
      if (save.silver < FISHING_PREMIUM_COST) { showToast(`Cần ${FISHING_PREMIUM_COST} Bạc.`); return; }
      save.silver = Math.max(0, save.silver - FISHING_PREMIUM_COST);
      save.sideStats.fishCastsLeft -= 1;
      recordDailyProgress(save, 'fish', 1);
      const fish = castFishingLine('premium');
      if (!save.sideStats.fishCaught.includes(fish.id)) save.sideStats.fishCaught.push(fish.id);
      save.sideStats.fishStock = (save.sideStats.fishStock || 0) + 2;
      save.sideStats.herbs = (save.sideStats.herbs || 0) + 1;
      lastFishCatch = fish;
      grantRewards(fish.silver, fish.xp, `Câu được ${fish.name} (+2 Cá, +1 Thảo)`);
      openDrawer('fishing');
    });
    bar.append(bNorm, bPrem);
    drawerBody.appendChild(bar);

    if (lastFishCatch) {
      const box = document.createElement('div');
      box.className = 'card-row';
      box.style.borderColor = '#fbbf24';
      box.innerHTML = `<div class="card-visual-lead"><img src="${lastFishCatch.id === 'hop_co' ? UI_ICONS.chest : UI_ICONS.fish}" class="card-thumb-ic" alt="" /><div><h3>${lastFishCatch.name} (${lastFishCatch.rarity})</h3><div class="stat-chip-row">${statChip(UI_ICONS.coin, `+${lastFishCatch.silver}B`)}${statChip(UI_ICONS.xp, `+${lastFishCatch.xp} KN`)}</div></div></div>`;
      drawerBody.appendChild(box);
    }

    for (const f of FISH_TABLE) {
      const has = caught.includes(f.id);
      const row = document.createElement('div');
      row.className = 'card-row';
      const ic = !has ? UI_ICONS.lock : (f.id === 'hop_co' ? UI_ICONS.chest : UI_ICONS.fish);
      row.innerHTML = `<div class="card-visual-lead"><img src="${ic}" class="card-thumb-ic" alt="" /><div><h3>${has ? f.name : '???'}</h3><div class="stat-chip-row">${statChip(UI_ICONS.star, f.rarity)}${statChip(UI_ICONS.coin, `${f.silver}B`)}</div></div></div><span class="choice-tag">${has ? 'CÓ' : 'CHƯA'}</span>`;
      drawerBody.appendChild(row);
    }
  } else if (tab === 'maze') {
    ensureDailyEconomyQuotas(save);
    const runsLeft = save.sideStats.mazeRunsLeft;
    drawerTitle.textContent = `Mật Khố · Tầng ${mazeState.floor}/${MAZE_MAX_FLOOR}`;
    const towerIc = UI_ICONS.tower[Math.min(4, Math.max(0, mazeState.floor - 1))];
    const info = document.createElement('div');
    info.className = 'card-row';
    info.innerHTML = `<div class="card-visual-lead"><img src="${towerIc}" class="card-thumb-ic" alt="" /><div><h3>Tầng ${mazeState.floor}/${MAZE_MAX_FLOOR} · Lượt hôm nay: ${runsLeft}/${MAZE_DAILY_RUNS}</h3><p>${mazeState.lastLog}</p><div class="stat-chip-row">${statChip(UI_ICONS.trophy, `Phá đảo: ${save.sideStats.mazeClears || 0}`)}${mazeState.inRun ? statChip(UI_ICONS.flag, 'Đang thám hiểm') : ''}</div></div></div>`;
    drawerBody.appendChild(info);

    const canStep = mazeState.inRun || runsLeft > 0;
    if (mazeState.pendingBattle) {
      const ambBtn = document.createElement('button');
      ambBtn.type = 'button';
      ambBtn.className = 'dlg-btn danger';
      ambBtn.style.width = '100%';
      ambBtn.textContent = `Tiếp Tục Chiến Đấu: ${mazeState.pendingBattle.title}`;
      ambBtn.addEventListener('click', () => {
        closeDrawer();
        openBattlePrep(mazeState.pendingBattle);
      });
      drawerBody.appendChild(ambBtn);
    } else {
      const paths = document.createElement('div');
      paths.className = 'subtab-bar';
      const pathDefs = [
        ['Lối Trái', UI_ICONS.ambush],
        ['Lối Giữa', UI_ICONS.chest],
        ['Lối Phải', UI_ICONS.spring],
      ];
      for (const [dir, pIc] of pathDefs) {
        const pb = document.createElement('button');
        pb.type = 'button';
        pb.className = 'dlg-btn primary maze-path-btn';
        pb.style.flex = '1';
        pb.disabled = !canStep;
        pb.innerHTML = `<img src="${pIc}" alt="" /><span>${canStep ? dir : 'Hết lượt'}</span>`;
        pb.addEventListener('click', () => {
          ensureDailyEconomyQuotas(save);
          if (!mazeState.inRun) {
            if (save.sideStats.mazeRunsLeft <= 0) { showToast('Đã hết 3 lượt Mật Khố hôm nay!'); return; }
            save.sideStats.mazeRunsLeft -= 1;
            mazeState.inRun = true;
            writeSave(save);
          }
          const curFloor = mazeState.floor;
          const ev = resolveMazeStep(curFloor, save.level);
          if (ev.kind === 'ambush' || ev.kind === 'boss') {
            const battleObj = {
              id: `MAZE_F${curFloor}`,
              title: ev.title,
              isMazeBattle: true,
              mazeFloor: curFloor,
              silver: ev.silver,
              xp: ev.xp,
              battlePack: { title: ev.title, enemies: ev.enemies },
            };
            mazeState = { floor: curFloor, inRun: true, pendingBattle: battleObj, lastLog: `${dir}: ${ev.desc}` };
            closeDrawer();
            openBattlePrep(battleObj);
          } else {
            grantRewards(ev.silver, ev.xp, ev.title);
            mazeState = { floor: Math.min(MAZE_MAX_FLOOR, curFloor + 1), inRun: true, pendingBattle: null, lastLog: `${dir}: ${ev.desc}` };
            openDrawer('maze');
          }
        });
        paths.appendChild(pb);
      }
      drawerBody.appendChild(paths);
    }

    const resetRow = document.createElement('button');
    resetRow.type = 'button';
    resetRow.className = 'dlg-btn subtle';
    resetRow.style.width = '100%';
    resetRow.textContent = mazeState.inRun ? 'Từ Bỏ Lượt Này (Về Tầng 1)' : 'Về Tầng 1';
    resetRow.addEventListener('click', () => {
      mazeState = { floor: 1, inRun: false, pendingBattle: null, lastLog: 'Cửa vào Mật Khố Tầng 1 (không hoàn lượt đã dùng).' };
      openDrawer('maze');
    });
    drawerBody.appendChild(resetRow);
  } else if (tab === 'weekly_boss') {
    ensureDailyEconomyQuotas(save);
    drawerTitle.textContent = 'Đài Boss Tuần';
    const maxCh = getMaxChapterReached(save);
    const unlockedCount = WEEKLY_BOSSES.filter((b) => save.unlockAllRegions || maxCh >= (b.unlockChapter || 1)).length;
    const claimedWeek = save.sideStats.weeklyBossClaimed || [];
    const head = document.createElement('div');
    head.className = 'card-row';
    head.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.boss}" class="card-thumb-ic" alt="" /><div><h3>3 Phase · Thưởng 1 Lần/Tuần · 65% Rơi Đồ</h3><div class="stat-chip-row">${statChip(UI_ICONS.flag, `Mở: ${unlockedCount}/${WEEKLY_BOSSES.length}`)}${statChip(UI_ICONS.trophy, `Tuần này: ${claimedWeek.length}/${WEEKLY_BOSSES.length}`)}</div></div></div>`;
    drawerBody.appendChild(head);

    const bossThumbs = [
      './assets/images/enemies/boss_captain.webp',
      './assets/images/enemies/boss_marshal.webp',
      './assets/images/enemies/boss_examiner.webp',
    ];
    WEEKLY_BOSSES.forEach((boss, idx) => {
      const reqCh = boss.unlockChapter || 1;
      const unlocked = Boolean(save.unlockAllRegions) || maxCh >= reqCh;
      const weekDone = unlocked && claimedWeek.includes(boss.id);
      const row = document.createElement('div');
      row.className = 'card-row';
      if (!unlocked) {
        row.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.lock}" class="card-thumb-ic" alt="" /><div><h3>Ải Bậc ${idx + 1} · Chưa Mở</h3><p>Mở ở Chương ${reqCh}</p></div></div>`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'jump-btn';
        btn.textContent = `Ch.${reqCh}`;
        btn.disabled = true;
        row.appendChild(btn);
      } else {
        const bossLv = storyEnemyLevel(reqCh, 15, true, true);
        row.innerHTML = `<div class="card-visual-lead"><img src="${bossThumbs[idx] || UI_ICONS.boss}" class="card-thumb-portrait" alt="" /><div><h3>${boss.name} · Lv.${bossLv}${weekDone ? ' ✓' : ''}</h3><div class="stat-chip-row">${weekDone ? statChip(UI_ICONS.check, 'Đã nhận tuần này') : `${statChip(UI_ICONS.coin, `+${boss.silver}B`)}${statChip(UI_ICONS.xp, `+${boss.xp} KN`)}`}</div></div></div>`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = weekDone ? 'jump-btn' : 'jump-btn cinematic';
        btn.textContent = weekDone ? 'Tập (0B)' : 'Đánh';
        btn.addEventListener('click', () => {
          closeDrawer();
          openBattlePrep(buildWeeklyBossPack(boss, save.level));
        });
        row.appendChild(btn);
      }
      drawerBody.appendChild(row);
    });
  } else if (tab === 'bounties') {
    ensureDailyEconomyQuotas(save);
    drawerTitle.textContent = 'Truy Nã & Ủy Thác';
    const maxCh = getMaxChapterReached(save);
    const doneVq = Array.isArray(save.sideStats.villagerQuestsDone) ? save.sideStats.villagerQuestsDone : [];
    const clearedBounties = Array.isArray(save.sideStats.bountyCleared) ? save.sideStats.bountyCleared : [];

    const head = document.createElement('div');
    head.className = 'card-row';
    head.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.ambush}" class="card-thumb-ic" alt="" /><div><h3>${karmaTitle(save.karma || 0)}</h3><div class="stat-chip-row">${statChip(UI_ICONS.scroll, `Ủy thác: ${doneVq.length}/${VILLAGER_QUESTS.length}`)}${statChip(UI_ICONS.sword, `Lượt Truy Nã: ${save.sideStats.bountyRunsLeft}/${BOUNTY_DAILY_LIMIT}`)}</div></div></div>`;
    drawerBody.appendChild(head);

    if (activeSideMission) {
      const actRow = document.createElement('div');
      actRow.className = 'card-row';
      actRow.style.cssText = 'background:rgba(244,201,107,0.14);border-color:rgba(244,201,107,0.55);';
      actRow.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.flag}" class="card-thumb-ic" alt="" /><div><h3>${activeSideMission.title}</h3><p>${activeSideMission.objective}</p></div></div>`;
      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'jump-btn';
      cancelBtn.textContent = 'Hủy';
      cancelBtn.addEventListener('click', () => {
        closeDrawer();
        exitSideMissionToStory('Đã quay về chính truyện.');
      });
      actRow.appendChild(cancelBtn);
      drawerBody.appendChild(actRow);
    }

    const vqHdr = document.createElement('div');
    vqHdr.className = 'card-row';
    vqHdr.style.cssText = 'background:rgba(212,168,83,0.12);border-color:rgba(212,168,83,0.35);';
    vqHdr.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.scroll}" class="card-thumb-ic" alt="" /><div><h3>Ủy Thác Dân Làng</h3></div></div>`;
    drawerBody.appendChild(vqHdr);

    VILLAGER_QUESTS.forEach((vq) => {
      const unlocked = Boolean(save.unlockAllRegions) || maxCh >= (vq.unlockChapter || 1);
      const isDone = doneVq.includes(vq.id);
      const row = document.createElement('div');
      row.className = 'card-row';
      if (!unlocked) {
        row.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.lock}" class="card-thumb-ic" alt="" /><div><h3>Ủy Thác · Chưa Mở</h3><p>Chương ${vq.unlockChapter}</p></div></div>`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'jump-btn';
        btn.textContent = `Ch.${vq.unlockChapter}`;
        btn.disabled = true;
        row.appendChild(btn);
      } else {
        const enemyLv = storyEnemyLevel(vq.chapter, 8, false, false);
        row.innerHTML = `<div class="card-visual-lead"><img src="${isDone ? UI_ICONS.check : UI_ICONS.scroll}" class="card-thumb-ic" alt="" /><div><h3>${vq.title} · Lv.${enemyLv}</h3><p>${vq.giver} · ${vq.location}</p><div class="stat-chip-row">${statChip(UI_ICONS.coin, `+${vq.silver}B`)}${statChip(UI_ICONS.xp, `+${vq.xp} KN`)}${statChip(UI_ICONS.star, `+${vq.karma} DV`)}${vq.gearChance >= 1 ? statChip(UI_ICONS.bag, '+Đồ') : ''}</div></div></div>`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = isDone ? 'jump-btn' : 'jump-btn cinematic';
        btn.textContent = isDone ? 'Xong' : 'Nhận';
        btn.disabled = isDone;
        if (!isDone) {
          btn.addEventListener('click', () => {
            closeDrawer();
            activeSideMission = buildVillagerQuestEpisode(vq);
            overworld.syncEpisode(activeSideMission, { reposition: true, snapCamera: true, forceBanner: true });
            syncFollowers();
            syncHud();
            showToast(`Nhận ủy thác của ${vq.giver}!`);
          });
        }
        row.appendChild(btn);
      }
      drawerBody.appendChild(row);
    });

    const bHdr = document.createElement('div');
    bHdr.className = 'card-row';
    bHdr.style.cssText = 'background:rgba(239,68,68,0.12);border-color:rgba(239,68,68,0.35);';
    bHdr.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.ambush}" class="card-thumb-ic" alt="" /><div><h3>Truy Nã Giang Hồ (Lặp Lại)</h3></div></div>`;
    drawerBody.appendChild(bHdr);

    const bountyThumbs = [
      './assets/images/enemies/faction_van_loi.webp',
      './assets/images/enemies/faction_son_tac.webp',
      './assets/images/enemies/faction_hac_anh.webp',
      './assets/images/enemies/faction_bac_trieu.webp',
      './assets/images/enemies/boss_marshal.webp',
      './assets/images/enemies/faction_huyet_sat.webp',
    ];
    BOUNTY_CONTRACTS.forEach((b, idx) => {
      const unlocked = Boolean(save.unlockAllRegions) || maxCh >= (b.unlockChapter || 1);
      const cleared = clearedBounties.includes(b.id);
      const row = document.createElement('div');
      row.className = 'card-row';
      if (!unlocked) {
        row.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.lock}" class="card-thumb-ic" alt="" /><div><h3>Lệnh Truy Nã · Chưa Mở</h3><p>Chương ${b.unlockChapter}</p></div></div>`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'jump-btn';
        btn.textContent = `Ch.${b.unlockChapter}`;
        btn.disabled = true;
        row.appendChild(btn);
      } else {
        const enemyLv = storyEnemyLevel(b.chapter, 10, false, false);
        row.innerHTML = `<div class="card-visual-lead"><img src="${bountyThumbs[idx] || UI_ICONS.ambush}" class="card-thumb-portrait" alt="" /><div><h3>${b.title} · Lv.${enemyLv}${cleared ? ' ✓' : ''}</h3><div class="stat-chip-row">${statChip(UI_ICONS.coin, `+${b.silver}B`)}${statChip(UI_ICONS.xp, `+${b.xp} KN`)}${statChip(UI_ICONS.bag, `${Math.round(b.gearChance * 100)}%`)}</div></div></div>`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'jump-btn cinematic';
        btn.textContent = 'Săn';
        btn.addEventListener('click', () => {
          closeDrawer();
          activeSideMission = buildBountyEpisode(b);
          overworld.syncEpisode(activeSideMission, { reposition: true, snapCamera: true, forceBanner: true });
          syncFollowers();
          syncHud();
          showToast('Nhận Lệnh Truy Nã!');
        });
        row.appendChild(btn);
      }
      drawerBody.appendChild(row);
    });
  } else if (tab === 'codex') {
    renderCodexAndCasebookDrawer({
      drawerTitle,
      drawerBody,
      save,
      subTab: codexSubTab,
      setSubTab: (next) => { codexSubTab = next; openDrawer('codex'); },
      maxChapter: getMaxChapterReached(save),
      totalEpisodes: ALL_EPISODES.length,
      totalCompanions: COMPANIONS.length + 1,
      totalGear: ALL_GEAR.length,
      statChip,
      onClaimAchievement: (ach) => {
        if (!save.sideStats.claimedAch.includes(ach.id)) {
          save.sideStats.claimedAch.push(ach.id);
          grantRewards(ach.silver, ach.xp, `Thành tựu: ${ach.name}`);
          openDrawer('codex');
        }
      },
      onReplayEnding: (key) => {
        closeDrawer();
        const ending = getEndingByKey(key);
        const endLines = [
          [ending.title, ending.subtitle],
          ...ending.lines.map(([sp, tx]) => [sp === 'Bạn' ? 'Trần Phong' : sp, String(tx || '')]),
        ];
        openDialogue(endLines, () => showToast(`Đã xem ${ending.title}`), 'Đóng', false, null);
      },
      onStartNgPlus: () => startNewGamePlus(),
    });
  } else if (tab === 'tavern') {
    gachaSubTab = 'hero';
    openDrawer('gacha');
  } else if (tab === 'escort') {
    ensureDailyEconomyQuotas(save);
    const escLeft = save.sideStats.escortRunsLeft;
    drawerTitle.textContent = `Áp Tiêu Đường Dài (${escLeft}/${ESCORT_DAILY_LIMIT})`;
    const maxCh = getMaxChapterReached(save);
    const head = document.createElement('div');
    head.className = 'card-row';
    head.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.flag}" class="card-thumb-ic" alt="" /><div><h3>Tiêu Cục Đại Việt · Lượt thưởng: ${escLeft}/${ESCORT_DAILY_LIMIT}</h3><div class="stat-chip-row">${statChip(UI_ICONS.coin, `${save.silver} Bạc`)}${statChip(UI_ICONS.trophy, `Hoàn thành: ${save.sideStats.escortClears || 0}`)}${statChip('./assets/images/v900/loot_herb.webp', `Thảo: ${save.sideStats.herbs || 0}`)}</div></div></div>`;
    drawerBody.appendChild(head);

    if (escortRunState) {
      const { tier, event } = escortRunState;
      const evBox = document.createElement('div');
      evBox.className = 'card-row';
      evBox.style.cssText = 'flex-direction:column;align-items:stretch;gap:8px;border-color:#eab308;background:rgba(234,179,8,0.1);';
      evBox.innerHTML = `<div style="font-size:13.5px;font-weight:800;color:#fde68a;">Biến Cố · ${tier.name}: ${event.title}</div><p style="margin:0;font-size:12px;color:#e2e8f0;line-height:1.45;">${event.desc}</p>`;
      for (const ch of event.choices) {
        const cRow = document.createElement('div');
        cRow.className = 'card-row';
        cRow.style.margin = '0';
        cRow.innerHTML = `<div><h3 style="font-size:12.5px;">${ch.label}</h3><p style="font-size:11.5px;">${ch.desc}</p></div>`;
        const cBtn = document.createElement('button');
        cBtn.type = 'button';
        cBtn.className = 'jump-btn cinematic';
        cBtn.textContent = 'Chọn';
        cBtn.addEventListener('click', () => {
          const cost = Number(ch.silverCost) || 0;
          if (cost > 0 && save.silver < cost) { showToast(`Cần ${cost} Bạc.`); return; }
          if (cost > 0) { save.silver = Math.max(0, save.silver - cost); writeSave(save); syncHud(); }
          const pack = buildEscortBattlePack(tier, ch, save.level);
          if (cost > 0) pack._escortPaidSilver = cost;
          closeDrawer();
          openBattlePrep(pack);
        });
        cRow.appendChild(cBtn);
        evBox.appendChild(cRow);
      }
      const abortBtn = document.createElement('button');
      abortBtn.type = 'button';
      abortBtn.className = 'dlg-btn subtle';
      abortBtn.textContent = 'Quay Lại Chọn Tuyến';
      abortBtn.addEventListener('click', () => { escortRunState = null; openDrawer('escort'); });
      evBox.appendChild(abortBtn);
      drawerBody.appendChild(evBox);
    } else {
      for (const t of ESCORT_TIERS) {
        const unlocked = Boolean(save.unlockAllRegions) || maxCh >= t.minChapter;
        const canRun = unlocked && escLeft > 0;
        const row = document.createElement('div');
        row.className = 'card-row';
        row.innerHTML = `<div class="card-visual-lead"><img src="${unlocked ? UI_ICONS.flag : UI_ICONS.lock}" class="card-thumb-ic" alt="" /><div><h3>${t.name}</h3><p>${t.desc}</p><div class="stat-chip-row">${statChip(UI_ICONS.coin, `+${t.silver}B`)}${statChip(UI_ICONS.xp, `+${t.xp} KN`)}${statChip('./assets/images/v900/loot_herb.webp', '+Thảo')}</div></div></div>`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `jump-btn${canRun ? ' cinematic' : ''}`;
        btn.textContent = !unlocked ? `Ch.${t.minChapter}` : escLeft > 0 ? 'Xuất Phát' : 'Hết lượt';
        btn.disabled = !canRun;
        btn.addEventListener('click', () => {
          ensureDailyEconomyQuotas(save);
          if (save.sideStats.escortRunsLeft <= 0) { showToast('Đã hết 5 lượt Áp Tiêu hôm nay!'); return; }
          const ev = escortPendingByTier[t.id] || (escortPendingByTier[t.id] = ESCORT_EVENTS[Math.floor(Math.random() * ESCORT_EVENTS.length)]);
          escortRunState = { tier: t, event: ev };
          openDrawer('escort');
        });
        row.appendChild(btn);
        drawerBody.appendChild(row);
      }
    }
  } else if (tab === 'camp') {
    drawerTitle.textContent = 'Lửa Trại & Trận Pháp';
    const subBar = document.createElement('div');
    subBar.className = 'subtab-bar';
    for (const [k, lbl] of [['cook', 'Nấu Ăn Lửa Trại'], ['formation', 'Trận Pháp Đội Hình']]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `subtab-btn${campSubTab === k ? ' active' : ''}`;
      b.textContent = lbl;
      b.addEventListener('click', () => { campSubTab = k; openDrawer('camp'); });
      subBar.appendChild(b);
    }
    drawerBody.appendChild(subBar);

    if (campSubTab === 'cook') {
      const stockRow = document.createElement('div');
      stockRow.className = 'card-row';
      stockRow.innerHTML = `<div class="card-visual-lead"><img src="./assets/images/icons/camp.webp" class="card-thumb-ic" alt="" /><div><h3>Bếp Lửa Doanh Trại</h3><div class="stat-chip-row">${statChip(UI_ICONS.fish, `Cá: ${save.sideStats.fishStock || 0}`)}${statChip('./assets/images/v900/loot_herb.webp', `Thảo: ${save.sideStats.herbs || 0}`)}${statChip(UI_ICONS.coin, `${save.silver}B`)}</div></div></div>`;
      drawerBody.appendChild(stockRow);

      if (save.sideStats.activeMeal) {
        const mealBar = document.createElement('div');
        mealBar.className = 'card-row';
        mealBar.style.cssText = 'border-color:#22c55e;background:rgba(34,197,94,0.12);';
        mealBar.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.check}" class="card-thumb-ic" alt="" /><div><h3>Đang Hưởng Buff: ${escHtml(save.sideStats.activeMeal.name)}</h3><p>${escHtml(save.sideStats.activeMeal.label)}</p></div></div>`;
        drawerBody.appendChild(mealBar);
      }

      const canAffordDish = (cost) =>
        (save.sideStats.fishStock || 0) >= (cost.fish || 0) &&
        (save.sideStats.herbs || 0) >= (cost.herb || 0) &&
        save.silver >= (cost.silver || 0);
      const payDish = (cost) => {
        if (cost.fish) save.sideStats.fishStock -= cost.fish;
        if (cost.herb) save.sideStats.herbs -= cost.herb;
        if (cost.silver) save.silver -= cost.silver;
      };

      for (const r of CAMP_RECIPES) {
        const ok = canAffordDish(r.cost);
        const costParts = [];
        if (r.cost.fish) costParts.push(`${r.cost.fish} Cá`);
        if (r.cost.herb) costParts.push(`${r.cost.herb} Thảo`);
        if (r.cost.silver) costParts.push(`${r.cost.silver}B`);
        const row = document.createElement('div');
        row.className = 'card-row';
        row.style.flexDirection = 'column';
        row.style.alignItems = 'stretch';
        row.innerHTML = `<div class="card-visual-lead"><img src="${r.icon}" class="card-thumb-ic" alt="" /><div><h3>${r.name}</h3><p>${r.mealBuff.label} · Chi phí: ${costParts.join(' + ')}</p></div></div>`;
        const btns = document.createElement('div');
        btns.className = 'subtab-bar';
        btns.style.marginTop = '6px';
        const bEat = document.createElement('button');
        bEat.type = 'button';
        bEat.className = 'dlg-btn primary';
        bEat.style.flex = '1';
        bEat.textContent = 'Ăn (+Buff Trận)';
        bEat.disabled = !ok;
        bEat.addEventListener('click', () => {
          if (!canAffordDish(r.cost)) { showToast('Chưa đủ nguyên liệu!'); return; }
          payDish(r.cost);
          save.sideStats.activeMeal = { ...r.mealBuff };
          recordDailyProgress(save, 'camp', 1);
          writeSave(save);
          syncHud();
          showToast(`Đã dùng ${r.name}: ${r.mealBuff.label}`);
          openDrawer('camp');
        });
        const bTreat = document.createElement('button');
        bTreat.type = 'button';
        bTreat.className = 'dlg-btn subtle';
        bTreat.style.flex = '1';
        bTreat.textContent = `Mời Đội (+${r.affinity} HH)`;
        bTreat.disabled = !ok;
        bTreat.addEventListener('click', () => {
          if (!canAffordDish(r.cost)) { showToast('Chưa đủ nguyên liệu!'); return; }
          payDish(r.cost);
          const mates = ['kha_van', ...(save.battleSquad || []).slice(0, 4)];
          for (const cid of mates) addPairAffinity(save, 'hero', cid, r.affinity);
          recordDailyProgress(save, 'camp', 1);
          writeSave(save);
          syncHud();
          showToast(`Cả đội thưởng thức ${r.name} (+${r.affinity} Hữu Hảo)!`);
          openDrawer('camp');
        });
        btns.append(bEat, bTreat);
        row.appendChild(btns);
        drawerBody.appendChild(row);
      }
    } else {
      const activeF = computeActiveFormationBuff(save.sideStats);
      const head = document.createElement('div');
      head.className = 'card-row';
      head.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.focus}" class="card-thumb-ic" alt="" /><div><h3>${activeF ? `Đang Bày: ${activeF.name} Lv.${activeF.level}` : 'Chưa Bày Trận Pháp'}</h3><div class="stat-chip-row">${statChip(UI_ICONS.coin, `${save.silver} Bạc`)}</div></div></div>`;
      drawerBody.appendChild(head);

      for (const f of TEAM_FORMATIONS) {
        const curLv = Number(save.sideStats.formationLevels?.[f.id]) || 0;
        const isActive = save.sideStats.activeFormation === f.id && curLv > 0;
        const cost = formationUpgradeCost(f, curLv);
        const maxed = curLv >= f.maxLevel;
        const row = document.createElement('div');
        row.className = 'card-row';
        if (isActive) row.style.borderColor = '#fbbf24';
        row.style.flexDirection = 'column';
        row.style.alignItems = 'stretch';
        row.innerHTML = `<div class="card-visual-lead"><img src="${f.icon}" class="card-thumb-ic" alt="" /><div><h3>${f.name} · Lv.${curLv}/${f.maxLevel}</h3><p>${f.desc}</p></div></div>`;
        const btns = document.createElement('div');
        btns.className = 'subtab-bar';
        btns.style.marginTop = '6px';
        const bUpg = document.createElement('button');
        bUpg.type = 'button';
        bUpg.className = 'dlg-btn primary';
        bUpg.style.flex = '1';
        bUpg.textContent = maxed ? 'Đã Tối Đa' : curLv === 0 ? `Mở (${cost}B)` : `Nâng Lv.${curLv + 1} (${cost}B)`;
        bUpg.disabled = maxed || save.silver < cost;
        bUpg.addEventListener('click', () => {
          if (save.silver < cost) { showToast(`Cần ${cost} Bạc.`); return; }
          save.silver -= cost;
          if (!save.sideStats.formationLevels) save.sideStats.formationLevels = {};
          save.sideStats.formationLevels[f.id] = curLv + 1;
          if (!save.sideStats.activeFormation) save.sideStats.activeFormation = f.id;
          recordDailyProgress(save, 'camp', 1);
          writeSave(save);
          syncHud();
          showToast(`${f.name} đạt Lv.${curLv + 1}!`);
          openDrawer('camp');
        });
        const bUse = document.createElement('button');
        bUse.type = 'button';
        bUse.className = `dlg-btn ${isActive ? 'danger' : 'subtle'}`;
        bUse.style.flex = '1';
        bUse.textContent = isActive ? 'Đang Dùng' : 'Bày Trận';
        bUse.disabled = curLv <= 0 || isActive;
        bUse.addEventListener('click', () => {
          save.sideStats.activeFormation = f.id;
          writeSave(save);
          showToast(`Đã bày ${f.name} Lv.${curLv}!`);
          openDrawer('camp');
        });
        btns.append(bUpg, bUse);
        row.appendChild(btns);
        drawerBody.appendChild(row);
      }
    }
  } else if (tab === 'arena') {
    ensureDailyEconomyQuotas(save);
    const arenaLeft = save.sideStats.arenaRewardLeft;
    drawerTitle.textContent = `Lôi Đài Luận Võ (${arenaLeft}/${ARENA_DAILY_REWARD_LIMIT})`;
    const pts = save.sideStats.arenaPoints || 0;
    const rank = arenaRankFor(pts);
    const nextRank = ARENA_RANKS.find((r) => r.minPoints > pts) || null;
    const rule = currentArenaRule();

    const head = document.createElement('div');
    head.className = 'card-row';
    head.style.borderColor = '#f59e0b';
    head.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.trophy}" class="card-thumb-ic" alt="" /><div><h3>Hạng: ${rank.name} · ${rank.title}</h3><div class="stat-chip-row">${statChip(UI_ICONS.star, `${pts} Điểm`)}${statChip(UI_ICONS.coin, `Thưởng: ${arenaLeft}/${ARENA_DAILY_REWARD_LIMIT}`)}${nextRank ? statChip(UI_ICONS.flag, `Mốc kế: ${nextRank.minPoints}`) : statChip(UI_ICONS.trophy, 'Đỉnh Phong')}</div></div></div>`;
    drawerBody.appendChild(head);

    const ruleCard = document.createElement('div');
    ruleCard.className = 'card-row';
    ruleCard.style.background = 'rgba(245,158,11,0.12)';
    ruleCard.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.scroll}" class="card-thumb-ic" alt="" /><div><h3>Luật Tuần: ${rule.name}</h3><p>${rule.desc}</p></div></div>`;
    drawerBody.appendChild(ruleCard);

    const fightBtn = document.createElement('button');
    fightBtn.type = 'button';
    fightBtn.className = 'dlg-btn primary';
    fightBtn.style.marginBottom = '10px';
    fightBtn.innerHTML = arenaLeft > 0
      ? `<img src="${UI_ICONS.sword}" class="ui-ic-xs" alt="" /> Khiêu Chiến Lôi Đài (+${rank.silver}B &amp; Điểm Hạng)`
      : `<img src="${UI_ICONS.sword}" class="ui-ic-xs" alt="" /> Tỷ Thí Leo Hạng (Hết thưởng Bạc hôm nay)`;
    fightBtn.addEventListener('click', () => {
      closeDrawer();
      openBattlePrep(buildArenaBattlePack(pts, save.level));
    });
    drawerBody.appendChild(fightBtn);

    for (const r of ARENA_RANKS) {
      const reached = pts >= r.minPoints;
      const row = document.createElement('div');
      row.className = 'card-row';
      if (r.id === rank.id) row.style.borderColor = '#fbbf24';
      row.innerHTML = `<div class="card-visual-lead"><img src="${reached ? UI_ICONS.check : UI_ICONS.lock}" class="card-thumb-ic" alt="" /><div><h3>${r.name} (${r.minPoints}+ Điểm)</h3><p>${r.title} · Thưởng +${r.silver}B/trận</p></div></div><span class="choice-tag">${r.id === rank.id ? 'HIỆN TẠI' : reached ? 'ĐẠT' : 'CHƯA'}</span>`;
      drawerBody.appendChild(row);
    }
  } else if (tab === 'tower') {
    const curFl = Math.max(1, save.sideStats.towerFloor || 1);
    const clearedAll = curFl > TOWER_MAX_FLOOR;
    drawerTitle.textContent = `Tháp Thí Luyện · ${Math.min(curFl, TOWER_MAX_FLOOR)}/${TOWER_MAX_FLOOR}`;
    const isBossFl = !clearedAll && curFl % 5 === 0;
    const claimed = save.sideStats.towerMilestonesClaimed || [];

    const head = document.createElement('div');
    head.className = 'card-row';
    head.style.borderColor = isBossFl ? '#ef4444' : '#c084fc';
    head.innerHTML = `<div class="card-visual-lead"><img src="${isBossFl ? UI_ICONS.boss : UI_ICONS.tower[0]}" class="card-thumb-ic" alt="" /><div><h3>${clearedAll ? 'Đã Chinh Phục 100 Tầng!' : `Tầng ${curFl}${isBossFl ? ' · TẦNG BOSS' : ''}`}</h3><p>Mỗi 5 tầng gặp Boss · Vượt mốc nhận Rương Bạc &amp; Thảo Dược.</p></div></div>`;
    if (!clearedAll) {
      const goBtn = document.createElement('button');
      goBtn.type = 'button';
      goBtn.className = 'jump-btn cinematic';
      goBtn.textContent = `Leo T.${curFl}`;
      goBtn.addEventListener('click', () => {
        closeDrawer();
        openBattlePrep(buildTowerBattlePack(curFl, save.level));
      });
      head.appendChild(goBtn);
    }
    drawerBody.appendChild(head);

    for (const m of TOWER_MILESTONES) {
      const reached = curFl > m.floor;
      const got = claimed.includes(m.floor);
      const row = document.createElement('div');
      row.className = 'card-row';
      row.innerHTML = `<div class="card-visual-lead"><img src="${got ? UI_ICONS.check : reached ? './assets/images/v900/supply_chest.webp' : UI_ICONS.lock}" class="card-thumb-ic" alt="" /><div><h3>Mốc Tầng ${m.floor} · ${m.title}</h3><div class="stat-chip-row">${statChip(UI_ICONS.coin, `+${m.silver}B`)}${statChip('./assets/images/v900/loot_herb.webp', `+${m.herb} Thảo`)}</div></div></div>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `jump-btn${reached && !got ? ' cinematic' : ''}`;
      btn.textContent = got ? 'Đã Nhận' : reached ? 'Nhận' : `T.${m.floor}`;
      btn.disabled = !reached || got;
      btn.addEventListener('click', () => {
        if (!Array.isArray(save.sideStats.towerMilestonesClaimed)) save.sideStats.towerMilestonesClaimed = [];
        save.sideStats.towerMilestonesClaimed.push(m.floor);
        save.sideStats.herbs = (save.sideStats.herbs || 0) + m.herb;
        grantRewards(m.silver, 0, `Rương Mốc Tầng ${m.floor} (+${m.herb} Thảo Dược)`);
        writeSave(save);
        openDrawer('tower');
      });
      row.appendChild(btn);
      drawerBody.appendChild(row);
    }
  } else if (tab === 'elem_tower') {
    drawerTitle.textContent = 'Ngũ Hành Các';
    const head = document.createElement('div');
    head.className = 'card-row';
    head.innerHTML = `<div class="card-visual-lead"><img src="./assets/images/v900/tower_kim.webp" class="card-thumb-ic" alt="" /><div><h3>5 Tháp Nguyên Tố Theo Ngày (Giờ VN)</h3><p>Chủ Nhật mở toàn bộ 5 Các · Thưởng Bạc &amp; Thảo Dược mỗi tầng.</p></div></div>`;
    drawerBody.appendChild(head);

    const floors = save.sideStats.elemFloors || { Kim: 1, Moc: 1, Thuy: 1, Hoa: 1, Tho: 1 };
    for (const tw of ELEMENTAL_TOWERS) {
      const openToday = isElementalTowerOpen(tw.element) || Boolean(save.unlockAllRegions);
      const fl = Math.max(1, Number(floors[tw.element]) || 1);
      const row = document.createElement('div');
      row.className = 'card-row';
      if (openToday) row.style.borderColor = tw.color;
      row.innerHTML = `<div class="card-visual-lead"><img src="${tw.icon}" class="card-thumb-ic" alt="" /><div><h3>${tw.name} · Tầng ${fl}/50</h3><p>${openToday ? 'Đang mở cửa hôm nay' : `Lịch mở: ${tw.openLabel}`} · ${tw.bonusHint}</p></div></div>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `jump-btn${openToday && fl <= 50 ? ' cinematic' : ''}`;
      btn.textContent = fl > 50 ? 'Xong' : openToday ? `Leo T.${fl}` : 'Đóng';
      btn.disabled = !openToday || fl > 50;
      btn.addEventListener('click', () => {
        closeDrawer();
        openBattlePrep(buildElemTowerBattlePack(tw, fl, save.level));
      });
      row.appendChild(btn);
      drawerBody.appendChild(row);
    }
  } else if (tab === 'dungeons') {
    openDrawer('maze');
  } else if (tab === 'portal') {
    drawerTitle.textContent = 'Dịch Chuyển · 7 Vùng';
    for (const r of PORTAL_REGIONS) {
      const locked = r.id !== 'story' && !isRegionUnlocked(r.id);
      const reqCh = REGION_UNLOCK_CHAPTER[r.id] || 1;
      const row = document.createElement('div');
      row.className = 'card-row';
      row.innerHTML = `<div class="card-visual-lead"><img src="${locked ? UI_ICONS.lock : UI_ICONS.flag}" class="card-thumb-ic" alt="" /><div><h3>${r.name}</h3><p>${locked ? `Mở ở Chương ${reqCh}` : r.sub}</p></div></div>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `jump-btn${!locked && r.id === 'story' ? ' cinematic' : ''}`;
      btn.textContent = locked ? `Ch.${reqCh}` : r.id === 'story' ? 'Hồi chính' : 'Đi';
      btn.disabled = locked;
      btn.addEventListener('click', () => {
        closeDrawer();
        if (r.id === 'story') overworld.syncEpisode(currentEpisode(), { reposition: true, snapCamera: true, forceBanner: true });
        else overworld.teleportToScene(r.id);
        syncHud();
      });
      row.appendChild(btn);
      drawerBody.appendChild(row);
    }
  } else if (tab === 'save') {
    drawerTitle.textContent = `Hệ Thống · v${APP_VERSION}`;
    const maxCh = getMaxChapterReached(save);
    const unlockedCount = Object.keys(REGION_UNLOCK_CHAPTER).filter((rid) => isRegionUnlocked(rid)).length;

    const info = document.createElement('div');
    info.className = 'card-row';
    info.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.saves}" class="card-thumb-ic" alt="" /><div><h3>DAIVIETGAME · v${APP_VERSION}</h3><div class="stat-chip-row">${statChip(UI_ICONS.scroll, `Ch.${maxCh}`)}${statChip(UI_ICONS.flag, `${unlockedCount}/7 vùng`)}${statChip(UI_ICONS.star, `${save.karma} DV`)}</div></div></div>`;
    drawerBody.appendChild(info);

    const fogRow = document.createElement('div');
    fogRow.className = 'card-row';
    fogRow.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.flag}" class="card-thumb-ic" alt="" /><div><h3>Mở Toàn Bộ 7 Vùng</h3><p>${save.unlockAllRegions ? 'Đang bật Tự Do' : 'Mở dần theo Chương 1→23'}</p></div></div>`;
    const fogBtn = document.createElement('button');
    fogBtn.type = 'button';
    fogBtn.className = `jump-btn${save.unlockAllRegions ? ' cinematic' : ''}`;
    fogBtn.textContent = save.unlockAllRegions ? 'Bật' : 'Tắt';
    fogBtn.addEventListener('click', () => {
      const wasOff = !save.unlockAllRegions;
      const curMaxCh = getMaxChapterReached(save);
      save.unlockAllRegions = !save.unlockAllRegions;
      if (wasOff) {
        const lockedNow = Object.entries(REGION_UNLOCK_CHAPTER)
          .filter(([, reqCh]) => reqCh > curMaxCh)
          .map(([rid]) => rid);
        if (lockedNow.length) overworld.triggerFogReveal(lockedNow);
      }
      writeSave(save);
      showToast(save.unlockAllRegions ? 'Đã mở toàn bộ 7 vùng!' : 'Đã bật lại Sương mù theo cốt truyện.');
      openDrawer('save');
    });
    fogRow.appendChild(fogBtn);
    drawerBody.appendChild(fogRow);

    const codeBox = document.createElement('div');
    codeBox.className = 'card-row';
    codeBox.style.flexDirection = 'column';
    codeBox.style.alignItems = 'stretch';
    codeBox.innerHTML = `<div class="card-visual-lead" style="margin-bottom:6px;"><img src="${UI_ICONS.saves}" class="card-thumb-ic" alt="" /><div><h3>Bản Lưu (PC ↔ Điện Thoại)</h3></div></div>`;
    const ta = document.createElement('textarea');
    ta.className = 'save-code-box';
    ta.placeholder = 'Dán mã DVG2:... vào đây';
    ta.value = encodeSaveCode(save);
    const codeBtns = document.createElement('div');
    codeBtns.className = 'subtab-bar';
    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'dlg-btn primary';
    copyBtn.style.flex = '1';
    copyBtn.textContent = 'Chép mã';
    copyBtn.addEventListener('click', async () => {
      const code = encodeSaveCode(save);
      ta.value = code;
      ta.select();
      try {
        await navigator.clipboard.writeText(code);
        showToast('Đã sao chép mã lưu!');
      } catch {
        showToast('Hãy sao chép mã trong ô.');
      }
    });
    const impBtn = document.createElement('button');
    impBtn.type = 'button';
    impBtn.className = 'dlg-btn subtle';
    impBtn.style.flex = '1';
    impBtn.textContent = 'Khôi phục';
    impBtn.addEventListener('click', () => {
      try {
        const restored = decodeSaveCode(ta.value);
        backupCurrentSave(save);
        Object.assign(save, restored);
        resetTransientSessionState();
        writeSave(save);
        closeDrawer();
        overworld.syncEpisode(currentEpisode(), { reposition: true, snapCamera: true, forceBanner: true });
        syncFollowers();
        syncHud();
        showToast(`Khôi phục thành công! Lv.${save.level} (đã sao lưu bản cũ)`);
      } catch (err) {
        showToast(`Lỗi mã lưu: ${err.message}`);
      }
    });
    const dlBtn = document.createElement('button');
    dlBtn.type = 'button';
    dlBtn.className = 'dlg-btn subtle';
    dlBtn.style.flex = '1';
    dlBtn.innerHTML = `<img src="${UI_ICONS.download}" class="ui-ic-xs" alt="" /> .json`;
    dlBtn.addEventListener('click', () => {
      const payload = JSON.stringify({ version: APP_VERSION, code: encodeSaveCode(save), save }, null, 2);
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `daivietgame-save-ch${getMaxChapterReached(save)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('Đã tải file .json!');
    });

    const fileInp = document.createElement('input');
    fileInp.type = 'file';
    fileInp.accept = '.json,application/json';
    fileInp.style.display = 'none';
    fileInp.addEventListener('change', async () => {
      const f = fileInp.files?.[0];
      if (!f) return;
      try {
        const txt = await f.text();
        const parsed = JSON.parse(txt);
        const rawRestored = parsed.code ? decodeSaveCode(parsed.code) : (parsed.save || parsed);
        if (!rawRestored || typeof rawRestored !== 'object') throw new Error('File không hợp lệ');
        const restored = sanitizeSaveObject(rawRestored);
        backupCurrentSave(save);
        Object.assign(save, restored);
        resetTransientSessionState();
        writeSave(save);
        closeDrawer();
        overworld.syncEpisode(currentEpisode(), { reposition: true, snapCamera: true, forceBanner: true });
        syncFollowers();
        syncHud();
        showToast(`Đã nhập file Save! Lv.${save.level} (đã sao lưu bản cũ)`);
      } catch (err) {
        showToast(`Lỗi file: ${err.message}`);
      } finally {
        fileInp.value = '';
      }
    });

    const upBtn = document.createElement('button');
    upBtn.type = 'button';
    upBtn.className = 'dlg-btn subtle';
    upBtn.style.flex = '1';
    upBtn.innerHTML = `<img src="${UI_ICONS.upload}" class="ui-ic-xs" alt="" /> Nhập`;
    upBtn.addEventListener('click', () => fileInp.click());

    codeBtns.append(copyBtn, impBtn);
    const fileBtns = document.createElement('div');
    fileBtns.className = 'subtab-bar';
    fileBtns.style.marginTop = '6px';
    fileBtns.append(dlBtn, upBtn, fileInp);
    codeBox.append(ta, codeBtns, fileBtns);

    const backupSnap = loadBackupSave();
    if (backupSnap) {
      const rbBtn = document.createElement('button');
      rbBtn.type = 'button';
      rbBtn.className = 'dlg-btn subtle';
      rbBtn.style.cssText = 'margin-top:6px;width:100%;font-size:11.5px;';
      rbBtn.textContent = `Hoàn tác bản lưu trước (Lv.${backupSnap.save.level} · Ch.${getMaxChapterReached(backupSnap.save)})`;
      rbBtn.addEventListener('click', () => {
        const curSnap = sanitizeSaveObject(save);
        Object.assign(save, backupSnap.save);
        backupCurrentSave(curSnap);
        resetTransientSessionState();
        writeSave(save);
        closeDrawer();
        overworld.syncEpisode(currentEpisode(), { reposition: true, snapCamera: true, forceBanner: true });
        syncFollowers();
        syncHud();
        showToast(`Đã hoàn tác bản lưu dự phòng! Lv.${save.level}`);
      });
      codeBox.appendChild(rbBtn);
    }
    drawerBody.appendChild(codeBox);

    const endRow = document.createElement('div');
    endRow.className = 'card-row';
    const curEnd = resolveStoryEnding(save);
    const ngCycleNow = Math.max(0, Number(save.ngPlusCycle || 0));
    endRow.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.trophy}" class="card-thumb-ic" alt="" /><div><h3>Đa Kết Cục (${(save.unlockedEndings || []).length}/4)${ngCycleNow > 0 ? ` · NG+${ngCycleNow}` : ''}</h3><p>${curEnd.title} · Tái Xuất Giang Hồ &amp; Sổ Án</p></div></div>`;
    const endBtn = document.createElement('button');
    endBtn.type = 'button';
    endBtn.className = 'jump-btn cinematic';
    endBtn.textContent = 'Mở';
    endBtn.addEventListener('click', () => {
      codexSubTab = 'endings';
      openDrawer('codex');
    });
    endRow.appendChild(endBtn);
    drawerBody.appendChild(endRow);

    const worldBtn = document.createElement('button');
    worldBtn.type = 'button';
    worldBtn.className = 'dlg-btn primary';
    worldBtn.style.marginBottom = '8px';
    worldBtn.innerHTML = `<img src="${UI_ICONS.flag}" class="ui-ic-xs" alt="" /> Đại Bản Đồ`;
    worldBtn.addEventListener('click', () => {
      closeDrawer();
      overworld.openWorldMap();
      syncHud();
    });

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'dlg-btn danger';
    resetBtn.innerHTML = `<img src="${UI_ICONS.refresh}" class="ui-ic-xs" alt="" /> Chơi Lại Ch.1`;
    resetBtn.addEventListener('click', () => {
      backupCurrentSave(save);
      Object.assign(save, defaultSave());
      resetTransientSessionState();
      writeSave(save);
      closeDrawer();
      overworld.syncEpisode(currentEpisode(), { reposition: true, snapCamera: true, forceBanner: true });
      syncFollowers();
      syncHud();
      showToast('Đã tạo hành trình mới (bản lưu cũ đã được sao lưu dự phòng).');
    });
    drawerBody.append(worldBtn, resetBtn);
  }
}

document.querySelectorAll('.dock-btn').forEach((btn) => {
  btn.addEventListener('click', () => openDrawer(btn.dataset.tab));
});
el('btn-open-hero').addEventListener('click', () => {
  if (canEnrollSectNow()) heroSubTab = 'skills';
  openDrawer('hero');
});
el('drawer-close').addEventListener('click', closeDrawer);
drawerBackdrop.addEventListener('click', (e) => {
  if (e.target === drawerBackdrop) closeDrawer();
});

// === SERVICE WORKER WITH AUTO-RELOAD (ONLY ON UPGRADE, NEVER FIRST VISIT) ===
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  let swReloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || swReloaded) return;
    swReloaded = true;
    location.reload();
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`./sw.js?v=${APP_VERSION}`).then((reg) => {
      try { reg.update(); } catch {}
    }).catch(() => {});
  });
}

// === INIT SCENE & MAIN LOOP ===
overworld.syncEpisode(currentEpisode(), { reposition: true, snapCamera: true, forceBanner: true });
syncFollowers();
syncHud();
if (canEnrollSectNow()) {
  heroSubTab = 'skills';
  openDrawer('hero');
  showToast('Bạn đã mở khóa chọn Môn Phái Ngũ Viện! Hãy chọn 1 môn phái ngay.');
}

let lastT = performance.now();
function loop(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastT) / 1000));
  lastT = now;
  if (!document.hidden) {
    try {
      if (!battleOverlay.hidden) {
        battle.update(dt);
        battle.render(now);
      } else {
        overworld.update(dt);
        overworld.render(now);
      }
    } catch (err) {
      console.error('[DAIVIETGAME] Loop frame error:', err);
    }
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
