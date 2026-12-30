import { deepFreeze } from './DataUtils.js';
import { STORY_BRANCH_CHOICES } from './StoryChoicesData.js';

/**
 * Chương Đặc Biệt 21B: «Thỉnh Võ Phá Thiên» (10 hồi)
 * Chèn trực tiếp giữa D21H20 và D22H01:
 * - Trần Phong nhận tin mật Cao Lệ đã luyện thành «Kim Cang Bất Hoại Thần Công» (phòng thủ bất nhập).
 * - Bí mật lên Đỉnh Tản Viên (Động Bàn Nhược Cổ Tự) Thỉnh Võ, vượt 3 ải chông gai & rèn luyện.
 * - Lĩnh hội «Phá Quân Bàn Nhược Chưởng» (Tuyệt Thế thiên về CÔNG · Phá Khiên) trong tuyệt mật —
 *   Boss Cao Lệ hoàn toàn không hay biết trước giờ quyết chiến tại Chi Lăng!
 */
const CHAPTER_TITLE = 'Chương 21B · Thỉnh Võ Phá Thiên';
const CHAPTER_GOAL = 'Vượt ba ải Thỉnh Võ tại Động Bàn Nhược, bí mật lĩnh hội Phá Quân Bàn Nhược Chưởng để phá Kim Cang Bất Hoại của Cao Lệ.';
const CHAPTER_SUMMARY = 'Tin mật từ tiền tuyến báo về: Đại tướng Cao Lệ đã luyện thành Kim Cang Bất Hoại Thần Công đao thương bất nhập. Trần Phong âm thầm lên Đỉnh Tản Viên Thỉnh Võ, vượt chông gai lĩnh hội tuyệt học công phá mà Cao Lệ hoàn toàn không hề hay biết.';

const EPISODES = [
  {
    ep: 1,
    title: 'Tin mật về Kim Cang Bất Hoại',
    location: 'Doanh trại Thiết Giáp Quân · Lều chỉ huy',
    battle: false,
    lines: [
      ['Mai Tước', 'Phong! Tin khẩn từ mật thám nội gián vừa gửi về: ba mũi tiên phong của ta chém thẳng vào người Cao Lệ ở Chi Lăng mà lưỡi đao bật ngược lại hết!'],
      ['Huyền Cơ Tử', 'Không sai... Lão tướng ấy đã bí mật tu thành tuyệt học hộ thể thất truyền: «Kim Cang Bất Hoại Thần Công». Khi hắn vận toàn lực dựng Kim Cang Thuẫn, đao thương bất nhập, mọi đòn thường đều bị phản chấn!'],
      ['Lôi Nam', 'Khó trách hắn dám cố thủ ở đài trung quân Chi Lăng! Nếu cứ xông vào đánh trực diện, anh em Thiết Giáp Quân sẽ tổn thất nặng nề mất!'],
      ['Trần Phong', 'Nếu Kim Cang Thuẫn là bức tường không thể đập bằng sức thường, vậy ắt phải có một tuyệt học chuyên dùng để PHÁ KHIÊN. Tiền bối, trên giang hồ còn nơi nào giữ bí kíp khắc chế nó không?'],
      ['Huyền Cơ Tử', 'Chỉ có một nơi: Động Bàn Nhược Cổ Tự trên đỉnh Tản Viên — nơi cất giữ tàn quyển «Phá Quân Bàn Nhược Chưởng». Nhưng đường lên đầy cơ quan cổ tự và ba ải khảo nghiệm sinh tử...'],
      ['Trần Phong', 'Dù có bao nhiêu chông gai ta cũng đi! Phải giữ kín tuyệt đối chuyện ta đi Thỉnh Võ — tuyệt đối không để Cao Lệ biết ta đang tìm cách phá tuyệt kỹ của hắn!']
    ],
    objective: 'Nắm rõ điểm mạnh Kim Cang Bất Hoại của Cao Lệ và quyết định bí mật đi Thỉnh Võ.'
  },
  {
    ep: 2,
    title: 'Bí mật rời doanh lên đỉnh Tản Viên',
    location: 'Đường núi Tản Viên · Rừng sương mù',
    battle: false,
    lines: [
      ['Người kể', 'Đêm xuống, Trần Phong để Lôi Nam giữ cờ hiệu nghi binh tại đại doanh nhằm đánh lạc hướng mật thám Cao Lệ, còn mình cùng Mai Tước men theo đường mòn vách đá tiến lên đỉnh Tản Viên trong màn sương dày.'],
      ['Mai Tước', 'Đường dốc trơn trượt quá, vách đá dựng đứng thế này thảo nào hàng trăm năm nay chẳng mấy ai tìm thấy Động Bàn Nhược.'],
      ['Trần Phong', 'Nghe tiếng bánh răng gỗ chuyển động phía trước kìa! Cổ tự đã dựng cơ quan trận giữ sơn môn rồi. Cẩn thận, bước qua cổng đá là trận khởi động ngay!']
    ],
    objective: 'Vượt đường núi hiểm trở tiếp cận sơn môn Động Bàn Nhược Cổ Tự.'
  },
  {
    ep: 3,
    title: 'Ải 1 · Bát Quái Mộc Nhân Trận',
    location: 'Sơn môn Động Bàn Nhược Cổ Tự',
    battle: true,
    enemyId: 'tay_sai',
    lines: [
      ['Người kể', 'Cánh cổng đá vừa hé mở, hàng loạt Mộc Nhân Cơ Quan mắt phát ánh ngọc bích cùng Nỏ Liên Châu cổ đại đồng loạt xoay trục, khóa kín mọi đường tiến lùi!'],
      ['Mai Tước', 'Coi chừng trục gỗ dưới chân! Mỗi lần Mộc Nhân xoay vai là hàng nỏ hai bên vách đá đồng loạt bắn chéo góc đấy!'],
      ['Trần Phong', 'Ta thấy quy luật chuyển trục rồi — chúng xoay theo nhịp Bát Quái, cứ ba nhịp lại hở một góc ở phương Đông Nam!'],
      ['Lôi Nam', 'Vậy để ta chắn loạt tên ngang sườn, đệ lao thẳng vào góc Đông Nam đánh vỡ trục gỗ chính!'],
      ['Trần Phong', 'Đây chính là ải thứ nhất thử thân pháp và lực công phá! Muốn chạm tới bí kíp Phá Quân, trước hết phải phá tan Bát Quái Mộc Nhân Trận này!']
    ],
    objective: 'Đánh bại đội hình Mộc Nhân Cơ Quan & Nỏ Liên Châu giữ sơn môn.'
  },
  {
    ep: 4,
    title: 'Vách đá thử tâm trước cổ điện',
    location: 'Thềm đá Cổ Điện · Động Bàn Nhược',
    battle: false,
    lines: [
      ['Người kể', 'Khói bụi từ Mộc Nhân Trận vừa tan, một vị Cổ Sư áo nâu trầm tĩnh bước ra từ hang đá, ánh mắt sắc như kiếm nhìn thẳng vào Trần Phong.'],
      ['Huyền Cơ Tử', 'Đó là Thủ Tạng Cổ Sư — người giữ tàn quyển Phá Quân Bàn Nhược suốt bốn mươi năm.'],
      ['Trần Phong', '(Chắp tay cúi đầu) Vãn bối Trần Phong đến Thỉnh Võ. Cao Lệ dùng Kim Cang Bất Hoại giày xéo biên ải, vãn bối cầu xin lĩnh hội Phá Quân Bàn Nhược Chưởng để cứu đồng đội và bách tính.'],
      ['Người kể', 'Cổ Sư lặng lẽ gõ cây tích trượng xuống nền đá: "Kẻ học Phá Quân vì hận thù sẽ tự nổ kinh mạch mà chết. Muốn đọc bí kíp, trước tiên hãy chịu nổi ba mươi hiệp khảo lực dưới vách đá này!"']
    ],
    objective: 'Vượt qua thử thách tâm tính của Thủ Tạng Cổ Sư.'
  },
  {
    ep: 5,
    title: 'Ải 2 · Khảo lực Kiếm Ý Cổ Sư',
    location: 'Đài đá Động Bàn Nhược',
    battle: true,
    enemyId: 'tay_sai',
    lines: [
      ['Người kể', 'Bốn vị Hộ Tự Võ Tăng đồng loạt vận nội kình, dựng thế trận công thủ kín kẽ ép Trần Phong phải vận dụng toàn bộ võ học đã tích lũy từ đầu hành trình.'],
      ['Huyền Cơ Tử', '(Đứng khoanh tay ngoài thềm đá, khẽ nhắc) Đừng ham đánh dàn trải. Thế trận tứ phương của cổ tự chuyên hóa giải đòn rộng — chỉ có mũi nhọn xuyên tâm mới bẻ gãy được liên kết!'],
      ['Mai Tước', 'Ta sẽ đánh nghi binh giữ cánh trái cho huynh dồn lực! Cứ nhằm thẳng vào võ tăng đứng giữa trận nhãn mà đột phá!'],
      ['Lôi Nam', 'Cánh phải có kiếm của ta khóa rồi, cứ đánh thẳng trung tâm đi đệ!'],
      ['Trần Phong', 'Không lùi một bước! Tập trung kình lực vào một điểm — phá vỡ trận thế của họ!']
    ],
    objective: 'Vượt qua trận khảo lực của Hộ Tự Võ Tăng.'
  },
  {
    ep: 6,
    title: 'Đêm tĩnh tâm giải nghĩa tàn quyển',
    location: 'Tàng Kinh Động · Đỉnh Tản Viên',
    battle: false,
    lines: [
      ['Người kể', 'Cổ Sư mở hộp gỗ trầm, trao cho Trần Phong tàn quyển «Phá Quân Bàn Nhược Chưởng». Dưới ánh đèn dầu leo lét suốt đêm thâu, Trần Phong ngồi khoanh chân điều tức, mồ hôi ướt đẫm lưng áo.'],
      ['Trần Phong', 'Ta hiểu rồi! Kim Cang Bất Hoại lấy tĩnh chế động, dàn trải hộ thể khắp toàn thân. Muốn phá nó, không được tán lực mà phải dồn toàn bộ chân khí thành một mũi nhọn rực lửa — "Dĩ Điểm Phá Diện", đánh thẳng vào mắt trận của lớp khiên!'],
      ['Mai Tước', 'Tay huynh đang tỏa ra luồng kình khí đỏ vàng kìa! Cẩn thận kẻo phản phệ nội thương đấy!'],
      ['Trần Phong', 'Chỉ còn một bước nữa thôi. Ngày mai, ta sẽ bước vào ải cuối cùng — đối mặt Tượng Đồng Kim Cang!']
    ],
    objective: 'Lĩnh ngộ yếu quyết «Dĩ Điểm Phá Diện» của Phá Quân Bàn Nhược Chưởng.'
  },
  {
    ep: 7,
    title: 'Ải 3 · Huyễn Ảnh Kim Cang',
    location: 'Mật Thất Tượng Đồng · Động Bàn Nhược',
    battle: true,
    boss: true,
    enemyId: 'mech_automaton',
    lines: [
      ['Người kể', 'Trong mật thất sâu nhất, pho Tượng Đồng Kim Cang cao trượng bỗng sáng rực ánh vàng, dựng lên lớp hộ thể Kim Cang dày đặc y hệt tuyệt kỹ của Cao Lệ!'],
      ['Mai Tước', 'Khí áp nặng quá! Chỉ đứng cách ba trượng mà chân khí đã bị ép dội ngược lại — đây đúng là mô phỏng Kim Cang Bất Hoại trong truyền thuyết!'],
      ['Trần Phong', '(Hít sâu một hơi, thu toàn bộ chân khí vào lòng bàn tay phải đang rực lên sắc đỏ-vàng) Dĩ Điểm Phá Diện... mọi lớp hộ thể đều có một mắt trận chịu lực!'],
      ['Huyền Cơ Tử', 'Đúng rồi! Đừng tán lực ra cả cánh tay — ép trọn một luồng vào đúng khe vai của pho tượng!'],
      ['Trần Phong', 'Chính là lớp khiên bất hoại này! Hôm nay ta không phá được ngươi, thì đừng hòng đối mặt Cao Lệ ở Chi Lăng!']
    ],
    objective: 'Đánh vỡ lớp hộ thể giả lập của Huyễn Ảnh Kim Cang.'
  },
  {
    ep: 8,
    title: 'Lĩnh hội Phá Quân Bàn Nhược Chưởng',
    location: 'Mật Thất Tượng Đồng · Động Bàn Nhược',
    battle: false,
    flags: { SUPREME_ART_PHA_QUAN: true, SUPREME_ART_KIM_CANG: true },
    lines: [
      ['Người kể', 'RẦM! Một luồng Long Lực Bàn Nhược đỏ rực xen lẫn kim quang từ lòng bàn tay Trần Phong bùng nổ, xoáy thẳng vào tâm lớp hộ thể Kim Cang. Tiếng rạn nứt vang lên chói tai — cả tấm khiên đồng vỡ tan thành hàng trăm mảnh sáng!'],
      ['Trần Phong', '(Thở dốc, nắm chặt tay nhìn luồng kình khí vừa thu lại) Ta làm được rồi... «Phá Quân Bàn Nhược Chưởng» đã hoàn toàn dung hợp với chân khí của ta!'],
      ['Người kể', 'Thủ Tạng Cổ Sư mỉm cười gật đầu: "Mười năm mới có một người đánh vỡ được Tượng Đồng Kim Cang. Hãy mang tuyệt học này xuống núi, chấm dứt binh đao đi."']
    ],
    objective: 'Chính thức lĩnh hội Tuyệt Thế Võ Công «Phá Quân Bàn Nhược Chưởng» (Thiên về CÔNG · Phá Khiên).'
  },
  {
    ep: 9,
    title: 'Lời thề giữ kín át chủ bài',
    location: 'Sườn núi Tản Viên · Bình minh',
    battle: false,
    lines: [
      ['Mai Tước', 'Tin tốt hơn nữa: ta vừa kiểm tra lại tuyến mật thám quanh Chi Lăng — Cao Lệ hoàn toàn không hề hay biết huynh đã rời doanh lên Tản Viên Thỉnh Võ!'],
      ['Trần Phong', 'Tốt lắm! Hắn chắc chắn vẫn đinh ninh lớp Kim Cang Bất Hoại của mình là bất khả chiến bại. Cứ để hắn giữ nguyên sự tự tin đó cho tới khoảnh khắc đối mặt ta trên đài Chi Lăng!'],
      ['Mai Tước', 'Khi hắn dựng đại khiên thách thức mà bị huynh đập vỡ tan trước mặt toàn quân, sĩ khí địch sẽ sụp đổ ngay lập tức!']
    ],
    objective: 'Giữ tuyệt mật tuyệt kỹ Phá Quân Bàn Nhược trước giờ đại chiến.'
  },
  {
    ep: 10,
    title: 'Trở về Chi Lăng · Giờ quyết chiến đã điểm',
    location: 'Đại doanh Thiết Giáp Quân · Cửa ngõ Chi Lăng',
    battle: false,
    lines: [
      ['Lôi Nam', 'Phong về rồi! Nhìn ánh mắt đệ là biết chuyến Thỉnh Võ đã thành công mỹ mãn!'],
      ['Huyền Cơ Tử', 'Ba mũi công thành đã vào vị trí. Cao Lệ, Huyết Sát và Trịnh Nghiêm đều đang co cụm bên trong thung lũng Chi Lăng.'],
      ['Mai Tước', 'Nhìn thế đứng mới của huynh là biết bí kíp Tản Viên đã nhập tâm rồi. Lần này Cao Lệ hết đường dùng Kim Cang Thuẫn đè người nữa.'],
      ['Trần Phong', 'Toàn quân sẵn sàng! Hôm nay chúng ta tiến vào Chi Lăng — và món quà bất ngờ lớn nhất ta dành riêng cho Cao Lệ!'],
      ['Người kể', 'Tiếng tù và xuất kích vang rền sườn đồi, đoàn quân Thiết Giáp rầm rập tiến thẳng xuống cửa ải Chi Lăng.']
    ],
    objective: 'Hoàn thành hành trình Thỉnh Võ, bước vào Chương 22 · Đại Chiến Chi Lăng.'
  }
];

export const THINH_VO_QUESTS = deepFreeze(
  EPISODES.map((e, i) => ({
    id: `D21BH${String(e.ep).padStart(2, '0')}`,
    canon: 'dai-viet',
    chapter: 21.5,
    chapterBadge: '21B',
    episode: e.ep,
    chapterTitle: CHAPTER_TITLE,
    chapterGoal: CHAPTER_GOAL,
    chapterSummary: CHAPTER_SUMMARY,
    act: 4,
    title: e.title,
    location: e.location,
    level: 21,
    xp: e.battle ? 420 : 210,
    silver: e.battle ? 160 : 80,
    kind: e.battle ? 'battle' : 'story',
    boss: Boolean(e.boss),
    ...(e.battle ? { encounter: `dai_viet_21b_${e.ep}`, enemyId: e.enemyId ?? 'tay_sai' } : {}),
    ...(e.flags ? { flags: e.flags } : {}),
    objectiveText: e.objective,
    previous: i === 0
      ? 'Thiết Giáp Quân vừa đánh tan ba tiền đồn và đẩy địch lui về thung lũng Chi Lăng.'
      : EPISODES[i - 1].lines[0][1],
    lines: e.lines,
    fullLines: e.lines,
    scene: 'yen_tu',
    choices: STORY_BRANCH_CHOICES[`D21BH${String(e.ep).padStart(2, '0')}`] ? STORY_BRANCH_CHOICES[`D21BH${String(e.ep).padStart(2, '0')}`].map((c) => ({ ...c })) : [{ id: 'continue', text: e.battle ? 'Thực hiện nhiệm vụ trận.' : 'Tiếp tục câu chuyện.', karma: 0 }],
    spotlights: []
  }))
);
