/**
 * DAIVIETGAME v0.5.0 — SceneDirector
 * Compact per-episode scenes (6 portrait-friendly stages: Film Set, Sân Hội, Quán Rồng Lửa,
 * Lò Rèn Thợ Bảy, Rừng Trúc, Lối Núi Phía Đông) + full 16 chibi cast + dynamic cutscenes.
 */

export const SCENES = {
  filmset: {
    id: 'filmset',
    mapKey: 'filmset',
    label: 'Trường Quay Sườn Núi',
    worldW: 756,
    worldH: 1344,
    bounds: { minX: 120, maxX: 636, minY: 470, maxY: 1110 },
    camBounds: { minX: 0, maxX: 756, minY: 0, maxY: 1344 },
    obstacles: [
      { x: 185, y: 785, w: 170, h: 95 },
    ],
    fx: 'filmset_rift',
  },
  arena: {
    id: 'arena',
    mapKey: 'ch1',
    label: 'Sân Hội Tây Bắc',
    worldW: 1920,
    worldH: 1080,
    bounds: { minX: 970, maxX: 1680, minY: 325, maxY: 840 },
    camBounds: { minX: 930, maxX: 1720, minY: 260, maxY: 885 },
    obstacles: [
      { x: 1275, y: 355, w: 115, h: 95 },
    ],
    fx: 'ch1',
  },
  inn: {
    id: 'inn',
    mapKey: 'ch1',
    label: 'Sân Quán Rồng Lửa',
    worldW: 1920,
    worldH: 1080,
    bounds: { minX: 150, maxX: 870, minY: 380, maxY: 830 },
    camBounds: { minX: 95, maxX: 920, minY: 225, maxY: 880 },
    obstacles: [
      { x: 40, y: 20, w: 620, h: 350 },
      { x: 660, y: 20, w: 230, h: 455 },
      { x: 375, y: 615, w: 230, h: 165 },
    ],
    fx: 'ch1',
  },
  forge: {
    id: 'forge',
    mapKey: 'forge',
    label: 'Lò Rèn Thợ Bảy',
    worldW: 756,
    worldH: 1344,
    bounds: { minX: 120, maxX: 640, minY: 520, maxY: 1165 },
    camBounds: { minX: 0, maxX: 756, minY: 0, maxY: 1344 },
    obstacles: [
      { x: 100, y: 300, w: 170, h: 250 },
    ],
    fx: 'forge_embers',
  },
  bamboo: {
    id: 'bamboo',
    mapKey: 'ch1',
    label: 'Rừng Trúc Sau Miếu',
    worldW: 1920,
    worldH: 1080,
    bounds: { minX: 1030, maxX: 1800, minY: 95, maxY: 515 },
    camBounds: { minX: 980, maxX: 1850, minY: 20, maxY: 560 },
    obstacles: [
      { x: 1275, y: 355, w: 115, h: 95 },
    ],
    fx: 'ch1',
  },
  east_pass: {
    id: 'east_pass',
    mapKey: 'ch1',
    label: 'Lối Núi Phía Đông',
    worldW: 1920,
    worldH: 1080,
    bounds: { minX: 1190, maxX: 1850, minY: 330, maxY: 840 },
    camBounds: { minX: 1140, maxX: 1900, minY: 270, maxY: 890 },
    obstacles: [
      { x: 1275, y: 355, w: 115, h: 95 },
    ],
    fx: 'ch1',
  },
  region2: {
    id: 'region2',
    mapKey: 'r2',
    label: 'Ngũ Đại Võ Viện · Rừng Trúc Thất Sơn',
    worldW: 756,
    worldH: 1344,
    bounds: { minX: 115, maxX: 645, minY: 410, maxY: 1155 },
    camBounds: { minX: 0, maxX: 756, minY: 0, maxY: 1344 },
    obstacles: [
      { x: 0, y: 0, w: 500, h: 385 },
      { x: 540, y: 270, w: 216, h: 175 },
      { x: 0, y: 690, w: 155, h: 220 },
    ],
    fx: 'bamboo_leaves',
  },
  region3: {
    id: 'region3',
    mapKey: 'r3',
    label: 'Kinh Thành Thăng Long · Bến Chương Dương',
    worldW: 756,
    worldH: 1344,
    bounds: { minX: 110, maxX: 645, minY: 330, maxY: 980 },
    camBounds: { minX: 0, maxX: 756, minY: 0, maxY: 1344 },
    obstacles: [
      { x: 0, y: 0, w: 325, h: 350 },
      { x: 430, y: 340, w: 326, h: 235 },
      { x: 0, y: 550, w: 280, h: 210 },
      { x: 490, y: 880, w: 266, h: 464 },
    ],
    fx: 'lantern_petals',
  },
  region4: {
    id: 'region4',
    mapKey: 'r4',
    label: 'Sông Hồng · Mật Khố & Đèo Hải Vân',
    worldW: 756,
    worldH: 1344,
    bounds: { minX: 120, maxX: 610, minY: 360, maxY: 1180 },
    camBounds: { minX: 0, maxX: 756, minY: 0, maxY: 1344 },
    obstacles: [
      { x: 0, y: 180, w: 410, h: 390 },
      { x: 590, y: 0, w: 166, h: 830 },
      { x: 0, y: 810, w: 185, h: 215 },
    ],
    fx: 'river_mist',
  },
  region5: {
    id: 'region5',
    mapKey: 'r5',
    label: 'Biên Ải Phía Bắc · Doanh Trại Thiết Giáp Quân',
    worldW: 756,
    worldH: 1344,
    bounds: { minX: 115, maxX: 650, minY: 425, maxY: 1125 },
    camBounds: { minX: 0, maxX: 756, minY: 0, maxY: 1344 },
    obstacles: [
      { x: 0, y: 0, w: 756, h: 405 },
      { x: 0, y: 405, w: 225, h: 220 },
      { x: 370, y: 635, w: 245, h: 170 },
      { x: 295, y: 855, w: 225, h: 145 },
    ],
    fx: 'campfire_embers',
  },
  region6: {
    id: 'region6',
    mapKey: 'r6',
    label: 'Hẻm Núi Đỏ · Tử Địa Chi Lăng',
    worldW: 756,
    worldH: 1344,
    bounds: { minX: 155, maxX: 600, minY: 385, maxY: 1210 },
    camBounds: { minX: 0, maxX: 756, minY: 0, maxY: 1344 },
    obstacles: [
      { x: 0, y: 0, w: 250, h: 380 },
      { x: 505, y: 0, w: 251, h: 380 },
      { x: 0, y: 380, w: 145, h: 964 },
      { x: 610, y: 380, w: 146, h: 964 },
    ],
    fx: 'blood_mist',
  },
  region7: {
    id: 'region7',
    mapKey: 'r7',
    label: 'Đỉnh Tây Bắc · Đêm Huyết Nguyệt',
    worldW: 756,
    worldH: 1344,
    bounds: { minX: 145, maxX: 610, minY: 345, maxY: 1185 },
    camBounds: { minX: 0, maxX: 756, minY: 0, maxY: 1344 },
    obstacles: [
      { x: 265, y: 170, w: 225, h: 145 },
      { x: 0, y: 0, w: 130, h: 1344 },
      { x: 625, y: 0, w: 131, h: 1344 },
    ],
    fx: 'blood_moon',
  },
  dynamic: {
    id: 'dynamic',
    mapKey: 'dynamic',
    label: 'Giang Hồ',
    worldW: 960,
    worldH: 960,
    bounds: { minX: 140, maxX: 820, minY: 270, maxY: 840 },
    camBounds: { minX: 0, maxX: 960, minY: 0, maxY: 960 },
    obstacles: [],
    fx: 'ch1',
  },
  free_roam: {
    id: 'free_roam',
    mapKey: 'ch1',
    label: 'Toàn Cảnh Tây Bắc',
    worldW: 1920,
    worldH: 1080,
    bounds: { minX: 48, maxX: 1872, minY: 56, maxY: 1032 },
    camBounds: { minX: 0, maxX: 1920, minY: 0, maxY: 1080 },
    obstacles: [
      { x: 40, y: 20, w: 620, h: 350 },
      { x: 660, y: 20, w: 230, h: 455 },
      { x: 375, y: 615, w: 230, h: 165 },
      { x: 0, y: 845, w: 210, h: 160 },
      { x: 1275, y: 355, w: 115, h: 95 },
    ],
    fx: 'ch1',
  },
};


export function regionSceneForChapter(chapter) {
  const ch = Number(chapter) || 1;
  if (ch <= 1) return 'inn';
  if (ch <= 5) return 'region2';
  if (ch <= 9) return 'region3';
  if (ch <= 14) return 'region4';
  if (ch <= 19) return 'region5';
  if (ch <= 22) return 'region6';
  return 'region7';
}

const BASE_CAST = {
  quan_chu: {
    id: 'quan_chu',
    name: 'Quán chủ',
    sprite: 'quan_chu',
    x: 490,
    y: 428,
    scale: 1,
    ambient: 'Củi còn ẩm lắm, rảnh tay ghé phụ bếp một tay nhé cậu nhóc!',
  },
  be_na: {
    id: 'be_na',
    name: 'Bé Na',
    sprite: 'be_na',
    x: 432,
    y: 508,
    scale: 0.84,
    ambient: 'Huynh Trần Phong đi cẩn thận nhé! Đợi cơm chín cháu phần miếng cháy giòn.',
  },
  kha_van: {
    id: 'kha_van',
    name: 'Kha Vân',
    sprite: 'kha_van',
    x: 995,
    y: 578,
    scale: 1,
    ambient: 'Trước kỳ sát hạch Ngũ Đại Võ Viện, giữ vững nhịp thở và đừng rời tầm mắt ta.',
  },
  huyen_co_tu: {
    id: 'huyen_co_tu',
    name: 'Huyền Cơ Tử',
    sprite: 'huyen_co_tu',
    x: 1472,
    y: 256,
    scale: 1,
    ambient: 'Khà khà, rặng trúc này tĩnh khí lắm. Hít sâu tụ khí về đan điền đi!',
  },
  bau_rach: {
    id: 'bau_rach',
    name: 'Bàu Rách Gõ Mõ',
    sprite: 'bau_rach',
    x: 1120,
    y: 665,
    scale: 0.96,
    ambient: 'Cốc cốc cốc! Trời đánh không trúng ai thì đừng tự giẫm lên nhau!',
  },
  vu_binh: {
    id: 'vu_binh',
    name: 'Vũ Bình',
    sprite: 'vu_binh',
    x: 392,
    y: 446,
    scale: 0.96,
    ambient: 'Chữ nghĩa thời nay khác nhiều chăng? Cứ từ từ học cùng Bé Na là quen ngay.',
  },
  tho_bay: {
    id: 'tho_bay',
    name: 'Thợ Bảy',
    sprite: 'tho_bay',
    x: 375,
    y: 565,
    scale: 1.02,
    ambient: 'Đinh sắt sửa mái bạt ta rèn xong rồi. Giữ kỹ kỷ vật, chớ để kẻ xấu dòm ngó!',
  },
  dao_tinh: {
    id: 'dao_tinh',
    name: 'Đạo Tĩnh',
    sprite: 'dao_tinh',
    x: 575,
    y: 495,
    scale: 0.98,
    ambient: 'Trà núi Tây Bắc phải uống lúc đêm tĩnh mới thấy vị ngọt hậu.',
  },
  chu_teu: {
    id: 'chu_teu',
    name: 'Chú Tễu Giữ Cầu',
    sprite: 'chu_teu',
    x: 320,
    y: 860,
    scale: 0.96,
    ambient: 'Qua cầu đi chậm kẻo trơn! Hôm nay khách từ lò rèn qua lại đông lắm.',
  },
  ba_tu: {
    id: 'ba_tu',
    name: 'Bà Tư',
    sprite: 'ba_tu',
    x: 1195,
    y: 415,
    scale: 0.94,
    ambient: 'Chập tối nay ta thấy mấy bóng đen lảng vảng phía sau miếu, cậu coi chừng nhé!',
  },
};

function cloneActor(base, overrides = {}) {
  return {
    id: base.id,
    name: base.name,
    sprite: base.sprite,
    x: base.x,
    y: base.y,
    z: 0,
    scale: base.scale ?? 1,
    facingX: 1,
    alpha: 1,
    walkPhase: 0,
    isEnemy: false,
    interactable: true,
    ambient: base.ambient || '',
    alert: null,
    knocked: false,
    speaking: false,
    ...overrides,
  };
}

function makeEnemy(id, name, sprite, x, y, extra = {}) {
  return {
    id,
    name,
    sprite,
    x,
    y,
    z: 0,
    scale: extra.scale ?? 0.96,
    facingX: -1,
    alpha: 1,
    walkPhase: 0,
    isEnemy: true,
    interactable: false,
    ambient: extra.ambient || '',
    alert: null,
    knocked: false,
    speaking: false,
    ...extra,
  };
}

function matchSpeakerToActorId(speaker) {
  const s = String(speaker || '').toLowerCase();
  if (s.includes('trần phong')) return 'player';
  if (s.includes('kha vân')) return 'kha_van';
  if (s.includes('quán chủ')) return 'quan_chu';
  if (s.includes('bé na')) return 'be_na';
  if (s.includes('huyền cơ')) return 'huyen_co_tu';
  if (s.includes('bàu rách')) return 'bau_rach';
  if (s.includes('vũ bình')) return 'vu_binh';
  if (s.includes('thợ bảy')) return 'tho_bay';
  if (s.includes('đạo tĩnh')) return 'dao_tinh';
  if (s.includes('chú tễu')) return 'chu_teu';
  if (s.includes('bà tư')) return 'ba_tu';
  if (s.includes('hà lập')) return 'ha_lap';
  if (s.includes('hắc ảnh') || s.includes('sát thủ')) return 'hac_anh';
  if (s.includes('sơn tặc')) return 'son_tac';
  if (s.includes('vạn lợi') || s.includes('hộ vệ')) return 'ho_ve';
  if (s.includes('ngũ viện') || s.includes('đệ tử')) return 'ngu_vien';
  return null;
}

const EPISODE_STAGES = {
  D01H01: {
    sceneId: 'filmset',
    lighting: 'storm',
    playerStart: { x: 385, y: 710 },
    trackerHint: 'Vết nứt cổ ngữ xanh tím bất ngờ mở ra giữa trường quay sườn núi...',
    autoCutscene: 'intro_lightning',
    cast: [],
    props: [],
  },
  D01H02: {
    sceneId: 'arena',
    lighting: 'day',
    playerStart: { x: 1330, y: 585 },
    trackerHint: 'Đối diện nữ kiếm khách Kha Vân bên bệ Thạch Ấn vừa nứt đôi',
    cast: [
      cloneActor(BASE_CAST.kha_van, { x: 1245, y: 588, facingX: 1 }),
      cloneActor(BASE_CAST.bau_rach, { x: 1120, y: 665, facingX: 1 }),
    ],
    props: [
      { id: 'be_thach_an', name: 'Bệ Thạch Ấn Nứt', x: 1332, y: 552, hint: 'Bệ đá giữa Sân Hội vừa nứt đôi sau cú rơi từ khoảng không.' },
    ],
  },
  D01H03: {
    sceneId: 'inn',
    lighting: 'day',
    playerStart: { x: 755, y: 558 },
    trackerHint: 'Bước vào sân Quán Rồng Lửa gặp Quán chủ và Bé Na',
    cast: [
      cloneActor(BASE_CAST.quan_chu, { x: 490, y: 428 }),
      cloneActor(BASE_CAST.be_na, { x: 432, y: 508 }),
      cloneActor(BASE_CAST.kha_van, { x: 700, y: 558, facingX: -1, ambient: 'Sang quán Rồng Lửa giải quyết chuyện nồi canh trước đi.' }),
      cloneActor(BASE_CAST.bau_rach, { x: 785, y: 635, facingX: -1 }),
    ],
    props: [],
  },
  D01H04: {
    sceneId: 'inn',
    lighting: 'day',
    playerStart: { x: 465, y: 495 },
    trackerHint: 'Ra khoảng sân có vũng dầu đèn trước Quán Rồng Lửa',
    cast: [
      cloneActor(BASE_CAST.quan_chu, { x: 490, y: 428 }),
      cloneActor(BASE_CAST.be_na, { x: 430, y: 506 }),
      cloneActor(BASE_CAST.kha_van, { x: 645, y: 510, facingX: -1 }),
    ],
    props: [
      { id: 'vung_dau', name: 'Vũng Dầu Đèn', x: 525, y: 540, target: true, hint: 'Vũng dầu đèn và mỡ canh loang trước hiên quán.' },
    ],
    triggerZone: { x: 525, y: 540, r: 95, cutscene: 'd01h04_ha_lap_flare' },
  },
  D01H05: {
    sceneId: 'inn',
    lighting: 'day',
    playerStart: { x: 515, y: 530 },
    trackerHint: 'Tới góc sân quán gặp vị lão đạo sĩ cầm la bàn đồng',
    cast: [
      cloneActor(BASE_CAST.quan_chu, { x: 490, y: 428 }),
      cloneActor(BASE_CAST.be_na, { x: 432, y: 508 }),
      cloneActor(BASE_CAST.kha_van, { x: 695, y: 555 }),
      cloneActor(BASE_CAST.huyen_co_tu, { x: 780, y: 628, facingX: -1, ambient: 'La bàn đồng quay tít thế này... lại gần đây ta xem thử!' }),
    ],
    props: [],
  },
  D01H06: {
    sceneId: 'inn',
    lighting: 'day',
    playerStart: { x: 395, y: 490 },
    trackerHint: 'Lại gần phụ Bé Na mang nước lau vũng dầu trước sân quán',
    cast: [
      cloneActor(BASE_CAST.quan_chu, { x: 490, y: 425 }),
      cloneActor(BASE_CAST.be_na, { x: 460, y: 525, ambient: 'Huynh đợi chút, cháu mang chậu nước ra lau vũng dầu đây!' }),
      cloneActor(BASE_CAST.kha_van, { x: 685, y: 540, facingX: -1 }),
    ],
    props: [],
    triggerZone: { x: 475, y: 530, r: 105, cutscene: 'd01h06_van_loi_shove', autoTargetNpc: 'be_na' },
  },
  D01H07: {
    sceneId: 'inn',
    lighting: 'day',
    playerStart: { x: 515, y: 515 },
    trackerHint: 'Vào hiên Quán Rồng Lửa gặp Quán chủ và thầy đồ Vũ Bình',
    cast: [
      cloneActor(BASE_CAST.quan_chu, { x: 490, y: 428 }),
      cloneActor(BASE_CAST.vu_binh, { x: 392, y: 446, facingX: 1 }),
      cloneActor(BASE_CAST.be_na, { x: 432, y: 508 }),
      cloneActor(BASE_CAST.kha_van, { x: 700, y: 555 }),
    ],
    props: [],
  },
  D01H08: {
    sceneId: 'bamboo',
    lighting: 'night',
    playerStart: { x: 1185, y: 375 },
    trackerHint: 'Đêm xuống — vào Rừng Trúc tìm Huyền Cơ Tử hỏi về vết sáng lòng bàn tay',
    cast: [
      cloneActor(BASE_CAST.huyen_co_tu, { x: 1472, y: 256 }),
    ],
    props: [],
  },
  D01H09: {
    sceneId: 'inn',
    lighting: 'day',
    playerStart: { x: 520, y: 525 },
    trackerHint: 'Ngồi cạnh hiên quán học chữ Nôm cùng cha con Vũ Bình – Bé Na',
    cast: [
      cloneActor(BASE_CAST.quan_chu, { x: 490, y: 428 }),
      cloneActor(BASE_CAST.vu_binh, { x: 388, y: 486, facingX: 1 }),
      cloneActor(BASE_CAST.be_na, { x: 442, y: 512, facingX: -1 }),
      cloneActor(BASE_CAST.kha_van, { x: 705, y: 558 }),
    ],
    props: [],
  },
  D01H10: {
    sceneId: 'inn',
    lighting: 'day',
    playerStart: { x: 475, y: 485 },
    trackerHint: 'Ra bếp củi cạnh sân Quán Rồng Lửa nhóm lửa giúp Quán chủ',
    cast: [
      cloneActor(BASE_CAST.quan_chu, { x: 490, y: 428 }),
      cloneActor(BASE_CAST.be_na, { x: 445, y: 485 }),
      cloneActor(BASE_CAST.kha_van, { x: 755, y: 555, facingX: -1 }),
    ],
    props: [
      { id: 'bep_cui', name: 'Bếp Củi Ẩm', x: 358, y: 528, target: true, hint: 'Nhóm bếp bằng củi ẩm cho Quán Rồng Lửa' },
    ],
    triggerZone: { x: 358, y: 538, r: 92, cutscene: 'd01h10_son_tac_raid' },
  },
  D01H11: {
    sceneId: 'arena',
    lighting: 'day',
    playerStart: { x: 1085, y: 590 },
    trackerHint: 'Ra Sân Hội Tây Bắc gặp Kha Vân tiếp nhận trát triệu tập Ngũ Viện',
    cast: [
      cloneActor(BASE_CAST.kha_van, { x: 1245, y: 580 }),
      cloneActor({ id: 'nv_escort_1', name: 'Đệ tử Ngũ Viện', sprite: 'ngu_vien', x: 1325, y: 545, scale: 0.94, ambient: 'Trát triệu tập Ngũ Đại Võ Viện đã đóng ấn đỏ.' }, { facingX: -1 }),
    ],
    props: [],
  },
  D01H12: {
    sceneId: 'forge',
    lighting: 'day',
    playerStart: { x: 410, y: 975 },
    trackerHint: 'Lên sân Lò Rèn Thợ Bảy gặp Kha Vân nghe lời cảnh báo về kỷ vật',
    cast: [
      cloneActor(BASE_CAST.chu_teu, { x: 315, y: 855, facingX: 1 }),
      cloneActor(BASE_CAST.tho_bay, { x: 375, y: 565, facingX: 1 }),
      cloneActor(BASE_CAST.kha_van, { x: 475, y: 645, facingX: -1 }),
    ],
    props: [
      { id: 'lo_ren', name: 'Đe Lò Rèn', x: 440, y: 535, hint: 'Than hồng rừng rực, đinh sắt mới rèn còn tỏa hơi nóng.' },
    ],
  },
  D01H13: {
    sceneId: 'bamboo',
    lighting: 'dusk',
    playerStart: { x: 1120, y: 435 },
    trackerHint: 'Chiều muộn — nghe lời Bà Tư, vào Rừng Trúc tìm Huyền Cơ Tử',
    cast: [
      cloneActor(BASE_CAST.ba_tu, { x: 1195, y: 415, facingX: -1 }),
      cloneActor(BASE_CAST.huyen_co_tu, { x: 1472, y: 256 }),
      makeEnemy('shadow_peek', 'Bóng Đen', 'hac_anh', 1615, 225, { scale: 0.9, alpha: 0.72 }),
    ],
    props: [],
    ambientTrigger: { x: 1470, y: 340, r: 230, type: 'shadow_vanish' },
  },
  D01H14: {
    sceneId: 'inn',
    lighting: 'night',
    playerStart: { x: 455, y: 468 },
    trackerHint: 'Đêm khuya thanh vắng — ra kiểm tra cổng sân Quán Rồng Lửa trước khi nghỉ',
    cast: [],
    props: [
      { id: 'cong_quan', name: 'Cổng Sân Quán', x: 548, y: 562, target: true, hint: 'Kiểm tra chốt cổng sân quán ban đêm' },
    ],
    triggerZone: { x: 548, y: 562, r: 96, cutscene: 'd01h14_hac_anh_ambush' },
  },
  D01H15: {
    sceneId: 'inn',
    lighting: 'day',
    playerStart: { x: 465, y: 540 },
    trackerHint: 'Sáng hôm sau — trò chuyện với Quán chủ về tin đồn Đại Tiên',
    cast: [
      cloneActor(BASE_CAST.quan_chu, { x: 490, y: 428 }),
      cloneActor(BASE_CAST.be_na, { x: 432, y: 508 }),
      cloneActor(BASE_CAST.ba_tu, { x: 565, y: 492, facingX: -1 }),
      cloneActor(BASE_CAST.kha_van, { x: 660, y: 548, facingX: -1 }),
    ],
    props: [],
  },
  D01H16: {
    sceneId: 'inn',
    lighting: 'night',
    playerStart: { x: 455, y: 525 },
    trackerHint: 'Gặp trưởng bối Đạo Tĩnh và Kha Vân bên bàn trà đêm Quán Rồng Lửa',
    cast: [
      cloneActor(BASE_CAST.quan_chu, { x: 490, y: 428 }),
      cloneActor(BASE_CAST.dao_tinh, { x: 585, y: 498, facingX: -1 }),
      cloneActor(BASE_CAST.kha_van, { x: 525, y: 530, facingX: 1 }),
    ],
    props: [],
  },
  D01H17: {
    sceneId: 'bamboo',
    lighting: 'night',
    playerStart: { x: 1245, y: 355 },
    trackerHint: 'Đêm khuya — vào Rừng Trúc gặp Huyền Cơ Tử luyện tâm pháp giữ nhịp thở',
    cast: [
      cloneActor(BASE_CAST.huyen_co_tu, { x: 1472, y: 256 }),
      cloneActor(BASE_CAST.kha_van, { x: 1365, y: 292, facingX: 1, ambient: 'Lão tiền bối đang đợi ở giữa rặng trúc.' }),
    ],
    props: [],
    triggerZone: { x: 1455, y: 285, r: 108, cutscene: 'd01h17_bamboo_sparring', autoTargetNpc: 'huyen_co_tu' },
  },
  D01H18: {
    sceneId: 'inn',
    lighting: 'day',
    playerStart: { x: 520, y: 525 },
    trackerHint: 'Gặp thầy đồ Vũ Bình và Bé Na viết đơn dự sát hạch Ngũ Viện',
    cast: [
      cloneActor(BASE_CAST.quan_chu, { x: 490, y: 428 }),
      cloneActor(BASE_CAST.vu_binh, { x: 388, y: 486, facingX: 1 }),
      cloneActor(BASE_CAST.be_na, { x: 440, y: 512, facingX: -1 }),
      cloneActor(BASE_CAST.kha_van, { x: 705, y: 558 }),
    ],
    props: [],
  },
  D01H19: {
    sceneId: 'east_pass',
    lighting: 'day',
    playerStart: { x: 1295, y: 585 },
    trackerHint: 'Men theo lối núi phía Đông rời Sân Hội tiến lên Ngũ Đại Võ Viện',
    cast: [
      cloneActor(BASE_CAST.kha_van, { x: 1375, y: 585, facingX: 1, ambient: 'Đường núi phía Đông khá vắng, đi trước cẩn thận nhé.' }),
    ],
    props: [
      { id: 'duong_nui', name: 'Lối Núi Phía Đông', x: 1655, y: 555, target: true, hint: 'Đường núi dẫn lên Ngũ Đại Võ Viện' },
    ],
    triggerZone: { x: 1655, y: 555, r: 102, cutscene: 'd01h19_ha_lap_ambush' },
  },
  D01H20: {
    sceneId: 'arena',
    lighting: 'day',
    playerStart: { x: 1280, y: 565 },
    trackerHint: 'Gặp Huyền Cơ Tử và Đạo Tĩnh giữa Sân Hội để khép lại Chương 1',
    cast: [
      cloneActor(BASE_CAST.quan_chu, { x: 1205, y: 625, ambient: 'Lên Ngũ Viện nhớ giữ gìn sức khỏe nhé cậu nhóc!' }),
      cloneActor(BASE_CAST.vu_binh, { x: 1125, y: 605 }),
      cloneActor(BASE_CAST.be_na, { x: 1165, y: 645, ambient: 'Huynh Trần Phong nhớ viết thư về cho cháu nhé!' }),
      cloneActor(BASE_CAST.kha_van, { x: 1415, y: 545, facingX: 1 }),
      cloneActor(BASE_CAST.dao_tinh, { x: 1485, y: 455, facingX: -1 }),
      cloneActor(BASE_CAST.huyen_co_tu, { x: 1520, y: 505, facingX: -1 }),
    ],
    props: [],
  },
};

export class SceneDirector {
  constructor() {
    this.epId = null;
    this.scene = SCENES.inn;
    this.lighting = 'day';
    this.trackerHint = '';
    this.actors = [];
    this.props = [];
    this.triggerZone = null;
    this.ambientTrigger = null;

    this.cutscene = null;
    this.speakingId = null;
    this.dialogueFocus = null;
    this.sceneBanner = { text: '', sub: '', t: 0, dur: 0 };
    this.sceneFade = 0;

    this.smokePuffs = [];
    this.dustRings = [];
    this.bolts = [];
    this.flash = { alpha: 0, color: '#ffffff' };
    this.shake = { time: 0, mag: 0 };
  }

  isCutsceneActive() {
    return Boolean(this.cutscene);
  }

  setupEpisode(ep, player, opts = {}) {
    const prevSceneId = this.scene?.id || null;
    this.cutscene = null;
    this.speakingId = null;
    this.dialogueFocus = null;
    this.smokePuffs = [];
    this.dustRings = [];
    this.bolts = [];
    this.flash = { alpha: 0, color: '#ffffff' };
    this.shake = { time: 0, mag: 0 };

    if (!ep) {
      this.epId = 'FREE_ROAM';
      this.scene = SCENES.free_roam;
      this.lighting = 'day';
      this.trackerHint = 'Bạn đã hoàn thành Chương 1 — tự do dạo quanh Tây Bắc hoặc mở Nhật Ký chơi lại từng hồi';
      this.actors = [
        cloneActor(BASE_CAST.quan_chu),
        cloneActor(BASE_CAST.vu_binh),
        cloneActor(BASE_CAST.be_na),
        cloneActor(BASE_CAST.kha_van),
        cloneActor(BASE_CAST.huyen_co_tu),
        cloneActor(BASE_CAST.bau_rach),
        cloneActor(BASE_CAST.tho_bay, { x: 965, y: 678 }),
        cloneActor(BASE_CAST.dao_tinh),
        cloneActor(BASE_CAST.chu_teu, { x: 725, y: 548 }),
        cloneActor(BASE_CAST.ba_tu, { x: 1065, y: 455 }),
      ];
      this.props = [];
      this.triggerZone = null;
      this.ambientTrigger = null;
      if (prevSceneId !== this.scene.id) {
        this.sceneFade = 0.85;
        this.sceneBanner = { text: this.scene.label, sub: 'Hoàn thành Chương 1 · Tự do khám phá', t: 0, dur: 2.4 };
      }
      return { sceneChanged: prevSceneId !== this.scene.id };
    }

    const regSceneId = regionSceneForChapter(ep.chapter);
    const regScene = SCENES[regSceneId] || SCENES.inn;
    const midX = Math.round((regScene.bounds.minX + regScene.bounds.maxX) * 0.5);
    const startY = Math.round(regScene.bounds.minY + (regScene.bounds.maxY - regScene.bounds.minY) * 0.72);
    const npcY = Math.round(regScene.bounds.minY + (regScene.bounds.maxY - regScene.bounds.minY) * 0.34);
    const stage = EPISODE_STAGES[ep.id] || {
      sceneId: regSceneId,
      lighting: (regSceneId === 'region7' || ep.isNight) ? 'night' : 'day',
      trackerHint: ep.objective || 'Chạm để tự dẫn đường tới mục tiêu',
      playerStart: { x: midX, y: startY },
      cast: [
        {
          id: ep.targetNpc || 'kha_van',
          name: ep.kind === 'boss' ? 'Thủ Lĩnh Địch' : ep.kind === 'battle' ? 'Địch Thủ' : 'Người Dẫn Chuyện',
          title: ep.location || regScene.label,
          x: midX,
          y: npcY,
          sprite: ep.targetNpc || 'kha_van',
          ambient: ep.title || 'Hãy tiến lại gần để tiếp tục câu chuyện.',
        },
      ],
      props: [],
    };

    const nextScene = SCENES[stage.sceneId] || SCENES.inn;
    const sceneChanged = prevSceneId !== nextScene.id;

    this.epId = ep.id;
    this.scene = nextScene;
    this.lighting = stage.lighting || (ep.isNight ? 'night' : 'day');
    this.trackerHint = stage.trackerHint || ep.objective || '';
    this.actors = stage.cast.map((a) => ({ ...a }));
    this.props = (stage.props || []).map((p) => ({ ...p }));
    this.triggerZone = stage.triggerZone ? { ...stage.triggerZone, fired: false } : null;
    this.ambientTrigger = stage.ambientTrigger ? { ...stage.ambientTrigger, fired: false } : null;

    if (player) {
      const b = nextScene.bounds;
      const outOfBounds = player.x < b.minX || player.x > b.maxX || player.y < b.minY || player.y > b.maxY;
      if (stage.playerStart && (opts.reposition || sceneChanged || outOfBounds || ep.id === 'D01H01' || ep.id === 'D01H14')) {
        player.x = stage.playerStart.x;
        player.y = stage.playerStart.y;
        player.target = null;
      } else if (outOfBounds) {
        player.x = Math.max(b.minX + 12, Math.min(b.maxX - 12, player.x));
        player.y = Math.max(b.minY + 12, Math.min(b.maxY - 12, player.y));
        player.target = null;
      }
    }

    if (sceneChanged || opts.forceBanner) {
      this.sceneFade = 0.88;
      this.sceneBanner = {
        text: nextScene.label,
        sub: `Chương ${ep.chapter || 1} · Hồi ${ep.episode} — ${ep.title}`,
        t: 0,
        dur: 2.35,
      };
    }

    this._pendingAutoCutscene = (stage.autoCutscene && !opts.skipAutoCutscene) ? stage.autoCutscene : null;
    return { sceneChanged };
  }

  onDialogueSpeaker(speakerName, player) {
    this.actors.forEach((a) => { a.speaking = false; });
    const key = matchSpeakerToActorId(speakerName);
    this.speakingId = key;
    if (!key) {
      this.dialogueFocus = null;
      return;
    }
    if (key === 'player') {
      this.dialogueFocus = { x: player.x, y: player.y };
      return;
    }
    const actor = this.actors.find((a) => a.id === key || a.sprite === key);
    if (actor) {
      actor.speaking = true;
      if (this.epId === 'D01H02' && actor.id === 'bau_rach' && actor.x < 1210) {
        actor.x = 1235;
        actor.y = 635;
        this.spawnDust(actor.x, actor.y, 44, 'rgba(244, 201, 107, 0.85)');
      }
      this.dialogueFocus = { x: (actor.x + player.x) / 2, y: (actor.y + player.y) / 2 };
    }
  }

  clearDialogueSpeaker() {
    this.speakingId = null;
    this.dialogueFocus = null;
    this.actors.forEach((a) => { a.speaking = false; });
  }

  getActor(id) {
    return this.actors.find((a) => a.id === id) || null;
  }

  getInteractableActors() {
    return this.actors.filter((a) => a.interactable !== false && a.alpha > 0.2);
  }

  getTargetProp() {
    return this.props.find((p) => p.target) || null;
  }

  getAutoWalkTarget(ep) {
    if (this.triggerZone && !this.triggerZone.fired) {
      return { x: this.triggerZone.x, y: this.triggerZone.y, kind: 'zone' };
    }
    const prop = this.getTargetProp();
    if (prop) return { x: prop.x, y: prop.y, kind: 'prop', propId: prop.id };
    if (ep?.targetNpc) {
      const npc = this.getActor(ep.targetNpc);
      if (npc) return { x: npc.x, y: npc.y, kind: 'npc', npcId: npc.id };
    }
    return null;
  }

  spawnSmoke(x, y, count = 14, tint = 'dark') {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 22 + Math.random() * 58;
      this.smokePuffs.push({
        x: x + (Math.random() - 0.5) * 26,
        y: y + (Math.random() - 0.5) * 18,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 14,
        r: 14 + Math.random() * 18,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.45,
        tint,
      });
    }
  }

  spawnDust(x, y, maxR = 68, color = 'rgba(244, 218, 168, 0.85)') {
    this.dustRings.push({ x, y, r: 10, maxR, life: 0, maxLife: 0.55, color });
  }

  spawnLightning(x, y, color = '#d6f0ff', startX = null, startY = null) {
    const sx = startX ?? (x + (Math.random() - 0.5) * 35);
    const sy = startY ?? (y - 420);
    const pts = [{ x: sx, y: sy }];
    for (let i = 1; i <= 7; i++) {
      const frac = i / 7;
      const jitter = frac < 1 ? (Math.random() - 0.5) * 38 : 0;
      pts.push({
        x: sx + (x - sx) * frac + jitter,
        y: sy + (y - sy) * frac,
      });
    }
    this.bolts.push({ pts, life: 0, maxLife: 0.42, color });
  }

  triggerFlash(color = '#ffffff', alpha = 0.85) {
    this.flash = { color, alpha };
  }

  triggerShake(mag = 10, time = 0.35) {
    this.shake = { mag, time };
  }

  addTween(target, toProps, dur, ease = 'out') {
    if (!this.cutscene || !target) return;
    const from = {};
    for (const k of Object.keys(toProps)) from[k] = target[k] ?? 0;
    this.cutscene.anims.push({ target, from, to: toProps, t: 0, dur: Math.max(0.05, dur), ease });
  }

  startCutscene(key, player, _audio, onComplete) {
    if (this.cutscene) return;
    player.target = null;
    player.walkPhase = 0;

    const cs = {
      key,
      t: 0,
      dur: 2.4,
      caption: '',
      camFocus: null,
      events: [],
      anims: [],
      onComplete,
    };
    this.cutscene = cs;

    const at = (time, fn) => cs.events.push({ time, fn, done: false });

    if (key === 'intro_lightning') {
      cs.dur = 2.85;
      cs.camFocus = { x: 378, y: 580 };
      player.x = 385;
      player.y = 710;
      player.z = 110;
      player.alpha = 1;

      at(0.1, () => {
        cs.caption = 'Cảnh đu dây trường quay sườn núi: vết nứt cổ ngữ xanh tím bất ngờ mở ra trên vách đá!';
        this.addTween(player, { z: 0 }, 0.65, 'out');
      });
      at(0.95, () => {
        cs.caption = 'Một luồng sét lạ xé toạc bầu trời đêm, đánh thẳng xuống dây cáp Trần Phong!';
        this.spawnLightning(385, 710, '#b8e8ff', 260, 210);
        this.triggerFlash('#d8f4ff', 0.92);
        this.triggerShake(14, 0.48);
        this.spawnDust(385, 710, 92, 'rgba(130, 225, 255, 0.92)');
        this.spawnSmoke(385, 710, 14, 'cyan');
      });
      at(1.75, () => {
        this.spawnLightning(385, 710, '#ffffff', 260, 210);
        this.triggerFlash('#ffffff', 0.98);
        this.triggerShake(12, 0.4);
        player.alpha = 0.2;
        cs.caption = 'Vầng sáng trắng xóa nuốt trọn trường quay — cuốn Trần Phong vào đất cổ Đại Việt!';
      });
    } else if (key === 'd01h04_ha_lap_flare') {
      cs.dur = 2.6;
      cs.camFocus = { x: 540, y: 535 };
      at(0.05, () => {
        cs.caption = 'Hà Lập dẫn tuần đinh Vạn Lợi rầm rập kéo qua cầu gỗ đòi trói Trần Phong!';
        const hl = makeEnemy('ha_lap_scene', 'Hà Lập', 'ha_lap', 735, 545, { alert: '!' });
        const g1 = makeEnemy('vl_1', 'Hộ vệ Vạn Lợi', 'ho_ve', 785, 515);
        const g2 = makeEnemy('vl_2', 'Hộ vệ Vạn Lợi', 'ho_ve', 790, 575);
        this.actors.push(hl, g1, g2);
        this.addTween(hl, { x: 605, y: 545 }, 0.72, 'out');
        this.addTween(g1, { x: 655, y: 515 }, 0.75, 'out');
        this.addTween(g2, { x: 660, y: 575 }, 0.75, 'out');
      });
      at(1.05, () => {
        cs.caption = 'Chiếc bật lửa Zippo bật tia sét xanh bén thẳng vào vũng dầu đèn!';
        this.spawnDust(545, 545, 86, 'rgba(100, 230, 255, 0.92)');
        this.spawnSmoke(545, 540, 12, 'cyan');
        this.triggerFlash('#8cf0ff', 0.75);
        this.triggerShake(10, 0.35);
      });
      at(1.35, () => {
        const hl = this.getActor('ha_lap_scene');
        const g1 = this.getActor('vl_1');
        const g2 = this.getActor('vl_2');
        if (hl) this.addTween(hl, { x: 645 }, 0.35, 'out');
        if (g1) this.addTween(g1, { x: 695 }, 0.35, 'out');
        if (g2) this.addTween(g2, { x: 700 }, 0.35, 'out');
      });
    } else if (key === 'd01h06_van_loi_shove') {
      cs.dur = 2.6;
      cs.camFocus = { x: 475, y: 530 };
      at(0.05, () => {
        cs.caption = 'Hai tên hộ vệ Vạn Lợi hùng hổ xông từ cầu gỗ vào sân quán!';
        const g1 = makeEnemy('vl_1', 'Hộ vệ Vạn Lợi', 'ho_ve', 680, 520, { alert: '!' });
        const g2 = makeEnemy('vl_2', 'Hộ vệ Vạn Lợi', 'ho_ve', 715, 565, { alert: '!' });
        this.actors.push(g1, g2);
        this.addTween(g1, { x: 505, y: 525 }, 0.65, 'out');
        this.addTween(g2, { x: 560, y: 562 }, 0.72, 'out');
      });
      at(0.75, () => {
        const na = this.getActor('be_na');
        if (na) {
          na.knocked = true;
          na.alert = '!';
          this.addTween(na, { x: 398, y: 515 }, 0.3, 'out');
        }
        this.spawnDust(450, 525, 48);
        this.triggerShake(9, 0.25);
        cs.caption = 'Hộ vệ Vạn Lợi xô ngã Bé Na rồi vung gậy gỗ đánh xuống!';
      });
      at(1.25, () => {
        player.facingX = 1;
        this.addTween(player, { x: 452, y: 530 }, 0.38, 'out');
        const kv = this.getActor('kha_van');
        if (kv) this.addTween(kv, { x: 585, y: 492 }, 0.55, 'out');
        cs.caption = 'Trần Phong lao thẳng vào chắn trước mặt Bé Na, siết chặt nắm đấm MMA!';
      });
    } else if (key === 'd01h10_son_tac_raid') {
      cs.dur = 2.6;
      cs.camFocus = { x: 365, y: 555 };
      at(0.05, () => {
        cs.caption = 'Khói củi ẩm vừa bốc lên — cổng sau quán bỗng bị đá tung!';
        this.spawnSmoke(358, 520, 10, 'light');
        this.triggerShake(10, 0.3);
      });
      at(0.55, () => {
        const s0 = makeEnemy('st_lead', 'Đầu mục Sơn Tặc', 'son_tac', 225, 735, { facingX: 1, alert: '!', scale: 1.02 });
        const s1 = makeEnemy('st_1', 'Sơn Tặc', 'son_tac', 190, 775, { facingX: 1, scale: 0.94 });
        const s2 = makeEnemy('st_2', 'Sơn Tặc', 'son_tac', 275, 785, { facingX: 1, scale: 0.94 });
        this.actors.push(s0, s1, s2);
        this.addTween(s0, { x: 335, y: 610 }, 0.72, 'out');
        this.addTween(s1, { x: 272, y: 635 }, 0.78, 'out');
        this.addTween(s2, { x: 398, y: 642 }, 0.78, 'out');
        cs.caption = 'Toán Sơn Tặc vùng núi vung đao tràn vào quấy phá sân bếp Quán Rồng Lửa!';
      });
      at(1.35, () => {
        player.facingX = -1;
        const na = this.getActor('be_na');
        if (na) this.addTween(na, { x: 472, y: 448 }, 0.45, 'out');
      });
    } else if (key === 'd01h14_hac_anh_ambush') {
      cs.dur = 3.0;
      cs.camFocus = { x: 545, y: 555 };
      at(0.05, () => {
        cs.caption = 'Gió đêm vụt tắt... ba luồng khói đen bất ngờ bùng lên giữa sân quán!';
        this.spawnSmoke(445, 505, 16, 'dark');
        this.spawnSmoke(645, 515, 16, 'dark');
        this.spawnSmoke(555, 655, 16, 'dark');
        this.triggerShake(11, 0.35);
      });
      at(0.38, () => {
        const h1 = makeEnemy('ha_1', 'Sát thủ Hắc Ảnh', 'hac_anh', 445, 505, { z: 165, facingX: 1, alert: '!' });
        const h2 = makeEnemy('ha_2', 'Mật thám Hắc Ảnh', 'hac_anh', 645, 515, { z: 165, facingX: -1, alert: '!' });
        const h3 = makeEnemy('ha_3', 'Mật thám Hắc Ảnh', 'hac_anh', 555, 655, { z: 165, facingX: -1, alert: '!' });
        this.actors.push(h1, h2, h3);
        this.addTween(h1, { z: 0 }, 0.42, 'in');
        this.addTween(h2, { z: 0 }, 0.46, 'in');
        this.addTween(h3, { z: 0 }, 0.5, 'in');
        cs.caption = 'Toán sát thủ Hắc Ảnh Minh nhảy tường bao vây kín Trần Phong!';
      });
      at(0.92, () => {
        this.spawnDust(445, 505, 54, 'rgba(130, 145, 185, 0.78)');
        this.spawnDust(645, 515, 54, 'rgba(130, 145, 185, 0.78)');
        this.spawnDust(555, 655, 54, 'rgba(130, 145, 185, 0.78)');
        this.triggerShake(8, 0.25);
      });
      at(1.5, () => {
        const kv = cloneActor(BASE_CAST.kha_van, { x: 805, y: 562, facingX: -1, alert: '!' });
        this.actors.push(kv);
        this.addTween(kv, { x: 598, y: 568 }, 0.62, 'out');
        cs.caption = 'Kha Vân từ đầu cầu gỗ lao vút tới đứng chắn bên cạnh Trần Phong!';
      });
    } else if (key === 'd01h17_bamboo_sparring') {
      cs.dur = 2.2;
      cs.camFocus = { x: 1455, y: 285 };
      at(0.05, () => {
        cs.caption = 'Huyền Cơ Tử khẽ phất tay — hai đệ tử Ngũ Viện bước ra từ rặng trúc đêm!';
        const d1 = makeEnemy('nv_1', 'Đệ tử Ngũ Viện', 'ngu_vien', 1620, 255, { facingX: -1, scale: 0.96, alpha: 0 });
        const d2 = makeEnemy('nv_2', 'Đệ tử Ngũ Viện', 'ngu_vien', 1530, 365, { facingX: -1, scale: 0.96, alpha: 0 });
        this.actors.push(d1, d2);
        this.addTween(d1, { x: 1555, y: 278, alpha: 1 }, 0.65, 'out');
        this.addTween(d2, { x: 1485, y: 342, alpha: 1 }, 0.65, 'out');
      });
      at(0.95, () => {
        const kv = this.getActor('kha_van');
        if (kv) this.addTween(kv, { x: 1388, y: 292 }, 0.45, 'out');
        cs.caption = 'Kiểm tra tâm pháp: giữ nhịp thở ổn định giữa vòng ép chiêu!';
      });
    } else if (key === 'd01h19_ha_lap_ambush') {
      cs.dur = 2.8;
      cs.camFocus = { x: 1620, y: 550 };
      at(0.05, () => {
        cs.caption = 'Rừng trúc phía Đông bỗng rung chuyển — phục binh chặn đường lên Ngũ Viện!';
        this.spawnSmoke(1745, 545, 12, 'light');
        this.triggerShake(10, 0.32);
      });
      at(0.32, () => {
        const hl = makeEnemy('hl_boss', 'Hà Lập (Thủ lĩnh)', 'ha_lap', 1765, 455, { z: 120, facingX: -1, scale: 1.06, alert: '!' });
        const g1 = makeEnemy('hl_g1', 'Hộ vệ Vạn Lợi', 'ho_ve', 1675, 430, { z: 95, facingX: -1, alert: '!' });
        const g2 = makeEnemy('hl_g2', 'Hộ vệ Vạn Lợi', 'ho_ve', 1690, 665, { z: 95, facingX: -1, alert: '!' });
        this.actors.push(hl, g1, g2);
        this.addTween(hl, { x: 1735, y: 545, z: 0 }, 0.55, 'out');
        this.addTween(g1, { x: 1650, y: 472, z: 0 }, 0.58, 'out');
        this.addTween(g2, { x: 1660, y: 632, z: 0 }, 0.58, 'out');
      });
      at(0.92, () => {
        this.spawnDust(1735, 545, 70);
        cs.caption = 'Hà Lập dẫn hộ vệ Vạn Lợi khóa chặt đường núi, quyết không cho Trần Phong lên viện!';
      });
      at(1.45, () => {
        const kv = this.getActor('kha_van');
        if (kv) {
          kv.alert = '!';
          this.addTween(kv, { x: 1540, y: 562 }, 0.65, 'out');
        }
      });
    } else if (key === 'post_hac_anh_retreat') {
      cs.dur = 1.65;
      cs.camFocus = { x: 545, y: 555 };
      at(0.05, () => {
        cs.caption = 'Toán sát thủ Hắc Ảnh Minh ném lựu đạn khói rồi phi thân vượt tường tẩu thoát!';
        const enemies = this.actors.filter((a) => a.isEnemy);
        for (const e of enemies) {
          this.spawnSmoke(e.x, e.y, 16, 'dark');
          this.addTween(e, { z: 190, alpha: 0 }, 0.85, 'in');
        }
        this.triggerShake(7, 0.25);
      });
      at(1.05, () => {
        this.actors = this.actors.filter((a) => !a.isEnemy);
      });
    } else if (key === 'post_enemy_flee') {
      cs.dur = 1.45;
      at(0.05, () => {
        cs.caption = 'Đám phục binh thất thế, cuống cuồng tháo chạy tán loạn!';
        const na = this.getActor('be_na');
        if (na) na.knocked = false;
        const enemies = this.actors.filter((a) => a.isEnemy);
        for (const e of enemies) {
          this.addTween(e, { x: e.x + (e.x > 900 ? 150 : -130), alpha: 0 }, 0.9, 'in');
        }
      });
      at(1.0, () => {
        this.actors = this.actors.filter((a) => !a.isEnemy);
      });
    }
  }

  playPostBattle(epId, player, audio, onDone) {
    if (epId === 'D01H14') {
      this.startCutscene('post_hac_anh_retreat', player, audio, onDone);
    } else if (epId === 'D01H06' || epId === 'D01H10' || epId === 'D01H19') {
      this.startCutscene('post_enemy_flee', player, audio, onDone);
    } else {
      onDone?.();
    }
  }

  update(dt, player, audio, onTriggerEpisode) {
    if (this.flash.alpha > 0) this.flash.alpha = Math.max(0, this.flash.alpha - dt * 2.1);
    if (this.shake.time > 0) this.shake.time = Math.max(0, this.shake.time - dt);
    if (this.sceneFade > 0) this.sceneFade = Math.max(0, this.sceneFade - dt * 1.45);
    if (this.sceneBanner.dur > 0) {
      this.sceneBanner.t += dt;
      if (this.sceneBanner.t >= this.sceneBanner.dur) this.sceneBanner.dur = 0;
    }

    for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
      const p = this.smokePuffs[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.r += dt * 18;
      if (p.life >= p.maxLife) this.smokePuffs.splice(i, 1);
    }
    for (let i = this.dustRings.length - 1; i >= 0; i--) {
      const d = this.dustRings[i];
      d.life += dt;
      d.r = 10 + (d.maxR - 10) * Math.min(1, d.life / d.maxLife);
      if (d.life >= d.maxLife) this.dustRings.splice(i, 1);
    }
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      this.bolts[i].life += dt;
      if (this.bolts[i].life >= this.bolts[i].maxLife) this.bolts.splice(i, 1);
    }

    if (this._pendingAutoCutscene && !this.cutscene) {
      const key = this._pendingAutoCutscene;
      this._pendingAutoCutscene = null;
      this.startCutscene(key, player, audio, () => onTriggerEpisode?.());
      return;
    }

    if (this.cutscene) {
      const cs = this.cutscene;
      cs.t += dt;
      for (const ev of cs.events) {
        if (!ev.done && cs.t >= ev.time) {
          ev.done = true;
          ev.fn();
        }
      }
      for (let i = cs.anims.length - 1; i >= 0; i--) {
        const a = cs.anims[i];
        a.t += dt;
        const raw = Math.min(1, a.t / a.dur);
        const p = a.ease === 'in' ? raw * raw : 1 - (1 - raw) * (1 - raw);
        for (const k of Object.keys(a.to)) {
          a.target[k] = a.from[k] + (a.to[k] - a.from[k]) * p;
        }
        if (a.target.walkPhase !== undefined && (a.to.x !== undefined || a.to.y !== undefined)) {
          a.target.walkPhase = raw < 1 ? a.t * 14 : 0;
        }
        if (raw >= 1) cs.anims.splice(i, 1);
      }
      if (cs.t >= cs.dur) {
        const cb = cs.onComplete;
        this.cutscene = null;
        cb?.();
      }
      return;
    }

    if (this.ambientTrigger && !this.ambientTrigger.fired) {
      const dist = Math.hypot(player.x - this.ambientTrigger.x, player.y - this.ambientTrigger.y);
      if (dist <= this.ambientTrigger.r) {
        this.ambientTrigger.fired = true;
        if (this.ambientTrigger.type === 'shadow_vanish') {
          const sh = this.getActor('shadow_peek');
          if (sh) {
            this.spawnSmoke(sh.x, sh.y, 14, 'dark');
            this.actors = this.actors.filter((a) => a.id !== 'shadow_peek');
          }
        }
      }
    }

    if (this.triggerZone && !this.triggerZone.fired) {
      const dist = Math.hypot(player.x - this.triggerZone.x, player.y - this.triggerZone.y);
      if (dist <= this.triggerZone.r) {
        this.triggerZone.fired = true;
        this.startCutscene(this.triggerZone.cutscene, player, audio, () => onTriggerEpisode?.());
      }
    }
  }

  getCameraOverride() {
    return this.cutscene?.camFocus || this.dialogueFocus || null;
  }

  getShakeOffset() {
    if (this.shake.time <= 0) return { x: 0, y: 0 };
    const m = this.shake.mag * Math.min(1, this.shake.time * 4);
    return { x: (Math.random() - 0.5) * m * 2, y: (Math.random() - 0.5) * m * 2 };
  }

  renderProps(ctx, now) {
    for (const p of this.props) {
      const pulse = 0.5 + 0.5 * Math.sin(now * 0.006);
      ctx.save();
      ctx.translate(p.x, p.y);
      if (p.target) {
        ctx.strokeStyle = `rgba(244, 201, 107, ${0.45 + pulse * 0.45})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, 26 + pulse * 8, 12 + pulse * 3.5, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = `rgba(244, 201, 107, ${0.14 + pulse * 0.14})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, 22, 10, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.font = '700 11px Inter, system-ui, sans-serif';
      const tw = ctx.measureText(p.name).width;
      const ly = -22 - pulse * 3;
      ctx.fillStyle = 'rgba(20, 14, 10, 0.78)';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(-tw / 2 - 7, ly - 9, tw + 14, 18, 9);
      else ctx.rect(-tw / 2 - 7, ly - 9, tw + 14, 18);
      ctx.fill();
      ctx.strokeStyle = p.target ? '#f4c96b' : 'rgba(244, 201, 107, 0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = p.target ? '#ffe59c' : '#e4d6ba';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.name, 0, ly);
      ctx.restore();
    }
  }

  renderWorldVfx(ctx) {
    for (const d of this.dustRings) {
      const alpha = 1 - d.life / d.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = d.color;
      ctx.lineWidth = 3.5 * alpha + 1;
      ctx.beginPath();
      ctx.ellipse(d.x, d.y, d.r, d.r * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    for (const p of this.smokePuffs) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha * 0.85;
      ctx.fillStyle = p.tint === 'cyan' ? '#7ce8ff' : p.tint === 'light' ? '#d6ccb8' : '#1c202c';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    for (const b of this.bolts) {
      const alpha = 1 - b.life / b.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 5;
      ctx.shadowColor = '#66d9ff';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      b.pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
  }

  renderLighting(ctx, worldW, worldH) {
    if (this.lighting === 'night') {
      ctx.save();
      ctx.fillStyle = 'rgba(10, 18, 42, 0.42)';
      ctx.fillRect(0, 0, worldW, worldH);
      if (this.scene.mapKey === 'ch1' && this.scene.bounds.minX <= 370 && this.scene.bounds.maxX >= 370) {
        const g = ctx.createRadialGradient(370, 534, 15, 370, 534, 210);
        g.addColorStop(0, 'rgba(255, 190, 95, 0.24)');
        g.addColorStop(1, 'rgba(255, 190, 95, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(370, 534, 210, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (this.lighting === 'storm') {
      ctx.save();
      ctx.fillStyle = 'rgba(12, 18, 40, 0.24)';
      ctx.fillRect(0, 0, worldW, worldH);
      ctx.restore();
    } else if (this.lighting === 'dusk') {
      ctx.save();
      ctx.fillStyle = 'rgba(54, 26, 18, 0.22)';
      ctx.fillRect(0, 0, worldW, worldH);
      ctx.restore();
    }
  }

  renderScreenOverlay(ctx, viewW, viewH) {
    if (this.sceneFade > 0.01) {
      ctx.save();
      ctx.globalAlpha = this.sceneFade;
      ctx.fillStyle = '#0d0a07';
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.restore();
    }
    if (this.flash.alpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = this.flash.alpha;
      ctx.fillStyle = this.flash.color;
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.restore();
    }
    if (this.sceneBanner.dur > 0 && !this.cutscene) {
      const p = this.sceneBanner.t / this.sceneBanner.dur;
      const alpha = p < 0.16 ? p / 0.16 : p > 0.78 ? (1 - p) / 0.22 : 1;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      const bw = Math.min(viewW - 44, 310);
      const bh = 54;
      const bx = (viewW - bw) / 2;
      const by = 138;
      ctx.fillStyle = 'rgba(20, 14, 10, 0.88)';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, 14);
      else ctx.rect(bx, by, bw, bh);
      ctx.fill();
      ctx.strokeStyle = 'rgba(244, 201, 107, 0.65)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '800 14.5px Inter, system-ui, sans-serif';
      ctx.fillStyle = '#ffe59c';
      ctx.fillText(this.sceneBanner.text, viewW / 2, by + 20);
      ctx.font = '600 11px Inter, system-ui, sans-serif';
      ctx.fillStyle = '#e0d2b6';
      ctx.fillText(this.sceneBanner.sub, viewW / 2, by + 39);
      ctx.restore();
    }
    if (this.cutscene) {
      const barH = 38;
      ctx.save();
      ctx.fillStyle = 'rgba(10, 8, 6, 0.9)';
      ctx.fillRect(0, 0, viewW, barH);
      ctx.fillRect(0, viewH - barH - 44, viewW, barH + 44);
      if (this.cutscene.caption) {
        ctx.font = '700 13.5px Inter, system-ui, sans-serif';
        ctx.fillStyle = '#fce8bd';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const maxW = Math.min(viewW - 36, 440);
        const words = this.cutscene.caption.split(' ');
        const lines = [];
        let cur = '';
        for (const w of words) {
          const test = cur ? `${cur} ${w}` : w;
          if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; }
          else cur = test;
        }
        if (cur) lines.push(cur);
        const baseY = viewH - 42 - (lines.length - 1) * 9;
        lines.forEach((line, i) => ctx.fillText(line, viewW / 2, baseY + i * 19));
      }
      ctx.restore();
    }
  }
}
