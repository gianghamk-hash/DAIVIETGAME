/**
 * Chapter-Ending Vertical 9:16 Cinematic Cutscenes (v9.4.0)
 * Covers all 25 chapters of Đại Việt Kỳ Hiệp Truyện (Ch 1..24 + Ch 21B).
 * Each cutscene runs ~20 seconds (4 acts x 5s) with story-accurate hero rendering,
 * chapter artwork, weather/atmosphere effects, and synchronized Vietnamese voice-over.
 */

export const CHAPTER_CUTSCENE_DURATION = 20.0;

export const CHAPTER_CUTSCENES = [
  {
    key: '1',
    chapter: 1,
    episode: 20,
    questId: 'D01H20',
    title: 'CHƯƠNG 1 · SẤM CHỚP TÂY BẮC',
    epigraph: 'Một tia sét xé rách thời không — thiếu niên bước chân vào giang hồ Đại Việt.',
    duration: 20.0,
    bg: 'assets/images/chapters7/chapter01.webp',
    videoSrc: 'assets/video/cutscene_ch_1.mp4',
    voiceSrc: 'assets/audio/voice/cutscene_ch_1.mp3',
    mood: 'storm',
    weather: 'rain',
    acts: [
      {
        start: 0, end: 5,
        heading: 'CHƯƠNG 1 · SẤM CHỚP TÂY BẮC',
        speaker: 'Người kể',
        text: 'Đêm mưa gió Tây Bắc dần tan. Mảnh Lôi Quang vẫn âm ỉ trên tay {hero}, nối liền hai cõi thời gian.',
        camera: { zoomFrom: 1.04, zoomTo: 1.12, panX: -8, panY: 6 }
      },
      {
        start: 5, end: 10,
        heading: 'NĂM CỬA VÕ LÂM RỘNG MỞ',
        speaker: 'Huyền Cơ Tử',
        text: 'Tiểu tử, mảnh Lôi Quang chọn ngươi không phải ngẫu nhiên. Muốn sống sót ở Đại Việt, trước hết hãy học cách đứng vững.',
        camera: { zoomFrom: 1.12, zoomTo: 1.18, panX: 6, panY: -4 }
      },
      {
        start: 10, end: 15,
        heading: 'LỜI THỀ NHẬP MÔN',
        speaker: '{hero}',
        text: 'Cháu xin bái kiến năm vị Chưởng môn! Từ hôm nay, cháu sẽ học võ đường hoàng để tự bảo vệ mình và những người xung quanh.',
        camera: { zoomFrom: 1.18, zoomTo: 1.1, panX: 0, panY: -8 }
      },
      {
        start: 15, end: 20,
        heading: 'KHÉP LẠI CHƯƠNG 1',
        speaker: 'Người kể',
        text: 'Cánh cổng võ lâm Đại Việt chính thức mở ra trước mắt chàng trai xuyên không. Hành trình kỳ hiệp bắt đầu.',
        camera: { zoomFrom: 1.1, zoomTo: 1.02, panX: 0, panY: 0 }
      }
    ]
  },
  {
    key: '2',
    chapter: 2,
    episode: 20,
    questId: 'D02H20',
    title: 'CHƯƠNG 2 · NĂM CỬA HỌC VÕ',
    epigraph: 'Nhập môn thụ nghệ — ánh trăng đỏ thoáng hiện nơi chân trời xa.',
    duration: 20.0,
    bg: 'assets/images/chapters7/chapter02.webp',
    videoSrc: 'assets/video/cutscene_ch_2.mp4',
    voiceSrc: 'assets/audio/voice/cutscene_ch_2.mp3',
    mood: 'bamboo',
    weather: 'petals',
    acts: [
      {
        start: 0, end: 5,
        heading: 'CHƯƠNG 2 · NĂM CỬA HỌC VÕ',
        speaker: 'Người kể',
        text: 'Dưới mái võ viện cổ kính, {hero} chính thức khoác lên mình võ phục môn phái, bắt đầu những ngày tháng rèn gân cốt.',
        camera: { zoomFrom: 1.04, zoomTo: 1.12, panX: 8, panY: 4 }
      },
      {
        start: 5, end: 10,
        heading: 'DẤU HIỆU HUYẾT NGUYỆT',
        speaker: '{hero}',
        text: 'Nếu cánh cổng Huyết Nguyệt mở ra, cháu có cơ hội trở về nhà... nhưng những người ở đây sẽ gặp hiểm nguy sao?',
        camera: { zoomFrom: 1.12, zoomTo: 1.18, panX: -6, panY: -6 }
      },
      {
        start: 10, end: 15,
        heading: 'LỜI DẶN CỦA SƯ PHỤ',
        speaker: 'Huyền Cơ Tử',
        text: 'Đừng vội lo chuyện chân trời. Hãy rèn chắc nội công và chiêu thức trước đã — sóng gió giang hồ đang tới gần lắm rồi.',
        camera: { zoomFrom: 1.18, zoomTo: 1.08, panX: 4, panY: -4 }
      },
      {
        start: 15, end: 20,
        heading: 'KHÉP LẠI CHƯƠNG 2',
        speaker: 'Người kể',
        text: 'Gió đêm lùa qua rặng trúc, mang theo dự cảm về những đêm khổ luyện và bóng tối ẩn mình sau tường thành.',
        camera: { zoomFrom: 1.08, zoomTo: 1.02, panX: 0, panY: 0 }
      }
    ]
  },
  {
    key: '3',
    chapter: 3,
    episode: 20,
    questId: 'D03H20',
    title: 'CHƯƠNG 3 · KHỔ LUYỆN VÀ BÓNG TỐI',
    epigraph: 'Mồ hôi thấm đá võ đường — hồi trống khảo hạch đã vang lên.',
    duration: 20.0,
    bg: 'assets/images/chapters7/chapter03.webp',
    videoSrc: 'assets/video/cutscene_ch_3.mp4',
    voiceSrc: 'assets/audio/voice/cutscene_ch_3.mp3',
    mood: 'dawn',
    weather: 'gold_dust',
    acts: [
      {
        start: 0, end: 5,
        heading: 'CHƯƠNG 3 · KHỔ LUYỆN VÀ BÓNG TỐI',
        speaker: 'Người kể',
        text: 'Trải qua bao ngày đêm khổ luyện giữa sương sớm và mưa khuya, nội lực trong cơ thể {hero} đã thành hình vững chắc.',
        camera: { zoomFrom: 1.03, zoomTo: 1.12, panX: -6, panY: 6 }
      },
      {
        start: 5, end: 10,
        heading: 'HỒI TRỐNG KHẢO HẠCH',
        speaker: 'Huyền Cơ Tử',
        text: 'Tiếng trống khảo hạch đã điểm! Bước qua bài thử thách cuối này, ngươi mới đủ tư cách xuống núi xông pha Thăng Long.',
        camera: { zoomFrom: 1.12, zoomTo: 1.18, panX: 6, panY: -6 }
      },
      {
        start: 10, end: 15,
        heading: 'SẴN SÀNG RA TRẬN',
        speaker: '{hero}',
        text: 'Không còn là kẻ lạc thời tay trắng nữa. Lên sân khảo hạch thôi mọi người!',
        camera: { zoomFrom: 1.18, zoomTo: 1.1, panX: 0, panY: -4 }
      },
      {
        start: 15, end: 20,
        heading: 'KHÉP LẠI CHƯƠNG 3',
        speaker: 'Người kể',
        text: 'Nắng sớm bừng lên trên sân đá võ viện, soi sáng bước chân kiên định tiến về bài khảo hạch quyết định.',
        camera: { zoomFrom: 1.1, zoomTo: 1.02, panX: 0, panY: 0 }
      }
    ]
  },
  {
    key: '4',
    chapter: 4,
    episode: 20,
    questId: 'D04H20',
    title: 'CHƯƠNG 4 · BÀI KHẢO HẠCH CUỐI CÙNG',
    epigraph: 'Vượt cửa xuất sư — đường lên kinh thành Thăng Long hiện ra trước mắt.',
    duration: 20.0,
    bg: 'assets/images/chapters7/chapter04.webp',
    videoSrc: 'assets/video/cutscene_ch_4.mp4',
    voiceSrc: 'assets/audio/voice/cutscene_ch_4.mp3',
    mood: 'mist',
    weather: 'mist',
    acts: [
      {
        start: 0, end: 5,
        heading: 'CHƯƠNG 4 · BÀI KHẢO HẠCH CUỐI CÙNG',
        speaker: 'Người kể',
        text: 'Vượt qua bài khảo hạch cuối cùng, {hero} chính thức xuất sư. Mộc An mang theo hành trang bước tới đồng hành.',
        camera: { zoomFrom: 1.04, zoomTo: 1.13, panX: 8, panY: 4 }
      },
      {
        start: 5, end: 10,
        heading: 'BÓNG ÁO ĐỎ TRÊN ĐƯỜNG LÊN KINH',
        speaker: '{hero}',
        text: 'Bóng áo đỏ vừa lướt qua mái ngói... Linh cảm của ta mách bảo rằng chuyến lên Thăng Long này sẽ chẳng hề yên bình.',
        camera: { zoomFrom: 1.13, zoomTo: 1.19, panX: -8, panY: -5 }
      },
      {
        start: 10, end: 15,
        heading: 'KINH THÀNH PHÍA TRƯỚC',
        speaker: 'Người kể',
        text: 'Từ xa, tường thành Thăng Long uy nghiêm ẩn hiện trong sương chiều — nơi phồn hoa rực rỡ cũng là tâm bão huyết án.',
        camera: { zoomFrom: 1.19, zoomTo: 1.1, panX: 2, panY: -6 }
      },
      {
        start: 15, end: 20,
        heading: 'KHÉP LẠI CHƯƠNG 4',
        speaker: 'Người kể',
        text: 'Một chương mới mở ra nơi kinh đô Đại Việt, nơi duyên kỳ ngộ cùng nữ hiệp áo đỏ đang chờ phía trước.',
        camera: { zoomFrom: 1.1, zoomTo: 1.02, panX: 0, panY: 0 }
      }
    ]
  },
  {
    key: '5',
    chapter: 5,
    episode: 20,
    questId: 'D05H20',
    title: 'CHƯƠNG 5 · NỮ HIỆP ÁO ĐỎ BÊN CỬA THÀNH',
    epigraph: 'Kề vai bên Mai Tước — đêm trước phiên đối chất rung chuyển kinh thành.',
    duration: 20.0,
    bg: 'assets/images/chapters7/chapter05.webp',
    videoSrc: 'assets/video/cutscene_ch_5.mp4',
    voiceSrc: 'assets/audio/voice/cutscene_ch_5.mp3',
    mood: 'autumn',
    weather: 'petals',
    acts: [
      {
        start: 0, end: 5,
        heading: 'CHƯƠNG 5 · NỮ HIỆP ÁO ĐỎ',
        speaker: 'Người kể',
        text: 'Giữa kinh thành đầy cạm bẫy, {hero} và nữ hiệp áo đỏ Mai Tước đã kề vai phá vỡ vòng vây đầu tiên của kẻ gian.',
        camera: { zoomFrom: 1.05, zoomTo: 1.13, panX: -7, panY: 5 }
      },
      {
        start: 5, end: 10,
        heading: 'CÙNG MỘT CON THUYỀN',
        speaker: '{hero}',
        text: 'Đã bảo chúng ta cùng một thuyền rồi mà! Ngày mai giải oan xong ở Thăng Long, ta cùng thẳng tiến bến Chương Dương!',
        camera: { zoomFrom: 1.13, zoomTo: 1.19, panX: 6, panY: -4 }
      },
      {
        start: 10, end: 15,
        heading: 'ĐÊM TRƯỚC PHIÊN ĐỐI CHẤT',
        speaker: 'Huyền Cơ Tử',
        text: 'Hai đứa nghỉ ngơi dưỡng sức đi. Ngày mai trên công đường, đối thủ là lão cáo già Đỗ Mậu đấy!',
        camera: { zoomFrom: 1.19, zoomTo: 1.09, panX: -4, panY: -6 }
      },
      {
        start: 15, end: 20,
        heading: 'KHÉP LẠI CHƯƠNG 5',
        speaker: 'Người kể',
        text: 'Đèn lồng kinh thành hắt bóng lên mái ngói cổ. Màn đấu trí sinh tử tại Thăng Long sắp sửa khai màn.',
        camera: { zoomFrom: 1.09, zoomTo: 1.02, panX: 0, panY: 0 }
      }
    ]
  },
  {
    key: '6',
    chapter: 6,
    episode: 20,
    questId: 'D06H20',
    title: 'CHƯƠNG 6 · PHÁ ÁN GIỮA KINH THÀNH',
    epigraph: 'Chân tướng phơi bày — khói lửa đã bốc cao phía bến Chương Dương.',
    duration: 20.0,
    bg: 'assets/images/chapters7/chapter06.webp',
    videoSrc: 'assets/video/cutscene_ch_6.mp4',
    voiceSrc: 'assets/audio/voice/cutscene_ch_6.mp3',
    mood: 'ember',
    weather: 'embers',
    acts: [
      {
        start: 0, end: 5,
        heading: 'CHƯƠNG 6 · PHÁ ÁN GIỮA KINH THÀNH',
        speaker: 'Người kể',
        text: 'Âm mưu vu oan bị lật tẩy trước công đường, nhưng kẻ chủ mưu đã kịp tung lưới vây hãm bến Chương Dương.',
        camera: { zoomFrom: 1.04, zoomTo: 1.13, panX: 7, panY: 5 }
      },
      {
        start: 5, end: 10,
        heading: 'KHÓI LỬA PHÍA CHƯƠNG DƯƠNG',
        speaker: '{hero}',
        text: 'Tăng tốc lên mọi người! Chúng ta phải kịp tới gặp Lôi Nam trước khi bọn chúng kịp ra tay!',
        camera: { zoomFrom: 1.13, zoomTo: 1.19, panX: -6, panY: -6 }
      },
      {
        start: 10, end: 15,
        heading: 'LÊN ĐƯỜNG CỨU VIỆN',
        speaker: 'Mai Tước',
        text: 'Cầm chắc binh khí! Sông nước Chương Dương đêm nay chắc chắn có phục binh chờ sẵn.',
        camera: { zoomFrom: 1.19, zoomTo: 1.1, panX: 4, panY: -4 }
      },
      {
        start: 15, end: 20,
        heading: 'KHÉP LẠI CHƯƠNG 6',
        speaker: 'Người kể',
        text: 'Tiếng vó ngựa dồn dập xé toang màn đêm, lao thẳng về phía bến sông đang rực ánh lửa.',
        camera: { zoomFrom: 1.1, zoomTo: 1.02, panX: 0, panY: 0 }
      }
    ]
  },
  {
    key: '7',
    chapter: 7,
    episode: 20,
    questId: 'D07H20',
    title: 'CHƯƠNG 7 · NGƯỜI GIỮ BẾN CHƯƠNG DƯƠNG',
    epigraph: 'Hào kiệt nhập bọn — bộ ba Phong, Mai, Lôi kết duyên sinh tử.',
    duration: 20.0,
    bg: 'assets/images/chapters7/chapter07.webp',
    videoSrc: 'assets/video/cutscene_ch_7.mp4',
    voiceSrc: 'assets/audio/voice/cutscene_ch_7.mp3',
    mood: 'dawn',
    weather: 'mist',
    acts: [
      {
        start: 0, end: 5,
        heading: 'CHƯƠNG 7 · BẾN CHƯƠNG DƯƠNG',
        speaker: 'Người kể',
        text: 'Giữa sóng nước Chương Dương, {hero}, Mai Tước và tráng sĩ Lôi Nam đã sát cánh đánh tan vòng vây địch.',
        camera: { zoomFrom: 1.04, zoomTo: 1.12, panX: -6, panY: 5 }
      },
      {
        start: 5, end: 10,
        heading: 'HÀO KIỆT NHẬP BỌN',
        speaker: '{hero}',
        text: 'Chào mừng Lôi đại ca nhập bọn! Về quán Rồng Lửa ngay thôi, hôm nay ta khao cả nhóm một bữa ra trò!',
        camera: { zoomFrom: 1.12, zoomTo: 1.18, panX: 6, panY: -5 }
      },
      {
        start: 10, end: 15,
        heading: 'BỘ BA ĐỒNG HÀNH',
        speaker: 'Người kể',
        text: 'Lôi Nam chính thức gia nhập đội hình. Dưới ánh nắng bến sông, niềm tin giữa ba người trẻ càng thêm son sắt.',
        camera: { zoomFrom: 1.18, zoomTo: 1.1, panX: 0, panY: -4 }
      },
      {
        start: 15, end: 20,
        heading: 'KHÉP LẠI CHƯƠNG 7',
        speaker: 'Người kể',
        text: 'Quán Rồng Lửa đang chờ đón chén rượu kết nghĩa — khởi đầu cho một liên minh làm rung chuyển giang hồ.',
        camera: { zoomFrom: 1.1, zoomTo: 1.02, panX: 0, panY: 0 }
      }
    ]
  },
  {
    key: '8',
    chapter: 8,
    episode: 20,
    questId: 'D08H20',
    title: 'CHƯƠNG 8 · KẾT NGHĨA DƯỚI MÁI RỒNG LỬA',
    epigraph: 'Chén rượu đồng tâm — tiến thẳng về mật khố Vạn Lợi.',
    duration: 20.0,
    bg: 'assets/images/chapters7/chapter08.webp',
    videoSrc: 'assets/video/cutscene_ch_8.mp4',
    voiceSrc: 'assets/audio/voice/cutscene_ch_8.mp3',
    mood: 'golden',
    weather: 'lanterns',
    acts: [
      {
        start: 0, end: 5,
        heading: 'CHƯƠNG 8 · MÁI QUÁN RỒNG LỬA',
        speaker: 'Người kể',
        text: 'Dưới ánh đèn ấm áp của quán Rồng Lửa, chén rượu kết nghĩa cạn sạch, gắn kết những trái tim chung chí hướng.',
        camera: { zoomFrom: 1.04, zoomTo: 1.12, panX: 7, panY: 4 }
      },
      {
        start: 5, end: 10,
        heading: 'LẬT MẶT KẺ GIAN',
        speaker: 'Lôi Nam',
        text: 'Lần này đột kích kho Vạn Lợi, phải đập cho cái mặt nạ hiền lành của lão ta rơi thẳng xuống đất!',
        camera: { zoomFrom: 1.12, zoomTo: 1.18, panX: -7, panY: -5 }
      },
      {
        start: 10, end: 15,
        heading: 'XUẤT PHÁT TRONG ĐÊM',
        speaker: '{hero}',
        text: 'Giữ đội hình chặt chẽ! Mật khố Vạn Lợi chắc chắn cất giữ chứng cứ nối thẳng tới Huyết Sát Giáo.',
        camera: { zoomFrom: 1.18, zoomTo: 1.1, panX: 3, panY: -4 }
      },
      {
        start: 15, end: 20,
        heading: 'KHÉP LẠI CHƯƠNG 8',
        speaker: 'Người kể',
        text: 'Bóng những hiệp khách trẻ hòa vào màn đêm kinh thành, hướng mũi giáo thẳng tới sào huyệt thương hội ngầm.',
        camera: { zoomFrom: 1.1, zoomTo: 1.02, panX: 0, panY: 0 }
      }
    ]
  },
  {
    key: '9',
    chapter: 9,
    episode: 20,
    questId: 'D09H20',
    title: 'CHƯƠNG 9 · ĐỘT KÍCH MẬT KHỐ VẠN LỢI',
    epigraph: 'Chứng cứ trong tay — nhổ neo tiến vào màn sương sông Hồng.',
    duration: 20.0,
    bg: 'assets/images/chapters7/chapter09.webp',
    videoSrc: 'assets/video/cutscene_ch_9.mp4',
    voiceSrc: 'assets/audio/voice/cutscene_ch_9.mp3',
    mood: 'mist',
    weather: 'embers',
    acts: [
      {
        start: 0, end: 5,
        heading: 'CHƯƠNG 9 · MẬT KHỐ VẠN LỢI',
        speaker: 'Người kể',
        text: 'Khói lửa bốc lên sau lưng mật khố Vạn Lợi. Những cuộn sổ sách bí mật đã hé lộ đường dây buôn binh khí ngầm.',
        camera: { zoomFrom: 1.04, zoomTo: 1.13, panX: -7, panY: 5 }
      },
      {
        start: 5, end: 10,
        heading: 'NHỔ NEO SÔNG HỒNG',
        speaker: '{hero}',
        text: 'Vạn Lợi, Huyết Sát Giáo... dù các ngươi trốn sâu đến đâu, tụi ta cũng lần tới tận cùng!',
        camera: { zoomFrom: 1.13, zoomTo: 1.19, panX: 6, panY: -5 }
      },
      {
        start: 10, end: 15,
        heading: 'RẼ SÓNG TRONG SƯƠNG',
        speaker: 'Người kể',
        text: 'Con thuyền gỗ rẽ sóng rời bến trong màn sương dày đặc của sông Hồng, mở đầu cuộc truy đuổi sinh tử.',
        camera: { zoomFrom: 1.19, zoomTo: 1.09, panX: -3, panY: -5 }
      },
      {
        start: 15, end: 20,
        heading: 'KHÉP LẠI CHƯƠNG 9',
        speaker: 'Người kể',
        text: 'Mạng lưới bến cũ phía hạ lưu đang ẩn giấu những bí mật lớn hơn cả những gì cả nhóm từng tưởng tượng.',
        camera: { zoomFrom: 1.09, zoomTo: 1.02, panX: 0, panY: 0 }
      }
    ]
  },
  {
    key: '10',
    chapter: 10,
    episode: 20,
    questId: 'D10H20',
    title: 'CHƯƠNG 10 · MẠNG LƯỚI BẾN CŨ VÀ MẬT THƯ',
    epigraph: 'Nâng buồm xuôi dòng — Thiết Diện Quỷ không còn chốn dung thân.',
    duration: 20.0,
    bg: 'assets/images/chapters7/chapter10.webp',
    videoSrc: 'assets/video/cutscene_ch_10.mp4',
    voiceSrc: 'assets/audio/voice/cutscene_ch_10.mp3',
    mood: 'mist',
    weather: 'mist',
    acts: [
      {
        start: 0, end: 5,
        heading: 'CHƯƠNG 10 · MẬT THƯ MỘC AN',
        speaker: 'Người kể',
        text: 'Mật thư của Mộc An đã ghép trọn mảnh ghép về mạng lưới bến cũ. Đường dây vận chuyển của địch hiện rõ mồn một.',
        camera: { zoomFrom: 1.04, zoomTo: 1.12, panX: 7, panY: 5 }
      },
      {
        start: 5, end: 10,
        heading: 'LỜI HỨA VỚI KHA VÂN',
        speaker: '{hero}',
        text: 'Yên tâm đi Kha cô nương! Chúng ta sẽ mang cả hòm sổ cái gốc lẫn đầu mối bến hạ lưu trở về nguyên vẹn.',
        camera: { zoomFrom: 1.12, zoomTo: 1.18, panX: -6, panY: -5 }
      },
      {
        start: 10, end: 15,
        heading: 'NÂNG BUỒM XUÔI DÒNG',
        speaker: 'Lôi Nam',
        text: 'Gió xuôi rồi! Nâng buồm lên! Thiết Diện Quỷ — lần này ta đích thân tới tìm ngươi tính sổ!',
        camera: { zoomFrom: 1.18, zoomTo: 1.1, panX: 4, panY: -4 }
      },
      {
        start: 15, end: 20,
        heading: 'KHÉP LẠI CHƯƠNG 10',
        speaker: 'Người kể',
        text: 'Cánh buồm căng gió lao thẳng vào vùng sương mù dày đặc nhất trên dòng sông Hồng huyền thoại.',
        camera: { zoomFrom: 1.1, zoomTo: 1.02, panX: 0, panY: 0 }
      }
    ]
  },
  {
    key: '11',
    chapter: 11,
    episode: 20,
    questId: 'D11H20',
    title: 'CHƯƠNG 11 · SƯƠNG MÙ TRÊN SÔNG HỒNG',
    epigraph: 'Linh Điệp dẫn lối — biển mây Hải Vân hiện ra giữa trời cao.',
    duration: 20.0,
    bg: 'assets/images/chapters7/chapter11.webp',
    videoSrc: 'assets/video/cutscene_ch_11.mp4',
    voiceSrc: 'assets/audio/voice/cutscene_ch_11.mp3',
    mood: 'moonlight',
    weather: 'butterflies',
    acts: [
      {
        start: 0, end: 5,
        heading: 'CHƯƠNG 11 · SƯƠNG MÙ SÔNG HỒNG',
        speaker: 'Người kể',
        text: 'Phá tan trận phục kích trên mặt sông, cả nhóm rời bến thủy, tiến thẳng về dãy núi Hải Vân trùng điệp.',
        camera: { zoomFrom: 1.04, zoomTo: 1.13, panX: -7, panY: 5 }
      },
      {
        start: 5, end: 10,
        heading: 'CÁNH BƯỚM ÁNH SÁNG XANH',
        speaker: '{hero}',
        text: 'Nhìn kìa! Giữa biển mây dày đặc, có những cánh bướm phát sáng xanh biếc đang bay xuống dẫn đường cho chúng ta!',
        camera: { zoomFrom: 1.13, zoomTo: 1.19, panX: 6, panY: -5 }
      },
      {
        start: 10, end: 15,
        heading: 'CỬA ĐÈO HẢI VÂN',
        speaker: 'Người kể',
        text: 'Thánh nữ Nguyệt Linh, Bách Bộ và Ngô Sách đang chờ đón nơi cửa đèo — phía sau là đàn tế Huyết Nguyệt hiểm ác.',
        camera: { zoomFrom: 1.19, zoomTo: 1.1, panX: -3, panY: -5 }
      },
      {
        start: 15, end: 20,
        heading: 'KHÉP LẠI CHƯƠNG 11',
        speaker: 'Người kể',
        text: 'Biển mây trắng xóa ôm lấy sườn núi Hải Vân, mở ra cuộc chạm trán với bí thuật tà giáo.',
        camera: { zoomFrom: 1.1, zoomTo: 1.02, panX: 0, panY: 0 }
      }
    ]
  },
  {
    key: '12',
    chapter: 12,
    episode: 20,
    questId: 'D12H20',
    title: 'CHƯƠNG 12 · ĐÀN HUYẾT NGUYỆT HẢI VÂN',
    epigraph: 'Phá vỡ tà đàn — mang nhân chứng trở về kinh thành trước bão lớn.',
    duration: 20.0,
    bg: 'assets/images/chapters7/chapter12.webp',
    videoSrc: 'assets/video/cutscene_ch_12.mp4',
    voiceSrc: 'assets/audio/voice/cutscene_ch_12.mp3',
    mood: 'crimson',
    weather: 'embers',
    acts: [
      {
        start: 0, end: 5,
        heading: 'CHƯƠNG 12 · ĐỈNH HẢI VÂN',
        speaker: 'Người kể',
        text: 'Đàn Huyết Nguyệt trên đỉnh Hải Vân sụp đổ trong ánh sáng thanh khiết. Nguyệt Linh cùng nhân chứng được giải cứu an toàn.',
        camera: { zoomFrom: 1.05, zoomTo: 1.14, panX: 7, panY: 4 }
      },
      {
        start: 5, end: 10,
        heading: 'LẬT NGỬA VÁN CỜ',
        speaker: 'Mai Tước',
        text: 'Nhân chứng và vật chứng đều đủ cả rồi! Lần này phải lật ngửa toàn bộ ván cờ trước mặt Ngũ Đại Võ Viện!',
        camera: { zoomFrom: 1.14, zoomTo: 1.19, panX: -6, panY: -6 }
      },
      {
        start: 10, end: 15,
        heading: 'TRỞ VỀ KINH THÀNH',
        speaker: '{hero}',
        text: 'Đích đến là Thăng Long! Trước khi chiến sự biên ải bùng phát, chúng ta phải nhổ tận gốc nội gián trong võ lâm.',
        camera: { zoomFrom: 1.19, zoomTo: 1.1, panX: 2, panY: -4 }
      },
      {
        start: 15, end: 20,
        heading: 'KHÉP LẠI CHƯƠNG 12',
        speaker: 'Người kể',
        text: 'Cổng thành Thăng Long hiện ra giữa tầng mây xám — cơn bão Đại Hội Võ Lâm đã cận kề.',
        camera: { zoomFrom: 1.1, zoomTo: 1.02, panX: 0, panY: 0 }
      }
    ]
  },
  {
    key: '13',
    chapter: 13,
    episode: 20,
    questId: 'D13H20',
    title: 'CHƯƠNG 13 · TRÀ THẤT MƯA ĐÊM VÀ ĐẤU LÝ',
    epigraph: 'Mười hai nhân chứng đủ mặt — bước chân lên đài Đại Hội Võ Lâm.',
    duration: 20.0,
    bg: 'assets/images/chapters7/chapter13.webp',
    videoSrc: 'assets/video/cutscene_ch_13.mp4',
    voiceSrc: 'assets/audio/voice/cutscene_ch_13.mp3',
    mood: 'storm',
    weather: 'rain',
    acts: [
      {
        start: 0, end: 5,
        heading: 'CHƯƠNG 13 · TRÀ THẤT MƯA ĐÊM',
        speaker: 'Người kể',
        text: 'Cơn mưa đêm trên mái trà thất vẫn rơi không dứt. Cuộc đấu lý căng thẳng đã thu phục trọn lòng tin của các tiền bối.',
        camera: { zoomFrom: 1.04, zoomTo: 1.12, panX: -6, panY: 5 }
      },
      {
        start: 5, end: 10,
        heading: 'KHÔNG CÒN LÙI BƯỚC',
        speaker: '{hero}',
        text: 'Không còn ai đứng trước che chắn nữa rồi. Đêm nay, mọi ân oán từ quán Rồng Lửa tới đèo Hải Vân sẽ được đặt lên bàn cân công lý!',
        camera: { zoomFrom: 1.12, zoomTo: 1.18, panX: 6, panY: -5 }
      },
      {
        start: 10, end: 15,
        heading: 'BƯỚC LÊN ĐÀI ĐẠI HỘI',
        speaker: 'Mai Tước',
        text: 'Mười hai nhân chứng đủ mặt, sổ gốc đủ trang. Lên đài thôi, chúng ta sẽ để cả võ lâm thấy rõ chân tướng!',
        camera: { zoomFrom: 1.18, zoomTo: 1.1, panX: -3, panY: -4 }
      },
      {
        start: 15, end: 20,
        heading: 'KHÉP LẠI CHƯƠNG 13',
        speaker: 'Người kể',
        text: 'Ánh đuốc rực sáng khắp quảng trường Đại Hội — khoảnh khắc lật mặt kẻ phản bội đã tới.',
        camera: { zoomFrom: 1.1, zoomTo: 1.02, panX: 0, panY: 0 }
      }
    ]
  },
  {
    key: '14',
    chapter: 14,
    episode: 20,
    questId: 'D14H20',
    title: 'CHƯƠNG 14 · ĐẠI HỘI VÕ LÂM VÀ LẬT MẶT',
    epigraph: 'Trống xuất quân vang rền trời Bắc — cả giang hồ chung tay giữ nước.',
    duration: 20.0,
    bg: 'assets/images/chapters7/chapter14.webp',
    videoSrc: 'assets/video/cutscene_ch_14.mp4',
    voiceSrc: 'assets/audio/voice/cutscene_ch_14.mp3',
    mood: 'ember',
    weather: 'embers',
    acts: [
      {
        start: 0, end: 5,
        heading: 'CHƯƠNG 14 · ĐẠI HỘI VÕ LÂM',
        speaker: 'Người kể',
        text: 'Mặt nạ kẻ phản bội bị xé toạc giữa thanh thiên bạch nhật. Ngũ Đại Võ Viện đồng lòng phất cờ nghĩa hướng về biên ải.',
        camera: { zoomFrom: 1.04, zoomTo: 1.13, panX: 7, panY: 5 }
      },
      {
        start: 5, end: 10,
        heading: 'TRỐNG XUẤT QUÂN VANG RỀN',
        speaker: 'Mai Tước',
        text: 'Tuyến thuyền Vân Đồn đã sẵn sàng tải lương ra biên giới! Toàn bộ hào kiệt các môn phái đã tập hợp đủ!',
        camera: { zoomFrom: 1.13, zoomTo: 1.19, panX: -6, panY: -5 }
      },
      {
        start: 10, end: 15,
        heading: 'GIỮ LẤY ĐẠI VIỆT',
        speaker: 'Lôi Nam',
        text: 'Đi thôi anh em! Dù kẻ địch đông đến đâu, quyết không để chúng bước qua nửa tấc đất Đại Việt!',
        camera: { zoomFrom: 1.19, zoomTo: 1.1, panX: 4, panY: -4 }
      },
      {
        start: 15, end: 20,
        heading: 'KHÉP LẠI CHƯƠNG 14',
        speaker: 'Người kể',
        text: 'Cờ lệnh phần phật trong gió Bắc. {hero} cùng đồng đội tiến ra tuyến đầu, nơi khói lửa biên ải đang bùng cháy.',
        camera: { zoomFrom: 1.1, zoomTo: 1.02, panX: 0, panY: 0 }
      }
    ]
  },
  {
    key: '15',
    chapter: 15,
    episode: 20,
    questId: 'D15H20',
    title: 'CHƯƠNG 15 · KHÓI LỬA NGOÀI BIÊN ẢI',
    epigraph: 'Màn đêm đẫm nước mắt — sự hy sinh của Ngũ Lão khắc sâu tận xương tủy.',
    duration: 20.0,
    bg: 'assets/images/chapters7/chapter15.webp',
    videoSrc: 'assets/video/cutscene_ch_15.mp4',
    voiceSrc: 'assets/audio/voice/cutscene_ch_15.mp3',
    mood: 'grief',
    weather: 'ash',
    acts: [
      {
        start: 0, end: 5,
        heading: 'CHƯƠNG 15 · KHÓI LỬA BIÊN ẢI',
        speaker: 'Người kể',
        text: 'Tro tàn phủ kín doanh trại biên ải. Năm vị Chưởng môn đã dùng chính thân mình cản bước đại quân địch để bảo toàn thế hệ trẻ.',
        camera: { zoomFrom: 1.05, zoomTo: 1.13, panX: -5, panY: 6 }
      },
      {
        start: 5, end: 10,
        heading: 'MÀN ĐÊM ĐẪM NƯỚC MẮT',
        speaker: '{hero}',
        text: 'Con xin lỗi, các sư phụ... Nếu con mạnh hơn một chút, nếu con tới sớm hơn một bước...',
        camera: { zoomFrom: 1.13, zoomTo: 1.19, panX: 4, panY: -4 }
      },
      {
        start: 10, end: 15,
        heading: 'ĐỨNG DẬY TỪ TRO TÀN',
        speaker: 'Mai Tước',
        text: 'Đứng dậy đi! Nước mắt không cứu được người đang rút ra ngoài kia. Ý chí của các sư phụ giờ nằm trên vai chúng ta!',
        camera: { zoomFrom: 1.19, zoomTo: 1.1, panX: -3, panY: -5 }
      },
      {
        start: 15, end: 20,
        heading: 'KHÉP LẠI CHƯƠNG 15',
        speaker: 'Người kể',
        text: 'Đêm biên ải lạnh buốt thấu tim. Từ nỗi đau mất mát này, một ý chí sắt đá không thể khuất phục đang trỗi dậy.',
        camera: { zoomFrom: 1.1, zoomTo: 1.02, panX: 0, panY: 0 }
      }
    ]
  },
  {
    key: '16',
    chapter: 16,
    episode: 20,
    questId: 'D16H20',
    title: 'CHƯƠNG 16 · NHỮNG NGƯỜI GIỮ CỬA SAU',
    epigraph: 'Giữa tro tàn biên ải — danh hiệu Thiết Giáp Quân chính thức ra đời.',
    duration: 20.0,
    bg: 'assets/images/chapters7/chapter16.webp',
    videoSrc: 'assets/video/cutscene_ch_16.mp4',
    voiceSrc: 'assets/audio/voice/cutscene_ch_16.mp3',
    mood: 'ember',
    weather: 'embers',
    acts: [
      {
        start: 0, end: 5,
        heading: 'CHƯƠNG 16 · NGƯỜI GIỮ CỬA SAU',
        speaker: 'Người kể',
        text: 'Không còn bóng dáng chàng thiếu niên non nớt ngày nào. {hero} khoác chiến bào thống lĩnh, gánh vác vận mệnh toàn quân.',
        camera: { zoomFrom: 1.04, zoomTo: 1.13, panX: 7, panY: 5 }
      },
      {
        start: 5, end: 10,
        heading: 'THIẾT GIÁP QUÂN RA ĐỜI',
        speaker: '{hero}',
        text: 'Từ hôm nay, chúng ta là Thiết Giáp Quân! Nơi nào cờ Đại Việt còn tung bay, nơi đó kẻ thù đừng hòng yên giấc!',
        camera: { zoomFrom: 1.13, zoomTo: 1.19, panX: -6, panY: -5 }
      },
      {
        start: 10, end: 15,
        heading: 'QUYẾT CHIẾN QUYẾT THẮNG',
        speaker: 'Lôi Nam',
        text: 'Quyết chiến quyết thắng! Anh em đã sẵn sàng cùng Thống lĩnh đòi lại từng tấc đất biên cương!',
        camera: { zoomFrom: 1.19, zoomTo: 1.1, panX: 3, panY: -4 }
      },
      {
        start: 15, end: 20,
        heading: 'KHÉP LẠI CHƯƠNG 16',
        speaker: 'Người kể',
        text: 'Tiếng hô vang dậy cả thung lũng. Ngọn lửa phản công của Thiết Giáp Quân bắt đầu bùng cháy.',
        camera: { zoomFrom: 1.1, zoomTo: 1.02, panX: 0, panY: 0 }
      }
    ]
  },
  {
    key: '17',
    chapter: 17,
    episode: 20,
    questId: 'D17H20',
    title: 'CHƯƠNG 17 · DỰNG THIẾT GIÁP QUÂN TỪ TRO TÀN',
    epigraph: 'Linh Điệp trinh sát — chiến dịch phản công đêm chính thức khai hỏa.',
    duration: 20.0,
    bg: 'assets/images/chapters7/chapter17.webp',
    videoSrc: 'assets/video/cutscene_ch_17.mp4',
    voiceSrc: 'assets/audio/voice/cutscene_ch_17.mp3',
    mood: 'moonlight',
    weather: 'butterflies',
    acts: [
      {
        start: 0, end: 5,
        heading: 'CHƯƠNG 17 · THIẾT GIÁP QUÂN',
        speaker: 'Người kể',
        text: 'Từ những toán quân tan tác, {hero} đã rèn đúc nên một đạo quân kỷ luật sắt đá, sẵn sàng đánh thẳng vào hậu phương địch.',
        camera: { zoomFrom: 1.04, zoomTo: 1.13, panX: -7, panY: 5 }
      },
      {
        start: 5, end: 10,
        heading: 'LINH ĐIỆP DẪN ĐƯỜNG',
        speaker: 'Nguyệt Linh',
        text: 'Đàn Linh Điệp đã bay lên trinh sát khắp tuyến rừng rồi. Đường mòn phía sau lũy địch hoàn toàn thông suốt!',
        camera: { zoomFrom: 1.13, zoomTo: 1.19, panX: 6, panY: -5 }
      },
      {
        start: 10, end: 15,
        heading: 'TIẾN VÀO MÀN ĐÊM',
        speaker: '{hero}',
        text: 'Toàn quân giữ im lặng tuyệt đối! Đêm nay chúng ta sẽ cho Cao Lệ biết thế nào là đòn phản công của Đại Việt.',
        camera: { zoomFrom: 1.19, zoomTo: 1.1, panX: -3, panY: -4 }
      },
      {
        start: 15, end: 20,
        heading: 'KHÉP LẠI CHƯƠNG 17',
        speaker: 'Người kể',
        text: 'Bóng chiến sĩ Thiết Giáp Quân lặng lẽ tiến sâu vào màn đêm gió lạnh, hướng thẳng về Hẻm Núi Đỏ.',
        camera: { zoomFrom: 1.1, zoomTo: 1.02, panX: 0, panY: 0 }
      }
    ]
  },
  {
    key: '18',
    chapter: 18,
    episode: 20,
    questId: 'D18H20',
    title: 'CHƯƠNG 18 · HẺM NÚI ĐỎ VÀ KẾ NGƯỢC',
    epigraph: 'Bài học đắt giá — tương kế tựu kế giữa cơn gió Tây Bắc.',
    duration: 20.0,
    bg: 'assets/images/chapters7/chapter18.webp',
    videoSrc: 'assets/video/cutscene_ch_18.mp4',
    voiceSrc: 'assets/audio/voice/cutscene_ch_18.mp3',
    mood: 'crimson',
    weather: 'embers',
    acts: [
      {
        start: 0, end: 5,
        heading: 'CHƯƠNG 18 · HẺM NÚI ĐỎ',
        speaker: 'Người kể',
        text: 'Cạm bẫy của đại tướng Cao Lệ tại Hẻm Núi Đỏ vô cùng thâm độc, nhưng Thiết Giáp Quân đã kịp rút lui bảo toàn chủ lực.',
        camera: { zoomFrom: 1.04, zoomTo: 1.13, panX: 7, panY: 5 }
      },
      {
        start: 5, end: 10,
        heading: 'BẢN ĐỒ CHIẾN DỊCH ĐÊM',
        speaker: 'Nguyệt Linh',
        text: 'Đêm mai gió Tây Bắc sẽ thổi mạnh về phía trại địch. Linh Điệp có thể dẫn đội chiêng luồn sâu vào sau lưng chúng.',
        camera: { zoomFrom: 1.13, zoomTo: 1.19, panX: -6, panY: -5 }
      },
      {
        start: 10, end: 15,
        heading: 'TRẢ LẠI BÀI HỌC',
        speaker: '{hero}',
        text: 'Cao Lệ dạy ta một bài học đắt giá ở Hẻm Núi Đỏ. Đêm mai, ta sẽ trả lại cho hắn bài học còn khó nuốt hơn gấp bội!',
        camera: { zoomFrom: 1.19, zoomTo: 1.1, panX: 3, panY: -4 }
      },
      {
        start: 15, end: 20,
        heading: 'KHÉP LẠI CHƯƠNG 18',
        speaker: 'Người kể',
        text: 'Ngọn đèn dầu trong lều chỉ huy vẫn sáng suốt đêm — một thế trận kỳ tập táo bạo đã được vạch xong.',
        camera: { zoomFrom: 1.1, zoomTo: 1.02, panX: 0, panY: 0 }
      }
    ]
  },
  {
    key: '19',
    chapter: 19,
    episode: 20,
    questId: 'D19H20',
    title: 'CHƯƠNG 19 · TIẾNG CHIÊNG SAU LŨY ĐỊCH',
    epigraph: 'Trận địch rối loạn — ba mũi tiến công đồng loạt xuất kích.',
    duration: 20.0,
    bg: 'assets/images/chapters7/chapter19.webp',
    videoSrc: 'assets/video/cutscene_ch_19.mp4',
    voiceSrc: 'assets/audio/voice/cutscene_ch_19.mp3',
    mood: 'storm',
    weather: 'embers',
    acts: [
      {
        start: 0, end: 5,
        heading: 'CHƯƠNG 19 · TIẾNG CHIÊNG ĐÊM',
        speaker: 'Người kể',
        text: 'Tiếng chiêng vang rền từ bốn phía khiến đại doanh địch hoảng loạn tự giẫm đạp lên nhau. Thế trận đã hoàn toàn đảo chiều.',
        camera: { zoomFrom: 1.04, zoomTo: 1.13, panX: -7, panY: 5 }
      },
      {
        start: 5, end: 10,
        heading: 'BA MŨI TIẾN CÔNG',
        speaker: '{hero}',
        text: 'Thời cơ đã điểm! Hẹn gặp lại tất cả anh em vào ngày toàn thắng dưới chân ải Chi Lăng!',
        camera: { zoomFrom: 1.13, zoomTo: 1.19, panX: 6, panY: -5 }
      },
      {
        start: 10, end: 15,
        heading: 'THẾ TRẬN MỞ RỘNG',
        speaker: 'Người kể',
        text: 'Ba mũi tiến công đồng loạt xuất phát, áp sát ba tiền đồn then chốt án ngữ trước cửa ải Chi Lăng.',
        camera: { zoomFrom: 1.19, zoomTo: 1.1, panX: -3, panY: -4 }
      },
      {
        start: 15, end: 20,
        heading: 'KHÉP LẠI CHƯƠNG 19',
        speaker: 'Người kể',
        text: 'Bầu trời phía Bắc rực đỏ ánh lửa chiến trận — trận đánh mở đường vào Chi Lăng đã bắt đầu.',
        camera: { zoomFrom: 1.1, zoomTo: 1.02, panX: 0, panY: 0 }
      }
    ]
  },
  {
    key: '20',
    chapter: 20,
    episode: 20,
    questId: 'D20H20',
    title: 'CHƯƠNG 20 · PHÁ BA TIỀN ĐỒN CHI LĂNG',
    epigraph: 'Cánh cửa Chi Lăng mở toang — lịch sử Đại Việt do chính tay các ngươi viết lấy.',
    duration: 20.0,
    bg: 'assets/images/chapters7/chapter20.webp',
    videoSrc: 'assets/video/cutscene_ch_20.mp4',
    voiceSrc: 'assets/audio/voice/cutscene_ch_20.mp3',
    mood: 'dawn',
    weather: 'embers',
    acts: [
      {
        start: 0, end: 5,
        heading: 'CHƯƠNG 20 · BA TIỀN ĐỒN THẤT THỦ',
        speaker: 'Người kể',
        text: 'Cả ba tiền đồn kiên cố trước Chi Lăng lần lượt sụp đổ. Con đường tiến vào thung lũng quyết chiến đã rộng mở.',
        camera: { zoomFrom: 1.04, zoomTo: 1.13, panX: 7, panY: 5 }
      },
      {
        start: 5, end: 10,
        heading: 'HIỆU LỆNH NGŨ VIỆN',
        speaker: 'Kha Vân',
        text: 'Hỡi anh em Ngũ Viện! Theo sau Thống lĩnh {hero} — tiến xuống sườn đồi, quyết không lùi một tấc!',
        camera: { zoomFrom: 1.13, zoomTo: 1.19, panX: -6, panY: -5 }
      },
      {
        start: 10, end: 15,
        heading: 'TRANG SỬ MỚI',
        speaker: 'Huyền Cơ Tử',
        text: 'Tốt lắm, {hero}. Từ giây phút này trở đi, trang sử hào hùng của Đại Việt do chính tay các ngươi viết lấy.',
        camera: { zoomFrom: 1.19, zoomTo: 1.1, panX: 3, panY: -4 }
      },
      {
        start: 15, end: 20,
        heading: 'KHÉP LẠI CHƯƠNG 20',
        speaker: 'Người kể',
        text: 'Bụi đất cuộn cao nơi chân trời Chi Lăng — mọi con đường giờ đều hội tụ về khoảng mở quyết định.',
        camera: { zoomFrom: 1.1, zoomTo: 1.02, panX: 0, panY: 0 }
      }
    ]
  },
  {
    key: '21',
    chapter: 21,
    episode: 20,
    questId: 'D21H20',
    title: 'CHƯƠNG 21 · BA ĐƯỜNG TỚI MỘT KHOẢNG MỞ',
    epigraph: 'Lửa trại bập bùng dưới bầu trời sao — trước thềm trận quyết chiến Chi Lăng.',
    duration: 20.0,
    bg: 'assets/images/chapters7/chapter21.webp',
    videoSrc: 'assets/video/cutscene_ch_21.mp4',
    voiceSrc: 'assets/audio/voice/cutscene_ch_21.mp3',
    mood: 'moonlight',
    weather: 'embers',
    acts: [
      {
        start: 0, end: 5,
        heading: 'CHƯƠNG 21 · TRƯỚC THỀM CHI LĂNG',
        speaker: 'Người kể',
        text: 'Ba cánh quân đã hội tụ trọn vẹn trước thềm cửa ải Chi Lăng. Đêm nay, cả đại doanh chìm trong sự tĩnh lặng trang nghiêm.',
        camera: { zoomFrom: 1.04, zoomTo: 1.13, panX: -7, panY: 5 }
      },
      {
        start: 5, end: 10,
        heading: 'MÓN NỢ NGŨ LÃO',
        speaker: '{hero}',
        text: 'Tất cả anh em hãy nghỉ ngơi thật tốt đêm nay. Sáng mai, chúng ta sẽ đòi lại trọn vẹn món nợ cho Ngũ Lão và bách tính Đại Việt!',
        camera: { zoomFrom: 1.13, zoomTo: 1.19, panX: 6, panY: -5 }
      },
      {
        start: 10, end: 15,
        heading: 'BÍ ẨN ĐỈNH TẢN VIÊN',
        speaker: 'Người kể',
        text: 'Nhưng trước khi đối đầu Kim Cang Bất Hoại của Cao Lệ, một cơ duyên tuyệt thế trên đỉnh Tản Viên vẫn đang chờ được khai mở.',
        camera: { zoomFrom: 1.19, zoomTo: 1.1, panX: -3, panY: -4 }
      },
      {
        start: 15, end: 20,
        heading: 'KHÉP LẠI CHƯƠNG 21',
        speaker: 'Người kể',
        text: 'Ánh lửa trại bập bùng dưới bầu trời sao, báo hiệu khúc dạo đầu cho tuyệt học Thỉnh Võ Phá Thiên.',
        camera: { zoomFrom: 1.1, zoomTo: 1.02, panX: 0, panY: 0 }
      }
    ]
  },
  {
    key: '21B',
    chapter: 21.5,
    episode: 10,
    questId: 'D21BH10',
    title: 'CHƯƠNG 21B · THỈNH VÕ PHÁ THIÊN',
    epigraph: 'Phá Quân Bàn Nhược Chưởng đại thành — món quà dành riêng cho Cao Lệ.',
    duration: 20.0,
    bg: 'assets/images/chapters7/chapter21.webp',
    videoSrc: 'assets/video/cutscene_ch_21B.mp4',
    voiceSrc: 'assets/audio/voice/cutscene_ch_21B.mp3',
    mood: 'golden',
    weather: 'gold_dust',
    acts: [
      {
        start: 0, end: 5,
        heading: 'CHƯƠNG 21B · THỈNH VÕ TẢN VIÊN',
        speaker: 'Người kể',
        text: 'Trên đỉnh Tản Viên lộng gió, {hero} đã lĩnh hội trọn vẹn tuyệt học thất truyền — Phá Quân Bàn Nhược Chưởng!',
        camera: { zoomFrom: 1.05, zoomTo: 1.14, panX: 6, panY: 5 }
      },
      {
        start: 5, end: 10,
        heading: 'THẾ VÂY CHI LĂNG',
        speaker: 'Huyền Cơ Tử',
        text: 'Ba mũi công thành đã vào đúng vị trí. Cao Lệ, Huyết Sát và Trịnh Nghiêm đều đang co cụm trong thung lũng Chi Lăng.',
        camera: { zoomFrom: 1.14, zoomTo: 1.2, panX: -6, panY: -6 }
      },
      {
        start: 10, end: 15,
        heading: 'GIỜ QUYẾT CHIẾN ĐÃ ĐIỂM',
        speaker: '{hero}',
        text: 'Toàn quân sẵn sàng! Hôm nay chúng ta tiến vào Chi Lăng — và Kim Cang Bất Hoại của Cao Lệ sẽ vỡ nát dưới chưởng này!',
        camera: { zoomFrom: 1.2, zoomTo: 1.1, panX: 0, panY: -4 }
      },
      {
        start: 15, end: 20,
        heading: 'KHÉP LẠI CHƯƠNG 21B',
        speaker: 'Người kể',
        text: 'Kình khí Đỏ Vàng cuộn quanh chiến bào Thống lĩnh — trận quyết chiến lịch sử Chi Lăng chính thức khai màn.',
        camera: { zoomFrom: 1.1, zoomTo: 1.02, panX: 0, panY: 0 }
      }
    ]
  },
  {
    key: '22',
    chapter: 22,
    episode: 20,
    questId: 'D22H20',
    title: 'CHƯƠNG 22 · CỬA ẢI CHI LĂNG',
    epigraph: 'Đại thắng Chi Lăng — ánh trăng đỏ Huyết Nguyệt dần hiện nơi chân trời.',
    duration: 20.0,
    bg: 'assets/images/chapters7/chapter22.webp',
    videoSrc: 'assets/video/cutscene_ch_22.mp4',
    voiceSrc: 'assets/audio/voice/cutscene_ch_22.mp3',
    mood: 'crimson',
    weather: 'embers',
    acts: [
      {
        start: 0, end: 5,
        heading: 'CHƯƠNG 22 · ĐẠI THẮNG CHI LĂNG',
        speaker: 'Người kể',
        text: 'Huyết Đàn tan rã, Đại tướng Cao Lệ bại trận dưới Phá Quân Bàn Nhược Chưởng. Khắp cửa ải Chi Lăng vang rền tiếng reo khải hoàn.',
        camera: { zoomFrom: 1.05, zoomTo: 1.14, panX: -7, panY: 5 }
      },
      {
        start: 5, end: 10,
        heading: 'ÁNH TRĂNG ĐỎ DẦN HIỆN',
        speaker: '{hero}',
        text: 'Bầu trời chạng vạng đang nhuộm sắc đỏ... Đêm Huyết Nguyệt cuối cùng nghĩa là cánh cổng trở về hiện đại sắp mở lại sao?',
        camera: { zoomFrom: 1.14, zoomTo: 1.2, panX: 6, panY: -6 }
      },
      {
        start: 10, end: 15,
        heading: 'NGÃ RẼ TRONG TIM',
        speaker: 'Người kể',
        text: 'Chiếc bật lửa cũ trong túi áo ấm lên từng nhịp. Một bên là quê nhà hiện đại, một bên là tri kỷ và mảnh đất Đại Việt.',
        camera: { zoomFrom: 1.2, zoomTo: 1.1, panX: -3, panY: -4 }
      },
      {
        start: 15, end: 20,
        heading: 'KHÉP LẠI CHƯƠNG 22',
        speaker: 'Người kể',
        text: 'Chiến tranh đã khép lại trong vinh quang, nhưng thử thách lớn nhất trong trái tim {hero} chỉ mới bắt đầu.',
        camera: { zoomFrom: 1.1, zoomTo: 1.02, panX: 0, panY: 0 }
      }
    ]
  },
  {
    key: '23',
    chapter: 23,
    episode: 20,
    questId: 'D23H20',
    title: 'CHƯƠNG 23 · ĐÊM HUYẾT NGUYỆT CUỐI CÙNG',
    epigraph: 'Huyết Nguyệt khép lại — xuống núi đón bình minh trên đất Đại Việt.',
    duration: 20.0,
    bg: 'assets/images/chapters7/chapter23.webp',
    videoSrc: 'assets/video/cutscene_ch_23.mp4',
    voiceSrc: 'assets/audio/voice/cutscene_ch_23.mp3',
    mood: 'dawn',
    weather: 'petals',
    acts: [
      {
        start: 0, end: 5,
        heading: 'CHƯƠNG 23 · ĐÊM HUYẾT NGUYỆT',
        speaker: 'Người kể',
        text: 'Ánh trăng đỏ trên đỉnh núi dần tan vào màn mây trắng, nhường chỗ cho vầng dương dịu dàng của buổi sớm mai.',
        camera: { zoomFrom: 1.04, zoomTo: 1.13, panX: 6, panY: 5 }
      },
      {
        start: 5, end: 10,
        heading: 'QUYẾT ĐỊNH CỦA TRÁI TIM',
        speaker: '{hero}',
        text: 'Mọi vướng bận đã hóa giải trọn vẹn. Từ giờ, ta có thể nhẹ lòng bước tiếp trên con đường mình đã chọn!',
        camera: { zoomFrom: 1.13, zoomTo: 1.19, panX: -6, panY: -5 }
      },
      {
        start: 10, end: 15,
        heading: 'XUỐNG NÚI ĐÓN BÌNH MINH',
        speaker: 'Người kể',
        text: 'Dưới chân núi, những cánh đồng xanh mướt trải dài tới tận chân trời, vang vọng tiếng cười nói thanh bình của bách tính.',
        camera: { zoomFrom: 1.19, zoomTo: 1.1, panX: 2, panY: -4 }
      },
      {
        start: 15, end: 20,
        heading: 'KHÉP LẠI CHƯƠNG 23',
        speaker: 'Người kể',
        text: 'Trang cuối cùng của hành trình đang mở ra — khúc khải hoàn rực rỡ trong ánh bình minh trên đất Đại Việt.',
        camera: { zoomFrom: 1.1, zoomTo: 1.02, panX: 0, panY: 0 }
      }
    ]
  },
  {
    key: '24',
    chapter: 24,
    episode: 20,
    questId: 'D24H20',
    title: 'CHƯƠNG 24 · BÌNH MINH TRÊN ĐẤT ĐẠI VIỆT',
    epigraph: 'Sơn hà thái bình — khúc tráng ca Đại Việt Kỳ Hiệp lưu truyền thiên thu.',
    duration: 20.0,
    bg: 'assets/images/chapters7/chapter24.webp',
    bgHome: 'assets/images/chapters7/modern_home.webp',
    videoSrc: 'assets/video/cutscene_ch_24.mp4',
    voiceSrc: 'assets/audio/voice/cutscene_ch_24.mp3',
    mood: 'golden',
    weather: 'lanterns',
    acts: [
      {
        start: 0, end: 5,
        heading: 'CHƯƠNG 24 · BÌNH MINH ĐẠI VIỆT',
        speaker: 'Người kể',
        text: 'Tiếng trống chiến tranh đã lùi xa mãi mãi. Khắp kinh thành Thăng Long rực sáng đèn trời mừng ngày non sông thái bình.',
        camera: { zoomFrom: 1.04, zoomTo: 1.13, panX: -6, panY: 5 }
      },
      {
        start: 5, end: 10,
        heading: 'TRANG ĐỜI MỚI',
        speaker: 'Mai Tước',
        text: 'Cảm ơn vì đã đi cùng nhau tới tận ngày hôm nay. Hãy cùng nhau bước sang trang mới thật đẹp nhé, {hero}.',
        camera: { zoomFrom: 1.13, zoomTo: 1.19, panX: 6, panY: -5 }
      },
      {
        start: 10, end: 15,
        heading: 'KHÚC TRÁNG CA BẤT TỬ',
        speaker: '{hero}',
        text: 'Từ một kẻ lạc bước giữa sấm chớp Tây Bắc đến ngày non sông sạch bóng quân thù — tất cả nhờ có mọi người bên cạnh.',
        camera: { zoomFrom: 1.19, zoomTo: 1.1, panX: 0, panY: -4 }
      },
      {
        start: 15, end: 20,
        heading: 'ĐẠI VIỆT KỲ HIỆP TRUYỆN · HOÀN TẤT',
        speaker: 'Người kể',
        text: 'Dù ở lại giang hồ hay mang ký ức trở về, khúc tráng ca Đại Việt Kỳ Hiệp sẽ mãi còn vang vọng giữa đất trời.',
        camera: { zoomFrom: 1.1, zoomTo: 1.02, panX: 0, panY: 0 }
      }
    ]
  },
  {
    key: '25',
    chapter: 25,
    episode: 10,
    questId: 'D25H10',
    title: 'CHƯƠNG 25 · QUẦN HÙNG TÁI KHỞI',
    epigraph: 'Môn hộ khép lại quá khứ — cánh linh điệp từ Hải Vân mở ra hành trình mới.',
    duration: 20.0,
    bg: 'assets/images/chapters7/chapter02.webp',
    mood: 'dawn',
    weather: 'petals',
    acts: [
      {
        start: 0, end: 5,
        heading: 'CHƯƠNG 25 · QUẦN HÙNG TÁI KHỞI',
        speaker: 'Người kể',
        text: 'Ngũ Đại Võ Viện đã mở rộng sơn môn, bộ chính sử khắc tên từng người bình dị đã yên vị trong thư viện Thăng Long.',
        camera: { zoomFrom: 1.04, zoomTo: 1.12, panX: -5, panY: 4 }
      },
      {
        start: 5, end: 10,
        heading: 'LINH ĐIỆP TỪ HẢI VÂN',
        speaker: 'Mai Tước',
        text: 'Mạch đá cổ trên đèo Hải Vân đang rung động bất thường — có kẻ đang lần theo dấu vết linh mạch sau chiến tranh.',
        camera: { zoomFrom: 1.12, zoomTo: 1.18, panX: 6, panY: -4 }
      },
      {
        start: 10, end: 15,
        heading: 'KHÔNG NGỦ QUÊN TRÊN CHIẾN THẮNG',
        speaker: '{hero}',
        text: 'Giữ hòa bình chưa bao giờ là việc làm xong một lần rồi thôi. Gọi Lôi Nam với Nguyệt Linh, mình lên đèo Hải Vân kiểm tra ngay.',
        camera: { zoomFrom: 1.18, zoomTo: 1.1, panX: 0, panY: -3 }
      },
      {
        start: 15, end: 20,
        heading: 'KHÉP LẠI CHƯƠNG 25',
        speaker: 'Người kể',
        text: 'Dưới nắng sớm sông Hồng, nhóm kỳ hiệp lại lên đường hướng về đỉnh mây trắng Hải Vân.',
        camera: { zoomFrom: 1.1, zoomTo: 1.02, panX: 0, panY: 0 }
      }
    ]
  },
  {
    key: '26',
    chapter: 26,
    episode: 10,
    questId: 'D26H10',
    title: 'CHƯƠNG 26 · HẢI VÂN LINH MẠCH',
    epigraph: 'Lõi cổ trận yên ổn — nhưng thương cảng Vân Đồn đã nổi sóng ngầm.',
    duration: 20.0,
    bg: 'assets/images/chapters7/chapter12.webp',
    mood: 'mist',
    weather: 'mist',
    acts: [
      {
        start: 0, end: 5,
        heading: 'CHƯƠNG 26 · HẢI VÂN LINH MẠCH',
        speaker: 'Người kể',
        text: 'Khảo nghiệm Lõi Cổ Trận trên đỉnh Hải Vân khép lại, nhóm {hero} kịp thời dập tắt âm mưu lợi dụng khí đất gây loạn vùng đèo.',
        camera: { zoomFrom: 1.04, zoomTo: 1.12, panX: 5, panY: -4 }
      },
      {
        start: 5, end: 10,
        heading: 'MẬT THƯ TỪ VÂN ĐỒN',
        speaker: 'Mai Tước',
        text: 'Yên Vũ Thiên Cơ vừa báo về: xưởng cơ quan ngoài bến Vân Đồn bị đột nhập, bản vẽ phao dẫn luồng đã rơi vào tay thương đoàn lạ.',
        camera: { zoomFrom: 1.12, zoomTo: 1.18, panX: -5, panY: 4 }
      },
      {
        start: 10, end: 15,
        heading: 'XUÔI THUYỀN RA BIỂN',
        speaker: '{hero}',
        text: 'Thuyền nhanh ngoài vịnh đã chờ sẵn rồi. Không thể để bến cảng huyết mạch của Đại Việt rơi vào tay bọn đầu cơ.',
        camera: { zoomFrom: 1.18, zoomTo: 1.1, panX: 0, panY: -3 }
      },
      {
        start: 15, end: 20,
        heading: 'KHÉP LẠI CHƯƠNG 26',
        speaker: 'Người kể',
        text: 'Cánh buồm trắng rẽ sương rời vịnh, hướng thẳng về thương cảng Vân Đồn nơi trận bát quái đang giăng kín mặt nước.',
        camera: { zoomFrom: 1.1, zoomTo: 1.02, panX: 0, panY: 0 }
      }
    ]
  },
  {
    key: '27',
    chapter: 27,
    episode: 10,
    questId: 'D27H10',
    title: 'CHƯƠNG 27 · VÂN ĐỒN BÁT QUÁI',
    epigraph: 'Sóng biển Vân Đồn lắng xuống — thiệp mời Đại Hội Tân Kỷ Nguyên đã gửi tới.',
    duration: 20.0,
    bg: 'assets/images/chapters7/chapter07.webp',
    mood: 'dawn',
    weather: 'mist',
    acts: [
      {
        start: 0, end: 5,
        heading: 'CHƯƠNG 27 · VÂN ĐỒN BÁT QUÁI',
        speaker: 'Người kể',
        text: 'Đường dây buôn lậu và đánh tráo cơ quan ngoài thương cảng Vân Đồn bị bóc gỡ tận gốc, trả lại luồng thuyền thông suốt cho ngư dân.',
        camera: { zoomFrom: 1.04, zoomTo: 1.12, panX: -6, panY: 4 }
      },
      {
        start: 5, end: 10,
        heading: 'THIỆP MỜI TÂN KỶ NGUYÊN',
        speaker: 'Lôi Nam',
        text: 'Ngũ Đại Huyền Thoại gửi thiệp mời lên đỉnh Tây Bắc luận võ mở màn kỷ nguyên mới kìa đệ — lần này đánh cho đã tay nhé!',
        camera: { zoomFrom: 1.12, zoomTo: 1.18, panX: 6, panY: -4 }
      },
      {
        start: 10, end: 15,
        heading: 'HẸN ƯỚC ĐỈNH TÂY BẮC',
        speaker: '{hero}',
        text: 'Đi thôi. Từ nơi bắt đầu mọi chuyện, đã tới lúc cùng tất cả anh em khép lại trọn vẹn hành trình này.',
        camera: { zoomFrom: 1.18, zoomTo: 1.1, panX: 0, panY: -3 }
      },
      {
        start: 15, end: 20,
        heading: 'KHÉP LẠI CHƯƠNG 27',
        speaker: 'Người kể',
        text: 'Nắng vàng trải dài từ cửa biển Vân Đồn lên tới dãy núi Tây Bắc — chương hội ngộ cuối cùng chính thức mở ra.',
        camera: { zoomFrom: 1.1, zoomTo: 1.02, panX: 0, panY: 0 }
      }
    ]
  },
  {
    key: '28',
    chapter: 28,
    episode: 10,
    questId: 'D28H10',
    title: 'CHƯƠNG 28 · TỨ HẢI QUY TÂM',
    epigraph: 'Chiếc bật lửa cũ nằm yên trong túi áo — huyền thoại Đại Việt Kỳ Hiệp còn mãi.',
    duration: 20.0,
    bg: 'assets/images/chapters7/chapter24.webp',
    mood: 'golden',
    weather: 'lanterns',
    acts: [
      {
        start: 0, end: 5,
        heading: 'CHƯƠNG 28 · TỨ HẢI QUY TÂM',
        speaker: 'Người kể',
        text: 'Đài luận võ đỉnh Tây Bắc rộn rã tiếng cười thay cho tiếng binh đao. Tứ hải quy tâm, sáu mươi mốt đồng hành tề tựu đông đủ dưới mái Quán Rồng Lửa.',
        camera: { zoomFrom: 1.04, zoomTo: 1.13, panX: -5, panY: 5 }
      },
      {
        start: 5, end: 10,
        heading: 'KHÔNG CÒN LẠC ĐƯỜNG',
        speaker: 'Mai Tước',
        text: 'Từ một gã đóng thế ngơ ngác rơi xuống mái bạt năm nào, giờ huynh đã có cả một mái nhà rộng khắp đất Đại Việt rồi đấy.',
        camera: { zoomFrom: 1.13, zoomTo: 1.19, panX: 5, panY: -5 }
      },
      {
        start: 10, end: 15,
        heading: 'GIỮ LỬA CHO NGÀY MAI',
        speaker: '{hero}',
        text: 'Bật lửa có thể móp, năm tháng có thể qua, nhưng những gì chúng ta cùng nhau giữ lại trên mảnh đất này sẽ không bao giờ tắt.',
        camera: { zoomFrom: 1.19, zoomTo: 1.1, panX: 0, panY: -4 }
      },
      {
        start: 15, end: 20,
        heading: 'TỨ HẢI QUY TÂM · HUYỀN THOẠI CÒN MÃI',
        speaker: 'Người kể',
        text: 'Ánh đèn lồng Tây Bắc hòa vào bầu trời sao trong vắt — khép lại thiên sử thi Đại Việt Kỳ Hiệp Truyện.',
        camera: { zoomFrom: 1.1, zoomTo: 1.02, panX: 0, panY: 0 }
      }
    ]
  }
];

export const CHAPTER_CUTSCENE_BY_QUEST = Object.fromEntries(
  CHAPTER_CUTSCENES.map((c) => [c.questId, c])
);

export const CHAPTER_CUTSCENE_BY_KEY = Object.fromEntries(
  CHAPTER_CUTSCENES.map((c) => [c.key, c])
);

export const CHAPTER_END_QUEST_IDS = CHAPTER_CUTSCENES.map((c) => c.questId);

export function getChapterCutsceneByQuest(questId) {
  return CHAPTER_CUTSCENE_BY_QUEST[questId] ?? null;
}

export function getChapterCutsceneByKey(key) {
  return CHAPTER_CUTSCENE_BY_KEY[String(key)] ?? null;
}
