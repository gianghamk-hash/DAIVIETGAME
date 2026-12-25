/**
 * v9.0.0 Bát Quái Trận Đồ (3-Floor Roguelike Labyrinth Engine)
 * - 48-hour deterministic cycle
 * - 3 floors x 5 rows branching node map
 * - Persistent HP & Energy across combats
 * - 12 stacking Wuxia Relics, Healing Spring, Merchant, Temporary High-Tier Mercenary Recruit
 */

import { COMPANIONS } from '../data/CompanionsData.js';
import { LABYRINTH_RELICS, LABYRINTH_RELICS_BY_ID } from '../data/V900ActivitiesData.js';

const CYCLE_MS = 48 * 3600000;
const VN_OFFSET_MS = 7 * 3600000;

function seededRand(seed) {
  let x = (seed | 0) || 1337;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return ((x >>> 0) % 10000) / 10000;
  };
}

export function labyrinthCycleKey(now = Date.now()) {
  return Math.floor((now + VN_OFFSET_MS) / CYCLE_MS);
}

export function labyrinthTimeRemaining(now = Date.now()) {
  const key = labyrinthCycleKey(now);
  const nextReset = (key + 1) * CYCLE_MS - VN_OFFSET_MS;
  const ms = Math.max(0, nextReset - now);
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const pad = (v) => String(v).padStart(2, '0');
  return { ms, formatted: `${pad(h)}:${pad(m)}:${pad(s)}` };
}

export function buildFloorMap(cycleKey, floor = 1) {
  const rng = seededRand(cycleKey * 97 + floor * 313);
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  const r1Left = floor === 1 ? 'spring' : pick(['spring', 'ambush']);
  const r1Right = pick(['merchant', 'ambush']);
  const r2Left = 'recruit';
  const r2Right = floor >= 2 ? 'elite' : pick(['elite', 'merchant']);
  const r3Left = 'spring';
  const r3Right = 'elite';

  return [
    { id: `f${floor}_r0_c0`, floor, row: 0, col: 0, type: 'ambush', next: [`f${floor}_r1_c0`, `f${floor}_r1_c1`] },
    { id: `f${floor}_r1_c0`, floor, row: 1, col: 0, type: r1Left,   next: [`f${floor}_r2_c0`, `f${floor}_r2_c1`] },
    { id: `f${floor}_r1_c1`, floor, row: 1, col: 1, type: r1Right,  next: [`f${floor}_r2_c0`, `f${floor}_r2_c1`] },
    { id: `f${floor}_r2_c0`, floor, row: 2, col: 0, type: r2Left,   next: [`f${floor}_r3_c0`, `f${floor}_r3_c1`] },
    { id: `f${floor}_r2_c1`, floor, row: 2, col: 1, type: r2Right,  next: [`f${floor}_r3_c0`, `f${floor}_r3_c1`] },
    { id: `f${floor}_r3_c0`, floor, row: 3, col: 0, type: r3Left,   next: [`f${floor}_r4_c0`] },
    { id: `f${floor}_r3_c1`, floor, row: 3, col: 1, type: r3Right,  next: [`f${floor}_r4_c0`] },
    { id: `f${floor}_r4_c0`, floor, row: 4, col: 0, type: 'boss',   next: [] }
  ];
}

export function createFreshLabyrinth(cycleKey) {
  return {
    cycleKey,
    floor: 1,
    maxFloors: 3,
    nodes: buildFloorMap(cycleKey, 1),
    clearedNodes: [],
    lastNodeId: null,
    activeNodeId: null,
    relics: [],
    mercenaries: [],
    hpMap: {},
    energyMap: {},
    pendingRelics: null,
    pendingRecruit: null,
    pendingMerchant: null,
    completed: false,
    floorsCleared: 0
  };
}

export function ensureLabyrinthState(s, now = Date.now()) {
  const w = s.adventure;
  if (!w) return null;
  const key = labyrinthCycleKey(now);
  if (!w.labyrinth || w.labyrinth.cycleKey !== key) {
    w.labyrinth = createFreshLabyrinth(key);
  }
  return w.labyrinth;
}

export function selectableLabyrinthNodes(lab) {
  if (!lab || lab.completed) return [];
  if (lab.pendingRelics?.length || lab.pendingRecruit?.length || lab.pendingMerchant?.length) return [];
  if (!lab.lastNodeId) {
    const start = lab.nodes.find((n) => n.row === 0);
    return start ? [start.id] : [];
  }
  const prev = lab.nodes.find((n) => n.id === lab.lastNodeId);
  if (!prev) return [];
  return prev.next.filter((id) => !lab.clearedNodes.includes(id));
}

export function rollRelicDraft(lab, seed = 1, boostRarity = false) {
  const rng = seededRand(seed);
  const owned = new Set(lab.relics ?? []);
  const pool = LABYRINTH_RELICS.filter((r) => !owned.has(r.id));
  const candidates = pool.length >= 3 ? pool : [...LABYRINTH_RELICS];
  const weighted = candidates.map((r) => {
    let w = r.rarity === 'epic' ? 50 : r.rarity === 'legendary' ? 35 : 18;
    if (boostRarity || (lab.floor ?? 1) >= 2) {
      w = r.rarity === 'epic' ? 28 : r.rarity === 'legendary' ? 42 : 34;
    }
    return { r, score: rng() * w };
  });
  weighted.sort((a, b) => b.score - a.score);
  return weighted.slice(0, 3).map((x) => x.r.id);
}

export function rollMercenaryDraft(s, lab, seed = 1) {
  const rng = seededRand(seed);
  const unlocked = new Set(s.party?.unlocked ?? []);
  const hired = new Set(lab.mercenaries ?? []);
  // Prefer high-tier companions not yet unlocked so players can test rare heroes!
  const unownedHigh = COMPANIONS.filter((c) => !unlocked.has(c.id) && !hired.has(c.id) && (c.tier ?? 1) >= 4);
  const fallback = COMPANIONS.filter((c) => !hired.has(c.id) && (c.tier ?? 1) >= 3);
  const source = unownedHigh.length >= 3 ? unownedHigh : fallback;
  const shuffled = [...source].sort(() => rng() - 0.5);
  return shuffled.slice(0, 3).map((c) => c.id);
}

export function rollMerchantDraft(lab, seed = 1) {
  const relics = rollRelicDraft(lab, seed + 19, true).slice(0, 2);
  return [
    ...relics.map((id) => {
      const r = LABYRINTH_RELICS_BY_ID[id];
      const cost = r?.rarity === 'mythic' ? 140 : r?.rarity === 'legendary' ? 95 : 60;
      return { kind: 'relic', id, cost };
    }),
    { kind: 'elixir', id: 'free_elixir', name: 'Bình Linh Đan', desc: 'Hồi +25% HP & +20 Nộ toàn đội (Miễn phí)', cost: 0 }
  ];
}

export function applyLabyrinthRelicsToUnits(homeUnits, lab) {
  if (!lab) return;
  const relics = (lab.relics ?? []).map((id) => LABYRINTH_RELICS_BY_ID[id]).filter(Boolean);
  let hpPct = 0, atkPct = 0, defPct = 0, dmgPct = 0, healPct = 0;
  let critRate = 0, critDmg = 0, atkSpeedPct = 0, dodgeRate = 0, lifesteal = 0;
  let startEnergy = 0, startShieldPct = 0;

  for (const r of relics) {
    const m = r.mods ?? {};
    hpPct += m.hpPct ?? 0;
    atkPct += m.atkPct ?? 0;
    defPct += m.defPct ?? 0;
    dmgPct += m.dmgPct ?? 0;
    healPct += m.healPct ?? 0;
    critRate += m.critRate ?? 0;
    critDmg += m.critDmg ?? 0;
    atkSpeedPct += m.atkSpeedPct ?? 0;
    dodgeRate += m.dodgeRate ?? 0;
    lifesteal += m.lifesteal ?? 0;
    startEnergy += m.startEnergy ?? 0;
    startShieldPct += m.startShieldPct ?? 0;
  }

  for (const u of homeUnits) {
    if (hpPct > 0) u.stats.maxHp = Math.round(u.stats.maxHp * (1 + hpPct));
    if (atkPct > 0) {
      u.stats.physicalAtk *= 1 + atkPct;
      u.stats.magicalAtk *= 1 + atkPct;
    }
    if (defPct > 0) {
      u.stats.physicalDef = Math.round((u.stats.physicalDef ?? 30) * (1 + defPct));
      u.stats.magicalDef = Math.round((u.stats.magicalDef ?? 30) * (1 + defPct));
    }
    if (dmgPct > 0) u.damageMultiplier = (u.damageMultiplier ?? 1) * (1 + dmgPct);
    if (healPct > 0) u.healMultiplier = (u.healMultiplier ?? 1) * (1 + healPct);
    if (critRate > 0) u.stats.critRate = Math.min(0.9, (u.stats.critRate ?? 0) + critRate);
    if (critDmg > 0) u.stats.critDmg = (u.stats.critDmg ?? 1.5) + critDmg;
    if (atkSpeedPct > 0) u.stats.attackSpeed = (u.stats.attackSpeed ?? 1) * (1 + atkSpeedPct);
    if (dodgeRate > 0) u.stats.dodgeRate = Math.min(0.7, (u.stats.dodgeRate ?? 0) + dodgeRate);
    if (lifesteal > 0) u.stats.lifesteal = Math.min(0.65, (u.stats.lifesteal ?? 0) + lifesteal);

    // Restore persistent HP & Energy from previous labyrinth nodes
    const savedHpRatio = lab.hpMap?.[u.id];
    if (typeof savedHpRatio === 'number') {
      u.stats.hp = Math.round(u.stats.maxHp * Math.max(0, Math.min(1, savedHpRatio)));
      if (u.stats.hp <= 0) u.alive = false;
    } else {
      u.stats.hp = u.stats.maxHp;
    }

    const savedEn = lab.energyMap?.[u.id] ?? 0;
    u.stats.energy = Math.min(100, Math.max(0, savedEn + startEnergy));
    if (startShieldPct > 0 && u.alive) {
      u.shield = (u.shield ?? 0) + Math.round(u.stats.maxHp * startShieldPct);
    }
  }
  // Safety guard: never allow a labyrinth fight to start with 0 living home units
  if (homeUnits.length && homeUnits.every((u) => !u.alive || u.stats.hp <= 0)) {
    for (const u of homeUnits) {
      u.alive = true;
      u.stats.hp = Math.max(1, Math.round(u.stats.maxHp * 0.35));
    }
  }
}

export function postWinLabyrinthHealPct(lab) {
  let pct = 0;
  for (const id of lab?.relics ?? []) {
    pct += LABYRINTH_RELICS_BY_ID[id]?.mods?.postWinHealPct ?? 0;
  }
  return pct;
}
