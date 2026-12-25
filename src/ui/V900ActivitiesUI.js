import { MAX_STORY_CHAPTER } from '../data/DaiVietStoryData.js';
/**
 * v9.0.1 Demo-Faithful Side-Content UI:
 * 1. Lương Thảo Hành Quân (Real Supply Chest Art + 12h Bar + 4 Illustrated Loot Tiles + Thu Nhanh 2h)
 * 2. Ngũ Hành Kiếm Các (5 Real Illustrated Pagoda Towers + Glowing Open/Lock States)
 * 3. Bát Quái Trận Đồ (Antique Ink-Wash Scroll Map + Real Illustrated Stone Nodes + 3 Ornate Relic Cards + Real Portrait HP/Nộ Strip)
 */

import { COMPANIONS_BY_ID } from '../data/CompanionsData.js';
import { heroAppearance } from '../data/HeroIdentity.js';
import { portraitURL } from '../data/ArtURLs.js';
import { SECT_ELEMENT } from '../data/StrategyData.js';
import { ensureSideState, computeIdleChest } from '../core/SideActivities.js';
import {
  ELEMENTAL_TOWERS,
  isElementalTowerOpen,
  LABYRINTH_RELICS_BY_ID,
  LABYRINTH_NODE_META
} from '../data/V900ActivitiesData.js';
import {
  ensureLabyrinthState,
  labyrinthTimeRemaining,
  selectableLabyrinthNodes
} from '../core/LabyrinthEngine.js';

const el = (tag, text, cls) => {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = text;
  if (cls) n.className = cls;
  return n;
};

const imgEl = (src, alt = '', cls = '') => {
  const i = document.createElement('img');
  i.src = src;
  i.alt = alt;
  if (cls) i.className = cls;
  i.loading = 'lazy';
  i.decoding = 'async';
  return i;
};

const btn = (label, onClick, disabled = false, cls = '') => {
  const b = el('button', label, cls);
  b.type = 'button';
  b.disabled = Boolean(disabled);
  b.addEventListener('click', onClick);
  return b;
};

const TOWER_ART = Object.freeze({
  Kim:  'assets/images/v900/tower_kim.webp',
  Moc:  'assets/images/v900/tower_moc.webp',
  Thuy: 'assets/images/v900/tower_thuy.webp',
  Hoa:  'assets/images/v900/tower_hoa.webp',
  Tho:  'assets/images/v900/tower_tho.webp'
});

const NODE_ART = Object.freeze({
  boss:     'assets/images/v900/node_boss.webp',
  recruit:  'assets/images/v900/node_recruit.webp',
  spring:   'assets/images/v900/node_spring.webp',
  merchant: 'assets/images/v900/node_merchant.webp',
  ambush:   'assets/images/v900/node_ambush.webp',
  elite:    'assets/images/v900/node_ambush.webp'
});

function relicCardArt(relic) {
  if (!relic?.id) return 'assets/images/v910/relic_loi_an.webp';
  return `assets/images/v910/relic_${relic.id}.webp`;
}

function relicMedallionArt(relic) {
  if (!relic?.id) return 'assets/images/v910/relic_loi_an.webp';
  return `assets/images/v910/relic_${relic.id}.webp`;
}

export function renderSupplyChestPanel(app, root, { action }) {
  const s = app.model.session;
  const now = app.model.now();
  ensureSideState(s, now);
  const chest = computeIdleChest(s, now);

  const hrs = Math.floor(chest.elapsedMinutes / 60);
  const mins = chest.elapsedMinutes % 60;
  const pad = (v) => String(v).padStart(2, '0');
  const pct = Math.min(100, Math.round((chest.elapsedMinutes / Math.max(1, chest.maxMinutes)) * 100));

  const card = el('section', undefined, 'panel v900-supply-card');
  const ribbon = el('div', undefined, 'v900-ornate-ribbon');
  ribbon.append(el('span', 'LƯƠNG THẢO HÀNH QUÂN', 'v900-ribbon-title'));
  card.append(ribbon);

  const heroRow = el('div', undefined, 'v900-supply-hero');
  const chestWrap = el('div', undefined, 'v900-chest-art-wrap');
  chestWrap.append(imgEl('assets/images/v900/supply_chest.webp', 'Rương Lương Thảo Hành Quân', 'v900-chest-img'));

  const rightCol = el('div', undefined, 'v900-supply-right');
  rightCol.append(el('div', `Tích Lũy Lương Thảo (Chương ${chest.chapter}/${MAX_STORY_CHAPTER})`, 'v900-supply-sub'));

  const track = el('div', undefined, 'v900-supply-track');
  const fill = el('div', undefined, 'v900-supply-fill');
  fill.style.width = `${pct}%`;
  const progTxt = el(
    'span',
    `${pad(hrs)}:${pad(mins)} / ${pad(chest.maxHours)}:00${chest.capped ? ' · ĐẦY' : ''}`,
    'v900-supply-time'
  );
  track.append(fill, progTxt);
  rightCol.append(track);

  const lootGrid = el('div', undefined, 'v900-loot-grid');
  for (const [art, val, lbl] of [
    ['assets/images/v900/loot_silver.webp', chest.silver.toLocaleString('vi-VN'), 'Bạc'],
    ['assets/images/v900/loot_herb.webp', String(chest.herb), 'Thảo Dược'],
    ['assets/images/v900/loot_ore.webp', String(chest.ore), 'Đá Rèn'],
    ['assets/images/v900/loot_xp.webp', chest.xp.toLocaleString('vi-VN'), 'Tu Vi']
  ]) {
    const tile = el('div', undefined, 'v900-loot-tile');
    const frame = el('div', undefined, 'v900-loot-art-box');
    frame.append(imgEl(art, lbl, 'v900-loot-img'));
    tile.append(frame, el('strong', val), el('small', lbl));
    lootGrid.append(tile);
  }
  rightCol.append(lootGrid);

  heroRow.append(chestWrap, rightCol);
  card.append(heroRow);

  const actions = el('div', undefined, 'v900-supply-actions');
  const claimBtn = btn(
    chest.canClaim ? 'Nhận Thưởng' : `Chờ ${chest.minClaimMinutes}p (${chest.elapsedMinutes}/${chest.minClaimMinutes}p)`,
    () => action('idle_claim'),
    !chest.canClaim,
    'v900-btn-crimson'
  );
  claimBtn.dataset.idleClaim = 'true';

  const quickBtn = btn(
    chest.canQuickClaim ? 'Thu Nhanh 2h' : '✓ Đã Thu Nhanh hôm nay',
    () => action('idle_quick_claim'),
    !chest.canQuickClaim,
    'v900-btn-jade'
  );
  quickBtn.dataset.idleQuickClaim = 'true';

  actions.append(claimBtn, quickBtn);
  card.append(actions);
  root.append(card);
}

export function renderElemTowersHub(app, root, { action }) {
  const s = app.model.session;
  const now = app.model.now();
  const w = ensureSideState(s, now);
  const busy = Boolean(s.storyProgress.pendingEncounter || w.dungeon);

  renderSupplyChestPanel(app, root, { action });

  const sec = el('section', undefined, 'panel v900-elem-hub');
  const ribbon = el('div', undefined, 'v900-ornate-ribbon');
  ribbon.append(el('span', 'NGŨ HÀNH KIẾM CÁC', 'v900-ribbon-title'));
  sec.append(
    ribbon,
    el('p', 'Khai Mở Kiếm Các · Ngũ Hành Sinh Khắc (Chủ Nhật mở cả 5 tháp)', 'v900-elem-subtitle')
  );

  const grid = el('div', undefined, 'v900-tower-grid');
  for (const t of ELEMENTAL_TOWERS) {
    const open = isElementalTowerOpen(t.element, now);
    const st = w.elemTowers?.[t.element] ?? { floor: 1, bestFloor: 0 };
    const eligibleCount = s.party.unlocked.filter((id) => {
      const def = COMPANIONS_BY_ID[id];
      if (!def) return false;
      const sect = s.adventure?.tactics?.affiliations?.[id] ?? def.sect;
      return (def.element ?? SECT_ELEMENT[sect]) === t.element;
    }).length;

    const card = el('article', undefined, `v900-tower-card ${open ? 'is-open' : 'is-locked'}`);
    card.dataset.elemTower = t.element;
    card.style.setProperty('--tower-color', t.color);

    const statusPill = el('span', open ? 'Đang Mở' : 'Khóa', `v900-tower-status ${open ? 'open' : 'locked'}`);
    const artWrap = el('div', undefined, 'v900-tower-art-wrap');
    artWrap.append(imgEl(TOWER_ART[t.element], t.name, 'v900-tower-art'));

    const info = el('div', undefined, 'v900-tower-info');
    info.append(
      imgEl(`assets/images/v910/elem_${t.element}.webp`, t.short, 'v900-tower-elem-img'),
      el('strong', t.short, 'v900-tower-short'),
      el('span', `Tầng ${st.floor}`, 'v900-tower-floor'),
      el('small', `${eligibleCount} tướng hệ`, 'v900-tower-roster')
    );

    const fightBtn = btn(
      open ? `Leo Tầng` : t.openLabel.split(' · ')[0],
      () =>
        app.run(() => {
          app.clearBattle();
          app.model.startElementalTower(t.element);
          app.enterBattle();
        }),
      busy || !open,
      open ? 'v900-tower-btn' : 'v900-tower-btn disabled'
    );

    card.append(statusPill, artWrap, info, fightBtn);
    grid.append(card);
  }
  sec.append(
    grid,
    el('p', 'Thưởng mốc mỗi 5 tầng: +1 Mảnh Vạn Năng · Đá Rèn · Thảo Dược', 'v900-elem-footer')
  );
  root.append(sec);
}

export function renderLabyrinthHub(app, root) {
  const s = app.model.session;
  const now = app.model.now();
  const w = ensureSideState(s, now);
  const lab = ensureLabyrinthState(s, now);
  const timer = labyrinthTimeRemaining(now);
  const busy = Boolean(s.storyProgress.pendingEncounter || w.dungeon);
  const selectable = new Set(selectableLabyrinthNodes(lab));

  const wrap = el('section', undefined, 'panel v900-lab-wrap');
  const header = el('div', undefined, 'v900-lab-top-banner');
  header.append(
    el('h3', `BÁT QUÁI TRẬN ĐỒ — Tầng ${lab.floor}/${lab.maxFloors}`),
    el('span', `⏳ ${timer.formatted}`, 'v900-lab-timer')
  );
  wrap.append(header);

  // Owned Relics Tray (Demo 2 circular medallions)
  const tray = el('div', undefined, 'v900-relic-tray');
  tray.append(el('div', 'Bảo Vật Đang Có', 'v900-tray-heading'));
  const trayIcons = el('div', undefined, 'v900-relic-medals');
  if (!lab.relics.length) {
    trayIcons.append(el('span', 'Thắng ải Phục Kích đầu tiên để chọn Bảo Vật cộng dồn!', 'v900-tray-empty'));
  } else {
    for (const rId of lab.relics) {
      const r = LABYRINTH_RELICS_BY_ID[rId];
      if (!r) continue;
      const med = el('div', undefined, `v900-medal-item rarity-${r.rarity}`);
      med.title = `${r.name} (${r.rarityLabel}): ${r.desc}`;
      med.append(
        imgEl(relicMedallionArt(r), r.name, 'v900-medal-img'),
        el('span', r.name, 'v900-medal-name')
      );
      trayIcons.append(med);
    }
  }
  tray.append(trayIcons);
  wrap.append(tray);

  // Scroll Map (Demo 2 antique ink-wash scroll with stone-pedestal nodes)
  if (lab.completed) {
    const done = el('div', undefined, 'v900-lab-done');
    done.append(
      el('h4', 'ĐÃ PHÁ GIẢI TRỌN VẸN 3 TẦNG BÁT QUÁI TRẬN ĐỒ!'),
      el('p', `Chu kỳ mới sẽ tự động mở sau ${timer.formatted}.`, 'hint')
    );
    wrap.append(done);
  } else {
    const scroll = el('div', undefined, 'v900-scroll-map');
    for (let rowIdx = 4; rowIdx >= 0; rowIdx--) {
      const rowNodes = lab.nodes.filter((n) => n.row === rowIdx);
      const rowEl = el('div', undefined, `v900-lab-row row-${rowIdx}`);
      for (const nd of rowNodes) {
        const meta = LABYRINTH_NODE_META[nd.type] ?? LABYRINTH_NODE_META.ambush;
        const cleared = lab.clearedNodes.includes(nd.id);
        const canGo = selectable.has(nd.id) && !busy;
        const isCurrent = lab.lastNodeId === nd.id;

        const nodeBtn = btn(
          '',
          () =>
            app.run(() => {
              if (meta.combat) app.clearBattle();
              const started = app.model.chooseLabyrinthNode(nd.id);
              if (started) app.enterBattle();
              else app.render();
            }),
          !canGo,
          `v900-lab-node type-${nd.type}${cleared ? ' is-cleared' : ''}${canGo ? ' is-selectable' : ''}${isCurrent ? ' is-current' : ''}`
        );
        nodeBtn.dataset.labNode = nd.id;
        nodeBtn.title = meta.desc;

        const artBox = el('div', undefined, 'v900-node-art-box');
        artBox.append(imgEl(NODE_ART[nd.type] ?? NODE_ART.ambush, meta.label, 'v900-node-art'));
        if (cleared) artBox.append(el('span', '✓', 'v900-node-check'));

        const plaque = el('span', meta.label, `v900-node-plaque type-${nd.type}`);
        nodeBtn.append(artBox, plaque);
        rowEl.append(nodeBtn);
      }
      scroll.append(rowEl);
    }
    wrap.append(scroll);
  }

  // Pending Interactive Overlay: Relic Draft / Mercenary Recruit / Merchant (Demo 2 ornate 3-card tray)
  if (lab.pendingRelics?.length) {
    const pickBox = el('div', undefined, 'v900-draft-box');
    pickBox.append(el('div', 'CHỌN 1 BẢO VẬT', 'v900-draft-ribbon'));
    const cards = el('div', undefined, 'v900-draft-grid');
    lab.pendingRelics.forEach((rId, idx) => {
      const r = LABYRINTH_RELICS_BY_ID[rId];
      if (!r) return;
      const high = r.rarity === 'epic' || r.rarity === 'legendary' ? ' v920-rarity-high' : '';
      const c = el('div', undefined, `v900-draft-card rarity-${r.rarity} v920-card-reveal${high}`);
      c.style.setProperty('--v920-delay', `${idx * 70}ms`);
      const artFrame = el('div', undefined, 'v900-draft-art-wrap');
      artFrame.append(imgEl(relicCardArt(r), r.name, 'v900-draft-art'));
      c.append(
        artFrame,
        el('strong', r.name, 'v900-draft-title'),
        el('p', r.desc, 'v900-draft-desc'),
        el('span', r.rarityLabel, `v900-rarity-tag rarity-${r.rarity}`),
        btn('CHỌN', () => app.run(() => {
          app.model.pickLabyrinthRelic(r.id);
          app.render();
        }), false, 'v900-btn-draft')
      );
      cards.append(c);
    });
    pickBox.append(cards);
    wrap.append(pickBox);
  } else if (lab.pendingRecruit?.length) {
    const pickBox = el('div', undefined, 'v900-draft-box');
    pickBox.append(el('div', 'CHIÊU MỘ TẠM — MƯỢN CAO THỦ', 'v900-draft-ribbon'));
    const cards = el('div', undefined, 'v900-draft-grid');
    lab.pendingRecruit.forEach((compId, idx) => {
      const comp = COMPANIONS_BY_ID[compId];
      if (!comp) return;
      const c = el('div', undefined, 'v900-draft-card rarity-legendary v920-card-reveal v920-rarity-high');
      c.style.setProperty('--v920-delay', `${idx * 70}ms`);
      const artFrame = el('div', undefined, 'v900-draft-art-wrap');
      if (comp.portrait) artFrame.append(imgEl(portraitURL(comp.portrait), comp.name, 'v900-draft-art'));
      c.append(
        artFrame,
        el('strong', comp.name, 'v900-draft-title'),
        el('p', `${comp.role ?? 'Cao thủ'} · Bậc ${comp.tier ?? 4}`, 'v900-draft-desc'),
        el('span', comp.element ?? SECT_ELEMENT[comp.sect] ?? 'Giang hồ', 'v900-rarity-tag rarity-legendary'),
        btn('MƯỢN TẠM', () => app.run(() => {
          app.model.pickLabyrinthMercenary(comp.id);
          app.render();
        }), false, 'v900-btn-draft')
      );
      cards.append(c);
    });
    pickBox.append(cards);
    wrap.append(pickBox);
  } else if (lab.pendingMerchant?.length) {
    const pickBox = el('div', undefined, 'v900-draft-box');
    pickBox.append(el('div', 'THƯƠNG NHÂN BÍ ẨN', 'v900-draft-ribbon'));
    const cards = el('div', undefined, 'v900-draft-grid');
    for (const offer of lab.pendingMerchant) {
      const r = offer.kind === 'relic' ? LABYRINTH_RELICS_BY_ID[offer.id] : null;
      const c = el('div', undefined, `v900-draft-card rarity-${r?.rarity ?? 'epic'}`);
      const artFrame = el('div', undefined, 'v900-draft-art-wrap');
      artFrame.append(imgEl(r ? relicCardArt(r) : 'assets/images/v900/relic_lien_hoa.webp', r?.name ?? offer.name, 'v900-draft-art'));
      c.append(
        artFrame,
        el('strong', r?.name ?? offer.name, 'v900-draft-title'),
        el('p', r?.desc ?? offer.desc, 'v900-draft-desc'),
        el('span', offer.cost > 0 ? `${offer.cost} bạc` : 'Miễn phí', `v900-rarity-tag rarity-${r?.rarity ?? 'epic'}`),
        btn(offer.cost > 0 ? `MUA (${offer.cost})` : 'NHẬN', () => app.run(() => {
          app.model.buyLabyrinthMerchant(offer.id);
          app.render();
        }), false, 'v900-btn-draft')
      );
      cards.append(c);
    }
    pickBox.append(cards);
    wrap.append(pickBox);
  }

  // Bottom Persistent Team Strip with REAL Hero/Companion Portraits + HP/Nộ bars (Demo 2 bottom bar)
  const squadStrip = el('div', undefined, 'v900-lab-squad');
  const ids = ['hero', ...(s.party?.active ?? []), ...(lab.mercenaries ?? [])];
  const seen = new Set();
  for (const id of ids) {
    if (seen.has(id)) continue;
    seen.add(id);
    const isHero = id === 'hero';
    const comp = isHero ? null : COMPANIONS_BY_ID[id];
    const name = isHero ? s.hero.name : (comp?.name ?? id);
    const avSrc = isHero
      ? portraitURL(heroAppearance(s)?.portrait ?? 'assets/images/hero/modern.webp')
      : (comp?.portrait ? portraitURL(comp.portrait) : null);
    const hpRatio = typeof lab.hpMap?.[id] === 'number' ? lab.hpMap[id] : 1;
    const en = lab.energyMap?.[id] ?? 0;

    const pill = el('div', undefined, `v900-squad-unit${hpRatio <= 0 ? ' is-dead' : ''}`);
    const avRing = el('div', undefined, 'v900-squad-ring');
    if (avSrc) avRing.append(imgEl(avSrc, name, 'v900-squad-avatar'));
    const hpBar = el('div', undefined, 'v900-mini-bar');
    const hpFill = el('div', undefined, 'v900-mini-hp');
    hpFill.style.width = `${Math.round(hpRatio * 100)}%`;
    hpBar.append(hpFill);
    const enBar = el('div', undefined, 'v900-mini-bar');
    const enFill = el('div', undefined, 'v900-mini-en');
    enFill.style.width = `${Math.min(100, Math.round(en))}%`;
    enBar.append(enFill);
    pill.append(avRing, hpBar, enBar);
    pill.title = `${name} · HP ${Math.round(hpRatio * 100)}% · Nộ ${Math.round(en)}`;
    squadStrip.append(pill);
  }
  wrap.append(squadStrip);

  root.append(wrap);
}
