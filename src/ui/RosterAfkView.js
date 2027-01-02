/**
 * DAIVIETGAME v2.43.0 — AFK Arena-Style Collectible Hero Roster (Option 2)
 * + Live Multi-Pose Sprite Animator & Skill/Ultimate Visual Showcase Modal.
 */
import { HERO_GACHA_RARITIES } from '../data/sideActivities.js';
import { fighterURL, fighterGrid } from '../data/PresentationData.js';
import { HERO_SKILLS, HERO_MMA_SKILL } from '../data/HeroSkillsData.js';
import { getPairAffinity, getAffinityTier } from '../data/PartyBanterData.js';

const SECT_LABELS = Object.freeze({
  TuDo: 'Giang Hồ',
  ThieuLam: 'Thiếu Lâm',
  NgaMi: 'Nga Mi',
  CaiBang: 'Cái Bang',
  DuongMon: 'Đường Môn',
  VoDang: 'Võ Đang',
});

const ROLE_META = Object.freeze({
  Tank: { label: 'Đỡ Đòn', line: 'Tiền tuyến', group: 'Tank', cls: 'role-front' },
  SubTank: { label: 'Phó Thủ', line: 'Tiền tuyến', group: 'Tank', cls: 'role-front' },
  ReflectTank: { label: 'Phản Thủ', line: 'Tiền tuyến', group: 'Tank', cls: 'role-front' },
  Bruiser: { label: 'Đấu Sĩ', line: 'Tiền tuyến', group: 'Bruiser', cls: 'role-front' },
  Assassin: { label: 'Sát Thủ', line: 'Áp sát', group: 'DPS', cls: 'role-front' },
  RangedDPS: { label: 'Xạ Thủ', line: 'Hậu tuyến', group: 'DPS', cls: 'role-back' },
  BurstMage: { label: 'Nội Công', line: 'Hậu tuyến', group: 'DPS', cls: 'role-back' },
  DualDPS: { label: 'Song Đấu', line: 'Hậu tuyến', group: 'DPS', cls: 'role-back' },
  Poisoner: { label: 'Độc Sư', line: 'Hậu tuyến', group: 'DPS', cls: 'role-back' },
  Debuffer: { label: 'Khống Chế', line: 'Hậu tuyến', group: 'DPS', cls: 'role-back' },
  Healer: { label: 'Trị Liệu', line: 'Hậu tuyến', group: 'Support', cls: 'role-sup' },
  Buffer: { label: 'Trợ Chiến', line: 'Hậu tuyến', group: 'Support', cls: 'role-sup' },
  Support: { label: 'Hỗ Trợ', line: 'Hậu tuyến', group: 'Support', cls: 'role-sup' },
});

const POSE_DEFS_24 = [
  { key: 'all', label: 'Toàn bộ', frames: Array.from({ length: 24 }, (_, i) => i), fps: 6 },
  { key: 'idle', label: 'Đứng thủ', frames: [0, 1, 2, 3], fps: 4 },
  { key: 'move', label: 'Di chuyển', frames: [6, 7, 8, 9, 10, 11], fps: 8 },
  { key: 'atk', label: 'Đánh thường', frames: [12, 13, 14, 15, 16, 17], fps: 8 },
  { key: 'ult', label: 'Tuyệt kỹ', frames: [18, 19, 20, 21], fps: 6 },
  { key: 'guard', label: 'Đỡ · Né', frames: [4, 5], fps: 2.5 },
  { key: 'hurt', label: 'Bị thương', frames: [22, 23], fps: 2 },
];

const POSE_DEFS_12 = [
  { key: 'all', label: 'Toàn bộ', frames: Array.from({ length: 12 }, (_, i) => i), fps: 5 },
  { key: 'idle', label: 'Đứng thủ', frames: [0, 1], fps: 3 },
  { key: 'move', label: 'Di chuyển', frames: [2, 3], fps: 5 },
  { key: 'atk', label: 'Đánh thường', frames: [4, 5, 6], fps: 6 },
  { key: 'ult', label: 'Tuyệt kỹ', frames: [7, 8], fps: 4.5 },
  { key: 'guard', label: 'Đỡ đòn', frames: [9], fps: 2 },
  { key: 'hurt', label: 'Bị thương', frames: [10, 11], fps: 2 },
];

const POSE_DEFS_6 = [
  { key: 'all', label: 'Toàn bộ', frames: [0, 1, 2, 3, 4, 5], fps: 3.5 },
  { key: 'idle', label: 'Đứng thủ', frames: [0], fps: 2 },
  { key: 'move', label: 'Di chuyển', frames: [1], fps: 2 },
  { key: 'atk', label: 'Đánh thường', frames: [2], fps: 2 },
  { key: 'ult', label: 'Tuyệt kỹ', frames: [3], fps: 2 },
  { key: 'hurt', label: 'Bị thương', frames: [4, 5], fps: 2 },
];

const rosterUiState = {
  roleFilter: 'ALL',
  sectFilter: 'ALL',
  sortBy: 'squad',
};

let activeRafId = 0;

function stopSpriteAnim() {
  if (activeRafId && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(activeRafId);
  }
  activeRafId = 0;
}

function normalizeAssetUrl(raw) {
  if (!raw) return '';
  if (raw.startsWith('./') || raw.startsWith('http') || raw.startsWith('data:')) return raw;
  return `./${raw}`;
}

function getRarityMeta(tier) {
  const t = Math.max(1, Math.min(5, Number(tier) || 1));
  return HERO_GACHA_RARITIES.find((r) => r.tier === t) || HERO_GACHA_RARITIES[0];
}

function getRoleInfo(role) {
  return ROLE_META[role] || { label: role || 'Hỗ Trợ', line: 'Hậu tuyến', group: 'Support', cls: 'role-sup' };
}

function estimateUnitPower(comp, stars, starMul) {
  const st = comp?.baseStats || {};
  const hp = Math.round((st.maxHp || 1100) * starMul);
  const atk = Math.round(Math.max(st.physicalAtk || 0, st.magicalAtk || 0, 90) * starMul);
  const def = Math.round(((st.physicalDef || 30) + (st.magicalDef || 30)) * 0.5 * starMul);
  return {
    hp,
    atk,
    def,
    power: Math.round(hp * 0.08 + atk * 1.1 + def * 0.8 + (stars - 1) * 18),
  };
}

function buildShowcaseDescriptor(id, ctx) {
  const { save, companions, companionDisplayName, companionPortrait, heroPortraitUrl, getCompanionStars, getCompanionShards, companionStarMultiplier, starShardCost, starSilverCost, maxStars } = ctx;

  if (id === 'hero') {
    const chosenSect = save.skills?.hasChosenSect ? (save.skills?.sect || null) : null;
    const sectKey = chosenSect || 'TuDo';
    const heroFighterId = chosenSect ? `hero_${chosenSect}` : 'hero_traveler';
    const sectSkills = chosenSect ? (HERO_SKILLS[chosenSect] || null) : null;
    const autoAtk = sectSkills?.autoAttack || {
      name: 'Quyền Cước Thực Chiến',
      type: 'physical',
      dmgMultiplier: 1.0,
      energyGain: 15,
      description: 'Đòn cận chiến nhanh gọn, linh hoạt đánh vào kẻ địch gần nhất và tích 15 Nộ.',
      icon: 'assets/images/skills7/untrained_attack.webp',
    };
    const ult = sectSkills?.ultimate || HERO_MMA_SKILL;
    const lvl = Math.max(1, Number(save.level || save.heroLevel || 1));
    const curCh = Math.max(1, Number(ctx.maxChapter || save.chapter || 1));
    const hp = 1350 + lvl * 95;
    const atk = 115 + lvl * 9;
    const def = 46 + lvl * 3;
    return {
      id: 'hero',
      fighterId: heroFighterId,
      name: 'Trần Phong',
      sect: sectKey,
      sectLabel: SECT_LABELS[sectKey] || 'Giang Hồ',
      role: 'Bruiser',
      roleInfo: getRoleInfo('Bruiser'),
      tier: 5,
      rarity: getRarityMeta(5),
      stars: Math.min(5, Math.max(1, Math.ceil(curCh / 5))),
      shards: 0,
      needShards: 0,
      needSilver: 0,
      canUpgrade: false,
      inSquad: true,
      core: true,
      affinity: 100,
      affinityTier: { label: 'Nhân Vật Chính', color: '#fbbf24' },
      portrait: heroPortraitUrl,
      hp,
      atk,
      def,
      power: Math.round(hp * 0.08 + atk * 1.15 + def * 0.8),
      biography: 'Cascadeur 26 tuổi xuyên không mang theo nền tảng MMA thực chiến, dần lĩnh ngộ võ học Đại Việt qua từng chương.',
      autoAttack: autoAtk,
      ultimate: ult,
      skillFxUrl: '',
    };
  }

  if (id === 'kha_van') {
    const kvAff = getPairAffinity(save, 'hero', 'kha_van');
    const kvTier = getAffinityTier(kvAff);
    const lvl = Math.max(1, Number(save.level || save.heroLevel || 1));
    const curCh = Math.max(1, Number(ctx.maxChapter || save.chapter || 1));
    const hp = 1180 + lvl * 78;
    const atk = 104 + lvl * 7;
    const def = 40 + lvl * 3;
    return {
      id: 'kha_van',
      fighterId: 'kha_van',
      name: 'Kha Vân',
      sect: 'TuDo',
      sectLabel: 'Giang Hồ',
      role: 'Support',
      roleInfo: getRoleInfo('Support'),
      tier: 4,
      rarity: getRarityMeta(4),
      stars: Math.min(5, Math.max(2, Math.ceil(curCh / 5))),
      shards: 0,
      needShards: 0,
      needSilver: 0,
      canUpgrade: false,
      inSquad: true,
      core: true,
      affinity: kvAff,
      affinityTier: kvTier,
      portrait: './assets/images/portraits/kha_van.webp',
      hp,
      atk,
      def,
      power: Math.round(hp * 0.08 + atk * 1.1 + def * 0.8),
      biography: 'Nữ hiệp đồng hành cốt lõi cùng Trần Phong từ Quán Rồng Lửa; am hiểu thảo dược, mật đạo và hỗ trợ toàn đội.',
      autoAttack: {
        name: 'Thanh Phong Điểm Huyệt',
        type: 'magical',
        dmgMultiplier: 0.96,
        energyGain: 15,
        description: 'Tung kình phong tầm trung vào kẻ địch gần nhất và tích 15 Nộ.',
        icon: 'assets/images/skills7/npc_kha_van_basic.webp',
      },
      ultimate: {
        name: 'Liên Tâm Hộ Khí',
        type: 'magical',
        dmgMultiplier: 1.45,
        energyCost: 100,
        description: 'Hồi sinh lực và tiếp nội lực cho đồng đội yếu máu nhất, đồng thời tăng tốc ra đòn toàn đội.',
        icon: 'assets/images/skills7/npc_kha_van_ult.webp',
      },
      skillFxUrl: '',
    };
  }

  const comp = companions.find((c) => c.id === id);
  if (!comp) return null;
  const stars = getCompanionStars(save, id);
  const shards = getCompanionShards(save, id);
  const needShards = starShardCost[stars] || 0;
  const needSilver = starSilverCost[stars] || 0;
  const starMul = companionStarMultiplier(stars).statMul || 1;
  const stats = estimateUnitPower(comp, stars, starMul);
  const aff = getPairAffinity(save, 'hero', id);
  const affTier = getAffinityTier(aff);
  const tier = comp.tier || 2;
  const sectKey = comp.sect || 'TuDo';
  return {
    id,
    fighterId: id,
    name: companionDisplayName(comp),
    sect: sectKey,
    sectLabel: SECT_LABELS[sectKey] || sectKey,
    role: comp.role || 'Support',
    roleInfo: getRoleInfo(comp.role),
    tier,
    rarity: getRarityMeta(tier),
    stars,
    shards,
    needShards,
    needSilver,
    canUpgrade: stars < maxStars && shards >= needShards && (save.silver || 0) >= needSilver,
    inSquad: (save.battleSquad || []).includes(id),
    core: false,
    affinity: aff,
    affinityTier: affTier,
    portrait: companionPortrait(comp),
    hp: stats.hp,
    atk: stats.atk,
    def: stats.def,
    power: stats.power,
    biography: comp.biography || comp.skillMotif || '',
    autoAttack: comp.skills?.autoAttack || null,
    ultimate: comp.skills?.ultimate || null,
    skillFxUrl: `./assets/images/skill-fx7/${id}.webp`,
  };
}

function openHeroShowcaseModal(heroId, ctx) {
  const item = buildShowcaseDescriptor(heroId, ctx);
  if (!item) return;

  stopSpriteAnim();
  const existing = document.getElementById('afk-hero-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'afk-hero-modal';
  modal.className = 'afk-modal-backdrop';

  const grid = fighterGrid(item.fighterId);
  const atlasUrl = normalizeAssetUrl(fighterURL(item.fighterId));
  const poseDefs = grid.frames === 24 ? POSE_DEFS_24 : (grid.frames === 12 ? POSE_DEFS_12 : POSE_DEFS_6);

  const basic = item.autoAttack;
  const ult = item.ultimate;
  const basicIcon = normalizeAssetUrl(basic?.icon || '');
  const ultIcon = normalizeAssetUrl(ult?.icon || '');

  const card = document.createElement('div');
  card.className = 'afk-modal-card';
  card.style.borderColor = item.rarity.color;

  card.innerHTML = `
    <div class="afk-m-head">
      <div class="afk-m-portrait" style="border-color:${item.rarity.color};">
        <img src="${item.portrait}" alt="${item.name}" />
        <span class="afk-m-tier" style="background:${item.rarity.color};">B${item.tier}</span>
        <span class="afk-m-stars">${'★'.repeat(item.stars)}</span>
      </div>
      <div class="afk-m-title-col">
        <div class="afk-m-name-row">
          <h3>${item.name}</h3>
          <button type="button" class="afk-m-close" id="afk-m-close" aria-label="Đóng">×</button>
        </div>
        <div class="afk-badge-row">
          <span class="afk-pill" style="border-color:${item.rarity.color};color:${item.rarity.color};">Bậc ${item.tier} · ${item.rarity.name}</span>
          <span class="afk-pill ${item.roleInfo.cls}">${item.roleInfo.label} · ${item.roleInfo.line}</span>
          <span class="afk-pill sect">${item.sectLabel}</span>
        </div>
        <div class="afk-m-subline">
          <span>Lực chiến: <strong style="color:#fcd34d;">${item.power}</strong></span>
          <span>Hữu hảo: <strong style="color:${item.affinityTier.color};">${item.affinity}/100</strong></span>
        </div>
      </div>
    </div>

    <div class="afk-m-scroll">
      <div class="afk-stage-section">
        <div class="afk-sec-head">
          <span>Diễn Hoạt Sprite Chiến Đấu (${grid.frames} tư thế)</span>
          <span id="afk-frame-counter" class="afk-frame-tag">Khung 1/${grid.frames}</span>
        </div>
        <div class="afk-stage-box">
          <canvas id="afk-sprite-canvas" width="220" height="176"></canvas>
        </div>
        <div class="afk-pose-bar" id="afk-pose-bar">
          ${poseDefs.map((p, i) => `<button type="button" class="afk-pose-btn${i === 0 ? ' active' : ''}" data-pose="${p.key}">${p.label}</button>`).join('')}
        </div>
        <div class="afk-strip-title">Toàn bộ khung hình sprite (chạm để soi từng tư thế)</div>
        <div class="afk-frame-strip" id="afk-frame-strip"></div>
      </div>

      <div class="afk-stats-row">
        <div class="afk-stat-box"><span>Sinh Lực</span><strong>${item.hp}</strong></div>
        <div class="afk-stat-box"><span>Công Kích</span><strong>${item.atk}</strong></div>
        <div class="afk-stat-box"><span>Phòng Thủ</span><strong>${item.def}</strong></div>
      </div>

      <div class="afk-skills-section">
        <div class="afk-sec-head"><span>Chi Tiết Chiêu Thức &amp; Tuyệt Kỹ</span></div>
        ${basic ? `
          <div class="afk-skill-card">
            <div class="afk-skill-icon-wrap">
              ${basicIcon ? `<img src="${basicIcon}" alt="${basic.name}" onerror="this.style.display='none'" />` : ''}
            </div>
            <div class="afk-skill-body">
              <div class="afk-skill-title-row">
                <strong>${basic.name}</strong>
                <span class="afk-skill-tag basic">Đánh Thường · +${basic.energyGain || 15} Nộ</span>
              </div>
              <p>${basic.description || ''}</p>
            </div>
          </div>
        ` : ''}
        ${ult ? `
          <div class="afk-skill-card ult">
            <div class="afk-skill-icon-wrap ult">
              ${ultIcon ? `<img src="${ultIcon}" alt="${ult.name}" onerror="this.style.display='none'" />` : ''}
            </div>
            <div class="afk-skill-body">
              <div class="afk-skill-title-row">
                <strong>${ult.name}</strong>
                <span class="afk-skill-tag ult">Tuyệt Kỹ · ${ult.energyCost || 100} Nộ</span>
              </div>
              <p>${ult.description || ''}</p>
            </div>
          </div>
        ` : ''}
        ${item.skillFxUrl ? `
          <div class="afk-fx-wrap" id="afk-fx-wrap">
            <div class="afk-fx-label">Minh Họa Hiệu Ứng Tuyệt Kỹ</div>
            <img src="${item.skillFxUrl}" alt="Hiệu ứng ${ult?.name || item.name}" class="afk-fx-img" />
          </div>
        ` : ''}
        ${item.biography ? `<div class="afk-bio-note">${item.biography}</div>` : ''}
      </div>
    </div>

    <div class="afk-m-footer">
      <button type="button" class="afk-act-btn" id="afk-btn-story" ${item.id === 'hero' ? 'disabled' : ''}>Truyện</button>
      <button type="button" class="afk-act-btn${item.canUpgrade ? ' upgrade-ready' : ''}" id="afk-btn-upgrade" ${!item.canUpgrade ? 'disabled' : ''}>
        ${item.core ? 'Cốt Lõi' : (item.stars >= ctx.maxStars ? 'Tối Đa 5★' : `Đột Phá ${item.needSilver}B (${item.shards}/${item.needShards})`)}
      </button>
      <button type="button" class="afk-act-btn ${item.inSquad ? 'in-squad' : 'primary'}" id="afk-btn-deploy" ${item.core ? 'disabled' : ''}>
        ${item.core ? 'Đang Ra Trận' : (item.inSquad ? 'Rút Khỏi Đội' : 'Chọn Ra Trận')}
      </button>
    </div>
  `;

  modal.appendChild(card);
  document.body.appendChild(modal);

  // Hide FX banner cleanly if this character has no dedicated skill-fx7 image
  const fxWrap = card.querySelector('#afk-fx-wrap');
  const fxImg = fxWrap?.querySelector('img');
  if (fxImg) {
    fxImg.addEventListener('error', () => { if (fxWrap) fxWrap.style.display = 'none'; });
  }

  const closeModal = () => {
    stopSpriteAnim();
    modal.remove();
  };
  card.querySelector('#afk-m-close')?.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

  card.querySelector('#afk-btn-story')?.addEventListener('click', () => {
    closeModal();
    ctx.openCompanionStoryView(item.id);
  });
  card.querySelector('#afk-btn-upgrade')?.addEventListener('click', () => {
    const res = ctx.upgradeCompanionStar(ctx.save, item.id);
    ctx.showToast(res.msg);
    if (res.ok) {
      ctx.writeSave(ctx.save);
      ctx.syncHud();
      ctx.rerenderDrawer();
      openHeroShowcaseModal(item.id, ctx);
    }
  });
  card.querySelector('#afk-btn-deploy')?.addEventListener('click', () => {
    ctx.toggleDeploy(item.id);
    openHeroShowcaseModal(item.id, ctx);
  });

  // Live Multi-Pose Sprite Animator + Full Frame Strip
  const canvas = card.querySelector('#afk-sprite-canvas');
  const frameCounter = card.querySelector('#afk-frame-counter');
  const stripEl = card.querySelector('#afk-frame-strip');
  const poseBar = card.querySelector('#afk-pose-bar');
  const g2d = canvas && typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;

  let activePose = poseDefs[0];
  let pinnedFrame = null;
  let imgReady = false;
  const atlasImg = typeof Image !== 'undefined' ? new Image() : null;

  const drawFrameOnCanvas = (frameIdx) => {
    if (!g2d || !imgReady || !atlasImg) return;
    const cw = canvas.width;
    const ch = canvas.height;
    g2d.clearRect(0, 0, cw, ch);

    // Subtle wuxia arena glow disc
    const grad = g2d.createRadialGradient(cw / 2, ch - 26, 8, cw / 2, ch - 26, 76);
    grad.addColorStop(0, `${item.rarity.color}44`);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g2d.fillStyle = grad;
    g2d.beginPath();
    g2d.ellipse(cw / 2, ch - 26, 76, 22, 0, 0, Math.PI * 2);
    g2d.fill();

    const fw = atlasImg.naturalWidth / grid.cols;
    const fh = atlasImg.naturalHeight / grid.rows;
    const col = frameIdx % grid.cols;
    const row = Math.floor(frameIdx / grid.cols);
    const scale = Math.min((cw - 24) / fw, (ch - 18) / fh);
    const dw = fw * scale;
    const dh = fh * scale;
    g2d.drawImage(atlasImg, col * fw, row * fh, fw, fh, (cw - dw) / 2, (ch - dh) / 2 - 4, dw, dh);
    if (frameCounter) frameCounter.textContent = `Khung ${frameIdx + 1}/${grid.frames}`;
  };

  const buildFrameThumbnails = () => {
    if (!stripEl || !imgReady || !atlasImg) return;
    stripEl.innerHTML = '';
    const fw = atlasImg.naturalWidth / grid.cols;
    const fh = atlasImg.naturalHeight / grid.rows;
    for (let i = 0; i < grid.frames; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'afk-frame-thumb';
      btn.dataset.frame = String(i);
      const tc = document.createElement('canvas');
      tc.width = 48;
      tc.height = 48;
      const tctx = typeof tc.getContext === 'function' ? tc.getContext('2d') : null;
      if (tctx) {
        const col = i % grid.cols;
        const row = Math.floor(i / grid.cols);
        const sc = Math.min(44 / fw, 44 / fh);
        tctx.drawImage(atlasImg, col * fw, row * fh, fw, fh, (48 - fw * sc) / 2, (48 - fh * sc) / 2, fw * sc, fh * sc);
      }
      const num = document.createElement('span');
      num.textContent = String(i + 1);
      btn.append(tc, num);
      btn.addEventListener('click', () => {
        pinnedFrame = i;
        stripEl.querySelectorAll('.afk-frame-thumb').forEach((b) => b.classList.toggle('active', b === btn));
        poseBar?.querySelectorAll('.afk-pose-btn').forEach((b) => b.classList.remove('active'));
        drawFrameOnCanvas(i);
      });
      stripEl.appendChild(btn);
    }
  };

  poseBar?.querySelectorAll('.afk-pose-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const found = poseDefs.find((p) => p.key === btn.dataset.pose);
      if (!found) return;
      activePose = found;
      pinnedFrame = null;
      poseBar.querySelectorAll('.afk-pose-btn').forEach((b) => b.classList.toggle('active', b === btn));
      stripEl?.querySelectorAll('.afk-frame-thumb').forEach((b) => b.classList.remove('active'));
    });
  });

  if (atlasImg) {
    atlasImg.onload = () => {
      imgReady = true;
      buildFrameThumbnails();
      let startTs = 0;
      const tick = (ts) => {
        if (!document.getElementById('afk-hero-modal')) { stopSpriteAnim(); return; }
        if (!startTs) startTs = ts;
        if (pinnedFrame === null) {
          const seq = activePose.frames;
          const idx = Math.floor(((ts - startTs) / 1000) * activePose.fps) % seq.length;
          const fIdx = seq[idx];
          drawFrameOnCanvas(fIdx);
        }
        if (typeof requestAnimationFrame === 'function') {
          activeRafId = requestAnimationFrame(tick);
        }
      };
      drawFrameOnCanvas(0);
      if (typeof requestAnimationFrame === 'function') {
        activeRafId = requestAnimationFrame(tick);
      }
    };
    atlasImg.src = atlasUrl;
  }
}

export function renderAfkRosterTab(container, ctx) {
  const { save } = ctx;

  // Build descriptors for Trần Phong + Kha Vân + all recruited companions
  const rawIds = ['hero', 'kha_van', ...(save.recruited || []).filter((id) => id !== 'kha_van')];
  const uniqueIds = [...new Set(rawIds)];
  const allItems = uniqueIds.map((id) => buildShowcaseDescriptor(id, ctx)).filter(Boolean);

  // 1. Pinned 6-slot active squad bar
  const squadIds = ['hero', 'kha_van', ...(save.battleSquad || []).slice(0, 4)];
  while (squadIds.length < 6) squadIds.push(null);
  const totalPower = squadIds.reduce((sum, id) => {
    const it = id ? allItems.find((x) => x.id === id) : null;
    return sum + (it ? it.power : 0);
  }, 0);

  const strip = document.createElement('section');
  strip.className = 'afk-squad-strip';
  strip.innerHTML = `
    <div class="afk-squad-head">
      <span>Đội Hình Ra Trận (${squadIds.filter(Boolean).length}/6) · Chạm để xem hoặc rút</span>
      <span class="afk-power-pill">LC ${totalPower}</span>
    </div>
    <div class="afk-squad-6"></div>
  `;
  const slotsWrap = strip.querySelector('.afk-squad-6');
  for (const sid of squadIds) {
    const btn = document.createElement('button');
    btn.type = 'button';
    const it = sid ? allItems.find((x) => x.id === sid) : null;
    if (!it) {
      btn.className = 'afk-mini-slot empty';
      btn.textContent = '+';
    } else {
      btn.className = 'afk-mini-slot';
      btn.style.borderColor = it.rarity.color;
      btn.innerHTML = `
        <img src="${it.portrait}" alt="${it.name}" />
        ${it.core ? '<span class="afk-slot-lock">Cốt lõi</span>' : ''}
        <span class="afk-slot-name">${it.name.split(' ')[0]}</span>
      `;
      btn.addEventListener('click', () => openHeroShowcaseModal(it.id, ctx));
    }
    slotsWrap.appendChild(btn);
  }
  container.appendChild(strip);

  // 2. Filter & Sort Bar
  const filterWrap = document.createElement('section');
  filterWrap.className = 'afk-filter-bar';
  const roleChips = [
    ['ALL', 'Tất cả vị trí'],
    ['Tank', 'Đỡ Đòn'],
    ['Bruiser', 'Đấu Sĩ'],
    ['DPS', 'Sát Thương'],
    ['Support', 'Hỗ Trợ'],
  ];
  const sectChips = [
    ['ALL', 'Mọi môn phái'],
    ['ThieuLam', 'Thiếu Lâm'],
    ['NgaMi', 'Nga Mi'],
    ['CaiBang', 'Cái Bang'],
    ['DuongMon', 'Đường Môn'],
    ['VoDang', 'Võ Đang'],
    ['TuDo', 'Giang Hồ'],
  ];

  filterWrap.innerHTML = `
    <div class="afk-chip-row" data-group="role">
      ${roleChips.map(([k, lbl]) => `<button type="button" class="afk-fchip${rosterUiState.roleFilter === k ? ' active' : ''}" data-val="${k}">${lbl}</button>`).join('')}
    </div>
    <div class="afk-chip-row" data-group="sect">
      ${sectChips.map(([k, lbl]) => `<button type="button" class="afk-fchip${rosterUiState.sectFilter === k ? ' active' : ''}" data-val="${k}">${lbl}</button>`).join('')}
    </div>
    <div class="afk-toolbar">
      <select class="afk-sort-select" aria-label="Sắp xếp võ hiệp">
        <option value="squad" ${rosterUiState.sortBy === 'squad' ? 'selected' : ''}>Xếp: Đang ra trận trước</option>
        <option value="tier" ${rosterUiState.sortBy === 'tier' ? 'selected' : ''}>Xếp: Bậc cao nhất</option>
        <option value="stars" ${rosterUiState.sortBy === 'stars' ? 'selected' : ''}>Xếp: Số sao cao</option>
        <option value="power" ${rosterUiState.sortBy === 'power' ? 'selected' : ''}>Xếp: Lực chiến cao</option>
      </select>
      <span class="afk-count-label" id="afk-count-label"></span>
    </div>
  `;
  filterWrap.querySelectorAll('[data-group="role"] .afk-fchip').forEach((b) => {
    b.addEventListener('click', () => { rosterUiState.roleFilter = b.dataset.val; ctx.rerenderDrawer(); });
  });
  filterWrap.querySelectorAll('[data-group="sect"] .afk-fchip').forEach((b) => {
    b.addEventListener('click', () => { rosterUiState.sectFilter = b.dataset.val; ctx.rerenderDrawer(); });
  });
  filterWrap.querySelector('.afk-sort-select')?.addEventListener('change', (e) => {
    rosterUiState.sortBy = e.target.value;
    ctx.rerenderDrawer();
  });
  container.appendChild(filterWrap);

  // 3. Filtered & Sorted Collectible Grid (Option 2)
  const filtered = allItems.filter((it) => {
    if (rosterUiState.roleFilter !== 'ALL' && it.roleInfo.group !== rosterUiState.roleFilter) return false;
    if (rosterUiState.sectFilter !== 'ALL' && it.sect !== rosterUiState.sectFilter) return false;
    return true;
  }).sort((a, b) => {
    if (rosterUiState.sortBy === 'squad') {
      if (a.core !== b.core) return a.core ? -1 : 1;
      if (a.inSquad !== b.inSquad) return a.inSquad ? -1 : 1;
      return b.tier - a.tier || b.power - a.power;
    }
    if (rosterUiState.sortBy === 'tier') return b.tier - a.tier || b.stars - a.stars || b.power - a.power;
    if (rosterUiState.sortBy === 'stars') return b.stars - a.stars || b.tier - a.tier;
    return b.power - a.power;
  });

  const countEl = filterWrap.querySelector('#afk-count-label');
  if (countEl) countEl.textContent = `${filtered.length} võ hiệp · Chạm thẻ xem diễn hoạt`;

  const gridEl = document.createElement('div');
  gridEl.className = 'afk-roster-grid';

  for (const it of filtered) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'afk-grid-card';
    card.style.borderColor = it.rarity.color;
    card.innerHTML = `
      <div class="afk-card-art">
        <img src="${it.portrait}" alt="${it.name}" />
        <span class="afk-badge-tl" style="background:${it.rarity.color};">B${it.tier} ${it.rarity.name}</span>
        <span class="afk-badge-tr">${it.roleInfo.label}</span>
        ${it.canUpgrade ? '<span class="afk-up-dot" title="Đủ điều kiện đột phá">▲</span>' : ''}
        ${it.inSquad ? `<span class="afk-ribbon${it.core ? ' core' : ''}">${it.core ? 'Cốt Lõi' : 'Đang Ra Trận'}</span>` : ''}
      </div>
      <div class="afk-card-foot">
        <div class="afk-card-name">${it.name}</div>
        <div class="afk-card-sub">
          <span>${it.sectLabel}</span>
          <strong>${it.stars}★ · ${it.power}</strong>
        </div>
      </div>
    `;
    card.addEventListener('click', () => openHeroShowcaseModal(it.id, ctx));
    gridEl.appendChild(card);
  }
  container.appendChild(gridEl);

  if (filtered.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'prep-tip';
    empty.textContent = 'Không có võ hiệp nào khớp bộ lọc hiện tại.';
    container.appendChild(empty);
  }
}
