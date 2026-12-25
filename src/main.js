import { ALL_EPISODES, CHAPTER_INDEX } from './data/storyAdapter.js';
import { COMPANIONS } from './data/CompanionsData.js';
import {
  EQUIP_SLOTS, ALL_GEAR, GEAR_BY_ID, gearPrice,
  SECT_SCHOOLS, SKILL_BRANCHES, computeHeroProgression,
  getChoicesForEpisode, getReactionForChoice, karmaTitle,
} from './data/rpgSystems.js';
import { AudioEngine } from './engine/AudioEngine.js';
import { OverworldEngine } from './engine/OverworldEngine.js';
import { BattleEngine, HOME_COLS, GRID_ROWS } from './engine/BattleEngine.js';

const APP_VERSION = '2.3.0';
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
  const out = {};
  out.hero = validCell(raw?.hero) ? { x: raw.hero.x, y: raw.hero.y } : { x: 3, y: 1 };
  let kv = validCell(raw?.kv) ? { x: raw.kv.x, y: raw.kv.y } : { x: 1, y: 2 };
  if (kv.x === out.hero.x && kv.y === out.hero.y) kv = { x: out.hero.x === 1 ? 0 : 1, y: out.hero.y };
  out.kv = kv;
  if (raw && typeof raw === 'object') {
    for (const [k, v] of Object.entries(raw)) {
      if (k !== 'hero' && k !== 'kv' && validCell(v)) out[k] = { x: v.x, y: v.y };
    }
  }
  return out;
}

function defaultSave() {
  return {
    epIndex: 0,
    level: 1,
    xp: 0,
    silver: 60,
    forgeLv: 0,
    karma: 0,
    decisions: {},
    recruited: ['kha_van'],
    battleSquad: [], // up to 4 extra companion IDs (total up to 6 allies with Trần Phong + Kha Vân)
    activeFollowers: ['kha_van'],
    equipped: {
      weapon: 'thieulam_weapon',
      helmet: 'starter_helmet',
      armor: null,
      boots: 'starter_boots',
      accessory: null,
      relic: 'relic_zippo',
    },
    ownedGear: ['thieulam_weapon', 'starter_helmet', 'starter_boots', 'relic_zippo'],
    skills: { sect: 'CaiBang', atkLv: 0, hpLv: 0, critLv: 0, ultLv: 0 },
    formation: { hero: { x: 3, y: 1 }, kv: { x: 1, y: 2 } },
  };
}

function loadSave() {
  const def = defaultSave();
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        ...def,
        epIndex: Math.max(0, Math.min(ALL_EPISODES.length, p.epIndex || 0)),
        level: Math.max(1, p.level || 1),
        xp: p.xp || 0,
        silver: p.silver ?? 60,
        forgeLv: Math.max(0, p.forgeLv || 0),
        karma: Number(p.karma) || 0,
        decisions: p.decisions && typeof p.decisions === 'object' ? p.decisions : {},
        recruited: Array.isArray(p.recruited) && p.recruited.length ? p.recruited : ['kha_van'],
        battleSquad: Array.isArray(p.battleSquad) ? p.battleSquad.slice(0, 4) : [],
        activeFollowers: Array.isArray(p.activeFollowers) ? p.activeFollowers.slice(0, 3) : ['kha_van'],
        equipped: { ...def.equipped, ...(p.equipped || {}) },
        ownedGear: Array.isArray(p.ownedGear) && p.ownedGear.length ? p.ownedGear : def.ownedGear,
        skills: { ...def.skills, ...(p.skills || {}) },
        formation: normalizeFormation(p.formation),
      };
    }
  } catch {}
  return def;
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
const dlgChoices = el('dlg-choices');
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
let partySubTab = 'board'; // 'board' | 'skills' | 'roster'
let bagSlotFilter = 'weapon';

function currentEpisode() {
  return ALL_EPISODES[save.epIndex] || null;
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
  const prog = computeHeroProgression(save);
  hudLv.textContent = `Cấp ${save.level}${prog.availPoints > 0 ? ` · ${prog.availPoints}Đ` : ''}`;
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
    showToast(`Lên Cấp ${save.level}! Nhận +1 Điểm Tâm Pháp.`);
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

function buildActiveSquadDescriptors() {
  const prog = computeHeroProgression(save);
  const list = [
    { key: 'hero', name: 'Trần Phong', shortName: 'Phong', portrait: './assets/images/portraits/tran_phong.webp', role: `${prog.school.element} · ${prog.school.name.split('·')[0].trim()}` },
    { key: 'kv', name: 'Kha Vân', shortName: 'Kha Vân', portrait: './assets/images/portraits/kha_van.webp', role: 'Kim · Kiếm khí (2 ô)' },
  ];
  const fallbackCells = [{ x: 2, y: 0 }, { x: 2, y: 3 }, { x: 0, y: 1 }, { x: 0, y: 2 }];
  save.battleSquad.slice(0, 4).forEach((cid, idx) => {
    const comp = COMPANIONS.find((c) => c.id === cid);
    if (!comp) return;
    const key = `c_${cid}`;
    if (!save.formation[key]) {
      save.formation[key] = fallbackCells[idx] || { x: 0, y: idx % 4 };
    }
    const chibi = chibiForCompanion(comp);
    list.push({
      key,
      compId: cid,
      name: comp.name,
      shortName: comp.name.split(' ').slice(-1)[0],
      portrait: `./assets/images/chibi/${chibi}.webp`,
      chibi,
      sect: comp.sect,
      role: comp.role || 'Đồng hành',
      ultName: comp.ultimate?.name || 'Tuyệt Kỹ Đồng Hành',
    });
  });
  return list;
}

// === 4x4 TACTICAL FORMATION BOARD (UP TO 6 UNITS!) ===
function renderFormationBoard(containerEl) {
  containerEl.replaceChildren();
  const squad = buildActiveSquadDescriptors();
  if (!squad.some((u) => u.key === selectedUnitKey)) selectedUnitKey = 'hero';

  const bar = document.createElement('div');
  bar.className = 'unit-selector-bar';
  bar.style.flexWrap = 'wrap';
  for (const u of squad) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `unit-sel-btn${selectedUnitKey === u.key ? ' active' : ''}`;
    btn.style.minWidth = '46%';
    btn.innerHTML = `<img src="${u.portrait}" alt="${u.name}" /><div><strong>${u.name}</strong><span>${u.role}</span></div>`;
    btn.addEventListener('click', () => {
      selectedUnitKey = u.key;
      renderFormationBoard(containerEl);
    });
    bar.appendChild(btn);
  }
  containerEl.appendChild(bar);

  const board = document.createElement('div');
  board.className = 'board-4x4';
  for (let y = 0; y < GRID_ROWS; y++) {
    for (let x = 0; x < HOME_COLS; x++) {
      const occUnit = squad.find((u) => save.formation[u.key]?.x === x && save.formation[u.key]?.y === y) || null;
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = `board-cell${occUnit ? ' occupied' : ''}${x === 3 ? ' frontline' : ''}`;
      if (occUnit) {
        cell.innerHTML = `<img src="${occUnit.portrait}" alt="${occUnit.name}" /><span>${occUnit.shortName}</span>`;
      } else {
        cell.innerHTML = `<span class="cell-coord">${x === 3 ? 'Tuyến đầu' : x === 0 ? 'Hậu quân' : `${x + 1}-${y + 1}`}</span>`;
      }
      cell.addEventListener('click', () => {
        const curPos = save.formation[selectedUnitKey] ? { ...save.formation[selectedUnitKey] } : { x: 0, y: 0 };
        if (occUnit && occUnit.key !== selectedUnitKey) {
          save.formation[occUnit.key] = curPos;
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

// === BATTLE & PRE-BATTLE STAGING (UP TO 6 ALLIES!) ===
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

  const squad = buildActiveSquadDescriptors();
  const members = squad.slice(2).map((u) => ({
    id: u.compId,
    name: u.name,
    chibi: u.chibi,
    sect: u.sect,
    role: u.role,
    ultName: u.ultName,
    cell: save.formation[u.key],
  }));
  const prog = computeHeroProgression(save);
  battle.start(ep.battlePack, save.level, save.formation, ep.id, () => {}, { members, prog });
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
        openDialogue(ep.aftermath, () => completeEpisode(ep), 'Hoàn thành hồi', false, null);
      } else {
        completeEpisode(ep);
      }
    });
    return;
  }
  overworld.paused = false;
}

// === FLOATING IN-WORLD DIALOGUE WITH BRANCHING CHOICES & KARMA ===
function openDialogue(lines, onFinish, finishLabel = 'Hoàn tất', isBattle = false, epId = null) {
  overworld.paused = true;
  const choices = epId ? getChoicesForEpisode(epId) : null;
  activeDialogue = { lines, idx: 0, onFinish, finishLabel, isBattle, epId, choices, chosen: false };
  dlgOverlay.hidden = false;
  renderDialogue();
}

function renderDialogue() {
  if (!activeDialogue) return;
  const { lines, idx, finishLabel, isBattle, choices, chosen, epId } = activeDialogue;
  const [spk, txt] = lines[idx] || ['Người kể', ''];
  dlgPortrait.src = portraitForSpeaker(spk);
  dlgSpeaker.textContent = spk;
  dlgCounter.textContent = `${idx + 1} / ${lines.length}`;
  dlgText.textContent = txt;
  dlgPrev.disabled = idx === 0;
  const isLast = idx >= lines.length - 1;

  if (isLast && choices && choices.length && !chosen) {
    dlgChoices.hidden = false;
    dlgChoices.replaceChildren();
    dlgNext.hidden = true;
    for (const ch of choices) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      const tag = ch.branchLabel ? ch.branchLabel : (ch.karma ? `+${ch.karma} Đạo` : 'Lựa chọn');
      btn.innerHTML = `${ch.text} <span class="choice-tag">${tag}</span>`;
      btn.addEventListener('click', () => {
        activeDialogue.chosen = true;
        save.decisions[epId] = ch.id;
        save.karma = (save.karma || 0) + (Number(ch.karma) || 0);
        writeSave(save);
        const react = getReactionForChoice(epId, ch.id);
        if (react) {
          activeDialogue.lines = [...activeDialogue.lines, [react.speaker, react.text]];
          activeDialogue.idx = activeDialogue.lines.length - 1;
          dlgChoices.hidden = true;
          dlgNext.hidden = false;
          renderDialogue();
        } else {
          dlgChoices.hidden = true;
          dlgNext.hidden = false;
          finishDialogue();
        }
        showToast(ch.branchLabel ? `Đã chọn ${ch.branchLabel}!` : `Điểm Đạo Nghiệp: ${save.karma} (${karmaTitle(save.karma)})`);
      });
      dlgChoices.appendChild(btn);
    }
  } else {
    dlgChoices.hidden = true;
    dlgNext.hidden = false;
    dlgNext.textContent = isLast ? finishLabel : 'Tiếp theo';
    dlgNext.className = 'dlg-btn ' + (isLast && isBattle ? 'danger' : 'primary');
  }
  overworld.focusSpeaker(spk);
}

function finishDialogue() {
  if (!activeDialogue) return;
  const cb = activeDialogue.onFinish;
  activeDialogue = null;
  dlgOverlay.hidden = true;
  dlgChoices.hidden = true;
  dlgNext.hidden = false;
  overworld.clearSpeaker();
  overworld.paused = false;
  cb?.();
}

function startEpisode(ep) {
  if (ep.battlePack) {
    openDialogue(ep.lines, () => openBattlePrep(ep), 'Bố trận 4×4!', true, ep.id);
  } else {
    openDialogue(ep.lines, () => completeEpisode(ep), 'Hoàn thành hồi', false, ep.id);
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
    drawerTitle.textContent = 'Đội Hình 6 Người · Tâm Pháp';
    const subBar = document.createElement('div');
    subBar.className = 'subtab-bar';
    for (const [key, lbl] of [['board', 'Bàn Cờ 4×4'], ['skills', 'Tâm Pháp'], ['roster', `Đồng Hành (${save.battleSquad.length + 2}/6)`]]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `subtab-btn${partySubTab === key ? ' active' : ''}`;
      b.textContent = lbl;
      b.addEventListener('click', () => { partySubTab = key; openDrawer('party'); });
      subBar.appendChild(b);
    }
    drawerBody.appendChild(subBar);

    if (partySubTab === 'board') {
      const tip = document.createElement('p');
      tip.className = 'prep-tip';
      tip.innerHTML = 'Chọn tối đa <strong>6 võ hiệp</strong> (Trần Phong + Kha Vân + 4 đồng hành) rồi chạm ô trên bàn cờ 4×4 để xếp đội hình ra trận.';
      const wrap = document.createElement('div');
      wrap.className = 'formation-4x4-wrap';
      renderFormationBoard(wrap);
      drawerBody.append(tip, wrap);
    } else if (partySubTab === 'skills') {
      const prog = computeHeroProgression(save);
      const head = document.createElement('div');
      head.className = 'card-row';
      head.innerHTML = `<div><h3>Điểm Tâm Pháp khả dụng: ${prog.availPoints}</h3><p>Môn phái hiện tại: <strong>${prog.school.name}</strong> (${prog.school.element}) · Tuyệt kỹ: ${prog.school.ultName}</p></div>`;
      drawerBody.appendChild(head);

      const sectBox = document.createElement('div');
      sectBox.className = 'card-row';
      sectBox.style.flexDirection = 'column';
      sectBox.style.alignItems = 'stretch';
      sectBox.innerHTML = '<h3>Chọn Môn Phái Ngũ Đại Võ Viện</h3>';
      const sBtns = document.createElement('div');
      sBtns.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;';
      for (const sc of SECT_SCHOOLS) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `jump-btn${save.skills.sect === sc.id ? ' cinematic' : ''}`;
        b.textContent = sc.name.split('·')[0].trim();
        b.addEventListener('click', () => {
          save.skills.sect = sc.id;
          writeSave(save);
          syncHud();
          showToast(`Chuyển sang tâm pháp ${sc.name}!`);
          openDrawer('party');
        });
        sBtns.appendChild(b);
      }
      sectBox.appendChild(sBtns);
      drawerBody.appendChild(sectBox);

      for (const br of SKILL_BRANCHES) {
        const cur = save.skills[br.key] || 0;
        const row = document.createElement('div');
        row.className = 'card-row';
        row.innerHTML = `<div><h3>${br.name} (Cấp ${cur}/${br.max})</h3><p>${br.desc}</p></div>`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `jump-btn${prog.availPoints > 0 && cur < br.max ? ' cinematic' : ''}`;
        btn.textContent = cur >= br.max ? 'Tối đa' : 'Nâng (+1)';
        btn.disabled = cur >= br.max || prog.availPoints <= 0;
        btn.addEventListener('click', () => {
          save.skills[br.key] = cur + 1;
          writeSave(save);
          syncHud();
          showToast(`Đã nâng ${br.name} lên Cấp ${cur + 1}!`);
          openDrawer('party');
        });
        row.appendChild(btn);
        drawerBody.appendChild(row);
      }
    } else {
      const sub = document.createElement('div');
      sub.className = 'card-row';
      sub.innerHTML = `<div><h3>Đồng hành đã chiêu mộ (${save.recruited.length})</h3><p>Chọn tối đa 4 người vào đội hình ra trận (tối đa 6 võ hiệp cùng Trần Phong & Kha Vân).</p></div>`;
      const tavernBtn = document.createElement('button');
      tavernBtn.type = 'button';
      tavernBtn.className = 'jump-btn cinematic';
      tavernBtn.textContent = 'Quán Trà';
      tavernBtn.addEventListener('click', () => openDrawer('tavern'));
      sub.appendChild(tavernBtn);
      drawerBody.appendChild(sub);

      for (const cid of save.recruited) {
        if (cid === 'kha_van') continue;
        const comp = COMPANIONS.find((c) => c.id === cid);
        if (!comp) continue;
        const inSquad = save.battleSquad.includes(cid);
        const row = document.createElement('div');
        row.className = 'card-row';
        row.innerHTML = `<div><h3>${comp.name}</h3><p>${comp.sect || 'Giang Hồ'} · ${comp.role || 'Đồng hành'}</p></div>`;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `jump-btn${inSquad ? ' cinematic' : ''}`;
        b.textContent = inSquad ? 'Đang ra trận' : 'Cho ra trận';
        b.addEventListener('click', () => {
          if (inSquad) {
            save.battleSquad = save.battleSquad.filter((x) => x !== cid);
          } else {
            if (save.battleSquad.length >= 4) {
              showToast('Đội hình đã đủ 6 võ hiệp (bỏ bớt 1 người trước).');
              return;
            }
            save.battleSquad.push(cid);
          }
          save.activeFollowers = ['kha_van', ...save.battleSquad].slice(0, 3);
          writeSave(save);
          syncFollowers();
          openDrawer('party');
        });
        row.appendChild(b);
        drawerBody.appendChild(row);
      }
      if (save.recruited.length <= 1) {
        const empty = document.createElement('p');
        empty.className = 'prep-tip';
        empty.textContent = 'Chưa có đồng hành mới. Ghé Quán Trà để chiêu mộ thêm võ hiệp vào đội hình 6 người!';
        drawerBody.appendChild(empty);
      }
    }
  } else if (tab === 'quests') {
    drawerTitle.textContent = `Nhật Ký 29 Chương (${ALL_EPISODES.length} Hồi)`;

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
      const hasChoice = Boolean(getChoicesForEpisode(ep.id));
      const row = document.createElement('div');
      row.className = 'card-row';
      row.innerHTML = `
        <div>
          <h3>Ch.${ep.chapter} · Hồi ${ep.episode} · ${ep.title}${hasChoice ? ' [Rẽ nhánh]' : ''}</h3>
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
    const prog = computeHeroProgression(save);
    drawerTitle.textContent = 'Trang Bị 6 Ô & Lò Rèn';

    const sum = document.createElement('div');
    sum.className = 'card-row';
    sum.innerHTML = `<div><h3>Cộng dồn Trang Bị & Lò Rèn (+${save.forgeLv})</h3><p>+${prog.bonusHp} HP · +${prog.bonusAtk} Công · +${prog.bonusDef} Thủ · +${Math.round(prog.bonusCrit * 100)}% Bạo · Bạc: ${save.silver}</p></div>`;
    const forgeCost = 25 + save.forgeLv * 20;
    const forgeBtn = document.createElement('button');
    forgeBtn.type = 'button';
    forgeBtn.className = 'jump-btn cinematic';
    forgeBtn.textContent = `Rèn (${forgeCost}B)`;
    forgeBtn.addEventListener('click', () => {
      if (save.silver < forgeCost) { showToast(`Cần ${forgeCost} Bạc để cường hóa.`); return; }
      save.silver -= forgeCost;
      save.forgeLv += 1;
      writeSave(save);
      syncHud();
      showToast(`Cường hóa thành công lên +${save.forgeLv}!`);
      openDrawer('bag');
    });
    sum.appendChild(forgeBtn);
    drawerBody.appendChild(sum);

    // 6-slot equipped grid
    const grid = document.createElement('div');
    grid.className = 'equip-grid-6';
    for (const sl of EQUIP_SLOTS) {
      const eq = GEAR_BY_ID[save.equipped[sl.key]];
      const card = document.createElement('div');
      card.className = 'equip-slot-card';
      card.style.cursor = 'pointer';
      if (bagSlotFilter === sl.key) card.style.borderColor = '#fde68a';
      const stTxt = eq?.stats
        ? Object.entries(eq.stats).slice(0, 2).map(([k, v]) => `${k.replace('physical', '').replace('max', '')}+${v < 1 ? Math.round(v * 100) + '%' : v}`).join(' · ')
        : 'Chưa trang bị';
      card.innerHTML = `<small>${sl.label}</small><strong>${eq ? eq.name : '— Trống —'}</strong><span>${stTxt}</span>`;
      card.addEventListener('click', () => { bagSlotFilter = sl.key; openDrawer('bag'); });
      grid.appendChild(card);
    }
    drawerBody.appendChild(grid);

    // Gear list for selected slot (buy or equip)
    const slotItems = ALL_GEAR.filter((g) => g.slot === bagSlotFilter).slice(0, 14);
    for (const item of slotItems) {
      const owned = save.ownedGear.includes(item.id);
      const isEq = save.equipped[item.slot] === item.id;
      const price = gearPrice(item);
      const row = document.createElement('div');
      row.className = 'card-row';
      row.innerHTML = `<div><h3>${item.name}</h3><p>${item.description || item.rarity}</p></div>`;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `jump-btn${isEq ? ' cinematic' : ''}`;
      b.textContent = isEq ? 'Đang mặc' : owned ? 'Trang bị' : `Mua (${price}B)`;
      b.disabled = isEq;
      b.addEventListener('click', () => {
        if (!owned) {
          if (save.silver < price) { showToast(`Cần ${price} Bạc để mua ${item.name}.`); return; }
          save.silver -= price;
          save.ownedGear.push(item.id);
        }
        save.equipped[item.slot] = item.id;
        writeSave(save);
        syncHud();
        showToast(`Đã trang bị ${item.name}!`);
        openDrawer('bag');
      });
      row.appendChild(b);
      drawerBody.appendChild(row);
    }
  } else if (tab === 'tavern') {
    drawerTitle.textContent = 'Quán Trà · Chiêu Mộ 61 Đồng Hành';
    const cost = 35;
    const head = document.createElement('div');
    head.className = 'card-row';
    head.innerHTML = `<div><h3>Chiêu Mộ Võ Hiệp (${save.recruited.length}/${COMPANIONS.length + 1})</h3><p>Bạc hiện có: ${save.silver} Bạc · Nhận đồng hành mới vào đội hình 6 người.</p></div>`;
    const drawBtn = document.createElement('button');
    drawBtn.type = 'button';
    drawBtn.className = 'jump-btn cinematic';
    drawBtn.textContent = `Chiêu mộ (${cost} Bạc)`;
    drawBtn.addEventListener('click', () => {
      if (save.silver < cost) { showToast(`Cần ${cost} Bạc để chiêu mộ.`); return; }
      const pool = COMPANIONS.filter((c) => !save.recruited.includes(c.id));
      if (!pool.length) { showToast('Đã chiêu mộ đủ toàn bộ đồng hành!'); return; }
      const pick = pool[Math.floor(Math.random() * pool.length)];
      save.silver -= cost;
      save.recruited.push(pick.id);
      if (save.battleSquad.length < 4) save.battleSquad.push(pick.id);
      save.activeFollowers = ['kha_van', ...save.battleSquad].slice(0, 3);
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
    restRow.innerHTML = '<div><h3>Uống trà nghỉ ngơi</h3><p>Nhận 15 Bạc & 20 Kinh nghiệm từ Quán chủ Rồng Lửa.</p></div>';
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
      { name: 'Rừng Trúc Thất Sơn (Sơ cấp)', lv: Math.max(1, save.level), silver: 30, xp: 45, sprite: 'son_tac' },
      { name: 'Mật Khố Vạn Lợi (Trung cấp)', lv: save.level + 2, silver: 60, xp: 90, sprite: 'van_loi' },
      { name: 'Tử Địa Chi Lăng (Cao cấp)', lv: save.level + 4, silver: 105, xp: 150, sprite: 'hac_anh' },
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
        const hp = Math.round(120 + t.lv * 28);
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
        if (r.id === 'story') overworld.syncEpisode(currentEpisode(), { reposition: true, snapCamera: true, forceBanner: true });
        else overworld.teleportToScene(r.id);
        syncHud();
      });
      row.appendChild(btn);
      drawerBody.appendChild(row);
    }
  } else if (tab === 'save') {
    drawerTitle.textContent = 'Hệ Thống · Đạo Nghiệp & Bản Lưu';
    const ch23Dec = save.decisions?.D23H18;
    const branchTxt = ch23Dec === 'home' ? 'Nhánh Trở Về (Hiện Đại)' : ch23Dec === 'stay' ? 'Nhánh Ở Lại (Đại Việt)' : 'Chưa tới Chương 23';
    const info = document.createElement('div');
    info.className = 'card-row';
    info.innerHTML = `<div><h3>DAIVIETGAME · v${APP_VERSION}</h3><p>Đạo Nghiệp: <strong>${save.karma} (${karmaTitle(save.karma)})</strong> · Ngã rẽ Ch.23: <strong>${branchTxt}</strong><br/>Đại Bản Đồ Đại Việt + 7 Vùng + 28 Chibi + 530 Hồi + Đội hình 6 người + Trang bị 6 ô + Tâm Pháp 5 phái.</p></div>`;

    const worldBtn = document.createElement('button');
    worldBtn.type = 'button';
    worldBtn.className = 'dlg-btn primary';
    worldBtn.style.marginBottom = '8px';
    worldBtn.textContent = 'Ra Đại Bản Đồ Thế Giới Đại Việt';
    worldBtn.addEventListener('click', () => {
      closeDrawer();
      overworld.openWorldMap();
      syncHud();
    });

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'dlg-btn danger';
    resetBtn.textContent = 'Chơi lại từ Chương 1 · Hồi 1';
    resetBtn.addEventListener('click', () => {
      Object.assign(save, defaultSave());
      writeSave(save);
      closeDrawer();
      overworld.syncEpisode(currentEpisode(), { reposition: true, snapCamera: true, forceBanner: true });
      syncFollowers();
      syncHud();
    });
    drawerBody.append(info, worldBtn, resetBtn);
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
