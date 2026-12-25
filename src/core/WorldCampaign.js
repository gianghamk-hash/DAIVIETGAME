import { MAX_STORY_CHAPTER } from '../data/DaiVietStoryData.js';
import { getCurrentWeeklyBoss, WEEKLY_BOSSES } from '../data/WeeklyBossData.js';
import { ELEMENTAL_TOWERS, isElementalTowerOpen, LABYRINTH_RELICS_BY_ID, LABYRINTH_NODE_META } from '../data/V900ActivitiesData.js';
import {
  ensureLabyrinthState,
  selectableLabyrinthNodes,
  buildFloorMap,
  rollRelicDraft,
  rollMercenaryDraft,
  rollMerchantDraft,
  applyLabyrinthRelicsToUnits,
  postWinLabyrinthHealPct
} from './LabyrinthEngine.js';
import { maxTeamSlotsForChapter } from './FormationCap.js';
import {applyAffinityMilestones} from '../data/AffinityMilestones.js';
import {applyCompanionCrossroad} from '../combat/CompanionBattleBranches.js';
import { mirrorPosition } from '../combat/BoardGeometry.js';
import {ENEMY_CELLS,strengthenEnemy,bossSequence} from '../combat/BattleRules6.js';
import {earlyDungeonFactor} from '../combat/EarlyDungeon.js';
import {modeEnemyMultiplier} from '../combat/EnemyDifficulty.js';
import {NEW_GEAR} from '../data/GearCatalog.js';
import { gainExperience } from '../entities/HeroBuild.js';
import { applyBondVariant } from '../data/BondsData.js';
import { Hero } from '../entities/Hero.js';
import { Companion } from '../entities/Companion.js';
import { GridSystem } from '../combat/GridSystem.js';
import { CombatEngine } from '../combat/CombatEngine.js';
import {
  QIGONG,
  PRIORITIES,
  SECT_ELEMENT,
  QIGONG_UNLOCKS,
  applyQigong
} from '../data/StrategyData.js';
import { DUNGEONS, DUNGEON_BLESSINGS } from '../data/WorldData.js';
import { NPCS_BY_ID, applyStoryIdentity } from '../data/NPCData.js';
import { COMPANIONS_BY_ID } from '../data/CompanionsData.js';
import {isDaiViet,applyDaiVietName,DAI_VIET_CAST_BY_ID} from '../data/DaiVietCast.js';
import {heroAppearance,hasEnrollment} from '../data/HeroIdentity.js';
import { EQUIPMENT } from '../data/EquipmentData.js';
import {
  count,
  give,
  pay,
  worldAction,
  log,
  makeDungeon,
  calendar,
  resetCalendar,
  teamSnapshot,
  encodeTeam,
  decodeTeam,
  teamId,
  validatePreparation
} from './WorldProgress.js';
import {useEntry} from './DungeonEntries.js';
import { ensureSideState, applyFormationAndMealBuffs, activeBountiesFor } from './SideActivities.js';
import { DUNGEON_DIFFICULTIES, TOWER_BOSSES } from '../data/SideActivitiesData.js';
import { ACADEMY_TRIAL_ORDER, SECT_MASTERS, applySectMasterKit } from '../data/SectMastersData.js';
function rollDungeonBlessings(seed, floor, owned = []) {
  const pool = DUNGEON_BLESSINGS.filter((b) => !owned.includes(b.id));
  const list = pool.length >= 3 ? pool : [...DUNGEON_BLESSINGS];
  const out = [];
  let idx = Math.abs((seed ?? 1) + floor * 7) % list.length;
  while (out.length < Math.min(3, list.length)) {
    const item = list[idx % list.length];
    if (!out.includes(item.id)) out.push(item.id);
    idx++;
  }
  return out;
}
function pickTargetedGear(setId, rank, seed) {
  const pool = NEW_GEAR.filter((e) => e.setId === setId && e.tier === rank);
  const fallback = pool.length ? pool : NEW_GEAR.filter((e) => e.tier === rank);
  return fallback[Math.abs(seed) % fallback.length];
}
const fail = (t) => {
  throw new Error(t);
};
function fromTeam(team, side, grid) {
  const units = [
    new Hero(team.hero.sect, {
      profile: team.hero,
      inventory: team.inventory,
      enhancements: team.enhancements,
      reforges: team.reforges,
      signatureLevel: team.signatureWeapons?.[team.hero.sect] ?? 0,
      id: side === 'home' ? 'hero' : 'enemy_hero',
      team: side
    }),
    ...team.active.map(
      (id) =>
        new Companion(id, {
          id: side === 'home' ? id : `enemy_${id}`,
          team: side,
          rank: team.ranks?.[id],
          gearId: team.companionGear?.[id],
          trainingLevel: team.training?.[id] ?? 0,
          signatureLevel: team.signatureWeapons?.[id] ?? 0,
          level: team.level
        })
    )
  ];
  for (const u of units) {
    applyBondVariant(u, team.variants?.[u.templateId] ?? 'base');
    applyAffinityMilestones(u,team.affinityLevels?.[u.templateId]??((team.maxAffinity??[]).includes(u.templateId)?100:0));
    const original =
        u.id === 'enemy_hero' ? 'hero' : u.id.replace(/^enemy_/, ''),
      p = team.formation[original];
    u.sect = team.tactics.affiliations[original] ?? u.sect;
    u.targetPriority = team.tactics.priorities[original] ?? 'nearest';
    if (side === 'enemy') {
      applyQigong(u, team.tactics.qigong);
      u.stats.hp = u.stats.maxHp;
    }
    grid.place(u, side === 'home' ? p : mirrorPosition(p));
  }
  return units;
}
export const worldMethods = {
  recruitFee(q) {
    return ['recruit_01', 'recruit_03'].includes(q.id)
      ? 0
      : 15 + q.act * 10 + Number(q.id.slice(-2)) * 2;
  },
  action(action, arg) {
    let message;
    this._mutate((s) => {
      if (s.storyProgress.pendingEncounter) fail('Hãy xử lý trận đang chờ.');
      message = worldAction(s, action, arg, (this.now ? this.now() : Date.now()));
    }, 'world');
    return message;
  },
  setTactics(patch) {
    if (this.running) {
      if (
        Object.keys(patch).length !== 1 ||
        typeof patch.autoUltimate !== 'boolean'
      )
        fail('Chỉ được đổi tự động/thủ công trong trận.');
      const next = this.snapshot();
      next.adventure.tactics.autoUltimate = patch.autoUltimate;
      if (next.storyProgress.pendingEncounter?.preparation)
        next.storyProgress.pendingEncounter.preparation.tactics.autoUltimate =
          patch.autoUltimate;
      this.battle.autoUltimate = patch.autoUltimate;
      this._commit(next, 'combat-option');
      return;
    }
    this._mutate((s) => {
      if (s.storyProgress.pendingEncounter)
        fail('Thiết lập đã khóa theo trận đang chờ.');
      const t = s.adventure.tactics;
      for (const key of Object.keys(patch))
        if (!['qigong', 'food', 'autoUltimate', 'priorities'].includes(key))
          fail('Tùy chọn không hợp lệ.');
      if (
        QIGONG_UNLOCKS[patch.qigong] &&
        !s.adventure.clears.includes(QIGONG_UNLOCKS[patch.qigong])
      )
        fail('Cần vượt bí cảnh tương ứng để học khí công.');
      if (patch.food && count(s, patch.food) < 1)
        fail('Chưa sở hữu món chuẩn bị.');
      Object.assign(t, structuredClone(patch));
      validatePreparation({
        tactics: t,
        training: s.adventure.training,
        forging: s.adventure.forging
      });
    }, 'tactics');
  },
  prepareUnits(units, pending) {
    const prep = pending.preparation ?? {
      tactics: this.session.adventure.tactics,
      training: 0,
      forging: 0
    };
    for (const u of units.filter((u) => u.team === 'home')) {
      if(isDaiViet(this.session)&&u.id==='hero')Object.assign(u,heroAppearance(this.session));
      if(this.session?.party?.active?.includes(u.id)&&u.affinityStage===undefined){const locked=pending.preparation?.maxAffinity??(pending.kind==='dungeon'?this.session.adventure.dungeon?.squad.maxAffinity:undefined);const affinity=pending.preparation?.affinityLevels?.[u.id]??this.session.companionsAffinity[u.id]??0;applyAffinityMilestones(u,locked&&!locked.includes(u.templateId)?Math.min(99.999,affinity):affinity);}
      if (!u.bondConfigured) applyBondVariant(u, this.session?.journey?.bonds.modes[u.templateId] ?? 'base');
      if(u.templateId?.startsWith('companion_') && u.affinityStage>=75){
        const branch=this.session?.journey?.companionJourneys?.crossroads?.[u.templateId];
        if(branch)applyCompanionCrossroad(u,branch);
      }
      if(isDaiViet(this.session)&&u.id!=='guide'&&!u.isGuestAlly&&!String(u.id).startsWith('guest_master_'))applyDaiVietName(u);
      u.sect = isDaiViet(this.session)&&u.id==='hero'&&!hasEnrollment(this.session)?null:prep.tactics.affiliations[u.id] ?? u.sect;
      u.targetPriority =
        prep.tactics.priorities[u.id] ?? u.targetPriority ?? 'nearest';
      u.element = u.sect==='TuDo'?(u.element??'Tho'):SECT_ELEMENT[u.sect];
      if (u.id === 'hero') {
        u.stats.maxHp *= 1 + prep.training * 0.02 + Math.min(20,(this.session?.adventure?.guild?.contributions??0)) * .015;
        u.stats.physicalAtk *= 1 + prep.training * 0.01 + prep.forging * 0.03 + Math.min(20,(this.session?.adventure?.guild?.contributions??0)) * .01;
        u.stats.magicalAtk *= 1 + prep.training * 0.01 + prep.forging * 0.03 + Math.min(20,(this.session?.adventure?.guild?.contributions??0)) * .01;
      }
      applyQigong(u, prep.tactics.qigong);
      if (prep.tactics.food === 'tea')
        u.preparedEnergy = (u.preparedEnergy ?? 0) + 0.15;
      if (prep.tactics.food === 'food_fish') u.stats.maxHp *= 1.08;
      if (prep.tactics.food === 'elixir') u.stats.maxHp *= 1.1;
      u.stats.hp = u.stats.maxHp;
    }
    const { week } = calendar((this.now ? this.now() : Date.now()));
    applyFormationAndMealBuffs(units, this.session, pending, null, week);
  },
  exportTeam() {
    this._guard();
    return encodeTeam(teamSnapshot(this.session));
  },
  importTeam(code) {
    const team = decodeTeam(code.trim());
    this._mutate((s) => {
      if (s.storyProgress.pendingEncounter) fail('Hãy kết thúc trận đang chờ.');
      const id = teamId(team);
      if (s.adventure.arena.some((e) => e.id === id))
        fail('Đội hình này đã có trong danh sách.');
      if (s.adventure.arena.length >= 8)
        fail('Đã đủ 8 đội hình; hãy xóa một đội trước.');
      s.adventure.arena.push({ id, team });
      log(
        s,
        `Nhập đội hình của ${team.name}; đây là bản chụp để AI điều khiển, không phải trận trực tuyến.`,
        (this.now ? this.now() : Date.now())
      );
    }, 'world');
  },
  removeOpponent(id) {
    this._mutate((s) => {
      if (s.storyProgress.pendingEncounter) fail('Có trận đang chờ.');
      s.adventure.arena = s.adventure.arena.filter((e) => e.id !== id);
    }, 'world');
  },
  startArena(id) {
    this._mutate((s) => {
      if (s.storyProgress.pendingEncounter || s.adventure.dungeon)
        fail('Hãy xử lý hành trình đang dở.');
      if (
        !/^npc_[0-2]$/.test(id) &&
        !s.adventure.arena.some((e) => e.id === id)
      )
        fail('Đối thủ không có trong danh sách.');
      this._pending(s, 'arena', id);
    }, 'encounter');
    return this.retryEncounter();
  },
  startEscort(route) {
    this._mutate((s) => {
      if (
        !['safe', 'fast'].includes(route) ||
        s.storyProgress.pendingEncounter ||
        s.adventure.dungeon
      )
        fail('Chưa thể nhận chuyến tiêu.');
      if (s.adventure.daily.escorts >= 2)
        fail('Mỗi ngày chỉ có 2 chuyến tiêu.');
      pay(s, 'silver', route === 'safe' ? 10 : 20);
      s.adventure.daily.escorts++;
      s.adventure.escort = { route, level: s.hero.level };
      this._pending(s, 'escort', route);
      log(
        s,
        `Nhận tiêu tuyến ${route === 'safe' ? 'an toàn (cọc 10)' : 'đường tắt (cọc 20)'}.`,
        (this.now ? this.now() : Date.now())
      );
    }, 'encounter');
    return this.retryEncounter();
  },
  startEscortStage3() {
    this._mutate((s) => {
      const w = ensureSideState(s, (this.now ? this.now() : Date.now()));
      const j = w.escortJourney;
      if (!j || j.stage !== 3) fail('Hãy hoàn tất chặng 1 và chặng 2 trước khi giao chiến.');
      if (s.storyProgress.pendingEncounter || w.dungeon) fail('Hãy xử lý trận đang chờ.');
      w.escort = { route: j.route, level: s.hero.level };
      this._pending(s, 'escort', j.route);
    }, 'encounter');
    return this.retryEncounter();
  },
  startTower() {
    this._mutate((s) => {
      const w = ensureSideState(s, (this.now ? this.now() : Date.now()));
      if (s.storyProgress.pendingEncounter || w.dungeon) fail('Hãy xử lý trận hoặc bí cảnh đang dở.');
      this._pending(s, 'tower', 'floor_' + (w.tower.floor ?? 1));
    }, 'encounter');
    return this.retryEncounter();
  },
  startWeeklyBoss() {
    this._mutate((s) => {
      const now = this.now ? this.now() : Date.now();
      const w = ensureSideState(s, now);
      if (s.storyProgress.pendingEncounter || w.dungeon) fail('Hãy xử lý trận hoặc bí cảnh đang dở.');
      const wb = getCurrentWeeklyBoss(now);
      const cur = w.weeklyBoss?.weekKey === wb.weekKey ? w.weeklyBoss : { weekKey: wb.weekKey, wins: 0 };
      if (cur.wins >= wb.weeklyLimit) fail(`Tuần này đã hoàn thành đủ ${wb.weeklyLimit}/${wb.weeklyLimit} lượt Boss Ngũ Hành.`);
      w.weeklyBoss = cur;
      this._pending(s, 'weeklyBoss', wb.id);
    }, 'encounter');
    return this.retryEncounter();
  },
  startElementalTower(element) {
    this._mutate((s) => {
      const now = this.now ? this.now() : Date.now();
      const w = ensureSideState(s, now);
      if (s.storyProgress.pendingEncounter || w.dungeon) fail('Hãy xử lý trận hoặc bí cảnh đang dở.');
      const def = ELEMENTAL_TOWERS.find((t) => t.element === element);
      if (!def) fail('Tháp Ngũ Hành không hợp lệ.');
      if (!isElementalTowerOpen(element, now)) {
        fail(`${def.name} chưa mở hôm nay (Lịch mở: ${def.openLabel}).`);
      }
      w.elemTowers[element] ??= { floor: 1, bestFloor: 0 };
      this._pending(s, 'elemTower', `${element}:${w.elemTowers[element].floor}`);
    }, 'encounter');
    return this.retryEncounter();
  },
  chooseLabyrinthNode(nodeId) {
    let isCombat = false;
    this._mutate((s) => {
      const now = this.now ? this.now() : Date.now();
      const w = ensureSideState(s, now);
      const lab = ensureLabyrinthState(s, now);
      if (lab.completed) fail('Đã hoàn thành cả 3 tầng Bát Quái Trận Đồ chu kỳ này!');
      if (s.storyProgress.pendingEncounter || w.dungeon) fail('Hãy xử lý trận hoặc bí cảnh đang dở.');
      const allowed = selectableLabyrinthNodes(lab);
      if (!allowed.includes(nodeId)) fail('Nút trận đồ chưa thể đi tới.');
      const node = lab.nodes.find((n) => n.id === nodeId);
      if (!node) fail('Nút trận đồ không tồn tại.');
      const meta = LABYRINTH_NODE_META[node.type];
      if (meta?.combat) {
        lab.activeNodeId = node.id;
        this._pending(s, 'labyrinth', `${lab.floor}:${node.id}`);
        isCombat = true;
      } else if (node.type === 'spring') {
        for (const id of Object.keys(lab.hpMap)) {
          lab.hpMap[id] = lab.hpMap[id] <= 0 ? 0.5 : Math.min(1, lab.hpMap[id] + 0.5);
        }
        for (const id of Object.keys(lab.energyMap)) {
          lab.energyMap[id] = Math.min(100, (lab.energyMap[id] ?? 0) + 30);
        }
        lab.clearedNodes.push(node.id);
        lab.lastNodeId = node.id;
        log(s, 'Bát Quái Trận Đồ: Nghỉ tại Suối Linh Tuyền (+50% HP, hồi sinh đồng hành & +30 Nộ).', now);
      } else if (node.type === 'recruit') {
        lab.activeNodeId = node.id;
        lab.pendingRecruit = rollMercenaryDraft(s, lab, lab.cycleKey * 31 + lab.floor * 17 + lab.clearedNodes.length);
      } else if (node.type === 'merchant') {
        lab.activeNodeId = node.id;
        lab.pendingMerchant = rollMerchantDraft(lab, lab.cycleKey * 43 + lab.floor * 23 + lab.clearedNodes.length);
      }
    }, 'world');
    return isCombat ? this.retryEncounter() : null;
  },
  pickLabyrinthRelic(relicId) {
    this._mutate((s) => {
      const now = this.now ? this.now() : Date.now();
      const lab = ensureLabyrinthState(s, now);
      if (!lab.pendingRelics?.includes(relicId)) fail('Bảo vật không nằm trong danh sách lựa chọn.');
      if (!lab.relics.includes(relicId)) lab.relics.push(relicId);
      lab.pendingRelics = null;
      const r = LABYRINTH_RELICS_BY_ID[relicId];
      log(s, `Bát Quái Trận Đồ: Nhận Bảo Vật ${r?.name ?? relicId} (${r?.desc ?? ''}).`, now);
    }, 'world');
  },
  pickLabyrinthMercenary(compId) {
    this._mutate((s) => {
      const now = this.now ? this.now() : Date.now();
      const lab = ensureLabyrinthState(s, now);
      if (!lab.pendingRecruit?.includes(compId)) fail('Cao thủ chiêu mộ tạm không hợp lệ.');
      if (!lab.mercenaries.includes(compId)) lab.mercenaries.push(compId);
      if (lab.activeNodeId && !lab.clearedNodes.includes(lab.activeNodeId)) {
        lab.clearedNodes.push(lab.activeNodeId);
        lab.lastNodeId = lab.activeNodeId;
      }
      lab.activeNodeId = null;
      lab.pendingRecruit = null;
      const c = COMPANIONS_BY_ID[compId];
      log(s, `Bát Quái Trận Đồ: Mượn tạm ${c?.name ?? compId} đồng hành suốt lượt Trận Đồ!`, now);
    }, 'world');
  },
  buyLabyrinthMerchant(offerId) {
    this._mutate((s) => {
      const now = this.now ? this.now() : Date.now();
      const lab = ensureLabyrinthState(s, now);
      const offer = (lab.pendingMerchant ?? []).find((o) => o.id === offerId);
      if (!offer) fail('Vật phẩm thương nhân không hợp lệ.');
      if (offer.cost > 0) pay(s, 'silver', offer.cost);
      if (offer.kind === 'relic') {
        if (!lab.relics.includes(offer.id)) lab.relics.push(offer.id);
      } else {
        for (const id of Object.keys(lab.hpMap)) {
          if (lab.hpMap[id] > 0) lab.hpMap[id] = Math.min(1, lab.hpMap[id] + 0.25);
        }
        for (const id of Object.keys(lab.energyMap)) {
          lab.energyMap[id] = Math.min(100, (lab.energyMap[id] ?? 0) + 20);
        }
      }
      if (lab.activeNodeId && !lab.clearedNodes.includes(lab.activeNodeId)) {
        lab.clearedNodes.push(lab.activeNodeId);
        lab.lastNodeId = lab.activeNodeId;
      }
      lab.activeNodeId = null;
      lab.pendingMerchant = null;
      log(s, `Bát Quái Trận Đồ: Giao dịch Thương Nhân thành công.`, now);
    }, 'world');
  },
  startBounty(bountyId) {
    this._mutate((s) => {
      const w = ensureSideState(s, (this.now ? this.now() : Date.now()));
      if (s.storyProgress.pendingEncounter || w.dungeon) fail('Hãy xử lý trận hoặc bí cảnh đang dở.');
      const b = activeBountiesFor(s).find((x) => x.id === bountyId && x.kind === 'combat');
      if (!b) fail('Lệnh truy nã không khả dụng.');
      if (w.bountiesDone.includes(b.id)) fail('Hôm nay đã hoàn thành lệnh truy nã này.');
      this._pending(s, 'bounty', b.id);
    }, 'encounter');
    return this.retryEncounter();
  },
  enterDungeon(id, weekly = false, difficulty = 'normal') {
    this._mutate((s) => {
      if (s.storyProgress.pendingEncounter) fail('Có trận chưa xử lý.');
      ensureSideState(s, (this.now ? this.now() : Date.now()));
      const clears = s.adventure.dungeonClearsByDiff?.[id] ?? [];
      if (difficulty === 'hard' && !s.adventure.clears.includes(id) && !clears.includes('normal')) fail('Hãy thông quan độ khó Thường trước khi mở Khó.');
      if (difficulty === 'nightmare' && !clears.includes('hard')) fail('Hãy thông quan độ khó Khó trước khi mở Ác Mộng.');
      s.adventure.dungeon = makeDungeon(s, id, weekly, (this.now ? this.now() : Date.now()), difficulty);
      useEntry(s,id);
      log(
        s,
        `Vào ${id}${weekly ? ' · thử thách tuần' : ''}; đội hình và sinh lực được giữ riêng cho lượt này.`,
        (this.now ? this.now() : Date.now())
      );
    }, 'world');
  },
  leaveDungeon() {
    this._mutate((s) => {
      if (s.storyProgress.pendingEncounter)
        fail('Hãy rút lui khỏi trận trước.');
      if (!s.adventure.dungeon) fail('Không có bí cảnh đang đi.');
      s.adventure.dungeon = null;
      log(s, 'Rời bí cảnh, không hoàn lại phí vào.', (this.now ? this.now() : Date.now()));
    }, 'world');
  },
  chooseDungeonBlessing(blessingId) {
    this._guard();
    this._mutate((s) => {
      const d = s.adventure.dungeon;
      if (!d || !d.pendingBlessings?.includes(blessingId))
        fail('Chúc phúc bí cảnh không hợp lệ.');
      const def = DUNGEON_BLESSINGS.find((b) => b.id === blessingId);
      if (!def) fail('Không tìm thấy chúc phúc.');
      d.blessings ??= [];
      if (!d.blessings.includes(blessingId)) d.blessings.push(blessingId);
      if (blessingId === 'tinh_tam') {
        for (const id of Object.keys(d.hp)) {
          if (d.hp[id] > 0) d.hp[id] = Math.min(1, d.hp[id] + 0.25);
        }
      }
      d.pendingBlessings = null;
      log(s, `Nhận chúc phúc bí cảnh: ${def.name}.`, (this.now ? this.now() : Date.now()));
    }, 'world');
  },
  sweepDungeon(id, difficulty = 'normal') {
    this._guard();
    const def = DUNGEONS.find((v) => v.id === id);
    if (!def) fail('Bí cảnh không tồn tại.');
    const diffCfg = DUNGEON_DIFFICULTIES[difficulty] ?? DUNGEON_DIFFICULTIES.normal;
    let summary = null;
    this._mutate((s) => {
      if (s.storyProgress.pendingEncounter || s.adventure.dungeon)
        fail('Hãy kết thúc trận hoặc lượt bí cảnh đang đi trước khi quét nhanh.');
      const w = s.adventure;
      const best = w.towerBest?.[id] ?? 0;
      const diffClears = w.dungeonClearsByDiff?.[id] ?? [];
      if (diffCfg.id === 'normal') {
        if (!w.clears.includes(id) && best < 10)
          fail('Hãy vượt trọn bí cảnh hoặc đạt mốc tầng 10 trước khi mở Quét nhanh.');
      } else if (!diffClears.includes(diffCfg.id)) {
        fail(`Hãy vượt trọn độ khó ${diffCfg.label} trước khi mở Quét nhanh mức này.`);
      }
      if (s.hero.level < def.level) fail('Chưa đủ cấp mở bí cảnh.');
      if (count(s, 'silver') < def.fee) fail(`Cần ${def.fee} bạc phí vào cửa.`);
      useEntry(s, id);
      pay(s, 'silver', def.fee);
      const scale = diffCfg.rewardScale ?? 1;
      const xp = Math.round((110 + def.level * 22 + best * 3) * scale);
      const silver = Math.round((def.fee * 1.6 + def.level * 4) * scale);
      const ore = Math.round((4 + Math.floor(def.level / 4)) * scale);
      const herb = Math.max(2, Math.round(2 * scale));
      const baseRank = def.level >= 12 || best >= 60 ? 3 : def.level >= 7 || best >= 25 ? 2 : 1;
      const rank = Math.max(baseRank, diffCfg.minRank ?? 1);
      const gear = pickTargetedGear(def.dropSetId, rank, ((this.now ? this.now() : Date.now()) ^ def.level * 131) >>> 0);
      give(s, 'silver', silver);
      give(s, 'ore', ore);
      give(s, 'herb', herb);
      if (gear) give(s, gear.id, 1);
      w.daily.floors += def.floors;
      w.weekly.clears++;
      s.hero = gainExperience(s.hero, xp, s.inventory);
      summary = { difficulty: diffCfg.id, xp, silver, ore, herb, gearId: gear?.id ?? null, gearName: gear?.name ?? '' };
      log(
        s,
        `Quét nhanh ${def.name} (${diffCfg.label}): +${xp} XP, +${silver} bạc, +${ore} khoáng thạch${gear ? ', nhận ' + gear.name : ''}.`,
        (this.now ? this.now() : Date.now())
      );
    }, 'world');
    return summary;
  },
  chooseRoom(index, option = 0) {
    this._guard();
    let combat = false;
    this._mutate((s) => {
      const d = s.adventure.dungeon;
      if (
        !d ||
        s.storyProgress.pendingEncounter ||
        ![0, 1].includes(index) ||
        ![0, 1].includes(option)
      )
        fail('Lối đi không hợp lệ.');
      const type = d.rooms[d.floor][index];
      d.selected = index;
      if (type === 'battle' || type === 'boss') {
        this._pending(s, 'dungeon', d.id);
        combat = true;
        return;
      }
      if (type === 'treasure') {
        give(s, 'ore', 2);
        give(s, 'herb', 1);
        give(
          s,
          'silver',
          Math.max(1, Math.round((6 + d.floor * 2) * d.rewardScale))
        );
        d.blessings ??= [];
        d.pendingBlessings = rollDungeonBlessings(d.seed, d.floor, d.blessings);
      }
      if (type === 'rest') {
        if (option === 0) pay(s, 'silver', 10);
        for (const id of Object.keys(d.hp))
          if (d.hp[id] > 0)
            d.hp[id] = Math.min(1, d.hp[id] + (option === 0 ? 0.25 : 0.08));
      }
      if (type === 'event') {
        if (option === 0) {
          pay(s, 'silver', 5);
          give(s, 'herb', 2);
        } else {
          for (const id of Object.keys(d.hp))
            if (d.hp[id] > 0) d.hp[id] = Math.max(0.02, d.hp[id] - 0.12);
          give(s, 'ore', 2);
        }
        d.blessings ??= [];
        d.pendingBlessings = rollDungeonBlessings(d.seed, d.floor + 3, d.blessings);
      }
      log(
        s,
        `Bí cảnh tầng ${d.floor + 1}: ${type}, chọn ${option === 0 ? 'thận trọng' : 'mạo hiểm'}.`,
        (this.now ? this.now() : Date.now())
      );
      d.floor++;
      d.selected = null;
    }, 'world');
    return combat ? this.retryEncounter() : null;
  },
  _worldBattle(pending) {
    const s = this.session,
      grid = new GridSystem(),
      d = s.adventure.dungeon,
      team = pending.kind === 'dungeon' ? d.squad : teamSnapshot(s);
    // Arena and escort fights must replay the original ready-screen affinity
    // snapshot, not the potentially changed live session after a reload.
    if(pending.kind!=='dungeon'&&pending.preparation){
      const levels=pending.preparation.affinityLevels,locked=pending.preparation.maxAffinity;
      if(levels||locked){
        team.affinityLevels=Object.fromEntries(team.active.map(id=>[id,levels?.[id]??(locked?.includes(id)?100:Math.min(99.999,team.affinityLevels?.[id]??0))]));
        team.maxAffinity=team.active.filter(id=>team.affinityLevels[id]>=100);
      }
    }
    if (pending.kind === 'elemTower') {
      const elKey = String(pending.questId).split(':')[0];
      const maxSlots = Math.max(2, maxTeamSlotsForChapter(s.storyProgress?.currentChapter ?? 1));
      const maxComp = Math.max(0, maxSlots - 1);
      const matchEl = (id) => {
        const def = COMPANIONS_BY_ID[id];
        if (!def) return false;
        const sect = s.adventure?.tactics?.affiliations?.[id] ?? def.sect;
        return (def.element ?? SECT_ELEMENT[sect]) === elKey;
      };
      const eligible = [
        ...s.party.active.filter(matchEl),
        ...s.party.unlocked.filter((id) => !s.party.active.includes(id) && matchEl(id))
      ].slice(0, maxComp);
      team.active = eligible;
      const elemForm = { hero: team.formation?.hero ?? { x: 2, y: 1 } };
      const fallbackCells = [{ x: 3, y: 1 }, { x: 3, y: 2 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 3 }];
      eligible.forEach((id, idx) => {
        elemForm[id] = team.formation?.[id] ?? fallbackCells[idx % fallbackCells.length];
      });
      team.formation = elemForm;
    }
    if (pending.kind === 'labyrinth') {
      const lab = ensureLabyrinthState(s, this.now ? this.now() : Date.now());
      const mercs = (lab?.mercenaries ?? []).filter((id) => COMPANIONS_BY_ID[id] && !team.active.includes(id));
      if (mercs.length) {
        const fallbackCells = [{ x: 3, y: 1 }, { x: 3, y: 2 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 3 }, { x: 2, y: 2 }];
        const used = new Set(Object.values(team.formation ?? {}).map((p) => `${p.x},${p.y}`));
        for (const mId of mercs) {
          if (team.active.length >= 5) break;
          team.active.push(mId);
          team.ranks = { ...(team.ranks ?? {}), [mId]: Math.max(4, COMPANIONS_BY_ID[mId].tier ?? 4) };
          const cell = fallbackCells.find((p) => !used.has(`${p.x},${p.y}`)) ?? { x: 1, y: 2 };
          used.add(`${cell.x},${cell.y}`);
          team.formation = { ...(team.formation ?? {}), [mId]: cell };
        }
      }
    }
    const units = fromTeam(team, 'home', grid);
    let title = '',
      level = s.hero.level,
      templates = ['companion_05', 'companion_04', 'companion_03'],
      scale = 1;
    if (pending.kind === 'arena') {
      const imported = s.adventure.arena.find((e) => e.id === pending.questId);
      if (imported) {
        units.push(...fromTeam(imported.team, 'enemy', grid));
        title = `Đại hội · ${imported.team.name}`;
      } else {
        const n = Number(pending.questId.slice(-1));
        templates = [
          ['companion_05', 'companion_03', 'companion_10'],
          ['companion_14', 'companion_06', 'companion_01'],
          ['companion_02', 'companion_09', 'companion_12']
        ][n];
        title = `Đại hội · đội AI bản địa ${n + 1}`;
        level = Math.min(20, Math.max(1, s.hero.level + n - 1));
        scale = 0.85 + n * 0.1;
      }
    }
    if (pending.kind === 'escort') {
      const safe = pending.questId === 'safe';
      title = safe ? 'Tiêu cục · đường quan' : 'Tiêu cục · đường tắt U Minh';
      scale = (safe ? 0.25 : 0.4) * (s.adventure.escortJourney?.enemyScale ?? 1);
      level = Math.max(1, s.hero.level - (safe ? 3 : 2));
      templates = safe
        ? ['companion_01', 'companion_04']
        : ['companion_14', 'companion_05', 'companion_12'];
    }
    if (pending.kind === 'dungeon') {
      const def = DUNGEONS.find((v) => v.id === d.id),
        boss = d.rooms[d.floor][d.selected] === 'boss';
      title = `${def.name} · tầng ${d.floor + 1}/${d.mode==='tower'?100:def.floors}${boss ? ' · TRẤN THỦ' : ''}`;
      level = Math.min(
        20,
        def.level + Math.floor(d.floor/(d.mode==='tower'?7:2))+(d.weekly?2:0)
      );
      scale=d.mode==='tower'?(.48+d.floor*.0045)*(boss?.8:1)*(d.weekly?1.1:1):(.65+d.floor*.045)*(boss?1.25:1);
      if(isDaiViet(s))scale*=earlyDungeonFactor(d.floor);
      scale *= DUNGEON_DIFFICULTIES[d.difficulty ?? 'normal']?.enemyScale ?? 1;
      templates = [
        ['companion_05', 'companion_06', 'companion_08'],
        ['companion_14', 'companion_09', 'companion_01'],
        ['companion_02', 'companion_03', 'companion_13'],
        ['companion_18', 'companion_04', 'companion_10'],
        ['companion_14', 'companion_07', 'companion_19'],
        ['companion_03', 'companion_01', 'companion_04', 'companion_02', 'companion_05']
      ][DUNGEONS.indexOf(def)] ?? ['companion_02', 'companion_03', 'companion_05'];
      if (d.id === 'ky_uc_ngu_vien') {
        const trialMasterId = ACADEMY_TRIAL_ORDER[d.floor % ACADEMY_TRIAL_ORDER.length];
        title = `Ký Ức Ngũ Viện · Tỷ thí ${SECT_MASTERS[trialMasterId].shortName} (Tầng ${d.floor + 1}/5)`;
      }
    }
    if(pending.kind==='chapterBoss'){
      const c=Number(pending.questId),q=this.catalog.quests.filter(q=>q.chapter===c&&q.encounter).at(-1);
      title=`Ôn trận · Boss chương ${c}`;level=Math.min(20,c+1);scale=.60+c*.008;
      templates=q?.enemyId==='companion_01'?['companion_01','companion_06','companion_05']:['companion_05','companion_04','companion_06'];
    }
    if (pending.kind === 'tower') {
      const fl = Math.max(1, Number(String(pending.questId).replace('floor_', '')) || (s.adventure.tower?.floor ?? 1));
      const isTowerBoss = fl % 5 === 0;
      const tBoss = TOWER_BOSSES[Math.floor((fl - 1) / 5) % TOWER_BOSSES.length];
      title = `Thông Thiên Tháp · Tầng ${fl}${isTowerBoss ? ' · ' + tBoss.name : ''}`;
      level = Math.min(20, Math.max(1, Math.floor(fl / 2) + 1));
      scale = (0.52 + fl * 0.032) * (isTowerBoss ? 1.22 : 1);
      templates = tBoss.templates;
    }
    if (pending.kind === 'bounty') {
      const b = activeBountiesFor(s).find((x) => x.id === pending.questId);
      title = b ? b.name : 'Truy Nã Giang Hồ';
      level = Math.min(20, Math.max(1, b?.level ?? s.hero.level));
      scale = 0.62 + level * 0.025;
      templates = b?.templates ?? ['companion_05', 'companion_04', 'companion_06'];
    }
    if (pending.kind === 'weeklyBoss') {
      const wb = WEEKLY_BOSSES.find((x) => x.id === pending.questId) ?? getCurrentWeeklyBoss(this.now ? this.now() : Date.now());
      title = `${wb.title} · ${wb.name}`;
      level = Math.min(20, Math.max(5, s.hero.level));
      scale = 0.28 + level * 0.008;
      templates = ['companion_05', 'companion_04', 'companion_06'];
    }
    if (pending.kind === 'elemTower') {
      const [elKey, flRaw] = String(pending.questId).split(':');
      const def = ELEMENTAL_TOWERS.find((t) => t.element === elKey) ?? ELEMENTAL_TOWERS[0];
      const fl = Math.max(1, Number(flRaw) || 1);
      const isBossFl = fl % 5 === 0;
      title = `${def.name} · Tầng ${fl}${isBossFl ? ' · ' + def.bossTitle : ''}`;
      level = Math.min(22, Math.max(2, Math.floor(fl / 2) + 2));
      scale = (0.50 + fl * 0.032) * (isBossFl ? 1.2 : 1);
      templates = def.templates;
    }
    if (pending.kind === 'labyrinth') {
      const [flRaw, nodeId] = String(pending.questId).split(':');
      const lab = ensureLabyrinthState(s, this.now ? this.now() : Date.now());
      const fl = Math.max(1, Number(flRaw) || lab.floor || 1);
      const node = lab.nodes.find((n) => n.id === nodeId);
      const nType = node?.type ?? 'ambush';
      const meta = LABYRINTH_NODE_META[nType] ?? LABYRINTH_NODE_META.ambush;
      title = `Bát Quái Trận Đồ · Tầng ${fl}/3 · ${meta.label}`;
      level = Math.min(24, Math.max(2, s.hero.level + fl - 2 + (nType === 'boss' ? 1 : 0)));
      scale = (0.64 + fl * 0.11) * (nType === 'boss' ? 1.24 : nType === 'elite' ? 1.12 : 0.94);
      templates = fl === 1
        ? ['companion_05', 'companion_04', 'companion_01']
        : fl === 2
          ? ['companion_06', 'companion_02', 'companion_03', 'companion_05']
          : ['companion_01', 'companion_02', 'companion_04', 'companion_06'];
    }
    const chapter=pending.kind==='chapterBoss'?Number(pending.questId):Math.min(MAX_STORY_CHAPTER,Math.floor((d?.floor??0)/5)+1),isBoss=pending.kind==='chapterBoss'||pending.kind==='weeklyBoss'||pending.kind==='dungeon'&&d.mode==='tower'&&d.rooms[d.floor][d.selected]==='boss';
    const targetCount=isBoss?4:pending.kind==='dungeon'&&d.mode==='tower'?Math.min(8,4+Math.floor(d.floor/20)):Math.min(8,Math.max(3,team.active.length+1));
    for(let i=units.filter(u=>u.team==='enemy').length;i<targetCount;i++){
      const unit=new Companion(templates[i%templates.length],{id:`enemy_${i}`,team:'enemy',level});unit.stats.maxHp=Math.round(unit.stats.maxHp*scale);unit.stats.hp=unit.stats.maxHp;unit.stats.physicalAtk*=scale;unit.stats.magicalAtk*=scale;grid.place(unit,ENEMY_CELLS.find(p=>!grid.at(p)));units.push(unit);
    }
    const _dungeonId=pending.kind==='dungeon'?d?.id??null:null;
    const _towerFloor=pending.kind==='tower'?Math.max(1,Number(String(pending.questId).replace('floor_',''))||(s.adventure.tower?.floor??1)):0;
    const _eliteMilestone=(pending.kind==='dungeon'&&((d?.floor??0)+1)%5===0)||(pending.kind==='tower'&&(_towerFloor%5===0||_towerFloor>=10));
    units.filter(u=>u.team==='enemy').forEach((u,index)=>{strengthenEnemy(u,{chapter,index,dungeonId:_dungeonId,elite:_eliteMilestone&&index===0});if(isDaiViet(s))u.canon='dai-viet';});
    // Apply each side's preparation once. Shared teams cannot import currency, training or paid buffs.
    this.prepareUnits(units, pending);
    if (pending.kind === 'weeklyBoss') {
      const wb = WEEKLY_BOSSES.find((x) => x.id === pending.questId) ?? getCurrentWeeklyBoss(this.now ? this.now() : Date.now());
      const enemiesOnly = units.filter((u) => u.team === 'enemy');
      enemiesOnly.forEach((u, idx) => {
        u.element = wb.element;
        if (idx === 0) {
          u.name = wb.name;
          u.isBoss = true;
          u.stats.maxHp = Math.round(u.stats.maxHp * 1.10);
          u.stats.hp = u.stats.maxHp;
        }
      });
    }
    if (pending.kind === 'elemTower') {
      const [elKey, flRaw] = String(pending.questId).split(':');
      const def = ELEMENTAL_TOWERS.find((t) => t.element === elKey) ?? ELEMENTAL_TOWERS[0];
      const fl = Math.max(1, Number(flRaw) || 1);
      units.filter((u) => u.team === 'enemy').forEach((u, idx) => {
        u.element = def.enemyElement;
        if (idx === 0 && fl % 5 === 0) {
          u.name = def.bossTitle;
          u.isBoss = true;
        }
      });
    }
    if (pending.kind === 'labyrinth') {
      const lab = ensureLabyrinthState(s, this.now ? this.now() : Date.now());
      applyLabyrinthRelicsToUnits(units.filter((u) => u.team === 'home'), lab);
      const nodeId = String(pending.questId).split(':')[1];
      const node = lab.nodes.find((n) => n.id === nodeId);
      if (node?.type === 'boss') {
        const lead = units.find((u) => u.team === 'enemy');
        if (lead) {
          lead.isBoss = true;
          lead.name = `Trận Chủ Tầng ${lab.floor}`;
        }
      }
    }
    if (pending.kind === 'dungeon') {
      const def = DUNGEONS.find((v) => v.id === d.id);
      const isBossRoom = d.rooms[d.floor]?.[d.selected] === 'boss';
      if (d.id === 'ky_uc_ngu_vien') {
        const trialMasterId = ACADEMY_TRIAL_ORDER[d.floor % ACADEMY_TRIAL_ORDER.length];
        const leadEnemy = units.find((u) => u.team === 'enemy');
        if (leadEnemy) applySectMasterKit(leadEnemy, trialMasterId, { asTrialBoss: true });
      } else if (isBossRoom && def?.bossId && NPCS_BY_ID[def.bossId]) {
        const leadEnemy = units.find((u) => u.team === 'enemy');
        if (leadEnemy) applyStoryIdentity(leadEnemy, NPCS_BY_ID[def.bossId]);
      }
      const blessings = d.blessings ?? [];
      for (const unit of units.filter((u) => u.team === 'home')) {
        if (blessings.includes('huyet_ngoc')) unit.damageMultiplier = (unit.damageMultiplier ?? 1) * 1.12;
        if (blessings.includes('han_suong')) {
          unit.stats.critRate = Math.min(0.85, (unit.stats.critRate ?? 0) + 0.10);
          unit.stats.critDmg = (unit.stats.critDmg ?? 1.5) + 0.20;
        }
        if (blessings.includes('thanh_phong')) {
          unit.stats.attackSpeed = (unit.stats.attackSpeed ?? 1) * 1.15;
          unit.stats.dodgeRate = Math.min(0.65, (unit.stats.dodgeRate ?? 0) + 0.08);
        }
        if (blessings.includes('tinh_tam')) unit.healMultiplier = (unit.healMultiplier ?? 1) * 1.2;
        unit.stats.hp = unit.stats.maxHp * (d.hp[unit.id] ?? 0);
      }
      grid.removeDead();
    }
    this.battleToken = pending.token;
    this.lastResult = null;
    const _weeklyDef=pending.kind==='weeklyBoss'?(WEEKLY_BOSSES.find((x)=>x.id===pending.questId)??getCurrentWeeklyBoss(this.now?this.now():Date.now())):null;
    const nextBossWave=isBoss?bossSequence(units.filter(u=>u.team==='enemy'),chapter,pending.kind==='dungeon'?{title:title.replace(' · TRẤN THỦ',''),training:false,skin:DUNGEONS.find(v=>v.id===d.id)?.bossId??(d.floor<30?'boss_river':d.floor<60?'boss_captain':'boss_marshal'),normalizeWaveSize:true,waveCounts:[4,4,5]}:pending.kind==='weeklyBoss'&&_weeklyDef?{title:`${_weeklyDef.title} · ${_weeklyDef.name}`,training:false,skin:_weeklyDef.bossId??'boss_marshal',normalizeWaveSize:true,waveCounts:[4,4,5]}:{normalizeWaveSize:true,waveCounts:[4,4,5]}):null;
    this.battle = new CombatEngine({
      enemyStatMultiplier:isDaiViet(s)?modeEnemyMultiplier(pending.kind,pending.kind==='chapterBoss'?Number(pending.questId):s.storyProgress.currentChapter):1,
      enemyLimit:8,nextBossWave,maxDuration:isBoss?360:150,
      units,
      grid,
      seed: pending.seed,
      onEvent: this.onBattleEvent
    });
    this.battle.autoUltimate =
      pending.preparation?.tactics.autoUltimate ?? true;
    this.battle.smartHoldStun = this.session.settings?.smartHoldStun ?? true;
    this.battle.encounterName = title;
    if (pending.kind === 'dungeon' && d?.rooms?.[d.floor]?.[d.selected] === 'boss') {
      const bDef = DUNGEONS.find((v) => v.id === d.id);
      const leadBoss = this.battle.units.find((u) => u.team === 'enemy');
      if (leadBoss && bDef?.bossId && NPCS_BY_ID[bDef.bossId]) {
        applyStoryIdentity(leadBoss, NPCS_BY_ID[bDef.bossId]);
      }
    }
    if (pending.kind === 'tower') {
      const fl = Math.max(1, Number(String(pending.questId).replace('floor_', '')) || 1);
      if (fl % 5 === 0) {
        const tBoss = TOWER_BOSSES[Math.floor((fl - 1) / 5) % TOWER_BOSSES.length];
        const lead = this.battle.units.find((u) => u.team === 'enemy');
        if (lead && NPCS_BY_ID[tBoss.bossId]) applyStoryIdentity(lead, NPCS_BY_ID[tBoss.bossId]);
      }
    }
    if (pending.kind === 'bounty') {
      const b = activeBountiesFor(s).find((x) => x.id === pending.questId);
      const lead = this.battle.units.find((u) => u.team === 'enemy');
      if (lead && b?.bossId && NPCS_BY_ID[b.bossId]) applyStoryIdentity(lead, NPCS_BY_ID[b.bossId]);
    }
    this.battle.start();
    const { week: bWeek } = calendar((this.now ? this.now() : Date.now()));
    applyFormationAndMealBuffs(this.battle.units, s, pending, this.battle, bWeek);
    if (pending.kind === 'dungeon' && d?.blessings?.length) {
      for (const unit of this.battle.units.filter((u) => u.team === 'home' && u.alive)) {
        if (d.blessings.includes('loi_an')) unit.energyGainMultiplier = (unit.energyGainMultiplier ?? 1) + 0.2;
        if (d.blessings.includes('kim_chung')) {
          this.battle.statuses.apply(unit, {
            type: 'shield',
            amount: unit.stats.maxHp * 0.15,
            duration: 8,
            sourceId: unit.id
          });
        }
      }
    }
    return this.battle;
  },
  settleWorld(s, pending, result, rewards) {
    const w = s.adventure,
      won = result.winner === 'home';
    ensureSideState(s, (this.now ? this.now() : Date.now()));
    if (pending.kind === 'escort') {
      const j = w.escortJourney;
      if (won) {
        rewards.xp = 90 + s.hero.level * 10;
        const baseSilver = pending.questId === 'safe' ? 75 : 150;
        rewards.silver = Math.max(20, baseSilver + (j?.bonusSilver ?? 0));
        give(s, 'silver', rewards.silver);
        give(s, 'ore', (pending.questId === 'safe' ? 3 : 5) + (j?.bonusOre ?? 0));
        give(s, 'herb', 1 + (j?.bonusHerb ?? 0));
        if (j?.guardId) {
          s.companionsAffinity ??= {};
          s.companionsAffinity[j.guardId] = Math.min(100, (s.companionsAffinity[j.guardId] ?? 0) + 6);
        }
      }
      w.escort = null;
      w.escortJourney = null;
    }
    if (pending.kind === 'tower' && won) {
      const fl = Math.max(1, Number(String(pending.questId).replace('floor_', '')) || (w.tower.floor ?? 1));
      const isBossFloor = fl % 5 === 0;
      rewards.xp = 55 + fl * 14 + (isBossFloor ? 60 : 0);
      rewards.silver = 25 + fl * 8 + (isBossFloor ? 45 : 0);
      give(s, 'silver', rewards.silver);
      give(s, 'ore', isBossFloor ? 3 : 1);
      if (isBossFloor) { give(s, 'herb', 2); give(s, 'omni_shard', 1); rewards.omniShard = (rewards.omniShard ?? 0) + 1; }
      w.tower.bestFloor = Math.max(w.tower.bestFloor ?? 0, fl);
      w.tower.floor = fl + 1;
    }
    if (pending.kind === 'weeklyBoss' && won) {
      const wb = WEEKLY_BOSSES.find((x) => x.id === pending.questId) ?? getCurrentWeeklyBoss(this.now ? this.now() : Date.now());
      const wk = getCurrentWeeklyBoss(this.now ? this.now() : Date.now()).weekKey;
      const cur = w.weeklyBoss?.weekKey === wk ? w.weeklyBoss : { weekKey: wk, wins: 0 };
      if (cur.wins < wb.weeklyLimit) {
        cur.wins += 1;
        w.weeklyBoss = cur;
        rewards.xp = wb.rewards.xp;
        rewards.silver = wb.rewards.silver;
        rewards.omniShard = wb.rewards.omniShard;
        give(s, 'silver', wb.rewards.silver);
        give(s, 'ore', wb.rewards.ore);
        give(s, 'omni_shard', wb.rewards.omniShard);
      }
    }
    if (pending.kind === 'elemTower' && won) {
      const [elKey, flRaw] = String(pending.questId).split(':');
      const fl = Math.max(1, Number(flRaw) || 1);
      const isBossFloor = fl % 5 === 0;
      rewards.xp = 65 + fl * 16 + (isBossFloor ? 75 : 0);
      rewards.silver = 30 + fl * 10 + (isBossFloor ? 55 : 0);
      give(s, 'silver', rewards.silver);
      give(s, 'ore', isBossFloor ? 3 : 1);
      if (isBossFloor) {
        give(s, 'herb', 2);
        give(s, 'omni_shard', 1);
        rewards.omniShard = (rewards.omniShard ?? 0) + 1;
      }
      w.elemTowers[elKey] ??= { floor: 1, bestFloor: 0 };
      w.elemTowers[elKey].bestFloor = Math.max(w.elemTowers[elKey].bestFloor ?? 0, fl);
      w.elemTowers[elKey].floor = fl + 1;
    }
    if (pending.kind === 'labyrinth') {
      const now = this.now ? this.now() : Date.now();
      const lab = ensureLabyrinthState(s, now);
      const [flRaw, nodeId] = String(pending.questId).split(':');
      const fl = Math.max(1, Number(flRaw) || lab.floor || 1);
      const node = lab.nodes.find((n) => n.id === nodeId);
      const postHeal = won ? postWinLabyrinthHealPct(lab) : 0;
      if (won) {
        for (const u of (this.battle?.units ?? []).filter((x) => x.team === 'home')) {
          const ratio = u.alive ? Math.max(0.05, Math.min(1, u.stats.hp / Math.max(1, u.stats.maxHp) + postHeal)) : 0;
          lab.hpMap[u.id] = ratio;
          lab.energyMap[u.id] = u.alive ? Math.min(100, Math.floor(u.stats.energy ?? 0)) : 0;
        }
      }
      lab.activeNodeId = null;
      if (won && node) {
        if (!lab.clearedNodes.includes(node.id)) lab.clearedNodes.push(node.id);
        lab.lastNodeId = node.id;
        const isBoss = node.type === 'boss';
        const isElite = node.type === 'elite';
        rewards.xp = Math.round((80 + fl * 45) * (isBoss ? 1.8 : isElite ? 1.3 : 1));
        rewards.silver = Math.round((45 + fl * 25) * (isBoss ? 2 : isElite ? 1.4 : 1));
        give(s, 'silver', rewards.silver);
        give(s, 'ore', isBoss ? 3 : isElite ? 2 : 1);
        if (isBoss) {
          const shards = fl >= lab.maxFloors ? 2 : 1;
          give(s, 'omni_shard', shards);
          give(s, 'herb', 2);
          rewards.omniShard = (rewards.omniShard ?? 0) + shards;
          lab.floorsCleared = Math.max(lab.floorsCleared ?? 0, fl);
          if (fl < lab.maxFloors) {
            lab.floor = fl + 1;
            lab.nodes = buildFloorMap(lab.cycleKey, lab.floor);
            lab.lastNodeId = null;
            lab.pendingRelics = rollRelicDraft(lab, lab.cycleKey * 53 + fl * 19, true);
          } else {
            lab.completed = true;
            lab.pendingRelics = null;
          }
        } else {
          lab.pendingRelics = rollRelicDraft(
            lab,
            lab.cycleKey * 61 + fl * 29 + lab.clearedNodes.length,
            isElite
          );
        }
      }
    }
    if (pending.kind === 'bounty' && won) {
      const b = activeBountiesFor(s).find((x) => x.id === pending.questId);
      if (b && !w.bountiesDone.includes(b.id)) {
        w.bountiesDone.push(b.id);
        rewards.xp = b.xp;
        rewards.silver = b.silver;
        give(s, 'silver', b.silver);
        if (b.ore) give(s, 'ore', b.ore);
        if (b.herb) give(s, 'herb', b.herb);
      }
    }
    if (pending.kind === 'arena' && won) {
      w.arenaPoints = (w.arenaPoints ?? 0) + 45;
    }
    if (
      pending.kind === 'arena' &&
      won &&
      !w.weekly.arenaClaims.includes(pending.questId) &&
      w.weekly.arenaClaims.length < 3
    ) {
      w.weekly.arenaClaims.push(pending.questId);
      rewards.xp = 40 + s.hero.level * 5;
      rewards.silver = 25 + s.hero.level * 2;
      give(s, 'silver', rewards.silver);
      give(s, 'ore', 2);
    }
    if (pending.kind === 'dungeon') {
      const d = w.dungeon;
      if (!won) {
        w.dungeon = null;
        log(
          s,
          'Đoàn thám hiểm rút khỏi bí cảnh; phí vào và món chuẩn bị đã tiêu hao.',
          (this.now ? this.now() : Date.now())
        );
        return;
      }
      const vampBonus = d.blessings?.includes('huyet_ngoc') ? 0.08 : 0;
      for (const unit of this.battle.units.filter((u) => u.team === 'home'))
        d.hp[unit.id] = Math.max(0, Math.min(1, unit.hpRatio + (d.mode==='tower' ? 0.35 : 0) + (unit.alive ? vampBonus : 0)));
      w.daily.floors++;
      rewards.xp = Math.max(
        10,
        Math.round((d.mode==='tower'?25+d.floor*4:40+d.floor*15)*d.rewardScale)
      );
      rewards.silver = Math.max(
        1,
        Math.round((d.mode==='tower'?12+d.floor*2:5+d.floor*3)*d.rewardScale)
      );
      give(s, 'silver', rewards.silver);
      d.coins = (d.coins ?? 0) + 12;
      d.floor++;
      if(d.mode==='tower'){
        w.towerBest??={};w.towerBest[d.id]=Math.max(w.towerBest[d.id]??0,d.floor);
        if(d.floor%5===0){d.blessings??=[];d.pendingBlessings=rollDungeonBlessings(d.seed,d.floor,d.blessings);}
        if(d.floor%10===0){for(const id of Object.keys(d.hp))d.hp[id]=1;rewards.checkpointRest=true;const tDef=DUNGEONS.find(v=>v.id===d.id),rank=d.floor>=80?4:d.floor>=40?3:2,item=pickTargetedGear(tDef?.dropSetId,rank,d.seed+d.floor);if(item){give(s,item.id,1);rewards.gear=[item.id];}give(s,'ore',Math.max(2,Math.ceil(d.floor/10)+1));}
        if(d.floor%25===0)give(s,'essence',d.floor/25);
      }
      d.selected = null;
      const def = DUNGEONS.find((v) => v.id === d.id);
      if(d.floor===(d.mode==='tower'?100:def.floors)) {
        w.weekly.clears++;
        give(s, 'ore', 4 + Math.floor(def.level / 4));
        give(s, 'herb', 2);
        const diffKey = d.difficulty ?? 'normal';
        w.dungeonClearsByDiff ??= {};
        w.dungeonClearsByDiff[d.id] ??= [];
        if (!w.dungeonClearsByDiff[d.id].includes(diffKey)) w.dungeonClearsByDiff[d.id].push(diffKey);
        const diffMinRank = DUNGEON_DIFFICULTIES[diffKey]?.minRank ?? 1;
        const clearRank = Math.max(diffMinRank, def.level >= 12 ? 3 : def.level >= 7 ? 2 : 1);
        const setDrop = pickTargetedGear(def.dropSetId, clearRank, (d.seed ?? 1) + d.floor);
        if (setDrop) {
          give(s, setDrop.id, 1);
          rewards.gear = [...(rewards.gear ?? []), setDrop.id];
        }
        if (!w.clears.includes(d.id)) {
          w.clears.push(d.id);
          give(s, `secret_${d.id}`, 1);
          const rare = EQUIPMENT.find(
            (i) => i.sect === s.hero.sect && !count(s, i.id)
          );
          if (rare) give(s, rare.id, 1);
          log(
            s,
            `Lần đầu vượt ${def.name}: bí kíp ${def.relic} và trang bị hiếm (nếu còn món chưa có).`,
            (this.now ? this.now() : Date.now())
          );
        }
        if (d.weekly && !w.weeklyClears.includes(d.week)) {
          w.weeklyClears.push(d.week);
          w.weeklyClears = w.weeklyClears.slice(-30);
          give(s, 'silver', 80);
          give(s, 'essence', 1);
          rewards.silver += 80;
        }
        w.dungeon = null;
        log(
          s,
          `Hoàn tất ${def.name}. Sinh lực không hồi giữa các tầng chiến đấu.`,
          (this.now ? this.now() : Date.now())
        );
      }
    }
    if (rewards.xp) s.hero = gainExperience(s.hero, rewards.xp, s.inventory);
  }
};
