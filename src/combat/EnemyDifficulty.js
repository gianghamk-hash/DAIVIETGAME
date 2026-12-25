/**
 * Hardcore tactical difficulty curve (V8.4 — Balanced -30% Difficulty, ceiling 3.08).
 * Every chapter demands active formation, gear upgrades, Signature Weapons,
 * and healing/tanking — enemies deal real damage from Chapter 1 onward.
 */
const CHAPTER_CURVE = Object.freeze([
  { end: 1, power: 1.09 },
  { end: 2, power: 1.29 },
  { end: 4, power: 1.51 },
  { end: 6, power: 1.79 },
  { end: 10, power: 2.16 },
  { end: 14, power: 2.49 },
  { end: 17, power: 2.72 },
  { end: 20, power: 2.91 },
  { end: 22, power: 3.00 },
  { end: 24, power: 3.08 }
]);
export function campaignEnemyMultiplier(chapter) {
  const ch = Math.floor(Number(chapter));
  if (!Number.isFinite(ch) || ch < 1) return 1;
  chapter = ch;
  return CHAPTER_CURVE.find((t) => chapter <= t.end)?.power ?? 3.08;
}

const SCALABLE_STATS = Object.freeze([
  'maxHp', 'hp', 'physicalAtk', 'magicalAtk', 'physicalDef', 'magicalDef'
]);
export function scaleEnemyStats(unit, multiplier = 1) {
  if (!unit || unit.team !== 'enemy' || unit.missionAsset) return unit;
  if (!Number.isFinite(multiplier) || multiplier <= 0)
    throw new RangeError('Hệ số sức mạnh địch không hợp lệ');
  const previous = unit.enemyStatMultiplier ?? 1;
  if (previous === multiplier) return unit;
  const ratio = multiplier / previous;
  for (const key of SCALABLE_STATS) {
    if (Number.isFinite(unit.stats?.[key])) unit.stats[key] *= ratio;
  }
  unit.enemyStatMultiplier = multiplier;
  return unit;
}

export function modeEnemyMultiplier(mode, chapter) {
  const base = campaignEnemyMultiplier(chapter);
  switch (mode) {
    case 'practice': return Number((base * 0.92).toFixed(4));
    case 'arena': return Number((base * 0.98).toFixed(4));
    case 'escort': return Number((base * 0.94).toFixed(4));
    case 'dungeon': return Number((base * 0.88).toFixed(4));
    case 'chapterBoss': return Number((base * 1.12).toFixed(4));
    case 'main': return base;
    default: return base;
  }
}
