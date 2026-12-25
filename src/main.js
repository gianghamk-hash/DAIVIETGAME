import { CHAPTER_1_EPISODES } from './data/ch1Data.js';
import { AudioEngine } from './engine/AudioEngine.js';
import { OverworldEngine } from './engine/OverworldEngine.js';
import { BattleEngine } from './engine/BattleEngine.js';

const APP_VERSION = '0.3.0';
const SAVE_KEY = 'daivietgame_save_v1';
const CINEMATIC_EP_IDS = new Set(['D01H01', 'D01H04', 'D01H06', 'D01H10', 'D01H14', 'D01H17', 'D01H19']);

// Display order in 2-col grid: left = Hậu Vệ (slots 2,3), right = Tiền Phong (slots 0,1)
const GRID_SLOTS = [
  { idx: 2, row: 'back', label: 'Hậu Vệ Trên (+15% Công)' },
  { idx: 0, row: 'front', label: 'Tiền Phong Trên (+15% Thủ)' },
  { idx: 3, row: 'back', label: 'Hậu Vệ Dưới (+15% Công)' },
  { idx: 1, row: 'front', label: 'Tiền Phong Dưới (+15% Thủ)' },
];

function portraitForSpeaker(speaker) {
  const s = String(speaker || '').toLowerCase();
  if (s.includes('trần phong')) return './assets/images/portraits/tran_phong.webp';
  if (s.includes('kha vân')) return './assets/images/portraits/kha_van.webp';
  if (s.includes('quán chủ')) return './assets/images/portraits/quan_chu.webp';
  if (s.includes('bé na')) return './assets/images/portraits/be_na.webp';
  if (s.includes('huyền cơ')) return './assets/images/portraits/huyen_co_tu.webp';
  if (s.includes('hà lập')) return './assets/images/portraits/ha_lap.webp';
  if (s.includes('thợ bảy')) return './assets/images/portraits/tho_bay.webp';
  if (s.includes('hắc ảnh') || s.includes('sát thủ')) return './assets/images/portraits/hac_anh.webp';
  if (s.includes('sơn tặc') || s.includes('thảo khấu')) return './assets/images/portraits/son_tac.webp';
  if (s.includes('vạn lợi') || s.includes('hộ vệ')) return './assets/images/portraits/van_loi.webp';
  if (s.includes('ngũ viện') || s.includes('đệ tử')) return './assets/images/portraits/ngu_vien.webp';
  if (s.includes('bàu rách')) return './assets/images/chibi/bau_rach.webp';
  if (s.includes('vũ bình')) return './assets/images/chibi/vu_binh.webp';
  if (s.includes('đạo tĩnh')) return './assets/images/chibi/dao_tinh.webp';
  if (s.includes('chú tễu')) return './assets/images/chibi/chu_teu.webp';
  if (s.includes('bà tư')) return './assets/images/chibi/ba_tu.webp';
  return './assets/images/portraits/narrator.webp';
}

function chibiForBattleSprite(sprite) {
  if (sprite === 'van_loi') return './assets/images/chibi/ho_ve.webp';
  if (sprite === 'son_tac') return './assets/images/chibi/son_tac.webp';
  if (sprite === 'hac_anh') return './assets/images/chibi/hac_anh.webp';
  if (sprite === 'ngu_vien') return './assets/images/chibi/ngu_vien.webp';
  if (sprite === 'ha_lap') return './assets/images/chibi/ha_lap.webp';
  return './assets/images/chibi/ho_ve.webp';
}

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        epIndex: Math.max(0, Math.min(CHAPTER_1_EPISODES.length, parsed.epIndex || 0)),
        level: parsed.level || 1,
        xp: parsed.xp || 0,
        silver: parsed.silver ?? 30,
        formation: parsed.formation && typeof parsed.formation.hero === 'number' && typeof parsed.formation.kv === 'number'
          ? parsed.formation
          : { hero: 0, kv: 3 },
      };
    }
  } catch {}
  return { epIndex: 0, level: 1, xp: 0, silver: 30, formation: { hero: 0, kv: 3 } };
}

function writeSave(save) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch {}
}

const save = loadSave();
const audio = new AudioEngine(); // Silent mode

const el = (id) => document.getElementById(id);
const appRoot = el('app');
const hudLv = el('hud-lv');
const hudZone = el('hud-zone');
const hudSilver = el('hud-silver');
const qtBadge = el('qt-badge');
const qtTitle = el('qt-title');
const qtHint = el('qt-hint');
const interactCta = el('interact-cta');
const ambientBubble = el('ambient-bubble');
const gameToast = el('game-toast');

const dlgOverlay = el('dialogue-overlay');
const dlgPortrait = el('dlg-portrait');
const dlgSpeaker = el('dlg-speaker');
const dlgCounter = el('dlg-counter');
const dlgText = el('dlg-text');
const dlgPrev = el('dlg-prev');
const dlgNext = el('dlg-next');
const dlgSkip = el('dlg-skip');

const prepOverlay = el('prep-overlay');
const prepTitle = el('prep-title');
const prepGrid = el('prep-grid');
const prepEnemies = el('prep-enemies');

const battleOverlay = el('battle-overlay');
const battleTitle = el('battle-title');
const drawerBackdrop = el('drawer-backdrop');
const drawerTitle = el('drawer-title');
const drawerBody = el('drawer-body');

let nearTarget = null;
let bubbleTimer = null;
let toastTimer = null;
let activeDialogue = null;
let pendingPrepEp = null;
let selectedUnitKey = null; // 'hero' | 'kv' | null

function currentEpisode() {
  return CHAPTER_1_EPISODES[save.epIndex] || null;
}

function showToast(msg) {
  gameToast.textContent = msg;
  gameToast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => gameToast.classList.remove('show'), 2600);
}

function showBubble(speaker, text) {
  ambientBubble.innerHTML = `<strong>${speaker}:</strong> ${text}`;
  ambientBubble.classList.add('show');
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => ambientBubble.classList.remove('show'), 3200);
}

function syncHud() {
  hudLv.textContent = `Cấp ${save.level}`;
  hudSilver.textContent = `${save.silver} Bạc`;
  const ep = currentEpisode();
  if (ep) {
    const hasAmbush = Boolean(overworld?.director?.triggerZone && !overworld.director.triggerZone.fired);
    const kindTxt = hasAmbush
      ? 'KHÁM PHÁ'
      : ep.kind === 'boss'
        ? 'BOSS'
        : ep.kind === 'battle'
          ? 'CHIẾN ĐẤU'
          : 'CỐT TRUYỆN';
    qtBadge.textContent = `CHƯƠNG 1 · HỒI ${ep.episode}/20 (${kindTxt})`;
    qtTitle.textContent = ep.title;
    qtHint.textContent = overworld ? overworld.getTrackerHint() : 'Chạm để tự dẫn đường tới mục tiêu';
  } else {
    qtBadge.textContent = 'CHƯƠNG 1 · HOÀN THÀNH 20/20 HỒI';
    qtTitle.textContent = 'Đã khép lại Sấm Chớp Tây Bắc';
    qtHint.textContent = 'Tự do dạo bản đồ hoặc mở Nhật Ký chơi lại từng hồi';
  }
}

function completeEpisode(ep) {
  save.silver += ep.silver;
  save.xp += ep.xp;
  while (save.xp >= save.level * 120) {
    save.xp -= save.level * 120;
    save.level += 1;
    showToast(`Lên Cấp ${save.level}! Công lực tăng mạnh.`);
  }
  save.epIndex = Math.min(CHAPTER_1_EPISODES.length, save.epIndex + 1);
  writeSave(save);
  overworld.syncEpisode(currentEpisode(), { reposition: true });
  syncHud();
  showToast(`Hoàn thành Hồi ${ep.episode}: +${ep.silver} Bạc, +${ep.xp} Kinh nghiệm`);
}

function jumpToEpisode(index) {
  save.epIndex = Math.max(0, Math.min(CHAPTER_1_EPISODES.length - 1, index));
  writeSave(save);
  const ep = currentEpisode();
  if (ep.id === 'D01H04') { overworld.player.x = 465; overworld.player.y = 490; }
  else if (ep.id === 'D01H06') { overworld.player.x = 395; overworld.player.y = 485; }
  else if (ep.id === 'D01H10') { overworld.player.x = 470; overworld.player.y = 480; }
  else if (ep.id === 'D01H14') { overworld.player.x = 445; overworld.player.y = 458; }
  else if (ep.id === 'D01H17') { overworld.player.x = 1310; overworld.player.y = 335; }
  else if (ep.id === 'D01H19') { overworld.player.x = 1420; overworld.player.y = 565; }
  overworld.syncEpisode(ep, { reposition: ep.id === 'D01H01' || ep.id === 'D01H02' || ep.id === 'D01H14', snapCamera: true });
  syncHud();
  showToast(`Đang mở Hồi ${ep.episode}: ${ep.title}`);
}

function triggerEpisodeNow() {
  const ep = currentEpisode();
  if (ep && !activeDialogue && battleOverlay.hidden && prepOverlay.hidden) {
    syncHud();
    startEpisode(ep);
  }
}

// === INTERACTIVE 4-SLOT FORMATION RENDERER (Shared by Prep Overlay & Đội Hình Drawer) ===
function renderFormationGrid(containerEl) {
  containerEl.replaceChildren();
  const hpScale = 1 + (save.level - 1) * 0.14;
  const atkScale = 1 + (save.level - 1) * 0.12;

  const roster = {
    hero: { key: 'hero', name: 'Trần Phong', chibi: './assets/images/chibi/tran_phong.webp', hp: Math.round(320 * hpScale), baseAtk: Math.round(54 * atkScale) },
    kv: { key: 'kv', name: 'Kha Vân', chibi: './assets/images/chibi/kha_van.webp', hp: Math.round(295 * hpScale), baseAtk: Math.round(50 * atkScale) },
  };

  for (const s of GRID_SLOTS) {
    const unitKey = save.formation.hero === s.idx ? 'hero' : save.formation.kv === s.idx ? 'kv' : null;
    const isFront = s.row === 'front';
    const slotDiv = document.createElement('div');
    slotDiv.className = `form-slot ${s.row}${unitKey ? ' occupied' : ''}${selectedUnitKey && selectedUnitKey === unitKey ? ' selected' : ''}`;

    const tag = document.createElement('div');
    tag.className = 'form-slot-tag';
    tag.textContent = s.label;
    slotDiv.appendChild(tag);

    if (unitKey) {
      const u = roster[unitKey];
      const effAtk = Math.round(u.baseAtk * (isFront ? 1.0 : 1.15));
      const bonusTxt = isFront ? 'Thủ +15%' : 'Công +15%';
      const box = document.createElement('div');
      box.className = 'form-unit';
      box.innerHTML = `
        <img src="${u.chibi}" alt="${u.name}" />
        <div class="form-unit-info">
          <h4>${u.name}</h4>
          <p>Máu ${u.hp} · Công ${effAtk} (${bonusTxt})</p>
        </div>
      `;
      slotDiv.appendChild(box);
    } else {
      const empty = document.createElement('div');
      empty.className = 'form-empty-txt';
      empty.textContent = selectedUnitKey ? 'Chạm để chuyển vào ô này' : 'Ô trống';
      slotDiv.appendChild(empty);
    }

    slotDiv.addEventListener('click', () => {
      if (!selectedUnitKey) {
        if (unitKey) {
          selectedUnitKey = unitKey;
          renderFormationGrid(containerEl);
        }
        return;
      }
      // Move or swap selectedUnitKey into s.idx
      const otherKey = selectedUnitKey === 'hero' ? 'kv' : 'hero';
      const oldIdx = save.formation[selectedUnitKey];
      if (save.formation[otherKey] === s.idx) {
        save.formation[otherKey] = oldIdx;
      }
      save.formation[selectedUnitKey] = s.idx;
      selectedUnitKey = null;
      writeSave(save);
      renderFormationGrid(containerEl);
    });

    containerEl.appendChild(slotDiv);
  }
}

// === OVERWORLD ===
const overworld = new OverworldEngine(el('world-canvas'), audio, {
  getEpisode: currentEpisode,
  onZoneChange: (z) => { hudZone.textContent = z; },
  onCutsceneChange: (active) => {
    appRoot.classList.toggle('cutscene-mode', active);
    if (active) interactCta.classList.remove('show');
  },
  onTriggerEpisode: () => triggerEpisodeNow(),
  onNearChange: (target) => {
    nearTarget = target;
    const ep = currentEpisode();
    if (target && !activeDialogue && battleOverlay.hidden && prepOverlay.hidden && drawerBackdrop.hidden && !overworld.director.isCutsceneActive()) {
      interactCta.classList.add('show');
      if (target.kind === 'prop') {
        interactCta.classList.remove('battle');
        interactCta.textContent = `Kiểm tra: ${target.item.name}`;
      } else {
        const npc = target.item;
        const isTarget = ep && npc.id === ep.targetNpc && !overworld.director.triggerZone;
        const isBattle = isTarget && (ep.kind === 'battle' || ep.kind === 'boss');
        interactCta.classList.toggle('battle', isBattle);
        interactCta.textContent = isBattle
          ? `Khiêu chiến: ${npc.name}`
          : isTarget
            ? `Hồi ${ep.episode}: Gặp ${npc.name}`
            : `Trò chuyện: ${npc.name}`;
      }
    } else {
      interactCta.classList.remove('show');
    }
  },
  onInteractNpc: (npc) => {
    const ep = currentEpisode();
    const tz = overworld.director.triggerZone;
    if (tz && !tz.fired && tz.autoTargetNpc === npc.id) {
      tz.fired = true;
      overworld.director.startCutscene(tz.cutscene, overworld.player, audio, () => triggerEpisodeNow());
      return;
    }
    if (ep && npc.id === ep.targetNpc) {
      startEpisode(ep);
    } else {
      showBubble(npc.name, npc.ambient || '...');
    }
  },
  onInteractProp: (prop) => {
    const tz = overworld.director.triggerZone;
    if (prop.target && tz && !tz.fired) {
      tz.fired = true;
      overworld.director.startCutscene(tz.cutscene, overworld.player, audio, () => triggerEpisodeNow());
      return;
    }
    showBubble(prop.name, prop.hint || 'Không có gì bất thường.');
  },
});

// === BATTLE & PRE-BATTLE STAGING ===
const battle = new BattleEngine(el('battle-canvas'), overworld.mapImg, audio, {
  logEl: el('battle-log'),
  roundEl: el('battle-round'),
  btnHero: el('skill-hero'),
  btnKv: el('skill-kv'),
  heroSub: el('skill-hero-sub'),
  kvSub: el('skill-kv-sub'),
  resultEl: el('battle-result'),
  resultMsg: el('battle-result-msg'),
});

let activeBattleEp = null;

function openBattlePrep(ep) {
  pendingPrepEp = ep;
  selectedUnitKey = null;
  overworld.paused = true;
  prepTitle.textContent = ep.battlePack.title;
  renderFormationGrid(prepGrid);
  prepEnemies.replaceChildren();
  for (const e of ep.battlePack.enemies) {
    const row = document.createElement('div');
    row.className = 'enemy-pill';
    row.innerHTML = `
      <img src="${chibiForBattleSprite(e.sprite)}" alt="${e.name}" />
      <div>
        <h4>${e.name}</h4>
        <p>Sinh lực: ${e.hp} · Công kích: ${e.atk}</p>
      </div>
    `;
    prepEnemies.appendChild(row);
  }
  prepOverlay.hidden = false;
}

function closeBattlePrep() {
  prepOverlay.hidden = true;
  pendingPrepEp = null;
  selectedUnitKey = null;
  overworld.paused = false;
}

function openBattle(ep) {
  prepOverlay.hidden = true;
  activeBattleEp = ep;
  overworld.paused = true;
  battleTitle.textContent = ep.battlePack.title;
  battleOverlay.hidden = false;
  battle.start(ep.battlePack, save.level, save.formation, ep.id, () => {});
}

function closeBattle(advanceStory) {
  const ep = activeBattleEp;
  const won = Boolean(battle.state?.won);
  battle.stop();
  battleOverlay.hidden = true;
  activeBattleEp = null;
  if (advanceStory && won && ep) {
    overworld.paused = false;
    overworld.playPostBattle(ep.id, () => {
      if (ep.aftermath && ep.aftermath.length) {
        openDialogue(ep.aftermath, () => completeEpisode(ep), 'Hoàn thành hồi');
      } else {
        completeEpisode(ep);
      }
    });
    return;
  }
  overworld.paused = false;
}

// === FLOATING IN-WORLD DIALOGUE WITH LIVE SPEAKER CHOREOGRAPHY ===
function openDialogue(lines, onFinish, finishLabel = 'Hoàn tất', isBattle = false) {
  overworld.paused = true;
  activeDialogue = { lines, idx: 0, onFinish, finishLabel, isBattle };
  dlgOverlay.hidden = false;
  renderDialogue();
}

function renderDialogue() {
  if (!activeDialogue) return;
  const { lines, idx, finishLabel, isBattle } = activeDialogue;
  const [spk, txt] = lines[idx] || ['Người kể', ''];
  dlgPortrait.src = portraitForSpeaker(spk);
  dlgSpeaker.textContent = spk;
  dlgCounter.textContent = `${idx + 1} / ${lines.length}`;
  dlgText.textContent = txt;
  dlgPrev.disabled = idx === 0;
  const isLast = idx >= lines.length - 1;
  dlgNext.textContent = isLast ? finishLabel : 'Tiếp theo';
  dlgNext.className = 'dlg-btn ' + (isLast && isBattle ? 'danger' : 'primary');
  overworld.focusSpeaker(spk);
}

function finishDialogue() {
  if (!activeDialogue) return;
  const cb = activeDialogue.onFinish;
  activeDialogue = null;
  dlgOverlay.hidden = true;
  overworld.clearSpeaker();
  overworld.paused = false;
  cb?.();
}

function startEpisode(ep) {
  if (ep.battlePack) {
    openDialogue(ep.lines, () => openBattlePrep(ep), 'Bố trận chiến đấu!', true);
  } else {
    openDialogue(ep.lines, () => completeEpisode(ep), 'Hoàn thành hồi', false);
  }
}

dlgPrev.addEventListener('click', () => {
  if (!activeDialogue || activeDialogue.idx <= 0) return;
  activeDialogue.idx--;
  renderDialogue();
});
dlgNext.addEventListener('click', () => {
  if (!activeDialogue) return;
  if (activeDialogue.idx < activeDialogue.lines.length - 1) {
    activeDialogue.idx++;
    renderDialogue();
  } else {
    finishDialogue();
  }
});
dlgSkip.addEventListener('click', finishDialogue);

// === PREP & BATTLE CONTROLS ===
el('btn-prep-cancel').addEventListener('click', closeBattlePrep);
el('btn-prep-start').addEventListener('click', () => {
  if (pendingPrepEp) openBattle(pendingPrepEp);
});

el('skill-hero').addEventListener('click', () => battle.castUltimate('hero'));
el('skill-kv').addEventListener('click', () => battle.castUltimate('kv'));
el('btn-battle-speed').addEventListener('click', (e) => {
  e.target.textContent = `${battle.toggleSpeed()}x`;
});
el('btn-battle-flee').addEventListener('click', () => closeBattle(false));
el('btn-battle-formation').addEventListener('click', () => {
  const ep = activeBattleEp;
  battle.stop();
  battleOverlay.hidden = true;
  activeBattleEp = null;
  if (ep) openBattlePrep(ep);
});
el('btn-battle-retry').addEventListener('click', () => {
  if (activeBattleEp) openBattle(activeBattleEp);
});
el('btn-battle-continue').addEventListener('click', () => closeBattle(true));

// === TOP HUD & INTERACT CONTROLS ===
el('btn-zoom').addEventListener('click', (e) => {
  const mode = overworld.toggleZoom();
  e.target.textContent = mode === 'near' ? 'Gần' : 'Xa';
});
el('quest-tracker').addEventListener('click', () => {
  const ep = currentEpisode();
  if (ep) overworld.walkToObjective(ep);
  else openDrawer('quests');
});
interactCta.addEventListener('click', () => {
  if (!nearTarget) return;
  if (nearTarget.kind === 'prop') overworld.cb.onInteractProp?.(nearTarget.item);
  else overworld.cb.onInteractNpc?.(nearTarget.item);
});

// === 5-BUTTON DOCK & IN-GAME DRAWERS ===
function setActiveDock(tab) {
  document.querySelectorAll('.dock-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.tab === tab);
  });
}

function closeDrawer() {
  drawerBackdrop.hidden = true;
  selectedUnitKey = null;
  overworld.paused = false;
  setActiveDock('map');
}

function openDrawer(tab) {
  if (tab === 'map') { closeDrawer(); return; }
  setActiveDock(tab);
  overworld.paused = true;
  drawerBackdrop.hidden = false;
  drawerBody.replaceChildren();

  if (tab === 'party') {
    drawerTitle.textContent = 'Đội Hình & Bố Trận';
    const tip = document.createElement('p');
    tip.className = 'prep-tip';
    tip.innerHTML = 'Chạm nhân vật rồi chạm ô trống để đổi vị trí xuất trận. <strong>Tiền Phong</strong> chịu đòn (-15% sát thương nhận); <strong>Hậu Vệ</strong> tăng +15% Công.';
    const grid = document.createElement('div');
    grid.className = 'formation-grid';
    selectedUnitKey = null;
    renderFormationGrid(grid);
    drawerBody.append(tip, grid);
  } else if (tab === 'quests') {
    drawerTitle.textContent = 'Nhật Ký Chương 1 (Chạm để chơi thử từng hồi)';
    for (let i = 0; i < CHAPTER_1_EPISODES.length; i++) {
      const ep = CHAPTER_1_EPISODES[i];
      const done = i < save.epIndex;
      const now = i === save.epIndex;
      const isCine = CINEMATIC_EP_IDS.has(ep.id);
      const row = document.createElement('div');
      row.className = 'card-row';
      row.innerHTML = `
        <div>
          <h3>Hồi ${ep.episode} · ${ep.title}</h3>
          <p>${ep.objective || ep.location}</p>
        </div>
      `;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `jump-btn${isCine ? ' cinematic' : ''}`;
      btn.textContent = now ? 'Đang mở' : isCine ? 'Diễn cảnh' : (done ? 'Chơi lại' : 'Thử ngay');
      btn.addEventListener('click', () => {
        closeDrawer();
        jumpToEpisode(i);
      });
      row.appendChild(btn);
      drawerBody.appendChild(row);
    }
  } else if (tab === 'bag') {
    drawerTitle.textContent = 'Hành Trang';
    drawerBody.innerHTML = `
      <div class="card-row">
        <div>
          <h3>Bạc lưu hành: ${save.silver} Bạc</h3>
          <p>Dùng mua thảo dược, rèn vũ khí và chiêu mộ đồng hành ở các bản cập nhật tiếp theo.</p>
        </div>
      </div>
      <div class="card-row">
        <div>
          <h3>Chiếc bật lửa Zippo kỷ vật</h3>
          <p>Cạn xăng sau cú rơi xuống Tây Bắc, mang vết móp do đỡ đòn cho Bé Na.</p>
        </div>
        <span class="badge-now">Kỷ vật</span>
      </div>
    `;
  } else if (tab === 'save') {
    drawerTitle.textContent = 'Hệ Thống & Bản Lưu';
    const info = document.createElement('div');
    info.className = 'card-row';
    info.innerHTML = `<div><h3>DAIVIETGAME · v${APP_VERSION}</h3><p>Đủ 16 nhân vật chibi vẽ tay Chương 1, phân cảnh bố trận tiền/hậu vệ, hoạt ảnh bám sát cốt truyện và chế độ im lặng hoàn toàn.</p></div>`;
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'dlg-btn danger';
    resetBtn.textContent = 'Chơi lại từ Hồi 1';
    resetBtn.addEventListener('click', () => {
      save.epIndex = 0; save.level = 1; save.xp = 0; save.silver = 30;
      writeSave(save);
      closeDrawer();
      overworld.syncEpisode(currentEpisode(), { reposition: true, snapCamera: true });
      syncHud();
    });
    drawerBody.append(info, resetBtn);
  }
}

document.querySelectorAll('.dock-btn').forEach((btn) => {
  btn.addEventListener('click', () => openDrawer(btn.dataset.tab));
});
el('btn-open-hero').addEventListener('click', () => openDrawer('party'));
el('drawer-close').addEventListener('click', closeDrawer);
drawerBackdrop.addEventListener('click', (e) => {
  if (e.target === drawerBackdrop) closeDrawer();
});

// === SERVICE WORKER WITH AUTO-RELOAD ===
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  let swReloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (swReloaded) return;
    swReloaded = true;
    location.reload();
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`./sw.js?v=${APP_VERSION}`).catch(() => {});
  });
}

// === INIT SCENE & MAIN LOOP ===
overworld.syncEpisode(currentEpisode(), { reposition: save.epIndex === 0, snapCamera: true });
syncHud();

let lastT = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  if (!battleOverlay.hidden) {
    battle.update(dt);
    battle.render(now);
  } else {
    overworld.update(dt);
    overworld.render(now);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
