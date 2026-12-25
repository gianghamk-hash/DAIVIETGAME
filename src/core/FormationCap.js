/**
 * Progressive Formation Slot Unlocking (V8.0 — Phương án A)
 * - Chương 1: 3 ô (Nhân vật chính + 2 đồng hành)
 * - Chương 2: 4 ô (Nhân vật chính + 3 đồng hành)
 * - Chương 3–4: 5 ô (Nhân vật chính + 4 đồng hành)
 * - Chương 5+: 6 ô (Nhân vật chính + 5 đồng hành)
 */
export const FORMATION_UNLOCK_MILESTONES = Object.freeze([
  { chapter: 1, slots: 3, companions: 2, label: 'Chương 1 · 3 ô (1 Chính + 2 Đồng hành)' },
  { chapter: 2, slots: 4, companions: 3, label: 'Chương 2 · 4 ô (1 Chính + 3 Đồng hành)' },
  { chapter: 3, slots: 5, companions: 4, label: 'Chương 3–4 · 5 ô (1 Chính + 4 Đồng hành)' },
  { chapter: 5, slots: 6, companions: 5, label: 'Chương 5+ · 6 ô tối đa (1 Chính + 5 Đồng hành)' }
]);

export function maxTeamSlotsForChapter(chapter = 1) {
  const ch = Math.max(1, Math.floor(Number(chapter) || 1));
  if (ch <= 1) return 3;
  if (ch === 2) return 4;
  if (ch <= 4) return 5;
  return 6;
}

export function maxActiveCompanionsForChapter(chapter = 1) {
  return maxTeamSlotsForChapter(chapter) - 1;
}

export function nextSlotUnlockHint(chapter = 1) {
  const ch = Math.max(1, Math.floor(Number(chapter) || 1));
  if (ch <= 1) return 'Vào Chương 2 mở khóa ô thứ 4';
  if (ch === 2) return 'Vào Chương 3 mở khóa ô thứ 5';
  if (ch <= 4) return 'Vào Chương 5 mở khóa tối đa 6 ô';
  return 'Đã mở tối đa 6 ô đội hình';
}
