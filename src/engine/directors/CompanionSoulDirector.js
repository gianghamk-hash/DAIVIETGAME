/**
 * DAIVIETGAME v2.40.0 — CompanionSoulDirector
 * Unifies:
 *  - Tap-to-talk follower greetings (context-aware by chapter, map & affinity tier)
 *  - Tea/Wine/Provision gifting (boosts pairAffinity without silver gear shops)
 *  - Multi-character Campfire Gathering dialogues
 *  - Playable Affinity Milestones (25/50/75/100) & Companion Memories
 *  - Live in-battle companion callouts (MaxAffinityDirector / low-HP rescue / Bond Combo)
 */
import { COMPANIONS_BY_ID } from '../../data/CompanionsData.js';
import { DAI_VIET_CAST_BY_ID } from '../../data/DaiVietCast.js';
import { affinityMilestoneDetails, affinityMilestoneStage } from '../../data/AffinityMilestones.js';
import { COMPANION_MEMORIES_BY_ID } from '../../data/CompanionMemories.js';
import { getPairAffinity, addPairAffinity, getAffinityTier } from '../../data/PartyBanterData.js';

export const COMPANION_GIFTS = Object.freeze([
  { id: 'tea', name: 'Trà Nhài Quán Rồng Lửa', cost: 25, affinity: 6, note: 'Thanh tâm, dễ mở lời tâm sự (+6 Thân mật)' },
  { id: 'wine', name: 'Rượu Nếp Cẩm Biên Ải', cost: 60, affinity: 14, note: 'Ấm lòng đêm sương, gắn kết tình đồng đạo (+14 Thân mật)' },
  { id: 'cake', name: 'Bánh Dày Hành Quân', cost: 110, affinity: 24, note: 'Món quý giữ sức đường dài (+24 Thân mật)' },
]);

const SCENE_CAMPFIRES = Object.freeze({
  inn: { x: 382, y: 524, r: 145, label: 'Bếp Lửa Quán Rồng Lửa' },
  region2: { x: 378, y: 810, r: 135, label: 'Đài Đuốc Ngũ Viện' },
  region5: { x: 165, y: 930, r: 145, label: 'Bếp Lửa Doanh Trại' },
  region5_refuge: { x: 378, y: 820, r: 145, label: 'Lửa Trại Hậu Tuyến' },
  region6_command: { x: 378, y: 760, r: 145, label: 'Đuốc Trướng Chỉ Huy' },
});

export function getSceneCampfire(sceneId) {
  return SCENE_CAMPFIRES[sceneId] || null;
}

export function getCompanionDisplay(compId) {
  if (compId === 'kha_van') {
    return {
      id: 'kha_van',
      name: 'Kha Vân',
      role: 'Nữ hiệp đồng hành chính tuyến',
      portrait: './assets/images/portraits/kha_van.webp',
      sect: 'Tự Do',
    };
  }
  const c = COMPANIONS_BY_ID[compId];
  const cast = DAI_VIET_CAST_BY_ID[compId];
  return {
    id: compId,
    name: cast?.name || c?.name || compId,
    role: cast?.role || c?.role || 'Đồng hành giang hồ',
    portrait: cast?.portrait
      ? (cast.portrait.startsWith('./') ? cast.portrait : `./${cast.portrait}`)
      : `./assets/images/companions/${compId}.webp`,
    sect: c?.sect || 'Tự Do',
  };
}

export function buildFollowerGreeting(compId, { chapter = 1, sceneName = 'Quán Rồng Lửa', affinity = 10 } = {}) {
  const info = getCompanionDisplay(compId);
  const tier = getAffinityTier(affinity);
  if (compId === 'kha_van') {
    if (affinity >= 85) return `Trần Phong, đi qua bao nhiêu cửa ải rồi, chỉ cần ngươi còn bước trước thì lưng ngươi cứ để ta giữ.`;
    if (chapter >= 15) return `Gió biên ải ở ${sceneName} lạnh hơn Thăng Long nhiều, nhớ giữ sức trước khi khai chiến.`;
    return `Đang ở ${sceneName}, nếu có manh mối mới cứ gọi ta đi cùng kiểm tra nhé.`;
  }
  if (compId === 'companion_01') {
    if (affinity >= 55) return `Kiếm của ta đã mài sắc rồi. Ở ${sceneName} này, ai động tới đội mình cứ để ta chắn tuyến đầu.`;
    return `Chốn ${sceneName} địa thế phức tạp, đi chậm lại quan sát kỹ hai bên đường trước đã.`;
  }
  if (compId === 'companion_08') {
    if (affinity >= 55) return `Đường dây tin tức quanh ${sceneName} ta đã dò qua một lượt rồi, huynh cần mở lối cứ ra hiệu!`;
    return `Ở ${sceneName} nhiều tai mắt lắm, giữ chặt sổ sách và đừng tách đội quá xa nhé.`;
  }
  if (tier.id === 'sinh_tu') {
    return `${info.name} gật đầu bình tĩnh: "Từ ngày cùng ngươi qua sinh tử tới giờ, dù ở ${sceneName} hay tận Chi Lăng ta cũng không quay đầu."`;
  }
  if (tier.id === 'tri_ky') {
    return `Ở ${sceneName} có chút gió lạ. Ngồi nghỉ một chén trà với ta rồi hãy đi tiếp, Trần Phong.`;
  }
  if (tier.id === 'dong_dao') {
    return `Càng đi cùng ngươi qua chương ${chapter}, ta càng thấy cách đánh thực chiến của ngươi rất đáng tin cậy.`;
  }
  return `Ta vẫn theo sát phía sau tại ${sceneName}. Cần bố trận hay dò đường cứ gọi ta.`;
}

export function giftCompanion(save, compId, giftId) {
  const gift = COMPANION_GIFTS.find((g) => g.id === giftId);
  if (!gift) return { ok: false, reason: 'Món quà không hợp lệ.' };
  if ((save.silver || 0) < gift.cost) {
    return { ok: false, reason: `Không đủ bạc (cần ${gift.cost} bạc).` };
  }
  save.silver = Math.max(0, (save.silver || 0) - gift.cost);
  const res = addPairAffinity(save, 'hero', compId, gift.affinity);
  const info = getCompanionDisplay(compId);
  const stage = affinityMilestoneStage(res.next);
  return {
    ok: true,
    gift,
    affinity: res.next,
    tier: res.tier,
    leveledUp: res.leveledUp,
    stage,
    message: `${info.name} nhận ${gift.name} (+${gift.affinity} Thân mật · ${res.next}/100 · ${res.tier.label}).`,
  };
}

export function getCompanionMemoryOverview(save, compId) {
  const affinity = getPairAffinity(save, 'hero', compId);
  const tier = getAffinityTier(affinity);
  const stage = affinityMilestoneStage(affinity);
  const mem = COMPANION_MEMORIES_BY_ID[compId] || null;
  let milestones = [];
  try {
    milestones = affinityMilestoneDetails(compId);
  } catch {
    milestones = [
      { at: 25, title: 'Đồng Đạo', description: 'Mở đối thoại riêng và tăng 5% chỉ số chủ lực.' },
      { at: 50, title: 'Tri Kỷ', description: 'Mở ký ức hành trình và tăng 10% hiệu quả vai trò.' },
      { at: 75, title: 'Tâm Ý Tương Thông', description: 'Kích hoạt dư âm nội tại trong trận đấu.' },
      { at: 100, title: 'Sinh Tử Bất Phụ', description: 'Mở trọn vẹn nội tại độc bản và hoạt cảnh ký ức cuối.' },
    ];
  }
  return {
    info: getCompanionDisplay(compId),
    affinity,
    tier,
    stage,
    memory: mem,
    milestones: milestones.map((m, idx) => ({
      ...m,
      unlocked: affinity >= m.at,
      chapter: mem?.chapters?.[idx] || null,
    })),
  };
}

export function buildCampfireDialogue(memberIds = [], { chapter = 1, epTitle = '', sceneName = 'Quán Rồng Lửa' } = {}) {
  const cleanIds = memberIds.filter(Boolean).slice(0, 3);
  const names = cleanIds.map((id) => getCompanionDisplay(id).name);
  const a = names[0] || 'Kha Vân';
  const b = names[1] || 'Lôi Nam';
  const c = names[2] || null;
  const topic = epTitle ? `chuyện "${epTitle}"` : `chặng đường Chương ${chapter}`;
  const foeLine =
    chapter >= 14
      ? 'dù phía trước là Vạn Lợi, Huyết Sát hay kỵ binh phương Bắc cũng không ngại'
      : chapter >= 6
        ? 'dù phía trước là thương hội Vạn Lợi hay thích khách Hắc Ảnh Minh cũng không ngại'
        : 'dù phía trước là đám tay sai Vạn Lợi hay sơn tặc đường núi cũng không ngại';

  const lines = [
    ['Người kể', `Trần Phong bật tách chiếc bật lửa Zippo mồi vào đống củi khô tại ${sceneName}. Ánh lửa bập bùng lên, cả đội quây quần hong khô áo sương.`],
    [a, `Lửa ấm thật đấy. Nhắc lại ${topic}, ta vẫn thấy nhịp đi vừa rồi khá mạo hiểm nhưng lại gỡ được nút thắt lớn.`],
    ['Trần Phong', `Hồi còn đóng thế ngoài phim trường, cảnh khó nhất bao giờ cũng phải tập phối hợp ăn ý với anh em trước — mẹ tôi vẫn nhắn đừng liều một mình. Ở đây cũng vậy thôi.`],
    [b, `Nghe ngươi nói tuy lạ tai nhưng có lý. Chừng nào lưng còn có đồng đội che, ${foeLine}.`],
  ];
  if (c) {
    lines.push([c, `Uống nốt chén trà nóng này đi, mai lên đường ta sẽ đi trước dò góc khuất cho cả đội.`]);
  }
  lines.push(['Người kể', `Cả đội trò chuyện tới khuya bên ánh lửa. Độ thân mật giữa các thành viên tăng thêm và tinh thần cả đội lên cao (+10 Nộ đầu trận kế tiếp)!`]);
  return lines;
}

export function pickCombatCallout(kind, speakerName, targetName = '') {
  const s = speakerName || 'Đồng hành';
  if (kind === 'affinity_proc') {
    return `${s}: Sinh tử đồng tâm, tiếp chiêu!`;
  }
  if (kind === 'rescue_heal') {
    return targetName ? `${s}: Giữ vững nhé ${targetName}!` : `${s}: Ta giữ máu cho cả đội!`;
  }
  if (kind === 'bond_combo') {
    return targetName ? `${s} & ${targetName}: Hợp kích phá trận!` : `${s}: Phối hợp dứt điểm!`;
  }
  if (kind === 'kill') {
    return `${s}: Gọn gàng! Sang tên tiếp theo!`;
  }
  return `${s}: Đừng lùi bước!`;
}
