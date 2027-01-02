#!/usr/bin/env node
import {
  computeHeroProgression,
  computeSquadSynergies,
  resolveActiveBondCombo,
  AFFINITY_BOND_SCALING,
  ALL_GEAR,
  getGearEnhanceLevel,
  enhanceGearItem,
  sellGearItem,
  autoEquipBestGear,
  hasBetterGearInBag,
  resolveStoryEnding,
} from '../src/data/rpgSystems.js';
import { STORY_ENDINGS } from '../src/data/StoryEndings.js';
import { recommendBattleSquad, recommendFormationCells } from '../src/combat/TeamAdvisor.js';
import { TargetSelector } from '../src/combat/TargetSelector.js';
import { CombatEngine } from '../src/combat/CombatEngine.js';
import { ENEMY_ARCHETYPES } from '../src/data/EnemyArchetypes.js';
import { ENEMY_FACTIONS } from '../src/data/EnemyFactionsData.js';
import { CASEBOOK_CLUES, CASEBOOK_THREADS, getUnlockedCasebook } from '../src/data/CasebookData.js';
import { canStartNewGamePlus } from '../src/ui/CodexCasebookView.js';
/**
 * DAIVIETGAME — QA & Debug Assistant (Trợ Lý Kiểm Thử & Rà Lỗi Tự Động)
 * Runs 10 comprehensive audit suites across ALL 530 episodes, 21 maps, 87 speakers,
 * 61 companions, 5 Assistant Directors, Service Worker, UI/Emoji rules, and Live Simulation.
 *
 * Usage: node scripts/qa_debug_assistant.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { DAI_VIET_CAST, DAI_VIET_CAST_BY_NAME } from '../src/data/DaiVietCast.js';
import { findNPC } from '../src/data/NPCData.js';
import { AMBIENT_NPCS_BY_SCENE as AMBIENT_NPCS } from '../src/data/AmbientNpcData.js';
import { COMPANION_LORE_PART1 } from '../src/data/stories/CompanionLorePart1.js';
import { COMPANION_LORE_PART2 } from '../src/data/stories/CompanionLorePart2.js';
import { COMPANION_LORE_PART3 } from '../src/data/stories/CompanionLorePart3.js';
import { BattleEngine } from '../src/engine/BattleEngine.js';
import { runUiLayoutAndJitterAudit } from './qa_ui_layout_auditor.mjs';
import { runBalanceAndEconomyAudit } from './qa_balance_auditor.mjs';
import { runNarrativeContinuityAudit } from './qa_narrative_auditor.mjs';
import { CHAPTER_DIRECTORS, TRILOGY_CHIEF_DIRECTORS, runStudioDirectingPipeline } from '../src/engine/directors/StudioHierarchyDirector.js';
import { MAI_TUOC_PHONG_BANTER_100, TRIO_STORY_BANTER, STORY_COMPANIONS_BANTER } from '../src/data/MaiTuocPhongBanter100.js';
import { COMPANION_GIFTS, buildFollowerGreeting, giftCompanion, getCompanionMemoryOverview, buildCampfireDialogue, getSceneCampfire } from '../src/engine/directors/CompanionSoulDirector.js';
import { ALL_EPISODES, PROMOTED_COMBAT_EPISODE_IDS } from '../src/data/storyAdapter.js';
import { BATTLE_STORY_SCRIPTS } from '../src/data/BattleStoryScripts.js';
import { pickPartyBanter } from '../src/data/PartyBanterData.js';
import { buildArenaBattlePack, buildTowerBattlePack, buildElemTowerBattlePack, ELEMENTAL_TOWERS } from '../src/data/expandedActivities.js';
import { COMPANIONS } from '../src/data/CompanionsData.js';
import { DAI_VIET_CAST_BY_ID } from '../src/data/DaiVietCast.js';
import {
  REGION_UNLOCK_CHAPTER,
  STORY_RECRUITS_10,
  HERO_GACHA_RARITIES,
  GEAR_GACHA_RARITIES,
  FISH_TABLE,
  FISHING_DAILY_LIMIT,
  FISHING_PREMIUM_COST,
  MAZE_DAILY_RUNS,
  ESCORT_DAILY_LIMIT,
  ARENA_DAILY_REWARD_LIMIT,
  BOUNTY_DAILY_LIMIT,
  AFK_MAX_MINUTES,
  computeAfkChestStatus,
  claimAfkChest,
  DAILY_MISSIONS,
  DAILY_MILESTONES,
  recordDailyProgress,
  getDailyMissionSummary,
  claimDailyMission,
  claimDailyMilestone,
  SUBMAP_TREASURES,
} from '../src/data/sideActivities.js';
import { SCENES, SceneDirector } from '../src/engine/SceneDirector.js';
import {
  buildAutoEpisodeStage,
  resolveEpisodeSceneId,
  resolveHeroAppearance,
  ALL_CHIBI_KEYS,
} from '../src/engine/EpisodeMapDirector.js';
import { MAP_NAV_DATA, isWalkablePoint, findPath, findSceneRoute, findNextPortalToward } from '../src/engine/MapNavigation.js';
import { SCENE_ATMOSPHERE, renderAtmosphereGround, renderAtmosphereSky } from '../src/engine/MapAtmosphere.js';
import { CHAPTER_CUTSCENES } from '../src/data/ChapterCutscenesData.js';
import { SCENE_FACILITIES } from '../src/engine/OverworldEngine.js';
import { resolveStoryPartyForEpisode } from '../src/engine/directors/StorySquadDirector.js';

const ROOT = process.cwd();
const errors = [];
const warnings = [];
const stats = {};

function fail(suite, msg) {
  errors.push(`[${suite}] ${msg}`);
}
function warn(suite, msg) {
  warnings.push(`[${suite}] ${msg}`);
}

const SUB_TO_PARENT = {
  forge: 'inn', arena: 'inn', bamboo: 'inn', east_pass: 'inn', filmset: 'inn',
  region2_hall: 'region2', region2_mountain: 'region2',
  region3_vault: 'region3', region3_dock: 'region3', region3_prison: 'region3',
  region4_haivan: 'region4', region4_bacgiang: 'region4',
  region5_refuge: 'region5', region5_supply: 'region5',
  region6_command: 'region6',
  region7_dawn: 'region7',
};

// =========================================================================
// SUITE 1: Gacha, Story Recruits & No Silver Gear Shop
// =========================================================================
{
  const mainSrc = fs.readFileSync(path.join(ROOT, 'src/main.js'), 'utf-8');
  if (/Mua Trang Bị|buyGearItem|shopGear/i.test(mainSrc)) {
    fail('GACHA_SHOP', 'Found leftover Silver Gear Shop reference in src/main.js');
  }
  if (!Array.isArray(STORY_RECRUITS_10) || STORY_RECRUITS_10.length !== 10) {
    fail('GACHA_SHOP', `STORY_RECRUITS_10 should have 10 heroes, got ${STORY_RECRUITS_10?.length}`);
  }
  const heroRateSum = Object.values(HERO_GACHA_RARITIES || {}).reduce((s, r) => s + Number(r.rate || 0), 0);
  const gearRateSum = Object.values(GEAR_GACHA_RARITIES || {}).reduce((s, r) => s + Number(r.rate || 0), 0);
  if (Math.abs(heroRateSum - 100) > 0.5 && Math.abs(heroRateSum - 1) > 0.01) {
    fail('GACHA_SHOP', `Hero gacha rates sum to ${heroRateSum} (expected 100 or 1.0)`);
  }
  if (Math.abs(gearRateSum - 100) > 0.5 && Math.abs(gearRateSum - 1) > 0.01) {
    fail('GACHA_SHOP', `Gear gacha rates sum to ${gearRateSum} (expected 100 or 1.0)`);
  }
  stats.storyRecruits = STORY_RECRUITS_10?.length || 0;
}

// =========================================================================
// SUITE 2: Zero Pictorial Emojis in Game UI
// =========================================================================
{
  const EMOJI_RE = /\p{Extended_Pictographic}/gu;
  const uiFiles = [
    'index.html',
    'src/main.js',
    'src/engine/OverworldEngine.js',
    'src/engine/SceneDirector.js',
    'src/engine/EpisodeMapDirector.js',
    'src/engine/MapNavigation.js',
    'src/engine/directors/AmbushBattleDirector.js',
    'src/engine/directors/InvestigationDirector.js',
    'src/engine/directors/StoryBeatsDirector.js',
    'src/engine/directors/StorySquadDirector.js',
    'src/engine/directors/WarfrontCouncilDirector.js',
    'src/engine/directors/CompanionSoulDirector.js',
    'css/game.css',
  ];
  let emojiHits = 0;
  for (const rel of uiFiles) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf-8');
    const lines = content.split('\n');
    lines.forEach((line, idx) => {
      // Ignore JS/HTML comments
      const trimmed = line.trim();
      if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) return;
      const matches = line.match(EMOJI_RE);
      if (matches) {
        // Ignore pure geometric symbols like ▪ ▸ ★ ☆ ⚔ (check actual pictorial emoji)
        const real = matches.filter((m) => m.codePointAt(0) > 0x1F000);
        if (real.length) {
          emojiHits += real.length;
          fail('NO_EMOJI', `${rel}:${idx + 1} contains pictorial emoji: ${real.join(' ')}`);
        }
      }
    });
  }
  stats.emojiHits = emojiHits;
}

// =========================================================================
// SUITE 3: Functional NPC Uniqueness, Walkability & Portal Connectivity
// =========================================================================
{
  const npcRegions = new Map();
  const npcScenes = new Map();
  let unwalkableNpcs = 0;
  let unwalkablePortals = 0;

  for (const [sceneId, facs] of Object.entries(SCENE_FACILITIES)) {
    if (sceneId === 'world' || sceneId === 'dynamic' || sceneId === 'free_roam') continue;
    const sc = SCENES[sceneId];
    if (!sc) {
      fail('MAPS_NPCS', `SCENE_FACILITIES has unknown scene '${sceneId}'`);
      continue;
    }
    const parentRegion = SUB_TO_PARENT[sceneId] || sceneId;
    for (const f of facs) {
      if (f.id?.startsWith('npc_')) {
        if (!npcRegions.has(f.id)) npcRegions.set(f.id, new Set());
        npcRegions.get(f.id).add(parentRegion);
        if (!npcScenes.has(f.id)) npcScenes.set(f.id, new Set());
        npcScenes.get(f.id).add(sceneId);
      }
      // Check walkability
      const ok = isWalkablePoint(sceneId, f.x, f.y, 8, sc.bounds);
      if (ok === false) {
        unwalkableNpcs++;
        fail('MAPS_NPCS', `Facility/NPC '${f.id}' (${f.name}) on '${sceneId}' at (${f.x},${f.y}) is NOT walkable!`);
      }
      if (f.sprite && !fs.existsSync(path.join(ROOT, `assets/images/chibi/${f.sprite}.webp`))) {
        fail('MAPS_NPCS', `Facility NPC '${f.id}' missing chibi sprite: ${f.sprite}.webp`);
      }
    }
  }

  for (const [npcId, regSet] of npcRegions.entries()) {
    if (regSet.size > 1) {
      fail('MAPS_NPCS', `Functional NPC '${npcId}' appears in multiple regions: ${[...regSet].join(', ')}`);
    }
  }
  for (const [npcId, sceneSet] of npcScenes.entries()) {
    if (sceneSet.size > 1) {
      fail('MAPS_NPCS', `Functional NPC '${npcId}' duplicated across multiple scenes: ${[...sceneSet].join(', ')}`);
    }
  }

  // Check all portals & spawn points in MAP_NAV_DATA
  const playableScenes = Object.keys(SCENES).filter((k) => !['world', 'dynamic', 'free_roam', 'filmset'].includes(k));
  for (const sid of playableScenes) {
    const nav = MAP_NAV_DATA[sid];
    if (!nav) {
      fail('PORTALS', `Scene '${sid}' missing from MAP_NAV_DATA`);
      continue;
    }
    if (!nav.portals || nav.portals.length === 0) {
      fail('PORTALS', `Scene '${sid}' has 0 portals (dead-end map!)`);
    }
    for (const pt of nav.portals || []) {
      const srcOk = isWalkablePoint(sid, pt.x, pt.y, 6, SCENES[sid]?.bounds);
      if (srcOk === false) {
        unwalkablePortals++;
        fail('PORTALS', `Portal '${pt.id}' on '${sid}' at (${pt.x},${pt.y}) is NOT walkable!`);
      }
      const dstScene = SCENES[pt.toScene];
      if (!dstScene) {
        fail('PORTALS', `Portal '${pt.id}' targets unknown scene '${pt.toScene}'`);
        continue;
      }
      const dstOk = isWalkablePoint(pt.toScene, pt.spawnX, pt.spawnY, 8, dstScene.bounds);
      if (dstOk === false) {
        unwalkablePortals++;
        fail('PORTALS', `Portal '${pt.id}' spawn on '${pt.toScene}' at (${pt.spawnX},${pt.spawnY}) is NOT walkable!`);
      }
    }
  }
  stats.unwalkableNpcs = unwalkableNpcs;
  stats.unwalkablePortals = unwalkablePortals;
}

// =========================================================================
// SUITE 4: Service Worker & Map Assets Integrity
// =========================================================================
{
  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf-8');
  const coreMatches = [...swSrc.matchAll(/'(\.\/[^']+)'/g)].map((m) => m[1]);
  let swMissing = 0;
  for (const rel of coreMatches) {
    if (rel === './') continue;
    const clean = rel.replace(/^\.\//, '');
    if (!fs.existsSync(path.join(ROOT, clean))) {
      swMissing++;
      fail('SW_CACHE', `sw.js lists non-existent file: ${clean}`);
    }
  }

  // Check all OverworldEngine._mapUrls exist on disk
  const owSrc = fs.readFileSync(path.join(ROOT, 'src/engine/OverworldEngine.js'), 'utf-8');
  const mapUrls = [...owSrc.matchAll(/'(\.\/assets\/images\/maps\/[^']+)'/g)].map((m) => m[1]);
  for (const rel of mapUrls) {
    const clean = rel.replace(/^\.\//, '');
    if (!fs.existsSync(path.join(ROOT, clean))) {
      fail('MAP_ASSETS', `Missing map image referenced in OverworldEngine.js: ${clean}`);
    }
  }
  stats.swMissing = swMissing;
  stats.mapAssetCount = mapUrls.length;
}

// =========================================================================
// SUITE 5: Companion Backstory Gender Consistency
// =========================================================================
{
  const loreFiles = [
    'src/data/stories/CompanionLorePart1.js',
    'src/data/stories/CompanionLorePart2.js',
    'src/data/stories/CompanionLorePart3.js',
  ];
  const femaleKeywords = /yên vũ thiên cơ|mai tước|kha vân|thanh lan|thanh tâm|a lụa|nguyệt ảnh|kim cang thánh mẫu|thiên hương thánh nữ|tố tâm|liên sư/i;
  let loreGenderIssues = 0;
  for (const rel of loreFiles) {
    const p = path.join(ROOT, rel);
    if (!fs.existsSync(p)) continue;
    const txt = fs.readFileSync(p, 'utf-8');
    // Check Yên Vũ Thiên Cơ specifically for "ông ấy" / "ông ta"
    const yvMatch = txt.match(/companion_45[\s\S]{0,1800}/);
    if (yvMatch && /\b(ông ấy|ông ta|lão ông)\b/i.test(yvMatch[0])) {
      loreGenderIssues++;
      fail('LORE_GENDER', `${rel}: Yên Vũ Thiên Cơ (companion_45) still contains male pronoun!`);
    }
  }
  stats.loreGenderIssues = loreGenderIssues;
}

// =========================================================================
// SUITE 6, 7, 8, 9: Exhaustive 530-Episode Audit (Map, Chibi, Cutscenes, Squads, Sect)
// =========================================================================
{
  // Collect all handled cutscene keys from SceneDirector.js + AmbushBattleDirector.js
  const sdSrc = fs.readFileSync(path.join(ROOT, 'src/engine/SceneDirector.js'), 'utf-8');
  const abdSrc = fs.readFileSync(path.join(ROOT, 'src/engine/directors/AmbushBattleDirector.js'), 'utf-8');
  const handledCutscenes = new Set([
    ...[...sdSrc.matchAll(/key\s*===\s*'([^']+)'/g)].map((m) => m[1]),
    ...[...abdSrc.matchAll(/key\s*===\s*'([^']+)'/g)].map((m) => m[1]),
  ]);

  const compIdSet = new Set(COMPANIONS.map((c) => c.id));
  const mockSave6 = {
    ownedCompanions: ['companion_01', 'companion_02', 'companion_03', 'companion_04', 'companion_05', 'companion_06'],
    battleSquad: ['companion_01', 'companion_02', 'companion_03', 'companion_04', 'companion_05', 'companion_06'],
  };
  const mockSave0 = { ownedCompanions: [], battleSquad: [] };

  let unhandledCutscenes = 0;
  let badActors = 0;
  let softlocks = 0;
  let squadErrors = 0;

  for (const ep of ALL_EPISODES) {
    const sid = resolveEpisodeSceneId(ep);
    const parent = SUB_TO_PARENT[sid] || sid;
    const reqCh = REGION_UNLOCK_CHAPTER[parent] || 1;
    if (ep.chapter < reqCh) {
      softlocks++;
      fail('EP_MAP', `Softlock on ${ep.id} (Ch.${ep.chapter}) -> ${sid} (requires Ch.${reqCh})`);
    }
    if (!SCENES[sid]) {
      fail('EP_MAP', `Unknown sceneId '${sid}' on ${ep.id}`);
      continue;
    }

    const st = buildAutoEpisodeStage(ep, SCENES);
    const sc = SCENES[st.sceneId];
    if (!sc) {
      fail('EP_STAGE', `Stage for ${ep.id} references unknown scene '${st.sceneId}'`);
      continue;
    }

    // Check cutscenes
    for (const csKey of [st.triggerZone?.cutscene, st.autoCutscene].filter(Boolean)) {
      if (!handledCutscenes.has(csKey)) {
        unhandledCutscenes++;
        fail('CUTSCENE', `Unhandled cutscene key '${csKey}' on ${ep.id}`);
      }
    }

    // Check every cast member's sprite & walkability
    for (const a of st.cast || []) {
      if (!fs.existsSync(path.join(ROOT, `assets/images/chibi/${a.sprite}.webp`))) {
        badActors++;
        fail('CHIBI', `Missing chibi '${a.sprite}.webp' for '${a.name}' on ${ep.id}`);
      }
      if (/mai tước/i.test(a.name) && a.sprite !== 'companion_08') {
        badActors++;
        fail('CHIBI', `Mai Tước wrong sprite '${a.sprite}' on ${ep.id}`);
      }
      if (st.sceneId !== 'filmset' && isWalkablePoint(st.sceneId, a.x, a.y, 6, sc.bounds) === false) {
        warn('STAGE_WALK', `Actor '${a.name}' on ${ep.id} (${st.sceneId}) at (${a.x},${a.y}) slightly outside polygon (auto-snapped by SceneDirector)`);
      }
    }

    // Check StorySquadDirector with both empty & full squads
    for (const sv of [mockSave0, mockSave6]) {
      const party = resolveStoryPartyForEpisode(ep, sv, COMPANIONS);
      if (party.totalUnits > 6) {
        squadErrors++;
        fail('SQUAD', `${ep.id} exceeded max 6 units: ${party.totalUnits}`);
      }
      for (const mid of party.mandatoryIds) {
        if (!compIdSet.has(mid)) {
          squadErrors++;
          fail('SQUAD', `${ep.id} mandatory ally '${mid}' not in COMPANIONS`);
        }
      }
    }
  }

  // Check D05H06 specifically
  const ep56 = ALL_EPISODES.find((e) => e.id === 'D05H06');
  const st56 = buildAutoEpisodeStage(ep56, SCENES);
  if (st56.sceneId !== 'region3_vault') fail('D05H06', `Wrong scene: ${st56.sceneId}`);
  if (!st56.cast.some((a) => a.knocked)) fail('D05H06', 'Missing fallen Lục Thư (knocked: true)');
  if (!st56.cast.some((a) => a.sprite === 'companion_08')) fail('D05H06', 'Missing Mai Tước (companion_08)');
  if (st56.cast.filter((a) => a.isEnemy && a.alpha === 0 && a.spawnFrom).length < 3) fail('D05H06', 'Missing 3 hidden Vạn Lợi raid guards');
  if (st56.triggerZone?.cutscene !== 'assistant_guard_raid') fail('D05H06', 'Missing assistant_guard_raid cutscene');

  const p56 = resolveStoryPartyForEpisode(ep56, mockSave6, COMPANIONS);
  if (p56.includeKv !== false) fail('D05H06', 'Kha Vân should be excluded in D05H06');
  if (!p56.mandatoryIds.includes('companion_08')) fail('D05H06', 'Mai Tước should be mandatory in D05H06');

  // Check Hero Appearance never forces ThieuLam when hasChosenSect === false
  for (let ch = 1; ch <= 15; ch++) {
    const app = resolveHeroAppearance({ chapter: ch, epId: `D${String(ch).padStart(2, '0')}H05`, sect: 'ThieuLam', hasChosenSect: false });
    if (app.stage === 'ThieuLam') {
      fail('SECT_COSTUME', `Ch.${ch} forced ThieuLam costume even though hasChosenSect === false!`);
    }
  }

  stats.totalEpisodes = ALL_EPISODES.length;
  stats.softlocks = softlocks;
  stats.unhandledCutscenes = unhandledCutscenes;
  stats.badActors = badActors;
  stats.squadErrors = squadErrors;
}

// =========================================================================
// SUITE 10: Live Execution of ALL 7 Assistant Cutscenes in SceneDirector
// =========================================================================
{
  const director = new SceneDirector();
  const ep56 = ALL_EPISODES.find((e) => e.id === 'D05H06');
  const dummyPlayer = { x: 378, y: 955, z: 0, alpha: 1, knocked: false, alert: null, target: null };
  director.setupEpisode(ep56, dummyPlayer, { reposition: true });

  const allAssistantKeys = [
    'assistant_guard_raid',
    'assistant_night_ambush',
    'assistant_martial_duel',
    'assistant_war_front',
    'assistant_rescue_breach',
    'assistant_ritual_disrupt',
    'assistant_council_briefing',
  ];
  for (const key of allAssistantKeys) {
    let completed = false;
    director.startCutscene(key, dummyPlayer, null, () => { completed = true; });
    for (let i = 0; i < 80 && !completed; i++) {
      director.update(0.05, dummyPlayer, null, () => {});
    }
    if (!completed) {
      fail('LIVE_CUTSCENE', `Cutscene '${key}' did not complete within 4s simulated time!`);
    }
  }
  stats.testedCutscenes = allAssistantKeys.length;
}

// =========================================================================
// SUITE 11: Dialogue Portraits & Battle Enemy Sprites (All 530 Episodes)
// =========================================================================
{
  const toRelAsset = (p) => {
    const s = String(p || '');
    if (!s) return '';
    return s.startsWith('./') ? s : `./${s.replace(/^\/+/, '')}`;
  };
  const CAST_PORTRAIT_LOWER = new Map();
  for (const c of DAI_VIET_CAST) {
    if (c?.name && c?.portrait) CAST_PORTRAIT_LOWER.set(c.name.trim().normalize('NFC').toLowerCase(), c.portrait);
  }
  const AMBIENT_PORTRAIT_LOWER = new Map();
  for (const a of Object.values(AMBIENT_NPCS || {}).flat()) {
    if (a?.name && a?.portrait) AMBIENT_PORTRAIT_LOWER.set(a.name.trim().normalize('NFC').toLowerCase(), a.portrait);
  }

  function resolvePortraitForQA(speaker) {
    const raw = String(speaker || '').trim().normalize('NFC');
    const s = raw.toLowerCase();
    if (!raw || ['người kể', 'trước đó', 'hậu truyện', 'ký ức', 'hệ thống', 'dẫn chuyện'].includes(s)) {
      return { path: './assets/images/portraits/narrator.webp', isNarrator: true };
    }
    if (raw === 'Bạn' || s.includes('trần phong')) {
      return { path: toRelAsset(resolveHeroAppearance({ chapter: 1, epId: 'D01H01', hasChosenSect: false }).portraitUrl), isNarrator: false };
    }
    if (DAI_VIET_CAST_BY_NAME[raw]?.portrait) return { path: toRelAsset(DAI_VIET_CAST_BY_NAME[raw].portrait), isNarrator: false };
    if (CAST_PORTRAIT_LOWER.has(s)) return { path: toRelAsset(CAST_PORTRAIT_LOWER.get(s)), isNarrator: false };
    const baseRaw = raw.split(/\s*[·(—-]\s*/)[0].trim();
    const baseLow = baseRaw.toLowerCase();
    if (baseRaw && baseRaw !== raw) {
      if (DAI_VIET_CAST_BY_NAME[baseRaw]?.portrait) return { path: toRelAsset(DAI_VIET_CAST_BY_NAME[baseRaw].portrait), isNarrator: false };
      if (CAST_PORTRAIT_LOWER.has(baseLow)) return { path: toRelAsset(CAST_PORTRAIT_LOWER.get(baseLow)), isNarrator: false };
    }
    const comp = COMPANIONS.find(
      (c) =>
        c.name === raw ||
        c.legacyName === raw ||
        c.legacyName?.startsWith(raw + ' ') ||
        (raw.length >= 3 && c.name.startsWith(raw + ' ')) ||
        (baseRaw.length >= 3 && (c.name === baseRaw || c.name.startsWith(baseRaw + ' ')))
    );
    if (comp?.portrait) return { path: toRelAsset(comp.portrait), isNarrator: false };
    const npc = findNPC(raw) || (baseRaw !== raw ? findNPC(baseRaw) : null);
    if (npc?.portrait) return { path: toRelAsset(npc.portrait), isNarrator: false };
    if (AMBIENT_PORTRAIT_LOWER.has(s)) return { path: toRelAsset(AMBIENT_PORTRAIT_LOWER.get(s)), isNarrator: false };

    const kwRules = [
      ['liên sư', './assets/images/npcs/lien_su.webp'],
      ['vân khách', './assets/images/npcs/van_khach.webp'],
      ['trịnh nghiêm', './assets/images/npcs/trinh_nghiem.webp'],
      ['bạch sơn', './assets/images/npcs/bach_son.webp'],
      ['đỗ mậu', './assets/images/npcs/do_mau.webp'],
      ['thiết diện', './assets/images/npcs/thiet_dien_quy.webp'],
      ['nguyệt linh', './assets/images/npcs/nguyet_linh.webp'],
      ['cẩm tú', './assets/images/npcs/cam_tu.webp'],
      ['độc lễ', './assets/images/npcs/doc_le.webp'],
      ['kha vân', './assets/images/portraits/kha_van.webp'],
      ['quán chủ', './assets/images/portraits/quan_chu.webp'],
      ['bé na', './assets/images/portraits/be_na.webp'],
      ['huyền cơ', './assets/images/portraits/huyen_co_tu.webp'],
      ['hà lập', './assets/images/portraits/ha_lap.webp'],
      ['cao lệ', './assets/images/enemies/boss_marshal.webp'],
      ['thợ bảy', './assets/images/portraits/tho_bay.webp'],
      ['bàu rách', './assets/images/portraits/bau_rach.webp'],
      ['vũ bình', './assets/images/portraits/vu_binh.webp'],
      ['chú tễu', './assets/images/portraits/chu_teu.webp'],
      ['bà tư', './assets/images/portraits/ba_tu.webp'],
      ['đạo tĩnh', './assets/images/portraits/dao_tinh.webp'],
      ['sơn quân', './assets/images/portraits/son_quan.webp'],
      ['bóng áo đỏ', './assets/images/enemies/faction_huyet_sat.webp'],
      ['huyết sát', './assets/images/enemies/faction_huyet_sat.webp'],
      ['giáo đồ', './assets/images/enemies/faction_huyet_sat.webp'],
      ['hắc ảnh', './assets/images/enemies/faction_hac_anh.webp'],
      ['sát thủ', './assets/images/enemies/faction_hac_anh.webp'],
      ['sơn tặc', './assets/images/enemies/faction_son_tac.webp'],
      ['thảo khấu', './assets/images/enemies/faction_son_tac.webp'],
      ['cướp', './assets/images/enemies/faction_son_tac.webp'],
      ['bắc triều', './assets/images/enemies/faction_bac_trieu.webp'],
      ['kỵ binh', './assets/images/enemies/faction_bac_trieu.webp'],
      ['tướng giặc', './assets/images/enemies/faction_bac_trieu.webp'],
      ['vạn lợi', './assets/images/enemies/faction_van_loi.webp'],
      ['tuần đinh', './assets/images/enemies/faction_van_loi.webp'],
      ['hộ vệ', './assets/images/enemies/faction_van_loi.webp'],
      ['thiết kỵ', './assets/images/enemies/faction_van_loi.webp'],
      ['thiết giáp', './assets/images/enemies/faction_van_loi.webp'],
      ['ngũ viện', './assets/images/enemies/faction_ngu_vien.webp'],
      ['đệ tử', './assets/images/enemies/faction_ngu_vien.webp'],
      ['thợ may', './assets/images/npcs/tho_giay.webp'],
      ['thợ giấy', './assets/images/npcs/tho_giay.webp'],
      ['lái đò', './assets/images/npcs/nguoi_lai_do.webp'],
      ['lão ngư', './assets/images/npcs/nguoi_lai_do.webp'],
      ['tiêu sư', './assets/images/npcs/nguoi_danh_xe.webp'],
      ['phu xe', './assets/images/npcs/nguoi_danh_xe.webp'],
      ['đánh xe', './assets/images/npcs/nguoi_danh_xe.webp'],
      ['tướng quân', './assets/images/enemies/boss_marshal.webp'],
      ['trưởng xóm', './assets/images/npcs/truong_xom.webp'],
      ['dân làng', './assets/images/npcs/truong_xom.webp'],
      ['thư lại', './assets/images/npcs/thu_lai.webp'],
      ['đội trưởng', './assets/images/npcs/doi_truong.webp'],
      ['bà cụ', './assets/images/npcs/ba_cu_giu_kho.webp'],
      ['cha tiểu muội', './assets/images/npcs/cha_tieu_muoi.webp'],
      ['tay sai', './assets/images/npcs/tay_sai.webp'],
      ['cô gái', './assets/images/npcs/co_gai.webp'],
      ['sư muội', './assets/images/npcs/co_gai.webp'],
      ['cô hàng', './assets/images/npcs/co_gai.webp'],
      ['người phu', './assets/images/npcs/nguoi_phu.webp'],
      ['tiểu nhị', './assets/images/npcs/nguoi_phu.webp'],
      ['tiểu đồng', './assets/images/npcs/nguoi_phu.webp'],
      ['thợ phụ', './assets/images/npcs/nguoi_phu.webp'],
    ];
    for (const [kw, p] of kwRules) {
      if (s.includes(kw)) return { path: p, isNarrator: false };
    }
    return { path: './assets/images/portraits/narrator.webp', isNarrator: false, fallbackNarrator: true };
  }

  const speakers = new Set();
  const enemySprites = new Set();
  for (const ep of ALL_EPISODES) {
    for (const arr of [ep.lines, ep.aftermath, ep.dialogue, ep.postDialogue, ep.introDialogue]) {
      if (!Array.isArray(arr)) continue;
      for (const line of arr) {
        const spk = Array.isArray(line) ? line[0] : line?.speaker; if (spk) speakers.add(String(spk).trim());
      }
    }
    for (const e of ep.battlePack?.enemies || []) {
      if (e?.sprite) enemySprites.add(e.sprite);
    }
  }

  let missingPortraits = 0;
  let fallbackSpeakers = 0;
  for (const spk of speakers) {
    const res = resolvePortraitForQA(spk);
    const full = path.join(ROOT, res.path.replace(/^\.\//, ''));
    if (!fs.existsSync(full)) {
      missingPortraits++;
      fail('PORTRAITS', `Speaker '${spk}' resolved to missing file: ${res.path}`);
    }
    if (res.fallbackNarrator) {
      fallbackSpeakers++;
      warn('PORTRAITS', `Named speaker '${spk}' fell back to narrator.webp`);
    }
  }

  // Verify Boss 1 Hà Lập chibi & portrait match
  for (const reqFile of ['assets/images/chibi/ha_lap.webp', 'assets/images/portraits/ha_lap.webp', 'assets/images/chibi/companion_08.webp']) {
    if (!fs.existsSync(path.join(ROOT, reqFile))) {
      fail('PORTRAITS', `Required core asset missing: ${reqFile}`);
    }
  }

  // Verify enemy chibi sprites exist
  for (const es of enemySprites) {
    if (!fs.existsSync(path.join(ROOT, `assets/images/chibi/${es}.webp`))) {
      warn('ENEMY_SPRITES', `Enemy sprite '${es}' has no chibi/${es}.webp`);
    }
  }

  stats.uniqueSpeakers = speakers.size;
  stats.missingPortraits = missingPortraits;
  stats.fallbackSpeakers = fallbackSpeakers;
  stats.uniqueEnemySprites = enemySprites.size;
}

// =========================================================================
// SUITE 12: Live BattleEngine Combat Simulation (4 Key Story Battles)
// =========================================================================
{
  const makeMockCtx = () => ({
    save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    clearRect() {}, fillRect() {}, strokeRect() {}, beginPath() {}, closePath() {},
    moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, clip() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: (t) => ({ width: String(t || '').length * 8 }),
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
    setTransform() {}, resetTransform() {}, setLineDash() {},
  });
  if (typeof globalThis.document === 'undefined') {
    globalThis.document = {
      createElement: () => ({ width: 756, height: 1344, getContext: makeMockCtx, style: {} }),
      getElementById: () => null,
    };
  }
  if (typeof globalThis.Image === 'undefined') {
    globalThis.Image = class { constructor() { this.complete = true; this.naturalWidth = 64; this.naturalHeight = 64; } decode() { return Promise.resolve(); } };
  }
  if (typeof globalThis.window === 'undefined') globalThis.window = globalThis;
  if (typeof globalThis.window.addEventListener !== 'function') globalThis.window.addEventListener = () => {};
  if (typeof globalThis.window.removeEventListener !== 'function') globalThis.window.removeEventListener = () => {};
  globalThis.window.innerWidth = 756; globalThis.window.innerHeight = 1344; globalThis.window.devicePixelRatio = 1;

  const mockCanvas = { width: 756, height: 1344, getContext: makeMockCtx, style: {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 756, height: 1344, right: 756, bottom: 1344 }) };
  const mockAudio = { playSfx() {}, playHit() {}, playSkill() {}, playVictory() {}, playDefeat() {} };
  const mockUi = { onHudUpdate() {}, onBattleEnd() {}, onSkillBanner() {} };

  const engine = new BattleEngine(mockCanvas, null, mockAudio, mockUi);
  const simEpIds = ['D01H01', 'D05H06', 'D12H19', 'D22H16'];
  let simulatedBattles = 0;

  for (const epId of simEpIds) {
    const ep = ALL_EPISODES.find((e) => e.id === epId);
    if (!ep?.battlePack) continue;
    const mockSave = {
      level: Math.min(30, Math.max(1, (ep.chapter || 1) * 2)),
      skills: { sect: 'ThieuLam', hasChosenSect: ep.chapter >= 3 },
      ownedCompanions: ['companion_01', 'companion_03', 'companion_04', 'companion_07', 'companion_08', 'companion_45'],
      battleSquad: ['companion_01', 'companion_03', 'companion_04', 'companion_07'],
    };
    const party = resolveStoryPartyForEpisode(ep, mockSave, COMPANIONS);
    try {
      engine.start(ep.battlePack, mockSave.level, null, ep.id, () => {}, {
        members: (party.effectiveCompanionIds || []).map((id) => COMPANIONS.find((c) => c.id === id)).filter(Boolean),
        includeKv: party.includeKv,
        heroAppearance: resolveHeroAppearance({ chapter: ep.chapter, epId: ep.id, sect: mockSave.skills.sect, hasChosenSect: mockSave.skills.hasChosenSect }),
      });
      const homeUnits = engine.combat?.units?.filter((u) => u.team === 'home') || [];
      const enemyUnits = engine.combat?.units?.filter((u) => u.team === 'enemy') || [];
      if (homeUnits.length === 0) fail('LIVE_BATTLE', `${epId}: 0 home units spawned!`);
      if (homeUnits.length > 6) fail('LIVE_BATTLE', `${epId}: ${homeUnits.length} home units (> 6 cap)!`);
      if (enemyUnits.length === 0) fail('LIVE_BATTLE', `${epId}: 0 enemy units spawned!`);
      if (epId === 'D05H06') {
        const hasKv = homeUnits.some((u) => u.id === 'kha_van' || /kha vân/i.test(u.name || ''));
        const hasMaiTuoc = homeUnits.some((u) => u.id === 'companion_08' || /mai tước/i.test(u.name || ''));
        if (hasKv) fail('LIVE_BATTLE', 'D05H06 spawned Kha Vân despite includeKv === false!');
        if (!hasMaiTuoc) fail('LIVE_BATTLE', 'D05H06 did NOT spawn Mai Tước (companion_08)!');
      }
      for (let tick = 0; tick < 40; tick++) {
        engine.update(0.05);
      }
      simulatedBattles++;
    } catch (err) {
      fail('LIVE_BATTLE', `${epId} crashed during live BattleEngine sim: ${err?.message || err}`);
    }
  }
  stats.simulatedBattles = simulatedBattles;
}

// =========================================================================
// SUITE 13: Complete 61-Companion Lore & Backstory Deep Audit
// =========================================================================
{
  const ALL_LORE = { ...COMPANION_LORE_PART1, ...COMPANION_LORE_PART2, ...COMPANION_LORE_PART3 };
  let loreCovered = 0;
  let loreShort = 0;
  for (const c of COMPANIONS) {
    const entry = ALL_LORE[c.id];
    if (!entry || !Array.isArray(entry.chapters) || entry.chapters.length < 3) {
      fail('COMPANION_LORE', `Companion '${c.id}' (${c.name}) missing full 3-chapter lore!`);
      continue;
    }
    loreCovered++;
    for (let i = 0; i < 3; i++) {
      const ch = entry.chapters[i];
      if (!ch?.title || !ch?.text || ch.text.trim().length < 80) {
        loreShort++;
        fail('COMPANION_LORE', `Companion '${c.id}' (${c.name}) chapter ${i + 1} is too short or empty!`);
      }
    }
  }
  // Explicitly verify Yên Vũ Thiên Cơ (companion_45) never uses "ông" for herself
  const yvtc = ALL_LORE['companion_45'];
  const yvtcText = (yvtc?.chapters || []).map((c) => c.text).join('\n');
  if (/\bông ấy\b|\blão ông\b|\bông ta\b/i.test(yvtcText)) {
    fail('COMPANION_LORE', 'Yên Vũ Thiên Cơ (companion_45) still contains masculine pronoun reference!');
  }
  stats.loreCovered = loreCovered;
  stats.loreShort = loreShort;
}

// =========================================================================
// SUITE 14: Multi-State src/main.js Boot & UI Smoke Test (3 Save States)
// =========================================================================
{
  const modes = ['fresh_ch1', 'ch5_no_sect', 'ch28_endgame'];
  let bootPassed = 0;
  for (const mode of modes) {
    try {
      const out = execFileSync(process.execPath, [path.join(ROOT, 'scripts/qa_boot_probe.mjs'), mode], {
        cwd: ROOT,
        encoding: 'utf-8',
        timeout: 12000,
      }).trim();
      const lastLine = out.split('\n').pop();
      const parsed = JSON.parse(lastLine);
      if (parsed.uncaughtCount > 0) {
        fail('MAIN_BOOT', `Mode '${mode}' had uncaught errors: ${parsed.uncaught.join('; ')}`);
      } else {
        bootPassed++;
      }
      if (mode === 'ch5_no_sect' && !parsed.sectDrawerOpen) {
        warn('MAIN_BOOT', `Mode 'ch5_no_sect': sect drawer did not auto-open (sectBtnText='${parsed.sectBtnText}')`);
      }
    } catch (err) {
      fail('MAIN_BOOT', `Mode '${mode}' failed to boot: ${err?.stderr || err?.message || err}`);
    }
  }
  stats.bootModesPassed = bootPassed;
}

// =========================================================================
// SUITE 15: v2.40.0 Companion Soul, Milestones, Campfire & Battle Affinity
// =========================================================================
{
  const testSave = { silver: 500, pairAffinity: {} };
  let memOk = 0;
  for (const c of COMPANIONS) {
    const ov = getCompanionMemoryOverview(testSave, c.id);
    if (!ov || !Array.isArray(ov.milestones) || ov.milestones.length !== 4) {
      fail('COMPANION_SOUL', `Companion '${c.id}' missing 4 affinity milestones!`);
    } else {
      memOk++;
    }
  }
  const gRes = giftCompanion(testSave, 'companion_08', 'cake');
  if (!gRes.ok || gRes.affinity < 24) fail('COMPANION_SOUL', 'giftCompanion failed for Mai Tước');
  const greet = buildFollowerGreeting('companion_08', { chapter: 5, sceneName: 'Mật Các Kho Đông', affinity: gRes.affinity });
  if (!greet || greet.length < 15) fail('COMPANION_SOUL', 'buildFollowerGreeting returned empty text');
  const cfLines = buildCampfireDialogue(['kha_van', 'companion_01', 'companion_08'], { chapter: 5, epTitle: 'Lục Thư', sceneName: 'Quán Rồng Lửa' });
  if (!Array.isArray(cfLines) || cfLines.length < 5) fail('COMPANION_SOUL', 'buildCampfireDialogue returned too few lines');
  if (!getSceneCampfire('inn')) fail('COMPANION_SOUL', 'Missing campfire coordinates for inn');

  const idxHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf-8');
  for (const reqId of ['btn-submap-return', 'btn-campfire-talk', 'btn-battle-order']) {
    if (!idxHtml.includes(`id="${reqId}"`)) fail('UI_V240', `index.html missing #${reqId}`);
  }

  // Verify Chrome PWA installability (manifest icons 192 & 512 + sw.js fetch listener)
  const mf = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf-8'));
  const has192 = (mf.icons || []).some((ic) => ic.sizes === '192x192' && fs.existsSync(path.join(ROOT, ic.src.replace(/^\.\//, ''))));
  const has512 = (mf.icons || []).some((ic) => ic.sizes === '512x512' && fs.existsSync(path.join(ROOT, ic.src.replace(/^\.\//, ''))));
  if (!has192 || !has512) fail('PWA_INSTALL', 'manifest.webmanifest missing valid 192x192 or 512x512 icon file!');
  const swText = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf-8');
  if (!/addEventListener\s*\(\s*['"]fetch['"]/.test(swText)) fail('PWA_INSTALL', 'sw.js missing fetch listener required for Chrome PWA install!');
  stats.milestonesVerified = memOk;
  stats.campfireLines = cfLines.length;
}

// =========================================================================
// SUITE 16: UI Layout, Mobile Overlap & Anti-Jitter Auditor
// =========================================================================
{
  const res16 = runUiLayoutAndJitterAudit(ROOT, { fail, warn });
  stats.topActionControls = res16.topActionControls;
  stats.followerLateJitterPx = res16.maxLateFrameDelta;
}

// =========================================================================
// SUITE 17: Combat Balance & 28-Chapter Economy Simulator
// =========================================================================
{
  const res17 = runBalanceAndEconomyAudit({ fail, warn });
  stats.totalStorySilver = res17.totalStorySilver;
  stats.totalStoryXp = res17.totalStoryXp;
  stats.balanceMilestones = res17.milestonesSimulated;
}

// =========================================================================
// SUITE 18: Narrative Continuity & Dialogue Auditor (All 530 Episodes)
// =========================================================================
{
  const res18 = runNarrativeContinuityAudit({ fail, warn });
  stats.totalDialogueLines = res18.totalDialogueLines;
  stats.narrativePlaceholders = res18.placeholderErrors;
  stats.earlySpoilers = res18.earlySpoilers;
}

// =========================================================================
// SUITE 19: Spatial Pacing, Anti-Same-Spot Spawn & 3/4 Prison Audit
// =========================================================================
{
  let sameSpotPairs = 0;
  let prevSid = null;
  let prevPos = null;
  const usedScenes = new Set();
  for (const ep of ALL_EPISODES) {
    const sid = ep.chapter === 1 ? (ep.scene || 'inn') : resolveEpisodeSceneId(ep);
    usedScenes.add(sid);
    if (ep.chapter >= 2) {
      const stage = buildAutoEpisodeStage(ep, SCENES);
      const npc = stage?.cast?.[0];
      if (npc) {
        if (sid === prevSid && prevPos) {
          const d = Math.hypot(npc.x - prevPos.x, npc.y - prevPos.y);
          if (d < 60) {
            sameSpotPairs++;
            fail('SPATIAL_PACING', `${ep.id} (${sid}) spawned primary NPC within ${Math.round(d)}px of previous episode!`);
          }
        }
        prevPos = { x: npc.x, y: npc.y };
      } else {
        prevPos = null;
      }
    } else {
      prevPos = null;
    }
    prevSid = sid;
  }
  if (!usedScenes.has('region3_prison')) {
    fail('SPATIAL_PACING', 'region3_prison is never used by any episode!');
  }
  if (!fs.existsSync(path.join(ROOT, 'assets/images/maps/map_r3_prison.webp'))) {
    fail('SPATIAL_PACING', 'assets/images/maps/map_r3_prison.webp is missing!');
  }
  stats.consecutiveSameSpotSpawns = sameSpotPairs;
  stats.activeStoryScenes = usedScenes.size;
}

// =========================================================================
// SUITE 20: Giám Đốc Kiểm Duyệt — 4-Tier Studio Directing Governance Gate
// (530 Episode Assistants -> 29 Chapter Directors -> 10 Trilogy Chiefs -> QA)
// =========================================================================
{
  const eadSet = new Set();
  const cdSet = new Set();
  const tcdSet = new Set();
  let totalChiefCorrections = 0;
  let unapprovedCount = 0;
  let prevCtx = null;

  for (const ep of ALL_EPISODES) {
    let stage = null;
    if (ep.chapter >= 2) {
      stage = buildAutoEpisodeStage(ep, SCENES, prevCtx);
    } else {
      const sid = ep.scene || 'inn';
      const sc = SCENES[sid] || SCENES.inn;
      stage = {
        sceneId: sid,
        lighting: ep.isNight ? 'night' : 'day',
        playerStart: { x: Math.round((sc.bounds.minX + sc.bounds.maxX) * 0.5), y: Math.round(sc.bounds.maxY - 60) },
        cast: [{ id: 'ch1_lead', name: ep.title || 'Hồi 1', x: Math.round((sc.bounds.minX + sc.bounds.maxX) * 0.5), y: Math.round(sc.bounds.minY + 120) }],
        props: [],
      };
      runStudioDirectingPipeline(stage, ep, sc, (s, x, y) => ({ x: Math.round(x), y: Math.round(y) }), prevCtx);
    }

    const dm = stage?.directorMeta;
    if (!dm?.episodeAssistant?.id || !dm?.chapterDirector?.id || !dm?.chiefDirector?.id) {
      unapprovedCount++;
      fail('STUDIO_GOVERNANCE', `${ep.id} missing 3-tier directorMeta sign-off!`);
      continue;
    }
    if (dm.chiefDirector.status !== 'APPROVED') {
      unapprovedCount++;
      fail('STUDIO_GOVERNANCE', `${ep.id} was NOT approved by Chief Director ${dm.chiefDirector.id}!`);
    }
    eadSet.add(dm.episodeAssistant.id);
    cdSet.add(dm.chapterDirector.id);
    tcdSet.add(dm.chiefDirector.id);
    totalChiefCorrections += (dm.chiefDirector.correctionsApplied || []).length;

    const p0 = stage.cast?.[0];
    prevCtx = p0 ? { sceneId: stage.sceneId, primaryX: p0.x, primaryY: p0.y, epId: ep.id } : null;
  }

  if (eadSet.size !== ALL_EPISODES.length) {
    fail('STUDIO_GOVERNANCE', `Expected ${ALL_EPISODES.length} Episode Assistant Directors, got ${eadSet.size}`);
  }
  if (cdSet.size !== Object.keys(CHAPTER_DIRECTORS).length) {
    fail('STUDIO_GOVERNANCE', `Expected ${Object.keys(CHAPTER_DIRECTORS).length} Chapter Directors, got ${cdSet.size}`);
  }
  if (tcdSet.size !== TRILOGY_CHIEF_DIRECTORS.length) {
    fail('STUDIO_GOVERNANCE', `Expected ${TRILOGY_CHIEF_DIRECTORS.length} Trilogy Chief Directors, got ${tcdSet.size}`);
  }

  // Director-General Charter Enforcement (User Mandatory Standards):
  // 1) Banter depth: >=100 Mai Tuoc-Phong, >=24 Main Trio, >=16 Story Companion
  if ((MAI_TUOC_PHONG_BANTER_100?.length || 0) < 100) {
    fail('STUDIO_GOVERNANCE', `MAI_TUOC_PHONG_BANTER_100 has ${MAI_TUOC_PHONG_BANTER_100?.length || 0} (< 100 required)`);
  }
  if ((TRIO_STORY_BANTER?.length || 0) < 24) {
    fail('STUDIO_GOVERNANCE', `TRIO_STORY_BANTER has ${TRIO_STORY_BANTER?.length || 0} (< 24 required)`);
  }
  if ((STORY_COMPANIONS_BANTER?.length || 0) < 16) {
    fail('STUDIO_GOVERNANCE', `STORY_COMPANIONS_BANTER has ${STORY_COMPANIONS_BANTER?.length || 0} (< 16 required)`);
  }
  // 2) Story-only overworld followers (never save.battleSquad in overworld)
  const mainJsTxt = fs.readFileSync(path.join(ROOT, 'src/main.js'), 'utf-8');
  if (!mainJsTxt.includes('resolveStoryOverworldFollowers')) {
    fail('STUDIO_GOVERNANCE', 'src/main.js missing resolveStoryOverworldFollowers (story-only overworld followers rule)');
  }
  if (!mainJsTxt.includes('isCrossRegionJump')) {
    fail('STUDIO_GOVERNANCE', 'src/main.js missing isCrossRegionJump seamless cross-region transition rule');
  }
  // 3) AFK Arena Hero Roster & Showcase UI present
  if (!fs.existsSync(path.join(ROOT, 'src/ui/RosterAfkView.js'))) {
    fail('STUDIO_GOVERNANCE', 'src/ui/RosterAfkView.js missing (AFK Arena roster & showcase standard)');
  }
  // 4) Android 3-button bottom nav safe-area clearance in css/game.css
  const cssTxt = fs.readFileSync(path.join(ROOT, 'css/game.css'), 'utf-8');
  if (!cssTxt.includes('safe-area-inset-bottom')) {
    fail('STUDIO_GOVERNANCE', 'css/game.css missing safe-area-inset-bottom Android navigation clearance');
  }
  // 5) Charter document exists
  if (!fs.existsSync(path.join(ROOT, 'scripts/DIRECTOR_GENERAL_CHARTER.md'))) {
    fail('STUDIO_GOVERNANCE', 'scripts/DIRECTOR_GENERAL_CHARTER.md missing');
  }

  // 6) v2.47.0 Combat Completeness, Faction Fidelity & Arena/Tower Level Scaling Gate
  for (const cid of PROMOTED_COMBAT_EPISODE_IDS) {
    const cep = ALL_EPISODES.find((e) => e.id === cid);
    if (!cep || !cep.battlePack || !cep.battlePack.enemies?.length) {
      fail('STUDIO_GOVERNANCE', `Promoted combat episode ${cid} is missing playable battlePack!`);
    }
  }
  let pureFactionMismatches = 0;
  for (const ep of ALL_EPISODES) {
    if (!ep.battlePack) continue;
    const fid = ep.battlePack.factionId;
    const txt = `${ep.title || ''} ${ep.objective || ''} ${(ep.lines || []).map((l) => Array.isArray(l) ? `${l[0]} ${l[1]}` : '').join(' ')}`;
    const hasHac = /hắc ảnh|sát thủ áo đen|cao thủ áo đen|bóng áo đen|ám sứ|thiết diện/i.test(txt);
    const hasVan = /vạn lợi|tuần đinh|hà lập|đỗ mậu|trịnh nghiêm/i.test(txt);
    if (hasHac && !hasVan && fid === 'van_loi') {
      pureFactionMismatches++;
      fail('STUDIO_GOVERNANCE', `${ep.id} dialogue is pure Hắc Ảnh Minh but battlePack spawned van_loi!`);
    }
    if (hasVan && !hasHac && fid === 'hac_anh') {
      pureFactionMismatches++;
      fail('STUDIO_GOVERNANCE', `${ep.id} dialogue is pure Vạn Lợi Hội but battlePack spawned hac_anh!`);
    }
  }
  const t1 = buildTowerBattlePack(1, 5).battlePack.enemyLevel;
  const t10 = buildTowerBattlePack(10, 5).battlePack.enemyLevel;
  const t50 = buildTowerBattlePack(50, 5).battlePack.enemyLevel;
  if (!(t1 < t10 && t10 < t50 && t50 >= 50)) {
    fail('STUDIO_GOVERNANCE', `Tower enemyLevel not scaling properly: F1=${t1}, F10=${t10}, F50=${t50}`);
  }
  const a0 = buildArenaBattlePack(0, 3).battlePack.enemyLevel;
  const a800 = buildArenaBattlePack(800, 3).battlePack.enemyLevel;
  if (!(a0 < a800 && a800 >= 18)) {
    fail('STUDIO_GOVERNANCE', `Arena enemyLevel not scaling properly: 0pts=${a0}, 800pts=${a800}`);
  }
  const e1 = buildElemTowerBattlePack(ELEMENTAL_TOWERS[0], 1, 5).battlePack.enemyLevel;
  const e10 = buildElemTowerBattlePack(ELEMENTAL_TOWERS[0], 10, 5).battlePack.enemyLevel;
  if (!(e1 < e10 && e10 >= 24)) {
    fail('STUDIO_GOVERNANCE', `Elemental Tower enemyLevel not scaling properly: F1=${e1}, F10=${e10}`);
  }

  // 7) v2.48.0 Full Line-by-Line Script Polish & Pronoun Consistency Gate
  let doubleDotTypos = 0;
  let pronounReversals = 0;
  for (const ep of ALL_EPISODES) {
    for (const ln of (ep.lines || [])) {
      const spk = Array.isArray(ln) ? String(ln[0] || '') : '';
      const txt = Array.isArray(ln) ? String(ln[1] || '') : String(ln || '');
      if (/(?<!\.)\.\.(?!\.)/.test(txt)) {
        doubleDotTypos++;
        fail('STUDIO_GOVERNANCE', `${ep.id} contains broken double-dot (..) ellipsis in dialogue: "${txt.slice(0, 60)}"`);
      }
      if (/huyết sát tôn giả/i.test(spk) && /sư huynh/i.test(txt)) {
        pronounReversals++;
        fail('STUDIO_GOVERNANCE', `${ep.id} Huyết Sát Tôn Giả calls Huyền Cơ Tử "Sư huynh" instead of "Sư đệ"!`);
      }
    }
  }
  // 8) v2.48.1 Scene-vs-Dialogue/Narration Fidelity Gate (Director-General permanent check)
  let sceneDialogueMismatches = 0;
  for (const ep of ALL_EPISODES) {
    const sid = resolveEpisodeSceneId(ep);
    const titleObj = `${ep.title || ''} ${ep.objective || ''}`.toLowerCase();
    const leadNarr = (Array.isArray(ep.lines) && ep.lines[0] && String(ep.lines[0][0] || '').toLowerCase().includes('người kể'))
      ? String(ep.lines[0][1] || '').toLowerCase()
      : '';
    const full = `${titleObj} ${leadNarr}`;
    if (/nóc mái|mái nhà/i.test(titleObj) && sid === 'region3_prison') {
      sceneDialogueMismatches++;
      fail('STUDIO_GOVERNANCE', `${ep.id} rooftop/street scene staged inside region3_prison!`);
    }
    if (/phòng giam|ngục tối|đại lao|nhân chứng bị giam|người phu bị giam/i.test(full) && !/nóc mái|mái nhà|gia nhập/i.test(titleObj) && sid !== 'region3_prison') {
      sceneDialogueMismatches++;
      fail('STUDIO_GOVERNANCE', `${ep.id} prison/captive scene staged on ${sid} instead of region3_prison!`);
    }
    if (/chiến thuyền|khoang thuyền|mũi thuyền|cầu gỗ|bến thuyền|luồng lạch dưới nước|nhổ neo/i.test(full) && !/mật khố|đường hầm|mật thất|phòng giam|quán rồng lửa/i.test(titleObj)) {
      if (sid !== 'region3_dock' && (sid === 'region3_vault' || sid === 'region3_prison' || (ep.chapter <= 10 && sid === 'region3') || ep.id === 'D23H11' || ep.id === 'D27H03')) {
        sceneDialogueMismatches++;
        fail('STUDIO_GOVERNANCE', `${ep.id} river/boat/bridge scene staged on ${sid} instead of region3_dock!`);
      }
    }
  }
  // 9) v2.48.2 Ch.1 Boss (D01H19) real-player duo winnability gate (Trần Phong Lv.1 + Kha Vân ONLY)
  {
    const d01h19 = ALL_EPISODES.find((e) => e.id === 'D01H19');
    if (!d01h19?.battlePack) {
      fail('STUDIO_GOVERNANCE', 'D01H19 missing battlePack!');
    } else {
      const mkCtx = () => ({
        save(){}, restore(){}, translate(){}, scale(){}, rotate(){},
        clearRect(){}, fillRect(){}, strokeRect(){}, beginPath(){}, closePath(){},
        moveTo(){}, lineTo(){}, arc(){}, ellipse(){}, roundRect(){},
        fill(){}, stroke(){}, clip(){}, drawImage(){}, fillText(){}, strokeText(){},
        measureText: (t) => ({ width: String(t || '').length * 8 }),
        createLinearGradient: () => ({ addColorStop(){} }),
        createRadialGradient: () => ({ addColorStop(){} }),
        setTransform(){}, resetTransform(){}, setLineDash(){},
      });
      const mkCanvas = { width: 756, height: 1344, getContext: mkCtx, style: {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 756, height: 1344, right: 756, bottom: 1344 }) };
      const eng = new BattleEngine(mkCanvas, null, { playSfx(){}, playHit(){}, playSkill(){}, playVictory(){}, playDefeat(){} }, { onHudUpdate(){}, onBattleEnd(){}, onSkillBanner(){} });
      eng.start(d01h19.battlePack, 1, null, 'D01H19', () => {}, {
        members: [],
        includeKv: true,
        heroAppearance: resolveHeroAppearance({ chapter: 1, epId: 'D01H19', sect: null, hasChosenSect: false }),
      });
      let ticks = 0;
      while (!eng.state?.over && ticks < 800) { eng.update(0.15); ticks++; }
      const wonLv1 = Boolean(eng.state?.over && eng.state?.won);
      if (!wonLv1) {
        fail('STUDIO_GOVERNANCE', `D01H19 Ch.1 Boss is UNWINNABLE for Trần Phong Lv.1 + Kha Vân only! (over=${eng.state?.over}, won=${eng.state?.won}, ticks=${ticks})`);
      }
      stats.ch1BossLv1DuoWin = wonLv1;

  // 10) v2.48.3 Hero Stats 1:1 Sync Gate (Character Info UI prog.fullStats === BattleEngine hero.stats)
  {
    const testSave = { level: 5, xp: 0, skills: { sect: 'CaiBang', hasChosenSect: true }, equippedGear: {}, attributes: {} };
    const testProg = computeHeroProgression(testSave);
    const epSample = ALL_EPISODES.find((e) => e.id === 'D01H19') || ALL_EPISODES[0];
    const mkCtx2 = () => ({
      save(){}, restore(){}, translate(){}, scale(){}, rotate(){},
      clearRect(){}, fillRect(){}, strokeRect(){}, beginPath(){}, closePath(){},
      moveTo(){}, lineTo(){}, arc(){}, ellipse(){}, roundRect(){},
      fill(){}, stroke(){}, clip(){}, drawImage(){}, fillText(){}, strokeText(){},
      measureText: (t) => ({ width: String(t || '').length * 8 }),
      createLinearGradient: () => ({ addColorStop(){} }),
      createRadialGradient: () => ({ addColorStop(){} }),
      setTransform(){}, resetTransform(){}, setLineDash(){},
    });
    const mkCv2 = { width: 756, height: 1344, getContext: mkCtx2, style: {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 756, height: 1344, right: 756, bottom: 1344 }) };
    const eng2 = new BattleEngine(mkCv2, null, { playSfx(){}, playHit(){}, playSkill(){}, playVictory(){}, playDefeat(){} }, { onHudUpdate(){}, onBattleEnd(){}, onSkillBanner(){} });
    eng2.start(epSample.battlePack, testSave.level, null, epSample.id, () => {}, { prog: testProg, members: [], includeKv: true });
    const hUnit = eng2.combat?.units?.find((u) => u.id === 'hero');
    const synced = hUnit && hUnit.stats.maxHp === testProg.fullStats.maxHp && hUnit.stats.physicalAtk === testProg.fullStats.physicalAtk;
    if (!synced) {
      fail('STUDIO_GOVERNANCE', `Hero stats mismatch UI vs Battle! UI HP=${testProg.fullStats.maxHp}/ATK=${testProg.fullStats.physicalAtk} vs Battle HP=${hUnit?.stats?.maxHp}/ATK=${hUnit?.stats?.physicalAtk}`);
    }
    stats.heroStatsSynced1to1 = Boolean(synced);
  }
    }
    for (const rel of [
      'assets/images/chibi/ha_lap.webp',
      'assets/images/portraits/ha_lap.webp',
      'assets/images/chibi/bau_rach.webp',
      'assets/images/portraits/bau_rach.webp',
      'assets/images/companions/companion_01.webp',
      'assets/images/chibi/companion_01.webp',
      'assets/images/signatures/sig_companion_01.webp',
    ]) {
      const fp = path.join(ROOT, rel);
      if (!fs.existsSync(fp) || fs.statSync(fp).size < 4096) {
        fail('STUDIO_GOVERNANCE', `Required updated Ch.1 art missing or too small: ${rel}`);
      }
    }
  }

  // 11) v2.49.0 Lôi Nam Swordsman Canon Gate (0 staff/bổng leaks for Lôi Nam across story/skills/sig/lore)
  let loiNamStaffLeaks = 0;
  {
    const loiCheckFiles = [
      'src/data/SignatureWeaponsData.js',
      'src/data/CharacterKits7.js',
      'src/data/stories/CompanionLorePart1.js',
      'src/data/BondsData.js',
      'src/data/DaiVietStoryData.js',
      'src/data/DaiVietCombatStory.js',
      'src/data/BattleScriptsPart1.js',
      'src/data/BattleScriptsPart2.js',
      'src/data/StoryWorldBible.js',
      'src/data/ThinhVoChapter.js',
      'src/data/MaiTuocPhongBanter100.js',
      ...fs.readdirSync(path.join(ROOT, 'src/data/dai-viet')).filter((f) => f.endsWith('.js')).map((f) => 'src/data/dai-viet/' + f),
    ];
    const staffRe = /(cây côn|thiết côn|côn trúc|côn sắt|trường côn|cán côn|đòn côn|đường côn|vung côn|xoay côn|cầm côn|thu côn|thử côn|đối côn|so côn|côn pháp|đả cẩu bổng|trúc bổng|xoay bổng|cây bổng|bổng hộ hành|bổng giữ đường)(?![a-zà-ỹ])/i;
    for (const rel of loiCheckFiles) {
      const lines = fs.readFileSync(path.join(ROOT, rel), 'utf8').split('\n');
      for (let i = 0; i < lines.length; i++) {
        const ln = lines[i];
        if (/(Lôi Nam|companion_01)/i.test(ln) && staffRe.test(ln)) {
          if (/Hùng Côn/i.test(ln) && !/Lôi Nam[^~|]*(cây côn|côn trúc|côn sắt|côn pháp|đòn côn|đường côn|vung côn|xoay côn|cầm côn|thu côn|cán côn)/i.test(ln)) continue;
          if (/đám huynh đệ giữ bến[^|]*vung côn/i.test(ln)) continue;
          if (/Đỡ cây thiết côn lên, vỗ vai ông/i.test(ln)) continue;
          loiNamStaffLeaks++;
          fail('STUDIO_GOVERNANCE', `Lôi Nam staff/bổng leak in ${rel}:${i + 1}`);
        }
      }
    }
  }
  stats.loiNamStaffLeaks = loiNamStaffLeaks;

  // 12) v2.50.0 Strict Story-Locked Squad & Canonical Opponent Gate (D07H05, D22H07, D22H16, D24H14, D28H08)
  {
    const gachaSave = {
      level: 14,
      xp: 0,
      skills: { sect: 'CaiBang', hasChosenSect: true },
      ownedCompanions: ['companion_01', 'companion_03', 'companion_08', 'companion_45', 'companion_58', 'companion_10', 'companion_56', 'companion_59'],
      battleSquad: ['companion_01', 'companion_08', 'companion_45', 'companion_03', 'companion_58'],
      equippedGear: {},
      attributes: {},
    };
    const mustVerify = [
      { id: 'D07H05', expectKv: false, expectAllies: ['companion_08'], expectEnemySprites: ['companion_01'], strict: true },
      { id: 'D07H03', expectKv: false, expectAllies: ['companion_08'], expectEnemySprites: null, strict: true },
      { id: 'D22H07', expectKv: false, expectAllies: ['companion_01'], expectEnemySprites: ['thiet_dien_quy'], strict: true },
      { id: 'D22H16', expectKv: false, expectAllies: [], expectEnemySprites: ['cao_le'], strict: true },
      { id: 'D28H08', expectKv: false, expectAllies: [], expectEnemySprites: ['companion_19'], strict: true },
    ];
    let verifiedCount = 0;
    for (const chk of mustVerify) {
      const ep = ALL_EPISODES.find((e) => e.id === chk.id);
      if (!ep || !ep.battlePack) {
        fail('STUDIO_GOVERNANCE', `Canonical duel episode missing battlePack: ${chk.id}`);
        continue;
      }
      const p = resolveStoryPartyForEpisode(ep, gachaSave, COMPANIONS);
      const alliesMatch = JSON.stringify(p.effectiveCompanionIds) === JSON.stringify(chk.expectAllies);
      if (p.strictStorySquad !== chk.strict || p.includeKv !== chk.expectKv || !alliesMatch) {
        fail('STUDIO_GOVERNANCE', `${chk.id} squad lock mismatch: got strict=${p.strictStorySquad}, kv=${p.includeKv}, allies=${p.effectiveCompanionIds.join(',')}`);
        continue;
      }
      if (chk.expectEnemySprites) {
        const gotSprites = (ep.battlePack.enemies || []).map((e) => e.sprite);
        if (JSON.stringify(gotSprites) !== JSON.stringify(chk.expectEnemySprites) || !ep.battlePack.exactEnemies) {
          fail('STUDIO_GOVERNANCE', `${chk.id} enemy mismatch: got [${gotSprites.join(',')}] exact=${ep.battlePack.exactEnemies}`);
          continue;
        }
      }
      verifiedCount++;
    }
    // Live BattleEngine board verification for D07H05 (must be EXACTLY 2 home [Trần Phong, Mai Tước] vs 1 enemy [Lôi Nam companion_01], no nextBossWave)
    const ep0705 = ALL_EPISODES.find((e) => e.id === 'D07H05');
    const p0705 = resolveStoryPartyForEpisode(ep0705, gachaSave, COMPANIONS);
    const mkCtx3 = () => ({
      save(){}, restore(){}, translate(){}, scale(){}, rotate(){},
      clearRect(){}, fillRect(){}, strokeRect(){}, beginPath(){}, closePath(){},
      moveTo(){}, lineTo(){}, arc(){}, ellipse(){}, roundRect(){},
      fill(){}, stroke(){}, clip(){}, drawImage(){}, fillText(){}, strokeText(){},
      measureText: (t) => ({ width: String(t || '').length * 8 }),
      createLinearGradient: () => ({ addColorStop(){} }),
      createRadialGradient: () => ({ addColorStop(){} }),
      setTransform(){}, resetTransform(){}, setLineDash(){},
    });
    const mkCv3 = { width: 756, height: 1344, getContext: mkCtx3, style: {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 756, height: 1344, right: 756, bottom: 1344 }) };
    const eng3 = new BattleEngine(mkCv3, null, { playSfx(){}, playHit(){}, playSkill(){}, playVictory(){}, playDefeat(){} }, { onHudUpdate(){}, onBattleEnd(){}, onSkillBanner(){} });
    const members0705 = p0705.effectiveCompanionIds.map((cid) => {
      const c = COMPANIONS.find((x) => x.id === cid);
      return { id: cid, name: c.name, sect: c.sect, role: c.role, stars: 1, cell: { x: 1, y: 2 } };
    });
    eng3.start(ep0705.battlePack, gachaSave.level, { hero: { x: 2, y: 1 } }, ep0705.id, () => {}, {
      includeKv: p0705.includeKv,
      members: members0705,
      prog: computeHeroProgression(gachaSave),
    });
    const home0705 = eng3.combat.units.filter((u) => u.team === 'home');
    const enemy0705 = eng3.combat.units.filter((u) => u.team === 'enemy');
    if (home0705.length !== 2 || enemy0705.length !== 1 || enemy0705[0].characterId !== 'companion_01' || eng3.combat.nextBossWave !== null) {
      fail('STUDIO_GOVERNANCE', `D07H05 live board wrong: home=${home0705.length}, enemy=${enemy0705.length} (${enemy0705[0]?.characterId}), wave=${Boolean(eng3.combat.nextBossWave)}`);
    }
    stats.strictStoryDuelsVerified = verifiedCount;

    // v2.51.0 Regression Gate 1: Verify 7 pinned faction-exact story episodes
    const expectedFactions = [
      ['D06H06', 'hac_anh'],
      ['D06H18', 'hac_anh'],
      ['D11H04', 'son_tac'],
      ['D14H19', 'hac_anh'],
      ['D16H16', 'hac_anh'],
      ['D17H04', 'bac_trieu'],
      ['D19H19', 'hac_anh'],
    ];
    let factionExactMatches = 0;
    for (const [epId, expectFac] of expectedFactions) {
      const ep = ALL_EPISODES.find((e) => e.id === epId);
      const gotFac = ep?.battlePack?.factionId;
      if (gotFac !== expectFac) {
        fail('STUDIO_GOVERNANCE', `${epId} faction mismatch: expected ${expectFac}, got ${gotFac}`);
      } else {
        factionExactMatches++;
      }
    }
    stats.factionExactMatches = factionExactMatches;

    // v2.51.0 Regression Gate 2: Verify region3_vault roof/beams are blocked while hall floor is walkable
    const roofBlocked = !isWalkablePoint('region3_vault', 180, 360) && !isWalkablePoint('region3_vault', 380, 390);
    const floorWalkable = isWalkablePoint('region3_vault', 350, 620) && isWalkablePoint('region3_vault', 350, 1020);
    if (!roofBlocked || !floorWalkable) {
      fail('STUDIO_GOVERNANCE', `region3_vault walkability regression: roofBlocked=${roofBlocked}, floorWalkable=${floorWalkable}`);
    }
    stats.vaultRoofBlocked = roofBlocked && floorWalkable;

    // v2.52.0 Regression Gate: Verify MapAtmosphere (Fire, Fog, Clouds, Wind) across all scenes
    const sceneList = Object.values(SCENES);
    let fireScenes = 0, fogScenes = 0, cloudScenes = 0, windScenes = 0, atmoVerified = 0;
    const mockAtmoCtx = {
      save(){}, restore(){}, translate(){}, rotate(){},
      beginPath(){}, closePath(){}, moveTo(){}, lineTo(){},
      quadraticCurveTo(){}, bezierCurveTo(){}, arc(){}, ellipse(){},
      fill(){}, stroke(){},
      createRadialGradient: () => ({ addColorStop(){} }),
      createLinearGradient: () => ({ addColorStop(){} }),
    };
    const mockSparks = [{ x: 0, y: -10, life: 0.3, size: 2 }];
    for (const sc of sceneList) {
      const cfg = SCENE_ATMOSPHERE[sc.id];
      if (!cfg) {
        fail('STUDIO_GOVERNANCE', `Scene '${sc.id}' missing entry in SCENE_ATMOSPHERE`);
        continue;
      }
      if (cfg.fires && cfg.fires.length) fireScenes++;
      if (cfg.fog) fogScenes++;
      if (cfg.clouds) cloudScenes++;
      if (cfg.wind) windScenes++;
      renderAtmosphereGround(mockAtmoCtx, sc, 12345, mockSparks);
      renderAtmosphereSky(mockAtmoCtx, sc, 12345);
      atmoVerified++;
    }
    if (!fireScenes || !fogScenes || !cloudScenes || !windScenes) {
      fail('STUDIO_GOVERNANCE', `Missing atmosphere layer: fire=${fireScenes} fog=${fogScenes} clouds=${cloudScenes} wind=${windScenes}`);
    }
    stats.atmosphereScenesVerified = atmoVerified;

    // v2.53.0 Regression Gate: Story Polish, Weapon Canon, No Meta Leaks & Choreography Integrity
    const INDOOR_SCENES_V253 = new Set(['filmset', 'forge', 'region2_hall', 'region3_vault', 'region3_prison', 'region6_command']);
    const dirV253 = new SceneDirector();
    let peacefulSpawnBugs = 0;
    let overlappingCastActors = 0;
    let badCutsceneCaptions = 0;
    let storyPolishLeaks = 0;
    const META_OR_CANON_LEAK_RE = /hắc lôi thương|mũi thương hắc lôi|khói súng|bá tư|hồi chương một|cuối chương một|của chương một|chương 15–16|đuôi côn|gậy của lão|ăn đủ gậy|ăn vài gậy/i;
    for (const ep of ALL_EPISODES) {
      const pTmp = { x: 0, y: 0, z: 0, alpha: 1, facingX: 1, walkPhase: 0 };
      const res = dirV253.setupEpisode(ep, pTmp);
      const sc = dirV253.scene;
      const cast = dirV253.actors || [];

      if (ep.chapter >= 24 && ep.chapter <= 25 && ep.kind === 'story') {
        if (cast.some((a) => /^(victim_|captive_|shadow_peek)/.test(a.id || ''))) {
          peacefulSpawnBugs++;
          fail('STUDIO_GOVERNANCE', `Peaceful ep ${ep.id} spawned inappropriate crime/hostage/spy actor`);
        }
      }
      for (let i = 0; i < cast.length; i++) {
        for (let j = i + 1; j < cast.length; j++) {
          if (Math.hypot(cast[i].x - cast[j].x, cast[i].y - cast[j].y) < 28) {
            overlappingCastActors++;
            fail('STUDIO_GOVERNANCE', `Overlapping cast actors in ${ep.id}: ${cast[i].id} & ${cast[j].id}`);
          }
        }
      }
      const csKeys = [dirV253.triggerZone?.cutscene, res?.autoCutscene].filter(Boolean);
      for (const csKey of csKeys) {
        const dSim = new SceneDirector();
        const pSim = { x: 0, y: 0, z: 0, alpha: 1, facingX: 1, walkPhase: 0 };
        dSim.setupEpisode(ep, pSim);
        dSim.startCutscene(csKey, pSim, null, () => {});
        const csObj = dSim.cutscene;
        if (csObj) {
          for (const ev of csObj.events || []) {
            ev.fn();
            const cap = csObj.caption || '';
            if (sc.id !== 'region3_vault' && /mật các/i.test(cap)) {
              badCutsceneCaptions++;
              fail('STUDIO_GOVERNANCE', `Non-vault scene ${ep.id} (${sc.id}) emitted vault caption: ${cap}`);
            }
            if (INDOOR_SCENES_V253.has(sc.id) && /gió cát|sườn núi|mái ngói/i.test(cap)) {
              badCutsceneCaptions++;
              fail('STUDIO_GOVERNANCE', `Indoor scene ${ep.id} (${sc.id}) emitted outdoor caption: ${cap}`);
            }
          }
        }
      }
      for (const row of [...(ep.lines || []), ...(ep.aftermath || [])]) {
        const txt = Array.isArray(row) ? String(row[1] || '') : String(row?.text || '');
        if (META_OR_CANON_LEAK_RE.test(txt)) {
          storyPolishLeaks++;
          fail('STUDIO_GOVERNANCE', `Story polish/canon leak in ${ep.id}: ${txt.slice(0, 90)}`);
        }
      }
    }
    if ((CHAPTER_CUTSCENES || []).length < 28) {
      fail('STUDIO_GOVERNANCE', `Expected >= 28 chapter cutscenes in ChapterCutscenesData.js, got ${CHAPTER_CUTSCENES?.length}`);
    }
    stats.peacefulSpawnBugs = peacefulSpawnBugs;
    stats.overlappingCastActors = overlappingCastActors;
    stats.badCutsceneCaptions = badCutsceneCaptions;
    stats.storyPolishLeaks = storyPolishLeaks;
    stats.chapterCutscenesCount = (CHAPTER_CUTSCENES || []).length;

    // v2.54.0 Regression Gate: Sub-Map Topology, Portal Symmetry/Safety, A* Reachability & Day/Night Atmosphere
    let portalOverlapsV254 = 0;
    let spawnInReturnPortalV254 = 0;
    let asymmetricPortalsV254 = 0;
    let unreachableNavPairsV254 = 0;
    const PLAYABLE_LOCAL_SCENES = Object.keys(MAP_NAV_DATA).filter(
      (id) => !['world', 'dynamic', 'free_roam', 'filmset'].includes(id)
    );
    for (const sid of PLAYABLE_LOCAL_SCENES) {
      const sc = SCENES[sid];
      const nav = MAP_NAV_DATA[sid];
      const portals = nav.portals || [];
      const facs = SCENE_FACILITIES[sid] || [];

      for (let i = 0; i < portals.length; i++) {
        for (let j = i + 1; j < portals.length; j++) {
          if (Math.hypot(portals[i].x - portals[j].x, portals[i].y - portals[j].y) < 90) {
            portalOverlapsV254++;
            fail('STUDIO_GOVERNANCE', `Portal-portal overlap in ${sid}: ${portals[i].id} & ${portals[j].id}`);
          }
        }
        for (const f of facs) {
          if (Math.hypot(portals[i].x - f.x, portals[i].y - f.y) < 90) {
            portalOverlapsV254++;
            fail('STUDIO_GOVERNANCE', `Portal-facility overlap in ${sid}: ${portals[i].id} & ${f.id}`);
          }
        }
      }

      for (const pt of portals) {
        const dstNav = MAP_NAV_DATA[pt.toScene];
        const dstSc = SCENES[pt.toScene];
        if (!dstNav || !dstSc) {
          asymmetricPortalsV254++;
          fail('STUDIO_GOVERNANCE', `Portal ${sid}:${pt.id} targets missing scene ${pt.toScene}`);
          continue;
        }
        if (isWalkablePoint(sid, pt.x, pt.y, 12, sc.bounds) === false) {
          fail('STUDIO_GOVERNANCE', `Portal ${sid}:${pt.id} at (${pt.x},${pt.y}) is unwalkable`);
        }
        if (isWalkablePoint(pt.toScene, pt.spawnX, pt.spawnY, 12, dstSc.bounds) === false) {
          fail('STUDIO_GOVERNANCE', `Portal ${sid}:${pt.id} arrival spawn (${pt.spawnX},${pt.spawnY}) in ${pt.toScene} is unwalkable`);
        }
        const dstPortals = dstNav.portals || [];
        if (!dstPortals.some((dp) => dp.toScene === sid)) {
          asymmetricPortalsV254++;
          fail('STUDIO_GOVERNANCE', `One-way asymmetric portal ${sid} -> ${pt.toScene} (${pt.id})`);
        }
        for (const dp of dstPortals) {
          const minSafe = (dp.r || 44) + 20;
          if (Math.hypot(pt.spawnX - dp.x, pt.spawnY - dp.y) < minSafe) {
            spawnInReturnPortalV254++;
            fail('STUDIO_GOVERNANCE', `Portal ${sid}:${pt.id} spawns inside ${pt.toScene}:${dp.id} trigger zone`);
          }
        }
      }

      const nodes = [
        ...portals.map((p) => ({ label: p.id, x: p.x, y: p.y })),
        ...facs.map((f) => ({ label: f.id, x: f.x, y: f.y })),
      ];
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          const pathPts = findPath(sid, a.x, a.y, b.x, b.y, sc.bounds);
          let prev = { x: a.x, y: a.y };
          let segBlocked = false;
          for (const wp of pathPts) {
            const dist = Math.hypot(wp.x - prev.x, wp.y - prev.y);
            const steps = Math.max(2, Math.ceil(dist / 12));
            for (let s = 1; s < steps; s++) {
              const px = prev.x + (wp.x - prev.x) * (s / steps);
              const py = prev.y + (wp.y - prev.y) * (s / steps);
              if (isWalkablePoint(sid, px, py, 6, sc.bounds) === false) {
                segBlocked = true;
                break;
              }
            }
            if (segBlocked) break;
            prev = wp;
          }
          if (segBlocked || Math.hypot(prev.x - b.x, prev.y - b.y) > 45) {
            unreachableNavPairsV254++;
            fail('STUDIO_GOVERNANCE', `Unreachable A* pair in ${sid}: ${a.label} -> ${b.label}`);
          }
        }
      }
    }

    const bfsChecks = [
      ['forge', 'region7_dawn'],
      ['region2_hall', 'region3_prison'],
      ['region2_mountain', 'region3_dock'],
      ['region5_refuge', 'region4_haivan'],
    ];
    let bfsRoutesVerified = 0;
    for (const [fromId, toId] of bfsChecks) {
      const route = findSceneRoute(fromId, toId);
      const firstPt = findNextPortalToward(fromId, toId);
      if (!route || !route.length || !firstPt) {
        fail('STUDIO_GOVERNANCE', `BFS inter-map route failed: ${fromId} -> ${toId}`);
      } else {
        bfsRoutesVerified++;
      }
    }

    // Verify all 4 lighting modes execute cleanly in MapAtmosphere & SceneDirector.renderLighting
    const mockLightCtx = {
      ...mockAtmoCtx,
      fillRect(){},
    };
    for (const mode of ['day', 'dusk', 'night', 'storm']) {
      for (const sc of [SCENES.inn, SCENES.region4_haivan, SCENES.region6_command, SCENES.region7_dawn]) {
        renderAtmosphereGround(mockLightCtx, sc, 24680, mockSparks, mode);
        renderAtmosphereSky(mockLightCtx, sc, 24680, mode);
        dirV253.scene = sc;
        dirV253.lighting = mode;
        dirV253.renderLighting(mockLightCtx, sc.worldW, sc.worldH);
      }
    }

    stats.portalOverlapsV254 = portalOverlapsV254;
    stats.spawnInReturnPortalV254 = spawnInReturnPortalV254;
    stats.asymmetricPortalsV254 = asymmetricPortalsV254;
    stats.unreachableNavPairsV254 = unreachableNavPairsV254;
    stats.bfsRoutesVerified = bfsRoutesVerified;

    // v2.55.0 Regression Gate: Economy Anti-Exploit, Save Persistence, AFK Battle UI & Ch.2 Boss Balance
    {
      // 1) Economy daily quotas & zero infinite fishing silver loop
      if (!(FISHING_DAILY_LIMIT > 0 && FISHING_DAILY_LIMIT <= 15 && MAZE_DAILY_RUNS > 0 && ESCORT_DAILY_LIMIT > 0 && ARENA_DAILY_REWARD_LIMIT > 0 && BOUNTY_DAILY_LIMIT > 0)) {
        fail('STUDIO_GOVERNANCE', `Invalid daily economy caps: fish=${FISHING_DAILY_LIMIT}, maze=${MAZE_DAILY_RUNS}, escort=${ESCORT_DAILY_LIMIT}, arena=${ARENA_DAILY_REWARD_LIMIT}, bounty=${BOUNTY_DAILY_LIMIT}`);
      }
      const premiumWeights = FISH_TABLE.map((f) => f.weight * (f.rarity !== 'Thường' ? 2.0 : 1));
      const totalPremiumW = premiumWeights.reduce((a, b) => a + b, 0);
      const expectedPremiumSilver = FISH_TABLE.reduce((acc, f, idx) => acc + f.silver * (premiumWeights[idx] / totalPremiumW), 0);
      if (!Number.isFinite(expectedPremiumSilver) || expectedPremiumSilver >= FISHING_PREMIUM_COST) {
        fail('STUDIO_GOVERNANCE', `Fishing premium bait infinite silver exploit detected: E[silver]=${expectedPremiumSilver} >= cost ${FISHING_PREMIUM_COST}`);
      }

      // 2) Gear enhance ownership & sellGearItem ghost enhance cleanup
      const sampleGear = ALL_GEAR.find((g) => g.slot === 'weapon' && g.id !== 'starter_blade') || ALL_GEAR[0];
      const gearTestSave = { silver: 500, ownedGear: [], equipped: {}, gearEnhance: {} };
      const unownedEnh = enhanceGearItem(gearTestSave, sampleGear.id);
      if (unownedEnh.ok) {
        fail('STUDIO_GOVERNANCE', `enhanceGearItem allowed enhancing unowned item ${sampleGear.id}!`);
      }
      gearTestSave.ownedGear.push(sampleGear.id);
      const ownedEnh = enhanceGearItem(gearTestSave, sampleGear.id);
      if (!ownedEnh.ok || getGearEnhanceLevel(gearTestSave, sampleGear.id) !== 1) {
        fail('STUDIO_GOVERNANCE', `enhanceGearItem failed on owned item ${sampleGear.id}: ${ownedEnh.reason}`);
      }
      const sellRes = sellGearItem(gearTestSave, sampleGear.id);
      if (!sellRes.ok || getGearEnhanceLevel(gearTestSave, sampleGear.id) !== 0) {
        fail('STUDIO_GOVERNANCE', `sellGearItem leaked gearEnhance after selling last copy of ${sampleGear.id}!`);
      }

      // 3) Save persistence & anti-replay hooks in src/main.js
      for (const token of [
        'compStars',
        'compShards',
        'gearEnhance',
        'signatureWeapons',
        'ensureDailyEconomyQuotas',
        'weeklyBossClaimed',
        'estimateSquadCombatPower',
        'onDefeatShortcut',
      ]) {
        if (!mainJsTxt.includes(token)) {
          fail('STUDIO_GOVERNANCE', `src/main.js missing v2.55.0 economy/save/QoL hook: ${token}`);
        }
      }

      // 4) AFK Arena Battle UI & Larger Sprites checks
      const indexHtmlV255 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
      const rendererTxtV255 = fs.readFileSync(path.join(ROOT, 'src/ui/BattleRenderer.js'), 'utf8');
      if (!indexHtmlV255.includes('id="btn-battle-buffs"') || !indexHtmlV255.includes('battle-title-stack')) {
        fail('STUDIO_GOVERNANCE', 'index.html missing v2.55.0 AFK Arena battle stage/buff popover markup');
      }
      if (!cssTxt.includes('.prep-power-box') || !cssTxt.includes('.defeat-coach-bar')) {
        fail('STUDIO_GOVERNANCE', 'css/game.css missing v2.55.0 readiness meter or defeat coaching styles');
      }
      if (!/afkPortrait\s*\?\s*216/.test(rendererTxtV255)) {
        fail('STUDIO_GOVERNANCE', 'src/ui/BattleRenderer.js missing enlarged AFK portrait fighter height (216px)');
      }

      // 5) Progression Balance Gate on Ch.2 Boss (D02H18):
      // Story-Only Lv.2 must be blocked (side systems matter), while Active Lv.3 squad must win (no unwinnable wall).
      const d02h18 = ALL_EPISODES.find((e) => e.id === 'D02H18');
      if (!d02h18?.battlePack) {
        fail('STUDIO_GOVERNANCE', 'D02H18 missing battlePack!');
      } else {
        const runD02Sim = (saveCfg, mealBuff) => {
          const prog = computeHeroProgression(saveCfg);
          const party = resolveStoryPartyForEpisode(d02h18, saveCfg, COMPANIONS);
          const members = (party.effectiveCompanionIds || []).map((cid, idx) => {
            const c = COMPANIONS.find((x) => x.id === cid);
            return {
              id: cid,
              name: c?.name || cid,
              sect: c?.sect || 'CaiBang',
              role: c?.role || 'Sát Thương',
              stars: saveCfg.compStars?.[cid] || 1,
              cell: { x: idx === 0 ? 1 : 0, y: idx % 3 },
            };
          });
          const sy = computeSquadSynergies(saveCfg.skills.sect, members.map((m) => m.id));
          const bc = resolveActiveBondCombo(members.map((m) => m.id));
          const mkCv = { width: 756, height: 1344, getContext: mkCtx3, style: {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 756, height: 1344, right: 756, bottom: 1344 }) };
          const eng = new BattleEngine(mkCv, null, { playSfx(){}, playHit(){}, playSkill(){}, playVictory(){}, playDefeat(){} }, { onHudUpdate(){}, onBattleEnd(){}, onSkillBanner(){} });
          eng.start(d02h18.battlePack, saveCfg.level, { hero: { x: 2, y: 1 } }, 'D02H18', () => {}, {
            prog,
            includeKv: party.includeKv,
            members,
            squadSynergy: sy,
            bondCombo: bc,
            mealBuff,
            heroAppearance: resolveHeroAppearance({ chapter: 2, epId: 'D02H18', sect: 'CaiBang', hasChosenSect: false }),
          });
          let ticks = 0;
          while (!eng.state?.over && ticks < 2400) { eng.update(0.15); ticks++; }
          return Boolean(eng.state?.over && eng.state?.won);
        };
        const storyOnlyCh2Save = {
          level: 2, forgeLv: 0,
          ownedGear: ['starter_blade', 'starter_robe', 'starter_boots', 'relic_zippo'],
          equipped: { weapon: 'starter_blade', armor: 'starter_robe', boots: 'starter_boots', relic: 'relic_zippo' },
          gearEnhance: {}, attributes: { canCot: 0, khiHai: 0, kinhLuc: 0, ngoTinh: 0, thanPhap: 0, coDuyen: 0 },
          allocatedSkills: [], skills: { sect: 'CaiBang', hasChosenSect: false, atkLv: 0, hpLv: 0, critLv: 0, ultLv: 0 },
          recruited: ['kha_van', 'companion_01'], battleSquad: ['companion_01'], compStars: { companion_01: 1 },
        };
        const activeEq = {};
        const activeOwned = ['starter_blade', 'starter_robe', 'starter_boots', 'relic_zippo'];
        const activeEnh = {};
        for (const slot of ['weapon', 'helmet', 'armor', 'boots', 'accessory', 'relic']) {
          const cands = ALL_GEAR.filter((g) => g.slot === slot && (g.tier || 1) <= 1);
          if (cands.length) {
            const best = cands[cands.length - 1];
            activeOwned.push(best.id);
            activeEq[slot] = best.id;
            activeEnh[best.id] = 2;
          }
        }
        const activeCh2Save = {
          level: 3, forgeLv: 2, ownedGear: activeOwned, equipped: activeEq, gearEnhance: activeEnh,
          attributes: { canCot: 2, khiHai: 0, kinhLuc: 2, ngoTinh: 0, thanPhap: 0, coDuyen: 0 },
          allocatedSkills: [], skills: { sect: 'CaiBang', hasChosenSect: false, atkLv: 1, hpLv: 1, critLv: 0, ultLv: 0 },
          recruited: ['kha_van', 'companion_01'], battleSquad: ['companion_01'], compStars: { companion_01: 2 },
        };
        const storyOnlyWonCh2 = runD02Sim(storyOnlyCh2Save, null);
        const activeWonCh2 = runD02Sim(activeCh2Save, { atkPct: 0.12, defPct: 0.12, hpPct: 0.10 });
        if (storyOnlyWonCh2) {
          fail('STUDIO_GOVERNANCE', 'Ch.2 Boss D02H18 was trivially beaten by Story-Only Lv.2 without upgrades!');
        }
        if (!activeWonCh2) {
          fail('STUDIO_GOVERNANCE', 'Ch.2 Boss D02H18 is unwinnable for Active Lv.3 squad with basic Forge/Gear/Meal!');
        }
        stats.storyOnlyCh2BossBlocked = !storyOnlyWonCh2;
        stats.activeCh2BossWin = activeWonCh2;
      }
      stats.fishingExpectedPremiumSilver = Number(expectedPremiumSilver.toFixed(2));
      stats.economyExploitChecksPassed = true;
    }

    // v2.56.0 Regression Gate: Pack A (Journal Lock, JSON Save Hardening, Auto-Equip, TeamAdvisor, HUD Red-Dots, Battle Pause/Inspect/Telegraph)
    {
      // 1) Auto-Equip Best Gear & Better-Gear Detection
      const weaponsSorted = ALL_GEAR.filter((g) => g.slot === 'weapon').sort((a, b) => (a.stats?.physicalAtk || a.stats?.atk || 0) - (b.stats?.physicalAtk || b.stats?.atk || 0));
      const weakWep = weaponsSorted[0];
      const strongWep = weaponsSorted[weaponsSorted.length - 1];
      const eqSave = {
        ownedGear: [weakWep.id, strongWep.id],
        equipped: { weapon: weakWep.id },
        gearEnhance: {},
      };
      if (!hasBetterGearInBag(eqSave)) {
        fail('STUDIO_GOVERNANCE', `hasBetterGearInBag failed to detect stronger weapon ${strongWep.id} over ${weakWep.id}`);
      }
      const eqRes = autoEquipBestGear(eqSave);
      if (!eqRes.ok || eqSave.equipped.weapon !== strongWep.id || hasBetterGearInBag(eqSave)) {
        fail('STUDIO_GOVERNANCE', `autoEquipBestGear did not equip ${strongWep.id} cleanly`);
      }

      // 2) TeamAdvisor Squad & Collision-Free 4x4 Formation
      const advSave = {
        recruited: ['kha_van', 'companion_01', 'companion_03', 'companion_08', 'companion_53', 'companion_54'],
        compStars: { companion_01: 3, companion_03: 2, companion_08: 2 },
        skills: { sect: 'CaiBang' },
      };
      const recIds = recommendBattleSquad(advSave, COMPANIONS, 4);
      if (!recIds.length || recIds.length > 4) {
        fail('STUDIO_GOVERNANCE', `recommendBattleSquad returned invalid count: ${recIds.length}`);
      }
      const mockDesc = [
        { key: 'hero', isHero: true, role: 'Đấu Sĩ' },
        { key: 'kv', role: 'Hỗ Trợ / Hồi Phục' },
        ...recIds.map((id) => {
          const c = COMPANIONS.find((x) => x.id === id);
          return { key: id, role: c?.role || 'Sát Thương' };
        }),
      ];
      const cells = recommendFormationCells(mockDesc);
      const cellKeys = new Set(Object.values(cells).map((c) => `${c.x},${c.y}`));
      if (cellKeys.size !== mockDesc.length || cells.hero?.x !== 3) {
        fail('STUDIO_GOVERNANCE', `recommendFormationCells collision or wrong frontline placement: ${JSON.stringify(cells)}`);
      }

      // 3) Battle Pause Freeze & Unit Inspect/Telegraph/DPR Cap
      const d01 = ALL_EPISODES.find((e) => e.id === 'D01H19');
      const mkCvP = { width: 756, height: 1344, getContext: mkCtx3, style: {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 756, height: 1344, right: 756, bottom: 1344 }) };
      const engP = new BattleEngine(mkCvP, null, { playSfx(){}, playHit(){}, playSkill(){}, playVictory(){}, playDefeat(){} }, { onHudUpdate(){}, onBattleEnd(){}, onSkillBanner(){} });
      engP.start(d01.battlePack, 1, null, 'D01H19', () => {}, { includeKv: true, members: [] });
      engP.update(0.15);
      const elapsedBeforePause = engP.combat.elapsed;
      engP.togglePause();
      engP.update(0.45);
      const elapsedWhilePaused = engP.combat.elapsed;
      engP.togglePause();
      engP.update(0.15);
      const elapsedAfterResume = engP.combat.elapsed;
      if (!(elapsedWhilePaused === elapsedBeforePause && elapsedAfterResume > elapsedWhilePaused)) {
        fail('STUDIO_GOVERNANCE', `BattleEngine pause failed: before=${elapsedBeforePause}, paused=${elapsedWhilePaused}, resumed=${elapsedAfterResume}`);
      }
      engP.stop();

      // 4) Wiring checks across index.html, src/main.js, src/ui/BattleRenderer.js, css/game.css
      const htmlV256 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
      const rendV256 = fs.readFileSync(path.join(ROOT, 'src/ui/BattleRenderer.js'), 'utf8');
      if (!htmlV256.includes('id="btn-battle-pause"') || !htmlV256.includes('id="battle-inspect"')) {
        fail('STUDIO_GOVERNANCE', 'index.html missing v2.56.0 #btn-battle-pause or #battle-inspect');
      }
      if (!rendV256.includes('pickUnitAtClient') || !rendV256.includes('bossMpRatio >= 0.82') || !/devicePixelRatio \|\| 1, 2/.test(rendV256)) {
        fail('STUDIO_GOVERNANCE', 'BattleRenderer.js missing v2.56.0 pickUnitAtClient, Boss MP telegraph, or DPR<=2 cap');
      }
      for (const hook of ['SAVE_BACKUP_KEY', 'backupCurrentSave', 'loadBackupSave', 'computeHudRedDots', 'syncHudRedDots', 'autoEquipBestGear', 'recommendBattleSquad', 'clamped > maxReached']) {
        if (!mainJsTxt.includes(hook)) {
          fail('STUDIO_GOVERNANCE', `src/main.js missing v2.56.0 Pack A hook: ${hook}`);
        }
      }
      if (!cssTxt.includes('.has-red-dot') || !cssTxt.includes('.battle-inspect-card') || !cssTxt.includes('.prep-advisor-row')) {
        fail('STUDIO_GOVERNANCE', 'css/game.css missing v2.56.0 Pack A styles');
      }
      stats.packAV256Verified = true;
    }

    // v2.57.0 Regression Gate: Pack B (AFK Idle Chest, Daily Missions, Dialogue Auto/Backlog, Mini-map & 18 Walkable Sub-Map Treasures)
    {
      const tNow = 1770000000000;
      // 1) AFK Idle Chest cap, anti-clock-tamper, and no double-claim
      const afkSave = { sideStats: { afkLastClaimAt: tNow - 2 * 60000 } };
      if (claimAfkChest(afkSave, 5, tNow).ok) {
        fail('STUDIO_GOVERNANCE', 'AFK chest allowed claiming before AFK_MIN_CLAIM_MINUTES!');
      }
      const futureSave = { sideStats: { afkLastClaimAt: tNow + 3600000 } };
      if (computeAfkChestStatus(futureSave, 5, tNow).elapsedMinutes !== 0) {
        fail('STUDIO_GOVERNANCE', 'AFK chest failed to clamp future timestamp tampering!');
      }
      const longSave = { sideStats: { afkLastClaimAt: tNow - 48 * 3600000 } };
      const longSt = computeAfkChestStatus(longSave, 10, tNow);
      if (longSt.elapsedMinutes !== AFK_MAX_MINUTES) {
        fail('STUDIO_GOVERNANCE', `AFK chest exceeded 12h cap: got ${longSt.elapsedMinutes}m vs ${AFK_MAX_MINUTES}m`);
      }
      const claimedAfk = claimAfkChest(longSave, 10, tNow);
      if (!claimedAfk.ok || claimedAfk.silver <= 0 || claimedAfk.fish <= 0 || claimAfkChest(longSave, 10, tNow).ok) {
        fail('STUDIO_GOVERNANCE', 'AFK chest claim or double-claim guard failed!');
      }

      // 2) Daily Missions & Milestones (60đ + 100đ + shards, zero double-claim)
      const dmSave = { recruited: ['kha_van', 'companion_01'], compShards: {}, sideStats: {} };
      for (const m of DAILY_MISSIONS) recordDailyProgress(dmSave, m.key, m.target, tNow);
      for (const m of DAILY_MISSIONS) {
        const r = claimDailyMission(dmSave, m.id, tNow);
        if (!r.ok || claimDailyMission(dmSave, m.id, tNow).ok) {
          fail('STUDIO_GOVERNANCE', `Daily mission claim or double-claim guard failed for ${m.id}`);
        }
      }
      const dmSum = getDailyMissionSummary(dmSave, tNow);
      if (dmSum.points !== 100) {
        fail('STUDIO_GOVERNANCE', `Expected 100 daily points after 5 tasks, got ${dmSum.points}`);
      }
      for (const ms of DAILY_MILESTONES) {
        const mr = claimDailyMilestone(dmSave, ms.id, tNow);
        if (!mr.ok || claimDailyMilestone(dmSave, ms.id, tNow).ok) {
          fail('STUDIO_GOVERNANCE', `Daily milestone claim or double-claim guard failed for ${ms.id}`);
        }
      }
      if ((dmSave.compShards?.companion_01 || 0) < 5) {
        fail('STUDIO_GOVERNANCE', 'Daily milestone 100đ failed to grant +5 companion shards!');
      }

      // 3) All 18 Sub-Map Discovery Treasures: unique IDs, walkable floor, >= 90px clearance from portals/facilities
      const trIds = new Set();
      let unwalkableTreasures = 0;
      for (const tr of SUBMAP_TREASURES) {
        if (trIds.has(tr.id)) fail('STUDIO_GOVERNANCE', `Duplicate treasure ID: ${tr.id}`);
        trIds.add(tr.id);
        const sc = SCENES[tr.sceneId];
        const nav = MAP_NAV_DATA[tr.sceneId];
        if (!sc || !nav) {
          unwalkableTreasures++;
          fail('STUDIO_GOVERNANCE', `Treasure ${tr.id} references invalid scene ${tr.sceneId}`);
          continue;
        }
        if (!isWalkablePoint(tr.sceneId, tr.x, tr.y, 16, sc.bounds)) {
          unwalkableTreasures++;
          fail('STUDIO_GOVERNANCE', `Treasure ${tr.id} at (${tr.x},${tr.y}) in ${tr.sceneId} is unwalkable!`);
        }
        for (const pt of nav.portals || []) {
          if (Math.hypot(tr.x - pt.x, tr.y - pt.y) < 90) {
            unwalkableTreasures++;
            fail('STUDIO_GOVERNANCE', `Treasure ${tr.id} overlaps portal ${pt.id} in ${tr.sceneId}`);
          }
        }
        for (const fac of SCENE_FACILITIES[tr.sceneId] || []) {
          if (Math.hypot(tr.x - fac.x, tr.y - fac.y) < 90) {
            unwalkableTreasures++;
            fail('STUDIO_GOVERNANCE', `Treasure ${tr.id} overlaps facility ${fac.id} in ${tr.sceneId}`);
          }
        }
      }

      // 4) Dialogue Auto-Read, Backlog & Mini-Map wiring checks
      const htmlV257 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
      const owV257 = fs.readFileSync(path.join(ROOT, 'src/engine/OverworldEngine.js'), 'utf8');
      if (!htmlV257.includes('id="dlg-auto"') || !htmlV257.includes('id="dlg-log"') || !htmlV257.includes('id="dlg-history-panel"')) {
        fail('STUDIO_GOVERNANCE', 'index.html missing v2.57.0 dialogue Auto-Read or Backlog controls');
      }
      if (!owV257.includes('_renderMiniMap') || !owV257.includes('_drawTreasureNode') || !owV257.includes('getActiveTreasures')) {
        fail('STUDIO_GOVERNANCE', 'OverworldEngine.js missing v2.57.0 mini-map or hidden treasure renderer');
      }
      for (const hook of ['scheduleDlgAutoAdvance', 'renderDialogueHistory', 'claimAfkChest', 'claimDailyMission', 'onInteractTreasure', 'openedTreasures']) {
        if (!mainJsTxt.includes(hook)) {
          fail('STUDIO_GOVERNANCE', `src/main.js missing v2.57.0 Pack B hook: ${hook}`);
        }
      }
      stats.submapTreasuresVerified = SUBMAP_TREASURES.length;
      stats.unwalkableTreasures = unwalkableTreasures;
      stats.packBV257Verified = true;
    }

    // v2.58.0 Regression Gate: Pack C (Dead-Code Cleanup, Canonical Casebook, Modular CodexCasebookView & New Game+ Scaling)
    {
      // 1) Dead/duplicate files cleanly removed
      for (const deadRel of ['src/engine/FighterMotion.js', 'src/engine/SkillEffects.js', 'src/data/story/chapter01.js', 'src/data/GachaData.js']) {
        if (fs.existsSync(path.join(ROOT, deadRel))) {
          fail('STUDIO_GOVERNANCE', `Dead/duplicate legacy file still exists: ${deadRel}`);
        }
      }
      if (!fs.existsSync(path.join(ROOT, 'src/ui/CodexCasebookView.js'))) {
        fail('STUDIO_GOVERNANCE', 'src/ui/CodexCasebookView.js missing!');
      }

      // 2) Canonical spoiler-free Casebook checks
      const cb1 = getUnlockedCasebook(1, false);
      const cb28 = getUnlockedCasebook(28, false);
      if (CASEBOOK_CLUES.length < 15 || CASEBOOK_THREADS.length < 4) {
        fail('STUDIO_GOVERNANCE', `CasebookData incomplete: clues=${CASEBOOK_CLUES.length}, threads=${CASEBOOK_THREADS.length}`);
      }
      if (cb1.clues.some((c) => c.chapter > 1) || cb1.resolvedThreads !== 0) {
        fail('STUDIO_GOVERNANCE', 'CasebookData leaked future chapter clues or resolved threads at Ch.1!');
      }
      if (cb28.clues.length !== CASEBOOK_CLUES.length || cb28.resolvedThreads !== CASEBOOK_THREADS.length) {
        fail('STUDIO_GOVERNANCE', 'CasebookData did not unlock/resolve all clues & threads at Ch.28!');
      }
      const cbText = fs.readFileSync(path.join(ROOT, 'src/data/CasebookData.js'), 'utf8');
      if (/Bà Tư|Bé Na|Lão Tam|Tiểu Muội|cây côn|thiết côn/i.test(cbText)) {
        fail('STUDIO_GOVERNANCE', 'CasebookData.js contains old prototype names or staff canon leak!');
      }

      // 3) New Game+ gating & Nightmare battle scaling
      if (canStartNewGamePlus({ ngPlusCycle: 0 }, 10) || !canStartNewGamePlus({ ngPlusCycle: 0 }, 28) || canStartNewGamePlus({ ngPlusCycle: 5 }, 28)) {
        fail('STUDIO_GOVERNANCE', 'canStartNewGamePlus eligibility logic failed!');
      }
      const d01Ng = ALL_EPISODES.find((e) => e.id === 'D01H19');
      const mkCvNg = { width: 756, height: 1344, getContext: mkCtx3, style: {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 756, height: 1344, right: 756, bottom: 1344 }) };
      const engNorm = new BattleEngine(mkCvNg, null, { playSfx(){}, playHit(){}, playSkill(){}, playVictory(){}, playDefeat(){} }, { onHudUpdate(){}, onBattleEnd(){}, onSkillBanner(){} });
      engNorm.start(d01Ng.battlePack, 1, null, 'D01H19', () => {}, { includeKv: true, members: [], ngPlusCycle: 0 });
      const normBossHp = engNorm.combat.units.find((u) => u.team === 'enemy')?.stats?.maxHp || 0;
      engNorm.stop();

      const engNg1 = new BattleEngine(mkCvNg, null, { playSfx(){}, playHit(){}, playSkill(){}, playVictory(){}, playDefeat(){} }, { onHudUpdate(){}, onBattleEnd(){}, onSkillBanner(){} });
      engNg1.start(d01Ng.battlePack, 30, null, 'D01H19', () => {}, { includeKv: true, members: [], ngPlusCycle: 1 });
      const ngBoss = engNg1.combat.units.find((u) => u.team === 'enemy');
      const ngBossHp = ngBoss?.stats?.maxHp || 0;
      const ngBossLv = ngBoss?.level || 0;
      engNg1.stop();
      if (!(ngBossLv >= 26 && ngBossHp > normBossHp * 1.8)) {
        fail('STUDIO_GOVERNANCE', `NG+1 scaling failed on D01H19: lv=${ngBossLv}, ngHp=${ngBossHp}, normHp=${normBossHp}`);
      }

      for (const hook of ['renderCodexAndCasebookDrawer', 'startNewGamePlus', 'ngPlusCycle', 'unlockedEndings', 'getEndingByKey']) {
        if (!mainJsTxt.includes(hook)) {
          fail('STUDIO_GOVERNANCE', `src/main.js missing v2.58.0 Pack C hook: ${hook}`);
        }
      }
      stats.casebookCluesCount = CASEBOOK_CLUES.length;
      stats.ngPlus1Ch1BossLv = ngBossLv;
      stats.packCV258Verified = true;
    }

    // v2.59.0 Regression Gate: Compact Dialogue (no A+), Strict 2-3 Hero Affinity Bond Combos, 8 Elemental Canvas VFX & Full 3-Round Chapter Bosses
    {
      // 1) Compact Dialogue Controls & Removal of Font-Size Toggle (A+) + Removal of garish CSS bondPulse
      const idxHtmlV259 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
      const cssV259 = fs.readFileSync(path.join(ROOT, 'css/game.css'), 'utf8');
      if (idxHtmlV259.includes('id="dlg-font"') || mainJsTxt.includes('dlgFontBtn') || mainJsTxt.includes('applyDlgFont')) {
        fail('STUDIO_GOVERNANCE', 'v2.59.0 failed to completely remove dialogue font-size toggle (dlg-font / applyDlgFont)!');
      }
      if (!idxHtmlV259.includes('class="dlg-mini-tools"') || !idxHtmlV259.includes('id="bond-img-c"')) {
        fail('STUDIO_GOVERNANCE', 'index.html missing compact .dlg-mini-tools or 3rd hero portrait #bond-img-c!');
      }
      if (/\.bond-combo-btn\.ready\s*\{[^}]*bondPulse/s.test(cssV259)) {
        fail('STUDIO_GOVERNANCE', 'css/game.css still applies garish CSS bondPulse animation to .bond-combo-btn.ready!');
      }

      // 2) Strict 2-3 Hero Bond Combo Rules (Canonical Group + Sufficient Affinity, zero random fallback)
      const nonGroupBond = resolveActiveBondCombo(
        { pairAffinity: { companion_05__hero: 90 } },
        [{ id: 'companion_05', name: 'Đạt Ma', sect: 'ThieuLam' }],
        './assets/images/hero/traveler.webp',
        false
      );
      if (nonGroupBond !== null) {
        fail('STUDIO_GOVERNANCE', `resolveActiveBondCombo leaked non-group fallback: ${nonGroupBond?.id}`);
      }
      const lockedPairBond = resolveActiveBondCombo(
        { pairAffinity: { companion_01__companion_08: 10 } },
        [
          { id: 'companion_01', name: 'Lôi Nam', sect: 'CaiBang' },
          { id: 'companion_08', name: 'Mai Tước', sect: 'DuongMon' },
        ],
        './assets/images/hero/traveler.webp',
        false
      );
      if (!lockedPairBond || lockedPairBond.unlocked !== false || lockedPairBond.currentAffinity !== 10 || lockedPairBond.requiredAffinity < 20) {
        fail('STUDIO_GOVERNANCE', `2-hero bond did not stay locked below required affinity: ${JSON.stringify(lockedPairBond)}`);
      }
      const unlockedPairBond = resolveActiveBondCombo(
        { pairAffinity: { companion_01__companion_08: 28 } },
        [
          { id: 'companion_01', name: 'Lôi Nam', sect: 'CaiBang' },
          { id: 'companion_08', name: 'Mai Tước', sect: 'DuongMon' },
        ],
        './assets/images/hero/traveler.webp',
        false
      );
      if (!unlockedPairBond || unlockedPairBond.unlocked !== true || unlockedPairBond.vfxStyle !== 'lightning') {
        fail('STUDIO_GOVERNANCE', `2-hero bond failed to unlock with sufficient affinity: ${JSON.stringify(unlockedPairBond)}`);
      }
      const unlockedTrioBond = resolveActiveBondCombo(
        { pairAffinity: { hero__kha_van: 30, companion_01__hero: 30, companion_01__kha_van: 25 } },
        [{ id: 'companion_01', name: 'Lôi Nam', sect: 'CaiBang' }],
        './assets/images/hero/traveler.webp',
        true
      );
      if (!unlockedTrioBond || unlockedTrioBond.unlocked !== true || unlockedTrioBond.memberCount !== 3 || unlockedTrioBond.portraits?.length !== 3 || unlockedTrioBond.vfxStyle !== 'lightning') {
        fail('STUDIO_GOVERNANCE', `3-hero bond tam_anh_dai_viet failed to unlock cleanly: ${JSON.stringify(unlockedTrioBond)}`);
      }

      // 3) Dedicated Canvas Elemental VFX (all 8 styles in BattleRenderer.drawBondCombo)
      const rendererTxtV259 = fs.readFileSync(path.join(ROOT, 'src/ui/BattleRenderer.js'), 'utf8');
      for (const st of ['lightning', 'storm', 'vortex', 'flame', 'water_lotus', 'poison_rain', 'gold_bell', 'sword_rain']) {
        if (!rendererTxtV259.includes(`'${st}'`) && !rendererTxtV259.includes(`${st}:`)) {
          fail('STUDIO_GOVERNANCE', `BattleRenderer.js missing Canvas elemental bond VFX style: ${st}`);
        }
      }

      // 4) Full 3-Round Chapter Boss Audit across all 28 Chapters (Round 1 Mini Boss -> Round 2 Mini Boss -> Round 3 Final Boss)
      const mkCvBoss = { width: 756, height: 1344, getContext: mkCtx3, style: {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 756, height: 1344, right: 756, bottom: 1344 }) };
      let threeRoundBossChapters = 0;
      let storyDuelChapters = 0;
      for (let ch = 1; ch <= 28; ch++) {
        const chEps = ALL_EPISODES.filter((e) => e.chapter === ch && e.battlePack);
        const bossEp =
          [...chEps].reverse().find((e) => !e.battlePack?.isDuel && (e.kind === 'boss' || e.boss || e.battlePack?.boss || e.battlePack?.enemies?.some((x) => x.isBoss)))
          || [...chEps].reverse().find((e) => e.kind === 'boss' || e.boss || e.battlePack?.boss || e.battlePack?.enemies?.some((x) => x.isBoss))
          || chEps[chEps.length - 1];
        if (!bossEp) {
          fail('STUDIO_GOVERNANCE', `Chapter ${ch} has no finale battle episode!`);
          continue;
        }
        if (bossEp.battlePack?.isDuel) {
          storyDuelChapters++;
          continue;
        }
        const engB = new BattleEngine(mkCvBoss, null, { playSfx(){}, playHit(){}, playSkill(){}, playVictory(){}, playDefeat(){} }, { onHudUpdate(){}, onBattleEnd(){}, onSkillBanner(){} });
        engB.start(bossEp.battlePack, Math.min(30, ch + 1), null, bossEp.id, () => {}, { includeKv: true, members: [] });
        const has3Rounds = Boolean(engB.combat?.nextBossWave && engB.combat?.bossPhase === 1);
        const w1Boss = engB.combat?.units?.find((u) => u.team === 'enemy' && u.isBoss);
        const w2 = has3Rounds ? engB.combat.nextBossWave(2) : [];
        const w3 = has3Rounds ? engB.combat.nextBossWave(3) : [];
        engB.stop();
        const w1Ok = /^Mini boss 1/i.test(w1Boss?.name || '');
        const w2Ok = /^Mini boss 2/i.test(w2?.[0]?.name || '');
        const w3Ok = /^Boss cuối/i.test(w3?.[0]?.name || '');
        if (!has3Rounds || !w1Ok || !w2Ok || !w3Ok) {
          fail('STUDIO_GOVERNANCE', `Chapter ${ch} (${bossEp.id}) failed 3-round Boss structure (has3Rounds=${has3Rounds}, w1=${w1Boss?.name}, w2=${w2?.[0]?.name}, w3=${w3?.[0]?.name})`);
        } else {
          threeRoundBossChapters++;
        }
      }
      if (threeRoundBossChapters !== 26 || storyDuelChapters !== 2) {
        fail('STUDIO_GOVERNANCE', `Unexpected chapter boss distribution: 3-round=${threeRoundBossChapters} (expected 26), 1v1 story duels=${storyDuelChapters} (expected 2: Ch.24 & Ch.28)`);
      }
      stats.threeRoundBossChapters = threeRoundBossChapters;
      stats.storyDuelFinaleChapters = storyDuelChapters;
      stats.bondSystemV259Verified = true;
    }

    // v2.60.0 Regression Gate: 5-Role Position-Aware Enemy AI, Strict Attack Range Lock, Debuff/CC Accuracy, Faction Kits, Bond Charge Rework, Tactical Orders, Elemental Guard Break, Treasure Art & Widened Inn Map
    {
      const idxHtmlV260 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
      const swTxtV260 = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
      const owTxtV260 = fs.readFileSync(path.join(ROOT, 'src/engine/OverworldEngine.js'), 'utf8');

      // 1) Remove "Ngắm" button, add #btn-battle-order, bust MEDIA_CACHE & _mapUrls, real treasure artwork
      if (idxHtmlV260.includes('id="btn-clean-hud"') || idxHtmlV260.includes('id="btn-restore-hud"')) {
        fail('STUDIO_GOVERNANCE', 'v2.60.0 failed to remove unused #btn-clean-hud ("Ngắm") / #btn-restore-hud from index.html!');
      }
      if (!idxHtmlV260.includes('id="btn-battle-order"')) {
        fail('STUDIO_GOVERNANCE', 'v2.60.0 missing #btn-battle-order (Lệnh Kỳ Chiến Trận) button in index.html!');
      }
      if (!swTxtV260.includes('daivietgame-rpg-media-v10')) {
        fail('STUDIO_GOVERNANCE', 'sw.js MEDIA_CACHE was not bumped to v10 to bust stale pre-v2.42 map_ch1.webp!');
      }
      if (!owTxtV260.includes('supply_chest.webp') || !owTxtV260.includes('loot_herb.webp') || !/const MAP_VER = '\d+\.\d+\.\d+'/.test(owTxtV260) || !owTxtV260.includes('map_ch1.webp?v=${MAP_VER}')) {
        fail('STUDIO_GOVERNANCE', 'OverworldEngine.js missing real treasure artwork (supply_chest/loot_herb) or ?v=MAP_VER map cache-buster!');
      }
      if (!SCENES.inn?.camBounds || SCENES.inn.camBounds.minX > 10 || SCENES.inn.camBounds.maxY < 1040) {
        fail('STUDIO_GOVERNANCE', `SCENES.inn.camBounds not expanded for widened Quán Rồng Lửa courtyard: ${JSON.stringify(SCENES.inn?.camBounds)}`);
      }

      // 2) Full 5 Enemy Roles + Distinct 6-Faction Kits
      const allRoles = new Set(Object.values(ENEMY_ARCHETYPES).map((a) => a.combatRole).filter(Boolean));
      for (const reqRole of ['Tanker', 'Fighter', 'Assassin', 'Marksman', 'Healer']) {
        if (!allRoles.has(reqRole)) {
          fail('STUDIO_GOVERNANCE', `ENEMY_ARCHETYPES missing canonical combatRole: ${reqRole}`);
        }
      }
      for (const [fKey, fDef] of Object.entries(ENEMY_FACTIONS)) {
        const poolRoles = new Set((fDef.rosterPool || []).map((k) => ENEMY_ARCHETYPES[k]?.combatRole).filter(Boolean));
        for (const reqRole of ['Tanker', 'Fighter', 'Assassin', 'Marksman', 'Healer']) {
          if (!poolRoles.has(reqRole)) {
            fail('STUDIO_GOVERNANCE', `Faction ${fKey} rosterPool missing role ${reqRole} (has: ${[...poolRoles].join(',')})`);
          }
        }
        if (!fDef.combatTrait?.ultPrefix || !fDef.combatTrait?.ultimateEffect || !(fDef.combatTrait?.secondaryEffect || fDef.combatTrait?.selfEffect)) {
          fail('STUDIO_GOVERNANCE', `Faction ${fKey} missing distinct combatTrait skill profile (ultPrefix/ultimateEffect/secondaryEffect|selfEffect)!`);
        }
      }

      // 3) Position-Aware TargetSelector (Assassin/Marksman bypass Tanker Trần Phong unless taunted)
      const mockGrid = { distance: (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) };
      const mockTank = { id: 'hero', team: 'home', role: 'Tanker', combatRole: 'Tanker', alive: true, hpRatio: 1, gridPosition: { x: 3, y: 1 }, stats: { hp: 2000, maxHp: 2000, physicalDef: 180, magicalDef: 140 }, statusEffects: [] };
      const mockHealer = { id: 'healer', team: 'home', role: 'Hỗ trợ', combatRole: 'Healer', alive: true, hpRatio: 1, gridPosition: { x: 0, y: 2 }, stats: { hp: 900, maxHp: 900, physicalDef: 40, magicalDef: 60 }, statusEffects: [] };
      const mockAssassin = { id: 'e_ass', team: 'enemy', role: 'Sát thủ', combatRole: 'Assassin', alive: true, hpRatio: 1, gridPosition: { x: 5, y: 0 }, stats: { hp: 1000, maxHp: 1000, attackRange: 1 }, statusEffects: [] };
      const mockMarksman = { id: 'e_arc', team: 'enemy', role: 'Xạ thủ', combatRole: 'Marksman', alive: true, hpRatio: 1, gridPosition: { x: 4, y: 2 }, stats: { hp: 900, maxHp: 900, attackRange: 4 }, statusEffects: [] };
      const assPick = TargetSelector.select(mockAssassin, [mockTank, mockHealer], mockGrid, 'role');
      const arcPick = TargetSelector.select(mockMarksman, [mockTank, mockHealer], mockGrid, 'role');
      if (assPick?.id !== 'healer' || arcPick?.id !== 'healer') {
        fail('STUDIO_GOVERNANCE', `Position-aware enemy AI failed to bypass frontline Tanker (assPick=${assPick?.id}, arcPick=${arcPick?.id})!`);
      }
      mockAssassin.statusEffects.push({ type: 'taunt', sourceId: 'hero', remaining: 3 });
      const tauntedPick = TargetSelector.select(mockAssassin, [mockTank, mockHealer], mockGrid, 'role');
      if (tauntedPick?.id !== 'hero') {
        fail('STUDIO_GOVERNANCE', `Taunt failed to override backline Assassin targeting (got ${tauntedPick?.id})!`);
      }

      // 4) Strict Attack Range Lock + Rooted Blink Block + Internal Injury Anti-Heal + Tactical Orders + Reworked Bond Charge
      if (!Object.values(AFFINITY_BOND_SCALING).every((t) => t.maxCharge >= 120)) {
        fail('STUDIO_GOVERNANCE', 'AFFINITY_BOND_SCALING maxCharge dropped below 120!');
      }
      const d01Bond = ALL_EPISODES.find((e) => e.id === 'D01H19');
      const mkCvV260 = { width: 756, height: 1344, getContext: mkCtx3, style: {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 756, height: 1344, right: 756, bottom: 1344 }) };
      const engBond = new BattleEngine(mkCvV260, null, { playSfx(){}, playHit(){}, playSkill(){}, playVictory(){}, playDefeat(){} }, { onHudUpdate(){}, onBattleEnd(){}, onSkillBanner(){} });
      engBond.start(d01Bond.battlePack, 2, null, 'D01H19', () => {}, { includeKv: true, members: [], stateRef: { pairAffinity: { hero__kha_van: 30 } } });
      const testCombat = engBond.combat;
      const meleeActor = { id: 'm1', team: 'home', alive: true, stats: { hp: 500, maxHp: 1000, attackRange: 1 }, statusEffects: [] };
      const rangedActor = { id: 'r1', team: 'enemy', alive: true, stats: { hp: 500, maxHp: 1000, attackRange: 4 }, statusEffects: [] };
      const lockedMeleeRange = testCombat.range(meleeActor, { targetType: 'farthest_enemy' });
      const lockedRangedRange = testCombat.range(rangedActor, { targetType: 'single_enemy' });
      const blinkFree = testCombat.range(meleeActor, { targetType: 'backline_enemy', effects: [{ type: 'blink' }] });
      meleeActor.statusEffects.push({ type: 'root', remaining: 2 });
      const blinkRooted = testCombat.range(meleeActor, { targetType: 'backline_enemy', effects: [{ type: 'blink' }] });
      if (lockedMeleeRange !== 1 || lockedRangedRange !== 4 || blinkFree !== 5 || blinkRooted !== 1) {
        fail('STUDIO_GOVERNANCE', `Strict attack range lock failed: melee=${lockedMeleeRange}, ranged=${lockedRangedRange}, blinkFree=${blinkFree}, blinkRooted=${blinkRooted}`);
      }
      // Internal injury anti-heal check (strict NaN-safe bounds check below 8%/s healing cap)
      meleeActor.statusEffects = [{ type: 'internal_injury', ratio: 0.45, remaining: 4 }];
      meleeActor.heal = (amt) => { const before = meleeActor.stats.hp; meleeActor.stats.hp = Math.min(meleeActor.stats.maxHp, meleeActor.stats.hp + amt); return meleeActor.stats.hp - before; };
      testCombat.records.set(meleeActor.id, { healing: 0, attemptedHealing: 0 });
      const actualHealed = testCombat.heal(meleeActor, meleeActor, 100, 'test_heal');
      if (!(actualHealed >= 53 && actualHealed <= 57)) {
        fail('STUDIO_GOVERNANCE', `internal_injury anti-heal did not reduce healing accurately (expected ~55, got ${actualHealed})!`);
      }
      const initCharge = engBond.bondCharge;
      const initMax = engBond.bondMaxCharge;
      // Pause combat updates while ticking bond timer to verify zero passive drip
      engBond.combat.state = 'paused';
      engBond.update(3.0);
      const afterIdleCharge = engBond.bondCharge;
      const cyc1 = engBond.cycleTacticalOrder();
      const cyc2 = engBond.cycleTacticalOrder();
      const ordAfterCycle = engBond.combat.tacticalOrder;

      // v2.61.0 Regression Gate: StatusEngine Infinite-Loop Guard, HiDPI Overlay Coordinates, Campfire Spoiler Fix + Zippo Grit, Submap Return, Karma Energy & Pre-Battle Faction Intel
      // 1) StatusEngine controlResistance >= 1 must return null and never freeze update()
      const ccImmuneUnit = { id: 'immune_1', alive: true, controlResistance: 1.0, statusEffects: [] };
      const immuneRes = testCombat.statuses.apply(ccImmuneUnit, { type: 'stun', duration: 2.0 });
      testCombat.statuses.update(ccImmuneUnit, 0.5);
      if (immuneRes !== null || ccImmuneUnit.statusEffects.length !== 0) {
        fail('STUDIO_GOVERNANCE', 'StatusEngine failed controlResistance >= 1 guard (risk of infinite loop)!');
      }
      engBond.stop();
      if (initMax < 120 || afterIdleCharge !== initCharge || cyc1 !== 'flank' || cyc2 !== 'protect' || ordAfterCycle !== 'protect') {
        fail('STUDIO_GOVERNANCE', `Bond rework or tactical cycle failed: max=${initMax}, initCharge=${initCharge}, afterIdle=${afterIdleCharge}, cyc=${cyc1}/${cyc2}, ord=${ordAfterCycle}`);
      }

      // 2) Campfire dialogue must NOT spoil Bắc Triều or Hắc Ảnh Minh in Chapter 1, and MUST reference Zippo
      const ch1Camp = buildCampfireDialogue(['kha_van', 'companion_01'], { chapter: 1, epTitle: 'Lò rèn', sceneName: 'Quán Rồng Lửa' });
      const ch1CampText = ch1Camp.map((l) => l[1]).join(' ');
      if (/Bắc Triều|Hắc Ảnh Minh|Huyết Sát/i.test(ch1CampText) || !/Zippo/i.test(ch1CampText)) {
        fail('STUDIO_GOVERNANCE', `Chapter 1 campfire dialogue failed spoiler-free or Zippo check: ${ch1CampText}`);
      }

      // 3) Karma start energy & Campfire Warmth buff in BattleEngine (without breaking 1:1 stats)
      const engKarma = new BattleEngine(mkCvV260, null, { playSfx(){}, playHit(){}, playSkill(){}, playVictory(){}, playDefeat(){} }, { onHudUpdate(){}, onBattleEnd(){}, onSkillBanner(){} });
      engKarma.start(d01Bond.battlePack, 2, null, 'D01H19', () => {}, { includeKv: true, members: [], karmaScore: 60, campfireWarmth: true });
      const heroK = engKarma.combat.units.find((u) => u.id === 'hero');
      const kvK = engKarma.combat.units.find((u) => u.id === 'kv');
      const heroStartEn = heroK?.stats?.energy || 0;
      const kvStartEn = kvK?.stats?.energy || 0;
      engKarma.stop();
      if (heroStartEn < 25 || kvStartEn < 10) {
        fail('STUDIO_GOVERNANCE', `Karma/Campfire starting energy failed: hero=${heroStartEn} (expected >=25), kv=${kvStartEn} (expected >=10)`);
      }

      // 4) HiDPI overlay logical dimensions, 6 newly added status callouts + zippo:grit, and main.js wiring
      const beTxtV261 = fs.readFileSync(path.join(ROOT, 'src/engine/BattleEngine.js'), 'utf8');
      const brTxtV261 = fs.readFileSync(path.join(ROOT, 'src/ui/BattleRenderer.js'), 'utf8');
      if (!beTxtV261.includes('const W = this.renderer?.width || this.canvas.width')) {
        fail('STUDIO_GOVERNANCE', 'BattleEngine._renderCombatOverlays not using CSS logical renderer width (HiDPI off-screen bug)!');
      }
      for (const stCall of ['internal_injury:', 'regen:', 'attack_up:', 'dodge_up:', 'accuracy_down:', 'melee_reflect:', 'zippo:grit']) {
        if (!brTxtV261.includes(stCall)) {
          fail('STUDIO_GOVERNANCE', `BattleRenderer.js missing v2.61.0 visual handler: ${stCall}`);
        }
      }
      for (const hook of ['SUBMAP_PARENT_HUB', 'btn-submap-return', 'btn-campfire-talk', 'onCampfireState', 'Tình Báo Phe Địch', 'campfireWarmth']) {
        if (!mainJsTxt.includes(hook)) {
          fail('STUDIO_GOVERNANCE', `src/main.js missing v2.61.0 wiring hook: ${hook}`);
        }
      }

      stats.tacticalCombatV260Verified = true;
      stats.polishAndDepthV261Verified = true;

      // v2.62.0 Regression Gate: Full Story Continuity, 8 Canon Flaws Fixed, Zero Orphan Combat Scripts & 9 Promoted Active-Combat Battles
      // 1) Zero "Vác côn" Lôi Nam canon leaks & zero modern slang on ancient NPCs across all 530 episodes
      let vacConLeaks = 0;
      let orphanBattleScriptLeaks = 0;
      for (const ep of ALL_EPISODES) {
        const epText = [...(ep.lines || []), ...(ep.aftermath || [])].map((r) => (Array.isArray(r) ? r[1] : '')).join(' ');
        if (/\bvác côn\b/i.test(epText)) {
          vacConLeaks++;
          fail('STUDIO_GOVERNANCE', `Lôi Nam "Vác côn" canon leak in ${ep.id}!`);
        }
        // Verify non-battle episodes NEVER got orphan BATTLE_STORY_SCRIPTS combat lines injected
        if (!ep.battlePack && BATTLE_STORY_SCRIPTS[ep.id]?.length) {
          const firstBsText = String(BATTLE_STORY_SCRIPTS[ep.id][0]?.[1] || '').trim();
          if (firstBsText.length > 20 && epText.includes(firstBsText)) {
            orphanBattleScriptLeaks++;
            fail('STUDIO_GOVERNANCE', `Non-battle episode ${ep.id} still had orphan BATTLE_STORY_SCRIPTS combat setup injected!`);
          }
        }
      }

      // 2) Verify CompanionLorePart1 Huyền Đạo Trưởng (no inverted Huyền Cơ Tử villain) & Mai Tước (Đường Môn Vân Đồn canon)
      const hdtLore = JSON.stringify(COMPANION_LORE_PART1.companion_02 || {});
      const mtLore = JSON.stringify(COMPANION_LORE_PART1.companion_08 || {});
      if (/Huyền Cơ Tử, kẻ đã đánh cắp|để Huyền Cơ Tử kích nổ/i.test(hdtLore)) {
        fail('STUDIO_GOVERNANCE', 'CompanionLorePart1 companion_02 still depicts Huyền Cơ Tử as a traitor!');
      }
      if (!mtLore.includes('Vân Đồn') || !mtLore.includes('chợ tơ lụa Thăng Long') || mtLore.includes('Chợ Gạo Phố Hiến')) {
        fail('STUDIO_GOVERNANCE', 'CompanionLorePart1 companion_08 (Mai Tước) does not match Đường Môn Vân Đồn canon!');
      }

      // 3) Verify Region 6 Tower NPC is surviving Hùng Côn (not fallen Bạch Sơn) and Region 4 Maze is not fallen Vân Khách
      if (owTxtV260.includes("name: 'Bạch Sơn · Tháp 100 Tầng'") || owTxtV260.includes("name: 'Vân Khách · Mê Cung'")) {
        fail('STUDIO_GOVERNANCE', 'OverworldEngine.js still displays fallen Chưởng Môn Bạch Sơn / Vân Khách alive as region facility NPCs!');
      }

      // 4) Verify pickPartyBanter unlocks Ch.10+ banters using epIndex / chapterHint (no longer stuck at Ch.1)
      let ch12BanterHit = false;
      for (let t = 0; t < 25; t++) {
        const b = pickPartyBanter(['hero', 'companion_08'], { epIndex: 230, pairAffinity: { companion_08__hero: 40 } }, [], 12);
        if (b && /^mtp_/.test(b.id) && Number(b.id.slice(4)) >= 20) {
          ch12BanterHit = true;
          break;
        }
      }
      if (!ch12BanterHit) {
        fail('STUDIO_GOVERNANCE', 'pickPartyBanter failed to unlock Ch.12 Mai Tước – Trần Phong banters (stuck at Ch.1)!');
      }

      // 5) Verify all 9 newly promoted active-combat episodes have battlePack + exact pinned factionId
      const expectedPromotedFactions = {
        D02H09: 'ngu_vien',
        D02H14: 'van_loi',
        D07H14: 'huyet_sat',
        D15H12: 'huyet_sat',
        D18H03: 'bac_trieu',
        D19H03: 'bac_trieu',
        D19H16: 'bac_trieu',
        D20H18: 'huyet_sat',
        D21H05: 'huyet_sat',
      };
      for (const [eid, expFid] of Object.entries(expectedPromotedFactions)) {
        const ep = ALL_EPISODES.find((e) => e.id === eid);
        if (!ep?.battlePack || ep.battlePack.factionId !== expFid) {
          fail('STUDIO_GOVERNANCE', `Promoted combat episode ${eid} missing battlePack or wrong faction (expected ${expFid}, got ${ep?.battlePack?.factionId})`);
        }
      }

      stats.vacConLeaks = vacConLeaks;
      stats.orphanBattleScriptLeaks = orphanBattleScriptLeaks;
      stats.storyContinuityV262Verified = true;

      // v2.63.0 Final Definitive Story Overhaul Regression Gate:
      // 1) All 5 newly promoted active-combat episodes + 10 faction-corrected battles have exact pinned factions
      const expectedV263Factions = {
        D04H14: 'van_loi',
        D06H10: 'hac_anh',
        D07H03: 'ngu_vien',
        D08H04: 'ngu_vien',
        D09H03: 'hac_anh',
        D10H02: 'van_loi',
        D11H07: 'huyet_sat',
        D12H09: 'van_loi',
        D12H19: 'huyet_sat',
        D13H02: 'hac_anh',
        D17H06: 'ngu_vien',
        D17H16: 'ngu_vien',
        D18H18: 'huyet_sat',
        D19H09: 'bac_trieu',
        D20H15: 'huyet_sat',
        D20H17: 'bac_trieu',
        D23H14: 'bac_trieu',
        D26H08: 'ngu_vien',
      };
      for (const [eid, expFid] of Object.entries(expectedV263Factions)) {
        const ep = ALL_EPISODES.find((e) => e.id === eid);
        if (!ep?.battlePack || ep.battlePack.factionId !== expFid) {
          fail('STUDIO_GOVERNANCE', `v2.63.0 battle ${eid} missing battlePack or wrong faction (expected ${expFid}, got ${ep?.battlePack?.factionId})`);
        }
      }
      // 2) Verify D27H03 is restored to peaceful tactical-choice story scene (no false-positive battle)
      const ep2703 = ALL_EPISODES.find((e) => e.id === 'D27H03');
      if (ep2703?.battlePack) {
        fail('STUDIO_GOVERNANCE', 'D27H03 should be a tactical-choice story scene, not a battle!');
      }
      // 3) Verify D17H16 is canonical sparring duel with Bách Bộ (companion_10), not Huyết Sát
      const ep1716 = ALL_EPISODES.find((e) => e.id === 'D17H16');
      if (!ep1716?.battlePack?.isDuel || !ep1716.battlePack.enemies.some((u) => u.templateId === 'companion_10')) {
        fail('STUDIO_GOVERNANCE', 'D17H16 must be a canonical sparring duel against Bách Bộ (companion_10)!');
      }
      // 4) Verify 100% of battle episodes have non-empty, non-generic aftermath
      const battleEpsV263 = ALL_EPISODES.filter((e) => Boolean(e.battlePack));
      const badAfterV263 = battleEpsV263.filter((e) => !Array.isArray(e.aftermath) || e.aftermath.length === 0 || e.aftermath.some((l) => /Trận giao tranh khép lại\. Nhóm Trần Phong giữ vững thế trận/.test(l[1] || '')));
      if (badAfterV263.length > 0) {
        fail('STUDIO_GOVERNANCE', `${badAfterV263.length} battle episodes still have null or generic aftermath: ${badAfterV263.map((e) => e.id).slice(0, 6).join(', ')}`);
      }
      stats.totalBattleEpisodesV263 = battleEpsV263.length;
      stats.bespokeAftermathCoveragePct = 100;
      stats.storyOverhaulV263Verified = true;

      // v2.64.0 Full-System Audit Regression Gate:
      // 1) Pre-battle shield buffs (Huyền Vũ Trận + Trà Sen) must start without getter-only TypeError
      try {
        const mockCanvas = { width: 756, height: 1344, getContext: mkCtx3, style: {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 756, height: 1344, right: 756, bottom: 1344 }) };
        const mockAudio = { playSfx() {}, playHit() {}, playSkill() {}, playVictory() {}, playDefeat() {} };
        const be = new BattleEngine(mockCanvas, null, mockAudio, {});
        const testPack = ALL_EPISODES.find((e) => e.id === 'D01H05')?.battlePack;
        be.start(testPack, 5, { hero: { x: 3, y: 1 }, kv: { x: 1, y: 2 } }, 'D01H05', () => {}, {
          includeKv: true,
          members: [],
          formationBuff: { id: 'huyen_vu', name: 'Huyền Vũ Trận', level: 3, frontDef: 0.15, shield: 0.14 },
          mealBuff: { id: 'tra_sen', name: 'Trà Sen', label: '+15% Khiên', shieldPct: 0.15 },
        });
        const heroU = be.combat?.units?.find((u) => u.id === 'hero');
        if (!heroU || !(heroU.shield > 0)) {
          fail('STUDIO_GOVERNANCE', 'v2.64.0 shield buff failed to apply via StatusEngine after combat.start()!');
        }
        be.stop();
      } catch (err) {
        fail('STUDIO_GOVERNANCE', `v2.64.0 pre-battle shield buff threw crash: ${err.message}`);
      }

      // 2) region5 navmesh connects north portal (422, 335) through fixed corridor to (565, 835) & ALL_CHIBI_KEYS includes van_loi
      const r5Path = findPath('region5', 422, 335, 565, 835, { minX: 25, maxX: 1125, minY: 60, maxY: 1620 });
      if (!Array.isArray(r5Path) || r5Path.length < 2) {
        fail('STUDIO_GOVERNANCE', 'v2.64.0 region5 A* failed to reach (565, 835)!');
      }
      if (!ALL_CHIBI_KEYS.includes('van_loi')) {
        fail('STUDIO_GOVERNANCE', 'v2.64.0 ALL_CHIBI_KEYS missing van_loi!');
      }

      // 3) Ending 3 (wealth) reachable & Ending 1 (actor) genuinely returns to modern film set
      const wealthEnd = resolveStoryEnding({ karma: 1, decisions: { D23H18: 'accept_offer' } });
      if (wealthEnd?.key !== 'wealth') {
        fail('STUDIO_GOVERNANCE', `v2.64.0 Ending 3 (wealth) unreachable at karma=1 (got ${wealthEnd?.key})!`);
      }
      const actorBody = JSON.stringify(STORY_ENDINGS.actor || {});
      if (!/phim trường|tin nhắn của mẹ/i.test(actorBody)) {
        fail('STUDIO_GOVERNANCE', 'v2.64.0 Ending 1 (actor) does not depict modern film set / mother return!');
      }

      // 4) main.js defines openCompanionSoulDrawer, preserves supremeArts, resets maxEpIndex in NG+, and guards dlgSkip
      const mainSrcV264 = fs.readFileSync(path.join(ROOT, 'src/main.js'), 'utf8');
      for (const needle of ['function openCompanionSoulDrawer(', 'supremeArts:', 'save.maxEpIndex = 0;', 'resetTransientSessionState()', 'hadController']) {
        if (!mainSrcV264.includes(needle)) {
          fail('STUDIO_GOVERNANCE', `v2.64.0 main.js missing expected fix marker: ${needle}`);
        }
      }

      // 5) sw.js covers all 4 previously missing boot modules & uses ignoreSearch: true
      const swSrcV264 = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
      for (const swNeedle of [
        './src/data/BuildGuides7.js',
        './src/data/CompanionMemories.js',
        './src/data/CompanionJourneyDesigns.js',
        './src/engine/directors/StudioHierarchyDirector.js',
        'ignoreSearch: true',
      ]) {
        if (!swSrcV264.includes(swNeedle)) {
          fail('STUDIO_GOVERNANCE', `v2.64.0 sw.js missing required offline marker: ${swNeedle}`);
        }
      }

      // 6) SkillEffects supports Supreme Art motifs & BattleRenderer clamps VFX progress
      const sfxSrcV264 = fs.readFileSync(path.join(ROOT, 'src/ui/SkillEffects.js'), 'utf8');
      if (!sfxSrcV264.includes("'banNhuocPhaQuan'") || !sfxSrcV264.includes("'kimCangBatHoai'")) {
        fail('STUDIO_GOVERNANCE', 'v2.64.0 SkillEffects.js missing banNhuocPhaQuan / kimCangBatHoai motifs!');
      }
      stats.fullSystemAuditV264Verified = true;
    }
  }

  stats.sceneDialogueMismatches = sceneDialogueMismatches;

  stats.doubleDotTypos = doubleDotTypos;
  stats.pronounReversals = pronounReversals;

  stats.promotedCombatEpisodes = PROMOTED_COMBAT_EPISODE_IDS.length;
  stats.pureFactionMismatches = pureFactionMismatches;
  stats.towerLevelsSample = `F1:Lv${t1}/F10:Lv${t10}/F50:Lv${t50}`;
  stats.arenaLevelsSample = `0pt:Lv${a0}/800pt:Lv${a800}`;
  stats.maiTuocPhongBanters = MAI_TUOC_PHONG_BANTER_100?.length || 0;
  stats.mainTrioBanters = TRIO_STORY_BANTER?.length || 0;
  stats.storyCompanionBanters = STORY_COMPANIONS_BANTER?.length || 0;
  stats.episodeAssistantDirectors = eadSet.size;
  stats.chapterDirectors = cdSet.size;
  stats.trilogyChiefDirectors = tcdSet.size;
  stats.chiefAutoCorrections = totalChiefCorrections;
  stats.governanceUnapproved = unapprovedCount;
}

// =========================================================================
// REPORT
// =========================================================================
console.log('=== DAIVIETGAME QA & DEBUG ASSISTANT REPORT (20 SUITES) ===');
console.log(JSON.stringify({ stats, errorCount: errors.length, warningCount: warnings.length }, null, 2));
if (warnings.length) {
  console.log('\n--- WARNINGS ---');
  warnings.forEach((w) => console.log('  WARN:', w));
}
if (errors.length) {
  console.log('\n--- ERRORS ---');
  errors.forEach((e) => console.error('  FAIL:', e));
  process.exit(1);
} else {
  console.log('\nALL 20 QA SUITES PASSED WITH 0 ERRORS!');
}
