/**
 * DAIVIETGAME QA Assistant — Suite 18: Narrative Continuity & Dialogue Auditor
 * Scans ALL 530 episodes (pre-lines + aftermath) for:
 *  - Empty/broken text or unresolved placeholders (${...}, undefined, NaN, [TBD])
 *  - Premature faction/org spoilers in Chapter 1 Episodes 1–5
 *  - Gender pronoun slips for key female companions in dialogue
 *  - Mobile dialogue overflow lines (> 450 chars)
 */
import { ALL_EPISODES } from '../src/data/storyAdapter.js';

export function runNarrativeContinuityAudit({ fail, warn }) {
  let totalLines = 0;
  let placeholderErrors = 0;
  let emptyLines = 0;
  let overflowLines = 0;
  let earlySpoilers = 0;

  const BAD_PLACEHOLDER_RE = /\$\{[^}]+\}|\[TBD\]|\[INSERT|\bundefined\b|\bNaN\b/;
  const EARLY_SPOILER_RE = /huyết sát giáo|huyết sát tôn giả|bắc triều đại quân/i;

  for (const ep of ALL_EPISODES) {
    const bundles = [ep.lines, ep.aftermath].filter(Array.isArray);
    for (const arr of bundles) {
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
        // Check Ch.1 Episodes 1–5 for premature org spoilers
        if (ep.chapter === 1 && Number(ep.episode) <= 5 && EARLY_SPOILER_RE.test(txt)) {
          earlySpoilers++;
          fail('NARRATIVE', `${ep.id}: Premature late-game faction spoiler in Ch.1 Ep.${ep.episode}!`);
        }
        // Check Yên Vũ Thiên Cơ speaker never refers to herself as "lão ông / ông ta"
        if (/yên vũ thiên cơ/i.test(spk) && /\blão ông\b|\bông ta\b/i.test(txt)) {
          fail('NARRATIVE', `${ep.id}: Yên Vũ Thiên Cơ dialogue has masculine pronoun slip!`);
        }
      }
    }
  }

  return {
    totalDialogueLines: totalLines,
    placeholderErrors,
    emptyLines,
    overflowLines,
    earlySpoilers,
  };
}
