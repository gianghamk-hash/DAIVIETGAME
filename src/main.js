import { ALL_EPISODES, CHAPTER_INDEX } from './data/storyAdapter.js';
import { COMPANIONS } from './data/CompanionsData.js';
import { DAI_VIET_CAST_BY_ID } from './data/DaiVietCast.js';
import {
  EQUIP_SLOTS, ALL_GEAR, GEAR_BY_ID, gearPrice,
  SECT_SCHOOLS, SKILL_BRANCHES, computeHeroProgression,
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
  getSignatureLevel,
  getOwnerSignatureStats,
  upgradeSignatureWeapon,
  SUPREME_ART_LIST,
  learnSupremeArt,
  resolveStoryEnding,
} from './data/rpgSystems.js';
import { BOND_COMBOS } from './data/BondCombosData.js';
import { SIGNATURE_WEAPONS_BY_OWNER, SIGNATURE_COSTS, SIGNATURE_MAX_LEVEL, signaturePassiveDescription } from './data/SignatureWeaponsData.js';
import {
  REGION_UNLOCK_CHAPTER, REGION_NAMES, isRegionUnlockedByChapter, rollBonusGearDrop,
  BAUCUA_FACES, rollBauCua, spinGacha,
  FISH_TABLE, castFishingLine,
  MAZE_MAX_FLOOR, resolveMazeStep,
  WEEKLY_BOSSES, buildWeeklyBossPack,
  ACHIEVEMENTS,
} from './data/sideActivities.js';
import {
  BOUNTY_CONTRACTS,
  VILLAGER_QUESTS,
  buildBountyEpisode,
  buildVillagerQuestEpisode,
} from './data/bountyBoardData.js';
import { AudioEngine } from './engine/AudioEngine.js';
import { OverworldEngine } from './engine/OverworldEngine.js';
import { BattleEngine, HOME_COLS, GRID_ROWS, storyEnemyLevel, parseChapterNumber, parseEpisodeNumber, resolveEncounterBossRule } from './engine/BattleEngine.js';
import { bossGuide } from './combat/BossDirector.js';
import { getAmbientDialogue } from './data/AmbientNpcData.js';
import {
  pickPartyBanter, getPairAffinity, addPairAffinity,
  getAffinityTier, getCharacterProfile,
} from './data/PartyBanterData.js';
import { getChapterCutsceneByQuest } from './data/ChapterCutscenesData.js';
import { getCompanionStory } from './data/CompanionStoriesData.js';

const APP_VERSION = '2.28.0';
const SAVE_KEY = 'daivietgame_save_v1';
const CINEMATIC_EP_IDS = new Set(['D01H01', 'D01H04', 'D01H06', 'D01H10', 'D01H12', 'D01H14', 'D01H17', 'D01H19', 'D06H18', 'D10H19', 'D15H19', 'D20H19', 'D23H14', 'D28H08']);

const PORTAL_REGIONS = [
  { id: 'story', name: 'Quay về Hồi đang chơi', sub: 'Tự động đưa về đúng vùng cốt truyện hiện tại' },
  { id: 'inn', name: 'Vùng 1 · Quán Rồng Lửa & Tây Bắc', sub: 'NPC: Quán Chủ (Bầu Cua), Thợ Bảy (Lò Rèn), Chú Tễu (Vòng Quay)' },
  { id: 'region2', name: 'Vùng 2 · Ngũ Đại Võ Viện & Thất Sơn', sub: 'NPC: Sơn Quân (Tâm Pháp), Thợ Bảy (Lò Rèn), Vũ Bình (Sổ Án)' },
  { id: 'region3', name: 'Vùng 3 · Kinh Thành Thăng Long', sub: 'NPC: Chú Tễu (Vòng Quay), Quán Chủ (Bầu Cua), Sứ Giả (Sổ Án)' },
  { id: 'region4', name: 'Vùng 4 · Sông Hồng & Đèo Hải Vân', sub: 'NPC: Lão Ngư (Câu Cá), Vân Khách (Mê Cung), Thợ Bảy (Lò Rèn)' },
  { id: 'region5', name: 'Vùng 5 · Biên Ải & Thiết Giáp Quân', sub: 'NPC: Tướng Quân (Boss Tuần), Liên Sư (Tâm Pháp), Thợ Bảy (Lò Rèn)' },
  { id: 'region6', name: 'Vùng 6 · Hẻm Núi Đỏ Chi Lăng', sub: 'NPC: Đạo Tĩnh (Mê Cung), Đài Boss Tuần' },
  { id: 'region7', name: 'Vùng 7 · Đỉnh Tây Bắc Trăng Máu', sub: 'NPC: Huyền Cơ (Sổ Án), Thợ Bảy (Thần Binh), Đài Boss Tuần' },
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
  atk: 'Công',
  physicalDef: 'Thủ',
  def: 'Thủ',
  critRate: 'Bạo',
  dodgeRate: 'Né',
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

function portraitForSpeaker(speaker) {
  const s = String(speaker || '').toLowerCase();
  if (s.includes('trần phong')) return './assets/images/portraits/tran_phong.webp';
  if (s.includes('kha vân')) return './assets/images/portraits/kha_van.webp';
  if (s.includes('quán chủ')) return './assets/images/portraits/quan_chu.webp';
  if (s.includes('bé na')) return './assets/images/portraits/be_na.webp';
  if (s.includes('huyền cơ')) return './assets/images/portraits/huyen_co_tu.webp';
  if (s.includes('hà lập') || s.includes('trịnh nghiêm') || s.includes('cao lệ')) return './assets/images/portraits/ha_lap.webp';
  if (s.includes('thợ bảy')) return './assets/images/portraits/tho_bay.webp';
  if (s.includes('bàu rách') || s.includes('bạch sơn')) return './assets/images/portraits/bau_rach.webp';
  if (s.includes('vũ bình') || s.includes('vân khách')) return './assets/images/portraits/vu_binh.webp';
  if (s.includes('chú tễu')) return './assets/images/portraits/chu_teu.webp';
  if (s.includes('bà tư') || s.includes('liên sư')) return './assets/images/portraits/ba_tu.webp';
  if (s.includes('đạo tĩnh')) return './assets/images/portraits/dao_tinh.webp';
  if (s.includes('sơn quân')) return './assets/images/portraits/son_quan.webp';
  if (s.includes('hắc ảnh') || s.includes('huyết sát') || s.includes('sát thủ')) return './assets/images/portraits/hac_anh.webp';
  if (s.includes('sơn tặc') || s.includes('thảo khấu')) return './assets/images/portraits/son_tac.webp';
  if (s.includes('vạn lợi') || s.includes('hộ vệ') || s.includes('thiết kỵ') || s.includes('thiết giáp')) return './assets/images/portraits/van_loi.webp';
  if (s.includes('ngũ viện') || s.includes('đệ tử')) return './assets/images/portraits/ngu_vien.webp';
  return './assets/images/portraits/narrator.webp';
}

function portraitForEnemySprite(sprite) {
  if (sprite === 'van_loi' || sprite === 'thiet_ky' || sprite === 'thiet_giap_linh') return './assets/images/portraits/van_loi.webp';
  if (sprite === 'son_tac') return './assets/images/portraits/son_tac.webp';
  if (sprite === 'hac_anh' || sprite === 'huyet_sat_linh' || sprite === 'huyet_sat_ton_gia') return './assets/images/portraits/hac_anh.webp';
  if (sprite === 'ngu_vien') return './assets/images/portraits/ngu_vien.webp';
  if (sprite === 'ha_lap' || sprite === 'trinh_nghiem' || sprite === 'cao_le') return './assets/images/portraits/ha_lap.webp';
  return './assets/images/portraits/van_loi.webp';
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
  return {
    fishCaught: [],
    bauCuaWins: 0,
    gachaSpins: 0,
    mazeClears: 0,
    bossKills: [],
    bountyKills: 0,
    bountyCleared: [],
    villagerQuestsDone: [],
    claimedAch: [],
  };
}

function defaultSave() {
  return {
    epIndex: 0,
    maxEpIndex: 0,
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
    activeFollowers: ['kha_van'],
    pairAffinity: {},
    readCompStories: [],
    equipped: {
      weapon: 'thieulam_weapon',
      helmet: 'starter_helmet',
      armor: null,
      boots: 'starter_boots',
      accessory: null,
      relic: 'relic_zippo',
    },
    ownedGear: ['thieulam_weapon', 'starter_helmet', 'starter_boots', 'relic_zippo'],
    skills: { sect: 'CaiBang', atkLv: 0, hpLv: 0, critLv: 0, ultLv: 0 },
    formation: { hero: { x: 3, y: 1 }, kv: { x: 1, y: 2 } },
    sideStats: defaultSideStats(),
  };
}

function sanitizeSaveObject(p) {
  const def = defaultSave();
  const epIndex = Math.max(0, Math.min(ALL_EPISODES.length, Number(p?.epIndex) || 0));
  const maxEpIndex = Math.max(epIndex, Math.min(ALL_EPISODES.length, Number(p?.maxEpIndex) || 0));
  return {
    ...def,
    epIndex,
    maxEpIndex,
    unlockAllRegions: Boolean(p?.unlockAllRegions),
    level: Math.max(1, Number(p?.level) || 1),
    xp: Math.max(0, Number(p?.xp) || 0),
    silver: p?.silver != null ? Math.max(0, Number(p.silver) || 0) : 60,
    forgeLv: Math.max(0, Number(p?.forgeLv) || 0),
    karma: Number(p?.karma) || 0,
    decisions: p?.decisions && typeof p.decisions === 'object' ? p.decisions : {},
    recruited: Array.isArray(p?.recruited) && p.recruited.length ? p.recruited : ['kha_van'],
    battleSquad: Array.isArray(p?.battleSquad) ? p.battleSquad.slice(0, 4) : [],
    activeFollowers: Array.isArray(p?.battleSquad) ? ['kha_van', ...p.battleSquad.slice(0, 4)].slice(0, 5) : ['kha_van'],
    pairAffinity: (p?.pairAffinity && typeof p.pairAffinity === 'object') ? { ...p.pairAffinity } : {},
    readCompStories: Array.isArray(p?.readCompStories) ? p.readCompStories.slice() : [],
    equipped: { ...def.equipped, ...(p?.equipped || {}) },
    ownedGear: Array.isArray(p?.ownedGear) && p.ownedGear.length ? p.ownedGear : def.ownedGear,
    skills: { ...def.skills, ...(p?.skills || {}) },
    formation: normalizeFormation(p?.formation),
    sideStats: { ...defaultSideStats(), ...(p?.sideStats || {}) },
  };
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
const hudSilver = el('hud-silver');
const qtBadge = el('qt-badge');
const qtTitle = el('qt-title');
const qtHint = el('qt-hint');
const interactCta = el('interact-cta');
const ambientBubble = el('ambient-bubble');
const gameToast = el('game-toast');

const dlgOverlay = el('dialogue-overlay');
const dlgPortrait = el('dlg-portrait');
const dlgSpeaker = el('dlg-speaker');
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
let bauCuaStake = 15;
let lastBauCuaResult = null;
let lastGachaResults = [];
let lastFishCatch = null;
let mazeState = { floor: 1, lastLog: 'Chọn một lối đi trong Mật Khố để tiến sâu vào tầng 5.' };

function currentEpisode() {
  return ALL_EPISODES[save.epIndex] || null;
}

function showToast(msg) {
  gameToast.textContent = msg;
  gameToast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => gameToast.classList.remove('show'), 2900);
}

function showBubble(speaker, text) {
  ambientBubble.innerHTML = `<strong>${speaker}:</strong> ${text}`;
  ambientBubble.classList.add('show');
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => ambientBubble.classList.remove('show'), 3200);
}

function syncFollowers() {
  if (!overworld) return;
  const squadIds = ['kha_van', ...(save.battleSquad || []).slice(0, 4)];
  save.activeFollowers = squadIds;
  const list = squadIds.map((id) => {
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

function syncHud() {
  const prog = computeHeroProgression(save);
  hudLv.textContent = `Cấp ${save.level}${prog.availPoints > 0 ? ` · ${prog.availPoints}Đ` : ''}`;
  hudSilver.textContent = `${save.silver} Bạc`;
  if (overworld?.setWorldContext) {
    overworld.setWorldContext({
      chapter: Math.max(getMaxChapterReached(save), currentEpisode()?.chapter || 1),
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
      qtHint.textContent = overworld ? overworld.getTrackerHint() : 'Chạm để tự dẫn đường tới mục tiêu';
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
    mapDockBtn.textContent = onWorld ? 'Vào Vùng' : 'Thế Giới';
  }
}

function grantRewards(silver, xp, label) {
  save.silver += silver;
  save.xp += xp;
  while (save.xp >= save.level * 120) {
    save.xp -= save.level * 120;
    save.level += 1;
    showToast(`Lên Cấp ${save.level}! Nhận +1 Điểm Tâm Pháp.`);
  }
  writeSave(save);
  syncHud();
  if (label) showToast(`${label}: +${silver} Bạc, +${xp} Kinh nghiệm`);
}

function completeEpisode(ep) {
  if (ep.isBounty) {
    save.sideStats.bountyKills = (save.sideStats.bountyKills || 0) + 1;
    if (!Array.isArray(save.sideStats.bountyCleared)) save.sideStats.bountyCleared = [];
    if (ep.bountyId && !save.sideStats.bountyCleared.includes(ep.bountyId)) {
      save.sideStats.bountyCleared.push(ep.bountyId);
    }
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
    return;
  }
  if (ep.isVillagerQuest) {
    if (!Array.isArray(save.sideStats.villagerQuestsDone)) save.sideStats.villagerQuestsDone = [];
    const firstTime = Boolean(ep.villagerQuestId && !save.sideStats.villagerQuestsDone.includes(ep.villagerQuestId));
    if (firstTime) save.sideStats.villagerQuestsDone.push(ep.villagerQuestId);
    save.karma = (save.karma || 0) + (ep.karma || 8);
    const activeIds = ['hero', 'kha_van', ...(save.battleSquad || []).slice(0, 4)];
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
        lastLog: drop
          ? `Phá đảo 5 tầng Mê Cung! Rơi trang bị [${drop.name}] (${drop.slotLabel}).`
          : `Chúc mừng phá đảo trọn vẹn 5 tầng Mê Cung! (Tổng lần phá đảo: ${save.sideStats.mazeClears})`,
      };
    } else {
      mazeState = { floor: ep.mazeFloor + 1, lastLog: `Đã dọn sạch phục kích tầng ${ep.mazeFloor}! Tiến lên tầng ${ep.mazeFloor + 1}.` };
    }
    grantRewards(ep.silver, ep.xp, drop ? `Phá đảo Mê Cung · Rơi [${drop.name}]` : `Thắng Mê Cung Tầng ${ep.mazeFloor}`);
    writeSave(save);
    openDrawer('maze');
    return;
  }
  if (ep.isDungeon) {
    grantRewards(ep.silver, ep.xp, `Hoàn thành ${ep.title}`);
    return;
  }

  const prevMaxCh = getMaxChapterReached(save);
  save.epIndex = Math.min(ALL_EPISODES.length, save.epIndex + 1);
  save.maxEpIndex = Math.max(save.maxEpIndex || 0, save.epIndex);
  const newMaxCh = getMaxChapterReached(save);

  const bossDrop = ep.kind === 'boss' ? rollBonusGearDrop(save, 0.55) : null;
  grantRewards(
    ep.silver,
    ep.xp,
    bossDrop
      ? `Thắng Boss Ch.${ep.chapter} · Rơi [${bossDrop.name}]`
      : `Hoàn thành Ch.${ep.chapter} Hồi ${ep.episode}`
  );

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
    overworld.syncEpisode(currentEpisode(), { reposition: true });
    overworld.setHeroSect(save.skills?.sect || null, currentEpisode());
    syncFollowers();
    syncHud();
  };

  // Play canonical Chapter Transition Cutscene (25 cutscenes from ChapterCutscenesData.js)
  const cut = getChapterCutsceneByQuest(ep.id);
  if (cut && Array.isArray(cut.acts) && cut.acts.length) {
    const cutLines = [];
    if (cut.epigraph) {
      cutLines.push([cut.title || `CHƯƠNG ${ep.chapter}`, cut.epigraph.replace(/\{hero\}/g, 'Trần Phong')]);
    }
    for (const act of cut.acts) {
      const txt = String(act.text || '').replace(/\{hero\}/g, 'Trần Phong').trim();
      if (txt) cutLines.push([act.speaker || 'Người kể', txt]);
    }
    if (cutLines.length) {
      openDialogue(cutLines, finishTransition, 'Sang chương mới', false, null);
      return;
    }
  }

  finishTransition();
}

function jumpToEpisode(index) {
  activeSideMission = null;
  const prevMaxCh = getMaxChapterReached(save);
  save.epIndex = Math.max(0, Math.min(ALL_EPISODES.length - 1, index));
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
  if (!comp) return './assets/images/portraits/tran_phong.webp';
  const raw = comp.portrait || `assets/images/companions/${comp.id}.webp`;
  return raw.startsWith('./') || raw.startsWith('http') ? raw : `./${raw}`;
}

function buildActiveSquadDescriptors() {
  const prog = computeHeroProgression(save);
  const list = [
    { key: 'hero', name: 'Trần Phong', shortName: 'Phong', portrait: './assets/images/portraits/tran_phong.webp', role: `${prog.school.element} · ${prog.school.name.split('·')[0].trim()}` },
    { key: 'kv', name: 'Kha Vân', shortName: 'Kha Vân', portrait: './assets/images/portraits/kha_van.webp', role: 'Khống Chế · Tự Do' },
  ];
  const fallbackCells = [{ x: 2, y: 0 }, { x: 2, y: 3 }, { x: 0, y: 1 }, { x: 0, y: 2 }];
  save.battleSquad.slice(0, 4).forEach((cid, idx) => {
    const comp = COMPANIONS.find((c) => c.id === cid);
    if (!comp) return;
    const key = `c_${cid}`;
    if (!save.formation[key]) {
      save.formation[key] = fallbackCells[idx] || { x: 0, y: idx % 4 };
    }
    const chibi = chibiForCompanion(comp);
    const dvName = companionDisplayName(comp);
    list.push({
      key,
      compId: cid,
      name: dvName,
      shortName: dvName.split(' ').slice(-1)[0],
      portrait: companionPortrait(comp),
      chibi,
      sect: comp.sect,
      role: comp.role || 'Đồng hành',
      ultName: comp.ultimate?.name || 'Tuyệt Kỹ Đồng Hành',
    });
  });
  return list;
}

// === 4x4 TACTICAL FORMATION BOARD (UP TO 6 UNITS) ===
function renderFormationBoard(containerEl) {
  containerEl.replaceChildren();
  const squad = buildActiveSquadDescriptors();
  if (!squad.some((u) => u.key === selectedUnitKey)) selectedUnitKey = 'hero';

  const bar = document.createElement('div');
  bar.className = 'unit-selector-bar';
  bar.style.flexWrap = 'wrap';
  for (const u of squad) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `unit-sel-btn${selectedUnitKey === u.key ? ' active' : ''}`;
    btn.style.minWidth = '46%';
    btn.innerHTML = `<img src="${u.portrait}" alt="${u.name}" /><div><strong>${u.name}</strong><span>${u.role}</span></div>`;
    btn.addEventListener('click', () => {
      selectedUnitKey = u.key;
      renderFormationBoard(containerEl);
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
      cell.className = `board-cell${occUnit ? ' occupied' : ''}${x === 3 ? ' frontline' : ''}`;
      if (occUnit) {
        cell.innerHTML = `<img src="${occUnit.portrait}" alt="${occUnit.name}" /><span>${occUnit.shortName}</span>`;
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
        renderFormationBoard(containerEl);
      });
      board.appendChild(cell);
    }
  }
  containerEl.appendChild(board);
}

// === OVERWORLD ENGINE ===
const overworld = new OverworldEngine(el('world-canvas'), audio, {
  getEpisode: () => getActiveOverworldEpisode(),
  isRegionUnlocked: (rid) => isRegionUnlocked(rid),
  onZoneChange: (label) => {
    if (hudZone.textContent !== label) hudZone.textContent = label;
  },
  onCutsceneChange: (active) => {
    appRoot.classList.toggle('cutscene-mode', active);
  },
  onTriggerEpisode: () => triggerEpisodeNow(),
  onRequestBanter: (memberIds, recentIds) => pickPartyBanter(memberIds, save, recentIds),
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
      if (target.kind === 'facility') {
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
      const epChapter = Number(ep?.chapter) || 1;
      const epRegion = epChapter <= 1 ? 'inn' : (epChapter <= 5 ? 'region2' : epChapter <= 9 ? 'region3' : epChapter <= 14 ? 'region4' : epChapter <= 19 ? 'region5' : epChapter <= 22 ? 'region6' : 'region7');
      if (ep && targetRegion === epRegion) {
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
    else if (fac.action === 'view:sect_master') { partySubTab = 'skills'; openDrawer('party'); }
    else if (fac.action === 'view:codex') openDrawer('codex');
    else if (fac.action === 'view:fishing') openDrawer('fishing');
    else if (fac.action === 'view:maze') openDrawer('maze');
    else if (fac.action === 'view:weekly_boss') openDrawer('weekly_boss');
    else if (fac.action === 'view:bounties') openDrawer('bounties');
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
});

// === BATTLE & PRE-BATTLE STAGING (UP TO 6 ALLIES) ===
const battle = new BattleEngine(el('battle-canvas'), overworld.maps.ch1, audio, {
  logEl: el('battle-log'),
  roundEl: el('battle-round'),
  skillsEl: el('battle-skills'),
  buffsEl: el('battle-buffs'),
  btnHero: el('skill-hero'),
  btnKv: el('skill-kv'),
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

function renderSynergyBox(container) {
  const squad = buildActiveSquadDescriptors();
  const syn = computeSquadSynergies(save, squad.slice(2));
  const box = document.createElement('div');
  box.className = 'synergy-box';
  if (syn.active.length) {
    box.innerHTML = `<div class="synergy-head">Kích Duyên &amp; Trận Pháp (${syn.active.length} đang bật)</div>` +
      syn.active.map((s) => `<div class="synergy-pill"><strong>[${s.kind}] ${s.name}:</strong> ${s.desc}</div>`).join('');
  } else {
    box.innerHTML = '<div class="synergy-head">Kích Duyên &amp; Trận Pháp (Chưa kích hoạt)</div><div class="synergy-pill muted">Xếp đủ 2+ đồng môn hoặc cặp phái (Thiếu Lâm+Võ Đang, Cái Bang+Đường Môn, Võ Đang+Nga Mi...) để kích hoạt buff toàn đội.</div>';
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
  const baseLv = storyEnemyLevel(ch, epNum, isBossFight, isWeekly);
  const maxLv = isBossFight ? Math.min(30, baseLv + 1) : baseLv;
  prepTitle.textContent = `${ep.battlePack.title} · Địch Cấp ${baseLv === maxLv ? baseLv : `${baseLv}–${maxLv}`}`;
  renderFormationBoard(prepGrid);
  renderSynergyBox(prepGrid);
  prepEnemies.replaceChildren();

  if (isBossFight) {
    const ruleId = resolveEncounterBossRule(ep.id, ep.battlePack, ep.regionId || overworld.currentMapId || null, isWeekly);
    const guide = bossGuide(ruleId, 'dai-viet');
    const intel = document.createElement('div');
    intel.className = 'enemy-pill';
    intel.style.borderColor = '#d4a24c';
    intel.style.background = 'rgba(212, 162, 76, 0.12)';
    intel.innerHTML = `
      <div>
        <h4 style="color:#f5c86b">Cảnh Báo Boss 3 Phase (2 Mini Boss + Boss Trùm Cuối)</h4>
        <p style="color:#efe3c6">${guide ? guide.text : 'Boss gồm 3 đợt liên tiếp và tung tuyệt kỹ ở mốc 65–70% HP cùng pha Cuồng Nộ 35% HP. Nên mang tướng Choáng và Nga Mi hồi phục.'}</p>
      </div>
    `;
    prepEnemies.appendChild(intel);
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
        <p>${isThisBoss ? 'Thủ lĩnh 3 Phase · Kích hoạt kỹ năng theo % HP' : `Đội hình phe địch Chương ${ch} · Cấp ${eLv}`}</p>
      </div>
    `;
    prepEnemies.appendChild(row);
  }
  prepOverlay.hidden = false;
}

function closeBattlePrep() {
  prepOverlay.hidden = true;
  pendingPrepEp = null;
  overworld.paused = false;
}

function openBattle(ep) {
  prepOverlay.hidden = true;
  activeBattleEp = ep;
  overworld.paused = true;
  battleTitle.textContent = ep.battlePack.title;
  battleOverlay.hidden = false;

  const squad = buildActiveSquadDescriptors();
  const members = squad.slice(2).map((u) => ({
    id: u.compId,
    name: u.name,
    chibi: u.chibi,
    sect: u.sect,
    role: u.role,
    ultName: u.ultName,
    stars: getCompanionStars(save, u.compId),
    sigStats: getOwnerSignatureStats(save, u.compId),
    cell: save.formation[u.key],
  }));
  const prog = computeHeroProgression(save);
  const synergies = computeSquadSynergies(save, members);
  battle.start(ep.battlePack, save.level, save.formation, ep.id, () => {}, {
    members,
    prog,
    synergies,
    regionId: ep.regionId || overworld.currentMapId || null,
    isWeeklyBoss: Boolean(ep.isWeeklyBoss),
    isMazeBattle: Boolean(ep.isMazeBattle),
  });
}

function closeBattle(advanceStory) {
  const ep = activeBattleEp;
  const won = Boolean(battle.state?.won);
  battle.stop();
  battleOverlay.hidden = true;
  activeBattleEp = null;
  if (won) {
    const activeIds = ['hero', 'kha_van', ...(save.battleSquad || []).slice(0, 4)];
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
    if (ep.isDungeon || ep.isWeeklyBoss || ep.isMazeBattle) {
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

// === FLOATING IN-WORLD DIALOGUE WITH BRANCHING CHOICES & KARMA ===
function openDialogue(lines, onFinish, finishLabel = 'Hoàn tất', isBattle = false, epId = null) {
  overworld.paused = true;
  const choices = epId ? getChoicesForEpisode(epId) : null;
  const alreadyChosen = Boolean(epId && save.decisions?.[epId]);
  activeDialogue = { lines, idx: 0, onFinish, finishLabel, isBattle, epId, choices, chosen: alreadyChosen };
  dlgOverlay.hidden = false;
  renderDialogue();
}

function renderDialogue() {
  if (!activeDialogue) return;
  const { lines, idx, finishLabel, isBattle, choices, chosen, epId } = activeDialogue;
  const [spk, txt] = lines[idx] || ['Người kể', ''];
  dlgPortrait.src = portraitForSpeaker(spk);
  dlgSpeaker.textContent = spk;
  dlgCounter.textContent = `${idx + 1} / ${lines.length}`;
  dlgText.textContent = txt;
  dlgPrev.disabled = idx === 0;
  const isLast = idx >= lines.length - 1;

  if (isLast && choices && choices.length && !chosen) {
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
}

function finishDialogue() {
  if (!activeDialogue) return;
  const cb = activeDialogue.onFinish;
  activeDialogue = null;
  dlgOverlay.hidden = true;
  dlgChoices.hidden = true;
  dlgNext.hidden = false;
  overworld.clearSpeaker();
  overworld.paused = false;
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
dlgSkip.addEventListener('click', finishDialogue);

// === PREP & BATTLE CONTROLS ===
el('btn-prep-cancel').addEventListener('click', closeBattlePrep);
el('btn-prep-start').addEventListener('click', () => {
  if (pendingPrepEp) openBattle(pendingPrepEp);
});

el('skill-hero').addEventListener('click', () => battle.castUltimate('hero'));
el('skill-kv').addEventListener('click', () => battle.castUltimate('kv'));
el('btn-battle-auto').addEventListener('click', (e) => {
  const on = battle.toggleAutoUltimate();
  e.target.textContent = on ? 'Tự chiêu: Bật' : 'Tự chiêu: Tắt';
  uiPrefs.autoUlt = on;
  saveUiPrefs(uiPrefs);
});
el('btn-battle-speed').addEventListener('click', (e) => {
  const spd = battle.toggleSpeed();
  e.target.textContent = `${spd}x`;
  uiPrefs.battleSpeed = spd;
  saveUiPrefs(uiPrefs);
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
    if (autoBtn) autoBtn.textContent = battle.autoUlt ? 'Tự chiêu: Bật' : 'Tự chiêu: Tắt';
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
  if (nearTarget.kind === 'facility') overworld.cb.onInteractFacility?.(nearTarget.item);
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

function openCompanionStoryView(cid) {
  const comp = COMPANIONS.find((c) => c.id === cid);
  const story = getCompanionStory(cid);
  const dvName = comp ? companionDisplayName(comp) : getCharacterProfile(cid).name;
  drawerTitle.textContent = `Truyện Riêng · ${dvName}`;
  drawerBody.replaceChildren();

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
  backRow.appendChild(backBtn);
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
  if (['party', 'quests', 'bag', 'save'].includes(tab)) setActiveDock(tab);
  overworld.paused = true;
  drawerBackdrop.hidden = false;
  drawerBody.replaceChildren();

  if (tab === 'region_npcs') {
    const sc = overworld.getActiveScene();
    const isWorld = sc?.id === 'world';
    drawerTitle.textContent = isWorld ? 'Địa Danh Trên Đại Bản Đồ' : `NPC & Điểm Hoạt Động · ${sc?.label || ''}`;
    const facs = overworld.getActiveFacilities({ includeHidden: true });
    if (!facs.length) {
      const empty = document.createElement('p');
      empty.className = 'prep-tip';
      empty.textContent = 'Khu vực hiện tại đang diễn cảnh cốt truyện. Hoàn thành cảnh này hoặc ra Đại Bản Đồ Thế Giới để gặp NPC hoạt động phụ.';
      drawerBody.appendChild(empty);
      return;
    }
    for (const f of facs) {
      const locked = isWorld && f.regionId && !isRegionUnlocked(f.regionId);
      const reqCh = REGION_UNLOCK_CHAPTER[f.regionId] || 1;
      const row = document.createElement('div');
      row.className = 'card-row';
      row.innerHTML = `<div><h3><span class="npc-badge-pill" style="color:${locked ? '#94a3b8' : f.color}">${locked ? `CH.${reqCh}` : f.badge}</span>${f.name}</h3><p>${locked ? `Đang bị sương mù che phủ — mở khi tới Chương ${reqCh}` : f.cta}</p></div>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `jump-btn${locked ? '' : ' cinematic'}`;
      btn.textContent = locked ? 'Chưa mở' : 'Đi tới';
      btn.disabled = locked;
      btn.addEventListener('click', () => {
        closeDrawer();
        overworld.walkToFacility(f);
      });
      row.appendChild(btn);
      drawerBody.appendChild(row);
    }
  } else if (tab === 'party') {
    drawerTitle.textContent = 'Đội Hình 6 Người · Tâm Pháp';
    const subBar = document.createElement('div');
    subBar.className = 'subtab-bar';
    for (const [key, lbl] of [['board', 'Bàn Cờ 4×4'], ['skills', 'Tâm Pháp'], ['bonds', 'Liên Duyên'], ['roster', `Đồng Hành (${save.battleSquad.length + 2}/6)`]]) {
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
      tip.innerHTML = 'Chọn tối đa <strong>6 võ hiệp</strong> (Trần Phong + Kha Vân + 4 đồng hành) rồi chạm ô trên bàn cờ 4×4 để xếp đội hình ra trận.';
      const wrap = document.createElement('div');
      wrap.className = 'formation-4x4-wrap';
      renderFormationBoard(wrap);
      renderSynergyBox(wrap);
      drawerBody.append(tip, wrap);
    } else if (partySubTab === 'skills') {
      const prog = computeHeroProgression(save);
      const head = document.createElement('div');
      head.className = 'card-row';
      head.innerHTML = `<div><h3>Điểm Tâm Pháp khả dụng: ${prog.availPoints}</h3><p>Môn phái hiện tại: <strong>${prog.school.name}</strong> (${prog.school.element}) · Tuyệt kỹ: ${prog.school.ultName}</p></div>`;
      drawerBody.appendChild(head);

      const sectBox = document.createElement('div');
      sectBox.className = 'card-row';
      sectBox.style.flexDirection = 'column';
      sectBox.style.alignItems = 'stretch';
      sectBox.innerHTML = '<h3>Ngũ Đại Chưởng Môn · Chuyển Đổi Tâm Pháp</h3>';
      const sBtns = document.createElement('div');
      sBtns.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;';
      for (const sc of SECT_SCHOOLS) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `jump-btn${save.skills.sect === sc.id ? ' cinematic' : ''}`;
        b.textContent = sc.name.split('·')[0].trim();
        b.addEventListener('click', () => {
          save.skills.sect = sc.id;
          overworld.setHeroSect(sc.id, currentEpisode());
          writeSave(save);
          syncHud();
          showToast(`Chuyển sang tâm pháp ${sc.name}!`);
          openDrawer('party');
        });
        sBtns.appendChild(b);
      }
      sectBox.appendChild(sBtns);
      drawerBody.appendChild(sectBox);

      for (const br of SKILL_BRANCHES) {
        const cur = save.skills[br.key] || 0;
        const row = document.createElement('div');
        row.className = 'card-row';
        row.innerHTML = `<div><h3>${br.name} (Cấp ${cur}/${br.max})</h3><p>${br.desc}</p></div>`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `jump-btn${prog.availPoints > 0 && cur < br.max ? ' cinematic' : ''}`;
        btn.textContent = cur >= br.max ? 'Tối đa' : 'Nâng (+1)';
        btn.disabled = cur >= br.max || prog.availPoints <= 0;
        btn.addEventListener('click', () => {
          save.skills[br.key] = cur + 1;
          writeSave(save);
          syncHud();
          showToast(`Đã nâng ${br.name} lên Cấp ${cur + 1}!`);
          openDrawer('party');
        });
        row.appendChild(btn);
        drawerBody.appendChild(row);
      }

      // Tuyệt Học Tối Thượng (SupremeArtsData.js)
      const supHead = document.createElement('div');
      supHead.className = 'card-row';
      supHead.innerHTML = '<div><h3>Tuyệt Học Tối Thượng</h3><p>Bí kíp cổ truyền khai mở ở giai đoạn trung–cuối giang hồ, cộng thẳng sức mạnh cho Trần Phong.</p></div>';
      drawerBody.appendChild(supHead);
      const maxChReached = getMaxChapterReached(save);
      for (const art of SUPREME_ART_LIST) {
        const learned = Array.isArray(save.supremeArts) && save.supremeArts.includes(art.key);
        const locked = !learned && maxChReached < art.reqChapter && !save.unlockAllRegions;
        const aRow = document.createElement('div');
        aRow.className = 'card-row';
        aRow.innerHTML = `<div><h3>${art.name}</h3><p>${art.subtitle}<br/>${art.effect}</p></div>`;
        const aBtn = document.createElement('button');
        aBtn.type = 'button';
        aBtn.className = `jump-btn${learned ? ' cinematic' : ''}`;
        aBtn.textContent = learned ? 'Đã lĩnh hội' : locked ? `Ch.${art.reqChapter}` : `Luyện (${art.cost}B)`;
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
      // 1) Hợp Kích Liên Duyên (BondCombosData.js)
      const activeIds = new Set(['hero', 'kha_van', ...(save.battleSquad || [])]);
      const ownedIds = new Set(['hero', 'kha_van', ...(save.recruited || [])]);
      const nameOf = (cid) => {
        if (cid === 'hero') return 'Trần Phong';
        if (cid === 'kha_van') return 'Kha Vân';
        const c = COMPANIONS.find((x) => x.id === cid);
        return c ? companionDisplayName(c) : cid;
      };
      const sortedCombos = [...BOND_COMBOS].sort((a, b) => {
        const aAct = a.pair.every((id) => activeIds.has(id)) ? 0 : a.pair.every((id) => ownedIds.has(id)) ? 1 : 2;
        const bAct = b.pair.every((id) => activeIds.has(id)) ? 0 : b.pair.every((id) => ownedIds.has(id)) ? 1 : 2;
        return aAct - bAct;
      });
      const activeComboCount = sortedCombos.filter((c) => c.pair.every((id) => activeIds.has(id))).length;
      const bHead = document.createElement('div');
      bHead.className = 'card-row';
      bHead.innerHTML = `<div><h3>Hợp Kích Liên Duyên (${activeComboCount} đang kích hoạt)</h3><p>Xếp đủ cặp đồng hành vào đội hình 6 người để tự động tung chiêu Hợp Kích khi đầy nộ trong trận.</p></div>`;
      drawerBody.appendChild(bHead);

      for (const combo of sortedCombos.slice(0, 14)) {
        const isAct = combo.pair.every((id) => activeIds.has(id));
        const isOwned = combo.pair.every((id) => ownedIds.has(id));
        const pairTxt = combo.pair.map(nameOf).join(' + ');
        const tag = isAct ? 'ĐANG KÍCH HOẠT' : isOwned ? 'Đủ người (chưa ra trận)' : 'Chưa đủ cặp';
        const cRow = document.createElement('div');
        cRow.className = 'card-row';
        cRow.innerHTML = `<div><h3>${combo.name}</h3><p><strong>${pairTxt}</strong> · <span style="color:${isAct ? '#34d399' : '#94a3b8'}">${tag}</span><br/>${combo.description || 'Chiêu thức liên thủ gây sát thương bùng nổ.'}</p></div>`;
        drawerBody.appendChild(cRow);
      }

      // 2) Vũ Khí Trấn Phái (SignatureWeaponsData.js)
      const prog = computeHeroProgression(save);
      const sigHead = document.createElement('div');
      sigHead.className = 'card-row';
      sigHead.innerHTML = `<div><h3>Vũ Khí Trấn Phái · Bạc: ${save.silver}</h3><p>Rèn &amp; nâng tầng (1–${SIGNATURE_MAX_LEVEL}) bản mệnh thần binh cho Trần Phong và đồng hành trong đội hình.</p></div>`;
      drawerBody.appendChild(sigHead);

      const sigOwners = [
        { ownerId: prog.school.id, ownerName: `Trần Phong (${prog.school.name})` },
        ...(save.battleSquad || []).map((cid) => ({ ownerId: cid, ownerName: nameOf(cid) })),
      ];
      for (const { ownerId, ownerName } of sigOwners) {
        const w = SIGNATURE_WEAPONS_BY_OWNER[ownerId];
        if (!w) continue;
        const lv = getSignatureLevel(save, ownerId);
        const cost = (SIGNATURE_COSTS[lv]?.silver) || 180;
        const passTxt = lv > 0 ? signaturePassiveDescription(w, lv) : 'Chưa rèn — rèn Tầng 1 để mở khóa nội tại trấn phái.';
        const sRow = document.createElement('div');
        sRow.className = 'card-row';
        sRow.innerHTML = `<div><h3>${w.name} ${lv > 0 ? `(Tầng ${lv}/${SIGNATURE_MAX_LEVEL})` : ''}</h3><p><strong>${ownerName}</strong> · ${w.weaponType || 'Thần Binh'}<br/>${passTxt}</p></div>`;
        const sBtn = document.createElement('button');
        sBtn.type = 'button';
        sBtn.className = `jump-btn${lv > 0 ? ' cinematic' : ''}`;
        sBtn.textContent = lv >= SIGNATURE_MAX_LEVEL ? 'Tối đa' : `${lv === 0 ? 'Rèn' : 'Nâng'} (${cost}B)`;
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
    } else {
      const sub = document.createElement('div');
      sub.className = 'card-row';
      sub.innerHTML = `<div><h3>Đồng hành đã chiêu mộ (${save.recruited.length})</h3><p>Chọn tối đa 4 người vào đội hình (tối đa 6 võ hiệp cùng Trần Phong &amp; Kha Vân). Gặp NPC <strong>Chú Tễu</strong> trên bản đồ để chiêu mộ thêm.</p></div>`;
      drawerBody.appendChild(sub);

      for (const cid of save.recruited) {
        if (cid === 'kha_van') continue;
        const comp = COMPANIONS.find((c) => c.id === cid);
        if (!comp) continue;
        const inSquad = save.battleSquad.includes(cid);
        const stars = getCompanionStars(save, cid);
        const shards = getCompanionShards(save, cid);
        const needShards = STAR_SHARD_COST[stars] || 0;
        const needSilver = STAR_SILVER_COST[stars] || 0;
        const pctBonus = Math.round((companionStarMultiplier(stars).statMul - 1) * 100);
        const canUp = stars < MAX_COMPANION_STARS && shards >= needShards && (save.silver || 0) >= needSilver;

        const dvName = companionDisplayName(comp);
        const portSrc = companionPortrait(comp);
        const row = document.createElement('div');
        row.className = 'card-row';
        row.innerHTML = `<div style="display:flex;align-items:center;gap:10px;"><img src="${portSrc}" alt="${dvName}" style="width:44px;height:44px;border-radius:9px;object-fit:cover;object-position:center top;border:1px solid rgba(213,162,70,0.55);flex-shrink:0;" /><div><h3>${dvName} · ${stars} Sao${pctBonus ? ` (+${pctBonus}%)` : ''}</h3><p>${comp.sect || 'Giang Hồ'} · ${comp.role || 'Đồng hành'} · Mảnh: ${stars >= MAX_COMPANION_STARS ? 'Tối đa' : `${shards}/${needShards}`}</p></div></div>`;
        const btnWrap = document.createElement('div');
        btnWrap.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;';

        const upBtn = document.createElement('button');
        upBtn.type = 'button';
        upBtn.className = `jump-btn${canUp ? ' cinematic' : ''}`;
        upBtn.textContent = stars >= MAX_COMPANION_STARS ? 'Max 5 Sao' : `Đột Phá (${needSilver}B)`;
        upBtn.disabled = !canUp;
        upBtn.addEventListener('click', () => {
          const res = upgradeCompanionStar(save, cid);
          showToast(res.msg);
          if (res.ok) {
            writeSave(save);
            syncHud();
            openDrawer('party');
          }
        });

        const b = document.createElement('button');
        b.type = 'button';
        b.className = `jump-btn${inSquad ? ' cinematic' : ''}`;
        b.textContent = inSquad ? 'Đang ra trận' : 'Cho ra trận';
        b.addEventListener('click', () => {
          if (inSquad) {
            save.battleSquad = save.battleSquad.filter((x) => x !== cid);
          } else {
            if (save.battleSquad.length >= 4) {
              showToast('Đội hình đã đủ 6 võ hiệp (bỏ bớt 1 người trước).');
              return;
            }
            save.battleSquad.push(cid);
          }
          save.activeFollowers = ['kha_van', ...save.battleSquad].slice(0, 5);
          writeSave(save);
          syncFollowers();
          openDrawer('party');
        });
        const storyBtn = document.createElement('button');
        storyBtn.type = 'button';
        storyBtn.className = 'jump-btn';
        storyBtn.textContent = 'Truyện Riêng';
        storyBtn.addEventListener('click', () => openCompanionStoryView(cid));

        btnWrap.append(storyBtn, upBtn, b);
        row.appendChild(btnWrap);
        drawerBody.appendChild(row);
      }
      if (save.recruited.length <= 1) {
        const empty = document.createElement('p');
        empty.className = 'prep-tip';
        empty.textContent = 'Chưa có đồng hành mới. Ghé Chú Tễu trên bản đồ để chiêu mộ thêm võ hiệp!';
        drawerBody.appendChild(empty);
      }

      // Hữu Hảo Đội Hình (Active squad pair bonds)
      const activeIds = ['hero', 'kha_van', ...(save.battleSquad || []).slice(0, 4)];
      const bondHead = document.createElement('div');
      bondHead.className = 'card-row';
      bondHead.innerHTML = '<div><h3>Hữu Hảo Đội Hình</h3><p>Các võ hiệp trong đội hình khi đi cùng Trần Phong trên bản đồ sẽ tự động trò chuyện với nhau và tăng mức hữu hảo theo thời gian &amp; trận thắng.</p></div>';
      drawerBody.appendChild(bondHead);

      const pairRows = [];
      for (let i = 0; i < activeIds.length; i++) {
        for (let j = i + 1; j < activeIds.length; j++) {
          const idA = activeIds[i];
          const idB = activeIds[j];
          const score = getPairAffinity(save, idA, idB);
          pairRows.push({
            idA,
            idB,
            nameA: getCharacterProfile(idA).name,
            nameB: getCharacterProfile(idB).name,
            score,
            tier: getAffinityTier(score),
          });
        }
      }
      pairRows.sort((a, b) => b.score - a.score);
      const bondGrid = document.createElement('div');
      bondGrid.className = 'bond-affinity-list';
      for (const pr of pairRows) {
        const item = document.createElement('div');
        item.className = 'bond-affinity-row';
        item.innerHTML = `<div class="bond-affinity-top"><span class="bond-pair-names">${pr.nameA} &amp; ${pr.nameB}</span><span class="bond-tier-tag" style="color:${pr.tier.color};border-color:${pr.tier.color}55;">${pr.tier.label} · ${pr.score}/100</span></div><div class="bond-bar-track"><div class="bond-bar-fill" style="width:${pr.score}%;background:${pr.tier.color};"></div></div>`;
        bondGrid.appendChild(item);
      }
      drawerBody.appendChild(bondGrid);
    }
  } else if (tab === 'quests') {
    const maxCh = getMaxChapterReached(save);
    drawerTitle.textContent = `Nhật Ký 29 Chương (Cao nhất: Ch.${maxCh})`;

    const doneVq = save.sideStats?.villagerQuestsDone || [];
    const availVq = VILLAGER_QUESTS.filter((q) => (save.unlockAllRegions || maxCh >= q.unlockChapter) && !doneVq.includes(q.id)).length;
    const bountyBanner = document.createElement('div');
    bountyBanner.className = 'card-row';
    bountyBanner.innerHTML = `<div><h3>Bảng Truy Nã &amp; Ủy Thác Dân Làng</h3><p>Ủy thác mới: <strong>${availVq}</strong> · Đã săn: <strong>${save.sideStats?.bountyKills || 0}</strong> lệnh truy nã · Tăng Bạc, Danh Vọng &amp; Trang Bị</p></div>`;
    const bountyBtn = document.createElement('button');
    bountyBtn.type = 'button';
    bountyBtn.className = 'jump-btn cinematic';
    bountyBtn.textContent = 'Mở Bảng';
    bountyBtn.addEventListener('click', () => openDrawer('bounties'));
    bountyBanner.appendChild(bountyBtn);
    drawerBody.appendChild(bountyBanner);

    const chBar = document.createElement('div');
    chBar.className = 'card-row';
    chBar.innerHTML = '<div><h3>Chọn Chương</h3><p>Chơi lại hồi cũ không làm mất tiến độ mở vùng cao nhất</p></div>';
    const sel = document.createElement('select');
    sel.style.cssText = 'background:#241c13;color:#f8efd8;border:1px solid #d4a853;border-radius:8px;padding:6px 8px;font-weight:700;max-width:170px;';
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
    for (let i = chInfo.startIndex; i < chInfo.startIndex + chInfo.count; i++) {
      const ep = ALL_EPISODES[i];
      const done = i < Math.max(save.epIndex, save.maxEpIndex || 0);
      const now = i === save.epIndex;
      const isCine = CINEMATIC_EP_IDS.has(ep.id) || ep.kind === 'boss' || ep.episode === 1;
      const hasChoice = Boolean(getChoicesForEpisode(ep.id));
      const row = document.createElement('div');
      row.className = 'card-row';
      row.innerHTML = `
        <div>
          <h3>Ch.${ep.chapter} · Hồi ${ep.episode} · ${ep.title}${hasChoice ? ' [Rẽ nhánh]' : ''}</h3>
          <p>${ep.location} — ${ep.objective}</p>
        </div>
      `;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `jump-btn${isCine || now ? ' cinematic' : ''}`;
      btn.textContent = now ? 'Đang mở' : isCine ? 'Diễn cảnh' : (done ? 'Chơi lại' : 'Mở hồi');
      btn.addEventListener('click', () => {
        closeDrawer();
        jumpToEpisode(i);
      });
      row.appendChild(btn);
      drawerBody.appendChild(row);
    }
  } else if (tab === 'bag') {
    const prog = computeHeroProgression(save);
    drawerTitle.textContent = `Thợ Bảy · Trang Bị 6 Ô (${save.ownedGear.length}/${ALL_GEAR.length})`;

    const sum = document.createElement('div');
    sum.className = 'card-row';
    sum.innerHTML = `<div><h3>Cộng dồn Trang Bị & Lò Rèn (+${save.forgeLv})</h3><p>+${prog.bonusHp} HP · +${prog.bonusAtk} Công · +${prog.bonusDef} Thủ · +${Math.round(prog.bonusCrit * 100)}% Bạo · Bạc: ${save.silver}</p></div>`;
    const forgeCost = 25 + save.forgeLv * 20;
    const forgeBtn = document.createElement('button');
    forgeBtn.type = 'button';
    forgeBtn.className = 'jump-btn cinematic';
    forgeBtn.textContent = `Rèn (${forgeCost}B)`;
    forgeBtn.addEventListener('click', () => {
      if (save.silver < forgeCost) { showToast(`Cần ${forgeCost} Bạc để cường hóa.`); return; }
      save.silver -= forgeCost;
      save.forgeLv += 1;
      writeSave(save);
      syncHud();
      showToast(`Cường hóa thành công lên +${save.forgeLv}!`);
      openDrawer('bag');
    });
    const bulkBtn = document.createElement('button');
    bulkBtn.type = 'button';
    bulkBtn.className = 'jump-btn';
    bulkBtn.textContent = 'Phân giải đồ thừa';
    bulkBtn.addEventListener('click', () => {
      const res = sellUnusedCommonGear(save);
      if (res.ok) { writeSave(save); syncHud(); }
      showToast(res.msg);
      openDrawer('bag');
    });
    const topBtns = document.createElement('div');
    topBtns.style.display = 'flex';
    topBtns.style.flexDirection = 'column';
    topBtns.style.gap = '6px';
    topBtns.append(forgeBtn, bulkBtn);
    sum.appendChild(topBtns);
    drawerBody.appendChild(sum);

    const grid = document.createElement('div');
    grid.className = 'equip-grid-6';
    for (const sl of EQUIP_SLOTS) {
      const eq = GEAR_BY_ID[save.equipped[sl.key]];
      const card = document.createElement('div');
      card.className = 'equip-slot-card';
      card.style.cursor = 'pointer';
      if (bagSlotFilter === sl.key) card.style.borderColor = '#fde68a';
      const stTxt = eq?.stats
        ? Object.entries(eq.stats).slice(0, 2).map(([k, v]) => `${STAT_LABELS[k] || k}+${v < 1 ? Math.round(v * 100) + '%' : v}`).join(' · ')
        : 'Chưa trang bị';
      const eqEnh = eq ? getGearEnhanceLevel(save, eq.id) : 0; card.innerHTML = `<small>${sl.label}</small><strong>${eq ? `${eq.name}${eqEnh > 0 ? ` +${eqEnh}` : ''}` : '— Trống —'}</strong><span>${stTxt}</span>`;
      card.addEventListener('click', () => { bagSlotFilter = sl.key; openDrawer('bag'); });
      grid.appendChild(card);
    }
    drawerBody.appendChild(grid);

    // Full slot list (all 26 items per slot, sorted: equipped → owned → price ascending) + live stat diff
    const currentEq = GEAR_BY_ID[save.equipped[bagSlotFilter]] || null;
    const slotItems = ALL_GEAR
      .filter((g) => g.slot === bagSlotFilter)
      .sort((a, b) => {
        const ae = save.equipped[a.slot] === a.id ? 0 : save.ownedGear.includes(a.id) ? 1 : 2;
        const be = save.equipped[b.slot] === b.id ? 0 : save.ownedGear.includes(b.id) ? 1 : 2;
        if (ae !== be) return ae - be;
        return gearPrice(a) - gearPrice(b);
      });

    for (const item of slotItems) {
      const owned = save.ownedGear.includes(item.id);
      const isEq = save.equipped[item.slot] === item.id;
      const price = gearPrice(item);
      const diffHtml = formatGearStatComparison(item, currentEq);
      const enhLv = owned ? getGearEnhanceLevel(save, item.id) : 0;
      const enhCost = getGearEnhanceCost(item, enhLv);
      const sellVal = getGearSellValue(item, enhLv);
      const row = document.createElement('div');
      row.className = 'card-row';
      row.innerHTML = `<div><h3>${item.name}${enhLv > 0 ? ` <span style="color:#fbbf24">+${enhLv}</span>` : ''}</h3><p>${diffHtml}${enhLv > 0 ? ` · <strong>Cường hóa +${enhLv * 14}%</strong>` : ''}</p></div>`;
      const btnCol = document.createElement('div');
      btnCol.style.display = 'flex';
      btnCol.style.flexDirection = 'column';
      btnCol.style.gap = '5px';

      const b = document.createElement('button');
      b.type = 'button';
      b.className = `jump-btn${isEq ? ' cinematic' : ''}`;
      b.textContent = isEq ? 'Đang mặc' : owned ? 'Trang bị' : `Mua (${price}B)`;
      b.disabled = isEq;
      b.addEventListener('click', () => {
        if (!owned) {
          if (save.silver < price) { showToast(`Cần ${price} Bạc để mua ${item.name}.`); return; }
          save.silver -= price;
          save.ownedGear.push(item.id);
        }
        save.equipped[item.slot] = item.id;
        writeSave(save);
        syncHud();
        showToast(`Đã trang bị ${item.name}!`);
        openDrawer('bag');
      });
      btnCol.appendChild(b);

      if (owned) {
        const enhBtn = document.createElement('button');
        enhBtn.type = 'button';
        enhBtn.className = 'jump-btn';
        enhBtn.textContent = enhLv >= GEAR_MAX_ENHANCE ? 'Tối đa (+10)' : `Cường hóa (${enhCost}B)`;
        enhBtn.disabled = enhLv >= GEAR_MAX_ENHANCE;
        enhBtn.addEventListener('click', () => {
          const res = enhanceGearItem(save, item.id);
          if (res.ok) { writeSave(save); syncHud(); }
          showToast(res.msg);
          openDrawer('bag');
        });
        btnCol.appendChild(enhBtn);

        if (!isEq) {
          const sellBtn = document.createElement('button');
          sellBtn.type = 'button';
          sellBtn.className = 'jump-btn';
          sellBtn.textContent = `Bán (+${sellVal}B)`;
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
    drawerTitle.textContent = 'Quán Chủ · Sới Bầu Cua Dân Gian';
    const top = document.createElement('div');
    top.className = 'card-row';
    top.innerHTML = `<div><h3>Bạc hiện có: ${save.silver} Bạc · Thắng: ${save.sideStats.bauCuaWins} ván</h3><p>Chọn 1 linh vật, đặt mức cược và lắc 3 viên xúc xắc (trúng 1/2/3 mặt ăn x2/x3/x4).</p></div>`;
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
      btn.innerHTML = `<strong style="color:${f.color}">${f.name}</strong><span>Hệ ${f.tag}</span>`;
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
      sb.textContent = `Cược ${st} Bạc`;
      sb.addEventListener('click', () => { bauCuaStake = st; openDrawer('baucua'); });
      stakeRow.appendChild(sb);
    }
    drawerBody.appendChild(stakeRow);

    const rollBtn = document.createElement('button');
    rollBtn.type = 'button';
    rollBtn.className = 'dlg-btn primary';
    rollBtn.style.width = '100%';
    rollBtn.textContent = `Lắc Bầu Cua (${bauCuaStake} Bạc)`;
    rollBtn.addEventListener('click', () => {
      if (save.silver < bauCuaStake) { showToast(`Cần ${bauCuaStake} Bạc để đặt cược.`); return; }
      save.silver -= bauCuaStake;
      const res = rollBauCua(bauCuaFace, bauCuaStake);
      if (res.payout > 0) {
        save.silver += res.payout;
        save.sideStats.bauCuaWins = (save.sideStats.bauCuaWins || 0) + 1;
        showToast(`Trúng ${res.hits} mặt! Nhận +${res.payout} Bạc.`);
      } else {
        showToast('Chưa trúng ván này — thử lại vận may!');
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
      tray.innerHTML = lastBauCuaResult.dice.map((d) => `<span class="dice-pill" style="border-color:${d.color};color:${d.color}">${d.name}</span>`).join('');
      const msg = document.createElement('p');
      msg.className = 'prep-tip';
      msg.innerHTML = lastBauCuaResult.hits > 0
        ? `Kết quả: <strong>Trúng ${lastBauCuaResult.hits} mặt</strong> — Thu về <strong>+${lastBauCuaResult.payout} Bạc</strong>.`
        : 'Kết quả: Không trùng linh vật đã đặt. Chúc bạn may mắn ván sau!';
      drawerBody.append(tray, msg);
    }
  } else if (tab === 'gacha') {
    const spins = save.sideStats.gachaSpins || 0;
    const toPity = 10 - (spins % 10);
    drawerTitle.textContent = 'Chú Tễu · Vòng Quay Rối Nước';

    const head = document.createElement('div');
    head.className = 'card-row';
    head.innerHTML = `<div><h3>Bạc: ${save.silver} Bạc · Bảo hiểm còn ${toPity} lượt</h3><p>Quay nhận đồng hành hiếm trong 61 võ hiệp, trang bị 6 ô hoặc ngân lượng. Mỗi 10 lượt chắc chắn ra đồng hành mới!</p></div>`;
    drawerBody.appendChild(head);

    const actions = document.createElement('div');
    actions.className = 'subtab-bar';
    const b1 = document.createElement('button');
    b1.type = 'button';
    b1.className = 'dlg-btn primary';
    b1.style.flex = '1';
    b1.textContent = 'Quay 1 Lần (30 Bạc)';
    b1.addEventListener('click', () => {
      if (save.silver < 30) { showToast('Cần 30 Bạc để quay 1 lần.'); return; }
      save.silver -= 30;
      const out = spinGacha(save, 1);
      save.sideStats.gachaSpins = out.totalSpins;
      let bonusS = 0; let bonusX = 0;
      out.results.forEach((r) => { bonusS += r.silver || 0; bonusX += r.xp || 0; });
      if (bonusS || bonusX) grantRewards(bonusS, bonusX, null);
      save.activeFollowers = ['kha_van', ...save.battleSquad].slice(0, 5);
      lastGachaResults = out.results;
      writeSave(save);
      syncFollowers();
      syncHud();
      openDrawer('gacha');
    });
    const b5 = document.createElement('button');
    b5.type = 'button';
    b5.className = 'dlg-btn danger';
    b5.style.flex = '1';
    b5.textContent = 'Quay 5 Lần (135 Bạc)';
    b5.addEventListener('click', () => {
      if (save.silver < 135) { showToast('Cần 135 Bạc để quay 5 lần.'); return; }
      save.silver -= 135;
      const out = spinGacha(save, 5);
      save.sideStats.gachaSpins = out.totalSpins;
      let bonusS = 0; let bonusX = 0;
      out.results.forEach((r) => { bonusS += r.silver || 0; bonusX += r.xp || 0; });
      if (bonusS || bonusX) grantRewards(bonusS, bonusX, null);
      save.activeFollowers = ['kha_van', ...save.battleSquad].slice(0, 5);
      lastGachaResults = out.results;
      writeSave(save);
      syncFollowers();
      syncHud();
      openDrawer('gacha');
    });
    actions.append(b1, b5);
    drawerBody.appendChild(actions);

    for (const r of lastGachaResults) {
      const row = document.createElement('div');
      row.className = 'card-row';
      if (r.rare) row.style.borderColor = '#fbbf24';
      const thumb = r.portrait ? `<img src="${r.portrait}" alt="${r.title}" style="width:42px;height:42px;border-radius:8px;object-fit:cover;object-position:center top;border:1px solid rgba(250,204,21,0.65);flex-shrink:0;" />` : '';
      row.innerHTML = `<div style="display:flex;align-items:center;gap:10px;">${thumb}<div><h3>${r.title}</h3><p>${r.sub}</p></div></div><span class="choice-tag">${r.rare ? 'HIẾM' : 'QUÀ'}</span>`;
      drawerBody.appendChild(row);
    }
  } else if (tab === 'fishing') {
    drawerTitle.textContent = 'Lão Ngư Bàu Rách · Câu Cá Sông Hồng';
    const caught = save.sideStats.fishCaught || [];
    const head = document.createElement('div');
    head.className = 'card-row';
    head.innerHTML = `<div><h3>Sổ Cá Sông Hồng: ${caught.length}/${FISH_TABLE.length} loài</h3><p>Thả cần bắt đặc sản Sông Hồng đổi Bạc & Kinh nghiệm. Mồi thơm tăng mạnh tỉ lệ câu Rùa Vàng & Cổ Vật.</p></div>`;
    drawerBody.appendChild(head);

    const bar = document.createElement('div');
    bar.className = 'subtab-bar';
    const bNorm = document.createElement('button');
    bNorm.type = 'button';
    bNorm.className = 'dlg-btn primary';
    bNorm.style.flex = '1';
    bNorm.textContent = 'Thả Cần (Mồi Thường · Miễn phí)';
    bNorm.addEventListener('click', () => {
      const fish = castFishingLine('normal');
      if (!save.sideStats.fishCaught.includes(fish.id)) save.sideStats.fishCaught.push(fish.id);
      lastFishCatch = fish;
      grantRewards(fish.silver, fish.xp, `Câu được ${fish.name}`);
      openDrawer('fishing');
    });
    const bPrem = document.createElement('button');
    bPrem.type = 'button';
    bPrem.className = 'dlg-btn danger';
    bPrem.style.flex = '1';
    bPrem.textContent = 'Mồi Thơm (15 Bạc)';
    bPrem.addEventListener('click', () => {
      if (save.silver < 15) { showToast('Cần 15 Bạc mua mồi thơm.'); return; }
      save.silver -= 15;
      const fish = castFishingLine('premium');
      if (!save.sideStats.fishCaught.includes(fish.id)) save.sideStats.fishCaught.push(fish.id);
      lastFishCatch = fish;
      grantRewards(fish.silver, fish.xp, `Câu được ${fish.name} [${fish.rarity}]`);
      openDrawer('fishing');
    });
    bar.append(bNorm, bPrem);
    drawerBody.appendChild(bar);

    if (lastFishCatch) {
      const box = document.createElement('p');
      box.className = 'prep-tip';
      box.innerHTML = `Vừa kéo lên: <strong>${lastFishCatch.name}</strong> (${lastFishCatch.rarity}) — Bán được <strong>+${lastFishCatch.silver} Bạc</strong> & <strong>+${lastFishCatch.xp} Kinh nghiệm</strong>.`;
      drawerBody.appendChild(box);
    }

    for (const f of FISH_TABLE) {
      const has = caught.includes(f.id);
      const row = document.createElement('div');
      row.className = 'card-row';
      row.innerHTML = `<div><h3>${has ? f.name : '??? (Chưa câu được)'}</h3><p>Độ hiếm: ${f.rarity} · Giá bán: ${f.silver} Bạc</p></div><span class="choice-tag">${has ? 'ĐÃ CÓ' : 'CHƯA'}</span>`;
      drawerBody.appendChild(row);
    }
  } else if (tab === 'maze') {
    drawerTitle.textContent = `Mê Cung Mật Khố · Tầng ${mazeState.floor}/${MAZE_MAX_FLOOR}`;
    const info = document.createElement('div');
    info.className = 'card-row';
    info.innerHTML = `<div><h3>Tầng hiện tại: ${mazeState.floor}/${MAZE_MAX_FLOOR} · Phá đảo: ${save.sideStats.mazeClears || 0} lần</h3><p>${mazeState.lastLog} (Phá đảo tầng 5 chắc chắn rơi 1 trang bị mới!)</p></div>`;
    drawerBody.appendChild(info);

    const paths = document.createElement('div');
    paths.className = 'subtab-bar';
    for (const dir of ['Lối Trái', 'Lối Giữa', 'Lối Phải']) {
      const pb = document.createElement('button');
      pb.type = 'button';
      pb.className = 'dlg-btn primary';
      pb.style.flex = '1';
      pb.textContent = dir;
      pb.addEventListener('click', () => {
        const curFloor = mazeState.floor;
        const ev = resolveMazeStep(curFloor, save.level);
        if (ev.kind === 'ambush' || ev.kind === 'boss') {
          closeDrawer();
          openBattlePrep({
            id: `MAZE_F${curFloor}`,
            title: ev.title,
            isMazeBattle: true,
            mazeFloor: curFloor,
            silver: ev.silver,
            xp: ev.xp,
            battlePack: { title: ev.title, enemies: ev.enemies },
          });
        } else {
          grantRewards(ev.silver, ev.xp, ev.title);
          mazeState = {
            floor: Math.min(MAZE_MAX_FLOOR, curFloor + 1),
            lastLog: `${dir}: ${ev.desc}`,
          };
          openDrawer('maze');
        }
      });
      paths.appendChild(pb);
    }
    drawerBody.appendChild(paths);

    const resetRow = document.createElement('button');
    resetRow.type = 'button';
    resetRow.className = 'dlg-btn subtle';
    resetRow.style.width = '100%';
    resetRow.textContent = 'Đặt lại về Tầng 1';
    resetRow.addEventListener('click', () => {
      mazeState = { floor: 1, lastLog: 'Đã quay lại cửa vào Mật Khố Tầng 1.' };
      openDrawer('maze');
    });
    drawerBody.appendChild(resetRow);
  } else if (tab === 'weekly_boss') {
    drawerTitle.textContent = 'Đài Khiêu Chiến Boss Tuần';
    const maxCh = getMaxChapterReached(save);
    const unlockedCount = WEEKLY_BOSSES.filter((b) => save.unlockAllRegions || maxCh >= (b.unlockChapter || 1)).length;
    const head = document.createElement('div');
    head.className = 'card-row';
    head.innerHTML = `<div><h3>Đã khai mở: ${unlockedCount}/${WEEKLY_BOSSES.length} · Đã hạ: ${save.sideStats.bossKills.length}/${WEEKLY_BOSSES.length}</h3><p>Mỗi Trùm Tuần chỉ lộ diện sau khi bạn chạm trán trong chính truyện (3 Phase: 2 Mini Boss + Boss Trùm Cuối). Thưởng lớn và 65% rơi trang bị hiếm.</p></div>`;
    drawerBody.appendChild(head);

    WEEKLY_BOSSES.forEach((boss, idx) => {
      const reqCh = boss.unlockChapter || 1;
      const unlocked = Boolean(save.unlockAllRegions) || maxCh >= reqCh;
      const slain = unlocked && save.sideStats.bossKills.includes(boss.id);
      const row = document.createElement('div');
      row.className = 'card-row';
      if (!unlocked) {
        row.innerHTML = `<div><h3>Ải Thử Thách Bậc ${idx + 1} · Chưa Khai Mở</h3><p>Hoàn thành <strong>Chương ${reqCh}</strong> chính truyện để mở khóa đối thủ bí ẩn này (tránh lộ cốt truyện).</p></div>`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'jump-btn';
        btn.textContent = `Mở ở Ch.${reqCh}`;
        btn.disabled = true;
        row.appendChild(btn);
      } else {
        const bossLv = storyEnemyLevel(reqCh, 15, true, true);
        row.innerHTML = `<div><h3>${boss.name} · Cấp ${bossLv}${slain ? ' [Đã hạ]' : ''}</h3><p>${boss.tier} · Địch Cấp ${bossLv}–${Math.min(30, bossLv + 1)} · Thưởng: +${boss.silver} Bạc, +${boss.xp} KN<br/>${boss.desc}</p></div>`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'jump-btn cinematic';
        btn.textContent = 'Khiêu chiến';
        btn.addEventListener('click', () => {
          closeDrawer();
          openBattlePrep(buildWeeklyBossPack(boss, save.level));
        });
        row.appendChild(btn);
      }
      drawerBody.appendChild(row);
    });
  } else if (tab === 'bounties') {
    drawerTitle.textContent = 'Bảng Truy Nã & Ủy Thác Dân Làng';
    const maxCh = getMaxChapterReached(save);
    const doneVq = Array.isArray(save.sideStats.villagerQuestsDone) ? save.sideStats.villagerQuestsDone : [];
    const clearedBounties = Array.isArray(save.sideStats.bountyCleared) ? save.sideStats.bountyCleared : [];

    const head = document.createElement('div');
    head.className = 'card-row';
    head.innerHTML = `<div><h3>Ủy thác dân làng: ${doneVq.length}/${VILLAGER_QUESTS.length} · Lệnh truy nã đã hạ: ${save.sideStats.bountyKills || 0}</h3><p>Nhận lệnh để <strong>dàn cảnh trực tiếp trên bản đồ</strong>, di chuyển tới điểm phục kích, kích hoạt hoạt cảnh đụng độ và dẹp loạn! Tăng Danh Vọng (${karmaTitle(save.karma || 0)}), Bạc, Trang Bị &amp; Mảnh.</p></div>`;
    drawerBody.appendChild(head);

    if (activeSideMission) {
      const actRow = document.createElement('div');
      actRow.className = 'card-row';
      actRow.style.cssText = 'background:rgba(244,201,107,0.14);border-color:rgba(244,201,107,0.55);';
      actRow.innerHTML = `<div><h3>Đang thực hiện: ${activeSideMission.title}</h3><p>${activeSideMission.objective}</p></div>`;
      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'jump-btn';
      cancelBtn.textContent = 'Về chính truyện';
      cancelBtn.addEventListener('click', () => {
        closeDrawer();
        exitSideMissionToStory('Đã tạm rời nhiệm vụ phụ, quay về cốt truyện chính.');
      });
      actRow.appendChild(cancelBtn);
      drawerBody.appendChild(actRow);
    }

    const vqHdr = document.createElement('div');
    vqHdr.className = 'card-row';
    vqHdr.style.cssText = 'background:rgba(212,168,83,0.12);border-color:rgba(212,168,83,0.35);';
    vqHdr.innerHTML = '<div><h3>Ủy Thác Phụ Từ Dân Làng (Nhiệm Vụ 1 Lần · Có Hội Thoại)</h3><p>Nhận lời nhờ vả của dân bản địa — tăng Danh Vọng và Hữu Hảo đồng đội.</p></div>';
    drawerBody.appendChild(vqHdr);

    VILLAGER_QUESTS.forEach((vq) => {
      const unlocked = Boolean(save.unlockAllRegions) || maxCh >= (vq.unlockChapter || 1);
      const isDone = doneVq.includes(vq.id);
      const row = document.createElement('div');
      row.className = 'card-row';
      if (!unlocked) {
        row.innerHTML = `<div><h3>Ủy Thác Dân Làng · Chưa Khai Mở</h3><p>Hoàn thành tới <strong>Chương ${vq.unlockChapter}</strong> để mở khóa ủy thác tại vùng đất mới.</p></div>`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'jump-btn';
        btn.textContent = `Mở Ch.${vq.unlockChapter}`;
        btn.disabled = true;
        row.appendChild(btn);
      } else {
        const enemyLv = storyEnemyLevel(vq.chapter, 8, false, false);
        row.innerHTML = `<div><h3>${vq.title}${isDone ? ' [Đã xong]' : ''}</h3><p><strong>${vq.giver}</strong> (${vq.location}) · Địch Cấp ${enemyLv}<br/>${vq.desc}<br/>Thưởng: +${vq.silver} Bạc, +${vq.xp} KN, +${vq.karma} Danh vọng${vq.shards ? `, +${vq.shards} Mảnh` : ''}${vq.gearChance >= 1 ? ', +1 Trang bị' : ''}</p></div>`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = isDone ? 'jump-btn' : 'jump-btn cinematic';
        btn.textContent = isDone ? 'Đã xong' : 'Nhận việc';
        btn.disabled = isDone;
        if (!isDone) {
          btn.addEventListener('click', () => {
            closeDrawer();
            activeSideMission = buildVillagerQuestEpisode(vq);
            overworld.syncEpisode(activeSideMission, { reposition: true, snapCamera: true, forceBanner: true });
            syncFollowers();
            syncHud();
            showToast(`Đã nhận ủy thác của ${vq.giver}! Tiến tới điểm phục kích trên bản đồ.`);
          });
        }
        row.appendChild(btn);
      }
      drawerBody.appendChild(row);
    });

    const bHdr = document.createElement('div');
    bHdr.className = 'card-row';
    bHdr.style.cssText = 'background:rgba(239,68,68,0.12);border-color:rgba(239,68,68,0.35);';
    bHdr.innerHTML = '<div><h3>Bảng Truy Nã Giang Hồ (Lặp Lại Được)</h3><p>Trừ gian diệt bạo quanh các vùng đất đã qua — đánh lặp lại tự do để cày Bạc, Trang Bị &amp; Mảnh.</p></div>';
    drawerBody.appendChild(bHdr);

    BOUNTY_CONTRACTS.forEach((b) => {
      const unlocked = Boolean(save.unlockAllRegions) || maxCh >= (b.unlockChapter || 1);
      const cleared = clearedBounties.includes(b.id);
      const row = document.createElement('div');
      row.className = 'card-row';
      if (!unlocked) {
        row.innerHTML = `<div><h3>Lệnh Truy Nã · Chưa Khai Mở</h3><p>Hoàn thành tới <strong>Chương ${b.unlockChapter}</strong> để nhận lệnh truy nã khu vực này.</p></div>`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'jump-btn';
        btn.textContent = `Mở Ch.${b.unlockChapter}`;
        btn.disabled = true;
        row.appendChild(btn);
      } else {
        const enemyLv = storyEnemyLevel(b.chapter, 10, false, false);
        row.innerHTML = `<div><h3>${b.title} · Cấp ${enemyLv}${cleared ? ' [Đã săn]' : ''}</h3><p>${b.tier} · Người đăng: ${b.poster}<br/>${b.desc}<br/>Thưởng: +${b.silver} Bạc, +${b.xp} KN, +${b.karma} Danh vọng${b.shards ? `, +${b.shards} Mảnh` : ''} (${Math.round(b.gearChance * 100)}% rơi đồ)</p></div>`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'jump-btn cinematic';
        btn.textContent = 'Nhận truy nã';
        btn.addEventListener('click', () => {
          closeDrawer();
          activeSideMission = buildBountyEpisode(b);
          overworld.syncEpisode(activeSideMission, { reposition: true, snapCamera: true, forceBanner: true });
          syncFollowers();
          syncHud();
          showToast(`Đã nhận Lệnh Truy Nã! Di chuyển tới điểm phục kích trên bản đồ.`);
        });
        row.appendChild(btn);
      }
      drawerBody.appendChild(row);
    });
  } else if (tab === 'codex') {
    drawerTitle.textContent = 'Sổ Án & Đồ Giám Giang Hồ';
    const maxEp = Math.max(save.epIndex || 0, save.maxEpIndex || 0);
    const stat = document.createElement('div');
    stat.className = 'card-row';
    stat.innerHTML = `<div><h3>Tổng Quan Hành Trình</h3><p>Tiến độ cao nhất: <strong>${maxEp}/${ALL_EPISODES.length} hồi (Ch.${getMaxChapterReached(save)})</strong> · Đồng hành: <strong>${save.recruited.length}/${COMPANIONS.length + 1}</strong><br/>Trang bị: <strong>${save.ownedGear.length}/${ALL_GEAR.length}</strong> · Sổ Cá: <strong>${save.sideStats.fishCaught.length}/${FISH_TABLE.length}</strong> · Đạo Nghiệp: <strong>${save.karma} (${karmaTitle(save.karma)})</strong></p></div>`;
    drawerBody.appendChild(stat);

    for (const ach of ACHIEVEMENTS) {
      const done = ach.check(save);
      const claimed = save.sideStats.claimedAch.includes(ach.id);
      const row = document.createElement('div');
      row.className = 'card-row';
      row.innerHTML = `<div><h3>${ach.name}</h3><p>${ach.desc} · Thưởng: +${ach.silver} Bạc, +${ach.xp} KN</p></div>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `jump-btn${done && !claimed ? ' cinematic' : ''}`;
      btn.textContent = claimed ? 'Đã nhận' : done ? 'Nhận thưởng' : 'Chưa đạt';
      btn.disabled = !done || claimed;
      btn.addEventListener('click', () => {
        save.sideStats.claimedAch.push(ach.id);
        grantRewards(ach.silver, ach.xp, `Thành tựu: ${ach.name}`);
        openDrawer('codex');
      });
      row.appendChild(btn);
      drawerBody.appendChild(row);
    }
  } else if (tab === 'tavern') {
    drawerTitle.textContent = 'Quán Trà · Chiêu Mộ 61 Đồng Hành';
    const cost = 35;
    const head = document.createElement('div');
    head.className = 'card-row';
    head.innerHTML = `<div><h3>Chiêu Mộ Võ Hiệp (${save.recruited.length}/${COMPANIONS.length + 1})</h3><p>Bạc hiện có: ${save.silver} Bạc · Nhận đồng hành mới vào đội hình 6 người.</p></div>`;
    const drawBtn = document.createElement('button');
    drawBtn.type = 'button';
    drawBtn.className = 'jump-btn cinematic';
    drawBtn.textContent = `Chiêu mộ (${cost} Bạc)`;
    drawBtn.addEventListener('click', () => {
      if (save.silver < cost) { showToast(`Cần ${cost} Bạc để chiêu mộ.`); return; }
      const pool = COMPANIONS.filter((c) => !save.recruited.includes(c.id));
      if (!pool.length) { showToast('Đã chiêu mộ đủ toàn bộ đồng hành!'); return; }
      const pick = pool[Math.floor(Math.random() * pool.length)];
      save.silver -= cost;
      save.recruited.push(pick.id);
      if (save.battleSquad.length < 4) save.battleSquad.push(pick.id);
      save.activeFollowers = ['kha_van', ...save.battleSquad].slice(0, 5);
      writeSave(save);
      syncFollowers();
      syncHud();
      showToast(`Chiêu mộ thành công: ${pick.name} (${pick.sect})!`);
      openDrawer('tavern');
    });
    head.appendChild(drawBtn);
    drawerBody.appendChild(head);

    const restRow = document.createElement('div');
    restRow.className = 'card-row';
    restRow.innerHTML = '<div><h3>Uống trà nghỉ ngơi</h3><p>Nhận 15 Bạc & 20 Kinh nghiệm từ Quán chủ Rồng Lửa.</p></div>';
    const restBtn = document.createElement('button');
    restBtn.type = 'button';
    restBtn.className = 'jump-btn';
    restBtn.textContent = 'Nghỉ ngơi';
    restBtn.addEventListener('click', () => {
      grantRewards(15, 20, 'Nghỉ ngơi Quán Trà');
      openDrawer('tavern');
    });
    restRow.appendChild(restBtn);
    drawerBody.appendChild(restRow);
  } else if (tab === 'dungeons') {
    openDrawer('maze');
  } else if (tab === 'portal') {
    drawerTitle.textContent = 'Cổng Dịch Chuyển · 7 Vùng Giang Hồ';
    for (const r of PORTAL_REGIONS) {
      const locked = r.id !== 'story' && !isRegionUnlocked(r.id);
      const reqCh = REGION_UNLOCK_CHAPTER[r.id] || 1;
      const row = document.createElement('div');
      row.className = 'card-row';
      row.innerHTML = `<div><h3>${r.name}</h3><p>${locked ? `Đang bị sương mù che phủ — mở khi tới Chương ${reqCh}` : r.sub}</p></div>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `jump-btn${!locked && r.id === 'story' ? ' cinematic' : ''}`;
      btn.textContent = locked ? `Mở Ch.${reqCh}` : r.id === 'story' ? 'Về hồi chính' : 'Dịch chuyển';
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
    drawerTitle.textContent = 'Hệ Thống · Sương Mù & Bản Lưu';
    const ch23Dec = save.decisions?.D23H18;
    const branchTxt = ch23Dec === 'home' ? 'Nhánh Trở Về (Hiện Đại)' : ch23Dec === 'stay' ? 'Nhánh Ở Lại (Đại Việt)' : 'Chưa tới Chương 23';
    const maxCh = getMaxChapterReached(save);
    const unlockedCount = Object.keys(REGION_UNLOCK_CHAPTER).filter((rid) => isRegionUnlocked(rid)).length;

    const info = document.createElement('div');
    info.className = 'card-row';
    info.innerHTML = `<div><h3>DAIVIETGAME · v${APP_VERSION}</h3><p>Tiến độ cao nhất: <strong>Chương ${maxCh}</strong> · Đã khai mở: <strong>${unlockedCount}/7 vùng</strong><br/>Đạo Nghiệp: <strong>${save.karma} (${karmaTitle(save.karma)})</strong> · Ngã rẽ Ch.23: <strong>${branchTxt}</strong></p></div>`;
    drawerBody.appendChild(info);

    // Fog-of-War Free Roam toggle
    const fogRow = document.createElement('div');
    fogRow.className = 'card-row';
    fogRow.innerHTML = `<div><h3>Chế độ Tự Do (Xóa sương mù toàn bản đồ)</h3><p>${save.unlockAllRegions ? 'Đang BẬT — mở toàn bộ 7 vùng để kiểm tra nhanh.' : 'Đang TẮT — mở dần 7 vùng theo tiến trình Chương 1 → 23.'}</p></div>`;
    const fogBtn = document.createElement('button');
    fogBtn.type = 'button';
    fogBtn.className = `jump-btn${save.unlockAllRegions ? ' cinematic' : ''}`;
    fogBtn.textContent = save.unlockAllRegions ? 'Đang Bật' : 'Đang Tắt';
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
      showToast(save.unlockAllRegions ? 'Đã bật Chế độ Tự Do — mở toàn bộ 7 vùng!' : 'Đã bật lại Sương mù mở khóa theo tiến trình cốt truyện.');
      openDrawer('save');
    });
    fogRow.appendChild(fogBtn);
    drawerBody.appendChild(fogRow);

    // Save Code Export / Import
    const codeBox = document.createElement('div');
    codeBox.className = 'card-row';
    codeBox.style.flexDirection = 'column';
    codeBox.style.alignItems = 'stretch';
    codeBox.innerHTML = '<h3>Sao Lưu & Khôi Phục Bản Lưu (PC ↔ Điện thoại)</h3><p>Sao chép mã lưu để cất giữ hoặc dán mã lưu từ máy khác vào ô dưới rồi bấm Khôi phục.</p>';
    const ta = document.createElement('textarea');
    ta.className = 'save-code-box';
    ta.placeholder = 'Dán mã lưu bắt đầu bằng DVG2:... vào đây';
    ta.value = encodeSaveCode(save);
    const codeBtns = document.createElement('div');
    codeBtns.className = 'subtab-bar';
    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'dlg-btn primary';
    copyBtn.style.flex = '1';
    copyBtn.textContent = 'Sao chép mã lưu';
    copyBtn.addEventListener('click', async () => {
      const code = encodeSaveCode(save);
      ta.value = code;
      ta.select();
      try {
        await navigator.clipboard.writeText(code);
        showToast('Đã sao chép mã bản lưu vào bộ nhớ tạm!');
      } catch {
        showToast('Đã tạo mã bản lưu trong ô — hãy chọn và sao chép thủ công.');
      }
    });
    const impBtn = document.createElement('button');
    impBtn.type = 'button';
    impBtn.className = 'dlg-btn subtle';
    impBtn.style.flex = '1';
    impBtn.textContent = 'Khôi phục mã';
    impBtn.addEventListener('click', () => {
      try {
        const restored = decodeSaveCode(ta.value);
        Object.assign(save, restored);
        writeSave(save);
        closeDrawer();
        overworld.syncEpisode(currentEpisode(), { reposition: true, snapCamera: true, forceBanner: true });
        syncFollowers();
        syncHud();
        showToast(`Khôi phục thành công! Cấp ${save.level} · Chương ${getMaxChapterReached(save)}.`);
      } catch (err) {
        showToast(`Lỗi mã bản lưu: ${err.message}`);
      }
    });
    const dlBtn = document.createElement('button');
    dlBtn.type = 'button';
    dlBtn.className = 'dlg-btn subtle';
    dlBtn.style.flex = '1';
    dlBtn.textContent = 'Tải file .json';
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
      showToast('Đã tải xuống file sao lưu .json!');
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
        const restored = parsed.code ? decodeSaveCode(parsed.code) : (parsed.save || parsed);
        if (!restored || typeof restored !== 'object') throw new Error('File không hợp lệ');
        Object.assign(save, restored);
        writeSave(save);
        closeDrawer();
        overworld.syncEpisode(currentEpisode(), { reposition: true, snapCamera: true, forceBanner: true });
        syncFollowers();
        syncHud();
        showToast(`Đã nhập file Save thành công! Cấp ${save.level} · Chương ${getMaxChapterReached(save)}.`);
      } catch (err) {
        showToast(`Lỗi đọc file Save: ${err.message}`);
      }
    });

    const upBtn = document.createElement('button');
    upBtn.type = 'button';
    upBtn.className = 'dlg-btn subtle';
    upBtn.style.flex = '1';
    upBtn.textContent = 'Nhập file .json';
    upBtn.addEventListener('click', () => fileInp.click());

    codeBtns.append(copyBtn, impBtn);
    const fileBtns = document.createElement('div');
    fileBtns.className = 'subtab-bar';
    fileBtns.style.marginTop = '6px';
    fileBtns.append(dlBtn, upBtn, fileInp);
    codeBox.append(ta, codeBtns, fileBtns);
    drawerBody.appendChild(codeBox);

    // Multi-Ending Viewer (StoryEndings.js)
    const endRow = document.createElement('div');
    endRow.className = 'card-row';
    const curEnd = resolveStoryEnding(save);
    const canViewEnd = maxCh >= 28 || save.unlockAllRegions || (Array.isArray(save.unlockedEndings) && save.unlockedEndings.length > 0);
    endRow.innerHTML = `<div><h3>Tổng Kết Đa Kết Cục (Chương 28)</h3><p>Hướng kết cục hiện tại: <strong>${curEnd.title}</strong> · Đã mở: ${(save.unlockedEndings || []).length}/4 kết cục.</p></div>`;
    const endBtn = document.createElement('button');
    endBtn.type = 'button';
    endBtn.className = `jump-btn${canViewEnd ? ' cinematic' : ''}`;
    endBtn.textContent = canViewEnd ? 'Xem Kết Cục' : 'Mở ở Ch.28';
    endBtn.disabled = !canViewEnd;
    endBtn.addEventListener('click', () => {
      closeDrawer();
      const ending = resolveStoryEnding(save);
      const endLines = [
        [ending.title, ending.subtitle],
        ...ending.lines.map(([sp, tx]) => [sp === 'Bạn' ? 'Trần Phong' : sp, String(tx || '')]),
      ];
      openDialogue(endLines, () => showToast(`Đã xem ${ending.title}`), 'Đóng Kết Cục', false, null);
    });
    endRow.appendChild(endBtn);
    drawerBody.appendChild(endRow);

    const worldBtn = document.createElement('button');
    worldBtn.type = 'button';
    worldBtn.className = 'dlg-btn primary';
    worldBtn.style.marginBottom = '8px';
    worldBtn.textContent = 'Ra Đại Bản Đồ Thế Giới Đại Việt';
    worldBtn.addEventListener('click', () => {
      closeDrawer();
      overworld.openWorldMap();
      syncHud();
    });

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'dlg-btn danger';
    resetBtn.textContent = 'Chơi lại từ Chương 1 · Hồi 1';
    resetBtn.addEventListener('click', () => {
      Object.assign(save, defaultSave());
      writeSave(save);
      closeDrawer();
      overworld.syncEpisode(currentEpisode(), { reposition: true, snapCamera: true, forceBanner: true });
      syncFollowers();
      syncHud();
    });
    drawerBody.append(worldBtn, resetBtn);
  }
}

document.querySelectorAll('.dock-btn').forEach((btn) => {
  btn.addEventListener('click', () => openDrawer(btn.dataset.tab));
});
el('btn-open-hero').addEventListener('click', () => openDrawer('party'));
el('drawer-close').addEventListener('click', closeDrawer);
drawerBackdrop.addEventListener('click', (e) => {
  if (e.target === drawerBackdrop) closeDrawer();
});

// === SERVICE WORKER WITH AUTO-RELOAD ===
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  let swReloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (swReloaded) return;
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

let lastT = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  if (!document.hidden) {
    if (!battleOverlay.hidden) {
      battle.update(dt);
      battle.render(now);
    } else {
      overworld.update(dt);
      overworld.render(now);
    }
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
