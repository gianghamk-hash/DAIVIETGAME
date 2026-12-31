import { deepFreeze } from '../DataUtils.js';

/**
 * Chương 26–28 · Hậu truyện mở rộng tuyến Hải Vân, tuyến Đường Môn Vân Đồn và Đại Hội Tân Kỷ Nguyên
 * Đợt 3 (v9.9.6): Nâng toàn bộ 30 hồi lên 5 câu/hồi, bổ sung xung đột hậu chiến thực tế
 * (đầu cơ lưu huỳnh Hải Vân, nội gián thương cảng Vân Đồn, tranh luận Hiến Chương Ngũ Viện)
 * và 2 lựa chọn rẽ nhánh cho mỗi chương.
 */
const CHAPTER_DEFS = [
  {
    number: 26,
    title: 'Hải Vân Linh Mạch',
    goal: 'Cùng Nguyệt Linh, Ngô Sách, Bách Bộ và các y sư Nga Mi ổn định linh mạch đèo Hải Vân, chặn đám đầu cơ lợi dụng khí độc ép dân bán đất.',
    summary: 'Nhận linh điệp cầu cứu từ đỉnh Hải Vân, Trần Phong dẫn đội ngược đèo vừa khóa khe lưu huỳnh sau dư chấn Huyết Nguyệt, vừa lật mặt toán thương nhân đầu cơ đang giấu mặt trong sương mù.',
    scene: 'haivan_pass',
    level: 26,
    episodes: [
      {
        ep: 1,
        title: 'Bức thư linh điệp từ đỉnh Hải Vân',
        location: 'Đầu dốc Hải Vân · Sương trắng giăng kín',
        battle: false,
        lines: [
          ['Người kể', 'Đoàn người vừa tới chân đèo Hải Vân thì mùi lưu huỳnh nồng hắc đã xộc thẳng vào mũi. Ven đường mòn, mấy hộ dân gồng gánh đồ đạc chạy xuống núi với vẻ mặt hớt hải.'],
          ['Mai Tước', '(Chặn hỏi một bác tiều phu rồi quay lại nói gọn với Phong) Không chỉ có khe khí tự nhiên đâu. Dân bản bảo mấy hôm nay có bọn lạ mặt mặc áo tơi đen tới gạ mua rẻ sạch đất vườn quanh đèo ngay khi sương độc vừa bốc lên.'],
          ['Lôi Nam', '(Gõ nhẹ chuôi kiếm xuống đá, nhướng mày) Giặc ngoài vừa đuổi xong đã lòi ra lũ ăn xác thối trong nhà. Lên trạm thuốc gặp Nguyệt Linh trước đã.'],
          ['Trần Phong', '(Rút khăn vải sạch nhúng nước suối đưa cho cả nhóm bịt mũi) Cứ lên thẳng đỉnh đèo. Trời mù thế này mà có kẻ dám chui vào vùng khí độc mua đất, chắc chắn chúng nắm rõ lối đi không kém gì người bản địa.'],
          ['Người kể', 'Bóng núi Hải Vân hiện ra mờ đục trong màn hơi trắng lạnh, báo hiệu chuyến đi này sẽ chẳng yên ả như một cuộc khảo sát địa mạch thông thường.']
        ],
        objective: 'Vượt dốc chân đèo Hải Vân tới điểm hẹn với đội y sư.'
      },
      {
        ep: 2,
        title: 'Mười hai trạm thuốc giữa màn sương trắng',
        location: 'Trạm y quán Hải Vân · Lều cách ly khí độc',
        battle: false,
        lines: [
          ['Người kể', 'Trước trạm y quán dựng sát vách đá, Tịnh Không Sư Thái cùng Trúc Yên Y Sư đang chia từng bát nước lá gừng ấm cho hơn ba chục người dân bị sặc hơi lưu huỳnh.'],
          ['Tịnh Không Sư Thái', 'Hơi độc không đủ làm chết người ngay, nhưng hít quá hai canh giờ là phổi rát bỏng, ho ra máu. Mấy hôm nay thương binh cũ vừa khỏe lại, nay lại thêm dân bản ngộ độc.'],
          ['Trúc Yên Y Sư', '(Đưa cho Phong một mảnh giấy dầu ám khói vàng) Ta vừa gạn được thứ bột này từ nước mưa đọng trên mái lều. Không phải khí đất tự nhiên hết đâu — có kẻ trộn thêm bột diêm sinh đốt ngay khe gió để ép sương tràn xuống làng nhanh hơn.'],
          ['Trần Phong', '(Ngửi nhẹ mảnh giấy dầu, sắc mặt tối hẳn lại) Đốt mồi khói đuổi dân đi để gom đất. Đúng bài của đám con buôn Vạn Lợi ngày trước.'],
          ['Mai Tước', 'Vậy ta vừa phải khóa mạch đất, vừa phải tóm cho được bọn đốt lò dưới khe núi.']
        ],
        objective: 'Nắm tình hình thương bệnh nhân và manh mối diêm sinh tại trạm thuốc.'
      },
      {
        ep: 3,
        title: 'Đài thiên văn và cuộn đồ cổ Trường Sơn',
        location: 'Đài quan trắc Hải Vân · Thạch thất cũ',
        battle: false,
        lines: [
          ['Người kể', 'Trong thạch thất trên đỉnh đèo, Ngô Sách trải rộng bản vẽ địa mạch cũ cùng Trường Sơn Kiếm Tôn. Trên tấm bản đồ da dê, ba chấm mực đỏ chạy dọc theo đúng hẻm đá hướng thẳng xuống các bản làng phía Nam.'],
          ['Ngô Sách', 'Dư chấn đêm Huyết Nguyệt làm dịch chuyển đá nền ở ba nút khí này. Nếu khóa cứng một lượt mà không mở van xả ở sườn Bắc, áp suất dồn lại sẽ làm sập cả đoạn đường mòn chính qua đèo.'],
          ['Trường Sơn Kiếm Tôn', 'Ta đã dò xong khe đá phía Bắc — có dấu chân người mang ủng đinh đi lại trong hai đêm gần nhất. Kẻ phá mạch không phải dã thú.'],
          ['Trần Phong', 'Vậy chia hai mũi rõ ràng: tôi đi cùng Bách Bộ dọn sạch bọn cản đường trên vách đá, còn Ngô Sách với tiền bối giữ đài quan trắc tính nhịp mở van xả.'],
          ['Ngô Sách', 'Chốt vậy đi. Nhớ đừng đánh sập cột đá mốc ở khe thứ hai — gãy cột đó là mất luôn điểm neo trận pháp.']
        ],
        objective: 'Đối chiếu bản đồ địa mạch với Ngô Sách và Trường Sơn Kiếm Tôn.'
      },
      {
        ep: 4,
        title: 'Mở đường vách đá cùng Thần Cung Bách Bộ',
        location: 'Hẻm đá sườn Bắc Hải Vân',
        battle: true,
        enemyId: 'tay_sai',
        lines: [
          ['Người kể', 'Vừa rẽ vào hẻm đá sườn Bắc, hai mũi tên bắn chặn bất ngờ cắm phập xuống đất ngay trước mũi giày Trần Phong. Trên gờ đá cao, hơn chục tên võ sĩ đánh thuê mặc áo tơi đen đang đứng canh mấy lò đốt lưu huỳnh cháy âm ỉ.'],
          ['Bách Bộ', '(Kéo căng dây cung tre, mắt nheo lại xuyên qua lớp sương) Ba tên nỏ thủ trên mỏm đá trái, sáu tên đao phủ dưới hẻm. Trần Phong cứ ép sát vào vách, tôi khóa sạch tầm bắn trên cao cho.'],
          ['Trần Phong', '(Hạ thấp trọng tâm bám sát gờ đá, giọng lạnh) Bắt sống ít nhất một tên để khai ra kẻ đứng sau. Đừng để chúng đập vỡ hũ diêm sinh!'],
          ['Lôi Nam', 'Để ta chặn lối rút phía sau hẻm. Hôm nay xem chúng chạy đường nào.'],
          ['Người kể', 'Tiếng dây cung bật rít giữa khe núi, mở màn trận đánh dọn sạch ổ đốt khói độc trên sườn Bắc.']
        ],
        objective: 'Đánh tan toán lính đánh thuê bảo vệ lò đốt lưu huỳnh.'
      },
      {
        ep: 5,
        title: 'Bạch Liên Châm Sư và phép giải hơi lưu huỳnh',
        location: 'Khe gió thứ hai · Lều sơ tán tạm',
        battle: false,
        lines: [
          ['Người kể', 'Dập xong mấy lò đốt lậu, cả nhóm mới phát hiện tên cầm đầu trước khi chạy đã kịp chọc vỡ một bầu dầu lưu huỳnh ngay miệng khe gió. Luồng khí vàng đặc quánh bắt đầu tràn xuống chân đèo, nơi vẫn còn hai xóm nhỏ chưa kịp rời đi.'],
          ['Bạch Liên Châm Sư', 'Ta với Thanh Tâm đã châm cứu ổn định được cho các ca ở trạm trên, nhưng nếu luồng khí kia tràn xuống xóm dưới trong một khắc nữa, người già với trẻ nhỏ không chịu nổi đâu!'],
          ['Thanh Tâm', 'Bột thảo dược trung hòa chỉ đủ rải chặn một nửa bề rộng khe gió — muốn chặn hết phải có người chui xuống gạt sập nắp đá, hoặc phải dồn toàn lực sơ tán dân trước.'],
          ['Trần Phong', '(Nhìn xuống dải mái nhà mờ mờ dưới chân đèo rồi quay lại nhìn toán tàn quân đang chạy về phía kho dầu thứ hai) Không kịp làm cả hai cùng lúc đâu. Phải chọn dứt khoát ngay bây giờ.'],
          ['Mai Tước', 'Huynh quyết đi, Phong. Hướng nào ta cũng theo sát.']
        ],
        choices: [
          { id: 'ch26_evacuate_first', text: 'Dồn toàn lực sơ tán sạch hai xóm dưới chân đèo trước khi quay lại bịt khe khí.', karma: 2 },
          { id: 'ch26_strike_warehouse', text: 'Đuổi thẳng tới kho dầu thứ hai bắt kẻ chủ mưu, chặn nguồn độc từ gốc.', karma: -1 }
        ],
        objective: 'Quyết định phương án ứng phó luồng khí độc tràn xuống chân đèo.'
      },
      {
        ep: 6,
        title: 'Điểm trấn mạch đầu tiên và ánh sáng Linh Điệp',
        location: 'Bệ đá Cổ Trận · Sườn giữa Hải Vân',
        battle: false,
        lines: [
          ['Người kể', 'Chập tối, khi bầu trời trên đỉnh đèo hửng sáng sau cơn gió lớn, Nguyệt Linh đứng giữa bệ đá cổ trận bị nứt đôi, hai tay kết ấn gọi đàn linh điệp trắng xoay vòng đo độ lệch của mạch khí.'],
          ['Nguyệt Linh', '(Trán lấm tấm mồ hôi) Mạch khí ở đây hung hơn ta tưởng nhiều, Phong à. Lũ đầu cơ kia đào trộm đá nền để lấy quặng lưu huỳnh, làm rạn luôn cả đường dẫn chính của cổ trận.'],
          ['Trần Phong', '(Ngồi xổm kiểm tra vết đục mới toanh trên phiến đá xanh) Tham vài nén bạc mà suýt kéo sập cả con đèo. Nàng giữ nhịp linh điệp đi, ta với Lôi Nam kê lại mấy khối đá chèn.'],
          ['Nguyệt Linh', 'Cẩn thận đấy — khi đá khít vào khớp, luồng khí nén bên dưới sẽ dội ngược lên rất mạnh.'],
          ['Trần Phong', '(Siết lại dải băng vải quanh cổ tay) Ta quen chịu đòn phản lực rồi. Cứ hô nhịp là ta đẩy.']
        ],
        objective: 'Kê lại đá nền và ổn định điểm trấn mạch đầu tiên cùng Nguyệt Linh.'
      },
      {
        ep: 7,
        title: 'Thiên Hương Thánh Nữ kết trận dược thảo',
        location: 'Vườn thuốc cổ dưới tán thông Hải Vân',
        battle: false,
        lines: [
          ['Người kể', 'Ngay dưới tầng đá thứ hai, Thiên Hương Thánh Nữ và Tố Tâm Liên Sứ cho đun liền sáu vạc lớn lá sả, ngải cứu và thanh hao — làn khói thơm dịu bay lên quấn lấy tầng sương trắng, trung hòa dần mùi khét của lưu huỳnh.'],
          ['Thiên Hương Thánh Nữ', 'Thuốc không chữa được lòng tham của con người, nhưng ít nhất giữ được lá phổi sạch cho bà con trở về nhà.'],
          ['Tố Tâm Liên Sứ', 'Trần Phong xem kìa — đàn chim rừng bắt đầu bay lại qua rặng thông rồi. Chứng tỏ lớp khí độc tầng thấp đã loãng hẳn.'],
          ['Trần Phong', '(Hít một hơi dài không còn cảm giác rát cổ) Có các sư cô ở đây, đánh trận hay giữ dân đều yên tâm gấp đôi.'],
          ['Mai Tước', '(Đi từ phía vách đá tới, tay cầm xấp khế ước thu giữ được) Ta lục được sổ nợ của đám thương nhân đầu cơ rồi — đứng sau chúng là một tay buôn dầu cũ từng có chân ở thương cảng Vân Đồn.']
        ],
        objective: 'Hoàn tất lớp khói thảo dược thanh lọc và thu giữ manh mối Vân Đồn.'
      },
      {
        ep: 8,
        title: 'Khảo nghiệm lõi cổ trận Hải Vân',
        location: 'Lõi Cổ Trận · Đỉnh mây Hải Vân',
        battle: true,
        boss: true,
        enemyId: 'huyen_anh_ho_cong',
        lines: [
          ['Người kể', 'Khi phiến đá cuối cùng khớp vào lõi cổ trận, một luồng khí tụ nặng nề bất ngờ cuộn xoáy tạo thành bóng hộ trận cổ xưa chắn ngang bệ đá. Huyền Cơ Tử đứng ngoài vòng tròn đá nheo mắt quan sát.'],
          ['Huyền Cơ Tử', 'Đừng hoảng. Đó là tàn dư khí mạch tự vệ của cổ trận Hải Vân — phải đánh tan luồng khí nghẽn này thì dòng mạch mới thông lại được.'],
          ['Ngô Sách', 'Nhưng sức dội từ lõi trận rất lớn. Hoặc Phong trực tiếp gánh nhịp chia tải cùng Nguyệt Linh, hoặc để ta đóng cọc đá trấn cứng từ ngoài rồi đánh phá dần.'],
          ['Trần Phong', '(Bước thẳng vào vòng gió xoáy, ánh mắt bình tĩnh) Đóng cọc cứng dễ làm nứt lại vách đá phía Nam. Để ta vào giữa đón đòn trước — có gì Ngô Sách khóa nhịp sau lưng.'],
          ['Người kể', 'Luồng khí xoáy rít lên giữa đỉnh đèo mây phủ, cuộc khảo nghiệm cuối cùng của cổ trận Hải Vân chính thức bắt đầu.']
        ],
        choices: [
          { id: 'ch26_share_load', text: 'Tự mình bước vào tâm trận chia tải phản chấn cùng Nguyệt Linh.', karma: 2 },
          { id: 'ch26_stone_lock', text: 'Phối hợp với Ngô Sách đóng cọc đá trấn mạch từ vòng ngoài cho an toàn.', karma: 0 }
        ],
        objective: 'Đánh tan khí nghẽn trong lõi cổ trận Hải Vân.'
      },
      {
        ep: 9,
        title: 'Linh mạch hồi sinh trên đèo mây',
        location: 'Sườn Nam Hải Vân · Nắng sớm sau sương',
        battle: false,
        lines: [
          ['Người kể', 'Sáng hôm sau, lớp sương vàng đục biến mất không còn dấu vết. Nắng sớm chiếu thẳng xuống biển xanh phía dưới chân đèo, mấy hộ dân đầu tiên đã bắt đầu gánh đồ quay lại bản cũ.'],
          ['Nguyệt Linh', '(Đưa tay đón một cánh linh điệp trắng bay lượn nhẹ nhàng) Mạch khí êm lại hoàn toàn rồi. Phải mất thêm một mùa mưa nữa cây cỏ quanh khe đá mới xanh lại như cũ, nhưng nguy cơ sập đèo đã qua.'],
          ['Sen Non Gánh Thuốc', '(Vui vẻ buộc lại gùi lá thuốc mới hái) Bà con dưới xóm vừa mang cả rổ khoai luộc lên cảm ơn trạm thuốc đó. Không ai phải bỏ nhà đi nữa rồi.'],
          ['Lôi Nam', 'Còn mấy tên đầu cơ kia thì sao? Giao hết cho quan phủ địa phương rồi chứ?'],
          ['Trần Phong', 'Giao đủ người lẫn khế ước rồi. Nhưng cái tên đứng sau sổ sách của chúng ở Vân Đồn thì chưa xong đâu.']
        ],
        objective: 'Chứng kiến đèo Hải Vân hồi sinh và bàn giao hồ sơ đám đầu cơ.'
      },
      {
        ep: 10,
        title: 'Bức mật thư mới từ thương cảng Vân Đồn',
        location: 'Trạm thư Hải Vân · Đường ra biển lớn',
        battle: false,
        lines: [
          ['Người kể', 'Chưa kịp nghỉ trọn một ngày trên đèo, chim bồ câu của Đường Môn đã đáp xuống vai Mai Tước với ống tre gắn sáp đỏ — dấu hiệu khẩn cấp nhất của thương cảng Vân Đồn.'],
          ['Mai Tước', '(Đọc nhanh mảnh giấy nhỏ, sắc mặt lạnh đi) Yên Vũ Thiên Cơ báo về: đêm qua xưởng cơ quan ngoài bến Vân Đồn bị đột nhập. Bản vẽ phao dẫn luồng và chốt cầu tàu đã bị đánh cắp một nửa.'],
          ['Lôi Nam', 'Đánh cắp bản vẽ cầu tàu? Bọn hải tặc bên ngoài tự dưng đâu có biết bản vẽ để ở ngăn nào mà vào lấy như chỗ không người thế?'],
          ['Trần Phong', '(Nhìn lại mẩu giấy khế ước thu được ở Hải Vân, khẽ bật tách nắp chiếc bật lửa trong túi áo) Có nội gián ngay trong thương cảng — và khả năng cao là cùng một dây với đám đầu cơ trên đèo này.'],
          ['Mai Tước', 'Thuyền nhanh ngoài vịnh đã chờ sẵn rồi. Đi Vân Đồn ngay đêm nay, Phong.']
        ],
        objective: 'Lên thuyền nhanh hướng về thương cảng Vân Đồn, mở sang Chương 27.'
      }
    ]
  },
  {
    number: 27,
    title: 'Vân Đồn Bát Quái',
    goal: 'Cùng Mai Tước, Đường Môn và đội thủy thủ bến sông vạch mặt nội gián thương hội, bảo vệ thương cảng Vân Đồn trước băng hải tặc cướp bản vẽ cơ quan.',
    summary: 'Sương muối dày đặc phủ kín thương cảng Vân Đồn. Trần Phong và Mai Tước phải vừa đấu trí lùng kẻ bán đứng bản vẽ cơ quan Đường Môn ngay trong bến, vừa giăng Bát Quái Cơ Quan Trận đón lõng hạm thuyền hải tặc.',
    scene: 'willow_ferry',
    level: 27,
    episodes: [
      {
        ep: 1,
        title: 'Sương muối phủ kín bến Vân Đồn',
        location: 'Thương cảng Vân Đồn · Xưởng cơ quan Đường Môn',
        battle: false,
        lines: [
          ['Người kể', 'Sương muối từ biển tràn vào phủ trắng cả dãy cầu tàu gỗ Vân Đồn. Trong xưởng cơ quan Đường Môn, chốt khóa đồng trên tủ bản vẽ không hề bị cạy phá — nó được mở bằng đúng chìa thật.'],
          ['Yên Vũ Thiên Cơ', '(Chỉ vào ổ khóa còn nguyên vẹn) Cả xưởng này chỉ có bốn người giữ chìa phụ. Kẻ lấy nửa tập bản vẽ cơ quan không phải trộm vãng lai.'],
          ['Đường Thập Nhị', 'Đám hải tặc buồm đen lảng vảng ngoài đảo đá suốt tuần nay, giờ lại có sơ đồ chốt cầu tàu trong tay — chỉ cần chờ đêm sương dày là chúng áp sát đốt sạch kho gạo.'],
          ['Trần Phong', '(Quan sát vệt bùn mặn dính mờ trên bậc cửa xưởng) Đừng vội đánh động bốn người giữ chìa. Cứ giữ lịch trực như bình thường để xem ai là kẻ sốt ruột liên lạc ra ngoài trước.'],
          ['Mai Tước', 'Ta sẽ nhờ đám trẻ ở chợ cảng bám sát từng bước chân quanh bến đêm nay.']
        ],
        objective: 'Khám nghiệm xưởng cơ quan và khoanh vùng nghi phạm nội gián.'
      },
      {
        ep: 2,
        title: 'Mạng lưới tin tức chợ cảng',
        location: 'Chợ cá Vân Đồn · Quán nước đầu bến',
        battle: false,
        lines: [
          ['Người kể', 'Giữa tiếng rao bán cá sớm ồn ào ở chợ cảng, Mận Chua Tung Đá và Tiểu Sáo lách qua từng sạp hàng như hai con sóc, chẳng mấy chốc đã mang về tin nóng đặt lên bàn trà của Phong.'],
          ['Mận Chua Tung Đá', 'Tối qua gã thư ký kho số ba lén lút ra ghềnh đá phía Đông thả hai chiếc đèn lồng bọc vải xanh. Em ném thử hòn sỏi dọa một cái, hắn giật mình đánh rơi cả tờ giấy ghi giờ đổi ca gác.'],
          ['Tiểu Sáo', '(Trải mảnh giấy nhăn nhúm ra bàn) Chữ trên này khớp nét mực của người chép sổ kho gạo. Hắn hẹn đêm mai khi thủy triều lên cao nhất sẽ tắt đèn hải đăng trong nửa khắc.'],
          ['Trần Phong', '(Khẽ gõ ngón tay xuống mặt bàn gỗ) Tắt đèn hải đăng để thuyền buồm đen luồn qua bãi đá ngầm. Khá đấy — may mà có hai đứa mắt tinh hơn cả lính gác.'],
          ['Mai Tước', 'Bây giờ ta nắm đằng chuôi rồi. Tùy huynh chọn: bắt nóng tên thư ký ngay bây giờ, hay tương kế tựu kế cho hắn tiếp tục gửi tín hiệu giả để hốt trọn ổ ngoài vịnh.']
        ],
        objective: 'Thu thập bằng chứng mật hiệu của kẻ nội gián từ mạng lưới chợ cảng.'
      },
      {
        ep: 3,
        title: 'Bẫy mây trên bờ và luồng lạch dưới nước',
        location: 'Ghềnh đá phía Đông · Cầu tàu số ba',
        battle: false,
        lines: [
          ['Người kể', 'Bên ghềnh đá phía Đông, Vân Rổ Đan Bẫy cùng A Lụa đang kéo lưới mây giấu dưới mặt nước nông — thứ bẫy đơn giản của ngư dân nhưng đủ quấn cứng bánh lái bất kỳ chiếc thuyền chiến nào đi chệch luồng.'],
          ['Vân Rổ Đan Bẫy', 'Lưới mây ngâm nước mặn dai hơn cả dây thừng gai. Chỉ cần thuyền chúng chui vào luồng hẹp là khỏi xoay mũi.'],
          ['A Lụa', 'Em đã kiểm lại độ sâu lúc triều lên rồi. Nhưng nếu thả cho chúng vào tận trong cầu tàu mới đánh thì rủi ro cho mấy thuyền dân đậu gần đó cũng cao hơn.'],
          ['Trần Phong', '(Nhìn ra màn sương dày ngoài cửa vịnh, cân nhắc kỹ hai phương án) Đánh gọn một trận để dứt hẳn hậu họa, hay khóa chặt nội gián ngay trên bờ để giữ tuyệt đối an toàn cho thuyền dân — chọn cách nào cũng phải chuẩn bị đường lui.'],
          ['Mai Tước', 'Ta đã dời xong thuyền dân sang vũng phía Tây rồi. Huynh chốt phương án đi để cả bến triển khai.']
        ],
        choices: [
          { id: 'ch27_fake_blueprint', text: 'Tương kế tựu kế, thả bản vẽ giả nhử thẳng thuyền chỉ huy hải tặc vào rọ lưới mây.', karma: 1 },
          { id: 'ch27_arrest_insider', text: 'Bắt giữ tên nội gián ngay trên bến trước khi tàu địch kịp tiếp cận kho gạo.', karma: 2 }
        ],
        objective: 'Chốt kế hoạch đánh chặn và bố trí bẫy nước cùng Vân Rổ, A Lụa.'
      },
      {
        ep: 4,
        title: 'Đánh chặn toán hải tặc trinh sát',
        location: 'Cầu gỗ ngoài cảng Vân Đồn · Đêm sương dày',
        battle: true,
        enemyId: 'tay_sai',
        lines: [
          ['Người kể', 'Nửa đêm, ba chiếc xuồng nhỏ tắt đèn lặng lẽ trườn qua màn sương muối áp sát chân cầu tàu số ba. Hơn chục tên hải tặc ngậm dao bám cột gỗ trèo lên định cắt dây đèn hiệu.'],
          ['Hải Âu Phi Tiêu', '(Phóng liên tiếp ba mũi phi tiêu cắm phập vào mái chèo xuồng đầu) Bọn trinh sát tới sớm hơn nửa khắc. Mai Tước, cắt lối rút phía mũi tàu.'],
          ['Mai Tước', 'Biết ngay chúng không chịu ngồi yên chờ giờ hẹn mà. Phong, ép chúng dồn về phía lưới mây.'],
          ['Trần Phong', '(Nhảy từ trên thùng gỗ xuống chắn ngang đầu cầu, giọng gọn) Khóa chặt đầu cầu này. Không để một tên nào bơi ngược ra báo tin cho tàu mẹ.'],
          ['Người kể', 'Ánh đuốc bất ngờ bừng sáng dọc cầu tàu, soi rõ từng khuôn mặt hoảng loạn của toán trinh sát hải tặc.']
        ],
        objective: 'Đánh chặn toán hải tặc trinh sát xâm nhập cầu tàu.'
      },
      {
        ep: 5,
        title: 'Độc phấn trên buồm đen và bàn tay giải độc',
        location: 'Kho dược liệu bến cảng · Chốt tiền phương',
        battle: false,
        lines: [
          ['Người kể', 'Trói gọn đám trinh sát xong, mấy thủy thủ gác cầu tàu bỗng thấy mắt cay xè và chân tay tê cứng — đám hải tặc đã tẩm một lớp phấn độc màu tro trên cánh buồm và mũi dao để đánh gục lính gác.'],
          ['Đỗ Quyên Huyền Châm', '(Châm nhanh hai mũi kim bạc lên vai người thủy thủ rồi nhíu mày) Thứ độc phấn này pha từ nọc cá nóc biển với nhựa lá độc — giống hệt kiểu độc của đám tàn dư Huyết Sát từng bán ra vùng duyên hải.'],
          ['Lý Độc Thủ', '(Ném một nắm bột thảo mộc vào chậu nước muối nóng) Không làm khó được lão đâu. Lấy khăn thấm nước này bịt mặt, còn lại đưa ta rải thẳng lên mấy cuộn lưới — lát nữa bọn chúng tự nếm mùi độc của mình.'],
          ['Trần Phong', 'Vậy bọn hải tặc này không chỉ cướp bản vẽ để buôn lậu — chúng đang gom lại tàn dư cũ hòng phá tuyến lương thực của Đại Việt.'],
          ['Mai Tước', 'Thế thì đêm nay càng không thể để chiếc thuyền chỉ huy nào chạy thoát khỏi vịnh.']
        ],
        objective: 'Giải độc phấn cho đội thủy thủ và chuẩn bị thuốc chống độc.'
      },
      {
        ep: 6,
        title: 'Phi Thiên Đạo Tặc đột nhập thuyền chỉ huy',
        location: 'Mũi thuyền chỉ huy hải tặc ngoài cửa vịnh',
        battle: false,
        lines: [
          ['Người kể', 'Lợi dụng màn sương muối dày đặc, Phi Thiên Đạo Tặc bám theo dây neo leo thẳng lên mạn thuyền chỉ huy của băng hải tặc. Chỉ sau nửa nén hương, bóng người áo đen đã đáp nhẹ xuống cầu tàu, ném cho Trần Phong cuộn giấy da dê còn dính sáp đỏ.'],
          ['Phi Thiên Đạo Tặc', '(Cười khẩy phủi bụi nước muối trên tay áo) Nửa tập bản vẽ cơ quan bị đánh cắp đây, kèm thêm tờ danh sách mấy tên lái buôn ở kinh thành góp vốn thuê bọn hải tặc này. Coi như ta trả xong món nợ cũ với Đường Môn nhé.'],
          ['Trần Phong', '(Đón lấy cuộn bản vẽ, kiểm nhanh nét chữ rồi ngẩng lên gật đầu) Làm việc sạch sẽ đấy, Phi Thiên. Tờ danh sách này còn giá trị hơn cả đống hàng trên tàu chúng.'],
          ['Phi Thiên Đạo Tặc', 'Tiện tay ta tháo luôn hai chốt bánh lái phụ của tàu chỉ huy rồi. Lát nữa chúng mà muốn quay đầu chạy ra biển lớn là chỉ có nước xoay tròn tại chỗ thôi.'],
          ['Mai Tước', 'Đủ điều kiện rồi. Ra hiệu cho Đường Thập Nhị kích hoạt cơ quan cầu tàu.']
        ],
        objective: 'Thu hồi bản vẽ cơ quan và tờ danh sách kẻ đứng sau từ Phi Thiên.'
      },
      {
        ep: 7,
        title: 'Bát Quái Cơ Quan Trận trên cầu tàu',
        location: 'Xưởng cơ quan & Cầu xoay thương cảng Vân Đồn',
        battle: false,
        lines: [
          ['Người kể', 'Khi ba chiếc thuyền lớn của băng hải tặc vừa ùa vào cửa cảng theo ánh đèn giả, Đường Thập Nhị, Thiết Yến và Yên Vũ Thiên Cơ đồng loạt kéo cần gạt bằng đồng. Cả hệ thống cầu xoay và nỏ dây quanh bến lập tức chuyển nhịp.'],
          ['Đường Thập Nhị', 'Cầu số hai xoay ngang khóa cửa vịnh. Nỏ lưới bắn ngang cột buồm — đừng bắn thủng thân tàu kẻo chìm mất hàng hóa bến cảng.'],
          ['Thiết Yến', '(Giữ chặt trục bánh răng sắt đang quay rít lên) Khớp sắt mới rèn ở lò Thợ Bảy chịu lực ngon ơ. Cả ba chiếc thuyền buồm đen đều bị kẹt cứng giữa cầu xoay rồi!'],
          ['Yên Vũ Thiên Cơ', 'Thế trận Bát Quái trên bến đã khép kín. Giờ chỉ còn chờ nhóm tiền tuyến lên boong bắt tên thủ lĩnh.'],
          ['Trần Phong', 'Lên tàu thôi anh em. Đánh gọn trước khi sương tan.']
        ],
        objective: 'Kích hoạt Bát Quái Cơ Quan Trận khóa chặt hạm thuyền hải tặc.'
      },
      {
        ep: 8,
        title: 'Quyết chiến trên thương cảng Vân Đồn',
        location: 'Boong tàu chỉ huy hải tặc · Cửa vịnh Vân Đồn',
        battle: true,
        boss: true,
        enemyId: 'tay_sai',
        lines: [
          ['Người kể', 'Thấy đường rút ra biển bị cầu xoay bịt kín, tên thủ lĩnh hải tặc rút đôi đao răng cưa dẫn hơn hai chục tên liều mạng tràn lên boong tàu chính hòng đốt kho thuốc súng mở đường máu.'],
          ['Bảy Cò Giữ Bến', '(Vung mái chèo gỗ lim gạt phăng bó đuốc đang ném tới) Đừng hòng đốt một tấm ván nào ở bến Vân Đồn này. Mấy tay thủy thủ theo ta giữ chặt khoang dưới!'],
          ['Trần Phong', '(Lao thẳng qua dây chằng buồm xuống trước mặt tên thủ lĩnh, mắt dán chặt vào thế chân loạng choạng trên sàn ướt của hắn) Đuốc tắt rồi, bánh lái gãy rồi, nội gián trên bờ cũng khai sạch rồi. Hạ đao xuống hay muốn thử gãy tay?'],
          ['Lôi Nam', 'Nói nhiều với lũ này làm gì đệ. Đập cho chúng tỉnh rượu biển đi.'],
          ['Người kể', 'Sóng vỗ ầm ầm vào mạn thuyền khi cả hai bên lao vào trận đánh dứt điểm trên boong tàu chỉ huy.']
        ],
        objective: 'Đánh bại tên thủ lĩnh hải tặc và bảo vệ an toàn thương cảng Vân Đồn.'
      },
      {
        ep: 9,
        title: 'Thắp sáng ngọn hải đăng Vân Đồn',
        location: 'Đỉnh tháp hải đăng Vân Đồn · Rạng sáng',
        battle: false,
        lines: [
          ['Người kể', 'Rạng sáng, ánh lửa dầu trên đỉnh tháp hải đăng Vân Đồn bùng sáng trở lại, xua tan lớp sương muối nặng nề. Dưới chân tháp, tên thư ký nội gián cùng đám hải tặc bị trói gọn thành một hàng dài trước mắt hàng trăm thương nhân và ngư dân.'],
          ['Mai Tước', '(Đứng cạnh ngọn lửa hải đăng, gió biển thổi tung vạt áo đỏ) Đường biển Vân Đồn sạch bóng rồi. Giờ chỉ còn cách xử lý tên nội gián và đám hàng binh này cho hợp tình hợp lý.'],
          ['Thiên Âm Thánh Sứ', 'Dân bến cảng đang nhìn vào cách chúng ta xử vụ đầu tiên thời bình. Nặng tay quá thì hóa tàn nhẫn, nhẹ tay quá thì tháng sau lại có kẻ bán đứng bản vẽ.'],
          ['Trần Phong', '(Nhìn xuống đám thủy thủ đang tất bật vá lại đoạn lan can cầu tàu bị gãy) Pháp luật có khung của pháp luật, nhưng nợ làm hỏng bến của dân cũng phải tự tay mà sửa.'],
          ['Mai Tước', 'Huynh chọn cách nào thì ta ghi biên bản bàn giao cho công đường theo đúng hướng đó.']
        ],
        choices: [
          { id: 'ch27_public_trial', text: 'Giao toàn bộ nội gián và hải tặc cho công đường Vân Đồn xét xử công khai theo luật.', karma: 2 },
          { id: 'ch27_rebuild_harbor', text: 'Bắt chúng lao động sửa trọn cầu tàu, đền đủ thiệt hại cho dân rồi trục xuất khỏi bến.', karma: 0 }
        ],
        objective: 'Thắp sáng lại hải đăng và chốt phương án xử lý vụ nội gián Vân Đồn.'
      },
      {
        ep: 10,
        title: 'Thiệp mời Đại Hội Võ Lâm Tân Kỷ Nguyên',
        location: 'Bến tàu Vân Đồn · Khởi hành về Thăng Long',
        battle: false,
        lines: [
          ['Người kể', 'Trước khi thuyền nhổ neo quay về kinh thành, Yên Vũ Thiên Cơ trao tận tay Trần Phong tấm thiệp đỏ in dấu chung của cả năm võ viện — thư triệu tập Đại Hội Võ Lâm Tân Kỷ Nguyên tại Thăng Long.'],
          ['Yên Vũ Thiên Cơ', 'Cả năm viện lẫn các trấn đều đã gửi đại biểu về kinh. Nhưng có một chuyện đang tranh cãi rất gắt trước giờ khai hội: nhiều người muốn tôn huynh làm Minh Chủ thống nhất toàn võ lâm Đại Việt.'],
          ['Mai Tước', '(Liếc nhìn Phong, giọng nửa đùa nửa thật) Minh Chủ võ lâm đấy nhé. Nghe oai không?'],
          ['Trần Phong', '(Lắc đầu cười nhạt, cất tấm thiệp vào ngực áo) Một mình Trịnh Nghiêm cầm quyền đã đủ suýt đẩy cả nước xuống hố rồi. Muốn Đại Việt yên lâu dài thì càng không thể dồn hết quyền lực vào tay một người — kể cả là ta.'],
          ['Người kể', 'Cánh buồm trắng căng gió ngược dòng sông Hồng, đưa cả nhóm trở về Thăng Long cho chương cuối cùng của kỷ nguyên mới.']
        ],
        objective: 'Nhận thiệp mời Đại Hội Võ Lâm và trở về Thăng Long sang Chương 28.'
      }
    ]
  },
  {
    number: 28,
    title: 'Tứ Hải Quy Tâm',
    goal: 'Cùng 61 đồng hành tham dự Đại Hội Võ Lâm Tân Kỷ Nguyên, chốt Hiến Chương Ngũ Viện để không bao giờ lặp lại bi kịch độc quyền quyền lực.',
    summary: 'Tại Thăng Long, sáu mươi mốt đồng hành hội ngộ trong Đại Hội Võ Lâm Tân Kỷ Nguyên. Trần Phong phải đưa ra lựa chọn cuối cùng cho Hiến Chương Ngũ Viện và khép lại hành trình bằng một cái kết bình dị, trọn vẹn.',
    scene: 'thang_long_square',
    level: 28,
    episodes: [
      {
        ep: 1,
        title: 'Thăng Long đón quần hùng bốn phương',
        location: 'Cổng Bắc Thăng Long · Quảng trường Đại Hội',
        battle: false,
        lines: [
          ['Người kể', 'Cổng Bắc Thăng Long treo kín cờ hiệu của năm võ viện xen lẫn băng rôn các phường thợ, y quán và thương hội. Nhưng khác với bầu không khí căng thẳng đầy sát khí của Đại Hội năm ngoái, ngoài cổng hôm nay không còn lính gác kiểm thẻ gỗ đỏ.'],
          ['Vệ Thanh', '(Đứng bên cổng chào đón đoàn thuyền vừa cập bến, cười hiền) Về kịp giờ rồi đấy Phong. Cả sáu mươi mốt người mình đi cùng từ Tây Bắc, Chương Dương, Hải Vân tới Vân Đồn đã có mặt gần đủ rồi.'],
          ['Nguyệt Ảnh Kiếm Cơ', 'Chỉ có điều trong đại sảnh đang tranh luận sôi nổi lắm. Phái cũ vẫn muốn bầu một vị Minh Chủ cầm cờ chung, còn mấy viện trẻ thì đòi lập Hội Đồng luân phiên.'],
          ['Trần Phong', '(Chỉnh lại cổ áo vải gọn gàng, không khoác giáp nặng) Tranh luận công khai trước mặt mọi người vẫn tốt hơn là âm thầm giấu dao sau lưng như trước. Vào nghe họ nói đã.'],
          ['Mai Tước', 'Ta đã để sẵn bản báo cáo vụ Hải Vân và Vân Đồn trên bàn nghị sự — đủ chứng cứ để mọi người thấy giữ thời bình cần gì nhất.']
        ],
        objective: 'Hội ngộ quần hùng tại Thăng Long và bước vào đại sảnh nghị sự.'
      },
      {
        ep: 2,
        title: 'Hiến Chương Ngũ Đại Võ Viện',
        location: 'Đại sảnh Nghị sự · Thăng Long',
        battle: false,
        lines: [
          ['Người kể', 'Giữa đại sảnh đông nghịt đại biểu năm viện và đại diện các trấn, Minh Khuê Kiếm Sử trải cuộn Hiến Chương Ngũ Đại Võ Viện dài ba thước lên bàn đá. Mọi ánh mắt đều đổ dồn về phía Trần Phong khi điều khoản về ngôi Minh Chủ vẫn đang để trống.'],
          ['Minh Khuê Kiếm Sử', 'Tất cả điều khoản về y quán, đường thư, cấm độc quyền thương mại đã thông qua. Chỉ còn mục cuối cùng: võ lâm thời bình nên lập Hội Đồng năm viện luân phiên có dân biểu giám sát, hay giữ một vị Tổng Điều Phối đứng đầu trong năm năm đầu tiên?'],
          ['Hùng Côn Đại Hiệp', '(Gõ nhẹ tay xuống bàn, giọng trầm ấm) Lão nói thật: nếu anh em bầu cậu làm Minh Chủ thì lão cũng bỏ phiếu thuận. Nhưng cậu là người hiểu rõ nhất cái giá của quyền lực tập trung.'],
          ['Trần Phong', '(Đứng dậy, giọng không cao nhưng rõ từng chữ) Chiến tranh cần một người hô lệnh để khỏi chậm nhịp. Nhưng thời bình mà để một người nắm hết cờ lệnh, ba mươi năm sau lại sinh ra một Trịnh Nghiêm khác thôi.'],
          ['Kha Vân', 'Vậy xin ngươi tự tay ký vào phương án cuối cùng của bản Hiến Chương này.']
        ],
        choices: [
          { id: 'ch28_council_rule', text: 'Bỏ hẳn ngôi Minh Chủ, lập Hội Đồng luân phiên năm viện có dân biểu giám sát.', karma: 2 },
          { id: 'ch28_interim_coord', text: 'Giữ chức Tổng Điều Phối luân phiên năm năm đầu để tránh chia rẽ rồi giải thể.', karma: 1 }
        ],
        objective: 'Đưa ra quyết định cuối cùng cho Hiến Chương Ngũ Đại Võ Viện.'
      },
      {
        ep: 3,
        title: 'Sân tập thế hệ trẻ của Kim Cang Thánh Mẫu',
        location: 'Võ trường tân đệ tử · Thăng Long',
        battle: false,
        lines: [
          ['Người kể', 'Rời đại sảnh nghị sự, Trần Phong đi ngang qua sân tập nơi hàng trăm thiếu niên từ các tỉnh đang luyện tấn cơ bản. Giữa sân, Kim Cang Thánh Mẫu cùng Hạc Nâu Tĩnh Tọa kiên nhẫn uốn từng thế vai, nhịp thở cho đám nhỏ.'],
          ['Kim Cang Thánh Mẫu', 'Đứng tấn cho vững vào. Học võ không phải để ra phố khoe mình đánh thắng mấy người, mà để lúc trời sập không quỵ gối bỏ chạy.'],
          ['Hạc Nâu Tĩnh Tọa', '(Mỉm cười gật đầu chào Phong) Nhìn lũ nhỏ hôm nay ta lại nhớ cậu hồi mới bước chân vào sân Ngũ Viện — cũng lấm lem bụi đất nhưng mắt sáng rực như thế này.'],
          ['Trần Phong', '(Ngồi xuống chỉnh nhẹ góc chân trụ cho một cậu bé đang loạng choạng) Hạ hông thấp xuống một tấc nữa nhóc. Đứng vững cái đã rồi hãy nghĩ chuyện ra đòn.'],
          ['Kim Cang Thánh Mẫu', 'Đấy, nghe vị sư huynh từng phá được Kim Cang Bất Hoại chỉ dạy mà nhớ lấy.']
        ],
        objective: 'Thăm sân tập tân đệ tử cùng Kim Cang Thánh Mẫu và Hạc Nâu.'
      },
      {
        ep: 4,
        title: 'Bếp lửa hậu phương và gánh hát thái bình',
        location: 'Sân hội bên ngoài quảng trường Thăng Long',
        battle: false,
        lines: [
          ['Người kể', 'Bên ngoài quảng trường, không khí náo nhiệt hẳn lên. Gánh hát Cẩm Tú dựng một sân khấu gỗ mộc diễn lại tích "Năm cánh cờ giữ đèo", còn Vũ Bình ngồi bên chiếc bàn nhỏ ghi sổ thu chi công khai cho quỹ cứu trợ gia đình thương binh.'],
          ['Cẩm Tú', '(Vừa trang điểm xong, vẫy tay gọi Phong) Tối nay gánh hát diễn vở mới, không tô hồng đâu nhé — giữ nguyên cả đoạn mấy anh em cãi nhau nảy lửa trong trại tị nạn đấy.'],
          ['Vũ Bình', '(Đẩy cặp kính lão lên sống mũi, cười hiền) Sổ sách quỹ hậu phương công khai tới từng đồng kẽm. Cả đời làm kế toán, lần đầu tiên ta thấy cầm bút nhẹ lòng đến thế.'],
          ['Trần Phong', 'Cứ giữ đúng sự thật mà diễn đi chị Cẩm Tú. Có cãi nhau, có sai lầm rồi sửa được mới giống người thật.'],
          ['Lôi Nam', 'Miễn đừng cắt đoạn ta một mình bẻ khóa cứu nhà ông thợ khóa là được!']
        ],
        objective: 'Ghé thăm gánh hát Cẩm Tú và quỹ hậu phương của Vũ Bình.'
      },
      {
        ep: 5,
        title: 'Đài tỉ thí hữu nghị · Hoa Lư và Trúc Lâm',
        location: 'Võ đài trung tâm Thăng Long',
        battle: true,
        enemyId: 'tay_sai',
        lines: [
          ['Người kể', 'Chiều xuống, tiếng trống hội vang rền quanh võ đài trung tâm. Thay vì những trận đấu loại khốc liệt tranh ngôi như năm trước, đại hội năm nay mở đài luận võ giao lưu giữa các viện — và Quy Tức Lão Nhân đích thân điểm tên Trần Phong lên mở màn.'],
          ['Quy Tức Lão Nhân', 'Nào tiểu tử, mấy tháng nay mải đi phá án với ký giấy tờ, để lão xem bộ pháp quyền cước thực chiến trộn nội công của cậu có bị gỉ sét đi chút nào chưa.'],
          ['Trần Phong', '(Nhảy gọn lên đài, cúi chào rồi đứng vào thế thủ quen thuộc) Cháu không dám khinh địch đâu tiền bối. Mời tiền bối chỉ giáo vài chiêu!'],
          ['Mai Tước', '(Đứng dưới đài khoanh tay cười khẽ) Đánh cho đẹp mắt vào nhé Phong, cả kinh thành đang xem đấy.'],
          ['Người kể', 'Tiếng trống khai đài vang dội, mở ra màn luận võ sảng khoái giữa hai thế hệ võ lâm.']
        ],
        objective: 'Tham dự trận luận võ hữu nghị cùng Quy Tức Lão Nhân.'
      },
      {
        ep: 6,
        title: 'Khúc rượu tương phùng của Cái Bang',
        location: 'Góc vườn tre bên hồ · Hội quán Cái Bang',
        battle: false,
        lines: [
          ['Người kể', 'Sau trận giao hữu, Phong tạt qua vườn tre bên hồ nơi anh em Cái Bang đang trải chiếu uống rượu. Phong Trần Lãng Khách và Truy Phong đang chuyền nhau bầu rượu nếp cái hoa vàng thơm lừng.'],
          ['Phong Trần Lãng Khách', '(Rót đầy chén sành đưa cho Phong) Không cần lễ nghi gì hết, ngồi xuống đây. Từ ngày cậu bỏ ngôi Minh Chủ, anh em Cái Bang tụi ta càng phục cậu hơn.'],
          ['Truy Phong', 'Đúng đấy. Bọn ta quen tự do bốn bể, ai giữ chữ tín thì đi cùng chứ chẳng ưa chuyện quỳ lạy. Có việc gì khó trên đường dài, cứ bắn một phát pháo hiệu là anh em có mặt.'],
          ['Trần Phong', '(Cạn gọn chén rượu, khẽ xuýt xoa vì vị cay nồng) Cứ giữ câu đó nhé. Sau này quán Rồng Lửa hết người phụ bưng bê, tôi bắn pháo hiệu gọi hai huynh thật đấy.'],
          ['Lôi Nam', 'Ha ha, để xem khinh công của Truy Phong có bưng được bốn bát canh nóng mà không đổ giọt nào không.']
        ],
        objective: 'Nâng chén tương phùng cùng các hảo hữu Cái Bang.'
      },
      {
        ep: 7,
        title: 'Lò đan dược và xưởng rèn thời đại mới',
        location: 'Khu xưởng thủ công liên viện Thăng Long',
        battle: false,
        lines: [
          ['Người kể', 'Ở góc xưởng thủ công liên viện, Luyện Đan Đồng Tử đang phơi mấy mẹt thuốc cầm máu đóng gói sẵn cho người đi đường, còn Thợ Bảy đứng cạnh lò lửa rèn nốt những chiếc chuông đồng nhỏ treo trước mười hai trạm thuốc.'],
          ['Luyện Đan Đồng Tử', 'Thuốc giải độc với bột cầm máu giờ đóng thành từng gói nhỏ gọn, người đi buôn hay tiều phu lên rừng đều bỏ túi được — không còn là thứ bí truyền chỉ nhà giàu mới mua nổi nữa.'],
          ['Thợ Bảy', '(Đưa cho Phong xem chiếc chuông đồng nhỏ mới đánh bóng) Còn cái này treo trước mỗi trạm y quán — đêm khuya ai cấp cứu cứ giật dây chuông là y sư trực ca mở cửa ngay.'],
          ['Trần Phong', '(Nhìn đôi bàn tay đen nhẻm bụi than của Thợ Bảy, lòng thấy ấm hẳn) Từ ngày đầu cháu bước vào lò rèn của chú ở Tây Bắc tới giờ, chú chưa từng ngừng tay giúp mọi người.'],
          ['Thợ Bảy', 'Già rồi còn làm được việc có ích là vui rồi. Còn cậu cũng đừng quên chăm lại cái bật lửa đồng trong túi áo đấy.']
        ],
        objective: 'Tham quan khu xưởng thuốc và lò rèn dân sinh liên viện.'
      },
      {
        ep: 8,
        title: 'Đỉnh cao luận võ cùng Ngũ Đại Huyền Thoại',
        location: 'Thượng đài Thăng Long · Khúc cao trào Đại Hội',
        battle: true,
        boss: true,
        enemyId: 'huyen_anh_ho_cong',
        lines: [
          ['Người kể', 'Hoàng hôn nhuộm vàng mái ngói cổ Thăng Long. Trước giờ bế mạc Đại Hội, Vô Cực Kiếm Thần thay mặt Ngũ Đại Huyền Thoại bước lên thượng đài, rút thanh mộc kiếm cũ chỉ thẳng về phía Trần Phong trong tiếng reo hò của hàng ngàn khán giả.'],
          ['Vô Cực Kiếm Thần', 'Hiến Chương đã ký, võ đài trẻ đã xong. Trước khi mấy lão già chúng ta quay về ẩn cư, lên đây đi Trần Phong — cho thiên hạ thấy kẻ phá được Kim Cang Bất Hoại ở Chi Lăng đứng trước kiếm ý cổ xưa sẽ ra sao.'],
          ['Trần Phong', '(Chắp tay cúi chào đầy kính trọng, ánh mắt ánh lên niềm háo hức thuần túy của một võ sĩ) Được so chiêu cùng các vị tiền bối là vinh dự lớn của cháu — xin mời.'],
          ['Lôi Nam', '(Hét lớn từ dưới đài) Đừng nương tay quá nhé đệ, thắng được một chiêu của tiền bối là tối nay ta bao rượu cả bàn!'],
          ['Người kể', 'Kiếm khí trong trẻo của Vô Cực Kiếm Thần và kình lực thực chiến của Trần Phong giao nhau giữa ánh chiều tà, tạo nên màn luận võ đáng nhớ nhất Đại Hội.']
        ],
        objective: 'Luận võ giao lưu cùng Vô Cực Kiếm Thần trên thượng đài.'
      },
      {
        ep: 9,
        title: 'Bức họa sáu mươi mốt đồng hành',
        location: 'Sân sau quán Rồng Lửa · Đêm bế mạc',
        battle: false,
        lines: [
          ['Người kể', 'Đêm bế mạc, khi phố xá đã vãn người, cả nhóm tụ lại sân sau quán Rồng Lửa. Mộc An cẩn thận trải cuộn giấy lớn vẽ tay chân dung cả sáu mươi mốt người — nét vẽ còn hơi vụng nhưng gương mặt ai cũng có thần.'],
          ['Mộc An', '(Chỉ vào góc bức họa) Hồi mới theo huynh từ Ngũ Viện xuống kinh, ta chỉ mong sống sót qua vụ án kho Vạn Lợi. Chẳng ngờ đi một vòng lại vẽ đủ cả sáu mươi mốt gương mặt thế này.'],
          ['Lôi Nam', '(Nghiêng đầu nhìn bức vẽ rồi bật cười) Này, sao vẽ bụng ta hơi to hơn ngoài đời thế Mộc An?'],
          ['Trần Phong', '(Rút chiếc bật lửa Zippo đồng đã móp sườn đặt nhẹ lên lòng bàn tay, ánh đèn lồng hắt lên lớp đồng cũ bóng mịn theo năm tháng) Chiếc bật lửa này đi cùng tôi từ vách núi Tây Bắc tới tận đêm nay. Có lúc nó là thứ duy nhất kéo tôi nhớ về thế giới cũ...'],
          ['Mai Tước', '(Khẽ đặt tay lên mu bàn tay Phong, giọng dịu hẳn) Bây giờ thì sao, Phong?']
        ],
        choices: [
          { id: 'ch28_zippo_table', text: 'Đặt chiếc bật lửa lên bàn trà giữa vòng bạn bè — từ nay Đại Việt chính là nhà.', karma: 2 },
          { id: 'ch28_zippo_pocket', text: 'Cất chiếc bật lửa sâu vào túi áo ngực — mang theo cả hai thế giới bước tiếp.', karma: 1 }
        ],
        objective: 'Chia sẻ khoảnh khắc lắng đọng cuối cùng cùng đồng đội bên bức họa.'
      },
      {
        ep: 10,
        title: 'Tứ Hải Quy Tâm · Huyền thoại còn mãi',
        location: 'Bình minh trên dải non sông Đại Việt',
        battle: false,
        ending: true,
        lines: [
          ['Người kể', 'Bình minh lên chậm rãi trên mái ngói Thăng Long, nhuộm ấm từ dốc núi Tây Bắc, bến Chương Dương, thương cảng Vân Đồn tới tận đỉnh đèo Hải Vân. Không có tiếng trống trận, chỉ có tiếng rao hàng sớm và tiếng cười râm ran từ gian bếp quán Rồng Lửa.'],
          ['Mai Tước', '(Đứng bên khung cửa sổ nhìn xuống con phố đang thức giấc, quay sang mỉm cười với Phong) Sáu mươi mốt người, đi qua đủ mọi trận gió lửa mà vẫn còn ngồi chung một sân quán thế này. Huynh còn thấy mình là người lạc đường nữa không?'],
          ['Lôi Nam', '(Vọng từ dưới sân lên) Hai người trên lầu xong chưa đấy? Cháo nóng nguội hết bây giờ.'],
          ['Trần Phong', '(Khẽ bật cười, đưa tay nắm lấy tay Mai Tước) Không còn lạc nữa rồi. Hồi mới rơi xuống đây tôi chỉ mong kịp về ăn một bữa cơm nhà — hóa ra đi một vòng thật xa, tôi lại tìm được cả một gia đình ở ngay đây.'],
          ['Người kể', 'Dưới nắng sớm thanh bình, cánh cửa gỗ quán Rồng Lửa mở rộng đón ngày mới — nơi câu chuyện của những con người bình dị đất Đại Việt vẫn tiếp tục trôi theo từng chén trà nóng và từng bước chân giang hồ.']
        ],
        objective: 'Hoàn thành Đại Hội Võ Lâm Tân Kỷ Nguyên và khép lại hành trình.'
      }
    ]
  }
];

export const CHAPTERS_26_TO_28_QUESTS = deepFreeze(
  CHAPTER_DEFS.flatMap((ch) =>
    ch.episodes.map((e, idx) => {
      const id = `D${String(ch.number).padStart(2, '0')}H${String(e.ep).padStart(2, '0')}`;
      const q = {
        id,
        canon: 'dai-viet',
        chapter: ch.number,
        episode: e.ep,
        chapterTitle: ch.title,
        chapterGoal: ch.goal,
        chapterSummary: ch.summary,
        act: 5,
        title: e.title,
        location: e.location,
        level: ch.level,
        xp: e.ending ? 0 : e.battle ? 360 : 200,
        silver: e.ending ? 0 : e.battle ? 110 : 60,
        kind: e.ending ? 'ending' : e.battle ? 'battle' : 'story',
        boss: Boolean(e.boss),
        ending: Boolean(e.ending),
        objectiveText: e.objective,
        previous: idx === 0
          ? `Kết thúc hành trình Chương ${ch.number - 1}, Trần Phong cùng các đồng hành bước sang chặng đường mới.`
          : ch.episodes[idx - 1].lines[0][1],
        lines: e.lines,
        fullLines: e.lines,
        scene: ch.scene,
        choices: e.ending
          ? []
          : (e.choices || [{ id: 'continue', text: e.battle ? 'Vào trận' : 'Tiếp tục câu chuyện.', karma: 0 }]),
        spotlights: []
      };
      if (e.battle) {
        q.encounter = `dai_viet_${ch.number}_${e.ep}`;
        q.enemyId = e.enemyId || 'tay_sai';
        q.combatType = ch.number === 28 ? 'drill' : 'ambush';
      }
      if (e.ep === 10) {
        q.flags = { [`STORY_CHAPTER_${ch.number}`]: true };
      }
      return q;
    })
  )
);
