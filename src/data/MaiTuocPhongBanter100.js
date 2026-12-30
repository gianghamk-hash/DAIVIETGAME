/**
 * DAIVIETGAME v2.44.0 — Story-Progressive Overworld Banter
 * - 100 unique random banter conversations between Trần Phong ('hero') & Mai Tước ('companion_08')
 *   progressing across all 5 narrative arcs (Ch.5 -> Ch.28), adhering to Tran Phong's Story Bible.
 * - 24 story-progressive conversations for the Main Trio (Trần Phong · Lôi Nam · Mai Tước).
 * - 16 expanded random conversations for story companions (Kha Vân, Mộc An, Thanh Lan).
 */

export const MAI_TUOC_PHONG_BANTER_100 = Object.freeze([
  // =========================================================================
  // CHẶNG 1 (CH.5 - CH.7): MỚI CHẠM MẶT, MÓC TÚI CHỢ ĐÔNG & PHÁ ÁN CÙNG THUYỀN (20)
  // =========================================================================
  { id: 'mtp_001', pair: ['hero', 'companion_08'], minCh: 5, maxCh: 7, minTier: 0, lines: [
    { who: 'A', text: 'Chân cô chạy trên mái ngói kiểu gì mà không trượt một viên nào thế?' },
    { who: 'B', text: 'Bẩm sinh nhẹ chân thôi. Còn hơn ai kia chạy ba bước đã thở như kéo bễ.' },
    { who: 'A', text: 'Tôi tập đối kháng trên sàn, không tập leo nóc nhà.' },
  ]},
  { id: 'mtp_002', pair: ['hero', 'companion_08'], minCh: 5, maxCh: 7, minTier: 0, lines: [
    { who: 'B', text: 'Này, cái túi bên hông huynh vẫn buộc chặt quá nhỉ?' },
    { who: 'A', text: 'Mất một lần ở chợ tơ lụa là đủ nhớ tới già rồi.' },
    { who: 'B', text: 'Hứ, giờ có cho không ta cũng chẳng thèm móc nữa.' },
  ]},
  { id: 'mtp_003', pair: ['hero', 'companion_08'], minCh: 5, maxCh: 7, minTier: 0, lines: [
    { who: 'A', text: 'Lúc ở Mật Các, cô không sợ tôi giao cô cho Đỗ Mậu để thoát thân à?' },
    { who: 'B', text: 'Nhìn ánh mắt huynh lúc che cho chú bán dầu là biết huynh không phải loại đó.' },
  ]},
  { id: 'mtp_004', pair: ['hero', 'companion_08'], minCh: 5, maxCh: 7, minTier: 0, lines: [
    { who: 'B', text: 'Huynh cứ bật nắp cái hộp đồng nhỏ kia tách tách suốt, không sợ lộ vị trí sao?' },
    { who: 'A', text: 'Thói quen lúc căng thẳng thôi. Ở chỗ tôi gọi là bật lửa của cha để lại.' },
    { who: 'B', text: 'Lạ thật... nghe tiếng tách đó tự nhiên ta cũng đỡ hồi hộp hơn chút.' },
  ]},
  { id: 'mtp_005', pair: ['hero', 'companion_08'], minCh: 5, maxCh: 7, minTier: 0, lines: [
    { who: 'A', text: 'Khói cay trong ống trúc của cô cay thật đấy, lần sau nhớ hô trước một tiếng.' },
    { who: 'B', text: 'Hô trước thì bọn lính tuần cũng nhắm mắt mất rồi. Huynh tự nín thở đi.' },
  ]},
  { id: 'mtp_006', pair: ['hero', 'companion_08'], minCh: 5, maxCh: 7, minTier: 0, lines: [
    { who: 'B', text: 'Cú lên gối hồi nãy của huynh chẳng giống môn phái nào ở Ngũ Viện cả.' },
    { who: 'A', text: 'Đòn cận chiến thực tế thôi, nhanh gọn và không cần hô tên chiêu thức.' },
    { who: 'B', text: 'Khó đoán thật. May mà hôm ở chợ ta không đứng lại đấu tay đôi với huynh.' },
  ]},
  { id: 'mtp_007', pair: ['hero', 'companion_08'], minCh: 5, maxCh: 7, minTier: 0, lines: [
    { who: 'A', text: 'Cô quen hết từng con hẻm nhỏ ở Thăng Long luôn à?' },
    { who: 'B', text: 'Đi áp hàng từ bến Vân Đồn lên đây từ năm mười sáu tuổi, nhắm mắt ta cũng thuộc.' },
  ]},
  { id: 'mtp_008', pair: ['hero', 'companion_08'], minCh: 5, maxCh: 7, minTier: 0, lines: [
    { who: 'B', text: 'Lúc bị dồn ở phòng giam, mặt huynh vẫn tỉnh bơ như không.' },
    { who: 'A', text: 'Hoảng lên thì ổ khóa cũng đâu tự mở. Cứ giữ nhịp thở trước đã.' },
  ]},
  { id: 'mtp_009', pair: ['hero', 'companion_08'], minCh: 5, maxCh: 7, minTier: 0, lines: [
    { who: 'A', text: 'Áo đỏ nổi bật thế này đi rình đêm không sợ bị phát hiện sao?' },
    { who: 'B', text: 'Ban đêm màu đỏ sẫm lẫn vào bóng mái ngói tốt hơn huynh tưởng đấy.' },
  ]},
  { id: 'mtp_010', pair: ['hero', 'companion_08'], minCh: 5, maxCh: 7, minTier: 0, lines: [
    { who: 'B', text: 'Huynh nói thật đi, quê huynh xa lắm à? Nhiều câu huynh nói ta nghe lạ tai quá.' },
    { who: 'A', text: 'Xa đến mức không có bản đồ nào chỉ đường về được. Khi nào rảnh tôi kể cô nghe.' },
  ]},
  { id: 'mtp_011', pair: ['hero', 'companion_08'], minCh: 5, maxCh: 7, minTier: 0, lines: [
    { who: 'A', text: 'Phi đao của cô lúc nào cũng lau bóng loáng thế?' },
    { who: 'B', text: 'Lưỡi dao dính bụi là lệch đường bay nửa tấc. Mạng người tính bằng nửa tấc đó.' },
  ]},
  { id: 'mtp_012', pair: ['hero', 'companion_08'], minCh: 5, maxCh: 7, minTier: 0, lines: [
    { who: 'B', text: 'Hôm nay Kha kiểm sát nhìn hai đứa mình kỹ lắm, huynh có thấy không?' },
    { who: 'A', text: 'Chị ấy giữ đúng luật thôi. Mình tìm ra bằng chứng sạch thì chẳng sợ ai soi.' },
  ]},
  { id: 'mtp_013', pair: ['hero', 'companion_08'], minCh: 5, maxCh: 7, minTier: 0, lines: [
    { who: 'A', text: 'Này, cô ăn gì từ sáng tới giờ chưa đấy?' },
    { who: 'B', text: 'Vừa kịp gặm nửa cái bánh bao của cụ Huyền Cơ Tử. Đủ sức chạy tới tối.' },
    { who: 'A', text: 'Ghé quán bên đường làm bát cháo nóng đi, đói bụng đánh lệch nhịp lắm.' },
  ]},
  { id: 'mtp_014', pair: ['hero', 'companion_08'], minCh: 5, maxCh: 7, minTier: 0, lines: [
    { who: 'B', text: 'Ta cứ tưởng mấy tay võ sinh Ngũ Viện ai cũng cứng nhắc đạo lý, hóa ra huynh khác.' },
    { who: 'A', text: 'Tôi đâu phải người thích đọc diễn văn. Cái gì sai trước mắt thì sửa thôi.' },
  ]},
  { id: 'mtp_015', pair: ['hero', 'companion_08'], minCh: 5, maxCh: 7, minTier: 0, lines: [
    { who: 'A', text: 'Cha cô ở Vân Đồn chắc đang lo lắm nhỉ?' },
    { who: 'B', text: 'Ông ấy cứng miệng thế thôi, chứ đêm nào cũng để đèn ngoài bến chờ ta về.' },
  ]},
  { id: 'mtp_016', pair: ['hero', 'companion_08'], minCh: 5, maxCh: 7, minTier: 0, lines: [
    { who: 'B', text: 'Tay huynh trầy một vệt dài kìa, sao không băng lại?' },
    { who: 'A', text: 'Xước ngoài da thôi, hồi xưa đóng cảnh ngã cầu thang còn bầm hơn nhiều.' },
    { who: 'B', text: 'Đưa tay đây ta rắc chút thuốc cầm máu, đừng có làm bộ cứng đầu.' },
  ]},
  { id: 'mtp_017', pair: ['hero', 'companion_08'], minCh: 5, maxCh: 7, minTier: 0, lines: [
    { who: 'A', text: 'Sao cô gọi tôi là "Đại Tiên gọi lửa" hồi mới gặp?' },
    { who: 'B', text: 'Cả quán trà Tây Bắc đồn thế còn gì! Ai ngờ gặp ngoài đời lại ngố thế này.' },
  ]},
  { id: 'mtp_018', pair: ['hero', 'companion_08'], minCh: 5, maxCh: 7, minTier: 0, lines: [
    { who: 'B', text: 'Nếu vụ án này rửa oan xong, huynh tính đi đâu tiếp?' },
    { who: 'A', text: 'Tìm đường về nhà ăn bữa cơm chủ nhật với mẹ. Nghe đơn giản nhưng khó phết.' },
  ]},
  { id: 'mtp_019', pair: ['hero', 'companion_08'], minCh: 5, maxCh: 7, minTier: 0, lines: [
    { who: 'A', text: 'Gió sông Chương Dương buổi chiều mát thật, đỡ ngột ngạt hơn trong thành.' },
    { who: 'B', text: 'Ở bến thuyền dễ quan sát người lạ hơn, nhưng cũng dễ bị khóa đường rút. Đi sát ta.' },
  ]},
  { id: 'mtp_020', pair: ['hero', 'companion_08'], minCh: 5, maxCh: 7, minTier: 0, lines: [
    { who: 'B', text: 'Từ hồi gặp huynh, ngày nào cũng có chuyện đuổi đánh, chẳng yên được một canh giờ.' },
    { who: 'A', text: 'Nói ngược rồi, chính cô móc túi tôi trước mới kéo cả dây chuyện này đấy.' },
    { who: 'B', text: 'Ờ ha... thôi coi như ta nợ huynh một chầu trà sen.' },
  ]},

  // =========================================================================
  // CHẶNG 2 (CH.8 - CH.12): SÔNG HỒNG, MẬT KHỐ & HIỂU NHAU HƠN (20)
  // =========================================================================
  { id: 'mtp_021', pair: ['hero', 'companion_08'], minCh: 8, maxCh: 12, minTier: 0, lines: [
    { who: 'A', text: 'Dạo này cô không cần nhìn sang tôi vẫn biết tôi sắp chặn cánh nào nhỉ.' },
    { who: 'B', text: 'Tại vai huynh lúc chuẩn bị lao tới lúc nào cũng hạ thấp xuống nửa tấc.' },
    { who: 'A', text: 'Quan sát kỹ thế, đúng là dân giang hồ thứ thiệt.' },
  ]},
  { id: 'mtp_022', pair: ['hero', 'companion_08'], minCh: 8, maxCh: 12, minTier: 0, lines: [
    { who: 'B', text: 'Mấy thùng binh khí Cao Lệ trong mật khố làm ta lạnh cả sống lưng.' },
    { who: 'A', text: 'Trịnh Nghiêm chơi ván lớn hơn mình tưởng nhiều. Không còn là chuyện thương hội nữa.' },
  ]},
  { id: 'mtp_023', pair: ['hero', 'companion_08'], minCh: 8, maxCh: 12, minTier: 0, lines: [
    { who: 'A', text: 'Cô đứng cạnh Lôi Nam mà cãi nhau suốt, nhưng lúc đánh thì che lưng cho ông ấy cực nhanh.' },
    { who: 'B', text: 'Lão ấy đánh hăng hay quên nhìn sau lưng. Không che cho lão thì ai cầm kiếm cản cửa?' },
  ]},
  { id: 'mtp_024', pair: ['hero', 'companion_08'], minCh: 8, maxCh: 12, minTier: 0, lines: [
    { who: 'B', text: 'Trận trên sông Hồng lúc đụng Cao Lệ... thật lòng ta tưởng mình không qua nổi.' },
    { who: 'A', text: 'Lúc đó tôi cũng thấy rõ không có dây bảo hộ nào đỡ mình cả. Sai một nhịp là mất mạng.' },
    { who: 'B', text: 'Vậy nên từ giờ, có gì nguy hiểm đừng tự ôm một mình nữa.' },
  ]},
  { id: 'mtp_025', pair: ['hero', 'companion_08'], minCh: 8, maxCh: 12, minTier: 0, lines: [
    { who: 'A', text: 'Này, hôm nay cô buộc tóc cao hơn mọi khi à?' },
    { who: 'B', text: 'Gió đèo mạnh lắm, để tóc xõa vướng tầm nhìn. Huynh để ý mấy chuyện vặt này từ bao giờ thế?' },
  ]},
  { id: 'mtp_026', pair: ['hero', 'companion_08'], minCh: 8, maxCh: 12, minTier: 0, lines: [
    { who: 'B', text: 'Huynh có nhớ mẹ huynh nấu món gì ngon nhất không?' },
    { who: 'A', text: 'Canh chua cá với thịt kho tàu. Nhắc tới lại thấy đói bụng rồi.' },
    { who: 'B', text: 'Hết vụ này ta nấu thử cho huynh ăn, tuy không giống quê huynh nhưng đảm bảo ăn được.' },
  ]},
  { id: 'mtp_027', pair: ['hero', 'companion_08'], minCh: 8, maxCh: 12, minTier: 0, lines: [
    { who: 'A', text: 'Phi đao của cô sắp hết chưa? Lát ghé lò rèn nhờ Thợ Bảy rèn thêm mẻ mới.' },
    { who: 'B', text: 'Còn sáu lưỡi, đủ dùng. Huynh nhớ sửa lại bọc cổ tay đi, sờn hết chỉ rồi.' },
  ]},
  { id: 'mtp_028', pair: ['hero', 'companion_08'], minCh: 8, maxCh: 12, minTier: 0, lines: [
    { who: 'B', text: 'Hôm qua huynh thức tới canh tư phải không? Ta nghe tiếng bật lửa tách tách ngoài hiên.' },
    { who: 'A', text: 'Ngủ chập chờn nên ra hóng gió chút. Làm cô tỉnh giấc à?' },
    { who: 'B', text: 'Không, ta cũng chưa ngủ được. Lần sau gọi ta ra uống trà chung.' },
  ]},
  { id: 'mtp_029', pair: ['hero', 'companion_08'], minCh: 8, maxCh: 12, minTier: 0, lines: [
    { who: 'A', text: 'Đèo Hải Vân sương dày thế này, cô đi trước hay tôi đi trước?' },
    { who: 'B', text: 'Đi song song. Địch đánh hướng nào cũng đỡ bị chia cắt.' },
  ]},
  { id: 'mtp_030', pair: ['hero', 'companion_08'], minCh: 8, maxCh: 12, minTier: 0, lines: [
    { who: 'B', text: 'Huynh đánh đòn khóa tay lúc nãy gọn thật, dạy ta chiêu đó được không?' },
    { who: 'A', text: 'Được chứ, tối nay nghỉ chân tôi chỉ cách mượn lực cổ tay, hợp với người nhanh như cô.' },
  ]},
  { id: 'mtp_031', pair: ['hero', 'companion_08'], minCh: 8, maxCh: 12, minTier: 0, lines: [
    { who: 'A', text: 'Sao cô lúc nào cũng giữ cái túi thơm nhỏ bên thắt lưng thế?' },
    { who: 'B', text: 'Lá quế với hồi của mẹ ta phơi. Đi xa mấy ngửi thấy cũng đỡ nhớ bến Vân Đồn.' },
  ]},
  { id: 'mtp_032', pair: ['hero', 'companion_08'], minCh: 8, maxCh: 12, minTier: 0, lines: [
    { who: 'B', text: 'Bọn Hắc Ảnh Minh bám dai như đỉa, nhưng lần nào cũng bị huynh đoán trúng hướng phục kích.' },
    { who: 'A', text: 'Quen nhìn góc máy với địa hình thôi. Chỗ nào khuất tầm nhìn là chỗ dễ bị đánh úp.' },
  ]},
  { id: 'mtp_033', pair: ['hero', 'companion_08'], minCh: 8, maxCh: 12, minTier: 0, lines: [
    { who: 'A', text: 'Trời sắp đổ mưa rồi, cô cầm lấy áo tơi này mà khoác.' },
    { who: 'B', text: 'Có mỗi một cái, huynh nhường ta rồi huynh ướt cảm lạnh thì ai đánh tuyến đầu?' },
    { who: 'A', text: 'Da tôi dày hơn cô nhiều. Khoác vào đi kẻo lạnh tay khó phóng tiêu.' },
  ]},
  { id: 'mtp_034', pair: ['hero', 'companion_08'], minCh: 8, maxCh: 12, minTier: 0, lines: [
    { who: 'B', text: 'Lúc ở Quán Rồng Lửa, Bà Tư cứ hỏi khéo ta xem huynh có kén ăn không.' },
    { who: 'A', text: 'Rồi cô trả lời bà sao?' },
    { who: 'B', text: 'Ta bảo huynh dễ nuôi lắm, cứ có cơm nóng với thịt là cười tít mắt.' },
  ]},
  { id: 'mtp_035', pair: ['hero', 'companion_08'], minCh: 8, maxCh: 12, minTier: 0, lines: [
    { who: 'A', text: 'Nhìn dáng đứng của cô dạo này vững hơn hồi ở chợ Đông nhiều đấy.' },
    { who: 'B', text: 'Tại đi cùng một người suốt ngày nhắc "giữ trọng tâm" bên tai còn gì.' },
  ]},
  { id: 'mtp_036', pair: ['hero', 'companion_08'], minCh: 8, maxCh: 12, minTier: 0, lines: [
    { who: 'B', text: 'Nếu sau này về lại Vân Đồn, ta dẫn huynh ra mũi đá ngắm bình minh.' },
    { who: 'A', text: 'Nhớ lời đấy nhé, tôi không quên kèo đâu.' },
  ]},
  { id: 'mtp_037', pair: ['hero', 'companion_08'], minCh: 8, maxCh: 12, minTier: 0, lines: [
    { who: 'A', text: 'Này, đôi giày vải của cô rách mũi rồi kìa.' },
    { who: 'B', text: 'Chạy đường núi suốt mà. Tới trấn kế tiếp mua đôi mới là xong.' },
  ]},
  { id: 'mtp_038', pair: ['hero', 'companion_08'], minCh: 8, maxCh: 12, minTier: 0, lines: [
    { who: 'B', text: 'Có bao giờ huynh hối hận vì đã dính vào vụ mật đồ này không?' },
    { who: 'A', text: 'Đôi lúc mệt thì có nghĩ. Nhưng nhìn mấy người phu bị nhốt trong hầm, tôi biết mình không quay lưng nổi.' },
  ]},
  { id: 'mtp_039', pair: ['hero', 'companion_08'], minCh: 8, maxCh: 12, minTier: 0, lines: [
    { who: 'A', text: 'Nước suối ở đây lạnh ngắt, rửa mặt một cái tỉnh cả ngủ.' },
    { who: 'B', text: 'Đừng vẩy nước sang đây! Áo ta mới hong khô lúc sáng đấy!' },
  ]},
  { id: 'mtp_040', pair: ['hero', 'companion_08'], minCh: 8, maxCh: 12, minTier: 0, lines: [
    { who: 'B', text: 'Hồi mới gặp ta tưởng huynh chỉ giỏi chịu đòn. Giờ mới thấy huynh tính đường đi rất sắc.' },
    { who: 'A', text: 'Còn cô thì không chỉ nhanh tay, mà giữ lời hơn khối kẻ tự xưng quân tử.' },
  ]},

  // =========================================================================
  // CHẶNG 3 (CH.13 - CH.17): BIẾN CỐ, MẤT MÁT & VỰC NHAU DẬY (20)
  // =========================================================================
  { id: 'mtp_041', pair: ['hero', 'companion_08'], minCh: 13, maxCh: 17, minTier: 0, lines: [
    { who: 'B', text: 'Từ hôm cụ Huyền Cơ Tử ngã xuống, huynh ít nói hẳn đi.' },
    { who: 'A', text: 'Ta cứ nhớ mãi lúc cụ bẻ đôi cái bánh bao giữa đêm ở Thăng Long.' },
    { who: 'B', text: 'Ta cũng nhớ. Nhưng cụ đi rồi, tụi mình càng phải sống cho ra trò.' },
  ]},
  { id: 'mtp_042', pair: ['hero', 'companion_08'], minCh: 13, maxCh: 17, minTier: 0, lines: [
    { who: 'A', text: 'Nàng đừng gồng mình thức canh suốt đêm nữa, mắt thâm quầng hết rồi.' },
    { who: 'B', text: 'Chừng nào huynh chịu ngủ đủ hai canh giờ thì ta mới ngủ.' },
  ]},
  { id: 'mtp_043', pair: ['hero', 'companion_08'], minCh: 13, maxCh: 17, minTier: 0, lines: [
    { who: 'B', text: 'Đừng tự trách chuyện năm vị Chưởng môn nữa, Phong. Không ai một mình cản nổi cả đại quân.' },
    { who: 'A', text: 'Ta biết... nhưng nếu lúc đó ta đọc trận sớm hơn một nhịp thì có lẽ đã khác.' },
    { who: 'B', text: 'Đừng nói chữ "nếu". Ta và Lôi Nam vẫn còn đứng ngay đây với huynh.' },
  ]},
  { id: 'mtp_044', pair: ['hero', 'companion_08'], minCh: 13, maxCh: 17, minTier: 0, lines: [
    { who: 'A', text: 'Cái bật lửa đồng này sứt thêm một góc nữa rồi, đúng vết chém hồi phá vây.' },
    { who: 'B', text: 'Nó đỡ cho huynh một nhát chí mạng đấy. Giữ cho kỹ vào.' },
  ]},
  { id: 'mtp_045', pair: ['hero', 'companion_08'], minCh: 13, maxCh: 17, minTier: 0, lines: [
    { who: 'B', text: 'Có lúc ta sợ một sáng thức dậy, huynh đã tìm được cách quay về thế giới của mình rồi biến mất.' },
    { who: 'A', text: 'Ta không bao giờ bỏ đi giữa lúc chiến trường còn dở dang. Hứa với nàng đấy.' },
  ]},
  { id: 'mtp_046', pair: ['hero', 'companion_08'], minCh: 13, maxCh: 17, minTier: 0, lines: [
    { who: 'A', text: 'Vai nàng trúng ám khí hôm trước còn nhức khi trời trở gió không?' },
    { who: 'B', text: 'Hết rồi, thuốc của Thanh Lan tốt lắm. Chỉ hơi mỏi khi giương tay lâu thôi.' },
    { who: 'A', text: 'Vậy trận tới để ta ép gần, nàng cứ tỉa tầm trung cho đỡ gắng sức.' },
  ]},
  { id: 'mtp_047', pair: ['hero', 'companion_08'], minCh: 13, maxCh: 17, minTier: 0, lines: [
    { who: 'B', text: 'Ta vừa nhóm lại bếp lửa, hâm nóng chén cháo đậu xanh cho huynh.' },
    { who: 'A', text: 'Cảm ơn nàng. Không có nàng nhắc, chắc ta lại quên ăn tới sáng.' },
  ]},
  { id: 'mtp_048', pair: ['hero', 'companion_08'], minCh: 13, maxCh: 17, minTier: 0, lines: [
    { who: 'A', text: 'Nàng còn giận ta cái hôm ta đòi bỏ cuộc không?' },
    { who: 'B', text: 'Giận chứ, nhưng thương nhiều hơn. Người bằng xương bằng thịt ai chẳng có lúc gục.' },
  ]},
  { id: 'mtp_049', pair: ['hero', 'companion_08'], minCh: 13, maxCh: 17, minTier: 0, lines: [
    { who: 'B', text: 'Dân ở doanh trại nhìn huynh bằng ánh mắt khác hẳn trước kia rồi.' },
    { who: 'A', text: 'Ta chỉ cố không để thêm ai mất nhà cửa nữa thôi.' },
  ]},
  { id: 'mtp_050', pair: ['hero', 'companion_08'], minCh: 13, maxCh: 17, minTier: 0, lines: [
    { who: 'A', text: 'Tiếng gió ngoài ải nghe buồn thật.' },
    { who: 'B', text: 'Ngồi gần bếp lửa chút đi. Có người ngồi cạnh, gió lớn mấy cũng đỡ lạnh.' },
  ]},
  { id: 'mtp_051', pair: ['hero', 'companion_08'], minCh: 13, maxCh: 17, minTier: 0, lines: [
    { who: 'B', text: 'Huynh có thấy dạo này ta gọi tên huynh tự nhiên hơn trước không?' },
    { who: 'A', text: 'Có, nghe dễ chịu hơn cái danh "anh bạn gọi lửa" nhiều.' },
  ]},
  { id: 'mtp_052', pair: ['hero', 'companion_08'], minCh: 13, maxCh: 17, minTier: 0, lines: [
    { who: 'A', text: 'Lúc nàng chắn mũi tên cho đứa bé ở trại tị nạn, ta đứng tim luôn đấy.' },
    { who: 'B', text: 'Ta tính kịp góc né mà. Nhưng thấy huynh lao tới ngay sau đó, ta biết mình không sao.' },
  ]},
  { id: 'mtp_053', pair: ['hero', 'companion_08'], minCh: 13, maxCh: 17, minTier: 0, lines: [
    { who: 'B', text: 'Ta vừa vá lại vạt áo cho huynh, đường kim hơi thô nhưng chắc chắn.' },
    { who: 'A', text: 'Mặc vào vừa khít. Cảm ơn nàng, Mai Tước.' },
  ]},
  { id: 'mtp_054', pair: ['hero', 'companion_08'], minCh: 13, maxCh: 17, minTier: 0, lines: [
    { who: 'A', text: 'Lão Trịnh Nghiêm nghĩ giết được người đứng đầu là võ lâm sẽ rã đám.' },
    { who: 'B', text: 'Hắn tính sai rồi. Chính lúc tối nhất mới thấy ai thật lòng đứng cạnh nhau.' },
  ]},
  { id: 'mtp_055', pair: ['hero', 'companion_08'], minCh: 13, maxCh: 17, minTier: 0, lines: [
    { who: 'B', text: 'Này Phong, nếu ngày mai đánh lớn, huynh hứa một điều được không?' },
    { who: 'A', text: 'Nàng nói đi.' },
    { who: 'B', text: 'Đừng bao giờ đẩy ta ra ngoài vòng chiến để tự mình gánh hết.' },
  ]},
  { id: 'mtp_056', pair: ['hero', 'companion_08'], minCh: 13, maxCh: 17, minTier: 0, lines: [
    { who: 'A', text: 'Ánh trăng đêm nay giống hệt đêm đầu tiên hai đứa ngồi trên mái nhà Thăng Long.' },
    { who: 'B', text: 'Khác chứ. Đêm đó ta còn đề phòng huynh, còn đêm nay ta giao lưng cho huynh được.' },
  ]},
  { id: 'mtp_057', pair: ['hero', 'companion_08'], minCh: 13, maxCh: 17, minTier: 0, lines: [
    { who: 'B', text: 'Bọn lính mới trong trại cứ hỏi ta làm sao tránh được đòn móc của huynh.' },
    { who: 'A', text: 'Nàng chỉ họ sao?' },
    { who: 'B', text: 'Ta bảo: cứ nhìn vào vai trái, nhưng đừng tin hoàn toàn vì huynh hay nhử lắm.' },
  ]},
  { id: 'mtp_058', pair: ['hero', 'companion_08'], minCh: 13, maxCh: 17, minTier: 0, lines: [
    { who: 'A', text: 'Mỗi lần thấy nàng cười lại sau trận đánh, ta mới thấy công sức hôm đó đáng giá.' },
    { who: 'B', text: 'Nói nghe sến quá đi... nhưng mà ta thích nghe.' },
  ]},
  { id: 'mtp_059', pair: ['hero', 'companion_08'], minCh: 13, maxCh: 17, minTier: 0, lines: [
    { who: 'B', text: 'Cái bọc thuốc này luôn mang trong người nhé, đừng để rơi mất.' },
    { who: 'A', text: 'Ta cất ngay cạnh cái bật lửa đồng rồi, không rơi được đâu.' },
  ]},
  { id: 'mtp_060', pair: ['hero', 'companion_08'], minCh: 13, maxCh: 17, minTier: 0, lines: [
    { who: 'A', text: 'Chặng phía trước chắc còn nặng hơn nhiều. Nàng thấy ổn không?' },
    { who: 'B', text: 'Đi với huynh và Lôi Nam thì nặng mấy ta cũng đi tới cùng.' },
  ]},

  // =========================================================================
  // CHẶNG 4 (CH.18 - CH.23): THIẾT GIÁP QUÂN, CHI LĂNG & CỔNG HUYẾT NGUYỆT (20)
  // =========================================================================
  { id: 'mtp_061', pair: ['hero', 'companion_08'], minCh: 18, maxCh: 23, minTier: 0, lines: [
    { who: 'B', text: 'Khoác bộ giáp Thiết Giáp Quân này vào, nhìn huynh khác hẳn chàng trai mặc áo ngắn hồi mới gặp.' },
    { who: 'A', text: 'Chỉ đổi lớp áo thôi. Bên trong vẫn là thằng Trần Phong hay đói bụng lúc nửa đêm.' },
  ]},
  { id: 'mtp_062', pair: ['hero', 'companion_08'], minCh: 18, maxCh: 23, minTier: 0, lines: [
    { who: 'A', text: 'Đội trinh sát của nàng báo đường núi Tản Viên sạch phục kích rồi à?' },
    { who: 'B', text: 'Sạch rồi. Ta tự đi kiểm tra lại hai chốt đầu đèo để huynh yên tâm.' },
  ]},
  { id: 'mtp_063', pair: ['hero', 'companion_08'], minCh: 18, maxCh: 23, minTier: 0, lines: [
    { who: 'B', text: 'Ngày mai giáp mặt Cao Lệ ở Chi Lăng, huynh có hồi hộp không?' },
    { who: 'A', text: 'Bình tĩnh hơn lần đầu nhiều. Lần này ta đọc rõ nhịp đao của hắn rồi.' },
  ]},
  { id: 'mtp_064', pair: ['hero', 'companion_08'], minCh: 18, maxCh: 23, minTier: 0, lines: [
    { who: 'A', text: 'Nàng giữ nhịp thở đều lại, đừng vội lao vào trước khi pháo hiệu nổi lên.' },
    { who: 'B', text: 'Biết rồi, Thống lĩnh. Huynh ra lệnh là cánh phải của ta quét sạch.' },
  ]},
  { id: 'mtp_065', pair: ['hero', 'companion_08'], minCh: 18, maxCh: 23, minTier: 0, lines: [
    { who: 'B', text: 'Lúc nãy trong trướng họp, mấy vị lão tướng gật đầu phục phương án của huynh lắm.' },
    { who: 'A', text: 'Nhờ bản đồ địa hình nàng vẽ chi tiết tới từng bụi cây đấy.' },
  ]},
  { id: 'mtp_066', pair: ['hero', 'companion_08'], minCh: 18, maxCh: 23, minTier: 0, lines: [
    { who: 'A', text: 'Lửa trại đêm nay đượm than thật. Nàng có muốn nướng thêm hai củ khoai không?' },
    { who: 'B', text: 'Có chứ! Chia đôi như hồi còn chạy trốn ở Thăng Long nhé.' },
  ]},
  { id: 'mtp_067', pair: ['hero', 'companion_08'], minCh: 18, maxCh: 23, minTier: 0, lines: [
    { who: 'B', text: 'Trước Cổng Huyết Nguyệt... nếu có lối mở về nhà của huynh, huynh sẽ chọn thế nào?' },
    { who: 'A', text: 'Ta chưa biết nữa, Mai Tước. Bên kia có mẹ ta, bên này có nàng và bao nhiêu người đã đổ máu.' },
    { who: 'B', text: 'Dù huynh chọn hướng nào, ta chỉ mong huynh đừng bao giờ quên đã từng có một Mai Tước đi cùng huynh.' },
  ]},
  { id: 'mtp_068', pair: ['hero', 'companion_08'], minCh: 18, maxCh: 23, minTier: 0, lines: [
    { who: 'A', text: 'Băng tay nàng hơi lỏng rồi, đứng yên ta buộc chặt lại cho.' },
    { who: 'B', text: 'Khéo tay hơn trước rồi đấy. Không còn buộc thành nút chết như hồi mới gặp ở kinh thành nữa.' },
  ]},
  { id: 'mtp_069', pair: ['hero', 'companion_08'], minCh: 18, maxCh: 23, minTier: 0, lines: [
    { who: 'B', text: 'Nghe tiếng trống Chi Lăng nổi lên, tự nhiên ta chẳng còn thấy sợ nữa.' },
    { who: 'A', text: 'Vì phía sau mình là cả Đại Việt, còn bên cạnh mình là người mình tin nhất.' },
  ]},
  { id: 'mtp_070', pair: ['hero', 'companion_08'], minCh: 18, maxCh: 23, minTier: 0, lines: [
    { who: 'A', text: 'Nàng còn giữ mảnh khăn đỏ buộc tóc hồi ở chợ tơ lụa không?' },
    { who: 'B', text: 'Đang buộc trên tóc đây này. Huynh nhìn kỹ lại xem.' },
  ]},
  { id: 'mtp_071', pair: ['hero', 'companion_08'], minCh: 18, maxCh: 23, minTier: 0, lines: [
    { who: 'B', text: 'Đánh xong trận Hẻm Núi Đỏ, ta thấy tay huynh vẫn còn run nhẹ.' },
    { who: 'A', text: 'Gồng sức đỡ đòn nặng quá thôi. Nàng nắm tay ta một lát là hết rung ngay.' },
  ]},
  { id: 'mtp_072', pair: ['hero', 'companion_08'], minCh: 18, maxCh: 23, minTier: 0, lines: [
    { who: 'A', text: 'Đôi khi ta thấy may mắn vì ngày đầu tới Thăng Long bị nàng móc túi.' },
    { who: 'B', text: 'Lạ đời, trên đời chỉ có mình huynh cảm ơn kẻ từng móc túi mình.' },
  ]},
  { id: 'mtp_073', pair: ['hero', 'companion_08'], minCh: 18, maxCh: 23, minTier: 0, lines: [
    { who: 'B', text: 'Kha Vân bảo nhìn hai đứa mình phối hợp mà không cần nói một lời cũng ăn khớp.' },
    { who: 'A', text: 'Đi chung qua mấy chục trận sinh tử rồi, chỉ cần nghe tiếng bước chân là hiểu.' },
  ]},
  { id: 'mtp_074', pair: ['hero', 'companion_08'], minCh: 18, maxCh: 23, minTier: 0, lines: [
    { who: 'A', text: 'Sương biên ải lạnh lắm, nàng uống ngụm trà gừng nóng này trước khi ra chốt.' },
    { who: 'B', text: 'Ấm thật. Huynh cũng uống nửa chén đi rồi mình xuất phát.' },
  ]},
  { id: 'mtp_075', pair: ['hero', 'companion_08'], minCh: 18, maxCh: 23, minTier: 0, lines: [
    { who: 'B', text: 'Ta viết thư gửi về cho cha ở Vân Đồn rồi, kể ông nghe về huynh và Lôi Nam.' },
    { who: 'A', text: 'Ông cụ có giận vì nàng đi theo đám liều mạng tụi ta không?' },
    { who: 'B', text: 'Ông bảo: nếu gặp được người đáng tin thì giữ cho chặt.' },
  ]},
  { id: 'mtp_076', pair: ['hero', 'companion_08'], minCh: 18, maxCh: 23, minTier: 0, lines: [
    { who: 'A', text: 'Huyết Sát Tôn Giả dùng ảo ảnh rất hiểm, lát vào trận nàng chỉ cần nhìn theo ánh lửa của ta.' },
    { who: 'B', text: 'Ta luôn nhìn thấy huynh rõ nhất giữa khói lửa mà.' },
  ]},
  { id: 'mtp_077', pair: ['hero', 'companion_08'], minCh: 18, maxCh: 23, minTier: 0, lines: [
    { who: 'B', text: 'Huynh có nghĩ sau chiến tranh, Quán Rồng Lửa sẽ mở tiệc lớn không?' },
    { who: 'A', text: 'Chắc chắn rồi. Ta còn nợ Quán chủ với Bé Na cả đống chuyện kể.' },
  ]},
  { id: 'mtp_078', pair: ['hero', 'companion_08'], minCh: 18, maxCh: 23, minTier: 0, lines: [
    { who: 'A', text: 'Nhìn nàng mài dao trước trận, ta biết cánh phải hôm nay bất khả xâm phạm.' },
    { who: 'B', text: 'Còn cánh giữa có huynh đứng thì chẳng tên thiết kỵ nào lọt qua được.' },
  ]},
  { id: 'mtp_079', pair: ['hero', 'companion_08'], minCh: 18, maxCh: 23, minTier: 0, lines: [
    { who: 'B', text: 'Đêm trước trận cuối, hai đứa mình ngồi im thế này một lát nhé.' },
    { who: 'A', text: 'Ừ. Không bàn binh pháp, không tính đường lui. Chỉ nghe tiếng lửa reo thôi.' },
  ]},
  { id: 'mtp_080', pair: ['hero', 'companion_08'], minCh: 18, maxCh: 23, minTier: 0, lines: [
    { who: 'A', text: 'Hẹn nhau sau trận này: cả hai đều phải tự bước chân xuống núi, không ai được nằm cáng.' },
    { who: 'B', text: 'Chốt kèo. Ai thất hứa thì mất một chầu rượu nếp cẩm.' },
  ]},

  // =========================================================================
  // CHẶNG 5 (CH.24 - CH.28): HẬU CHIẾN, BÌNH YÊN & LỜI HẸN CUỐI ĐƯỜNG (20)
  // =========================================================================
  { id: 'mtp_081', pair: ['hero', 'companion_08'], minCh: 24, maxCh: 28, minTier: 0, lines: [
    { who: 'B', text: 'Không còn tiếng tù và báo động nữa, tự nhiên sáng nay dậy thấy lạ ghê.' },
    { who: 'A', text: 'Cảm giác được đi dạo mà không phải nhìn lên mái nhà tìm sát thủ... thích thật.' },
  ]},
  { id: 'mtp_082', pair: ['hero', 'companion_08'], minCh: 24, maxCh: 28, minTier: 0, lines: [
    { who: 'A', text: 'Nàng còn nhớ lời hứa nấu bữa cơm giống vị quê nhà cho ta không?' },
    { who: 'B', text: 'Nhớ chứ! Chiều nay ta ra chợ mua cá với khế chua ngay.' },
  ]},
  { id: 'mtp_083', pair: ['hero', 'companion_08'], minCh: 24, maxCh: 28, minTier: 0, lines: [
    { who: 'B', text: 'Bây giờ có ai gọi huynh là "Thống lĩnh" nữa không?' },
    { who: 'A', text: 'Ta xin thôi hết danh hiệu rồi. Nàng cứ gọi ta là Phong như cũ là được.' },
  ]},
  { id: 'mtp_084', pair: ['hero', 'companion_08'], minCh: 24, maxCh: 28, minTier: 0, lines: [
    { who: 'A', text: 'Chợ tơ lụa Thăng Long mở lại đông vui như xưa rồi kìa.' },
    { who: 'B', text: 'Đừng có vừa đi vừa giữ túi đồ nữa! Ta giải nghệ nghề móc túi lâu rồi.' },
    { who: 'A', text: 'Ta đâu có giữ túi, ta đang nắm tay nàng mà.' },
  ]},
  { id: 'mtp_085', pair: ['hero', 'companion_08'], minCh: 24, maxCh: 28, minTier: 0, lines: [
    { who: 'B', text: 'Mấy đứa nhỏ ở Quán Rồng Lửa cứ đòi ta diễn lại cảnh rượt đuổi trên mái ngói.' },
    { who: 'A', text: 'Đừng kể đoạn ta chạy thở dốc là được, giữ chút thể diện cho ta chứ.' },
  ]},
  { id: 'mtp_086', pair: ['hero', 'companion_08'], minCh: 24, maxCh: 28, minTier: 0, lines: [
    { who: 'A', text: 'Chiếc bật lửa đồng hết xăng lâu rồi, nhưng ta vẫn thích nghe tiếng bật nắp.' },
    { who: 'B', text: 'Mỗi lần nghe tiếng tách đó là ta biết huynh đang ở ngay bên cạnh.' },
  ]},
  { id: 'mtp_087', pair: ['hero', 'companion_08'], minCh: 24, maxCh: 28, minTier: 0, lines: [
    { who: 'B', text: 'Cha ta ở Vân Đồn nhắn hỏi bao giờ huynh theo ta về thăm bến thuyền.' },
    { who: 'A', text: 'Xong nốt mấy việc ở Ngũ Hành Các là ta về ra mắt ông cụ liền.' },
  ]},
  { id: 'mtp_088', pair: ['hero', 'companion_08'], minCh: 24, maxCh: 28, minTier: 0, lines: [
    { who: 'A', text: 'Nàng thử đấu với ta một hiệp giao hữu không? Không dùng ám khí khói cay nhé.' },
    { who: 'B', text: 'Chấp huynh cả hai tay cũng khó chạm vào vạt áo ta lắm đấy.' },
  ]},
  { id: 'mtp_089', pair: ['hero', 'companion_08'], minCh: 24, maxCh: 28, minTier: 0, lines: [
    { who: 'B', text: 'Đi qua bao nhiêu biến cố, điều khiến ta mừng nhất vẫn là huynh còn nguyên vẹn đứng đây.' },
    { who: 'A', text: 'Một phần lớn là nhờ mấy mũi phi đao cứu nguy đúng lúc của nàng đấy.' },
  ]},
  { id: 'mtp_090', pair: ['hero', 'companion_08'], minCh: 24, maxCh: 28, minTier: 0, lines: [
    { who: 'A', text: 'Hôm nay trời trong quá, nhìn rõ cả dãy núi phía xa.' },
    { who: 'B', text: 'Đợi xong hết hậu truyện, mình đi một vòng từ Thăng Long ra biển Vân Đồn nhé.' },
  ]},
  { id: 'mtp_091', pair: ['hero', 'companion_08'], minCh: 24, maxCh: 28, minTier: 0, lines: [
    { who: 'B', text: 'Lôi Nam bảo hai đứa mình bây giờ nói chuyện cứ như vợ chồng già.' },
    { who: 'A', text: 'Kệ ông ấy ghen tị thôi. Ông ấy lo chuyện bến thuyền xong là lại đòi uống rượu với tụi mình.' },
  ]},
  { id: 'mtp_092', pair: ['hero', 'companion_08'], minCh: 24, maxCh: 28, minTier: 0, lines: [
    { who: 'A', text: 'Ta mua cho nàng cây trâm gỗ đào ở phố Hàng Bạc này, hợp với áo đỏ lắm.' },
    { who: 'B', text: 'Biết chọn quà từ bao giờ thế? Cảm ơn huynh, Phong.' },
  ]},
  { id: 'mtp_093', pair: ['hero', 'companion_08'], minCh: 24, maxCh: 28, minTier: 0, lines: [
    { who: 'B', text: 'Thi thoảng huynh vẫn nhớ phố xá hiện đại quê huynh chứ?' },
    { who: 'A', text: 'Có chứ, nhớ mẹ, nhớ bạn bè. Nhưng bây giờ nơi nào có nàng, nơi đó cũng là nhà.' },
  ]},
  { id: 'mtp_094', pair: ['hero', 'companion_08'], minCh: 24, maxCh: 28, minTier: 0, lines: [
    { who: 'A', text: 'Nàng bước chậm lại một nhịp, ta không cần chạy đuổi theo nữa rồi.' },
    { who: 'B', text: 'Thì ta đang đi chậm lại để đi ngang hàng với huynh đây còn gì.' },
  ]},
  { id: 'mtp_095', pair: ['hero', 'companion_08'], minCh: 24, maxCh: 28, minTier: 0, lines: [
    { who: 'B', text: 'Mộ phần chú Lục Thư và cụ Huyền Cơ Tử hôm qua có nhiều người tới thắp hương lắm.' },
    { who: 'A', text: 'Họ sẽ vui khi thấy giang hồ Đại Việt giờ đã yên bình trở lại.' },
  ]},
  { id: 'mtp_096', pair: ['hero', 'companion_08'], minCh: 24, maxCh: 28, minTier: 0, lines: [
    { who: 'A', text: 'Nàng đoán xem lát nữa về Quán Rồng Lửa, Bà Tư sẽ nấu món gì?' },
    { who: 'B', text: 'Chắc chắn có gà nướng với rượu nếp cẩm, phần huynh lúc nào cũng đầy nhất.' },
  ]},
  { id: 'mtp_097', pair: ['hero', 'companion_08'], minCh: 24, maxCh: 28, minTier: 0, lines: [
    { who: 'B', text: 'Nếu cho chọn lại từ đầu, huynh có còn nhảy xuống dòng suối cứu người rồi lạc tới đây không?' },
    { who: 'A', text: 'Nếu điểm cuối vẫn là gặp được nàng và anh em ở đây, ta vẫn chọn như cũ.' },
  ]},
  { id: 'mtp_098', pair: ['hero', 'companion_08'], minCh: 24, maxCh: 28, minTier: 0, lines: [
    { who: 'A', text: 'Gió biển Vân Đồn chắc mặn hơn gió sông Hồng nhiều nhỉ?' },
    { who: 'B', text: 'Nhưng nắng đẹp và cá tươi lắm. Tới đó rồi huynh sẽ mê ngay.' },
  ]},
  { id: 'mtp_099', pair: ['hero', 'companion_08'], minCh: 24, maxCh: 28, minTier: 0, lines: [
    { who: 'B', text: 'Hành trình hai mươi tám chương dài thật, ngoảnh lại mà như mới hôm qua.' },
    { who: 'A', text: 'Chặng truyện có thể khép lại, còn đường của hai đứa mình mới chỉ bắt đầu thôi.' },
  ]},
  { id: 'mtp_100', pair: ['hero', 'companion_08'], minCh: 24, maxCh: 28, minTier: 0, lines: [
    { who: 'A', text: 'Mai Tước, cảm ơn nàng vì đã đi cùng ta từ những ngày đầu lơ ngơ nhất.' },
    { who: 'B', text: 'Cảm ơn huynh đã không bao giờ buông tay. Đi thôi, trời sắp tối rồi.' },
  ]},
]);

// =========================================================================
// BỘ BA NHÂN VẬT CHÍNH: TRẦN PHONG ('hero') · LÔI NAM ('companion_01') · MAI TƯỚC ('companion_08')
// Tiến độ xưng hô & không khí thay đổi rõ rệt theo cốt truyện Ch.7 -> Ch.28
// =========================================================================
export const TRIO_STORY_BANTER = Object.freeze([
  // --- Ch.7 - Ch.12: Mới kết giao (Phong gọi Lôi Nam: tôi - ông / huynh đệ mới quen) ---
  { id: 'trio_01', trio: ['hero', 'companion_01', 'companion_08'], minCh: 7, maxCh: 12, lines: [
    { who: 'B', text: 'Cậu Phong đánh áp sát nhanh thật, nhưng nhớ chừa khoảng trống cho thanh trường kiếm của tôi quét ngang.' },
    { who: 'C', text: 'Hai ông cứ lo phía trước, cánh nào hở để tôi phóng tiêu vá lại cho.' },
    { who: 'A', text: 'Nghe ăn ý rồi đấy. Đội ba người này coi bộ khó mà bị đánh úp.' },
  ]},
  { id: 'trio_02', trio: ['hero', 'companion_01', 'companion_08'], minCh: 7, maxCh: 12, lines: [
    { who: 'C', text: 'Ông Lôi Nam đeo thanh trường kiếm nặng thế đi cả ngày không mỏi vai à?' },
    { who: 'B', text: 'Quen vác hàng ở bến Chương Dương rồi, thanh kiếm này còn nhẹ hơn bao gạo.' },
    { who: 'A', text: 'Hôm nào cho tôi mượn vung thử vài đường xem có hợp lực không.' },
  ]},
  { id: 'trio_03', trio: ['hero', 'companion_01', 'companion_08'], minCh: 7, maxCh: 12, lines: [
    { who: 'A', text: 'Vụ ở Mật Khố Vạn Lợi, không có hai người chắc tôi bị vây cứng trong hầm rồi.' },
    { who: 'B', text: 'Đã lên chung thuyền thì không bỏ ai lại sau lưng. Nguyên tắc ở bến của tôi là vậy.' },
    { who: 'C', text: 'Nghe câu đó yên tâm hẳn. Miễn là ông đừng ham đánh quá mà quên đường rút.' },
  ]},
  { id: 'trio_04', pair: ['hero', 'companion_01'], minCh: 7, maxCh: 12, minTier: 0, lines: [
    { who: 'A', text: 'Lôi huynh, chuyện cũ với tên Thiết Diện Quỷ ông vẫn còn canh cánh à?' },
    { who: 'B', text: 'Nợ của anh em bến cũ, gặp lại trên chiến trường tôi nhất định tự tay đòi.' },
  ]},
  { id: 'trio_05', pair: ['companion_01', 'companion_08'], minCh: 7, maxCh: 12, minTier: 0, lines: [
    { who: 'A', text: 'Cô Mai Tước này, cậu Phong trông bình tĩnh thế thôi chứ hay tự ôm hiểm nguy lắm.' },
    { who: 'B', text: 'Tôi biết rồi. Hai đứa mình mỗi người để mắt một bên là cậu ấy hết đường làm liều.' },
  ]},
  { id: 'trio_06', trio: ['hero', 'companion_01', 'companion_08'], minCh: 7, maxCh: 12, lines: [
    { who: 'B', text: 'Đêm nay tới phiên tôi gác trước, hai người tranh thủ nghỉ đi.' },
    { who: 'A', text: 'Chia ba ca đi Lôi huynh, mỗi người hai canh giờ cho đều sức.' },
    { who: 'C', text: 'Nhất trí. Tôi nhận ca cuối lúc sương xuống, mắt tôi nhìn đêm rõ nhất.' },
  ]},

  // --- Ch.13 - Ch.17: Hoạn nạn kết nghĩa, vực Trần Phong khỏi đáy tâm lý (đệ - huynh) ---
  { id: 'trio_07', trio: ['hero', 'companion_01', 'companion_08'], minCh: 13, maxCh: 17, lines: [
    { who: 'B', text: 'Phong đệ, lưng thẳng lên. Ngũ Đại Chưởng Môn ngã xuống là để tụi mình đứng tiếp, không phải để gục.' },
    { who: 'C', text: 'Lôi huynh nói đúng đấy. Cứ đi từng bước một, có hai người bọn ta ngay sau lưng huynh.' },
    { who: 'A', text: 'Cảm ơn huynh với nàng. Đệ thông suốt rồi, mình đi tiếp.' },
  ]},
  { id: 'trio_08', trio: ['hero', 'companion_01', 'companion_08'], minCh: 13, maxCh: 17, lines: [
    { who: 'A', text: 'Hồi xưa đệ cứ nghĩ một mình chịu đòn là xong. Giờ mới hiểu có anh em bên cạnh khác hẳn.' },
    { who: 'B', text: 'Nói thừa! Đã kết nghĩa anh em thì sống cùng sống, đánh cùng đánh.' },
    { who: 'C', text: 'Còn ta thì sao? Đừng có gạt ta ra khỏi hội đấy nhé.' },
  ]},
  { id: 'trio_09', pair: ['hero', 'companion_01'], minCh: 13, maxCh: 17, minTier: 0, lines: [
    { who: 'B', text: 'Đệ giữ nhịp thở tốt hơn nhiều rồi, đòn ra cũng dứt khoát không còn do dự.' },
    { who: 'A', text: 'Tại đệ biết phía sau đã có huynh giữ cửa, không cần ngoái đầu nữa.' },
  ]},
  { id: 'trio_10', pair: ['companion_01', 'companion_08'], minCh: 13, maxCh: 17, minTier: 0, lines: [
    { who: 'A', text: 'Mấy hôm Phong suy sụp, may có cô ở cạnh nói chuyện với đệ ấy.' },
    { who: 'B', text: 'Huynh cũng canh ngoài cửa suốt đêm còn gì. Bộ ba mình thiếu một người là lệch ngay.' },
  ]},
  { id: 'trio_11', trio: ['hero', 'companion_01', 'companion_08'], minCh: 13, maxCh: 17, lines: [
    { who: 'C', text: 'Lương khô sắp cạn rồi, tối nay chắc chỉ còn cơm nắm với muối vừng.' },
    { who: 'B', text: 'Ăn no là có sức vung kiếm. Đợi qua ải này ta mời cả hai một bữa ra trò.' },
    { who: 'A', text: 'Đệ ghi sổ rồi đấy Lôi huynh, đừng hòng quên.' },
  ]},
  { id: 'trio_12', trio: ['hero', 'companion_01', 'companion_08'], minCh: 13, maxCh: 17, lines: [
    { who: 'A', text: 'Gió núi lạnh dần rồi, hai người kiểm tra lại dây giày với vũ khí nhé.' },
    { who: 'B', text: 'Chuôi kiếm đã quấn vải chống trơn, sẵn sàng.' },
    { who: 'C', text: 'Phi đao đủ bộ, dây móc chắc chắn. Lên đường thôi!' },
  ]},

  // --- Ch.18 - Ch.23: Thiết Giáp Quân, Chi Lăng & Cổng Huyết Nguyệt ---
  { id: 'trio_13', trio: ['hero', 'companion_01', 'companion_08'], minCh: 18, maxCh: 23, lines: [
    { who: 'B', text: 'Tại Chi Lăng này, Thiết Diện Quỷ để huynh tự tay xử lý, đệ cứ tập trung phá trận Cao Lệ.' },
    { who: 'A', text: 'Đệ tin huynh. Mai Tước, nàng khóa chặt cánh cung thủ không cho chúng bắn lén Lôi huynh nhé.' },
    { who: 'C', text: 'Rõ! Không một mũi tên nào lọt qua được cánh phải đâu.' },
  ]},
  { id: 'trio_14', trio: ['hero', 'companion_01', 'companion_08'], minCh: 18, maxCh: 23, lines: [
    { who: 'A', text: 'Nhìn cờ Thiết Giáp Quân tung bay trên đèo, đệ thấy mọi vất vả vừa qua đều xứng đáng.' },
    { who: 'B', text: 'Anh em ba miền gom lại một mối, khí thế này quân Cao Lệ nhìn thôi đã chột dạ.' },
    { who: 'C', text: 'Đánh xong trận này, tên bộ ba mình chắc được kể khắp quán trà Đại Việt mất.' },
  ]},
  { id: 'trio_15', pair: ['hero', 'companion_01'], minCh: 18, maxCh: 23, minTier: 0, lines: [
    { who: 'B', text: 'Sau trận Chi Lăng, nút thắt bao năm trong lòng huynh cuối cùng cũng gỡ được rồi.' },
    { who: 'A', text: 'Huynh đã giữ trọn lời hứa với anh em bến cũ. Giờ mình dồn sức cho trận cuối cùng.' },
  ]},
  { id: 'trio_16', pair: ['companion_01', 'companion_08'], minCh: 18, maxCh: 23, minTier: 0, lines: [
    { who: 'A', text: 'Cổng Huyết Nguyệt mở ra, cô có lo Phong đệ sẽ chọn quay về thời đại của đệ ấy không?' },
    { who: 'B', text: 'Lo chứ... nhưng đệ ấy có quyền được gặp lại mẹ. Tụi mình chỉ cần đánh hết sức trận này đã.' },
  ]},
  { id: 'trio_17', trio: ['hero', 'companion_01', 'companion_08'], minCh: 18, maxCh: 23, lines: [
    { who: 'C', text: 'Đội hình Thiết Giáp Quân đã vào vị trí hết rồi. Còn thiếu mỗi hiệu lệnh của Phong thôi.' },
    { who: 'B', text: 'Đệ cứ đi đầu, sau lưng đệ là huynh, bên cạnh là Mai Tước. Xông thẳng!' },
    { who: 'A', text: 'Đi thôi. Kết thúc mọi chuyện hôm nay!' },
  ]},
  { id: 'trio_18', trio: ['hero', 'companion_01', 'companion_08'], minCh: 18, maxCh: 23, lines: [
    { who: 'B', text: 'Giáp vai của đệ nứt một đường rồi kìa, đổi sang miếng giáp dự phòng của huynh đi.' },
    { who: 'A', text: 'Giáp huynh nặng gấp đôi đệ mặc sao chạy nổi. Đệ còn đủ nhanh để né mà.' },
    { who: 'C', text: 'Hai anh em nhà này lúc nào cũng tranh nhau chịu đòn.' },
  ]},

  // --- Ch.24 - Ch.28: Hậu Chiến & Bình Yên ---
  { id: 'trio_19', trio: ['hero', 'companion_01', 'companion_08'], minCh: 24, maxCh: 28, lines: [
    { who: 'B', text: 'Hết giặc rồi, giờ đi chung đường mà không nghe tiếng đao kiếm thấy nhẹ người hẳn.' },
    { who: 'C', text: 'Lôi huynh quên kèo mời ăn hồi ở biên ải rồi sao?' },
    { who: 'A', text: 'Đệ vẫn giữ sổ nợ đây. Ghé Quán Rồng Lửa là huynh phải đãi cả bàn nhé.' },
  ]},
  { id: 'trio_20', trio: ['hero', 'companion_01', 'companion_08'], minCh: 24, maxCh: 28, lines: [
    { who: 'A', text: 'Đệ vẫn nhớ hồi mới gặp Lôi huynh ở bến Chương Dương, huynh nhìn đệ nghi ngờ lắm.' },
    { who: 'B', text: 'Thì thấy một ông mặc đồ lạ hoắc đi cùng cô gái áo đỏ lanh chanh, ai mà không nghi.' },
    { who: 'C', text: 'Ê, ai lanh chanh? Hồi đó tôi cứu cả hai ông khỏi vòng vây đấy nhé!' },
  ]},
  { id: 'trio_21', pair: ['hero', 'companion_01'], minCh: 24, maxCh: 28, minTier: 0, lines: [
    { who: 'B', text: 'Mấy võ sinh trẻ ở Ngũ Viện cứ xin huynh chỉ cách đánh phối hợp với đệ.' },
    { who: 'A', text: 'Cứ bảo tụi nhỏ: muốn phối hợp được thì trước hết phải chịu ăn cơm chung một nồi đã.' },
  ]},
  { id: 'trio_22', pair: ['companion_01', 'companion_08'], minCh: 24, maxCh: 28, minTier: 0, lines: [
    { who: 'A', text: 'Mai Tước này, sau này có về Vân Đồn mở lại thương đội thì nhắn huynh một tiếng.' },
    { who: 'B', text: 'Nhất định rồi, bến thuyền Vân Đồn lúc nào cũng có chỗ cho Lôi đại ca.' },
  ]},
  { id: 'trio_23', trio: ['hero', 'companion_01', 'companion_08'], minCh: 24, maxCh: 28, lines: [
    { who: 'C', text: 'Bầu trời chiều nay đẹp quá, chẳng khác gì tranh vẽ.' },
    { who: 'B', text: 'Có được buổi chiều yên ả này, anh em mình cũng coi như không phụ công người đi trước.' },
    { who: 'A', text: 'Ừ. Đi tiếp thôi, còn mấy chặng cuối cùng nữa là trọn vẹn.' },
  ]},
  { id: 'trio_24', trio: ['hero', 'companion_01', 'companion_08'], minCh: 24, maxCh: 28, lines: [
    { who: 'A', text: 'Hết chặng Ngũ Hành Các này, ba đứa mình làm một chuyến du ngoạn khắp Đại Việt nhé.' },
    { who: 'B', text: 'Huynh chịu ngay! Từ Tây Bắc xuống Chương Dương rồi ra thẳng Vân Đồn.' },
    { who: 'C', text: 'Chốt! Nhưng lần này ta dẫn đường, cấm hai người đi lạc.' },
  ]},
]);

// =========================================================================
// HỘI THOẠI NGẪU NHIÊN BỔ SUNG CHO CÁC ĐỒNG HÀNH CỐT TRUYỆN KHÁC
// (Kha Vân, Mộc An 'companion_23', Thanh Lan 'companion_03')
// =========================================================================
export const STORY_COMPANIONS_BANTER = Object.freeze([
  { id: 'scb_01', pair: ['hero', 'kha_van'], minCh: 1, maxCh: 10, minTier: 0, lines: [
    { who: 'A', text: 'Chị Kha đi kiểm hội quanh năm thế này có khi nào được nghỉ trọn một ngày không?' },
    { who: 'B', text: 'Giữ sổ đối chiếu mà nghỉ là chuyện lộn xộn ngay. Xong vụ này tôi tự thưởng ấm trà ngon.' },
  ]},
  { id: 'scb_02', pair: ['hero', 'kha_van'], minCh: 1, maxCh: 28, minTier: 0, lines: [
    { who: 'B', text: 'Cậu Phong này, mỗi lần gặp biến cậu đều bình tĩnh hơn tôi dự đoán.' },
    { who: 'A', text: 'Nhờ chị giữ kỷ luật đường đi nên tụi tôi đỡ bị đánh bất ngờ đấy.' },
  ]},
  { id: 'scb_03', pair: ['hero', 'companion_03'], minCh: 3, maxCh: 28, minTier: 0, lines: [
    { who: 'B', text: 'Cổ tay cậu Phong vừa đánh hơi quá lực đấy, lát nghỉ nhớ chườm ấm kẻo sưng gân.' },
    { who: 'A', text: 'Thanh Lan tinh mắt thật, tôi mới thấy hơi tê nhẹ mà cô đã nhìn ra.' },
  ]},
  { id: 'scb_04', pair: ['hero', 'companion_03'], minCh: 3, maxCh: 28, minTier: 0, lines: [
    { who: 'A', text: 'Túi thuốc của cô thơm mùi lá thuốc dễ chịu thật.' },
    { who: 'B', text: 'Tôi phơi thêm ít bạc hà với ngải cứu, đi đường xa ngửi cho đỡ mệt.' },
  ]},
  { id: 'scb_05', pair: ['hero', 'companion_23'], minCh: 4, maxCh: 28, minTier: 0, lines: [
    { who: 'B', text: 'Phong ơi, nhịp thở lúc cậu xoay hông tung cước hồi nãy chuẩn hơn tuần trước nhiều rồi.' },
    { who: 'A', text: 'Nhờ cậu sửa lại lịch tập giãn cơ cho tôi sau chấn thương đấy, Mộc An.' },
  ]},
  { id: 'scb_06', pair: ['hero', 'companion_23'], minCh: 4, maxCh: 28, minTier: 0, lines: [
    { who: 'A', text: 'Mộc An đi đường núi có thấy đầu gối cũ đau lại không?' },
    { who: 'B', text: 'Ổn lắm, tôi quấn băng đúng cách rồi. Cậu cứ giữ nhịp đi đều là được.' },
  ]},
  { id: 'scb_07', pair: ['companion_03', 'companion_23'], minCh: 3, maxCh: 28, minTier: 0, lines: [
    { who: 'A', text: 'Mộc An nhớ nhắc cậu Phong uống đủ nước, đánh hăng là cậu ấy quên ngay.' },
    { who: 'B', text: 'Để tôi lo. Với lại tôi cũng mang sẵn bình nước gạo rang đây rồi.' },
  ]},
  { id: 'scb_08', pair: ['kha_van', 'companion_03'], minCh: 3, maxCh: 28, minTier: 0, lines: [
    { who: 'A', text: 'Cảm ơn Thanh Lan đã chăm sóc thương tích cho đội suốt chặng đường qua.' },
    { who: 'B', text: 'Chuyện nên làm thôi chị Kha. Chị cũng nhớ nghỉ ngơi kẻo kiệt sức.' },
  ]},
  { id: 'scb_09', pair: ['kha_van', 'companion_08'], minCh: 5, maxCh: 28, minTier: 0, lines: [
    { who: 'A', text: 'Mai Tước, bộ pháp trinh sát của cô rất hữu ích, nhưng nhớ báo hiệu trước khi tách nhóm.' },
    { who: 'B', text: 'Vâng thưa Kha kiểm sát. Tôi chỉ đi trước hai mươi bước xem địa hình thôi.' },
  ]},
  { id: 'scb_10', pair: ['kha_van', 'companion_01'], minCh: 7, maxCh: 28, minTier: 0, lines: [
    { who: 'A', text: 'Có Lôi Nam giữ tuyến đầu, đội hình của chúng ta vững hơn hẳn.' },
    { who: 'B', text: 'Kha kiểm sát cứ yên tâm, còn tôi đứng đây thì không ai chọc thủng hàng trước được.' },
  ]},
  { id: 'scb_11', pair: ['hero', 'kha_van'], minCh: 11, maxCh: 28, minTier: 0, lines: [
    { who: 'A', text: 'Hồi mới gặp ở Quán Rồng Lửa, tôi cứ tưởng chị Kha sẽ bắt giam tôi vì không có giấy tờ.' },
    { who: 'B', text: 'Tôi xét người qua hành động, không chỉ qua mấy tờ giấy thông hành.' },
  ]},
  { id: 'scb_12', pair: ['hero', 'companion_03'], minCh: 3, maxCh: 28, minTier: 0, lines: [
    { who: 'B', text: 'Khi nào đánh xong, tôi chỉ cậu mấy huyệt thả lỏng vai, giảm mỏi nhanh lắm.' },
    { who: 'A', text: 'Tuyệt quá, nghề cũ của tôi đau vai kinh niên, đúng thứ tôi cần luôn.' },
  ]},
  { id: 'scb_13', pair: ['hero', 'companion_23'], minCh: 4, maxCh: 28, minTier: 0, lines: [
    { who: 'B', text: 'Đường phía trước hơi dốc, đi theo nhịp bước ngắn cho đỡ tốn sức.' },
    { who: 'A', text: 'Chuẩn bài. Cậu đúng là chuyên gia giữ sức đường dài.' },
  ]},
  { id: 'scb_14', pair: ['kha_van', 'companion_08'], minCh: 15, maxCh: 28, minTier: 0, lines: [
    { who: 'B', text: 'Chị Kha này, sau khi mọi chuyện yên ổn, chị có định về lại Ngũ Viện không?' },
    { who: 'A', text: 'Võ lâm vẫn cần người giữ quy củ. Nhưng chắc chắn tôi sẽ ghé thăm mọi người thường xuyên.' },
  ]},
  { id: 'scb_15', pair: ['hero', 'kha_van'], minCh: 18, maxCh: 28, minTier: 0, lines: [
    { who: 'B', text: 'Cậu Phong bây giờ gánh việc lớn vững vàng lắm, không còn lúng túng như ngày đầu.' },
    { who: 'A', text: 'Phần nhiều là học được sự điềm tĩnh từ chị Kha đấy.' },
  ]},
  { id: 'scb_16', pair: ['companion_03', 'companion_08'], minCh: 5, maxCh: 28, minTier: 0, lines: [
    { who: 'A', text: 'Mai Tước phóng tiêu mạnh quá, nhớ bôi dầu xoa cổ tay tối nay nhé.' },
    { who: 'B', text: 'Biết rồi cô y sư chu đáo. Cảm ơn Thanh Lan nhiều lắm!' },
  ]},
]);
