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
      waypoints: [{ x: 245, y: 745 }, { x: 410, y: 910 }, { x: 635, y: 915 }, { x: 315, y: 895 }],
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
      waypoints: [{ x: 1675, y: 595 }, { x: 1815, y: 595 }, { x: 1711, y: 452 }, { x: 1715, y: 635 }],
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
      waypoints: [{ x: 255, y: 895 }, { x: 755, y: 915 }, { x: 1295, y: 895 }, { x: 645, y: 915 }],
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
