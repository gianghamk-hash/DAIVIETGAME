import { ALL_EPISODES, CHAPTER_INDEX } from './data/storyAdapter.js';
import { COMPANIONS } from './data/CompanionsData.js';
import { AudioEngine } from './engine/AudioEngine.js';
import { OverworldEngine } from './engine/OverworldEngine.js';
import { BattleEngine, HOME_COLS, GRID_ROWS } from './engine/BattleEngine.js';

const APP_VERSION = '2.2.0';
const SAVE_KEY = 'daivietgame_save_v1';
const CINEMATIC_EP_IDS = new Set(['D01H01', 'D01H04', 'D01H06', 'D01H10', 'D01H12', 'D01H14', 'D01H17', 'D01H19']);

const PORTAL_REGIONS = [
  { id: 'story', name: 'Quay về Hồi đang chơi', sub: 'Tự động đưa về đúng vùng cốt truyện hiện tại' },
  { id: 'inn', name: 'Vùng 1 · Quán Rồng Lửa & Tây Bắc', sub: 'Chương 1 — Điểm khởi đầu xuyên không' },
  { id: 'region2', name: 'Vùng 2 · Ngũ Đại Võ Viện & Thất Sơn', sub: 'Chương 2–5 — Đình luyện võ, thác nước, rừng trúc' },
  { id: 'region3', name: 'Vùng 3 · Kinh Thành Thăng Long', sub: 'Chương 6–9 — Phố chợ, tiệm thuốc, bến Chương Dương' },
  { id: 'region4', name: 'Vùng 4 · Sông Hồng & Đèo Hải Vân', sub: 'Chương 10–14 — Mật khố Vạn Lợi, đường đèo sương mù' },
  { id: 'region5', name: 'Vùng 5 · Biên Ải & Thiết Giáp Quân', sub: 'Chương 15–19 — Thành lũy, lò rèn, lửa trại' },
  { id: 'region6', name: 'Vùng 6 · Hẻm Núi Đỏ Chi Lăng', sub: 'Chương 20–22 — Chiến trường cổ, sương Huyết Vụ' },
  { id: 'region7', name: 'Vùng 7 · Đỉnh Tây Bắc Trăng Máu', sub: 'Chương 23–28 — Đêm Huyết Nguyệt & Đại Việt Thanh Bình' },
];

const CHIBI_POOL_BY_SECT = {
  ThieuLam: 'son_quan',
  VoDang: 'dao_tinh',
  CaiBang: 'bach_son',
  NgaMi: 'lien_su',
  DuongMon: 'van_khach',
};

function chibiForCompanion(comp) {
  if (!comp) return 'kha_van';
  const n = String(comp.name || '').toLowerCase();
  if (n.includes('kha vân')) return 'kha_van';
  if (n.includes('bé na')) return 'be_na';
  if (n.includes('vũ bình')) return 'vu_binh';
  if (n.includes('huyền cơ')) return 'huyen_co_tu';
  if (n.includes('thợ bảy')) return 'tho_bay';
  if (n.includes('bàu rách')) return 'bau_rach';
  if (n.includes('chú tễu')) return 'chu_teu';
  if (n.includes('bà tư')) return 'ba_tu';
  if (n.includes('đạo tĩnh')) return 'dao_tinh';
  if (n.includes('sơn quân')) return 'son_quan';
  if (n.includes('bạch sơn')) return 'bach_son';
  if (n.includes('liên sư')) return 'lien_su';
  if (n.includes('vân khách')) return 'van_khach';
  return CHIBI_POOL_BY_SECT[comp.sect] || 'kha_van';
}

/**
 * 100% Canonical Painted Portraits (fallback gracefully to existing portraits)
 */
function portraitForSpeaker(speaker) {
  const s = String(speaker || '').toLowerCase();
  if (s.includes('trần phong')) return './assets/images/portraits/tran_phong.webp';
  if (s.includes('kha vân')) return './assets/images/portraits/kha_van.webp';
  if (s.includes('quán chủ')) return './assets/images/portraits/quan_chu.webp';
  if (s.includes('bé na')) return './assets/images/portraits/be_na.webp';
  if (s.includes('huyền cơ')) return './assets/images/portraits/huyen_co_tu.webp';
  if (s.includes('hà lập') || s.includes('trịnh nghiêm') || s.includes('cao lệ')) return './assets/images/portraits/ha_lap.webp';
  if (s.includes('thợ bảy')) return './assets/images/portraits/tho_bay.webp';
  if (s.includes('bàu rách') || s.includes('bạch sơn')) return './assets/images/portraits/bau_rach.webp';
  if (s.includes('vũ bình') || s.includes('vân khách')) return './assets/images/portraits/vu_binh.webp';
  if (s.includes('chú tễu')) return './assets/images/portraits/chu_teu.webp';
  if (s.includes('bà tư') || s.includes('liên sư')) return './assets/images/portraits/ba_tu.webp';
  if (s.includes('đạo tĩnh')) return './assets/images/portraits/dao_tinh.webp';
  if (s.includes('sơn quân')) return './assets/images/portraits/son_quan.webp';
  if (s.includes('hắc ảnh') || s.includes('huyết sát') || s.includes('sát thủ')) return './assets/images/portraits/hac_anh.webp';
  if (s.includes('sơn tặc') || s.includes('thảo khấu')) return './assets/images/portraits/son_tac.webp';
  if (s.includes('vạn lợi') || s.includes('hộ vệ') || s.includes('thiết kỵ') || s.includes('thiết giáp')) return './assets/images/portraits/van_loi.webp';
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
  const hero = validCell(raw?.hero) ? { x: raw.hero.x, y: raw.hero.y } : { x: 3, y: 1 };
  let kv = validCell(raw?.kv) ? { x: raw.kv.x, y: raw.kv.y } : { x: 1, y: 2 };
  if (kv.x === hero.x && kv.y === hero.y) kv = { x: hero.x === 1 ? 0 : 1, y: hero.y };
  return { hero, kv };
}

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        epIndex: Math.max(0, Math.min(ALL_EPISODES.length, parsed.epIndex || 0)),
        level: Math.max(1, parsed.level || 1),
        xp: parsed.xp || 0,
        silver: parsed.silver ?? 30,
        forgeLv: Math.max(0, parsed.forgeLv || 0),
        recruited: Array.isArray(parsed.recruited) && parsed.recruited.length ? parsed.recruited : ['kha_van'],
        activeFollowers: Array.isArray(parsed.activeFollowers) ? parsed.activeFollowers.slice(0, 3) : ['kha_van'],
        formation: normalizeFormation(parsed.formation),
      };
    }
  } catch {}
  return {
    epIndex: 0,
    level: 1,
    xp: 0,
    silver: 30,
    forgeLv: 0,
    recruited: ['kha_van'],
    activeFollowers: ['kha_van'],
    formation: { hero: { x: 3, y: 1 }, kv: { x: 1, y: 2 } },
  };
}

function writeSave(save) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch {}
}

const save = loadSave();
const audio = new AudioEngine(); // 100% Silent mode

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
let selectedJournalChapter = 1;

function currentEpisode() {
  return ALL_EPISODES[save.epIndex] || null;
}

function effectiveCombatLevel() {
  return save.level + Math.floor(save.forgeLv * 1.5);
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

function syncFollowers() {
  if (!overworld) return;
  const list = (save.activeFollowers || []).slice(0, 3).map((id) => {
    if (id === 'kha_van') return { id: 'kha_van', name: 'Kha Vân', sprite: 'kha_van' };
    const comp = COMPANIONS.find((c) => c.id === id);
    return {
      id,
      name: comp?.name || 'Đồng hành',
      sprite: chibiForCompanion(comp),
    };
  });
  overworld.setFollowers(list);
}

function syncHud() {
  hudLv.textContent = `Cấp ${save.level}${save.forgeLv > 0 ? ` (+${save.forgeLv})` : ''}`;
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
    qtBadge.textContent = `CHƯƠNG ${ep.chapter} · HỒI ${ep.episode} (${kindTxt})`;
    qtTitle.textContent = ep.title;
    qtHint.textContent = overworld ? overworld.getTrackerHint() : 'Chạm để tự dẫn đường tới mục tiêu';
    selectedJournalChapter = ep.chapter;
  } else {
    qtBadge.textContent = `HOÀN THÀNH ${ALL_EPISODES.length}/${ALL_EPISODES.length} HỒI`;
    qtTitle.textContent = 'Đại Việt Thanh Bình';
    qtHint.textContent = 'Tự do dạo 7 vùng bản đồ hoặc mở Nhật Ký chơi lại từng hồi';
  }
  const mapDockBtn = document.querySelector('.dock-btn[data-tab="map"]');
  if (mapDockBtn && overworld) {
    const onWorld = overworld.getActiveScene()?.id === 'world';
    mapDockBtn.textContent = onWorld ? 'Vào Vùng' : 'Thế Giới';
  }
}

function grantRewards(silver, xp, label) {
  save.silver += silver;
  save.xp += xp;
  while (save.xp >= save.level * 120) {
    save.xp -= save.level * 120;
    save.level += 1;
    showToast(`Lên Cấp ${save.level}! Công lực tăng mạnh.`);
  }
  writeSave(save);
  syncHud();
  if (label) showToast(`${label}: +${silver} Bạc, +${xp} Kinh nghiệm`);
}

function completeEpisode(ep) {
  if (ep.isDungeon) {
    grantRewards(ep.silver, ep.xp, `Hoàn thành ${ep.title}`);
    return;
  }
  save.epIndex = Math.min(ALL_EPISODES.length, save.epIndex + 1);
  grantRewards(ep.silver, ep.xp, `Hoàn thành Ch.${ep.chapter} Hồi ${ep.episode}`);
  overworld.syncEpisode(currentEpisode(), { reposition: true });
  syncFollowers();
  syncHud();
}

function jumpToEpisode(index) {
  save.epIndex = Math.max(0, Math.min(ALL_EPISODES.length - 1, index));
  writeSave(save);
  const ep = currentEpisode();
  overworld.syncEpisode(ep, { reposition: true, snapCamera: true, forceBanner: true });
  syncFollowers();
  syncHud();
  showToast(`Ch.${ep.chapter} · Hồi ${ep.episode}: ${ep.title}`);
}

function triggerEpisodeNow() {
  const ep = currentEpisode();
  if (ep && !activeDialogue && battleOverlay.hidden && prepOverlay.hidden) {
    syncHud();
    startEpisode(ep);
  }
}

// === 4x4 TACTICAL FORMATION BOARD ===
function renderFormationBoard(containerEl) {
  containerEl.replaceChildren();
  const roster = {
    hero: { key: 'hero', name: 'Trần Phong', portrait: './assets/images/portraits/tran_phong.webp', role: `Hỏa · Cận chiến (Cấp ${effectiveCombatLevel()})` },
    kv: { key: 'kv', name: 'Kha Vân', portrait: './assets/images/portraits/kha_van.webp', role: 'Kim · Kiếm khí (2 ô)' },
  };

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
      cell.className = `board-cell${occ ? ' occupied' : ''}${x === 3 ? ' frontline' : ''}`;
      if (occ) {
        const u = roster[occ];
        cell.innerHTML = `<img src="${u.portrait}" alt="${u.name}" /><span>${occ === 'hero' ? 'Phong' : 'Kha Vân'}</span>`;
      } else {
        cell.innerHTML = `<span class="cell-coord">${x === 3 ? 'Tuyến đầu' : x === 0 ? 'Hậu quân' : `${x + 1}-${y + 1}`}</span>`;
      }
      cell.addEventListener('click', () => {
        const otherKey = selectedUnitKey === 'hero' ? 'kv' : 'hero';
        const curPos = { ...save.formation[selectedUnitKey] };
        if (save.formation[otherKey].x === x && save.formation[otherKey].y === y) {
          save.formation[otherKey] = curPos;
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

// === OVERWORLD ENGINE ===
const overworld = new OverworldEngine(el('world-canvas'), audio, {
  getEpisode: () => currentEpisode(),
  onZoneChange: (label) => {
    if (hudZone.textContent !== label) hudZone.textContent = label;
  },
  onCutsceneChange: (active) => {
    appRoot.classList.toggle('cutscene-mode', active);
  },
  onTriggerEpisode: () => triggerEpisodeNow(),
  onNearChange: (target) => {
    nearTarget = target;
    const ep = currentEpisode();
    if (target && !activeDialogue && battleOverlay.hidden && prepOverlay.hidden && drawerBackdrop.hidden && !overworld.director.isCutsceneActive()) {
      interactCta.classList.add('show');
      if (target.kind === 'facility') {
        interactCta.classList.remove('battle');
        interactCta.textContent = target.item.cta || `Mở: ${target.item.name}`;
      } else if (target.kind === 'prop') {
        interactCta.classList.remove('battle');
        interactCta.textContent = `Kiểm tra: ${target.item.name}`;
      } else {
        const npc = target.item;
        const targetId = overworld.director.targetNpc || ep?.targetNpc;
        const isTarget = ep && npc.id === targetId && !overworld.director.triggerZone;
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
  onInteractFacility: (fac) => {
    if (!fac) return;
    if (fac.action === 'portal') {
      overworld.openWorldMap();
      syncHud();
      showToast('Đã ra Đại Bản Đồ Thế Giới — chạm địa danh để đi tới vùng khác');
    } else if (fac.action.startsWith('enter:')) {
      const targetRegion = fac.action.slice(6);
      const ep = currentEpisode();
      const epChapter = Number(ep?.chapter) || 1;
      const epRegion = epChapter <= 1 ? 'inn' : (epChapter <= 5 ? 'region2' : epChapter <= 9 ? 'region3' : epChapter <= 14 ? 'region4' : epChapter <= 19 ? 'region5' : epChapter <= 22 ? 'region6' : 'region7');
      if (ep && targetRegion === epRegion) {
        overworld.syncEpisode(ep, { reposition: true, snapCamera: true, forceBanner: true });
      } else {
        overworld.teleportToScene(targetRegion);
      }
      syncFollowers();
      syncHud();
    } else if (fac.action === 'view:equipment') openDrawer('bag');
    else if (fac.action === 'view:tavern') openDrawer('tavern');
    else if (fac.action === 'view:dungeons') openDrawer('dungeons');
    else openDrawer('bag');
  },
  onInteractNpc: (npc) => {
    const ep = currentEpisode();
    const tz = overworld.director.triggerZone;
    if (tz && !tz.fired && tz.autoTargetNpc === npc.id) {
      tz.fired = true;
      overworld.director.startCutscene(tz.cutscene, overworld.player, audio, () => triggerEpisodeNow());
      return;
    }
    const targetId = overworld.director.targetNpc || ep?.targetNpc;
    if (ep && npc.id === targetId) startEpisode(ep);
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
const battle = new BattleEngine(el('battle-canvas'), overworld.maps.ch1, audio, {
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
        <p>Sinh lực: ${e.hp} · Công: ${e.atk} · Thủ: ${e.def ?? 30}</p>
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
  battle.start(ep.battlePack, effectiveCombatLevel(), save.formation, ep.id, () => {});
}

function closeBattle(advanceStory) {
  const ep = activeBattleEp;
  const won = Boolean(battle.state?.won);
  battle.stop();
  battleOverlay.hidden = true;
  activeBattleEp = null;
  if (advanceStory && won && ep) {
    overworld.paused = false;
    if (ep.isDungeon) {
      completeEpisode(ep);
      return;
    }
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
  if (nearTarget.kind === 'facility') overworld.cb.onInteractFacility?.(nearTarget.item);
  else if (nearTarget.kind === 'prop') overworld.cb.onInteractProp?.(nearTarget.item);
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
  if (tab === 'map') {
    if (!drawerBackdrop.hidden) {
      closeDrawer();
      return;
    }
    const curScene = overworld.getActiveScene()?.id;
    if (curScene === 'world') {
      overworld.syncEpisode(currentEpisode(), { reposition: true, snapCamera: true, forceBanner: true });
      syncFollowers();
      syncHud();
    } else {
      overworld.openWorldMap(curScene);
      syncHud();
    }
    return;
  }
  if (['party', 'quests', 'bag', 'save'].includes(tab)) setActiveDock(tab);
  overworld.paused = true;
  drawerBackdrop.hidden = false;
  drawerBody.replaceChildren();

  if (tab === 'party') {
    drawerTitle.textContent = 'Đội Hình 4×4 & Đồng Hành';
    const tip = document.createElement('p');
    tip.className = 'prep-tip';
    tip.innerHTML = 'Chạm võ hiệp rồi chạm ô bàn cờ 4×4 (tiền tuyến bên phải). Chọn tối đa 3 đồng hành đi theo Trần Phong trên bản đồ 2D.';
    const wrap = document.createElement('div');
    wrap.className = 'formation-4x4-wrap';
    selectedUnitKey = 'hero';
    renderFormationBoard(wrap);
    drawerBody.append(tip, wrap);

    const sub = document.createElement('div');
    sub.className = 'card-row';
    sub.style.marginTop = '10px';
    sub.innerHTML = `<div><h3>Đồng hành đã chiêu mộ (${save.recruited.length})</h3><p>Bấm chọn/bỏ để đi theo Trần Phong trên bản đồ.</p></div>`;
    const tavernBtn = document.createElement('button');
    tavernBtn.type = 'button';
    tavernBtn.className = 'jump-btn cinematic';
    tavernBtn.textContent = 'Quán Trà';
    tavernBtn.addEventListener('click', () => openDrawer('tavern'));
    sub.appendChild(tavernBtn);
    drawerBody.appendChild(sub);

    for (const cid of save.recruited) {
      const comp = cid === 'kha_van'
        ? { id: 'kha_van', name: 'Kha Vân', sect: 'NgaMi', role: 'Kiếm khách đồng hành' }
        : COMPANIONS.find((c) => c.id === cid);
      if (!comp) continue;
      const on = save.activeFollowers.includes(cid);
      const row = document.createElement('div');
      row.className = 'card-row';
      row.innerHTML = `<div><h3>${comp.name}</h3><p>${comp.sect || 'Giang Hồ'} · ${comp.role || 'Đồng hành'}</p></div>`;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `jump-btn${on ? ' cinematic' : ''}`;
      b.textContent = on ? 'Đang đi theo' : 'Cho đi theo';
      b.addEventListener('click', () => {
        if (on) save.activeFollowers = save.activeFollowers.filter((x) => x !== cid);
        else save.activeFollowers = [...save.activeFollowers, cid].slice(-3);
        writeSave(save);
        syncFollowers();
        openDrawer('party');
      });
      row.appendChild(b);
      drawerBody.appendChild(row);
    }
  } else if (tab === 'quests') {
    drawerTitle.textContent = `Nhật Ký 28 Chương (${ALL_EPISODES.length} Hồi)`;

    const chBar = document.createElement('div');
    chBar.className = 'card-row';
    chBar.innerHTML = '<div><h3>Chọn Chương</h3><p>Chuyển nhanh bản đồ & hồi truyện bất kỳ</p></div>';
    const sel = document.createElement('select');
    sel.style.cssText = 'background:#241c13;color:#f8efd8;border:1px solid #d4a853;border-radius:8px;padding:6px 8px;font-weight:700;max-width:170px;';
    for (const ch of CHAPTER_INDEX) {
      const opt = document.createElement('option');
      opt.value = String(ch.chapter);
      opt.textContent = `Ch.${ch.chapter}: ${ch.title}`;
      if (ch.chapter === selectedJournalChapter) opt.selected = true;
      sel.appendChild(opt);
    }
    sel.addEventListener('change', () => {
      selectedJournalChapter = Number(sel.value) || 1;
      openDrawer('quests');
    });
    chBar.appendChild(sel);
    drawerBody.appendChild(chBar);

    const chInfo = CHAPTER_INDEX.find((c) => c.chapter === selectedJournalChapter) || CHAPTER_INDEX[0];
    for (let i = chInfo.startIndex; i < chInfo.startIndex + chInfo.count; i++) {
      const ep = ALL_EPISODES[i];
      const done = i < save.epIndex;
      const now = i === save.epIndex;
      const isCine = CINEMATIC_EP_IDS.has(ep.id);
      const row = document.createElement('div');
      row.className = 'card-row';
      row.innerHTML = `
        <div>
          <h3>Ch.${ep.chapter} · Hồi ${ep.episode} · ${ep.title}</h3>
          <p>${ep.location} — ${ep.objective}</p>
        </div>
      `;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `jump-btn${isCine || now ? ' cinematic' : ''}`;
      btn.textContent = now ? 'Đang mở' : isCine ? 'Diễn cảnh' : (done ? 'Chơi lại' : 'Mở hồi');
      btn.addEventListener('click', () => {
        closeDrawer();
        jumpToEpisode(i);
      });
      row.appendChild(btn);
      drawerBody.appendChild(row);
    }
  } else if (tab === 'bag') {
    drawerTitle.textContent = 'Hành Trang & Lò Rèn';
    const forgeCost = 25 + save.forgeLv * 20;
    const forgeRow = document.createElement('div');
    forgeRow.className = 'card-row';
    forgeRow.innerHTML = `<div><h3>Lò Rèn Binh Khí (+${save.forgeLv})</h3><p>Công lực thực chiến: Cấp ${effectiveCombatLevel()} · Bạc hiện có: ${save.silver} Bạc</p></div>`;
    const forgeBtn = document.createElement('button');
    forgeBtn.type = 'button';
    forgeBtn.className = 'jump-btn cinematic';
    forgeBtn.textContent = `Rèn (${forgeCost} Bạc)`;
    forgeBtn.addEventListener('click', () => {
      if (save.silver < forgeCost) {
        showToast(`Cần ${forgeCost} Bạc để cường hóa (hiện có ${save.silver}).`);
        return;
      }
      save.silver -= forgeCost;
      save.forgeLv += 1;
      writeSave(save);
      syncHud();
      showToast(`Cường hóa thành công lên +${save.forgeLv}!`);
      openDrawer('bag');
    });
    forgeRow.appendChild(forgeBtn);
    drawerBody.appendChild(forgeRow);

    const quickRow = document.createElement('div');
    quickRow.className = 'card-row';
    quickRow.innerHTML = '<div><h3>Hoạt Động Giang Hồ</h3><p>Quán Trà chiêu mộ · Bí Cảnh cày Bạc · Dịch chuyển 7 Vùng</p></div>';
    const actWrap = document.createElement('div');
    actWrap.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;';
    for (const [label, target] of [['Quán Trà', 'tavern'], ['Bí Cảnh', 'dungeons'], ['7 Vùng', 'portal']]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'jump-btn';
      b.textContent = label;
      b.addEventListener('click', () => openDrawer(target));
      actWrap.appendChild(b);
    }
    quickRow.appendChild(actWrap);
    drawerBody.appendChild(quickRow);

    const zippo = document.createElement('div');
    zippo.className = 'card-row';
    zippo.innerHTML = '<div><h3>Chiếc bật lửa Zippo kỷ vật</h3><p>Cạn xăng sau cú rơi xuống Tây Bắc, mang vết móp do đỡ đòn cho Bé Na.</p></div><span class="badge-now">Kỷ vật</span>';
    drawerBody.appendChild(zippo);
  } else if (tab === 'tavern') {
    drawerTitle.textContent = 'Quán Trà · Chiêu Mộ 60 Đồng Hành';
    const cost = 35;
    const head = document.createElement('div');
    head.className = 'card-row';
    head.innerHTML = `<div><h3>Chiêu Mộ Võ Hiệp (${save.recruited.length}/${COMPANIONS.length + 1})</h3><p>Bạc hiện có: ${save.silver} Bạc · Mỗi lần chiêu mộ nhận 1 đồng hành mới đi cùng Trần Phong.</p></div>`;
    const drawBtn = document.createElement('button');
    drawBtn.type = 'button';
    drawBtn.className = 'jump-btn cinematic';
    drawBtn.textContent = `Chiêu mộ (${cost} Bạc)`;
    drawBtn.addEventListener('click', () => {
      if (save.silver < cost) {
        showToast(`Cần ${cost} Bạc để chiêu mộ (hiện có ${save.silver}).`);
        return;
      }
      const pool = COMPANIONS.filter((c) => !save.recruited.includes(c.id));
      if (!pool.length) {
        showToast('Bạn đã chiêu mộ đủ toàn bộ đồng hành!');
        return;
      }
      const pick = pool[Math.floor(Math.random() * pool.length)];
      save.silver -= cost;
      save.recruited.push(pick.id);
      if (save.activeFollowers.length < 3) save.activeFollowers.push(pick.id);
      writeSave(save);
      syncFollowers();
      syncHud();
      showToast(`Chiêu mộ thành công: ${pick.name} (${pick.sect})!`);
      openDrawer('tavern');
    });
    head.appendChild(drawBtn);
    drawerBody.appendChild(head);

    const restRow = document.createElement('div');
    restRow.className = 'card-row';
    restRow.innerHTML = '<div><h3>Uống trà nghỉ ngơi</h3><p>Nhận 15 Bạc thưởng hằng ngày từ Quán chủ Rồng Lửa.</p></div>';
    const restBtn = document.createElement('button');
    restBtn.type = 'button';
    restBtn.className = 'jump-btn';
    restBtn.textContent = 'Nghỉ ngơi';
    restBtn.addEventListener('click', () => {
      grantRewards(15, 20, 'Nghỉ ngơi Quán Trà');
      openDrawer('tavern');
    });
    restRow.appendChild(restBtn);
    drawerBody.appendChild(restRow);
  } else if (tab === 'dungeons') {
    drawerTitle.textContent = 'Bia Nhiệm Vụ · Bí Cảnh Lịch Luyện';
    const tiers = [
      { name: 'Rừng Trúc Thất Sơn (Sơ cấp)', lv: Math.max(1, save.level), silver: 28, xp: 45, sprite: 'son_tac' },
      { name: 'Mật Khố Vạn Lợi (Trung cấp)', lv: save.level + 2, silver: 55, xp: 85, sprite: 'van_loi' },
      { name: 'Tử Địa Chi Lăng (Cao cấp)', lv: save.level + 4, silver: 95, xp: 140, sprite: 'hac_anh' },
    ];
    for (const t of tiers) {
      const row = document.createElement('div');
      row.className = 'card-row';
      row.innerHTML = `<div><h3>${t.name}</h3><p>Thưởng: +${t.silver} Bạc · +${t.xp} Kinh nghiệm</p></div>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'jump-btn cinematic';
      btn.textContent = 'Khiêu chiến';
      btn.addEventListener('click', () => {
        closeDrawer();
        const hp = Math.round(115 + t.lv * 26);
        const atk = Math.round(18 + t.lv * 3.5);
        openBattlePrep({
          id: `DUNGEON_${t.lv}`,
          title: t.name,
          isDungeon: true,
          silver: t.silver,
          xp: t.xp,
          battlePack: {
            title: t.name,
            enemies: [
              { name: 'Thủ vệ Bí Cảnh', sprite: t.sprite, hp, atk, def: 24 + t.lv * 2, x: 2, y: 1 },
              { name: 'Võ sĩ yểm trợ', sprite: t.sprite, hp: Math.round(hp * 0.78), atk: Math.round(atk * 0.85), def: 20 + t.lv, x: 1, y: 2 },
            ],
          },
        });
      });
      row.appendChild(btn);
      drawerBody.appendChild(row);
    }
  } else if (tab === 'portal') {
    drawerTitle.textContent = 'Cổng Dịch Chuyển · 7 Vùng Giang Hồ';
    for (const r of PORTAL_REGIONS) {
      const row = document.createElement('div');
      row.className = 'card-row';
      row.innerHTML = `<div><h3>${r.name}</h3><p>${r.sub}</p></div>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `jump-btn${r.id === 'story' ? ' cinematic' : ''}`;
      btn.textContent = r.id === 'story' ? 'Về hồi chính' : 'Dịch chuyển';
      btn.addEventListener('click', () => {
        closeDrawer();
        if (r.id === 'story') {
          overworld.syncEpisode(currentEpisode(), { reposition: true, snapCamera: true, forceBanner: true });
        } else {
          overworld.teleportToScene(r.id);
        }
        syncHud();
      });
      row.appendChild(btn);
      drawerBody.appendChild(row);
    }
  } else if (tab === 'save') {
    drawerTitle.textContent = 'Hệ Thống & Bản Lưu';
    const info = document.createElement('div');
    info.className = 'card-row';
    info.innerHTML = `<div><h3>DAIVIETGAME · v${APP_VERSION}</h3><p>Giao diện toàn màn hình 2D Top-Down chuẩn v0.6.0 · 7 Vùng bản đồ (9 cảnh) · 28 Chibi (Trần Phong 3 trang phục, 5 Chưởng môn, 6 phe) · Trọn bộ ${ALL_EPISODES.length} Hồi (Chương 1–28) · Quán Trà 60 Đồng hành · Lò Rèn · Bí Cảnh.</p></div>`;

    const portalBtn = document.createElement('button');
    portalBtn.type = 'button';
    portalBtn.className = 'dlg-btn primary';
    portalBtn.style.marginBottom = '8px';
    portalBtn.textContent = 'Mở Cổng Dịch Chuyển 7 Vùng';
    portalBtn.addEventListener('click', () => openDrawer('portal'));

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'dlg-btn danger';
    resetBtn.textContent = 'Chơi lại từ Chương 1 · Hồi 1';
    resetBtn.addEventListener('click', () => {
      save.epIndex = 0; save.level = 1; save.xp = 0; save.silver = 30; save.forgeLv = 0;
      save.recruited = ['kha_van']; save.activeFollowers = ['kha_van'];
      writeSave(save);
      closeDrawer();
      overworld.syncEpisode(currentEpisode(), { reposition: true, snapCamera: true, forceBanner: true });
      syncFollowers();
      syncHud();
    });
    drawerBody.append(info, portalBtn, resetBtn);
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
    navigator.serviceWorker.register(`./sw.js?v=${APP_VERSION}`).then((reg) => {
      try { reg.update(); } catch {}
    }).catch(() => {});
  });
}

// === INIT SCENE & MAIN LOOP ===
overworld.syncEpisode(currentEpisode(), { reposition: true, snapCamera: true, forceBanner: true });
syncFollowers();
syncHud();

let lastT = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  if (!document.hidden) {
    if (!battleOverlay.hidden) {
      battle.update(dt);
      battle.render(now);
    } else {
      overworld.update(dt);
      overworld.render(now);
    }
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
