import { CHAPTER_1_EPISODES } from './data/ch1Data.js';
import { AudioEngine } from './engine/AudioEngine.js';
import { OverworldEngine } from './engine/OverworldEngine.js';
import { BattleEngine, HOME_COLS, GRID_ROWS } from './engine/BattleEngine.js';

const APP_VERSION = '0.4.0';
const SAVE_KEY = 'daivietgame_save_v1';
const CINEMATIC_EP_IDS = new Set(['D01H01', 'D01H04', 'D01H06', 'D01H10', 'D01H14', 'D01H17', 'D01H19']);

/**
 * 100% Canonical Painted Portraits from wuxia-autobattler (zero chibi used as portrait)
 */
function portraitForSpeaker(speaker) {
  const s = String(speaker || '').toLowerCase();
  if (s.includes('trần phong')) return './assets/images/portraits/tran_phong.webp';
  if (s.includes('kha vân')) return './assets/images/portraits/kha_van.webp';
  if (s.includes('quán chủ')) return './assets/images/portraits/quan_chu.webp';
  if (s.includes('bé na')) return './assets/images/portraits/be_na.webp';
  if (s.includes('huyền cơ')) return './assets/images/portraits/huyen_co_tu.webp';
  if (s.includes('hà lập')) return './assets/images/portraits/ha_lap.webp';
  if (s.includes('thợ bảy')) return './assets/images/portraits/tho_bay.webp';
  if (s.includes('bàu rách')) return './assets/images/portraits/bau_rach.webp';
  if (s.includes('vũ bình')) return './assets/images/portraits/vu_binh.webp';
  if (s.includes('chú tễu')) return './assets/images/portraits/chu_teu.webp';
  if (s.includes('bà tư')) return './assets/images/portraits/ba_tu.webp';
  if (s.includes('đạo tĩnh')) return './assets/images/portraits/dao_tinh.webp';
  if (s.includes('sơn quân')) return './assets/images/portraits/son_quan.webp';
  if (s.includes('hắc ảnh') || s.includes('sát thủ')) return './assets/images/portraits/hac_anh.webp';
  if (s.includes('sơn tặc') || s.includes('thảo khấu')) return './assets/images/portraits/son_tac.webp';
  if (s.includes('vạn lợi') || s.includes('hộ vệ')) return './assets/images/portraits/van_loi.webp';
  if (s.includes('ngũ viện') || s.includes('đệ tử')) return './assets/images/portraits/ngu_vien.webp';
  return './assets/images/portraits/narrator.webp';
}

function portraitForEnemySprite(sprite) {
  if (sprite === 'van_loi') return './assets/images/portraits/van_loi.webp';
  if (sprite === 'son_tac') return './assets/images/portraits/son_tac.webp';
  if (sprite === 'hac_anh') return './assets/images/portraits/hac_anh.webp';
  if (sprite === 'ngu_vien') return './assets/images/portraits/ngu_vien.webp';
  if (sprite === 'ha_lap') return './assets/images/portraits/ha_lap.webp';
  return './assets/images/portraits/van_loi.webp';
}

function normalizeFormation(raw) {
  const validCell = (c) => c && Number.isInteger(c.x) && Number.isInteger(c.y) && c.x >= 0 && c.x < HOME_COLS && c.y >= 0 && c.y < GRID_ROWS;
  if (raw && validCell(raw.hero) && validCell(raw.kv) && !(raw.hero.x === raw.kv.x && raw.hero.y === raw.kv.y)) {
    return { hero: { ...raw.hero }, kv: { ...raw.kv } };
  }
  return { hero: { x: 3, y: 1 }, kv: { x: 1, y: 2 } };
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
        formation: normalizeFormation(parsed.formation),
      };
    }
  } catch {}
  return { epIndex: 0, level: 1, xp: 0, silver: 30, formation: { hero: { x: 3, y: 1 }, kv: { x: 1, y: 2 } } };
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
let selectedUnitKey = 'hero';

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

// === 4x4 TACTICAL FORMATION BOARD (Exact wuxia-autobattler FormationUI mechanic) ===
function renderFormationBoard(containerEl) {
  containerEl.replaceChildren();
  const roster = {
    hero: { key: 'hero', name: 'Trần Phong', portrait: './assets/images/portraits/tran_phong.webp', role: 'Hỏa · Cận chiến (1 ô)' },
    kv: { key: 'kv', name: 'Kha Vân', portrait: './assets/images/portraits/kha_van.webp', role: 'Kim · Kiếm khí (2 ô)' },
  };

  // Unit selector bar
  const bar = document.createElement('div');
  bar.className = 'unit-selector-bar';
  for (const key of ['hero', 'kv']) {
    const u = roster[key];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `unit-sel-btn${selectedUnitKey === key ? ' active' : ''}`;
    btn.innerHTML = `<img src="${u.portrait}" alt="${u.name}" /><div><strong>${u.name}</strong><span>${u.role}</span></div>`;
    btn.addEventListener('click', () => {
      selectedUnitKey = key;
      renderFormationBoard(containerEl);
    });
    bar.appendChild(btn);
  }
  containerEl.appendChild(bar);

  // 4x4 grid (x=0..3 left-to-right, y=0..3 top-to-bottom; right columns x=2,3 are frontline)
  const board = document.createElement('div');
  board.className = 'board-4x4';
  for (let y = 0; y < GRID_ROWS; y++) {
    for (let x = 0; x < HOME_COLS; x++) {
      const occ = save.formation.hero.x === x && save.formation.hero.y === y
        ? 'hero'
        : save.formation.kv.x === x && save.formation.kv.y === y
          ? 'kv'
          : null;
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = `board-cell${x >= 2 ? ' front-col' : ''}${occ ? ' occupied' : ''}${occ && occ === selectedUnitKey ? ' selected' : ''}`;
      if (occ) {
        const u = roster[occ];
        cell.innerHTML = `<img src="${u.portrait}" alt="${u.name}" /><span class="cell-name">${u.name}</span>`;
      } else {
        cell.textContent = x >= 2 ? 'Tiền' : 'Hậu';
      }
      cell.addEventListener('click', () => {
        if (occ && occ === selectedUnitKey) return;
        const other = selectedUnitKey === 'hero' ? 'kv' : 'hero';
        if (occ === other) {
          save.formation[other] = { ...save.formation[selectedUnitKey] };
        }
        save.formation[selectedUnitKey] = { x, y };
        writeSave(save);
        renderFormationBoard(containerEl);
      });
      board.appendChild(cell);
    }
  }
  containerEl.appendChild(board);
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
    if (ep && npc.id === ep.targetNpc) startEpisode(ep);
    else showBubble(npc.name, npc.ambient || '...');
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
  selectedUnitKey = 'hero';
  overworld.paused = true;
  prepTitle.textContent = ep.battlePack.title;
  renderFormationBoard(prepGrid);
  prepEnemies.replaceChildren();
  for (const e of ep.battlePack.enemies) {
    const row = document.createElement('div');
    row.className = 'enemy-pill';
    row.innerHTML = `
      <img src="${portraitForEnemySprite(e.sprite)}" alt="${e.name}" />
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

// === FLOATING IN-WORLD DIALOGUE ===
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
    openDialogue(ep.lines, () => openBattlePrep(ep), 'Bố trận 4×4!', true);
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
el('btn-battle-auto').addEventListener('click', (e) => {
  const on = battle.toggleAutoUltimate();
  e.target.textContent = on ? 'Tự chiêu: Bật' : 'Tự chiêu: Tắt';
});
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
    drawerTitle.textContent = 'Đội Hình & Bàn Cờ 4×4';
    const tip = document.createElement('p');
    tip.className = 'prep-tip';
    tip.innerHTML = 'Xếp trận giống <strong>wuxia-autobattler</strong>: chọn võ hiệp rồi chạm ô trên bàn cờ 4×4 (tiền tuyến bên phải).';
    const wrap = document.createElement('div');
    wrap.className = 'formation-4x4-wrap';
    selectedUnitKey = 'hero';
    renderFormationBoard(wrap);
    drawerBody.append(tip, wrap);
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
    info.innerHTML = `<div><h3>DAIVIETGAME · v${APP_VERSION}</h3><p>Chiến trận bàn cờ 8×4 chuẩn wuxia-autobattler (BFS di chuyển ô, Ngũ Hành, Tự/Thủ công Tuyệt kỹ, Khóa mục tiêu) + 16 Chibi bản đồ + 18 Chân dung gốc + Im lặng hoàn toàn.</p></div>`;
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
