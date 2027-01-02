/**
 * DAIVIETGAME v2.38.0 — StoryBeatsDirector (Assistant Director #3)
 * Curated signature stages across ALL major story arcs from Chapter 3 to Chapter 28:
 * - Ch.3 (D03H18): Sát hạch đội hình Ngũ Viện (Điện Nghị Sự)
 * - Ch.4 (D04H19): Trạm kiểm soát chân núi Tây Bắc (Đường Núi)
 * - Ch.5 (D05H05–D05H10, D05H17): Mật Các Kho Đông, Huyết Án Lục Thư, Đỗ Mậu, Sát thủ mái nhà, Biển lửa nhân chứng
 * - Ch.7 (D07H19): Quét sạch phục binh rời bến Chương Dương
 * - Ch.11–12 (D11H19, D12H19): Đỉnh Hải Vân & Đền Cổ Trận
 * - Ch.13 (D13H19): Cổng kiểm soát giả Bến Đò Bắc Giang
 * - Ch.16 (D16H16): Trại Tị Nạn Hậu Tuyến
 * - Ch.18 (D18H19): Đèo Đá Lạng Sơn & Tuyến Tiếp Tế
 * - Ch.22 (D22H16): Quyết đấu 1 vs 1 tại Cửa Ải Chi Lăng
 * - Ch.24 (D24H14): Giao hữu vui vẻ dưới Bình Minh Tây Bắc
 * - Ch.26 (D26H08): Khảo nghiệm Lõi Cổ Trận Hải Vân
 * - Ch.27 (D27H08): Quyết chiến thương cảng Vân Đồn
 */

function makeAlly(id, name, sprite, pos, facingX, ambient) {
  return { id, name, sprite, x: pos.x, y: pos.y, facingX, scale: 0.98, alpha: 1, isEnemy: false, ambient };
}

function makeFoe(id, name, sprite, pos, facingX, ambient, extra = {}) {
  return { id, name, sprite, x: pos.x, y: pos.y, facingX, scale: extra.scale ?? 0.98, alpha: extra.alpha ?? 1, isEnemy: true, ambient, ...extra };
}

export function buildCuratedStoryBeat(ep, scenesMap, findClearSpot) {
  if (!ep?.id) return null;

  // === D03H18: Trận sát hạch đội hình Ngũ Viện (Điện Nghị Sự) ===
  if (ep.id === 'D03H18') {
    const scene = scenesMap.region2_hall || scenesMap.region2;
    const playerStart = findClearSpot(scene, 378, 975, 24);
    const sonQuanPos = findClearSpot(scene, 378, 520, 24);
    const daoTinhPos = findClearSpot(scene, 265, 560, 24);
    const thietYenPos = findClearSpot(scene, 290, 915, 24);
    const mocAnPos = findClearSpot(scene, 465, 915, 24);
    return {
      sceneId: scene.id,
      lighting: 'day',
      trackerHint: 'BOSS KHẢO HẠCH: Bước lên giữa Điện Nghị Sự tiếp chiêu Sơn Quân!',
      playerStart,
      targetNpc: 'son_quan',
      cast: [
        makeFoe('son_quan', 'Sơn Quân (Sát Hạch)', 'son_quan', sonQuanPos, 1, 'Bày trận đi! Để ta xem bản lĩnh của đội hình mới!', { scale: 1.1 }),
        makeFoe('ngu_vien_1', 'Đệ Tử Ngũ Viện', 'ngu_vien', findClearSpot(scene, 485, 565, 24), -1, 'Tiếp chiêu!'),
        makeAlly('dao_tinh', 'Đạo Tĩnh', 'dao_tinh', daoTinhPos, 1, 'Đánh đúng tiết tấu, đừng để rối đội hình!'),
        makeAlly('companion_53', 'Thiết Yến', 'companion_53', thietYenPos, 1, 'Ta giữ cánh trái cho ngươi!'),
        makeAlly('companion_23', 'Mộc An', 'companion_23', mocAnPos, -1, 'Phía sau cứ để ta lo!'),
      ],
      props: [
        { id: 'prop_D03H18', name: 'Đài Sát Hạch Ngũ Viện', x: 378, y: 730, target: true, propKind: 'council', hint: ep.title },
      ],
      triggerZone: { x: 378, y: 730, r: 96, cutscene: 'assistant_martial_duel', autoTargetNpc: 'son_quan' },
      ambientTrigger: null,
      autoCutscene: null,
      epMeta: {
        id: ep.id, chapter: ep.chapter, episode: ep.episode, title: ep.title, kind: ep.kind, sceneId: scene.id,
        primary: { id: 'son_quan', name: 'Sơn Quân (Sát Hạch)', sprite: 'son_quan', isEnemy: true },
        mainPos: sonQuanPos, playerStart, triggerPos: { x: 378, y: 730 },
        duelCaption: 'Sơn Quân chắp tay bước lên giữa Điện Nghị Sự — trận khảo hạch Ngũ Viện chính thức khai cuộc!',
      },
    };
  }

  // === D05H05: Mật Các Kho Đông — Bẫy chờ sẵn ===
  if (ep.id === 'D05H05') {
    const scene = scenesMap.region3_vault || scenesMap.region3;
    const playerStart = findClearSpot(scene, 378, 1060, 24);
    const maiPos = findClearSpot(scene, 310, 995, 24);
    const deskProp = findClearSpot(scene, 378, 495, 22);
    return {
      sceneId: scene.id,
      lighting: 'night',
      trackerHint: 'Cùng Mai Tước tiến sâu vào Mật Các Kho Đông',
      playerStart,
      targetNpc: 'companion_08',
      cast: [
        makeAlly('companion_08', 'Mai Tước', 'companion_08', maiPos, 1, 'Cẩn thận, đèn trong mật các tắt hết rồi... có mùi khét bất thường!'),
        makeFoe('ho_ve_1', 'Hộ vệ Vạn Lợi', 'ho_ve', findClearSpot(scene, 295, 595, 24), 1, 'Đứng lại! Ai dám lẻn vào kho đông?', { interactable: false, alpha: ep.kind === 'battle' ? 1 : 0.85 }),
        makeFoe('ho_ve_2', 'Hộ vệ Vạn Lợi', 'ho_ve', findClearSpot(scene, 465, 595, 24), -1, 'Khoá cửa lại!', { interactable: false, alpha: ep.kind === 'battle' ? 1 : 0.85 }),
      ],
      props: [
        { id: 'prop_D05H05_ledger', name: 'Án Thư Kho Đông Vạn Lợi', x: deskProp.x, y: deskProp.y, target: true, propKind: 'evidence', hint: ep.title },
      ],
      triggerZone: { x: 378, y: 720, r: 98, cutscene: ep.kind === 'battle' ? 'assistant_night_ambush' : 'auto_stealth_clue', autoTargetNpc: 'companion_08' },
      ambientTrigger: null,
      autoCutscene: null,
      epMeta: {
        id: ep.id, chapter: ep.chapter, episode: ep.episode, title: ep.title, kind: ep.kind, sceneId: scene.id,
        primary: { id: 'companion_08', name: 'Mai Tước', sprite: 'companion_08', isEnemy: false },
        mainPos: deskProp, playerStart, triggerPos: { x: 378, y: 720 },
      },
    };
  }

  // === D05H06: Huyết Án Trong Phòng Kín — Xác Lục Thư + Toán lính đạp cửa xông vào! ===
  if (ep.id === 'D05H06') {
    const scene = scenesMap.region3_vault || scenesMap.region3;
    const playerStart = findClearSpot(scene, 378, 955, 24);
    const maiPos = findClearSpot(scene, 315, 895, 24);
    const lucThuPos = findClearSpot(scene, 378, 555, 24);
    const cluePos = findClearSpot(scene, 428, 575, 20);
    const deskPos = findClearSpot(scene, 305, 510, 20);

    return {
      sceneId: scene.id,
      lighting: 'night',
      trackerHint: 'ĐIỀU TRA: Kiểm tra Lục Thư đang nằm gục bên án thư!',
      playerStart,
      targetNpc: 'ho_ve_lead',
      cast: [
        makeAlly('companion_08', 'Mai Tước', 'companion_08', maiPos, 1, 'Trần Phong! Lục Thư nằm kia... mau lại xem!'),
        {
          id: 'luc_thu_body', name: 'Lục Thư (Tử Nạn)', sprite: 'vu_binh',
          x: lucThuPos.x, y: lucThuPos.y, facingX: 1, scale: 0.94, alpha: 1,
          knocked: true, isEnemy: false, interactable: false, ambient: '...',
        },
        makeFoe('ho_ve_lead', 'Đội Trưởng Hộ Vệ Vạn Lợi', 'ho_ve', findClearSpot(scene, 378, 815, 24), 1, 'Bắt sống chúng! Kẻ sát hại Lục Thư ở ngay trong phòng!', { scale: 1.04, alpha: 0, spawnFrom: { x: 378, y: 1150 } }),
        makeFoe('ho_ve_left', 'Hộ Vệ Vạn Lợi', 'ho_ve', findClearSpot(scene, 285, 760, 24), 1, 'Chặn cửa không cho thoát!', { scale: 0.96, alpha: 0, spawnFrom: { x: 328, y: 1140 } }),
        makeFoe('ho_ve_right', 'Hộ Vệ Vạn Lợi', 'ho_ve', findClearSpot(scene, 472, 760, 24), -1, 'Bao vây cả hai đứa!', { scale: 0.96, alpha: 0, spawnFrom: { x: 428, y: 1140 } }),
      ],
      props: [
        { id: 'prop_D05H06_bloodseal', name: 'Vết Chưởng Huyết Nguyệt', x: cluePos.x, y: cluePos.y, target: true, propKind: 'blood_seal', hint: 'Kiểm tra dấu vết trên người Lục Thư' },
        { id: 'prop_D05H06_ledger', name: 'Sổ Sách Kho Đông', x: deskPos.x, y: deskPos.y, target: false, propKind: 'evidence', hint: 'Bàn làm việc bị lục soát' },
      ],
      triggerZone: { x: lucThuPos.x, y: lucThuPos.y + 65, r: 110, cutscene: 'assistant_guard_raid', autoTargetNpc: 'ho_ve_lead' },
      ambientTrigger: null,
      autoCutscene: null,
      epMeta: {
        id: ep.id, chapter: ep.chapter, episode: ep.episode, title: ep.title, kind: ep.kind, sceneId: scene.id,
        primary: { id: 'ho_ve_lead', name: 'Đội Trưởng Hộ Vệ Vạn Lợi', sprite: 'ho_ve', isEnemy: true },
        mainPos: lucThuPos, playerStart, triggerPos: { x: lucThuPos.x, y: lucThuPos.y + 65 },
        raidDiscoverCaption: 'Lục Thư đã tắt thở bên án thư — trên ngực hằn rõ dấu chưởng Huyết Nguyệt đỏ sẫm!',
        raidChargeCaption: 'RẦM! Cửa Mật Các bị đạp tung — toán hộ vệ Vạn Lợi cầm đao xông ập vào bao vây!',
        raidStandoffCaption: 'Đội trưởng hộ vệ quát lớn: "Bắt sống kẻ giết Lục Thư! Không cho chúng thoát!"',
      },
    };
  }

  // === D05H07: Đỗ Mậu dàn dựng vu oan ngay tại Mật Các ===
  if (ep.id === 'D05H07') {
    const scene = scenesMap.region3_vault || scenesMap.region3;
    const playerStart = findClearSpot(scene, 378, 920, 24);
    const doMauPos = findClearSpot(scene, 378, 580, 24);
    const isFight = ep.kind === 'battle' || ep.kind === 'boss';
    return {
      sceneId: scene.id,
      lighting: 'night',
      trackerHint: 'Đối chất Đỗ Mậu tại Phủ Kiểm Sát · Mật Các',
      playerStart,
      targetNpc: 'do_mau',
      cast: [
        { id: 'do_mau', name: 'Đỗ Mậu', sprite: 'do_mau', x: doMauPos.x, y: doMauPos.y, facingX: 1, scale: 1.04, alpha: 1, isEnemy: isFight, ambient: 'Nhân chứng vật chứng rành rành — hai ngươi còn gì để chối cãi?' },
        makeAlly('companion_08', 'Mai Tước', 'companion_08', findClearSpot(scene, 308, 880, 24), 1, 'Đỗ Mậu cố tình bịt đầu mối — đừng mắc bẫy lời khai của lão!'),
        makeFoe('ho_ve_1', 'Hộ vệ Vạn Lợi', 'ho_ve', findClearSpot(scene, 285, 625, 24), 1, 'Đứng yên!', { interactable: false }),
        makeFoe('ho_ve_2', 'Hộ vệ Vạn Lợi', 'ho_ve', findClearSpot(scene, 470, 625, 24), -1, 'Vây chặt lối ra!', { interactable: false }),
      ],
      props: [
        { id: 'prop_D05H07_warrant', name: 'Trát Truy Nã Khẩn', x: 455, y: 520, target: false, propKind: 'evidence', hint: ep.title },
      ],
      triggerZone: isFight ? { x: 378, y: 740, r: 96, cutscene: 'auto_battle_ambush', autoTargetNpc: 'do_mau' } : null,
      ambientTrigger: null,
      autoCutscene: isFight ? null : 'auto_stealth_clue',
      epMeta: {
        id: ep.id, chapter: ep.chapter, episode: ep.episode, title: ep.title, kind: ep.kind, sceneId: scene.id,
        primary: { id: 'do_mau', name: 'Đỗ Mậu', sprite: 'do_mau', isEnemy: true },
        mainPos: doMauPos, playerStart, triggerPos: { x: 378, y: 740 },
      },
    };
  }

  // === D05H08: Sát thủ áo viền đỏ trên mái nhà Bến Sông ===
  if (ep.id === 'D05H08') {
    const scene = scenesMap.region3_dock || scenesMap.region3;
    const playerStart = findClearSpot(scene, 378, 960, 24);
    const assassinPos = findClearSpot(scene, 378, 565, 24);
    return {
      sceneId: scene.id,
      lighting: 'night',
      trackerHint: 'Cảnh giác sát thủ phục kích trên mái phố cổ!',
      playerStart,
      targetNpc: 'hac_anh_roof',
      cast: [
        makeAlly('companion_08', 'Mai Tước', 'companion_08', findClearSpot(scene, 305, 915, 24), 1, 'Trên mái nhà có bóng áo viền đỏ — cẩn thận ám khí!'),
        makeFoe('hac_anh_roof', 'Sát Thủ Áo Viền Đỏ', 'hac_anh', assassinPos, -1, 'Biết quá nhiều rồi — để mạng lại đây!', { scale: 1.04, alpha: 0 }),
        makeFoe('hac_anh_f1', 'Hắc Ảnh Mật Thám', 'hac_anh', findClearSpot(scene, 280, 625, 24), 1, 'Khóa đường rút!', { scale: 0.94, alpha: 0 }),
        makeFoe('hac_anh_f2', 'Hắc Ảnh Mật Thám', 'hac_anh', findClearSpot(scene, 475, 625, 24), -1, 'Hạ sát!', { scale: 0.94, alpha: 0 }),
      ],
      props: [
        { id: 'prop_D05H08_dart', name: 'Phi Tiêu Viền Đỏ', x: 378, y: 725, target: true, propKind: 'blood_seal', hint: ep.title },
      ],
      triggerZone: { x: 378, y: 740, r: 105, cutscene: 'assistant_night_ambush', autoTargetNpc: 'hac_anh_roof' },
      ambientTrigger: null,
      autoCutscene: null,
      epMeta: {
        id: ep.id, chapter: ep.chapter, episode: ep.episode, title: ep.title, kind: ep.kind, sceneId: scene.id,
        primary: { id: 'hac_anh_roof', name: 'Sát Thủ Áo Viền Đỏ', sprite: 'hac_anh', isEnemy: true },
        mainPos: assassinPos, playerStart, triggerPos: { x: 378, y: 740 },
        ambushCaption: 'Ánh thép lóe trên mái ngói Bến Chương Dương — sát thủ áo viền đỏ tung khói đen đáp xuống!',
      },
    };
  }

  // === D05H10: Phá vòng vây Bến Sông Chương Dương cùng Mai Tước ===
  if (ep.id === 'D05H10') {
    const scene = scenesMap.region3_dock || scenesMap.region3;
    const playerStart = findClearSpot(scene, 378, 965, 24);
    const leadPos = findClearSpot(scene, 378, 560, 24);
    return {
      sceneId: scene.id,
      lighting: 'night',
      trackerHint: 'CHIẾN ĐẤU: Cùng Mai Tước phá vòng vây tại Bến Chương Dương!',
      playerStart,
      targetNpc: 'ho_ve_boss',
      cast: [
        makeAlly('companion_08', 'Mai Tước', 'companion_08', findClearSpot(scene, 305, 920, 24), 1, 'Bám sát ta! Phá vỡ mũi chính diện này là ra được bến thuyền!'),
        makeFoe('ho_ve_boss', 'Tổng Quản Hộ Vệ Vạn Lợi', 'ho_ve', leadPos, -1, 'Đóng chặt bến thuyền! Không ai được rời khỏi Thăng Long đêm nay!', { scale: 1.08 }),
        makeFoe('ho_ve_1', 'Hộ Vệ Vạn Lợi', 'ho_ve', findClearSpot(scene, 275, 615, 24), 1, 'Xông lên!'),
        makeFoe('ho_ve_2', 'Hộ Vệ Vạn Lợi', 'ho_ve', findClearSpot(scene, 480, 615, 24), -1, 'Vây chặt!'),
      ],
      props: [
        { id: 'prop_D05H10_boat', name: 'Thuyền Rút Lui Bến Chương Dương', x: 378, y: 430, target: false, propKind: 'evidence', hint: ep.title },
      ],
      triggerZone: { x: 378, y: 740, r: 100, cutscene: 'assistant_war_front', autoTargetNpc: 'ho_ve_boss' },
      ambientTrigger: null,
      autoCutscene: null,
      epMeta: {
        id: ep.id, chapter: ep.chapter, episode: ep.episode, title: ep.title, kind: ep.kind, sceneId: scene.id,
        primary: { id: 'ho_ve_boss', name: 'Tổng Quản Hộ Vệ Vạn Lợi', sprite: 'ho_ve', isEnemy: true },
        mainPos: leadPos, playerStart, triggerPos: { x: 378, y: 740 },
      },
    };
  }

  // === D05H17: BOSS — Bảo vệ nhân chứng giữa biển lửa ===
  if (ep.id === 'D05H17') {
    const scene = scenesMap.region3_vault || scenesMap.region3;
    const playerStart = findClearSpot(scene, 378, 960, 24);
    const bossPos = findClearSpot(scene, 378, 560, 24);
    const rescueSpot = findClearSpot(scene, 378, 865, 24);
    return {
      sceneId: scene.id,
      lighting: 'dusk',
      trackerHint: 'BOSS: Bảo vệ nhân chứng giữa biển lửa Mật Các Kho Đông!',
      playerStart,
      targetNpc: 'hac_anh',
      cast: [
        makeAlly('companion_08', 'Mai Tước', 'companion_08', findClearSpot(scene, 295, 910, 24), 1, 'Lửa bốc cao quá! Phải giữ nhân chứng sống để ra đối chất!'),
        makeAlly('captive_D05H17', 'Nhân Chứng Kho Đông', 'nguoi_phu', findClearSpot(scene, 465, 905, 24), -1, 'Đừng để chúng đốt sạch sổ sách!'),
        makeFoe('hac_anh', 'Ám Sứ Hắc Ảnh Minh', 'hac_anh', bossPos, -1, 'Thiêu sạch cả người lẫn chứng cứ đêm nay!', { scale: 1.12 }),
        makeFoe('ho_ve_1', 'Sát Thủ Hắc Ảnh', 'hac_anh', findClearSpot(scene, 275, 625, 24), 1, 'Châm lửa!'),
        makeFoe('ho_ve_2', 'Sát Thủ Hắc Ảnh', 'hac_anh', findClearSpot(scene, 480, 625, 24), -1, 'Không cho ai thoát!'),
      ],
      props: [
        { id: 'fire_D05H17_a', name: 'Biển Lửa Kho Đông', x: 245, y: 530, target: false, propKind: 'fire', hint: ep.title },
        { id: 'fire_D05H17_b', name: 'Hồ Sơ Bốc Cháy', x: 510, y: 530, target: false, propKind: 'fire', hint: ep.title },
        { id: 'cage_D05H17', name: 'Vòng Bảo Vệ Nhân Chứng', x: rescueSpot.x, y: rescueSpot.y, target: true, propKind: 'cage', hint: ep.title },
      ],
      triggerZone: { x: rescueSpot.x, y: rescueSpot.y, r: 100, cutscene: 'assistant_rescue_breach', autoTargetNpc: 'hac_anh' },
      ambientTrigger: null,
      autoCutscene: null,
      epMeta: {
        id: ep.id, chapter: ep.chapter, episode: ep.episode, title: ep.title, kind: ep.kind, sceneId: scene.id,
        primary: { id: 'hac_anh', name: 'Ám Sứ Hắc Ảnh Minh', sprite: 'hac_anh', isEnemy: true },
        mainPos: bossPos, playerStart, triggerPos: rescueSpot,
        rescueCaption: 'Khói lửa ngút trời trong Mật Các — sát thủ Hắc Ảnh Minh phóng hỏa hòng bịt miệng nhân chứng!',
      },
    };
  }

  // === D12H19: BOSS — Phá chốt chặn cuối cùng trên Đèo Hải Vân & Đền Cổ Trận ===
  if (ep.id === 'D12H19') {
    const scene = scenesMap.region4_haivan || scenesMap.region4;
    const playerStart = findClearSpot(scene, 378, 990, 24);
    const bossPos = findClearSpot(scene, 378, 560, 24);
    return {
      sceneId: scene.id,
      lighting: 'dusk',
      trackerHint: 'BOSS: Phá chốt chặn cuối cùng tại Đền Cổ Trận Hải Vân!',
      playerStart,
      targetNpc: 'huyet_sat_linh',
      cast: [
        makeAlly('nguyet_linh', 'Nguyệt Linh', 'nguyet_linh', findClearSpot(scene, 290, 935, 24), 1, 'Cổ trận đang hút linh khí — phải đánh vỡ hộ pháp giữ trận trước!'),
        makeAlly('companion_08', 'Mai Tước', 'companion_08', findClearSpot(scene, 465, 935, 24), -1, 'Bách Bộ đang yểm trợ từ sườn đá — tiến lên!'),
        makeFoe('huyet_sat_linh', 'Hộ Pháp Huyết Sát', 'huyet_sat_linh', bossPos, -1, 'Kẻ nào bước lên Đền Cổ Trận đều phải bỏ mạng!', { scale: 1.14 }),
        makeFoe('hac_anh_1', 'Mật Thám Huyết Nguyệt', 'hac_anh', findClearSpot(scene, 275, 620, 24), 1, 'Giữ trận!'),
        makeFoe('hac_anh_2', 'Mật Thám Huyết Nguyệt', 'hac_anh', findClearSpot(scene, 480, 620, 24), -1, 'Khóa lối lên đỉnh!'),
      ],
      props: [
        { id: 'ritual_D12H19', name: 'Bệ Đá Đền Cổ Trận', x: 378, y: 695, target: true, propKind: 'ritual', hint: ep.title },
      ],
      triggerZone: { x: 378, y: 745, r: 102, cutscene: 'assistant_ritual_disrupt', autoTargetNpc: 'huyet_sat_linh' },
      ambientTrigger: null,
      autoCutscene: null,
      epMeta: {
        id: ep.id, chapter: ep.chapter, episode: ep.episode, title: ep.title, kind: ep.kind, sceneId: scene.id,
        primary: { id: 'huyet_sat_linh', name: 'Hộ Pháp Huyết Sát', sprite: 'huyet_sat_linh', isEnemy: true },
        mainPos: bossPos, playerStart, triggerPos: { x: 378, y: 745 },
        ritualCaption: 'Vòng rune Đền Cổ Trận Hải Vân rực sáng giữa màn sương — Hộ Pháp Huyết Sát hiện thân!',
      },
    };
  }

  // === D22H16: Quyết Đấu 1 vs 1: Phá Quân Bàn Nhược vs. Kim Cang Bất Hoại ===
  if (ep.id === 'D22H16') {
    const scene = scenesMap.region6 || scenesMap.region6_command;
    const playerStart = findClearSpot(scene, 378, 940, 24);
    const bossPos = findClearSpot(scene, 378, 560, 24);
    const duelSpot = findClearSpot(scene, 378, 690, 24);
    return {
      sceneId: scene.id,
      lighting: 'dusk',
      trackerHint: 'QUYẾT ĐẤU 1 VS 1: Đối mặt trực diện Chủ Tướng Cao Lệ tại Chi Lăng!',
      playerStart,
      targetNpc: 'cao_le',
      cast: [
        makeFoe('cao_le', 'Chủ Tướng Cao Lệ', 'cao_le', bossPos, -1, 'Bỏ hết binh sĩ lại! Một mình ngươi đấu với Kim Cang Bất Hoại của ta!', { scale: 1.18 }),
        makeAlly('companion_01', 'Lôi Nam', 'companion_01', findClearSpot(scene, 245, 970, 24), 1, 'Trần Phong! Cẩn thận thế Phá Quân của lão!'),
        makeAlly('companion_08', 'Mai Tước', 'companion_08', findClearSpot(scene, 510, 970, 24), -1, 'Bọn ta giữ vòng ngoài — không ai được xen vào trận đấu này!'),
      ],
      props: [
        { id: 'duel_D22H16', name: 'Chiến Địa Quyết Đấu Chi Lăng', x: duelSpot.x, y: duelSpot.y, target: true, propKind: 'council', hint: ep.title },
      ],
      triggerZone: { x: duelSpot.x, y: duelSpot.y, r: 100, cutscene: 'assistant_martial_duel', autoTargetNpc: 'cao_le' },
      ambientTrigger: null,
      autoCutscene: null,
      epMeta: {
        id: ep.id, chapter: ep.chapter, episode: ep.episode, title: ep.title, kind: ep.kind, sceneId: scene.id,
        primary: { id: 'cao_le', name: 'Chủ Tướng Cao Lệ', sprite: 'cao_le', isEnemy: true },
        mainPos: bossPos, playerStart, triggerPos: duelSpot,
        duelCaption: 'Gió đỏ Hẻm Núi Đỏ cuộn xoáy — Trần Phong đối mặt trực diện Cao Lệ trong trận chiến sinh tử!',
      },
    };
  }

  // === D24H14: Giao hữu vui vẻ với các đồng đội dưới Bình Minh Tây Bắc ===
  if (ep.id === 'D24H14') {
    const scene = scenesMap.region7_dawn || scenesMap.region7;
    const playerStart = findClearSpot(scene, 378, 960, 24);
    const centerPos = findClearSpot(scene, 378, 560, 24);
    const dawnSpot = findClearSpot(scene, 378, 740, 24);
    return {
      sceneId: scene.id,
      lighting: 'day',
      trackerHint: 'LUẬN VÕ GIAO HỮU: Lên Đài Bình Minh tỷ thí cùng Hùng Côn, Kim Cang & Bách Bộ!',
      playerStart,
      targetNpc: 'companion_58',
      cast: [
        makeFoe('companion_58', 'Hùng Côn Đại Hiệp', 'companion_58', centerPos, -1, 'Hòa bình rồi — hôm nay ta phải thử sức với đội hình Trần Phong một trận ra trò!', { scale: 1.06 }),
        makeFoe('companion_59', 'Kim Cang Thánh Mẫu', 'companion_59', findClearSpot(scene, 285, 610, 24), 1, 'Giữ vững đội hình đi nhé!'),
        makeFoe('companion_10', 'Bách Bộ', 'companion_10', findClearSpot(scene, 470, 610, 24), -1, 'Đừng nương tay đấy!'),
        makeAlly('companion_01', 'Lôi Nam', 'companion_01', findClearSpot(scene, 275, 910, 24), 1, 'Ta đứng cánh trái cùng cậu, Trần Phong!'),
        makeAlly('companion_08', 'Mai Tước', 'companion_08', findClearSpot(scene, 480, 910, 24), -1, 'Để ta mở nhịp đánh giao hữu trận này!'),
      ],
      props: [
        { id: 'dawn_D24H14', name: 'Đài Luận Võ Bình Minh', x: dawnSpot.x, y: dawnSpot.y, target: true, propKind: 'council', hint: ep.title },
      ],
      triggerZone: { x: dawnSpot.x, y: dawnSpot.y, r: 96, cutscene: 'assistant_martial_duel', autoTargetNpc: 'companion_58' },
      ambientTrigger: null,
      autoCutscene: null,
      epMeta: {
        id: ep.id, chapter: ep.chapter, episode: ep.episode, title: ep.title, kind: ep.kind, sceneId: scene.id,
        primary: { id: 'companion_58', name: 'Hùng Côn Đại Hiệp', sprite: 'companion_58', isEnemy: true },
        mainPos: centerPos, playerStart, triggerPos: dawnSpot,
        duelCaption: 'Ánh bình minh rực rỡ trên Đỉnh Tây Bắc — các đồng đội cùng nhau luận võ giao hữu!',
      },
    };
  }

  return null;
}
