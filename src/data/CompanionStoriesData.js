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


const KHA_VAN_STORY = Object.freeze({
  companionId: 'kha_van',
  name: 'Kha Vân',
  hometown: 'Đèo Thanh Khê · Cửa Ngõ Ngũ Đại Võ Viện',
  chapters: Object.freeze([
    Object.freeze({
      index: 0,
      title: 'Hồi I · Thanh Kiếm Giữ Đường Núi & Nỗi Đau Hộ Tiêu Thanh Khê',
      subtitle: 'Xuất xứ Đèo Thanh Khê',
      affinityRequired: STORY_CHAPTER_REWARDS[0].affinity,
      reward: STORY_CHAPTER_REWARDS[0],
      text: 'Kha Vân sinh ra trong gia đình hộ tiêu lâu đời sống dưới chân đèo Thanh Khê, cửa ngõ dẫn lên Ngũ Đại Võ Viện. Năm nàng mười sáu tuổi, cha nàng nhận áp giải một hòm sổ sách bí mật tố cáo đường dây tuồn sắt lậu của thương hội Vạn Lợi nhưng bị toán cướp trá hình do Hà Lập cầm đầu chặn đánh ngay giữa hẻm núi. Trước khi gục xuống, cha kịp đẩy Kha Vân lăn xuống khe lau cùng thanh kiếm ngắn gia truyền và dặn nàng phải giữ mắt tỉnh táo trước mọi kẻ mang dã tâm bước vào vùng núi Thanh Khê. Từ ngày ấy, Kha Vân một mình luyện kiếm giữa rừng trúc, kết giao với Quán Chủ Quán Rồng Lửa và tình nguyện tuần tra đường đèo, vừa bảo vệ khách bộ hành vừa âm thầm truy dấu hung thủ năm xưa.'
    }),
    Object.freeze({
      index: 1,
      title: 'Hồi II · Tia Lửa Lạ Trên Sườn Núi & Vòng Vây Hẻm Đá Hà Lập',
      subtitle: 'Biến cố Chương 1 · Trường Quay Sườn Núi → Hẻm Núi Ngũ Viện',
      affinityRequired: STORY_CHAPTER_REWARDS[1].affinity,
      reward: STORY_CHAPTER_REWARDS[1],
      text: 'Buổi chiều định mệnh trên sườn núi Thanh Khê, Kha Vân tưởng mình gặp phải yêu nhân khi thấy một thanh niên ăn mặc kỳ quái tên Trần Phong bật tia lửa xanh từ vật kim loại nhỏ gọi là «Zippo». Nàng lập tức rút kiếm cảnh giác, nhưng chỉ sau vài ngày quan sát, nàng nhận ra kẻ lạ mặt ấy chẳng hề có mưu đồ tà ác — ngược lại, khi bọn Hà Lập kéo tới Quán Rồng Lửa đập phá và ức hiếp dân lành, chính Trần Phong đã không ngần ngại dùng thế võ tay không kỳ lạ đứng ra chắn đòn cho mọi người. Đến trận phục kích sinh tử ở hẻm núi dẫn vào Ngũ Đại Võ Viện, Kha Vân hoàn toàn trút bỏ hoài nghi, đứng lưng tựa lưng cùng Trần Phong phá tan vòng vây của Hà Lập và mở ra cánh cổng bước vào giang hồ Đại Việt.'
    }),
    Object.freeze({
      index: 2,
      title: 'Hồi III · Lời Thề Đồng Hành Từ Thăng Long Đến Đỉnh Tây Bắc',
      subtitle: 'Mạch Truyện Chính · Sổ Tô Đỗ Mậu · Bắc Triều · Huyết Sát Môn',
      affinityRequired: STORY_CHAPTER_REWARDS[2].affinity,
      reward: STORY_CHAPTER_REWARDS[2],
      text: 'Sau ngày nhập môn Ngũ Đại Võ Viện, Kha Vân trở thành người hiểu rõ nhất khoảng trống cô độc trong lòng Trần Phong — kẻ lạc bước từ một thế giới khác nhưng vẫn chọn ở lại gánh vác vận mệnh Đại Việt. Từ những đêm lần theo sổ tô của quan kho Đỗ Mậu ở Kinh Thành Thăng Long, phá cạm bẫy của Trịnh Nghiêm bên bến Sông Hồng, cho tới những trận huyết chiến giữ Ải Chi Lăng trước Thiết Kỵ Cao Lệ và vạch trần âm mưu sau cùng của Huyết Sát Môn trên Đỉnh Tây Bắc, thanh kiếm của Kha Vân luôn ở ngay bên cạnh Trần Phong. Với nàng, trả thù cho cha chỉ là khởi đầu; giữ cho Trần Phong còn đường sống và giữ cho đất nước Đại Việt bình yên mới là lời thề lớn nhất cả đời.'
    })
  ])
});

export const COMPANION_STORIES_BY_ID = Object.freeze({
  kha_van: KHA_VAN_STORY,
  ...Object.fromEntries(COMPANIONS.map((c) => [c.id, buildStoryFor(c)]))
});

export function getCompanionStory(companionId) {
  return COMPANION_STORIES_BY_ID[companionId] ?? null;
}
