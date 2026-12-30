/**
 * DAIVIETGAME v2.23.0 — Living World Ambient / Roaming NPCs
 * Independent background villagers, porters, ferrymen, merchants, disciples & soldiers
 * who patrol verified walkable routes, emit occasional floating barks, and can be talked to.
 */

export const AMBIENT_NPCS_BY_SCENE = {
  inn: [
    {
      id: 'amb_inn_waiter',
      name: 'Tiểu Nhị Quán Rồng',
      sprite: 'nguoi_phu',
      speed: 58,
      scale: 0.9,
      waypoints: [{ x: 255, y: 465 }, { x: 485, y: 445 }, { x: 615, y: 495 }, { x: 435, y: 555 }],
      barks: [
        'Trà nóng mới pha đây, mời khách nghỉ chân!',
        'Hôm nay khách qua cầu gỗ đông hơn hẳn mọi khi.',
        'Củi sau bếp lại sắp hết rồi, chạy nhanh mới kịp...',
      ],
      dialogues: [
        [
          ['Tiểu Nhị Quán Rồng', 'Huynh Trần Phong! Cơm cháy hôm nay giòn rụm, lát rảnh ghé vào làm một bát nhé!'],
          ['Trần Phong', 'Nghe mùi từ ngoài sân đã đói rồi. Lát xong việc tôi vào liền.'],
          ['Tiểu Nhị Quán Rồng', 'Nhớ cẩn thận đoạn cầu gỗ bên đông nhé, sáng nay sương đọng hơi trơn đấy!'],
        ],
        [
          ['Tiểu Nhị Quán Rồng', 'Dạo này thương lái từ dưới xuôi lên vùng núi nhiều lạ thường, ai cũng thì thầm chuyện hội võ.'],
          ['Trần Phong', 'Càng đông người càng dễ lộ tin tức. Có chuyện gì lạ nhớ báo tôi một tiếng nhé.'],
        ],
      ],
    },
    {
      id: 'amb_inn_driver',
      name: 'Bác Phu Xe Tây Bắc',
      sprite: 'nguoi_danh_xe',
      speed: 52,
      scale: 0.94,
      waypoints: [{ x: 245, y: 745 }, { x: 410, y: 910 }, { x: 385, y: 880 }, { x: 315, y: 845 }],
      barks: [
        'Đường núi dốc thật, phải kiểm tra lại trục bánh xe thôi.',
        'Muối với vải đợt này bán chạy lắm đây.',
        'Đi chậm kẻo trượt đá suối nhé các vị!',
      ],
      dialogues: [
        [
          ['Bác Phu Xe Tây Bắc', 'Chào cậu trai trẻ! Dáng đi nhanh nhẹn thế kia chắc có tập võ hả?'],
          ['Trần Phong', 'Tập đủ để tự lo thân thôi bác ạ. Đường đèo dạo này đi lại yên ổn không bác?'],
          ['Bác Phu Xe Tây Bắc', 'Ban ngày thì êm, chứ chập tối qua khúc rừng trúc phía bắc thì cứ đi thành nhóm cho chắc ăn!'],
        ],
        [
          ['Bác Phu Xe Tây Bắc', 'Muốn qua Lò Rèn Thợ Bảy cứ theo bậc đá góc tây nam sân quán là tới ngay, đỡ phải đi vòng!'],
          ['Trần Phong', 'Cảm ơn bác chỉ đường, tiện quá!'],
        ],
      ],
    },
    {
      id: 'amb_inn_merchant',
      name: 'Cô Cẩm Tú · Khách Lữ Hành',
      sprite: 'cam_tu',
      speed: 50,
      scale: 0.92,
      waypoints: [{ x: 323, y: 555 }, { x: 525, y: 495 }, { x: 655, y: 525 }, { x: 445, y: 565 }],
      barks: [
        'Phong cảnh suối chảy dưới cầu gỗ đẹp quá đi mất.',
        'Không biết hội võ bên sân kia khi nào khai trống nhỉ?',
        'Trà sen ở quán này thơm dịu thật.',
      ],
      dialogues: [
        [
          ['Cô Cẩm Tú', 'Nghe nói bên kia cầu gỗ là Sân Hội Tây Bắc đang dựng cờ chuẩn bị tỷ thí, đông vui lắm.'],
          ['Trần Phong', 'Vâng, đi thẳng qua cây cầu gỗ trước mặt là sang tới sân hội ngay.'],
          ['Cô Cẩm Tú', 'Huynh định lên đài thử sức không? Nhớ ghé Thợ Bảy kiểm tra binh khí trước nhé!'],
        ],
      ],
    },
  ],

  arena: [
    {
      id: 'amb_arena_disciple',
      name: 'Đệ Tử Dọn Sân Hội',
      sprite: 'ngu_vien',
      speed: 62,
      scale: 0.92,
      waypoints: [{ x: 1055, y: 595 }, { x: 1290, y: 615 }, { x: 1330, y: 785 }, { x: 1125, y: 765 }],
      barks: [
        'Kiểm tra lại dây cờ quanh hàng rào kẻo gió thổi bung!',
        'Muốn vào giữa đài phải đi qua ba lối bậc thang tây, nam hoặc đông.',
        'Trống hội đánh lên là khí thế hừng hực ngay!',
      ],
      dialogues: [
        [
          ['Đệ Tử Dọn Sân Hội', 'Chào sư huynh! Sân hội quây rào gỗ kín hết, chỉ mở ba cửa bậc thang hướng tây, nam và đông thôi.'],
          ['Trần Phong', 'Rào chắc tay đấy, đỡ cảnh khán giả tràn xuống sàn lúc đang giao đấu.'],
          ['Đệ Tử Dọn Sân Hội', 'Chuẩn luôn! Sư huynh cứ đi qua cầu phía tây là về Quán Rồng Lửa, còn đi lên bắc là vào Rừng Trúc Sau Miếu.'],
        ],
      ],
    },
    {
      id: 'amb_arena_driver',
      name: 'Phu Kéo Hàng Hội Võ',
      sprite: 'nguoi_danh_xe',
      speed: 52,
      scale: 0.94,
      waypoints: [{ x: 1120, y: 815 }, { x: 1455, y: 820 }, { x: 1685, y: 655 }, { x: 1335, y: 830 }],
      barks: [
        'Đèn lồng treo thêm mười chiếc nữa là sáng rực cả sân!',
        'Khách thập phương đổ về xem tỷ thí đông nghẹt.',
      ],
      dialogues: [
        [
          ['Phu Kéo Hàng Hội Võ', 'Mệt phờ râu cậu ạ, kéo đèn lồng từ sáng tới giờ mới xong vòng ngoài sân hội!'],
          ['Trần Phong', 'Vất vả cho bác rồi. Xong việc sang quán làm chén trà nóng giải nhiệt nhé.'],
        ],
      ],
    },
  ],

  forge: [
    {
      id: 'amb_forge_apprentice',
      name: 'Thợ Phụ Quạt Bễ',
      sprite: 'nguoi_phu',
      speed: 56,
      scale: 0.9,
      waypoints: [{ x: 245, y: 425 }, { x: 435, y: 525 }, { x: 385, y: 745 }, { x: 515, y: 665 }],
      barks: [
        'Than hồng rực rồi, lửa này rèn thép mới dẻo!',
        'Sư phụ Bảy khó tính lắm, lệch một ly là rèn lại từ đầu.',
      ],
      dialogues: [
        [
          ['Thợ Phụ Quạt Bễ', 'Sư phụ Bảy hay bảo: binh khí cường hóa lên từng bậc sẽ khác hẳn lúc mới đúc!'],
          ['Trần Phong', 'Đúng nghề thật. Cầm đồ chắc tay thì ra trận mới yên tâm được.'],
        ],
      ],
    },
    {
      id: 'amb_forge_customer',
      name: 'Khách Đặt Rèn Đao',
      sprite: 'nguoi_danh_xe',
      speed: 48,
      scale: 0.94,
      waypoints: [{ x: 255, y: 785 }, { x: 475, y: 865 }, { x: 425, y: 1125 }, { x: 355, y: 955 }],
      barks: [
        'Không biết thanh đao của mình đã tôi nước xong chưa...',
        'Lò rèn này nổi tiếng khắp cả vùng Tây Bắc đấy.',
      ],
      dialogues: [
        [
          ['Khách Đặt Rèn Đao', 'Tôi đi tận hai ngày đường mới tới đặt Thợ Bảy sửa lưỡi đao đấy cậu ạ.'],
          ['Trần Phong', 'Đáng công thôi, đồ ở đây dùng bền lắm.'],
        ],
      ],
    },
  ],

  bamboo: [
    {
      id: 'amb_bamboo_cutter',
      name: 'Người Đốn Trúc',
      sprite: 'nguoi_phu',
      speed: 50,
      scale: 0.9,
      waypoints: [{ x: 1175, y: 355 }, { x: 1385, y: 295 }, { x: 1545, y: 165 }, { x: 1475, y: 315 }],
      barks: [
        'Gió rừng trúc xào xạc nghe mát cả lòng.',
        'Mấy khóm trúc già trên kia làm cán giáo thì hết ý.',
      ],
      dialogues: [
        [
          ['Người Đốn Trúc', 'Này cậu trai, vào sâu rừng trúc nhớ đi đúng đường mòn nhé, hai bên bụi rậm dễ lạc lắm!'],
          ['Trần Phong', 'Cảm ơn bác dặn, tôi chỉ đi dạo xem tình hình quanh đây thôi.'],
        ],
      ],
    },
  ],

  east_pass: [
    {
      id: 'amb_east_guard',
      name: 'Lính Tuần Đường Núi',
      sprite: 'thiet_giap_linh',
      speed: 58,
      scale: 0.94,
      waypoints: [{ x: 1675, y: 595 }, { x: 1815, y: 595 }, { x: 1695, y: 452 }, { x: 1715, y: 635 }],
      barks: [
        'Đường đèo phía đông dẫn thẳng sang đất Ngũ Đại Võ Viện.',
        'Tuần tra cẩn thận, không để sơn tặc quấy nhiễu người đi đường!',
      ],
      dialogues: [
        [
          ['Lính Tuần Đường Núi', 'Đi hết lối núi phía đông này là sang địa phận Ngũ Đại Võ Viện rồi.'],
          ['Trần Phong', 'Rõ rồi, cảm ơn huynh đã canh giữ con đèo này!'],
        ],
      ],
    },
  ],

  free_roam: [
    {
      id: 'amb_fr_waiter',
      name: 'Tiểu Nhị Quán Rồng',
      sprite: 'nguoi_phu',
      speed: 58,
      scale: 0.9,
      waypoints: [{ x: 255, y: 465 }, { x: 525, y: 465 }, { x: 645, y: 515 }, { x: 425, y: 555 }],
      barks: ['Trà nóng bánh mật mới ra lò đây!', 'Khách qua cầu gỗ hôm nay nhộn nhịp quá!'],
      dialogues: [
        [
          ['Tiểu Nhị Quán Rồng', 'Tây Bắc hôm nay trời đẹp quá huynh Trần Phong nhỉ!'],
          ['Trần Phong', 'Ừ, đi một vòng từ quán sang sân hội thấy lòng nhẹ hẳn.'],
        ],
      ],
    },
    {
      id: 'amb_fr_driver',
      name: 'Bác Phu Xe Tây Bắc',
      sprite: 'nguoi_danh_xe',
      speed: 52,
      scale: 0.94,
      waypoints: [{ x: 835, y: 905 }, { x: 1095, y: 915 }, { x: 1325, y: 910 }, { x: 965, y: 910 }],
      barks: ['Xe hàng chạy bon bon trên đường cái!', 'Tránh đường cho xe muối qua nhé bà con!'],
      dialogues: [
        [
          ['Bác Phu Xe Tây Bắc', 'Đường cái nối từ quán sang sân hội nay thông thoáng hẳn, kéo xe nhàn tênh!'],
          ['Trần Phong', 'Chúc bác buôn may bán đắt nhé!'],
        ],
      ],
    },
    {
      id: 'amb_fr_disciple',
      name: 'Đệ Tử Sân Hội',
      sprite: 'ngu_vien',
      speed: 60,
      scale: 0.92,
      waypoints: [{ x: 1055, y: 595 }, { x: 1325, y: 595 }, { x: 1615, y: 595 }, { x: 1335, y: 765 }],
      barks: ['Luyện quyền sớm tinh thần mới sảng khoái!', 'Hội võ năm nay nhiều cao thủ trẻ quá!'],
      dialogues: [
        [
          ['Đệ Tử Sân Hội', 'Huynh Trần Phong ghé sân luyện quyền à? Không khí ở đây lúc nào cũng sôi nổi!'],
          ['Trần Phong', 'Ra hít thở chút gió núi với xem anh em tập luyện cho đỡ cứng chân tay.'],
        ],
      ],
    },
  ],

  region2: [
    {
      id: 'amb_r2_disciple',
      name: 'Đệ Tử Tuần Viện',
      sprite: 'ngu_vien',
      speed: 58,
      scale: 0.92,
      waypoints: [{ x: 265, y: 635 }, { x: 485, y: 515 }, { x: 615, y: 365 }, { x: 455, y: 745 }],
      barks: [
        'Sáng luyện quyền, chiều đọc binh thư — nếp nhà Ngũ Đại Võ Viện!',
        'Cầu đá phía đông thông sang đường lớn tới kinh thành Thăng Long.',
      ],
      dialogues: [
        [
          ['Đệ Tử Tuần Viện', 'Chào đồng môn! Qua cây cầu đá bên đông là con đường xuôi về Thăng Long đấy.'],
          ['Trần Phong', 'Cảnh sắc võ viện yên bình thật, đúng nơi dưỡng khí luyện công.'],
        ],
      ],
    },
    {
      id: 'amb_r2_messenger',
      name: 'Tiểu Đồng Đưa Thư',
      sprite: 'nguoi_phu',
      speed: 64,
      scale: 0.88,
      waypoints: [{ x: 355, y: 425 }, { x: 420, y: 895 }, { x: 415, y: 1125 }, { x: 365, y: 1215 }],
      barks: [
        'Thư khẩn từ các phân viện gửi về đây!',
        'Chạy qua cổng nam một mạch không kịp thở!',
      ],
      dialogues: [
        [
          ['Tiểu Đồng Đưa Thư', 'Huynh ơi tránh đường chút, đệ phải giao mật thư cho chưởng môn trước giờ Ngọ!'],
          ['Trần Phong', 'Cứ chạy đi nhóc, cẩn thận vấp bậc đá cổng nam đấy!'],
        ],
      ],
    },
    {
      id: 'amb_r2_sister',
      name: 'Sư Muội Thất Sơn',
      sprite: 'cam_tu',
      speed: 50,
      scale: 0.92,
      waypoints: [{ x: 215, y: 725 }, { x: 385, y: 625 }, { x: 555, y: 705 }, { x: 325, y: 845 }],
      barks: [
        'Lá trúc rơi đầy sân rồi, quét xong nhìn thanh tịnh hẳn.',
        'Nghe nói Tâm Pháp càng lên cao càng mở thêm nhiều uy lực.',
      ],
      dialogues: [
        [
          ['Sư Muội Thất Sơn', 'Sư huynh nhớ thường xuyên vào tab Tâm Pháp phân bổ điểm nội công nhé, đánh trận nhàn hơn nhiều!'],
          ['Trần Phong', 'Cảm ơn sư muội nhắc, tôi sẽ kiểm tra ngay.'],
        ],
      ],
    },
  ],

  region3: [
    {
      id: 'amb_r3_ferryman',
      name: 'Ông Lái Đò Chương Dương',
      sprite: 'nguoi_lai_do',
      speed: 48,
      scale: 0.94,
      waypoints: [{ x: 165, y: 1135 }, { x: 425, y: 955 }, { x: 565, y: 945 }, { x: 295, y: 1065 }],
      barks: [
        'Đò ngang bến Chương Dương sắp nhổ sào đây!',
        'Nước sông hôm nay êm, chèo một lát là sang tới bờ bên kia.',
      ],
      dialogues: [
        [
          ['Ông Lái Đò Chương Dương', 'Thăng Long ba mươi sáu phố phường, tấp nập nhất vẫn là bến thuyền Chương Dương này!'],
          ['Trần Phong', 'Nhìn đèn lồng phản chiếu xuống mặt sông đẹp thật đấy bác.'],
          ['Ông Lái Đò Chương Dương', 'Đi ngược phố đông bắc là con đường dẫn thẳng lên Ải Sông Hồng nhé cậu!'],
        ],
      ],
    },
    {
      id: 'amb_r3_silk',
      name: 'Cô Hàng Lụa Thăng Long',
      sprite: 'cam_tu',
      speed: 52,
      scale: 0.92,
      waypoints: [{ x: 315, y: 475 }, { x: 465, y: 575 }, { x: 595, y: 685 }, { x: 395, y: 695 }],
      barks: [
        'Lụa tơ tằm mới dệt, mịn như mây trời đây!',
        'Khách kinh thành hôm nay đi dạo chợ đông vui quá.',
      ],
      dialogues: [
        [
          ['Cô Hàng Lụa Thăng Long', 'Công tử đi dạo phố chợ à? Gần giếng đá giữa quảng trường hay có trò vui rối nước lắm đấy!'],
          ['Trần Phong', 'Cảm ơn cô, lát tôi ghé qua xem thử.'],
        ],
      ],
    },
    {
      id: 'amb_r3_porter',
      name: 'Phu Khuân Vác Kinh Thành',
      sprite: 'nguoi_phu',
      speed: 56,
      scale: 0.92,
      waypoints: [{ x: 165, y: 965 }, { x: 425, y: 775 }, { x: 585, y: 315 }, { x: 455, y: 465 }],
      barks: [
        'Hàng từ bến thuyền chuyển lên phố chợ không ngớt tay!',
        'Dạo này thương hội lớn thu mua lương thảo gắt gao lắm...',
      ],
      dialogues: [
        [
          ['Phu Khuân Vác Kinh Thành', 'Này anh bạn, cẩn thận mấy tay tuần đinh kho hàng phía bắc nhé, họ hay xét hỏi người lạ lắm!'],
          ['Trần Phong', 'Cảm ơn anh báo trước, tôi sẽ để mắt.'],
        ],
      ],
    },
  ],

  region4: [
    {
      id: 'amb_r4_ferryman',
      name: 'Lái Đò Bến Đá Sông Hồng',
      sprite: 'nguoi_lai_do',
      speed: 48,
      scale: 0.94,
      waypoints: [{ x: 505, y: 875 }, { x: 585, y: 875 }, { x: 415, y: 835 }, { x: 553, y: 925 }],
      barks: [
        'Sương sông Hồng dày quá, cầm đèn cho rõ lối xuống bậc đá!',
        'Thuyền chở muối vừa cập bến dưới chân ải.',
      ],
      dialogues: [
        [
          ['Lái Đò Bến Đá Sông Hồng', 'Khúc sông này nước xiết lắm, chỉ có bến đá này là thuyền neo an toàn thôi cậu ạ.'],
          ['Trần Phong', 'Sương phủ thế này mà bác vẫn thuộc lòng từng mỏm đá, tài thật!'],
        ],
      ],
    },
    {
      id: 'amb_r4_driver',
      name: 'Phu Vận Lương Đèo Sông Hồng',
      sprite: 'nguoi_danh_xe',
      speed: 52,
      scale: 0.94,
      waypoints: [{ x: 165, y: 1185 }, { x: 355, y: 895 }, { x: 495, y: 455 }, { x: 345, y: 695 }],
      barks: [
        'Đường đèo quanh co nhưng bám theo đá lát là không lo trượt.',
        'Gần tới trạm nghỉ trên đỉnh đèo rồi, cố lên!',
      ],
      dialogues: [
        [
          ['Phu Vận Lương Đèo Sông Hồng', 'Qua hết con dốc phía bắc này là tới Doanh Trại Biên Ải của quân Thiết Giáp đấy!'],
          ['Trần Phong', 'Đi đường đèo sương mù bác nhớ giữ ấm nhé.'],
        ],
      ],
    },
    {
      id: 'amb_r4_guard',
      name: 'Tuần Đinh Canh Cổng Kho',
      sprite: 'ho_ve',
      speed: 54,
      scale: 0.94,
      waypoints: [{ x: 255, y: 475 }, { x: 365, y: 525 }, { x: 501, y: 395 }, { x: 335, y: 155 }],
      barks: [
        'Kiểm tra chốt cửa gỗ kho hàng kẻo gió giật bung!',
        'Người qua ải nhớ đi đúng đường lát đá.',
      ],
      dialogues: [
        [
          ['Tuần Đinh Canh Cổng Kho', 'Trời tối sương xuống nhanh lắm, khách qua ải đừng đứng sát mép vực sông nhé!'],
          ['Trần Phong', 'Biết rồi, tôi đi gọn trong đường đá thôi.'],
        ],
      ],
    },
  ],

  region5: [
    {
      id: 'amb_r5_patrol',
      name: 'Chiến Binh Tuần Tra Biên Ải',
      sprite: 'thiet_giap_linh',
      speed: 62,
      scale: 0.95,
      waypoints: [{ x: 422, y: 395 }, { x: 545, y: 515 }, { x: 345, y: 715 }, { x: 310, y: 569 }],
      barks: [
        'Đổi ca gác cổng Bắc! Giữ vững tinh thần!',
        'Đuốc trên tường thành phải cháy sáng suốt đêm.',
      ],
      dialogues: [
        [
          ['Chiến Binh Tuần Tra Biên Ải', 'Báo cáo tráng sĩ! Cổng Bắc doanh trại thông thẳng vào Hẻm Núi Đỏ — địch đang tập kết rất đông ngoài đó!'],
          ['Trần Phong', 'Anh em giữ vững tường thành, chuyện phá vòng vây cứ để đội tôi lo!'],
        ],
      ],
    },
    {
      id: 'amb_r5_quartermaster',
      name: 'Quân Nhu Tiếp Lương',
      sprite: 'nguoi_phu',
      speed: 56,
      scale: 0.9,
      waypoints: [{ x: 325, y: 565 }, { x: 235, y: 865 }, { x: 345, y: 1065 }, { x: 545, y: 1035 }],
      barks: [
        'Cháo nóng ở bếp lửa chín rồi, mời anh em vừa đổi gác!',
        'Chở thêm tên và dầu đốt lên kho quân khí nào!',
      ],
      dialogues: [
        [
          ['Quân Nhu Tiếp Lương', 'Có thực mới vực được đạo! Anh em ngoài tiền tuyến vất vả lắm, nồi cháo này phải nóng suốt đêm.'],
          ['Trần Phong', 'Hậu cần vững thì tiền tuyến mới đánh thắng được. Cảm ơn anh em nhiều!'],
        ],
      ],
    },
  ],

  region6: [
    {
      id: 'amb_r6_scout',
      name: 'Trinh Sát Thiết Giáp',
      sprite: 'thiet_giap_linh',
      speed: 64,
      scale: 0.94,
      waypoints: [{ x: 375, y: 1215 }, { x: 465, y: 975 }, { x: 355, y: 655 }, { x: 395, y: 425 }],
      barks: [
        'Lách qua hàng chông gỗ cẩn thận, đừng để kẹt bước!',
        'Phía sau cổng đá trên kia là đường lên Đỉnh Tây Bắc.',
      ],
      dialogues: [
        [
          ['Trinh Sát Thiết Giáp', 'Hẻm núi này chông gỗ giăng dày đặc, nhưng đi theo đường chữ S giữa hẻm là vượt qua được hết!'],
          ['Trần Phong', 'Địa hình hiểm thật — đúng kiểu tử địa Chi Lăng. Cảm ơn cậu dẫn lối!'],
        ],
      ],
    },
    {
      id: 'amb_r6_medic',
      name: 'Quân Y Tiền Tuyến',
      sprite: 'nguoi_phu',
      speed: 54,
      scale: 0.9,
      waypoints: [{ x: 345, y: 1085 }, { x: 445, y: 835 }, { x: 335, y: 615 }, { x: 415, y: 885 }],
      barks: [
        'Thuốc cầm máu và băng gạc luôn sẵn sàng!',
        'Khói bụi hẻm núi mù mịt quá, mọi người giữ đội hình nhé!',
      ],
      dialogues: [
        [
          ['Quân Y Tiền Tuyến', 'Tráng sĩ có bị xây xát gì không? Đội quân y chúng tôi túc trực ngay dọc hẻm núi này!'],
          ['Trần Phong', 'Vẫn còn khỏe chán, cảm ơn quân y đã bám sát anh em!'],
        ],
      ],
    },
  ],

  region7: [
    {
      id: 'amb_r7_watcher',
      name: 'Đệ Tử Trấn Đàn',
      sprite: 'ngu_vien',
      speed: 54,
      scale: 0.92,
      waypoints: [{ x: 245, y: 635 }, { x: 495, y: 635 }, { x: 375, y: 845 }, { x: 375, y: 495 }],
      barks: [
        'Trăng đỏ treo cao trên đỉnh núi, linh khí cuộn trào dữ dội...',
        'Đừng bước ra ngoài lan can đá, bên dưới là vực mây sâu thẳm!',
      ],
      dialogues: [
        [
          ['Đệ Tử Trấn Đàn', 'Đứng trên đài cổ trận này cảm nhận rõ từng luồng gió đỉnh Tây Bắc... Trận quyết chiến cuối cùng đang ở ngay trước mắt.'],
          ['Trần Phong', 'Đi tới tận đây rồi, chúng ta sẽ kết thúc mọi chuyện thật gọn gàng!'],
        ],
      ],
    },
    {
      id: 'amb_r7_guard',
      name: 'Hộ Pháp Canh Bậc Đá',
      sprite: 'thiet_giap_linh',
      speed: 50,
      scale: 0.94,
      waypoints: [{ x: 345, y: 1135 }, { x: 375, y: 925 }, { x: 375, y: 745 }, { x: 385, y: 1035 }],
      barks: [
        'Giữ chặt lối bậc đá lên đàn, không để tàn quân địch đánh úp từ sau!',
        'Toàn quân đã sẵn sàng yểm trợ cho đại hiệp!',
      ],
      dialogues: [
        [
          ['Hộ Pháp Canh Bậc Đá', 'Lối lên đỉnh đã được quân ta kiểm soát. Đại hiệp cứ yên tâm tiến lên thượng đài!'],
          ['Trần Phong', 'Đa tạ anh em đã giữ vững hậu phương!'],
        ],
      ],
    },
  ],
};


// === HỆ THỐNG HỘI THOẠI & BONG BÓNG THOẠI ĐỘNG THEO CỐT TRUYỆN & DANH TIẾNG (v2.25.0) ===
export function getStoryEra(chapter = 1) {
  const ch = Math.max(1, Number(chapter) || 1);
  if (ch <= 5) return 'era1';   // Chương 1-5: Khởi đầu & Ngũ Viện (không nhắc phe phản diện về sau)
  if (ch <= 11) return 'era2';  // Chương 6-11: Sông Hồng, thương hội Vạn Lợi & bóng Hắc Ảnh
  if (ch <= 17) return 'era3';  // Chương 12-17: Đèo Hải Vân & vạch mặt Đại Hội Võ Lâm
  if (ch <= 23) return 'era4';  // Chương 18-23: Chiến dịch biên ải & Thiết Kỵ Bắc Triều
  return 'era5';                // Chương 24-28: Hậu chiến & Huyền thoại Đại Việt
}

export function getReputationTier(karma = 0) {
  const k = Number(karma) || 0;
  if (k >= 15) return 'righteous';
  if (k <= -10) return 'ruthless';
  return 'neutral';
}

export function inferAmbientRole(npc) {
  const hay = `${npc?.id || ''} ${npc?.name || ''} ${npc?.sprite || ''}`.toLowerCase();
  if (hay.includes('guard') || hay.includes('patrol') || hay.includes('scout') || hay.includes('lính') || hay.includes('hộ vệ') || hay.includes('hộ pháp') || hay.includes('tuần')) return 'guard';
  if (hay.includes('ferry') || hay.includes('đò') || hay.includes('thuyền')) return 'ferryman';
  if (hay.includes('merchant') || hay.includes('silk') || hay.includes('thương') || hay.includes('tơ') || hay.includes('khách') || hay.includes('lái')) return 'merchant';
  if (hay.includes('disciple') || hay.includes('sister') || hay.includes('watcher') || hay.includes('đệ tử') || hay.includes('sư tỷ') || hay.includes('môn sinh')) return 'disciple';
  return 'villager';
}

const ERA_BARKS = {
  era1: {
    villager: ['Nghe nói ngoài trấn mới có chàng trai ăn mặc lạ lùng ghé quán...', 'Dạo này đệ tử Ngũ Viện qua lại đông hơn hẳn mọi năm.'],
    merchant: ['Đầu mùa khảo hạch, hàng hóa lên giá từng ngày đấy!', 'Khách lạ mới tới vùng này nhớ hỏi giá trước kẻo hớ nhé.'],
    guard: ['Mùa tuyển sinh Ngũ Viện, giữ trật tự cho nghiêm!', 'Đừng gây gổ ngoài phố, có chuyện cứ lên võ đài mà phân cao thấp.'],
    disciple: ['Sắp tới kỳ khảo lực rồi, ai cũng đang rèn quyền cước từ tờ mờ sáng.', 'Nghe nói có người mới đánh tay không mà hạ gục đám chặn đường.'],
    ferryman: ['Nước đầu mùa còn êm, qua sông sớm cho kịp giờ chợ!', 'Bến này dạo gần đây hay có mấy gã mặt lạnh đứng dòm ngó.'],
  },
  era2: {
    villager: ['Từ hôm vụ thu tô ở bến Chương Dương bị phá, dân làng mới đỡ lo!', 'Đêm xuống nhớ cài then cửa, nghe đồn có bóng áo đen lượn lờ ngoài ngõ.'],
    merchant: ['Đám tay chân Vạn Lợi dạo này bớt hống hách hẳn từ khi đụng phải Trần Phong!', 'Hàng đường sông đang bị kiểm gắt lắm, đi đâu cũng phải cẩn thận.'],
    guard: ['Đề cao cảnh giác! Gần đây xuất hiện nhiều kẻ lạ mặt lảng vảng ban đêm.', 'Nghe danh Trần Phong phá sổ tô ở bến sông, quả là có bản lĩnh.'],
    disciple: ['Các sư huynh đang bàn tán xôn xao chuyện Trần Phong chặn phục kích ngoài thành.', 'Giang hồ đang dậy sóng, không còn là những trận tỷ thí nhẹ nhàng nữa rồi.'],
    ferryman: ['Thuyền bè qua Sông Hồng nay thở phào hơn trước, ơn mấy người dám đứng ra chặn bọn thu tô!', 'Đêm qua có mấy con thuyền không đèn lướt qua bến, ta nhìn mà lạnh gáy.'],
  },
  era3: {
    villager: ['Cả vùng này đang kể chuyện đại hiệp Trần Phong lật tẩy âm mưu ở Đại Hội!', 'Đèo Hải Vân nghe nói khói lửa mịt mù mấy hôm nay, mong mọi chuyện sớm yên.'],
    merchant: ['Đường đèo vừa thông lại được đôi chút, thương đoàn ai cũng nhắc tên Trần Phong!', 'Vạn Lợi sụp đổ kéo theo cả chuỗi cửa hàng đổi chủ, thời thế thay đổi nhanh thật.'],
    guard: ['Tăng cường chốt gác! Tàn dư kẻ địch sau Đại Hội vẫn còn lẩn khuất.', 'Trần đại hiệp đi qua đâu là trật tự ở đó ổn định ngay.'],
    disciple: ['Tin Trần Phong đối đầu cao thủ trên đèo Hải Vân đã truyền khắp năm viện!', 'Ai nấy đều lấy trận đánh ở cổng Đại Hội làm bài học thực chiến.'],
    ferryman: ['Khách đi đò hôm nào cũng kể chuyện Đại Hội Võ Lâm, nghe mà hả dạ!', 'Sóng lớn ngoài cửa biển mấy hôm nay chẳng bằng sóng gió giang hồ lúc này.'],
  },
  era4: {
    villager: ['Dân cả làng đang góp gạo, góp thuốc chuyển ra tiền tuyến biên ải.', 'Cầu trời cho Trần Phong cùng nghĩa quân giữ vững cửa ải trước kỵ binh phương Bắc!'],
    merchant: ['Lương thảo và sắt thép đều ưu tiên cho biên ải, buôn bán lúc này cốt giữ được nước.', 'Nghe tin quân ta phá vòng vây thiết kỵ, cả chợ vỗ tay rần rần!'],
    guard: ['Biên ải đang căng như dây đàn! Mọi chốt trực đều sẵn sàng nghênh chiến.', 'Có Trần đại hiệp dẫn mũi tiên phong, tinh thần anh em quân sĩ lên cao lắm!'],
    disciple: ['Năm viện đều cử đệ tử ra biên ải tiếp ứng, không ai chịu đứng nhìn!', 'Khí thế của Trần Phong ở Chi Lăng khiến cả đám thiết kỵ cũng phải chùn bước.'],
    ferryman: ['Đò này ngày chở quân lương, đêm chở tin báo, chẳng dám nghỉ tay một khắc!', 'Thấy cờ nghĩa quân trên bờ Bắc là bà con yên tâm hẳn.'],
  },
  era5: {
    villager: ['Khói lửa biên ải cuối cùng cũng tan rồi, trẻ con trong làng toàn chơi trò đóng vai Trần Phong!', 'Sống tới chừng này tuổi mới thấy ngày thanh bình đẹp đến thế.'],
    merchant: ['Đường buôn Bắc Nam thông suốt trở lại rồi, ai cũng mang ơn đội ngũ của đại hiệp!', 'Khách phương xa tới đây hỏi mua kỷ vật về trận Chi Lăng nhiều lắm đấy.'],
    guard: ['Biên cương yên ổn rồi, nhưng anh em vẫn giữ nếp tuần tra nghiêm ngặt như lời đại hiệp dặn.', 'Được đứng gác cùng thời với những bậc huyền thoại Đại Việt, thật đáng tự hào!'],
    disciple: ['Ngũ Đại Huyền Thoại tụ hội luận võ, cả đời luyện võ hiếm khi được chứng kiến!', 'Đệ tử mới nhập môn đứa nào cũng muốn học cách đánh thực chiến của Trần Phong.'],
    ferryman: ['Sông Hồng nay lại đông thuyền buôn hát đối, không còn tiếng vó ngựa ngoài bờ nữa rồi!', 'Mời đại hiệp lên đò ngắm gió sông, chuyến này lão không lấy một xu bạc!'],
  },
};

const REP_BARKS = {
  righteous: {
    villager: ['Kìa, chẳng phải bậc hiệp nghĩa Trần Phong đó sao! Bà con quý mến lắm!', 'Có Trần đại hiệp ở gần, người dân chúng tôi ngủ ngon hẳn.'],
    merchant: ['Trần đại hiệp ghé qua là vinh hạnh cho cả dãy phố này!', 'Tiếng lành của đại hiệp đồn xa khắp chín phương rồi.'],
    guard: ['Chào đại hiệp! Danh tiếng chính nghĩa của ngài anh em trong đội ai cũng kính phục.', 'Có ngài hỗ trợ giữ an ninh, chúng tôi nhẹ gánh đi nhiều lắm.'],
    disciple: ['Gặp đúng bậc tiền bối chính đạo rồi, xin được chỉ giáo đôi chiêu!', 'Người trong võ lâm ai cũng nể khí tiết quang minh của Trần Phong.'],
    ferryman: ['Đại hiệp đi đâu cứ gọi một tiếng, bến đò này luôn dành chỗ tốt nhất cho ngài!'],
  },
  neutral: {
    villager: ['Chàng trai kia nhìn bước đi vững chãi thật, chắc là người luyện võ lâu năm.', 'Đi đường xa nhớ nghỉ chân uống bát nước chè cho đỡ mệt nhé.'],
    merchant: ['Lãng khách phương xa à? Cần mua trang bị hay tin tức gì cứ hỏi ta.'],
    guard: ['Bước chân gọn gàng, ánh mắt tỉnh táo — người này không phải tay vừa đâu.'],
    disciple: ['Phong thái thực dụng, không hoa mỹ nhưng nhìn là biết rất khó đối phó.'],
    ferryman: ['Khách qua sông cứ ngồi vững, gió chiều nay thổi hơi mạnh đấy.'],
  },
  ruthless: {
    villager: ['Suỵt... nói nhỏ thôi, vị kia nghe nói ra tay dứt khoát lạnh lùng lắm...', 'Tránh đường chút đi, khí thế của vị kiếm khách kia khiến người ta rờn rợn...'],
    merchant: ['À... chào vị khách quý! Cần gì cứ bảo, tôi tuyệt đối không dám nói thách nửa lời!', 'Nghe đồn kẻ nào cản đường vị này đều chẳng có kết cục tốt đẹp...'],
    guard: ['Đứng nghiêm! Vị kia là cao thủ cô độc tiếng tăm lừng lẫy, đừng gây chuyện vô cớ.', 'Ra tay không nương tình, nhưng ít ra chưa từng hại dân lành.'],
    disciple: ['Sát khí nặng quá... cách đánh của Trần Phong đúng là sinh tử chỉ trong gang tấc.', 'Dù hơi đáng sợ, nhưng gặp kẻ ác thì phải có người cứng tay như vậy mới trị được.'],
    ferryman: ['Vị đại hiệp muốn qua bến ngay chứ? Tôi nhổ sào liền đây, không dám chậm trễ!'],
  },
};

function buildEraDialogue(npc, role, era) {
  const n = npc.name;
  const map = {
    era1: {
      villager: [
        [n, 'Này chàng trai, trông bộ đồ với cái bật lửa đồng trên tay cậu lạ lắm nha. Mới từ phương xa lạc tới trấn này à?'],
        ['Trần Phong', 'Cũng coi như đi lạc đường một chuyến dài. Ở đây có tin gì đáng chú ý về Ngũ Viện không?'],
        [n, 'Ngũ Viện sắp mở khảo hạch rồi, người từ khắp nơi đổ về đông lắm. Cậu có võ nghệ thì nhớ giữ sức, đừng đụng độ đám thu tô ngoài cổng chợ.'],
      ],
      guard: [
        [n, 'Người mới tới trấn à? Mấy hôm nay khách giang hồ kéo về dự khảo lực đông lắm, đi lại nhớ tránh gây gổ.'],
        ['Trần Phong', 'Yên tâm, tôi không thích kiếm chuyện — trừ khi có kẻ tự chắn đường trước.'],
        [n, 'Ha, nghe khẩu khí cũng cứng đấy. Giữ cái đầu lạnh là sống khỏe ở chốn này.'],
      ],
      merchant: [
        [n, 'Khách lạ muốn mua ít lương khô hay đồ hộ thân không? Đường lên núi dạo này nhiều kẻ chặn xin tiền lắm đấy.'],
        ['Trần Phong', 'Cảm ơn đã nhắc. Khi nào dư bạc tôi sẽ ghé xem hàng.'],
      ],
      disciple: [
        [n, 'Nghe nói có người ngoài viện chỉ dùng quyền cước tay không mà đánh bật đám côn đồ ở Quán Rồng Lửa — là huynh đài đấy à?'],
        ['Trần Phong', 'Đòn cơ bản thôi, ra tay nhanh gọn trước khi đối thủ kịp rút vũ khí là được.'],
        [n, 'Đánh thực chiến gọn thật đấy! Kỳ khảo lực tới chắc sẽ náo nhiệt lắm đây.'],
      ],
      ferryman: [
        [n, 'Cậu trẻ định qua sông à? Dạo này ngoài bến hay có mấy gã mặt mũi bặm trợn đứng thu tiền bến bãi vô cớ lắm.'],
        ['Trần Phong', 'Nếu chúng thu đúng luật thì không sao, còn ép dân thì sớm muộn cũng có người dọn dẹp thôi.'],
      ],
    },
    era2: {
      villager: [
        [n, 'Ơ, Trần đại hiệp! Cả xóm này đang cảm ơn vụ ngài phá sổ thu tô ở bến Chương Dương đấy. Mấy hôm nay bọn Vạn Lợi hết dám quấy nhiễu rồi!'],
        ['Trần Phong', 'Chúng chỉ tạm rút thôi, chưa xong hẳn đâu. Bà con buổi tối vẫn nên đóng cửa sớm.'],
        [n, 'Vâng, bà con nhớ kỹ lời ngài dặn. Ngài đi đường nhớ cẩn thận đám áo đen lảng vảng ban đêm nhé!'],
      ],
      guard: [
        [n, 'Trần Phong! Nghe tin đội của cậu vừa chặn đứng toán phục kích ngoài cửa thành. Bọn Hắc Ảnh đó ra tay độc lắm, không ai bị thương nặng chứ?'],
        ['Trần Phong', 'Trầy xước chút đỉnh thôi. Đội tuần tra các anh cũng để ý mấy ngõ tối quanh kho hàng nhé.'],
        [n, 'Rõ! Có cậu phối hợp phía ngoài, chúng tôi cũng đỡ lo bị đánh úp.'],
      ],
      merchant: [
        [n, 'Nói nhỏ với đại hiệp nhé — từ khi cậu đánh sập mấy trạm gác lậu của Vạn Lợi, thương nhân nhỏ như chúng tôi mới dám chở hàng qua sông đấy!'],
        ['Trần Phong', 'Buôn bán sòng phẳng mới bền. Nếu thấy dấu vết hàng cấm của chúng, cứ báo cho tôi biết.'],
      ],
      disciple: [
        [n, 'Trần sư huynh! Trong viện ai cũng nhắc chuyện huynh phá vòng vây của Hắc Ảnh Minh. Chiêu phản đòn của huynh lợi hại thật!'],
        ['Trần Phong', 'Đừng ham đánh đẹp mắt, gặp thích khách thì che sườn và khóa tay chúng trước là sống.'],
      ],
      ferryman: [
        [n, 'Trần đại hiệp đấy à! Hôm trước mấy tên tay sai Vạn Lợi vừa thấy bóng thuyền của ngài là chuồn thẳng một mạch.'],
        ['Trần Phong', 'Chạy được hôm nay chứ không chạy mãi được đâu. Lão chèo đò cũng chú ý an toàn nhé.'],
      ],
    },
    era3: {
      villager: [
        [n, 'Trời ơi, đúng là Trần Phong rồi! Nghe người đi chợ kể ngài một tay vạch mặt Trịnh Nghiêm ngay giữa Đại Hội Võ Lâm, nghe mà sướng rơn!'],
        ['Trần Phong', 'Không phải một mình tôi đâu, có anh em đồng hành giữ lưng cả đấy.'],
        [n, 'Dù sao cũng nhờ có ngài mà bọn gian tà không che mắt được thiên hạ nữa!'],
      ],
      guard: [
        [n, 'Sau trận trên đèo Hải Vân và Đại Hội, tên tuổi Trần đại hiệp giờ lính tráng chốt nào cũng biết. Tàn quân địch nghe tới là mất nửa vía!'],
        ['Trần Phong', 'Đừng chủ quan. Đám bị dồn vào đường cùng thường cắn trộm rất rát.'],
      ],
      merchant: [
        [n, 'Đường đèo Hải Vân vừa yên trở lại là đoàn xe của tôi chạy ngay. Mạng lưới độc quyền của Trịnh Nghiêm tan rã rồi, bà con buôn bán dễ thở hẳn!'],
        ['Trần Phong', 'Hàng hóa lưu thông được là tốt rồi. Đi qua đèo vẫn nên thuê thêm hộ tiêu phòng bất trắc.'],
      ],
      disciple: [
        [n, 'Sư huynh! Nghe kể trận phá Huyết Sát trên đèo Hải Vân khốc liệt lắm, huynh đối phó với chiêu đánh lan của chúng kiểu gì vậy?'],
        ['Trần Phong', 'Thấy chúng tụ lực thì lập tức tung đòn choáng ngắt nhịp. Để chúng ra hết chiêu là cả đội trả giá ngay.'],
      ],
      ferryman: [
        [n, 'Từ Bắc vào Nam khách đi đò ai cũng bàn chuyện Đại Hội Võ Lâm. Không ngờ cậu trai năm nào mới ghé bến giờ đã làm chấn động cả giang hồ!'],
        ['Trần Phong', 'Tôi vẫn chỉ muốn làm xong việc rồi sống yên ổn thôi, bác lái đò ạ.'],
      ],
    },
    era4: {
      villager: [
        [n, 'Trần đại hiệp! Dân làng tôi vừa gom được mấy gánh gạo và thảo dược gửi lên Chi Lăng. Ngài ra tiền tuyến nhớ giữ mạng trở về nhé!'],
        ['Trần Phong', 'Bà con yên tâm. Chừng nào chúng tôi còn đứng ở cửa ải, thiết kỵ phương Bắc không bước qua nổi nửa bước.'],
      ],
      guard: [
        [n, 'Báo cáo đại hiệp! Thiết kỵ của Cao Lệ đang áp sát sườn đồi, nhưng anh em chốt này không ai lùi bước. Chỉ chờ hiệu lệnh phản công thôi!'],
        ['Trần Phong', 'Giữ chặt trận tuyến, đừng ham đuổi sâu vào rừng sương. Tôi sẽ đánh thẳng vào mũi chủ lực của chúng.'],
      ],
      merchant: [
        [n, 'Giờ này chẳng ai nghĩ chuyện lời lãi nữa rồi đại hiệp ạ. Xe của tôi đang chở tên gỗ và thuốc cầm máu lên ải, miễn quân ta thắng trận!'],
        ['Trần Phong', 'Hậu cần vững thì tiền tuyến mới trụ nổi. Cảm ơn mọi người rất nhiều.'],
      ],
      disciple: [
        [n, 'Năm viện đều đã tập kết quanh biên ải theo lời hiệu triệu. Được kề vai chiến đấu cùng Trần Phong trong trận này, chết cũng không hối!'],
        ['Trần Phong', 'Đừng nói chuyện chết vội. Phối hợp giữ đội hình cho chặt để tất cả cùng sống mà về ăn mừng!'],
      ],
      ferryman: [
        [n, 'Đêm nay tôi chở thêm ba chuyến lương thảo qua bến. Ngài cứ yên tâm đánh ở phía trước, đường sông phía sau để đám lái đò già này lo!'],
        ['Trần Phong', 'Đa tạ lão bá! Xong chiến dịch này tôi nhất định mời bác một chén rượu ngon.'],
      ],
    },
    era5: {
      villager: [
        [n, 'Trần đại hiệp về thăm trấn đấy à! Từ ngày biên ải thái bình, bọn trẻ con trong làng tối nào cũng đòi nghe kể chuyện ngài phá trận Chi Lăng.'],
        ['Trần Phong', 'Chắc chúng kể phóng đại lên nhiều lắm rồi. Thấy làng xóm yên bình thế này là đủ đáng công rồi.'],
      ],
      guard: [
        [n, 'Kính chào đại hiệp! Đường biên nay đã yên tiếng binh đao, nhưng anh em vẫn giữ kỷ luật tuần tra đúng như thời chiến dịch.'],
        ['Trần Phong', 'Tốt lắm. Thái bình càng phải giữ vững cảnh giác để không kẻ nào dám dòm ngó nữa.'],
      ],
      merchant: [
        [n, 'Chợ búa nay tấp nập gấp đôi ngày xưa rồi đại hiệp! Hôm nay ngài cần mua gì tôi xin biếu không, coi như chút lòng thành của thương nhân đất Việt.'],
        ['Trần Phong', 'Bác cứ giữ nguyên giá cho công bằng, tôi mua bán sòng phẳng quen rồi.'],
      ],
      disciple: [
        [n, 'Tiền bối Trần Phong! Nghe tin Ngũ Đại Huyền Thoại đang luận võ trên đỉnh núi, đệ tử đời sau chúng tôi ai cũng ngưỡng mộ hành trình của ngài!'],
        ['Trần Phong', 'Võ học không có điểm dừng đâu. Cứ luyện chắc căn cơ mỗi ngày, rồi các cậu cũng sẽ vượt qua thôi.'],
      ],
      ferryman: [
        [n, 'Gió sông hôm nay mát quá, đại hiệp nhỉ? Nhớ hồi mới gặp ngài còn là chàng trai lạ mặt, nay đã thành huyền thoại của cả Đại Việt rồi!'],
        ['Trần Phong', 'Đi một vòng lớn thế này, cuối cùng điều quý nhất vẫn là nhìn thấy mọi người bình an.'],
      ],
    },
  };
  return map[era]?.[role] || map[era]?.villager;
}

function buildReputationDialogue(npc, role, repTier, title) {
  const n = npc.name;
  const rankLabel = title || 'Hiệp Khách Giang Hồ';
  if (repTier === 'righteous') {
    if (role === 'guard') {
      return [
        [n, `Kính chào "${rankLabel}" Trần Phong! Chuyện ngài xả thân bảo vệ dân lành đã truyền khắp các chốt gác.`],
        ['Trần Phong', 'Việc cần làm thì làm thôi, anh em gác chốt ngày đêm cũng vất vả chẳng kém.'],
        [n, 'Ngài khiêm tốn quá! Nếu cần tin tức hay tiếp viện quanh vùng này, cứ báo anh em một tiếng.'],
      ];
    }
    return [
      [n, `Ôi, chẳng phải "${rankLabel}" Trần Phong trong lời đồn đây sao! Người dân vùng này ai nhắc tới ngài cũng chắp tay cảm kích.`],
      ['Trần Phong', 'Mọi người gọi quá lời rồi, tôi chỉ không chịu được cảnh kẻ mạnh bắt nạt người yếu thôi.'],
      [n, 'Có người như ngài đi trên giang hồ, dân đen chúng tôi mới thấy ấm lòng!'],
    ];
  }
  if (repTier === 'ruthless') {
    if (role === 'guard') {
      return [
        [n, `Là... "${rankLabel}" Trần Phong. Nghe nói kẻ nào cản đường ngài đều bị hạ gục không kịp trở tay.`],
        ['Trần Phong', 'Tôi chỉ giải quyết nhanh gọn để đỡ rắc rối về sau. Không đụng tới tôi thì cứ yên tâm làm nhiệm vụ.'],
        [n, 'Hiểu rồi... Dù cách làm của ngài hơi lạnh lùng, nhưng bọn cướp quanh đây nghe tên ngài cũng tự khắc rút lui.'],
      ];
    }
    return [
      [n, `Dạ... chào "${rankLabel}"! Người ta đồn khí thế của ngài sắc như dao, kẻ xấu vừa thấy đã run cầm cập...`],
      ['Trần Phong', 'Đừng ngại, tôi chỉ nặng tay với kẻ cầm vũ khí nhắm vào mình thôi. Bà con cứ làm ăn bình thường.'],
      [n, 'Nghe ngài nói vậy tôi cũng yên tâm phần nào. Chúc ngài thượng lộ bình an!'],
    ];
  }
  return [
    [n, `Trông bước chân gọn gàng thế kia, hẳn là vị "${rankLabel}" đang được đồn đại gần đây?`],
    ['Trần Phong', 'Danh xưng chỉ là người ngoài đặt thôi. Đường còn dài, cứ đi rồi tính tiếp.'],
    [n, 'Tính cách thực tế lắm! Trên giang hồ này người biết giữ cái đầu tỉnh táo như cậu mới đi được xa.'],
  ];
}

export function getAmbientBarks(npc, ctx = {}) {
  const era = getStoryEra(ctx.chapter);
  const rep = getReputationTier(ctx.karma);
  const role = inferAmbientRole(npc);
  const base = Array.isArray(npc?.barks) ? npc.barks : [];
  const eraPool = ERA_BARKS[era]?.[role] || [];
  const repPool = REP_BARKS[rep]?.[role] || [];
  // Prioritize story-era & reputation barks so the world visibly evolves, while keeping local flavor
  return [...eraPool, ...repPool, ...base];
}

export function getAmbientDialogue(npc, ctx = {}, idx = 0) {
  const era = getStoryEra(ctx.chapter);
  const rep = getReputationTier(ctx.karma);
  const role = inferAmbientRole(npc);
  const localPool = Array.isArray(npc?.dialogues) && npc.dialogues.length
    ? npc.dialogues
    : [[[npc?.name || 'Người qua đường', 'Chúc đại hiệp thượng lộ bình an!']]];

  const eraDlg = buildEraDialogue(npc, role, era);
  const repDlg = buildReputationDialogue(npc, role, rep, ctx.karmaTitle);
  const combined = [eraDlg, repDlg, ...localPool].filter(Boolean);
  return combined[Math.abs(Number(idx) || 0) % combined.length];
}
