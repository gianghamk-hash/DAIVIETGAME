// 13-Point Story Standardization Bible: World Rules, Core Theme, 2-Layer Timeline,
// 4-Co Character Profiles, Tonal Curve, Foreshadowing/Payoff & Story-to-Gameplay Statuses.

export const CORE_THEME = Object.freeze({
  question: 'Hiệp nghĩa là tuân theo luật lệ, hay dám đứng ra trả giá để bảo vệ người yếu?',
  statement:
    'Trần Phong đi từ một gã cascadeur coi giang hồ như trường quay đến người chấp nhận cái giá thật của sinh tử — đối lập với Trịnh Nghiêm (dùng nỗi sợ để hợp thức hóa tham nhũng) và Huyết Sát Tôn Giả (lấy sức mạnh áp đặt luật chơi).'
});

export const WORLD_RULES = Object.freeze([
  {
    id: 'mat_an_cost',
    title: 'Giới hạn của Mật Ấn Lôi Quang',
    rule: 'Mật Ấn không phải phép màu vô hạn: mỗi lần cộng hưởng mạnh đều gây Phản Phệ Mạch Khí (hao chân khí, rát tay) và phát ra dao động khiến Hắc Ảnh Minh / Huyết Sát Giáo lần được dấu vết.'
  },
  {
    id: 'huyet_sat_cost',
    title: 'Cái giá của Huyết Sát Tâm Pháp',
    rule: 'Võ công tà phái đổi tinh huyết lấy sức mạnh tức thời; càng thúc ép càng rút cạn tuổi thọ và mất kiểm soát tâm trí.'
  },
  {
    id: 'martial_tiers',
    title: 'Trật tự cảnh giới Ngũ Đại Võ Viện',
    rule: 'Từ Nhập Môn → Chân Truyền → Hộ Pháp → Viện Chủ; nội lực cần tích lũy qua rèn luyện thực tế, kỹ thuật MMA hiện đại chỉ tạo bất ngờ cận chiến chứ không thắng được chênh lệch nội công.'
  },
  {
    id: 'jianghu_code',
    title: 'Quy tắc Giang hồ Ân – Oán – Nghĩa – Hiệp',
    rule: 'Mọi món nợ công, lời thề và giấy bảo chứng đều phải trả bằng hành động cụ thể; danh tiếng hay thắng một trận không xóa được trách nhiệm với người bị hại.'
  }
]);

export const CHARACTER_4CO_PROFILES = Object.freeze({
  'Trần Phong': {
    reason: 'Rơi xuyên không từ trường quay Tây Bắc đúng lễ khai hội Ngũ Viện với Mật Ấn bám trên tay.',
    goal: 'Ban đầu chỉ muốn sống sót và tìm đường về với mẹ; dần chuyển thành bảo vệ những người đồng hành và dân lành.',
    action: 'Từ chỗ lách luật bằng mánh khóe hiện đại → học võ bài bản → dám nhận sai sau thảm họa Ch 13–14 và dẫn dắt phản công.',
    aftermath: 'Trưởng thành qua 3 chặng (Ngây thơ → Lung lay/Suy sụp → Kiên định), trả lời câu hỏi chủ đề bằng hành động.',
    friction: 'Thường nóng vội muốn giải quyết nhanh như kịch bản phim, buộc đồng đội phải kéo lại thực tế.'
  },
  'Kha Vân': {
    reason: 'Giữ kỷ luật sân hội Ngũ Đại Võ Viện khi Trần Phong làm sập bệ Thạch Ấn.',
    goal: 'Bảo vệ uy tín Ngũ Viện và công bằng cho kỳ khảo hạch, không để kẻ cơ hội làm loạn.',
    action: 'Ban đầu nghi ngờ, ghi nợ, giám sát chặt; chỉ chịu bảo chứng khi Phong chứng minh bằng hành động thật.',
    aftermath: 'Trở thành chuẩn mực kỷ luật và điểm tựa tin cậy từ xa, nhắc Phong không được phép chủ quan.',
    friction: 'Thẳng thắn phản bác trò diễn "Đại Tiên" của Phong, không nể nang khi chấm thi Ch 4 và Ch 12.'
  },
  'Mai Tước': {
    reason: 'Cắt túi giấy của Phong ở chợ Thăng Long vì bị ép trả món nợ cũ dính tới tuyến hàng Vạn Lợi.',
    goal: 'Chuộc lại tự do cho gia đình và cắt đứt dây trói của thương hội Vạn Lợi.',
    action: 'Từng giữ bí mật và định rời đi một mình; sau khi cùng Phong cứu người bán dầu mới chọn kề vai.',
    aftermath: 'Trở thành tai mắt tình báo và cánh trái tốc độ không thể thay thế của đội.',
    friction: 'Hay trêu chọc sự ngây thơ của Phong, phản đối kế hoạch liều lĩnh khi anh định xông cửa chính.'
  },
  'Lôi Nam': {
    reason: 'Bị gắn tên vào giấy bắt giả ở bến Chương Dương đúng lúc Phong và Mai mang hồ sơ tới.',
    goal: 'Giữ an toàn cho dân bến đò và sống trọn lời hứa với người em đã mất.',
    action: 'Thử côn kiểm tra nhân phẩm Phong trước khi chịu tin; dạy anh cách dừng đúng lúc và bảo vệ hậu tuyến.',
    aftermath: 'Là trụ cột huynh đệ vực dậy tinh thần Phong sau cú sốc chỉ huy Ch 13–14.',
    friction: 'Phản đối gay gắt khi Phong nóng máu muốn đuổi địch bỏ mặc người dân ở cầu bến.'
  },
  'Huyền Cơ Tử': {
    reason: 'La bàn cổ bắt được dao động Mật Ấn Lôi Quang tại sân hội Tây Bắc.',
    goal: 'Ngăn Mật Ấn rơi vào tay Huyết Sát Giáo và giữ cân bằng địa mạch Đại Việt.',
    action: 'Cảnh báo cái giá của Mật Ấn, chỉ đường tới các mốc thiên văn Hải Vân và Yên Tử nhưng không bao giờ làm thay.',
    aftermath: 'Gieo các manh mối nền tảng từ Ch 1 để thu hoạch ở trận cuối Ch 18–20.',
    friction: 'Cố tình giấu một phần sự thật về đường về vì sợ Phong chưa đủ tâm cảnh sẽ phá vỡ phong ấn.'
  },
  'Nguyệt Linh': {
    reason: 'Tiếp ứng y thuật và giải độc cho đoàn cứu thương trên tuyến Hoa Lư – Yên Tử.',
    goal: 'Cứu dân khỏi độc chướng của Độc Lệ đồng thời giữ tròn lời thề sư môn.',
    action: 'Chăm sóc thương binh, chế giải dược trong lúc hiểm nguy; tình cảm với Phong lớn dần qua những đêm canh lửa trại.',
    aftermath: 'Tạo chiều sâu lãng mạn kín đáo, đặt vào thế giằng co giữa nghĩa vụ môn phái và tình cảm cá nhân.',
    friction: 'Nhắc Phong rằng một người chỉ huy biết liều mạng chưa chắc đã biết giữ mạng cho người ở lại.'
  },
  'Mộc An': {
    reason: 'Đồng môn khóa mới tại viện, bị chấn thương vì cố theo nhịp tập quá sức của Phong ở Ch 3.',
    goal: 'Chứng minh mình đủ tư cách xuống núi giúp dân mà không làm gánh nặng cho viện.',
    action: 'Chịu đau nhưng vẫn thẳng thắn góp ý giúp Phong nhận ra sai lầm khi áp bài tập cũ lên người khác.',
    aftermath: 'Mở ra bước ngoặt trưởng thành đầu tiên của Phong về trách nhiệm với đồng đội.',
    friction: 'Từng lạnh nhạt sau chấn thương Ch 3, chỉ hòa giải khi Phong thật lòng xin lỗi và sửa giáo án.'
  },
  'Ngô Sách': {
    reason: 'Quân sư kiểm lịch thiên văn và bản đồ tuyến lương từ Hải Vân về biên giới.',
    goal: 'Chặn đứng chiến tranh tiêu hao bằng số liệu thật thay vì lời đồn hoảng loạn.',
    action: 'Thẳng thắn gạch bỏ mũi tiến phi thực tế trên bản vẽ của Phong ở Ch 13.',
    aftermath: 'Giúp đội chuyển từ đánh cảm tính sang tác chiến có trinh sát và hậu cần.',
    friction: 'Không ngại chỉ thẳng mặt lỗi sai chiến thuật của Phong trước toàn trại.'
  },
  'Bách Bộ': {
    reason: 'Xạ thủ kỳ cựu trấn giữ trạm lửa hiệu Hải Vân, chứng kiến đường tiếp tế bị rút ruột.',
    goal: 'Đòi lại công bằng cho thợ thuyền bị quỵt công và giữ thông đường báo tin về kinh.',
    action: 'Ép Phong học cách buông cung rút lui khi mất góc bắn thay vì liều mạng vô ích.',
    aftermath: 'Đảm nhiệm yểm trợ tầm xa quyết định ở trận công ải Chi Lăng Ch 18.',
    friction: 'Chê thẳng tay thói quen ôm đồm của Phong khi vừa muốn bắn cung vừa muốn lao lên cận chiến.'
  },
  'Trịnh Nghiêm': {
    reason: 'Quan giám sát kho lương Thăng Long cấu kết thương hội Vạn Lợi lập sổ kép.',
    goal: 'Thâu tóm quyền lực triều đình khi nhà vua lâm bệnh, tin rằng "kẻ nắm lương thực mới giữ được trật tự".',
    action: 'Đốt kho giấy, mua chuộc nhân chứng và dùng nỗi sợ đói kém để ép hội võ đứng về phía mình.',
    aftermath: 'Phản diện tư tưởng đầu tiên buộc Phong đối diện câu hỏi: luật lệ có còn nghĩa khi kẻ viết luật làm sai?',
    friction: 'Lập luận sắc bén khiến chính Phong từng dao động ở Ch 12.'
  },
  'Huyết Sát Tôn Giả': {
    reason: 'Thủ lĩnh tối cao đứng sau Hắc Ảnh Minh & Độc Lệ, truy lùng Mật Ấn từ đêm Ch 1.',
    goal: 'Đoạt Mật Ấn Lôi Quang để phá giải phản phệ của Huyết Sát Tâm Pháp và lập trật tự "kẻ mạnh định luật".',
    action: 'Âm thầm thao túng Cao Lệ và Vạn Lợi ở hậu trường suốt Ch 1–17 trước khi trực tiếp xuất hiện.',
    aftermath: 'Tạo cao trào bi tráng cuối game, chứng minh cái giá thật của con đường sức mạnh bất chấp sinh linh.',
    friction: 'Chế nhạo sự nhân từ của Phong là yếu đuối, ép anh phải chọn giữa giữ nguyên tắc hay trả giá.'
  },
  'Cao Lệ': {
    reason: 'Đại tướng Bắc triều cải trang thị sát tuyến thuyền sắt Vạn Lợi ở Ch 10 trước khi dẫn đại quân áp sát biên ải.',
    goal: 'Đập tan tuyến phòng thủ Đại Việt bằng kỷ luật thiết quân và công thành khí giới, không màng thủ đoạn chính trị.',
    action: 'Tung tin giả 30 vạn quân (Ch 15), đốt kho rơm dầu nhử Thiết Giáp Quân vào Hẻm Núi Đỏ (Ch 18) và tử thủ đài trung quân Chi Lăng (Ch 22).',
    aftermath: 'Bộc lộ sự đối lập giữa quân lệnh lạnh lùng và lòng người; bị bắt giữ công khai tại Chi Lăng khép lại chiến tranh.',
    friction: 'Khinh thường tà thuật Huyết Sát Giáo nhưng vẫn tạm lợi dụng chúng, dẫn đến rạn nứt nội bộ quyết định ở Ch 20–22.'
  },
  'Đỗ Mậu': {
    reason: 'Quan trấn giữ kho Thăng Long trực tiếp ập vào hiện trường án Lục Thư (Ch 5) và giám sát mạng lưới thu tô.',
    goal: 'Giữ ghế quan trường và che giấu phần hoa hồng sổ kép dưới trướng Trịnh Nghiêm.',
    action: 'Vội vã gán tội cho Phong và Mai Tước, dựng Ấn thu tô cản bước kiểm kho trước khi bị đối chất bằng chứng từ thật.',
    aftermath: 'Cho thấy guồng máy quan lại sợ trách nhiệm còn nguy hiểm không kém sát thủ, thúc đẩy Phong đòi cơ chế kiểm tra công khai.',
    friction: 'Luôn viện dẫn phép công và lệnh trên để chối bỏ sai phạm, chỉ chịu cúi đầu khi phiếu gốc của Bà Tư được bày ra.'
  },
  'Độc Lệ': {
    reason: 'Đầu lĩnh chuyên dùng độc chướng và dây trói U Minh dưới trướng Hắc Ảnh Minh từ bến Chương Dương (Ch 7) tới hang sâu.',
    goal: 'Bịt miệng mọi nhân chứng nắm bản sao sổ nợ và thử nghiệm độc dược mới lên tuyến vận lương.',
    action: 'Phóng hỏa thuyền dân, gài bẫy khóa tuyến trước bằng Lồng dây U Minh và rút lui khi mất lợi thế địa hình.',
    aftermath: 'Để lại nỗi ám ảnh về độc chướng khiến nhóm Phong phải tìm tới y thuật của Nguyệt Linh và Thanh Tâm.',
    friction: 'Xem thường đối thủ đánh thẳng mặt, luôn tìm cách chia cắt hậu tuyến trước khi ra tay.'
  }
});

export const CHAPTER_BIBLE = Object.freeze({
  1: {
    surfaceTime: 'Đêm sấm Tây Bắc · Ngày 1–2 sau cú rơi',
    offscreenAntagonist: 'Hậu trường: Hà Lập mật báo về thương hội Vạn Lợi rằng có kẻ lạ làm vỡ bệ Thạch Ấn; Huyết Sát Giáo bắt đầu lần dấu dao động lôi quang.',
    tonalPhase: 'early_humor',
    tonalLabel: 'Đầu game (30%) · Hài hước tình huống & nhập môn',
    heroArcStage: 'Chặng 1 (Ngây thơ): Ban đầu ngỡ Đại Việt là phim trường, bị quản chế làm công trả nợ ở quán Rồng Lửa rồi lần đầu nhận ra máu, trách nhiệm và lệnh triệu tập Ngũ Viện ở đây là thật.',
    foreshadowing: 'Gieo hạt: Vết nứt trên bệ Thạch Ấn & dấu ấn lôi quang nóng rát lòng bàn tay khi Phong kích động (thu hoạch ở Ch 11 & Ch 18).',
    breathingScene: 'D01H07 (Bát cơm ghi nợ) & D01H20 (Bỏ danh Đại Tiên trước đêm nhập viện).'
  },
  2: {
    surfaceTime: 'Ngày 3–6 sau lễ khai hội · Tuần xét tuyển Ngũ Viện',
    offscreenAntagonist: 'Hậu trường: Vạn Lợi âm thầm cài người theo dõi danh sách tân đệ tử để xác minh kẻ mang Mật Ấn.',
    tonalPhase: 'early_humor',
    tonalLabel: 'Đầu game (30%) · Hài hước tình huống & nhập môn',
    heroArcStage: 'Chặng 1 (Ngây thơ): Muốn chọn tuyệt kỹ "ngầu nhất" nhưng bị các viện chủ dội gáo nước lạnh bằng bài tập giữ hàng cơ bản.',
    foreshadowing: 'Gieo hạt: Sổ công nợ ở quán Rồng Lửa trùng ký hiệu dấu mực với phiếu kho Vạn Lợi (thu hoạch ở Ch 9).',
    breathingScene: 'D02H10 (Ngồi chép lại điều chưa làm được) & D02H20 (Lễ nhập môn và trả buổi công).'
  },
  3: {
    surfaceTime: 'Tuần 2–4 tại Võ Viện · Mùa thu sương sớm',
    offscreenAntagonist: 'Hậu trường: Kho lương viện bị rút bớt phần gạo chuyển về Thăng Long; Trịnh Nghiêm bắt đầu ký lệnh sổ kép.',
    tonalPhase: 'early_humor',
    tonalLabel: 'Đầu game (30%) · Hài hước giảm nhẹ, học bài học đồng đội',
    heroArcStage: 'Chặng 1 → 2: Bài học đầu tiên về cái giá của sự nóng vội khi giáo án MMA khiến Mộc An chấn thương.',
    foreshadowing: 'Gieo hạt: Hai bản chép sổ lương trên xe chở thóc không khớp số lượng (thu hoạch ở Ch 5 & Ch 9).',
    breathingScene: 'D03H06 (Băng bó cho Mộc An & xin lỗi) & D03H20 (Sửa xong trục xe dưới ánh đèn dầu).'
  },
  4: {
    surfaceTime: 'Cuối tháng thứ nhất · 3 ngày Kỳ Khảo Hạch Hạ Sơn',
    offscreenAntagonist: 'Hậu trường: Đám hộ vệ Vạn Lợi ém sẵn người ở trạm chân núi để chặn hòm đối chiếu lương trước khi về Thăng Long.',
    tonalPhase: 'early_humor',
    tonalLabel: 'Đầu game (30%) · Hài hước thi cử xen lẫn thử thách kỷ luật',
    heroArcStage: 'Chặng 1 (Khép lại): Hiểu rằng thắng đối thủ mà bỏ người cần bảo vệ vẫn là thất bại.',
    foreshadowing: 'Gieo hạt: Người kiểm hàng ở trạm chân núi đeo nhẫn bạc khắc hình lưỡi liềm của Hắc Ảnh Minh (thu hoạch ở Ch 5–6).',
    breathingScene: 'D04H11 (Thợ Bảy chỉnh lại cán vũ khí) & D04H20 (Lời tiễn hạ sơn cùng Mộc An).'
  },
  5: {
    surfaceTime: 'Ngày thứ 35 · Chợ đông cửa Tây Thăng Long → Đêm án mạng kho hàng',
    offscreenAntagonist: 'Hậu trường: Hung thủ sát hại Lục Thư để bịt đầu mối sổ sách, cố tình đẩy túi giấy về phía Phong để gắp lửa bỏ tay người.',
    tonalPhase: 'early_humor',
    tonalLabel: 'Đầu game (30%) · Hài hước đuổi túi chuyển sang kịch tính phá án',
    heroArcStage: 'Chặng 1 → 2: Lần đầu đối diện án mạng thật sự và sự nghi kỵ giang hồ từ Mai Tước.',
    foreshadowing: 'Gieo hạt: Mảnh vải áo nhuộm dầu đèn & ba mốc giờ thắp nến trái ngược trong kho (thu hoạch ở Ch 6).',
    breathingScene: 'D05H12 (Góc hiên mưa nghe Mai Tước kể món nợ gia đình) & D05H20 (Tạm trú quán dầu kiểm lại 3 mốc giờ).'
  },
  6: {
    surfaceTime: 'Ngày 36–39 · 4 ngày điều tra đối chất tại Thăng Long',
    offscreenAntagonist: 'Hậu trường: Kẻ chủ mưu sai người phóng hỏa kho giấy và thuê sát thủ bịt miệng quản trạm trước buổi công đường.',
    tonalPhase: 'early_humor',
    tonalLabel: 'Chuyển pha (30% → 40%) · Hài hước thu hẹp, cái giá công lý hiện rõ',
    heroArcStage: 'Chặng 1 → 2: Nhận ra gỡ được tội cho mình chưa đồng nghĩa gia đình nạn nhân đã có công lý.',
    foreshadowing: 'Gieo hạt: Mảnh hồ sơ cháy dở chỉ thẳng tên bến Chương Dương và dấu triện giả (thu hoạch ở Ch 7).',
    breathingScene: 'D06H10 (Uống trà nóng cùng gia đình Lục Thư) & D06H20 (Nhận lại túi, chốt hướng đi Chương Dương).'
  },
  7: {
    surfaceTime: 'Ngày 41–44 · Bến Chương Dương mùa nước lên',
    offscreenAntagonist: 'Hậu trường: Độc Lệ cài người phóng hỏa thuyền dân để gây hỗn loạn và cướp lại bản sao sổ nợ.',
    tonalPhase: 'mid_cost',
    tonalLabel: 'Giữa game (40%) · Giảm hài, tăng va chạm nội tâm & niềm tin',
    heroArcStage: 'Chặng 2 (Lung lay): Chứng kiến vết thương cũ và nỗi mất em của Lôi Nam; học cách dừng tay đúng lúc.',
    foreshadowing: 'Gieo hạt: Con dấu trên lệnh bắt Lôi Nam bị khắc lệch một nét giống triện kho Thăng Long (thu hoạch ở Ch 9).',
    breathingScene: 'D07H08 (Đắp thuốc vai cho Lôi Nam bên bến) & D07H20 (Lôi Nam tự nguyện gia nhập đoàn).'
  },
  8: {
    surfaceTime: 'Ngày 46–50 · Quán Rồng Lửa (tái ngộ & lập quy ước)',
    offscreenAntagonist: 'Hậu trường: Trịnh Nghiêm biết nhóm Phong đang tập hợp nhân chứng nên cho người bám sát nhà thợ khóa.',
    tonalPhase: 'mid_cost',
    tonalLabel: 'Giữa game (40%) · Ma sát nội bộ & gắn kết thật sự',
    heroArcStage: 'Chặng 2 (Lung lay): Phong lần đầu dám thú nhận thân phận người từ thế giới khác; nhóm lập lời thề tôn trọng quyền phản đối.',
    foreshadowing: 'Gieo hạt: Huyền Cơ Tử nhắc về "nhịp thiên văn" tại Hải Vân có thể giải mã cổng sét (thu hoạch ở Ch 11 & Ch 19).',
    breathingScene: 'D08H13 (Bữa cơm chia sổ và thú nhận thân phận) & D08H20 (Bàn giao chứng từ chuẩn bị kiểm kho).'
  },
  9: {
    surfaceTime: 'Ngày 52–56 · Đợt kiểm kho lương lớn tại Thăng Long',
    offscreenAntagonist: 'Hậu trường: Trịnh Nghiêm cho chuyển hòm sổ gốc xuống thuyền đêm trên sông Hồng trước khi lệnh kiểm kho kịp niêm phong.',
    tonalPhase: 'mid_cost',
    tonalLabel: 'Giữa game (40%) · Xung đột lợi ích & đạo lý',
    heroArcStage: 'Chặng 2 (Lung lay): Giằng co giữa nể tình người quen (Vũ Bình) và phép công bằng cho dân thiếu thóc.',
    foreshadowing: 'Gieo hạt: Khoản chi "biên phòng Bắc" trong sổ kép thực chất chảy vào tay sứ giả Cao Lệ (thu hoạch ở Ch 13).',
    breathingScene: 'D09H11 (Mai và Phong tranh luận dưới mái kho) & D09H20 (Chuẩn bị xuống thuyền truy đuổi).'
  },
  10: {
    surfaceTime: 'Tháng 4 · Tuần 3–4 · Bến Lục Đầu & Phố cổ Thăng Long',
    offscreenAntagonist: 'Hậu trường: Cao Lệ bí mật cải trang kiểm tra tuyến thuyền sắt của Vạn Lợi, còn Mộc An bị bắt giam vì phát hiện thùng Huyết Sa.',
    tonalPhase: 'mid_cost',
    tonalLabel: 'Giữa game (40%) · Âm mưu quân sự lộ diện',
    heroArcStage: 'Chặng 2 (Thức tỉnh thực tế): Lần đầu đối mặt sát khí đại tướng chính quy, nhận ra võ công giang hồ chưa đủ để chống quân đội.',
    foreshadowing: 'Gieo hạt: Cao Lệ lộ diện sớm ở bến sông; Mộc An nhận trọng trách giữ mạng lưới hậu phương (thu hoạch ở Ch 20).',
    breathingScene: 'D10H05 (Băng bó cho Mộc An) & D10H17 (Sửa bản lề Zippo, thú nhận nỗi sợ bên Mai Tước).'
  },
  11: {
    surfaceTime: 'Ngày 57–61 · 5 ngày truy đuổi trên sông Hồng mùa sương muộn',
    offscreenAntagonist: 'Hậu trường: Vạn Lợi dựng cờ lệnh giả dọc hai bờ sông để dụ thuyền gạo vào ổ phục kích.',
    tonalPhase: 'mid_cost',
    tonalLabel: 'Giữa game (40%) · Kế hoạch vỡ, cái giá của sự chủ quan',
    heroArcStage: 'Chặng 2 (Lung lay): Dự đoán thời tiết theo trí nhớ hiện đại thất bại; Phong buộc phải bỏ cái tôi để nghe người lái đò.',
    foreshadowing: 'Gieo hạt: Mảnh lệnh vớt được trên bến mang ký hiệu trạm Hải Vân & mật ấn Huyết Sát (thu hoạch ở Ch 11).',
    breathingScene: 'D11H11 (Ngồi vá mái chèo dưới trăng sông) & D11H20 (Cập bến lên đường vào Nam).'
  },
  12: {
    surfaceTime: 'Tháng thứ 3 · Hành trình 3 tuần tới trạm Hải Vân',
    offscreenAntagonist: 'Hậu trường: Huyết Sát Giáo phái đội chặn núi nhằm cắt đứt trạm lửa hiệu báo tin về kinh.',
    tonalPhase: 'mid_cost',
    tonalLabel: 'Giữa game (40%) · Lắng đọng, rèn kỹ năng & mở nút thắt kỳ ảo',
    heroArcStage: 'Chặng 2 (Tự vấn): Biết đường về nhà không mở theo ý muốn mà phụ thuộc chu kỳ thiên văn — Phong phải chọn sống có trách nhiệm ở hiện tại.',
    foreshadowing: 'Gieo hạt: Ngô Sách tính ra ngày mở cổng trùng đúng tiết thu phân ở Yên Tử (thu hoạch ở Ch 19–20).',
    breathingScene: 'D12H12 (Ngắm biển Hải Vân cùng Bách Bộ) & D12H20 (Châm lửa hiệu gửi tin về kinh).'
  },
  13: {
    surfaceTime: 'Tháng 6 · Tuần 3–4 · Bến đò Bắc Giang & Cửa Bắc Thăng Long',
    offscreenAntagonist: 'Hậu trường: Trịnh Nghiêm dụ Phong đấu lý tại trà thất, còn Huyết Sát Giáo tự ý gài bẫy độc châm ở trại dân phu.',
    tonalPhase: 'mid_cost',
    tonalLabel: 'Giữa game (40%) · Đấu lý sắc lạnh & Biến cố bước ngoặt',
    heroArcStage: 'Chặng 2 (Trả giá vì nóng vội): Huyền Cơ Tử chắn ba mũi độc châm phải rút khỏi tiền tuyến; Phong xin lỗi Kha Vân và bắt đầu tự quyết.',
    foreshadowing: 'Gieo hạt: Cuộc đấu lý trật tự vs nghĩa khí với Trịnh Nghiêm (thu hoạch ở Ch 22); Huyền Cơ Tử vắng mặt suốt Ch 14–19.',
    breathingScene: 'D13H05 (Chén trà nóng đấu lý Trịnh Nghiêm) & D13H10 (Ngọn đèn dầu bên giường bệnh Huyền Cơ Tử).'
  },
  14: {
    surfaceTime: 'Đầu tháng thứ 5 · Kỳ Võ Lâm Đại Hội Thăng Long',
    offscreenAntagonist: 'Hậu trường: Triều đình giấu tin nhà vua lâm bệnh; Cao Lệ lợi dụng khoảng trống quyền lực áp sát biên ải.',
    tonalPhase: 'mid_cost',
    tonalLabel: 'Giữa game (40%) · Đối đầu tư tưởng công khai',
    heroArcStage: 'Chặng 2 (Thử thách quyền lực): Từ chối biến chiến thắng lôi đài thành đặc quyền xóa sổ cũ; yêu cầu cơ chế giám sát minh bạch.',
    foreshadowing: 'Gieo hạt: Đoàn đưa tin biên giới kiệt sức ngã ngay cổng hội báo động 30 vạn quân (mở trực tiếp sang Ch 13).',
    breathingScene: 'D14H12 (Trò chuyện riêng với Kha Vân sau màn phá dây) & D14H20 (Nhận cờ ủy thác tạm thời).'
  },
  15: {
    surfaceTime: 'Tháng thứ 5 · 7 ngày báo động đỏ tại tuyến biên giới Bắc',
    offscreenAntagonist: 'Hậu trường: Cao Lệ tung tin giả 30 vạn quân để ép tuyến phòng thủ chia mỏng lực lượng và đánh úp đường lương.',
    tonalPhase: 'mid_cost',
    tonalLabel: 'Giữa game (40%) · Căng thẳng tột độ & sai lầm chết người',
    heroArcStage: 'Chặng 2 (Đỉnh điểm lung lay): Vì thiếu ngủ và áp lực, Phong phát lệnh tiến quá sớm khiến đường rút bị cắt — bước ngoặt bi kịch.',
    foreshadowing: 'Gieo hạt: Lá thư của Đạo Tĩnh còn chưa kịp mở trên tay Phong chứa sơ đồ cửa rút dự phòng (thu hoạch ở Ch 14).',
    breathingScene: 'D15H12 (Đêm trắng trước bản đồ bị Ngô Sách gạch đỏ) & D15H20 (Phát lệnh thu hồi trong tuyệt vọng).'
  },
  16: {
    surfaceTime: 'Ngay sau đêm lệnh sai · 4 ngày rút lui qua các cửa hậu tuyến',
    offscreenAntagonist: 'Hậu trường: Đội truy kích Cao Lệ bám sát đường cáng thương và nhắm thẳng vào bếp trại tị nạn để bẻ gãy sĩ khí.',
    tonalPhase: 'mid_cost',
    tonalLabel: 'Đỉnh điểm Bi kịch (Chuyển pha 40% → 30% cuối)',
    heroArcStage: 'Chặng 2 (Suy sụp tận đáy): Đối diện trực diện hậu quả lệnh sai, nghe lời trách móc của đồng đội và học cách ở lại với người còn sống thay vì bỏ trốn trong mặc cảm.',
    foreshadowing: 'Gieo hạt: Chiếc chìa kho lương bí mật Đạo Tĩnh gửi xuống là nền móng tái thiết ở Ch 15.',
    breathingScene: 'D16H13 (Ngồi bên bếp cháo trại tị nạn cùng Nguyệt Linh & Lôi Nam) & D16H20 (Ghi tên từng người đã ngã xuống).'
  },
  17: {
    surfaceTime: 'Tháng thứ 6 · 2 tuần tái thiết doanh trại & huấn luyện dân binh',
    offscreenAntagonist: 'Hậu trường: Huyết Sát Tôn Giả đích thân tới doanh trại Cao Lệ thúc giục tổng tiến công trước tiết thu phân.',
    tonalPhase: 'late_tragic',
    tonalLabel: 'Cuối game (30%) · Nghiêm túc, điềm tĩnh & vực dậy',
    heroArcStage: 'Chặng 3 (Định hình con người mới): Không còn nói lời hoa mỹ; Phong kiên nhẫn dạy tân binh giữ cặp, biết nhường quyền và biết nghỉ đúng ca.',
    foreshadowing: 'Gieo hạt: Thùng giống lúa giữ được ở Ch 15 trở thành biểu tượng cho hòa bình mà cả đội chiến đấu (Ch 20).',
    breathingScene: 'D17H11 (Bữa cơm tối cùng tân binh) & D17H20 (Ca gác đêm yên bình đầu tiên).'
  },
  18: {
    surfaceTime: 'Tháng 9 · Tuần 1–2 · Rừng đá Lạng Sơn & Hẻm Núi Đỏ',
    offscreenAntagonist: 'Hậu trường: Cao Lệ dựng kho lương giả bằng rơm dầu để vây điểm diệt viện; Huyết Sát dựng 3 Huyết Đàn tiền phương.',
    tonalPhase: 'late_tragic',
    tonalLabel: 'Cuối game (30%) · Khốc liệt & Phá giới trưởng thành',
    heroArcStage: 'Chặng 3 (Khiêm nhường của người chỉ huy): Thừa nhận thua về mưu kế trước Cao Lệ; Nguyệt Linh tự phá lời thề môn phái cứu cả đội.',
    foreshadowing: 'Gieo hạt: Bản đồ 3 Huyết Đàn tiền phương (thu hoạch Ch 19); hai lọn tóc điểm bạc của Nguyệt Linh.',
    breathingScene: 'D18H05 (Bóng ma trong lời thề cổ) & D18H10 (Cái giá của sự lựa chọn sau khi thoát khỏi Hẻm Núi Đỏ).'
  },
  19: {
    surfaceTime: 'Tháng thứ 6 · Chiến dịch đánh tiêu hao đường lương địch',
    offscreenAntagonist: 'Hậu trường: Địch đổi giờ vận lương liên tục và cài gián điệp lần theo đội đánh chiêng nghi binh.',
    tonalPhase: 'late_tragic',
    tonalLabel: 'Cuối game (30%) · Chiến tranh du kích căng thẳng, kỷ luật sắt',
    heroArcStage: 'Chặng 3 (Kiên định): Đặt tính mạng đội trinh sát và người bỏ trại địch lên trên chiến công đẹp mắt.',
    foreshadowing: 'Gieo hạt: Hàng binh khai ra vị trí ba chốt khóa thủy lộ chuẩn bị cho chiến dịch Ch 21.',
    breathingScene: 'D19H13 (Đọc thư nhà trong ca nghỉ đêm) & D19H20 (Hội ý chia 3 mũi tiến công).'
  },
  20: {
    surfaceTime: 'Tháng 10 · Tuần 1–2 · Đèo Nam & Ba tiền đồn trước Chi Lăng',
    offscreenAntagonist: 'Hậu trường: Nội bộ Cao Lệ và Huyết Sát Tôn Giả rạn nứt dữ dội giữa kỷ luật quân đội và tà thuật.',
    tonalPhase: 'late_tragic',
    tonalLabel: 'Cuối game (30%) · Nén chặt trước giờ tổng phản công',
    heroArcStage: 'Chặng 3 (Chủ tướng độc lập): Huyền Cơ Tử chính thức trao trọn quyền chỉ huy; Phong đón viện quân Mộc An và phá sạch 3 tiền đồn.',
    foreshadowing: 'Thu hoạch lời hứa hậu phương của Mộc An (Ch 10); gieo hạt rạn nứt Cao Lệ – Huyết Sát cho cao trào kép Ch 22.',
    breathingScene: 'D20H05 (Huyền Cơ Tử trao quyền) & D20H16 (Khắc tên lên vỏ kiếm gỗ cùng Lôi Nam).'
  },
  21: {
    surfaceTime: 'Đầu tháng thứ 7 · 5 ngày hiệp đồng 3 mũi thủy – bộ – tin báo',
    offscreenAntagonist: 'Hậu trường: Cao Lệ tung tin giả cắt liên lạc giữa mũi thuyền Mai Tước và mũi xe Lôi Nam.',
    tonalPhase: 'late_tragic',
    tonalLabel: 'Cuối game (30%) · Bi tráng, tin tưởng tuyệt đối vào đồng đội',
    heroArcStage: 'Chặng 3 (Trưởng thành): Tin tưởng giao quyền độc lập cho Mai và Lôi, không ôm đồm gọi cả 3 tuyến về cứu mình.',
    foreshadowing: 'Thu hoạch Ch 19–20: Huyết Sát Tôn Giả bị đánh trọng thương tại trạm trung lộ; lối hẹp Chi Lăng khép chặt buộc Cao Lệ, Thiết Diện Quỷ và Trịnh Nghiêm dồn vào trận cuối Ch 22.',
    breathingScene: 'D21H12 (Trao lá thư gửi gia đình Lục Thư) & D21H20 (Đêm trước giờ công ải Chi Lăng).'
  },
  '21.5': {
    surfaceTime: 'Đêm trước trận Chi Lăng · Hành trình bí mật lên đỉnh Tản Viên',
    offscreenAntagonist: 'Hậu trường: Cao Lệ tự tin tuyệt đối vào Kim Cang Bất Hoại Thần Công trên đài trung quân Chi Lăng mà hoàn toàn không biết Trần Phong đã bí mật rời doanh đi Thỉnh Võ.',
    tonalPhase: 'late_tragic',
    tonalLabel: 'Chương Đặc Biệt · Thỉnh Võ Phá Thiên (Tích lực trước trận cuối)',
    heroArcStage: 'Chặng 3 (Lĩnh ngộ đỉnh cao): Vượt 3 ải cơ quan – võ tăng tại Động Bàn Nhược bằng tâm cảnh bảo vệ đồng đội chứ không vì hận thù, chính thức lĩnh hội Phá Quân Bàn Nhược Chưởng.',
    foreshadowing: 'Chuẩn bị lá bài tẩy Phá Quân Bàn Nhược Chưởng khắc chế Kim Cang Bất Hoại cho trận đơn đấu Cao Lệ tại D22H16.',
    breathingScene: 'D21BH04 (Vách đá thử tâm trước Thủ Tạng Cổ Sư) & D21BH09 (Dưỡng khí sau khi lĩnh ngộ tuyệt học).'
  },
  22: {
    surfaceTime: 'Đêm trăng tròn tháng 7 · Trận quyết chiến Ải Chi Lăng',
    offscreenAntagonist: 'Hậu trường: Sau khi Huyết Sát Tôn Giả tử trận ở Chương 17, Trịnh Nghiêm hoảng loạn định kích nổ kho thuốc súng Hắc Lôi dưới lòng ải Chi Lăng, còn Cao Lệ và Thiết Diện Quỷ quyết tử giữ đài trung quân.',
    tonalPhase: 'late_tragic',
    tonalLabel: 'Cuối game (30%) · Cao trào Bi tráng & Tổng thu hoạch',
    heroArcStage: 'Chặng 3 (Đỉnh cao): Chấp nhận cái giá phản phệ của Mật Ấn để phá cổng Chi Lăng, ngăn Trịnh Nghiêm đốt kho Hắc Lôi và đánh bại đại tướng Cao Lệ trên đài trung quân.',
    foreshadowing: 'Thu hoạch toàn bộ: Mật Ấn Ch 1, cung pháp Bách Bộ Ch 11, hiệp đồng 3 tuyến Ch 17 hội tụ trọn vẹn.',
    breathingScene: 'D22H13 (Hội quân nối tuyến cùng Mai Tước & Bách Bộ) & D22H20 (Sáng sớm sau trận đánh trên thành ải).'
  },
  23: {
    surfaceTime: 'Tiết Thu Phân · Đỉnh Yên Tử & Cổng Thời Gian',
    offscreenAntagonist: 'Hậu trường: Tàn dư Vạn Lợi và phe bảo thủ triều đình vẫn đang theo dõi ai sẽ nắm binh quyền sau chiến tranh.',
    tonalPhase: 'late_tragic',
    tonalLabel: 'Cuối game (30%) · Lắng đọng & Lựa chọn định mệnh',
    heroArcStage: 'Chặng 3 (Tự do lựa chọn): Đối diện lựa chọn lớn nhất — bước qua cổng về với mẹ ở hiện đại, hay ở lại cùng những người đã kề vai sinh tử.',
    foreshadowing: 'Thu hoạch: Lịch thiên văn Ngô Sách (Ch 11) và lời dặn của Huyền Cơ Tử (Ch 1 & Ch 8) mở ra cánh cổng đúng hẹn.',
    breathingScene: 'D23H12 (Chén trà cuối cùng cùng cả nhóm) & D23H18 (Khoảnh khắc đứng trước cổng ánh sáng).'
  },
  24: {
    surfaceTime: 'Mùa xuân năm sau · Thái bình Đại Việt / Trở về hiện đại',
    offscreenAntagonist: 'Hậu trường: Các món nợ công, hồ sơ Vạn Lợi và lời hứa với gia đình Lục Thư được khép lại công khai.',
    tonalPhase: 'late_tragic',
    tonalLabel: 'Hậu truyện · Dư âm sâu lắng & Khép trọn vòng cung',
    heroArcStage: 'Hoàn thành vòng cung: Dù ở lại hay trở về, Trần Phong đã thực sự trở thành người biết sống có trách nhiệm và bảo vệ kẻ yếu.',
    foreshadowing: 'Khép trọn mọi hạt giống từ Ch 1 (quán Rồng Lửa, Bé Na, chiếc bật lửa cũ, Mật Ấn đã lắng dịu).',
    breathingScene: '18 cảnh hậu truyện lắng đọng, chỉ giữ 2 trận bảo vệ thóc giống (D24H02) và khảo hạch truyền thừa (D24H14).'
  }
});

/**
 * Tiêu chí 13 (Gắn kết Cốt truyện – Gameplay):
 * Returns a narrative-driven combat modifier for story battles so character injuries,
 * emotional shocks, broken plans, or martial breakthroughs directly affect the fight.
 */
export function storyStatusFor(quest) {
  if (!quest || quest.canon !== 'dai-viet' || !quest.encounter) return null;
  const ch = Number(quest.chapter);
  const ep = Number(quest.episode);

  if (ch === 1 && ep === 6) {
    return {
      id: 'fall_bruise',
      label: 'Chấn thương sau cú rơi',
      desc: 'Sườn Trần Phong còn đau sau cú ngã xuyên không (-10% HP đầu trận), nhưng phản xạ MMA tăng +12% Né tránh.',
      heroStartHpRatio: 0.9,
      heroDodgeBonus: 0.12
    };
  }
  if (ch === 3 && ep === 5) {
    return {
      id: 'rhythm_off',
      label: 'Nhịp đội chưa khớp',
      desc: 'Ép nhịp tập quá nhanh khiến đội hình hơi lệch (-6% tốc độ đánh), nhắc người chơi điều chỉnh chiến thuật.',
      teamSpdMult: 0.94
    };
  }
  if (ch === 5 && ep === 10) {
    return {
      id: 'warehouse_trap',
      label: 'Phục kích cửa kho',
      desc: 'Bị khóa lối thoát bất ngờ nhưng Mai Tước dẫn đường rút: toàn đội nhận +10% Né tránh & +15% Nộ khởi đầu.',
      teamDodgeBonus: 0.1,
      teamStartEnergy: 0.15
    };
  }
  if (ch === 7 && ep === 5) {
    return {
      id: 'lei_sparring',
      label: 'Thử kiếm giữ lực',
      desc: 'Lôi Nam dùng sống kiếm thử nhân phẩm khi vai chưa lành: cả hai bên nhận Khiên 12% HP đầu trận.',
      teamShieldPct: 0.12,
      enemyShieldPct: 0.12
    };
  }
  if (ch === 10 && ep === 9) {
    return {
      id: 'no_fog_improv',
      label: 'Sương không xuống · Ứng biến',
      desc: 'Kế hoạch cũ vỡ nên địch áp sát nhanh (+8% tốc đánh địch), nhưng cả đội đổi nhịp kịp thời (+18% Nộ khởi đầu).',
      enemySpdMult: 1.08,
      teamStartEnergy: 0.18
    };
  }
  if (ch === 14) {
    return {
      id: 'dai_hoi_duel',
      label: 'Lôi Đài Công Chính',
      desc: 'Trước ánh mắt toàn thể Ngũ Viện tại Đại Hội Võ Lâm, sĩ khí dâng cao giúp toàn đội +10% Công & +10% Nộ khởi đầu.',
      teamAtkMult: 1.1,
      teamStartEnergy: 0.1
    };
  }
  if (ch === 15 || ch === 16) {
    return {
      id: 'command_burden',
      label: 'Áp lực chỉ huy & Bảo vệ cáng thương',
      desc: 'Thiếu ngủ và hậu quả lệnh sai khiến đội khởi đầu 88% HP, nhưng quyết tâm giữ người giúp +15% Phòng thủ toàn đội.',
      teamStartHpRatio: 0.88,
      teamDefMult: 1.15
    };
  }
  if (ch === 17) {
    return {
      id: 'united_resolve',
      label: 'Chính Khí Đồng Lòng',
      desc: 'Sau khi tái thiết Thiết Giáp Quân và lập kỷ luật mới, toàn đội nhận +10% Công và +12% Nộ khởi đầu.',
      teamAtkMult: 1.1,
      teamStartEnergy: 0.12
    };
  }
  if (ch === 18) {
    return {
      id: 'red_canyon_ambush',
      label: 'Phục Kích Hẻm Núi Đỏ · Gió Bạc Phá Vây',
      desc: 'Khói lửa phục kích khiến địch tăng +8% tốc đánh, nhưng Nguyệt Linh phá giới mở gió bạc giúp toàn đội +12% Né tránh & +15% Nộ khởi đầu.',
      enemySpdMult: 1.08,
      teamDodgeBonus: 0.12,
      teamStartEnergy: 0.15
    };
  }
  if (ch === 21) {
    return {
      id: 'three_prong_assault',
      label: 'Hiệp Đồng Ba Mũi Tổng Phản Công',
      desc: 'Ba cánh quân Thủy – Bộ – Trung Lộ đồng loạt khai hỏa: toàn đội +12% Công & +15% Nộ khởi đầu.',
      teamAtkMult: 1.12,
      teamStartEnergy: 0.15
    };
  }
  if (ch === 21.5) {
    return {
      id: 'thinh_vo_trial',
      label: 'Khảo Nghiệm Động Bàn Nhược',
      desc: 'Cổ tự ép nhịp nhưng Trần Phong lĩnh hội kình lực Phá Quân: +15% Công cho Trần Phong & +12% Phòng thủ toàn đội.',
      heroAtkMult: 1.15,
      teamDefMult: 1.12
    };
  }
  if (ch === 22 && ep >= 16) {
    return {
      id: 'mat_an_recoil',
      label: 'Cộng Hưởng Mật Ấn · Phản Phệ',
      desc: 'Luật Thế Giới: Mật Ấn bộc phát tăng +18% Công cho Trần Phong nhưng gây phản phệ (-10% HP đầu trận).',
      heroAtkMult: 1.18,
      heroStartHpRatio: 0.9,
      teamShieldPct: 0.1
    };
  }
  if (ch === 23) {
    return {
      id: 'blood_moon_resonance',
      label: 'Dư Chấn Đêm Huyết Nguyệt',
      desc: 'Linh khí đỉnh Yên Tử giao thoa trước giờ mở cổng: toàn đội nhận +20% Nộ khởi đầu & Khiên 12% HP.',
      teamStartEnergy: 0.2,
      teamShieldPct: 0.12
    };
  }
  if (ch === 24) {
    return {
      id: 'peace_legacy',
      label: 'Truyền Thừa Thái Bình',
      desc: 'Tâm cảnh viên mãn sau ngày bình yên: toàn đội nhận +12% Công & +12% Phòng thủ.',
      teamAtkMult: 1.12,
      teamDefMult: 1.12
    };
  }
  return null;
}

export function applyStoryStatusToBattle(battle, quest, decision = null) {
  const base = storyStatusFor(quest);
  const tactic =
    decision === 'tactic_flank'
      ? { id: 'tactic_flank', label: 'Chiến thuật Bọc Hậu', teamStartEnergy: 0.12, teamDodgeBonus: 0.06 }
      : decision === 'tactic_guard'
        ? { id: 'tactic_guard', label: 'Chiến thuật Thủ Vững', teamShieldPct: 0.1, teamDefMult: 1.08 }
        : decision === 'continue' && quest?.encounter
          ? { id: 'tactic_charge', label: 'Chiến thuật Xung Phong', teamAtkMult: 1.08 }
          : null;
  if (!base && !tactic) return null;
  if (!battle) return base ?? tactic;
  const st = base && tactic
    ? {
        ...base,
        teamAtkMult: (base.teamAtkMult ?? 1) * (tactic.teamAtkMult ?? 1),
        teamDefMult: (base.teamDefMult ?? 1) * (tactic.teamDefMult ?? 1),
        teamDodgeBonus: (base.teamDodgeBonus ?? 0) + (tactic.teamDodgeBonus ?? 0),
        teamStartEnergy: (base.teamStartEnergy ?? 0) + (tactic.teamStartEnergy ?? 0),
        teamShieldPct: (base.teamShieldPct ?? 0) + (tactic.teamShieldPct ?? 0)
      }
    : (base ?? tactic);
  for (const u of battle.units) {
    if (u.team === 'home') {
      if (st.teamAtkMult) {
        u.stats.physicalAtk *= st.teamAtkMult;
        u.stats.magicalAtk *= st.teamAtkMult;
      }
      if (st.teamDefMult) {
        u.stats.physicalDef = Math.round((u.stats.physicalDef ?? 30) * st.teamDefMult);
        u.stats.magicalDef = Math.round((u.stats.magicalDef ?? 30) * st.teamDefMult);
      }
      if (st.teamSpdMult) u.stats.attackSpeed = (u.stats.attackSpeed ?? 1) * st.teamSpdMult;
      if (st.teamDodgeBonus) u.stats.dodgeRate = Math.min(0.65, (u.stats.dodgeRate ?? 0) + st.teamDodgeBonus);
      if (st.teamStartEnergy) u.stats.energy = Math.min(u.stats.maxEnergy ?? 100, (u.stats.energy ?? 0) + (u.stats.maxEnergy ?? 100) * st.teamStartEnergy);
      if (st.teamStartHpRatio) u.stats.hp = Math.max(1, Math.round(u.stats.maxHp * st.teamStartHpRatio));
      if (u.id === 'hero') {
        if (st.heroAtkMult) {
          u.stats.physicalAtk *= st.heroAtkMult;
          u.stats.magicalAtk *= st.heroAtkMult;
        }
        if (st.heroDodgeBonus) u.stats.dodgeRate = Math.min(0.65, (u.stats.dodgeRate ?? 0) + st.heroDodgeBonus);
        if (st.heroStartHpRatio) u.stats.hp = Math.max(1, Math.round(u.stats.maxHp * st.heroStartHpRatio));
      }
      if (st.teamShieldPct && u.alive) {
        battle.statuses.apply(u, {
          type: 'shield',
          amount: Math.round(u.stats.maxHp * st.teamShieldPct),
          duration: 10,
          sourceId: u.id
        });
      }
    } else if (u.team === 'enemy') {
      if (st.enemySpdMult) u.stats.attackSpeed = (u.stats.attackSpeed ?? 1) * st.enemySpdMult;
      if (st.enemyShieldPct && u.alive) {
        battle.statuses.apply(u, {
          type: 'shield',
          amount: Math.round(u.stats.maxHp * st.enemyShieldPct),
          duration: 10,
          sourceId: u.id
        });
      }
    }
  }
  return st;
}
