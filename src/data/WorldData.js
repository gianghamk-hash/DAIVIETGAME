export const DUNGEONS = [
  {
    id: 'phong_nha',
    name: 'Động Phong Nha',
    dropSetId: 'thiet_ve',
    dropSetName: 'Thiết Vệ',
    bossId: 'thiet_dien_quy',
    floors: 5,
    level: 2,
    element: 'Tho',
    sect: 'VoDang',
    fee: 12,
    relic: 'Long mạch',
    description:
      'Thổ hoặc Võ Đang. Hang ngầm, nước xiết và bí kíp đánh theo hàng.'
  },
  {
    id: 'u_minh',
    name: 'Rừng U Minh',
    dropSetId: 'phong_hanh',
    dropSetName: 'Vân Hành',
    bossId: 'huyet_sat',
    floors: 6,
    level: 5,
    element: 'Hoa',
    sect: 'CaiBang',
    fee: 22,
    relic: 'Hỏa tâm',
    description: 'Hỏa hoặc Cái Bang. Độc chướng và lửa rừng thử sức đội hình.'
  },
  {
    id: 'yen_tu',
    name: 'Núi Yên Tử',
    dropSetId: 'thanh_tam',
    dropSetName: 'Thanh Tâm',
    bossId: 'huyen_co_tu',
    floors: 6,
    level: 7,
    element: 'Kim',
    sect: 'ThieuLam',
    fee: 30,
    relic: 'Thiền định',
    description: 'Kim hoặc Thiếu Lâm. Phá khiên, giữ nội lực qua đường núi.'
  },
  {
    id: 'hoa_lu',
    name: 'Thành cổ Hoa Lư',
    dropSetId: 'thien_loi',
    dropSetName: 'Thiên Lôi',
    bossId: 'nguyet_linh',
    floors: 7,
    level: 10,
    element: 'Thuy',
    sect: 'NgaMi',
    fee: 40,
    relic: 'Binh thư',
    bossLore: 'Ảo ảnh khảo nghiệm cổ trận Hoa Lư — lưu ảnh chân khí do tiền bối phái Nga Mi khắc lên bia đá thành cổ để thử tâm cảnh hậu bối, hoàn toàn tách biệt với Nguyệt Linh ngoài đời thực.',
    bossDialogue: '«Đừng hiểu lầm! Ta chỉ là Ảo Ảnh Nguyệt Linh lưu lại trong cổ trận Hoa Lư để khảo nghiệm kẻ kế thừa Binh Thư — hãy chứng minh tâm cảnh ngươi vững vàng trước ánh trăng!»',
    description: 'Thủy hoặc Nga Mi. Cổ trận giữ thành do Ảo Ảnh Khảo Nghiệm Nguyệt Linh (lưu ảnh chân khí Nga Mi) trấn giữ — không phải phản bội, mà là phép thử tâm cảnh và y võ.'
  },
  {
    id: 'son_doong',
    name: 'Hang Sơn Đoòng',
    dropSetId: 'tam_anh',
    dropSetName: 'Tầm Ảnh',
    bossId: 'doc_le',
    floors: 8,
    level: 12,
    element: 'Moc',
    sect: 'DuongMon',
    fee: 50,
    relic: 'Mộc linh',
    description: 'Mộc hoặc Đường Môn. Tầng sâu có trang bị hiếm và tinh hoa.'
  },
  {
    id: 'ky_uc_ngu_vien',
    name: 'Ký Ức Ngũ Viện',
    dropSetId: 'thien_loi',
    dropSetName: 'Thiên Lôi',
    bossId: 'son_quan',
    floors: 5,
    level: 11,
    element: 'Kim',
    sect: 'ThieuLam',
    fee: 25,
    relic: 'Ngũ Viện Ấn',
    description: 'Ải Thử Thách 5 tầng: tỷ thí trực tiếp với cả 5 vị Chưởng môn Ngũ Viện (Liên Sư → Bạch Sơn → Vân Khách → Đạo Tĩnh → Sơn Quân) cùng Tuyệt Thế Võ Học Trấn Phái.'
  }
];
export const ROOM_NAMES = {
  battle: 'Giao chiến',
  treasure: 'Kho báu',
  event: 'Sự kiện',
  rest: 'Quán nghỉ',
  boss: 'Trấn thủ'
};
export const DAILY_TASKS = [
  {
    id: 'daily_battle',
    label: 'Thắng 3 trận',
    metric: 'wins',
    target: 3,
    silver: 12
  },
  {
    id: 'daily_craft',
    label: 'Luyện đan hoặc rèn 1 lần',
    metric: 'crafts',
    target: 1,
    silver: 8
  },
  {
    id: 'daily_dungeon',
    label: 'Thắng 1 tầng bí cảnh',
    metric: 'floors',
    target: 1,
    silver: 10
  }
];
export const WEEKLY_TASKS = [
  {
    id: 'weekly_battle',
    label: 'Thắng 15 trận trong tuần',
    metric: 'wins',
    target: 15,
    silver: 70
  },
  {
    id: 'weekly_dungeon',
    label: 'Vượt 1 bí cảnh trong tuần',
    metric: 'clears',
    target: 1,
    silver: 50
  }
];
export const LOCAL_LORE = [
  'Một cây làm chẳng nên non. Tank đứng trước, y sư đứng sau; đừng để thầy thuốc thử giáp bằng mặt.',
  'Có công mài sắt, có ngày… hết tiền rèn. Rèn binh khí tăng sức mạnh lâu dài, quán trà chỉ giúp một trận.',
  'Kim khắc Mộc, Mộc khắc Thổ, Thổ khắc Thủy, Thủy khắc Hỏa, Hỏa khắc Kim. Biết người biết ta, bớt tiền thuốc.',
  'Ở Hoa Lư, người ta nói một lời giữ thành còn nặng hơn trăm lời nhận làm minh chủ.',
  'Roi Bình Định nổi tiếng gọn mà chắc. Ở sân quán trọ, đừng múa roi khi người bên cạnh còn bưng bát phở.'
];

export const DUNGEON_BLESSINGS = [
  {
    id: 'kim_chung',
    name: 'Kim Chung Hộ Thể',
    description: 'Đầu mỗi tầng chiến đấu, toàn đội nhận khiên 15% HP tối đa (8 giây).'
  },
  {
    id: 'loi_an',
    name: 'Lôi Ấn Tụ Khí',
    description: 'Toàn đội tăng 20% tốc độ tích lũy nộ khí suốt lượt Bí Cảnh.'
  },
  {
    id: 'huyet_ngoc',
    name: 'Huyết Ngọc Dưỡng Khí',
    description: 'Toàn đội tăng 12% sát thương và hồi thêm 8% HP sau mỗi tầng thắng.'
  },
  {
    id: 'han_suong',
    name: 'Hàn Sương Cốt Lạnh',
    description: 'Toàn đội tăng 10% tỉ lệ bạo kích và 20% sát thương bạo kích.'
  },
  {
    id: 'thanh_phong',
    name: 'Thanh Phong Bộ Pháp',
    description: 'Toàn đội tăng 15% tốc độ đánh và 8% tỉ lệ né tránh.'
  },
  {
    id: 'tinh_tam',
    name: 'Tịnh Tâm Đan Khí',
    description: 'Hồi ngay 25% HP cho toàn đội còn sống và tăng 20% hiệu quả hồi máu.'
  }
];
