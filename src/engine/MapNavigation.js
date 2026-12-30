/**
 * DAIVIETGAME v2.20.0 — MapNavigation
 * Image-verified walkable terrain polygons, blocked obstacle polygons,
 * foot-radius collision, 24px Grid A* pathfinding with line-of-sight smoothing,
 * and seamless local sub-area portals for all 12 local scenes.
 */

// Shared walkable & blocked geometry for map_ch1.webp (1920x1080)
// Covers: Quán Rồng Lửa (inn), Sân Hội Tây Bắc (arena), Rừng Trúc (bamboo), Lối Núi Phía Đông (east_pass), free_roam
const CH1_WALKABLE_POLYS = [
  // Quán Rồng Lửa expanded stone terrace & wide front dirt courtyard (v2.42.0)
  [[150, 440], [395, 400], [535, 345], [695, 385], [685, 485], [585, 555], [535, 625], [535, 865], [205, 865], [125, 755], [45, 675], [45, 565], [145, 515]],
  // Stepping stones crossing the slim front brook
  [[305, 835], [455, 835], [455, 1045], [305, 1045]],
  // South dirt road east of the brook connecting to Sân Hội
  [[770, 845], [1460, 865], [1460, 990], [770, 965]],
  // Wooden arch bridge connecting Quán Rồng Lửa (inn) <-> Sân Hội (arena)
  [[575, 465], [705, 465], [855, 530], [885, 585], [845, 640], [745, 635], [645, 570], [575, 545]],
  // Outer dirt ring surrounding Sân Hội Tây Bắc (west, north, east, south roads)
  [[835, 555], [975, 420], [1165, 345], [1515, 345], [1695, 435], [1765, 565], [1755, 685], [1595, 825], [1345, 880], [1055, 855], [875, 735]],
  // Inner octagonal sand arena floor (Sân Hội Tây Bắc)
  [[1065, 465], [1235, 410], [1445, 410], [1600, 475], [1620, 615], [1475, 720], [1200, 720], [1055, 615]],
  // 3 exact entrance staircases into the octagonal arena
  [[995, 550], [1090, 550], [1090, 640], [995, 640]],   // West stairs
  [[1255, 700], [1405, 700], [1405, 800], [1255, 800]], // South stairs
  [[1585, 550], [1685, 550], [1685, 640], [1585, 640]], // East stairs
  // North dirt trail to Rừng Trúc Sau Miếu (bamboo)
  [[1090, 355], [1230, 270], [1430, 260], [1515, 195], [1490, 85], [1595, 85], [1625, 220], [1525, 330], [1375, 365], [1145, 395]],
  // Northeast bamboo clearing & upper steps
  [[1545, 305], [1810, 305], [1825, 455], [1645, 455]],
  // East mountain pass exit road (Lối Núi Phía Đông)
  [[1645, 535], [1910, 535], [1910, 675], [1645, 675]],
];

const CH1_BLOCKED_POLYS = [
  // Quán Rồng Lửa roof & building wall
  [[20, 0], [670, 0], [670, 365], [20, 365]],
  // Courtyard firepit (v2.42.0)
  [[330, 495], [415, 495], [415, 555], [330, 555]],
  // Courtyard wooden dining table
  [[535, 325], [652, 325], [652, 398], [535, 398]],
  // Upper river/stream north of the wooden bridge
  [[650, 0], [875, 0], [875, 480], [725, 480], [685, 425]],
  // Narrow lower stream south of the wooden bridge (v2.42.0)
  [[585, 580], [715, 595], [765, 650], [755, 825], [680, 915], [585, 925], [585, 845], [625, 765], [555, 645]],
  // Narrow front brook west & east of stepping stones (leaving x=315..445 walkable)
  [[0, 915], [315, 915], [315, 995], [0, 995]],
  [[445, 915], [685, 915], [785, 1005], [785, 1080], [645, 1080], [445, 995]],
  // Octagonal arena wooden fence segments (leaving the 3 exact staircases open!)
  [[1005, 445], [1235, 375], [1245, 415], [1055, 485], [1045, 548], [1005, 548]], // NW fence
  [[1245, 368], [1445, 368], [1445, 412], [1245, 412]],                           // N fence
  [[1445, 375], [1645, 455], [1665, 548], [1615, 548], [1595, 480], [1435, 412]], // NE fence
  [[1005, 642], [1055, 642], [1195, 720], [1252, 720], [1252, 768], [1155, 762], [1005, 680]], // SW fence
  [[1408, 720], [1485, 720], [1615, 642], [1665, 642], [1655, 685], [1515, 765], [1408, 768]], // SE fence
  // Arena interior Big Drum & weapon rack
  [[1268, 368], [1385, 368], [1385, 462], [1268, 462]],
  [[1118, 418], [1192, 418], [1192, 488], [1118, 488]],
];

export const MAP_NAV_DATA = {
  inn: {
    walkablePolys: CH1_WALKABLE_POLYS,
    blockedPolys: CH1_BLOCKED_POLYS,
    portals: [
      { id: 'pt_inn_arena', label: 'Sang Sân Hội', x: 785, y: 580, r: 44, toScene: 'arena', spawnX: 980, spawnY: 595, color: '#f59e0b' },
      { id: 'pt_inn_forge', label: 'Vào Lò Rèn Thợ Bảy', x: 168, y: 615, r: 42, toScene: 'forge', spawnX: 425, spawnY: 1185, color: '#fb923c' },
    ],
  },
  arena: {
    walkablePolys: CH1_WALKABLE_POLYS,
    blockedPolys: CH1_BLOCKED_POLYS,
    portals: [
      { id: 'pt_arena_inn', label: 'Về Quán Rồng Lửa', x: 965, y: 595, r: 42, toScene: 'inn', spawnX: 690, spawnY: 530, color: '#f59e0b' },
      { id: 'pt_arena_bamboo', label: 'Lên Rừng Trúc', x: 1545, y: 388, r: 44, toScene: 'bamboo', spawnX: 1485, spawnY: 315, color: '#34d399' },
      { id: 'pt_arena_east', label: 'Ra Lối Núi Đông', x: 1665, y: 595, r: 44, toScene: 'east_pass', spawnX: 1690, spawnY: 595, color: '#38bdf8' },
    ],
  },
  bamboo: {
    walkablePolys: CH1_WALKABLE_POLYS,
    blockedPolys: CH1_BLOCKED_POLYS,
    portals: [
      { id: 'pt_bamboo_arena', label: 'Xuống Sân Hội', x: 1490, y: 375, r: 44, toScene: 'arena', spawnX: 1470, spawnY: 445, color: '#f59e0b' },
      { id: 'pt_bamboo_east', label: 'Sang Lối Núi Đông', x: 1735, y: 390, r: 44, toScene: 'east_pass', spawnX: 1705, spawnY: 445, color: '#38bdf8' },
    ],
  },
  east_pass: {
    walkablePolys: CH1_WALKABLE_POLYS,
    blockedPolys: CH1_BLOCKED_POLYS,
    portals: [
      { id: 'pt_east_arena', label: 'Về Sân Hội', x: 1625, y: 595, r: 42, toScene: 'arena', spawnX: 1565, spawnY: 595, color: '#f59e0b' },
      { id: 'pt_east_bamboo', label: 'Lên Rừng Trúc', x: 1705, y: 360, r: 44, toScene: 'bamboo', spawnX: 1590, spawnY: 325, color: '#34d399' },
      { id: 'pt_east_r2', label: 'Tới Ngũ Đại Võ Viện', x: 1835, y: 600, r: 44, toScene: 'region2', spawnX: 385, spawnY: 1205, reqRegion: 'region2', color: '#a78bfa' },
    ],
  },
  free_roam: {
    walkablePolys: CH1_WALKABLE_POLYS,
    blockedPolys: CH1_BLOCKED_POLYS,
    portals: [
      { id: 'pt_fr_forge', label: 'Vào Lò Rèn Thợ Bảy', x: 168, y: 615, r: 42, toScene: 'forge', spawnX: 425, spawnY: 1185, color: '#fb923c' },
      { id: 'pt_fr_r2', label: 'Tới Ngũ Đại Võ Viện', x: 1835, y: 600, r: 44, toScene: 'region2', spawnX: 385, spawnY: 1205, reqRegion: 'region2', color: '#a78bfa' },
    ],
  },

  // map_ch1_filmset.webp (756x1344)
  filmset: {
    walkablePolys: [
      // Main dirt plateau/stage
      [[165, 555], [415, 430], [560, 465], [630, 585], [635, 765], [535, 910], [365, 975], [190, 935], [130, 775]],
      // Upper winding trail to rift
      [[445, 450], [535, 380], [465, 305], [355, 285], [450, 235], [520, 245], [550, 355], [585, 440]],
      // Bottom-left exit stairs
      [[115, 925], [215, 970], [130, 1120], [180, 1265], [85, 1275], [45, 1110]],
    ],
    blockedPolys: [
      // Director desk
      [[215, 795], [335, 795], [335, 885], [215, 885]],
      // Camera dolly
      [[495, 700], [565, 700], [565, 780], [495, 780]],
      // Crane rig
      [[475, 835], [605, 835], [605, 930], [475, 930]],
    ],
    portals: [],
  },

  // map_ch1_forge.webp (756x1344)
  forge: {
    walkablePolys: [
      // Upper stone forge platform
      [[135, 380], [565, 325], [625, 405], [325, 540], [115, 445]],
      // Central stone stairs
      [[345, 480], [485, 450], [520, 550], [380, 595]],
      // Wide central stone/dirt courtyard & south lantern gate exit
      [[135, 620], [605, 560], [635, 775], [575, 925], [450, 1035], [515, 1215], [505, 1340], [325, 1340], [355, 1150], [275, 990], [135, 880], [110, 720]],
    ],
    blockedPolys: [
      // Forge furnace
      [[385, 250], [515, 250], [515, 365], [385, 365]],
      // Central anvil
      [[340, 360], [435, 360], [435, 445], [340, 445]],
      // Well on east side
      [[605, 745], [710, 745], [710, 880], [605, 880]],
    ],
    portals: [
      { id: 'pt_forge_inn', label: 'Về Quán Rồng Lửa', x: 425, y: 1260, r: 48, toScene: 'inn', spawnX: 255, spawnY: 560, color: '#f59e0b' },
    ],
  },

  // map_r2_academy.webp (756x1344)
  region2: {
    walkablePolys: [
      // Main academy stone courtyard
      [[105, 550], [375, 395], [535, 455], [685, 625], [585, 845], [315, 945], [155, 845]],
      // Hall front steps
      [[280, 330], [395, 330], [395, 420], [280, 420]],
      // East stone arch bridge over stream
      [[470, 375], [610, 320], [725, 320], [725, 380], [620, 390], [515, 440]],
      // South Gate archway passage
      [[370, 890], [470, 905], [485, 1065], [370, 1080]],
      // South cobbled road outside gate
      [[275, 1075], [495, 1065], [450, 1340], [265, 1340]],
    ],
    blockedPolys: [
      // Main red-roof hall
      [[20, 40], [475, 40], [475, 340], [20, 340]],
      // Big left tree
      [[0, 440], [185, 440], [185, 680], [0, 680]],
      // Left pavilion
      [[0, 705], [170, 705], [170, 900], [0, 900]],
      // Right pavilion
      [[595, 465], [756, 465], [756, 620], [595, 620]],
    ],
    portals: [
      { id: 'pt_r2_hall', label: 'Vào Điện Nghị Sự Ngũ Viện', x: 338, y: 365, r: 44, toScene: 'region2_hall', spawnX: 378, spawnY: 1120, color: '#34d399' },
      { id: 'pt_r2_mountain', label: 'Ra Đường Núi Tây Bắc', x: 185, y: 815, r: 44, toScene: 'region2_mountain', spawnX: 378, spawnY: 1120, color: '#38bdf8' },
      { id: 'pt_r2_east', label: 'Về Lối Núi Tây Bắc', x: 375, y: 1255, r: 48, toScene: 'east_pass', spawnX: 1785, spawnY: 600, color: '#f59e0b' },
      { id: 'pt_r2_r3', label: 'Sang Kinh Thành Thăng Long', x: 675, y: 350, r: 44, toScene: 'region3', spawnX: 165, spawnY: 965, reqRegion: 'region3', color: '#fbbf24' },
    ],
  },

  // map_r2_hall.webp (756x1344) — Điện Nghị Sự & Tàng Kinh Các Ngũ Viện
  region2_hall: {
    walkablePolys: [
      [[105, 340], [650, 340], [665, 1185], [90, 1185]],
    ],
    blockedPolys: [
      [[0, 0], [756, 315], [0, 315]],
      [[0, 0], [756, 0], [756, 315], [0, 315]],
    ],
    portals: [
      { id: 'pt_r2hall_r2', label: 'Ra Sân Ngũ Đại Võ Viện', x: 378, y: 1150, r: 50, toScene: 'region2', spawnX: 340, spawnY: 445, color: '#34d399' },
    ],
  },

  // map_r2_mountain.webp (756x1344) — Đường Núi Tây Bắc & Bến Đò Xuống Kinh
  region2_mountain: {
    walkablePolys: [
      [[110, 290], [645, 290], [645, 1210], [110, 1210]],
    ],
    blockedPolys: [
      [[0, 0], [756, 0], [756, 265], [0, 265]],
    ],
    portals: [
      { id: 'pt_r2mtn_r2', label: 'Về Sân Ngũ Đại Võ Viện', x: 378, y: 1160, r: 50, toScene: 'region2', spawnX: 255, spawnY: 795, color: '#34d399' },
      { id: 'pt_r2mtn_r3', label: 'Xuống Kinh Thành Thăng Long', x: 378, y: 340, r: 48, toScene: 'region3', spawnX: 165, spawnY: 965, reqRegion: 'region3', color: '#fbbf24' },
    ],
  },

  // map_r3_thanglong.webp (756x1344)
  region3: {
    walkablePolys: [
      // Upper-right cobbled street to central market square
      [[545, 145], [745, 145], [745, 275], [535, 455], [420, 395]],
      // Central market square & well plaza
      [[240, 365], [535, 365], [665, 575], [665, 765], [355, 785], [240, 595]],
      // Lower embankment street
      [[10, 915], [365, 710], [745, 570], [745, 745], [355, 955], [10, 1085]],
      // Left & right stone stairs down to wooden pier
      [[95, 1015], [210, 1015], [210, 1130], [95, 1130]],
      [[380, 865], [500, 865], [500, 965], [380, 965]],
      // Main wooden pier deck & lower branch pier
      [[45, 1120], [445, 930], [620, 910], [620, 985], [145, 1205], [45, 1175]],
      [[210, 1115], [435, 1215], [395, 1265], [175, 1165]],
    ],
    blockedPolys: [
      // Central stone well
      [[495, 645], [565, 645], [565, 705], [495, 705]],
      // Upper-left building roof
      [[0, 0], [320, 0], [320, 355], [0, 355]],
      // Mid-right market roof
      [[480, 355], [756, 355], [756, 555], [480, 555]],
      // Mid-left shop roof
      [[0, 565], [275, 565], [275, 760], [0, 760]],
    ],
    portals: [
      { id: 'pt_r3_vault', label: 'Vào Mật Các Kho Đông', x: 365, y: 405, r: 44, toScene: 'region3_vault', spawnX: 378, spawnY: 1090, color: '#f87171' },
      { id: 'pt_r3_dock', label: 'Ra Bến Sông Chương Dương', x: 265, y: 1135, r: 46, toScene: 'region3_dock', spawnX: 378, spawnY: 1090, color: '#38bdf8' },
      { id: 'pt_r3_r2', label: 'Về Ngũ Đại Võ Viện', x: 90, y: 1005, r: 46, toScene: 'region2', spawnX: 605, spawnY: 365, reqRegion: 'region2', color: '#34d399' },
      { id: 'pt_r3_r4', label: 'Lên Ải Sông Hồng', x: 665, y: 215, r: 46, toScene: 'region4', spawnX: 145, spawnY: 1225, reqRegion: 'region4', color: '#38bdf8' },
    ],
  },

  // map_r3_vault.webp (756x1344) — Mật Các Kho Đông & Phủ Kiểm Sát Thăng Long (v2.51.0 exact floor, no roof/bookshelf spawns)
  region3_vault: {
    walkablePolys: [
      // Upper interior wooden hall floor (strictly below roof beams & clear of left/right bookshelves)
      [[225, 570], [455, 535], [515, 625], [310, 720], [215, 665]],
      // Lower interior wooden hall floor (clear of center & right bookshelves)
      [[385, 665], [545, 650], [600, 795], [465, 885], [385, 815]],
      // Open stone courtyard plaza in front of the vault steps
      [[60, 885], [205, 785], [385, 885], [575, 1025], [455, 1175], [310, 1235], [65, 1075]],
    ],
    blockedPolys: [
      // Upper roof, beams, and outer garden wall
      [[0, 0], [756, 0], [756, 530], [0, 530]],
      // Left-wall bookshelves
      [[0, 530], [210, 530], [210, 760], [0, 760]],
      // Right-wall bookshelves
      [[545, 530], [756, 530], [756, 710], [545, 710]],
      // Center-divider bookshelves
      [[305, 715], [415, 715], [415, 845], [305, 845]],
      // Bottom-right roof corner
      [[480, 1110], [756, 1110], [756, 1344], [480, 1344]],
    ],
    portals: [
      { id: 'pt_r3vault_r3', label: 'Ra Phố Kinh Thành Thăng Long', x: 350, y: 1125, r: 50, toScene: 'region3', spawnX: 375, spawnY: 495, color: '#fbbf24' },
      { id: 'pt_r3vault_dock', label: 'Lối Tắt Ra Bến Chương Dương', x: 525, y: 805, r: 44, toScene: 'region3_dock', spawnX: 378, spawnY: 1060, color: '#38bdf8' },
      { id: 'pt_r3vault_prison', label: 'Xuống Phòng Giam Đại Lao', x: 195, y: 815, r: 44, toScene: 'region3_prison', spawnX: 350, spawnY: 1005, color: '#f97316' },
    ],
  },

  // map_r3_dock.webp (756x1344) — Bến Sông Chương Dương & Phố Cổ
  region3_dock: {
    walkablePolys: [
      [[100, 320], [655, 320], [655, 1190], [100, 1190]],
    ],
    blockedPolys: [
      [[0, 0], [756, 0], [756, 290], [0, 290]],
    ],
    portals: [
      { id: 'pt_r3dock_r3', label: 'Về Trung Tâm Thăng Long', x: 378, y: 1150, r: 50, toScene: 'region3', spawnX: 315, spawnY: 1060, color: '#fbbf24' },
      { id: 'pt_r3dock_vault', label: 'Vào Mật Các Kho Đông', x: 155, y: 745, r: 44, toScene: 'region3_vault', spawnX: 378, spawnY: 1060, color: '#f87171' },
    ],
  },

  // map_r3_prison.webp (756x1344) — Phòng Giam · Đại Lao Kinh Thành (3/4 isometric cutaway, v2.45.0)
  region3_prison: {
    walkablePolys: [
      // Central stone courtyard in front of upper-left jail cells
      [[165, 625], [375, 495], [475, 580], [545, 635], [420, 725], [475, 835], [395, 885], [275, 765], [160, 695]],
      // Upper-right warden desk platform & stone steps
      [[395, 520], [510, 445], [645, 550], [520, 640], [415, 575]],
      // Left stone stairs down to lower courtyard
      [[140, 700], [260, 755], [220, 865], [105, 800]],
      // Right stone stairs down to lower courtyard
      [[345, 825], [460, 880], [410, 975], [295, 915]],
      // Lower stone courtyard inside the iron-studded prison gate
      [[65, 790], [225, 870], [420, 955], [575, 1065], [465, 1170], [315, 1075], [175, 985], [40, 880]],
    ],
    blockedPolys: [
      // Upper roof eaves & outer courtyard wall
      [[0, 0], [756, 0], [756, 430], [0, 430]],
      // Warden's wooden desk
      [[485, 495], [595, 530], [575, 585], [465, 545]],
      // Lower-right jail cell block
      [[430, 695], [625, 570], [745, 665], [585, 910], [435, 800]],
    ],
    portals: [
      { id: 'pt_r3prison_r3', label: 'Ra Phố Kinh Thành Thăng Long', x: 335, y: 1035, r: 46, toScene: 'region3', spawnX: 375, spawnY: 495, color: '#fbbf24' },
      { id: 'pt_r3prison_vault', label: 'Lên Mật Các Kho Đông', x: 425, y: 515, r: 44, toScene: 'region3_vault', spawnX: 235, spawnY: 855, color: '#f87171' },
    ],
  },

  // map_r4_riverpass.webp (756x1344)
  region4: {
    walkablePolys: [
      // Main winding cobbled mountain & riverside road
      [[285, 10], [385, 10], [365, 120], [410, 195], [515, 285], [565, 375], [570, 485], [525, 565], [455, 635], [405, 720], [455, 830], [495, 880], [445, 945], [370, 1045], [255, 1165], [160, 1335], [45, 1335], [125, 1185], [225, 1035], [305, 915], [295, 775], [305, 675], [385, 585], [450, 490], [485, 390], [415, 295], [315, 215], [295, 120]],
      // Fortified warehouse courtyard (entered only via Wooden Gate)
      [[155, 445], [335, 345], [410, 395], [395, 470], [235, 560], [150, 515]],
      // Wooden Gate archway connecting courtyard to main road
      [[300, 505], [385, 465], [425, 545], [345, 595]],
      // Riverside stone pier & steps
      [[465, 830], [615, 825], [625, 915], [525, 925], [465, 895]],
      [[540, 905], [595, 905], [550, 1025], [510, 1010]],
    ],
    blockedPolys: [
      // Warehouse buildings
      [[0, 160], [335, 160], [335, 425], [0, 425]],
      // Roadside crate stacks
      [[425, 685], [505, 685], [505, 775], [425, 775]],
      [[388, 912], [492, 912], [492, 982], [388, 982]],
      [[170, 845], [285, 845], [285, 945], [170, 945]],
    ],
    portals: [
      { id: 'pt_r4_haivan', label: 'Lên Đỉnh Hải Vân & Đền Cổ Trận', x: 525, y: 390, r: 44, toScene: 'region4_haivan', spawnX: 378, spawnY: 1120, color: '#c084fc' },
      { id: 'pt_r4_bacgiang', label: 'Sang Bến Đò Bắc Giang', x: 545, y: 875, r: 44, toScene: 'region4_bacgiang', spawnX: 378, spawnY: 1120, color: '#38bdf8' },
      { id: 'pt_r4_r3', label: 'Về Kinh Thành Thăng Long', x: 115, y: 1275, r: 48, toScene: 'region3', spawnX: 610, spawnY: 265, reqRegion: 'region3', color: '#fbbf24' },
      { id: 'pt_r4_r5', label: 'Lên Doanh Trại Biên Ải', x: 335, y: 65, r: 48, toScene: 'region5', spawnX: 225, spawnY: 1215, reqRegion: 'region5', color: '#fb923c' },
    ],
  },

  // map_r4_haivan.webp (756x1344) — Đỉnh Hải Vân & Đền Cổ Trận
  region4_haivan: {
    walkablePolys: [
      [[105, 320], [650, 320], [650, 1190], [105, 1190]],
    ],
    blockedPolys: [
      [[0, 0], [756, 0], [756, 285], [0, 285]],
    ],
    portals: [
      { id: 'pt_r4hv_r4', label: 'Xuống Bến Sông Hồng', x: 378, y: 1150, r: 50, toScene: 'region4', spawnX: 515, spawnY: 455, color: '#38bdf8' },
      { id: 'pt_r4hv_bg', label: 'Đường Tắt Sang Bến Đò Bắc Giang', x: 605, y: 745, r: 44, toScene: 'region4_bacgiang', spawnX: 378, spawnY: 1080, color: '#34d399' },
    ],
  },

  // map_r4_bacgiang.webp (756x1344) — Bến Đò Bắc Giang & Cổ Thành Ngoại Vi
  region4_bacgiang: {
    walkablePolys: [
      [[105, 290], [645, 290], [645, 1195], [105, 1195]],
    ],
    blockedPolys: [
      [[0, 0], [756, 0], [756, 255], [0, 255]],
    ],
    portals: [
      { id: 'pt_r4bg_r4', label: 'Về Bến Thủy Trại Sông Hồng', x: 378, y: 1155, r: 50, toScene: 'region4', spawnX: 475, spawnY: 855, color: '#38bdf8' },
      { id: 'pt_r4bg_hv', label: 'Lên Đỉnh Hải Vân', x: 155, y: 745, r: 44, toScene: 'region4_haivan', spawnX: 378, spawnY: 1080, color: '#c084fc' },
    ],
  },

  // map_r5_bordercamp.webp (756x1344)
  region5: {
    walkablePolys: [
      // Fortress gate arch + main camp dirt roads & central training yard
      [[375, 295], [470, 295], [475, 405], [575, 435], [715, 505], [685, 610], [505, 585], [425, 650], [345, 745], [385, 815], [635, 775], [710, 835], [685, 935], [565, 985], [615, 1035], [550, 1080], [345, 1090], [300, 1195], [245, 1335], [120, 1335], [210, 1185], [260, 1085], [165, 975], [225, 845], [275, 770], [165, 690], [275, 615], [315, 525], [275, 425], [365, 390]],
    ],
    blockedPolys: [
      // Left forge building
      [[0, 410], [215, 410], [215, 620], [0, 620]],
      // Big command tent
      [[385, 625], [635, 625], [635, 785], [385, 785]],
      // Middle tent
      [[295, 855], [535, 855], [535, 995], [295, 995]],
      // Campfire cauldrons
      [[125, 895], [195, 895], [195, 965], [125, 965]],
      [[575, 865], [645, 865], [645, 930], [575, 930]],
    ],
    portals: [
      { id: 'pt_r5_refuge', label: 'Sang Trại Tị Nạn Hậu Tuyến', x: 255, y: 955, r: 44, toScene: 'region5_refuge', spawnX: 378, spawnY: 1120, color: '#34d399' },
      { id: 'pt_r5_supply', label: 'Ra Rừng Đá Lạng Sơn & Tuyến Tiếp Tế', x: 645, y: 545, r: 44, toScene: 'region5_supply', spawnX: 378, spawnY: 1120, color: '#fbbf24' },
      { id: 'pt_r5_r4', label: 'Về Ải Sông Hồng', x: 195, y: 1275, r: 48, toScene: 'region4', spawnX: 335, spawnY: 135, reqRegion: 'region4', color: '#38bdf8' },
      { id: 'pt_r5_r6', label: 'Vào Hẻm Núi Đỏ', x: 422, y: 335, r: 44, toScene: 'region6', spawnX: 375, spawnY: 1245, reqRegion: 'region6', color: '#f87171' },
    ],
  },

  // map_r5_refuge.webp (756x1344) — Cửa Ải Hậu Tuyến & Trại Tị Nạn
  region5_refuge: {
    walkablePolys: [
      [[105, 310], [650, 310], [650, 1190], [105, 1190]],
    ],
    blockedPolys: [
      [[0, 0], [756, 0], [756, 275], [0, 275]],
    ],
    portals: [
      { id: 'pt_r5ref_r5', label: 'Về Căn Cứ Thiết Giáp Quân', x: 378, y: 1150, r: 50, toScene: 'region5', spawnX: 255, spawnY: 995, color: '#fb923c' },
      { id: 'pt_r5ref_sup', label: 'Sang Tuyến Tiếp Tế Lạng Sơn', x: 605, y: 745, r: 44, toScene: 'region5_supply', spawnX: 378, spawnY: 1080, color: '#fbbf24' },
    ],
  },

  // map_r5_supply.webp (756x1344) — Rừng Đá Lạng Sơn & Tuyến Tiếp Tế
  region5_supply: {
    walkablePolys: [
      [[110, 280], [645, 280], [645, 1195], [110, 1195]],
    ],
    blockedPolys: [
      [[0, 0], [756, 0], [756, 245], [0, 245]],
    ],
    portals: [
      { id: 'pt_r5sup_r5', label: 'Về Căn Cứ Thiết Giáp Quân', x: 378, y: 1155, r: 50, toScene: 'region5', spawnX: 565, spawnY: 565, color: '#fb923c' },
      { id: 'pt_r5sup_ref', label: 'Về Trại Tị Nạn Hậu Tuyến', x: 155, y: 745, r: 44, toScene: 'region5_refuge', spawnX: 378, spawnY: 1080, color: '#34d399' },
    ],
  },

  // map_r6_redcanyon.webp (756x1344)
  region6: {
    walkablePolys: [
      // Canyon floor trail from north stone gate arch to south exit
      [[325, 285], [425, 285], [440, 385], [535, 435], [565, 575], [535, 685], [410, 745], [495, 845], [585, 935], [565, 1075], [455, 1185], [485, 1335], [265, 1335], [295, 1195], [185, 1065], [215, 875], [265, 715], [175, 625], [215, 475], [300, 385]],
    ],
    blockedPolys: [
      // Wooden cheval-de-frise spike barricades & palisade fences
      [[195, 485], [350, 535], [335, 580], [180, 530]],
      [[445, 495], [525, 495], [525, 560], [445, 560]],
      [[375, 705], [575, 650], [585, 725], [395, 785]],
      [[175, 895], [375, 930], [365, 1010], [175, 970]],
      [[425, 1115], [585, 1075], [595, 1150], [435, 1190]],
      [[145, 1155], [305, 1215], [285, 1265], [135, 1210]],
    ],
    portals: [
      { id: 'pt_r6_cmd', label: 'Vào Đại Doanh & Lều Chỉ Huy Chi Lăng', x: 265, y: 1045, r: 44, toScene: 'region6_command', spawnX: 378, spawnY: 1120, color: '#fbbf24' },
      { id: 'pt_r6_r5', label: 'Về Doanh Trại Biên Ải', x: 375, y: 1285, r: 48, toScene: 'region5', spawnX: 422, spawnY: 415, reqRegion: 'region5', color: '#fb923c' },
      { id: 'pt_r6_r7', label: 'Lên Đàn Huyết Nguyệt', x: 375, y: 320, r: 44, toScene: 'region7', spawnX: 300, spawnY: 1245, reqRegion: 'region7', color: '#c084fc' },
    ],
  },

  // map_r6_command.webp (756x1344) — Đại Doanh Thiết Giáp & Lều Chỉ Huy Chi Lăng
  region6_command: {
    walkablePolys: [
      [[105, 320], [650, 320], [650, 1190], [105, 1190]],
    ],
    blockedPolys: [
      [[0, 0], [756, 0], [756, 285], [0, 285]],
    ],
    portals: [
      { id: 'pt_r6cmd_r6', label: 'Ra Trận Địa Cửa Ải Chi Lăng', x: 378, y: 1150, r: 50, toScene: 'region6', spawnX: 335, spawnY: 1045, color: '#f87171' },
    ],
  },

  // map_r7_bloodmoon.webp (756x1344)
  region7: {
    walkablePolys: [
      // Lower stone steps entrance
      [[235, 1335], [355, 1335], [455, 1075], [450, 960], [315, 960], [305, 1095], [215, 1265]],
      // Grand circular ritual platform
      [[115, 610], [185, 500], [315, 435], [445, 435], [575, 500], [645, 610], [635, 765], [545, 875], [445, 965], [315, 965], [215, 875], [125, 765]],
      // Upper altar stairs
      [[315, 355], [445, 355], [445, 455], [315, 455]],
      // Upper sanctum terrace
      [[205, 235], [315, 195], [445, 195], [555, 235], [545, 345], [455, 365], [305, 365], [215, 345]],
    ],
    blockedPolys: [
      // Stone altar plinth
      [[325, 190], [430, 190], [430, 285], [325, 285]],
      // Stone braziers & lanterns
      [[265, 315], [310, 315], [310, 365], [265, 365]],
      [[445, 315], [490, 315], [490, 365], [445, 365]],
      [[260, 420], [305, 420], [305, 495], [260, 495]],
      [[450, 420], [495, 420], [495, 495], [450, 495]],
    ],
    portals: [
      { id: 'pt_r7_dawn', label: 'Lên Đài Bình Minh Tây Bắc', x: 380, y: 325, r: 44, toScene: 'region7_dawn', spawnX: 378, spawnY: 1120, color: '#fbbf24' },
      { id: 'pt_r7_r6', label: 'Xuống Hẻm Núi Đỏ', x: 295, y: 1285, r: 48, toScene: 'region6', spawnX: 375, spawnY: 395, reqRegion: 'region6', color: '#f87171' },
    ],
  },

  // map_r7_dawn.webp (756x1344) — Bình Minh Non Sông & Đài Luận Võ Tây Bắc
  region7_dawn: {
    walkablePolys: [
      [[105, 310], [650, 310], [650, 1190], [105, 1190]],
    ],
    blockedPolys: [
      [[0, 0], [756, 0], [756, 275], [0, 275]],
    ],
    portals: [
      { id: 'pt_r7dawn_r7', label: 'Xuống Đỉnh Huyết Đàn', x: 378, y: 1150, r: 50, toScene: 'region7', spawnX: 380, spawnY: 350, color: '#c084fc' },
    ],
  },
};

export function pointInPolygon(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect = ((yi > y) !== (yj > y))
      && (x < ((xj - xi) * (y - yi)) / ((yj - yi) || 1e-9) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function isRawWalkable(nav, x, y, bounds = null) {
  if (bounds) {
    if (x < bounds.minX || x > bounds.maxX || y < bounds.minY || y > bounds.maxY) return false;
  }
  let inWalkable = false;
  for (let i = 0; i < nav.walkablePolys.length; i++) {
    if (pointInPolygon(x, y, nav.walkablePolys[i])) {
      inWalkable = true;
      break;
    }
  }
  if (!inWalkable) return false;
  for (let i = 0; i < nav.blockedPolys.length; i++) {
    if (pointInPolygon(x, y, nav.blockedPolys[i])) return false;
  }
  return true;
}

export function hasNavMesh(sceneId) {
  return Boolean(MAP_NAV_DATA[sceneId]);
}

export function getScenePortals(sceneId) {
  return MAP_NAV_DATA[sceneId]?.portals || [];
}

/**
 * Checks whether (x, y) is walkable with a circular foot footprint of `footRadius`.
 * Returns `null` if `sceneId` does not have a polygon navmesh (e.g. `world`, `dynamic`).
 */
export function isWalkablePoint(sceneId, x, y, footRadius = 14, bounds = null) {
  const nav = MAP_NAV_DATA[sceneId];
  if (!nav) return null;
  if (!isRawWalkable(nav, x, y, bounds)) return false;
  if (footRadius > 0) {
    if (!isRawWalkable(nav, x + footRadius, y, bounds)) return false;
    if (!isRawWalkable(nav, x - footRadius, y, bounds)) return false;
    if (!isRawWalkable(nav, x, y + footRadius, bounds)) return false;
    if (!isRawWalkable(nav, x, y - footRadius, bounds)) return false;
  }
  return true;
}

export function nearestWalkablePoint(sceneId, x, y, footRadius = 12, maxRadius = 260, bounds = null) {
  const nav = MAP_NAV_DATA[sceneId];
  if (!nav) return { x, y };
  if (isWalkablePoint(sceneId, x, y, footRadius, bounds)) return { x, y };
  const dirs = 16;
  for (let r = 10; r <= maxRadius; r += 10) {
    for (let i = 0; i < dirs; i++) {
      const a = (i / dirs) * Math.PI * 2;
      const tx = x + Math.cos(a) * r;
      const ty = y + Math.sin(a) * r;
      if (isWalkablePoint(sceneId, tx, ty, footRadius, bounds)) {
        return { x: tx, y: ty };
      }
    }
  }
  return { x, y };
}

export function hasLineOfSight(sceneId, x1, y1, x2, y2, footRadius = 10, bounds = null) {
  const dist = Math.hypot(x2 - x1, y2 - y1);
  if (dist < 1) return true;
  const steps = Math.max(2, Math.ceil(dist / 12));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t;
    if (isWalkablePoint(sceneId, px, py, footRadius, bounds) === false) return false;
  }
  return true;
}

const GRID_CELL = 24;
const _gridCache = new Map();

function getNavGrid(sceneId, bounds) {
  const key = `${sceneId}:${bounds ? `${bounds.minX},${bounds.minY},${bounds.maxX},${bounds.maxY}` : 'full'}`;
  if (_gridCache.has(key)) return _gridCache.get(key);
  const minX = bounds ? bounds.minX : 0;
  const minY = bounds ? bounds.minY : 0;
  const maxX = bounds ? bounds.maxX : 1920;
  const maxY = bounds ? bounds.maxY : 1344;
  const cols = Math.max(2, Math.ceil((maxX - minX) / GRID_CELL));
  const rows = Math.max(2, Math.ceil((maxY - minY) / GRID_CELL));
  const data = new Uint8Array(cols * rows);
  for (let r = 0; r < rows; r++) {
    const wy = minY + (r + 0.5) * GRID_CELL;
    for (let c = 0; c < cols; c++) {
      const wx = minX + (c + 0.5) * GRID_CELL;
      if (isWalkablePoint(sceneId, wx, wy, 9, bounds)) {
        data[r * cols + c] = 1;
      }
    }
  }
  const grid = { minX, minY, cols, rows, data };
  _gridCache.set(key, grid);
  return grid;
}

function findNearestWalkableCell(grid, c0, r0) {
  const { cols, rows, data } = grid;
  const clampC = Math.max(0, Math.min(cols - 1, c0));
  const clampR = Math.max(0, Math.min(rows - 1, r0));
  if (data[clampR * cols + clampC]) return clampR * cols + clampC;
  for (let rad = 1; rad <= 10; rad++) {
    for (let dr = -rad; dr <= rad; dr++) {
      for (let dc = -rad; dc <= rad; dc++) {
        if (Math.abs(dr) !== rad && Math.abs(dc) !== rad) continue;
        const nc = clampC + dc;
        const nr = clampR + dr;
        if (nc >= 0 && nc < cols && nr >= 0 && nr < rows && data[nr * cols + nc]) {
          return nr * cols + nc;
        }
      }
    }
  }
  return -1;
}

/**
 * Lightweight 24px Grid A* pathfinder with corner-cut prevention and string-pulling smoothing.
 */
export function findPath(sceneId, sx, sy, gx, gy, bounds = null) {
  const nav = MAP_NAV_DATA[sceneId];
  if (!nav) return [{ x: gx, y: gy }];

  const safeGoal = nearestWalkablePoint(sceneId, gx, gy, 12, 240, bounds);
  if (hasLineOfSight(sceneId, sx, sy, safeGoal.x, safeGoal.y, 10, bounds)) {
    return [safeGoal];
  }

  const grid = getNavGrid(sceneId, bounds);
  const { minX, minY, cols, rows, data } = grid;
  const sc = Math.floor((sx - minX) / GRID_CELL);
  const sr = Math.floor((sy - minY) / GRID_CELL);
  const gc = Math.floor((safeGoal.x - minX) / GRID_CELL);
  const gr = Math.floor((safeGoal.y - minY) / GRID_CELL);

  const startIdx = findNearestWalkableCell(grid, sc, sr);
  const goalIdx = findNearestWalkableCell(grid, gc, gr);
  if (startIdx < 0 || goalIdx < 0) return [safeGoal];
  if (startIdx === goalIdx) return [safeGoal];

  const total = cols * rows;
  const gScore = new Float32Array(total);
  gScore.fill(1e9);
  const fScore = new Float32Array(total);
  fScore.fill(1e9);
  const cameFrom = new Int32Array(total);
  cameFrom.fill(-1);
  const closed = new Uint8Array(total);
  const inOpen = new Uint8Array(total);

  const goalC = goalIdx % cols;
  const goalR = (goalIdx - goalC) / cols;
  const heur = (idx) => {
    const c = idx % cols;
    const r = (idx - c) / cols;
    return Math.hypot(goalC - c, goalR - r);
  };

  gScore[startIdx] = 0;
  fScore[startIdx] = heur(startIdx);
  const open = [startIdx];
  inOpen[startIdx] = 1;

  const DIRS = [
    [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
    [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414],
  ];

  let found = false;
  let iter = 0;
  const MAX_ITER = 2600;

  while (open.length > 0 && iter++ < MAX_ITER) {
    let bestPos = 0;
    let bestF = fScore[open[0]];
    for (let i = 1; i < open.length; i++) {
      const f = fScore[open[i]];
      if (f < bestF) { bestF = f; bestPos = i; }
    }
    const cur = open[bestPos];
    open[bestPos] = open[open.length - 1];
    open.pop();
    inOpen[cur] = 0;

    if (cur === goalIdx) {
      found = true;
      break;
    }
    closed[cur] = 1;

    const cc = cur % cols;
    const cr = (cur - cc) / cols;

    for (let d = 0; d < DIRS.length; d++) {
      const dc = DIRS[d][0];
      const dr = DIRS[d][1];
      const nc = cc + dc;
      const nr = cr + dr;
      if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
      const nIdx = nr * cols + nc;
      if (closed[nIdx] || !data[nIdx]) continue;
      // Prevent diagonal corner-cutting across blocked cells
      if (dc !== 0 && dr !== 0) {
        if (!data[cr * cols + nc] || !data[nr * cols + cc]) continue;
      }
      const tentG = gScore[cur] + DIRS[d][2];
      if (tentG < gScore[nIdx]) {
        cameFrom[nIdx] = cur;
        gScore[nIdx] = tentG;
        fScore[nIdx] = tentG + heur(nIdx);
        if (!inOpen[nIdx]) {
          open.push(nIdx);
          inOpen[nIdx] = 1;
        }
      }
    }
  }

  if (!found) return [safeGoal];

  // Reconstruct raw cell path
  const rawPts = [];
  let cur = goalIdx;
  while (cur !== -1 && cur !== startIdx) {
    const c = cur % cols;
    const r = (cur - c) / cols;
    rawPts.push({ x: minX + (c + 0.5) * GRID_CELL, y: minY + (r + 0.5) * GRID_CELL });
    cur = cameFrom[cur];
  }
  rawPts.reverse();
  if (rawPts.length > 0) {
    rawPts[rawPts.length - 1] = safeGoal;
  } else {
    rawPts.push(safeGoal);
  }

  // String-pulling smoothing for natural straight lines across roads & bridges
  const smooth = [];
  let anchor = { x: sx, y: sy };
  let idx = 0;
  while (idx < rawPts.length) {
    let furthest = idx;
    for (let j = rawPts.length - 1; j > idx; j--) {
      if (hasLineOfSight(sceneId, anchor.x, anchor.y, rawPts[j].x, rawPts[j].y, 10, bounds)) {
        furthest = j;
        break;
      }
    }
    smooth.push(rawPts[furthest]);
    anchor = rawPts[furthest];
    idx = furthest + 1;
  }
  return smooth;
}
