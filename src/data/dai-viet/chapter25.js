import { deepFreeze } from '../DataUtils.js';

/**
 * Chương 25 · Quần Hùng Tái Khởi (10 hồi)
 * Đợt 3 (v9.9.6): Mở rộng mật độ 5-6 câu/hồi, bổ sung xung đột hậu chiến thực tế
 * (tranh chấp môn hộ, định kiến dân thường) và 2 lựa chọn rẽ nhánh có sức nặng.
 */
const CHAPTER_NUMBER = 25;
const CHAPTER_TITLE = 'Quần Hùng Tái Khởi';
const CHAPTER_GOAL = 'Cùng sáu mươi mốt đồng hành tái thiết Ngũ Đại Võ Viện, tháo gỡ mâu thuẫn môn hộ hậu chiến và dựng nền hòa bình bền vững cho Đại Việt.';
const CHAPTER_SUMMARY = 'Sau chiến thắng Chi Lăng, Trần Phong cùng sáu mươi mốt đồng hành đối mặt thử thách khó hơn cả chiến trường: hóa giải định kiến giữa năm võ viện, mở mạng lưới y quán – đường thư dân sinh và giữ trọn lời hứa với những người đã nằm xuống.';

const EPISODES = [
  {
    ep: 1,
    title: 'Hồi chuông tái thiết Ngũ Đại Võ Viện',
    location: 'Sân lớn Ngũ Đại Võ Viện · Ngày khai sơn mới',
    battle: false,
    lines: [
      ['Người kể', 'Một tháng sau ngày tan trận, tiếng đại hồng chung của Lôi Chấn Thiền Sư lại ngân vang trên sân lớn Ngũ Đại Võ Viện. Không còn khói lửa báo giặc, nhưng giữa những hàng cột gỗ vừa dựng tạm vẫn còn vài vết cháy đen chưa kịp bào sạch.'],
      ['Lôi Chấn Thiền Sư', 'Hôm nay năm cổng viện cùng mở. Không phân biệt xuất thân, kẻ có tâm hộ quốc và giữ chữ tín đều có thể bước vào học đạo.'],
      ['Kha Vân', '(Hạ giọng nói nhỏ bên tai Phong) Mấy vị trưởng lão cũ của Hoa Lư và Tản Viên vẫn đang xì xào chuyện mở cửa cho con nhà dân thường đấy. Họ sợ mất nề nếp cũ.'],
      ['Trần Phong', 'Nhìn sân viện lại đông người luyện quyền từ sáng sớm thế này, năm vị Chưởng môn nơi chín suối chắc cũng yên lòng phần nào. Còn chuyện trưởng lão — để chiều nay ta ngồi uống trà nói thẳng với các cụ.'],
      ['Lôi Nam', '(Vỗ vai Phong cười trầm) Đánh Cao Lệ xong giờ tới màn đấu võ mồm với mấy ông già khó tính. Cố lên đệ.']
    ],
    objective: 'Dự lễ khai sơn tái thiết Ngũ Đại Võ Viện và lắng nghe tâm tư các viện.'
  },
  {
    ep: 2,
    title: 'Trường kiếm mới trên sân Trúc Lâm',
    location: 'Viện Trúc Lâm · Hiến đường võ học',
    battle: false,
    lines: [
      ['Người kể', 'Tại viện Trúc Lâm, Huyền Đạo Trưởng, Nguyệt Cầm Chưởng Môn và Bất Khắc Kiếm Khách đang cùng Lam Nhi sắp xếp lại giáo trình kiếm đạo. Trên bàn gỗ lim là hai bản thảo tranh luận suốt từ sáng: một bản chủ trương dạy rộng rãi bộ pháp tự vệ cho dân biên giới, bản kia muốn giữ khảo hạch gắt như lệ cũ.'],
      ['Huyền Đạo Trưởng', 'Xưa nay người học kiếm hay hỏi chiêu nào sắc nhất. Sau trận biên ải vừa rồi, câu hỏi đầu tiên ở Trúc Lâm phải là: đứng ở đâu để không bỏ lại người đi cùng.'],
      ['Nguyệt Cầm Chưởng Môn', 'Còn chuyện mở rộng hay siết chặt đầu vào, hai bên đều có lý. Mở quá rộng sợ kẻ gian trà trộn như Hắc Ảnh Minh năm xưa; đóng quá chặt thì dân vùng biên lại tay không trước giặc.'],
      ['Lam Nhi Học Kiếm', 'Ta đã chép sẵn ba chục bản sổ tập bộ pháp căn bản không sai một nhịp rồi. Trần Phong xem thử nên theo hướng nào thì hợp lý nhất?'],
      ['Trần Phong', '(Lật từng trang sổ tập, ngón tay dừng lại ở hình vẽ thế thủ chặn đòn) Kiếm pháp cao sâu có thể giữ lại cho đệ tử chính thức, nhưng thế đỡ đòn và cách thoát thân thì nên dạy cho bất kỳ ai cần tự vệ.']
    ],
    choices: [
      { id: 'ch25_open_sects', text: 'Mở rộng lớp căn bản cho dân thường và thương nhân vùng biên học tự vệ.', karma: 2 },
      { id: 'ch25_strict_sects', text: 'Giữ khảo hạch nhân phẩm chặt chẽ trước khi trao quyền vào sân luyện.', karma: 1 }
    ],
    objective: 'Chốt quy chế đào tạo mới tại viện Trúc Lâm.'
  },
  {
    ep: 3,
    title: 'Lò rèn dân sinh và cánh đồng Tây Bắc',
    location: 'Xưởng rèn Thợ Bảy · Cầu gỗ Tây Bắc',
    battle: false,
    lines: [
      ['Người kể', 'Lò rèn Thợ Bảy hôm nay không còn đỏ lửa rèn giáo mác. Thợ Bảy, Thiết Yến và Phúc Đồng Thiết Chưởng đang đóng thùng lô lưỡi cày thép và đinh cầu gửi ngược lên Tây Bắc cho Chú Tễu Giữ Cầu cùng Bàu Rách Gõ Mõ mở lại tuyến đường núi.'],
      ['Thợ Bảy', '(Lau mồ hôi trên trán, gõ thử mũi búa lên lưỡi cày) Đánh đao kiếm cả năm trời mỏi tay rồi. Rèn lại đồ làm ruộng nghe tiếng búa mới thấy nhẹ ngực.'],
      ['Phúc Đồng Thiết Chưởng', 'Mười bộ đinh cầu này ta tự tay thử chưởng rồi — xe lúa chở nặng gấp đôi chạy qua cũng không nhúc nhích.'],
      ['Chú Tễu Giữ Cầu', 'Khéo tay thật đấy xưởng Thợ Bảy. Từ nay bà con Tây Bắc không còn cảnh mưa lớn là đứt đường qua suối nữa.'],
      ['Trần Phong', '(Ghé vai nhấc một thùng đinh lên xe bò) Chú Tễu nhớ thay luôn hai thanh nẹp mục ở cầu gỗ đầu dốc nhé — hôm đầu cháu mới lạc tới đây suýt tắm suối ở đúng nhịp đó.']
    ],
    objective: 'Bàn giao nông cụ và vật liệu dựng cầu cho tuyến Tây Bắc.'
  },
  {
    ep: 4,
    title: 'Mười hai trạm thuốc nối liền non sông',
    location: 'Y quán Thất Sơn · Tuyến Thăng Long – Hải Vân',
    battle: false,
    lines: [
      ['Người kể', 'Trong sân y quán Thất Sơn mới lợp ngói, Thiên Hương Thánh Nữ cùng Tịnh Không Sư Thái, Tố Tâm Liên Sứ, Bạch Liên Châm Sư, Trúc Yên và Sen Non trải tấm bản đồ mười hai trạm thuốc nối từ biên ải phía Bắc tới tận đèo Hải Vân.'],
      ['Thiên Hương Thánh Nữ', 'Mỗi trạm đều có sổ tên thuốc niêm yết rõ ràng, lịch đổi ca nghỉ cho y sư và nguồn dược liệu sạch do Luyện Đan Đồng Tử cùng Lý Độc Thủ kiểm định trước khi xuất kho.'],
      ['Tố Tâm Liên Sứ', 'Chỉ còn một việc khó: vài phường buôn thuốc cũ ở kinh thành đang gom sạch hoàng liên với cam thảo để đẩy giá lên gấp ba.'],
      ['Sen Non Gánh Thuốc', 'Không lo đâu sư tỷ. Bà con mấy bản vùng cao nghe tin y quán mở lại đã tự gánh thảo dược xuống bán đúng giá gốc — không còn cảnh người nghèo đi ba ngày đường vẫn trắng tay nữa.'],
      ['Trần Phong', 'Muốn chặn đám đầu cơ thì cứ để Mai Tước công khai giá thu mua ngay đầu bến. Chừng nào mười hai trạm này còn sáng đèn, dân mới thực sự tin thời bình đã tới.']
    ],
    objective: 'Khánh thành mạng lưới mười hai trạm y quán dân sinh.'
  },
  {
    ep: 5,
    title: 'Tuyến thuyền Vân Đồn và đường thư không đứt nhịp',
    location: 'Bến Chương Dương · Trạm thư Thăng Long',
    battle: false,
    lines: [
      ['Người kể', 'Gió sớm thổi mát rượi mặt sông Chương Dương. Mai Tước cùng Thiên Âm Thánh Sứ, A Lụa và Bảy Cò Giữ Bến vừa kiểm xong mớ giấy thông hành cho đoàn thuyền chở gạo sạch đầu tiên; trên bờ, Yên Vũ Thiên Cơ, Đường Thập Nhị, Tiểu Sáo và Tín Còi nối xong trạm thư liên tỉnh.'],
      ['Mai Tước', '(Chỉ lên tấm bảng gỗ treo ngay đầu cầu bến) Không còn độc quyền Vạn Lợi, không còn sổ sách mập mờ. Chuyến thuyền nào cập bến đều ghi rõ giá thóc và thuế bến ngay tại đây — ai thu sai một đồng, dân cứ gõ trống báo thẳng về trạm.'],
      ['Bảy Cò Giữ Bến', 'Mấy tay lái buôn quen thói ép giá sáng nay mặt xám ngoét, bỏ đi không dám ho he nửa lời.'],
      ['Yên Vũ Thiên Cơ', 'Đường thư Đường Môn nay chạy xuyên cả sương dày — tin hàng hóa hay tin bình an từ Vân Đồn về Thăng Long chỉ mất nửa ngày.'],
      ['Trần Phong', '(Nhìn đoàn thuyền từ từ rời bến, khẽ gật đầu với Mai Tước) Sư phụ Vân Khách mà thấy bến sông hôm nay, chắc cụ chẳng còn mắng nàng liều lĩnh nữa đâu.']
    ],
    objective: 'Mở tuyến giao thương minh bạch và trạm thư liên tỉnh.'
  },
  {
    ep: 6,
    title: 'Buổi diễn tập hữu nghị trên sân Hoa Lư',
    location: 'Sân lớn viện Hoa Lư · Đài tỉ thí hữu nghị',
    battle: true,
    boss: true,
    enemyId: 'tay_sai',
    lines: [
      ['Người kể', 'Giữa sân gạch viện Hoa Lư, hơn trăm tân đệ tử năm viện đứng vòng quanh đài gỗ. Đại Lực Kim Cang, Sơn Lâm Hộ Viện, Thiết Đầu Công và Quy Tức Lão Nhân bước lên mời Trần Phong mở màn buổi thực chiến đầu khóa — cũng là cách dập tắt lời bàn tán của vài người mới còn nghi ngờ thực lực của vị chỉ huy trẻ.'],
      ['Đại Lực Kim Cang', 'Lên đài đi Trần Phong. Mấy đứa nhỏ nghe kể trận Chi Lăng nhiều rồi, hôm nay cho tụi nó tận mắt thấy thế nào là ra đòn mạnh mà vẫn biết thu lực đúng lúc.'],
      ['Quy Tức Lão Nhân', 'Đừng nương tay quá nhé cậu trai — cứ đánh thật nhịp để chúng biết khoảng cách giữa lý thuyết với thực chiến.'],
      ['Trần Phong', '(Tháo chiếc áo khoác ngoài đưa cho Lôi Nam, xoay nhẹ cổ tay bước lên bậc gỗ) Được thôi. Giao kèo trước: ngã xuống là đứng dậy hỏi vì sao ngã, không ai được giữ bụng giận nhau sau đài.'],
      ['Người kể', 'Tiếng mõ gỗ gõ ba nhịp dứt khoát, buổi diễn tập khai khóa chính thức mở màn.']
    ],
    objective: 'Thực hiện trận giao hữu khai khóa trên sân viện Hoa Lư.'
  },
  {
    ep: 7,
    title: 'Bộ chính sử của những con người bình dị',
    location: 'Công đường Thăng Long · Thư viện mới',
    battle: false,
    lines: [
      ['Người kể', 'Trong thư viện công đường Thăng Long còn thơm mùi gỗ mới, Kha Vân, Ngô Sách, Minh Khuê Kiếm Sử và Liễu Thanh Kiếm Khách đặt trang trọng bộ chính sử dày dặn lên án gỗ lim. Trước khi đóng dấu lưu trữ, Minh Khuê dừng bút hỏi Phong về phần chép trận tử thủ biên ải và những ngày lui quân đầy máu lửa.'],
      ['Minh Khuê Kiếm Sử', 'Trong tập này không chỉ có tên tướng lĩnh — trang nào cũng có tên Mộng Cô, Sáu Chén, Mận Chua, Cúc Mộc, Tùng Gầy và từng người giữ cầu, giữ đò. Chỉ có một chỗ ta muốn hỏi ý huynh: lệnh đẩy quân sớm ở sườn Đông ngày ấy, có nên lược nhẹ cho khỏi tổn hại uy tín Thiết Giáp Quân không?'],
      ['Ngô Sách', 'Thiên văn chuyển vần, sử sách lưu đời. Người chép sử chỉ sợ nhất hai chữ nể nang.'],
      ['Trần Phong', '(Chạm tay lên bìa cuốn sổ chép tên các thương binh, giọng bình thản) Sai ở đâu thì để nguyên ở đó. Che đi vết sẹo của mình thì đời sau lại vấp đúng cái hố cũ thôi.'],
      ['Kha Vân', 'Nghe câu đó của ngươi, ta thấy năm vị Chưởng môn không chọn nhầm người giữ cờ.']
    ],
    choices: [
      { id: 'ch25_honest_history', text: 'Chép nguyên văn cả sai lầm ở sườn Đông để đời sau lấy làm bài học xương máu.', karma: 2 },
      { id: 'ch25_memorial_history', text: 'Ghi gọn phần chiến sự, dành trọn trang sách khắc tên những người đã ngã xuống.', karma: 1 }
    ],
    objective: 'Chốt nguyên tắc lưu giữ bộ chính sử Đại Việt tại thư viện Thăng Long.'
  },
  {
    ep: 8,
    title: 'Đêm hội đèn lồng quán Rồng Lửa',
    location: 'Quán Rồng Lửa · Quảng trường Thăng Long',
    battle: false,
    lines: [
      ['Người kể', 'Đêm xuống, cả con phố quanh quán Rồng Lửa rực sáng ánh đèn lồng giấy dó. Gánh hát Cẩm Tú cùng Hoa Khôi Lầu Xanh gảy khúc đàn nguyệt rộn ràng, trong khi Quán chủ, Đào Hồng, Sáu Chén và Bé Na tất bật bưng ra những mâm cơm nóng nghi ngút khói.'],
      ['Quán chủ', 'Nào nào, ăn cho đẫy bụng vào. Hôm nay quán Rồng Lửa không ghi sổ nợ ai hết — trừ riêng thằng Lôi Nam uống quá năm vò là sáng mai phải ở lại chẻ củi.'],
      ['Lôi Nam', '(Cười khà khà nâng bát rượu) Nhớ hồi đầu quán này suýt đóng cửa vì nợ thóc không Phong? Giờ nhìn xem — sáu mươi mốt anh em ngồi chật kín cả hai dãy bàn, chẳng thiếu ghế nào.'],
      ['Bé Na', '(Chạy tới dúi vào tay Phong xấp giấy nhỏ chi chít chữ) Huynh Phong ơi, em chép xong sổ kể chuyện về mọi người rồi — có cả đoạn huynh đỡ gậy cho em làm móp chiếc bật lửa nữa đấy.'],
      ['Trần Phong', '(Cười xoa đầu Bé Na, ngón tay chạm nhẹ túi áo ngực) Giữ kỹ cuốn sổ đó nhé. Mai này lớn lên đọc lại cho khỏi quên mặt mấy ông chú lầy lội này.']
    ],
    objective: 'Chung vui đêm hội đèn lồng đoàn tụ tại quán Rồng Lửa.'
  },
  {
    ep: 9,
    title: 'Lời hẹn của Ngũ Đại Huyền Thoại',
    location: 'Đỉnh dốc Tây Bắc · Dưới ánh trăng thanh',
    battle: false,
    lines: [
      ['Người kể', 'Rời bữa tiệc ồn ào ra hiên gió mát phía Tây Bắc, Trần Phong bắt gặp Lạc Hồng Long Đế, Trường Sơn Kiếm Tôn, Vô Cực Kiếm Thần và Tửu Tiên Vô Ảnh đang đứng nâng chén trà dưới ánh trăng trong vắt.'],
      ['Lạc Hồng Long Đế', 'Sơn hà tạm yên, nhưng giữ nước thời bình khó chẳng kém lúc đánh trận. Thế hệ trẻ các cậu đã đủ cứng cáp để tự cầm lái rồi, Trần Phong.'],
      ['Trường Sơn Kiếm Tôn', 'Mấy lão già chúng ta quen sống trên núi cao, xuống phố vài hôm là đủ mỏi tai. Có biến lớn thì nhắn một tiếng, còn chuyện thường nhật cứ để bọn trẻ tự quyết.'],
      ['Tửu Tiên Vô Ảnh', 'Haha, lúc nào rảnh thì xách bầu rượu lên núi uống với mấy lão này một chén. Đừng để đống giấy tờ công đường làm mất nụ cười hồi cậu mới rơi xuống Tây Bắc nhé!'],
      ['Trần Phong', '(Chắp tay cúi đầu, giọng ấm và chắc) Cháu nhớ rồi. Xong việc ở kinh thành, cháu nhất định mang rượu ngon lên núi trả nợ chén trà với các vị tiền bối.']
    ],
    objective: 'Chào tiễn Ngũ Đại Huyền Thoại và nhận trách nhiệm thời bình.'
  },
  {
    ep: 10,
    title: 'Đại Việt Kỳ Hiệp · Chương kết rộng mở',
    location: 'Đỉnh đồi Thăng Long · Bình minh kỷ nguyên mới',
    battle: false,
    lines: [
      ['Người kể', 'Sáng sớm hôm sau, khi sương còn mỏng trên mặt sông Hồng, một con linh điệp giấy trắng mang dấu ấn đèo Hải Vân bất ngờ bay thẳng tới đậu lên lan can gỗ trước mặt Trần Phong và Mai Tước.'],
      ['Mai Tước', '(Mở tờ thư buộc ở chân linh điệp, mày khẽ nhíu lại) Tin của Nguyệt Linh gửi từ đèo Hải Vân. Dư chấn đêm Huyết Nguyệt làm nứt một đoạn mạch khí dưới lòng đèo, hơi lưu huỳnh đang rò ra làm mấy bản làng phía Nam phải sơ tán.'],
      ['Lôi Nam', '(Vươn vai cầm lấy thanh trường kiếm dựng bên cửa, cười nhạt) Tưởng được ngủ nướng thêm hai hôm nữa chứ. Thế này lại phải xách đồ lên đường rồi à?'],
      ['Trần Phong', '(Kiểm lại dây đai tay, nhìn xuống con phố Thăng Long vừa mở cửa đón nắng sớm) Yên ổn chưa bao giờ là thứ tự rơi xuống tay. Mai chuẩn bị đường thư, đại ca gọi thêm mấy anh em — trưa nay ta xuôi Nam lên đèo Hải Vân.'],
      ['Người kể', 'Hành trình tái thiết ở kinh thành vừa khép lại nhịp đầu, nhưng những mạch ngầm của đất Đại Việt đang gọi cả nhóm lên đường sang chặng mới.']
    ],
    objective: 'Nhận tin khẩn từ đèo Hải Vân và khởi hành sang Chương 26.'
  }
];

export const CHAPTER_25_QUESTS = deepFreeze(
  EPISODES.map((e, idx) => {
    const id = `D25H${String(e.ep).padStart(2, '0')}`;
    const q = {
      id,
      canon: 'dai-viet',
      chapter: CHAPTER_NUMBER,
      episode: e.ep,
      chapterTitle: CHAPTER_TITLE,
      chapterGoal: CHAPTER_GOAL,
      chapterSummary: CHAPTER_SUMMARY,
      act: 5,
      title: e.title,
      location: e.location,
      level: 25,
      xp: e.ending ? 0 : e.battle ? 320 : 180,
      silver: e.ending ? 0 : e.battle ? 90 : 50,
      kind: e.ending ? 'ending' : e.boss ? 'boss' : e.battle ? 'battle' : 'story',
      boss: Boolean(e.boss),
      ending: Boolean(e.ending),
      objectiveText: e.objective,
      previous: idx === 0
        ? 'Trần Phong và các đồng hành đã bước qua ngày bình yên đầu tiên sau chiến tranh.'
        : EPISODES[idx - 1].lines[0][1],
      lines: e.lines,
      fullLines: e.lines,
      scene: e.ep === 8 ? 'jianghu-village' : e.ep === 5 ? 'willow_ferry' : 'hoa_lu',
      choices: e.ending
        ? []
        : (e.choices || [{ id: 'continue', text: e.battle ? 'Vào trận giao hữu' : 'Tiếp tục câu chuyện.', karma: 0 }]),
      spotlights: []
    };
    if (e.battle) {
      q.encounter = `dai_viet_25_${e.ep}`;
      q.enemyId = e.enemyId || 'tay_sai';
      q.combatType = 'drill';
    }
    if (e.ep === 10) {
      q.flags = { STORY_CHAPTER_25: true };
    }
    return q;
  })
);
