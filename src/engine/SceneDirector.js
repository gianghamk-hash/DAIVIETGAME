import { buildAutoEpisodeStage, findClearSpot, SIGNATURE_BOSS_CUTSCENES } from './EpisodeMapDirector.js';
import { isWalkablePoint, nearestWalkablePoint } from './MapNavigation.js';
import { runAssistantCutscene } from './directors/AmbushBattleDirector.js';
import { getSceneAtmosphere } from './MapAtmosphere.js';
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
    bounds: { minX: 930, maxX: 1715, minY: 325, maxY: 865 },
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
    bounds: { minX: 105, maxX: 870, minY: 350, maxY: 960 },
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
    bounds: { minX: 110, maxX: 640, minY: 330, maxY: 1320 },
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
    bounds: { minX: 95, maxX: 720, minY: 315, maxY: 1320 },
    camBounds: { minX: 0, maxX: 756, minY: 0, maxY: 1344 },
    obstacles: [
      { x: 0, y: 0, w: 500, h: 385 },
      { x: 540, y: 270, w: 216, h: 175 },
      { x: 0, y: 690, w: 155, h: 220 },
    ],
    fx: 'bamboo_leaves',
  },
  region2_hall: {
    id: 'region2_hall',
    mapKey: 'r2_hall',
    label: 'Điện Nghị Sự & Tàng Kinh Các Ngũ Viện',
    worldW: 756,
    worldH: 1344,
    bounds: { minX: 70, maxX: 695, minY: 460, maxY: 1310 },
    camBounds: { minX: 0, maxX: 756, minY: 0, maxY: 1344 },
    obstacles: [],
    fx: 'lantern_petals',
  },
  region2_mountain: {
    id: 'region2_mountain',
    mapKey: 'r2_mountain',
    label: 'Đường Núi Tây Bắc & Bến Đò Xuống Kinh',
    worldW: 756,
    worldH: 1344,
    bounds: { minX: 35, maxX: 665, minY: 155, maxY: 1200 },
    camBounds: { minX: 0, maxX: 756, minY: 0, maxY: 1344 },
    obstacles: [],
    fx: 'bamboo_leaves',
  },
  region3: {
    id: 'region3',
    mapKey: 'r3',
    label: 'Kinh Thành Thăng Long · Bến Chương Dương',
    worldW: 756,
    worldH: 1344,
    bounds: { minX: 25, maxX: 735, minY: 150, maxY: 1265 },
    camBounds: { minX: 0, maxX: 756, minY: 0, maxY: 1344 },
    obstacles: [
      { x: 0, y: 0, w: 325, h: 350 },
      { x: 430, y: 340, w: 326, h: 235 },
      { x: 0, y: 550, w: 280, h: 210 },
      { x: 490, y: 880, w: 266, h: 464 },
    ],
    fx: 'lantern_petals',
  },
  region3_vault: {
    id: 'region3_vault',
    mapKey: 'r3_vault',
    label: 'Mật Các Kho Đông & Phủ Kiểm Sát Thăng Long',
    worldW: 756,
    worldH: 1344,
    bounds: { minX: 70, maxX: 645, minY: 530, maxY: 1220 },
    camBounds: { minX: 0, maxX: 756, minY: 0, maxY: 1344 },
    obstacles: [],
    fx: 'lantern_petals',
  },
  region3_dock: {
    id: 'region3_dock',
    mapKey: 'r3_dock',
    label: 'Bến Sông Chương Dương & Phố Cổ',
    worldW: 756,
    worldH: 1344,
    bounds: { minX: 40, maxX: 655, minY: 130, maxY: 1105 },
    camBounds: { minX: 0, maxX: 756, minY: 0, maxY: 1344 },
    obstacles: [],
    fx: 'river_mist',
  },
  region3_prison: {
    id: 'region3_prison',
    mapKey: 'r3_prison',
    label: 'Phòng Giam · Đại Lao Kinh Thành',
    worldW: 756,
    worldH: 1344,
    bounds: { minX: 75, maxX: 620, minY: 455, maxY: 1140 },
    camBounds: { minX: 0, maxX: 756, minY: 0, maxY: 1344 },
    obstacles: [],
    fx: 'campfire_embers',
  },
  region4: {
    id: 'region4',
    mapKey: 'r4',
    label: 'Sông Hồng · Mật Khố & Đèo Hải Vân',
    worldW: 756,
    worldH: 1344,
    bounds: { minX: 55, maxX: 625, minY: 20, maxY: 1320 },
    camBounds: { minX: 0, maxX: 756, minY: 0, maxY: 1344 },
    obstacles: [
      { x: 0, y: 180, w: 410, h: 390 },
      { x: 590, y: 0, w: 166, h: 830 },
      { x: 0, y: 810, w: 185, h: 215 },
    ],
    fx: 'river_mist',
  },
  region4_haivan: {
    id: 'region4_haivan',
    mapKey: 'r4_haivan',
    label: 'Đỉnh Hải Vân & Đền Cổ Trận',
    worldW: 756,
    worldH: 1344,
    bounds: { minX: 115, maxX: 625, minY: 265, maxY: 1315 },
    camBounds: { minX: 0, maxX: 756, minY: 0, maxY: 1344 },
    obstacles: [],
    fx: 'river_mist',
  },
  region4_bacgiang: {
    id: 'region4_bacgiang',
    mapKey: 'r4_bacgiang',
    label: 'Bến Đò Bắc Giang & Cổ Thành Ngoại Vi',
    worldW: 756,
    worldH: 1344,
    bounds: { minX: 70, maxX: 675, minY: 85, maxY: 1315 },
    camBounds: { minX: 0, maxX: 756, minY: 0, maxY: 1344 },
    obstacles: [],
    fx: 'lantern_petals',
  },
  region5: {
    id: 'region5',
    mapKey: 'r5',
    label: 'Biên Ải Phía Bắc · Doanh Trại Thiết Giáp Quân',
    worldW: 756,
    worldH: 1344,
    bounds: { minX: 115, maxX: 710, minY: 295, maxY: 1320 },
    camBounds: { minX: 0, maxX: 756, minY: 0, maxY: 1344 },
    obstacles: [
      { x: 0, y: 0, w: 756, h: 405 },
      { x: 0, y: 405, w: 225, h: 220 },
      { x: 370, y: 635, w: 245, h: 170 },
      { x: 295, y: 855, w: 225, h: 145 },
    ],
    fx: 'campfire_embers',
  },
  region5_refuge: {
    id: 'region5_refuge',
    mapKey: 'r5_refuge',
    label: 'Cửa Ải Hậu Tuyến & Trại Tị Nạn',
    worldW: 756,
    worldH: 1344,
    bounds: { minX: 120, maxX: 635, minY: 140, maxY: 1315 },
    camBounds: { minX: 0, maxX: 756, minY: 0, maxY: 1344 },
    obstacles: [],
    fx: 'campfire_embers',
  },
  region5_supply: {
    id: 'region5_supply',
    mapKey: 'r5_supply',
    label: 'Rừng Đá Lạng Sơn & Tuyến Tiếp Tế',
    worldW: 756,
    worldH: 1344,
    bounds: { minX: 175, maxX: 575, minY: 60, maxY: 1315 },
    camBounds: { minX: 0, maxX: 756, minY: 0, maxY: 1344 },
    obstacles: [],
    fx: 'bamboo_leaves',
  },
  region6: {
    id: 'region6',
    mapKey: 'r6',
    label: 'Hẻm Núi Đỏ · Tử Địa Chi Lăng',
    worldW: 756,
    worldH: 1344,
    bounds: { minX: 155, maxX: 600, minY: 285, maxY: 1320 },
    camBounds: { minX: 0, maxX: 756, minY: 0, maxY: 1344 },
    obstacles: [
      { x: 0, y: 0, w: 250, h: 380 },
      { x: 505, y: 0, w: 251, h: 380 },
      { x: 0, y: 380, w: 145, h: 964 },
      { x: 610, y: 380, w: 146, h: 964 },
    ],
    fx: 'blood_mist',
  },
  region6_command: {
    id: 'region6_command',
    mapKey: 'r6_command',
    label: 'Đại Doanh Thiết Giáp & Lều Chỉ Huy Chi Lăng',
    worldW: 756,
    worldH: 1344,
    bounds: { minX: 95, maxX: 660, minY: 380, maxY: 1315 },
    camBounds: { minX: 0, maxX: 756, minY: 0, maxY: 1344 },
    obstacles: [],
    fx: 'campfire_embers',
  },
  region7: {
    id: 'region7',
    mapKey: 'r7',
    label: 'Đỉnh Tây Bắc · Đêm Huyết Nguyệt',
    worldW: 756,
    worldH: 1344,
    bounds: { minX: 115, maxX: 645, minY: 200, maxY: 1320 },
    camBounds: { minX: 0, maxX: 756, minY: 0, maxY: 1344 },
    obstacles: [
      { x: 265, y: 170, w: 225, h: 145 },
      { x: 0, y: 0, w: 130, h: 1344 },
      { x: 625, y: 0, w: 131, h: 1344 },
    ],
    fx: 'blood_moon',
  },
  region7_dawn: {
    id: 'region7_dawn',
    mapKey: 'r7_dawn',
    label: 'Bình Minh Non Sông · Đài Luận Võ Tây Bắc',
    worldW: 756,
    worldH: 1344,
    bounds: { minX: 105, maxX: 650, minY: 300, maxY: 1315 },
    camBounds: { minX: 0, maxX: 756, minY: 0, maxY: 1344 },
    obstacles: [],
    fx: 'lantern_petals',
  },
  world: {
    id: 'world',
    mapKey: 'world',
    label: 'Đại Bản Đồ Thế Giới · Đại Việt',
    worldW: 1080,
    worldH: 1920,
    bounds: { minX: 65, maxX: 1015, minY: 140, maxY: 1840 },
    camBounds: { minX: 0, maxX: 1080, minY: 0, maxY: 1920 },
    obstacles: [],
    fx: 'world_clouds',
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

function matchSpeakerToActorId(speaker, actors = []) {
  const s = String(speaker || '').trim().toLowerCase();
  if (!s) return null;
  if (s.includes('trần phong') || s === 'bạn') return 'player';
  // Dynamic match against any active actor on stage (covers all 107 characters across Ch.1–28!)
  if (Array.isArray(actors) && actors.length) {
    const exact = actors.find((a) => {
      const n = String(a.name || '').toLowerCase();
      return n && (s === n || s.includes(n) || n.includes(s));
    });
    if (exact) return exact.id;
  }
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
    trackerHint: 'Rơi thẳng từ không trung xuống lễ khai hội Ngũ Đại Võ Viện — đối diện Kha Vân!',
    autoCutscene: 'd01h02_arena_crash',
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
    sceneId: 'inn',
    lighting: 'night',
    playerStart: { x: 440, y: 535 },
    trackerHint: 'Đêm đầu ở chái củi sau bếp Quán Rồng Lửa — gặp Huyền Cơ Tử giải mã ấn Lôi Quang',
    cast: [
      cloneActor(BASE_CAST.huyen_co_tu, { x: 365, y: 518, facingX: 1, ambient: 'Đừng dụi mắt nữa, ấn ký trong lòng bàn tay ngươi đang phát sáng kìa.' }),
    ],
    props: [
      { id: 'chai_cui', name: 'Chái Củi Sau Bếp', x: 358, y: 528, hint: 'Chái củi sau bếp Quán Rồng Lửa nơi Trần Phong tá túc đêm đầu tiên.' },
    ],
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

  getEpisodeSceneId(ep) {
    if (!ep) return 'free_roam';
    const stage = ((ep.isBounty || ep.isVillagerQuest) && ep.sceneStage)
      ? this.buildSideMissionStage(ep)
      : (EPISODE_STAGES[ep.id] || buildAutoEpisodeStage(ep, SCENES));
    return stage?.sceneId || 'inn';
  }

  buildSideMissionStage(ep) {
    const st = ep.sceneStage;
    const enemies = Array.isArray(ep.battlePack?.enemies) ? ep.battlePack.enemies : [];
    const lead = enemies[0] || { name: 'Địch thủ', sprite: 'van_loi' };
    const g1 = enemies[1] || lead;
    const g2 = enemies[2] || g1;
    const ex = st.enemyPos?.x ?? 600;
    const ey = st.enemyPos?.y ?? 560;
    const px = st.playerStart?.x ?? 420;
    const faceDir = px <= ex ? -1 : 1;

    const cast = [];
    if (st.giverNpc) {
      cast.push({
        id: st.giverNpc.id || 'side_giver',
        name: st.giverNpc.name,
        sprite: st.giverNpc.sprite || 'ba_tu',
        x: st.giverNpc.x,
        y: st.giverNpc.y,
        scale: 0.96,
        facingX: st.giverNpc.facingX || (faceDir * -1),
        ambient: st.giverNpc.ambient || '',
      });
    }
    cast.push(
      makeEnemy('enemy_lead', lead.name, lead.sprite || 'van_loi', ex, ey, { facingX: faceDir, scale: 1.05 }),
      makeEnemy('side_e1', g1.name, g1.sprite || lead.sprite || 'van_loi', ex + (faceDir < 0 ? 48 : -48), ey - 32, { facingX: faceDir, scale: 0.94 }),
      makeEnemy('side_e2', g2.name, g2.sprite || lead.sprite || 'van_loi', ex + (faceDir < 0 ? 52 : -52), ey + 34, { facingX: faceDir, scale: 0.94 }),
    );
    const props = st.prop
      ? [{ ...st.prop, target: true }]
      : [];
    return {
      sceneId: st.sceneId || 'inn',
      lighting: st.lighting || 'day',
      playerStart: st.playerStart || { x: 420, y: 540 },
      trackerHint: st.trackerHint || ep.objective || ep.title,
      targetNpc: 'enemy_lead',
      cast,
      props,
      epMeta: {
        ambushCaption: st.ambushCaption || '',
        giverName: ep.giverName || st.giverNpc?.name || '',
        missionTitle: ep.title,
      },
      triggerZone: {
        x: st.prop?.x ?? ex,
        y: st.prop?.y ?? ey,
        r: 105,
        cutscene: ep.isVillagerQuest ? 'side_villager_confront' : 'side_bounty_ambush',
        autoTargetNpc: 'enemy_lead',
      },
    };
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

    const stage = ((ep.isBounty || ep.isVillagerQuest) && ep.sceneStage)
      ? this.buildSideMissionStage(ep)
      : (EPISODE_STAGES[ep.id] || buildAutoEpisodeStage(ep, SCENES));
    this.targetNpc = stage.targetNpc || ep.targetNpc || null;
    if (!EPISODE_STAGES[ep.id] && stage.targetNpc && Object.isExtensible(ep)) {
      try { ep.targetNpc = stage.targetNpc; } catch (_) {}
    }

    const nextScene = SCENES[stage.sceneId] || SCENES.inn;
    const sceneChanged = prevSceneId !== nextScene.id;

    this.epId = ep.id;
    this.stageMeta = stage.epMeta || null;
    this.scene = nextScene;
    this.lighting = stage.lighting || (ep.isNight ? 'night' : 'day');
    this.trackerHint = stage.trackerHint || ep.objective || '';
    this.actors = stage.cast.map((a) => ({ alpha: 1, ...a }));
    this.props = (stage.props || []).map((p) => ({ ...p }));
    this.triggerZone = stage.triggerZone ? { ...stage.triggerZone, fired: false } : null;
    this.ambientTrigger = stage.ambientTrigger ? { ...stage.ambientTrigger, fired: false } : null;

    if (player) {
      player.z = 0;
      player.alpha = 1;
      player.knocked = false;
      player.alert = null;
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
      const timeTag = this.lighting === 'night'
        ? 'Đêm khuya'
        : this.lighting === 'dusk'
          ? 'Hoàng hôn'
          : this.lighting === 'storm'
            ? 'Mưa bão'
            : nextScene.id === 'region7_dawn'
              ? 'Bình minh'
              : 'Ban ngày';
      const baseSub = ep.isBounty
        ? `Lệnh Truy Nã · ${ep.title.replace(/^Truy Nã:\s*/i, '')}`
        : ep.isVillagerQuest
          ? `Ủy Thác Dân Làng · ${ep.title.replace(/^Ủy Thác:\s*/i, '')}`
          : `Chương ${ep.chapter || 1} · Hồi ${ep.episode} — ${ep.title}`;
      this.sceneFade = 0.88;
      this.sceneBanner = {
        text: nextScene.label,
        sub: `${baseSub} · ${timeTag}`,
        t: 0,
        dur: 2.35,
      };
    }

    if (nextScene.id !== 'filmset') {
      const b = nextScene.bounds;
      if (player && isWalkablePoint(nextScene.id, player.x, player.y, 12, b) === false) {
        const sp = nearestWalkablePoint(nextScene.id, player.x, player.y, 12, 260, b);
        player.x = sp.x;
        player.y = sp.y;
      }
      for (const a of this.actors) {
        if (isWalkablePoint(nextScene.id, a.x, a.y, 10, b) === false) {
          const sa = nearestWalkablePoint(nextScene.id, a.x, a.y, 10, 260, b);
          a.x = sa.x;
          a.y = sa.y;
        }
      }
    }
    this._pendingAutoCutscene = (stage.autoCutscene && !opts.skipAutoCutscene) ? stage.autoCutscene : null;
    return { sceneChanged };
  }

  onDialogueSpeaker(speakerName, player) {
    this.actors.forEach((a) => { a.speaking = false; });
    const key = matchSpeakerToActorId(speakerName, this.actors);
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
    const targetId = this.targetNpc || ep?.targetNpc;
    if (targetId) {
      const npc = this.getActor(targetId);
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
    } else if (key === 'd01h02_arena_crash') {
      cs.dur = 3.15;
      cs.camFocus = { x: 1300, y: 575 };
      player.x = 1330;
      player.y = 562;
      player.z = 265;
      player.alpha = 0;
      player.knocked = true;
      player.facingX = -1;
      const kv = this.getActor('kha_van');
      const br = this.getActor('bau_rach');
      if (kv) { kv.x = 1095; kv.y = 588; kv.facingX = 1; kv.alert = null; }
      if (br) { br.x = 1190; br.y = 652; br.facingX = 1; br.alert = null; }

      at(0.12, () => {
        cs.caption = 'Vết nứt xanh tím xé toạc bầu trời Sân Hội Ngũ Đại Võ Viện!';
        this.spawnLightning(1330, 562, '#9ce8ff', 280, 240);
        this.spawnSmoke(1330, 440, 12, 'cyan');
        this.triggerFlash('#d8f4ff', 0.85);
        player.alpha = 1;
        this.addTween(player, { z: 0 }, 0.56, 'in');
      });
      at(0.70, () => {
        cs.caption = 'RẦM! Trần Phong rơi thẳng từ trên trời xuống đạp vỡ bệ Thạch Ấn và lăn vào mái bạt sập!';
        this.triggerShake(16, 0.52);
        this.triggerFlash('#fff6e0', 0.65);
        this.spawnDust(1330, 565, 118, 'rgba(232, 206, 152, 0.92)');
        this.spawnSmoke(1330, 562, 16, 'light');
        player.alert = '!';
        this.addTween(player, { x: 1352, y: 592 }, 0.34, 'out');
      });
      at(1.18, () => {
        cs.caption = 'Dân làng kinh hãi lùi dạt — nữ kiếm khách Kha Vân rút kiếm lao vút tới chặn trước mặt!';
        if (br) {
          br.alert = '!';
          this.addTween(br, { x: 1110, y: 668 }, 0.48, 'out');
        }
        if (kv) {
          kv.alert = '!';
          this.addTween(kv, { x: 1245, y: 588 }, 0.55, 'out');
        }
      });
      at(2.05, () => {
        player.knocked = false;
        player.alert = null;
        this.addTween(player, { x: 1330, y: 585 }, 0.4, 'out');
        if (kv) kv.alert = null;
        if (br) br.alert = null;
        cs.caption = 'Trần Phong lồm cồm đứng dậy giữa đống bạt rách, đối diện mũi kiếm lạnh toát của Kha Vân!';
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
    } else if (key === 'side_bounty_ambush') {
      cs.dur = 2.45;
      const lead = this.getActor('enemy_lead');
      const e1 = this.getActor('side_e1');
      const e2 = this.getActor('side_e2');
      const fx = lead ? lead.x : player.x + 80;
      const fy = lead ? lead.y : player.y;
      cs.camFocus = { x: (player.x + fx) * 0.5, y: (player.y + fy) * 0.5 };
      const cap = this.stageMeta?.ambushCaption || 'Mục tiêu truy nã phát hiện Trần Phong tiến tới liền hô quân vây chặn!';
      at(0.08, () => {
        cs.caption = cap;
        this.triggerShake(9, 0.28);
        this.spawnSmoke(fx, fy, 12, this.lighting === 'night' ? 'dark' : 'light');
        this.spawnDust(fx, fy, 74, 'rgba(244, 180, 95, 0.85)');
        [lead, e1, e2].forEach((u) => { if (u) u.alert = '!'; });
      });
      at(0.45, () => {
        const dx = player.x - fx;
        const dy = player.y - fy;
        const len = Math.max(1, Math.hypot(dx, dy));
        const step = Math.min(58, len * 0.42);
        const nx = (dx / len) * step;
        const ny = (dy / len) * step;
        if (lead) this.addTween(lead, { x: lead.x + nx, y: lead.y + ny }, 0.55, 'out');
        if (e1) this.addTween(e1, { x: e1.x + nx * 0.85, y: e1.y + ny * 0.85 }, 0.62, 'out');
        if (e2) this.addTween(e2, { x: e2.x + nx * 0.85, y: e2.y + ny * 0.85 }, 0.62, 'out');
        player.facingX = fx >= player.x ? 1 : -1;
      });
      at(1.35, () => {
        this.triggerFlash('#ffe8c4', 0.42);
        cs.caption = 'Trần Phong hạ trọng tâm vào thế MMA — sẵn sàng dẹp gọn mục tiêu truy nã!';
      });
    } else if (key === 'side_villager_confront') {
      cs.dur = 2.6;
      const lead = this.getActor('enemy_lead');
      const e1 = this.getActor('side_e1');
      const e2 = this.getActor('side_e2');
      const giver = this.getActor('side_giver');
      const fx = lead ? lead.x : player.x + 80;
      const fy = lead ? lead.y : player.y;
      cs.camFocus = { x: (player.x + fx) * 0.5, y: (player.y + fy) * 0.5 };
      const cap = this.stageMeta?.ambushCaption || 'Đám kẻ xấu ngang ngược vung vũ khí chặn đường dân làng!';
      at(0.08, () => {
        cs.caption = cap;
        this.triggerShake(8, 0.26);
        this.spawnDust(fx, fy, 68, 'rgba(232, 200, 145, 0.85)');
        [lead, e1, e2].forEach((u) => { if (u) u.alert = '!'; });
        if (giver) {
          giver.alert = '!';
          const backX = giver.x + (giver.x < fx ? -34 : 34);
          this.addTween(giver, { x: backX }, 0.45, 'out');
        }
      });
      at(0.55, () => {
        const dx = player.x - fx;
        const dy = player.y - fy;
        const len = Math.max(1, Math.hypot(dx, dy));
        const step = Math.min(48, len * 0.36);
        if (lead) this.addTween(lead, { x: lead.x + (dx / len) * step, y: lead.y + (dy / len) * step }, 0.55, 'out');
        if (e1) this.addTween(e1, { x: e1.x + (dx / len) * step * 0.8, y: e1.y + (dy / len) * step * 0.8 }, 0.6, 'out');
        if (e2) this.addTween(e2, { x: e2.x + (dx / len) * step * 0.8, y: e2.y + (dy / len) * step * 0.8 }, 0.6, 'out');
        player.facingX = fx >= player.x ? 1 : -1;
      });
      at(1.45, () => {
        cs.caption = `Trần Phong bước lên chắn trước mặt ${this.stageMeta?.giverName || 'dân làng'}!`;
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
    } else if (key === 'climax_ch06_thanglong') {
      // CHƯƠNG 6 CAO TRÀO (D06H18): Chặn đám truy sát ngoài cửa thành Thăng Long
      const meta = this.stageMeta || {};
      const mp = meta.mainPos || { x: 378, y: 520 };
      cs.dur = 3.55;
      cs.camFocus = { x: mp.x, y: mp.y + 30 };
      this.props = this.props.filter((p) => !p.target);
      at(0.05, () => {
        cs.caption = 'Cửa thành Thăng Long vừa khép — tiếng bước chân truy sát bỗng vang rền từ bốn hướng!';
        this.triggerShake(10, 0.35);
        this.spawnSmoke(mp.x, mp.y, 16, 'dark');
      });
      at(0.45, () => {
        const pBoss = findClearSpot(this.scene, mp.x, mp.y - 10, 24);
        const pA = findClearSpot(this.scene, mp.x - 105, mp.y + 30, 24);
        const pB = findClearSpot(this.scene, mp.x + 105, mp.y + 30, 24);
        const boss = makeEnemy('trinh_nghiem', 'Trịnh Nghiêm', 'trinh_nghiem', pBoss.x, pBoss.y, { z: 185, facingX: -1, scale: 1.16, alert: '!' });
        const ha1 = makeEnemy('ha_ch6_1', 'Sát thủ Hắc Ảnh', 'hac_anh', pA.x, pA.y, { z: 165, facingX: 1, alert: '!' });
        const ha2 = makeEnemy('ha_ch6_2', 'Sát Thủ Hắc Ảnh', 'hac_anh', pB.x, pB.y, { z: 165, facingX: -1, alert: '!' });
        this.actors.push(boss, ha1, ha2);
        this.addTween(boss, { z: 0 }, 0.48, 'in');
        this.addTween(ha1, { z: 0 }, 0.52, 'in');
        this.addTween(ha2, { z: 0 }, 0.52, 'in');
        cs.caption = 'Trịnh Nghiêm đích thân dẫn sát thủ Hắc Ảnh nhảy từ tường thành xuống khóa kín cửa ô!';
      });
      at(1.05, () => {
        this.spawnDust(mp.x, mp.y, 82, 'rgba(244, 201, 107, 0.88)');
        this.triggerFlash('#ffd88a', 0.55);
        this.triggerShake(11, 0.32);
      });
      at(1.85, () => {
        const kvPos = findClearSpot(this.scene, player.x + 86, player.y - 12, 24);
        const kv = cloneActor(BASE_CAST.kha_van, { x: kvPos.x + 110, y: kvPos.y + 40, facingX: -1, alert: '!' });
        this.actors.push(kv);
        this.addTween(kv, { x: kvPos.x, y: kvPos.y }, 0.55, 'out');
        const bs = this.getActor('bach_son');
        if (bs) {
          bs.alert = '!';
          const bsTo = findClearSpot(this.scene, player.x - 86, player.y - 12, 24);
          this.addTween(bs, { x: bsTo.x, y: bsTo.y }, 0.55, 'out');
        }
        cs.caption = 'Bạch Sơn và Kha Vân lao tới giữ cánh — quyết không để đám truy sát qua cửa thành!';
      });
    } else if (key === 'climax_ch10_riverpass') {
      // CHƯƠNG 10 CAO TRÀO (D10H19): Đô hộ bến sông Hồng
      const meta = this.stageMeta || {};
      const mp = meta.mainPos || { x: 360, y: 540 };
      cs.dur = 3.65;
      cs.camFocus = { x: mp.x, y: mp.y + 20 };
      this.props = this.props.filter((p) => !p.target);
      at(0.05, () => {
        cs.caption = 'Sương đêm Sông Hồng cuộn đặc — ánh đuốc bến đò bỗng đồng loạt vụt tắt!';
        this.spawnSmoke(mp.x, mp.y, 20, 'cyan');
        this.spawnLightning(mp.x, mp.y, '#8cf0ff', mp.x - 40, mp.y - 360);
        this.triggerFlash('#a6f4ff', 0.72);
        this.triggerShake(11, 0.38);
      });
      at(0.65, () => {
        const pBoss = findClearSpot(this.scene, mp.x, mp.y - 15, 24);
        const pA = findClearSpot(this.scene, mp.x - 96, mp.y + 32, 24);
        const pB = findClearSpot(this.scene, mp.x + 96, mp.y + 32, 24);
        const boss = makeEnemy('trinh_nghiem', 'Trịnh Nghiêm (Đô Hộ)', 'trinh_nghiem', pBoss.x, pBoss.y - 80, { alpha: 0, scale: 1.18, alert: '!' });
        const g1 = makeEnemy('rv_1', 'Sát thủ Hắc Ảnh', 'hac_anh', pA.x, pA.y, { z: 150, facingX: 1, alert: '!' });
        const g2 = makeEnemy('rv_2', 'Hộ vệ Mật Khố', 'ho_ve', pB.x, pB.y, { z: 150, facingX: -1, alert: '!' });
        this.actors.push(boss, g1, g2);
        this.addTween(boss, { y: pBoss.y, alpha: 1 }, 0.65, 'out');
        this.addTween(g1, { z: 0 }, 0.5, 'in');
        this.addTween(g2, { z: 0 }, 0.5, 'in');
        cs.caption = 'Trịnh Nghiêm cùng đội Đô Hộ bến sông từ màn sương áp sát khóa chặt đường thủy!';
      });
      at(1.35, () => {
        this.spawnDust(mp.x, mp.y, 88, 'rgba(124, 232, 255, 0.85)');
        this.triggerShake(9, 0.28);
      });
      at(2.0, () => {
        const ls = this.getActor('lien_su') || this.getActor('kha_van');
        if (ls) {
          ls.alert = '!';
          const to = findClearSpot(this.scene, player.x - 78, player.y - 24, 24);
          this.addTween(ls, { x: to.x, y: to.y }, 0.58, 'out');
        }
        this.spawnSmoke(player.x, player.y, 12, 'cyan');
        cs.caption = 'Trần Phong tung thân đứng mũi chịu sào — giữ trọn tuyến sông đêm nay!';
      });
    } else if (key === 'climax_ch15_border') {
      // CHƯƠNG 15 CAO TRÀO (D15H19): Trận chiến giữ trạm gió cuối cùng
      const meta = this.stageMeta || {};
      const mp = meta.mainPos || { x: 380, y: 540 };
      cs.dur = 3.8;
      cs.camFocus = { x: mp.x, y: mp.y + 15 };
      this.props = this.props.filter((p) => !p.target);
      at(0.05, () => {
        cs.caption = 'Mặt đất Biên Ải rung chuyển dữ dội — tiếng vó Thiết Kỵ Bắc Triều tràn qua đèo!';
        this.triggerShake(13, 0.52);
        this.spawnSmoke(mp.x, mp.y - 40, 18, 'light');
      });
      at(0.55, () => {
        const pBoss = findClearSpot(this.scene, mp.x, mp.y - 12, 24);
        const pA = findClearSpot(this.scene, mp.x - 108, mp.y + 28, 24);
        const pB = findClearSpot(this.scene, mp.x + 108, mp.y + 28, 24);
        const boss = makeEnemy('cao_le', 'Tướng Cao Lệ', 'cao_le', pBoss.x, pBoss.y - 130, { scale: 1.2, alert: '!' });
        const k1 = makeEnemy('tk_1', 'Thiết Kỵ Bắc Triều', 'thiet_ky', pA.x - 40, pA.y - 110, { facingX: 1, alert: '!' });
        const k2 = makeEnemy('tk_2', 'Thiết Kỵ Bắc Triều', 'thiet_ky', pB.x + 40, pB.y - 110, { facingX: -1, alert: '!' });
        this.actors.push(boss, k1, k2);
        this.addTween(boss, { x: pBoss.x, y: pBoss.y }, 0.65, 'out');
        this.addTween(k1, { x: pA.x, y: pA.y }, 0.72, 'out');
        this.addTween(k2, { x: pB.x, y: pB.y }, 0.72, 'out');
        cs.caption = 'Chủ tướng Cao Lệ dẫn đội Thiết Kỵ xung phong thẳng vào Trạm Gió cuối cùng!';
      });
      at(1.3, () => {
        this.spawnDust(mp.x, mp.y, 96, 'rgba(255, 190, 95, 0.92)');
        this.triggerFlash('#ffcf70', 0.68);
        this.triggerShake(12, 0.35);
      });
      at(2.05, () => {
        const sq = this.getActor('son_quan');
        const sqTo = findClearSpot(this.scene, player.x - 82, player.y - 18, 24);
        if (sq) {
          sq.alert = '!';
          this.addTween(sq, { x: sqTo.x, y: sqTo.y }, 0.55, 'out');
        }
        const tgPos = findClearSpot(this.scene, player.x + 82, player.y - 18, 24);
        const tg = { id: 'tg_ally', name: 'Quân Thiết Giáp', sprite: 'thiet_giap_linh', x: tgPos.x, y: tgPos.y, z: 130, facingX: -1, scale: 1.0, isEnemy: false, alert: '!' };
        this.actors.push(tg);
        this.addTween(tg, { z: 0 }, 0.45, 'in');
        this.spawnDust(player.x, player.y, 82, 'rgba(244, 201, 107, 0.9)');
        cs.caption = 'Chưởng Môn Sơn Quân cùng Quân Thiết Giáp dựng tường sắt bên cạnh Trần Phong!';
      });
    } else if (key === 'climax_ch20_redcanyon') {
      // CHƯƠNG 20 CAO TRÀO (D20H19): Cờ hiệu ba mũi đồng loạt phất lên — Tử Địa Chi Lăng
      const meta = this.stageMeta || {};
      const mp = meta.mainPos || { x: 378, y: 520 };
      cs.dur = 3.9;
      cs.camFocus = { x: mp.x, y: mp.y + 10 };
      this.props = this.props.filter((p) => !p.target);
      at(0.05, () => {
        cs.caption = 'Hẻm Núi Đỏ nhuộm rực ánh lửa — ba đạo cờ hiệu Bắc Triều và Huyết Sát đồng loạt phất lên!';
        this.spawnLightning(mp.x - 70, mp.y, '#ff6b5c', mp.x - 140, mp.y - 360);
        this.spawnLightning(mp.x + 70, mp.y, '#ffd166', mp.x + 140, mp.y - 360);
        this.triggerFlash('#ff5c4d', 0.75);
        this.triggerShake(14, 0.48);
        this.spawnSmoke(mp.x, mp.y, 22, 'crimson');
      });
      at(0.75, () => {
        const pCenter = findClearSpot(this.scene, mp.x, mp.y - 16, 24);
        const pLeft = findClearSpot(this.scene, mp.x - 108, mp.y + 32, 24);
        const pRight = findClearSpot(this.scene, mp.x + 108, mp.y + 32, 24);
        const b1 = makeEnemy('cao_le', 'Tướng Cao Lệ', 'cao_le', pCenter.x, pCenter.y, { z: 185, scale: 1.2, alert: '!' });
        const b2 = makeEnemy('hs_c20', 'Huyết Sát Giáo', 'huyet_sat_linh', pLeft.x, pLeft.y, { z: 165, facingX: 1, alert: '!' });
        const b3 = makeEnemy('tk_c20', 'Thiết Kỵ Bắc Triều', 'thiet_ky', pRight.x, pRight.y, { z: 165, facingX: -1, alert: '!' });
        this.actors.push(b1, b2, b3);
        this.addTween(b1, { z: 0 }, 0.5, 'in');
        this.addTween(b2, { z: 0 }, 0.54, 'in');
        this.addTween(b3, { z: 0 }, 0.54, 'in');
        cs.caption = 'Ba mũi giáp công đổ ập xuống Tử Địa Chi Lăng — trận quyết chiến sinh tử khai hỏa!';
      });
      at(1.4, () => {
        this.spawnDust(mp.x, mp.y, 102, 'rgba(255, 92, 77, 0.92)');
        this.triggerShake(12, 0.35);
      });
      at(2.15, () => {
        const dt = this.getActor('dao_tinh');
        if (dt) {
          dt.alert = '!';
          const dtTo = findClearSpot(this.scene, player.x - 84, player.y - 16, 24);
          this.addTween(dt, { x: dtTo.x, y: dtTo.y }, 0.55, 'out');
        }
        const kvPos = findClearSpot(this.scene, player.x + 84, player.y - 16, 24);
        const kv = cloneActor(BASE_CAST.kha_van, { x: kvPos.x, y: kvPos.y + 95, facingX: -1, alert: '!' });
        this.actors.push(kv);
        this.addTween(kv, { y: kvPos.y }, 0.52, 'out');
        cs.caption = 'Đạo Tĩnh và Kha Vân hợp trận — phá vỡ gọng kìm ba mũi ngay giữa Hẻm Núi Đỏ!';
      });
    } else if (key === 'climax_ch23_bloodmoon') {
      // CHƯƠNG 23 CAO TRÀO (D23H14): Đêm Huyết Nguyệt — Huyết Sát Tôn Giả giáng lâm
      const meta = this.stageMeta || {};
      const mp = meta.mainPos || { x: 378, y: 490 };
      cs.dur = 4.15;
      cs.camFocus = { x: mp.x, y: mp.y + 10 };
      this.props = this.props.filter((p) => !p.target);
      at(0.05, () => {
        cs.caption = 'Trăng máu trên Đỉnh Tây Bắc bỗng rực đỏ — luồng Huyết Sát xé toạc tầng mây!';
        this.spawnLightning(mp.x, mp.y, '#ff4d6d', mp.x, mp.y - 380);
        this.spawnLightning(mp.x - 85, mp.y + 20, '#ff8fa3', mp.x - 130, mp.y - 340);
        this.spawnLightning(mp.x + 85, mp.y + 20, '#ff8fa3', mp.x + 130, mp.y - 340);
        this.triggerFlash('#ff3b5c', 0.85);
        this.triggerShake(15, 0.55);
        this.spawnSmoke(mp.x, mp.y, 26, 'crimson');
      });
      at(0.85, () => {
        const pBoss = findClearSpot(this.scene, mp.x, mp.y - 12, 24);
        const pA = findClearSpot(this.scene, mp.x - 102, mp.y + 38, 24);
        const pB = findClearSpot(this.scene, mp.x + 102, mp.y + 38, 24);
        const boss = makeEnemy('huyet_sat_ton_gia', 'Huyết Sát Tôn Giả', 'huyet_sat_ton_gia', pBoss.x, pBoss.y, { z: 240, scale: 1.24, alert: '!' });
        const m1 = makeEnemy('hs_23_1', 'Hộ pháp Huyết Nguyệt', 'huyet_sat_linh', pA.x, pA.y, { z: 170, facingX: 1, alert: '!' });
        const m2 = makeEnemy('hs_23_2', 'Hắc Ảnh Tinh Nhuệ', 'hac_anh', pB.x, pB.y, { z: 170, facingX: -1, alert: '!' });
        this.actors.push(boss, m1, m2);
        this.addTween(boss, { z: 0 }, 0.62, 'in');
        this.addTween(m1, { z: 0 }, 0.56, 'in');
        this.addTween(m2, { z: 0 }, 0.56, 'in');
        cs.caption = 'Huyết Sát Tôn Giả từ bầu trời trăng máu giáng lâm, uy áp bao trùm Bản Đồ Thiên Văn!';
      });
      at(1.55, () => {
        this.spawnDust(mp.x, mp.y, 112, 'rgba(255, 64, 96, 0.95)');
        this.triggerFlash('#ff8fa3', 0.62);
        this.triggerShake(14, 0.4);
      });
      at(2.4, () => {
        const hcPos = findClearSpot(this.scene, player.x - 86, player.y - 20, 24);
        const hc = cloneActor(BASE_CAST.huyen_co_tu, { x: hcPos.x, y: hcPos.y, alpha: 0, facingX: 1, alert: '!' });
        this.actors.push(hc);
        this.addTween(hc, { alpha: 1 }, 0.45, 'out');
        this.spawnSmoke(hcPos.x, hcPos.y, 14, 'cyan');
        const kv = this.getActor('kha_van');
        if (kv) {
          kv.alert = '!';
          const kvTo = findClearSpot(this.scene, player.x + 86, player.y - 20, 24);
          this.addTween(kv, { x: kvTo.x, y: kvTo.y }, 0.55, 'out');
        }
        cs.caption = 'Huyền Cơ Tử và Kha Vân kích hoạt trận quang hộ thể — giờ khắc quyết định vận mệnh Đại Việt!';
      });
    } else if (key === 'climax_ch28_five_legends') {
      // CHƯƠNG 28 CAO TRÀO (D28H08): Đỉnh cao luận võ cùng Ngũ Đại Huyền Thoại
      const meta = this.stageMeta || {};
      const mp = meta.mainPos || { x: 378, y: 495 };
      cs.dur = 4.2;
      cs.camFocus = { x: mp.x, y: mp.y + 15 };
      this.props = this.props.filter((p) => !p.target);
      at(0.05, () => {
        cs.caption = 'Mây mù Đỉnh Tây Bắc tan sạch — năm đạo chân khí Ngũ Đại Võ Viện đồng loạt tỏa sáng!';
        this.triggerFlash('#fff1b8', 0.8);
        this.triggerShake(10, 0.38);
        this.spawnSmoke(mp.x, mp.y, 18, 'cyan');
        this.spawnDust(mp.x, mp.y, 118, 'rgba(244, 201, 107, 0.95)');
      });
      at(0.7, () => {
        const masters = [
          { id: 'son_quan', name: 'Sơn Quân · Thiếu Lâm', sprite: 'son_quan', dx: 0, dy: -36 },
          { id: 'dao_tinh', name: 'Đạo Tĩnh · Võ Đang', sprite: 'dao_tinh', dx: -95, dy: -8 },
          { id: 'bach_son', name: 'Bạch Sơn · Cái Bang', sprite: 'bach_son', dx: 95, dy: -8 },
          { id: 'lien_su', name: 'Liên Sư · Nga Mi', sprite: 'lien_su', dx: -145, dy: 48 },
          { id: 'van_khach', name: 'Vân Khách · Đường Môn', sprite: 'van_khach', dx: 145, dy: 48 },
        ];
        masters.forEach((m, idx) => {
          const pos = findClearSpot(this.scene, mp.x + m.dx, mp.y + m.dy, 22);
          const a = makeEnemy(m.id, m.name, m.sprite, pos.x, pos.y, {
            z: 175 + idx * 14,
            facingX: m.dx >= 0 ? -1 : 1,
            scale: idx === 0 ? 1.16 : 1.04,
            alert: '!',
          });
          this.actors.push(a);
          this.addTween(a, { z: 0 }, 0.55 + idx * 0.06, 'out');
        });
        cs.caption = 'Ngũ Đại Chưởng Môn tề tựu đỉnh núi: Sơn Quân, Đạo Tĩnh, Bạch Sơn, Liên Sư, Vân Khách!';
      });
      at(1.65, () => {
        this.spawnDust(mp.x, mp.y, 108, 'rgba(255, 229, 156, 0.95)');
        this.triggerFlash('#ffe59c', 0.55);
        this.triggerShake(9, 0.3);
      });
      at(2.35, () => {
        const stepTo = findClearSpot(this.scene, player.x, player.y - 44, 22);
        this.addTween(player, { x: stepTo.x, y: stepTo.y }, 0.65, 'out');
        cs.caption = 'Trần Phong chắp tay hành lễ — bước vào trận luận võ đỉnh cao nhất giang hồ Đại Việt!';
      });
    } else if (key === 'auto_chapter_open') {
      // UNIVERSAL CHAPTER OPENER (Hồi 1 của mọi Chương 2–28)
      const meta = this.stageMeta || {};
      const mp = meta.mainPos || { x: player.x, y: player.y - 160 };
      cs.dur = 2.15;
      cs.camFocus = { x: mp.x, y: mp.y };
      const origY = player.y;
      player.y = Math.min(this.scene.bounds.maxY - 12, origY + 75);
      at(0.05, () => {
        cs.caption = `Chương ${meta.chapter || ''} · ${meta.title || this.scene.label}`;
        this.addTween(player, { y: origY }, 1.15, 'out');
      });
      at(0.95, () => {
        cs.camFocus = { x: player.x, y: player.y - 40 };
        this.spawnDust(player.x, origY, 56, 'rgba(244, 201, 107, 0.72)');
      });
    } else if (key === 'auto_story_climax') {
      // UNIVERSAL CLIMACTIC STORY BEAT (Hồi lựa chọn / Hồi kết chương)
      const meta = this.stageMeta || {};
      const mp = meta.mainPos || { x: player.x, y: player.y - 120 };
      cs.dur = 2.05;
      cs.camFocus = { x: (mp.x + player.x) * 0.5, y: (mp.y + player.y) * 0.5 };
      at(0.05, () => {
        cs.caption = `${meta.title || 'Khoảnh khắc định mệnh'} — bầu không khí bỗng lắng lại...`;
        this.spawnDust(mp.x, mp.y, 74, 'rgba(124, 232, 255, 0.78)');
        this.triggerFlash('#e0f4ff', 0.42);
      });
      at(0.95, () => {
        const primaryActor = this.actors.find((a) => a.id === meta.primary?.id);
        if (primaryActor) {
          primaryActor.alert = '!';
          this.spawnSmoke(primaryActor.x, primaryActor.y, 10, 'cyan');
        }
      });
    } else if (key === 'auto_boss_entry') {
      // UNIVERSAL BOSS ENTRY (Mọi hồi Boss các chương còn lại)
      const meta = this.stageMeta || {};
      const mp = meta.mainPos || { x: player.x, y: player.y - 150 };
      const bossName = meta.primary?.name || 'Thủ lĩnh địch';
      cs.dur = 2.45;
      cs.camFocus = { x: mp.x, y: mp.y };
      at(0.05, () => {
        cs.caption = `Sát khí bùng lên — ${bossName} dẫn thuộc hạ chặn đứng con đường phía trước!`;
        const enemies = this.actors.filter((a) => a.isEnemy);
        enemies.forEach((e, idx) => {
          e.alert = '!';
          e.z = 135 + idx * 15;
          e.alpha = 0;
          this.addTween(e, { z: 0, alpha: 1 }, 0.52, 'out');
        });
        this.spawnSmoke(mp.x, mp.y, 16, this.scene.id === 'region6' || this.scene.id === 'region7' ? 'crimson' : 'dark');
        this.triggerShake(11, 0.35);
      });
      at(0.65, () => {
        this.spawnDust(mp.x, mp.y, 84, 'rgba(255, 190, 95, 0.88)');
        this.triggerFlash('#ffcf70', 0.48);
      });
      at(1.35, () => {
        cs.caption = `${meta.title || bossName} — chuẩn bị đội hình nghênh chiến!`;
      });
    } else if (key === 'auto_battle_ambush') {
      // UNIVERSAL BATTLE AMBUSH (Mọi hồi Chiến đấu Ch.2–28)
      const meta = this.stageMeta || {};
      const mp = meta.mainPos || { x: player.x, y: player.y - 140 };
      const foeName = meta.primary?.name || 'Địch thủ';
      cs.dur = 1.75;
      cs.camFocus = { x: (mp.x + player.x) * 0.5, y: (mp.y + player.y) * 0.5 };
      at(0.05, () => {
        cs.caption = `${foeName} bất ngờ xuất hiện chặn lối — sẵn sàng giao chiến!`;
        const enemies = this.actors.filter((a) => a.isEnemy);
        enemies.forEach((e) => {
          e.alert = '!';
          const targetY = e.y;
          e.y = targetY - 46;
          this.addTween(e, { y: targetY }, 0.45, 'out');
        });
        this.spawnDust(mp.x, mp.y, 64);
        this.triggerShake(7, 0.22);
      });
    } else if (key === 'auto_duel_salute') {
      // MARTIAL ARTS DUEL / VÕ VIỆN SPARRING CHOREOGRAPHY
      const meta = this.stageMeta || {};
      const mp = meta.mainPos || { x: player.x, y: player.y - 140 };
      const foeName = meta.primary?.name || 'Đối thủ';
      cs.dur = 1.95;
      cs.camFocus = { x: (mp.x + player.x) * 0.5, y: (mp.y + player.y) * 0.5 };
      at(0.05, () => {
        cs.caption = `${foeName} bước ra giữa sân chắp tay thỉnh giáo — nội kình cuộn trào!`;
        const foe = this.actors.find((a) => a.isEnemy);
        if (foe) {
          foe.alert = '!';
          const dst = findClearSpot(this.scene, foe.x, foe.y + 34, 22);
          this.addTween(foe, { x: dst.x, y: dst.y }, 0.55, 'out');
        }
        this.spawnDust(mp.x, mp.y, 78, 'rgba(255, 224, 130, 0.88)');
        this.triggerFlash('#fff0b3', 0.38);
      });
      at(0.85, () => {
        this.spawnDust(player.x, player.y, 58, 'rgba(244, 201, 107, 0.78)');
      });
    } else if (key === 'auto_night_ambush') {
      // HẮC ẢNH / STEALTH NIGHT AMBUSH (Chapter 1 D01H14-grade smoke ambush!)
      const meta = this.stageMeta || {};
      const mp = meta.mainPos || { x: player.x, y: player.y - 130 };
      cs.dur = 2.05;
      cs.camFocus = { x: player.x, y: player.y - 45 };
      at(0.05, () => {
        cs.caption = 'Làn khói đen bất ngờ phủ xuống — sát thủ ẩn mình đồng loạt lộ diện!';
        this.triggerFlash('#1e293b', 0.45);
        this.triggerShake(9, 0.28);
        const enemies = this.actors.filter((a) => a.isEnemy);
        enemies.forEach((e, idx) => {
          e.alert = '!';
          e.alpha = 0.05;
          e.z = 95 + idx * 14;
          this.spawnSmoke(e.x, e.y, 14, 'dark');
          this.addTween(e, { alpha: 1, z: 0 }, 0.48, 'out');
        });
      });
      at(0.95, () => {
        this.spawnDust(mp.x, mp.y, 72, 'rgba(148, 163, 184, 0.78)');
      });
    } else if (key === 'auto_siege_clash') {
      // BORDER WAR / THIẾT KỴ / RED CANYON CLASH CHOREOGRAPHY
      const meta = this.stageMeta || {};
      const mp = meta.mainPos || { x: player.x, y: player.y - 140 };
      const foeName = meta.primary?.name || 'Quân địch';
      cs.dur = 2.05;
      cs.camFocus = { x: mp.x, y: mp.y };
      at(0.05, () => {
        cs.caption = `Tiếng tù và vang rền — ${foeName} thúc quân áp sát đội hình!`;
        this.triggerFlash('#ff9e66', 0.46);
        this.triggerShake(11, 0.34);
        const enemies = this.actors.filter((a) => a.isEnemy);
        enemies.forEach((e) => {
          e.alert = '!';
          const origY = e.y;
          e.y = Math.max(this.scene.bounds.minY + 14, origY - 62);
          this.addTween(e, { y: origY }, 0.52, 'out');
        });
        this.spawnSmoke(mp.x, mp.y, 14, 'crimson');
      });
      at(0.9, () => {
        this.spawnDust(mp.x, mp.y, 88, 'rgba(251, 146, 60, 0.85)');
      });
    } else if (key === 'auto_stealth_clue') {
      // INVESTIGATION / ESPIONAGE STORY DISCOVERY CHOREOGRAPHY
      const meta = this.stageMeta || {};
      const mp = meta.mainPos || { x: player.x, y: player.y - 130 };
      cs.dur = 1.85;
      cs.camFocus = { x: mp.x, y: mp.y };
      at(0.08, () => {
        cs.caption = `${meta.title || 'Dấu vết khả nghi'} — có ánh mắt đang dõi theo từ trong bóng tối...`;
        this.spawnDust(mp.x, mp.y, 64, 'rgba(124, 232, 255, 0.75)');
      });
      at(0.95, () => {
        cs.camFocus = { x: player.x, y: player.y - 30 };
      });
    } else if (key === 'post_climax_victory') {
      // POST-BATTLE FOR SIGNATURE BOSSES (Ch.6, 10, 15, 20, 23)
      cs.dur = 2.05;
      at(0.05, () => {
        cs.caption = 'Chủ tướng địch thất thế lùi bước — toàn quân địch vỡ trận tháo chạy trong làn khói!';
        this.triggerFlash('#ffe59c', 0.65);
        this.triggerShake(10, 0.35);
        const enemies = this.actors.filter((a) => a.isEnemy);
        for (const e of enemies) {
          this.spawnSmoke(e.x, e.y, 16, this.scene.id === 'region6' || this.scene.id === 'region7' ? 'crimson' : 'dark');
          this.addTween(e, { y: e.y - 75, z: 150, alpha: 0 }, 0.95, 'in');
        }
      });
      at(1.15, () => {
        this.actors = this.actors.filter((a) => !a.isEnemy);
        this.spawnDust(player.x, player.y, 92, 'rgba(244, 201, 107, 0.92)');
      });
    } else if (key === 'post_ch28_legends') {
      // POST-BATTLE FOR CH.28 FIVE LEGENDS SUMMIT
      cs.dur = 2.15;
      at(0.05, () => {
        cs.caption = 'Ngũ Đại Chưởng Môn đồng loạt thu chiêu chắp tay tán thưởng — danh chấn giang hồ Đại Việt!';
        this.triggerFlash('#fff1b8', 0.72);
        this.spawnDust(player.x, player.y, 115, 'rgba(255, 229, 156, 0.95)');
        const enemies = this.actors.filter((a) => a.isEnemy);
        for (const e of enemies) {
          e.alert = '';
          this.spawnDust(e.x, e.y, 56, 'rgba(124, 232, 255, 0.8)');
        }
      });
    } else {
      runAssistantCutscene(this, key, cs, at, player, _audio);
    }
  }

  playPostBattle(epId, player, audio, onDone) {
    if (epId === 'D01H14') {
      this.startCutscene('post_hac_anh_retreat', player, audio, onDone);
    } else if (epId === 'D28H08') {
      this.startCutscene('post_ch28_legends', player, audio, onDone);
    } else if (SIGNATURE_BOSS_CUTSCENES[epId]) {
      this.startCutscene('post_climax_victory', player, audio, onDone);
    } else if (epId === 'D01H06' || epId === 'D01H10' || epId === 'D01H19' || this.actors.some((a) => a.isEnemy)) {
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
      if (p.propKind === 'blood_seal') {
        ctx.fillStyle = `rgba(185, 28, 28, ${0.32 + pulse * 0.25})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, 20 + pulse * 5, 10 + pulse * 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(248, 113, 113, ${0.65 + pulse * 0.35})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 26 + pulse * 7, 12 + pulse * 3.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.propKind === 'ritual') {
        ctx.fillStyle = `rgba(168, 85, 247, ${0.22 + pulse * 0.22})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, 26 + pulse * 7, 12 + pulse * 3.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(216, 180, 254, ${0.6 + pulse * 0.35})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 32 + pulse * 8, 15 + pulse * 4, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.propKind === 'cage') {
        ctx.strokeStyle = `rgba(251, 191, 36, ${0.6 + pulse * 0.35})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 24 + pulse * 5, 11 + pulse * 2.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.propKind === 'council') {
        ctx.fillStyle = `rgba(244, 201, 107, ${0.14 + pulse * 0.14})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, 24, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(244, 201, 107, ${0.5 + pulse * 0.35})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 28 + pulse * 6, 13 + pulse * 3, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.propKind === 'fire') {
        ctx.fillStyle = `rgba(249, 115, 22, ${0.28 + pulse * 0.28})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, 22 + pulse * 6, 11 + pulse * 3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(251, 191, 36, ${0.55 + pulse * 0.4})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 28 + pulse * 7, 13 + pulse * 3.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.target) {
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
      ctx.fillStyle = p.tint === 'crimson' ? '#c81e3a' : p.tint === 'cyan' ? '#7ce8ff' : p.tint === 'light' ? '#d6ccb8' : '#1c202c';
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
    const fires = getSceneAtmosphere(this.scene?.id)?.fires || [];
    const cb = this.scene?.camBounds || { minX: 0, maxX: worldW, minY: 0, maxY: worldH };
    const drawFireLights = (coreAlpha, radiusMul) => {
      for (let i = 0; i < fires.length; i++) {
        const f = fires[i];
        if (f.x < cb.minX - 180 || f.x > cb.maxX + 180 || f.y < cb.minY - 180 || f.y > cb.maxY + 180) continue;
        const r = Math.max(115, (f.scale || 1) * radiusMul);
        const g = ctx.createRadialGradient(f.x, f.y - 6, 12, f.x, f.y - 6, r);
        g.addColorStop(0, `rgba(255, 194, 102, ${coreAlpha})`);
        g.addColorStop(0.52, `rgba(245, 130, 48, ${(coreAlpha * 0.42).toFixed(3)})`);
        g.addColorStop(1, 'rgba(255, 190, 95, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(f.x, f.y - 6, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    if (this.lighting === 'night') {
      ctx.save();
      ctx.fillStyle = 'rgba(10, 18, 42, 0.42)';
      ctx.fillRect(0, 0, worldW, worldH);
      drawFireLights(0.28, 205);
      ctx.restore();
    } else if (this.lighting === 'storm') {
      ctx.save();
      ctx.fillStyle = 'rgba(12, 20, 44, 0.27)';
      ctx.fillRect(0, 0, worldW, worldH);
      drawFireLights(0.20, 170);
      ctx.restore();
    } else if (this.lighting === 'dusk') {
      ctx.save();
      ctx.fillStyle = 'rgba(56, 26, 16, 0.22)';
      ctx.fillRect(0, 0, worldW, worldH);
      drawFireLights(0.22, 180);
      ctx.restore();
    } else if (this.scene?.id === 'region7_dawn') {
      ctx.save();
      const dawnG = ctx.createLinearGradient(0, 0, 0, worldH * 0.55);
      dawnG.addColorStop(0, 'rgba(254, 240, 138, 0.14)');
      dawnG.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = dawnG;
      ctx.fillRect(0, 0, worldW, worldH * 0.55);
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
