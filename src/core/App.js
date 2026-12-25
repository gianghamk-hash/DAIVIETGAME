import { ChapterBannerUI } from '../ui/ChapterBannerUI.js';
import { buildBattleSummary } from '../ui/BattleSummaryUI.js';
import { showPrebattle } from '../ui/PrebattleUI.js';
import {MAX_AFFINITY7} from '../data/MaxAffinity7.js';
import {roleTag} from '../ui/RoleTagUI.js';
import {mountTeamEffects} from '../ui/TeamEffects.js';
import {continuityFor} from '../data/StoryContinuity.js';
import { mountGachaUI } from '../ui/GachaUI.js';
import { storyLines } from '../data/StoryChaptersData.js';
import { rarityLabel, shardsNeededForRank } from '../data/GachaData.js';
import { choiceEffectBadge, getKarmaTier } from '../data/KarmaTiersData.js';
import { choiceReactionFor } from '../data/StoryChoicesData.js';
import { endingLinesWithKarma } from '../data/DaiVietStoryData.js';
import { getActiveBondCombos } from '../data/BondCombosData.js';
import { mountWorldUI } from '../ui/WorldUI.js';
import { STATUS_LABELS } from '../data/StrategyData.js';
import { CONFIG } from '../config.js';
import { GameEngine } from './GameEngine.js';
import { StateManager, GAME_STATE } from './StateManager.js';
import { bus, EVT } from './EventBus.js';
import { Campaign, itemCount } from './Campaign.js';
import { maxActiveCompanionsForChapter, maxTeamSlotsForChapter, nextSlotUnlockHint } from './FormationCap.js';
import { computeTeamPower } from './CombatPower.js';
import { MAIN_QUESTS, RECRUIT_QUESTS, ENDINGS } from '../data/QuestsData.js';
import { COMPANIONS_BY_ID } from '../data/CompanionsData.js';
import { portraitURL } from '../data/ArtURLs.js';
import {EQUIPMENT_BY_ID} from '../data/EquipmentData.js';
import {expansionRecruitEnding} from '../data/ExpansionCast.js';
import { getSectName, SECTS } from '../data/SectsData.js';
import { getActiveSynergies } from '../data/SynergiesData.js';
import { changeSect, expToNextLevel } from '../entities/HeroBuild.js';
import { Hero } from '../entities/Hero.js';
import { renderHeroStats } from '../ui/HeroReadout.js';
import {
  portrait,
  decorateRarity,
  stylePortrait,
  icon,
  decorateIcons,
  SECT_ART
} from '../ui/Visuals.js';
import { BattleRenderer } from '../ui/BattleRenderer.js';
import { initLayoutMode, initArenaStyle } from '../ui/LayoutMode.js';
import { DialogueUI, speakerPortrait } from '../ui/DialogueUI.js';
import { mountFormationUI } from '../ui/FormationUI.js';
import { mountSkillTreeUI } from '../ui/SkillTreeUI.js';
import { mountCodexUI } from '../ui/CodexUI.js';
import { mountSaveUI } from '../ui/SaveUI.js';
import { SoundManager } from '../audio/SoundManager.js';
import { renderJourneyRoster, renderBattleAdvice } from '../ui/JourneyUI.js';
import {storyRecruit7,acquisitionText7} from '../data/Recruitment7.js';
import {companionLifecycle} from '../data/CompanionLifecycleData.js';
import { battleScene, sceneFor } from '../data/PresentationData.js';
import { battleIntent } from '../combat/BattleIntent.js';
import { storyPerson, isDaiViet, PLOT_UNLOCKS,storyPoolAllows } from '../data/DaiVietCast.js';
import { resolveDaiVietQuest } from '../data/DaiVietStoryData.js';
import {ENROLLMENT_QUEST,sectReady,storyHeroBuild,heroAppearance,heroSectLabel,heroStoryTitle,heroLines} from '../data/HeroIdentity.js';
import { renderMissionStatus } from '../ui/MissionUI.js';
import { mountUsability } from '../ui/UsabilityUI.js';
const el = (id) => document.getElementById(id);
function node(tag, text, className) {
  const result = document.createElement(tag);
  if (text !== undefined) result.textContent = text;
  if (className) result.className = className;
  return result;
}
const STATES = {
  title: 'TITLE',
  camp: 'CAMP',
  roster: 'ROSTER',
  hero_overview: 'CAMP',
  profile: 'CAMP',
  equipment: 'CAMP',
  gacha: 'CAMP',
  bag: 'CAMP',
  codex: 'CAMP',
  saves: 'CAMP',
  settings: 'CAMP',
  tavern: 'CAMP',
  dungeons: 'CAMP',
  dialogue: 'DIALOGUE',
  battle: 'BATTLE',
  ending: 'ENDING'
};
export class App {
  constructor() {
    this.engine = new GameEngine();
    this.states = new StateManager();
    this.sound = new SoundManager();
    this.chapterBanner = new ChapterBannerUI(this.sound);
    this._lastBannerChapter = null;
    this.view = 'title';
    this.cinematicRemaining = 0;
    this.effectTimer = null;
    this.impactTimer = null;
    this.lastImpact = 0;
    this.recruitFilter = 'all';
    this.toastTimer = null;
    this.ready = false;
    this.hasLoaded = false;
    this.frameTime = 0;
    this.unitNodes = new Map();
    this.intentNodes = new Map();
    this.lastSfx = 0;
    this.renderer = new BattleRenderer(el('game-canvas'));
    this.dialogue = new DialogueUI(el('dialogue-root'));
    this.model = new Campaign({
      onChange: (reason) => this.changed(reason),
      onBattleEvent: (event) => this.battleEvent(event)
    });
  }
  toast(message, error = false) {
    const status = el('app-message');
    status.textContent = message;
    status.dataset.error = String(error);
    status.dataset.visible = 'true';
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(
      () => {
        status.dataset.visible = 'false';
      },
      error ? 8000 : 4500
    );
  }
  run(action) {
    try {
      return action();
    } catch (error) {
      this.toast(error.message, true);
      return null;
    }
  }
  async init() {
    this.states.go(GAME_STATE.TITLE);
    this.progress = mountSkillTreeUI({
      getState: () => ({...this.model.session,hero:storyHeroBuild(this.model.session)}),
      allowTraining: false,
      canEdit: () =>
        !this.model.running && sectReady(this.model.session),
      sound: this.sound,
      openEquipment: () => this.run(() => this.setView('equipment')),
      onChange: (hero, inventory) => this.model.updateProfile(hero, inventory)
    });
    this.formation = mountFormationUI({
      root: el('formation-root'),
      getState: () => this.model.session,
      canEdit: () => !this.model.running,
      onMove: (formation) => this.model.setFormation(formation),
      onError: (text) => this.toast(text, true)
    });
    this.codex=mountCodexUI({getState:()=>this.model.session});
    decorateIcons();
    this.shopInventory=el('shop-inventory');
    this.bind();
    for (const id of ['companion-search', 'companion-tier'])
      el(id).addEventListener(
        id === 'companion-search' ? 'input' : 'change',
        () => this.renderRoster()
      );
    this.world = mountWorldUI(this);
    const caseButton = node('button', 'Sổ đầu mối vụ án');
    caseButton.type = 'button';
    caseButton.id = 'btn-casebook';
    caseButton.addEventListener('click', () =>
      this.run(() => this.world.openCasebook())
    );
    el('btn-main-quest').after(caseButton);
    this.gacha = mountGachaUI(this);
    this.usability = mountUsability(this);
    this.ready = true;
    this.storage = await mountSaveUI({
      getSnapshot: () => this.snapshot(),
      restoreSnapshot: (data) => this.restore(data),
      resetSession: () => {
        this.model.newGame({story:new URLSearchParams(location.search).get('story')==='legacy'?'legacy':'dai-viet'});
        this.hasLoaded = false;
        this._lastBannerChapter = null;
        this.setView('title');
      },
      engine: this.engine,
      onRename: (name) => this.model.rename(name)
    });
    this.engine.addUpdater((dt) =>
      !this.awaitingBattle && this.model.update(dt * (this.cinematicRemaining > 0 ? 0.35 : 1))
    );
    this.engine.addRenderer((_alpha, dt) => {
      if (!this.engine.paused)
        this.cinematicRemaining = Math.max(0, this.cinematicRemaining - dt);
      if (this.view === 'battle') this.renderer.render(dt);
      this.frameTime += dt;
      if (this.frameTime >= 0.2) {
        this.frameTime = 0;
        this.updateBattleStatus();
      }
    });
    bus.on(EVT.FRAME, ({ frameDt }) => {
      if (this.view !== 'title' && !this.engine.paused && !document.hidden)
        this.model.session.playtimeSeconds += frameDt;
    });
    bus.on(EVT.TIMESCALE_CHANGED, () => this.syncSpeed());
    this.engine.start();
    this.refresh();
    this.setView('title');
    el('boot-status').hidden = true;
    if (!this.storage.backend)
      this.toast(
        'Trình duyệt chưa cho lưu tự động. Bạn vẫn có thể chơi và xuất file ở mục Lưu / Tải.',
        true
      );
    window.__game = this; // inspection only; no hidden campaign shortcuts
    this.layout = initLayoutMode({ onLayoutChange: () => { this.renderer.resize(); this.renderer.render(0); }, toast: (m) => this.toast(m) });
    this.arenaStyle = initArenaStyle({ onStyleChange: () => { this.renderer.resize(); this.renderer.render(0); }, toast: (m) => this.toast(m) });
    window.addEventListener('resize', () => this.renderer.resize());
    document.addEventListener('visibilitychange', () =>
      this.sound.visibilityChanged()
    );
    window.addEventListener('pagehide', () => {
      this.sound.setMuted(true);
      this.engine.stop();
    });
    window.addEventListener('pageshow', () => {
      this.sound.setMuted(this.model.session.settings.muted);
      this.engine.start();
    });
  }
  bind() {
    const picker = el('sect-picker');
    for (const sect of ['ThieuLam', 'VoDang', 'CaiBang', 'NgaMi', 'DuongMon']) {
      const button = node('button', undefined, 'sect-option');
      button.type = 'button';
      button.dataset.sectPick = sect;
      button.setAttribute('aria-label', `Chọn ${getSectName(sect)}`);
      button.append(
        portrait(sect),
        node('span', getSectName(sect), 'sect-name')
      );
      button.addEventListener('click', () => {
        el('hero-sect').value = sect;
        this.syncSectPicker();
        this.sound.sfx('click');
      });
      picker.append(button);
    }
    el('hero-sect').addEventListener('change', () => this.syncSectPicker());
    el('hero-name').addEventListener('input',()=>{if(!this.hasLoaded)this.renderPlayer();});
    this.syncSectPicker();
    document
      .querySelectorAll('[data-profile-tab]')
      .forEach((button) =>
        button.addEventListener('click', () =>
          this.selectProfileTab(button.dataset.profileTab)
        )
      );
    // Follow the WAI-ARIA tabs pattern with roving focus and arrow navigation.
    el('tab-skills').parentElement.addEventListener('keydown', (event) => {
      const tabs = [...document.querySelectorAll('[data-profile-tab]')],
        current = tabs.indexOf(document.activeElement);
      if (
        current < 0 ||
        !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)
      )
        return;
      event.preventDefault();
      const index =
        event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? tabs.length - 1
            : (current + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) %
              tabs.length;
      tabs[index].focus();
      this.selectProfileTab(tabs[index].dataset.profileTab);
    });
    this.selectProfileTab('skills');
    for (const button of document.querySelectorAll('[data-gacha-tab]')) {
      button.addEventListener('click', () => this.selectGachaTab(button.dataset.gachaTab));
    }
    this.selectGachaTab('hero');
    el('btn-overview-to-profile')?.addEventListener('click', () => this.run(() => this.setView('profile')));
    el('btn-overview-to-equip')?.addEventListener('click', () => this.run(() => this.setView('equipment')));
    document.querySelectorAll('[data-recruit-filter]').forEach((button) =>
      button.addEventListener('click', () => {
        this.recruitFilter = button.dataset.recruitFilter;
        document
          .querySelectorAll('[data-recruit-filter]')
          .forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
        this.renderRoster();
      })
    );
    document
      .querySelectorAll('[data-view]')
      .forEach((button) =>
        button.addEventListener('click', () =>
          this.run(() => this.setView(button.dataset.view))
        )
      );
    el('brand-home').addEventListener('click', (event) => {
      event.preventDefault();
      this.run(() =>
        this.setView(this.hasLoaded ? 'camp' : 'title')
      );
    });
    el('new-game-form').addEventListener('submit', (event) => {
      event.preventDefault();
      this.run(() => {
        if (
          this.model.session.storyProgress.completedQuests.length &&
          !window.confirm(
            'Khởi hành mới sẽ thay ô tự lưu. Năm ô thủ công được giữ nguyên. Tiếp tục?'
          )
        )
          return;
        this.model.newGame({
          story:new URLSearchParams(location.search).get('story')==='legacy'?'legacy':'dai-viet',
          name: el('hero-name').value.trim().normalize('NFC'),
          sect: new URLSearchParams(location.search).get('story')==='legacy'?el('hero-sect').value:null
        });
        this.hasLoaded = true;
        this.refresh();
        this.setView('camp');
        this.toast('Mở chính truyện để bắt đầu '+this.model.catalog.title+'.');
        this.unlockIfEnabled();
      });
    });
    el('btn-continue').addEventListener('click', () =>
      this.run(() => {
        if (!isDaiViet(this.model.session)&&!this.model.session.hero.sect)
          this.model.updateProfile(
            changeSect(
              this.model.session.hero,
              el('hero-sect').value,
              this.model.session.inventory
            ),
            this.model.session.inventory
          );
        this.setView(
          this.model.session.storyProgress.endingId ? 'ending' : 'camp'
        );
        this.unlockIfEnabled();
      })
    );
    for (const id of ['btn-title-saves'])
      el(id).addEventListener('click', () =>
        this.run(() => this.setView('saves'))
      );
    for (const id of [
      'btn-saves-title',
      'btn-settings-title',
      'btn-ending-title'
    ])
      el(id).addEventListener('click', () =>
        this.run(() => this.setView('title'))
      );
    el('btn-main-quest').addEventListener('click', () =>
      this.run(() => this.showMain())
    );
    el('btn-resume-battle').addEventListener('click', () =>
      this.run(() => {
        this.clearBattle();
        this.model.retryEncounter();
        this.enterBattle();
      })
    );
    el('btn-practice').addEventListener('click', () =>
      this.run(() => {
        this.clearBattle();
        this.model.practice();
        this.enterBattle();
      })
    );
    document.querySelectorAll('[data-buy]').forEach((button) =>
      button.addEventListener('click', () =>
        this.run(() => {
          this.model.buy(button.dataset.buy);
          this.toast('Đã mua vật phẩm.');
          this.sound.sfx('click');
        })
      )
    );
    el('btn-pause').addEventListener('click', () => this.engine.togglePause());
    this.initBattleFloatingRail();
    this.initFolderHubDrawer();
    document
      .querySelectorAll('[data-scale]')
      .forEach((button) =>
        button.addEventListener('click', () =>
          this.engine.setTimeScale(Number(button.dataset.scale))
        )
      );
    window.addEventListener('keydown', (event) => {
      if (
        this.view !== 'battle' ||
        event.repeat ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.target.closest(
          'input, select, textarea, button, summary, [contenteditable]'
        )
      )
        return;
      if (event.code === 'Space') {
        event.preventDefault();
        this.engine.togglePause();
      }
      if (['Digit1', 'Digit2', 'Digit3'].includes(event.code))
        this.engine.setTimeScale(Number(event.code.slice(-1)));
    });
    el('btn-retreat').addEventListener('click', () =>
      this.run(() => this.model.retreat())
    );
    el('btn-battle-camp').addEventListener('click', () =>
      this.run(() => this.setView(this.model.lastResult?.kind==='dungeon'?'dungeons':'camp'))
    );
    el('btn-story-next').addEventListener('click',()=>this.run(()=>{
      if(this.view==='battle'&&this.model.lastResult?.winner==='home'&&this.model.lastResult.kind==='main')this.showMain();
    }));
    el('btn-ending-camp').addEventListener('click', () =>
      this.run(() => this.setView('camp'))
    );
    el('btn-audio').addEventListener('click', async () => {
      try {
        const muted = !this.model.session.settings.muted;
        if (!muted) await this.sound.unlock();
        this.model.setSettings({ muted });
        this.applyAudio();
      } catch (error) {
        this.toast(error.message, true);
      }
    });
    el('audio-volume').addEventListener('input', () =>
      this.run(() => {
        const v = Number(el('audio-volume').value) / 100;
        this.model.setSettings({ volume: v, bgmVolume: v });
      })
    );
    el('audio-sfx-volume')?.addEventListener('input', () =>
      this.run(() => {
        const v = Number(el('audio-sfx-volume').value) / 100;
        this.model.setSettings({ sfxVolume: v });
      })
    );
    el('smart-hold-stun')?.addEventListener('change', () =>
      this.run(() => {
        const on = Boolean(el('smart-hold-stun').checked);
        this.model.setSettings({ smartHoldStun: on });
        if (this.model.battle) this.model.battle.smartHoldStun = on;
      })
    );
    el('version-label').textContent =
      `Phiên bản ${CONFIG.VERSION} · 20 chương xuyên suốt · Lưu ngoại tuyến trên thiết bị`;
  }
  unlockIfEnabled() {
    if (!this.model.session.settings.muted)
      this.sound.unlock().catch((error) => this.toast(error.message, true));
  }
  applyAudio() {
    const st = this.model?.session?.settings ?? {};
    const muted = Boolean(st.muted);
    const bgm = Number.isFinite(st.bgmVolume) ? st.bgmVolume : Number.isFinite(st.volume) ? st.volume : 0.35;
    const sfx = Number.isFinite(st.sfxVolume) ? st.sfxVolume : Number.isFinite(st.volume) ? st.volume : 0.45;
    try {
      this.sound.setMuted(muted);
      this.sound.setBgmVolume(bgm);
      this.sound.setSfxVolume(sfx);
    } catch (err) {
      console.warn('Audio subsystem warning:', err);
    }
    const bgmInput = el('audio-volume');
    if (bgmInput) bgmInput.value = String(Math.round(bgm * 100));
    const bgmLabel = el('audio-bgm-label');
    if (bgmLabel) bgmLabel.textContent = `${Math.round(bgm * 100)}%`;
    const sfxInput = el('audio-sfx-volume');
    if (sfxInput) sfxInput.value = String(Math.round(sfx * 100));
    const sfxLabel = el('audio-sfx-label');
    if (sfxLabel) sfxLabel.textContent = `${Math.round(sfx * 100)}%`;
    const smartStun = el('smart-hold-stun');
    if (smartStun) smartStun.checked = st.smartHoldStun ?? true;
    const btnAudio = el('btn-audio');
    if (btnAudio) {
      btnAudio.replaceChildren(icon(muted ? 'mute' : 'sound'));
      btnAudio.setAttribute('aria-label', muted ? 'Bật âm thanh' : 'Tắt âm thanh');
      btnAudio.title = muted ? 'Bật âm thanh' : 'Tắt âm thanh';
      btnAudio.setAttribute('aria-pressed', String(!muted));
    }
    const statusEl = el('audio-status');
    if (statusEl) {
      statusEl.textContent = `${muted ? 'Đang tắt' : 'Đã bật'} · Nhạc ${Math.round(bgm * 100)}% · Hiệu ứng ${Math.round(sfx * 100)}%`;
    }
  }
  setView(view) {
    document.body?.classList?.toggle('in-battle', arguments[0] === 'battle'); this._syncFolderBadge?.(); if (arguments[0] !== 'battle') { document.body?.classList?.remove('battle-finished'); document.body?.classList?.remove('battle-manual-ult'); }
    if (!Object.hasOwn(STATES, view))
      throw new Error('Màn hình không tồn tại.');
    if (this.model.running && view !== 'battle')
      throw new Error('Hãy kết thúc hoặc rút lui trước khi rời trận.');
    if (globalThis.document?.documentElement) globalThis.document.documentElement.dataset.view = view;
    const target = STATES[view];
    if (this.states.current !== target) {
      const current = this.states.current;
      if (
        (current === 'TITLE' && !['CAMP', 'DIALOGUE'].includes(target)) ||
        (current === 'ROSTER' && target !== 'BATTLE') ||
        (current === 'BATTLE' && target !== 'DIALOGUE') ||
        (current === 'DIALOGUE' && target === 'ROSTER') ||
        (current === 'ENDING' && target !== 'TITLE')
      )
        this.states.go('CAMP');
      if (this.states.current !== target && !this.states.go(target))
        throw new Error('Không thể chuyển màn hình lúc này.');
    }
    this.usability?.beforeView(this.view,view);
    this.view = view;
    document.body.dataset.scene = view;
    for (const id of Object.keys(STATES)) { const sec = el(`view-${id}`); if (sec) sec.hidden = id !== view; }
    el('main-nav').hidden =
      view === 'battle' ||
      view === 'title' ||
      (!this.model.session.hero.sect && view === 'saves');
    document.querySelectorAll('[data-view]').forEach((button) => {
      button.setAttribute(
        'aria-current',
        button.dataset.view === view ? 'page' : 'false'
      );
      button.disabled = this.model.running;
    });
    this.sound.setTrack(
      view === 'battle' && this.model.running
        ? 'battle'
        : view === 'title'
          ? 'title'
          : view === 'ending'
            ? 'ending'
            : 'camp'
    );
    if (view === 'battle') this.renderer.resize();
    if(view==='codex')this.codex?.render();
    if (view === 'profile'&&!this.usability) this.selectProfileTab('gear');
    if (view === 'ending') this.renderEnding();
    if (['tavern', 'dungeons'].includes(view)) this.world?.refreshCalendar();
    const section = el(`view-${view}`);
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
    if(this.usability)this.usability.afterView(view);
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }
  snapshot() {
    const data = this.model.snapshot();
    data.version = CONFIG.VERSION;
    data.timestamp = Date.now();
    data.engineDemo = {
      x: 0,
      dir: 1,
      simTime: this.engine.simTime,
      tickCount: this.engine.tickCount,
      timeScale: this.engine.timeScale,
      resumeScale: this.engine.resumeScale
    };
    return data;
  }
  restore(data) {
    this.model.load(data);
    this.hasLoaded = true;
    this.engine.restoreClock(
      data.engineDemo?.simTime ?? 0,
      data.engineDemo?.tickCount ?? 0
    );
    this.engine.setTimeScale(data.engineDemo?.resumeScale ?? 1);
    this.engine.setTimeScale(data.engineDemo?.timeScale ?? 1);
    el('hero-name').value = this.model.session.hero.name;
    el('hero-sect').value = this.model.session.hero.sect ?? 'VoDang';
    this.renderer.setBattle(null);
    this.clearBattle();
    this.refresh();
    this.setView(isDaiViet(this.model.session)||this.model.session.hero.sect ? 'camp' : 'title');
    if (this.model.session.legacyProgress)
      this.toast(
        'Hồ sơ từ bản thử được giữ để tiếp tục truyện quán Rồng Lửa. Khởi hành mới để đọc Đại Việt Kỳ Hiệp Truyện.'
      );
  }
  changed(reason) {
    if (!this.ready) return;
    if (reason === 'reader') {
      bus.emit(EVT.SAVE_REQUESTED);
      return;
    }
    if (reason === 'settings') {
      this.applyAudio();
      bus.emit(EVT.SAVE_REQUESTED);
      return;
    }
    if (['new', 'restore'].includes(reason))
      el('save-name').value = this.model.session.hero.name;
    if (reason === 'new') {
      el('hero-name').value = this.model.session.hero.name;
      this.clearBattle();
    }
    this.refresh();
    if (reason === 'battle-result') {
      this.renderResult();
      bus.emit(EVT.BATTLE_STATE_CHANGED, { running: false });
    }
    if (reason !== 'restore') bus.emit(EVT.SAVE_REQUESTED);
  }
  refresh() {
    const session = this.model.session,
      quest = this.model.mainQuest(),
      pending = session.storyProgress.pendingEncounter;
    this.renderPlayer();
    this.syncSectPicker();
    el('act-label').textContent =
      `CHƯƠNG ${session.storyProgress.currentChapter} · HỒI ${session.storyProgress.currentEpisode}/20`;
    el('campaign-label').textContent=this.model.catalog.title+(isDaiViet(session)?(session.storyProgress.decisions.D23H18==='home'?' · Nhánh trở về; hoạt động ngoài truyện là hồi ức.':''):' · Tiếp tục bản lưu truyện cũ.');
    const context=continuityFor(quest,{returning:session.storyProgress.decisions.D23H18==='home'});
    const campaignScene=document.querySelector('.camp-scene');
    campaignScene.dataset.storyScene=quest?.scene??'ending';
    campaignScene.style.setProperty('--scene',`url("${sceneFor(quest??{})}")`);
    const locationNode=document.querySelector('.scene-location');
    if(locationNode)locationNode.textContent=context?(quest.id==='D01H01'?'Trường quay · Hiện đại':context.place):quest?.location??'Hành trình đã khép lại';
    const headline=document.querySelector('.scene-copy h1');if(headline)headline.textContent=isDaiViet(session)?quest?.chapterTitle??'Những lời hẹn còn lại':'Chốn giang hồ, gặp người tri kỷ.';
    const subtitle=document.querySelector('.scene-copy > p:last-child');if(subtitle&&context)subtitle.textContent=context.time;
    let guide=el('journey-guide');if(!guide){guide=node('aside',undefined,'journey-guide');guide.id='journey-guide';document.querySelector('.camp-scene').after(guide);}
    guide.replaceChildren(node('strong','Bước tiếp theo'),node('span',!sectReady(session)?'Tiếp tục chính truyện để tìm hiểu thế giới và nhập môn ở chương 2. Bạn được đặt tên ngay từ đầu.':session.hero.freeAttributePoints||session.hero.freeSkillPoints?'Bạn còn điểm chưa dùng. Mở Túi đồ → Võ công / Thuộc tính để định hình cách đánh, rồi quay lại câu chuyện.':'Tiếp tục chính truyện; nếu gặp trận khó, kiểm tra vị trí, hiệu ứng đội hình và mốc 2–3 món trang bị trước khi luyện thêm.'));
    el('main-quest-title').textContent =
      quest?.title ?? 'Một đoạn đường đã khép lại';
    el('main-quest-note').textContent = quest
      ? `${quest.location}${quest.objective ? ' · Cần chiêu mộ Lão Tam và Tiểu Muội.' : ''}`
      : 'Bạn có thể xem lại kết cục, tiếp tục luyện võ hoặc khởi hành một hành trình khác.';
    if (quest?.boss)
      el('main-quest-note').textContent +=
        ' · Boss: cộng điểm võ công/thuộc tính, xếp đủ đội.';
    el('btn-main-quest').textContent = quest
      ? quest.ending
        ? 'Chọn con đường cuối'
        : 'Tiếp tục câu chuyện'
      : 'Xem kết cục';
    el('btn-main-quest').disabled = (!isDaiViet(session)&&!session.hero.sect) || Boolean(pending);
    el('btn-resume-battle').hidden = !pending;
    el('btn-practice').disabled = !sectReady(session) || Boolean(pending);
    this.shopInventory.textContent =
      `Bạc ${itemCount(session, 'silver')} · Dây ${itemCount(session, 'rope')} · Cá ${itemCount(session, 'food_fish')} · Trà ${itemCount(session, 'tea')}`;
    el('btn-continue').disabled = !this.hasLoaded;
    const sects = [
      storyHeroBuild(session).sect,
      ...session.party.active.map(
        (id) =>
          session.adventure.tactics.affiliations[id] ??
          COMPANIONS_BY_ID[id].sect
      )
    ].filter(Boolean);
    el('active-synergies').textContent = `Kích duyên: ${
      getActiveSynergies(sects)
        .map((s) => s.name)
        .join(' · ') || 'Chưa có'
    }`;
    document.body.dataset.cardEffects = String(
      this.model.session.settings.effects ?? true
    );
    this.renderRoster();
    this.gacha?.render();
    this.formation?.render();
    this.progress?.refresh();
    this.world?.render();
    this.applyAudio();
    this.syncSpeed();
    document.querySelectorAll('[data-view]').forEach((button) => {
      button.disabled = this.model.running;
    });
  }
  syncSectPicker() {
    const legacy=new URLSearchParams(location.search).get('story')==='legacy';
    el('sect-picker').hidden=!legacy;el('start-sect-field').hidden=!legacy;
    el('hero-origin-preview').hidden=legacy;
    el('start-story-hint').textContent=legacy?'Chọn môn phái cho tuyến truyện cũ.':'Bạn chưa thuộc môn phái nào. Lời mời nhập môn đến ở chương 2, sau khi tìm hiểu năm viện.';
    stylePortrait(el('hero-origin-preview').querySelector('.portrait'),{id:'hero',portrait:'assets/images/hero/modern.webp'});
    document
      .querySelectorAll('[data-sect-pick]')
      .forEach((button) =>
        button.setAttribute(
          'aria-pressed',
          String(button.dataset.sectPick === el('hero-sect').value)
        )
      );
  }
  selectProfileTab(tab) {
    const valid = ['skills', 'attributes', 'gear'].includes(tab) ? tab : 'skills';
    for (const button of document.querySelectorAll('[data-profile-tab]')) {
      const selected = button.dataset.profileTab === valid;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
      const pane = el(`profile-${button.dataset.profileTab}`);
      if (pane) pane.hidden = !selected;
    }
  }
  selectGachaTab(tab) {
    const valid = tab === 'equip' ? 'equip' : tab === 'relic' ? 'relic' : 'hero';
    for (const button of document.querySelectorAll('[data-gacha-tab]')) {
      const selected = button.dataset.gachaTab === valid;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
    }
    const heroPane = el('gacha-pane-hero');
    const equipPane = el('gacha-pane-equip');
    const relicPane = el('gacha-pane-relic');
    if (heroPane) heroPane.hidden = valid !== 'hero';
    if (equipPane) equipPane.hidden = valid !== 'equip';
    if (relicPane) relicPane.hidden = valid !== 'relic';
  }
  renderPlayer() {
    const newIdentity=!this.hasLoaded&&new URLSearchParams(location.search).get('story')!=='legacy';
    const { hero, inventory, storyProgress, party } = this.model.session,
      artSect = hero.sect ?? 'VoDang',art=newIdentity?{id:'hero',portrait:'assets/images/hero/modern.webp'}:heroAppearance(this.model.session),sectLabel=newIdentity?'Chưa nhập môn':isDaiViet(this.model.session)?heroStoryTitle(this.model.session):getSectName(artSect);
    const hud = el('hero-hud'),
      info = node('div', undefined, 'hud-info');
    hud.replaceChildren(portrait(art, 'hud-portrait'));
    info.append(
      node('strong', newIdentity?el('hero-name').value.trim()||'Nhân vật của bạn':hero.name, 'hud-name'),
      node('span', `Cấp ${hero.level} · ${sectLabel}`, 'hud-level')
    );
    const meter = node('span', undefined, 'xp-meter'),
      fill = node('i');
    fill.style.width = `${hero.level >= 20 ? 100 : Math.min(100, (hero.exp / expToNextLevel(hero.level)) * 100)}%`;
    meter.append(fill);
    info.append(meter);
    hud.append(info);
    const silver = el('silver-hud'),
      amount = itemCount(this.model.session, 'silver');
    silver.replaceChildren(
      icon('coin'),
      node(
        'span',
        new Intl.NumberFormat('vi-VN', {
          notation: amount >= 10000 ? 'compact' : 'standard',
          maximumFractionDigits: 1
        }).format(amount)
      )
    );
    silver.title = `${amount.toLocaleString('vi-VN')} bạc`;
    silver.setAttribute(
      'aria-label',
      `${itemCount(this.model.session, 'silver')} bạc`
    );
    stylePortrait(el('camp-hero-art'), art);
    const completed = storyProgress.completedQuests.filter((id) =>
      this.model.catalog.quests.some((q) => q.id === id)
    ).length;
    el('chapter-progress').textContent = `${completed}/${this.model.catalog.quests.length} hồi`;
    el('roster-count').textContent = `${party.unlocked.length}/${Object.keys(COMPANIONS_BY_ID).length} đã kết nghĩa`;
    const root = el('profile-hero');
    root.replaceChildren(portrait(art));
    const profile = node('div', undefined, 'profile-info');
    profile.append(
      node('span', 'HỒ SƠ HIỆP KHÁCH', 'eyebrow'),
      node('h1', hero.name),
      node(
        'p',
        isDaiViet(this.model.session)?sectLabel:`${getSectName(artSect)} · ${SECT_ART[artSect]?.sigil ?? 'Hiệp'} tâm bất diệt`
      )
    );
    let fullStats = null;
    if (hero.sect||isDaiViet(this.model.session)) {
      const build=storyHeroBuild(this.model.session);
      const unit=new Hero(build.sect,{profile:build,inventory});
      fullStats=node('section',undefined,'hero-top-stats');
      fullStats.id='hero-top-stats';
      renderHeroStats(fullStats,unit,build,this.model.session.storyProgress?.karmaScore ?? 0);
    }
    const level = node('span', 'Cấp ', 'hero-level');
    level.append(node('strong', hero.level));
    root.append(profile, level);
    if(fullStats)root.append(fullStats);
  }
  renderRoster() {
    renderJourneyRoster(this);
    const session = this.model.session,
      root = el('roster-list');
    root.replaceChildren();
    const curCh = session.storyProgress?.currentChapter ?? 1;
    const maxSlots = maxTeamSlotsForChapter(curCh);
    const maxComp = maxActiveCompanionsForChapter(curCh);
    const deployedTotal = 1 + session.party.active.length;
    const capBanner = node('div', undefined, 'formation-cap-banner');
    const capTop = node('div', undefined, 'formation-cap-head');
    const teamPower = computeTeamPower(session);
    capTop.append(
      node('strong', `Đội hình ra trận: ${deployedTotal}/${maxSlots} ô · ⚔ Lực Chiến: ${teamPower.total.toLocaleString('vi-VN')}`),
      node('span', nextSlotUnlockHint(curCh), 'formation-cap-hint')
    );
    const pips = node('div', undefined, 'slot-pips');
    for (let i = 0; i < 6; i++) {
      const pip = node('span', i < deployedTotal ? '★' : i < maxSlots ? '○' : '🔒',
        i < deployedTotal ? 'slot-pip filled' : i < maxSlots ? 'slot-pip open' : 'slot-pip locked');
      pip.title = i < deployedTotal ? 'Đã ra trận' : i < maxSlots ? 'Ô trống đã mở' : 'Chưa mở khóa';
      pips.append(pip);
    }
    capBanner.append(capTop, pips);
    const activeCombos = getActiveBondCombos(['hero', ...session.party.active], session.hero.sect);
    const omniCount = itemCount(session, 'omni_shard');
    if (activeCombos.length || omniCount > 0) {
      const bonusStrip = node('div', undefined, 'roster-bonus-strip');
      for (const cb of activeCombos) {
        const pill = node('span', `✦ Hợp Kích: ${cb.name}`, 'roster-combo-pill');
        pill.title = cb.desc ?? cb.description ?? '';
        bonusStrip.append(pill);
      }
      if (omniCount > 0) {
        bonusStrip.append(node('span', `❖ Mảnh Vạn Năng: ${omniCount}`, 'roster-omni-pill'));
      }
      capBanner.append(bonusStrip);
    }
    root.append(capBanner);
    for (const id of session.party.unlocked) {
      const unit = {
          ...storyPerson(this.model.session,COMPANIONS_BY_ID[id]),
          sect:
            session.adventure.tactics.affiliations[id] ??
            COMPANIONS_BY_ID[id].sect
        },
        card = node('article', undefined, 'roster-card'),
        active = session.party.active.includes(id),
        body = node('div', undefined, 'card-body');
      card.dataset.owned = 'true';
      const resolvedTier = Math.max(1, Math.min(6, session.party.ranks?.[id] ?? unit.tier ?? 1));
      decorateRarity(card, { ...unit, tier: resolvedTier });
      card.dataset.tier = String(resolvedTier);
      card.dataset.companionId = unit.id;
      const pEl = portrait(COMPANIONS_BY_ID[unit.templateId] ?? unit, 'card-portrait');
      pEl.dataset.tier = String(resolvedTier);
      pEl.style.cursor = 'pointer';
      pEl.addEventListener('click', () => this.run(() => this.world.inspect(unit)));
      card.append(pEl);
      const info = node('button', 'Xem tướng', 'inspect-companion');
      info.type = 'button';
      info.addEventListener('click', (e) => { e.stopPropagation(); this.run(() => this.world.inspect(unit)); });
      card.append(info);
      const badge = node(
        'span',
        active ? 'Xuất chiến' : 'Đã kết nghĩa',
        'card-badge'
      );
      card.append(badge);
      const meta = node('div', undefined, 'card-meta');
      meta.append(
        node('span', getSectName(unit.sect)),
        node(
          'span',
          `${rarityLabel(unit.tier)}${unit.tier < 6 ? ` · Mảnh ${session.party.shards?.[id] ?? 0}/${shardsNeededForRank(unit.tier)}` : ''} · ♥ ${Number((session.companionsAffinity[id] ?? 0).toFixed(2))}`
        )
      );
      body.append(
        meta,
        node('h3', unit.name),
        roleTag(unit),
        node('p', unit.skills.ultimate.description, 'card-description')
      );
      const meter = node('div', undefined, 'affinity-meter'),
        fill = node('i');
      fill.style.width = `${Number((session.companionsAffinity[id] ?? 0).toFixed(2))}%`;
      meter.append(fill);
      body.append(meter);
      const bondPerk=MAX_AFFINITY7[id];if(bondPerk){const active=(session.companionsAffinity[id]??0)>=100;body.append(node('p',`${active?'Duyên phận tối đa đã kích hoạt':'Duyên phận 100/100 mở'} · ${bondPerk.name}`,'max-affinity-label'));}
      const controls = node('div', undefined, 'controls'),
        toggle = node(
          'button',
          active ? 'Rời đội xuất chiến' : 'Chọn xuất chiến'
        );
      toggle.type = 'button';
      toggle.dataset.partyId = id;
      toggle.disabled =
        this.model.running || (!active && session.party.active.length >= maxComp);
      toggle.addEventListener('click', () =>
        this.run(() =>
          this.model.setParty(
            active
              ? session.party.active.filter((key) => key !== id)
              : [...session.party.active, id]
          )
        )
      );
      const favItem = this.model.favoriteGiftItemFor(id);
      const hasFav = itemCount(session, favItem) >= 1;
      const giftItem = hasFav ? favItem : 'tea';
      const favLabel = favItem === 'food_fish' ? 'cá nướng' : 'trà';
      const gift = node(
        'button',
        hasFav ? `Tặng ${favLabel} ★ (+2 duyên)` : 'Tặng trà (+1 duyên)'
      );
      gift.type = 'button';
      gift.disabled =
        this.model.running ||
        itemCount(session, giftItem) < 1 ||
        session.companionsAffinity[id] >= 100;
      gift.addEventListener('click', () =>
        this.run(() => {
          const gRes = this.model.gift(id, giftItem);
          this.toast(
            gRes.isFavorite
              ? `Món khoái khẩu! ${unit.name} +${gRes.gained} duyên phận.`
              : `${unit.name} +${gRes.gained} duyên phận.`
          );
        })
      );
      controls.append(toggle, gift);
      if (unit.tier < 6 && itemCount(session, 'omni_shard') > 0) {
        const promoBtn = node('button', '✦ Mảnh Vạn Năng (+1)');
        promoBtn.type = 'button';
        promoBtn.disabled = this.model.running;
        promoBtn.addEventListener('click', () =>
          this.run(() => {
            const pRes = this.model.promoteWithOmniShard(id);
            this.sound?.breakthrough?.();
            this.toast(
              pRes.promoted
                ? `Đột phá thành công ${unit.name} lên Bậc ${pRes.rank}!`
                : `Đã dùng Mảnh Vạn Năng cho ${unit.name} (${pRes.shardsCurrent}/${pRes.shardsNeeded}).`
            );
          })
        );
        controls.append(promoBtn);
      }
      body.append(controls);
      card.append(body);
      root.append(card);
    }
    if (!session.party.unlocked.length)
      root.append(
        node(
          'p',
          'Chưa có đồng đội. Vượt trận mở đầu để bắt đầu kết nghĩa.',
          'hint'
        )
      );
    const recruits = el('recruit-list');
    recruits.replaceChildren();
    const search = (el('companion-search')?.value ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .toLowerCase();
    const rarity = el('companion-tier')?.value ?? '';
    const matches = (u) =>
      (!rarity || u.tier === Number(rarity)) &&
      (!search ||
        storyPerson(session,u).name
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/đ/g, 'd')
          .toLowerCase()
          .includes(search));
    for (const card of root.children)
      if (card.dataset.companionId)
        card.hidden = !matches(COMPANIONS_BY_ID[card.dataset.companionId]);
    const available = this.model.availableRecruitQuests();
    for(const filter of document.querySelectorAll('[data-recruit-filter]')){
      const key=filter.dataset.recruitFilter,label=isDaiViet(session)?({'1':'Chính truyện','2':'Vòng quay','3':'Đã sở hữu'})[key]:({'1':'Hồi I','2':'Hồi II','3':'Hồi III'})[key];
      if(label&&filter.textContent.trim()!==label)filter.textContent=label;
    }
    for (const quest of RECRUIT_QUESTS) {
      if (!matches(COMPANIONS_BY_ID[quest.companionId])) continue;
      const open = available.includes(quest),
        owned = session.party.unlocked.includes(quest.companionId);
      if (this.recruitFilter === 'open' && !(isDaiViet(session)?owned||storyPoolAllows(session,quest.companionId):open)) continue;
      if(isDaiViet(session)&&(['1','2','3'].includes(this.recruitFilter))){
        const fromStory=Boolean(storyRecruit7(quest.companionId));
        if(this.recruitFilter==='1'&&!fromStory||this.recruitFilter==='2'&&fromStory||this.recruitFilter==='3'&&!owned)continue;
      }
      if (
        !isDaiViet(session)&&['1', '2', '3'].includes(this.recruitFilter) &&
        quest.act !== Number(this.recruitFilter)
      )
        continue;
      const unit = storyPerson(session,COMPANIONS_BY_ID[quest.companionId]),
        card = node('article', undefined, 'roster-card'),
        body = node('div', undefined, 'card-body');
      const route=storyRecruit7(unit.id),canonical=isDaiViet(session);
      const lc=canonical?companionLifecycle(unit.id):null;
      const gachaOpen=canonical?(!route&&storyPoolAllows(session,unit.id)):false;
      const unlockChapter=canonical?(route?.chapter??lc?.joinChapter??null):quest.chapter;
      decorateRarity(card, unit);
      card.dataset.companionId = unit.id;
      card.dataset.locked = String(!open && !owned);
      card.dataset.owned = String(owned);
      card.append(
        portrait(COMPANIONS_BY_ID[unit.templateId] ?? unit, 'card-portrait')
      );
      const info = node('button', 'Xem tướng', 'inspect-companion');
      info.type = 'button';
      info.addEventListener('click', () => this.world.inspect(unit));
      card.append(info);
      const badge = node('span', undefined, 'card-badge');
      if (!open && !owned) badge.append(icon('lock'));
      badge.append(
        node('span', owned ? 'Đã kết nghĩa' : canonical?acquisitionText7(unit.id):`Chương ${unlockChapter}`)
      );
      card.append(badge);
      const meta = node('div', undefined, 'card-meta');
      meta.append(
        node('span', getSectName(unit.sect)),
        node('span', rarityLabel(unit.tier))
      );
      body.append(
        meta,
        node('h3', unit.name),
        roleTag(unit),
        node('p', canonical?(lc?`${acquisitionText7(unit.id)} · ${lc.joinReason}`:`${acquisitionText7(unit.id)} · ${unit.biography}`):quest.description, 'card-description')
      );
      const button = node(
        'button',
        owned
          ? 'Đã đồng hành'
          : canonical
            ? route?acquisitionText7(unit.id):gachaOpen?'Đến Chiêu hiền quán':`Chưa gặp · Chương ${unlockChapter}`
            : open
            ? `Gặp gỡ · ${this.model.recruitFee(quest)} bạc nhập đội`
            : `Chưa mở · Chương ${unlockChapter}`
      );
      button.type = 'button';
      button.dataset.recruitId = quest.id;
      button.disabled =
        owned ||
        (canonical?(Boolean(route)||!gachaOpen):!open) ||
        this.model.running ||
        Boolean(session.storyProgress.pendingEncounter);
      button.addEventListener('click', () =>
        canonical&&!route?document.getElementById('roster-tab-gacha')?.click():this.run(() => this.showRecruit(quest))
      );
      const controls = node('div', undefined, 'controls');
      controls.append(button);
      body.append(controls);
      card.append(body);
      recruits.append(card);
    }
    if (!recruits.children.length)
      recruits.append(
        node(
          'p',
          'Chưa có cuộc gặp nào trong nhóm này. Hãy tiếp tục chính truyện.',
          'hint'
        )
      );
  }
  showMain({skipAftermath=false}={}) {
    const s=this.model.session,canonical=isDaiViet(s),pageToken=Symbol('story-page');
    this.storyPageToken=pageToken;
    if(canonical&&!skipAftermath&&!s.storyProgress.pendingEncounter){
      const last=resolveDaiVietQuest(this.model.catalog.quests.filter(q=>s.storyProgress.completedQuests.includes(q.id)).at(-1),s);
      const key='aftermath:'+last?.id,position=s.journey.reader.positions[key];
      if(last?.aftermath&&(position===undefined||position<last.aftermath.length-1)){
        this.dialogue.show({
          ...this.readerOptions(key),title:`Chương ${last.chapter} · ${last.chapterTitle} — ${last.title}`,
          quest:last,hero:s.hero,lines:last.aftermath,continuous:true,
          choices:[{id:'continue',text:'Đọc tiếp ▸'}],onBack:()=>this.setView('camp'),
          onChoice:()=>this.run(()=>{if(this.storyPageToken===pageToken&&this.view==='dialogue')this.showMain({skipAftermath:true});})
        });
        if(this.view!=='dialogue')this.setView('dialogue');
        else el('dialogue-advance')?.focus({preventScroll:true});
        return;
      }
    }
    const quest = this.model.mainQuest();
    if (!quest) {
      this.setView('ending');
      return;
    }
    if (canonical && this.chapterBanner) {
      const enteredNewChapter =
        this._lastBannerChapter !== quest.chapter &&
        (quest.episode === 1 || this._lastBannerChapter !== null);
      if (enteredNewChapter) {
        this._lastBannerChapter = quest.chapter;
        this.chapterBanner.show({
          chapter: quest.chapter,
          chapterTitle: quest.chapterTitle,
          location: quest.location,
          chapterSummary: quest.chapterSummary
        });
      } else if (this._lastBannerChapter === null) {
        this._lastBannerChapter = quest.chapter;
      }
    }
    const selected = this.model.session.storyProgress.decisions[quest.id];
    const choices = quest.ending
      ? this.model.endingOptions().map((e) => ({
          id: e.id,
          text: `${e.name} — ${e.requirement}`,
          disabled: !e.available
        }))
      : canonical&&quest.id===ENROLLMENT_QUEST?Object.values(SECTS).map(sect=>({id:sect.id,text:`${({ThieuLam:'Hoa Lư',VoDang:'Trúc Lâm',CaiBang:'Tản Viên',NgaMi:'Thất Sơn',DuongMon:'Vân Đồn'})[sect.id]} · ${sect.name} · ${sect.role}`,portrait:{id:'hero',portrait:`assets/images/hero/${sect.id}.webp`}}))
      : quest.choices
          .filter((c) => !selected || selected === c.id)
          .map((c) => ({
            id: c.id,
            text: (() => {
              const badge = choiceEffectBadge(c.id, Boolean(quest.encounter));
              return (
                c.text +
                (c.karma ? ` · Nhân nghĩa ${c.karma > 0 ? '+' : ''}${c.karma}` : '') +
                (badge ? ` · [${badge}]` : '')
              );
            })()
          }));
    this.dialogue.show({
      brief: this.model.scoutMain(),
      ...this.readerOptions((canonical?'flow:':'main:') + quest.id),
      title: `Chương ${quest.chapter} · ${quest.chapterTitle} — ${quest.title}`,
      quest,
      hero: this.model.session.hero,
      continuous:canonical,
      lines: canonical?storyLines(quest,this.model.session,this.model.catalog.quests,COMPANIONS_BY_ID):[
        ['Trước đó', quest.previous],
        ...storyLines(quest, this.model.session, this.model.catalog.quests, COMPANIONS_BY_ID)
      ],
      choices:canonical&&!quest.ending?choices.map(c=>({...c,text:choices.length===1?(quest.encounter?'Vào trận ▸':'Đọc tiếp ▸'):c.text})):choices,
      note: quest.objective
        ? 'Mở mục Đồng đội ở doanh trại để giúp Lão Tam và Tiểu Muội trước khi tiếp tục.'
        : canonical?'':quest.objectiveText,
      onBack: () => this.setView('camp'),
      onChoice: (id) =>
        this.run(() => {
          if(this.view!=='dialogue'||this.storyPageToken!==pageToken||this.model.mainQuest()?.id!==quest.id)return;
          this.sound.sfx('click');
          if(canonical&&quest.id===ENROLLMENT_QUEST){this.model.joinSect(id);this.clearBattle();this.showMain({skipAftermath:true});return;}
          if (quest.ending) {
            this.model.chooseEnding(id);
            this.setView('ending');
            return;
          }
          const reaction = quest.choices.length > 1 ? choiceReactionFor(quest.id, id, quest.chapter) : null;
          this.clearBattle();
          const battle = this.model.chooseMain(id);
          if (reaction) this.toast(`${reaction.speaker}: "${reaction.text}"`);
          if (battle) this.enterBattle();
          else if(canonical)this.showMain({skipAftermath:true});
          else {
            this.setView('camp');
            this.toast('Nhiệm vụ hoàn tất. Đã nhận phần thưởng.');
          }
        })
    });
    if(this.view!=='dialogue')this.setView('dialogue');
    else el('dialogue-advance')?.focus({preventScroll:true});
  }
  showRecruit(quest) {
    if(isDaiViet(this.model.session)){
      this.setView('roster');this.usability.openRoster('recruit');this.toast(acquisitionText7(quest.companionId));return;
    }
    const ready =
      this.model.session.storyProgress.questFlags[`challenge_${quest.id}`];
    const previous = this.model.session.storyProgress.decisions[quest.id];
    let choices = ready
      ? [
          {
            id: 'invite',
            text: `Mời đồng hành${this.model.recruitFee(quest) ? ' · ' + this.model.recruitFee(quest) + ' bạc hành trang' : ' · không phí'}`
          }
        ]
      : quest.puzzle
        ? quest.puzzle.options.map((text, index) => ({
            id: String(index),
            text
          }))
        : [
            { id: 'help', text: 'Giúp đỡ rồi cùng vượt thử thách' },
            { id: 'demand', text: 'Đòi một lời hứa trả công trước' }
          ].filter((c) => !previous || previous === c.id);
    this.dialogue.show({
      ...this.readerOptions('recruit:' + quest.id),
      title: quest.title,
      hero: this.model.session.hero,
      quest:isDaiViet(this.model.session)?{canon:'dai-viet',chapter:this.model.session.storyProgress.currentChapter,episode:this.model.session.storyProgress.currentEpisode,scene:this.model.mainQuest()?.scene,location:quest.title}:undefined,
      lines:ready&&expansionRecruitEnding(quest.companionId)?[[quest.title,expansionRecruitEnding(quest.companionId)]]:[
        ...quest.lines,
        ...(ready
          ? [
              [
                quest.title,
                'Chuyện đã giải quyết. Nếu không chê, ta xin đi cùng.'
              ]
            ]
          : quest.puzzle
            ? [['Tình huống', quest.puzzle.prompt]]
            : [
                [
                  'Người kể',
                  'Một nhóm cản đường xuất hiện. Hãy giúp người bạn mới vượt qua.'
                ]
              ])
      ],
      choices,
      note:
        quest.cost && !ready
          ? `Cần ${quest.cost.quantity} ${quest.cost.itemId === 'silver' ? 'bạc' : quest.cost.itemId === 'rope' ? 'dây thừng' : 'cá'}. Có thể mua ở doanh trại.`
          : quest.objectiveText,
      onBack: () => this.setView('camp'),
      onChoice: (id) =>
        this.run(() => {
          if (id === 'invite') {
            this.model.recruit(quest.id);
            this.usability?.openRoster('companions');
            this.setView('roster');
            this.toast(
              `${quest.title} đã đồng hành. Nhận XP và bạc của nhiệm vụ.`
            );
          } else if (quest.puzzle) {
            this.model.solveRecruit(quest.id, Number(id));
            this.showRecruit(quest);
            this.toast('Thử thách đã hoàn tất. Có thể mời đồng hành.');
          } else {
            this.clearBattle();
            this.model.challengeRecruit(quest.id, id);
            this.enterBattle();
          }
        })
    });
    this.setView('dialogue');
  }
  clearBattle() {
    this.awaitingBattle=false;
    document.getElementById('prebattle-dialog')?.remove();
    el('battle-log').replaceChildren();
    el('battle-stats').replaceChildren();
    el('battle-result-panel').hidden = true;
    document.body?.classList?.remove('battle-finished');
    el('battle-team-effects')?.classList?.remove('s26-effects-open');
    el('unit-inspect').textContent = '';
    this.unitNodes.clear();
    this.cinematicRemaining = 0;
    el('ultimate-banner').classList.remove('show');
  }
  readerOptions(key) {
    return {
      identitySession:this.model.session,
      readerKey: key,
      getReader: () => this.model.session.journey.reader,
      onRead: (...args) => this.run(() => this.model.rememberDialogue(...args)),
      onFont: (size) => this.run(() => this.model.setReaderFont(size))
    };
  }
  openCaseSource(id) {
    const s = this.model.session,
      q = resolveDaiVietQuest(this.model.catalog.quests.find((q) => q.id === id),s);
    if (!q || !s.storyProgress.completedQuests.includes(id)) {
      this.toast('Nguồn này chưa được mở.', true);
      return;
    }
    this.dialogue.show({
      ...this.readerOptions('archive:' + id),
      title:
        'Nguồn đầu mối · Chương ' +
        q.chapter +
        ' · ' +
        q.title,
      quest: q,
      hero: s.hero,
      lines: [...(q.fullLines??storyLines(q,s,this.model.catalog.quests,COMPANIONS_BY_ID)),...(q.fullAftermath??q.aftermath??[])],
      note: 'Xem lại nguồn đã hoàn thành; giữ nguyên lựa chọn và phần thưởng.',
      onBack: () => this.world.openCasebook()
    });
    this.setView('dialogue');
  }
  enterBattle() {
    el('battle-result-panel').hidden = true;
    el('battle-stats').replaceChildren();
    el('battle-log').replaceChildren();
    document.body?.classList?.remove('battle-finished');
    const battle = this.model.battle;
    const pending=this.model.session.storyProgress.pendingEncounter;
    const memory=pending?.kind==='chapterBoss'?this.model.catalog.quests.find(q=>q.chapter===Number(pending.questId)&&q.encounter)??this.model.catalog.quests.find(q=>q.chapter===Number(pending.questId)):null;
    battle.scene = battleScene(
      memory?{kind:'main'}:pending,
      memory??this.model.mainQuest(),
      this.model.session.adventure.dungeon?.id
    );
    this.renderer.setBattle(battle);
    let buffs=el('battle-team-effects');if(!buffs){buffs=node('div');buffs.id='battle-team-effects';document.querySelector('.battle-toolbar').after(buffs);}buffs.replaceChildren();mountTeamEffects(buffs,this.model.session);buffs.querySelector('details').open=false;
    el('battle-title').textContent=battle.encounterName+(battle.bossPhase?' · Boss 3 phase':'');
    let phases=el('boss-phase-hud');if(!phases){phases=node('div');phases.id='boss-phase-hud';phases.setAttribute('role','status');document.querySelector('.battle-toolbar').after(phases);}phases.replaceChildren();phases.hidden=!battle.bossPhase;
    if(battle.bossPhase)for(let i=1;i<=3;i++){const chip=node('span',i<3?`${i} · Mini boss`:'3 · Boss cuối');chip.dataset.phase=i;chip.dataset.active=String(i===battle.bossPhase);phases.append(chip);}

    this.renderBattleCards();
    bus.emit(EVT.BATTLE_STATE_CHANGED, { running: true });
    this.setView('battle');
    document.body?.classList?.remove('battle-finished');
    document.body?.classList?.toggle('battle-manual-ult', !battle.autoUltimate);
    this._syncArenaHudEffects?.();
    this._resetFloatingRail?.();
    this.updateBattleStatus();
    showPrebattle(this);
    if (this.engine.paused)
      this.toast('Trận đã sẵn sàng. Bấm Tiếp tục để giao chiến.');
  }
  initFolderHubDrawer() {
    const drawer = el('s26-folder-drawer');
    const trigger = el('btn-folder-hub');
    if (!drawer || !trigger) return;
    const close = () => { drawer.hidden = true; };
    trigger.addEventListener('click', () => {
      if (this.model.running) {
        this.toast('Kết thúc trận đấu trước khi mở thư mục lối tắt.');
        return;
      }
      drawer.hidden = !drawer.hidden;
    });
    el('btn-folder-close')?.addEventListener('click', close);
    drawer.addEventListener('click', (ev) => {
      if (ev.target === drawer) close();
    });
    for (const btn of drawer.querySelectorAll('[data-folder-go]')) {
      btn.addEventListener('click', () => {
        const dest = btn.dataset.folderGo || '';
        close();
        this.run(() => {
          const [view, sub] = dest.split(':');
          this.setView(view);
          if (view === 'roster' && sub) this.usability?.openRoster?.(sub);
          if (view === 'profile' && sub) this.selectProfileTab?.(sub);
          if (view === 'gacha' && sub) this.selectGachaTab?.(sub);
        });
      });
    }
    this._syncFolderBadge = () => {
      try {
        const s = this.model.session;
        if (!s) return;
        const h = s.hero;
        const hasPts = (h?.skillPoints ?? 0) > 0 || (h?.attributePoints ?? 0) > 0;
        const idleSince = s.sideActivities?.idleLastClaimAt ?? 0;
        const hasIdle = idleSince > 0 && (Date.now() - idleSince) >= 3600_000;
        const hasTokens = (s.gacha?.tokens ?? 0) >= 100;
        trigger.dataset.badge = String(hasPts || hasIdle || hasTokens);
        const hintEl = el('camp-next-hint');
        if (hintEl) {
          let tip = '';
          if (hasIdle) tip = 'Gợi ý: Rương Tích Lũy Giang Hồ đã có thưởng — mở Quán hoặc nút ☰ để nhận ngay.';
          else if (hasTokens) tip = 'Gợi ý: Đã đủ 100 Điểm Chiêu Hiền — vào Vòng Quay (Nhân vật) để đổi ngay 1 tướng bậc 4–5!';
          else if (hasPts) tip = `Gợi ý: Nhân vật chính còn ${(h?.skillPoints ?? 0) + (h?.attributePoints ?? 0)} điểm kỹ năng/thuộc tính chưa cộng trong mục Cường hóa NV.`;
          else if ((s.party?.unlocked?.length ?? 0) > 0 && (s.inventory?.find((i) => i.itemId === 'herb')?.quantity ?? 0) >= 1 && (s.inventory?.find((i) => i.itemId === 'silver')?.quantity ?? 0) >= 60)
            tip = 'Gợi ý: Bạn có đủ Bạc & Thảo dược để Tu luyện Tâm Pháp (+6% chỉ số) cho đồng hành ở mục Trang bị.';
          hintEl.textContent = tip;
          hintEl.hidden = !tip;
        }
      } catch {}
    };
  }
  initBattleFloatingRail() {
    const rail = el('battle-floating-rail');
    if (!rail) return;
    let collapseTimer = null;
    let suppressClickUntil = 0;
    const currentScale = () => Math.max(1, Math.round(this.engine?.timeScale || 1));
    const syncToggleText = () => {
      const toggle = el('btn-rail-toggle');
      if (!toggle) return;
      const collapsed = rail.dataset.collapsed === 'true';
      toggle.textContent = collapsed ? `×${currentScale()}` : '✕';
      toggle.setAttribute('aria-expanded', String(!collapsed));
    };
    const scheduleAutoCollapse = () => {
      clearTimeout(collapseTimer);
      collapseTimer = setTimeout(() => {
        if (this.view === 'battle' && rail.dataset.collapsed !== 'true') {
          rail.dataset.collapsed = 'true';
          const hp = el('battle-help-popup');
          if (hp) hp.hidden = true;
          syncToggleText();
        }
      }, 3500);
    };
    const setCollapsed = (next) => {
      rail.dataset.collapsed = String(next);
      if (next) {
        const hp = el('battle-help-popup');
        if (hp) hp.hidden = true;
      } else {
        scheduleAutoCollapse();
      }
      syncToggleText();
    };
    // Restore saved drag position inside #battle-arena
    const applySavedPos = () => {
      const arena = el('battle-arena');
      if (!arena) return;
      try {
        const raw = globalThis.localStorage?.getItem('s26_rail_pos');
        if (!raw) return;
        const pos = JSON.parse(raw);
        if (typeof pos?.xPct === 'number' && typeof pos?.yPct === 'number') {
          const rect = arena.getBoundingClientRect();
          if (rect.width > 40 && rect.height > 40) {
            const left = Math.max(4, Math.min(rect.width - rail.offsetWidth - 4, pos.xPct * rect.width));
            const top = Math.max(36, Math.min(rect.height - rail.offsetHeight - 4, pos.yPct * rect.height));
            rail.style.left = `${Math.round(left)}px`;
            rail.style.top = `${Math.round(top)}px`;
            rail.style.right = 'auto';
            rail.style.bottom = 'auto';
          }
        }
      } catch {}
    };
    // Pointer-based free drag-and-drop for Floating Rail
    let dragState = null;
    rail.addEventListener('pointerdown', (ev) => {
      const arena = el('battle-arena');
      if (!arena) return;
      const arenaRect = arena.getBoundingClientRect();
      const railRect = rail.getBoundingClientRect();
      dragState = {
        pointerId: ev.pointerId,
        startX: ev.clientX,
        startY: ev.clientY,
        origLeft: railRect.left - arenaRect.left,
        origTop: railRect.top - arenaRect.top,
        moved: false
      };
      rail.setPointerCapture?.(ev.pointerId);
    });
    rail.addEventListener('pointermove', (ev) => {
      if (!dragState || ev.pointerId !== dragState.pointerId) return;
      const dx = ev.clientX - dragState.startX;
      const dy = ev.clientY - dragState.startY;
      if (!dragState.moved && Math.hypot(dx, dy) > 6) {
        dragState.moved = true;
        rail.classList.add('is-dragging');
      }
      if (!dragState.moved) return;
      const arena = el('battle-arena');
      if (!arena) return;
      const maxX = Math.max(4, arena.clientWidth - rail.offsetWidth - 4);
      const maxY = Math.max(36, arena.clientHeight - rail.offsetHeight - 4);
      const nextLeft = Math.max(4, Math.min(maxX, dragState.origLeft + dx));
      const nextTop = Math.max(36, Math.min(maxY, dragState.origTop + dy));
      rail.style.left = `${Math.round(nextLeft)}px`;
      rail.style.top = `${Math.round(nextTop)}px`;
      rail.style.right = 'auto';
      rail.style.bottom = 'auto';
    });
    const endDrag = (ev) => {
      if (!dragState || ev.pointerId !== dragState.pointerId) return;
      const wasMoved = dragState.moved;
      rail.classList.remove('is-dragging');
      rail.releasePointerCapture?.(ev.pointerId);
      dragState = null;
      if (wasMoved) {
        suppressClickUntil = Date.now() + 260;
        const arena = el('battle-arena');
        if (arena && arena.clientWidth > 40 && arena.clientHeight > 40) {
          const left = parseFloat(rail.style.left) || 0;
          const top = parseFloat(rail.style.top) || 36;
          try {
            globalThis.localStorage?.setItem(
              's26_rail_pos',
              JSON.stringify({ xPct: left / arena.clientWidth, yPct: top / arena.clientHeight })
            );
          } catch {}
        }
      }
    };
    rail.addEventListener('pointerup', endDrag);
    rail.addEventListener('pointercancel', endDrag);

    const guardClick = (fn) => (ev) => {
      if (Date.now() < suppressClickUntil) {
        ev.preventDefault();
        ev.stopPropagation();
        return;
      }
      fn(ev);
    };
    el('btn-rail-toggle')?.addEventListener('click', guardClick(() => {
      setCollapsed(rail.dataset.collapsed !== 'true');
    }));
    for (const btn of rail.querySelectorAll('[data-rail-scale]')) {
      btn.addEventListener('click', guardClick(() => {
        const s = Number(btn.dataset.railScale);
        document.querySelector(`.speeds button[data-scale="${s}"]`)?.click();
        for (const x of rail.querySelectorAll('[data-rail-scale]')) {
          x.setAttribute('aria-pressed', String(Number(x.dataset.railScale) === s));
        }
        syncToggleText();
        scheduleAutoCollapse();
      }));
    }
    el('btn-rail-pause')?.addEventListener('click', guardClick(() => {
      this.engine.togglePause();
      const pBtn = el('btn-rail-pause');
      if (pBtn) {
        pBtn.textContent = this.engine.paused ? '▶' : '||';
        pBtn.setAttribute('aria-pressed', String(this.engine.paused));
      }
      scheduleAutoCollapse();
    }));
    el('btn-rail-auto')?.addEventListener('click', guardClick(() => {
      el('btn-battle-mode')?.click();
      const aBtn = el('btn-rail-auto');
      if (aBtn) aBtn.setAttribute('aria-pressed', String(Boolean(this.model.battle?.autoUltimate)));
      document.body?.classList?.toggle('battle-manual-ult', !this.model.battle?.autoUltimate);
      scheduleAutoCollapse();
    }));
    el('btn-rail-help')?.addEventListener('click', guardClick(() => {
      const hp = el('battle-help-popup');
      if (hp) {
        hp.hidden = !hp.hidden;
        el('btn-rail-help')?.setAttribute('aria-expanded', String(!hp.hidden));
      }
      scheduleAutoCollapse();
    }));
    // Integrated Top Arena HUD buttons (Hệ chip + Rút lui)
    el('btn-arena-effects')?.addEventListener('click', () => {
      const box = el('battle-team-effects');
      if (!box) return;
      const open = !box.classList.contains('s26-effects-open');
      box.classList.toggle('s26-effects-open', open);
      const det = box.querySelector('details');
      if (det) det.open = open;
      el('btn-arena-effects')?.setAttribute('aria-expanded', String(open));
    });
    el('btn-arena-retreat')?.addEventListener('click', () => {
      el('btn-retreat')?.click();
    });
    this._syncArenaHudEffects = () => {
      const btn = el('btn-arena-effects');
      const box = el('battle-team-effects');
      if (!btn || !box) return;
      const summaryText = box.querySelector('summary')?.textContent || '';
      const m = summaryText.match(/(\d+)/);
      btn.textContent = `Hệ: ${m ? m[1] : 0}`;
      btn.setAttribute('aria-expanded', 'false');
      box.classList.remove('s26-effects-open');
    };
    this._syncFloatingRail = () => {
      const s = currentScale();
      for (const x of rail.querySelectorAll('[data-rail-scale]')) {
        x.setAttribute('aria-pressed', String(Number(x.dataset.railScale) === s));
      }
      const pBtn = el('btn-rail-pause');
      if (pBtn) {
        pBtn.textContent = this.engine.paused ? '▶' : '||';
        pBtn.setAttribute('aria-pressed', String(this.engine.paused));
      }
      const aBtn = el('btn-rail-auto');
      if (aBtn) aBtn.setAttribute('aria-pressed', String(Boolean(this.model.battle?.autoUltimate)));
      syncToggleText();
    };
    this._resetFloatingRail = () => {
      setCollapsed(true);
      requestAnimationFrame(() => applySavedPos());
    };
    syncToggleText();
  }
  renderBattleCards() {
    const battle = this.model.battle;
    const root = el('battle-unit-list');
    root.replaceChildren();
    this.unitNodes.clear();
    this.intentNodes.clear();
    this.hudBarNodes = new Map();
    for (const unit of battle.units.filter(u=>u.team!=='enemy'||!battle.bossPhase||u.alive)) {
      const card = node('article', undefined, 'battle-unit-card');
      card.dataset.team = unit.team;
      const battleTier = Math.max(
        1,
        Math.min(
          6,
          unit.id === 'hero'
            ? 6
            : (this.model.session?.party?.ranks?.[unit.templateId ?? unit.id] ?? unit.tier ?? 1)
        )
      );
      card.dataset.tier = String(battleTier);
      decorateRarity(card, { ...unit, tier: battleTier });
      const status = node('p'),
        inspect = node(
          'button',
          unit.missionAsset ? 'Xem mục tiêu' : 'Thông tin'
        );
      inspect.type = 'button';
      inspect.dataset.uiIcon=unit.missionAsset?'focus':'help';
      inspect.addEventListener('click', () => {
        this.world.inspect(unit);
      });
      const topRow = node('div', undefined, 'hud-top-row');
      const avatarPath =
        unit.id === 'hero'
          ? (heroAppearance(this.model.session)?.portrait ?? 'assets/images/hero/modern.webp')
          : (unit.portrait ?? COMPANIONS_BY_ID[unit.templateId]?.portrait ?? null);
      if (avatarPath) {
        const avImg = document.createElement('img');
        avImg.className = 'hud-avatar-img';
        avImg.src = portraitURL(avatarPath);
        avImg.alt = unit.name;
        avImg.loading = 'eager';
        avImg.decoding = 'async';
        topRow.append(avImg);
      } else {
        topRow.append(
          portrait(
            unit.characterId ? unit : (COMPANIONS_BY_ID[unit.templateId] ?? unit)
          )
        );
      }
      topRow.append(node('strong', unit.name));
      const bars = node('div', undefined, 'battle-hud-bars');
      const hpTrack = node('div', undefined, 'hud-bar-track hud-bar-track-hp');
      const hpFill = node('div', undefined, 'hud-bar-fill hud-bar-hp');
      const shFill = node('div', undefined, 'hud-bar-shield');
      const hpVal = node('span', '', 'hud-bar-val');
      hpTrack.append(hpFill, shFill, hpVal);
      const enTrack = node('div', undefined, 'hud-bar-track hud-bar-track-mp');
      const enFill = node('div', undefined, 'hud-bar-fill hud-bar-energy');
      const enVal = node('span', '', 'hud-bar-val');
      enTrack.append(enFill, enVal);
      bars.append(hpTrack, enTrack);
      const nums = node('p', '', 'battle-hud-nums');
      const ultBadge = node('span', '⚡ NỘ', 'afk-ult-badge');
      ultBadge.setAttribute('aria-hidden', 'true');
      card.append(ultBadge);
      card.addEventListener('click', (ev) => {
        if (ev.target.closest('button')) return;
        if (this.model.running && unit.team === 'home' && !unit.isObject && unit.alive) {
          const ready = battle.readySkillFor?.(unit);
          if (battle.orderUltimate(unit.id)) {
            const label = ready?.skill?.name ?? 'tuyệt kỹ';
            this.toast('Đã kích hoạt ' + label + ': ' + unit.name + '!');
            this.updateBattleStatus();
            return;
          }
        }
        this.world?.inspect(unit);
      });
      this.hudBarNodes.set(unit.id, { card, hpFill, shFill, enFill, hpVal, enVal, nums, ultBadge });
      card.append(topRow, bars, nums, status, inspect);
      const intent = node('p', undefined, 'unit-intent');
      intent.dataset.intent = unit.id;
      card.append(intent);
      this.intentNodes.set(unit.id, intent);
      if(unit.team==='home'&&!unit.isObject){
        const cast=node('button','Tung tuyệt kỹ');cast.type='button';cast.dataset.manualUltimate=unit.id;cast.dataset.uiIcon='sword';cast.hidden=battle.autoUltimate;
        cast.addEventListener('click',()=>{if(battle.orderUltimate(unit.id))this.toast('Đã chọn tuyệt kỹ của '+unit.name+' khi có mục tiêu hợp lệ.');this.updateBattleStatus();});card.append(cast);
      }
      if (unit.team === 'enemy') {
        const focus = node('button', 'Tập trung mục tiêu');
        focus.type = 'button';
        focus.dataset.focus = unit.id;
        focus.disabled = !unit.alive || !this.model.running;
        focus.addEventListener('click', () => {
          if (battle.orderFocus(unit.id)) {
            this.updateBattleStatus();
            this.toast(
              'Đã chọn ' + unit.name + '. Khiêu khích vẫn được ưu tiên.'
            );
          }
        });
        card.append(focus);
      }
      root.append(card);
      this.unitNodes.set(unit.id, status);
    }
  }
  updateBattleStatus() {
    const battle = this.model.battle;
    if (!battle || this.view !== 'battle') return;
    this.usability?.updateBattle();
    for(const button of document.querySelectorAll('[data-manual-ultimate]')){
      const u=battle.units.find(u=>u.id===button.dataset.manualUltimate);
      button.hidden=battle.autoUltimate;
      const mmaCost=u?.skills?.mmaSkill?.energyCost??Infinity;
      const ultCost=u?.skills?.ultimate?.energyCost??100;
      const minCost=Math.min(mmaCost,ultCost);
      button.disabled=!this.model.running||!u?.alive||u.stats.energy<minCost;
      if(u?.skills?.mmaSkill){
        button.textContent=u.stats.energy>=ultCost?'Tung tuyệt kỹ (100%)':u.stats.energy>=mmaCost?'Tung MMA (50%)':'Tung tuyệt kỹ';
      }
    }
    renderMissionStatus(this);
    for (const unit of battle.units)
      if (this.intentNodes.has(unit.id)) {
        const text = battleIntent(battle, unit).text,
          e = this.intentNodes.get(unit.id);
        if (e.textContent !== text) e.textContent = text;
      }
    el('battle-clock').textContent =
      `${this.engine.paused ? 'Tạm dừng · ' : ''}${battle.elapsed.toFixed(1)} / ${battle.maxDuration} giây`;
    const hudClock = el('arena-hud-clock');
    if (hudClock) hudClock.textContent = `${this.engine.paused ? '⏸ ' : ''}${battle.elapsed.toFixed(1)}s`;
    document.body?.classList?.toggle('battle-manual-ult', !battle.autoUltimate);
    let warnings = el('battle-warnings');
    if (!warnings) {
      warnings = node('div', undefined, 'battle-warnings');
      warnings.id = 'battle-warnings';
      warnings.setAttribute('role', 'status');
      el('battle-clock').after(warnings);
    }
    const tellBar = el('boss-tell-bar');
    const activeBossTell = battle.state === 'running' ? battle.director.bosses.find((b) => b.tell) : null;
    if (tellBar) {
      if (activeBossTell) {
        const rem = Math.max(0, activeBossTell.tell.until - battle.elapsed);
        const pct = Math.max(0, Math.min(100, (rem / 3) * 100));
        tellBar.classList.remove('interrupted');
        tellBar.hidden = false;
        const tTitle = el('boss-tell-title');
        const tTimer = el('boss-tell-timer');
        const tFill = el('boss-tell-fill');
        const tHint = el('boss-tell-hint');
        if (tTitle) tTitle.textContent = `⚠️ ${activeBossTell.unit.name} · ${activeBossTell.tell.name}`;
        if (tTimer) tTimer.textContent = `${rem.toFixed(1)}s`;
        if (tFill) tFill.style.width = `${pct.toFixed(1)}%`;
        if (tHint) tHint.textContent = activeBossTell.tell.dialogue ? `"${activeBossTell.tell.dialogue}" · Ngắt bằng Choáng!` : 'Ngắt chiêu bằng Choáng (Stun)!';
      } else if (!this._bossInterruptUntil || performance.now() > this._bossInterruptUntil) {
        tellBar.hidden = true;
        tellBar.classList.remove('interrupted');
      }
    }
    const tells =
      battle.state === 'running'
        ? battle.director.bosses
            .filter((b) => b.tell)
            .map(
              (b) =>
                b.unit.name +
                ' · ' +
                b.tell.name +
                ' · ' +
                Math.max(0, b.tell.until - battle.elapsed).toFixed(1) +
                's · ' +
                b.tell.counter
            )
        : [];
    if (
      battle.state === 'running' &&
      battle.director.bosses.some(
        (b) => b.unit.alive && battle.director.protection(b.unit) < 1
      )
    )
      tells.push(
        'Ấn đang giảm 65% sát thương nhận vào của Đỗ Mậu. Chọn tập trung đánh Ấn để phá bảo hộ.'
      );
    if (battle.overtime && battle.elapsed >= 85)
      tells.push(
        battle.elapsed < 90
          ? 'Sau 90 giây: Quyết đấu tăng sát thương và giảm hồi máu cho cả hai phe.'
          : 'Quyết đấu: sát thương ×' +
              battle.pressure().damage.toFixed(2) +
              ' · hồi máu ×' +
              battle.pressure().healing.toFixed(2) +
              ' · áp dụng cả hai phe.'
      );
    warnings.textContent = tells.join(' | ');
    warnings.hidden = !tells.length;
    for (const b of document.querySelectorAll('[data-focus]')) {
      const u = battle.units.find((u) => u.id === b.dataset.focus);
      b.disabled = !this.model.running || !u?.alive;
      b.setAttribute('aria-pressed', String(battle.focusId === u?.id));
    }
    el('btn-retreat').disabled = !this.model.running;
    el('btn-battle-mode').textContent = battle.autoUltimate
      ? 'Tự động'
      : 'Thủ công';
    el('btn-battle-mode').setAttribute(
      'aria-pressed',
      String(battle.autoUltimate)
    );
    el('btn-battle-mode').disabled = !this.model.running;
    for (const unit of battle.units)
      if (this.unitNodes.has(unit.id))
        this.unitNodes.get(unit.id).textContent =
          `${unit.alive ? `${Math.ceil(unit.stats.hp)}/${Math.ceil(unit.stats.maxHp)} HP · ${Math.floor(unit.stats.energy)} nội lực` : 'Đã bị hạ'}${unit.statusEffects
            .filter((e) => STATUS_LABELS[e.type])
            .map(
              (e) =>
                ' · ' +
                STATUS_LABELS[e.type] +
                (e.stacks > 1 ? ' ×' + e.stacks : '')
            )
            .join(
              ''
            )}${unit.shield > 0 ? ` · Khiên ${Math.ceil(unit.shield)}` : ''}`;
    this._syncFloatingRail?.();
    if (this.hudBarNodes) {
      for (const unit of battle.units) {
        const hud = this.hudBarNodes.get(unit.id);
        if (!hud) continue;
        const maxHp = Math.max(1, unit.stats.maxHp || 1);
        const hpPct = unit.alive ? Math.max(0, Math.min(100, (unit.stats.hp / maxHp) * 100)) : 0;
        const shPct = unit.alive && unit.shield > 0 ? Math.max(0, Math.min(100, (unit.shield / maxHp) * 100)) : 0;
        const maxEn = Math.max(1, unit.stats?.maxEnergy ?? 100);
        const ultCost = unit.skills?.ultimate?.energyCost ?? 100;
        const mmaCost = unit.skills?.mmaSkill?.energyCost ?? Infinity;
        const curEn = unit.stats.energy || 0;
        const enPct = unit.alive ? Math.max(0, Math.min(100, (curEn / maxEn) * 100)) : 0;
        hud.hpFill.style.width = hpPct.toFixed(1) + '%';
        hud.shFill.style.width = shPct.toFixed(1) + '%';
        hud.enFill.style.width = enPct.toFixed(1) + '%';
        const ultLocked = Boolean(
          unit.statusEffects?.some((e) => e.type === 'stun' || e.type === 'freeze' || e.type === 'silence')
        );
        const ultReady = Boolean(unit.alive && !ultLocked && curEn >= ultCost);
        const mmaReady = Boolean(unit.alive && !ultLocked && !ultReady && curEn >= mmaCost);
        hud.card?.classList?.toggle('mma-ready', mmaReady);
        const isMmaUlt = ultCost <= 50 || unit.skills?.ultimate?.id === 'hero_mma_combo';
        if (hud.ultBadge) {
          hud.ultBadge.textContent = mmaReady ? 'MMA 50%' : (isMmaUlt ? 'MMA' : 'NỘ');
        }
        if (hud.hpVal) hud.hpVal.textContent = unit.alive ? `HP ${Math.ceil(unit.stats.hp)}` : 'Bị hạ';
        if (hud.enVal) hud.enVal.textContent = unit.alive ? (ultReady ? (isMmaUlt ? 'MMA' : 'NỘ') : mmaReady ? 'MMA 50%' : `Nộ ${Math.floor(unit.stats.energy || 0)}`) : '';
        hud.nums.textContent = unit.alive ? `${Math.ceil(unit.stats.hp)}/${Math.ceil(maxHp)}` : 'Đã bị hạ';
        hud.card.dataset.fullEnergy = String(ultReady);
        hud.card.dataset.ultLocked = String(Boolean(unit.alive && ultLocked && enPct >= 100));
        hud.card.dataset.dead = String(!unit.alive);
      }
    }
    this.world?.syncBattleSheet();
    for (const u of battle.units.filter((u) => u.missionAsset))
      if (this.unitNodes.has(u.id))
        this.unitNodes.get(u.id).textContent = u.alive
          ? Math.ceil(u.stats.hp) +
            '/' +
            Math.ceil(u.stats.maxHp) +
            ' HP' +
            (u.shield ? ' · Khiên ' + Math.ceil(u.shield) : '')
          : 'Đã bị phá / bị hạ';
  }
  battleEvent(event) {
    if(event.type==='boss:wave'){el('boss-phase-hud')?.querySelectorAll('[data-phase]').forEach(e=>e.dataset.active=String(Number(e.dataset.phase)===event.phase));el('battle-title').textContent=this.model.battle.encounterName+` · Phase ${event.phase}/3`;this.toast(`Phase ${event.phase}/3 · ${event.phase===3?'BOSS CUỐI':'MINI BOSS'}`);}
    this.renderer.event(event);
    if (event.type === 'boss:summon' && this.view === 'battle')
      this.renderBattleCards();
    if (event.type.startsWith('mission:')) this.toast(event.name);
    const effects =
      (this.model.session.settings.effects ?? true) &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (event.type === 'supreme:clash' && effects) {
      const banner = el('ultimate-banner');
      if (banner) {
        banner.textContent = '⚡ GIẰNG CO TUYỆT THẾ · PHÁ QUÂN vs KIM CANG!';
        banner.classList.remove('show'); void banner.offsetWidth; banner.classList.add('show');
        clearTimeout(this.effectTimer);
        this.effectTimer = setTimeout(() => banner.classList.remove('show'), 1400);
      }
      this.sound?.play?.('breakthrough');
    }
    if (event.type === 'supreme:shield_break' && effects) {
      const banner = el('ultimate-banner');
      if (banner) {
        banner.textContent = '💥 PHÁ VỠ KIM CANG BẤT HOẠI!';
        banner.classList.remove('show'); void banner.offsetWidth; banner.classList.add('show');
        clearTimeout(this.effectTimer);
        this.effectTimer = setTimeout(() => banner.classList.remove('show'), 1500);
      }
      this.sound?.play?.('wheelWin');
    }
    if (['ultimate','affinity:proc'].includes(event.type) && effects) {
      if(event.type==='ultimate')this.cinematicRemaining = 0.32;
      const banner = el('ultimate-banner');
      banner.textContent = (event.type==='affinity:proc'?'Duyên phận · ':'')+event.name;
      banner.classList.remove('show');
      void banner.offsetWidth;
      banner.classList.add('show');
      clearTimeout(this.effectTimer);
      this.effectTimer = setTimeout(() => banner.classList.remove('show'), 850);
    }
    if (
      event.type === 'damage' &&
      effects &&
      performance.now() - this.lastImpact > 250
    ) {
      const target = this.model.battle?.units.find(
        (u) => u.id === event.targetId
      );
      if (event.crit || (target && event.amount > target.stats.maxHp * 0.18)) {
        this.lastImpact = performance.now();
        const arena = el('battle-arena');
        arena.classList.add('impact');
        clearTimeout(this.impactTimer);
        this.impactTimer = setTimeout(
          () => arena.classList.remove('impact'),
          150
        );
        if (this.model.session.settings.haptics ?? true)
          try {
            navigator.vibrate?.(16);
          } catch {}
      }
    }
    const name = (id) =>
      this.model.battle?.units.find((u) => u.id === id)?.name ?? 'Hiệu ứng';
    let text = '';
    if (event.type === 'boss:interrupt') {
      const tellBar = el('boss-tell-bar');
      if (tellBar) {
        this._bossInterruptUntil = performance.now() + 1150;
        tellBar.hidden = false;
        tellBar.classList.add('interrupted');
        const tTitle = el('boss-tell-title');
        const tTimer = el('boss-tell-timer');
        const tFill = el('boss-tell-fill');
        const tHint = el('boss-tell-hint');
        if (tTitle) tTitle.textContent = `✓ Đã ngắt chiêu · ${event.name ?? ''}`;
        if (tTimer) tTimer.textContent = 'NGẮT!';
        if (tFill) tFill.style.width = '100%';
        if (tHint) tHint.textContent = 'Boss mất nhịp vận công!';
      }
    }
    if (event.type.startsWith('boss:'))
      text =
        event.type === 'boss:interrupt'
          ? 'Đã ngắt ' + event.name
          : event.type === 'boss:tell'
            ? name(event.actorId) + ' chuẩn bị ' + event.name + (event.dialogue ? ` — "${event.dialogue}"` : '')
            : event.type === 'boss:phase'
              ? name(event.actorId) + ' thi triển ' + event.name + (event.dialogue ? ` — "${event.dialogue}"` : '')
              : event.type === 'boss:summon'
                ? 'Xuất hiện ' + event.name
                : 'Đòn chuẩn bị đã hủy';
    if (event.type === 'damage')
      text = `${name(event.targetId)} nhận ${Math.ceil(event.amount)} sát thương${event.crit ? ' bạo kích' : ''}${event.absorbed ? `; khiên đỡ ${Math.ceil(event.absorbed)}` : ''}`;
    if (event.type === 'heal')
      text = `${name(event.targetId)} hồi ${Math.ceil(event.amount)} HP`;
    if(event.type==='affinity:proc')text=`${name(event.actorId)} kích hoạt duyên phận · ${event.name}`;
    if (event.type === 'ultimate')
      text = `${name(event.actorId)} tung ${event.name}`;
    if (event.type === 'death') text = `${name(event.targetId)} bị hạ`;
    if (event.type === 'synergy')
      text = `${event.team === 'home' ? 'Đội nhà' : 'Đội địch'} kích duyên ${event.name}`;
    if (text) {
      const row = node('li', `${event.time.toFixed(1)}s · ${text}`),
        log = el('battle-log');
      log.prepend(row);
      while (log.children.length > 100) log.lastChild.remove();
    }
    if (
      event.type === 'death' ||
      (performance.now() - this.lastSfx > 100 &&
        ['damage', 'heal', 'skill:cast'].includes(event.type))
    ) {
      if (event.type === 'skill:cast') this.sound.skill(event);
      else
        this.sound.sfx(
          event.type === 'damage'
            ? event.damageType === 'magical'
              ? 'magic'
              : 'hit'
            : event.type
        );
      this.lastSfx = performance.now();
    }
  }
  renderResult() {
    if (el('unit-sheet').open) el('unit-sheet').close();
    const result = this.model.lastResult;
    if (!result) return;
    el('btn-battle-camp').textContent=result.kind==='dungeon'?'Về Bí cảnh':'Về doanh trại';
    el('btn-story-next').hidden=!(isDaiViet(this.model.session)&&result.kind==='main'&&result.winner==='home');
    el('battle-result-panel').hidden = false;
    document.body?.classList?.add('battle-finished');
    el('battle-team-effects')?.classList?.remove('s26-effects-open');
    el('battle-result-panel').dataset.won = String(result.winner === 'home');
    const label =
      result.reason === 'aborted'
        ? 'Đã rút lui'
        : result.reason === 'objective_timeout'
          ? 'Thất bại — hết giờ nhiệm vụ'
          : result.reason === 'timeout'
            ? 'Hòa — hết thời gian'
            : result.winner === 'home'
              ? 'Chiến thắng!'
              : result.winner === 'enemy'
                ? 'Thất bại'
                : 'Hòa';
    el('battle-result').textContent =
      `${label} · ${result.duration.toFixed(1)} giây`;
    el('battle-rewards').textContent =
      result.winner !== 'home'
        ? 'Không mất XP. Món chuẩn bị, tiền cọc/phí vào vẫn tiêu hao; lượt bí cảnh kết thúc khi thua hoặc rút lui.'
        : result.kind === 'dungeon'
          ? `Vượt tầng, nhận ${result.rewards.silver} bạc và lưu HP. Xem hành trình ở Bí cảnh.`
          : ['arena', 'escort'].includes(result.kind)
            ? `Nhận ${result.rewards.silver} bạc. Vật liệu (nếu có) đã vào túi; giới hạn thưởng được ghi theo ngày/tuần.`
            : result.kind === 'recruit'
              ? 'Thử thách đã hoàn tất. Quay lại gặp nhân vật để mời đồng hành và nhận thưởng.'
              : `Nhận ${result.rewards.xp} XP và ${result.rewards.silver} bạc.`;
    if(result.rewards.checkpointRest)el('battle-rewards').textContent+=' Trạm nghỉ mốc 10 tầng: toàn đội hồi phục trước chặng mới.';
    if(result.rewards.gear?.length)el('battle-rewards').textContent+=' Trang bị: '+result.rewards.gear.map(id=>EQUIPMENT_BY_ID[id].name).join(', ')+'.';
    if(result.rewards.omniShard)el('battle-rewards').textContent+=` Mảnh Vạn Năng: +${result.rewards.omniShard}.`;
    if(result.rewards.affinity?.length){
      const sample = result.rewards.affinity.map(a => `${a.name} (+${a.gained})`).join(', ');
      el('battle-rewards').textContent += ` Duyên đồng đội: ${sample}.`;
    } else if (result.rewards.affinityCapped) {
      el('battle-rewards').textContent += ' Duyên trận hôm nay đã đạt giới hạn 10 trận/ngày (tặng quà vẫn tăng).';
    }
    el('battle-stats').replaceChildren(buildBattleSummary(result.statistics));
    if (result.objective) {
      const p = node(
        'p',
        (result.winner === 'home'
          ? 'Đã hoàn thành: '
          : 'Mục tiêu chưa hoàn thành: ') +
          result.objective.title +
          ' · ' +
          result.objective.status,
        'mission-result'
      );
      el('battle-stats').prepend(p);
    }
    renderBattleAdvice(this, result);
    const tower=this.model.session.adventure.dungeon;
    if(result.kind==='dungeon'&&result.winner==='home'&&tower?.mode==='tower'){
      clearTimeout(this.towerTimer);const token=this.model.battleToken;
      this.towerTimer=setTimeout(()=>{if(this.view==='battle'&&this.model.battleToken===token&&!this.model.running&&this.model.session.adventure.dungeon?.seed===tower.seed&&this.model.session.adventure.dungeon?.floor===tower.floor&&!document.hidden)this.run(()=>{this.clearBattle();this.model.chooseRoom(0);this.enterBattle();});},1200);
    }

    this.sound.setTrack(result.winner === 'home' ? 'ending' : 'camp');
    this.sound.sfx(result.winner === 'home' ? 'victory' : 'defeat');
    this.updateBattleStatus();
    if (this.view === 'battle')
      el('battle-result-panel').scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
  }
  renderEnding() {
    const ending = this.model.catalog.endings.find(
      (e) => e.id === this.model.session.storyProgress.endingId
    );
    if (!ending) {
      this.toast('Câu chuyện chưa đến kết cục.', true);
      return;
    }
    el('ending-title').textContent =
      this.model.session.legacyEnding?.name ?? ending.name;
    const root = el('ending-story');
    root.replaceChildren();
    const finalLines = this.model.session.legacyEnding
      ? [['Người kể', this.model.session.legacyEnding.text]]
      : endingLinesWithKarma(ending, this.model.session);
    for (const [speaker, text, actor] of heroLines(finalLines, this.model.session)) {
      if (speaker === 'Người kể'&&actor!=='hero') root.append(node('p', text));
      else {
        const row = node('article', undefined, 'ending-dialogue-line');
        const copy = node('div');
        copy.append(node('strong', speaker), node('p', text));
        row.append(speakerPortrait(speaker, this.model.session.hero,{canon:isDaiViet(this.model.session)?'dai-viet':undefined,chapter:this.model.catalog.chapters.length,episode:20},actor,this.model.session), copy);
        root.append(row);
      }
    }
    const finalKarma = this.model.session.storyProgress?.karmaScore ?? 0;
    const kTier = getKarmaTier(finalKarma);
    el('ending-summary').textContent =
      `${this.model.session.hero.name} · Cấp ${this.model.session.hero.level} · ${kTier.name} (${finalKarma} Nhân nghĩa) · ${this.model.session.party.unlocked.length}/${Object.keys(COMPANIONS_BY_ID).length} người đồng hành · ${Math.floor(this.model.session.playtimeSeconds / 60)} phút phiêu lưu`;
  }
  syncSpeed() {
    el('btn-pause').textContent = this.engine.paused ? 'Tiếp tục' : 'Tạm dừng';
    el('btn-pause').setAttribute('aria-pressed', String(this.engine.paused));
    document
      .querySelectorAll('[data-scale]')
      .forEach((button) =>
        button.setAttribute(
          'aria-pressed',
          String(Number(button.dataset.scale) === this.engine.timeScale)
        )
      );
  }
}
