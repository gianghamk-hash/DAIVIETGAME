/**
 * DAIVIETGAME v2.37.0 — StoryBeatsDirector (Assistant Director #3)
 * Curated signature stages for key plot arcs across Chapters 3–28:
 * - Ch.5 Mật Các Kho Đông / Huyết Án Lục Thư / Mai Tước arc (D05H05–D05H11)
 * - Ch.3–4 Ngũ Viện Điện Nghị Sự & Đường Núi Tây Bắc arcs
 * - Ch.6–28 key turning points
 */

export function buildCuratedStoryBeat(ep, scenesMap, findClearSpot) {
  if (!ep?.id) return null;

  // === D05H05: Mật Các Kho Đông — Bẫy chờ sẵn ===
  if (ep.id === 'D05H05') {
    const scene = scenesMap.region3_vault || scenesMap.region3;
    const playerStart = findClearSpot(scene, 378, 1060, 24);
    const maiPos = findClearSpot(scene, 310, 995, 24);
    const guard1 = findClearSpot(scene, 295, 595, 24);
    const guard2 = findClearSpot(scene, 465, 595, 24);
    const deskProp = findClearSpot(scene, 378, 495, 22);
    return {
      sceneId: scene.id,
      lighting: 'night',
      trackerHint: 'Cùng Mai Tước tiến sâu vào Mật Các Kho Đông',
      playerStart,
      targetNpc: 'companion_08',
      cast: [
        {
          id: 'companion_08',
          name: 'Mai Tước',
          sprite: 'companion_08',
          x: maiPos.x,
          y: maiPos.y,
          facingX: 1,
          scale: 0.98,
          alpha: 1,
          isEnemy: false,
          ambient: 'Cẩn thận, đèn trong mật các tắt hết rồi... có mùi khét bất thường!',
        },
        {
          id: 'ho_ve_1',
          name: 'Hộ vệ Vạn Lợi',
          sprite: 'ho_ve',
          x: guard1.x,
          y: guard1.y,
          facingX: 1,
          scale: 0.96,
          alpha: ep.kind === 'battle' ? 1 : 0.85,
          isEnemy: true,
          interactable: false,
          ambient: 'Đứng lại! Ai dám lẻn vào kho đông?',
        },
        {
          id: 'ho_ve_2',
          name: 'Hộ vệ Vạn Lợi',
          sprite: 'ho_ve',
          x: guard2.x,
          y: guard2.y,
          facingX: -1,
          scale: 0.96,
          alpha: ep.kind === 'battle' ? 1 : 0.85,
          isEnemy: true,
          interactable: false,
          ambient: 'Khoá cửa lại!',
        },
      ],
      props: [
        {
          id: 'prop_D05H05_ledger',
          name: 'Án Thư Kho Đông Vạn Lợi',
          x: deskProp.x,
          y: deskProp.y,
          target: true,
          propKind: 'evidence',
          hint: ep.title,
        },
      ],
      triggerZone: {
        x: 378,
        y: 720,
        r: 98,
        cutscene: ep.kind === 'battle' ? 'assistant_night_ambush' : 'auto_stealth_clue',
        autoTargetNpc: 'companion_08',
      },
      ambientTrigger: null,
      autoCutscene: null,
      epMeta: {
        id: ep.id,
        chapter: ep.chapter,
        episode: ep.episode,
        title: ep.title,
        kind: ep.kind,
        sceneId: scene.id,
        primary: { id: 'companion_08', name: 'Mai Tước', sprite: 'companion_08', isEnemy: false },
        mainPos: deskProp,
        playerStart,
        triggerPos: { x: 378, y: 720 },
      },
    };
  }

  // === D05H06: Huyết Án Trong Phòng Kín — Phát hiện xác Lục Thư + Toán lính xông vào! ===
  if (ep.id === 'D05H06') {
    const scene = scenesMap.region3_vault || scenesMap.region3;
    const playerStart = findClearSpot(scene, 378, 955, 24);
    const maiPos = findClearSpot(scene, 315, 895, 24);
    const lucThuPos = findClearSpot(scene, 378, 555, 24);
    const cluePos = findClearSpot(scene, 428, 575, 20);
    const deskPos = findClearSpot(scene, 305, 510, 20);

    // Guards start HIDDEN (alpha: 0) outside the doorway and storm inside during assistant_guard_raid!
    const g1Dst = findClearSpot(scene, 285, 760, 24);
    const g2Dst = findClearSpot(scene, 378, 815, 24);
    const g3Dst = findClearSpot(scene, 472, 760, 24);

    return {
      sceneId: scene.id,
      lighting: 'night',
      trackerHint: 'ĐIỀU TRA: Kiểm tra Lục Thư đang nằm gục bên án thư!',
      playerStart,
      targetNpc: 'ho_ve_lead',
      cast: [
        {
          id: 'companion_08',
          name: 'Mai Tước',
          sprite: 'companion_08',
          x: maiPos.x,
          y: maiPos.y,
          facingX: 1,
          scale: 0.98,
          alpha: 1,
          isEnemy: false,
          ambient: 'Trần Phong! Lục Thư nằm kia... mau lại xem!',
        },
        {
          id: 'luc_thu_body',
          name: 'Lục Thư (Tử Nạn)',
          sprite: 'vu_binh',
          x: lucThuPos.x,
          y: lucThuPos.y,
          facingX: 1,
          scale: 0.94,
          alpha: 1,
          knocked: true,
          isEnemy: false,
          interactable: false,
          ambient: '...',
        },
        {
          id: 'ho_ve_lead',
          name: 'Đội Trưởng Hộ Vệ Vạn Lợi',
          sprite: 'ho_ve',
          x: g2Dst.x,
          y: g2Dst.y,
          spawnFrom: { x: 378, y: 1150 },
          facingX: 1,
          scale: 1.04,
          alpha: 0,
          isEnemy: true,
          ambient: 'Bắt sống chúng! Kẻ sát hại Lục Thư ở ngay trong phòng!',
        },
        {
          id: 'ho_ve_left',
          name: 'Hộ Vệ Vạn Lợi',
          sprite: 'ho_ve',
          x: g1Dst.x,
          y: g1Dst.y,
          spawnFrom: { x: 328, y: 1140 },
          facingX: 1,
          scale: 0.96,
          alpha: 0,
          isEnemy: true,
          ambient: 'Chặn cửa không cho thoát!',
        },
        {
          id: 'ho_ve_right',
          name: 'Hộ Vệ Vạn Lợi',
          sprite: 'ho_ve',
          x: g3Dst.x,
          y: g3Dst.y,
          spawnFrom: { x: 428, y: 1140 },
          facingX: -1,
          scale: 0.96,
          alpha: 0,
          isEnemy: true,
          ambient: 'Bao vây cả hai đứa!',
        },
      ],
      props: [
        {
          id: 'prop_D05H06_bloodseal',
          name: 'Vết Chưởng Huyết Nguyệt',
          x: cluePos.x,
          y: cluePos.y,
          target: true,
          propKind: 'blood_seal',
          hint: 'Kiểm tra dấu vết trên người Lục Thư',
        },
        {
          id: 'prop_D05H06_ledger',
          name: 'Sổ Sách Kho Đông',
          x: deskPos.x,
          y: deskPos.y,
          target: false,
          propKind: 'evidence',
          hint: 'Bàn làm việc bị lục soát',
        },
      ],
      triggerZone: {
        x: lucThuPos.x,
        y: lucThuPos.y + 65,
        r: 110,
        cutscene: 'assistant_guard_raid',
        autoTargetNpc: 'ho_ve_lead',
      },
      ambientTrigger: null,
      autoCutscene: null,
      epMeta: {
        id: ep.id,
        chapter: ep.chapter,
        episode: ep.episode,
        title: ep.title,
        kind: ep.kind,
        sceneId: scene.id,
        primary: { id: 'ho_ve_lead', name: 'Đội Trưởng Hộ Vệ Vạn Lợi', sprite: 'ho_ve', isEnemy: true },
        mainPos: lucThuPos,
        playerStart,
        triggerPos: { x: lucThuPos.x, y: lucThuPos.y + 65 },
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
    const maiPos = findClearSpot(scene, 308, 880, 24);
    const doMauPos = findClearSpot(scene, 378, 580, 24);
    const g1 = findClearSpot(scene, 285, 625, 24);
    const g2 = findClearSpot(scene, 470, 625, 24);
    return {
      sceneId: scene.id,
      lighting: 'night',
      trackerHint: 'Đối chất Đỗ Mậu tại Phủ Kiểm Sát · Mật Các',
      playerStart,
      targetNpc: 'do_mau',
      cast: [
        {
          id: 'do_mau',
          name: 'Đỗ Mậu',
          sprite: 'do_mau',
          x: doMauPos.x,
          y: doMauPos.y,
          facingX: 1,
          scale: 1.04,
          alpha: 1,
          isEnemy: ep.kind === 'battle' || ep.kind === 'boss',
          ambient: 'Nhân chứng vật chứng rành rành — hai ngươi còn gì để chối cãi?',
        },
        {
          id: 'companion_08',
          name: 'Mai Tước',
          sprite: 'companion_08',
          x: maiPos.x,
          y: maiPos.y,
          facingX: 1,
          scale: 0.98,
          alpha: 1,
          isEnemy: false,
          ambient: 'Đỗ Mậu cố tình bịt đầu mối — đừng mắc bẫy lời khai của lão!',
        },
        {
          id: 'ho_ve_1',
          name: 'Hộ vệ Vạn Lợi',
          sprite: 'ho_ve',
          x: g1.x,
          y: g1.y,
          facingX: 1,
          scale: 0.95,
          alpha: 1,
          isEnemy: true,
          interactable: false,
          ambient: 'Đứng yên!',
        },
        {
          id: 'ho_ve_2',
          name: 'Hộ vệ Vạn Lợi',
          sprite: 'ho_ve',
          x: g2.x,
          y: g2.y,
          facingX: -1,
          scale: 0.95,
          alpha: 1,
          isEnemy: true,
          interactable: false,
          ambient: 'Vây chặt lối ra!',
        },
      ],
      props: [
        {
          id: 'prop_D05H07_warrant',
          name: 'Trát Truy Nã Khẩn',
          x: findClearSpot(scene, 455, 520, 20).x,
          y: findClearSpot(scene, 455, 520, 20).y,
          target: false,
          propKind: 'evidence',
          hint: ep.title,
        },
      ],
      triggerZone: (ep.kind === 'battle' || ep.kind === 'boss')
        ? { x: 378, y: 740, r: 96, cutscene: 'auto_battle_ambush', autoTargetNpc: 'do_mau' }
        : null,
      ambientTrigger: null,
      autoCutscene: (ep.kind === 'battle' || ep.kind === 'boss') ? null : 'auto_stealth_clue',
      epMeta: {
        id: ep.id,
        chapter: ep.chapter,
        episode: ep.episode,
        title: ep.title,
        kind: ep.kind,
        sceneId: scene.id,
        primary: { id: 'do_mau', name: 'Đỗ Mậu', sprite: 'do_mau', isEnemy: true },
        mainPos: doMauPos,
        playerStart,
        triggerPos: { x: 378, y: 740 },
      },
    };
  }

  // === D05H08: Sát thủ áo viền đỏ trên mái nhà Bến Sông ===
  if (ep.id === 'D05H08') {
    const scene = scenesMap.region3_dock || scenesMap.region3;
    const playerStart = findClearSpot(scene, 378, 960, 24);
    const maiPos = findClearSpot(scene, 305, 915, 24);
    const assassinPos = findClearSpot(scene, 378, 565, 24);
    const flankA = findClearSpot(scene, 280, 625, 24);
    const flankB = findClearSpot(scene, 475, 625, 24);
    return {
      sceneId: scene.id,
      lighting: 'night',
      trackerHint: 'Cảnh giác sát thủ phục kích trên mái phố cổ!',
      playerStart,
      targetNpc: 'hac_anh_roof',
      cast: [
        {
          id: 'companion_08',
          name: 'Mai Tước',
          sprite: 'companion_08',
          x: maiPos.x,
          y: maiPos.y,
          facingX: 1,
          scale: 0.98,
          alpha: 1,
          isEnemy: false,
          ambient: 'Trên mái nhà có bóng áo viền đỏ — cẩn thận ám khí!',
        },
        {
          id: 'hac_anh_roof',
          name: 'Sát Thủ Áo Viền Đỏ',
          sprite: 'hac_anh',
          x: assassinPos.x,
          y: assassinPos.y,
          facingX: -1,
          scale: 1.04,
          alpha: 0,
          isEnemy: true,
          ambient: 'Biết quá nhiều rồi — để mạng lại đây!',
        },
        {
          id: 'hac_anh_f1',
          name: 'Hắc Ảnh Mật Thám',
          sprite: 'hac_anh',
          x: flankA.x,
          y: flankA.y,
          facingX: 1,
          scale: 0.94,
          alpha: 0,
          isEnemy: true,
          ambient: 'Khóa đường rút!',
        },
        {
          id: 'hac_anh_f2',
          name: 'Hắc Ảnh Mật Thám',
          sprite: 'hac_anh',
          x: flankB.x,
          y: flankB.y,
          facingX: -1,
          scale: 0.94,
          alpha: 0,
          isEnemy: true,
          ambient: 'Hạ sát!',
        },
      ],
      props: [
        {
          id: 'prop_D05H08_dart',
          name: 'Phi Tiêu Viền Đỏ',
          x: findClearSpot(scene, 378, 725, 20).x,
          y: findClearSpot(scene, 378, 725, 20).y,
          target: true,
          propKind: 'blood_seal',
          hint: ep.title,
        },
      ],
      triggerZone: {
        x: 378,
        y: 740,
        r: 105,
        cutscene: 'assistant_night_ambush',
        autoTargetNpc: 'hac_anh_roof',
      },
      ambientTrigger: null,
      autoCutscene: null,
      epMeta: {
        id: ep.id,
        chapter: ep.chapter,
        episode: ep.episode,
        title: ep.title,
        kind: ep.kind,
        sceneId: scene.id,
        primary: { id: 'hac_anh_roof', name: 'Sát Thủ Áo Viền Đỏ', sprite: 'hac_anh', isEnemy: true },
        mainPos: assassinPos,
        playerStart,
        triggerPos: { x: 378, y: 740 },
        ambushCaption: 'Ánh thép lóe trên mái ngói Bến Chương Dương — sát thủ áo viền đỏ tung khói đen đáp xuống!',
      },
    };
  }

  // === D05H10: Phá vòng vây Bến Sông Chương Dương cùng Mai Tước ===
  if (ep.id === 'D05H10') {
    const scene = scenesMap.region3_dock || scenesMap.region3;
    const playerStart = findClearSpot(scene, 378, 965, 24);
    const maiPos = findClearSpot(scene, 305, 920, 24);
    const leadPos = findClearSpot(scene, 378, 560, 24);
    const g1 = findClearSpot(scene, 275, 615, 24);
    const g2 = findClearSpot(scene, 480, 615, 24);
    return {
      sceneId: scene.id,
      lighting: 'night',
      trackerHint: 'CHIẾN ĐẤU: Cùng Mai Tước phá vòng vây tại Bến Chương Dương!',
      playerStart,
      targetNpc: 'ho_ve_boss',
      cast: [
        {
          id: 'companion_08',
          name: 'Mai Tước',
          sprite: 'companion_08',
          x: maiPos.x,
          y: maiPos.y,
          facingX: 1,
          scale: 0.98,
          alpha: 1,
          isEnemy: false,
          ambient: 'Bám sát ta! Phá vỡ mũi chính diện này là ra được bến thuyền!',
        },
        {
          id: 'ho_ve_boss',
          name: 'Tổng Quản Hộ Vệ Vạn Lợi',
          sprite: 'ho_ve',
          x: leadPos.x,
          y: leadPos.y,
          facingX: -1,
          scale: 1.08,
          alpha: 1,
          isEnemy: true,
          ambient: 'Đóng chặt bến thuyền! Không ai được rời khỏi Thăng Long đêm nay!',
        },
        {
          id: 'ho_ve_1',
          name: 'Hộ Vệ Vạn Lợi',
          sprite: 'ho_ve',
          x: g1.x,
          y: g1.y,
          facingX: 1,
          scale: 0.96,
          alpha: 1,
          isEnemy: true,
          ambient: 'Xông lên!',
        },
        {
          id: 'ho_ve_2',
          name: 'Hộ Vệ Vạn Lợi',
          sprite: 'ho_ve',
          x: g2.x,
          y: g2.y,
          facingX: -1,
          scale: 0.96,
          alpha: 1,
          isEnemy: true,
          ambient: 'Vây chặt!',
        },
      ],
      props: [
        {
          id: 'prop_D05H10_boat',
          name: 'Thuyền Rút Lui Bến Chương Dương',
          x: findClearSpot(scene, 378, 430, 22).x,
          y: findClearSpot(scene, 378, 430, 22).y,
          target: false,
          propKind: 'evidence',
          hint: ep.title,
        },
      ],
      triggerZone: {
        x: 378,
        y: 740,
        r: 100,
        cutscene: 'assistant_war_front',
        autoTargetNpc: 'ho_ve_boss',
      },
      ambientTrigger: null,
      autoCutscene: null,
      epMeta: {
        id: ep.id,
        chapter: ep.chapter,
        episode: ep.episode,
        title: ep.title,
        kind: ep.kind,
        sceneId: scene.id,
        primary: { id: 'ho_ve_boss', name: 'Tổng Quản Hộ Vệ Vạn Lợi', sprite: 'ho_ve', isEnemy: true },
        mainPos: leadPos,
        playerStart,
        triggerPos: { x: 378, y: 740 },
      },
    };
  }

  return null;
}
