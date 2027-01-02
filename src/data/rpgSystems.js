/**
 * DAIVIETGAME v2.3.0 — Wave 2 RPG Progression Systems
 * 1) 6-Slot Equipment System (104 canonical EquipmentData items + Boots & Relics)
 * 2) 5-Sect Martial Skill Tree / Tâm Pháp (backed by HeroSkillsData.js)
 * 3) Karma & Branching Story Choices (50 canonical choices + Ch 23 D23H12 & D23H18)
 */
import { EQUIPMENT, EQUIPMENT_SETS } from './EquipmentData.js';
import { HERO_SKILLS, HERO_MMA_SKILL } from './HeroSkillsData.js';
import { SECTS } from './SectsData.js';
import { SKILL_TREES, SKILLS_BY_ID } from './SkillTreeData.js';
import { ATTRIBUTE_BONUSES, SECT_PASSIVES } from './ProgressionBalance.js';
import { ATTRIBUTE_REASONS7 } from './BuildGuides7.js';
import { STORY_BRANCH_CHOICES, STORY_CHOICE_REACTIONS } from './StoryChoicesData.js';
import { DAI_VIET_QUESTS } from './DaiVietStoryData.js';
import { BOND_COMBOS, BOND_MIN_AFFINITY, getComboMembers, resolveBondComboVfxStyle } from './BondCombosData.js';
import { getPairAffinity, getAffinityTier } from './PartyBanterData.js';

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
import { SIGNATURE_WEAPONS_BY_OWNER, SIGNATURE_COSTS, SIGNATURE_MAX_LEVEL, scaledSignatureStats, signaturePassiveDescription } from './SignatureWeaponsData.js';
import { SUPREME_ARTS } from './SupremeArtsData.js';
import { STORY_ENDINGS } from './StoryEndings.js';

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
  const base =
    r === 'legendary' || r === 'mythic' ? 180
    : r === 'exceptional' ? 140
    : r === 'epic' ? 110
    : r === 'excellent' ? 90
    : r === 'rare' ? 55
    : 25;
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

export const HERO_ATTRIBUTES = [
  { key: 'canCot',   label: 'Căn Cốt',   icon: './assets/images/icons/shield.webp', desc: '+115 HP · +2.5 Thủ' },
  { key: 'khiHai',   label: 'Khí Hải',   icon: './assets/images/icons/lotus.webp',  desc: '+14 Nội Công · +4.5 N.Phòng' },
  { key: 'kinhLuc',  label: 'Kình Lực',  icon: './assets/images/icons/sword.webp',  desc: '+14 Ngoại Công · +1.4% ST Bạo' },
  { key: 'ngoTinh',  label: 'Ngộ Tính',  icon: './assets/images/icons/focus.webp',  desc: '+1.4% Bạo · +3.5 Nội Công' },
  { key: 'thanPhap', label: 'Thân Pháp', icon: './assets/images/icons/speed.webp',  desc: '+0.7% Né · +2% Tốc Đánh' },
  { key: 'coDuyen',  label: 'Cơ Duyên',  icon: './assets/images/icons/star.webp',   desc: '+42 HP · +0.9% Bạo · +1.7% ST Bạo' },
];

export function defaultHeroAttributes() {
  return { canCot: 0, khiHai: 0, kinhLuc: 0, ngoTinh: 0, thanPhap: 0, coDuyen: 0 };
}

export function getHeroAttrSummary(save) {
  const lv = Math.max(1, Number(save?.level) || 1);
  const totalPoints = Math.max(0, (lv - 1) * 2);
  const raw = save?.attributes || {};
  const values = {};
  let spent = 0;
  for (const a of HERO_ATTRIBUTES) {
    const v = Math.max(0, Math.floor(Number(raw[a.key]) || 0));
    values[a.key] = v;
    spent += v;
  }
  return { totalPoints, spent, free: Math.max(0, totalPoints - spent), values };
}

export function allocateHeroAttribute(save, key, count = 1) {
  if (!ATTRIBUTE_BONUSES[key]) return { ok: false, msg: 'Thuộc tính không hợp lệ.' };
  const sum = getHeroAttrSummary(save);
  const add = Math.min(Math.max(1, Math.floor(count)), sum.free);
  if (add <= 0) return { ok: false, msg: 'Chưa có điểm tiềm năng (lên cấp +2 điểm).' };
  if (!save.attributes) save.attributes = defaultHeroAttributes();
  save.attributes[key] = (Number(save.attributes[key]) || 0) + add;
  const label = HERO_ATTRIBUTES.find((a) => a.key === key)?.label || key;
  return { ok: true, added: add, msg: `+${add} ${label}!` };
}

export function resetHeroAttributes(save) {
  const sum = getHeroAttrSummary(save);
  if (sum.spent <= 0) return { ok: false, msg: 'Chưa cộng điểm thuộc tính nào.' };
  save.attributes = defaultHeroAttributes();
  return { ok: true, msg: `Đã hoàn lại ${sum.spent} điểm tiềm năng!` };
}

export function getHeroSkillTreeSummary(save) {
  const sect = save?.skills?.sect || 'CaiBang';
  const lv = Math.max(1, Number(save?.level) || 1);
  const nodes = SKILL_TREES[sect] || [];
  const learned = (Array.isArray(save?.allocatedSkills) ? save.allocatedSkills : [])
    .filter((id) => SKILLS_BY_ID[id]?.sect === sect);
  const learnedSet = new Set(learned);
  let spent = 0;
  for (const id of learned) spent += Number(SKILLS_BY_ID[id]?.cost || 1);
  const free = Math.max(0, lv - spent);
  const canLearn = (node) => {
    if (!node || learnedSet.has(node.id)) return { ok: false, reason: 'Đã học' };
    if (lv < node.minLevel) return { ok: false, reason: `Cấp ${node.minLevel}` };
    if (free < node.cost) return { ok: false, reason: `Cần ${node.cost}Đ` };
    const missingPre = (node.prerequisites || []).some((pre) => !learnedSet.has(pre));
    if (missingPre) return { ok: false, reason: 'Cần tầng trước' };
    return { ok: true, reason: `Học (${node.cost}Đ)` };
  };
  return { sect, nodes, learned, learnedSet, totalPoints: lv, spent, free, canLearn };
}

export function learnHeroSkillNode(save, nodeId) {
  const tree = getHeroSkillTreeSummary(save);
  const node = tree.nodes.find((n) => n.id === nodeId);
  if (!node) return { ok: false, msg: 'Không tìm thấy kỹ năng.' };
  const chk = tree.canLearn(node);
  if (!chk.ok) return { ok: false, msg: `Chưa đủ điều kiện: ${chk.reason}.` };
  if (!Array.isArray(save.allocatedSkills)) save.allocatedSkills = [];
  save.allocatedSkills = [...tree.learned, node.id];
  return { ok: true, node, msg: `Lĩnh ngộ ${node.name}!` };
}

export function resetHeroSkillTree(save) {
  const tree = getHeroSkillTreeSummary(save);
  if (!tree.learned.length) return { ok: false, msg: 'Chưa học kỹ năng nào.' };
  save.allocatedSkills = [];
  return { ok: true, msg: `Đã tẩy ${tree.spent} điểm kỹ năng!` };
}

function formatSkillMeta(sk, fallbackType = 'Ngoại công') {
  if (!sk) return [];
  const meta = [];
  if (sk.type === 'magical') meta.push('Nội công');
  else if (sk.type === 'physical') meta.push('Ngoại công');
  else if (sk.type === 'heal') meta.push('Hồi phục');
  else if (fallbackType) meta.push(fallbackType);
  if (sk.dmgMultiplier) meta.push(`Hệ số ${Math.round(sk.dmgMultiplier * 100)}%`);
  if (sk.healMultiplier) meta.push(`Hồi ${Math.round(sk.healMultiplier * 100)}%`);
  if (sk.energyGain) meta.push(`+${sk.energyGain} Nộ`);
  if (sk.energyCost) meta.push(`Tốn ${sk.energyCost} Nộ`);
  const tgtMap = {
    nearest_enemy: 'Địch gần nhất',
    single_enemy: '1 mục tiêu',
    front_row: 'Hàng trước địch',
    all_enemies: 'Toàn bộ địch',
    lowest_hp_enemy: 'Địch ít máu nhất',
    lowest_hp_ally: 'Đồng minh ít máu nhất',
    all_allies: 'Toàn đội',
    self: 'Bản thân',
  };
  if (sk.targetType && tgtMap[sk.targetType]) meta.push(tgtMap[sk.targetType]);
  return meta;
}

export function getHeroSkillBar(save, sectOverride = null) {
  const hasChosenSect = Boolean(save?.skills?.hasChosenSect || sectOverride);
  const lv = Math.max(1, Number(save?.level) || 1);

  if (!hasChosenSect) {
    return {
      sect: null,
      enrolled: false,
      autoAttack: {
        name: 'Quyền Cước MMA',
        icon: './assets/images/skills7/untrained_attack.webp',
        tag: 'Đánh thường',
        desc: 'Quyền cước thực chiến MMA của Trần Phong gây 100% Ngoại Công lên địch gần nhất và tích tụ 15 Nộ.',
        meta: ['Ngoại công', 'Hệ số 100%', '+15 Nộ', 'Địch gần nhất'],
        unlocked: true,
      },
      mmaSkill: {
        name: HERO_MMA_SKILL.name,
        icon: `./${HERO_MMA_SKILL.icon}`,
        tag: 'MMA · 50 Nộ',
        desc: HERO_MMA_SKILL.description,
        meta: formatSkillMeta(HERO_MMA_SKILL, 'Ngoại công'),
        unlocked: true,
      },
      ultimate: {
        name: 'Tuyệt Kỹ Môn Phái',
        icon: UI_ICONS.lock,
        tag: 'Ch.2 Hồi 10',
        desc: 'Chưa nhập môn. Hoàn thành Chương 2 · Hồi 10 tại Ngũ Đại Võ Viện để bái sư 1 môn phái duy nhất và mở khóa Tuyệt Kỹ trấn phái.',
        meta: ['Chưa mở khóa', 'Cần nhập môn Ch.2 Hồi 10'],
        unlocked: false,
      },
      passive: {
        name: 'Nội Tại Môn Phái',
        icon: UI_ICONS.lock,
        tag: 'Chưa nhập môn',
        desc: 'Nội tại đặc trưng của môn phái sẽ mở khóa ở Cấp 5 và Cấp 10 sau khi Trần Phong chính thức bái sư.',
        meta: ['Chưa mở khóa', 'Mở Lv.5 & Lv.10'],
        unlocked: false,
      },
    };
  }

  const sect = sectOverride || save?.skills?.sect || 'CaiBang';
  const kit = HERO_SKILLS[sect] || HERO_SKILLS.CaiBang;
  const tree = sectOverride ? { learned: [] } : getHeroSkillTreeSummary(save);
  let ultimate = kit.ultimate;
  for (const id of tree.learned) {
    const node = SKILLS_BY_ID[id];
    if (node?.ultimate) ultimate = node.ultimate;
  }
  const allPassives = SECT_PASSIVES[sect] || [];
  const passives = allPassives.filter((p) => lv >= p.level);
  const nextPassive = allPassives[0];
  const passiveObj = passives[passives.length - 1] || nextPassive || { name: 'Nội Tại Môn Phái', description: 'Mở khóa ở Cấp 5', level: 5 };
  const passiveDesc = allPassives.length
    ? allPassives.map((p) => `[Lv.${p.level}${lv >= p.level ? ' · Đã mở' : ' · Khóa'}] ${p.name}: ${p.description}`).join('\n')
    : passiveObj.description;
  return {
    sect,
    enrolled: true,
    autoAttack: {
      name: kit.autoAttack.name,
      icon: `./${kit.autoAttack.icon}`,
      tag: 'Đánh thường',
      desc: kit.autoAttack.description,
      meta: formatSkillMeta(kit.autoAttack),
      unlocked: true,
    },
    mmaSkill: {
      name: HERO_MMA_SKILL.name,
      icon: `./${HERO_MMA_SKILL.icon}`,
      tag: 'MMA · 50 Nộ',
      desc: HERO_MMA_SKILL.description,
      meta: formatSkillMeta(HERO_MMA_SKILL, 'Ngoại công'),
      unlocked: true,
    },
    ultimate: {
      name: ultimate.name,
      icon: `./${ultimate.icon}`,
      tag: 'Tuyệt kỹ · 100 Nộ',
      desc: ultimate.description,
      meta: formatSkillMeta(ultimate),
      unlocked: true,
    },
    passive: {
      name: passiveObj.name,
      icon: `./assets/images/v910/passive_${sect}.webp`,
      tag: passives.length ? `Nội tại (${passives.length}/${allPassives.length})` : `Mở Lv.${passiveObj.level || 5}`,
      desc: passiveDesc,
      meta: [passives.length ? `Đang kích hoạt ${passives.length} tầng` : `Mở ở Cấp ${passiveObj.level || 5}`],
      unlocked: passives.length > 0,
    },
  };
}

export function computeHeroProgression(save) {
  const lv = Math.max(1, Number(save?.level) || 1);
  const equipped = save.equipped || {};
  let gearHp = 0;
  let gearPhysAtk = 0;
  let gearMagAtk = 0;
  let gearPhysDef = 0;
  let gearMagDef = 0;
  let gearCrit = 0;
  let gearDodge = 0;
  let gearSpd = 0;
  const equippedItems = [];

  for (const slot of EQUIP_SLOTS) {
    const itemId = equipped[slot.key];
    const item = GEAR_BY_ID[itemId];
    if (!item?.stats) continue;
    equippedItems.push(item);
    const enhLv = getGearEnhanceLevel(save, itemId);
    const mult = 1 + enhLv * 0.14;
    const st = item.stats;
    gearHp += Math.round(Number(st.maxHp || 0) * mult);
    gearPhysAtk += Math.round(Number(st.physicalAtk || 0) * mult);
    gearMagAtk += Math.round(Number(st.magicalAtk || 0) * mult);
    gearPhysDef += Math.round(Number(st.physicalDef || 0) * mult);
    gearMagDef += Math.round(Number(st.magicalDef || 0) * mult);
    gearCrit += Number(st.critRate || 0);
    gearDodge += Number(st.dodge || st.dodgeRate || 0);
    gearSpd += Number(st.attackSpeed || 0);
  }

  // Equipment Set 2/3/4-piece bonuses & 4pc combat passives
  const activeEquipmentSets = [];
  for (const setDef of EQUIPMENT_SETS || []) {
    const setKey = setDef.setId ?? setDef.id;
    const count = equippedItems.filter((it) => it.setId === setKey).length;
    if (count >= (setDef.requiredPieces || 2)) {
      activeEquipmentSets.push(setDef.id);
      const ss = setDef.stats || {};
      gearHp += Math.round(Number(ss.maxHp || 0));
      gearPhysAtk += Math.round(Number(ss.physicalAtk || 0));
      gearMagAtk += Math.round(Number(ss.magicalAtk || 0));
      gearPhysDef += Math.round(Number(ss.physicalDef || 0));
      gearMagDef += Math.round(Number(ss.magicalDef || 0));
      gearCrit += Number(ss.critRate || 0);
      gearDodge += Number(ss.dodgeRate || ss.dodge || 0);
      gearSpd += Number(ss.attackSpeed || 0);
    }
  }

  const skills = save.skills || { sect: 'CaiBang', atkLv: 0, hpLv: 0, critLv: 0, ultLv: 0 };
  const spent = (skills.atkLv || 0) + (skills.hpLv || 0) + (skills.critLv || 0) + (skills.ultLv || 0);
  const availPoints = Math.max(0, lv - spent);
  const school = SECT_SCHOOLS.find((s) => s.id === skills.sect) || SECT_SCHOOLS[2];

  // 6 Canonical Attributes (game gốc ProgressionBalance.js)
  const attrSummary = getHeroAttrSummary(save);
  let attrHp = 0, attrPhysAtk = 0, attrMagAtk = 0, attrPhysDef = 0, attrMagDef = 0, attrCrit = 0, attrCritDmg = 0, attrDodge = 0, attrSpd = 0;
  for (const [key, count] of Object.entries(attrSummary.values)) {
    if (!count) continue;
    const b = ATTRIBUTE_BONUSES[key] || {};
    attrHp += Math.round((b.maxHp || 0) * count);
    attrPhysAtk += Math.round((b.physicalAtk || 0) * count);
    attrMagAtk += Math.round((b.magicalAtk || 0) * count);
    attrPhysDef += Math.round((b.physicalDef || 0) * count);
    attrMagDef += Math.round((b.magicalDef || 0) * count);
    attrCrit += (b.critRate || 0) * count;
    attrCritDmg += (b.critDmg || 0) * count;
    attrDodge += (b.dodgeRate || 0) * count;
    if (key === 'thanPhap') attrSpd += 0.02 * count;
  }

  // Sect Skill Tree Nodes (SkillTreeData.js)
  const skillTree = getHeroSkillTreeSummary(save);
  let treeHp = 0, treePhysAtk = 0, treeMagAtk = 0, treePhysDef = 0, treeMagDef = 0, treeCrit = 0, treeDodge = 0, treeSpd = 0;
  for (const id of skillTree.learned) {
    const st = SKILLS_BY_ID[id]?.stats;
    if (!st) continue;
    treeHp += Number(st.maxHp || 0);
    treePhysAtk += Number(st.physicalAtk || 0);
    treeMagAtk += Number(st.magicalAtk || 0);
    treePhysDef += Number(st.physicalDef || 0);
    treeMagDef += Number(st.magicalDef || 0);
    treeCrit += Number(st.critRate || 0);
    treeDodge += Number(st.dodgeRate || 0);
    treeSpd += Number(st.attackSpeed || 0);
  }

  const forgeBonusAtk = (save.forgeLv || 0) * 14;
  const forgeBonusHp = (save.forgeLv || 0) * 85;
  const forgeBonusDef = (save.forgeLv || 0) * 6;

  const sigLv = getSignatureLevel(save, school.id);
  const sigStats = sigLv > 0 ? getOwnerSignatureStats(save, school.id) : null;
  const sigHp = sigStats?.maxHp || 0;
  const sigPhysAtk = sigStats?.physicalAtk || 0;
  const sigMagAtk = sigStats?.magicalAtk || 0;
  const sigPhysDef = sigStats?.physicalDef || 0;
  const sigMagDef = sigStats?.magicalDef || 0;
  const sigCrit = sigStats?.critRate || 0;
  const sigCritDmg = sigStats?.critDmg || 0;
  const sigDodge = sigStats?.dodgeRate || sigStats?.dodge || 0;
  const sigSpd = sigStats?.attackSpeed || 0;

  const arts = Array.isArray(save.supremeArts) ? save.supremeArts : [];
  const hasPhaQuan = arts.includes('pha_quan_ban_nhuoc');
  const hasKimCang = arts.includes('kim_cang_bat_hoai');

  // Sect Passives at Lv.5 and Lv.10
  const activePassives = (SECT_PASSIVES[school.id] || []).filter((p) => lv >= p.level);
  let passHpPct = 0, passAtkPct = 0, passDefPct = 0, passCrit = 0, passDodge = 0, passSpd = 0;
  for (const p of activePassives) {
    passHpPct += Number(p.ratios?.maxHp || 0);
    passAtkPct += Number(p.ratios?.physicalAtk || 0) + Number(p.ratios?.magicalAtk || 0);
    passDefPct += Number(p.ratios?.physicalDef || 0) + Number(p.ratios?.magicalDef || 0);
    passSpd += Number(p.ratios?.attackSpeed || 0);
    passCrit += Number(p.stats?.critRate || 0);
    passDodge += Number(p.stats?.dodgeRate || 0);
  }

  const hpPct = 1 + (skills.hpLv || 0) * 0.08 + (hasKimCang ? 0.22 : 0) + passHpPct;
  const atkPct = 1 + (skills.atkLv || 0) * 0.06 + (hasPhaQuan ? 0.16 : 0) + passAtkPct;
  const defPct = 1 + (skills.hpLv || 0) * 0.05 + (hasKimCang ? 0.15 : 0) + passDefPct;

  const bonusHp = gearHp + forgeBonusHp + sigHp + attrHp + treeHp;
  const bonusAtk = gearPhysAtk + gearMagAtk + forgeBonusAtk + sigPhysAtk + sigMagAtk + attrPhysAtk + attrMagAtk + treePhysAtk + treeMagAtk;
  const bonusDef = gearPhysDef + gearMagDef + forgeBonusDef + sigPhysDef + sigMagDef + attrPhysDef + attrMagDef + treePhysDef + treeMagDef;
  const bonusCrit = gearCrit + sigCrit + attrCrit + treeCrit + passCrit + (skills.critLv || 0) * 0.03 + (hasPhaQuan ? 0.10 : 0);
  const bonusDodge = gearDodge + sigDodge + attrDodge + treeDodge + passDodge + (skills.critLv || 0) * 0.02;

  // Compute full detailed readout stats (Base Sect + Level Growth + all bonuses)
  const sectDef = SECTS[school.id] || SECTS.CaiBang;
  const bSt = sectDef.baseStats || {};
  const gSt = sectDef.growthPerLevel || {};
  const lvG = lv - 1;
  const fullStats = {
    maxHp: Math.round(((bSt.maxHp || 1500) + (gSt.maxHp || 160) * lvG + bonusHp) * hpPct),
    physicalAtk: Math.round(((bSt.physicalAtk || 90) + (gSt.physicalAtk || 14) * lvG + gearPhysAtk + forgeBonusAtk + sigPhysAtk + attrPhysAtk + treePhysAtk) * atkPct),
    magicalAtk: Math.round(((bSt.magicalAtk || 40) + (gSt.magicalAtk || 8) * lvG + gearMagAtk + sigMagAtk + attrMagAtk + treeMagAtk) * atkPct),
    physicalDef: Math.round(((bSt.physicalDef || 55) + (gSt.physicalDef || 6) * lvG + gearPhysDef + forgeBonusDef + sigPhysDef + attrPhysDef + treePhysDef) * defPct),
    magicalDef: Math.round(((bSt.magicalDef || 45) + (gSt.magicalDef || 5) * lvG + gearMagDef + sigMagDef + attrMagDef + treeMagDef) * defPct),
    critRate: Math.min(0.85, (bSt.critRate || 0.10) + bonusCrit),
    critDmg: Math.min(2.5, 1.5 + attrCritDmg + sigCritDmg),
    dodgeRate: Math.min(0.65, (bSt.dodgeRate || 0.06) + bonusDodge),
    attackSpeed: Number(((bSt.attackSpeed || 0.9) * (1 + attrSpd + treeSpd + passSpd) + gearSpd + sigSpd).toFixed(2)),
  };

  return {
    school,
    sect: school.id,
    hasChosenSect: Boolean(skills.hasChosenSect),
    signatureLevel: sigLv,
    allocatedSkills: [...skillTree.learned],
    activeEquipmentSets,
    availPoints,
    spentPoints: spent,
    freeAttrPoints: attrSummary.free,
    freeSkillPoints: skillTree.free,
    attrSummary,
    skillTree,
    skillBar: getHeroSkillBar(save),
    sectGuide: ATTRIBUTE_REASONS7[school.id] || '',
    fullStats,
    bonusHp,
    bonusAtk,
    bonusDef,
    bonusCrit,
    bonusDodge,
    hpPct,
    atkPct,
    defPct,
    ultMult: 1 + (skills.ultLv || 0) * 0.12 + (hasPhaQuan ? 0.18 : 0),
    sigLv,
    hasPhaQuan,
    hasKimCang,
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


// === v2.21.0: Equipment Enhancement (+1..+10), Sell/Dismantle, Signature Weapons, Supreme Arts & Story Endings ===

export const GEAR_MAX_ENHANCE = 10;

export function getGearEnhanceLevel(save, itemId) {
  return Math.max(0, Math.min(GEAR_MAX_ENHANCE, Number(save?.gearEnhance?.[itemId] || 0)));
}

export function getGearEnhanceCost(item, curLv = 0) {
  if (!item) return 40;
  const r = String(item.rarity || 'common').toLowerCase();
  const mul =
    (r === 'legendary' || r === 'mythic') ? 1.8
    : r === 'exceptional' ? 1.6
    : r === 'epic' ? 1.45
    : r === 'excellent' ? 1.35
    : r === 'rare' ? 1.2
    : 1.0;
  return Math.round((26 + curLv * 22) * mul);
}

export function enhanceGearItem(save, itemId) {
  const item = GEAR_BY_ID[itemId];
  if (!item) return { ok: false, msg: 'Không tìm thấy trang bị.' };
  if (!Array.isArray(save.ownedGear) || !save.ownedGear.includes(itemId)) {
    return { ok: false, msg: 'Trang bị chưa có trong hành trang.' };
  }
  const curLv = getGearEnhanceLevel(save, itemId);
  if (curLv >= GEAR_MAX_ENHANCE) return { ok: false, msg: `${item.name} đã đạt cường hóa tối đa (+${GEAR_MAX_ENHANCE}).` };
  const cost = getGearEnhanceCost(item, curLv);
  if ((save.silver || 0) < cost) return { ok: false, msg: `Cần ${cost} Bạc để cường hóa lên +${curLv + 1}.` };
  save.silver = Math.max(0, Math.round((Number(save.silver) || 0) - cost));
  if (!save.gearEnhance) save.gearEnhance = {};
  save.gearEnhance[itemId] = curLv + 1;
  return { ok: true, level: curLv + 1, cost, msg: `Cường hóa thành công ${item.name} +${curLv + 1} (+${(curLv + 1) * 14}% chỉ số)!` };
}

export function getGearSellValue(item, enhLv = 0) {
  if (!item) return 15;
  return Math.max(12, Math.round(gearPrice(item) * 0.55 + enhLv * 18));
}

export function sellGearItem(save, itemId) {
  const item = GEAR_BY_ID[itemId];
  if (!item) return { ok: false, msg: 'Không tìm thấy trang bị.' };
  const eqValues = Object.values(save.equipped || {});
  const inv = Array.isArray(save.ownedGear) ? save.ownedGear : [];
  const copies = inv.filter((id) => id === itemId).length;
  if (eqValues.includes(itemId) && copies <= 1) {
    return { ok: false, msg: 'Đang mặc trang bị này — hãy tháo ra trước khi bán.' };
  }
  const idx = inv.indexOf(itemId);
  if (idx < 0) return { ok: false, msg: 'Trang bị không có trong hành trang.' };
  const enhLv = copies <= 1 ? getGearEnhanceLevel(save, itemId) : 0;
  const gain = getGearSellValue(item, enhLv);
  inv.splice(idx, 1);
  if (copies <= 1 && save.gearEnhance && itemId in save.gearEnhance) {
    delete save.gearEnhance[itemId];
  }
  save.silver = Math.max(0, Math.round((Number(save.silver) || 0) + gain));
  return { ok: true, gain, msg: `Đã bán ${item.name}, thu về +${gain} Bạc.` };
}

export function sellUnusedCommonGear(save) {
  const inv = Array.isArray(save.ownedGear) ? save.ownedGear : [];
  const equippedSet = new Set(Object.values(save.equipped || {}).filter(Boolean));
  const seen = new Set();
  const kept = [];
  let soldCount = 0;
  let totalSilver = 0;

  for (const id of inv) {
    const item = GEAR_BY_ID[id];
    const isDup = seen.has(id);
    seen.add(id);
    const isEquipped = equippedSet.has(id);
    const isCommon = String(item?.rarity || 'common').toLowerCase() === 'common';
    if (item && (isDup || (isCommon && !isEquipped))) {
      const enhLv = !isDup ? getGearEnhanceLevel(save, id) : 0;
      soldCount += 1;
      totalSilver += getGearSellValue(item, enhLv);
      if (!isDup && save.gearEnhance && id in save.gearEnhance) {
        delete save.gearEnhance[id];
      }
    } else {
      kept.push(id);
    }
  }
  if (!soldCount) return { ok: false, count: 0, silver: 0, msg: 'Không có đồ Thường dư hoặc đồ trùng để bán nhanh.' };
  save.ownedGear = kept;
  save.silver = (save.silver || 0) + totalSilver;
  return { ok: true, count: soldCount, silver: totalSilver, msg: `Đã phân giải ${soldCount} món dư, nhận +${totalSilver} Bạc.` };
}

export function scoreGearItemForHero(save, item) {
  if (!item) return -1;
  const enhMul = 1 + getGearEnhanceLevel(save, item.id) * 0.14;
  const st = item.stats || {};
  const atk = Math.max(Number(st.physicalAtk || 0), Number(st.magicalAtk || 0), Number(st.atk || 0));
  const hp = Number(st.maxHp || st.hp || 0);
  const def = Number(st.physicalDef || st.def || 0) + Number(st.magicalDef || 0);
  const crit = Number(st.critRate || 0) * 800;
  const dodge = Number(st.dodgeRate || st.dodge || 0) * 650;
  const spd = Number(st.speed || 0) * 18 + Number(st.attackSpeed || 0) * 260;
  const base = (atk * 4.6 + hp * 0.24 + def * 2.1 + crit + dodge + spd) * enhMul;
  const rarityTie = gearPrice(item) * 0.01;
  return Math.round((base + rarityTie) * 10) / 10;
}

export function hasBetterGearInBag(save) {
  const owned = Array.isArray(save?.ownedGear) ? save.ownedGear : [];
  if (!owned.length) return false;
  for (const sl of EQUIP_SLOTS) {
    const cur = GEAR_BY_ID[save?.equipped?.[sl.key]] || null;
    const curScore = scoreGearItemForHero(save, cur);
    for (const id of owned) {
      const it = GEAR_BY_ID[id];
      if (!it || it.slot !== sl.key || it.id === cur?.id) continue;
      if (scoreGearItemForHero(save, it) > curScore + 0.5) return true;
    }
  }
  return false;
}

export function autoEquipBestGear(save) {
  const owned = Array.isArray(save?.ownedGear) ? save.ownedGear : [];
  if (!save.equipped || typeof save.equipped !== 'object') save.equipped = {};
  const changedSlots = [];
  for (const sl of EQUIP_SLOTS) {
    const cur = GEAR_BY_ID[save.equipped[sl.key]] || null;
    let best = cur;
    let bestScore = scoreGearItemForHero(save, cur);
    for (const id of owned) {
      const it = GEAR_BY_ID[id];
      if (!it || it.slot !== sl.key) continue;
      const sc = scoreGearItemForHero(save, it);
      if (sc > bestScore + 0.5) {
        best = it;
        bestScore = sc;
      }
    }
    if (best && best.id !== cur?.id) {
      save.equipped[sl.key] = best.id;
      changedSlots.push(best.name);
    }
  }
  if (!changedSlots.length) {
    return { ok: false, count: 0, msg: 'Đã mặc toàn bộ trang bị mạnh nhất hiện có!' };
  }
  return {
    ok: true,
    count: changedSlots.length,
    names: changedSlots,
    msg: `Đã mặc nhanh ${changedSlots.length} món mạnh nhất (${changedSlots.slice(0, 2).join(', ')}${changedSlots.length > 2 ? '...' : ''})!`,
  };
}

export function getSignatureLevel(save, ownerId) {
  return Math.max(0, Math.min(SIGNATURE_MAX_LEVEL, Number(save?.signatureWeapons?.[ownerId] || 0)));
}

export function getOwnerSignatureStats(save, ownerId) {
  const w = SIGNATURE_WEAPONS_BY_OWNER[ownerId];
  const lv = getSignatureLevel(save, ownerId);
  if (!w || lv <= 0) return null;
  return scaledSignatureStats(w, lv);
}

export function upgradeSignatureWeapon(save, ownerId) {
  const w = SIGNATURE_WEAPONS_BY_OWNER[ownerId];
  if (!w) return { ok: false, msg: 'Nhân vật này chưa có Vũ Khí Trấn Phái.' };
  const curLv = getSignatureLevel(save, ownerId);
  if (curLv >= SIGNATURE_MAX_LEVEL) return { ok: false, msg: `${w.name} đã đạt tầng tối đa (${SIGNATURE_MAX_LEVEL}).` };
  const costDef = SIGNATURE_COSTS[curLv] || { silver: 180 };
  const cost = Number(costDef.silver || 140);
  if ((save.silver || 0) < cost) return { ok: false, msg: `Cần ${cost} Bạc để rèn/nâng ${w.name} lên tầng ${curLv + 1}.` };
  save.silver -= cost;
  if (!save.signatureWeapons) save.signatureWeapons = {};
  save.signatureWeapons[ownerId] = curLv + 1;
  return {
    ok: true,
    level: curLv + 1,
    weapon: w,
    passive: signaturePassiveDescription(w, curLv + 1),
    msg: `Đã rèn ${w.name} (Tầng ${curLv + 1}/${SIGNATURE_MAX_LEVEL})!`,
  };
}

export const SUPREME_ART_LIST = [
  {
    key: 'pha_quan_ban_nhuoc',
    name: SUPREME_ARTS.pha_quan_ban_nhuoc?.name || 'Phá Quân Bàn Nhược Chưởng',
    subtitle: SUPREME_ARTS.pha_quan_ban_nhuoc?.subtitle || 'Tuyệt Thế Công Phá · Xuyên Giáp',
    reqChapter: 12,
    cost: 320,
    effect: '+16% Công kích, +10% Bạo kích, +18% Sát thương Tuyệt Kỹ cho Trần Phong.',
  },
  {
    key: 'kim_cang_bat_hoai',
    name: SUPREME_ARTS.kim_cang_bat_hoai?.name || 'Kim Cang Bất Hoại Thân',
    subtitle: SUPREME_ARTS.kim_cang_bat_hoai?.subtitle || 'Tuyệt Thế Hộ Thể · Bất Hoại',
    reqChapter: 15,
    cost: 360,
    effect: '+22% Sinh lực tối đa và +15% Phòng thủ cho Trần Phong.',
  },
];

export function learnSupremeArt(save, artKey, maxChapter = 1) {
  const art = SUPREME_ART_LIST.find((a) => a.key === artKey);
  if (!art) return { ok: false, msg: 'Không tìm thấy bí kíp Tuyệt Học.' };
  if (!Array.isArray(save.supremeArts)) save.supremeArts = [];
  if (save.supremeArts.includes(artKey)) return { ok: false, msg: `Đã lĩnh hội ${art.name}.` };
  if (maxChapter < art.reqChapter && !save.unlockAllRegions) {
    return { ok: false, msg: `Cần đạt Chương ${art.reqChapter} để lĩnh hội ${art.name}.` };
  }
  if ((save.silver || 0) < art.cost) return { ok: false, msg: `Cần ${art.cost} Bạc để tu luyện ${art.name}.` };
  save.silver -= art.cost;
  save.supremeArts.push(artKey);
  return { ok: true, art, msg: `Lĩnh hội thành công Tuyệt Học: ${art.name}!` };
}

export const ENDING_META = {
  actor: { title: 'Kết Cục 1 · Ánh Đèn Trường Quay', subtitle: 'Trở về hiện đại sau hành trình Đại Việt' },
  justice: { title: 'Kết Cục 2 · Chính Nghĩa Thái Bình', subtitle: 'Đạo Nghiệp Chính Nghĩa · Giữ vẹn sơn hà' },
  wealth: { title: 'Kết Cục 3 · Bá Nghiệp Giang Hồ', subtitle: 'Đạo Nghiệp Quyền Mưu · Thống lĩnh thương hội' },
  retire: { title: 'Kết Cục 4 · Quy Ẩn Sơn Lâm', subtitle: 'Buông kiếm giang hồ · Sớm hôm đạm bạc' },
};

export function resolveStoryEnding(save) {
  let key = 'retire';
  if (save?.decisions?.D23H18 === 'home') key = 'actor';
  else if ((save?.karma || 0) >= 12) key = 'justice';
  else if ((save?.karma || 0) <= 2) key = 'wealth';
  return getEndingByKey(key);
}

export function getEndingByKey(key) {
  const safeKey = ENDING_META[key] ? key : 'retire';
  const meta = ENDING_META[safeKey];
  return {
    key: safeKey,
    title: meta.title,
    subtitle: meta.subtitle,
    lines: STORY_ENDINGS[safeKey] || [],
  };
}


// === v2.29.0: VISUAL-FIRST GEAR, SIGNATURE & UI ICON RESOLVERS ===

export const GEAR_RARITY_META = {
  common:      { key: 'common',    label: 'Thường',     color: '#cbd5e1', border: 'rgba(148,163,184,0.55)', glow: 'rgba(148,163,184,0.16)' },
  rare:        { key: 'rare',      label: 'Hiếm',       color: '#38bdf8', border: 'rgba(56,189,248,0.65)',  glow: 'rgba(56,189,248,0.20)' },
  excellent:   { key: 'epic',      label: 'Tinh Xảo',   color: '#c084fc', border: 'rgba(192,132,252,0.72)', glow: 'rgba(192,132,252,0.22)' },
  epic:        { key: 'epic',      label: 'Tinh Xảo',   color: '#c084fc', border: 'rgba(192,132,252,0.72)', glow: 'rgba(192,132,252,0.22)' },
  exceptional: { key: 'legendary', label: 'Tuyệt Phẩm', color: '#fbbf24', border: 'rgba(251,191,36,0.82)',  glow: 'rgba(251,191,36,0.28)' },
  legendary:   { key: 'legendary', label: 'Tuyệt Phẩm', color: '#fbbf24', border: 'rgba(251,191,36,0.82)',  glow: 'rgba(251,191,36,0.28)' },
  mythic:      { key: 'legendary', label: 'Thần Phẩm',  color: '#f97316', border: 'rgba(249,115,22,0.85)',  glow: 'rgba(249,115,22,0.28)' },
};

export function getGearRarityMeta(rarity) {
  return GEAR_RARITY_META[String(rarity || 'common').toLowerCase()] || GEAR_RARITY_META.common;
}

const CORE_GEAR_SETS = new Set(['phong_hanh', 'thiet_ve', 'thanh_tam', 'thien_loi', 'tam_anh']);
const SECT_SET_TO_SIG = {
  thieulam_set: 'ThieuLam',
  vodang_set: 'VoDang',
  caibang_set: 'CaiBang',
  ngami_set: 'NgaMi',
  duongmon_set: 'DuongMon',
};
const SECT_SET_TO_CORE = {
  thieulam_set: 'thiet_ve',
  vodang_set: 'thanh_tam',
  caibang_set: 'thien_loi',
  ngami_set: 'phong_hanh',
  duongmon_set: 'tam_anh',
};
const EXTRA_GEAR_ICONS = {
  starter_boots: './assets/images/gear/starter_boots.webp',
  boots_thatson: './assets/images/gear/boots_thatson.webp',
  boots_thanglong: './assets/images/gear/boots_thanglong.webp',
  boots_huyetnguyet: './assets/images/gear/boots_huyetnguyet.webp',
  relic_zippo: './assets/images/gear/relic_zippo.webp',
  relic_ngocboi: './assets/images/v910/relic_lien_hoa_ngoc.webp',
  relic_longan: './assets/images/v910/relic_loi_an.webp',
};

export function getGearIcon(itemOrId) {
  const item = typeof itemOrId === 'string' ? GEAR_BY_ID[itemOrId] : itemOrId;
  if (!item) return './assets/images/icons/bag.webp';
  if (EXTRA_GEAR_ICONS[item.id]) return EXTRA_GEAR_ICONS[item.id];

  const slot = item.slot || 'weapon';
  const rRaw = String(item.rarity || 'common').toLowerCase();
  const rFile = (rRaw === 'legendary' || rRaw === 'mythic' || rRaw === 'exceptional')
    ? 'exceptional'
    : (rRaw === 'epic' || rRaw === 'excellent')
      ? 'excellent'
      : (rRaw === 'rare' ? 'rare' : 'common');

  if (CORE_GEAR_SETS.has(item.setId) && ['weapon', 'armor', 'helmet', 'accessory'].includes(slot)) {
    return `./assets/images/gear/${item.setId}_${rFile}_${slot}.webp`;
  }
  if (SECT_SET_TO_SIG[item.setId]) {
    if (slot === 'weapon') return `./assets/images/signatures/sig_${SECT_SET_TO_SIG[item.setId]}.webp`;
    const coreSet = SECT_SET_TO_CORE[item.setId] || 'phong_hanh';
    return `./assets/images/gear/${coreSet}_rare_${slot}.webp`;
  }
  if (['weapon', 'armor', 'helmet', 'accessory'].includes(slot)) {
    return `./assets/images/gear/phong_hanh_common_${slot}.webp`;
  }
  return './assets/images/icons/bag.webp';
}

export function getSignatureIcon(ownerId) {
  if (!ownerId) return './assets/images/icons/sword.webp';
  if (ownerId === 'companion_61') return './assets/images/signatures/sig_VoDang.webp';
  return `./assets/images/signatures/sig_${ownerId}.webp`;
}

export const UI_ICONS = {
  bag: './assets/images/icons/bag.webp',
  profile: './assets/images/icons/profile.webp',
  roster: './assets/images/icons/roster.webp',
  scroll: './assets/images/icons/scroll.webp',
  flag: './assets/images/icons/flag.webp',
  settings: './assets/images/icons/settings.webp',
  close: './assets/images/icons/close.webp',
  coin: './assets/images/icons/coin.webp',
  sword: './assets/images/icons/sword.webp',
  shield: './assets/images/icons/shield.webp',
  speed: './assets/images/icons/speed.webp',
  focus: './assets/images/icons/focus.webp',
  hammer: './assets/images/icons/hammer.webp',
  tea: './assets/images/icons/tea.webp',
  fish: './assets/images/icons/fish.webp',
  trophy: './assets/images/icons/trophy.webp',
  codex: './assets/images/icons/codex.webp',
  check: './assets/images/icons/check.webp',
  lock: './assets/images/icons/lock.webp',
  saves: './assets/images/icons/saves.webp',
  download: './assets/images/icons/download.webp',
  upload: './assets/images/icons/upload.webp',
  refresh: './assets/images/icons/refresh.webp',
  star: './assets/images/icons/star.webp',
  gift: './assets/images/icons/gift.webp',
  camp: './assets/images/icons/camp.webp',
  lotus: './assets/images/icons/lotus.webp',
  up: './assets/images/icons/up.webp',
  boss: './assets/images/v900/node_boss.webp',
  ambush: './assets/images/v900/node_ambush.webp',
  merchant: './assets/images/v900/node_merchant.webp',
  spring: './assets/images/v900/node_spring.webp',
  recruit: './assets/images/v900/node_recruit.webp',
  chest: './assets/images/v900/supply_chest.webp',
  silver: './assets/images/v900/loot_silver.webp',
  xp: './assets/images/v900/loot_xp.webp',
  wheel: './assets/images/v910/fortune_wheel_disc.webp',
  elem: {
    Kim: './assets/images/v910/elem_Kim.webp',
    'Mộc': './assets/images/v910/elem_Moc.webp',
    'Thủy': './assets/images/v910/elem_Thuy.webp',
    'Hỏa': './assets/images/v910/elem_Hoa.webp',
    'Thổ': './assets/images/v910/elem_Tho.webp',
  },
  sectPassive: {
    ThieuLam: './assets/images/v910/passive_ThieuLam.webp',
    VoDang: './assets/images/v910/passive_VoDang.webp',
    CaiBang: './assets/images/v910/passive_CaiBang.webp',
    NgaMi: './assets/images/v910/passive_NgaMi.webp',
    DuongMon: './assets/images/v910/passive_DuongMon.webp',
  },
  baucua: {
    bau: './assets/images/v910/baucua_bau.webp',
    cua: './assets/images/v910/baucua_cua.webp',
    tom: './assets/images/v910/baucua_tom.webp',
    ca: './assets/images/v910/baucua_ca.webp',
    ga: './assets/images/v910/baucua_ga.webp',
    nai: './assets/images/v910/baucua_nai.webp',
  },
  tower: [
    './assets/images/v900/tower_kim.webp',
    './assets/images/v900/tower_moc.webp',
    './assets/images/v900/tower_thuy.webp',
    './assets/images/v900/tower_hoa.webp',
    './assets/images/v900/tower_tho.webp',
  ],
};

export const BOND_VFX_LABELS = {
  lightning: 'Thiên Lôi Sét Đánh',
  storm: 'Cuồng Phong Bão Kiếm',
  vortex: 'Lốc Xoáy Phá Trận',
  flame: 'Long Hỏa Phần Thiên',
  water_lotus: 'Thanh Liên Tịnh Thủy',
  poison_rain: 'Thiên La Độc Châm',
  gold_bell: 'Kim Chung Chấn Địa',
  sword_rain: 'Vạn Kiếm Quy Tông',
};

export const AFFINITY_BOND_SCALING = {
  so_giao: { powerMul: 1.0, maxCharge: 150, startCharge: 0, bonusEnergy: 0, bonusPct: 0 },
  dong_dao: { powerMul: 1.15, maxCharge: 140, startCharge: 5, bonusEnergy: 0, bonusPct: 15 },
  tri_ky: { powerMul: 1.3, maxCharge: 130, startCharge: 12, bonusEnergy: 15, bonusPct: 30 },
  sinh_tu: { powerMul: 1.5, maxCharge: 120, startCharge: 20, bonusEnergy: 25, bonusPct: 50 },
};

export function resolveActiveBondCombo(
  save,
  members = [],
  heroPortraitUrl = './assets/images/hero/traveler.webp',
  includeKv = true
) {
  // Backward-compatible guard if an automated script passes an array of member IDs directly
  if (Array.isArray(save)) {
    members = save.map((id) => (typeof id === 'string' ? { id } : id));
    save = null;
  }

  const deployedMap = new Map();
  deployedMap.set('hero', {
    id: 'hero',
    unitId: 'hero',
    name: 'Trần Phong',
    portrait: heroPortraitUrl || './assets/images/hero/traveler.webp',
  });
  if (includeKv !== false) {
    deployedMap.set('kha_van', {
      id: 'kha_van',
      unitId: 'kv',
      name: 'Kha Vân',
      portrait: './assets/images/portraits/kha_van.webp',
    });
  }
  for (const m of members || []) {
    if (!m?.id) continue;
    deployedMap.set(m.id, {
      id: m.id,
      unitId: m.id === 'kha_van' ? 'kv' : m.id,
      name: m.name || m.id,
      portrait: m.id === 'kha_van'
        ? './assets/images/portraits/kha_van.webp'
        : `./assets/images/companions/${m.id}.webp`,
    });
  }

  const candidates = [];
  for (const c of BOND_COMBOS) {
    const reqMembers = getComboMembers(c);
    if (reqMembers.length < 2 || reqMembers.length > 3) continue;
    if (!reqMembers.every((id) => deployedMap.has(id))) continue;

    // Require EVERY pair in the 2-3 hero group to satisfy the minimum Duyên Phận threshold
    let minPairAff = 100;
    let sumAff = 0;
    let pairCount = 0;
    for (let i = 0; i < reqMembers.length; i++) {
      for (let j = i + 1; j < reqMembers.length; j++) {
        const aff = getPairAffinity(save, reqMembers[i], reqMembers[j]);
        if (aff < minPairAff) minPairAff = aff;
        sumAff += aff;
        pairCount += 1;
      }
    }
    const avgAff = pairCount > 0 ? Math.round(sumAff / pairCount) : 0;
    const requiredAffinity = Math.max(10, Number(c.minAffinity ?? BOND_MIN_AFFINITY));
    const unlocked = minPairAff >= requiredAffinity;
    const memberObjs = reqMembers.map((id) => deployedMap.get(id));

    candidates.push({
      base: c,
      memberObjs,
      memberCount: reqMembers.length,
      affinity: minPairAff,
      avgAffinity: avgAff,
      requiredAffinity,
      unlocked,
    });
  }

  // Strictly NO random fallback when deployed heroes do not share a canonical Bond Combo group
  if (!candidates.length) return null;

  candidates.sort((a, b) => {
    if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;
    if (a.unlocked) {
      if (a.memberCount !== b.memberCount) return b.memberCount - a.memberCount;
      if (a.affinity !== b.affinity) return b.affinity - a.affinity;
      return b.avgAffinity - a.avgAffinity;
    }
    const progA = a.affinity / Math.max(1, a.requiredAffinity);
    const progB = b.affinity / Math.max(1, b.requiredAffinity);
    if (Math.abs(progB - progA) > 0.001) return progB - progA;
    if (a.memberCount !== b.memberCount) return b.memberCount - a.memberCount;
    return b.affinity - a.affinity;
  });

  const chosen = candidates[0];
  const tier = getAffinityTier(chosen.affinity);
  const scale = AFFINITY_BOND_SCALING[tier.id] || AFFINITY_BOND_SCALING.so_giao;
  const vfxStyle = resolveBondComboVfxStyle(chosen.base);

  const scaledAllyEffects = (chosen.base.allyEffects || []).map((e) => {
    const copy = { ...e };
    if (copy.multiplier) copy.multiplier = Number((copy.multiplier * scale.powerMul).toFixed(2));
    if (copy.maxHpRatio) copy.maxHpRatio = Number((copy.maxHpRatio * scale.powerMul).toFixed(3));
    return copy;
  });
  if (scale.bonusEnergy > 0) {
    scaledAllyEffects.push({
      type: 'energy_restore',
      amount: scale.bonusEnergy,
      selfPairOnly: tier.id === 'tri_ky',
    });
  }

  const scaledCombo = {
    ...chosen.base,
    vfxStyle,
    dmgMultiplier: chosen.base.dmgMultiplier
      ? Number((chosen.base.dmgMultiplier * scale.powerMul).toFixed(2))
      : 0,
    allyEffects: scaledAllyEffects,
    enemyEffects: (chosen.base.enemyEffects || []).map((e) => ({ ...e })),
  };

  const mA = chosen.memberObjs[0];
  const mB = chosen.memberObjs[1];
  const mC = chosen.memberObjs[2] || null;

  return {
    id: scaledCombo.id,
    name: scaledCombo.name,
    isCanonical: true,
    unlocked: chosen.unlocked,
    requiredAffinity: chosen.requiredAffinity,
    currentAffinity: chosen.affinity,
    memberCount: chosen.memberCount,
    members: chosen.memberObjs,
    unitIds: chosen.memberObjs.map((m) => m.unitId),
    names: chosen.memberObjs.map((m) => m.name),
    portraits: chosen.memberObjs.map((m) => m.portrait),
    unitIdA: mA.unitId,
    unitIdB: mB.unitId,
    unitIdC: mC ? mC.unitId : null,
    nameA: mA.name,
    nameB: mB.name,
    nameC: mC ? mC.name : null,
    portraitA: mA.portrait,
    portraitB: mB.portrait,
    portraitC: mC ? mC.portrait : null,
    vfxStyle,
    vfxLabel: BOND_VFX_LABELS[vfxStyle] || 'Hợp Kích',
    affinity: chosen.affinity,
    tier,
    powerMul: scale.powerMul,
    bonusPct: scale.bonusPct,
    maxCharge: scale.maxCharge,
    startCharge: scale.startCharge,
    bonusEnergy: scale.bonusEnergy,
    primary: scaledCombo.primary || '#d97724',
    secondary: scaledCombo.secondary || '#fde68a',
    description: scaledCombo.description || '',
    combo: scaledCombo,
  };
}

export function getUnlockedBondComboIds(save, members = [], includeKv = true) {
  const deployed = new Set(['hero']);
  if (includeKv !== false) deployed.add('kha_van');
  for (const m of members || []) {
    if (m?.id) deployed.add(m.id);
  }
  const out = [];
  for (const c of BOND_COMBOS) {
    const req = getComboMembers(c);
    if (req.length < 2 || req.length > 3) continue;
    if (!req.every((id) => deployed.has(id))) continue;
    const minReq = Math.max(10, Number(c.minAffinity ?? BOND_MIN_AFFINITY));
    let ok = true;
    for (let i = 0; i < req.length && ok; i++) {
      for (let j = i + 1; j < req.length; j++) {
        if (getPairAffinity(save, req[i], req[j]) < minReq) {
          ok = false;
          break;
        }
      }
    }
    if (ok) out.push(c.id);
  }
  return out;
}
