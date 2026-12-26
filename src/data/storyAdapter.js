/**
 * DAIVIETGAME v2.1.0 — Story Adapter (530 Episodes: Ch 1 Bespoke + Ch 2–28 Canonical DaiVietStoryData)
 * Bridges wuxia-autobattler's canonical 530-episode story into DAIVIETGAME's clean 2D Top-Down RPG engine.
 */
import { CHAPTER_1_EPISODES } from './ch1Data.js';
import { DAI_VIET_QUESTS } from './DaiVietStoryData.js';
import { BATTLE_STORY_SCRIPTS } from './BattleStoryScripts.js';
import { BESPOKE_AFTERMATH } from './BattleAftermathData.js';

function normalizeLineEntry(entry) {
  if (Array.isArray(entry)) return [String(entry[0] || 'Người kể'), String(entry[1] || '')];
  if (entry && typeof entry === 'object') return [String(entry.speaker || 'Người kể'), String(entry.text || '')];
  return ['Người kể', String(entry || '')];
}

function mergeUniqueLines(baseLines, extraLines) {
  const out = [];
  const seen = new Set();
  const push = (entry) => {
    const pair = normalizeLineEntry(entry);
    const key = pair[1].trim().toLowerCase().replace(/\s+/g, ' ');
    if (!key || seen.has(key)) return;
    seen.add(key);
    out.push(pair);
  };
  (baseLines || []).forEach(push);
  (extraLines || []).forEach(push);
  return out;
}

function enrichEpisodeScripts(ep) {
  const bScript = BATTLE_STORY_SCRIPTS[ep.id];
  const aScript = BESPOKE_AFTERMATH[ep.id];
  const mergedLines = (Array.isArray(bScript) && bScript.length)
    ? mergeUniqueLines(ep.lines, bScript)
    : ep.lines;
  const mergedAftermath = (Array.isArray(aScript) && aScript.length)
    ? mergeUniqueLines(ep.aftermath, aScript)
    : ep.aftermath;
  return {
    ...ep,
    lines: mergedLines,
    aftermath: mergedAftermath && mergedAftermath.length ? mergedAftermath : null,
  };
}

function pickEnemySprite(q) {
  const hay = `${q.title || ''} ${q.location || ''} ${q.objectiveText || ''} ${q.chapterTitle || ''}`.toLowerCase();
  if (hay.includes('cao lệ') || hay.includes('bắc triều') || hay.includes('thiết kỵ') || hay.includes('biên ải')) return 'van_loi';
  if (hay.includes('huyết sát') || hay.includes('huyết nguyệt') || hay.includes('tôn giả') || hay.includes('hắc ảnh')) return 'hac_anh';
  if (hay.includes('sơn tặc') || hay.includes('thảo khấu') || hay.includes('đèo')) return 'son_tac';
  if (hay.includes('ngũ viện') || hay.includes('võ viện') || hay.includes('tỷ võ') || hay.includes('sát hạch')) return 'ngu_vien';
  if (hay.includes('trịnh nghiêm') || hay.includes('vạn lợi') || hay.includes('hà lập')) return 'ha_lap';
  return q.boss ? 'ha_lap' : 'van_loi';
}

function buildScaledBattlePack(q) {
  const ch = Math.max(2, Number(q.chapter) || 2);
  const lv = Math.max(ch * 2, Number(q.level) || ch * 2);
  const isBoss = Boolean(q.boss || q.kind === 'boss');
  const sprite = pickEnemySprite(q);
  const baseHp = Math.round((130 + lv * 24) * (isBoss ? 1.55 : 1));
  const baseAtk = Math.round((20 + lv * 3.4) * (isBoss ? 1.22 : 1));
  const baseDef = Math.round(24 + lv * 1.6);

  const enemies = isBoss
    ? [
        {
          name: `Thủ lĩnh · ${q.title.slice(0, 26)}`,
          sprite,
          hp: baseHp,
          atk: baseAtk,
          def: baseDef + 8,
          isBoss: true,
          x: 2,
          y: 1,
        },
        {
          name: 'Hộ vệ tinh nhuệ',
          sprite: sprite === 'ha_lap' ? 'van_loi' : sprite,
          hp: Math.round(baseHp * 0.58),
          atk: Math.round(baseAtk * 0.8),
          def: baseDef,
          x: 1,
          y: 2,
        },
      ]
    : [
        {
          name: 'Địch thủ tiền phong',
          sprite,
          hp: baseHp,
          atk: baseAtk,
          def: baseDef,
          x: 1,
          y: 1,
        },
        {
          name: 'Địch thủ yểm trợ',
          sprite,
          hp: Math.round(baseHp * 0.85),
          atk: Math.round(baseAtk * 0.92),
          def: Math.max(18, baseDef - 4),
          x: 2,
          y: 2,
        },
      ];

  return {
    title: `Chương ${ch} · ${q.title}`,
    enemies,
  };
}

function adaptCanonicalQuest(q) {
  const ch = Number(q.chapter) || 2;
  const isBattle = Boolean(q.boss || q.battle || q.kind === 'battle' || q.kind === 'boss');
  const kind = q.boss || q.kind === 'boss' ? 'boss' : isBattle ? 'battle' : 'story';

  const rawLines = Array.isArray(q.lines) && q.lines.length
    ? q.lines
    : [
        ['Người kể', q.previous || q.chapterSummary || q.objectiveText || `Chương ${ch} · Hồi ${q.episode}: ${q.title}.`],
        ['Trần Phong', q.objectiveText || 'Đi thôi, phía trước còn nhiều chuyện cần làm rõ.'],
      ];

  const cleanLines = rawLines.map((entry) => {
    if (Array.isArray(entry)) return [String(entry[0] || 'Người kể'), String(entry[1] || '')];
    if (entry && typeof entry === 'object') return [String(entry.speaker || 'Người kể'), String(entry.text || '')];
    return ['Người kể', String(entry || '')];
  });

  const aftermath = Array.isArray(q.aftermath) && q.aftermath.length
    ? q.aftermath.map((entry) => (Array.isArray(entry) ? [String(entry[0] || 'Người kể'), String(entry[1] || '')] : ['Người kể', String(entry || '')]))
    : null;

  return {
    id: q.id,
    chapter: ch,
    episode: q.episode || 1,
    chapterTitle: q.chapterTitle || `Chương ${ch}`,
    title: q.title || `Hồi ${q.episode || 1}`,
    location: q.location || 'Đại Việt Giang Hồ',
    objective: q.objectiveText || q.objective || q.location || 'Tiếp tục hành trình chính truyện.',
    kind,
    isNight: /đêm|huyết nguyệt|sấm|ám sát|mật thất|rạng sáng/i.test(`${q.title} ${q.location}`),
    xp: Number(q.xp) || (15 + ch * 6),
    silver: Number(q.silver) || (5 + ch * 3),
    targetNpc: null, // Auto-resolved by EpisodeMapDirector
    battlePack: isBattle ? buildScaledBattlePack(q) : null,
    lines: cleanLines,
    aftermath,
  };
}

// Keep Chapter 1 bespoke cinematic episodes, append all Ch 2–28 canonical episodes (530 total)
// Enrich all episodes with canonical BattleStoryScripts & BESPOKE_AFTERMATH (zero duplicates)
const ch1 = CHAPTER_1_EPISODES.map((ep) => enrichEpisodeScripts({
  ...ep,
  chapter: 1,
  chapterTitle: 'Sấm Chớp Tây Bắc',
}));

const ch2Plus = DAI_VIET_QUESTS
  .filter((q) => (Number(q.chapter) || 1) >= 2)
  .map((q) => enrichEpisodeScripts(adaptCanonicalQuest(q)));

export const ALL_EPISODES = [...ch1, ...ch2Plus];

// Chapter index for quick jumping in Nhật Ký
const chapterMap = new Map();
ALL_EPISODES.forEach((ep, idx) => {
  const key = ep.chapter;
  if (!chapterMap.has(key)) {
    chapterMap.set(key, {
      chapter: key,
      title: ep.chapterTitle || `Chương ${key}`,
      startIndex: idx,
      count: 0,
    });
  }
  chapterMap.get(key).count += 1;
});
export const CHAPTER_INDEX = Array.from(chapterMap.values());
