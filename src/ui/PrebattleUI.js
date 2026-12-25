import { COMPANIONS_BY_ID } from '../data/CompanionsData.js';
import { storyPerson } from '../data/DaiVietCast.js';
import { heroAppearance } from '../data/HeroIdentity.js';
import { ELEMENTS, SECT_ELEMENT, elementMultiplier } from '../data/StrategyData.js';
import { SYNERGIES } from '../data/SynergiesData.js';
import { getActiveBondCombos } from '../data/BondCombosData.js';
import { bossGuide } from '../combat/BossDirector.js';
import { ENEMY_ARCHETYPES } from '../data/EnemyArchetypes.js';
import { getEnemyFaction } from '../data/EnemyFactionsData.js';
import { decorateRarity } from './Visuals.js';
import { portraitURL } from '../data/ArtURLs.js';
import { maxTeamSlotsForChapter } from '../core/FormationCap.js';

const node = (tag, text, cls) => {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (cls) e.className = cls;
  return e;
};

const elementOf = (u) => u?.element ?? SECT_ELEMENT[u?.sect] ?? null;

// 5 AFK-Arena Diamond Pedestals mapped cleanly to valid 8x4 Home grid cells (x: 0..3, y: 0..3)
// Slots 0-1: Frontline (x=3 facing enemies at x=4); Slots 2-4: Backline (x=1 / x=0)
export const DIAMOND_SLOTS = Object.freeze([
  { num: 1, line: 'front', label: 'Tiền tuyến', cell: { x: 3, y: 1 } },
  { num: 2, line: 'front', label: 'Tiền tuyến', cell: { x: 3, y: 2 } },
  { num: 3, line: 'back',  label: 'Hậu tuyến',  cell: { x: 1, y: 0 } },
  { num: 4, line: 'back',  label: 'Hậu tuyến',  cell: { x: 0, y: 1 } },
  { num: 5, line: 'back',  label: 'Hậu tuyến',  cell: { x: 1, y: 3 } },
]);

const ELEM_META = Object.freeze({
  Kim:  { short: 'Kim',  icon: 'Kim', color: '#f0c869', bg: 'rgba(240,200,105,0.18)', beats: 'Mộc' },
  Moc:  { short: 'Mộc',  icon: 'Mộc', color: '#67d68c', bg: 'rgba(103,214,140,0.18)', beats: 'Thổ' },
  Thuy: { short: 'Thủy', icon: 'Thủy', color: '#64c8f5', bg: 'rgba(100,200,245,0.18)', beats: 'Hỏa' },
  Hoa:  { short: 'Hỏa',  icon: 'Hỏa', color: '#ff7058', bg: 'rgba(255,112,88,0.18)',  beats: 'Kim' },
  Tho:  { short: 'Thổ',  icon: 'Thổ', color: '#d4a36a', bg: 'rgba(212,163,106,0.18)', beats: 'Thủy' },
});

const ELEM_KEYS = ['all', 'Kim', 'Moc', 'Thuy', 'Hoa', 'Tho'];

const ROLE_GROUPS = Object.freeze([
  { id: 'all', label: 'Tất cả', icon: '✦', color: '#f0c869' },
  { id: 'tank', label: 'Đỡ đòn', icon: 'Thủ', color: '#60a5fa' },
  { id: 'fighter', label: 'Đấu sĩ', icon: 'Đấu', color: '#f97316' },
  { id: 'dps', label: 'Chủ lực', icon: 'Công', color: '#ef4444' },
  { id: 'healer', label: 'Hồi phục', icon: 'Y', color: '#4ade80' },
  { id: 'support', label: 'Hỗ trợ', icon: 'Trợ', color: '#c084fc' }
]);

function roleGroupOf(roleOrSect, isHero = false, sectId = null) {
  if (isHero) {
    if (sectId === 'ThieuLam' || sectId === 'VoDang') return 'tank';
    if (sectId === 'CaiBang') return 'fighter';
    if (sectId === 'NgaMi') return 'healer';
    if (sectId === 'DuongMon') return 'dps';
  }
  const r = String(roleOrSect ?? '');
  if (['Tank', 'SubTank', 'ReflectTank'].includes(r) || r.includes('Đỡ đòn')) return 'tank';
  if (['Bruiser', 'Assassin', 'Disruptor', 'Finisher', 'Wildcard', 'EvasionDPS', 'DualDPS'].includes(r) || r.includes('Đấu sĩ')) return 'fighter';
  if (['RangedDPS', 'BurstMage', 'Poisoner'].includes(r) || r.includes('Tầm xa') || r.includes('Độc')) return 'dps';
  if (r === 'Healer' || r.includes('Hồi máu')) return 'healer';
  if (['Support', 'Buffer', 'Battery', 'CrowdControl', 'Debuffer'].includes(r) || r.includes('Hỗ trợ') || r.includes('Khống chế')) return 'support';
  return 'fighter';
}

// Preserved export for assistive tools & compatibility
export function matchupText(home, enemies) {
  return home.map((u) => {
    const strong = enemies.filter((e) => elementMultiplier(u, e) > 1).map((e) => e.name);
    const weak = enemies.filter((e) => elementMultiplier(u, e) < 1).map((e) => e.name);
    const fed = home
      .filter((a) => a !== u && elementOf(u) && ELEMENTS[elementOf(a)]?.feeds === elementOf(u))
      .map((a) => a.name);
    return `${u.name} · ${ELEMENTS[elementOf(u)]?.name ?? 'Chưa có hệ'}: khắc (+25% sát thương) ${strong.join(', ') || 'không có'}; bị khắc (−20% sát thương) ${weak.join(', ') || 'không có'}. Tương sinh từ ${fed.join(', ') || 'không có'}.`;
  });
}

function unitPower(u) {
  const s = u?.stats;
  if (!s) return 0;
  const atk = Math.max(s.physicalAtk ?? 0, s.magicalAtk ?? 0);
  const def = ((s.physicalDef ?? 0) + (s.magicalDef ?? 0)) * 0.5;
  return Math.round((s.maxHp ?? 0) * 0.14 + atk * 2.6 + def * 1.8);
}

function netElementEdge(unit, foes) {
  if (!unit || !foes.length) return null;
  let strongCount = 0;
  let weakCount = 0;
  for (const f of foes) {
    const m = elementMultiplier(unit, f);
    if (m > 1.01) strongCount++;
    else if (m < 0.99) weakCount++;
  }
  if (strongCount > 0 && strongCount >= weakCount) return { kind: 'up', text: '▲ +25%' };
  if (weakCount > 0 && weakCount > strongCount) return { kind: 'down', text: '▼ -20%' };
  return null;
}

function isFrontlineRole(defOrUnit) {
  const r = String(defOrUnit?.role ?? '').toLowerCase();
  const s = String(defOrUnit?.sect ?? '');
  return (
    r.includes('đỡ đòn') ||
    r.includes('tank') ||
    r.includes('đấu sĩ') ||
    r.includes('chiến xa') ||
    s === 'ThieuLam' ||
    s === 'CaiBang'
  );
}

function mapHomeToDiamond(homeUnits) {
  const slots = [null, null, null, null, null];
  const unplaced = [...homeUnits];
  // 1. Exact cell match first
  for (let i = 0; i < DIAMOND_SLOTS.length; i++) {
    const c = DIAMOND_SLOTS[i].cell;
    const idx = unplaced.findIndex((u) => u.gridPosition?.x === c.x && u.gridPosition?.y === c.y);
    if (idx >= 0) {
      slots[i] = unplaced.splice(idx, 1)[0];
    }
  }
  // 2. Sort remaining: frontmost x >= 2 go to Front Slots 0-1, others to Back Slots 2-4
  unplaced.sort((a, b) => (b.gridPosition?.x ?? 0) - (a.gridPosition?.x ?? 0));
  for (const u of unplaced) {
    const preferFront = (u.gridPosition?.x ?? 0) >= 2 || isFrontlineRole(u);
    const order = preferFront ? [0, 1, 2, 3, 4] : [2, 3, 4, 0, 1];
    const free = order.find((idx) => !slots[idx]);
    if (free !== undefined) slots[free] = u;
  }
  return slots;
}

function cleanPortraitImg(path, alt = '') {
  const img = document.createElement('img');
  img.className = 'afk-portrait-img';
  img.alt = alt;
  img.loading = 'lazy';
  img.decoding = 'async';
  img.draggable = false;
  if (path) {
    img.src = path.startsWith('http') || path.startsWith('data:') ? path : portraitURL(path);
  }
  return img;
}

function unitPortraitNode(u, session) {
  if (u?.id === 'hero') {
    const app = heroAppearance(session);
    return cleanPortraitImg(app?.portrait ?? 'assets/images/hero/traveler.webp', session?.hero?.name ?? 'Nhân vật chính');
  }
  if (u?.portrait) {
    return cleanPortraitImg(u.portrait, u.name ?? '');
  }
  if (COMPANIONS_BY_ID[u?.templateId ?? u?.id] && u?.team === 'home') {
    const person = storyPerson(session, COMPANIONS_BY_ID[u.templateId ?? u.id]);
    return cleanPortraitImg(person?.portrait ?? COMPANIONS_BY_ID[u.templateId ?? u.id]?.portrait, person?.name ?? u?.name ?? '');
  }
  const fallback = COMPANIONS_BY_ID[u?.templateId ?? u?.id]?.portrait ?? 'assets/images/hero/traveler.webp';
  return cleanPortraitImg(fallback, u?.name ?? '');
}

function enemyBadgeTag(u) {
  const cid = String(u.characterId ?? '');
  if (u.isBoss || cid.startsWith('boss_') || bossGuide(cid, u.canon)) return { text: 'BOSS', cls: 'tag-boss' };
  if (u.archetypeKind === 'mech' || cid.startsWith('mech_')) return { text: 'CƠ QUAN', cls: 'tag-mech' };
  if (u.eliteAffix) return { text: u.eliteAffix.label ?? 'TINH ANH', cls: 'tag-elite' };
  return null;
}

function computeElementSynergies(homeUnits) {
  const counts = {};
  for (const u of homeUnits) {
    const el = elementOf(u);
    if (el) counts[el] = (counts[el] ?? 0) + 1;
  }
  const pills = [];
  const distinct = Object.keys(counts).length;
  if (distinct >= 5) pills.push({ text: 'Ngũ Hành Đủ Bộ', cls: 'syn-five' });
  for (const [el, cnt] of Object.entries(counts)) {
    if (cnt >= 3) {
      pills.push({ text: `${cnt} hệ ${ELEM_META[el]?.short ?? el}`, cls: 'syn-elem' });
    }
  }
  return pills;
}

export function showPrebattle(app) {
  document.getElementById('prebattle-dialog')?.remove();
  const battle = app.model.battle;
  const session = app.model.session;
  const home = battle.units.filter((u) => u.team === 'home' && !u.isObject && u.alive);
  const enemies = battle.units.filter((u) => u.team === 'enemy' && !u.isObject && u.alive);
  const lockedEncounter = !['main', 'practice', 'recruit'].includes(
    session.storyProgress.pendingEncounter?.kind
  );

  let diamond = mapHomeToDiamond(home);
  let selectedSlot = diamond.findIndex((u) => u?.id === 'hero');
  if (selectedSlot < 0) selectedSlot = diamond.findIndex(Boolean);
  let filterMode = 'element'; // 'element' | 'role'
  let activePresetSlot = 1;
  let activeFilter = 'all';
  let dragFromSlot = null;

  const dialog = node('dialog', undefined, 'afk-prebattle');
  dialog.id = 'prebattle-dialog';
  dialog.setAttribute('aria-label', 'Xếp đội hình trước trận');

  // --- 1. TOP HEADER & VS BAR ---
  const topBar = node('header', undefined, 'afk-top-bar');
  const exitBtn = node('button', '← Thoát', 'afk-btn-ghost');
  exitBtn.type = 'button';
  exitBtn.dataset.exitReady = 'true';
  const titleWrap = node('div', undefined, 'afk-title-wrap');
  const titleEl = node('h2', battle.encounterName || 'Bố Trận Xuất Chiến');
  titleWrap.append(titleEl);
  const wheelBtn = node('button', 'Ngũ Hành', 'afk-btn-wheel');
  wheelBtn.type = 'button';
  topBar.append(exitBtn, titleWrap, wheelBtn);

  const vsBar = node('section', undefined, 'afk-vs-bar');
  const homePowerEl = node('div', undefined, 'afk-power home');
  const vsMid = node('div', undefined, 'afk-vs-mid');
  const vsRatioTrack = node('div', undefined, 'afk-vs-track');
  const vsRatioFill = node('div', undefined, 'afk-vs-fill');
  vsRatioTrack.append(vsRatioFill);
  vsMid.append(node('span', 'VS', 'afk-vs-badge'), vsRatioTrack);
  const enemyPowerEl = node('div', undefined, 'afk-power enemy');
  vsBar.append(homePowerEl, vsMid, enemyPowerEl);

  const synStrip = node('div', undefined, 'afk-synergy-strip');

  // --- 2. TACTICAL ARENA (UPPER ENEMIES + LOWER 5 DIAMOND PEDESTALS) ---
  const arena = node('section', undefined, 'afk-arena');
  const enemyZone = node('div', undefined, 'afk-enemy-zone');
  const enemyHint = node('div', 'Chạm vào Địch / Boss / Cơ Quan để trinh sát kỹ năng & Pha 2', 'afk-zone-hint');
  const enemyFactionStrip = node('div', undefined, 'afk-enemy-faction-strip');
  enemyFactionStrip.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin:2px 0 4px;';
  const enemyGrid = node('div', undefined, 'afk-enemy-grid');
  enemyZone.append(enemyHint, enemyFactionStrip, enemyGrid);

  const divider = node('div', undefined, 'afk-mid-divider');
  divider.append(node('span', '— CHIẾN TUYẾN —'));

  const homeZone = node('div', undefined, 'afk-home-zone');
  const frontRow = node('div', undefined, 'afk-diamond-row front');
  const backRow = node('div', undefined, 'afk-diamond-row back');
  homeZone.append(frontRow, backRow);
  arena.append(enemyZone, divider, homeZone);

  // --- 3. ZERO-SCROLL BOTTOM HERO TRAY ---
  const trayWrap = node('section', undefined, 'afk-tray-wrap');
  const presetBar = node('div', undefined, 'afk-preset-bar');
  const filterBar = node('div', undefined, 'afk-filter-bar');
  const trayList = node('div', undefined, 'afk-tray-list');
  trayWrap.append(presetBar, filterBar, trayList);

  // --- 4. THUMB-FRIENDLY BOTTOM ACTION BAR (S26 ULTRA) ---
  const footer = node('footer', undefined, 'afk-footer');
  const clearBtn = node('button', '↺ Xóa', 'afk-btn-sub');
  clearBtn.type = 'button';
  const quickBtn = node('button', 'Xếp nhanh', 'afk-btn-quick');
  quickBtn.type = 'button';
  const startBtn = node('button', 'XUẤT CHIẾN', 'afk-btn-start');
  startBtn.type = 'button';
  startBtn.dataset.startBattle = 'true';
  footer.append(clearBtn, quickBtn, startBtn);

  // --- OVERLAY POPUPS (SCOUT & ELEMENT WHEEL) ---
  const overlay = node('div', undefined, 'afk-overlay');
  overlay.hidden = true;
  const overlayCard = node('div', undefined, 'afk-overlay-card');
  overlay.append(overlayCard);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.hidden = true;
  });

  dialog.append(topBar, vsBar, synStrip, arena, trayWrap, footer, overlay);

  // --- HELPERS ---
  const openWheelPopup = () => {
    overlayCard.replaceChildren();
    const head = node('div', undefined, 'afk-ov-head');
    head.append(node('h3', 'Vòng Khắc Chế Ngũ Hành'));
    const close = node('button', '✕', 'afk-ov-close');
    close.type = 'button';
    close.onclick = () => (overlay.hidden = true);
    head.append(close);
    const body = node('div', undefined, 'afk-wheel-body');
    const cycle = [
      ['Kim', 'khắc', 'Mộc'],
      ['Mộc', 'khắc', 'Thổ'],
      ['Thổ', 'khắc', 'Thủy'],
      ['Thủy', 'khắc', 'Hỏa'],
      ['Hỏa', 'khắc', 'Kim'],
    ];
    for (const [a, v, b] of cycle) {
      const row = node('div', undefined, 'afk-wheel-row');
      row.append(node('strong', a), node('span', ` ➔ ${v} (+25% / -20%) ➔ `), node('strong', b));
      body.append(row);
    }
    body.append(
      node(
        'p',
        'Xếp tướng khắc hệ đối phương để nhận +25% sát thương (nhãn xanh ▲ +25%); tránh để bị khắc (−20%, nhãn đỏ ▼ -20%).',
        'afk-ov-note'
      )
    );
    overlayCard.append(head, body);
    overlay.hidden = false;
  };
  wheelBtn.onclick = openWheelPopup;

  const openEnemyScout = (enemy) => {
    overlayCard.replaceChildren();
    const head = node('div', undefined, 'afk-ov-head');
    const titleBox = node('div', undefined, 'afk-ov-title');
    titleBox.append(unitPortraitNode(enemy, session));
    const metaBox = node('div');
    metaBox.append(node('h3', enemy.name));
    const elKey = elementOf(enemy);
    const badge = enemyBadgeTag(enemy);
    metaBox.append(
      node(
        'small',
        `${badge ? badge.text + ' · ' : ''}Hệ ${ELEM_META[elKey]?.short ?? 'Vô hệ'} · HP ${Math.round(enemy.stats.maxHp)} · Công ${Math.round(Math.max(enemy.stats.physicalAtk, enemy.stats.magicalAtk))}`
      )
    );
    titleBox.append(metaBox);
    const close = node('button', '✕', 'afk-ov-close');
    close.type = 'button';
    close.onclick = () => (overlay.hidden = true);
    head.append(titleBox, close);

    const body = node('div', undefined, 'afk-scout-body');
    const arch = ENEMY_ARCHETYPES[enemy.characterId];
    const basicName = enemy.skills?.autoAttack?.name ?? arch?.autoAttack?.name ?? 'Đánh thường';
    const ultName = enemy.skills?.ultimate?.name ?? arch?.ultimate?.name ?? 'Tuyệt kỹ';
    const ultMult = enemy.skills?.ultimate?.dmgMultiplier
      ? ` (×${Math.round(enemy.skills.ultimate.dmgMultiplier * 100)}% sát thương)`
      : '';
    body.append(node('p', `• Đánh thường: ${basicName}`));
    body.append(node('p', `• Tuyệt kỹ: ${ultName}${ultMult}`));
    const enemyFac = enemy.faction ?? (enemy.factionId ? getEnemyFaction(enemy.factionId) : null);
    if (enemyFac?.combatTrait) {
      body.append(
        node(
          'p',
          `• Thế lực [${enemyFac.name}] — Bản sắc (${enemyFac.combatTrait.name}): ${enemyFac.combatTrait.desc}`,
          'afk-scout-faction'
        )
      );
    }
    if (enemy.eliteAffix) {
      body.append(
        node(
          'p',
          `• Nội tại Tinh Anh [${enemy.eliteAffix.label}]: ${enemy.eliteAffix.desc ?? 'Tăng mạnh chỉ số chiến đấu.'}`,
          'afk-scout-elite'
        )
      );
    }
    const guide = bossGuide(enemy.characterId, enemy.canon);
    if (guide) {
      body.append(node('div', `CẢNH BÁO BOSS & PHA 2: ${guide.text}`, 'afk-scout-boss'));
    }
    overlayCard.append(head, body);
    overlay.hidden = false;
  };

  const syncDiamondToGrid = () => {
    for (const u of home) {
      if (u.gridPosition) battle.grid.remove(u);
    }
    for (let i = 0; i < DIAMOND_SLOTS.length; i++) {
      const u = diamond[i];
      if (u) battle.grid.place(u, { ...DIAMOND_SLOTS[i].cell });
    }
  };

  const commitLineupReload = (nextActiveIds, slotAssignments) => {
    if (lockedEncounter) {
      app.toast('Đội hình thử thách này đang khóa; chỉ đổi vị trí 5 bệ trên sân.');
      return;
    }
    const formationMap = {};
    for (let i = 0; i < DIAMOND_SLOTS.length; i++) {
      const uid = slotAssignments[i];
      if (uid) formationMap[uid] = { ...DIAMOND_SLOTS[i].cell };
    }
    app.run(() => {
      app.model.setReadyLineup(nextActiveIds, formationMap);
      dialog.close();
      dialog.remove();
      app.enterBattle();
    });
  };

  const swapSlots = (aIdx, bIdx) => {
    if (aIdx === bIdx || aIdx < 0 || bIdx < 0) return;
    const tmp = diamond[aIdx];
    diamond[aIdx] = diamond[bIdx];
    diamond[bIdx] = tmp;
    syncDiamondToGrid();
    selectedSlot = bIdx;
    render();
  };

  // --- RENDER ALL SECTIONS ---
  const render = () => {
    const activeHome = diamond.filter(Boolean);
    const pHome = activeHome.reduce((s, u) => s + unitPower(u), 0);
    const pEnemy = enemies.reduce((s, u) => s + unitPower(u), 0);
    const ratio = pHome + pEnemy > 0 ? Math.max(15, Math.min(85, (pHome / (pHome + pEnemy)) * 100)) : 50;

    const capSlots = Math.min(5, maxTeamSlotsForChapter(session.storyProgress?.currentChapter ?? 1));
    homePowerEl.innerHTML = `<small>Phe Ta (${activeHome.length}/${capSlots})</small><strong>${pHome.toLocaleString('vi-VN')}</strong>`;
    enemyPowerEl.innerHTML = `<small>Phe Địch (${enemies.length})</small><strong>${pEnemy.toLocaleString('vi-VN')}</strong>`;
    vsRatioFill.style.width = `${ratio.toFixed(1)}%`;

    // Synergy strip
    synStrip.replaceChildren();
    const elemSyns = computeElementSynergies(activeHome);
    const activeIds = activeHome.filter((u) => u.id !== 'hero').map((u) => u.id);
    const combos = getActiveBondCombos(activeIds);
    const battleSyns = SYNERGIES.filter((s) => (battle.teamSynergies?.home ?? []).includes(s.id));

    for (const pill of elemSyns) synStrip.append(node('span', pill.text, `afk-syn-pill ${pill.cls}`));
    for (const c of combos) synStrip.append(node('span', `✦ Hợp Kích: ${c.name}`, 'afk-syn-pill syn-bond'));
    for (const s of battleSyns) synStrip.append(node('span', `◈ ${s.name}`, 'afk-syn-pill syn-sect'));
    if (!synStrip.children.length) {
      synStrip.append(node('span', 'Ghép 3 cùng hệ hoặc cặp duyên phận để kích duyên chiến đấu', 'afk-syn-empty'));
    }

    // Enemy faction & combatTrait tactical strip (v9.10.10)
    enemyFactionStrip.replaceChildren();
    const seenFactions = new Map();
    for (const e of enemies) {
      const fac = e.faction ?? (e.factionId ? getEnemyFaction(e.factionId) : null);
      if (fac?.id && fac?.combatTrait && !seenFactions.has(fac.id)) {
        seenFactions.set(fac.id, fac);
      }
    }
    for (const fac of seenFactions.values()) {
      const pill = node('div', undefined, 'afk-enemy-faction-pill');
      pill.style.cssText = `background:${fac.dark};border:1px solid ${fac.primary};color:#f5ebd6;border-radius:6px;padding:3px 7px;font-size:11px;line-height:1.25;max-width:100%;`;
      const title = node('strong', `${fac.name} · ${fac.combatTrait.name}: `);
      title.style.color = fac.accent;
      const desc = node('span', fac.combatTrait.desc);
      pill.append(title, desc);
      enemyFactionStrip.append(pill);
    }
    enemyFactionStrip.hidden = seenFactions.size === 0;

    // Enemy lineup (upper half)
    enemyGrid.replaceChildren();
    for (const e of enemies) {
      const card = node('button', undefined, 'afk-enemy-card');
      card.type = 'button';
      const badge = enemyBadgeTag(e);
      if (badge) card.classList.add(badge.cls);
      const imgWrap = node('div', undefined, 'afk-pedestal-ring enemy');
      imgWrap.append(unitPortraitNode(e, session));
      const elKey = elementOf(e);
      if (elKey && ELEM_META[elKey]) {
        const eb = node('span', ELEM_META[elKey].short, 'afk-elem-dot');
        eb.style.background = ELEM_META[elKey].color;
        imgWrap.append(eb);
      }
      if (badge) imgWrap.append(node('span', badge.text, `afk-unit-tag ${badge.cls}`));
      const nm = node('span', e.name, 'afk-unit-name');
      card.append(imgWrap, nm);
      card.onclick = () => openEnemyScout(e);
      enemyGrid.append(card);
    }

    // Home 5 Diamond Pedestals (Front 1-2, Back 3-5)
    frontRow.replaceChildren();
    backRow.replaceChildren();
    for (let i = 0; i < DIAMOND_SLOTS.length; i++) {
      const spec = DIAMOND_SLOTS[i];
      const u = diamond[i];
      const slotBtn = node('button', undefined, `afk-pedestal ${u ? 'occupied' : 'empty'}`);
      slotBtn.type = 'button';
      slotBtn.dataset.slotIndex = String(i);
      slotBtn.dataset.selected = String(selectedSlot === i);

      const numBadge = node('span', String(spec.num), 'afk-slot-num');
      const ring = node('div', undefined, 'afk-pedestal-ring home');

      if (u) {
        const edge = netElementEdge(u, enemies);
        if (edge) {
          slotBtn.append(node('span', edge.text, `afk-counter-pill ${edge.kind}`));
        }
        ring.append(unitPortraitNode(u, session));
        const elKey = elementOf(u);
        if (elKey && ELEM_META[elKey]) {
          const eb = node('span', ELEM_META[elKey].short, 'afk-elem-dot');
          eb.style.background = ELEM_META[elKey].color;
          ring.append(eb);
        }
        const unitTier = u.id === 'hero'
          ? 6
          : Math.max(1, Math.min(6, session.party.ranks?.[u.id] ?? COMPANIONS_BY_ID[u.id]?.tier ?? u.tier ?? 1));
        decorateRarity(
          ring,
          u.id === 'hero'
            ? { level: session.hero.level, tier: unitTier }
            : { ...storyPerson(session, COMPANIONS_BY_ID[u.id] ?? u), tier: unitTier }
        );
        ring.dataset.tier = String(unitTier);
        ring.append(numBadge);
        slotBtn.append(ring, node('span', u.name, 'afk-unit-name'));
        slotBtn.draggable = !window.matchMedia?.('(pointer: coarse)')?.matches;
      } else {
        ring.append(node('span', '+', 'afk-slot-plus'), numBadge);
        slotBtn.append(ring, node('span', spec.label, 'afk-unit-name muted'));
      }

      slotBtn.onclick = () => {
        if (selectedSlot === i) {
          selectedSlot = -1;
          render();
          return;
        }
        if (selectedSlot >= 0 && diamond[selectedSlot]) {
          swapSlots(selectedSlot, i);
        } else if (u) {
          selectedSlot = i;
          render();
        }
      };

      slotBtn.ondragstart = (ev) => {
        dragFromSlot = i;
        selectedSlot = i;
        ev.dataTransfer?.setData('text/plain', String(i));
      };
      slotBtn.ondragover = (ev) => ev.preventDefault();
      slotBtn.ondrop = (ev) => {
        ev.preventDefault();
        if (dragFromSlot !== null && dragFromSlot !== i) {
          swapSlots(dragFromSlot, i);
        }
        dragFromSlot = null;
      };

      (spec.line === 'front' ? frontRow : backRow).append(slotBtn);
    }

    // Preset bar (3 quick formation presets)
    presetBar.replaceChildren();
    const presets = session.party?.presets ?? {};
    for (const idx of [1, 2, 3]) {
      const saved = presets[idx];
      const pBtn = node(
        'button',
        saved ? `Đội ${idx} (${1 + (saved.active?.length ?? 0)})` : `Đội ${idx}`,
        `afk-preset-pill ${activePresetSlot === idx ? 'active' : ''}${saved ? ' has-data' : ''}`
      );
      pBtn.type = 'button';
      pBtn.disabled = lockedEncounter;
      pBtn.onclick = () => {
        activePresetSlot = idx;
        if (saved && Array.isArray(saved.active)) {
          const maxComp = Math.max(0, maxTeamSlotsForChapter(session.storyProgress?.currentChapter ?? 1) - 1);
          const validActive = saved.active.filter((id) => session.party.unlocked.includes(id)).slice(0, maxComp);
          const nextSlots = (saved.slots ?? ['hero', ...validActive]).slice(0, 5).map((id) =>
            id === 'hero' || validActive.includes(id) ? id : null
          );
          if (!nextSlots.includes('hero')) nextSlots[0] = 'hero';
          app.toast(`Đã nạp Đội hình mẫu ${idx}.`);
          commitLineupReload(validActive, nextSlots);
        } else {
          render();
          app.toast(`Ô Đội ${idx} đang trống. Bấm "Lưu" để lưu đội hình hiện tại.`);
        }
      };
      presetBar.append(pBtn);
    }
    const savePresetBtn = node('button', `Lưu Đội ${activePresetSlot}`, 'afk-preset-save');
    savePresetBtn.type = 'button';
    savePresetBtn.disabled = lockedEncounter;
    savePresetBtn.onclick = () => {
      const curSlots = diamond.map((u) => u?.id ?? null);
      const curActive = curSlots.filter((id) => id && id !== 'hero');
      app.run(() => {
        app.model.saveFormationPreset(activePresetSlot, curActive, curSlots);
        app.toast(`Đã lưu Đội hình mẫu ${activePresetSlot}!`);
        render();
      });
    };
    presetBar.append(savePresetBtn);

    // Filter bar with Mode Toggle (Hệ <-> Vai trò)
    filterBar.replaceChildren();
    const modeBtn = node(
      'button',
      filterMode === 'element' ? '⇄ Hệ' : '⇄ Vai trò',
      'afk-filter-pill afk-filter-mode-btn'
    );
    modeBtn.type = 'button';
    modeBtn.title = 'Đổi bộ lọc giữa Hệ Ngũ Hành và Vai trò';
    modeBtn.setAttribute('aria-label', 'Đổi bộ lọc giữa Hệ Ngũ Hành và Vai trò');
    modeBtn.onclick = () => {
      filterMode = filterMode === 'element' ? 'role' : 'element';
      activeFilter = 'all';
      render();
    };
    filterBar.append(modeBtn);

    if (filterMode === 'element') {
      for (const key of ELEM_KEYS) {
        const meta = key === 'all' ? null : ELEM_META[key];
        const lbl = key === 'all' ? 'Tất cả' : meta.short;
        const b = node('button', key === 'all' ? '✦' : undefined, `afk-filter-icon-btn ${activeFilter === key ? 'active' : ''}`);
        if (key !== 'all') {
          const ic = node('img', undefined, 'v910-filter-medal');
          ic.src = `assets/images/v910/elem_${key}.webp`;
          ic.alt = lbl;
          b.append(ic);
        }
        b.type = 'button';
        b.dataset.filter = key;
        b.title = lbl;
        b.setAttribute('aria-label', `Lọc hệ: ${lbl}`);
        b.setAttribute('aria-pressed', String(activeFilter === key));
        if (meta?.color) b.style.setProperty('--flt-accent', meta.color);
        b.onclick = () => {
          activeFilter = key;
          render();
        };
        filterBar.append(b);
      }
    } else {
      for (const grp of ROLE_GROUPS) {
        const b = node('button', grp.id === 'all' ? '✦' : undefined, `afk-filter-icon-btn ${activeFilter === grp.id ? 'active' : ''}`);
        if (grp.id !== 'all') {
          const ic = node('img', undefined, 'v910-filter-medal');
          ic.src = `assets/images/v910/role_${grp.id}.webp`;
          ic.alt = grp.label;
          b.append(ic);
        }
        b.type = 'button';
        b.dataset.filter = grp.id;
        b.title = grp.label;
        b.setAttribute('aria-label', `Lọc vai trò: ${grp.label}`);
        b.setAttribute('aria-pressed', String(activeFilter === grp.id));
        if (grp.color) b.style.setProperty('--flt-accent', grp.color);
        b.onclick = () => {
          activeFilter = grp.id;
          render();
        };
        filterBar.append(b);
      }
    }

    // Bottom Hero/Companion Tray (Zero-Scroll horizontal)
    trayList.replaceChildren();
    const deployedIds = new Set(activeHome.map((u) => u.id));
    const roster = [
      {
        id: 'hero',
        isHero: true,
        element: SECT_ELEMENT[session.hero.sect] ?? null,
        roleGroup: roleGroupOf(null, true, session.hero.sect),
        rank: 6,
        def: { name: session.hero.name, level: session.hero.level }
      },
      ...session.party.unlocked
        .map((id) => {
          const def = COMPANIONS_BY_ID[id];
          if (!def) return null;
          const person = storyPerson(session, def);
          const sect = session.adventure?.tactics?.affiliations?.[id] ?? def.sect;
          return {
            id,
            isHero: false,
            element: def.element ?? SECT_ELEMENT[sect] ?? null,
            roleGroup: roleGroupOf(def.role, false, sect),
            rank: session.party.ranks?.[id] ?? def.tier ?? 1,
            def: person,
            rawDef: def,
          };
        })
        .filter(Boolean)
        .sort((a, b) => Number(deployedIds.has(b.id)) - Number(deployedIds.has(a.id)) || b.rank - a.rank),
    ];

    const filtered = roster.filter((r) =>
      activeFilter === 'all' ||
      (filterMode === 'element' ? r.element === activeFilter : r.roleGroup === activeFilter)
    );
    for (const r of filtered) {
      const isDeployed = deployedIds.has(r.id);
      const btn = node('button', undefined, `afk-tray-card ${isDeployed ? 'deployed' : ''}`);
      btn.type = 'button';
      const pic = node('div', undefined, 'afk-tray-pic');
      pic.append(r.isHero ? cleanPortraitImg(heroAppearance(session)?.portrait ?? 'assets/images/hero/traveler.webp', r.def.name) : cleanPortraitImg(r.def?.portrait ?? r.rawDef?.portrait, r.def.name));
      const trayTier = Math.max(1, Math.min(6, r.rank ?? 1));
      decorateRarity(pic, r.isHero ? { level: session.hero.level, tier: trayTier } : { ...r.def, tier: trayTier });
      pic.dataset.tier = String(trayTier);
      if (r.element && ELEM_META[r.element]) {
        const eb = node('span', ELEM_META[r.element].short, 'afk-elem-dot sm');
        eb.style.background = ELEM_META[r.element].color;
        pic.append(eb);
      }
      if (isDeployed) pic.append(node('span', '✓', 'afk-check-badge'));
      btn.append(pic, node('span', r.def.name, 'afk-tray-name'));

      btn.onclick = () => {
        if (r.isHero) {
          const idx = diamond.findIndex((u) => u?.id === 'hero');
          if (idx >= 0) {
            selectedSlot = idx;
            render();
          }
          return;
        }
        if (lockedEncounter) {
          app.toast('Đội hình thử thách đang khóa; hãy đổi vị trí trực tiếp trên 5 bệ.');
          return;
        }
        const currentSlots = diamond.map((u) => u?.id ?? null);
        if (isDeployed) {
          // Remove from lineup
          const nextSlots = currentSlots.map((id) => (id === r.id ? null : id));
          const nextActive = nextSlots.filter((id) => id && id !== 'hero');
          commitLineupReload(nextActive, nextSlots);
        } else {
          // Deploy into first empty slot, or replace selected non-hero slot
          let targetIdx = currentSlots.findIndex((id) => !id);
          if (targetIdx < 0) {
            targetIdx =
              selectedSlot >= 0 && currentSlots[selectedSlot] !== 'hero'
                ? selectedSlot
                : currentSlots.findIndex((id) => id && id !== 'hero');
          }
          if (targetIdx < 0) return;
          const nextSlots = [...currentSlots];
          nextSlots[targetIdx] = r.id;
          const nextActive = nextSlots.filter((id) => id && id !== 'hero');
          commitLineupReload(nextActive, nextSlots);
        }
      };
      trayList.append(btn);
    }

    clearBtn.disabled = lockedEncounter || activeHome.length <= 1;
    quickBtn.disabled = lockedEncounter || !session.party.unlocked.length;
  };

  // --- ACTIONS ---
  clearBtn.onclick = () => {
    if (lockedEncounter) return;
    commitLineupReload([], ['hero', null, null, null, null]);
  };

  quickBtn.onclick = () => {
    if (lockedEncounter) return;
    // Score unlocked companions by element advantage against enemies + rank + training
    const scored = session.party.unlocked
      .map((id) => {
        const def = COMPANIONS_BY_ID[id];
        if (!def) return null;
        const sect = session.adventure?.tactics?.affiliations?.[id] ?? def.sect;
        const el = def.element ?? SECT_ELEMENT[sect] ?? null;
        let edgeScore = 0;
        for (const e of enemies) {
          const m = elementMultiplier({ element: el, sect }, e);
          if (m > 1.01) edgeScore += 3;
          else if (m < 0.99) edgeScore -= 2;
        }
        const rank = session.party.ranks?.[id] ?? def.tier ?? 1;
        const train = session.party.training?.[id] ?? 0;
        return { id, def, front: isFrontlineRole(def), score: rank * 10 + train * 1.5 + edgeScore * 4 };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);

    const nextSlots = [null, null, null, null, null];
    const heroFront = isFrontlineRole({ sect: session.hero.sect });
    nextSlots[heroFront ? 0 : 3] = 'hero';

    for (const c of scored) {
      const order = c.front ? [0, 1, 2, 3, 4] : [2, 3, 4, 0, 1];
      const free = order.find((idx) => !nextSlots[idx]);
      if (free !== undefined) nextSlots[free] = c.id;
    }
    const nextActive = nextSlots.filter((id) => id && id !== 'hero');
    commitLineupReload(nextActive, nextSlots);
  };

  const closeReady = () =>
    app.run(() => {
      const kind = app.model.leaveReadyBattle();
      dialog.close();
      dialog.remove();
      app.awaitingBattle = false;
      app.clearBattle();
      app.setView(kind === 'dungeon' ? 'dungeons' : 'camp');
      app.toast('Đã trở lại. Trận đang chờ được giữ nguyên để tiếp tục.');
    });
  exitBtn.onclick = closeReady;

  startBtn.onclick = () => {
    if (app.model.battle !== battle || !app.model.running || battle.elapsed > 0) {
      app.awaitingBattle = false;
      dialog.close();
      dialog.remove();
      return;
    }
    syncDiamondToGrid();
    const next = app.model.snapshot();
    for (const id of ['hero', ...next.party.active]) {
      const u = home.find((x) => x.id === id);
      if (u?.gridPosition) next.party.formation[id] = { ...u.gridPosition };
    }
    if (next.adventure.dungeon) {
      for (const id of ['hero', ...next.adventure.dungeon.squad.active]) {
        const u = home.find((x) => x.id === id);
        if (u?.gridPosition) next.adventure.dungeon.squad.formation[id] = { ...u.gridPosition };
      }
    }
    for (const u of home) {
      if (u.gridPosition) battle.startingCells.set(u.id, { ...u.gridPosition });
    }
    app.model._commit(next, 'formation');
    app.awaitingBattle = false;
    dialog.close();
    dialog.remove();
  };

  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeReady();
  });

  document.body.append(dialog);
  app.awaitingBattle = true;
  dialog.showModal();
  syncDiamondToGrid();
  render();
}
