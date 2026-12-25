import { COMPANIONS } from './CompanionsData.js';
import { DAI_VIET_CAST_BY_ID } from './DaiVietCast.js';
import { COMPANION_LORE_PART1 } from './stories/CompanionLorePart1.js';
import { COMPANION_LORE_PART2 } from './stories/CompanionLorePart2.js';
import { COMPANION_LORE_PART3 } from './stories/CompanionLorePart3.js';

export const STORY_CHAPTER_REWARDS = Object.freeze([
  { affinity: 0, silver: 20, ore: 0, label: 'Mở khi chiêu mộ' },
  { affinity: 30, silver: 35, ore: 1, label: 'Mở ở 30 Duyên phận' },
  { affinity: 60, silver: 50, ore: 2, label: 'Mở ở 60 Duyên phận' }
]);

const AUTHORED_LORE = Object.freeze({
  ...COMPANION_LORE_PART1,
  ...COMPANION_LORE_PART2,
  ...COMPANION_LORE_PART3
});

function buildStoryFor(c) {
  const dv = DAI_VIET_CAST_BY_ID[c.id];
  const name = dv?.name ?? c.name;
  const entry = AUTHORED_LORE[c.id];
  if (!entry || !Array.isArray(entry.chapters) || entry.chapters.length !== 3) {
    throw new Error(`Thiếu 3 hồi tiểu sử viết riêng cho ${c.id}`);
  }

  return Object.freeze({
    companionId: c.id,
    name,
    hometown: entry.hometown,
    chapters: Object.freeze(
      entry.chapters.map((ch, idx) =>
        Object.freeze({
          index: idx,
          title: ch.title,
          subtitle: ch.subtitle,
          affinityRequired: STORY_CHAPTER_REWARDS[idx].affinity,
          reward: STORY_CHAPTER_REWARDS[idx],
          text: ch.text
        })
      )
    )
  });
}

export const COMPANION_STORIES_BY_ID = Object.freeze(
  Object.fromEntries(COMPANIONS.map((c) => [c.id, buildStoryFor(c)]))
);

export function getCompanionStory(companionId) {
  return COMPANION_STORIES_BY_ID[companionId] ?? null;
}
