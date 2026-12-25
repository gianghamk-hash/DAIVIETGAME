import { MAX_STORY_CHAPTER } from '../data/DaiVietStoryData.js';
import {
  ESCORT_EVENTS,
  ARENA_RANKS,
  ARENA_WEEKLY_RULES,
  DUNGEON_DIFFICULTIES,
  DUNGEON_MERCHANT_OFFERS,
  TEAM_FORMATIONS,
  BOUNTY_BOARD,
  TOWER_MILESTONES,
  DISPATCH_MISSIONS,
  CAMP_RECIPES,
  IDLE_CHEST_CONFIG
} from '../data/SideActivitiesData.js';
import { LIMITS } from '../data/StrategyData.js';
import { COMPANIONS_BY_ID } from '../data/CompanionsData.js';
import { NEW_GEAR } from '../data/GearCatalog.js';
import { gainExperience } from '../entities/HeroBuild.js';
import { ensureLabyrinthState } from './LabyrinthEngine.js';

const fail = (msg) => {
  throw new Error(msg);
};

export function currentArenaRule(week) {
  const idx = ((Number(week) || 0) % ARENA_WEEKLY_RULES.length + ARENA_WEEKLY_RULES.length) % ARENA_WEEKLY_RULES.length;
  return ARENA_WEEKLY_RULES[idx];
}

export function arenaRankFor(points = 0) {
  let rank = ARENA_RANKS[0];
  for (const r of ARENA_RANKS) {
    if (points >= r.minPoints) rank = r;
  }
  return rank;
}

export function ensureSideState(s, now = Date.now()) {
  const w = s.adventure;
  if (!w) return;
  w.formations ??= {};
  w.activeFormation ??= null;
  w.arenaPoints ??= 0;
  w.arenaRankClaimed ??= [];
  w.bountiesDone ??= [];
  w.bountyDay ??= -1;
  w.tower ??= { floor: 1, bestFloor: 0, claimedMilestones: [] };
  w.dispatches ??= [];
  w.campMealBuff ??= null;
  w.dungeonClearsByDiff ??= {};
  w.escortJourney ??= null;
  w.idleChest ??= { lastClaimAt: now, totalClaims: 0, quickClaimDay: -1 };
  w.idleChest.quickClaimDay ??= -1;
  w.elemTowers ??= {
    Kim:  { floor: 1, bestFloor: 0 },
    Moc:  { floor: 1, bestFloor: 0 },
    Thuy: { floor: 1, bestFloor: 0 },
    Hoa:  { floor: 1, bestFloor: 0 },
    Tho:  { floor: 1, bestFloor: 0 }
  };
  ensureLabyrinthState(s, now);
  const day = Math.floor((now + 7 * 3600000) / 86400000);
  if (w.bountyDay !== day) {
    w.bountyDay = day;
    w.bountiesDone = [];
  }
  return w;
}

export function activeBountiesFor(s) {
  const w = s.adventure;
  const unlockedCount = Math.min(BOUNTY_BOARD.length, 3 + Math.floor((w?.newsRead?.length ?? 0) / 2));
  return BOUNTY_BOARD.slice(0, unlockedCount);
}

export function tickDispatchesOnWin(s) {
  const w = s.adventure;
  if (!w?.dispatches?.length) return 0;
  let ticked = 0;
  for (const d of w.dispatches) {
    if (d.stepsDone < d.stepsRequired) {
      d.stepsDone++;
      ticked++;
    }
  }
  return ticked;
}

export function isDispatchReady(d, now = Date.now()) {
  return d.stepsDone >= d.stepsRequired || now >= d.readyAt;
}

export function computeIdleChest(s, now = Date.now()) {
  const w = s?.adventure;
  const last = Number(w?.idleChest?.lastClaimAt);
  const startAt = Number.isFinite(last) && last > 0 ? Math.min(last, now) : now;
  const rawMinutes = Math.max(0, Math.floor((now - startAt) / 60000));
  const elapsedMinutes = Math.min(IDLE_CHEST_CONFIG.maxMinutes, rawMinutes);
  const capped = rawMinutes >= IDLE_CHEST_CONFIG.maxMinutes;
  const chapter = Math.max(1, Math.min(MAX_STORY_CHAPTER, Number(s?.storyProgress?.currentChapter) || 1));
  const hours = elapsedMinutes / 60;
  const silver = Math.floor((IDLE_CHEST_CONFIG.silverPerHourBase + chapter * IDLE_CHEST_CONFIG.silverPerChapter) * hours);
  const xp = Math.floor((IDLE_CHEST_CONFIG.xpPerHourBase + chapter * IDLE_CHEST_CONFIG.xpPerChapter) * hours);
  const oreRate = chapter >= 12 ? 2 : IDLE_CHEST_CONFIG.orePer2HoursBase;
  const ore = Math.floor(hours / 2) * oreRate;
  const herb = Math.floor(hours / 3) * IDLE_CHEST_CONFIG.herbPer3HoursBase;
  const canClaim = elapsedMinutes >= IDLE_CHEST_CONFIG.minClaimMinutes && (silver > 0 || xp > 0 || ore > 0 || herb > 0);
  const day = Math.floor((now + 7 * 3600000) / 86400000);
  const canQuickClaim = (w?.idleChest?.quickClaimDay ?? -1) < day;
  const quickSilver = Math.floor((IDLE_CHEST_CONFIG.silverPerHourBase + chapter * IDLE_CHEST_CONFIG.silverPerChapter) * 2);
  const quickXp = Math.floor((IDLE_CHEST_CONFIG.xpPerHourBase + chapter * IDLE_CHEST_CONFIG.xpPerChapter) * 2);
  const quickOre = oreRate;
  const quickHerb = 1;
  return {
    elapsedMinutes,
    capped,
    canClaim,
    canQuickClaim,
    quickSilver,
    quickXp,
    quickOre,
    quickHerb,
    chapter,
    maxHours: IDLE_CHEST_CONFIG.maxHours,
    maxMinutes: IDLE_CHEST_CONFIG.maxMinutes,
    minClaimMinutes: IDLE_CHEST_CONFIG.minClaimMinutes,
    silver,
    xp,
    ore,
    herb
  };
}

export function applyFormationAndMealBuffs(units, s, pending, battle = null, calendarWeek = 0) {
  const w = s?.adventure;
  if (!w || !units?.length) return;
  const statUnits = units.filter((u) => !u._sideBuffsApplied);
  const homeUnits = statUnits.filter((u) => u.team === 'home');

  if (statUnits.length) {
    // 1. Active Team Formation (Võ Đạo Các Trận Pháp) applies to ALL 6 home units
    const activeFormId = w.activeFormation;
    const formLevel = activeFormId ? (w.formations?.[activeFormId] ?? 0) : 0;
    const formDef = formLevel > 0 ? TEAM_FORMATIONS.find((f) => f.id === activeFormId) : null;
    if (formDef) {
      const p = formDef.perLevel;
      for (const u of homeUnits) {
        const col = u.gridPosition?.x ?? u.position?.col ?? 1;
        const isFront = u.team === 'enemy' ? col <= 5 : col >= 2;
        if (p.frontHp && isFront) u.stats.maxHp = Math.round(u.stats.maxHp * (1 + p.frontHp * formLevel));
        if (p.frontDef && isFront) {
          u.stats.physicalDef = Math.round((u.stats.physicalDef ?? 30) * (1 + p.frontDef * formLevel));
          u.stats.magicalDef = Math.round((u.stats.magicalDef ?? 30) * (1 + p.frontDef * formLevel));
        }
        if (p.backAtk && !isFront) {
          u.stats.physicalAtk *= 1 + p.backAtk * formLevel;
          u.stats.magicalAtk *= 1 + p.backAtk * formLevel;
        }
        if (p.hp) u.stats.maxHp = Math.round(u.stats.maxHp * (1 + p.hp * formLevel));
        if (p.atk) {
          u.stats.physicalAtk *= 1 + p.atk * formLevel;
          u.stats.magicalAtk *= 1 + p.atk * formLevel;
        }
        if (p.spd) u.stats.attackSpeed = (u.stats.attackSpeed ?? 1) * (1 + p.spd * formLevel);
        if (p.dodge) u.stats.dodgeRate = Math.min(LIMITS.dodge, (u.stats.dodgeRate ?? 0) + p.dodge * formLevel);
        if (p.crit) u.stats.critRate = Math.min(LIMITS.crit, (u.stats.critRate ?? 0) + p.crit * formLevel);
        if (p.energy) u.energyGainMultiplier = (u.energyGainMultiplier ?? 1) + p.energy * formLevel;
        if (p.heal) u.healMultiplier = (u.healMultiplier ?? 1) + p.heal * formLevel;
        if (p.shield) u._formationShieldPct = (u._formationShieldPct ?? 0) + p.shield * formLevel;
      }
    }

    // 2. Camp Kitchen Meal Buff (Bếp Lửa Doanh Trại)
    const meal = w.campMealBuff;
    if (meal) {
      for (const u of homeUnits) {
        if (meal.hpMult) u.stats.maxHp = Math.round(u.stats.maxHp * meal.hpMult);
        if (meal.atkMult) {
          u.stats.physicalAtk *= meal.atkMult;
          u.stats.magicalAtk *= meal.atkMult;
        }
        if (meal.spdMult) u.stats.attackSpeed = (u.stats.attackSpeed ?? 1) * meal.spdMult;
        if (meal.dodgeBonus) u.stats.dodgeRate = Math.min(LIMITS.dodge, (u.stats.dodgeRate ?? 0) + meal.dodgeBonus);
        if (meal.healMult) u.healMultiplier = (u.healMultiplier ?? 1) * meal.healMult;
        if (meal.startEnergy) u._mealStartEnergyPct = (u._mealStartEnergyPct ?? 0) + meal.startEnergy;
        if (meal.shieldPct) u._mealShieldPct = (u._mealShieldPct ?? 0) + meal.shieldPct;
      }
    }

    // 3. Escort Journey Stage-2 choice buffs
    if (pending?.kind === 'escort' && w.escortJourney?.buffs) {
      const b = w.escortJourney.buffs;
      for (const u of homeUnits) {
        if (b.hpBonus) u.stats.maxHp = Math.round(u.stats.maxHp * (1 + b.hpBonus));
        if (b.atkBonus) {
          u.stats.physicalAtk *= 1 + b.atkBonus;
          u.stats.magicalAtk *= 1 + b.atkBonus;
        }
        if (b.spdBonus) u.stats.attackSpeed = (u.stats.attackSpeed ?? 1) * (1 + b.spdBonus);
        if (b.shieldPct) u._escortShieldPct = (u._escortShieldPct ?? 0) + b.shieldPct;
      }
    }

    // 4. Arena Weekly Rule (applies symmetrically to all units in Arena!)
    if (pending?.kind === 'arena') {
      const rule = currentArenaRule(calendarWeek);
      for (const u of statUnits) {
        if (rule.healMultiplier) u.healMultiplier = (u.healMultiplier ?? 1) * rule.healMultiplier;
        if (rule.energyGainBonus) u.energyGainMultiplier = (u.energyGainMultiplier ?? 1) + rule.energyGainBonus;
        if (rule.damageMultiplier) u.damageMultiplier = (u.damageMultiplier ?? 1) * rule.damageMultiplier;
        if (rule.hpMultiplier) u.stats.maxHp = Math.round(u.stats.maxHp * rule.hpMultiplier);
        if (rule.spdMultiplier) u.stats.attackSpeed = (u.stats.attackSpeed ?? 1) * rule.spdMultiplier;
        if (rule.critBonus) u.stats.critRate = Math.min(LIMITS.crit, (u.stats.critRate ?? 0) + rule.critBonus);
        if (rule.shieldPct) u._arenaShieldPct = (u._arenaShieldPct ?? 0) + rule.shieldPct;
      }
    }

    for (const u of statUnits) {
      u.stats.hp = u.stats.maxHp;
      u._sideBuffsApplied = true;
    }
  }

  // Post-start battle shield & starting energy hook (runs once per unit after battle.start())
  if (battle) {
    for (const u of battle.units.filter((x) => x.alive && !x._sidePostStartApplied)) {
      u._sidePostStartApplied = true;
      const pct =
        (u._formationShieldPct ?? 0) +
        (u._mealShieldPct ?? 0) +
        (u._escortShieldPct ?? 0) +
        (u._arenaShieldPct ?? 0);
      if (pct > 0) {
        battle.statuses.apply(u, {
          type: 'shield',
          amount: Math.round(u.stats.maxHp * pct),
          duration: 10,
          sourceId: u.id
        });
      }
      if (u._mealStartEnergyPct > 0 && !u.missionAsset) {
        const startEn = (u.stats.maxEnergy ?? 100) * u._mealStartEnergyPct;
        u.stats.energy = Math.min(u.stats.maxEnergy ?? 100, (u.stats.energy ?? 0) + startEn);
      }
    }
  }
}

export function sideAction(s, action, arg, now, { count, give, pay }) {
  const w = ensureSideState(s, now);

  switch (action) {
    case 'formation_upgrade': {
      const def = TEAM_FORMATIONS.find((f) => f.id === arg);
      if (!def) fail('Trận pháp không tồn tại.');
      const cur = w.formations[def.id] ?? 0;
      if (cur >= def.maxLevel) fail(`${def.name} đã đạt bậc tối đa (${def.maxLevel}).`);
      const silverCost = def.unlockCost + cur * 55;
      const oreCost = 2 + cur * 2;
      pay(s, 'silver', silverCost);
      pay(s, 'ore', oreCost);
      w.formations[def.id] = cur + 1;
      if (!w.activeFormation) w.activeFormation = def.id;
      return `${cur === 0 ? 'Mở khóa' : 'Nâng cấp'} ${def.name} lên bậc ${cur + 1}/${def.maxLevel} (áp dụng toàn đội)!`;
    }

    case 'formation_select': {
      if (arg === null || arg === '') {
        w.activeFormation = null;
        return 'Đã gỡ trận pháp hiện tại.';
      }
      const def = TEAM_FORMATIONS.find((f) => f.id === arg);
      if (!def || !(w.formations[def.id] > 0)) fail('Chưa mở khóa trận pháp này.');
      w.activeFormation = def.id;
      return `Đã kích hoạt ${def.name} (bậc ${w.formations[def.id]}) cho toàn đội hình.`;
    }

    case 'arena_claim_rank': {
      const rank = ARENA_RANKS.find((r) => r.id === arg);
      if (!rank) fail('Mốc danh hiệu Đại Hội không hợp lệ.');
      if ((w.arenaPoints ?? 0) < rank.minPoints) fail(`Cần đạt ${rank.minPoints} điểm Đại Hội.`);
      if (w.arenaRankClaimed.includes(rank.id)) fail('Đã nhận thưởng mốc hạng này.');
      w.arenaRankClaimed.push(rank.id);
      give(s, 'silver', rank.silver);
      give(s, 'ore', rank.ore);
      return `Nhận thưởng hạng ${rank.name} (${rank.title}): +${rank.silver} bạc, +${rank.ore} quặng.`;
    }

    case 'dungeon_merchant_buy': {
      const d = w.dungeon;
      if (!d) fail('Không có bí cảnh đang thám hiểm.');
      const offer = DUNGEON_MERCHANT_OFFERS.find((o) => o.id === arg);
      if (!offer) fail('Vật phẩm thương nhân không tồn tại.');
      d.coins ??= 0;
      if (d.coins < offer.cost) fail(`Cần ${offer.cost} Xu Bí Cảnh (hiện có ${d.coins}).`);
      d.coins -= offer.cost;
      if (offer.id === 'm_heal') {
        for (const id of Object.keys(d.hp)) {
          if (d.hp[id] > 0) d.hp[id] = Math.min(1, d.hp[id] + 0.35);
        }
      } else if (offer.id === 'm_atk') {
        d.blessings ??= [];
        if (!d.blessings.includes('huyet_ngoc')) d.blessings.push('huyet_ngoc');
      } else if (offer.id === 'm_shield') {
        d.blessings ??= [];
        if (!d.blessings.includes('kim_chung')) d.blessings.push('kim_chung');
      }
      return `Thương nhân bí cảnh: mua ${offer.name} (-${offer.cost} Xu).`;
    }

    case 'escort_prepare': {
      const { route, guardId = null } = arg ?? {};
      if (!['safe', 'fast'].includes(route)) fail('Tuyến vận tiêu không hợp lệ.');
      if (s.storyProgress.pendingEncounter || w.dungeon) fail('Hãy hoàn thành trận/bí cảnh đang dở trước.');
      if (w.escortJourney) fail('Đang có chuyến tiêu chưa hoàn tất.');
      if (w.daily.escorts >= 2) fail('Mỗi ngày chỉ nhận tối đa 2 chuyến tiêu.');
      if (guardId) {
        if (!s.party.unlocked.includes(guardId)) fail('Đồng hành áp tiêu chưa được chiêu mộ.');
        if (s.party.active.includes(guardId)) fail('Hãy chọn đồng hành dự bị (không nằm trong đội hình xuất chiến chính).');
      }
      const deposit = route === 'safe' ? 10 : 20;
      pay(s, 'silver', deposit);
      w.daily.escorts++;
      const eventIndex = Math.abs((now + w.daily.escorts * 31) % ESCORT_EVENTS.length);
      w.escortJourney = {
        route,
        stage: 2,
        guardId: guardId || null,
        eventId: ESCORT_EVENTS[eventIndex].id,
        enemyScale: 1,
        bonusSilver: guardId ? 25 : 0,
        bonusOre: guardId ? 1 : 0,
        bonusHerb: 0,
        buffs: {}
      };
      const guardName = guardId ? COMPANIONS_BY_ID[guardId]?.name : null;
      return `Chặng 1 hoàn tất: Xuất phát tuyến ${route === 'safe' ? 'Đường quan' : 'Đường tắt'}${guardName ? ` cùng ${guardName} áp tiêu (+25 bạc, +1 quặng khi thắng)` : ''}.`;
    }

    case 'escort_choose_event': {
      const j = w.escortJourney;
      if (!j || j.stage !== 2) fail('Không có sự kiện vận tiêu đang chờ.');
      const ev = ESCORT_EVENTS.find((e) => e.id === j.eventId);
      const choice = ev?.choices.find((c) => c.id === arg);
      if (!choice) fail('Lựa chọn sự kiện không hợp lệ.');
      if (choice.silverCost) pay(s, 'silver', choice.silverCost);
      if (choice.oreCost) pay(s, 'ore', choice.oreCost);
      j.enemyScale = choice.enemyScale ?? 1;
      j.bonusSilver += choice.bonusSilver ?? 0;
      j.bonusOre += choice.bonusOre ?? 0;
      j.bonusHerb += choice.bonusHerb ?? 0;
      j.buffs = {
        hpBonus: choice.hpBonus ?? 0,
        atkBonus: choice.atkBonus ?? 0,
        spdBonus: choice.spdBonus ?? 0,
        shieldPct: choice.shieldPct ?? 0
      };
      j.stage = 3;
      j.choiceLabel = choice.label;
      return `Chặng 2 xử lý xong: ${choice.label}. Sẵn sàng giao chiến bảo vệ xe tiêu!`;
    }

    case 'escort_cancel': {
      if (!w.escortJourney) fail('Không có chuyến tiêu đang dở.');
      w.escortJourney = null;
      return 'Đã hủy chuyến tiêu (không hoàn tiền cọc).';
    }

    case 'bounty_claim_intel': {
      const b = activeBountiesFor(s).find((x) => x.id === arg && x.kind === 'intel');
      if (!b) fail('Mẩu tin mật không khả dụng.');
      if (w.bountiesDone.includes(b.id)) fail('Hôm nay đã thu thập manh mối này.');
      w.bountiesDone.push(b.id);
      give(s, 'silver', b.silver);
      if (b.ore) give(s, 'ore', b.ore);
      if (b.herb) give(s, 'herb', b.herb);
      s.hero = gainExperience(s.hero, b.xp, s.inventory);
      return `${b.name}: nhận +${b.silver} bạc, +${b.ore} quặng, +${b.herb} thảo dược, +${b.xp} XP!`;
    }

    case 'tower_claim_milestone': {
      const m = TOWER_MILESTONES.find((x) => x.floor === Number(arg));
      if (!m) fail('Mốc Thông Thiên Tháp không hợp lệ.');
      if ((w.tower.bestFloor ?? 0) < m.floor) fail(`Cần chinh phục tầng ${m.floor} trước.`);
      if (w.tower.claimedMilestones.includes(m.floor)) fail('Đã nhận rương mốc tầng này.');
      w.tower.claimedMilestones.push(m.floor);
      give(s, 'silver', m.silver);
      give(s, 'ore', m.ore);
      give(s, 'herb', m.herb);
      const pool = NEW_GEAR.filter((g) => g.tier === m.gearTier);
      const gear = pool.length ? pool[(m.floor * 7) % pool.length] : null;
      if (gear) give(s, gear.id, 1);
      return `Rương Thông Thiên Tầng ${m.floor} (${m.title}): +${m.silver} bạc, +${m.ore} quặng${gear ? `, nhận ${gear.name}` : ''}!`;
    }

    case 'dispatch_start': {
      const { missionId, companionIds = [] } = arg ?? {};
      const m = DISPATCH_MISSIONS.find((x) => x.id === missionId);
      if (!m) fail('Nhiệm vụ ủy thác không tồn tại.');
      if (w.dispatches.length >= 3) fail('Tối đa 3 đội phái cử hoạt động cùng lúc.');
      if (w.dispatches.some((d) => d.missionId === m.id)) fail('Nhiệm vụ này đang có đội thực hiện.');
      const uniqueIds = [...new Set(companionIds)].filter(Boolean);
      if (uniqueIds.length < 1 || uniqueIds.length > 3) fail('Chọn từ 1 đến 3 đồng hành dự bị.');
      const busyIds = new Set(w.dispatches.flatMap((d) => d.companionIds));
      for (const cid of uniqueIds) {
        if (!s.party.unlocked.includes(cid)) fail('Đồng hành chưa được chiêu mộ.');
        if (s.party.active.includes(cid)) fail('Không thể cử đồng hành đang xuất chiến trong đội chính.');
        if (busyIds.has(cid)) fail('Đồng hành này đang đi làm ủy thác khác.');
      }
      const matched = uniqueIds.some((cid) => COMPANIONS_BY_ID[cid]?.sect === m.requiredSect);
      w.dispatches.push({
        id: `${m.id}_${now}`,
        missionId: m.id,
        companionIds: uniqueIds,
        matched,
        stepsDone: 0,
        stepsRequired: m.battlesRequired,
        startedAt: now,
        readyAt: now + m.durationMin * 60000
      });
      return `Đã phái cử ${uniqueIds.length} đồng hành làm "${m.name}"${matched ? ' (Khớp hệ phái: thưởng +40%!)' : ''}.`;
    }

    case 'dispatch_claim': {
      const idx = w.dispatches.findIndex((d) => d.id === arg || d.missionId === arg);
      if (idx < 0) fail('Không tìm thấy đội phái cử.');
      const d = w.dispatches[idx];
      if (!isDispatchReady(d, now)) fail(`Chưa hoàn thành (${d.stepsDone}/${d.stepsRequired} trận thắng).`);
      const m = DISPATCH_MISSIONS.find((x) => x.id === d.missionId);
      const mult = d.matched ? 1.4 : 1.0;
      const silver = Math.round(m.rewards.silver * mult);
      const ore = Math.round(m.rewards.ore * mult);
      const herb = Math.round(m.rewards.herb * mult);
      const xp = Math.round(m.rewards.xp * mult);
      const aff = Math.round(m.rewards.affinity * mult);
      if (silver > 0) give(s, 'silver', silver);
      if (ore > 0) give(s, 'ore', ore);
      if (herb > 0) give(s, 'herb', herb);
      if (xp > 0) s.hero = gainExperience(s.hero, xp, s.inventory);
      s.companionsAffinity ??= {};
      for (const cid of d.companionIds) {
        s.companionsAffinity[cid] = Math.min(100, (s.companionsAffinity[cid] ?? 0) + aff);
      }
      w.dispatches.splice(idx, 1);
      return `Thu hoạch "${m.name}": +${silver} bạc${ore ? `, +${ore} quặng` : ''}${herb ? `, +${herb} thảo dược` : ''}, +${aff} Thân Mật cho mỗi đồng hành tham gia!`;
    }

    case 'kitchen_cook': {
      const r = CAMP_RECIPES.find((x) => x.id === arg);
      if (!r) fail('Công thức nấu ăn không tồn tại.');
      for (const [itemId, qty] of Object.entries(r.cost)) {
        if (count(s, itemId) < qty) fail(`Không đủ nguyên liệu để nấu ${r.name}.`);
      }
      for (const [itemId, qty] of Object.entries(r.cost)) {
        pay(s, itemId, qty);
      }
      give(s, r.id, 1);
      w.daily.crafts = (w.daily.crafts ?? 0) + 1;
      return `Bếp Lửa: đã nấu xong 1 phần ${r.name}!`;
    }

    case 'kitchen_feast': {
      const { recipeId, companionId } = arg ?? {};
      const r = CAMP_RECIPES.find((x) => x.id === recipeId);
      if (!r) fail('Món ăn không hợp lệ.');
      if (!s.party.unlocked.includes(companionId)) fail('Đồng hành chưa được chiêu mộ.');
      pay(s, r.id, 1);
      const comp = COMPANIONS_BY_ID[companionId];
      const fav = r.preferredSects.includes(comp?.sect);
      const gain = Math.round(r.affinity * (fav ? 1.5 : 1));
      s.companionsAffinity ??= {};
      const before = s.companionsAffinity[companionId] ?? 0;
      const after = Math.min(100, before + gain);
      s.companionsAffinity[companionId] = after;
      return `Mời ${comp?.name ?? companionId} thưởng thức ${r.name}${fav ? ' (Đúng khẩu vị!)' : ''}: Thân Mật ${before} → ${after} (+${after - before}).`;
    }

    case 'kitchen_set_meal': {
      const r = CAMP_RECIPES.find((x) => x.id === arg);
      if (!r) fail('Món ăn không hợp lệ.');
      if (w.campMealBuff) fail('Đội hình đã dùng lương thực cho trận sắp tới.');
      pay(s, r.id, 1);
      w.campMealBuff = { ...r.mealBuff, name: r.name };
      return `Toàn đội dùng ${r.name}: ${r.mealBuff.label}.`;
    }

    case 'idle_claim': {
      const chest = computeIdleChest(s, now);
      if (!chest.canClaim) {
        fail(`Cần tích lũy ít nhất ${chest.minClaimMinutes} phút mới có thể nhận Rương Giang Hồ.`);
      }
      if (chest.silver > 0) give(s, 'silver', chest.silver);
      if (chest.ore > 0) give(s, 'ore', chest.ore);
      if (chest.herb > 0) give(s, 'herb', chest.herb);
      if (chest.xp > 0) s.hero = gainExperience(s.hero, chest.xp, s.inventory);
      w.idleChest = {
        ...w.idleChest,
        lastClaimAt: now,
        totalClaims: (w.idleChest?.totalClaims ?? 0) + 1
      };
      return `Nhận Lương Thảo Hành Quân (${chest.elapsedMinutes} phút · Chương ${chest.chapter}): +${chest.silver} bạc, +${chest.xp} XP${chest.ore ? `, +${chest.ore} đá rèn` : ''}${chest.herb ? `, +${chest.herb} thảo dược` : ''}.`;
    }

    case 'idle_quick_claim': {
      const chest = computeIdleChest(s, now);
      if (!chest.canQuickClaim) {
        fail('Hôm nay đã dùng lượt Thu Nhanh 2h miễn phí. Hãy quay lại vào ngày mai!');
      }
      const day = Math.floor((now + 7 * 3600000) / 86400000);
      give(s, 'silver', chest.quickSilver);
      give(s, 'ore', chest.quickOre);
      give(s, 'herb', chest.quickHerb);
      s.hero = gainExperience(s.hero, chest.quickXp, s.inventory);
      w.idleChest = {
        ...w.idleChest,
        quickClaimDay: day,
        totalClaims: (w.idleChest?.totalClaims ?? 0) + 1
      };
      return `Thu Nhanh 2h Lương Thảo (Chương ${chest.chapter}): +${chest.quickSilver} bạc, +${chest.quickXp} XP, +${chest.quickOre} đá rèn, +${chest.quickHerb} thảo dược!`;
    }

    default:
      return null;
  }
}
