/**
 * DAIVIETGAME v1.1.0 — OverworldBridge (Step 1: 5-Button Dock + Living Facilities + Companion Followers)
 * Keeps 100% of wuxia-autobattler's core screens intact while providing:
 * 1) Single-row 5-button thumb-friendly bottom dock + contextual sub-tabs for all 9 native views.
 * 2) Living 2D Overworld interactive buildings (Quán Trà, Lò Rèn, Bia Nhiệm Vụ, Cổng Dịch Chuyển).
 * 3) Active party companion chibis walking behind Trần Phong on the 2D overworld.
 */
import { OverworldEngine } from './OverworldEngine.js';
import { sceneFor } from '../data/PresentationData.js';
import { COMPANIONS_BY_ID } from '../data/CompanionsData.js';

const CH1_META = {
  D01H01: { targetNpc: 'kha_van', kind: 'story', isNight: true },
  D01H02: { targetNpc: 'kha_van', kind: 'story', isNight: false },
  D01H03: { targetNpc: 'quan_chu', kind: 'story', isNight: false },
  D01H04: { targetNpc: 'ha_lap', kind: 'story', isNight: false },
  D01H05: { targetNpc: 'huyen_co_tu', kind: 'story', isNight: false },
  D01H06: { targetNpc: 'ho_ve', kind: 'battle', isNight: false },
  D01H07: { targetNpc: 'quan_chu', kind: 'story', isNight: false },
  D01H08: { targetNpc: 'huyen_co_tu', kind: 'story', isNight: true },
  D01H09: { targetNpc: 'be_na', kind: 'story', isNight: false },
  D01H10: { targetNpc: 'son_tac', kind: 'battle', isNight: false },
  D01H11: { targetNpc: 'kha_van', kind: 'story', isNight: false },
  D01H12: { targetNpc: 'tho_bay', kind: 'story', isNight: false },
  D01H13: { targetNpc: 'ba_tu', kind: 'story', isNight: true },
  D01H14: { targetNpc: 'hac_anh', kind: 'battle', isNight: true },
  D01H15: { targetNpc: 'quan_chu', kind: 'story', isNight: false },
  D01H16: { targetNpc: 'dao_tinh', kind: 'story', isNight: true },
  D01H17: { targetNpc: 'ngu_vien', kind: 'battle', isNight: false },
  D01H18: { targetNpc: 'kha_van', kind: 'story', isNight: false },
  D01H19: { targetNpc: 'ha_lap', kind: 'boss', isNight: false },
  D01H20: { targetNpc: 'dao_tinh', kind: 'story', isNight: false },
};

const DOCK_GROUPS = [
  { id: 'camp', label: 'Giang Hồ', defaultView: 'camp', views: ['camp'], subtabs: [] },
  {
    id: 'party',
    label: 'Nhân Vật',
    defaultView: 'roster',
    views: ['roster', 'hero_overview', 'profile'],
    subtabs: [
      { view: 'roster', label: 'Đội hình' },
      { view: 'hero_overview', label: 'Tổng quan NV' },
      { view: 'profile', label: 'Cường hóa NV' },
    ],
  },
  {
    id: 'gear',
    label: 'Trang Bị',
    defaultView: 'equipment',
    views: ['equipment', 'bag'],
    subtabs: [
      { view: 'equipment', label: 'Trang bị' },
      { view: 'bag', label: 'Túi đồ' },
    ],
  },
  {
    id: 'activities',
    label: 'Hoạt Động',
    defaultView: 'tavern',
    views: ['tavern', 'dungeons', 'gacha'],
    subtabs: [
      { view: 'tavern', label: 'Quán Trọ' },
      { view: 'dungeons', label: 'Bí Cảnh' },
      { view: 'gacha', label: 'Vòng Quay' },
    ],
  },
  {
    id: 'system',
    label: 'Hệ Thống',
    defaultView: 'saves',
    views: ['saves', 'codex', 'settings'],
    subtabs: [
      { view: 'saves', label: 'Lưu / Tải' },
      { view: 'codex', label: 'Kỳ Phổ' },
      { view: 'settings', label: 'Cài đặt' },
    ],
  },
];

const PORTAL_STAGES = [
  { id: 'story', name: 'Quay về cảnh Chính Truyện hiện tại', sub: 'Tự động đưa về đúng hồi đang chơi' },
  { id: 'inn', name: 'Vùng 1 · Quán Trọ Rồng Lửa (Ch 1)', sub: 'Quán Trà · Bàn Rèn · Bia Bí Cảnh' },
  { id: 'arena', name: 'Vùng 1 · Sân Hội Tây Bắc (Ch 1)', sub: 'Sân lễ khai hội Ngũ Đại Võ Viện' },
  { id: 'forge', name: 'Vùng 1 · Lò Rèn Thợ Bảy (Ch 1)', sub: 'Lò rèn 9:16 & nâng cấp trang bị' },
  { id: 'region2', name: 'Vùng 2 · Ngũ Đại Võ Viện & Rừng Trúc (Ch 2–5)', sub: 'Đình luyện võ · Thác nước · Lá trúc bay' },
  { id: 'region3', name: 'Vùng 3 · Kinh Thành Thăng Long (Ch 6–9)', sub: 'Phố chợ · Bến Chương Dương · Hoa đào & đèn lồng' },
  { id: 'region4', name: 'Vùng 4 · Sông Hồng & Đèo Hải Vân (Ch 10–14)', sub: 'Mật Khố Vạn Lợi · Đường đèo sương mù' },
  { id: 'region5', name: 'Vùng 5 · Biên Ải & Doanh Trại Thiết Giáp (Ch 15–19)', sub: 'Thành lũy · Lò rèn quân khí · Lửa trại đêm' },
  { id: 'region6', name: 'Vùng 6 · Hẻm Núi Đỏ & Tử Địa Chi Lăng (Ch 20–22)', sub: 'Ải hiểm đá đỏ · Sương đỏ Huyết Vụ' },
  { id: 'region7', name: 'Vùng 7 · Đỉnh Tây Bắc Đêm Huyết Nguyệt (Ch 23–28)', sub: 'Đàn tế cổ ngữ · Ánh Trăng Máu' },
];

const SILENT_AUDIO = { play() {} };

function chibiForCompanion(id, comp) {
  const key = String(id || '').toLowerCase();
  const name = String(comp?.name || '').toLowerCase();
  if (key.includes('kha_van') || name.includes('kha vân')) return 'kha_van';
  if (key.includes('be_na') || name.includes('bé na')) return 'be_na';
  if (key.includes('huyen_co') || name.includes('huyền cơ')) return 'huyen_co_tu';
  if (key.includes('dao_tinh') || name.includes('đạo tĩnh')) return 'dao_tinh';
  if (key.includes('vu_binh') || name.includes('vũ bình')) return 'vu_binh';
  if (key.includes('tho_bay') || name.includes('thợ bảy')) return 'tho_bay';
  if (key.includes('ba_tu') || name.includes('bà tư')) return 'ba_tu';
  if (key.includes('chu_teu') || name.includes('chú tễu')) return 'chu_teu';
  if (key.includes('bau_rach') || name.includes('bàu rách')) return 'bau_rach';
  if (key.includes('quan_chu') || name.includes('quán chủ')) return 'quan_chu';
  if (key.includes('son_quan') || name.includes('sơn quân')) return 'son_quan';
  if (key.includes('bach_son') || name.includes('bạch sơn')) return 'bach_son';
  if (key.includes('lien_su') || name.includes('liên sư') || name.includes('thiên hương')) return 'lien_su';
  if (key.includes('van_khach') || name.includes('vân khách') || name.includes('mai tước')) return 'van_khach';
  if (comp?.sect === 'ThieuLam') return 'son_quan';
  if (comp?.sect === 'VoDang') return 'dao_tinh';
  if (comp?.sect === 'CaiBang') return 'bach_son';
  if (comp?.sect === 'NgaMi') return 'lien_su';
  if (comp?.sect === 'DuongMon') return 'van_khach';
  if (comp?.role === 'tank') return 'thiet_giap_linh';
  if (comp?.role === 'assassin') return 'hac_anh';
  return 'ngu_vien';
}

export class OverworldBridge {
  constructor(app) {
    this.app = app;
    this.enabled = true;
    this.lastEpId = null;
    this.lastBattleEpId = null;
    this.nearTarget = null;
    this.bubbleTimer = null;
    this.rafId = null;
    this.lastT = performance.now();
    this.ep = null;

    this._mountDom();
    this._mountDock5();
    this._initEngine();
    this._hookApp();
    this.syncFromApp(true);
    this._syncDockState();
    this._startLoop();
  }

  _mountDom() {
    const viewCamp = document.getElementById('view-camp');
    if (!viewCamp) return;

    const retBar = document.createElement('div');
    retBar.className = 'dvg-return-2d-bar';
    retBar.hidden = true;
    retBar.innerHTML = '<button type="button" class="dvg-chip-btn" id="dvg-btn-to-2d">Mở lại Bản đồ 2D</button>';
    viewCamp.prepend(retBar);
    this.retBar = retBar;

    const root = document.createElement('div');
    root.className = 'dvg-overworld-root';
    root.id = 'dvg-overworld-root';
    root.innerHTML = `
      <canvas id="dvg-world-canvas"></canvas>
      <div class="dvg-hud-top">
        <button type="button" class="dvg-quest-pill" id="dvg-quest-pill">
          <div class="dvg-qt-badge" id="dvg-qt-badge">CHƯƠNG 1 · HỒI 1/20</div>
          <div class="dvg-qt-title" id="dvg-qt-title">Cảnh quay định mệnh</div>
          <div class="dvg-qt-hint" id="dvg-qt-hint">Chạm để tự dẫn đường tới mục tiêu</div>
        </button>
        <div class="dvg-hud-controls">
          <button type="button" class="dvg-chip-btn" id="dvg-btn-zoom">Gần</button>
          <button type="button" class="dvg-chip-btn" id="dvg-btn-classic">Thẻ gốc</button>
        </div>
      </div>
      <div class="dvg-ambient-bubble" id="dvg-ambient-bubble"></div>
      <div class="dvg-bottom-actions">
        <button type="button" class="dvg-interact-cta" id="dvg-interact-cta">Tiếp tục câu chuyện</button>
        <button type="button" class="dvg-interact-cta battle" id="dvg-resume-cta" hidden>Đấu lại trận dở</button>
      </div>
      <div class="dvg-portal-backdrop" id="dvg-portal-backdrop" hidden>
        <div class="dvg-portal-sheet">
          <div class="dvg-portal-head">
            <h3>Cổng Dịch Chuyển Giang Hồ</h3>
            <button type="button" class="dvg-chip-btn" id="dvg-portal-close">Đóng</button>
          </div>
          <div class="dvg-portal-list" id="dvg-portal-list"></div>
        </div>
      </div>
    `;
    viewCamp.prepend(root);

    this.root = root;
    this.canvas = root.querySelector('#dvg-world-canvas');
    this.qtBadge = root.querySelector('#dvg-qt-badge');
    this.qtTitle = root.querySelector('#dvg-qt-title');
    this.qtHint = root.querySelector('#dvg-qt-hint');
    this.bubble = root.querySelector('#dvg-ambient-bubble');
    this.ctaBtn = root.querySelector('#dvg-interact-cta');
    this.resumeBtn = root.querySelector('#dvg-resume-cta');
    this.zoomBtn = root.querySelector('#dvg-btn-zoom');
    this.portalBackdrop = root.querySelector('#dvg-portal-backdrop');
    this.portalList = root.querySelector('#dvg-portal-list');

    this.zoomBtn.addEventListener('click', () => {
      const mode = this.engine.toggleZoom();
      this.zoomBtn.textContent = mode === 'near' ? 'Gần' : 'Xa';
    });

    root.querySelector('#dvg-btn-classic').addEventListener('click', () => this.setEnabled(false));
    retBar.querySelector('#dvg-btn-to-2d').addEventListener('click', () => this.setEnabled(true));

    root.querySelector('#dvg-quest-pill').addEventListener('click', () => {
      if (this.ep) this.engine.walkToObjective(this.ep);
    });

    this.ctaBtn.addEventListener('click', () => {
      if (this.nearTarget) {
        if (this.nearTarget.kind === 'facility') this.engine.cb.onInteractFacility?.(this.nearTarget.item);
        else if (this.nearTarget.kind === 'prop') this.engine.cb.onInteractProp?.(this.nearTarget.item);
        else this.engine.cb.onInteractNpc?.(this.nearTarget.item);
      } else {
        this._launchStoryMain();
      }
    });

    this.resumeBtn.addEventListener('click', () => {
      document.getElementById('btn-resume-battle')?.click();
    });

    root.querySelector('#dvg-portal-close').addEventListener('click', () => this._closePortal());
    this.portalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.portalBackdrop) this._closePortal();
    });

    document.body.classList.add('dvg-overworld-on', 'dvg-dock5-on');
  }

  _mountDock5() {
    // Contextual Sub-Tabs Bar (shown only when on multi-view groups: Nhân Vật / Trang Bị / Hoạt Động / Hệ Thống)
    const subtabs = document.createElement('div');
    subtabs.id = 'dvg-subtabs';
    subtabs.className = 'dvg-subtabs';
    subtabs.hidden = true;
    const appMain = document.getElementById('app-main');
    if (appMain) appMain.prepend(subtabs);
    this.subtabsEl = subtabs;

    // Fixed 5-Button Single-Row Bottom Dock
    const dock = document.createElement('nav');
    dock.id = 'dvg-dock-5';
    dock.className = 'dvg-dock-5';
    dock.setAttribute('aria-label', 'Điều hướng 5 nút');
    dock.hidden = true;

    for (const grp of DOCK_GROUPS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dvg-dock-btn';
      btn.dataset.group = grp.id;
      btn.innerHTML = `<span class="dvg-dock-label">${grp.label}</span>`;
      btn.addEventListener('click', () => {
        if (this.app.model?.running) return;
        this._navigateToView(grp.defaultView);
      });
      dock.appendChild(btn);
    }
    document.body.appendChild(dock);
    this.dock5El = dock;
  }

  _navigateToView(view) {
    try {
      this.app.run(() => this.app.setView(view));
    } catch {
      const origBtn = document.querySelector(`#main-nav button[data-view="${view}"], [data-view="${view}"]`);
      origBtn?.click();
    }
  }

  _syncDockState() {
    if (!this.dock5El || !this.subtabsEl) return;
    const view = this.app.view || 'title';
    const hideDock = ['battle', 'title', 'dialogue', 'ending'].includes(view);
    this.dock5El.hidden = hideDock;
    document.body.classList.toggle('dvg-has-dock5', !hideDock);

    if (hideDock) {
      this.subtabsEl.hidden = true;
      return;
    }

    const activeGroup = DOCK_GROUPS.find((g) => g.views.includes(view)) || DOCK_GROUPS[0];
    this.dock5El.querySelectorAll('.dvg-dock-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.group === activeGroup.id);
      btn.disabled = Boolean(this.app.model?.running);
    });

    if (activeGroup.subtabs.length > 0) {
      this.subtabsEl.hidden = false;
      this.subtabsEl.replaceChildren();
      for (const tab of activeGroup.subtabs) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `dvg-subtab-btn${tab.view === view ? ' active' : ''}`;
        b.textContent = tab.label;
        b.addEventListener('click', () => this._navigateToView(tab.view));
        this.subtabsEl.appendChild(b);
      }
    } else {
      this.subtabsEl.hidden = true;
    }
  }

  _openPortal() {
    if (!this.portalBackdrop || !this.portalList) return;
    this.engine.paused = true;
    this.portalList.replaceChildren();
    for (const st of PORTAL_STAGES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dvg-portal-item';
      btn.innerHTML = `<strong>${st.name}</strong><span>${st.sub}</span>`;
      btn.addEventListener('click', () => {
        this._closePortal();
        if (st.id === 'story') {
          this.syncFromApp(true);
        } else {
          this.engine.teleportToScene(st.id);
        }
      });
      this.portalList.appendChild(btn);
    }
    this.portalBackdrop.hidden = false;
  }

  _closePortal() {
    if (!this.portalBackdrop) return;
    this.portalBackdrop.hidden = true;
    this.engine.paused = !(this.enabled && this.app.view === 'camp');
  }

  _initEngine() {
    this.engine = new OverworldEngine(this.canvas, SILENT_AUDIO, {
      getEpisode: () => this.ep,
      onZoneChange: () => {},
      onCutsceneChange: (active) => {
        this.root.classList.toggle('cutscene-mode', active);
      },
      onTriggerEpisode: () => {
        this._launchStoryMain();
      },
      onNearChange: (target) => {
        this.nearTarget = target;
        this._refreshCta();
      },
      onInteractFacility: (fac) => {
        if (!fac) return;
        if (fac.action === 'portal') {
          this._openPortal();
        } else if (fac.action.startsWith('view:')) {
          const targetView = fac.action.slice(5);
          this._navigateToView(targetView);
        }
      },
      onInteractNpc: (npc) => {
        const tz = this.engine.director.triggerZone;
        if (tz && !tz.fired && tz.autoTargetNpc === npc.id) {
          tz.fired = true;
          this.engine.director.startCutscene(tz.cutscene, this.engine.player, SILENT_AUDIO, () => this._launchStoryMain());
          return;
        }
        if (this.ep && npc.id === (this.engine?.director?.targetNpc || this.ep.targetNpc)) {
          this._launchStoryMain();
        } else {
          this.showBubble(npc.name, npc.ambient || '...');
        }
      },
      onInteractProp: (prop) => {
        const tz = this.engine.director.triggerZone;
        if (prop.target && tz && !tz.fired) {
          tz.fired = true;
          this.engine.director.startCutscene(tz.cutscene, this.engine.player, SILENT_AUDIO, () => this._launchStoryMain());
          return;
        }
        this.showBubble(prop.name, prop.hint || 'Không có gì bất thường.');
      },
    });
  }

  _hookApp() {
    const app = this.app;
    const origRender = app.render.bind(app);
    app.render = (...args) => {
      const res = origRender(...args);
      try {
        this.syncFromApp(false);
        this._syncDockState();
      } catch (e) {
        console.warn('[DAIVIETGAME] Overworld sync:', e);
      }
      return res;
    };

    const origSetView = app.setView.bind(app);
    app.setView = (view, ...rest) => {
      const prevView = app.view;
      const res = origSetView(view, ...rest);
      try {
        this._syncDockState();
        if (view === 'camp') {
          this.engine.paused = !this.enabled;
          this.engine.resize();
          const prevEpId = this.lastBattleEpId;
          this.syncFromApp(false);
          if (prevView === 'battle' && prevEpId && this.ep?.id !== prevEpId) {
            this.lastBattleEpId = null;
          }
        } else {
          this.engine.paused = true;
        }
      } catch (e) {
        console.warn('[DAIVIETGAME] Overworld view sync:', e);
      }
      return res;
    };
  }

  setEnabled(on) {
    this.enabled = Boolean(on);
    document.body.classList.toggle('dvg-overworld-on', this.enabled);
    if (this.root) this.root.hidden = !this.enabled;
    if (this.retBar) this.retBar.hidden = this.enabled;
    this.engine.paused = !(this.enabled && this.app.view === 'camp');
    if (this.enabled) {
      this.engine.resize();
      this.syncFromApp(true);
    }
  }

  _syncFollowers() {
    const activeIds = this.app.model?.session?.party?.active || [];
    const list = activeIds.slice(0, 3).map((id) => {
      const comp = COMPANIONS_BY_ID?.[id];
      return {
        id,
        name: comp?.name || 'Đồng hành',
        sprite: chibiForCompanion(id, comp),
      };
    });
    this.engine.setFollowers(list);
  }

  _buildEpisodeFromApp() {
    const session = this.app.model?.session;
    if (!session) return null;
    const quest = this.app.model.mainQuest?.() || this.app.model.currentQuest?.();
    if (!quest) {
      return {
        id: 'FREE_ROAM',
        chapter: session.storyProgress?.currentChapter || 1,
        episode: 20,
        title: 'Hành trình đã khép lại',
        location: 'Quán Trọ Rồng Lửa',
        targetNpc: 'quan_chu',
        kind: 'story',
        isNight: false,
        objective: 'Tự do dạo bản đồ hoặc xem lại kết cục',
        sceneUrl: null,
      };
    }

    const ch1 = CH1_META[quest.id];
    const kind = ch1?.kind || (quest.boss ? 'boss' : quest.battle ? 'battle' : 'story');
    const targetNpc = ch1?.targetNpc || (kind === 'boss' ? 'ha_lap' : kind === 'battle' ? 'ho_ve' : 'kha_van');
    let sceneUrl = null;
    try { sceneUrl = sceneFor(quest); } catch {}

    return {
      id: quest.id,
      chapter: quest.chapter || session.storyProgress?.currentChapter || 1,
      episode: quest.episode || session.storyProgress?.currentEpisode || 1,
      title: quest.title || 'Chính truyện',
      location: quest.location || 'Giang Hồ',
      targetNpc,
      kind,
      isNight: Boolean(ch1?.isNight),
      objective: quest.objective || quest.location || 'Chạm để tự dẫn đường tới mục tiêu',
      sceneUrl,
    };
  }

  syncFromApp(force) {
    const nextEp = this._buildEpisodeFromApp();
    if (!nextEp) return;
    const changed = force || nextEp.id !== this.lastEpId;
    this.ep = nextEp;
    this._syncFollowers();

    if (changed) {
      this.lastEpId = nextEp.id;
      this.engine.syncEpisode(nextEp.id === 'FREE_ROAM' ? null : nextEp, {
        reposition: true,
        snapCamera: true,
        forceBanner: this.app.view === 'camp',
      });
    }

    const hasAmbush = Boolean(this.engine.director.triggerZone && !this.engine.director.triggerZone.fired);
    const kindTxt = hasAmbush
      ? 'KHÁM PHÁ'
      : nextEp.kind === 'boss'
        ? 'BOSS'
        : nextEp.kind === 'battle'
          ? 'CHIẾN ĐẤU'
          : 'CỐT TRUYỆN';

    if (nextEp.id === 'FREE_ROAM') {
      this.qtBadge.textContent = 'CHÍNH TRUYỆN · HOÀN THÀNH';
      this.qtTitle.textContent = nextEp.title;
      this.qtHint.textContent = nextEp.objective;
    } else {
      this.qtBadge.textContent = `CHƯƠNG ${nextEp.chapter} · HỒI ${nextEp.episode}/20 (${kindTxt})`;
      this.qtTitle.textContent = nextEp.title;
      this.qtHint.textContent = this.engine.getTrackerHint();
    }

    const pendingBtn = document.getElementById('btn-resume-battle');
    const hasPending = Boolean(pendingBtn && !pendingBtn.hidden);
    if (this.resumeBtn) this.resumeBtn.hidden = !hasPending;
    this._refreshCta();
  }

  _refreshCta() {
    if (!this.ctaBtn) return;
    const ep = this.ep;
    const mainBtn = document.getElementById('btn-main-quest');
    const mainDisabled = Boolean(mainBtn?.disabled);

    if (this.nearTarget) {
      if (this.nearTarget.kind === 'facility') {
        this.ctaBtn.classList.remove('battle');
        this.ctaBtn.classList.add('facility');
        this.ctaBtn.textContent = this.nearTarget.item.cta || `Mở: ${this.nearTarget.item.name}`;
        this.ctaBtn.hidden = false;
        return;
      }
      this.ctaBtn.classList.remove('facility');
      if (this.nearTarget.kind === 'prop') {
        this.ctaBtn.classList.remove('battle');
        this.ctaBtn.textContent = `Kiểm tra: ${this.nearTarget.item.name}`;
        this.ctaBtn.hidden = false;
        return;
      }
      const npc = this.nearTarget.item;
      const isTarget = ep && npc.id === (this.engine?.director?.targetNpc || ep.targetNpc) && !this.engine.director.triggerZone;
      const isBattle = isTarget && (ep.kind === 'battle' || ep.kind === 'boss');
      this.ctaBtn.classList.toggle('battle', isBattle);
      this.ctaBtn.textContent = isBattle
        ? `Khiêu chiến: ${npc.name}`
        : isTarget
          ? `Hồi ${ep.episode}: Gặp ${npc.name}`
          : `Trò chuyện: ${npc.name}`;
      this.ctaBtn.hidden = false;
      return;
    }

    this.ctaBtn.classList.remove('facility');
    if (mainDisabled) {
      this.ctaBtn.hidden = true;
    } else {
      const isBattle = ep && (ep.kind === 'battle' || ep.kind === 'boss');
      this.ctaBtn.classList.toggle('battle', Boolean(isBattle));
      this.ctaBtn.textContent = mainBtn?.textContent?.trim() || 'Tiếp tục câu chuyện';
      this.ctaBtn.hidden = false;
    }
  }

  _launchStoryMain() {
    if (this.ep && (this.ep.kind === 'battle' || this.ep.kind === 'boss')) {
      this.lastBattleEpId = this.ep.id;
    }
    const btn = document.getElementById('btn-main-quest');
    if (btn && !btn.disabled) {
      btn.click();
    } else if (typeof this.app.showMain === 'function') {
      this.app.run(() => this.app.showMain());
    }
  }

  showBubble(speaker, text) {
    if (!this.bubble) return;
    this.bubble.innerHTML = `<strong>${speaker}:</strong> ${text}`;
    this.bubble.classList.add('show');
    clearTimeout(this.bubbleTimer);
    this.bubbleTimer = setTimeout(() => this.bubble.classList.remove('show'), 3200);
  }

  _startLoop() {
    const tick = (now) => {
      const dt = Math.min(0.05, (now - this.lastT) / 1000);
      this.lastT = now;
      if (this.enabled && this.app.view === 'camp' && !document.hidden) {
        this.engine.update(dt);
        this.engine.render(now);
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }
}
