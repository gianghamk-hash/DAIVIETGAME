/**
 * DAIVIETGAME v2.5.0 — Full-Screen Vertical 2D Top-Down Overworld Engine
 * Wave 3 + v2.5.0: Dedicated Side-Activity Chibi NPCs across all 5 main regions + Ch.6–7,
 * Đại Bản Đồ Thế Giới with Story-Progression Unlock & Dynamic Fog of War.
 */
import { SceneDirector, SCENES } from './SceneDirector.js';
import { ALL_CHIBI_KEYS, heroCostumeForChapter, regionForChapter } from './EpisodeMapDirector.js';
import { REGION_UNLOCK_CHAPTER } from '../data/sideActivities.js';
import { isWalkablePoint, nearestWalkablePoint, findPath, getScenePortals, findNextPortalToward } from './MapNavigation.js';
import { AMBIENT_NPCS_BY_SCENE, getAmbientBarks } from '../data/AmbientNpcData.js';
import { getSceneCampfire } from './directors/CompanionSoulDirector.js';
import { renderAtmosphereGround, renderAtmosphereSky } from './MapAtmosphere.js';

export const SCENE_FACILITIES = {
  // VÙNG 1: Quán Rồng Lửa (Độc quyền: Thợ Bảy Lò Rèn · Quán Chủ Bầu Cua · Bà Tư Lửa Trại · Bảng Truy Nã)
  inn: [
    { id: 'npc_baucua', sprite: 'quan_chu', name: 'Quán Chủ · Bầu Cua', badge: 'BẦU CUA', cta: 'Gặp Quán Chủ · Sới Bầu Cua', action: 'view:baucua', color: '#f59e0b', x: 325, y: 435 },
    { id: 'npc_camp', sprite: 'ba_tu', name: 'Bà Tư · Lửa Trại & Trận Pháp', badge: 'LỬA TRẠI', cta: 'Nấu Ăn Lửa Trại & Bày Trận Pháp', action: 'view:camp', color: '#f97316', x: 428, y: 560 },
    { id: 'npc_bounty', sprite: 'vu_binh', name: 'Bảng Truy Nã · Dân Làng', badge: 'TRUY NÃ', cta: 'Xem Bảng Truy Nã & Ủy Thác Dân Làng', action: 'view:bounties', color: '#ef4444', x: 625, y: 515 },
    { id: 'fac_portal', name: 'Cổng Ra Thế Giới', badge: 'THẾ GIỚI', cta: 'Ra Đại Bản Đồ Thế Giới', action: 'portal', color: '#a78bfa', x: 355, y: 905 },
  ],
  arena: [
    { id: 'fac_portal', name: 'Cổng Ra Thế Giới', badge: 'THẾ GIỚI', cta: 'Ra Đại Bản Đồ Thế Giới', action: 'portal', color: '#a78bfa', x: 1055, y: 785 },
  ],
  forge: [
    { id: 'npc_forge', sprite: 'tho_bay', name: 'Thợ Bảy · Lò Rèn', badge: 'LÒ RÈN', cta: 'Gặp Thợ Bảy · Cường Hóa & Trang Bị 6 Ô', action: 'view:equipment', color: '#fb923c', x: 470, y: 600 },
    { id: 'fac_portal', name: 'Cổng Ra Thế Giới', badge: 'THẾ GIỚI', cta: 'Ra Đại Bản Đồ Thế Giới', action: 'portal', color: '#a78bfa', x: 265, y: 865 },
  ],
  bamboo: [
    { id: 'fac_portal', name: 'Cổng Ra Thế Giới', badge: 'THẾ GIỚI', cta: 'Ra Đại Bản Đồ Thế Giới', action: 'portal', color: '#a78bfa', x: 1555, y: 165 },
  ],
  east_pass: [
    { id: 'fac_portal', name: 'Cổng Ra Thế Giới', badge: 'THẾ GIỚI', cta: 'Ra Đại Bản Đồ Thế Giới', action: 'portal', color: '#a78bfa', x: 1705, y: 695 },
  ],
  // VÙNG 2: Ngũ Đại Võ Viện (Độc quyền: Sơn Quân Tâm Pháp · Đạo Tĩnh Lôi Đài · Vũ Bình Sổ Án)
  region2: [
    { id: 'npc_sect', sprite: 'son_quan', name: 'Sơn Quân · Ngũ Viện', badge: 'TÂM PHÁP', cta: 'Gặp Chưởng Môn · Ngũ Đại Tâm Pháp', action: 'view:sect_master', color: '#34d399', x: 255, y: 515 },
    { id: 'npc_arena', sprite: 'dao_tinh', name: 'Đạo Tĩnh · Lôi Đài Luận Võ', badge: 'LÔI ĐÀI', cta: 'Lên Lôi Đài Luận Võ & Leo Hạng', action: 'view:arena', color: '#f59e0b', x: 545, y: 685 },
    { id: 'npc_codex', sprite: 'vu_binh', name: 'Vũ Bình · Sổ Án', badge: 'SỔ ÁN', cta: 'Gặp Sứ Giả Vũ Bình · Sổ Án & Đồ Giám', action: 'view:codex', color: '#38bdf8', x: 315, y: 845 },
    { id: 'fac_portal', name: 'Cổng Ra Thế Giới', badge: 'THẾ GIỚI', cta: 'Ra Đại Bản Đồ Thế Giới', action: 'portal', color: '#a78bfa', x: 455, y: 1120 },
  ],
  region2_hall: [
    { id: 'fac_portal', name: 'Cổng Ra Thế Giới', badge: 'THẾ GIỚI', cta: 'Ra Đại Bản Đồ Thế Giới', action: 'portal', color: '#a78bfa', x: 565, y: 765 },
  ],
  region2_mountain: [
    { id: 'fac_portal', name: 'Cổng Ra Thế Giới', badge: 'THẾ GIỚI', cta: 'Ra Đại Bản Đồ Thế Giới', action: 'portal', color: '#a78bfa', x: 135, y: 1065 },
  ],
  // VÙNG 3: Kinh Thành Thăng Long (Độc quyền: Chú Tễu Vòng Quay · Tiêu Sư Áp Tiêu)
  region3: [
    { id: 'npc_gacha', sprite: 'chu_teu', name: 'Chú Tễu · Vòng Quay', badge: 'VÒNG QUAY', cta: 'Vòng Quay Nhân Vật & Trang Bị', action: 'view:gacha', color: '#fbbf24', x: 445, y: 585 },
    { id: 'npc_escort', sprite: 'nguoi_danh_xe', name: 'Tiêu Sư · Áp Tiêu Đường Dài', badge: 'ÁP TIÊU', cta: 'Nhận Chuyến Áp Tiêu Đường Dài', action: 'view:escort', color: '#eab308', x: 537, y: 727 },
    { id: 'fac_portal', name: 'Bến Thuyền Thế Giới', badge: 'THẾ GIỚI', cta: 'Ra Đại Bản Đồ Thế Giới', action: 'portal', color: '#a78bfa', x: 425, y: 920 },
  ],
  region3_vault: [
    { id: 'fac_portal', name: 'Cổng Ra Thế Giới', badge: 'THẾ GIỚI', cta: 'Ra Đại Bản Đồ Thế Giới', action: 'portal', color: '#a78bfa', x: 165, y: 1035 },
  ],
  region3_dock: [
    { id: 'fac_portal', name: 'Bến Thuyền Thế Giới', badge: 'THẾ GIỚI', cta: 'Ra Đại Bản Đồ Thế Giới', action: 'portal', color: '#a78bfa', x: 155, y: 985 },
  ],
  region3_prison: [
    { id: 'fac_portal', name: 'Cổng Ra Thế Giới', badge: 'THẾ GIỚI', cta: 'Ra Đại Bản Đồ Thế Giới', action: 'portal', color: '#a78bfa', x: 205, y: 935 },
  ],
  // VÙNG 4: Sông Hồng & Đèo (Độc quyền: Lão Ngư Câu Cá · Đường Môn Mê Cung Mật Khố)
  region4: [
    { id: 'npc_fishing', sprite: 'bau_rach', name: 'Lão Ngư · Câu Cá', badge: 'CÂU CÁ', cta: 'Gặp Lão Ngư · Câu Cá Sông Hồng', action: 'view:fishing', color: '#38bdf8', x: 475, y: 525 },
    { id: 'npc_maze', sprite: 'ngu_vien', name: 'Mật Khố Vân Đồn · Mê Cung', badge: 'MÊ CUNG', cta: 'Gặp Đường Môn Thủ Vệ · Mê Cung Mật Khố', action: 'view:maze', color: '#c084fc', x: 255, y: 475 },
    { id: 'fac_portal', name: 'Bến Đá Thế Giới', badge: 'THẾ GIỚI', cta: 'Ra Đại Bản Đồ Thế Giới', action: 'portal', color: '#a78bfa', x: 355, y: 705 },
  ],
  region4_haivan: [
    { id: 'fac_portal', name: 'Cổng Ra Thế Giới', badge: 'THẾ GIỚI', cta: 'Ra Đại Bản Đồ Thế Giới', action: 'portal', color: '#a78bfa', x: 235, y: 645 },
  ],
  region4_bacgiang: [
    { id: 'fac_portal', name: 'Bến Thuyền Thế Giới', badge: 'THẾ GIỚI', cta: 'Ra Đại Bản Đồ Thế Giới', action: 'portal', color: '#a78bfa', x: 378, y: 1245 },
  ],
  // VÙNG 5: Biên Ải Chi Lăng (Độc quyền: Tướng Quân Boss Tuần)
  region5: [
    { id: 'npc_boss', sprite: 'thiet_giap_linh', name: 'Tướng Quân · Boss Tuần', badge: 'BOSS TUẦN', cta: 'Mở Đài Khiêu Chiến Boss Tuần', action: 'view:weekly_boss', color: '#f87171', x: 360, y: 620 },
    { id: 'fac_portal', name: 'Cổng Ra Thế Giới', badge: 'THẾ GIỚI', cta: 'Ra Đại Bản Đồ Thế Giới', action: 'portal', color: '#a78bfa', x: 525, y: 1055 },
  ],
  region5_refuge: [
    { id: 'fac_portal', name: 'Cổng Ra Thế Giới', badge: 'THẾ GIỚI', cta: 'Ra Đại Bản Đồ Thế Giới', action: 'portal', color: '#a78bfa', x: 378, y: 1235 },
  ],
  region5_supply: [
    { id: 'fac_portal', name: 'Cổng Ra Thế Giới', badge: 'THẾ GIỚI', cta: 'Ra Đại Bản Đồ Thế Giới', action: 'portal', color: '#a78bfa', x: 365, y: 1255 },
  ],
  // VÙNG 6: Hẻm Núi Đỏ (Độc quyền: Hùng Côn Đại Hiệp · Tháp Thí Luyện 100 Tầng tưởng nhớ Bạch Sơn)
  region6: [
    { id: 'npc_tower', sprite: 'companion_58', name: 'Hùng Côn · Tháp 100 Tầng', badge: 'THÁP 100', cta: 'Gặp Hùng Côn · Tháp Thí Luyện 100 Tầng', action: 'view:tower', color: '#c084fc', x: 501, y: 581 },
    { id: 'fac_portal', name: 'Cổng Ra Thế Giới', badge: 'THẾ GIỚI', cta: 'Ra Đại Bản Đồ Thế Giới', action: 'portal', color: '#a78bfa', x: 485, y: 975 },
  ],
  region6_command: [
    { id: 'fac_portal', name: 'Cổng Ra Thế Giới', badge: 'THẾ GIỚI', cta: 'Ra Đại Bản Đồ Thế Giới', action: 'portal', color: '#a78bfa', x: 465, y: 985 },
  ],
  // VÙNG 7: Đỉnh Tây Bắc (Độc quyền: Nguyệt Linh Ngũ Hành Các)
  region7: [
    { id: 'npc_elem_tower', sprite: 'nguyet_linh', name: 'Nguyệt Linh · Ngũ Hành Các', badge: 'NGŨ HÀNH', cta: 'Vào Ngũ Hành Các (5 Tháp Hệ)', action: 'view:elem_tower', color: '#22c55e', x: 385, y: 560 },
    { id: 'fac_portal', name: 'Cổng Ra Thế Giới', badge: 'THẾ GIỚI', cta: 'Ra Đại Bản Đồ Thế Giới', action: 'portal', color: '#a78bfa', x: 495, y: 845 },
  ],
  region7_dawn: [
    { id: 'fac_portal', name: 'Cổng Ra Thế Giới', badge: 'THẾ GIỚI', cta: 'Ra Đại Bản Đồ Thế Giới', action: 'portal', color: '#a78bfa', x: 235, y: 1115 },
  ],
  world: [
    { id: 'gate_r1', name: 'Quán Rồng Lửa · Lò Rèn · Lửa Trại · Bầu Cua · Truy Nã', badge: 'VÙNG 1 · CH.1', cta: 'Vào Vùng 1 (Lò Rèn · Bầu Cua · Lửa Trại · Truy Nã)', action: 'enter:inn', regionId: 'inn', color: '#f59e0b', x: 238, y: 1632 },
    { id: 'gate_r2', name: 'Ngũ Đại Võ Viện · Tâm Pháp · Lôi Đài · Sổ Án', badge: 'VÙNG 2 · CH.2–5', cta: 'Vào Vùng 2 (Tâm Pháp · Lôi Đài · Sổ Án)', action: 'enter:region2', regionId: 'region2', color: '#34d399', x: 778, y: 1594 },
    { id: 'gate_r3', name: 'Kinh Thành Thăng Long · Vòng Quay · Áp Tiêu', badge: 'VÙNG 3 · CH.6–9', cta: 'Vào Vùng 3 (Chú Tễu Vòng Quay · Tiêu Sư Áp Tiêu)', action: 'enter:region3', regionId: 'region3', color: '#fbbf24', x: 454, y: 1190 },
    { id: 'gate_r4', name: 'Sông Hồng & Đèo · Câu Cá · Mê Cung', badge: 'VÙNG 4 · CH.10–14', cta: 'Vào Vùng 4 (Lão Ngư Câu Cá · Mê Cung)', action: 'enter:region4', regionId: 'region4', color: '#38bdf8', x: 864, y: 1075 },
    { id: 'gate_r5', name: 'Biên Ải Chi Lăng · Đài Boss Tuần', badge: 'VÙNG 5 · CH.15–19', cta: 'Vào Vùng 5 (Đài Boss Tuần)', action: 'enter:region5', regionId: 'region5', color: '#fb923c', x: 292, y: 710 },
    { id: 'gate_r6', name: 'Hẻm Núi Đỏ · Tháp Thí Luyện 100 Tầng', badge: 'VÙNG 6 · CH.20–22', cta: 'Vào Vùng 6 (Tháp Thí Luyện 100 Tầng)', action: 'enter:region6', regionId: 'region6', color: '#f87171', x: 734, y: 538 },
    { id: 'gate_r7', name: 'Đỉnh Tây Bắc · Ngũ Hành Các', badge: 'VÙNG 7 · CH.23–28', cta: 'Vào Vùng 7 (Ngũ Hành Các 5 Hệ)', action: 'enter:region7', regionId: 'region7', color: '#c084fc', x: 400, y: 250 },
  ],
  dynamic: [
    { id: 'fac_portal', name: 'Cổng Ra Thế Giới', badge: 'THẾ GIỚI', cta: 'Ra Đại Bản Đồ Thế Giới', action: 'portal', color: '#a78bfa', x: 735, y: 755 },
  ],
  free_roam: [
    { id: 'npc_baucua', sprite: 'quan_chu', name: 'Quán Chủ · Bầu Cua', badge: 'BẦU CUA', cta: 'Gặp Quán Chủ · Sới Bầu Cua', action: 'view:baucua', color: '#f59e0b', x: 325, y: 435 },
    { id: 'npc_camp', sprite: 'ba_tu', name: 'Bà Tư · Lửa Trại & Trận Pháp', badge: 'LỬA TRẠI', cta: 'Nấu Ăn Lửa Trại & Bày Trận Pháp', action: 'view:camp', color: '#f97316', x: 428, y: 560 },
    { id: 'npc_bounty', sprite: 'vu_binh', name: 'Bảng Truy Nã · Dân Làng', badge: 'TRUY NÃ', cta: 'Xem Bảng Truy Nã & Ủy Thác Dân Làng', action: 'view:bounties', color: '#ef4444', x: 625, y: 515 },
    { id: 'fac_portal', name: 'Cổng Ra Thế Giới', badge: 'THẾ GIỚI', cta: 'Ra Đại Bản Đồ Thế Giới', action: 'portal', color: '#a78bfa', x: 355, y: 905 },
  ],
};

const CHIBI_KEYS = ALL_CHIBI_KEYS;

export class OverworldEngine {
  constructor(canvas, audio, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false }) || canvas.getContext('2d');
    this.audio = audio;
    this.cb = callbacks;

    this.director = new SceneDirector();
    this.paused = false;
    this.zoomLevel = 1.18; // continuous multiplier over cover zoom [0.58 .. 3.10]
    this._pointers = new Map();
    this._pinchDist = 0;
    this.viewW = 412;
    this.viewH = 820;
    this.dpr = 1;
    this._wasCutscene = false;

    this.player = {
      x: 385,
      y: 710,
      z: 0,
      alpha: 1,
      speed: 255,
      facingX: 1,
      walkPhase: 0,
      target: null,
      clickRipple: null,
    };

    this.cam = { x: this.player.x, y: this.player.y, zoom: 1.0 };
    this.joy = { active: false, startX: 0, startY: 0, curX: 0, curY: 0, moved: false, id: null };
    this.keys = new Set();
    this.followers = [];
    this.playerTrail = [];
    this.freeTravelSceneId = null;
    this._playerIdleTime = 0;
    this.banter = {
      active: null,
      cooldown: 2.6,
      recentIds: [],
    };
    this.fogReveals = new Map();
    this._pendingFogReveals = new Set();
    this.portalCooldown = 0;
    this._lockedPortalToastCd = 0;
    this.ambientNpcs = [];
    this._ambientSceneId = null;
    this.footParticles = [];
    this._stepAccum = 0;
    this.portalTransition = { alpha: 0, hold: 0, label: '' };
    this._nearCampfire = null;

    const MAP_VER = '2.62.0';
    this._mapUrls = {
      ch1: `./assets/images/maps/map_ch1.webp?v=${MAP_VER}`,
      filmset: `./assets/images/maps/map_ch1_filmset.webp?v=${MAP_VER}`,
      forge: `./assets/images/maps/map_ch1_forge.webp?v=${MAP_VER}`,
      r2: `./assets/images/maps/map_r2_academy.webp?v=${MAP_VER}`,
      r2_hall: `./assets/images/maps/map_r2_hall.webp?v=${MAP_VER}`,
      r2_mountain: `./assets/images/maps/map_r2_mountain.webp?v=${MAP_VER}`,
      r3: `./assets/images/maps/map_r3_thanglong.webp?v=${MAP_VER}`,
      r3_vault: `./assets/images/maps/map_r3_vault.webp?v=${MAP_VER}`,
      r3_prison: `./assets/images/maps/map_r3_prison.webp?v=${MAP_VER}`,
      r3_dock: `./assets/images/maps/map_r3_dock.webp?v=${MAP_VER}`,
      r4: `./assets/images/maps/map_r4_riverpass.webp?v=${MAP_VER}`,
      r4_haivan: `./assets/images/maps/map_r4_haivan.webp?v=${MAP_VER}`,
      r4_bacgiang: `./assets/images/maps/map_r4_bacgiang.webp?v=${MAP_VER}`,
      r5: `./assets/images/maps/map_r5_bordercamp.webp?v=${MAP_VER}`,
      r5_refuge: `./assets/images/maps/map_r5_refuge.webp?v=${MAP_VER}`,
      r5_supply: `./assets/images/maps/map_r5_supply.webp?v=${MAP_VER}`,
      r6: `./assets/images/maps/map_r6_redcanyon.webp?v=${MAP_VER}`,
      r6_command: `./assets/images/maps/map_r6_command.webp?v=${MAP_VER}`,
      r7: `./assets/images/maps/map_r7_bloodmoon.webp?v=${MAP_VER}`,
      r7_dawn: `./assets/images/maps/map_r7_dawn.webp?v=${MAP_VER}`,
      world: `./assets/images/maps/map_world_daiviet.webp?v=${MAP_VER}`,
    };
    this.maps = {};
    this._loadMap('ch1');
    this.mapImg = this.maps.ch1;

    this.treasureSprites = {};
    for (const [tk, tUrl] of [
      ['chest', `./assets/images/v900/supply_chest.webp?v=${MAP_VER}`],
      ['herb', `./assets/images/v900/loot_herb.webp?v=${MAP_VER}`],
    ]) {
      const im = new Image();
      im.decoding = 'async';
      im.src = tUrl;
      this.treasureSprites[tk] = im;
    }

    this.chibi = {};
    for (const k of CHIBI_KEYS) {
      const im = new Image();
      im.decoding = 'async';
      im.src = `./assets/images/chibi/${k}.webp?v=2.51`;
      this.chibi[k] = im;
    }

    this.sparks = Array.from({ length: 22 }, () => ({
      x: (Math.random() - 0.5) * 26,
      y: -Math.random() * 34,
      vy: 18 + Math.random() * 24,
      vx: (Math.random() - 0.5) * 14,
      life: Math.random(),
      size: 2 + Math.random() * 2.3,
    }));
    this.leaves = Array.from({ length: 18 }, () => ({
      nx: Math.random(),
      ny: Math.random(),
      vx: -0.012 - Math.random() * 0.014,
      vy: 0.008 + Math.random() * 0.012,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 2,
      size: 4 + Math.random() * 3.5,
      isGlow: Math.random() < 0.42,
    }));
    this.koiFish = [
      { cx: 705, cy: 105, rx: 32, ry: 15, speed: 0.7, phase: 0.2, color: '#f26532' },
      { cx: 755, cy: 135, rx: 22, ry: 13, speed: -0.6, phase: 2.1, color: '#fff4e0' },
      { cx: 265, cy: 845, rx: 42, ry: 17, speed: 0.55, phase: 1.0, color: '#f07b2e' },
      { cx: 155, cy: 875, rx: 32, ry: 14, speed: -0.65, phase: 4.2, color: '#ffd166' },
      { cx: 485, cy: 745, rx: 24, ry: 11, speed: 0.8, phase: 3.1, color: '#f26532' },
    ];

    this.bindInput();
    this._resizeRaf = 0;
    const onResize = () => {
      if (this._resizeRaf) return;
      this._resizeRaf = requestAnimationFrame(() => {
        this._resizeRaf = 0;
        this.resize();
      });
    };
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', onResize, { passive: true });
    this.resize();
  }

  isRegionUnlocked(regionId) {
    if (!regionId) return true;
    return this.cb?.isRegionUnlocked ? Boolean(this.cb.isRegionUnlocked(regionId)) : true;
  }

  getActiveScene() {
    return this.director.scene;
  }

  getActiveMapImg() {
    const key = this.director.scene?.mapKey || 'ch1';
    if (key === 'dynamic') {
      const ep = this.cb?.getEpisode?.();
      if (ep?.sceneUrl) {
        if (!this.maps._dyn) this.maps._dyn = new Map();
        const url = ep.sceneUrl.startsWith('./') || ep.sceneUrl.startsWith('http') ? ep.sceneUrl : `./${ep.sceneUrl}`;
        let im = this.maps._dyn.get(url);
        if (!im) {
          im = new Image();
          im.src = url;
          this.maps._dyn.set(url, im);
        }
        return im;
      }
    }
    return this._loadMap(key) || this.maps.ch1;
  }

  _loadMap(key) {
    const url = this._mapUrls?.[key];
    if (!url) return this.maps.ch1;
    if (!this.maps[key]) {
      const im = new Image();
      im.decoding = 'async';
      im.onerror = () => {
        if (key !== 'ch1' && !im._fallbackTried) {
          im._fallbackTried = true;
          im.src = './assets/images/maps/map_ch1.webp';
        }
      };
      im.src = url;
      this.maps[key] = im;
    }
    return this.maps[key];
  }

  isBlocked(x, y, footRadius = 12) {
    const sc = this.getActiveScene();
    const b = sc.bounds;
    if (x < b.minX || x > b.maxX || y < b.minY || y > b.maxY) return true;
    const navOk = isWalkablePoint(sc.id, x, y, footRadius, b);
    if (navOk !== null) return !navOk;
    for (const o of sc.obstacles || []) {
      if (x + footRadius > o.x && x - footRadius < o.x + o.w && y + footRadius > o.y && y - footRadius < o.y + o.h) return true;
    }
    return false;
  }

  setWalkTarget(gx, gy, meta = {}) {
    const sc = this.getActiveScene();
    const b = sc.bounds;
    const clampedX = Math.max(b.minX + 6, Math.min(b.maxX - 6, gx));
    const clampedY = Math.max(b.minY + 6, Math.min(b.maxY - 6, gy));
    const waypoints = findPath(sc.id, this.player.x, this.player.y, clampedX, clampedY, b);
    const last = waypoints[waypoints.length - 1] || { x: clampedX, y: clampedY };
    this.player.target = {
      x: last.x,
      y: last.y,
      waypoints,
      idx: 0,
      interactId: meta.interactId || null,
      propId: meta.propId || null,
      facilityId: meta.facilityId || null,
      portalId: meta.portalId || null,
      ambientId: meta.ambientId || null,
    };
    this.player.clickRipple = { x: meta.rippleX ?? last.x, y: meta.rippleY ?? last.y, t: 0 };
  }

  syncEpisode(ep, opts = {}) {
    this.player.z = 0;
    this.player.alpha = 1;
    this.player.knocked = false;
    this.player.alert = null;
    const res = this.director.setupEpisode(ep, this.player, opts);
    if (res?.sceneChanged) this.portalCooldown = 1.1;
    if (!this.director.isCutsceneActive()) {
      const sc = this.getActiveScene();
      if (this.isBlocked(this.player.x, this.player.y, 12)) {
        const safe = nearestWalkablePoint(sc.id, this.player.x, this.player.y, 12, 220, sc.bounds);
        this.player.x = safe.x;
        this.player.y = safe.y;
      }
    }
    this.syncAmbientNpcs(true);
    if (opts.snapCamera || res?.sceneChanged) {
      this.cam.zoom = this.targetZoom();
      const clamped = this.clampCamera(this.player.x, this.player.y, this.cam.zoom);
      this.cam.x = clamped.x;
      this.cam.y = clamped.y;
    }
  }

  focusSpeaker(speakerName) {
    this.director.onDialogueSpeaker(speakerName, this.player);
  }

  clearSpeaker() {
    this.director.clearDialogueSpeaker();
  }

  clearStoryStage() {
    this.director.actors = [];
    this.director.props = [];
    this.director.triggerZone = null;
    this.director.ambientTrigger = null;
    this.director.targetNpc = null;
    this.director.epId = null;
  }

  getTrackerHint() {
    return this.director.trackerHint || 'Chạm để tự dẫn đường tới mục tiêu';
  }

  playPostBattle(epId, onDone) {
    this.director.playPostBattle(epId, this.player, this.audio, onDone);
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const rect = this.canvas.getBoundingClientRect?.();
    this.viewW = Math.max(240, Math.round(rect?.width || this.canvas.clientWidth || window.innerWidth));
    this.viewH = Math.max(320, Math.round(rect?.height || this.canvas.clientHeight || Math.max(460, window.innerHeight - 114)));
    this.canvas.width = Math.round(this.viewW * this.dpr);
    this.canvas.height = Math.round(this.viewH * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = 'high';
  }

  targetZoom() {
    const sc = this.getActiveScene();
    const cb = sc.camBounds;
    const camW = cb.maxX - cb.minX;
    const camH = cb.maxY - cb.minY;
    const cover = Math.max(this.viewW / camW, this.viewH / camH);
    const mul = Math.max(0.58, Math.min(3.10, this.zoomLevel || 1.18));
    return cover * mul;
  }

  clampCamera(fx, fy, zoom) {
    const cb = this.getActiveScene().camBounds;
    const camW = cb.maxX - cb.minX;
    const camH = cb.maxY - cb.minY;
    const halfW = (this.viewW / 2) / zoom;
    const halfH = (this.viewH / 2) / zoom;
    const x = halfW * 2 >= camW
      ? (cb.minX + cb.maxX) / 2
      : Math.max(cb.minX + halfW, Math.min(cb.maxX - halfW, fx));
    const y = halfH * 2 >= camH
      ? (cb.minY + cb.maxY) / 2
      : Math.max(cb.minY + halfH, Math.min(cb.maxY - halfH, fy));
    return { x, y };
  }

  setZoomLevel(val) {
    this.zoomLevel = Math.max(0.58, Math.min(3.10, Number(val) || 1.18));
    return this.zoomLevel;
  }

  zoomIn(step = 0.22) {
    return this.setZoomLevel(this.zoomLevel + step);
  }

  zoomOut(step = 0.22) {
    return this.setZoomLevel(this.zoomLevel - step);
  }

  screenToWorld(sx, sy) {
    return {
      x: this.cam.x + (sx - this.viewW / 2) / this.cam.zoom,
      y: this.cam.y + (sy - this.viewH / 2) / this.cam.zoom,
    };
  }

  walkToObjective(ep) {
    if (this.director.isCutsceneActive()) return;
    const curSceneId = this.getActiveScene()?.id;
    const epSceneId = ep ? this.director.getEpisodeSceneId(ep) : null;
    const SUB_TO_PARENT = {
      forge: 'inn', arena: 'inn', bamboo: 'inn', east_pass: 'inn', filmset: 'inn',
      region2_hall: 'region2', region2_mountain: 'region2',
      region3_vault: 'region3', region3_dock: 'region3', region3_prison: 'region3',
      region4_haivan: 'region4', region4_bacgiang: 'region4',
      region5_refuge: 'region5', region5_supply: 'region5',
      region6_command: 'region6',
      region7_dawn: 'region7',
    };

    if (curSceneId === 'world' && epSceneId) {
      const targetRegion = SUB_TO_PARENT[epSceneId] || epSceneId;
      const gate = (SCENE_FACILITIES.world || []).find((f) => f.regionId === targetRegion);
      if (gate) {
        this.walkToFacility(gate);
        return;
      }
    }

    if (epSceneId && curSceneId && curSceneId !== epSceneId) {
      // 1. Multi-hop BFS route across all connected local sub-maps & main regions
      const nextPortal = findNextPortalToward(curSceneId, epSceneId, (r) => this.isRegionUnlocked(r));
      if (nextPortal) {
        this.walkToPortal(nextPortal);
        return;
      }
      // 2. Fallback: walk to the current scene's World Map exit portal (fac_portal)
      const worldGate = this.getActiveFacilities().find((f) => f.action === 'portal');
      if (worldGate) {
        this.walkToFacility(worldGate);
        return;
      }
    }

    const goal = this.director.getAutoWalkTarget(ep);
    if (!goal) return;
    if (goal.kind === 'npc') {
      this.walkToNpc(goal.npcId);
    } else {
      this.setWalkTarget(goal.x, goal.y, { propId: goal.propId || null, rippleX: goal.x, rippleY: goal.y });
    }
  }

  walkToNpc(npcId) {
    const npc = this.director.getInteractableActors().find((n) => n.id === npcId);
    if (!npc) return;
    if (Math.hypot(this.player.x - npc.x, this.player.y - npc.y) < 112) {
      this.cb.onInteractNpc?.(npc);
      return;
    }
    const ang = Math.atan2(this.player.y - npc.y, this.player.x - npc.x);
    this.setWalkTarget(npc.x + Math.cos(ang) * 62, npc.y + Math.sin(ang) * 62, {
      interactId: npc.id,
      rippleX: npc.x,
      rippleY: npc.y,
    });
  }

  walkToProp(prop) {
    if (!prop) return;
    if (Math.hypot(this.player.x - prop.x, this.player.y - prop.y) < 92) {
      this.cb.onInteractProp?.(prop);
      return;
    }
    this.setWalkTarget(prop.x, prop.y, { propId: prop.id, rippleX: prop.x, rippleY: prop.y });
  }

  setHeroSect(sect, ep = null, hasChosenSect = false, decisions = null) {
    this.heroSect = sect || null;
    this.heroHasChosenSect = Boolean(hasChosenSect);
    this.heroDecisions = decisions || null;
    const targetEp = ep || this.activeEpisode;
    if (targetEp && this.player) {
      this.player.sprite = heroCostumeForChapter(
        targetEp.chapter,
        this.heroSect,
        targetEp.id,
        this.heroHasChosenSect,
        this.heroDecisions,
      );
    }
  }

  _computeRestSlot(idx, total) {
    const facing = this.player.facingX || 1;
    // Fan followers in a clean 1-2 row arc behind Trần Phong so they never stack
    const baseAngle = facing >= 0 ? Math.PI : 0;
    const count = Math.max(1, total);
    const spread = count <= 2 ? 0.58 : (count === 3 ? 0.95 : 1.18);
    const t = count === 1 ? 0 : (idx / (count - 1)) * 2 - 1;
    const angle = baseAngle + t * spread;
    const ring = idx >= 3 ? 108 : 78 + (idx % 2) * 16;
    const rawX = this.player.x + Math.cos(angle) * ring;
    const rawY = this.player.y + Math.sin(angle) * (ring * 0.68) + 10;
    return this._clampWalkable(rawX, rawY);
  }

  _clampWalkable(x, y) {
    const sc = this.getActiveScene();
    const b = sc.bounds;
    const cx = Math.max(b.minX + 10, Math.min(b.maxX - 10, x));
    const cy = Math.max(b.minY + 10, Math.min(b.maxY - 10, y));
    if (!this.isBlocked(cx, cy)) return { x: cx, y: cy };
    // Spiral search for nearest walkable point
    for (let r = 16; r <= 72; r += 14) {
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        const tx = Math.max(b.minX + 10, Math.min(b.maxX - 10, cx + Math.cos(a) * r));
        const ty = Math.max(b.minY + 10, Math.min(b.maxY - 10, cy + Math.sin(a) * r));
        if (!this.isBlocked(tx, ty)) return { x: tx, y: ty };
      }
    }
    return { x: this.player.x, y: this.player.y };
  }

  _resolveFollowerSeparation() {
    const sc = this.getActiveScene();
    const b = sc.bounds;
    const minPlayerDist = 48;
    const minPairDist = 46;
    const minNpcDist = 36;
    const activeActors = this.director.actors || [];

    for (let iter = 0; iter < 3; iter++) {
      // 1. Keep every follower clearly separated from Trần Phong
      for (let i = 0; i < this.followers.length; i++) {
        const f = this.followers[i];
        let dx = f.x - this.player.x;
        let dy = f.y - this.player.y;
        let d = Math.hypot(dx, dy);
        if (d < 0.01) {
          const ang = (i + 1) * 1.25;
          dx = Math.cos(ang);
          dy = Math.sin(ang);
          d = 1;
        }
        if (d < minPlayerDist) {
          const push = minPlayerDist - d;
          const nx = Math.max(b.minX + 8, Math.min(b.maxX - 8, f.x + (dx / d) * push));
          const ny = Math.max(b.minY + 8, Math.min(b.maxY - 8, f.y + (dy / d) * push));
          if (!this.isBlocked(nx, ny)) {
            f.x = nx;
            f.y = ny;
          }
        }
      }

      // 2. Keep every pair of followers separated from each other (zero stacking)
      for (let i = 0; i < this.followers.length; i++) {
        for (let j = i + 1; j < this.followers.length; j++) {
          const a = this.followers[i];
          const c = this.followers[j];
          let dx = c.x - a.x;
          let dy = c.y - a.y;
          let d = Math.hypot(dx, dy);
          if (d < 0.01) {
            const ang = (i + j + 1) * 1.13;
            dx = Math.cos(ang);
            dy = Math.sin(ang);
            d = 1;
          }
          if (d < minPairDist) {
            const half = (minPairDist - d) * 0.52;
            const ux = dx / d;
            const uy = dy / d;
            const ax = Math.max(b.minX + 8, Math.min(b.maxX - 8, a.x - ux * half));
            const ay = Math.max(b.minY + 8, Math.min(b.maxY - 8, a.y - uy * half));
            const cx = Math.max(b.minX + 8, Math.min(b.maxX - 8, c.x + ux * half));
            const cy = Math.max(b.minY + 8, Math.min(b.maxY - 8, c.y + uy * half));
            if (!this.isBlocked(ax, ay)) { a.x = ax; a.y = ay; }
            if (!this.isBlocked(cx, cy)) { c.x = cx; c.y = cy; }
          }
        }
      }

      // 3. Gently keep followers from overlapping standing scene NPCs
      for (let i = 0; i < this.followers.length; i++) {
        const f = this.followers[i];
        for (let k = 0; k < activeActors.length; k++) {
          const npc = activeActors[k];
          const dx = f.x - npc.x;
          const dy = f.y - npc.y;
          const d = Math.hypot(dx, dy);
          if (d > 0.01 && d < minNpcDist) {
            const push = (minNpcDist - d) * 0.6;
            const nx = Math.max(b.minX + 8, Math.min(b.maxX - 8, f.x + (dx / d) * push));
            const ny = Math.max(b.minY + 8, Math.min(b.maxY - 8, f.y + (dy / d) * push));
            if (!this.isBlocked(nx, ny)) { f.x = nx; f.y = ny; }
          }
        }
      }
    }
  }

  setFollowers(list) {
    const prev = new Map(this.followers.map((f) => [f.id, f]));
    const items = (list || []).slice(0, 5);
    const next = items.map((item, idx) => {
      const old = prev.get(item.id);
      const slot = old ? { x: old.x, y: old.y } : this._computeRestSlot(idx, items.length);
      return {
        id: item.id,
        name: item.name,
        sprite: this.chibi[item.sprite] ? item.sprite : 'kha_van',
        x: slot.x,
        y: slot.y,
        facingX: old ? old.facingX : this.player.facingX || 1,
        walkPhase: old ? old.walkPhase : 0,
      };
    });
    const hadNew = next.some((f) => !prev.has(f.id));
    this.followers = next;
    this._resolveFollowerSeparation();
    if (hadNew && !this.banter.active) {
      this.banter.cooldown = Math.min(this.banter.cooldown, 2.2);
    }
    // Clear active banter if one of the speakers left the active squad
    if (this.banter.active) {
      const validIds = new Set(['hero', ...next.map((f) => f.id)]);
      if (!validIds.has(this.banter.active.idA) || !validIds.has(this.banter.active.idB)) {
        this.banter.active = null;
      }
    }
  }

  // v2.51.0: Gather all speaking NPCs & followers into a natural conversation circle beside Trần Phong on walkable floor
  gatherSpeakersForDialogue(lines = []) {
    if (!Array.isArray(lines) || !lines.length) return;
    const sc = this.getActiveScene();
    const b = sc.bounds;
    const spkSet = new Set();
    for (const row of lines) {
      const sp = Array.isArray(row) ? String(row[0] || '') : String(row?.speaker || '');
      const low = sp.trim().toLowerCase();
      if (!low || /^(người kể|trần phong|bạn|hệ thống|dẫn chuyện)$/i.test(low)) continue;
      spkSet.add(low);
    }
    if (!spkSet.size) return;

    const px = this.player.x;
    const py = this.player.y;
    const participants = [];
    const seenIds = new Set();
    const matchesSpeaker = (name) => {
      const n = String(name || '').trim().toLowerCase();
      if (!n) return false;
      for (const s of spkSet) {
        if (n === s || n.includes(s) || s.includes(n)) return true;
      }
      return false;
    };

    for (const a of (this.director?.actors || [])) {
      if (a.knocked || a.alpha <= 0.1) continue;
      if (matchesSpeaker(a.name)) {
        participants.push(a);
        seenIds.add(a.sprite || a.name);
      }
    }
    for (const f of (this.followers || [])) {
      if (seenIds.has(f.sprite || f.name)) continue;
      if (matchesSpeaker(f.name)) {
        participants.push(f);
        seenIds.add(f.sprite || f.name);
      }
    }
    if (!participants.length) return;

    // Position speaking characters in a clean arc 68–94px from Trần Phong on guaranteed walkable floor
    const angles = [-0.45, 0.45, -1.25, 1.25, 2.35, -2.35];
    participants.forEach((actor, idx) => {
      const dist = Math.hypot(actor.x - px, actor.y - py);
      if (dist > 135 || this.isBlocked(actor.x, actor.y)) {
        const baseAng = angles[idx % angles.length];
        let placed = null;
        for (const r of [74, 92, 60, 110]) {
          const tx = Math.max(b.minX + 16, Math.min(b.maxX - 16, px + Math.cos(baseAng) * r));
          const ty = Math.max(b.minY + 16, Math.min(b.maxY - 16, py + Math.sin(baseAng) * r));
          if (!this.isBlocked(tx, ty)) { placed = { x: tx, y: ty }; break; }
        }
        if (placed) {
          actor.x = placed.x;
          actor.y = placed.y;
        }
      }
      actor.facingX = actor.x >= px ? -1 : 1;
    });
    if (participants[0]) {
      this.player.facingX = participants[0].x >= px ? 1 : -1;
    }
  }

  resetFollowersNearPlayer() {
    this.playerTrail = [{ x: this.player.x, y: this.player.y, facingX: this.player.facingX || 1 }];
    const total = this.followers.length;
    this.followers.forEach((f, idx) => {
      const slot = this._computeRestSlot(idx, total);
      f.x = slot.x;
      f.y = slot.y;
      f.facingX = this.player.facingX || 1;
      f.walkPhase = 0;
    });
    this._resolveFollowerSeparation();
    this.banter.active = null;
    this.banter.cooldown = 2.8;
  }

  triggerPartyBanterNow() {
    if (this.paused || this.director.isCutsceneActive()) return false;
    if (this.getActiveScene().id === 'filmset') return false;
    const actorSprites = new Set(this.director.actors.map((a) => a.sprite));
    const vis = this.followers.filter((f) => !actorSprites.has(f.sprite));
    if (!vis.length) return false;
    const memberIds = ['hero', ...vis.map((f) => f.id)];
    const banter = this.cb.onRequestBanter?.(memberIds, this.banter.recentIds);
    if (!banter || !banter.lines || !banter.lines.length) return false;
    this.banter.active = {
      ...banter,
      lineIdx: 0,
      timer: 0,
      gap: 0,
      lineDuration: Math.max(3.2, Math.min(5.2, 1.9 + banter.lines[0].text.length * 0.042)),
    };
    this.banter.recentIds.push(banter.id);
    if (this.banter.recentIds.length > 18) this.banter.recentIds.shift();
    this.banter.cooldown = 7.5 + Math.random() * 6.5;
    return true;
  }

  _updatePartyBanter(dt) {
    if (this.paused || this.director.isCutsceneActive() || this.getActiveScene().id === 'filmset') {
      if (this.director.isCutsceneActive()) this.banter.active = null;
      return;
    }
    const actorSprites = new Set(this.director.actors.map((a) => a.sprite));
    const vis = this.followers.filter((f) => !actorSprites.has(f.sprite));
    if (!vis.length) {
      this.banter.active = null;
      return;
    }

    if (this.banter.active) {
      const b = this.banter.active;
      if (b.gap > 0) {
        b.gap -= dt;
        return;
      }
      b.timer += dt;
      if (b.timer >= b.lineDuration) {
        b.lineIdx += 1;
        if (b.lineIdx >= b.lines.length) {
          const finished = b;
          this.banter.active = null;
          this.banter.cooldown = 7.5 + Math.random() * 6.5;
          this.cb.onBanterComplete?.(finished);
        } else {
          b.timer = 0;
          b.gap = 0.42;
          const nextTxt = b.lines[b.lineIdx].text || '';
          b.lineDuration = Math.max(3.2, Math.min(5.2, 1.9 + nextTxt.length * 0.042));
        }
      }
      return;
    }

    this.banter.cooldown -= dt;
    if (this.banter.cooldown <= 0) {
      const started = this.triggerPartyBanterNow();
      if (!started) this.banter.cooldown = 8;
    }
  }

  getActiveFacilities(opts = {}) {
    const sc = this.getActiveScene();
    if (!sc || sc.id === 'filmset') return [];
    const list = SCENE_FACILITIES[sc.id] || [];
    const seenSprites = new Set();
    const actorSprites = opts.includeHidden
      ? new Set()
      : new Set((this.director.actors || []).map((a) => a.sprite).filter(Boolean));
    return list.filter((f) => {
      if (!f.sprite) return true;
      if (actorSprites.has(f.sprite)) return false;
      if (seenSprites.has(f.sprite)) return false;
      seenSprites.add(f.sprite);
      return true;
    });
  }

  getActivePortals() {
    const sc = this.getActiveScene();
    if (!sc || this.director.isCutsceneActive()) return [];
    return getScenePortals(sc.id);
  }

  getActiveTreasures() {
    const sc = this.getActiveScene();
    if (!sc || sc.id === 'world' || sc.id === 'filmset' || this.director.isCutsceneActive()) return [];
    if (typeof this.cb?.getTreasures !== 'function') return [];
    const list = this.cb.getTreasures(sc.id);
    return Array.isArray(list) ? list : [];
  }

  walkToTreasure(tr) {
    if (!tr) return;
    if (Math.hypot(this.player.x - tr.x, this.player.y - tr.y) < 84) {
      this.cb.onInteractTreasure?.(tr);
      return;
    }
    this.setWalkTarget(tr.x, tr.y, {
      treasureId: tr.id,
      rippleX: tr.x,
      rippleY: tr.y,
    });
  }

  walkToPortal(portal) {
    if (!portal) return;
    if (portal.reqRegion && !this.isRegionUnlocked(portal.reqRegion)) {
      this.cb.onPortalLocked?.(portal);
      return;
    }
    if (Math.hypot(this.player.x - portal.x, this.player.y - portal.y) < (portal.r || 44) + 18) {
      this.triggerPortal(portal);
      return;
    }
    this.setWalkTarget(portal.x, portal.y, {
      portalId: portal.id,
      rippleX: portal.x,
      rippleY: portal.y,
    });
  }

  triggerPortal(portal) {
    if (!portal || this.portalCooldown > 0 || this.director.isCutsceneActive()) return false;
    if (portal.reqRegion && !this.isRegionUnlocked(portal.reqRegion)) {
      if (this._lockedPortalToastCd <= 0) {
        this._lockedPortalToastCd = 2.6;
        this.cb.onPortalLocked?.(portal);
      }
      return false;
    }
    this.portalCooldown = 1.25;
    this.player.target = null;
    this.triggerInkTransition(portal.label || SCENES[portal.toScene]?.label || '');
    if (this.cb.onPortalTransition) {
      this.cb.onPortalTransition(portal);
    } else {
      this.teleportToScene(portal.toScene, { spawnX: portal.spawnX, spawnY: portal.spawnY });
    }
    return true;
  }

  triggerInkTransition(label = '') {
    this.portalTransition = { alpha: 0.92, hold: 0.24, label: String(label || '') };
  }

  walkToFacility(fac) {
    if (!fac) return;
    if (fac.regionId && !this.isRegionUnlocked(fac.regionId)) {
      this.cb.onInteractFacility?.(fac);
      return;
    }
    // If this facility's NPC is currently a story actor on screen, walk to that actor instead of an empty spot
    const storyMatch = fac.sprite
      ? (this.director.actors || []).find((a) => a.sprite === fac.sprite)
      : null;
    const tx = storyMatch ? storyMatch.x : fac.x;
    const ty = storyMatch ? storyMatch.y : fac.y;
    if (Math.hypot(this.player.x - tx, this.player.y - ty) < 96) {
      this.cb.onInteractFacility?.(fac);
      return;
    }
    this.setWalkTarget(tx, ty + 24, {
      facilityId: fac.id,
      rippleX: tx,
      rippleY: ty,
    });
  }

  teleportToScene(sceneId, opts = {}) {
    const sc = SCENES[sceneId];
    if (!sc) return false;
    const DEFAULT_LIGHTING = {
      region7: 'night',
      region3_prison: 'night',
      region6: 'dusk',
      region6_command: 'dusk',
      region3_vault: 'dusk',
      region7_dawn: 'day',
    };
    const LANDMARK_SUBS = {
      inn: 'Bếp lửa sân quán · Cầu gỗ & suối nhỏ Tây Bắc',
      arena: 'Đài bát giác ba bậc thang · Cờ trống hội võ Tây Bắc',
      forge: 'Lò rèn Thợ Bảy · Than hồng, bễ thổi & đe thép',
      bamboo: 'Rừng trúc sau miếu · Lối mòn sương xanh gió núi',
      east_pass: 'Lối núi phía Đông · Đường đèo sang Ngũ Đại Võ Viện',
      region2: 'Sân Ngũ Đại Võ Viện · Đại điện, cầu đá & lôi đài',
      region2_hall: 'Điện Nghị Sự Ngũ Viện · Sân đá & hồ sen hai bên',
      region2_mountain: 'Đường Núi Tây Bắc · Dốc đá quanh co & bến đò xuôi sông',
      region3: 'Kinh Thành Thăng Long · Phố chợ, giếng cổ & bến thuyền',
      region3_vault: 'Mật Các Kho Đông · Giá sách mật tịch & bậc thềm đá',
      region3_dock: 'Bến Sông Chương Dương · Cổng Tam Quan, cây đa & cầu tàu',
      region3_prison: 'Đại Lao Kinh Thành · Hành lang ngục tối & đuốc canh',
      region4: 'Ải Sông Hồng · Đường đá ven sông & bến thủy trại',
      region4_haivan: 'Đỉnh Hải Vân · Đài Cổ Trận giữa mây mù & lư đồng cổ',
      region4_bacgiang: 'Bến Đò Bắc Giang · Ngã tư cửa thành & bến thuyền đông',
      region5: 'Biên Ải Chi Lăng · Doanh trại Thiết Giáp & lửa canh ải',
      region5_refuge: 'Trại Tị Nạn Hậu Tuyến · Ba bếp lửa & lều dân sơ tán',
      region5_supply: 'Rừng Đá Lạng Sơn · Tuyến tiếp tế hẻm núi quanh co',
      region6: 'Hẻm Núi Đỏ · Trận địa Chi Lăng khói lửa hoàng hôn',
      region6_command: 'Đại Doanh Chi Lăng · Lều chỉ huy sa bàn & bát đài lửa',
      region7: 'Đàn Huyết Nguyệt · Đỉnh núi đêm trăng đỏ & huyết vụ',
      region7_dawn: 'Đài Bình Minh Tây Bắc · Bốn vạc đồng & sân đá đón rạng đông',
    };
    this.director.scene = sc;
    this.director.actors = [];
    this.director.props = [];
    this.director.triggerZone = null;
    this.director.lighting = opts.lighting || DEFAULT_LIGHTING[sc.id] || 'day';
    this.director.sceneFade = opts.fromPortal ? 0.65 : 0.85;
    this.director.sceneBanner = {
      text: sc.label,
      sub: opts.bannerSub || LANDMARK_SUBS[sc.id] || 'Tự do khám phá · Di chuyển qua cầu & cổng nối vùng',
      t: 0,
      dur: 2.1,
    };
    const b = sc.bounds;
    const rawX = Number.isFinite(opts.spawnX) ? opts.spawnX : (b.minX + b.maxX) * 0.5;
    const rawY = Number.isFinite(opts.spawnY) ? opts.spawnY : b.minY + (b.maxY - b.minY) * 0.62;
    const safe = nearestWalkablePoint(sc.id, rawX, rawY, 12, 240, b);
    this.player.x = safe.x;
    this.player.y = safe.y;
    this.player.target = null;
    this.portalCooldown = 1.25;
    this.resetFollowersNearPlayer();
    this.syncAmbientNpcs(true);
    const clamped = this.clampCamera(this.player.x, this.player.y, this.targetZoom());
    this.cam.x = clamped.x;
    this.cam.y = clamped.y;
    return true;
  }

  openWorldMap(fromSceneId = null) {
    const sc = SCENES.world;
    if (!sc) return false;
    const prevId = fromSceneId || this.getActiveScene()?.id || 'inn';
    const mapToGate = {
      filmset: 'inn', arena: 'inn', inn: 'inn', forge: 'inn', bamboo: 'inn', east_pass: 'inn', free_roam: 'inn',
      region2: 'region2', region2_hall: 'region2', region2_mountain: 'region2',
      region3: 'region3', region3_vault: 'region3', region3_dock: 'region3', region3_prison: 'region3',
      region4: 'region4', region4_haivan: 'region4', region4_bacgiang: 'region4',
      region5: 'region5', region5_refuge: 'region5', region5_supply: 'region5',
      region6: 'region6', region6_command: 'region6',
      region7: 'region7', region7_dawn: 'region7',
    };
    const gateRegion = mapToGate[prevId] || 'inn';
    const gate = (SCENE_FACILITIES.world || []).find((f) => f.regionId === gateRegion) || SCENE_FACILITIES.world[0];

    this.director.scene = sc;
    this.director.actors = [];
    this.director.props = [];
    this.director.triggerZone = null;
    this.director.lighting = 'day';
    this.director.sceneFade = 0.72;
    this.director.sceneBanner = {
      text: 'Đại Bản Đồ Thế Giới Đại Việt',
      sub: 'Khai mở vùng sương mù theo tiến trình cốt truyện',
      t: 0,
      dur: 2.4,
    };

    this.player.x = gate ? gate.x : 238;
    this.player.y = gate ? Math.min(sc.bounds.maxY - 20, gate.y + 42) : 1670;
    this.player.target = null;
    this.resetFollowersNearPlayer();
    this.ambientNpcs = [];
    this._ambientSceneId = 'world';
    this.cam.zoom = this.targetZoom();
    const clamped = this.clampCamera(this.player.x, this.player.y, this.cam.zoom);
    this.cam.x = clamped.x;
    this.cam.y = clamped.y;
    return true;
  }

  setWorldContext(ctx = {}) {
    this.worldCtx = { ...this.worldCtx, ...ctx };
  }

  syncAmbientNpcs(force = false) {
    const sc = this.getActiveScene();
    if (!sc || sc.id === 'filmset' || sc.id === 'world') {
      this.ambientNpcs = [];
      this._ambientSceneId = sc?.id || null;
      return;
    }
    const defs = AMBIENT_NPCS_BY_SCENE[sc.id] || [];
    const usedSprites = new Set([
      ...(this.director.actors || []).map((a) => a.sprite),
      ...this.getActiveFacilities().map((f) => f.sprite),
      ...(this.followers || []).map((f) => f.sprite),
    ].filter(Boolean));

    if (!force && this._ambientSceneId === sc.id && this.ambientNpcs.length) {
      this.ambientNpcs = this.ambientNpcs.filter((a) => !usedSprites.has(a.sprite));
      return;
    }

    this._ambientSceneId = sc.id;
    const spawned = [];
    const b = sc.bounds;
    defs.forEach((def, idx) => {
      if (usedSprites.has(def.sprite)) return;
      usedSprites.add(def.sprite);
      const wps = (def.waypoints || []).map((wp) => nearestWalkablePoint(sc.id, wp.x, wp.y, 12, 180, b));
      if (!wps.length) return;
      const start = wps[0];
      spawned.push({
        id: def.id,
        name: def.name,
        sprite: def.sprite,
        speed: def.speed || 54,
        scale: def.scale || 0.92,
        x: start.x,
        y: start.y,
        facingX: 1,
        walkPhase: 0,
        waypoints: wps,
        wpIdx: 0,
        path: [],
        pathIdx: 0,
        pauseTimer: 0.7 + idx * 0.9,
        barkTimer: 4.5 + idx * 3.8,
        barkText: '',
        barkLife: 0,
        barks: def.barks || [],
        dialogues: def.dialogues || [],
        dialogueIdx: 0,
      });
    });
    this.ambientNpcs = spawned;
  }

  walkToAmbientNpc(npc) {
    if (!npc) return;
    if (Math.hypot(this.player.x - npc.x, this.player.y - npc.y) < 92) {
      npc.pauseTimer = 3.2;
      npc.facingX = this.player.x >= npc.x ? 1 : -1;
      npc.walkPhase = 0;
      this.cb.onInteractAmbientNpc?.(npc);
      return;
    }
    const ang = Math.atan2(this.player.y - npc.y, this.player.x - npc.x);
    this.setWalkTarget(npc.x + Math.cos(ang) * 52, npc.y + Math.sin(ang) * 52, {
      ambientId: npc.id,
      rippleX: npc.x,
      rippleY: npc.y,
    });
  }

  updateAmbientNpcs(dt) {
    if (!this.ambientNpcs.length || this.director.isCutsceneActive()) return;
    const sc = this.getActiveScene();
    const b = sc.bounds;
    const anyBarkActive = this.ambientNpcs.some((a) => a.barkLife > 0);

    for (const a of this.ambientNpcs) {
      if (a.barkLife > 0) {
        a.barkLife = Math.max(0, a.barkLife - dt);
        if (a.barkLife <= 0) a.barkText = '';
      } else {
        a.barkTimer -= dt;
        if (a.barkTimer <= 0 && !anyBarkActive && !this.banter.active) {
          const dynamicBarks = getAmbientBarks(a, this.worldCtx);
          if (dynamicBarks.length) a.barkText = dynamicBarks[Math.floor(Math.random() * dynamicBarks.length)];
          a.barkLife = 3.6;
          a.barkTimer = 10 + Math.random() * 8;
        }
      }

      const distPlayer = Math.hypot(this.player.x - a.x, this.player.y - a.y);
      if (distPlayer < 46) {
        a.walkPhase = 0;
        a.facingX = this.player.x >= a.x ? 1 : -1;
        a.pauseTimer = Math.max(a.pauseTimer, 0.45);
        continue;
      }

      if (a.pauseTimer > 0) {
        a.pauseTimer -= dt;
        a.walkPhase = 0;
        if (a.pauseTimer <= 0 && a.waypoints.length > 1) {
          a.wpIdx = (a.wpIdx + 1) % a.waypoints.length;
          const nextWp = a.waypoints[a.wpIdx];
          a.path = findPath(sc.id, a.x, a.y, nextWp.x, nextWp.y, b);
          a.pathIdx = 0;
        }
        continue;
      }

      if (a.path && a.path.length) {
        const tgt = a.path[a.pathIdx] || a.path[a.path.length - 1];
        const dx = tgt.x - a.x;
        const dy = tgt.y - a.y;
        const d = Math.hypot(dx, dy);
        if (d < 10) {
          if (a.pathIdx < a.path.length - 1) {
            a.pathIdx += 1;
          } else {
            a.path = [];
            a.pauseTimer = 1.6 + Math.random() * 2.4;
            a.walkPhase = 0;
          }
        } else {
          const step = Math.min(d, a.speed * dt);
          const nx = a.x + (dx / d) * step;
          const ny = a.y + (dy / d) * step;
          if (!this.isBlocked(nx, ny, 10)) {
            a.x = nx; a.y = ny;
          } else {
            if (!this.isBlocked(nx, a.y, 10)) a.x = nx;
            else if (!this.isBlocked(a.x, ny, 10)) a.y = ny;
            else { a.path = []; a.pauseTimer = 1.2; }
          }
          if (Math.abs(dx) > 1.5) a.facingX = dx > 0 ? 1 : -1;
          a.walkPhase += dt * 7.5;
        }
      } else {
        a.pauseTimer = 1.4;
        a.walkPhase = 0;
      }
    }
  }

  _renderAmbientBarkBubbles(ctx) {
    if (this.paused || this.director.isCutsceneActive() || !this.ambientNpcs.length) return;
    for (const a of this.ambientNpcs) {
      if (a.barkLife <= 0 || !a.barkText) continue;
      const sx = this.viewW / 2 + (a.x - this.cam.x) * this.cam.zoom;
      const sy = this.viewH / 2 + (a.y - 78 - this.cam.y) * this.cam.zoom;
      if (sx < -60 || sx > this.viewW + 60 || sy < -40 || sy > this.viewH + 40) continue;
      const alpha = Math.min(1, a.barkLife / 0.35, (3.6 - a.barkLife + 0.25) / 0.25);
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.font = '600 11px system-ui, sans-serif';
      const maxW = Math.min(210, this.viewW - 40);
      const words = a.barkText.split(' ');
      const lines = [];
      let cur = '';
      for (const w of words) {
        const test = cur ? `${cur} ${w}` : w;
        if (ctx.measureText(test).width > maxW - 18 && cur) {
          lines.push(cur); cur = w;
        } else cur = test;
      }
      if (cur) lines.push(cur);
      const bw = Math.min(maxW, Math.max(88, ...lines.map((l) => ctx.measureText(l).width + 20)));
      const bh = lines.length * 15 + 14;
      const bx = Math.max(12, Math.min(this.viewW - bw - 12, sx - bw / 2));
      const by = Math.max(12, sy - bh - 10);
      ctx.fillStyle = 'rgba(20, 15, 10, 0.90)';
      ctx.strokeStyle = 'rgba(217, 179, 108, 0.72)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, 9);
      else ctx.rect(bx, by, bw, bh);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f8efd8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      lines.forEach((l, i) => {
        ctx.fillText(l, bx + bw / 2, by + 13 + i * 15);
      });
      ctx.restore();
    }
  }

  findNearestTarget(maxDist = 122) {
    let best = null;
    let bestD = maxDist;
    for (const npc of this.director.getInteractableActors()) {
      const d = Math.hypot(this.player.x - npc.x, this.player.y - npc.y);
      if (d < bestD) { bestD = d; best = { kind: 'npc', item: npc }; }
    }
    for (const prop of this.director.props) {
      const d = Math.hypot(this.player.x - prop.x, this.player.y - prop.y);
      if (d < Math.min(bestD, 108)) { bestD = d; best = { kind: 'prop', item: prop }; }
    }
    for (const tr of this.getActiveTreasures()) {
      const d = Math.hypot(this.player.x - tr.x, this.player.y - tr.y);
      if (d < Math.min(bestD, 96)) { bestD = d; best = { kind: 'treasure', item: tr }; }
    }
    for (const fac of this.getActiveFacilities()) {
      const d = Math.hypot(this.player.x - fac.x, this.player.y - fac.y);
      if (d < Math.min(bestD, 102)) { bestD = d; best = { kind: 'facility', item: fac }; }
    }
    if (!best) {
      for (const amb of this.ambientNpcs) {
        const d = Math.hypot(this.player.x - amb.x, this.player.y - amb.y);
        if (d < Math.min(bestD, 90)) { bestD = d; best = { kind: 'ambient', item: amb }; }
      }
    }
    return best;
  }

  bindInput() {
    window.addEventListener('keydown', (e) => {
      if (this.paused || this.director.isCutsceneActive()) return;
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        this.keys.add(k);
        this.player.target = null;
      }
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));

    this.canvas.addEventListener('wheel', (e) => {
      if (this.paused || this.director.isCutsceneActive()) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.20 : -0.20;
      this.setZoomLevel(this.zoomLevel + delta);
    }, { passive: false });

    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.paused || this.director.isCutsceneActive()) return;
      this._pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      this.canvas.setPointerCapture?.(e.pointerId);
      if (this._pointers.size === 2) {
        const pts = Array.from(this._pointers.values());
        this._pinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        this.joy.active = false;
        this.joy.id = null;
        this.joy.moved = true;
        return;
      }
      if (this._pointers.size === 1) {
        this.joy.active = true;
        this.joy.moved = false;
        this.joy.id = e.pointerId;
        this.joy.startX = e.clientX;
        this.joy.startY = e.clientY;
        this.joy.curX = e.clientX;
        this.joy.curY = e.clientY;
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (this._pointers.has(e.pointerId)) {
        this._pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }
      if (this._pointers.size === 2) {
        const pts = Array.from(this._pointers.values());
        const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (this._pinchDist > 8 && d > 8) {
          const ratio = d / this._pinchDist;
          this.setZoomLevel(this.zoomLevel * ratio);
        }
        this._pinchDist = d;
        return;
      }
      if (!this.joy.active || e.pointerId !== this.joy.id) return;
      this.joy.curX = e.clientX;
      this.joy.curY = e.clientY;
      if (Math.hypot(this.joy.curX - this.joy.startX, this.joy.curY - this.joy.startY) > 14) {
        this.joy.moved = true;
        this.player.target = null;
      }
    });

    const endPtr = (e) => {
      this._pointers.delete(e.pointerId);
      if (this._pointers.size < 2) this._pinchDist = 0;
      if (!this.joy.active || e.pointerId !== this.joy.id) return;
      const wasTap = !this.joy.moved;
      this.joy.active = false;
      this.joy.id = null;
      if (!wasTap || this.paused || this.director.isCutsceneActive()) return;
      const mm = this._miniMapRect;
      if (mm && this.canvas?.getBoundingClientRect) {
        const rc = this.canvas.getBoundingClientRect();
        const sx = e.clientX - rc.left;
        const sy = e.clientY - rc.top;
        if (sx >= mm.x && sx <= mm.x + mm.w && sy >= mm.y && sy <= mm.y + mm.h) {
          this.minimapCollapsed = !this.minimapCollapsed;
          return;
        }
      }
      const w = this.screenToWorld(e.clientX, e.clientY);
      const hitNpc = this.director.getInteractableActors().find((n) => Math.hypot(w.x - n.x, w.y - (n.y - 26)) < 58);
      if (hitNpc) { this.walkToNpc(hitNpc.id); return; }
      const hitProp = this.director.props.find((p) => Math.hypot(w.x - p.x, w.y - p.y) < 54);
      if (hitProp) { this.walkToProp(hitProp); return; }
      const hitTreasure = this.getActiveTreasures().find((t) => Math.hypot(w.x - t.x, w.y - t.y) < 54);
      if (hitTreasure) { this.walkToTreasure(hitTreasure); return; }
      const hitFac = this.getActiveFacilities().find((f) => Math.hypot(w.x - f.x, w.y - (f.sprite ? f.y - 28 : f.y - 12)) < 68);
      if (hitFac) { this.walkToFacility(hitFac); return; }
      const hitFollower = this.followers.find((f) => Math.hypot(w.x - f.x, w.y - (f.y - 24)) < 48);
      if (hitFollower && this.cb.onTapCompanion) {
        hitFollower.facingX = this.player.x >= hitFollower.x ? 1 : -1;
        this.player.facingX = hitFollower.x >= this.player.x ? 1 : -1;
        this.director.spawnDust(hitFollower.x, hitFollower.y, 40, 'rgba(245, 206, 120, 0.75)');
        this.cb.onTapCompanion(hitFollower);
        return;
      }
      const hitAmbient = this.ambientNpcs.find((a) => Math.hypot(w.x - a.x, w.y - (a.y - 26)) < 54);
      if (hitAmbient) { this.walkToAmbientNpc(hitAmbient); return; }
      const hitPortal = this.getActivePortals().find((pt) => Math.hypot(w.x - pt.x, w.y - pt.y) < Math.max(54, (pt.r || 44) + 12));
      if (hitPortal) { this.walkToPortal(hitPortal); return; }
      this.setWalkTarget(w.x, w.y, { rippleX: w.x, rippleY: w.y });
    };
    this.canvas.addEventListener('pointerup', endPtr);
    this.canvas.addEventListener('pointercancel', endPtr);
  }

  update(dt) {
    if (!this.paused) {
      this.director.update(dt, this.player, this.audio, () => {
        this.cb.onTriggerEpisode?.();
      });
    } else {
      for (let i = this.director.dustRings.length - 1; i >= 0; i--) {
        const d = this.director.dustRings[i];
        d.life += dt;
        d.r = 10 + (d.maxR - 10) * Math.min(1, d.life / d.maxLife);
        if (d.life >= d.maxLife) this.director.dustRings.splice(i, 1);
      }
    }

    const inCutscene = this.director.isCutsceneActive();
    if (inCutscene !== this._wasCutscene) {
      this._wasCutscene = inCutscene;
      this.cb.onCutsceneChange?.(inCutscene);
    }

    if (!this.paused && !inCutscene) {
      let dx = 0;
      let dy = 0;
      if (this.keys.has('w') || this.keys.has('arrowup')) dy -= 1;
      if (this.keys.has('s') || this.keys.has('arrowdown')) dy += 1;
      if (this.keys.has('a') || this.keys.has('arrowleft')) dx -= 1;
      if (this.keys.has('d') || this.keys.has('arrowright')) dx += 1;

      if (this.joy.active && this.joy.moved) {
        const jx = this.joy.curX - this.joy.startX;
        const jy = this.joy.curY - this.joy.startY;
        const len = Math.hypot(jx, jy);
        if (len > 8) { dx = jx / len; dy = jy / len; }
      } else if (dx === 0 && dy === 0 && this.player.target) {
        const tgt = this.player.target;
        const wpList = tgt.waypoints && tgt.waypoints.length ? tgt.waypoints : [{ x: tgt.x, y: tgt.y }];
        let wpIdx = tgt.idx || 0;
        while (wpIdx < wpList.length - 1 && Math.hypot(wpList[wpIdx].x - this.player.x, wpList[wpIdx].y - this.player.y) < 16) {
          wpIdx += 1;
        }
        tgt.idx = wpIdx;
        const wp = wpList[wpIdx];
        const tx = wp.x - this.player.x;
        const ty = wp.y - this.player.y;
        const dist = Math.hypot(tx, ty);
        if (wpIdx === wpList.length - 1 && dist < 15) {
          const { interactId, propId, facilityId, portalId, ambientId, treasureId } = tgt;
          this.player.target = null;
          if (interactId) {
            const npc = this.director.getInteractableActors().find((n) => n.id === interactId);
            if (npc) this.cb.onInteractNpc?.(npc);
          } else if (propId) {
            const prop = this.director.props.find((p) => p.id === propId);
            if (prop) this.cb.onInteractProp?.(prop);
          } else if (treasureId) {
            const tr = this.getActiveTreasures().find((t) => t.id === treasureId);
            if (tr) this.cb.onInteractTreasure?.(tr);
          } else if (facilityId) {
            const fac = this.getActiveFacilities({ includeHidden: true }).find((f) => f.id === facilityId);
            if (fac) this.cb.onInteractFacility?.(fac);
          } else if (portalId) {
            const pt = this.getActivePortals().find((p) => p.id === portalId);
            if (pt) this.triggerPortal(pt);
          } else if (ambientId) {
            const amb = this.ambientNpcs.find((a) => a.id === ambientId);
            if (amb) {
              amb.pauseTimer = 3.2;
              amb.facingX = this.player.x >= amb.x ? 1 : -1;
              amb.walkPhase = 0;
              this.cb.onInteractAmbientNpc?.(amb);
            }
          }
        } else if (dist > 0.5) {
          dx = tx / dist;
          dy = ty / dist;
        }
      }

      if (this.portalCooldown > 0) this.portalCooldown = Math.max(0, this.portalCooldown - dt);
      if (this._lockedPortalToastCd > 0) this._lockedPortalToastCd = Math.max(0, this._lockedPortalToastCd - dt);

      const mag = Math.hypot(dx, dy);
      if (mag > 0.01) {
        dx /= mag; dy /= mag;
        const step = this.player.speed * dt;
        const nx = this.player.x + dx * step;
        const ny = this.player.y + dy * step;
        let moved = false;
        if (!this.isBlocked(nx, ny)) {
          this.player.x = nx;
          this.player.y = ny;
          moved = true;
        } else {
          if (!this.isBlocked(nx, this.player.y)) { this.player.x = nx; moved = true; }
          if (!this.isBlocked(this.player.x, ny)) { this.player.y = ny; moved = true; }
        }
        if (!moved && this.player.target) this.player.target = null;
        if (Math.abs(dx) > 0.15) this.player.facingX = dx > 0 ? 1 : -1;
        this.player.walkPhase += dt * 11;
        this._playerIdleTime = 0;

        if (moved && this.portalCooldown <= 0) {
          const portals = this.getActivePortals();
          for (let i = 0; i < portals.length; i++) {
            const pt = portals[i];
            if (Math.hypot(this.player.x - pt.x, this.player.y - pt.y) <= (pt.r || 42)) {
              if (this.triggerPortal(pt)) break;
            }
          }
        }
      } else {
        this.player.walkPhase = 0;
        this._playerIdleTime += dt;
      }

      const lastPt = this.playerTrail[0];
      if (!lastPt || Math.hypot(this.player.x - lastPt.x, this.player.y - lastPt.y) >= 6) {
        this.playerTrail.unshift({ x: this.player.x, y: this.player.y, facingX: this.player.facingX });
        if (this.playerTrail.length > 220) this.playerTrail.length = 220;
      }
      // Campfire proximity check (computed BEFORE follower target so both systems never fight)
      const scNow = this.getActiveScene();
      const cf = getSceneCampfire(scNow?.id);
      const nearCf = cf && Math.hypot(this.player.x - cf.x, this.player.y - cf.y) <= cf.r ? cf : null;
      if ((nearCf?.label || null) !== (this._nearCampfire?.label || null)) {
        this._nearCampfire = nearCf;
        this.cb.onCampfireState?.(nearCf);
      }
      const gatherCampfire = Boolean(nearCf && this._playerIdleTime > 1.0);
      if (gatherCampfire !== Boolean(this._gatherCampfireActive)) {
        this._gatherCampfireActive = gatherCampfire;
        for (const fl of this.followers) fl._settled = false;
      }

      if (this.followers.length && scNow.id !== 'filmset') {
        const isIdle = this._playerIdleTime > 0.28;
        const total = this.followers.length;
        for (let i = 0; i < total; i++) {
          const f = this.followers[i];
          let tx;
          let ty;
          if (gatherCampfire) {
            const ang = Math.PI * 0.15 + (i / Math.max(1, total - 1)) * Math.PI * 0.7;
            const seat = this._clampWalkable(
              nearCf.x + Math.cos(ang) * 86,
              nearCf.y + Math.sin(ang) * 62,
            );
            tx = seat.x;
            ty = seat.y;
          } else if (isIdle || this.playerTrail.length < 4) {
            const slot = this._computeRestSlot(i, total);
            tx = slot.x;
            ty = slot.y;
          } else {
            const wantedDist = 54 + i * 44;
            let acc = 0;
            let found = false;
            let dirX = this.player.facingX || 1;
            let dirY = 0;
            const fallback = this._computeRestSlot(i, total);
            tx = fallback.x;
            ty = fallback.y;
            for (let j = 1; j < this.playerTrail.length; j++) {
              const a = this.playerTrail[j - 1];
              const b = this.playerTrail[j];
              const seg = Math.hypot(a.x - b.x, a.y - b.y);
              acc += seg;
              if (acc >= wantedDist) {
                if (seg > 0.01) { dirX = (a.x - b.x) / seg; dirY = (a.y - b.y) / seg; }
                // Stagger laterally perpendicular to travel direction so followers never walk in a stacked clump
                const side = (i % 2 === 0 ? 1 : -1) * (16 + Math.floor(i / 2) * 8);
                const perpX = -dirY;
                const perpY = dirX;
                const candX = b.x + perpX * side;
                const candY = b.y + perpY * side;
                const safe = this._clampWalkable(candX, candY);
                tx = safe.x;
                ty = safe.y;
                found = true;
                break;
              }
            }
            if (!found) {
              tx = fallback.x;
              ty = fallback.y;
            }
          }
          const fdx = tx - f.x;
          const fdy = ty - f.y;
          const fd = Math.hypot(fdx, fdy);
          // Rock-solid anti-jitter hysteresis:
          // - Only wake settled followers when the player is actively moving (not idle), or far away (> 76px) during campfire shift.
          // - Once player has been idle > 1.1s, freeze any follower still struggling near a wall so ZERO oscillation can ever occur.
          if (!isIdle) {
            f._settled = false;
            f._idleSettleTimer = 0;
          } else {
            f._idleSettleTimer = (f._idleSettleTimer || 0) + dt;
            if (fd > 78 && f._idleSettleTimer < 1.2) f._settled = false;
            if (f._idleSettleTimer >= 1.35) f._settled = true;
          }
          const stopDist = isIdle ? 24 : 10;
          if (!f._settled && fd > stopDist) {
            const prevX = f.x;
            const prevY = f.y;
            const speedMul = fd > 140 ? 1.22 : (fd < 38 ? 0.62 : 0.96);
            const step = Math.min(fd, this.player.speed * speedMul * dt);
            const nx = f.x + (fdx / fd) * step;
            const ny = f.y + (fdy / fd) * step;
            let fMoved = false;
            if (!this.isBlocked(nx, ny, 10)) {
              f.x = nx; f.y = ny; fMoved = true;
            } else {
              if (!this.isBlocked(nx, f.y, 10)) { f.x = nx; fMoved = true; }
              if (!this.isBlocked(f.x, ny, 10)) { f.y = ny; fMoved = true; }
            }
            const actualMove = Math.hypot(f.x - prevX, f.y - prevY);
            if (fMoved && actualMove > 0.45) {
              f._stuckTime = 0;
              if (Math.abs(fdx) > 14) f.facingX = fdx > 0 ? 1 : -1;
              f.walkPhase += dt * 10.0;
            } else {
              f._stuckTime = (f._stuckTime || 0) + dt;
              if (isIdle && f._stuckTime > 0.18) {
                f._settled = true;
                f.walkPhase = 0;
                f._stuckTime = 0;
              } else if (!isIdle && (f._stuckTime > 0.75 || fd > 210)) {
                const safeCatch = this._clampWalkable(tx, ty);
                f.x += (safeCatch.x - f.x) * Math.min(1, dt * 8);
                f.y += (safeCatch.y - f.y) * Math.min(1, dt * 8);
                if (f._stuckTime > 1.25) {
                  f.x = safeCatch.x;
                  f.y = safeCatch.y;
                  f._stuckTime = 0;
                }
              } else {
                f.walkPhase = 0;
              }
            }
          } else {
            if (isIdle) {
              if (!f._settled) {
                f._settled = true;
                f.x = Math.round(f.x);
                f.y = Math.round(f.y);
              }
            }
            f.walkPhase = 0;
            if (!f._settled) {
              if (gatherCampfire && Math.abs(nearCf.x - f.x) > 16) {
                f.facingX = nearCf.x > f.x ? 1 : -1;
              } else if (isIdle && Math.abs(this.player.x - f.x) > 22) {
                f.facingX = this.player.x > f.x ? 1 : -1;
              }
            }
          }
        }
        // Never run separation push once player is idle & all followers have settled (prevents 60fps wall/player oscillation)
        if (!isIdle) {
          this._resolveFollowerSeparation();
        } else if (this.followers.some((fl) => !fl._settled && (fl._idleSettleTimer || 0) < 0.9)) {
          this._resolveFollowerSeparation();
        }
      }

      // Expressive banter facing: speaking pair face each other
      if (this.banter.active) {
        const b = this.banter.active;
        const fA = b.idA === 'hero' ? this.player : this.followers.find((x) => x.id === b.idA);
        const fB = b.idB === 'hero' ? this.player : this.followers.find((x) => x.id === b.idB);
        if (fA && fB && Math.abs(fA.x - fB.x) > 4) {
          fA.facingX = fB.x >= fA.x ? 1 : -1;
          fB.facingX = fA.x >= fB.x ? 1 : -1;
        }
      }

      // Campfire gathering unified above to prevent 60fps target-fighting

      // Footstep dust & water ripple particles
      if (this.player.walkPhase > 0.01) {
        this._stepAccum += dt;
        if (this._stepAccum >= 0.16) {
          this._stepAccum = 0;
          const isWater =
            (scNow?.id === 'inn' && this.player.x >= 305 && this.player.x <= 455 && this.player.y >= 895 && this.player.y <= 1005) ||
            (scNow?.id === 'region4' && this.player.x >= 470 && this.player.y >= 820) ||
            (scNow?.id === 'region3_dock' && this.player.y >= 980);
          this.footParticles.push({
            x: this.player.x + (Math.random() - 0.5) * 10,
            y: this.player.y + 4,
            kind: isWater ? 'ripple' : 'dust',
            life: 0,
            maxLife: isWater ? 0.55 : 0.42,
            r: isWater ? 6 : 4,
          });
          if (this.footParticles.length > 28) this.footParticles.shift();
        }
      }

      this.updateAmbientNpcs(dt);
      this._updatePartyBanter(dt);
    }

    // Update foot particles & ink-wash portal transition
    for (let i = this.footParticles.length - 1; i >= 0; i--) {
      const fp = this.footParticles[i];
      fp.life += dt;
      if (fp.life >= fp.maxLife) this.footParticles.splice(i, 1);
    }
    if (this.portalTransition && this.portalTransition.alpha > 0) {
      if (this.portalTransition.hold > 0) {
        this.portalTransition.hold = Math.max(0, this.portalTransition.hold - dt);
      } else {
        this.portalTransition.alpha = Math.max(0, this.portalTransition.alpha - dt * 1.9);
      }
    }

    this._updateFogReveals(dt);

    if (this.player.clickRipple) {
      this.player.clickRipple.t += dt;
      if (this.player.clickRipple.t > 0.7) this.player.clickRipple = null;
    }

    for (const s of this.sparks) {
      s.y -= s.vy * dt;
      s.x += (s.vx + Math.sin(performance.now() * 0.005 + s.life * 6) * 8) * dt;
      s.life += dt * 0.9;
      if (s.life >= 1) { s.x = (Math.random() - 0.5) * 22; s.y = 0; s.life = 0; }
    }
    for (const l of this.leaves) {
      l.nx += l.vx * dt;
      l.ny += l.vy * dt;
      l.rot += l.vrot * dt;
      if (l.nx < -0.02) l.nx = 1.02;
      if (l.ny > 1.02) l.ny = -0.02;
    }

    const tz = this.targetZoom();
    this.cam.zoom += (tz - this.cam.zoom) * Math.min(1, dt * 6);
    const focus = this.director.getCameraOverride() || this.player;
    const clamped = this.clampCamera(focus.x, focus.y, this.cam.zoom);
    this.cam.x += (clamped.x - this.cam.x) * Math.min(1, dt * 7);
    this.cam.y += (clamped.y - this.cam.y) * Math.min(1, dt * 7);

    const activeSc = this.getActiveScene();
    const zLabel = activeSc.label;
    const scId = activeSc.id;
    if (zLabel !== this._lastZoneLabel || scId !== this._lastSceneId) {
      this._lastZoneLabel = zLabel;
      this._lastSceneId = scId;
      this.cb.onZoneChange?.(zLabel, scId);
    }
    const near = (inCutscene || this.paused) ? null : this.findNearestTarget(124);
    const nearKey = near ? `${near.kind}:${near.item.id}` : '';
    if (nearKey !== this._lastNearKey) {
      this._lastNearKey = nearKey;
      this.cb.onNearChange?.(near);
    }
  }

  drawChibiActor(x, y, opts) {
    const {
      spriteKey, name, scale = 1, facingX = 1, walkPhase = 0,
      isPlayer = false, marker = null, now = 0,
      z = 0, alpha = 1, alert = null, knocked = false, isEnemy = false, speaking = false,
      activityBadge = null, badgeColor = '#f59e0b',
    } = opts;
    if (alpha <= 0.02) return;
    const ctx = this.ctx;
    const img = this.chibi[spriteKey];
    const targetH = 82 * scale;
    const speakBob = speaking ? Math.abs(Math.sin(now * 0.011)) * 4.5 : 0;
    // Completely steady stance when stationary (zero artificial bobbing/jitter when walkPhase === 0)
    const bob = z > 1 ? 0 : (walkPhase > 0 ? Math.abs(Math.sin(walkPhase)) * 4.5 : speakBob);
    const tilt = knocked ? -0.45 : (walkPhase > 0 ? Math.sin(walkPhase) * 0.06 : 0);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);

    if (isPlayer || speaking) {
      ctx.strokeStyle = speaking ? 'rgba(123, 240, 212, 0.92)' : 'rgba(244, 201, 107, 0.85)';
      ctx.lineWidth = speaking ? 2.6 : 2;
      ctx.beginPath();
      ctx.ellipse(0, 3, speaking ? 27 : 24, speaking ? 11.5 : 10, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    const shadowScale = Math.max(0.35, 1 - z / 360);
    ctx.fillStyle = 'rgba(15, 11, 8, 0.42)';
    ctx.beginPath();
    ctx.ellipse(0, 3, 19 * scale * shadowScale, 7.5 * scale * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    if (img && img.complete && img.naturalWidth > 0) {
      const drawW = targetH * (img.naturalWidth / img.naturalHeight);
      ctx.save();
      ctx.translate(0, -bob - z);
      ctx.rotate(tilt);
      if (facingX < 0) ctx.scale(-1, 1);
      ctx.drawImage(img, -drawW / 2, -targetH + 6, drawW, targetH);
      ctx.restore();
    }
    ctx.restore();

    let finalNy = y - targetH - z - 8;
    const isSubtleAmbient = Boolean(opts.isAmbient && !speaking);
    if (name && alpha > 0.35 && !opts.hideLabel) {
      ctx.save();
      ctx.globalAlpha = isSubtleAmbient ? alpha * 0.82 : alpha;
      ctx.font = isSubtleAmbient ? '600 10px Inter, system-ui, sans-serif' : '700 11px Inter, system-ui, sans-serif';
      const tw = ctx.measureText(name).width;
      const pillW = tw + (isSubtleAmbient ? 12 : 14);
      const pillH = isSubtleAmbient ? 16 : 19;
      let ny = finalNy;
      if (Array.isArray(this._frameLabelRects)) {
        for (let step = 0; step < 3; step++) {
          const rx = x - pillW / 2 - 2;
          const ry = ny - pillH / 2 - 2;
          const rw = pillW + 4;
          const rh = pillH + 4;
          const hit = this._frameLabelRects.some((r) => rx < r.x + r.w && rx + rw > r.x && ry < r.y + r.h && ry + rh > r.y);
          if (!hit) break;
          ny -= (pillH + 3);
        }
        this._frameLabelRects.push({ x: x - pillW / 2, y: ny - pillH / 2, w: pillW, h: pillH });
      }
      finalNy = ny;
      ctx.fillStyle = isSubtleAmbient ? 'rgba(20, 14, 10, 0.68)' : 'rgba(20, 14, 10, 0.86)';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x - pillW / 2, ny - pillH / 2, pillW, pillH, 8);
      else ctx.rect(x - pillW / 2, ny - pillH / 2, pillW, pillH);
      ctx.fill();
      ctx.strokeStyle = activityBadge ? badgeColor : (speaking ? '#7bf0d4' : isPlayer ? '#f4c96b' : (isEnemy || marker === 'battle' ? '#e65a4f' : (isSubtleAmbient ? 'rgba(213, 162, 70, 0.25)' : 'rgba(244, 201, 107, 0.48)')));
      ctx.lineWidth = speaking || activityBadge ? 1.4 : 1;
      ctx.stroke();
      ctx.fillStyle = speaking ? '#c2fff0' : isPlayer ? '#ffe59c' : (isEnemy || marker === 'battle' ? '#ffd0ca' : (isSubtleAmbient ? '#ddd2be' : '#f8f0df'));
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(name, x, ny);
      ctx.restore();
    }

    if (activityBadge && alpha > 0.4) {
      const floatY = finalNy - 21 + Math.sin(now * 0.005 + x) * 2.4;
      ctx.save();
      ctx.font = '800 9.5px Inter, system-ui, sans-serif';
      const bw = Math.max(52, ctx.measureText(activityBadge).width + 14);
      ctx.fillStyle = 'rgba(18, 13, 9, 0.94)';
      ctx.strokeStyle = badgeColor;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x - bw / 2, floatY - 9.5, bw, 19, 8);
      else ctx.rect(x - bw / 2, floatY - 9.5, bw, 19);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = badgeColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(activityBadge, x, floatY + 0.5);
      ctx.restore();
    }

    const badge = alert ? 'alert' : marker;
    if (badge && alpha > 0.4) {
      const floatY = y - targetH - z - 32 + Math.sin(now * 0.007 + x) * 4;
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, floatY, 12, 0, Math.PI * 2);
      ctx.fillStyle = badge === 'alert' || badge === 'battle' ? '#be2e26' : '#d89d2f';
      ctx.fill();
      ctx.strokeStyle = '#fff6de';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#fff9ec';
      ctx.font = '800 13.5px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(badge === 'alert' || badge === 'battle' ? '!' : '?', x, floatY + 0.5);
      ctx.restore();
    }
  }

  triggerFogReveal(regionIds) {
    const list = Array.isArray(regionIds) ? regionIds : [regionIds];
    for (const rid of list) {
      if (!rid) continue;
      if (this.getActiveScene()?.id === 'world') {
        this.fogReveals.set(rid, { t: 0, duration: 2.6 });
      } else {
        this._pendingFogReveals.add(rid);
      }
    }
  }

  _updateFogReveals(dt) {
    const onWorld = this.getActiveScene()?.id === 'world';
    if (onWorld && this._pendingFogReveals.size > 0) {
      for (const rid of this._pendingFogReveals) {
        this.fogReveals.set(rid, { t: 0, duration: 2.6 });
      }
      this._pendingFogReveals.clear();
    }
    if (this.fogReveals.size > 0) {
      for (const [rid, anim] of this.fogReveals.entries()) {
        anim.t += dt;
        if (anim.t >= anim.duration) {
          this.fogReveals.delete(rid);
        }
      }
    }
  }

  renderWorldRoutesAndFog(ctx, sc, now) {
    if (sc.id !== 'world') return;
    const gates = SCENE_FACILITIES.world || [];
    if (!gates.length) return;

    // 1. Dashed golden journey route linking unlocked regions in progression order
    const unlockedGates = gates.filter((g) => this.isRegionUnlocked(g.regionId));
    if (unlockedGates.length >= 2) {
      ctx.save();
      ctx.strokeStyle = 'rgba(244, 201, 107, 0.65)';
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 10]);
      ctx.lineDashOffset = -(now * 0.025);
      ctx.beginPath();
      ctx.moveTo(unlockedGates[0].x, unlockedGates[0].y);
      for (let i = 1; i < unlockedGates.length; i++) {
        ctx.lineTo(unlockedGates[i].x, unlockedGates[i].y);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 2. Dense drifting Fog of War over locked regions + smooth dissolve animation on newly unlocked regions
    const lockedGates = gates.filter((g) => !this.isRegionUnlocked(g.regionId));
    const revealingGates = gates.filter((g) => this.fogReveals.has(g.regionId));
    if (!lockedGates.length && !revealingGates.length) return;

    const drawMistCluster = (g, idx, alpha, spreadMul = 1) => {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      const swayX = Math.sin(now * 0.00055 + idx * 1.7) * 22;
      const swayY = Math.cos(now * 0.00045 + idx * 2.1) * 14;

      const coreRad = 265 * (0.9 + 0.1 * spreadMul);
      const core = ctx.createRadialGradient(g.x + swayX * 0.3, g.y + swayY * 0.3, 45, g.x, g.y, coreRad);
      core.addColorStop(0, 'rgba(20, 24, 30, 0.92)');
      core.addColorStop(0.55, 'rgba(28, 33, 42, 0.80)');
      core.addColorStop(1, 'rgba(28, 33, 42, 0)');
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(g.x, g.y, coreRad, 0, Math.PI * 2);
      ctx.fill();

      const puffs = [
        [-85, -35, 145],
        [90, -25, 138],
        [-30, 58, 132],
        [68, 48, 125],
        [0, -10, 155],
      ];
      for (let p = 0; p < puffs.length; p++) {
        const [ox, oy, rad] = puffs[p];
        const px = g.x + ox * spreadMul + swayX * (p % 2 === 0 ? 1 : -0.8);
        const py = g.y + oy * spreadMul + swayY * (p % 2 === 0 ? 0.7 : -0.9);
        const cg = ctx.createRadialGradient(px, py, 12, px, py, rad * (0.95 + 0.15 * (spreadMul - 1)));
        cg.addColorStop(0, 'rgba(176, 188, 204, 0.56)');
        cg.addColorStop(0.55, 'rgba(116, 128, 146, 0.34)');
        cg.addColorStop(1, 'rgba(116, 128, 146, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(px, py, rad, rad * 0.62, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    for (let idx = 0; idx < lockedGates.length; idx++) {
      drawMistCluster(lockedGates[idx], idx, 1.0, 1.0);
    }

    // Dissolving mist + golden clearing shockwave for newly unlocked regions
    for (let idx = 0; idx < revealingGates.length; idx++) {
      const g = revealingGates[idx];
      const anim = this.fogReveals.get(g.regionId);
      if (!anim) continue;
      const p = Math.min(1, anim.t / anim.duration);
      const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      const fadeAlpha = Math.max(0, 1 - eased);
      const spreadMul = 1 + eased * 0.85;
      drawMistCluster(g, idx + 10, fadeAlpha, spreadMul);

      // Soft golden clearing halo expanding as the fog dissipates
      ctx.save();
      ctx.strokeStyle = `rgba(244, 201, 107, ${(1 - eased) * 0.85})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(g.x, g.y, 42 + eased * 210, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  renderSceneAmbient(ctx, sc, now) {
    if (sc.fx === 'filmset_rift') {
      const pulse = 0.7 + Math.sin(now * 0.006) * 0.3;
      ctx.save();
      const g = ctx.createRadialGradient(260, 210, 8, 260, 210, 125 * pulse);
      g.addColorStop(0, 'rgba(130, 235, 255, 0.48)');
      g.addColorStop(0.55, 'rgba(128, 95, 255, 0.22)');
      g.addColorStop(1, 'rgba(80, 50, 200, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(260, 210, 125 * pulse, 0, Math.PI * 2); ctx.fill();
      for (const s of this.sparks) {
        ctx.fillStyle = `rgba(148, 238, 255, ${(1 - s.life) * 0.9})`;
        ctx.beginPath(); ctx.arc(260 + s.x * 1.8, 215 + s.y * 1.4, s.size, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      return;
    }

    if (sc.fx === 'forge_embers') {
      const pulse = 0.85 + Math.sin(now * 0.01) * 0.15;
      ctx.save();
      const g = ctx.createRadialGradient(440, 315, 10, 440, 315, 140 * pulse);
      g.addColorStop(0, 'rgba(255, 150, 45, 0.42)');
      g.addColorStop(0.55, 'rgba(235, 85, 25, 0.16)');
      g.addColorStop(1, 'rgba(235, 85, 25, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(440, 315, 140 * pulse, 0, Math.PI * 2); ctx.fill();
      for (const s of this.sparks) {
        ctx.fillStyle = `rgba(255, 185, 70, ${1 - s.life})`;
        ctx.beginPath(); ctx.arc(435 + s.x * 2.2, 335 + s.y * 2.4, s.size, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      return;
    }

    if (sc.fx === 'bamboo_leaves') {
      ctx.save();
      const wg = ctx.createRadialGradient(620, 255, 8, 620, 255, 95);
      wg.addColorStop(0, 'rgba(210, 250, 255, 0.34)');
      wg.addColorStop(1, 'rgba(180, 240, 255, 0)');
      ctx.fillStyle = wg;
      ctx.beginPath(); ctx.arc(620, 255, 95, 0, Math.PI * 2); ctx.fill();
      for (const l of this.leaves) {
        const lx = l.nx * sc.worldW;
        const ly = l.ny * sc.worldH;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(l.rot);
        ctx.fillStyle = l.isGlow ? 'rgba(134, 239, 172, 0.72)' : 'rgba(74, 222, 128, 0.62)';
        ctx.beginPath();
        ctx.ellipse(0, 0, l.size * 1.45, l.size * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    if (sc.fx === 'lantern_petals') {
      ctx.save();
      const pulse = 0.8 + Math.sin(now * 0.005) * 0.2;
      for (const [gx, gy] of [[370, 445], [405, 815], [140, 965]]) {
        const g = ctx.createRadialGradient(gx, gy, 6, gx, gy, 72 * pulse);
        g.addColorStop(0, 'rgba(255, 196, 102, 0.30)');
        g.addColorStop(1, 'rgba(255, 160, 60, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(gx, gy, 72 * pulse, 0, Math.PI * 2); ctx.fill();
      }
      for (const l of this.leaves) {
        const lx = l.nx * sc.worldW;
        const ly = l.ny * sc.worldH;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(l.rot);
        ctx.fillStyle = l.isGlow ? 'rgba(251, 207, 232, 0.82)' : 'rgba(244, 114, 182, 0.65)';
        ctx.beginPath();
        ctx.ellipse(0, 0, l.size * 1.05, l.size * 0.58, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    if (sc.fx === 'river_mist') {
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const mx = ((now * 0.018 * (i % 2 === 0 ? 1 : -0.7) + i * 240) % (sc.worldW + 260)) - 130;
        const my = 220 + i * 270;
        const g = ctx.createRadialGradient(mx, my, 20, mx, my, 220);
        g.addColorStop(0, 'rgba(186, 230, 253, 0.16)');
        g.addColorStop(1, 'rgba(148, 197, 233, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(mx, my, 240, 88, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      return;
    }

    if (sc.fx === 'campfire_embers') {
      const pulse = 0.84 + Math.sin(now * 0.011) * 0.16;
      ctx.save();
      for (const [fx, fy, rad] of [[118, 545, 118], [150, 920, 92], [610, 880, 92]]) {
        const g = ctx.createRadialGradient(fx, fy, 8, fx, fy, rad * pulse);
        g.addColorStop(0, 'rgba(255, 145, 38, 0.44)');
        g.addColorStop(0.55, 'rgba(234, 88, 12, 0.16)');
        g.addColorStop(1, 'rgba(234, 88, 12, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(fx, fy, rad * pulse, 0, Math.PI * 2); ctx.fill();
      }
      for (const s of this.sparks) {
        ctx.fillStyle = `rgba(255, 190, 80, ${(1 - s.life) * 0.92})`;
        ctx.beginPath(); ctx.arc(118 + s.x * 1.8, 550 + s.y * 2.2, s.size, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(610 + s.x * 1.6, 885 + s.y * 2.0, s.size * 0.9, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      return;
    }

    if (sc.fx === 'blood_mist') {
      ctx.save();
      for (let i = 0; i < 5; i++) {
        const mx = ((now * 0.022 * (i % 2 === 0 ? 1 : -0.8) + i * 190) % (sc.worldW + 240)) - 120;
        const my = 240 + i * 235;
        const g = ctx.createRadialGradient(mx, my, 18, mx, my, 230);
        g.addColorStop(0, 'rgba(185, 28, 28, 0.22)');
        g.addColorStop(0.6, 'rgba(127, 29, 29, 0.10)');
        g.addColorStop(1, 'rgba(127, 29, 29, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(mx, my, 250, 95, 0, 0, Math.PI * 2); ctx.fill();
      }
      for (const l of this.leaves) {
        const lx = l.nx * sc.worldW;
        const ly = l.ny * sc.worldH;
        ctx.fillStyle = l.isGlow ? 'rgba(248, 113, 113, 0.72)' : 'rgba(251, 146, 60, 0.55)';
        ctx.beginPath(); ctx.arc(lx, ly, l.size * 0.48, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      return;
    }

    if (sc.fx === 'world_clouds') {
      ctx.save();
      for (let i = 0; i < 6; i++) {
        const cx = ((now * (0.014 + i * 0.003) + i * 240) % (sc.worldW + 320)) - 160;
        const cy = 220 + i * 285 + Math.sin(now * 0.0005 + i) * 24;
        const g = ctx.createRadialGradient(cx, cy, 18, cx, cy, 155 + (i % 2) * 35);
        g.addColorStop(0, 'rgba(255, 252, 244, 0.18)');
        g.addColorStop(1, 'rgba(255, 252, 244, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 175, 58, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    if (sc.fx === 'blood_moon') {
      const pulse = 0.85 + Math.sin(now * 0.004) * 0.15;
      ctx.save();
      const mg = ctx.createRadialGradient(378, 55, 20, 378, 55, 280 * pulse);
      mg.addColorStop(0, 'rgba(239, 68, 68, 0.34)');
      mg.addColorStop(0.55, 'rgba(153, 27, 27, 0.14)');
      mg.addColorStop(1, 'rgba(153, 27, 27, 0)');
      ctx.fillStyle = mg;
      ctx.beginPath(); ctx.arc(378, 55, 280 * pulse, 0, Math.PI * 2); ctx.fill();

      const ag = ctx.createRadialGradient(378, 660, 12, 378, 660, 165 * pulse);
      ag.addColorStop(0, 'rgba(248, 113, 113, 0.24)');
      ag.addColorStop(0.6, 'rgba(251, 191, 36, 0.10)');
      ag.addColorStop(1, 'rgba(248, 113, 113, 0)');
      ctx.fillStyle = ag;
      ctx.beginPath(); ctx.arc(378, 660, 165 * pulse, 0, Math.PI * 2); ctx.fill();

      for (const l of this.leaves) {
        const lx = l.nx * sc.worldW;
        const ly = l.ny * sc.worldH;
        ctx.fillStyle = l.isGlow ? 'rgba(253, 224, 71, 0.75)' : 'rgba(248, 113, 113, 0.68)';
        ctx.beginPath(); ctx.arc(lx, ly, l.size * 0.52, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      return;
    }

    const cb = sc.camBounds;
    const inView = (x, y) => x >= cb.minX && x <= cb.maxX && y >= cb.minY && y <= cb.maxY;

    for (const f of this.koiFish) {
      if (!inView(f.cx, f.cy)) continue;
      const ang = now * 0.001 * f.speed + f.phase;
      const fx = f.cx + Math.cos(ang) * f.rx;
      const fy = f.cy + Math.sin(ang) * f.ry;
      const dir = Math.atan2(Math.cos(ang) * f.ry * f.speed, -Math.sin(ang) * f.rx * f.speed);
      ctx.save();
      ctx.translate(fx, fy); ctx.rotate(dir);
      ctx.fillStyle = f.color; ctx.globalAlpha = 0.86;
      ctx.beginPath(); ctx.ellipse(0, 0, 7, 2.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-11, -3); ctx.lineTo(-11, 3); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    const spots = [{ x: 830, y: 240, r: 28 }, { x: 525, y: 710, r: 26 }, { x: 760, y: 345, r: 20 }];
    for (let i = 0; i < spots.length; i++) {
      const ws = spots[i];
      if (!inView(ws.x, ws.y)) continue;
      const phase = ((now * 0.0014 + i * 0.35) % 1);
      ctx.save();
      ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - phase) * 0.55})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(ws.x, ws.y, ws.r * (0.45 + phase * 0.8), ws.r * 0.38 * (0.45 + phase * 0.8), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (inView(370, 534)) {
      const fx = 370;
      const fy = 534;
      const pulse = 0.88 + Math.sin(now * 0.012) * 0.12;
      const sway = Math.sin(now * 0.016) * 3.5;
      ctx.save();
      const glow = ctx.createRadialGradient(fx, fy - 4, 4, fx, fy - 4, 86 * pulse);
      glow.addColorStop(0, 'rgba(255, 165, 50, 0.52)');
      glow.addColorStop(0.5, 'rgba(240, 100, 30, 0.2)');
      glow.addColorStop(1, 'rgba(240, 100, 30, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(fx, fy - 4, 86 * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8531e';
      ctx.beginPath();
      ctx.moveTo(fx - 13, fy + 2);
      ctx.quadraticCurveTo(fx - 14, fy - 18, fx + sway, fy - 32 * pulse);
      ctx.quadraticCurveTo(fx + 14, fy - 18, fx + 13, fy + 2);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd15c';
      ctx.beginPath();
      ctx.moveTo(fx - 7, fy + 1);
      ctx.quadraticCurveTo(fx - 7, fy - 12, fx + sway * 0.6, fy - 21 * pulse);
      ctx.quadraticCurveTo(fx + 7, fy - 12, fx + 7, fy + 1);
      ctx.closePath(); ctx.fill();
      for (const s of this.sparks) {
        ctx.fillStyle = `rgba(255, 200, 90, ${1 - s.life})`;
        ctx.beginPath(); ctx.arc(fx + s.x, fy + s.y, s.size * (1 - s.life * 0.5), 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    const isNight = this.director.lighting === 'night';
    const camW = cb.maxX - cb.minX;
    const camH = cb.maxY - cb.minY;
    for (const l of this.leaves) {
      const lx = cb.minX + l.nx * camW;
      const ly = cb.minY + l.ny * camH;
      ctx.save();
      ctx.translate(lx, ly); ctx.rotate(l.rot);
      ctx.fillStyle = l.isGlow
        ? (isNight ? 'rgba(255, 240, 150, 0.85)' : 'rgba(255, 236, 168, 0.55)')
        : 'rgba(84, 152, 62, 0.72)';
      ctx.beginPath();
      if (l.isGlow) ctx.arc(0, 0, isNight ? 3 : 2.2, 0, Math.PI * 2);
      else ctx.ellipse(0, 0, l.size, l.size * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  renderZonePortals(ctx, now) {
    if (this.director.isCutsceneActive()) return;
    const portals = this.getActivePortals();
    if (!portals.length) return;
    for (const pt of portals) {
      const locked = Boolean(pt.reqRegion && !this.isRegionUnlocked(pt.reqRegion));
      const reqCh = pt.reqRegion ? (REGION_UNLOCK_CHAPTER[pt.reqRegion] || 1) : 1;
      const pulse = 0.5 + 0.5 * Math.sin(now * 0.005 + pt.x * 0.03);
      ctx.save();
      // Subtle glowing ground ring
      ctx.fillStyle = locked ? 'rgba(20, 24, 32, 0.45)' : 'rgba(22, 16, 10, 0.42)';
      ctx.beginPath();
      ctx.ellipse(pt.x, pt.y + 4, 24, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = locked ? '#64748b' : (pt.color || '#f59e0b');
      ctx.globalAlpha = locked ? 0.5 : (0.45 + pulse * 0.45);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(pt.x, pt.y + 4, 22 + (locked ? 0 : pulse * 6), 9 + (locked ? 0 : pulse * 2.5), 0, 0, Math.PI * 2);
      ctx.stroke();

      // Pill sign above portal
      ctx.globalAlpha = 1;
      const label = locked ? `Ch.${reqCh} · ${pt.label}` : `» ${pt.label}`;
      ctx.font = '700 10px system-ui, sans-serif';
      const tw = Math.max(76, ctx.measureText(label).width + 18);
      const py = pt.y - 18 - (locked ? 0 : pulse * 2.5);
      ctx.fillStyle = locked ? 'rgba(18, 22, 30, 0.88)' : 'rgba(22, 15, 9, 0.88)';
      ctx.strokeStyle = locked ? '#64748b' : (pt.color || '#f59e0b');
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(pt.x - tw / 2, py - 10, tw, 20, 7);
      else ctx.rect(pt.x - tw / 2, py - 10, tw, 20);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = locked ? '#cbd5e1' : '#fef3c7';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, pt.x, py + 0.5);
      ctx.restore();
    }
  }

  renderFacilities(ctx, now) {
    if (this.director.isCutsceneActive()) return;
    const facs = this.getActiveFacilities();
    if (!facs.length) return;
    const isWorld = this.getActiveScene()?.id === 'world';

    for (const f of facs) {
      const locked = isWorld && f.regionId && !this.isRegionUnlocked(f.regionId);
      const reqCh = REGION_UNLOCK_CHAPTER[f.regionId] || 1;
      const pulse = 0.5 + 0.5 * Math.sin(now * 0.0045 + f.x);
      ctx.save();
      ctx.fillStyle = locked ? 'rgba(18, 22, 28, 0.72)' : 'rgba(18, 13, 8, 0.48)';
      ctx.beginPath();
      ctx.ellipse(f.x, f.y + 6, 28, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = locked ? '#94a3b8' : f.color;
      ctx.globalAlpha = locked ? 0.45 : (0.42 + pulse * 0.42);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y + 6, 26 + (locked ? 0 : pulse * 5), 10 + (locked ? 0 : pulse * 2.5), 0, 0, Math.PI * 2);
      ctx.stroke();

      if (!f.sprite) {
        ctx.globalAlpha = 1;
        const by = f.y - 18 - (locked ? 0 : pulse * 3);
        ctx.font = '700 10.5px system-ui, sans-serif';
        const label = locked ? `CHƯA MỞ · CH.${reqCh}` : f.badge;
        const tw = Math.max(64, ctx.measureText(label).width + 18);
        ctx.fillStyle = locked ? 'rgba(20, 24, 30, 0.94)' : 'rgba(20, 14, 9, 0.90)';
        ctx.strokeStyle = locked ? '#64748b' : f.color;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(f.x - tw / 2, by - 11, tw, 22, 8);
        else ctx.rect(f.x - tw / 2, by - 11, tw, 22);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = locked ? '#cbd5e1' : '#fff7e6';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, f.x, by + 0.5);

        ctx.font = '600 10px system-ui, sans-serif';
        ctx.fillStyle = locked ? 'rgba(203, 213, 225, 0.78)' : 'rgba(248, 239, 216, 0.94)';
        ctx.fillText(locked ? `Sương mù bao phủ · Mở ở Chương ${reqCh}` : f.name, f.x, f.y + 24);
      }
      ctx.restore();
    }
  }

  render(now) {
    const ctx = this.ctx;
    const sc = this.getActiveScene();
    const activeImg = this.getActiveMapImg();
    ctx.clearRect(0, 0, this.viewW, this.viewH);
    ctx.fillStyle = '#14100c';
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    const shake = this.director.getShakeOffset();

    ctx.save();
    ctx.translate(this.viewW / 2 + shake.x, this.viewH / 2 + shake.y);
    ctx.scale(this.cam.zoom, this.cam.zoom);
    ctx.translate(-this.cam.x, -this.cam.y);

    if (activeImg && activeImg.complete && activeImg.naturalWidth > 0) {
      ctx.drawImage(activeImg, 0, 0, sc.worldW, sc.worldH);
    } else {
      ctx.fillStyle = '#261e16';
      ctx.fillRect(0, 0, sc.worldW, sc.worldH);
    }

    this.director.renderProps(ctx, now);
    this.renderWorldRoutesAndFog(ctx, sc, now);
    this.renderZonePortals(ctx, now);
    this.renderFacilities(ctx, now);

    if (this.player.clickRipple) {
      const p = this.player.clickRipple.t / 0.7;
      ctx.save();
      ctx.strokeStyle = `rgba(244, 201, 107, ${1 - p})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(this.player.clickRipple.x, this.player.clickRipple.y, 12 + p * 26, 6 + p * 12, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    this.renderSceneAmbient(ctx, sc, now);
    renderAtmosphereGround(ctx, sc, now, this.sparks, this.director.lighting);

    const ep = this.cb.getEpisode?.();
    const hasUnfiredTrigger = Boolean(this.director.triggerZone && !this.director.triggerZone.fired);
    const hasTargetProp = Boolean(this.director.getTargetProp());

    const activeSideFacilities = !this.director.isCutsceneActive()
      ? this.getActiveFacilities().filter((f) => Boolean(f.sprite))
      : [];
    const actorSprites = new Set([
      ...this.director.actors.map((a) => a.sprite),
      ...activeSideFacilities.map((f) => f.sprite),
    ]);
    const visibleFollowers = (!this.director.isCutsceneActive() && sc.id !== 'filmset')
      ? this.followers.filter((f) => !actorSprites.has(f.sprite))
      : [];

    const sideNpcRenderItems = activeSideFacilities.map((f) => ({
        y: f.y,
        draw: () => this.drawChibiActor(f.x, f.y, {
          spriteKey: f.sprite,
          name: f.name,
          scale: 0.94,
          facingX: f.x > this.player.x ? -1 : 1,
          activityBadge: f.badge,
          badgeColor: f.color,
          now,
        }),
      }));

    this._frameLabelRects = [];
    const ambientRenderItems = !this.director.isCutsceneActive()
      ? this.ambientNpcs.map((a) => {
        const nearPlayer = Math.hypot(a.x - this.player.x, a.y - this.player.y) < 145;
        return {
          y: a.y,
          draw: () => this.drawChibiActor(a.x, a.y, {
            spriteKey: a.sprite,
            name: a.name,
            scale: a.scale || 0.92,
            facingX: a.facingX || 1,
            walkPhase: a.walkPhase || 0,
            speaking: a.barkLife > 0,
            isAmbient: true,
            hideLabel: !(nearPlayer || a.barkLife > 0),
            now,
          }),
        };
      })
      : [];

    const renderList = [
      ...sideNpcRenderItems,
      ...ambientRenderItems,
      ...visibleFollowers.map((f) => {
        const activeLine = this.banter.active && this.banter.active.gap <= 0
          ? this.banter.active.lines[this.banter.active.lineIdx]
          : null;
        const isSpeaking = Boolean(activeLine && activeLine.speakerId === f.id);
        return {
          y: f.y,
          draw: () => this.drawChibiActor(f.x, f.y, {
            spriteKey: f.sprite,
            name: f.name,
            scale: 0.88,
            facingX: f.facingX || 1,
            walkPhase: f.walkPhase || 0,
            speaking: isSpeaking,
            hideLabel: !isSpeaking,
            now,
          }),
        };
      }),
      {
        y: this.player.y,
        draw: () => {
          const activeLine = this.banter.active && this.banter.active.gap <= 0
            ? this.banter.active.lines[this.banter.active.lineIdx]
            : null;
          this.drawChibiActor(this.player.x, this.player.y, {
            spriteKey: heroCostumeForChapter(ep?.chapter, this.heroSect, ep?.id, this.heroHasChosenSect, this.heroDecisions),
            name: 'Trần Phong',
            facingX: this.player.facingX,
            walkPhase: this.player.walkPhase,
            isPlayer: true,
            speaking: this.director.speakingId === 'player' || Boolean(activeLine && activeLine.speakerId === 'hero'),
            z: this.player.z,
            alpha: this.player.alpha,
            knocked: Boolean(this.player.knocked),
            alert: this.player.alert || null,
            now,
          });
        },
      },
      ...this.director.actors.map((a) => {
        let marker = null;
        if (!this.director.isCutsceneActive() && ep && !hasTargetProp) {
          if (hasUnfiredTrigger && this.director.triggerZone.autoTargetNpc === a.id) {
            marker = 'quest';
          } else if (!hasUnfiredTrigger && a.id === (this.director.targetNpc || ep.targetNpc)) {
            marker = (ep.kind === 'battle' || ep.kind === 'boss') ? 'battle' : 'quest';
          }
        }
        return {
          y: a.y,
          draw: () => this.drawChibiActor(a.x, a.y, {
            spriteKey: a.sprite,
            name: a.name,
            scale: a.scale || 1,
            facingX: a.facingX || 1,
            walkPhase: a.walkPhase || 0,
            z: a.z || 0,
            alpha: a.alpha ?? 1,
            alert: a.alert,
            knocked: a.knocked,
            isEnemy: a.isEnemy,
            speaking: a.speaking,
            marker,
            now,
          }),
        };
      }),
      ...this.getActiveTreasures().map((tr) => ({
        y: tr.y,
        draw: () => this._drawTreasureNode(ctx, tr, now),
      })),
    ];

    this._renderFootParticles(ctx);
    renderList.sort((a, b) => a.y - b.y);
    for (const r of renderList) r.draw();
    renderAtmosphereSky(ctx, sc, now, this.director.lighting);

    this.director.renderWorldVfx(ctx);
    this.director.renderLighting(ctx, sc.worldW, sc.worldH);

    ctx.restore();

    this.director.renderScreenOverlay(ctx, this.viewW, this.viewH);
    this._renderPortalTransition(ctx);
    this._renderPartyBanterBubble(ctx);
    this._renderAmbientBarkBubbles(ctx);
    this._renderMiniMap(ctx, sc, ep, now);

    if (this.joy.active && this.joy.moved && !this.paused && !this.director.isCutsceneActive()) {
      const dx = this.joy.curX - this.joy.startX;
      const dy = this.joy.curY - this.joy.startY;
      const maxR = 46;
      const dist = Math.hypot(dx, dy);
      const kx = this.joy.startX + (dist > maxR ? (dx / dist) * maxR : dx);
      const ky = this.joy.startY + (dist > maxR ? (dy / dist) * maxR : dy);
      ctx.save();
      ctx.strokeStyle = 'rgba(244, 201, 107, 0.55)';
      ctx.fillStyle = 'rgba(20, 15, 11, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(this.joy.startX, this.joy.startY, maxR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(244, 201, 107, 0.85)';
      ctx.beginPath(); ctx.arc(kx, ky, 18, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  _drawTreasureNode(ctx, tr, now) {
    const pulse = 0.72 + Math.sin(now * 0.0055 + tr.x * 0.02) * 0.28;
    const isHerb = tr.kind === 'herb';
    const bob = Math.sin(now * 0.004 + tr.x * 0.03) * 2.2;
    ctx.save();
    ctx.translate(tr.x, tr.y);

    // Warm ground glow
    const glow = ctx.createRadialGradient(0, -6, 4, 0, -6, 32);
    glow.addColorStop(0, isHerb ? `rgba(52, 211, 153, ${(0.44 * pulse).toFixed(3)})` : `rgba(250, 204, 21, ${(0.48 * pulse).toFixed(3)})`);
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -6, 32, 0, Math.PI * 2);
    ctx.fill();

    // Ground shadow
    ctx.fillStyle = 'rgba(15, 11, 8, 0.48)';
    ctx.beginPath();
    ctx.ellipse(0, 5, 19, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Render authentic WebP artwork sprite (supply_chest.webp / loot_herb.webp)
    const sprite = isHerb ? this.treasureSprites?.herb : this.treasureSprites?.chest;
    if (sprite && sprite.complete && sprite.naturalWidth > 0) {
      const sz = isHerb ? 40 : 46;
      const aspect = sprite.naturalWidth / sprite.naturalHeight;
      const dw = sz * aspect;
      const dh = sz;
      ctx.drawImage(sprite, -dw / 2, -dh + 8 + bob, dw, dh);
    } else {
      // Lightweight fallback only while image loads
      ctx.fillStyle = isHerb ? '#10b981' : '#d97706';
      ctx.beginPath();
      ctx.arc(0, -10 + bob, 11, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle rising golden/jade sparkles
    ctx.fillStyle = isHerb ? '#a7f3d0' : '#fef08a';
    for (let i = 0; i < 3; i++) {
      const sp = ((now * 0.001 + i * 0.33 + tr.x * 0.005) % 1);
      ctx.globalAlpha = Math.sin(sp * Math.PI) * 0.85;
      const sx = Math.sin(now * 0.003 + i * 2.1) * 14;
      const sy = -6 - sp * 28;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Crisp floating label
    const lbl = isHerb ? 'Thảo Dược Ẩn' : 'Rương Ẩn';
    ctx.font = '800 9.5px Inter, system-ui, sans-serif';
    const bw = ctx.measureText(lbl).width + 12;
    const by = -44 + bob;
    ctx.fillStyle = 'rgba(18, 13, 9, 0.88)';
    ctx.strokeStyle = isHerb ? '#34d399' : '#fbbf24';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(-bw / 2, by - 8, bw, 16, 7); else ctx.rect(-bw / 2, by - 8, bw, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isHerb ? '#a7f3d0' : '#fef08a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(lbl, 0, by + 0.5);
    ctx.restore();
  }

  _renderMiniMap(ctx, sc, ep, now) {
    if (!sc || sc.id === 'filmset' || this.paused || this.director.isCutsceneActive()) {
      this._miniMapRect = null;
      return;
    }
    const padRight = 10;
    const topY = 148;
    if (this.minimapCollapsed) {
      const w = 62;
      const h = 24;
      const x = this.viewW - w - padRight;
      const y = topY;
      this._miniMapRect = { x, y, w, h };
      ctx.save();
      ctx.fillStyle = 'rgba(18, 13, 9, 0.84)';
      ctx.strokeStyle = 'rgba(212, 168, 83, 0.65)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, w, h, 8); else ctx.rect(x, y, w, h);
      ctx.fill();
      ctx.stroke();
      ctx.font = '700 10px Inter, system-ui, sans-serif';
      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Bản Đồ', x + w / 2, y + h / 2 + 0.5);
      ctx.restore();
      return;
    }

    const mmW = this.viewW < 420 ? 96 : 118;
    const mmH = this.viewW < 420 ? 74 : 88;
    const headH = 16;
    const x = this.viewW - mmW - padRight;
    const y = topY;
    this._miniMapRect = { x, y, w: mmW, h: mmH + headH };

    const mapX = x + 5;
    const mapY = y + headH + 3;
    const mapW = mmW - 10;
    const mapH = mmH - 8;
    const worldW = Math.max(1, sc.worldW || 1400);
    const worldH = Math.max(1, sc.worldH || 1000);
    const toMm = (wx, wy) => ({
      mx: mapX + Math.max(0, Math.min(1, wx / worldW)) * mapW,
      my: mapY + Math.max(0, Math.min(1, wy / worldH)) * mapH,
    });

    ctx.save();
    ctx.fillStyle = 'rgba(14, 10, 8, 0.84)';
    ctx.strokeStyle = 'rgba(212, 168, 83, 0.62)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, mmW, mmH + headH, 10); else ctx.rect(x, y, mmW, mmH + headH);
    ctx.fill();
    ctx.stroke();

    // Header strip
    ctx.font = '700 9px Inter, system-ui, sans-serif';
    ctx.fillStyle = '#fde68a';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const rawLbl = String(sc.label || sc.id || 'Bản đồ');
    const shortLbl = rawLbl.length > 13 ? `${rawLbl.slice(0, 12)}…` : rawLbl;
    ctx.fillText(shortLbl, x + 6, y + headH / 2 + 1);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#9ca3af';
    ctx.fillText('−', x + mmW - 6, y + headH / 2 + 0.5);

    // Inner map frame
    ctx.fillStyle = 'rgba(34, 27, 19, 0.88)';
    ctx.fillRect(mapX, mapY, mapW, mapH);
    ctx.strokeStyle = 'rgba(212, 168, 83, 0.25)';
    ctx.lineWidth = 1;
    ctx.strokeRect(mapX, mapY, mapW, mapH);

    // Portals (cyan squares)
    for (const pt of this.getActivePortals()) {
      const p = toMm(pt.x, pt.y);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(p.mx - 2.5, p.my - 2.5, 5, 5);
    }
    // Facilities (amber dots)
    for (const f of this.getActiveFacilities()) {
      const p = toMm(f.x, f.y);
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(p.mx, p.my, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Unopened Hidden Treasures (pulsing emerald dots)
    const trPulse = 2.4 + Math.sin(now * 0.008) * 0.8;
    for (const tr of this.getActiveTreasures()) {
      const p = toMm(tr.x, tr.y);
      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.arc(p.mx, p.my, trPulse, 0, Math.PI * 2);
      ctx.fill();
    }
    // Quest target NPC / Prop (pulsing red-gold beacon)
    const targetId = this.director.targetNpc || ep?.targetNpc;
    const tgtActor = targetId ? this.director.actors.find((a) => a.id === targetId) : null;
    if (tgtActor) {
      const p = toMm(tgtActor.x, tgtActor.y);
      const rPulse = 3.5 + Math.sin(now * 0.009) * 1.4;
      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(p.mx, p.my, rPulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(p.mx, p.my, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Player dot (bright white with gold halo)
    const pl = toMm(this.player.x, this.player.y);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(pl.mx, pl.my, 3.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _renderFootParticles(ctx) {
    if (!this.footParticles || !this.footParticles.length) return;
    ctx.save();
    for (const fp of this.footParticles) {
      const p = fp.life / fp.maxLife;
      const a = Math.max(0, 1 - p);
      if (fp.kind === 'ripple') {
        ctx.strokeStyle = `rgba(186, 230, 253, ${(a * 0.55).toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(fp.x, fp.y, fp.r + p * 18, (fp.r + p * 18) * 0.45, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = `rgba(226, 204, 168, ${(a * 0.42).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(fp.x, fp.y - p * 8, fp.r * (0.7 + p * 0.9), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  _renderPortalTransition(ctx) {
    const pt = this.portalTransition;
    if (!pt || pt.alpha <= 0.01) return;
    ctx.save();
    ctx.fillStyle = `rgba(14, 11, 9, ${Math.min(0.88, pt.alpha).toFixed(3)})`;
    ctx.fillRect(0, 0, this.viewW, this.viewH);
    if (pt.label) {
      const ta = Math.min(1, pt.alpha * 1.35);
      ctx.globalAlpha = ta;
      ctx.strokeStyle = 'rgba(229, 187, 108, 0.65)';
      ctx.lineWidth = 1.5;
      const cy = this.viewH * 0.46;
      ctx.beginPath();
      ctx.moveTo(this.viewW * 0.22, cy - 24);
      ctx.lineTo(this.viewW * 0.78, cy - 24);
      ctx.moveTo(this.viewW * 0.22, cy + 24);
      ctx.lineTo(this.viewW * 0.78, cy + 24);
      ctx.stroke();
      ctx.font = '700 18px "Noto Serif", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#f6dfb0';
      ctx.fillText(pt.label, this.viewW / 2, cy);
    }
    ctx.restore();
  }

  _renderPartyBanterBubble(ctx) {
    const b = this.banter.active;
    if (!b || b.gap > 0 || this.paused || this.director.isCutsceneActive()) return;
    const line = b.lines[b.lineIdx];
    if (!line) return;

    let wx = this.player.x;
    let wy = this.player.y;
    let headOffset = 88;
    if (line.speakerId !== 'hero') {
      const f = this.followers.find((item) => item.id === line.speakerId);
      if (!f) return;
      wx = f.x;
      wy = f.y;
      headOffset = 78;
    }

    const sx = this.viewW / 2 + (wx - this.cam.x) * this.cam.zoom;
    const sy = this.viewH / 2 + (wy - headOffset - this.cam.y) * this.cam.zoom;

    // Fade in / fade out smoothly
    const fadeIn = Math.min(1, b.timer / 0.22);
    const fadeOut = Math.min(1, Math.max(0, (b.lineDuration - b.timer) / 0.28));
    const alpha = Math.min(fadeIn, fadeOut);
    if (alpha <= 0.02) return;

    ctx.save();
    ctx.globalAlpha = alpha;
    const maxW = Math.min(220, this.viewW - 28);
    const padX = 11;
    const padY = 8;
    ctx.font = '500 12px "Be Vietnam Pro", system-ui, sans-serif';

    // Word-wrap Vietnamese text
    const words = String(line.text || '').split(/\s+/);
    const wrapped = [];
    let cur = '';
    const innerMaxW = maxW - padX * 2;
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > innerMaxW && cur) {
        wrapped.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    }
    if (cur) wrapped.push(cur);

    ctx.font = '700 11px "Be Vietnam Pro", system-ui, sans-serif';
    const tierLabel = b.tier?.label ? ` · ${b.tier.label}` : '';
    const headerTxt = `${line.speakerName}${tierLabel}`;
    const headerW = ctx.measureText(headerTxt).width;

    ctx.font = '500 12px "Be Vietnam Pro", system-ui, sans-serif';
    let textW = headerW;
    for (const ln of wrapped) {
      textW = Math.max(textW, ctx.measureText(ln).width);
    }
    const boxW = Math.min(maxW, Math.max(108, Math.ceil(textW) + padX * 2));
    const lineH = 16;
    const boxH = padY * 2 + 15 + wrapped.length * lineH;

    let bx = Math.round(sx - boxW / 2);
    let by = Math.round(sy - boxH - 12);
    bx = Math.max(10, Math.min(this.viewW - boxW - 10, bx));
    by = Math.max(66, Math.min(this.viewH - boxH - 92, by));

    const accent = b.tier?.color || '#d4a853';

    // Rounded dark-wuxia bubble
    const r = 10;
    ctx.fillStyle = 'rgba(18, 13, 9, 0.93)';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(bx + r, by);
    ctx.lineTo(bx + boxW - r, by);
    ctx.quadraticCurveTo(bx + boxW, by, bx + boxW, by + r);
    ctx.lineTo(bx + boxW, by + boxH - r);
    ctx.quadraticCurveTo(bx + boxW, by + boxH, bx + boxW - r, by + boxH);
    ctx.lineTo(bx + r, by + boxH);
    ctx.quadraticCurveTo(bx, by + boxH, bx, by + boxH - r);
    ctx.lineTo(bx, by + r);
    ctx.quadraticCurveTo(bx, by, bx + r, by);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pointer triangle towards speaker head
    const tailX = Math.max(bx + 14, Math.min(bx + boxW - 14, sx));
    ctx.fillStyle = 'rgba(18, 13, 9, 0.93)';
    ctx.beginPath();
    ctx.moveTo(tailX - 6, by + boxH - 1);
    ctx.lineTo(tailX + 6, by + boxH - 1);
    ctx.lineTo(tailX, by + boxH + 7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.beginPath();
    ctx.moveTo(tailX - 6, by + boxH);
    ctx.lineTo(tailX, by + boxH + 7);
    ctx.lineTo(tailX + 6, by + boxH);
    ctx.stroke();

    // Speaker name + affinity tier
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = '700 11px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillStyle = accent;
    ctx.fillText(headerTxt, bx + padX, by + padY - 1);

    // Dialogue lines
    ctx.font = '500 12px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillStyle = '#f6eedb';
    for (let i = 0; i < wrapped.length; i++) {
      ctx.fillText(wrapped[i], bx + padX, by + padY + 15 + i * lineH);
    }

    ctx.restore();
  }
}
