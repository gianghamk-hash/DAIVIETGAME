/**
 * V7.2 — Chuẩn hóa trình tự Nhân–Quả (Trước trận -> Chiến đấu -> Hậu trận) cho toàn bộ 24 chương.
 * Chấm dứt hoàn toàn lỗi đảo ngược thời gian (đẩy mở bài/lời giới thiệu xuống aftermath sau trận)
 * và lỗi lặp thoại trước/sau trận.
 */

import { BESPOKE_AFTERMATH_EXPANDED } from './BattleAftermathExpanded.js';

export const BESPOKE_AFTERMATH = Object.freeze({
  ...BESPOKE_AFTERMATH_EXPANDED,
  // === CHƯƠNG 1 (8 trận) ===
  D01H04: [
    ['Người kể', 'Đám tuần đinh Vạn Lợi bị quầng lửa xanh cùng mũi kiếm lạnh băng của Kha Vân dọa cho lùi bước tán loạn. Vũng dầu dần tắt, nhưng những lời xì xào về "Đại Tiên tay không gọi lửa" đã bắt đầu lan nhanh khắp sân hội.'],
    ['Kha Vân', 'Thu cái vật kim loại kia lại ngay! Chuyện bệ đá vỡ và luồng khí lạ trên tay ngươi, Ngũ Viện sẽ không bỏ qua đâu.']
  ],
  D01H06: [
    ['Người kể', 'Tên hộ vệ Vạn Lợi lăn ra đất sau cú phản đòn gọn lỏn. Phong khẽ nhăn mặt ôm lấy mạng sườn bầm tím — chiếc bật lửa trong túi áo ngực đã móp hẳn một góc vì đỡ trọn cây gậy gỗ cho Bé Na.'],
    ['Kha Vân', 'Cước pháp kỳ quái, không có nội lực mà lực phát ra rất gọn. Ngươi học từ môn phái nào?'],
    ['Trần Phong', 'Môn phái... phòng tập quận Ba! Khụ, ăn trọn cây gậy hồi nãy hơi thốn thật, nhưng miễn Bé Na không sao là được.']
  ],
  D01H08: [
    ['Người kể', 'Hai bóng áo đen bị Kha Vân bức lui, vội phóng qua hàng rào mất hút vào màn sương đêm. Phong thở dốc nhìn vết Lôi Quang vừa tắt hẳn trên mu bàn tay, lòng lạnh toát trước lời cảnh báo về Hắc Ảnh Minh.'],
    ['Kha Vân', 'Hai tên này dùng khinh công Hắc Ảnh Minh, không phải tuần đinh Vạn Lợi thường. Đêm nay ta giữ ca gác ngoài mái hiên; sáng mai ngươi liệu mà nói hết sự thật.']
  ],
  D01H10: [
    ['Người kể', 'Toán sơn tặc đường núi bị đánh bật khỏi sân sau, không kịp chạm tới bếp lò. Trong bếp, ngọn củi khô cuối cùng cũng bén lửa hồng rực, mùi cơm cháy thơm lừng lan ra khắp chái sau.'],
    ['Quán chủ', 'Hừ, giữ được bếp lại biết nghe lời chẻ nhỏ củi. Đồ lạ không giữ được lửa cả đời đâu nhóc — ở đây cứ học cái gốc trước đã.'],
    ['Bé Na', 'Lửa lên đỏ rực rồi kìa! Đợi cơm cạn cháu phần huynh Trần Phong hẳn một miếng cháy giòn nhé.']
  ],
  D01H12: [
    ['Người kể', 'Bọn tay sai rình cướp bị đánh dạt ra khỏi ngõ vắng. Phong ôm chặt bó đinh sắt sửa mái bạt cùng chiếc bật lửa đã được Thợ Bảy nắn lại bản lề, bước nhanh về quán giữa ánh nhìn dịu hẳn đi của Kha Vân.'],
    ['Trần Phong', '(Thầm nhủ) Không có võ công phòng thân thì ngay cả kỷ vật của cha cũng chẳng giữ nổi. Lần sát hạch này nhất định phải vào được võ viện.']
  ],
  D01H14: [
    ['Người kể', 'Toán mật thám Hắc Ảnh Minh thấy kiếm của Kha Vân sắc bén lại sợ kinh động trưởng lão Ngũ Viện nên đành quăng khói mù, nhảy vọt qua tường sân rút vào màn đêm. Quán Rồng Lửa kịp giữ được bình yên trước rạng sáng.'],
    ['Kha Vân', 'Bọn Hắc Ảnh Minh đã lần ra dấu vết tới tận đây thì sẽ chưa dừng lại đâu. Giữ sức đi, chỉ còn ít ngày nữa là tới hạn trát triệu tập lên Ngũ Viện rồi.']
  ],
  D01H17: [
    ['Người kể', 'Hồi đối luyện sau vườn tre khép lại khi Kha Vân thu thanh kiếm gỗ. Phong thở đều hạ tay, lần đầu cảm nhận rõ luồng khí lắng gọn nơi đan điền mà không hề phát sáng hỗn loạn.'],
    ['Huyền Cơ Tử', 'Khà khà, nén khí gọn hơn hồi đầu tối rồi đấy. Giữ đúng nhịp thở đan điền này tới ngày sát hạch, vừa vững trụ khi giao đấu vừa khiến tụi áo đen khó lần ra dấu của ngươi hơn nhiều.']
  ],
  D01H19: [
    ['Người kể', 'Vòng mai phục nơi hẻm đá vỡ tan, Hà Lập buộc phải tháo chạy giữa bụi đất mù mịt. Kha Vân thu kiếm về vỏ, gật đầu nhìn chàng trai áo vải giờ đã đứng vững bằng chính thực lực của mình — phía trước, tiếng trống khai hội Ngũ Viện đang vang lên giục giã.'],
    ['Kha Vân', 'Qua được cửa ải này rồi. Chỉnh lại vạt áo đi Trần Phong, năm vị Chưởng môn đang chờ trên sân lớn.']
  ],

  // === CHƯƠNG 2 (8 trận) ===
  D02H02: [
    ['Người kể', 'Trận thử lực khép lại, hai cánh tay Phong tê rần nhưng đôi chân trụ vẫn bám chắc không lùi khỏi vạch. Sơn Quân vuốt râu bật cười sảng khoái.'],
    ['Sơn Quân', 'Gân cốt chịu đòn tốt hơn ta tưởng đấy. Nhớ lấy cảm giác ghì gót chân hôm nay — bộ pháp vững rồi thì quyền mới có lực.']
  ],
  D02H04: [
    ['Người kể', 'Dừng lại sau lượt đối chiêu, Phong không còn nhảy cóc giữa các thế đánh nữa. Lá trúc khẽ rơi bên mũi kiếm gỗ, anh bắt đầu hiểu thế nào là mượn lực thay vì chỉ dùng sức trâu.'],
    ['Đạo Tĩnh', 'Nhịp thở cuối trận đã bớt gấp hơn lúc mới cầm kiếm gỗ rồi. Biết mượn lực thay vì gồng cứng là đã bước qua cửa đầu của Trúc Lâm.']
  ],
  D02H05: [
    ['Người kể', 'Vượt qua bẫy dây và góc chặn của hai đệ tử Vân Đồn, Phong chạm tay vào hòm gỗ cuối sân trong tiếng cười tán thưởng của Vân Khách.'],
    ['Vân Khách', 'Biết vòng cánh mở góc thay vì đâm đầu vào giữa — đầu óc cậu không chậm đâu.']
  ],
  D02H07: [
    ['Người kể', 'Hai tên đệ tử giả mạo thấy lộ sát khí liền vội tung khói mù bỏ chạy qua tường viện. Dưới mái điện thờ tổ, ánh sáng trên năm tấm bia Ngũ Hành dần dịu xuống, nhưng cảm giác nóng rực trên mu bàn tay Phong vẫn còn âm ỉ.'],
    ['Huyền Cơ Tử', 'Thấy chưa? Bọn Hắc Ảnh Minh đã mò tới tận sân hội rồi. Từ giờ tuyệt đối không được lơ là!']
  ],
  D02H11: [
    ['Người kể', 'Hồi trống dừng trận vang lên. Dù áo môn phái mới tinh đã lấm bụi đất, Phong đứng vững trước đòn quét cuối cùng của sư huynh khóa trên giữa tiếng vỗ tay của đám tân đệ tử.'],
    ['Kha Vân', 'Bước chân vẫn còn thô, nhưng đã bắt đầu biết giữ cự ly theo nhịp thở rồi. Tạm đạt cho trận khai môn.']
  ],
  D02H14: [
    ['Người kể', 'Đám hộ vệ Vạn Lợi bị đẩy lùi sát cổng sân tập. Đỗ Mậu vẫn giữ nụ cười lịch thiệp không chút nao núng, khẽ phất quạt thu quân nhưng ánh mắt lạnh lẽo còn nán lại thật lâu nơi điện thờ Ngũ Hành.'],
    ['Bạch Sơn', 'Đỗ quản sự quản thủ hạ chặt một chút, sân tập Ngũ Viện không phải nơi để thương hội tới thử gân cốt.']
  ],
  D02H16: [
    ['Người kể', 'Hai tên sát thủ bị bức lui, bỏ lại nguyên vẹn dấu khắc mờ và mảnh tro đỏ bên chân bệ đá. Huyền Cơ Tử bước tới nhặt nhúm tro lên ngửi, nụ cười bông đùa thường ngày tắt hẳn.'],
    ['Huyền Cơ Tử', 'Đúng là tàn tro Huyết Nguyệt Ma Công thật rồi. Lão giữ nhúm tro này lại đối chiếu sau — trước mắt ngươi cứ tập trung thi khảo hạch, đừng để Đỗ Mậu biết ta đã phát hiện.']
  ],
  D02H18: [
    ['Người kể', 'Cờ lệnh hạ xuống! Dưới sự chứng kiến của Chưởng môn Đạo Tĩnh, Phong phối hợp nhịp nhàng cùng Thanh Lan và Mộc An lùi về che sườn rồi phản công đoạt lại cờ giữa sân trong tiếng reo hò vang dội.'],
    ['Kha Vân', 'Tốt! Lần này biết đọc đội hình và giữ hậu tuyến thay vì đánh liều một mình. Các ngươi đã chính thức vượt qua kỳ khảo sát tuần đầu!'],
    ['Mộc An', 'Đã quá Phong ơi! Tối nay nhất định phải kéo nhau về quán Rồng Lửa ăn một bữa thật ra trò!']
  ],
  // === CHƯƠNG 4–22: CHUẨN HÓA HẬU TRẬN CHO 18 HỒI TÁCH MẠCH TIỀN–HẬU TRẬN ===
  D04H15: [
    ['Người kể', 'Toán thích khách giả dạng giám khảo bị đánh bật khỏi bãi cát, mật hòm được giữ nguyên vẹn giữa vòng bảo vệ của cả đội.'],
    ['Kha Vân', 'Giữ được mật hòm trước lưỡi đao thật mà không vỡ đội hình — vòng cuối khảo hạch, các ngươi vượt qua rồi.']
  ],
  D05H17: [
    ['Người kể', 'Đám sát thủ Hắc Ảnh Minh bị đẩy lùi khỏi con ngõ trước khi ngọn lửa kịp lan sang dãy nhà gỗ. Ống trúc mật thư và ông chủ sạp dầu đều bình an vô sự.'],
    ['Mai Tước', 'Xong rồi. Tên cầm đầu bỏ chạy rồi kìa — đội tuần tra của Vệ Thanh cũng vừa tới đầu ngõ.']
  ],
  D06H06: [
    ['Người kể', 'Toán thích khách của Hà Lập bị đánh bật khỏi ngõ nhỏ phố Hàng Bạc, buộc phải tháo chạy khi tiếng trống tuần tra vang lên phía đầu phố.'],
    ['Kha Vân', 'Ông thợ may an toàn rồi. Đưa ông ấy thẳng tới công đường trước khi Hà Lập kịp kéo thêm người tới.']
  ],
  D07H19: [
    ['Người kể', 'Vòng phục kích cuối cùng ở đường rời bến bị bộ ba Phong – Mai – Lôi đánh tan trong chớp mắt. Giữa đống hành lý địch bỏ lại, Mai Tước nhặt được một tấm bản đồ tuyến vận chuyển bí mật của Vạn Lợi.'],
    ['Lôi Nam', 'Đánh sướng thật. Kiểu này đi cùng các ngươi chắc ta trẻ lại mười tuổi.'],
    ['Mai Tước', 'Tấm bản đồ này ghi rõ kho ẩn của Trịnh Nghiêm ở ngoại thành Thăng Long — đủ cớ để đập thẳng vào sào huyệt hắn rồi.']
  ],
  D08H12: [
    ['Người kể', 'Dưới nhịp điều phối dứt khoát của Lôi Nam, cả đội bọc lót kín kẽ và đánh bật toán tuần đinh Vạn Lợi mà không một ai bị thương.'],
    ['Lôi Nam', 'Đừng đuổi theo tên chạy trốn. Giữ chặt đội hình hộ tống gia đình chú thợ khóa về quán trước!'],
    ['Trần Phong', 'Rõ, đại ca. Trận này huynh cầm nhịp quá chắc tay rồi đấy.'],
    ['Mai Tước', 'Lần sau ta giao quyền chỉ huy cho đại ca tiếp nhé.']
  ],
  D11H04: [
    ['Người kể', 'Giữa mặt nước chòng chành, Trần Phong ghì vững tấn pháp đánh bật đám thủy tặc xuống sông, đồng thời chặt đứt sợi xích sắt đang ghì mũi thuyền dân.'],
    ['Người lái đò', 'Thoát xích rồi! Bám chắc mạn thuyền, ta kéo lái vượt qua bãi lau này ngay!']
  ],
  D12H04: [
    ['Người kể', 'Nhờ những mũi tên cảnh giới chuẩn xác từ trên cao của Bách Bộ, nhóm Phong khóa gọn lối rút và tóm sạch toán trinh sát Hắc Ảnh Minh trước khi chúng kịp đặt bùa phá trận.'],
    ['Nguyệt Linh', 'Tà phù chưa kịp chạm vào bức tường cổ đền đã bị chặn sạch — đa tạ các vị kịp thời ra tay.']
  ],
  D14H09: [
    ['Người kể', 'Lợi dụng đúng lúc đối thủ chủ quan lao vào màn khói mù, nhóm Phong gọi tên giữ nhịp rồi phản công hạ gục gọn ghẽ cả đội đối phương trong tiếng reo hò dậy sân.'],
    ['Kha Vân', 'Vòng hai kết thúc. Đội Trần Phong tiến thẳng vào trận chung kết tranh cờ!']
  ],
  D16H12: [
    ['Người kể', 'Toán kỵ binh phóng hỏa bị đánh bật ngay trước hàng rào trại. Nồi cháo nóng và kho gạo dự trữ của dân tị nạn vẫn còn nguyên vẹn.'],
    ['Kim Cang Thánh Mẫu', 'Giữ được bếp là giữ được lòng người. Các đệ tử trẻ, nhớ lấy trận giữ hàng hôm nay.']
  ],
  D16H16: [
    ['Người kể', 'Nhờ hệ thống gác ca mới của Kha Vân và Hùng Côn, toàn bộ đợt trinh sát tinh nhuệ của địch bị chặn gọn ngoài vành đai trại, không một tên nào thoát về báo tin.'],
    ['Hùng Côn Đại Hiệp', 'Chốt đêm hoạt động trơn tru lắm. Không một con chuột nào lọt qua được mắt bọn ta đâu.'],
    ['Mai Tước', 'Khai thác lời khai bọn này là ta có ngay manh mối đầu tiên về tuyến tiếp tế của Cao Lệ!']
  ],
  D17H04: [
    ['Người kể', 'Đội kỵ binh lùng sục của Cao Lệ bị đẩy lùi khỏi cổng trại. Đội tân binh Thiết Giáp Quân lần đầu ra trận giữ vững hàng khiên, lập công trọn vẹn.'],
    ['Lôi Nam', 'Quá đẹp. Không một ai hoảng loạn bỏ chạy cả.'],
    ['Mai Tước', 'Toàn bộ xe sắt và dược liệu đã vào trại an toàn rồi!']
  ],
  D17H09: [
    ['Người kể', 'Vòng vây ngoài khe núi bị phá tan, cả đoàn thợ rèn lành nghề cùng phần lớn dụng cụ được Thợ Bảy và nhóm Phong đưa về căn cứ an toàn.'],
    ['Thợ Bảy', 'Đủ người về tới trại là mừng rồi. Có thêm từng này tay búa, lò rèn Thiết Giáp Quân sẽ đỏ lửa suốt đêm.']
  ],
  D17H19: [
    ['Người kể', 'Đợt tập kích thăm dò của Thiết Diện Quỷ bị đội hình Thiết Giáp Quân bẻ gãy ngay trước cổng căn cứ, buộc hắn phải thu quân rút vào màn đêm.'],
    ['Trần Phong', 'Ca gác đêm phối hợp quá mượt. Thiết Giáp Quân đã thực sự trưởng thành rồi.'],
    ['Mai Tước', 'Mọi thứ đã sẵn sàng cho chiến dịch du kích đêm mai.']
  ],
  D19H04: [
    ['Người kể', 'Toán lính áp tải bị đánh tan giữa sườn dốc trong chớp mắt. Toàn bộ năm xe gạo nhanh chóng được đẩy vào lối rút trong rừng để phân phát lại cho dân vùng bị cướp.'],
    ['Mai Tước', 'Toàn bộ năm xe gạo đã chuyển vào lối rút an toàn.'],
    ['Lôi Nam', 'Đánh du kích kiểu này vừa gọn vừa đỡ đổ máu, giặc tức mà chẳng làm gì được.']
  ],
  D19H19: [
    ['Người kể', 'Chốt chặn cuối cùng ngoài bìa rừng bị dẹp sạch, đội chiêng nghi binh rút về đủ mặt và bí mật ngày giờ tổng phản công được giữ kín tuyệt đối.'],
    ['Bách Bộ', 'Tuyến rừng sạch bóng rồi. Ba hướng đều sẵn sàng xuất phát.'],
    ['Nguyệt Linh', 'Chúc mọi người chân cứng đá mềm trên đường vào Chi Lăng.']
  ],
  D21H16: [
    ['Người kể', 'Toán liên lạc viên bị cắt đầu ngựa ngay trên đường mòn. Truy Phong tóm gọn tên mang mật lệnh của Cao Lệ, thu trọn sơ đồ bố phòng mới nhất tại cửa ải Chi Lăng.'],
    ['Truy Phong', 'Bắt được cá lớn rồi. Đây là sơ đồ bố phòng Chi Lăng — có cả vị trí kho thuốc súng Hắc Lôi lẫn đường mật vận lương.'],
    ['Ngô Sách', 'Mất cầu phao, mất đèo Bắc và mất cả Huyết Sát, Cao Lệ đang dồn toàn bộ chủ lực về cố thủ Chi Lăng rồi.'],
    ['Mai Tước', 'Trịnh Nghiêm chắc chắn cũng đang trốn sau lưng Cao Lệ trong ải.']
  ],
  D22H12: [
    ['Người kể', 'Đòn liều mạng cuối cùng bị bẻ gãy — Trần Phong đánh văng thanh đoản kiếm tẩm độc, khóa chặt hai tay Trịnh Nghiêm quỳ xuống nền đá lạnh. Ngô Sách lập tức thu mảnh Hắc Ấn cuối cùng niêm phong vào hộp đồng lót chì.'],
    ['Trịnh Nghiêm', '(Thở dốc, trán tì xuống nền đá lạnh, giọng khàn vỡ) Ba mươi năm ta tính từng hạt thóc, từng con thuyền, từng mạng người... cuối cùng lại thua một kẻ từ đâu rơi xuống chẳng biết cả chữ cổ.'],
    ['Kha Vân', 'Ông thua không phải vì kém mưu, Trịnh Nghiêm — ông thua vì đã coi mạng sống dân lành như quân cờ để mặc cả với giặc ngoại xâm.'],
    ['Ngô Sách', '(Đóng chặt nắp hộp đồng) Mảnh Hắc Ấn cuối cùng đã khóa an toàn. Hầm thuốc súng đã tắt ngòi, mau lên đài trung quân ngay — phía trên có biến động huyết khí rất lớn.']
  ],
  D22H19: [
    ['Người kể', 'Gọng kìm của Truy Phong và Kim Cang Thánh Mẫu khép chặt khe núi phía Tây, tước sạch binh khí toán tàn quân cuối cùng mà không cần đổ thêm máu.'],
    ['Truy Phong', 'Sạch bóng tàn quân rồi. Toàn bộ khe núi phía Tây đã khóa kín.'],
    ['Trần Phong', '(Tra thanh binh khí vào vỏ, hít sâu luồng gió núi lành lạnh lần đầu tiên không còn mùi khói lửa) ...Xong thật rồi. Chi Lăng đã giữ được, Đại Việt đã bình yên rồi.'],
    ['Mai Tước', '(Bước tới đứng cạnh anh giữa ánh chiều tà, khẽ chạm vai) Chúng ta đã sống sót đi tới tận đây rồi, Phong ơi.']
  ],
  // === v2.62.0: HẬU TRẬN CHO CÁC HỒI BỔ SUNG TRẬN CHIẾN ĐÚNG PHE ĐỊCH ===
  D02H09: [
    ['Người kể', 'Hai tên đệ tử gây sự bị Kha Vân và Trần Phong gạt gọn đòn, đành ôm tay lùi về hàng trong ánh mắt nể phục của đám tân môn sinh đứng quanh sân.'],
    ['Kha Vân', 'Muốn tỷ thí thì lên đài theo quy củ, đừng bao giờ ỷ đông bắt nạt người mới. Giải tán đi!'],
    ['Mộc An', '(Vỗ vai Phong cười sảng khoái) Đẹp mắt thật đấy huynh! Cứ giữ nhịp bước vững như vừa rồi thì vào môn phái nào cũng tiến nhanh.']
  ],
  D07H14: [
    ['Người kể', 'Toán sát thủ áo đen của Huyết Sát bị Lôi Nam và Trần Phong chặn đứng ngay khúc cua dốc hẹp, không một mũi phi tiêu bột đỏ nào lọt lên được phía tường miếu nơi bà con đang trú.'],
    ['Lôi Nam', '(Vẩy sạch khói trên sống kiếm) Đám chuột cống này chỉ quen đánh lén — đẩy được đợt đầu rồi, giữ chặt sườn đồi đón đợt áp sát tiếp theo!'],
    ['Mai Tước', 'Túi da mật đồ vẫn nguyên vẹn. Bà con đã lùi hết lên đỉnh gò an toàn rồi!']
  ],
  D15H12: [
    ['Người kể', 'Nhờ Đại Lực Kim Cang ghì vững tuyến đầu giữa màn Huyết Vụ, cả đội chém vỡ vòng vây của đám Huyết Sát Cuồng Đồ, mở được một khe thoát hướng thẳng về trạm thuốc Nga Mi.'],
    ['Đại Lực Kim Cang', 'Đường rút đã thông! Đưa cáng thương binh đi trước, lão tăng cùng các vị đoạn hậu!'],
    ['Mai Tước', 'Gửi ngay pháo hiệu khẩn về năm cửa ải — tuyệt đối không để các vị Chưởng môn bị cô lập!']
  ],
  D18H03: [
    ['Người kể', 'Dưới đường song kiếm sắc lạnh của Bất Khắc Kiếm Khách mở cánh phải, nhóm Trần Phong đánh bật vòng vây đầu tiên của Thiết Kỵ Cao Lệ trước khi đá tảng lăn kín miệng Hẻm Núi Đỏ.'],
    ['Bất Khắc Kiếm Khách', 'Khe đá bên phải đã mở! Nhanh chân rút ra khỏi tầm lửa dầu!'],
    ['Trần Phong', 'Đa tạ Bất Khắc huynh đã bọc hậu kịp nhịp — cả đội rút có trật tự, không bỏ sót ai!']
  ],
  D19H03: [
    ['Người kể', 'Bị dây mây của bà Vân Rổ quật ngã ngựa ngay đầu dốc, đội hộ vệ Thiết Kỵ đi trước tan vỡ nhanh chóng. Thiết Giáp Quân lập tức thu gọn toàn bộ nửa đoàn xe lương mà hầu như không chịu tổn thất.'],
    ['Lôi Nam', 'Gọn gàng hơn cả dự tính! Đẩy hết xe thóc vào đường rừng giấu kín ngay!'],
    ['Vân Rổ Đan Bẫy', 'Lần sau chúng có đổi giờ sang canh ba lão bà này vẫn bắt gọn cả mẻ!']
  ],
  D19H16: [
    ['Người kể', 'Lôi Nam và Trần Phong đánh bật mũi kỵ binh Cao Lệ áp sát, trong khi loạt phi tiêu sáng của Hải Âu cắt ngang tầm nhìn đám ngựa phía sau, mở trọn đường rút cho đội chiêng của Cẩm Tú và cụ già.'],
    ['Lôi Nam', 'Mở được đường rồi! Chị Cẩm Tú dìu cụ già rút trước vào bìa rừng, bọn ta khóa đuôi!'],
    ['Cẩm Tú', 'Rõ rồi! Anh em gánh hát bám sát vệt sáng phi tiêu rút về trại ngay!']
  ],
  D20H18: [
    ['Người kể', 'Mũi đột kích lúc rạng sáng của Đại Hộ Pháp Huyết Sát bị đập tan ngay trước cửa lều chỉ huy; một đường kiếm lạnh của Vô Cực Kiếm Thần từ mỏm đá cao cắt đứt cờ hiệu tiếp viện khiến tàn quân áo đỏ tháo chạy tán loạn.'],
    ['Kha Vân', 'Bản đồ Chi Lăng vẫn nguyên vẹn. Sĩ khí toàn quân đã lên tới đỉnh điểm rồi!'],
    ['Trần Phong', 'Đa tạ Vô Cực tiền bối tương trợ — giờ là lúc mở cánh cửa Chi Lăng!']
  ],
  D21H05: [
    ['Người kể', 'Sau ba nhịp chịu đòn giữ khiên cùng Bất Khắc Kiếm Khách, nhóm Trần Phong phản công dồn dập khiến Huyết Sát Tôn Giả bị phản phệ tà công phải tung màn huyết vụ rút lùi về sâu trung lộ.'],
    ['Bất Khắc Kiếm Khách', 'Hắn hở sườn rồi! Đài tín hiệu nối ba mũi vẫn nguyên vẹn không hề hấn gì!'],
    ['Trần Phong', 'Truyền tin sang đèo Bắc và tuyến sông ngay — cánh trung lộ vẫn đứng vững!']
  ]
});

function normalizeText(s = '') {
  return String(s).toLowerCase().replace(/[^a-z0-9à-ỹ]+/g, ' ').trim();
}

function isRedundantLine(line, existing) {
  const txt = normalizeText(line?.[1] ?? '');
  if (!txt) return true;
  for (const prev of existing) {
    const ptxt = normalizeText(prev?.[1] ?? '');
    if (!ptxt) continue;
    if (ptxt === txt || ptxt.includes(txt) || txt.includes(ptxt)) return true;
    // Check high word overlap (> 65%) to avoid repeating the same scene narration or taunt
    const a = new Set(txt.split(' ').filter((w) => w.length > 2));
    const b = new Set(ptxt.split(' ').filter((w) => w.length > 2));
    if (a.size >= 5 && b.size >= 5) {
      let common = 0;
      for (const w of a) if (b.has(w)) common++;
      const sameSpeaker = prev?.[0] && line?.[0] && prev[0] === line[0];
      const threshold = sameSpeaker ? 0.36 : 0.44;
      if (common / Math.min(a.size, b.size) >= threshold) return true;
    }
  }
  return false;
}

/**
 * Ghép thoại TRƯỚC TRẬN và SAU TRẬN theo đúng trình tự Nhân -> Quả thuận chiều thời gian:
 * - Trước trận (lines): giữ diễn biến gốc của hồi trước, nối thêm nhịp leo thang vào trận (lọc trùng).
 * - Sau trận (aftermath): kết quả chiến thắng thực sự, TUYỆT ĐỐI KHÔNG đẩy mở bài gốc xuống sau trận.
 */
export function composeBattleFlow(q, setupLines, extraAfter = null) {
  const raw = Array.isArray(q.lines) ? q.lines.map((l) => [...l]) : [];
  const pre = [...raw];

  if (Array.isArray(setupLines) && setupLines.length) {
    // Only append genuinely new escalation/battle-entry lines without repeating the raw scene setup
    for (const line of setupLines) {
      if (!isRedundantLine(line, pre)) {
        pre.push([...line]);
      }
    }
  }

  let aftermath;
  if (BESPOKE_AFTERMATH[q.id]) {
    aftermath = BESPOKE_AFTERMATH[q.id].map((l) => [...l]);
  } else if (extraAfter) {
    aftermath = [['Người kể', extraAfter]];
  } else {
    const obj = String(q.objectiveText ?? '').replace(/\.$/, '').trim();
    const resultText = obj
      ? `Trận giao tranh khép lại. Nhóm Trần Phong giữ vững thế trận, hoàn thành mục tiêu: ${obj.charAt(0).toLowerCase() + obj.slice(1)}.`
      : 'Trận giao tranh khép lại, đối thủ bị đẩy lùi và nhóm Trần Phong tiếp tục tiến bước.';
    aftermath = [['Người kể', resultText]];
  }

  return { lines: pre, aftermath };
}
