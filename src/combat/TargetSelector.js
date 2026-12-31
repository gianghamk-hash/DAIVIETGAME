const STRATEGIES = ['role', 'nearest', 'lowest_hp', 'backline', 'lowest_hp_ally', 'protect_backline'];

export function normalizeCombatRole(unit) {
  if (!unit) return 'Fighter';
  if (unit.combatRole) return unit.combatRole;
  const r = String(unit.role || '').toLowerCase();
  if (/tank|đỡ đòn|chiến xa|khôi lỗi/.test(r)) return 'Tanker';
  if (/heal|support|hỗ trợ|hồi phục|battery/.test(r)) return 'Healer';
  if (/assassin|finisher|sát thủ/.test(r)) return 'Assassin';
  if (/marksman|archer|xạ thủ|xạ kích|pháo|duongmon/.test(r) || unit.sect === 'DuongMon') return 'Marksman';
  if ((unit.stats?.attackRange || 1) >= 3) return 'Marksman';
  return 'Fighter';
}

function isBacklineTarget(u) {
  if (!u?.gridPosition) return false;
  return u.team === 'home' ? u.gridPosition.x <= 1 : u.gridPosition.x >= 6;
}

function targetVulnerabilityScore(actor, u, grid) {
  const role = normalizeCombatRole(u);
  const backlineBonus = isBacklineTarget(u) ? 40 : 0;
  const roleBonus =
    role === 'Healer' ? 35 :
    role === 'Marksman' ? 30 :
    role === 'Assassin' ? 18 :
    role === 'Fighter' ? 6 : -28; // Actively deprioritize pure Tankers for flankers/snipers
  const lowHpBonus = (1 - (u.hpRatio ?? 1)) * 28;
  const defPenalty = Math.min(24, ((u.stats?.physicalDef || 0) + (u.stats?.magicalDef || 0)) * 0.06);
  const dist = grid.distance(actor.gridPosition, u.gridPosition);
  const inRangeBonus = dist <= Math.max(1, actor.stats?.attackRange || 1) ? 24 : 0;
  return backlineBonus + roleBonus + lowHpBonus - defPenalty + inRangeBonus - dist * 2.5;
}

export class TargetSelector {
  static select(actor, units, grid, strategy = 'role') {
    if (!STRATEGIES.includes(strategy)) throw new Error('Cách chọn mục tiêu không hợp lệ.');
    if (!actor?.alive || !actor.gridPosition) return null;
    const alive = units.filter((u) => u.alive && u.gridPosition);
    const enemies = alive.filter((u) => u.team !== actor.team);
    const allies = alive.filter((u) => u.team === actor.team);
    if (!enemies.length && strategy !== 'lowest_hp_ally') return null;

    const byDistance = (a, b) =>
      grid.distance(actor.gridPosition, a.gridPosition) - grid.distance(actor.gridPosition, b.gridPosition) ||
      a.id.localeCompare(b.id);
    const byHp = (a, b) => a.hpRatio - b.hpRatio || byDistance(a, b);

    // The most recently applied valid taunt always wins (Tank counterplay against flankers/snipers).
    for (const taunt of [...actor.statusEffects].reverse()) {
      if (taunt.type !== 'taunt' || taunt.remaining <= 0) continue;
      const source = enemies.find((u) => u.id === taunt.sourceId);
      if (source) return source;
    }

    const myRole = normalizeCombatRole(actor);
    if (strategy === 'role') {
      if (actor.role === 'Battery') return allies.find((u) => u.templateId === 'hero') ?? null;
      if (myRole === 'Healer') strategy = 'lowest_hp_ally';
      else if (myRole === 'Assassin') strategy = 'backline';
      else if (myRole === 'Marksman') strategy = 'backline';
      else strategy = 'nearest';
    }

    if (strategy === 'lowest_hp_ally') {
      return allies.filter((u) => u.hpRatio < 1).sort(byHp)[0] ?? null;
    }
    if (strategy === 'lowest_hp') {
      return enemies.sort(byHp)[0] ?? null;
    }
    if (strategy === 'protect_backline') {
      // Prioritize enemy divers closest to our own backline column (x=0 for home, x=7 for enemy)
      const homeRearX = actor.team === 'home' ? 0 : 7;
      return enemies.sort((a, b) =>
        Math.abs(a.gridPosition.x - homeRearX) - Math.abs(b.gridPosition.x - homeRearX) ||
        byDistance(a, b)
      )[0] ?? null;
    }
    if (strategy === 'backline') {
      const range = Math.max(1, actor.stats?.attackRange || 1);
      // Ranged Marksmen prefer a valid squishy/backline target already inside their locked attackRange
      if (range >= 2) {
        const inRange = enemies.filter((u) => grid.distance(actor.gridPosition, u.gridPosition) <= range);
        if (inRange.length) {
          return inRange.sort((a, b) =>
            targetVulnerabilityScore(actor, b, grid) - targetVulnerabilityScore(actor, a, grid) ||
            a.id.localeCompare(b.id)
          )[0];
        }
      }
      return enemies.sort((a, b) =>
        targetVulnerabilityScore(actor, b, grid) - targetVulnerabilityScore(actor, a, grid) ||
        a.id.localeCompare(b.id)
      )[0] ?? null;
    }
    return enemies.sort(byDistance)[0] ?? null;
  }
}
