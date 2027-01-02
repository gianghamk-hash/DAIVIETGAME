import { Companion } from "../entities/Companion.js";
import { pickEnemyArchetypeId, applyEnemyArchetype, ELITE_AFFIXES } from "../data/EnemyArchetypes.js";
import { resolveEnemyFactionId, getEnemyFaction } from "../data/EnemyFactionsData.js";
export { ENEMY_SPAWN_CELLS as ENEMY_CELLS } from './BoardGeometry.js';
export const DIFFICULTY = { power: 1.375, hp: 1.25, attack: 1.10 };
export const BOSS_TITLES = [
  "Đội trưởng chặn hội",
  "Chủ khảo năm viện",
  "Trưởng đội khảo lực",
  "Đầu Lĩnh Hà Lập · Chặn Đường Chân Núi",
  "Đầu lĩnh giữ kho",
  "Đội trưởng truy chứng",
  "Trấn bến Chương Dương",
  "Thám Tử Hắc Ảnh · Tập Kích Quán Rồng Lửa",
  "Quản vệ Vạn Lợi",
  "Cao Lệ · Khóa Sông Hồng",
  "Thiết Diện Quỷ · Phục Kích Hải Vân",
  "Huyết Sát Tôn Giả · Đèo Hải Vân",
  "Trịnh Nghiêm · Cổng Đại Hội",
  "Chỉ huy truy kích",
  "Chủ trận giữ trại",
  "Trấn thủ đường lương",
  "Thiết Diện Quỷ · Tập Kích Đêm",
  "Cao Lệ · Tổng Soái Thiết Kỵ",
  "Chỉ Huy Trinh Sát · Chốt Rừng Chi Lăng",
  "Thiết Diện Quỷ · Tiền Đồn Chi Lăng",
  "Thiết Diện Quỷ · Tái Xuất",
  "Tàn Quân Thiết Kỵ · Đột Phá Vòng Vây",
  "Tàn Quân Hắc Ảnh · Cản Cổng Huyết Nguyệt",
  "Tỷ Thí Giao Hữu · Quần Hùng Hội Tụ",
  "Tỷ Thí Giao Hữu · Sân Hoa Lư",
  "Huyết Sát Tôn Giả · Lõi Cổ Trận Hải Vân",
  "Trại Chủ Lục Lâm · Thương Cảng Vân Đồn",
  "Giáo Đầu Ngũ Viện · Ngũ Đại Huyền Thoại",
];
export const TROOP_SKINS = [
  "troop_spear",
  "troop_saber",
  "troop_archer",
  "troop_medic",
  "troop_raider",
  "troop_duelist",
  "troop_heavy",
  "troop_shadow",
];
const NAMED_BOSS_ACTORS = new Set([
  "cao_le",
  "thiet_dien_quy",
  "huyet_sat",
  "trinh_nghiem",
  "doc_le",
]);
const PORTRAIT_ASSET_ALIAS = {
  cao_le: "doc_le",
};
export function strengthenEnemy(
  unit,
  { chapter = 1, drill = false, index = 0, dungeonId = null, elite = false, quest = null } = {},
) {
  const ch = Math.max(1, Math.floor(Number(chapter) || 1));
  const factionId = unit.factionId ?? resolveEnemyFactionId({
    chapter: ch,
    drill,
    quest,
    dungeonId,
    bossId: unit.storyActorId || unit.characterId,
    unitName: unit.name,
  });
  const faction = getEnemyFaction(factionId);
  unit.factionId = faction.id;
  unit.faction = faction;
  const storyBossBonus = (chapter >= 13 && unit.isBoss) ? 1.15 : 1.0;
  unit.stats.maxHp = Math.round(unit.stats.maxHp * DIFFICULTY.hp * storyBossBonus);
  unit.stats.hp = unit.stats.maxHp;
  unit.stats.physicalAtk *= DIFFICULTY.attack;
  unit.stats.magicalAtk *= DIFFICULTY.attack;
  if (unit.characterId === "tay_sai" || !unit.characterId) {
    const archId = pickEnemyArchetypeId({ chapter: ch, index, drill, dungeonId, factionId: faction.id });
    const eliteAffix = (!drill && (elite || (ch >= 15 && index === 0)))
      ? ELITE_AFFIXES[(ch + index) % ELITE_AFFIXES.length]
      : null;
    applyEnemyArchetype(unit, archId, { keepName: archId.startsWith('troop_'), eliteAffix, faction });
    if (archId.startsWith('troop_')) {
      if (faction.portrait) unit.portrait = faction.portrait;
      if (faction.troopNames?.[archId]) {
        const prefix = eliteAffix ? `[Tinh Anh · ${eliteAffix.label}] ` : '';
        unit.name = `${prefix}${faction.troopNames[archId]}`;
      }
    }
  } else if (TROOP_SKINS.includes(unit.characterId)) {
    const eliteAffix = (!drill && elite)
      ? ELITE_AFFIXES[(ch + index) % ELITE_AFFIXES.length]
      : null;
    applyEnemyArchetype(unit, unit.characterId, { keepName: true, eliteAffix, faction });
    if (faction.portrait) unit.portrait = faction.portrait;
    if (faction.troopNames?.[unit.characterId]) {
      const prefix = eliteAffix ? `[Tinh Anh · ${eliteAffix.label}] ` : '';
      unit.name = `${prefix}${faction.troopNames[unit.characterId]}`;
    }
  }
  return unit;
}
export function bossSkin(chapter) {
  const num = Number(chapter) || 1;
  if (Math.abs(num - 21.5) < 0.01) return "mech_automaton";
  chapter = Math.max(1, Math.floor(num));
  if (chapter === 10) return "cao_le";
  if (chapter === 11) return "thiet_dien_quy";
  if (chapter === 12) return "huyet_sat";
  if (chapter === 13) return "trinh_nghiem";
  if (chapter === 17) return "thiet_dien_quy";
  if (chapter === 18) return "cao_le";
  if (chapter === 20 || chapter === 21) return "thiet_dien_quy";
  if (chapter === 22 || chapter === 23) return "boss_marshal";
  if (chapter === 26) return "huyet_sat";
  if (chapter === 27) return "boss_river";
  if (chapter >= 24) return "boss_examiner";
  return chapter <= 3
    ? "boss_examiner"
    : chapter === 7
      ? "boss_river"
      : chapter >= 14
        ? "boss_marshal"
        : "boss_captain";
}
/** Each new phase is a new hostile squad; surviving heroes retain HP, energy and status effects. */
export function bossSequence(
  enemies,
  rawChapter,
  {
    title = Math.abs((Number(rawChapter) || 1) - 21.5) < 0.01 ? "Huyễn Ảnh Kim Cang · Tượng Đồng Cổ Điện" : (BOSS_TITLES[Math.max(1, Math.floor(Number(rawChapter) || 1)) - 1] || BOSS_TITLES[BOSS_TITLES.length - 1]),
    skin = bossSkin(rawChapter),
    training = (Math.floor(Number(rawChapter) || 1) >= 2 && Math.floor(Number(rawChapter) || 1) <= 3) || Math.floor(Number(rawChapter) || 1) >= 24,
    waveCounts = null,
    normalizeWaveSize = false,
  } = {},
) {
  const chapter = Math.max(1, Math.floor(Number(rawChapter) || 1));
  const seeds = enemies.map((u) => ({
    template: u.templateId,
    sect: u.sect,
    element: u.element,
    stats: structuredClone(u.stats),
    skills: structuredClone(u.skills),
    passive: structuredClone(u.passive),
    name: u.name,
    characterId: u.characterId,
    canon: u.canon,
    storyActorId: u.storyActorId,
    factionId: u.factionId,
    faction: u.faction,
    _factionTraitApplied: Boolean(u._factionTraitApplied),
    _archetypeApplied: Boolean(u.archetypeId),
    archetypeId: u.archetypeId || null,
    combatRole: u.combatRole || null,
  }));
  // Named major bosses are authored at the tail of the encounter. Keep their real kit,
  // identity and BossDirector Phase 2 trigger for phase 3; earlier waves use guards.
  const isNamedLeader = (s) =>
    NAMED_BOSS_ACTORS.has(s.storyActorId) || NAMED_BOSS_ACTORS.has(s.characterId);
  const authoredLeader = seeds.find(isNamedLeader);
  const authoredLeaderId = authoredLeader
    ? (NAMED_BOSS_ACTORS.has(authoredLeader.storyActorId)
        ? authoredLeader.storyActorId
        : authoredLeader.characterId)
    : null;
  const minionSeeds = authoredLeader ? seeds.filter((s) => s !== authoredLeader) : seeds;
  const safeMinionSeeds = minionSeeds.length ? minionSeeds : seeds;
  const decorate = (u, phase, index) => {
    if (normalizeWaveSize && waveCounts && phase > 1 && index > 0) {
      const ratio = waveCounts[0] / waveCounts[phase - 1];
      u.stats.maxHp = Math.round(u.stats.maxHp * ratio);
      u.stats.hp = u.stats.maxHp;
      u.stats.physicalAtk *= ratio;
      u.stats.magicalAtk *= ratio;
    }
    if (index === 0) {
      u.isBoss = true;
      u.name = (phase < 3 ? `Mini boss ${phase} · ` : "Boss cuối · ") + title;
      const finalId =
        NAMED_BOSS_ACTORS.has(skin)
          ? skin
          : authoredLeaderId && !skin.startsWith("boss_")
            ? authoredLeaderId
            : skin;
      u.characterId =
        phase === 3 ? finalId : phase === 1 ? "boss_captain" : "boss_river";
      u.storyActorId =
        phase === 3 && NAMED_BOSS_ACTORS.has(u.characterId)
          ? (u.characterId === "doc_le" ? "cao_le" : u.characterId)
          : "boss";
      const lateCapHp = chapter >= 23 ? 0.74 : chapter >= 21 ? 0.82 : chapter >= 20 ? 0.86 : 1.0;
      const lateCapAtk = chapter >= 23 ? 0.78 : chapter >= 21 ? 0.84 : chapter >= 20 ? 0.88 : 1.0;
      u.stats.maxHp = Math.round(u.stats.maxHp * (phase === 3 ? 1.28 : 1.10) * lateCapHp);
      u.stats.hp = u.stats.maxHp;
      u.stats.physicalAtk *= (phase === 3 ? 1.05 : 1.03) * lateCapAtk;
      u.stats.magicalAtk *= (phase === 3 ? 1.05 : 1.03) * lateCapAtk;
    } else {
      u.isBoss = false;
      const waveFac = u.faction ?? getEnemyFaction(u.factionId ?? resolveEnemyFactionId({ chapter, drill: training, bossId: u.characterId, unitName: u.name }));
      u.factionId = waveFac.id;
      u.faction = waveFac;
      const archId = (!training && chapter >= 13 && index === 2)
        ? pickEnemyArchetypeId({ chapter: chapter + phase, index: 1, drill: false, factionId: waveFac.id })
        : (waveFac.rosterPool ? waveFac.rosterPool[(phase + index) % waveFac.rosterPool.length] : TROOP_SKINS[(chapter + index) % TROOP_SKINS.length]);
      u.name = (training ? "Bạn tập" : "Hộ vệ") + " " + (index + 1);
      // Guard against double-applying archetype & faction stat multipliers on already-decorated minion seeds
      const preStats = u._archetypeApplied ? structuredClone(u.stats) : null;
      applyEnemyArchetype(u, archId, { keepName: archId.startsWith('troop_'), faction: waveFac });
      if (preStats) {
        u.stats.maxHp = preStats.maxHp;
        u.stats.hp = preStats.maxHp;
        u.stats.physicalAtk = preStats.physicalAtk;
        u.stats.magicalAtk = preStats.magicalAtk;
        u.stats.physicalDef = preStats.physicalDef;
        u.stats.magicalDef = preStats.magicalDef;
        u.stats.attackSpeed = preStats.attackSpeed;
      }
      u._archetypeApplied = true;
      if (archId.startsWith('troop_') && waveFac.troopNames?.[archId]) {
        u.name = training ? (chapter >= 24 ? `Bạn tập · ${waveFac.troopNames[archId]}` : waveFac.troopNames[archId]) : `Hộ vệ · ${waveFac.troopNames[archId]}`;
      }
      u.storyActorId = archId.startsWith('mech_') ? archId : "troop";
      if (chapter >= 20) {
        const mHp = chapter >= 23 ? 0.72 : chapter >= 21 ? 0.80 : 0.85;
        const mAtk = chapter >= 23 ? 0.76 : chapter >= 21 ? 0.82 : 0.88;
        u.stats.maxHp = Math.round(u.stats.maxHp * mHp);
        u.stats.hp = u.stats.maxHp;
        u.stats.physicalAtk *= mAtk;
        u.stats.magicalAtk *= mAtk;
      }
    }
    const portraitKey = PORTRAIT_ASSET_ALIAS[u.characterId] ?? u.characterId;
    if (u.characterId?.startsWith("troop_") && u.faction?.portrait) {
      u.portrait = u.faction.portrait;
    } else {
      u.portrait =
        !/^(boss_|troop_|mech_)/.test(portraitKey)
          ? "assets/images/npcs/" + portraitKey + ".webp"
          : "assets/images/enemies/" + portraitKey + ".webp";
    }
    return u;
  };
  enemies.forEach((u, i) => {
    if (authoredLeader && isNamedLeader(u)) {
      const s = safeMinionSeeds[i % safeMinionSeeds.length];
      Object.assign(u, {
        ...s,
        templateId: s.template,
        stats: structuredClone(s.stats),
        skills: structuredClone(s.skills),
        passive: structuredClone(s.passive),
      });
    }
    decorate(u, 1, i);
  });
  return (phase) =>
    Array.from(
      {
        length:
          waveCounts?.[phase - 1] ?? (phase === 3 ? Math.min(8, 6 + Math.floor((chapter - 1) / 8)) : 4),
      },
      (_, i) => {
        const s =
          phase === 3 && i === 0 && authoredLeader
            ? authoredLeader
            : safeMinionSeeds[i % safeMinionSeeds.length];
        const u = new Companion(s.template, {
          id: `phase_${phase}_enemy_${i}`,
          team: "enemy",
          level: Math.min(30, (enemies[i % enemies.length].level || 1) + (phase === 3 && i === 0 ? 1 : 0)),
        });
        Object.assign(u, {
          ...s,
          stats: structuredClone(s.stats),
          skills: structuredClone(s.skills),
          passive: structuredClone(s.passive),
        });
        return decorate(u, phase, i);
      },
    );
}
