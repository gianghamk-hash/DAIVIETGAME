/**
 * DAIVIETGAME v2.3.0 — Wave 2 RPG Progression Systems
 * 1) 6-Slot Equipment System (104 canonical EquipmentData items + Boots & Relics)
 * 2) 5-Sect Martial Skill Tree / Tâm Pháp (backed by HeroSkillsData.js)
 * 3) Karma & Branching Story Choices (50 canonical choices + Ch 23 D23H12 & D23H18)
 */
import { EQUIPMENT } from './EquipmentData.js';
import { HERO_SKILLS } from './HeroSkillsData.js';
import { STORY_BRANCH_CHOICES, STORY_CHOICE_REACTIONS } from './StoryChoicesData.js';
import { DAI_VIET_QUESTS } from './DaiVietStoryData.js';

const CANONICAL_MULTI_CHOICES = new Map(
  DAI_VIET_QUESTS
    .filter((q) => Array.isArray(q.choices) && q.choices.length >= 2)
    .map((q) => [
      q.id,
      q.choices.map((c, idx) => ({
        id: c.id || `choice_${idx + 1}`,
        text: c.text || c.label || String(c),
        karma: Number(c.karma) || 0,
      })),
    ])
);
import { SYNERGIES } from './SynergiesData.js';

export const EQUIP_SLOTS = [
  { key: 'weapon', label: 'Vũ Khí' },
  { key: 'helmet', label: 'Mũ' },
  { key: 'armor', label: 'Giáp' },
  { key: 'boots', label: 'Hài' },
  { key: 'accessory', label: 'Trang Sức' },
  { key: 'relic', label: 'Bảo Vật' },
];

export const EXTRA_GEAR = [
  { id: 'starter_boots', name: 'Giày Vải Hành Cước', slot: 'boots', rarity: 'common', tier: 1, stats: { dodge: 0.02, maxHp: 40 }, description: 'Đôi giày vải nhẹ giúp di chuyển linh hoạt trên đường núi Tây Bắc.' },
  { id: 'boots_thatson', name: 'Hài Trúc Thất Sơn', slot: 'boots', rarity: 'rare', tier: 2, stats: { dodge: 0.05, physicalAtk: 14, maxHp: 90 }, description: 'Đan từ lụa gân trúc, bước chân êm như gió thoảng.' },
  { id: 'boots_thanglong', name: 'Chiến Ngoa Thiết Giáp', slot: 'boots', rarity: 'epic', tier: 3, stats: { dodge: 0.07, physicalDef: 18, maxHp: 180 }, description: 'Ủng da bọc đồng của quân Thiết Giáp Đại Việt.' },
  { id: 'boots_huyetnguyet', name: 'Lăng Ba Thần Hài', slot: 'boots', rarity: 'legendary', tier: 4, stats: { dodge: 0.11, critRate: 0.06, physicalAtk: 35, maxHp: 280 }, description: 'Thần hài lưu truyền từ cổ phái, bước đi để lại tàn ảnh.' },
  { id: 'relic_zippo', name: 'Bật Lửa Zippo Kỷ Vật', slot: 'relic', rarity: 'rare', tier: 1, stats: { maxHp: 65, physicalAtk: 10, critRate: 0.03 }, description: 'Kỷ vật của cha Trần Phong, mang vết móp do đỡ đòn cho Bé Na.' },
  { id: 'relic_ngocboi', name: 'Ngọc Bội Ngũ Viện', slot: 'relic', rarity: 'epic', tier: 2, stats: { maxHp: 160, physicalAtk: 24, physicalDef: 14 }, description: 'Tín vật do năm vị Chưởng môn Ngũ Đại Võ Viện ban tặng.' },
  { id: 'relic_longan', name: 'Long Ấn Đại Việt', slot: 'relic', rarity: 'legendary', tier: 4, stats: { maxHp: 340, physicalAtk: 48, physicalDef: 28, critRate: 0.08 }, description: 'Ấn tín trấn quốc giúp sĩ khí toàn quân bùng cháy.' },
];

export const ALL_GEAR = [...EQUIPMENT, ...EXTRA_GEAR];
export const GEAR_BY_ID = Object.fromEntries(ALL_GEAR.map((g) => [g.id, g]));

export function gearPrice(item) {
  if (!item) return 40;
  const r = String(item.rarity || 'common').toLowerCase();
  const base = r === 'legendary' || r === 'mythic' ? 180 : r === 'epic' ? 110 : r === 'rare' ? 55 : 25;
  return base + ((item.tier || 1) - 1) * 25;
}

export const SECT_SCHOOLS = [
  { id: 'ThieuLam', name: 'Thiếu Lâm · Hoa Lư', ultName: HERO_SKILLS.ThieuLam.ultimate.name, element: 'Thổ', desc: 'Kim Thân Quyền — Công thủ toàn diện, tạo khiên hộ thể.' },
  { id: 'VoDang', name: 'Võ Đang · Trúc Lâm', ultName: HERO_SKILLS.VoDang.ultimate.name, element: 'Kim', desc: 'Trúc Lâm Kiếm Khí — Đánh xuyên hàng, hồi nộ nhanh.' },
  { id: 'CaiBang', name: 'Cái Bang · Tản Viên', ultName: HERO_SKILLS.CaiBang.ultimate.name, element: 'Hỏa', desc: 'Tản Viên Phá Quyền — Liên hoàn áp sát, thiêu đốt địch.' },
  { id: 'NgaMi', name: 'Nga Mi · Thất Sơn', ultName: HERO_SKILLS.NgaMi.ultimate.name, element: 'Thủy', desc: 'Thất Sơn Thủy Châm — Hồi phục bền bỉ, hóa giải khống chế.' },
  { id: 'DuongMon', name: 'Đường Môn · Vân Đồn', ultName: HERO_SKILLS.DuongMon.ultimate.name, element: 'Mộc', desc: 'Vân Đồn Phi Châm — Độc sát tầm xa, bạo kích cực mạnh.' },
];

export const SKILL_BRANCHES = [
  { key: 'atkLv', name: 'Nội Công Cường Kích', desc: '+6% Công kích mỗi cấp', max: 10 },
  { key: 'hpLv', name: 'Kim Thân Hộ Thể', desc: '+8% Sinh lực & +5% Phòng thủ mỗi cấp', max: 10 },
  { key: 'critLv', name: 'Khinh Công Thân Pháp', desc: '+3% Bạo kích & +2% Né tránh mỗi cấp', max: 10 },
  { key: 'ultLv', name: 'Tuyệt Kỹ Môn Phái', desc: '+12% Sát thương Tuyệt Kỹ mỗi cấp', max: 10 },
];

export function computeHeroProgression(save) {
  const equipped = save.equipped || {};
  let gearHp = 0;
  let gearAtk = 0;
  let gearDef = 0;
  let gearCrit = 0;
  let gearDodge = 0;

  for (const slot of EQUIP_SLOTS) {
    const item = GEAR_BY_ID[equipped[slot.key]];
    if (!item?.stats) continue;
    const st = item.stats;
    gearHp += Number(st.maxHp || 0);
    gearAtk += Number(st.physicalAtk || 0) + Number(st.magicalAtk || 0);
    gearDef += Number(st.physicalDef || 0) + Number(st.magicalDef || 0);
    gearCrit += Number(st.critRate || 0);
    gearDodge += Number(st.dodge || st.dodgeRate || 0);
  }

  const skills = save.skills || { sect: 'CaiBang', atkLv: 0, hpLv: 0, critLv: 0, ultLv: 0 };
  const spent = (skills.atkLv || 0) + (skills.hpLv || 0) + (skills.critLv || 0) + (skills.ultLv || 0);
  const availPoints = Math.max(0, (save.level || 1) - spent);
  const school = SECT_SCHOOLS.find((s) => s.id === skills.sect) || SECT_SCHOOLS[2];

  const forgeBonusAtk = (save.forgeLv || 0) * 14;
  const forgeBonusHp = (save.forgeLv || 0) * 85;
  const forgeBonusDef = (save.forgeLv || 0) * 6;

  return {
    school,
    availPoints,
    spentPoints: spent,
    bonusHp: gearHp + forgeBonusHp,
    bonusAtk: gearAtk + forgeBonusAtk,
    bonusDef: gearDef + forgeBonusDef,
    bonusCrit: gearCrit + (skills.critLv || 0) * 0.03,
    bonusDodge: gearDodge + (skills.critLv || 0) * 0.02,
    hpPct: 1 + (skills.hpLv || 0) * 0.08,
    atkPct: 1 + (skills.atkLv || 0) * 0.06,
    defPct: 1 + (skills.hpLv || 0) * 0.05,
    ultMult: 1 + (skills.ultLv || 0) * 0.12,
  };
}

// Explicit climactic Chapter 23 choices (D23H12 & D23H18) + all 50 canonical STORY_BRANCH_CHOICES
const EXTRA_CH23_CHOICES = {
  D23H12: [
    { id: 'together', text: 'Nắm tay tri kỷ — hứa cùng nhau đi trọn kiếp giang hồ dù sóng gió phía trước.', karma: 3 },
    { id: 'friends', text: 'Giữ trọn nghĩa huynh đệ vào sinh ra tử — để lòng nhẹ nhàng trước đêm quyết chiến.', karma: 2 },
  ],
  D23H18: [
    { id: 'home', text: 'Bước qua khe nứt thời không — Trở về thế giới hiện đại ăn bữa cơm chủ nhật cùng mẹ.', karma: 4, branchLabel: 'Nhánh Trở Về' },
    { id: 'stay', text: 'Khép lại khe nứt cổ ngữ — Ở lại Đại Việt gây dựng thái bình cùng đồng đội.', karma: 4, branchLabel: 'Nhánh Ở Lại' },
  ],
};

const EXTRA_CH23_REACTIONS = {
  D23H18: {
    home: { speaker: 'Kha Vân', text: 'Đi bình an nhé, Trần Phong. Nhớ về ăn cơm với mẹ cậu — còn Đại Việt này, bọn ta sẽ giữ trọn lời hẹn.' },
    stay: { speaker: 'Kha Vân', text: 'Cậu chọn ở lại thật sao? Vậy thì từ hôm nay, giang hồ Đại Việt chính là nhà của cậu rồi!' },
  },
};

export function getChoicesForEpisode(epId) {
  if (!epId) return null;
  if (EXTRA_CH23_CHOICES[epId]) return EXTRA_CH23_CHOICES[epId];
  if (STORY_BRANCH_CHOICES[epId]) return STORY_BRANCH_CHOICES[epId];
  return CANONICAL_MULTI_CHOICES.get(epId) || null;
}

export function getReactionForChoice(epId, choiceId) {
  if (!epId || !choiceId) return null;
  if (EXTRA_CH23_REACTIONS[epId]?.[choiceId]) return EXTRA_CH23_REACTIONS[epId][choiceId];
  return STORY_CHOICE_REACTIONS[epId]?.[choiceId] || null;
}

export function karmaTitle(karma) {
  const k = Number(karma) || 0;
  if (k >= 60) return 'Chính Đạo Tông Sư';
  if (k >= 35) return 'Đại Hiệp Cứu Thế';
  if (k >= 15) return 'Hiệp Khách Giang Hồ';
  if (k <= -10) return 'Cô Độc Kiếm Khách';
  return 'Tân Binh Xuyên Không';
}

// === v2.8.0: KÍCH DUYÊN & TRẬN PHÁP MÔN PHÁI ===
const MONO_FORMATIONS = {
  ThieuLam: { name: 'Kim Cang Hộ Trận', desc2: '+15% Sinh lực & +15% Phòng thủ toàn đội', desc3: '+24% Sinh lực & +24% Phòng thủ toàn đội' },
  VoDang:   { name: 'Thái Cực Kiếm Trận', desc2: '+12% Tốc đánh & +10% Né tránh toàn đội', desc3: '+20% Tốc đánh & +16% Né tránh toàn đội' },
  CaiBang:  { name: 'Hỏa Bổng Xung Trận', desc2: '+14% Công kích toàn đội', desc3: '+22% Công kích toàn đội' },
  NgaMi:    { name: 'Liên Hoa Dưỡng Trận', desc2: '+18% hiệu quả Hồi phục & Khiên', desc3: '+30% hiệu quả Hồi phục & Khiên' },
  DuongMon: { name: 'Ám Khí Thiên La Trận', desc2: '+14% Tỷ lệ Bạo kích toàn đội', desc3: '+22% Tỷ lệ Bạo kích toàn đội' },
};

export function computeSquadSynergies(save, squadMembers = []) {
  const heroSect = save?.skills?.sect || 'CaiBang';
  const sectList = [heroSect, 'TuDo']; // Trần Phong + Kha Vân (Tự Do · Kim chuẩn game gốc)
  for (const m of (squadMembers || []).slice(0, 4)) {
    if (m?.sect) sectList.push(m.sect);
  }
  const present = new Set(sectList);
  const counts = {};
  for (const s of sectList) counts[s] = (counts[s] || 0) + 1;

  const active = [];
  const bonuses = {
    startShieldPct: 0,
    armorBreakChance: 0,
    energyGainMul: 1,
    dmgMul: 1,
    atkMul: 1,
    hpMul: 1,
    defMul: 1,
    critBonus: 0,
    dodgeBonus: 0,
    speedMul: 1,
    healMul: 1,
  };

  // 1) Canonical SynergiesData.js dual/triple-sect Kích Duyên
  for (const syn of SYNERGIES) {
    if (syn.requiredSects.every((s) => present.has(s))) {
      active.push({ id: syn.id, name: syn.name, kind: 'Kích Duyên', desc: syn.description });
      for (const ef of syn.effects || []) {
        if (ef.type === 'shield') bonuses.startShieldPct += ef.maxHpRatio || 0.15;
        if (ef.type === 'physical_defense_down') bonuses.armorBreakChance = Math.max(bonuses.armorBreakChance, ef.chance || 0.2);
        if (ef.type === 'energy_gain_up') bonuses.energyGainMul += ef.ratio || 0.25;
        if (ef.type === 'damage_up') bonuses.dmgMul += ef.ratio || 0.2;
      }
    }
  }

  // 2) Ngũ Viện Hợp Nhất (all 5 sects present in 6-unit squad)
  const allFive = ['ThieuLam', 'VoDang', 'CaiBang', 'NgaMi', 'DuongMon'].every((s) => present.has(s));
  if (allFive) {
    active.push({
      id: 'ngu_vien_hop_nhat',
      name: 'Ngũ Viện Hợp Nhất (Đại Trận)',
      kind: 'Trận Pháp',
      desc: 'Đủ cả 5 Môn Phái: +18% Công, +18% Sinh lực, +15% Bạo kích toàn đội.',
    });
    bonuses.atkMul += 0.18;
    bonuses.hpMul += 0.18;
    bonuses.critBonus += 0.15;
  }

  // 3) Đồng Môn Kết Trận (2+ or 3+ allies of the same sect)
  for (const [sect, cnt] of Object.entries(counts)) {
    const f = MONO_FORMATIONS[sect];
    if (!f || cnt < 2) continue;
    const tier3 = cnt >= 3;
    const scale = tier3 ? 1.6 : 1.0;
    active.push({
      id: `mono_${sect}`,
      name: `${f.name} (${cnt} đồng môn)`,
      kind: 'Trận Pháp',
      desc: tier3 ? f.desc3 : f.desc2,
    });
    if (sect === 'ThieuLam') { bonuses.hpMul += 0.15 * scale; bonuses.defMul += 0.15 * scale; }
    if (sect === 'VoDang')   { bonuses.speedMul += 0.12 * scale; bonuses.dodgeBonus += 0.10 * scale; }
    if (sect === 'CaiBang')  { bonuses.atkMul += 0.14 * scale; }
    if (sect === 'NgaMi')    { bonuses.healMul += 0.18 * scale; }
    if (sect === 'DuongMon') { bonuses.critBonus += 0.14 * scale; }
  }

  return { active, bonuses, counts, sectList };
}

// === v2.8.0: ĐỘT PHÁ / TĂNG SAO ĐỒNG HÀNH TỪ MẢNH GACHA TRÙNG ===
export const MAX_COMPANION_STARS = 5;
export const STAR_SHARD_COST = { 1: 20, 2: 40, 3: 60, 4: 100 };
export const STAR_SILVER_COST = { 1: 40, 2: 80, 3: 140, 4: 220 };
const STAR_STAT_MULTS = { 1: 1.0, 2: 1.18, 3: 1.38, 4: 1.62, 5: 1.90 };

export function getCompanionStars(save, compId) {
  return Math.max(1, Math.min(MAX_COMPANION_STARS, Number(save?.compStars?.[compId]) || 1));
}

export function getCompanionShards(save, compId) {
  return Math.max(0, Number(save?.compShards?.[compId]) || 0);
}

export function companionStarMultiplier(stars) {
  const s = Math.max(1, Math.min(MAX_COMPANION_STARS, Number(stars) || 1));
  return {
    statMul: STAR_STAT_MULTS[s] || 1.0,
    ultMul: 1 + (s - 1) * 0.12,
  };
}

export function upgradeCompanionStar(save, compId) {
  save.compStars = save.compStars || {};
  save.compShards = save.compShards || {};
  const cur = getCompanionStars(save, compId);
  if (cur >= MAX_COMPANION_STARS) return { ok: false, msg: 'Đã đạt cảnh giới tối đa 5 Sao!' };
  const needShards = STAR_SHARD_COST[cur] || 100;
  const needSilver = STAR_SILVER_COST[cur] || 200;
  const haveShards = getCompanionShards(save, compId);
  if (haveShards < needShards) return { ok: false, msg: `Cần ${needShards} mảnh đột phá (đang có ${haveShards}).` };
  if ((save.silver || 0) < needSilver) return { ok: false, msg: `Cần ${needSilver} Bạc để đột phá.` };
  save.compShards[compId] = haveShards - needShards;
  save.silver -= needSilver;
  save.compStars[compId] = cur + 1;
  return { ok: true, newStars: cur + 1, msg: `Đột phá thành công lên ${cur + 1} Sao!` };
}
