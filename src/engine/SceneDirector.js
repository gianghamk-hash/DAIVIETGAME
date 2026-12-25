/**
 * DAIVIETGAME v0.2.0 — SceneDirector
 * Manages dynamic episode cast (zero premature spoilers), interactive world props,
 * hidden ambush trigger zones, real-time 2D overworld choreography, VFX & lighting.
 */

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
    ...extra,
  };
}

/**
 * Episode staging definitions for Chapter 1 (D01H01 - D01H20).
 * Ensures zero premature reveals and authentic RPG surprises.
 */
const EPISODE_STAGES = {
  D01H01: {
    lighting: 'storm',
    playerStart: { x: 1330, y: 585 },
    trackerHint: 'Sấm chớp dị thường đang ập xuống Sân Hội Tây Bắc...',
    autoCutscene: 'intro_lightning',
    cast: [],
    props: [],
  },
  D01H02: {
    lighting: 'day',
    trackerHint: 'Đối diện nữ kiếm khách Kha Vân ngay giữa Sân Hội Tây Bắc',
    cast: [
      cloneActor(BASE_CAST.kha_van, { x: 1248, y: 588, facingX: 1 }),
      cloneActor(BASE_CAST.quan_chu, { x: 495, y: 445, ambient: 'Trời đất ơi, ai vừa rơi sập mái bạt thế kia?!' }),
      cloneActor(BASE_CAST.be_na, { x: 445, y: 505, ambient: 'Chú áo lạ kia không bị sao chứ...' }),
    ],
    props: [
      { id: 'be_thach_an', name: 'Bệ Thạch Ấn Nứt', x: 1332, y: 560, hint: 'Bệ đá vừa nứt đôi sau cú rơi từ khoảng không.' },
    ],
  },
  D01H03: {
    lighting: 'day',
    trackerHint: 'Qua cầu gỗ tới hiên Quán Rồng Lửa gặp Quán chủ và Bé Na',
    cast: [
      cloneActor(BASE_CAST.quan_chu, { x: 490, y: 428 }),
      cloneActor(BASE_CAST.be_na, { x: 432, y: 508 }),
      cloneActor(BASE_CAST.kha_van, { x: 870, y: 558, facingX: -1, ambient: 'Đi sang quán Rồng Lửa giải quyết chuyện nồi canh trước đi.' }),
    ],
    props: [],
  },
  D01H04: {
    lighting: 'day',
    trackerHint: 'Ra khoảng sân trước Quán Rồng Lửa xem tiếng ồn ngoài cầu gỗ',
    cast: [
      cloneActor(BASE_CAST.quan_chu, { x: 490, y: 428 }),
      cloneActor(BASE_CAST.be_na, { x: 430, y: 506 }),
      cloneActor(BASE_CAST.kha_van, { x: 645, y: 510, facingX: -1 }),
    ],
    props: [
      { id: 'vung_dau', name: 'Vũng Dầu Đèn', x: 525, y: 540, target: true, hint: 'Vũng dầu đèn loang dưới sân quán.' },
    ],
    triggerZone: { x: 525, y: 540, r: 95, cutscene: 'd01h04_ha_lap_flare' },
  },
  D01H05: {
    lighting: 'day',
    trackerHint: 'Tới dãy bàn trà góc sân gặp vị lão đạo sĩ cầm la bàn đồng',
    cast: [
      cloneActor(BASE_CAST.quan_chu, { x: 490, y: 428 }),
      cloneActor(BASE_CAST.be_na, { x: 432, y: 508 }),
      cloneActor(BASE_CAST.kha_van, { x: 960, y: 575 }),
      cloneActor(BASE_CAST.huyen_co_tu, { x: 805, y: 635, facingX: -1, ambient: 'La bàn đồng quay tít thế này... lại gần đây ta xem thử!' }),
    ],
    props: [],
  },
  D01H06: {
    lighting: 'day',
    trackerHint: 'Lại gần phụ Bé Na mang nước lau sân quán Rồng Lửa',
    cast: [
      cloneActor(BASE_CAST.quan_chu, { x: 490, y: 425 }),
      cloneActor(BASE_CAST.be_na, { x: 460, y: 525, ambient: 'Huynh đợi chút, cháu mang chậu nước ra lau vũng dầu đây!' }),
      cloneActor(BASE_CAST.kha_van, { x: 685, y: 540, facingX: -1 }),
      cloneActor(BASE_CAST.huyen_co_tu, { x: 1472, y: 256 }),
    ],
    props: [],
    triggerZone: { x: 475, y: 530, r: 105, cutscene: 'd01h06_van_loi_shove', autoTargetNpc: 'be_na' },
  },
  D01H07: {
    lighting: 'day',
    trackerHint: 'Vào hiên Quán Rồng Lửa nói chuyện với Quán chủ về món nợ',
    cast: [
      cloneActor(BASE_CAST.quan_chu, { x: 490, y: 428 }),
      cloneActor(BASE_CAST.be_na, { x: 432, y: 508 }),
      cloneActor(BASE_CAST.kha_van, { x: 995, y: 578 }),
      cloneActor(BASE_CAST.huyen_co_tu, { x: 1472, y: 256 }),
    ],
    props: [],
  },
  D01H08: {
    lighting: 'night',
    trackerHint: 'Đêm xuống — lên Rừng Trúc tìm Huyền Cơ Tử hỏi về vết sáng lòng bàn tay',
    cast: [
      cloneActor(BASE_CAST.quan_chu, { x: 490, y: 428, ambient: 'Đêm rồi, nhớ về sớm kẻo sương núi lạnh.' }),
      cloneActor(BASE_CAST.huyen_co_tu, { x: 1472, y: 256 }),
    ],
    props: [],
  },
  D01H09: {
    lighting: 'day',
    trackerHint: 'Ngồi cạnh hiên quán học chữ Nôm cùng Bé Na',
    cast: [
      cloneActor(BASE_CAST.quan_chu, { x: 490, y: 428 }),
      cloneActor(BASE_CAST.be_na, { x: 432, y: 508 }),
      cloneActor(BASE_CAST.kha_van, { x: 995, y: 578 }),
      cloneActor(BASE_CAST.huyen_co_tu, { x: 1472, y: 256 }),
    ],
    props: [],
  },
  D01H10: {
    lighting: 'day',
    trackerHint: 'Ra bếp củi cạnh sân Quán Rồng Lửa nhóm lửa giúp Quán chủ',
    cast: [
      cloneActor(BASE_CAST.quan_chu, { x: 490, y: 428 }),
      cloneActor(BASE_CAST.be_na, { x: 445, y: 485 }),
      cloneActor(BASE_CAST.kha_van, { x: 860, y: 560, facingX: -1 }),
      cloneActor(BASE_CAST.huyen_co_tu, { x: 1472, y: 256 }),
    ],
    props: [
      { id: 'bep_cui', name: 'Bếp Củi Ẩm', x: 358, y: 528, target: true, hint: 'Nhóm bếp bằng củi ẩm cho Quán Rồng Lửa' },
    ],
    triggerZone: { x: 358, y: 538, r: 92, cutscene: 'd01h10_son_tac_raid' },
  },
  D01H11: {
    lighting: 'day',
    trackerHint: 'Ra Sân Hội Tây Bắc gặp Kha Vân nhận tin từ Ngũ Đại Võ Viện',
    cast: [
      cloneActor(BASE_CAST.quan_chu, { x: 490, y: 428 }),
      cloneActor(BASE_CAST.be_na, { x: 432, y: 508 }),
      cloneActor(BASE_CAST.kha_van, { x: 1185, y: 580 }),
      cloneActor(BASE_CAST.huyen_co_tu, { x: 1472, y: 256 }),
    ],
    props: [],
  },
  D01H12: {
    lighting: 'day',
    trackerHint: 'Gặp Kha Vân ở ngã đường làng hỏi chuyện lò rèn Thợ Bảy',
    cast: [
      cloneActor(BASE_CAST.quan_chu, { x: 490, y: 428 }),
      cloneActor(BASE_CAST.be_na, { x: 432, y: 508 }),
      cloneActor(BASE_CAST.kha_van, { x: 1030, y: 650 }),
      cloneActor(BASE_CAST.huyen_co_tu, { x: 1472, y: 256 }),
    ],
    props: [],
  },
  D01H13: {
    lighting: 'dusk',
    trackerHint: 'Chiều muộn — lên Rừng Trúc sau quán tìm Huyền Cơ Tử',
    cast: [
      cloneActor(BASE_CAST.quan_chu, { x: 490, y: 428 }),
      cloneActor(BASE_CAST.be_na, { x: 432, y: 508 }),
      cloneActor(BASE_CAST.huyen_co_tu, { x: 1472, y: 256 }),
      makeEnemy('shadow_peek', 'Bóng Đen', 'hac_anh', 1615, 225, { scale: 0.9, alpha: 0.72 }),
    ],
    props: [],
    ambientTrigger: { x: 1470, y: 340, r: 230, type: 'shadow_vanish' },
  },
  D01H14: {
    lighting: 'night',
    playerStart: { x: 455, y: 468 },
    trackerHint: 'Đêm khuya thanh vắng — ra kiểm tra cổng sân Quán Rồng Lửa trước khi nghỉ',
    cast: [], // Completely empty midnight courtyard — maximum surprise!
    props: [
      { id: 'cong_quan', name: 'Cổng Sân Quán', x: 548, y: 562, target: true, hint: 'Kiểm tra chốt cổng sân quán ban đêm' },
    ],
    triggerZone: { x: 548, y: 562, r: 96, cutscene: 'd01h14_hac_anh_ambush' },
  },
  D01H15: {
    lighting: 'day',
    trackerHint: 'Sáng hôm sau — trò chuyện với Quán chủ về tin đồn Đại Tiên',
    cast: [
      cloneActor(BASE_CAST.quan_chu, { x: 490, y: 428 }),
      cloneActor(BASE_CAST.be_na, { x: 432, y: 508 }),
      cloneActor(BASE_CAST.kha_van, { x: 660, y: 548, facingX: -1 }),
      cloneActor(BASE_CAST.huyen_co_tu, { x: 1472, y: 256 }),
    ],
    props: [],
  },
  D01H16: {
    lighting: 'night',
    trackerHint: 'Gặp Kha Vân bên hiên đèn lồng Quán Rồng Lửa dự buổi trà đêm',
    cast: [
      cloneActor(BASE_CAST.quan_chu, { x: 490, y: 428 }),
      cloneActor(BASE_CAST.kha_van, { x: 530, y: 515, facingX: -1 }),
      cloneActor(BASE_CAST.huyen_co_tu, { x: 1472, y: 256 }),
    ],
    props: [],
  },
  D01H17: {
    lighting: 'night',
    trackerHint: 'Đêm khuya — lên Rừng Trúc sau quán gặp Huyền Cơ Tử luyện tâm pháp',
    cast: [
      cloneActor(BASE_CAST.huyen_co_tu, { x: 1472, y: 256 }),
      cloneActor(BASE_CAST.kha_van, { x: 1365, y: 292, facingX: 1, ambient: 'Lão tiền bối đang đợi ở giữa rặng trúc.' }),
    ],
    props: [],
    triggerZone: { x: 1455, y: 285, r: 108, cutscene: 'd01h17_bamboo_sparring', autoTargetNpc: 'huyen_co_tu' },
  },
  D01H18: {
    lighting: 'day',
    trackerHint: 'Gặp Bé Na tại Quán Rồng Lửa viết đơn dự sát hạch Ngũ Viện',
    cast: [
      cloneActor(BASE_CAST.quan_chu, { x: 490, y: 428 }),
      cloneActor(BASE_CAST.be_na, { x: 432, y: 508 }),
      cloneActor(BASE_CAST.kha_van, { x: 995, y: 578 }),
      cloneActor(BASE_CAST.huyen_co_tu, { x: 1472, y: 256 }),
    ],
    props: [],
  },
  D01H19: {
    lighting: 'day',
    trackerHint: 'Men theo lối núi phía Đông rời Sân Hội tiến lên Ngũ Đại Võ Viện',
    cast: [
      cloneActor(BASE_CAST.quan_chu, { x: 490, y: 428 }),
      cloneActor(BASE_CAST.be_na, { x: 432, y: 508 }),
      cloneActor(BASE_CAST.kha_van, { x: 1310, y: 585, facingX: 1, ambient: 'Đường núi phía Đông khá vắng, đi trước cẩn thận nhé.' }),
      cloneActor(BASE_CAST.huyen_co_tu, { x: 1472, y: 256 }),
    ],
    props: [
      { id: 'duong_nui', name: 'Lối Núi Phía Đông', x: 1655, y: 555, target: true, hint: 'Đường núi dẫn lên Ngũ Đại Võ Viện' },
    ],
    triggerZone: { x: 1655, y: 555, r: 102, cutscene: 'd01h19_ha_lap_ambush' },
  },
  D01H20: {
    lighting: 'day',
    trackerHint: 'Gặp Huyền Cơ Tử ở rìa Đông Sân Hội để khép lại Chương 1',
    cast: [
      cloneActor(BASE_CAST.quan_chu, { x: 490, y: 428, ambient: 'Lên Ngũ Viện nhớ giữ gìn sức khỏe nhé cậu nhóc!' }),
      cloneActor(BASE_CAST.be_na, { x: 432, y: 508, ambient: 'Huynh Trần Phong nhớ viết thư về cho cháu nhé!' }),
      cloneActor(BASE_CAST.kha_van, { x: 1430, y: 530, facingX: 1 }),
      cloneActor(BASE_CAST.huyen_co_tu, { x: 1515, y: 485, facingX: -1 }),
    ],
    props: [],
  },
};

export class SceneDirector {
  constructor() {
    this.epId = null;
    this.lighting = 'day';
    this.trackerHint = '';
    this.actors = [];
    this.props = [];
    this.triggerZone = null;
    this.ambientTrigger = null;

    // Active cutscene state
    this.cutscene = null; // { key, t, dur, caption, camFocus, events[], anims[], onComplete }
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
    this.cutscene = null;
    this.smokePuffs = [];
    this.dustRings = [];
    this.bolts = [];
    this.flash = { alpha: 0, color: '#ffffff' };
    this.shake = { time: 0, mag: 0 };

    if (!ep) {
      // Free roam after Chapter 1 completion
      this.epId = 'FREE_ROAM';
      this.lighting = 'day';
      this.trackerHint = 'Bạn đã hoàn thành Chương 1 — tự do dạo quanh Tây Bắc hoặc mở Nhật Ký chơi lại từng hồi';
      this.actors = [
        cloneActor(BASE_CAST.quan_chu),
        cloneActor(BASE_CAST.be_na),
        cloneActor(BASE_CAST.kha_van),
        cloneActor(BASE_CAST.huyen_co_tu),
      ];
      this.props = [];
      this.triggerZone = null;
      this.ambientTrigger = null;
      return;
    }

    const stage = EPISODE_STAGES[ep.id] || {
      lighting: ep.isNight ? 'night' : 'day',
      trackerHint: ep.objective || 'Chạm để tự dẫn đường tới mục tiêu',
      cast: Object.values(BASE_CAST).map((a) => cloneActor(a)),
      props: [],
    };

    this.epId = ep.id;
    this.lighting = stage.lighting || (ep.isNight ? 'night' : 'day');
    this.trackerHint = stage.trackerHint || ep.objective || '';
    this.actors = stage.cast.map((a) => ({ ...a }));
    this.props = (stage.props || []).map((p) => ({ ...p }));
    this.triggerZone = stage.triggerZone ? { ...stage.triggerZone, fired: false } : null;
    this.ambientTrigger = stage.ambientTrigger ? { ...stage.ambientTrigger, fired: false } : null;

    if (player && stage.playerStart && (opts.reposition || ep.id === 'D01H01' || ep.id === 'D01H14')) {
      player.x = stage.playerStart.x;
      player.y = stage.playerStart.y;
      player.target = null;
    }

    if (stage.autoCutscene && !opts.skipAutoCutscene) {
      this._pendingAutoCutscene = stage.autoCutscene;
    } else {
      this._pendingAutoCutscene = null;
    }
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

  spawnLightning(x, y, color = '#d6f0ff') {
    const pts = [];
    let cx = x + (Math.random() - 0.5) * 35;
    let cy = y - 420;
    pts.push({ x: cx, y: cy });
    for (let i = 1; i <= 7; i++) {
      const frac = i / 7;
      cx = x + (1 - frac) * (Math.random() - 0.5) * 90 + (frac < 1 ? (Math.random() - 0.5) * 36 : 0);
      cy = y - 420 * (1 - frac);
      pts.push({ x: cx, y: cy });
    }
    this.bolts.push({ pts, life: 0, maxLife: 0.36, color });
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

  startCutscene(key, player, audio, onComplete) {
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
      cs.dur = 2.9;
      cs.camFocus = { x: 1330, y: 575 };
      player.x = 1330;
      player.y = 585;
      player.z = 320;
      player.alpha = 0;

      at(0.05, () => {
        cs.caption = 'Một tia sét xanh tím bất ngờ xé toạc bầu trời Sân Hội Tây Bắc!';
        this.spawnLightning(1330, 585, '#c8f0ff');
        this.triggerFlash('#d8f4ff', 0.92);
        this.triggerShake(14, 0.45);
        audio?.thunder();
      });
      at(0.45, () => {
        player.alpha = 1;
        this.addTween(player, { z: 0 }, 0.42, 'in');
      });
      at(0.88, () => {
        this.spawnDust(1330, 585, 92, 'rgba(242, 224, 180, 0.9)');
        this.spawnSmoke(1330, 585, 10, 'light');
        this.triggerShake(11, 0.32);
        audio?.thud();
        cs.caption = 'Trần Phong rơi thẳng xuống làm vỡ tung bệ Thạch Ấn!';
      });
      at(1.35, () => {
        const kv = cloneActor(BASE_CAST.kha_van, { x: 1085, y: 590, facingX: 1, alert: '!' });
        this.actors.push(kv);
        this.addTween(kv, { x: 1248, y: 588 }, 0.65, 'out');
        audio?.ambush();
        cs.caption = 'Kha Vân tuốt trường kiếm lao tới chặn trước mặt kẻ lạ!';
      });
      at(2.15, () => {
        const kv = this.getActor('kha_van');
        if (kv) kv.alert = null;
      });
    } else if (key === 'd01h04_ha_lap_flare') {
      cs.dur = 2.7;
      cs.camFocus = { x: 540, y: 535 };
      at(0.05, () => {
        cs.caption = 'Tiếng bước chân rầm rập kéo qua cầu gỗ — Hà Lập dẫn tuần đinh Vạn Lợi ập tới!';
        const hl = makeEnemy('ha_lap_scene', 'Hà Lập', 'ha_lap', 735, 545, { alert: '!' });
        const g1 = makeEnemy('vl_1', 'Hộ vệ Vạn Lợi', 'ho_ve', 785, 515);
        const g2 = makeEnemy('vl_2', 'Hộ vệ Vạn Lợi', 'ho_ve', 790, 575);
        this.actors.push(hl, g1, g2);
        this.addTween(hl, { x: 605, y: 545 }, 0.72, 'out');
        this.addTween(g1, { x: 655, y: 515 }, 0.75, 'out');
        this.addTween(g2, { x: 660, y: 575 }, 0.75, 'out');
        audio?.ambush();
      });
      at(1.05, () => {
        cs.caption = 'Chiếc bật lửa Zippo bật tia sét xanh bén thẳng vào vũng dầu đèn!';
        this.spawnDust(545, 545, 86, 'rgba(100, 230, 255, 0.92)');
        this.spawnSmoke(545, 540, 12, 'cyan');
        this.triggerFlash('#8cf0ff', 0.75);
        this.triggerShake(10, 0.35);
        audio?.flare();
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
        audio?.ambush();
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
        audio?.hit();
        cs.caption = 'Hộ vệ Vạn Lợi xô ngã Bé Na rồi vung gậy gỗ đánh xuống!';
      });
      at(1.25, () => {
        player.facingX = 1;
        this.addTween(player, { x: 452, y: 530 }, 0.38, 'out');
        const kv = this.getActor('kha_van');
        if (kv) this.addTween(kv, { x: 585, y: 492 }, 0.55, 'out');
        audio?.thud();
        cs.caption = 'Trần Phong lao thẳng vào chắn trước mặt Bé Na, siết chặt nắm đấm MMA!';
      });
    } else if (key === 'd01h10_son_tac_raid') {
      cs.dur = 2.6;
      cs.camFocus = { x: 365, y: 555 };
      at(0.05, () => {
        cs.caption = 'Khói củi ẩm vừa bốc lên — cổng sau quán bỗng bị đá tung!';
        this.spawnSmoke(358, 520, 10, 'light');
        this.triggerShake(10, 0.3);
        audio?.thud();
      });
      at(0.55, () => {
        const s0 = makeEnemy('st_lead', 'Đầu mục Sơn Tặc', 'ho_ve', 225, 735, { facingX: 1, alert: '!' });
        const s1 = makeEnemy('st_1', 'Sơn Tặc', 'ho_ve', 190, 775, { facingX: 1, scale: 0.92 });
        const s2 = makeEnemy('st_2', 'Sơn Tặc', 'ho_ve', 275, 785, { facingX: 1, scale: 0.92 });
        this.actors.push(s0, s1, s2);
        this.addTween(s0, { x: 335, y: 610 }, 0.72, 'out');
        this.addTween(s1, { x: 272, y: 635 }, 0.78, 'out');
        this.addTween(s2, { x: 398, y: 642 }, 0.78, 'out');
        audio?.ambush();
        cs.caption = 'Toán Sơn Tặc vùng núi tràn vào quấy phá sân bếp Quán Rồng Lửa!';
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
        audio?.smoke();
      });
      at(0.38, () => {
        const h1 = makeEnemy('ha_1', 'Sát thủ Hắc Ảnh', 'hac_anh', 445, 505, { z: 165, facingX: 1, alert: '!' });
        const h2 = makeEnemy('ha_2', 'Mật thám Hắc Ảnh', 'hac_anh', 645, 515, { z: 165, facingX: -1, alert: '!' });
        const h3 = makeEnemy('ha_3', 'Mật thám Hắc Ảnh', 'hac_anh', 555, 655, { z: 165, facingX: -1, alert: '!' });
        this.actors.push(h1, h2, h3);
        this.addTween(h1, { z: 0 }, 0.42, 'in');
        this.addTween(h2, { z: 0 }, 0.46, 'in');
        this.addTween(h3, { z: 0 }, 0.5, 'in');
        audio?.ambush();
        cs.caption = 'Toán sát thủ Hắc Ảnh Minh nhảy tường bao vây kín Trần Phong!';
      });
      at(0.92, () => {
        this.spawnDust(445, 505, 54, 'rgba(130, 145, 185, 0.78)');
        this.spawnDust(645, 515, 54, 'rgba(130, 145, 185, 0.78)');
        this.spawnDust(555, 655, 54, 'rgba(130, 145, 185, 0.78)');
        this.triggerShake(8, 0.25);
        audio?.thud();
      });
      at(1.5, () => {
        const kv = cloneActor(BASE_CAST.kha_van, { x: 805, y: 562, facingX: -1, alert: '!' });
        this.actors.push(kv);
        this.addTween(kv, { x: 598, y: 568 }, 0.62, 'out');
        audio?.skill();
        cs.caption = 'Kha Vân từ đầu cầu gỗ lao vút tới đứng chắn bên cạnh Trần Phong!';
      });
    } else if (key === 'd01h17_bamboo_sparring') {
      cs.dur = 2.2;
      cs.camFocus = { x: 1455, y: 285 };
      at(0.05, () => {
        cs.caption = 'Huyền Cơ Tử khẽ phất tay — hai đệ tử Ngũ Viện bước ra từ rặng trúc đêm!';
        const d1 = makeEnemy('nv_1', 'Đệ tử Ngũ Viện', 'ho_ve', 1620, 255, { facingX: -1, scale: 0.94, alpha: 0 });
        const d2 = makeEnemy('nv_2', 'Đệ tử Ngũ Viện', 'ho_ve', 1530, 365, { facingX: -1, scale: 0.94, alpha: 0 });
        this.actors.push(d1, d2);
        this.addTween(d1, { x: 1555, y: 278, alpha: 1 }, 0.65, 'out');
        this.addTween(d2, { x: 1485, y: 342, alpha: 1 }, 0.65, 'out');
        audio?.chime();
      });
      at(0.95, () => {
        const kv = this.getActor('kha_van');
        if (kv) this.addTween(kv, { x: 1388, y: 292 }, 0.45, 'out');
        cs.caption = 'Kiểm tra tâm pháp: giữ nhịp thở ổn định giữa vòng ép chiêu!';
      });
    } else if (key === 'd01h19_ha_lap_ambush') {
      cs.dur = 2.8;
      cs.camFocus = { x: 1650, y: 550 };
      at(0.05, () => {
        cs.caption = 'Rừng trúc phía Đông bỗng rung chuyển — phục binh chặn đường lên Ngũ Viện!';
        this.spawnSmoke(1745, 545, 12, 'light');
        this.triggerShake(10, 0.32);
        audio?.ambush();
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
        audio?.thud();
        cs.caption = 'Hà Lập dẫn hộ vệ Vạn Lợi khóa chặt đường núi, quyết không cho Trần Phong lên viện!';
      });
      at(1.45, () => {
        const kv = this.getActor('kha_van');
        if (kv) {
          kv.alert = '!';
          this.addTween(kv, { x: 1550, y: 562 }, 0.65, 'out');
        }
        audio?.skill();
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
        audio?.smoke();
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
          this.addTween(e, { x: e.x + (e.x > 900 ? 180 : -150), alpha: 0 }, 0.9, 'in');
        }
        audio?.step();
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
    // 1. Update transient VFX (always runs even outside cutscene)
    if (this.flash.alpha > 0) {
      this.flash.alpha = Math.max(0, this.flash.alpha - dt * 2.2);
    }
    if (this.shake.time > 0) {
      this.shake.time = Math.max(0, this.shake.time - dt);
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

    // 2. Fire pending auto-intro cutscene (e.g. D01H01)
    if (this._pendingAutoCutscene && !this.cutscene) {
      const key = this._pendingAutoCutscene;
      this._pendingAutoCutscene = null;
      this.startCutscene(key, player, audio, () => onTriggerEpisode?.());
      return;
    }

    // 3. Advance active cutscene choreography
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

    // 4. Ambient foreshadowing trigger (e.g. D01H13 shadow darting behind bamboo)
    if (this.ambientTrigger && !this.ambientTrigger.fired) {
      const dist = Math.hypot(player.x - this.ambientTrigger.x, player.y - this.ambientTrigger.y);
      if (dist <= this.ambientTrigger.r) {
        this.ambientTrigger.fired = true;
        if (this.ambientTrigger.type === 'shadow_vanish') {
          const sh = this.getActor('shadow_peek');
          if (sh) {
            this.spawnSmoke(sh.x, sh.y, 14, 'dark');
            audio?.smoke();
            this.actors = this.actors.filter((a) => a.id !== 'shadow_peek');
          }
        }
      }
    }

    // 5. Hidden ambush / story trigger zone check
    if (this.triggerZone && !this.triggerZone.fired) {
      const dist = Math.hypot(player.x - this.triggerZone.x, player.y - this.triggerZone.y);
      if (dist <= this.triggerZone.r) {
        this.triggerZone.fired = true;
        this.startCutscene(this.triggerZone.cutscene, player, audio, () => onTriggerEpisode?.());
      }
    }
  }

  getCameraOverride() {
    return this.cutscene?.camFocus || null;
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
      // Subtle floating prop label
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
    // Dust shockwave rings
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

    // Smoke puffs
    for (const p of this.smokePuffs) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha * 0.85;
      ctx.fillStyle = p.tint === 'cyan'
        ? '#7ce8ff'
        : p.tint === 'light'
          ? '#d6ccb8'
          : '#1c202c';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Lightning bolts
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
      // Warm campfire lantern glow punch-through
      const g = ctx.createRadialGradient(370, 534, 15, 370, 534, 210);
      g.addColorStop(0, 'rgba(255, 190, 95, 0.24)');
      g.addColorStop(1, 'rgba(255, 190, 95, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(370, 534, 210, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (this.lighting === 'storm') {
      ctx.save();
      ctx.fillStyle = 'rgba(14, 22, 46, 0.34)';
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
    // Full-screen flash (lightning / Zippo flare)
    if (this.flash.alpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = this.flash.alpha;
      ctx.fillStyle = this.flash.color;
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.restore();
    }

    // Cinematic letterbox bars & subtitle caption during 2-3s choreography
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
        // Word-wrap cleanly for vertical mobile screens
        const maxW = Math.min(viewW - 36, 440);
        const words = this.cutscene.caption.split(' ');
        const lines = [];
        let cur = '';
        for (const w of words) {
          const test = cur ? `${cur} ${w}` : w;
          if (ctx.measureText(test).width > maxW && cur) {
            lines.push(cur);
            cur = w;
          } else {
            cur = test;
          }
        }
        if (cur) lines.push(cur);
        const baseY = viewH - 42 - (lines.length - 1) * 9;
        lines.forEach((line, i) => ctx.fillText(line, viewW / 2, baseY + i * 19));
      }
      ctx.restore();
    }
  }
}
