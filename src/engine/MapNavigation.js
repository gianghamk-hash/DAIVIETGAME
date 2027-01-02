/**
 * DAIVIETGAME v2.54.0 — MapNavigation (Unified Sub-Map Topology & A* Engine)
 * - Image-verified walkable terrain polygons & blocked obstacle polygons across ALL 22 local maps
 * - 100% bidirectional, non-overlapping, safe-spawn local sub-area portals
 * - Unified foot-radius (12px) 20px-Grid A* pathfinder with corner-cut prevention & string-pulling
 * - Multi-hop BFS inter-map router (findSceneRoute / findNextPortalToward) for seamless auto-walk
 */

// Shared walkable & blocked geometry for map_ch1.webp (1920x1080)
// Covers: Quán Rồng Lửa (inn), Sân Hội Tây Bắc (arena), Rừng Trúc (bamboo), Lối Núi Phía Đông (east_pass), free_roam
const CH1_WALKABLE_POLYS = [
  // Quán Rồng Lửa expanded stone terrace & wide open front dirt courtyard (aligned to map_ch1.webp)
  [[165, 445], [395, 395], [530, 355], [690, 390], [685, 495], [585, 560], [545, 640], [545, 865], [260, 865], [235, 760], [115, 710], [85, 580], [155, 520]],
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
  // Northeast bamboo clearing & upper steps (clean overlap with north trail)
  [[1475, 280], [1810, 305], [1825, 455], [1645, 455], [1475, 405]],
  // East mountain pass exit road (Lối Núi Phía Đông)
  [[1645, 535], [1910, 535], [1910, 675], [1645, 675]],
];

const CH1_BLOCKED_POLYS = [
  // Quán Rồng Lửa roof, porch awning & building wall
  [[0, 0], [670, 0], [670, 365], [220, 385], [0, 445]],
  // Far-left wooden fence, cargo crates & barrels outside inn
  [[0, 420], [145, 475], [105, 570], [0, 580]],
  // Bottom-left peach blossom tree & wooden bench
  [[0, 745], [245, 765], [245, 920], [0, 920]],
  // Courtyard firepit
  [[330, 490], [418, 490], [418, 560], [330, 560]],
  // Courtyard wooden dining table & benches
  [[535, 325], [652, 325], [652, 402], [535, 402]],
  // Upper river/stream north of the wooden bridge
  [[650, 0], [875, 0], [875, 480], [725, 480], [685, 425]],
  // Narrow lower stream south of the wooden bridge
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
  // =========================================================================
  // VÙNG 1: TÂY BẮC (Quán Rồng Lửa · Lò Rèn · Sân Hội · Rừng Trúc · Lối Đông)
  // =========================================================================
  inn: {
    walkablePolys: CH1_WALKABLE_POLYS,
    blockedPolys: CH1_BLOCKED_POLYS,
    portals: [
      { id: 'pt_inn_arena', label: 'Sang Sân Hội', x: 785, y: 580, r: 44, toScene: 'arena', spawnX: 1095, spawnY: 595, color: '#f59e0b' },
      { id: 'pt_inn_forge', label: 'Vào Lò Rèn Thợ Bảy', x: 168, y: 615, r: 42, toScene: 'forge', spawnX: 415, spawnY: 1135, color: '#fb923c' },
    ],
  },
  arena: {
    walkablePolys: CH1_WALKABLE_POLYS,
    blockedPolys: CH1_BLOCKED_POLYS,
    portals: [
      { id: 'pt_arena_inn', label: 'Về Quán Rồng Lửa', x: 965, y: 595, r: 42, toScene: 'inn', spawnX: 665, spawnY: 525, color: '#f59e0b' },
      { id: 'pt_arena_bamboo', label: 'Lên Rừng Trúc', x: 1545, y: 388, r: 44, toScene: 'bamboo', spawnX: 1560, spawnY: 270, color: '#34d399' },
      { id: 'pt_arena_east', label: 'Ra Lối Núi Đông', x: 1665, y: 595, r: 44, toScene: 'east_pass', spawnX: 1715, spawnY: 595, color: '#38bdf8' },
    ],
  },
  bamboo: {
    walkablePolys: CH1_WALKABLE_POLYS,
    blockedPolys: CH1_BLOCKED_POLYS,
    portals: [
      { id: 'pt_bamboo_arena', label: 'Xuống Sân Hội', x: 1490, y: 375, r: 44, toScene: 'arena', spawnX: 1435, spawnY: 465, color: '#f59e0b' },
      { id: 'pt_bamboo_east', label: 'Sang Lối Núi Đông', x: 1735, y: 390, r: 44, toScene: 'east_pass', spawnX: 1705, spawnY: 490, color: '#38bdf8' },
    ],
  },
  east_pass: {
    walkablePolys: CH1_WALKABLE_POLYS,
    blockedPolys: CH1_BLOCKED_POLYS,
    portals: [
      { id: 'pt_east_arena', label: 'Về Sân Hội', x: 1615, y: 595, r: 42, toScene: 'arena', spawnX: 1545, spawnY: 595, color: '#f59e0b' },
      { id: 'pt_east_bamboo', label: 'Lên Rừng Trúc', x: 1705, y: 360, r: 44, toScene: 'bamboo', spawnX: 1625, spawnY: 345, color: '#34d399' },
      { id: 'pt_east_r2', label: 'Tới Ngũ Đại Võ Viện', x: 1835, y: 600, r: 44, toScene: 'region2', spawnX: 375, spawnY: 1145, reqRegion: 'region2', color: '#a78bfa' },
    ],
  },
  free_roam: {
    walkablePolys: CH1_WALKABLE_POLYS,
    blockedPolys: CH1_BLOCKED_POLYS,
    portals: [
      { id: 'pt_fr_forge', label: 'Vào Lò Rèn Thợ Bảy', x: 168, y: 615, r: 42, toScene: 'forge', spawnX: 415, spawnY: 1135, color: '#fb923c' },
      { id: 'pt_fr_r2', label: 'Tới Ngũ Đại Võ Viện', x: 1835, y: 600, r: 44, toScene: 'region2', spawnX: 375, spawnY: 1145, reqRegion: 'region2', color: '#a78bfa' },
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
      [[215, 795], [335, 795], [335, 885], [215, 885]], // Director desk
      [[495, 700], [565, 700], [565, 780], [495, 780]], // Camera dolly
      [[475, 835], [605, 835], [605, 930], [475, 930]], // Crane rig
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
      [[385, 250], [515, 250], [515, 365], [385, 365]], // Forge furnace
      [[340, 360], [435, 360], [435, 445], [340, 445]], // Central anvil
      [[605, 745], [710, 745], [710, 880], [605, 880]], // Well on east side
    ],
    portals: [
      { id: 'pt_forge_inn', label: 'Về Quán Rồng Lửa', x: 425, y: 1260, r: 48, toScene: 'inn', spawnX: 270, spawnY: 575, color: '#f59e0b' },
    ],
  },

  // =========================================================================
  // VÙNG 2: NGŨ ĐẠI VÕ VIỆN (Sân Viện · Điện Nghị Sự · Đường Núi Tây Bắc)
  // =========================================================================
  // map_r2_academy.webp (756x1344)
  region2: {
    walkablePolys: [
      // Main academy stone courtyard
      [[105, 550], [375, 395], [535, 445], [685, 625], [585, 845], [315, 945], [155, 845]],
      // Hall front steps
      [[280, 330], [395, 330], [395, 425], [280, 425]],
      // East stone arch bridge over stream (widened clean corridor connecting courtyard <-> east bridge portal)
      [[425, 390], [575, 315], [730, 315], [730, 415], [585, 445], [505, 495], [420, 450]],
      // South Gate archway passage
      [[370, 890], [470, 905], [485, 1065], [370, 1080]],
      // South cobbled road outside gate
      [[275, 1075], [495, 1065], [450, 1340], [265, 1340]],
    ],
    blockedPolys: [
      [[20, 40], [475, 40], [475, 340], [20, 340]],     // Main red-roof hall
      [[0, 440], [185, 440], [185, 680], [0, 680]],     // Big left tree
      [[0, 705], [170, 705], [170, 900], [0, 900]],     // Left pavilion
      [[600, 470], [756, 470], [756, 625], [600, 625]], // Right pavilion
    ],
    portals: [
      { id: 'pt_r2_hall', label: 'Vào Điện Nghị Sự Ngũ Viện', x: 338, y: 365, r: 44, toScene: 'region2_hall', spawnX: 355, spawnY: 1125, color: '#34d399' },
      { id: 'pt_r2_mountain', label: 'Ra Đường Núi Tây Bắc', x: 195, y: 805, r: 44, toScene: 'region2_mountain', spawnX: 295, spawnY: 325, color: '#38bdf8' },
      { id: 'pt_r2_east', label: 'Về Lối Núi Tây Bắc', x: 375, y: 1255, r: 48, toScene: 'east_pass', spawnX: 1745, spawnY: 600, color: '#f59e0b' },
      { id: 'pt_r2_r3', label: 'Sang Kinh Thành Thăng Long', x: 675, y: 355, r: 44, toScene: 'region3', spawnX: 215, spawnY: 945, reqRegion: 'region3', color: '#fbbf24' },
    ],
  },

  // map_r2_hall.webp (756x1344) — Image-verified: stone martial courtyard, hall stairs, lotus ponds blocked
  region2_hall: {
    walkablePolys: [
      // Upper stairs & terrace in front of main red hall
      [[270, 470], [455, 455], [475, 575], [275, 620]],
      // Main grand circular stone courtyard & east passage
      [[105, 665], [275, 580], [465, 470], [565, 445], [705, 535], [705, 865], [520, 965], [355, 1145], [240, 1080], [185, 920], [105, 815]],
      // South stone road exiting between the two lotus ponds
      [[235, 1060], [435, 1060], [435, 1320], [235, 1320]],
    ],
    blockedPolys: [
      [[0, 0], [560, 0], [560, 475], [0, 475]],           // Main hall roof & upper garden wall
      [[545, 185], [756, 185], [756, 465], [545, 465]],   // Upper-right library pavilion
      [[0, 860], [295, 885], [305, 1135], [0, 1260]],     // Bottom-left lotus pond & stone railing
      [[440, 945], [756, 860], [756, 1344], [440, 1344]], // Bottom-right bamboo wall & pond
      [[235, 575], [305, 575], [305, 645], [235, 645]],   // Left weapon rack & incense urn
      [[400, 480], [465, 480], [465, 550], [400, 550]],   // Right incense urn
    ],
    portals: [
      { id: 'pt_r2hall_r2', label: 'Ra Sân Ngũ Đại Võ Viện', x: 335, y: 1255, r: 48, toScene: 'region2', spawnX: 345, spawnY: 475, color: '#34d399' },
    ],
  },

  // map_r2_mountain.webp (756x1344) — Image-verified: winding S-trail + roadside shrine steps + wooden ferry pier
  region2_mountain: {
    walkablePolys: [
      // Upper-left mountain trail descending past stone steps
      [[100, 155], [275, 155], [360, 310], [485, 385], [605, 545], [625, 675], [500, 675], [415, 525], [250, 395], [140, 275]],
      // Lower winding cobbled road curving down-left & toward ferry pier
      [[495, 635], [635, 650], [580, 825], [445, 965], [255, 1095], [45, 1155], [35, 1020], [230, 930], [420, 775]],
      // Wooden ferry pier extending onto the river
      [[380, 955], [475, 955], [585, 1045], [535, 1125], [400, 1040]],
    ],
    blockedPolys: [
      [[0, 0], [756, 0], [756, 155], [0, 155]],           // Mountain peaks & cliff top
      [[0, 300], [245, 355], [270, 865], [0, 920]],       // Left pine cliff & roadside shrine
      [[565, 935], [756, 865], [756, 1344], [320, 1344], [365, 1110], [530, 1135]], // River water & boat
    ],
    portals: [
      { id: 'pt_r2mtn_r2', label: 'Về Sân Ngũ Đại Võ Viện', x: 195, y: 215, r: 46, toScene: 'region2', spawnX: 295, spawnY: 745, color: '#34d399' },
      { id: 'pt_r2mtn_dock', label: 'Đi Đò Xuống Bến Chương Dương', x: 495, y: 1055, r: 46, toScene: 'region3_dock', spawnX: 395, spawnY: 795, reqRegion: 'region3', color: '#38bdf8' },
    ],
  },

  // =========================================================================
  // VÙNG 3: KINH THÀNH THĂNG LONG (Phố Chính · Mật Các · Bến Sông · Đại Lao)
  // =========================================================================
  // map_r3_thanglong.webp (756x1344)
  region3: {
    walkablePolys: [
      // Upper-right cobbled street to central market square (clean open passage into plaza)
      [[545, 145], [745, 145], [745, 275], [520, 425], [395, 415], [445, 295]],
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
      [[495, 645], [565, 645], [565, 705], [495, 705]], // Central stone well
      [[0, 0], [320, 0], [320, 355], [0, 355]],         // Upper-left building roof
      [[535, 380], [756, 380], [756, 555], [535, 555]], // Mid-right market roof (clear of NE avenue)
      [[0, 565], [275, 565], [275, 760], [0, 760]],     // Mid-left shop roof
    ],
    portals: [
      { id: 'pt_r3_vault', label: 'Vào Mật Các Kho Đông', x: 365, y: 405, r: 44, toScene: 'region3_vault', spawnX: 350, spawnY: 1035, color: '#f87171' },
      { id: 'pt_r3_dock', label: 'Ra Bến Sông Chương Dương', x: 265, y: 1135, r: 46, toScene: 'region3_dock', spawnX: 255, spawnY: 465, color: '#38bdf8' },
      { id: 'pt_r3_prison', label: 'Vào Đại Lao Kinh Thành', x: 645, y: 655, r: 44, toScene: 'region3_prison', spawnX: 335, spawnY: 945, color: '#f97316' },
      { id: 'pt_r3_r2', label: 'Về Ngũ Đại Võ Viện', x: 90, y: 1005, r: 46, toScene: 'region2', spawnX: 575, spawnY: 385, reqRegion: 'region2', color: '#34d399' },
      { id: 'pt_r3_r4', label: 'Lên Ải Sông Hồng', x: 665, y: 215, r: 46, toScene: 'region4', spawnX: 195, spawnY: 1175, reqRegion: 'region4', color: '#38bdf8' },
    ],
  },

  // map_r3_vault.webp (756x1344) — Exact interior floor & courtyard, connected cleanly through open doorway!
  region3_vault: {
    walkablePolys: [
      // Upper interior wooden hall floor
      [[225, 570], [455, 535], [525, 625], [310, 720], [215, 665]],
      // Lower interior wooden hall floor
      [[385, 660], [545, 650], [600, 795], [465, 895], [385, 815]],
      // Wide doorway & stone steps connecting interior hall <-> south courtyard (fixes A* disconnect!)
      [[415, 795], [565, 785], [565, 995], [395, 995]],
      // Open stone courtyard plaza in front of the vault steps
      [[60, 885], [205, 785], [385, 885], [575, 1025], [455, 1185], [310, 1235], [65, 1075]],
    ],
    blockedPolys: [
      [[0, 0], [756, 0], [756, 530], [0, 530]],             // Upper roof & garden wall
      [[0, 530], [210, 530], [210, 760], [0, 760]],         // Left bookshelves
      [[545, 530], [756, 530], [756, 710], [545, 710]],     // Right bookshelves
      [[305, 715], [412, 715], [412, 845], [305, 845]],     // Center-divider bookshelves
      [[490, 1120], [756, 1120], [756, 1344], [490, 1344]], // Bottom-right roof corner
    ],
    portals: [
      { id: 'pt_r3vault_r3', label: 'Ra Phố Kinh Thành Thăng Long', x: 350, y: 1145, r: 48, toScene: 'region3', spawnX: 395, spawnY: 515, color: '#fbbf24' },
      { id: 'pt_r3vault_dock', label: 'Lối Tắt Ra Bến Chương Dương', x: 525, y: 805, r: 44, toScene: 'region3_dock', spawnX: 425, spawnY: 275, color: '#38bdf8' },
      { id: 'pt_r3vault_prison', label: 'Xuống Phòng Giam Đại Lao', x: 195, y: 835, r: 44, toScene: 'region3_prison', spawnX: 325, spawnY: 665, color: '#f97316' },
    ],
  },

  // map_r3_dock.webp (756x1344) — Image-verified: upper old street, Tam Quan archway, central quay, lower quay & piers; river blocked!
  region3_dock: {
    walkablePolys: [
      // Upper old street behind the Tam Quan stone archway
      [[45, 385], [475, 135], [585, 175], [555, 275], [145, 515]],
      // Passage through the Tam Quan archway into central dock plaza
      [[175, 425], [275, 415], [335, 555], [205, 585]],
      // Wide central stone dock plaza & lower-left quay
      [[55, 675], [300, 505], [485, 455], [565, 575], [535, 775], [385, 885], [220, 1065], [50, 1065], [50, 895]],
      // Lower wooden ferry pier extending to boats
      [[385, 835], [555, 895], [585, 985], [495, 1025], [365, 915]],
    ],
    blockedPolys: [
      [[0, 0], [450, 0], [450, 165], [0, 365]],           // Upper-left shop roofs
      [[0, 520], [165, 520], [165, 720], [0, 720]],       // Mid-left shop roof
      [[315, 325], [455, 325], [455, 495], [315, 495]],   // Big banyan tree trunk
      [[555, 540], [756, 260], [756, 1344], [240, 1344], [320, 1045], [585, 995], [595, 875]], // River water & boats
    ],
    portals: [
      { id: 'pt_r3dock_r3', label: 'Về Trung Tâm Thăng Long', x: 165, y: 355, r: 46, toScene: 'region3', spawnX: 355, spawnY: 1015, color: '#fbbf24' },
      { id: 'pt_r3dock_vault', label: 'Vào Mật Các Kho Đông', x: 515, y: 195, r: 44, toScene: 'region3_vault', spawnX: 465, spawnY: 715, color: '#f87171' },
      { id: 'pt_r3dock_mtn', label: 'Ngược Đò Về Đường Núi Tây Bắc', x: 525, y: 955, r: 44, toScene: 'region2_mountain', spawnX: 385, spawnY: 975, reqRegion: 'region2', color: '#34d399' },
    ],
  },

  // map_r3_prison.webp (756x1344) — 3/4 isometric prison cutaway
  region3_prison: {
    walkablePolys: [
      [[165, 625], [375, 495], [475, 580], [545, 635], [420, 725], [475, 835], [395, 885], [275, 765], [160, 695]],
      [[395, 520], [510, 445], [645, 550], [520, 640], [415, 575]],
      [[140, 700], [260, 755], [225, 895], [100, 835]],
      [[325, 795], [465, 865], [425, 985], [285, 925]],
      [[65, 790], [225, 870], [420, 955], [575, 1065], [465, 1170], [315, 1075], [175, 985], [40, 880]],
    ],
    blockedPolys: [
      [[0, 0], [756, 0], [756, 430], [0, 430]],
      [[485, 495], [595, 530], [575, 585], [465, 545]],
      [[430, 695], [625, 570], [745, 665], [585, 910], [435, 800]],
    ],
    portals: [
      { id: 'pt_r3prison_r3', label: 'Ra Phố Kinh Thành Thăng Long', x: 355, y: 1055, r: 46, toScene: 'region3', spawnX: 545, spawnY: 625, color: '#fbbf24' },
      { id: 'pt_r3prison_vault', label: 'Lên Mật Các Kho Đông', x: 385, y: 565, r: 44, toScene: 'region3_vault', spawnX: 285, spawnY: 905, color: '#f87171' },
    ],
  },

  // =========================================================================
  // VÙNG 4: SÔNG HỒNG, ĐỈNH HẢI VÂN & BẾN ĐÒ BẮC GIANG
  // =========================================================================
  // map_r4_riverpass.webp (756x1344)
  region4: {
    walkablePolys: [
      [[285, 10], [385, 10], [365, 120], [410, 195], [515, 285], [565, 375], [570, 485], [525, 565], [455, 635], [405, 720], [455, 830], [495, 880], [445, 945], [370, 1045], [255, 1165], [160, 1335], [45, 1335], [125, 1185], [225, 1035], [305, 915], [295, 775], [305, 675], [385, 585], [450, 490], [485, 390], [415, 295], [315, 215], [295, 120]],
      [[155, 445], [335, 345], [410, 395], [395, 470], [235, 560], [150, 515]],
      [[300, 505], [385, 465], [425, 545], [345, 595]],
      [[465, 830], [615, 825], [625, 915], [525, 925], [465, 895]],
      [[540, 905], [595, 905], [550, 1025], [510, 1010]],
    ],
    blockedPolys: [
      [[0, 160], [335, 160], [335, 425], [0, 425]],
      [[425, 685], [505, 685], [505, 775], [425, 775]],
      [[388, 912], [492, 912], [492, 982], [388, 982]],
      [[170, 845], [285, 845], [285, 945], [170, 945]],
    ],
    portals: [
      { id: 'pt_r4_haivan', label: 'Lên Đỉnh Hải Vân & Đền Cổ Trận', x: 525, y: 390, r: 44, toScene: 'region4_haivan', spawnX: 378, spawnY: 1125, color: '#c084fc' },
      { id: 'pt_r4_bacgiang', label: 'Sang Bến Đò Bắc Giang', x: 555, y: 875, r: 44, toScene: 'region4_bacgiang', spawnX: 435, spawnY: 505, color: '#38bdf8' },
      { id: 'pt_r4_r3', label: 'Về Kinh Thành Thăng Long', x: 115, y: 1275, r: 48, toScene: 'region3', spawnX: 595, spawnY: 305, reqRegion: 'region3', color: '#fbbf24' },
      { id: 'pt_r4_r5', label: 'Lên Doanh Trại Biên Ải', x: 335, y: 65, r: 48, toScene: 'region5', spawnX: 235, spawnY: 1165, reqRegion: 'region5', color: '#fb923c' },
    ],
  },

  // map_r4_haivan.webp (756x1344) — Image-verified: upper shrine terrace, stone stairs, Cổ Trận circular plaza, south stone causeway
  region4_haivan: {
    walkablePolys: [
      // Upper sanctuary terrace around incense censer
      [[165, 265], [585, 265], [585, 380], [165, 380]],
      // Upper stone stairs connecting sanctuary <-> circular plaza
      [[295, 365], [460, 365], [460, 485], [295, 485]],
      // Grand circular Cổ Trận plaza
      [[155, 535], [275, 470], [485, 470], [595, 575], [595, 740], [495, 835], [265, 835], [155, 715]],
      // South stairs & stone causeway descending to the river pass
      [[290, 815], [470, 815], [470, 1045], [505, 1185], [465, 1320], [225, 1320], [265, 1045]],
    ],
    blockedPolys: [
      [[0, 0], [756, 0], [756, 260], [0, 260]],           // Temple roof & mountain abyss
      [[345, 285], [412, 285], [412, 355], [345, 355]],   // Brass incense censer
      [[0, 390], [215, 390], [215, 565], [0, 565]],       // Left apothecary tent
      [[0, 655], [235, 655], [235, 920], [0, 920]],       // Left fenced herb garden
      [[500, 445], [756, 445], [756, 605], [500, 605]],   // Right flower beds & pines
    ],
    portals: [
      { id: 'pt_r4hv_r4', label: 'Xuống Bến Sông Hồng', x: 355, y: 1245, r: 48, toScene: 'region4', spawnX: 485, spawnY: 505, color: '#38bdf8' },
      { id: 'pt_r4hv_bg', label: 'Đường Tắt Sang Bến Đò Bắc Giang', x: 545, y: 665, r: 44, toScene: 'region4_bacgiang', spawnX: 285, spawnY: 255, color: '#34d399' },
    ],
  },

  // map_r4_bacgiang.webp (756x1344) — Image-verified: north mountain road, 4-way crossroads, wooden ferry pier, south archway gate
  region4_bacgiang: {
    walkablePolys: [
      // North dirt road curving south into central crossroads
      [[195, 85], [315, 85], [355, 265], [335, 485], [435, 535], [365, 665], [250, 665], [105, 645], [105, 560], [225, 535], [240, 275]],
      // East ferry dock branch & wooden pier deck
      [[325, 495], [475, 425], [635, 365], [670, 455], [555, 535], [415, 575]],
      // South cobbled road into lower courtyard & grand South City Gate
      [[245, 635], [375, 635], [445, 885], [545, 925], [545, 1025], [205, 1025], [205, 925], [285, 885]],
      // Grand South Archway passage
      [[325, 1005], [430, 1005], [430, 1320], [325, 1320]],
    ],
    blockedPolys: [
      [[0, 0], [105, 0], [105, 1344], [0, 1344]],           // West fortress wall & towers
      [[95, 165], [245, 165], [245, 505], [95, 505]],       // Upper-left houses
      [[95, 685], [235, 685], [235, 925], [95, 925]],       // Lower-left house
      [[365, 575], [585, 575], [585, 785], [365, 785]],     // Big banyan tree
      [[535, 785], [756, 785], [756, 1020], [535, 1020]],   // Lower-right house
      [[0, 1045], [320, 1045], [320, 1344], [0, 1344]],     // South wall west wing
      [[435, 1045], [756, 1045], [756, 1344], [435, 1344]], // South wall east wing
    ],
    portals: [
      { id: 'pt_r4bg_r4', label: 'Về Bến Thủy Trại Sông Hồng', x: 565, y: 455, r: 44, toScene: 'region4', spawnX: 435, spawnY: 855, color: '#38bdf8' },
      { id: 'pt_r4bg_hv', label: 'Lên Đỉnh Hải Vân', x: 265, y: 135, r: 46, toScene: 'region4_haivan', spawnX: 435, spawnY: 665, color: '#c084fc' },
    ],
  },

  // =========================================================================
  // VÙNG 5: BIÊN ẢI PHÍA BẮC (Căn Cứ Thiết Giáp · Trại Tị Nạn · Rừng Đá Tiếp Tế)
  // =========================================================================
  // map_r5_bordercamp.webp (756x1344)
  region5: {
    walkablePolys: [
      [[375, 295], [470, 295], [475, 405], [575, 435], [715, 505], [685, 610], [505, 585], [425, 650], [345, 745], [385, 785], [635, 775], [710, 835], [685, 935], [565, 985], [615, 1035], [550, 1080], [345, 1090], [300, 1195], [245, 1335], [120, 1335], [210, 1185], [260, 1085], [165, 975], [225, 845], [275, 770], [165, 690], [275, 615], [315, 525], [275, 425], [365, 390]],
    ],
    blockedPolys: [
      [[0, 410], [215, 410], [215, 620], [0, 620]],
      [[385, 625], [635, 625], [635, 785], [385, 785]],
      [[295, 865], [535, 865], [535, 995], [295, 995]],
      [[125, 895], [195, 895], [195, 965], [125, 965]],
      [[575, 865], [645, 865], [645, 930], [575, 930]],
    ],
    portals: [
      { id: 'pt_r5_refuge', label: 'Sang Trại Tị Nạn Hậu Tuyến', x: 255, y: 945, r: 44, toScene: 'region5_refuge', spawnX: 378, spawnY: 315, color: '#34d399' },
      { id: 'pt_r5_supply', label: 'Ra Rừng Đá Lạng Sơn & Tuyến Tiếp Tế', x: 645, y: 545, r: 44, toScene: 'region5_supply', spawnX: 365, spawnY: 225, color: '#fbbf24' },
      { id: 'pt_r5_r4', label: 'Về Ải Sông Hồng', x: 195, y: 1275, r: 48, toScene: 'region4', spawnX: 365, spawnY: 175, reqRegion: 'region4', color: '#38bdf8' },
      { id: 'pt_r5_r6', label: 'Vào Hẻm Núi Đỏ', x: 422, y: 335, r: 44, toScene: 'region6', spawnX: 375, spawnY: 1175, reqRegion: 'region6', color: '#f87171' },
    ],
  },

  // map_r5_refuge.webp (756x1344) — Image-verified: north palisade gate, central refugee camp avenue, east bridge path, south road
  region5_refuge: {
    walkablePolys: [
      // North palisade gate & approach
      [[325, 140], [430, 140], [445, 295], [315, 295]],
      // Main central dirt avenue & east bridge branch
      [[275, 275], [475, 275], [585, 365], [595, 455], [475, 485], [465, 865], [295, 865], [285, 695], [315, 495], [275, 395]],
      // Wide lower refugee courtyard & south exit road
      [[235, 845], [525, 845], [525, 1085], [445, 1145], [445, 1320], [315, 1320], [315, 1145], [235, 1085]],
    ],
    blockedPolys: [
      [[0, 0], [320, 0], [320, 275], [0, 275]],           // North-west palisade & watchtower
      [[435, 0], [756, 0], [756, 275], [435, 275]],       // North-east palisade & watchtower
      [[265, 415], [330, 415], [330, 480], [265, 480]],   // Left upper campfire cauldron
      [[455, 510], [530, 510], [530, 585], [455, 585]],   // Right campfire cauldron
      [[220, 605], [290, 605], [290, 675], [220, 675]],   // Left lower campfire cauldron
      [[600, 280], [756, 280], [756, 1344], [600, 1344]], // East stream & huts
    ],
    portals: [
      { id: 'pt_r5ref_r5', label: 'Về Căn Cứ Thiết Giáp Quân', x: 378, y: 195, r: 46, toScene: 'region5', spawnX: 305, spawnY: 1055, color: '#fb923c' },
      { id: 'pt_r5ref_sup', label: 'Sang Tuyến Tiếp Tế Lạng Sơn', x: 545, y: 415, r: 44, toScene: 'region5_supply', spawnX: 405, spawnY: 815, color: '#fbbf24' },
    ],
  },

  // map_r5_supply.webp (756x1344) — Image-verified: continuous S-shaped limestone canyon supply road
  region5_supply: {
    walkablePolys: [
      // Continuous winding dirt canyon road from North to South
      [[310, 60], [425, 60], [435, 195], [520, 325], [510, 465], [375, 595], [365, 725], [475, 865], [515, 1025], [445, 1185], [435, 1320], [305, 1320], [325, 1155], [385, 1005], [325, 855], [235, 715], [245, 565], [390, 425], [390, 310], [300, 195]],
    ],
    blockedPolys: [
      [[0, 0], [295, 0], [295, 535], [0, 535]],           // North-west towering cliff
      [[525, 150], [756, 150], [756, 780], [525, 780]],   // Mid-east limestone cliff
      [[0, 745], [295, 745], [295, 1280], [0, 1280]],     // South-west cliff & broken cart
    ],
    portals: [
      { id: 'pt_r5sup_r5', label: 'Về Căn Cứ Thiết Giáp Quân', x: 365, y: 110, r: 46, toScene: 'region5', spawnX: 545, spawnY: 545, color: '#fb923c' },
      { id: 'pt_r5sup_ref', label: 'Về Trại Tị Nạn Hậu Tuyến', x: 435, y: 945, r: 44, toScene: 'region5_refuge', spawnX: 435, spawnY: 415, color: '#34d399' },
    ],
  },

  // =========================================================================
  // VÙNG 6: HẺM NÚI ĐỎ CHI LĂNG (Trận Địa Chi Lăng · Đại Doanh Chỉ Huy)
  // =========================================================================
  // map_r6_redcanyon.webp (756x1344)
  region6: {
    walkablePolys: [
      [[325, 285], [425, 285], [440, 385], [535, 435], [565, 575], [535, 685], [410, 745], [495, 845], [585, 935], [565, 1075], [455, 1185], [485, 1335], [265, 1335], [295, 1195], [185, 1065], [215, 875], [265, 715], [175, 625], [215, 475], [300, 385]],
    ],
    blockedPolys: [
      [[195, 485], [350, 535], [335, 580], [180, 530]],
      [[445, 495], [525, 495], [525, 560], [445, 560]],
      [[375, 705], [575, 650], [585, 725], [395, 785]],
      [[175, 895], [375, 930], [365, 1010], [175, 970]],
      [[425, 1115], [585, 1075], [595, 1150], [435, 1190]],
      [[145, 1155], [305, 1215], [285, 1265], [135, 1210]],
    ],
    portals: [
      { id: 'pt_r6_cmd', label: 'Vào Đại Doanh & Lều Chỉ Huy Chi Lăng', x: 265, y: 1045, r: 44, toScene: 'region6_command', spawnX: 378, spawnY: 1115, color: '#fbbf24' },
      { id: 'pt_r6_r5', label: 'Về Doanh Trại Biên Ải', x: 375, y: 1285, r: 48, toScene: 'region5', spawnX: 422, spawnY: 445, reqRegion: 'region5', color: '#fb923c' },
      { id: 'pt_r6_r7', label: 'Lên Đàn Huyết Nguyệt', x: 375, y: 320, r: 44, toScene: 'region7', spawnX: 355, spawnY: 1175, reqRegion: 'region7', color: '#c084fc' },
    ],
  },

  // map_r6_command.webp (756x1344) — Image-verified: upper command deck, wooden stairs, wide central parade ground, south palisade gate
  region6_command: {
    walkablePolys: [
      // Upper command pavilion deck surrounding central sand-table
      [[145, 385], [610, 385], [610, 515], [145, 515]],
      // Central wooden stairs down to parade ground
      [[310, 500], [445, 500], [445, 595], [310, 595]],
      // Wide central outdoor parade ground & side lanes
      [[105, 575], [650, 575], [650, 650], [510, 660], [510, 1115], [245, 1115], [245, 660], [105, 650]],
      // South palisade gate & exit road
      [[330, 1100], [425, 1100], [425, 1320], [330, 1320]],
    ],
    blockedPolys: [
      [[0, 0], [756, 0], [756, 375], [0, 375]],             // Command roof & cliffs
      [[298, 355], [458, 355], [458, 455], [298, 455]],     // Central tactical sand-table
      [[150, 405], [235, 405], [235, 495], [150, 495]],     // Left war drums
      [[520, 405], [605, 405], [605, 495], [520, 495]],     // Right war drums
      [[0, 655], [240, 655], [240, 1344], [0, 1344]],       // West tents & palisade
      [[515, 655], [756, 655], [756, 1344], [515, 1344]],   // East tents & palisade
    ],
    portals: [
      { id: 'pt_r6cmd_r6', label: 'Ra Trận Địa Cửa Ải Chi Lăng', x: 378, y: 1235, r: 48, toScene: 'region6', spawnX: 375, spawnY: 1035, color: '#f87171' },
    ],
  },

  // =========================================================================
  // VÙNG 7: ĐỈNH TÂY BẮC (Đỉnh Huyết Nguyệt · Đài Bình Minh Luận Võ)
  // =========================================================================
  // map_r7_bloodmoon.webp (756x1344)
  region7: {
    walkablePolys: [
      [[235, 1335], [355, 1335], [455, 1075], [450, 960], [315, 960], [305, 1095], [215, 1265]],
      [[115, 610], [185, 500], [315, 435], [445, 435], [575, 500], [645, 610], [635, 765], [545, 875], [445, 965], [315, 965], [215, 875], [125, 765]],
      [[315, 355], [445, 355], [445, 455], [315, 455]],
      [[205, 235], [315, 195], [445, 195], [555, 235], [545, 345], [455, 365], [305, 365], [215, 345]],
    ],
    blockedPolys: [
      [[325, 190], [430, 190], [430, 285], [325, 285]],
      [[265, 315], [310, 315], [310, 365], [265, 365]],
      [[445, 315], [490, 315], [490, 365], [445, 365]],
      [[260, 420], [305, 420], [305, 495], [260, 495]],
      [[450, 420], [495, 420], [495, 495], [450, 495]],
    ],
    portals: [
      { id: 'pt_r7_dawn', label: 'Lên Đài Bình Minh Tây Bắc', x: 380, y: 325, r: 44, toScene: 'region7_dawn', spawnX: 435, spawnY: 1135, color: '#fbbf24' },
      { id: 'pt_r7_r6', label: 'Xuống Hẻm Núi Đỏ', x: 295, y: 1285, r: 48, toScene: 'region6', spawnX: 375, spawnY: 425, reqRegion: 'region6', color: '#f87171' },
    ],
  },

  // map_r7_dawn.webp (756x1344) — Image-verified: memorial peak, circular marble arena, grand cascading stone stairs
  region7_dawn: {
    walkablePolys: [
      // Upper memorial overlook & stairs down to marble arena
      [[310, 305], [455, 305], [465, 455], [300, 455]],
      // Grand circular marble martial arena
      [[105, 625], [165, 505], [285, 445], [470, 445], [590, 505], [650, 625], [635, 735], [550, 815], [455, 845], [300, 845], [205, 815], [120, 735]],
      // Central south grand stairs & middle stone landing
      [[285, 825], [470, 825], [485, 1025], [270, 1025]],
      // Left & right split stairs down to lower terrace
      [[175, 965], [290, 965], [290, 1155], [175, 1155]],
      [[465, 965], [585, 965], [585, 1155], [465, 1155]],
      // Lower terrace & bottom diagonal stone stairs exit
      [[205, 1095], [555, 1095], [525, 1195], [475, 1320], [345, 1320], [365, 1185], [205, 1165]],
    ],
    blockedPolys: [
      [[0, 0], [756, 0], [756, 300], [0, 300]],           // Cloud sky & distant peaks
      [[155, 470], [220, 470], [220, 540], [155, 540]],   // NW brass cauldron
      [[535, 470], [600, 470], [600, 540], [535, 540]],   // NE brass cauldron
      [[155, 705], [220, 705], [220, 775], [155, 775]],   // SW brass cauldron
      [[535, 705], [600, 705], [600, 775], [535, 775]],   // SE brass cauldron
    ],
    portals: [
      { id: 'pt_r7dawn_r7', label: 'Xuống Đỉnh Huyết Đàn', x: 405, y: 1265, r: 48, toScene: 'region7', spawnX: 380, spawnY: 435, color: '#c084fc' },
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
 * Multi-hop BFS route finder across all connected local maps & sub-maps.
 * Returns ordered array of portals from `fromSceneId` to `toSceneId`, or `null` if no unlocked path exists.
 */
export function findSceneRoute(fromSceneId, toSceneId, isRegionUnlockedFn = null) {
  if (!fromSceneId || !toSceneId || fromSceneId === toSceneId) return [];
  const visited = new Set([fromSceneId]);
  const queue = [{ sceneId: fromSceneId, path: [] }];
  while (queue.length > 0) {
    const { sceneId, path } = queue.shift();
    const portals = getScenePortals(sceneId);
    for (let i = 0; i < portals.length; i++) {
      const pt = portals[i];
      if (!pt.toScene || visited.has(pt.toScene)) continue;
      if (pt.reqRegion && typeof isRegionUnlockedFn === 'function' && !isRegionUnlockedFn(pt.reqRegion)) {
        continue;
      }
      const nextPath = [...path, pt];
      if (pt.toScene === toSceneId) return nextPath;
      visited.add(pt.toScene);
      queue.push({ sceneId: pt.toScene, path: nextPath });
    }
  }
  return null;
}

/**
 * Returns the exact next portal on `fromSceneId` along the shortest unlocked route toward `toSceneId`.
 */
export function findNextPortalToward(fromSceneId, toSceneId, isRegionUnlockedFn = null) {
  const route = findSceneRoute(fromSceneId, toSceneId, isRegionUnlockedFn);
  return route && route.length > 0 ? route[0] : null;
}

/**
 * Checks whether (x, y) is walkable with a circular foot footprint of `footRadius` (unified 12px default).
 * Returns `null` if `sceneId` does not have a polygon navmesh (e.g. `world`, `dynamic`).
 */
export function isWalkablePoint(sceneId, x, y, footRadius = 12, bounds = null) {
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

export function hasLineOfSight(sceneId, x1, y1, x2, y2, footRadius = 12, bounds = null) {
  const dist = Math.hypot(x2 - x1, y2 - y1);
  if (dist < 1) return true;
  const steps = Math.max(2, Math.ceil(dist / 10));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t;
    if (isWalkablePoint(sceneId, px, py, footRadius, bounds) === false) return false;
  }
  return true;
}

const GRID_CELL = 20;
const NAV_FOOT_RADIUS = 12;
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
      if (isWalkablePoint(sceneId, wx, wy, NAV_FOOT_RADIUS, bounds)) {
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
  for (let rad = 1; rad <= 14; rad++) {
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
 * Unified 20px-Grid A* pathfinder (12px foot clearance, corner-cut prevention,
 * string-pulling smoothing, and graceful closest-reachable fallback without clipping walls).
 */
export function findPath(sceneId, sx, sy, gx, gy, bounds = null) {
  const nav = MAP_NAV_DATA[sceneId];
  if (!nav) return [{ x: gx, y: gy }];

  const safeStart = nearestWalkablePoint(sceneId, sx, sy, NAV_FOOT_RADIUS, 160, bounds);
  const safeGoal = nearestWalkablePoint(sceneId, gx, gy, NAV_FOOT_RADIUS, 240, bounds);
  if (hasLineOfSight(sceneId, safeStart.x, safeStart.y, safeGoal.x, safeGoal.y, NAV_FOOT_RADIUS, bounds)) {
    return [safeGoal];
  }

  const grid = getNavGrid(sceneId, bounds);
  const { minX, minY, cols, rows, data } = grid;
  const sc = Math.floor((safeStart.x - minX) / GRID_CELL);
  const sr = Math.floor((safeStart.y - minY) / GRID_CELL);
  const gc = Math.floor((safeGoal.x - minX) / GRID_CELL);
  const gr = Math.floor((safeGoal.y - minY) / GRID_CELL);

  const startIdx = findNearestWalkableCell(grid, sc, sr);
  const goalIdx = findNearestWalkableCell(grid, gc, gr);
  if (startIdx < 0 || goalIdx < 0) return [safeStart];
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
  const startH = heur(startIdx);
  fScore[startIdx] = startH;
  const open = [startIdx];
  inOpen[startIdx] = 1;

  const DIRS = [
    [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
    [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414],
  ];

  let found = false;
  let closestIdx = startIdx;
  let closestH = startH;
  let iter = 0;
  const MAX_ITER = 6500;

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
      closestIdx = cur;
      break;
    }
    closed[cur] = 1;

    const curH = heur(cur);
    if (curH < closestH) {
      closestH = curH;
      closestIdx = cur;
    }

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

  const endIdx = found ? goalIdx : closestIdx;
  if (endIdx === startIdx) return [safeStart];

  // Reconstruct raw cell path
  const rawPts = [];
  let cur = endIdx;
  while (cur !== -1 && cur !== startIdx) {
    const c = cur % cols;
    const r = (cur - c) / cols;
    rawPts.push({ x: minX + (c + 0.5) * GRID_CELL, y: minY + (r + 0.5) * GRID_CELL });
    cur = cameFrom[cur];
  }
  rawPts.reverse();
  if (found && rawPts.length > 0) {
    rawPts[rawPts.length - 1] = safeGoal;
  }

  // String-pulling smoothing with exact NAV_FOOT_RADIUS so player never snags corners
  const smooth = [];
  let anchor = safeStart;
  let idx = 0;
  while (idx < rawPts.length) {
    let furthest = idx;
    for (let j = rawPts.length - 1; j > idx; j--) {
      if (hasLineOfSight(sceneId, anchor.x, anchor.y, rawPts[j].x, rawPts[j].y, NAV_FOOT_RADIUS, bounds)) {
        furthest = j;
        break;
      }
    }
    smooth.push(rawPts[furthest]);
    anchor = rawPts[furthest];
    idx = furthest + 1;
  }
  return smooth.length ? smooth : [safeStart];
}
