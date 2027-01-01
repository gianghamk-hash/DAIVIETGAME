/**
 * DAIVIETGAME QA Assistant — Suite 18: Exhaustive Narrative Continuity, Battle Flow & Canon Auditor (v2.63.0)
 * Permanently enforces across ALL 530 episodes + ALL 61 Companion Lores:
 *  1. Zero empty/broken text or unresolved placeholders (${...}, undefined, NaN, [TBD])
 *  2. Zero premature late-game faction spoilers in Chapter 1 Episodes 1–5
 *  3. 100% bespoke battle aftermath coverage (ZERO null, ZERO generic boilerplate)
 *  4. Zero pre-battle victory spoilers / time inversions before combat starts
 *  5. Zero dead-boss resurrections in Ch.23–28 (Huyết Sát Tôn Giả, Thiết Diện Quỷ, Trịnh Nghiêm, Cao Lệ)
 *  6. Zero ancient NPC modern 'tôi' slips (outside quotes) & zero late-game Lôi Nam/Kha Vân 'ngươi' slips
 *  7. Zero inverted ally/villain lore, weapon canon slips, or Độc Lê typos in CompanionLorePart1–3
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { ALL_EPISODES } from '../src/data/storyAdapter.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

export function runNarrativeContinuityAudit({ fail, warn }) {
  let totalLines = 0;
  let placeholderErrors = 0;
  let emptyLines = 0;
  let overflowLines = 0;
  let earlySpoilers = 0;
  let missingAftermaths = 0;
  let genericAftermaths = 0;
  let preBattleSpoilers = 0;
  let deadBossResurrections = 0;
  let pronounSlips = 0;
  let loreCanonErrors = 0;

  const BAD_PLACEHOLDER_RE = /\$\{[^}]+\}|\[TBD\]|\[INSERT|\bundefined\b|\bNaN\b/;
  const EARLY_SPOILER_RE = /huyết sát giáo|huyết sát tôn giả|bắc triều đại quân/i;
  const GENERIC_AFTERMATH_RE = /Trận giao tranh khép lại\. Nhóm Trần Phong giữ vững thế trận|Trận giao tranh khép lại, đối thủ bị đẩy lùi/;
  const PRE_VICTORY_SPOILER_RE = /(xong hết rồi|nghiền nát toán truy sát|bị đánh bật lại rồi|đổ gục xuống bậc đá|mặt tường phía đông đã sạch bóng|nhanh chóng quét sạch chốt chặn|chiến thắng thuộc về đội trần phong|bật người đoạt lấy lá cờ|đẩy lùi thành công đợt xung phong|hất văng thiết diện quỷ ngã nhào|đánh thẳng vào ngực huyết sát tôn giả|khi liên lạc viên địch bị bắt sống)/i;
  const DEAD_BOSS_RE = /huyết sát tôn giả|thiết diện quỷ|trịnh nghiêm|cao lệ/i;

  for (const ep of ALL_EPISODES) {
    const isBattle = Boolean(ep.battlePack);

    // 3. Battle Aftermath Coverage (ZERO null, ZERO generic boilerplate)
    if (isBattle) {
      if (!Array.isArray(ep.aftermath) || ep.aftermath.length === 0) {
        missingAftermaths++;
        fail('NARRATIVE', `${ep.id}: Battle episode has null/empty aftermath!`);
      } else if (ep.aftermath.some((row) => GENERIC_AFTERMATH_RE.test(Array.isArray(row) ? row[1] : row?.text || ''))) {
        genericAftermaths++;
        fail('NARRATIVE', `${ep.id}: Battle episode still uses generic boilerplate aftermath!`);
      }

      // 5. Dead-Boss Resurrection Guard (Ch.23–28)
      if (Number(ep.chapter) >= 23) {
        const badEnemy = (ep.battlePack.enemies || []).find((u) => DEAD_BOSS_RE.test(String(u?.name || '')));
        if (badEnemy) {
          deadBossResurrections++;
          fail('NARRATIVE', `${ep.id}: Dead/captured villain '${badEnemy.name}' resurrected in Ch.${ep.chapter}!`);
        }
      }
    }

    const bundles = [
      ['PRE', ep.lines],
      ['AFTER', ep.aftermath],
    ];
    for (const [phase, arr] of bundles) {
      if (!Array.isArray(arr)) continue;
      for (const row of arr) {
        const spk = Array.isArray(row) ? String(row[0] || '') : String(row?.speaker || '');
        const txt = Array.isArray(row) ? String(row[1] || '') : String(row?.text || '');
        totalLines++;

        if (!txt.trim()) {
          emptyLines++;
          fail('NARRATIVE', `${ep.id}: Empty dialogue line for speaker '${spk}'`);
          continue;
        }
        if (BAD_PLACEHOLDER_RE.test(txt)) {
          placeholderErrors++;
          fail('NARRATIVE', `${ep.id}: Unresolved placeholder in dialogue: "${txt.slice(0, 70)}"`);
        }
        if (txt.length > 700) {
          overflowLines++;
          warn('NARRATIVE', `${ep.id}: Very long dialogue line (${txt.length} chars) may overflow small mobile box`);
        }
        // 2. Check Ch.1 Episodes 1–5 for premature org spoilers
        if (ep.chapter === 1 && Number(ep.episode) <= 5 && EARLY_SPOILER_RE.test(txt)) {
          earlySpoilers++;
          fail('NARRATIVE', `${ep.id}: Premature late-game faction spoiler in Ch.1 Ep.${ep.episode}!`);
        }
        // 4. Pre-battle victory spoiler / time-inversion guard
        if (isBattle && phase === 'PRE' && PRE_VICTORY_SPOILER_RE.test(txt)) {
          preBattleSpoilers++;
          fail('NARRATIVE', `${ep.id}: Pre-battle victory spoiler before combat starts: "${txt.slice(0, 90)}"`);
        }
        // Check Yên Vũ Thiên Cơ speaker never refers to herself as "lão ông / ông ta"
        if (/yên vũ thiên cơ/i.test(spk) && /\blão ông\b|\bông ta\b/i.test(txt)) {
          pronounSlips++;
          fail('NARRATIVE', `${ep.id}: Yên Vũ Thiên Cơ dialogue has masculine pronoun slip!`);
        }
        // 6. Ancient NPCs in Ch.2+ must not use modern 'tôi' outside quotes
        if (Number(ep.chapter) >= 2 && spk !== 'Người kể' && spk !== 'Trần Phong' && !/đạo diễn|hệ thống/i.test(spk)) {
          const noQuotes = txt.replace(/"[^"]*"/g, '');
          if (/\btôi\b/i.test(noQuotes) && !/chúng tôi/i.test(noQuotes)) {
            pronounSlips++;
            fail('NARRATIVE', `${ep.id} (${phase}): Ancient speaker '${spk}' uses modern 'tôi': "${txt.slice(0, 80)}"`);
          }
        }
        // Late-game Lôi Nam (Ch.9+) and Kha Vân (Ch.17+) should not call Phong 'ngươi'
        if (spk === 'Lôi Nam' && Number(ep.chapter) >= 9 && /\bngươi\b/i.test(txt) && /phong/i.test(txt)) {
          pronounSlips++;
          fail('NARRATIVE', `${ep.id}: Post-brotherhood Lôi Nam calls Phong 'ngươi'!`);
        }
        if (spk === 'Kha Vân' && Number(ep.chapter) >= 17 && /\bngươi\b/i.test(txt) && !/địch|tên|hắn|trịnh nghiêm|cao lệ/i.test(txt)) {
          pronounSlips++;
          fail('NARRATIVE', `${ep.id}: Late-game Kha Vân calls Phong 'ngươi'!`);
        }
      }
    }
  }

  // 7. Companion Lore Canon Guard (CompanionLorePart1–3)
  const loreFiles = [
    'src/data/stories/CompanionLorePart1.js',
    'src/data/stories/CompanionLorePart2.js',
    'src/data/stories/CompanionLorePart3.js',
  ];
  const LORE_FORBIDDEN = [
    { label: 'Inverted villain Huyền Cơ Tử', re: /trận đồ huyền cơ tử|trận pháp huyền cơ tử|ảo trận của huyền cơ tử|đệ tử của huyền cơ tử đang bày huyễn trận/i },
    { label: 'Inverted villain Nguyệt Linh', re: /bóng trăng nguyệt linh|hàn khí của nguyệt linh|đối mặt với nguyệt linh/i },
    { label: 'Thiết Diện Quỷ wrong weapon (chùy)', re: /chùy thiết diện quỷ/i },
    { label: 'Độc Lê tone typo (should be Độc Lệ)', re: /Độc Lê/ },
  ];
  for (const rel of loreFiles) {
    const raw = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    for (const rule of LORE_FORBIDDEN) {
      if (rule.re.test(raw)) {
        loreCanonErrors++;
        fail('NARRATIVE', `${rel}: ${rule.label} detected!`);
      }
    }
  }

  return {
    totalDialogueLines: totalLines,
    placeholderErrors,
    emptyLines,
    overflowLines,
    earlySpoilers,
    missingAftermaths,
    genericAftermaths,
    preBattleSpoilers,
    deadBossResurrections,
    pronounSlips,
    loreCanonErrors,
  };
}
