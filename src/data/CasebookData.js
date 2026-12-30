import { deepFreeze } from './DataUtils.js';

/**
 * DAIVIETGAME v2.58.0 — Sổ Án Giang Hồ Đại Việt (Canonical Chapters 1–28)
 * Every entry unlocks strictly after reaching its story chapter (zero early spoilers).
 */
export const CASEBOOK_CLUES = deepFreeze([
  {
    id: 'cb_ch01_zippo',
    chapter: 1,
    category: 'Vật chứng',
    faction: 'Trần Phong',
    title: 'Chiếc bật lửa Zippo & Tin nhắn của mẹ',
    summary: 'Kỷ vật duy nhất Trần Phong mang theo từ trường quay hiện đại sau cú rơi sườn núi. Dòng tin nhắn còn dở trên màn hình là lý do duy nhất hắn giữ tỉnh táo giữa giang hồ Đại Việt.',
  },
  {
    id: 'cb_ch01_vanloi',
    chapter: 1,
    category: 'Vật chứng',
    faction: 'Thương Hội Vạn Lợi',
    title: 'Sổ thu tô & Đội hộ vệ của Hà Lập',
    summary: 'Hà Lập dẫn tuần đinh Vạn Lợi ép thu tô ở Quán Rồng Lửa. Sổ sách ghi khống khoản nợ của dân làng, phía sau còn nối tới mạng lưới kho hàng vùng ngoài.',
  },
  {
    id: 'cb_ch02_nguvien',
    chapter: 2,
    category: 'Nhân chứng',
    faction: 'Ngũ Đại Võ Viện',
    title: 'Mật thư tuyển mộ tại Ngũ Đại Võ Viện',
    summary: 'Kha Vân đưa Trần Phong về Ngũ Viện nhập môn. Các viện chủ đều nhận ra tuyến hàng lậu không phải chuyện sơn tặc nhỏ lẻ mà có thế lực chống lưng.',
  },
  {
    id: 'cb_ch04_thobay',
    chapter: 4,
    category: 'Đối chiếu',
    faction: 'Thương Hội Vạn Lợi',
    title: 'Dấu rèn lạ trên lô binh khí Thợ Bảy',
    summary: 'Đơn đặt rèn vũ khí số lượng lớn mang ấn ký thương hội nhưng lại chuyển thẳng xuống bến nước thay vì trạm gác dân binh.',
  },
  {
    id: 'cb_ch06_hacanh',
    chapter: 6,
    category: 'Vật chứng',
    faction: 'Hắc Ảnh Minh',
    title: 'Phi tiêu ám hiệu lưỡi liềm đen',
    summary: 'Sát thủ áo đen tập kích trong đêm ở Thăng Long để lại ám hiệu Hắc Ảnh Minh — tổ chức đứng sau vụ thủ tiêu nhân chứng sổ sách.',
  },
  {
    id: 'cb_ch07_loinam',
    chapter: 7,
    category: 'Nhân chứng',
    faction: 'Đồng Hành',
    title: 'Kiếm ý của Lôi Nam & Lôi Minh Trường Kiếm',
    summary: 'Sau trận giao đấu thử bản lĩnh cùng Trần Phong và Mai Tước, Lôi Nam gia nhập nhóm, xác nhận đường dây vận chuyển sắt và muối đã vươn tới kho Đông.',
  },
  {
    id: 'cb_ch08_domau',
    chapter: 8,
    category: 'Đối chiếu',
    faction: 'Thương Hội Vạn Lợi',
    title: 'Phiếu bạc trả quân của Đỗ Mậu',
    summary: 'Tại kho bãi và bến Chương Dương, nhóm thu được phiếu bạc do Đỗ Mậu ký phát, nối thẳng lợi nhuận thương hội với tiền nuôi ám sát thủ.',
  },
  {
    id: 'cb_ch10_trinhnghiem',
    chapter: 10,
    category: 'Kết án',
    faction: 'Thương Hội Vạn Lợi',
    title: 'Bản lệnh gốc của Trịnh Nghiêm ở Mật Các',
    summary: 'Trịnh Nghiêm bị vạch trần tại Thăng Long cùng chứng từ gốc. Tuy nhiên con dấu ngoại bang đóng ở trang cuối cho thấy Vạn Lợi chỉ là mắt xích trung gian.',
  },
  {
    id: 'cb_ch11_sontac',
    chapter: 11,
    category: 'Vật chứng',
    faction: 'Lục Lâm Sơn Tặc',
    title: 'Bản đồ luồng lạch Sông Hồng & Đèo Hải Vân',
    summary: 'Đám thủy tặc và sơn tặc dọc sông bị thuê chặn đường tiếp tế nhằm che giấu đội thuyền chuyển quân khí lên phía Bắc.',
  },
  {
    id: 'cb_ch14_thietdien',
    chapter: 14,
    category: 'Nhân chứng',
    faction: 'Hắc Ảnh Minh',
    title: 'Mặt nạ sắt của Thiết Diện Quỷ',
    summary: 'Thống lĩnh Hắc Ảnh Minh lộ diện ở đèo Hải Vân, thừa nhận đang chuẩn bị lễ huyết tế và đón quân từ ngoài ải tiến vào.',
  },
  {
    id: 'cb_ch15_ngosach',
    chapter: 15,
    category: 'Nhân chứng',
    faction: 'Đồng Hành',
    title: 'Quân báo biên ải từ Ngô Sách',
    summary: 'Ngô Sách mang tin mật từ trại tị nạn biên ải: kho quân lương bị cắt đứt và Thiết Kỵ Bắc Triều đã áp sát rừng đá Lạng Sơn.',
  },
  {
    id: 'cb_ch17_bactrieu',
    chapter: 17,
    category: 'Vật chứng',
    faction: 'Thiết Kỵ Bắc Triều',
    title: 'Phù hiệu Thiết Kỵ của Cao Lệ',
    summary: 'Phù hiệu đồng đen thu được tại tuyến tiếp tế chứng minh Cao Lệ trực tiếp điều phối các mũi kỵ binh xuyên phá hẻm núi Chi Lăng.',
  },
  {
    id: 'cb_ch20_chilang',
    chapter: 20,
    category: 'Đối chiếu',
    faction: 'Thiết Kỵ Bắc Triều',
    title: 'Sa bàn phục kích Hẻm Núi Đỏ Chi Lăng',
    summary: 'Đội hình Ngũ Viện và dân quân dùng địa thế hẻm núi bẻ gãy mũi xung phong Thiết Kỵ, ép tàn quân rút về phía đỉnh Tây Bắc.',
  },
  {
    id: 'cb_ch23_huyetsat',
    chapter: 23,
    category: 'Kết án',
    faction: 'Huyết Sát Giáo',
    title: 'Huyết Đàn Trăng Máu & Quyết định trở về',
    summary: 'Huyết Sát Tôn Giả kích hoạt tế đàn cổ trên đỉnh Tây Bắc, mở ra vết rách nối với thế giới cũ của Trần Phong — đặt hắn trước ngã rẽ sinh tử giữa đường về nhà và đại nghĩa Đại Việt.',
  },
  {
    id: 'cb_ch26_binhminh',
    chapter: 26,
    category: 'Kết án',
    faction: 'Hậu Truyện Đại Việt',
    title: 'Hiệp ước bình minh & Quyết đấu định tâm',
    summary: 'Sau khi bình định Huyết Sát Giáo và đánh lui Thiết Kỵ, nhóm Trần Phong khép lại toàn bộ án kiện giang hồ, bước tới trận luận kiếm đỉnh cao cuối cùng ở Đài Bình Minh.',
  },
]);

export const CASEBOOK_THREADS = deepFreeze([
  {
    id: 'th_vanloi',
    openedChapter: 1,
    resolvedChapter: 10,
    question: 'Ai đứng sau sổ thu tô giả và lô binh khí bất thường ở Vùng 1?',
    pendingHint: 'Tiếp tục điều tra qua Ngũ Viện và Thương Cảng Thăng Long (đến Chương 10).',
    answer: 'Thương Hội Vạn Lợi (Hà Lập, Đỗ Mậu, Trịnh Nghiêm) thổi phồng nợ tô để gom tiền nuôi sát thủ và chuyển quân khí cho thế lực phương Bắc.',
  },
  {
    id: 'th_hacanh',
    openedChapter: 6,
    resolvedChapter: 14,
    question: 'Hắc Ảnh Minh bảo vệ bí mật gì khi thủ tiêu nhân chứng Thăng Long?',
    pendingHint: 'Truy dấu Thiết Diện Quỷ dọc Sông Hồng tới Đèo Hải Vân (đến Chương 14).',
    answer: 'Thiết Diện Quỷ che giấu đường dây nối giữa nội gián kinh thành với Thiết Kỵ Bắc Triều và mật đàn của Huyết Sát Giáo.',
  },
  {
    id: 'th_bactrieu',
    openedChapter: 15,
    resolvedChapter: 22,
    question: 'Làm sao chặn bước tiến Thiết Kỵ của Cao Lệ ở biên ải?',
    pendingHint: 'Phối hợp Ngô Sách, Lôi Nam và đại quân tại Chi Lăng (đến Chương 22).',
    answer: 'Cắt tuyến tiếp tế Lạng Sơn, giữ vững Đại Doanh Chi Lăng và đánh bại trực diện Cao Lệ khiến mũi tiến công Bắc Triều tan rã.',
  },
  {
    id: 'th_zippo',
    openedChapter: 1,
    resolvedChapter: 23,
    question: 'Vì sao Trần Phong rơi xuống Đại Việt và có đường trở về hiện đại không?',
    pendingHint: 'Lần theo dấu vết Huyền Cơ Tử tới Đỉnh Tây Bắc Trăng Máu (đến Chương 23).',
    answer: 'Trận pháp Huyết Đàn Trăng Máu mở ra khe nứt không gian; lựa chọn của Trần Phong ở Hồi D23H18 cùng Đạo Nghiệp tích lũy sẽ định đoạt 1 trong 4 kết cục.',
  },
]);

export function getUnlockedCasebook(maxChapter = 1, unlockAll = false) {
  const ch = unlockAll ? 28 : Math.max(1, Math.min(28, Number(maxChapter) || 1));
  const clues = CASEBOOK_CLUES.filter((c) => ch >= c.chapter);
  const threads = CASEBOOK_THREADS
    .filter((t) => ch >= t.openedChapter)
    .map((t) => ({
      ...t,
      resolved: ch >= t.resolvedChapter,
    }));
  return {
    clues,
    totalClues: CASEBOOK_CLUES.length,
    threads,
    totalThreads: CASEBOOK_THREADS.length,
    resolvedThreads: threads.filter((t) => t.resolved).length,
  };
}
