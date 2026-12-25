import { battleSetupLines } from './BattleStoryScripts.js';
import { composeBattleFlow } from './BattleAftermathData.js';
import { storyRecruitAt7 } from './Recruitment7.js';
import { EXPANSION_CAST } from "./ExpansionCast.js";

/**
 * Mức 3 — 24-Chapter Wuxia Novel Pacing (200 Battles / 280 Breathing Scenes across 480 Scenes):
 * - 8–9 causally justified battles across Ch 01–22 (Campaign & War Arcs).
 * - Ch 23 (Đêm Huyết Nguyệt) & Ch 24 (Hậu truyện) have ONLY 2 organic battles each (ZERO funeral/rooftop/festival filler).
 * - Total = 200 battles across 24 chapters.
 * - ZERO streaks of 3+ consecutive battles (maxStreak <= 2 across all 24 chapters).
 * - Mandatory breathing room immediately after every single chapter boss.
 */
const plans = [
  ``,
  ``,
  ``,
  ``,
  ``,
  ``,
  `9:D07H09`,
  ``,
  ``,
  `6:D10H06|8:D10H08|12:D10H12|16:D10H16`,
  ``,
  `13:D12H13`,
  `8:D13H08|12:D13H12|16:D13H16`,
  `13:D14H13`,
  ``,
  ``,
  `12:D17H12`,
  `2:D18H02|6:D18H06|8:D18H08|12:D18H12|16:D18H16`,
  ``,
  `2:D20H02|6:D20H06|8:D20H08|12:D20H12`,
  `2:D21H02|13:D21H13|16:D21H16`,
  `7:D22H07`,
  `14:D23H14`,
  `14:D24H14`,
];

const BOSS_EPISODES = [
  19, 18, 18, 19, 17, 18, 19, 18, 19, 19, 19, 19,
  19, 19, 19, 16, 19, 19, 19, 19, 19, 16, 14, 14,
];

const byId = Object.fromEntries(
  plans.flatMap((text, c) =>
    text
      ? text.split("|").map((row) => {
          const [e, tag] = row.split(":");
          return [`D${String(c + 1).padStart(2, "0")}H${e.padStart(2, "0")}`, tag];
        })
      : [],
  ),
);

export function combatFocused(q) {
  const extra = byId[q.id];
  if (extra && !q.encounter) {
    const tag = q.chapter <= 4 ? "Bài tập thực chiến" : q.chapter === 24 && q.episode === 14 ? "Khảo hạch truyền thừa" : "Đụng độ trên đường";
    const lead =
      q.lines.find((l) =>
        EXPANSION_CAST.some((p) => p.meet === q.id && p.name === l[0]) || storyRecruitAt7(q.id)?.name === l[0],
      ) ??
      q.lines.find((l) => l[0] !== "Người kể") ??
      ["Trần Phong", q.chapter === 24 && q.episode === 14 ? "Khảo hạch hết mình, giữ vững người sau lưng!" : "Giữ vững đội hình, mở lối tiến lên!"];
    const setup = battleSetupLines(q) ?? [
      ["Người kể", `${q.title} (${tag}) — ${q.objectiveText}`],
      lead,
    ];
    const flow = composeBattleFlow(q, setup, null);
    q = {
      ...q,
      kind: "battle",
      encounter: `dai_viet_${q.chapter}_${q.episode}`,
      enemyId: "tay_sai",
      combatType: q.chapter <= 4 || (q.chapter === 24 && q.episode === 14) ? "drill" : "ambush",
      guide: q.chapter <= 4 ? "kha_van" : null,
      aftermath: flow.aftermath,
      lines: flow.lines,
      choices: [
        {
          id: "continue",
          text: q.chapter === 24 && q.episode === 14 ? "Bắt đầu khảo hạch" : "Vào trận",
          karma: 0,
        },
      ],
    };
  }
  q.boss = Boolean(q.encounter && q.episode === BOSS_EPISODES[q.chapter - 1]);
  q.fullLines = q.lines;
  q.fullAftermath = q.aftermath;
  return q;
}
