import { renderSupplyChestPanel } from './V900ActivitiesUI.js';
import {
  ESCORT_EVENTS,
  ARENA_RANKS,
  DUNGEON_MERCHANT_OFFERS,
  TEAM_FORMATIONS,
  TOWER_BOSSES,
  TOWER_MILESTONES,
  DISPATCH_MISSIONS,
  CAMP_RECIPES
} from '../data/SideActivitiesData.js';
import {
  ensureSideState,
  currentArenaRule,
  arenaRankFor,
  activeBountiesFor,
  isDispatchReady,
  computeIdleChest
} from '../core/SideActivities.js';
import { COMPANIONS_BY_ID } from '../data/CompanionsData.js';
import { LOCAL_LORE } from '../data/WorldData.js';
import { calendar, count } from '../core/WorldProgress.js';

const el = (tag, text, className) => {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (className) e.className = className;
  return e;
};
const btn = (label, onClick, disabled = false, className = '') => {
  const b = el('button', label, className || undefined);
  b.type = 'button';
  b.disabled = disabled;
  b.onclick = onClick;
  return b;
};
const banner = (imgSrc, title, subtitle) => {
  const wrap = el('div', undefined, 'side-hero-banner');
  const img = el('img');
  img.src = imgSrc;
  img.alt = title;
  img.loading = 'lazy';
  img.decoding = 'async';
  const overlay = el('div', undefined, 'side-hero-overlay');
  overlay.append(el('strong', title), el('small', subtitle));
  wrap.append(img, overlay);
  return wrap;
};

export function renderEscort3Stage(app, root, { action, fight }) {
  const s = app.model.session;
  const w = ensureSideState(s, app.model.now());
  const p = el('section', undefined, 'panel side-activity-panel');
  p.append(
    banner(
      'assets/images/chapters7/chapter06.webp',
      'Tiêu Cục Thanh Khê · 3 Chặng',
      `Còn ${Math.max(0, 2 - w.daily.escorts)}/2 chuyến hôm nay · Chọn tuyến → Xử lý biến cố → Thủ tiêu`
    )
  );

  const j = w.escortJourney;
  if (!j) {
    const reserves = s.party.unlocked.filter((id) => !s.party.active.includes(id));
    let selectedGuard = reserves[0] ?? '';
    const guardRow = el('div', undefined, 'side-inline-row');
    guardRow.append(el('label', 'Đồng hành dự bị áp tiêu (+25 bạc, +1 quặng, +6 Thân Mật):'));
    const sel = el('select', undefined, 'side-select');
    const noneOpt = el('option', 'Không thuê (chỉ dùng đội chính)');
    noneOpt.value = '';
    sel.append(noneOpt);
    for (const cid of reserves) {
      const c = COMPANIONS_BY_ID[cid];
      const o = el('option', `${c?.name ?? cid} (${c?.sect ?? 'Tự do'})`);
      o.value = cid;
      if (cid === selectedGuard) o.selected = true;
      sel.append(o);
    }
    sel.onchange = () => {
      selectedGuard = sel.value;
    };
    guardRow.append(sel);
    p.append(guardRow);

    const actions = el('div', undefined, 'side-btn-grid');
    actions.append(
      btn(
        'Chặng 1 · Đường Quan (cọc 10 → thưởng 75+ bạc)',
        () => action('escort_prepare', { route: 'safe', guardId: selectedGuard || null }),
        w.daily.escorts >= 2
      ),
      btn(
        'Chặng 1 · Đường Tắt U Minh (cọc 20 → thưởng 150+ bạc)',
        () => action('escort_prepare', { route: 'fast', guardId: selectedGuard || null }),
        w.daily.escorts >= 2
      )
    );
    p.append(actions);
    root.append(p);
    return;
  }

  // Progress pills
  const steps = el('div', undefined, 'side-step-pills');
  steps.append(
    el('span', '1. Xuất phát ✓', 'side-pill done'),
    el('span', `2. Biến cố đường đi${j.stage > 2 ? ' ✓' : ''}`, j.stage === 2 ? 'side-pill active' : 'side-pill done'),
    el('span', '3. Giao chiến thủ tiêu', j.stage === 3 ? 'side-pill active' : 'side-pill')
  );
  p.append(steps);

  if (j.stage === 2) {
    const ev = ESCORT_EVENTS.find((e) => e.id === j.eventId) ?? ESCORT_EVENTS[0];
    const box = el('div', undefined, 'side-event-box');
    box.append(el('h3', `Biến cố Chặng 2: ${ev.title}`), el('p', ev.desc, 'hint'));
    const grid = el('div', undefined, 'side-choice-list');
    for (const c of ev.choices) {
      const card = el('button', undefined, 'side-choice-card');
      card.type = 'button';
      card.append(el('strong', c.label), el('span', c.desc));
      card.onclick = () => action('escort_choose_event', c.id);
      grid.append(card);
    }
    box.append(grid);
    p.append(box);
  } else if (j.stage === 3) {
    const box = el('div', undefined, 'side-event-box');
    box.append(
      el('h3', 'Chặng 3 · Trận Thủ Tiêu Cuối Cùng'),
      el('p', `Đã chọn: ${j.choiceLabel ?? 'Tiến thẳng'} · Thưởng thêm dự kiến: ${j.bonusSilver >= 0 ? '+' : ''}${j.bonusSilver} bạc${j.bonusOre ? `, +${j.bonusOre} quặng` : ''}${j.bonusHerb ? `, +${j.bonusHerb} thảo dược` : ''}.`, 'hint'),
      btn('Xuất trận bảo vệ xe tiêu!', () => fight(() => app.model.startEscortStage3()), false, 'primary-cta')
    );
    p.append(box);
  }
  p.append(btn('Hủy chuyến tiêu (mất cọc)', () => action('escort_cancel')));
  root.append(p);
}

export function renderArenaEnhanced(app, root, { action, fight, run }) {
  const s = app.model.session;
  const w = ensureSideState(s, app.model.now());
  const { week } = calendar(app.model.now());
  const rule = currentArenaRule(week);
  const rank = arenaRankFor(w.arenaPoints ?? 0);
  const nextRank = ARENA_RANKS.find((r) => r.minPoints > (w.arenaPoints ?? 0));

  const header = el('section', undefined, 'panel side-activity-panel');
  header.append(
    banner(
      'assets/images/chapters7/chapter11.webp',
      `Võ Lâm Đại Hội · Hạng ${rank.name}`,
      `${w.arenaPoints ?? 0} điểm${nextRank ? ` / ${nextRank.minPoints} lên ${nextRank.name}` : ' · Đỉnh cao Giang Hồ'} · +45 điểm mỗi trận thắng`
    )
  );

  // Weekly rotating rule
  const ruleBox = el('div', undefined, 'side-rule-banner');
  ruleBox.append(
    el('strong', `Luật Tuần Này: ${rule.name}`),
    el('p', rule.desc, 'hint')
  );
  header.append(ruleBox);

  // Rank ladder milestones
  const ladder = el('div', undefined, 'side-milestone-strip');
  for (const r of ARENA_RANKS) {
    const reached = (w.arenaPoints ?? 0) >= r.minPoints;
    const claimed = w.arenaRankClaimed.includes(r.id);
    const chip = el('div', undefined, `side-milestone-card ${claimed ? 'claimed' : reached ? 'ready' : ''}`);
    chip.append(
      el('strong', r.name),
      el('small', `${r.minPoints} đ · ${r.silver} bạc`),
      claimed
        ? el('span', 'Đã nhận ✓', 'side-tag-done')
        : btn(reached ? 'Nhận thưởng' : 'Chưa đạt', () => action('arena_claim_rank', r.id), !reached)
    );
    ladder.append(chip);
  }
  header.append(ladder);

  // AI opponents + imported teams
  const oppGrid = el('div', undefined, 'side-btn-grid');
  for (let i = 0; i < 3; i++) {
    oppGrid.append(
      btn(
        `Đấu đội AI bản địa ${i + 1}${w.weekly.arenaClaims.includes('npc_' + i) ? ' · đã nhận thưởng tuần' : ' · +45đ & thưởng tuần'}`,
        () => fight(() => app.model.startArena('npc_' + i))
      )
    );
  }
  header.append(oppGrid);

  for (const entry of w.arena) {
    const row = el('div', undefined, 'opponent-row');
    row.append(
      el('strong', `${entry.team.name} · cấp ${entry.team.level} · ${entry.team.active.length + 1} người`),
      btn('Thi đấu', () => fight(() => app.model.startArena(entry.id))),
      btn('Xóa', () => run(() => app.model.removeOpponent(entry.id)))
    );
    header.append(row);
  }
  root.append(header);

  // Share DV1 codes
  const codes = el('section', undefined, 'panel');
  codes.append(
    el('h2', 'Chia sẻ mã đội hình DV1'),
    el('p', 'Xuất mã đội hình để bạn bè nhập và cho AI đấu thử với đội của bạn.', 'hint')
  );
  const output = el('textarea');
  output.readOnly = true;
  output.rows = 2;
  codes.append(
    btn('Tạo mã đội hình', () =>
      run(() => {
        output.value = app.model.exportTeam();
        output.focus();
        output.select();
        app.toast('Đã tạo mã đội hình DV1.');
      })
    ),
    output
  );
  const input = el('textarea');
  input.maxLength = 24000;
  input.rows = 2;
  input.placeholder = 'Dán mã DV1…';
  codes.append(input, btn('Nhập đối thủ', () => run(() => app.model.importTeam(input.value))));
  root.append(codes);
}

export function renderGuildFormations(app, root, { action }) {
  const s = app.model.session;
  const w = ensureSideState(s, app.model.now());
  const level = Math.min(20, w.guild.contributions);
  const cost = 40 + level * 35;
  const ore = 1 + Math.floor(level / 5);

  const p = el('section', undefined, 'panel side-activity-panel');
  p.append(
    banner(
      'assets/images/scenes/tran_phap_vo_dao.webp',
      'Võ Đạo Các · Trận Pháp Toàn Đội',
      `Nội công Main bậc ${level}/20 (+${(level * 1.5).toFixed(1)}% HP, +${level}% Công) · Trận pháp áp dụng cả 6 tướng`
    )
  );
  p.append(
    btn(
      `Đột phá Võ Đạo Main (${level}/20) · ${cost} bạc + ${ore} quặng`,
      () => action('martial_train'),
      level >= 20 || count(s, 'silver') < cost || count(s, 'ore') < ore || Boolean(s.storyProgress.pendingEncounter) || Boolean(w.dungeon)
    )
  );

  const activeDef = TEAM_FORMATIONS.find((f) => f.id === w.activeFormation);
  p.append(
    el(
      'p',
      activeDef
        ? `Trận pháp đang kích hoạt: ${activeDef.name} (Bậc ${w.formations[activeDef.id]}/${activeDef.maxLevel})`
        : 'Chưa kích hoạt Trận pháp toàn đội. Mở khóa bên dưới để tăng sức mạnh cho cả 6 tướng!',
      'hint'
    )
  );

  const grid = el('div', undefined, 'side-card-grid');
  for (const f of TEAM_FORMATIONS) {
    const lv = w.formations[f.id] ?? 0;
    const isActive = w.activeFormation === f.id && lv > 0;
    const upSilver = f.unlockCost + lv * 55;
    const upOre = 2 + lv * 2;
    const card = el('article', undefined, `side-feature-card ${isActive ? 'is-active' : ''}`);
    card.append(
      el('h3', `${f.name} · Bậc ${lv}/${f.maxLevel}`),
      el('small', f.roleHint, 'side-kicker'),
      el('p', f.desc, 'hint')
    );
    const row = el('div', undefined, 'side-card-actions');
    if (lv < f.maxLevel) {
      row.append(
        btn(
          `${lv === 0 ? 'Mở khóa' : 'Nâng bậc'} (${upSilver} bạc + ${upOre} quặng)`,
          () => action('formation_upgrade', f.id),
          count(s, 'silver') < upSilver || count(s, 'ore') < upOre
        )
      );
    }
    if (lv > 0) {
      row.append(
        btn(
          isActive ? 'Đang kích hoạt ✓' : 'Kích hoạt trận này',
          () => action('formation_select', f.id),
          isActive
        )
      );
    }
    card.append(row);
    grid.append(card);
  }
  p.append(grid);
  root.append(p);
}

export function renderBountyAndNews(app, root, { action, fight }) {
  const s = app.model.session;
  const w = ensureSideState(s, app.model.now());
  const p = el('section', undefined, 'panel side-activity-panel');
  p.append(
    banner(
      'assets/images/scenes/uy_thac_giang_ho.webp',
      'Tụ Quán Nghe Tin & Bảng Truy Nã',
      `Đã nghe ${w.newsRead.length}/${LOCAL_LORE.length} tin đồn · Nghe thêm tin để mở khóa thêm lệnh truy nã mỗi ngày`
    )
  );
  p.append(
    btn(
      `Nghe tin đồn quán trà (2 bạc) · ${w.newsRead.length}/${LOCAL_LORE.length}`,
      () => action('news'),
      w.newsRead.length >= LOCAL_LORE.length
    )
  );

  const bounties = activeBountiesFor(s);
  const grid = el('div', undefined, 'side-card-grid');
  for (const b of bounties) {
    const done = w.bountiesDone.includes(b.id);
    const card = el('article', undefined, `side-feature-card ${done ? 'is-done' : ''}`);
    card.append(
      el('h3', b.name),
      el('small', b.kind === 'combat' ? `Truy nã chiến đấu · Cấp ${b.level}` : 'Tin mật kho báu', 'side-kicker'),
      el('p', b.desc, 'hint'),
      el('p', `Thưởng: +${b.silver} bạc · +${b.ore} quặng · +${b.herb} thảo dược · +${b.xp} XP`, 'side-reward-line'),
      done
        ? el('span', 'Đã hoàn thành hôm nay ✓', 'side-tag-done')
        : b.kind === 'combat'
          ? btn('Nhận lệnh & Xuất chiến', () => fight(() => app.model.startBounty(b.id)))
          : btn('Thu thập manh mối', () => action('bounty_claim_intel', b.id))
    );
    grid.append(card);
  }
  p.append(grid);
  root.append(p);
}

export function renderEndlessTower(app, root, { action, fight }) {
  const s = app.model.session;
  const w = ensureSideState(s, app.model.now());
  const fl = w.tower.floor ?? 1;
  const best = w.tower.bestFloor ?? 0;
  const isBoss = fl % 5 === 0;
  const boss = TOWER_BOSSES[Math.floor((fl - 1) / 5) % TOWER_BOSSES.length];

  const p = el('section', undefined, 'panel side-activity-panel');
  p.append(
    banner(
      'assets/images/scenes/thong_thien_thap.webp',
      `Thông Thiên Tháp · Tầng ${fl}`,
      `Kỷ lục cao nhất: Tầng ${best} · Mỗi 5 tầng gặp Trấn Thủ & mở rương mốc đặc biệt`
    )
  );

  const nextBox = el('div', undefined, 'side-event-box');
  nextBox.append(
    el('h3', isBoss ? `Tầng ${fl} · BOSS TRẤN THỦ: ${boss.name}` : `Tầng ${fl} · Thử Thách Vô Tận`),
    el(
      'p',
      `Thưởng tầng này: +${25 + fl * 8 + (isBoss ? 45 : 0)} bạc, +${isBoss ? 3 : 1} quặng, +${55 + fl * 14 + (isBoss ? 60 : 0)} XP. Leo tháp không tốn lượt ngày!`,
      'hint'
    ),
    btn(`Khiêu chiến Tầng ${fl}`, () => fight(() => app.model.startTower()), false, 'primary-cta')
  );
  p.append(nextBox);

  const strip = el('div', undefined, 'side-milestone-strip');
  for (const m of TOWER_MILESTONES) {
    const reached = best >= m.floor;
    const claimed = w.tower.claimedMilestones.includes(m.floor);
    const card = el('div', undefined, `side-milestone-card ${claimed ? 'claimed' : reached ? 'ready' : ''}`);
    card.append(
      el('strong', `Tầng ${m.floor}`),
      el('small', `${m.silver} bạc · Đồ bậc ${m.gearTier}`),
      claimed
        ? el('span', 'Đã mở ✓', 'side-tag-done')
        : btn(reached ? 'Mở rương' : 'Chưa đạt', () => action('tower_claim_milestone', m.floor), !reached)
    );
    strip.append(card);
  }
  p.append(strip);
  root.append(p);
}

export function renderCompanionDispatch(app, root, { action }) {
  const s = app.model.session;
  const now = app.model.now();
  const w = ensureSideState(s, now);
  const busyIds = new Set(w.dispatches.flatMap((d) => d.companionIds));
  const reserves = s.party.unlocked.filter((id) => !s.party.active.includes(id) && !busyIds.has(id));

  const p = el('section', undefined, 'panel side-activity-panel');
  p.append(
    banner(
      'assets/images/scenes/uy_thac_giang_ho.webp',
      'Phái Cử Đồng Hành · Ủy Thác Giang Hồ',
      `Đang chạy ${w.dispatches.length}/3 đội · Hoàn thành tự động sau khi thắng 2–3 trận bất kỳ hoặc hết thời gian`
    )
  );

  // Active dispatches
  if (w.dispatches.length) {
    const activeBox = el('div', undefined, 'side-card-grid');
    for (const d of w.dispatches) {
      const m = DISPATCH_MISSIONS.find((x) => x.id === d.missionId);
      const ready = isDispatchReady(d, now);
      const remMin = Math.max(0, Math.ceil((d.readyAt - now) / 60000));
      const names = d.companionIds.map((id) => COMPANIONS_BY_ID[id]?.name ?? id).join(', ');
      const card = el('article', undefined, `side-feature-card ${ready ? 'is-active' : ''}`);
      card.append(
        el('h3', m?.name ?? d.missionId),
        el('p', `Đội phái cử: ${names}${d.matched ? ' · ⭐ Khớp hệ phái (+40% thưởng)' : ''}`, 'hint'),
        el('p', ready ? 'Đã hoàn thành!' : `Tiến độ: ${d.stepsDone}/${d.stepsRequired} trận thắng (hoặc còn ${remMin} phút)`, 'side-reward-line'),
        btn(ready ? 'Thu hoạch thưởng' : 'Đang thực hiện…', () => action('dispatch_claim', d.id), !ready)
      );
      activeBox.append(card);
    }
    p.append(activeBox);
  }

  // Available missions
  if (!reserves.length) {
    p.append(el('p', 'Hiện không còn đồng hành dự bị rảnh rỗi. Hãy chiêu mộ thêm hoặc chờ đội phái cử trở về.', 'hint'));
  } else {
    const grid = el('div', undefined, 'side-card-grid');
    for (const m of DISPATCH_MISSIONS) {
      const running = w.dispatches.some((d) => d.missionId === m.id);
      const card = el('article', undefined, 'side-feature-card');
      card.append(
        el('h3', m.name),
        el('small', `Ưu tiên hệ phái ${m.requiredSect} (+40% thưởng) · ${m.battlesRequired} trận thắng hoặc ${m.durationMin}p`, 'side-kicker'),
        el('p', m.desc, 'hint'),
        el('p', `Thưởng gốc: +${m.rewards.silver} bạc${m.rewards.ore ? `, +${m.rewards.ore} quặng` : ''}${m.rewards.herb ? `, +${m.rewards.herb} thảo dược` : ''}, +${m.rewards.affinity} Thân Mật`, 'side-reward-line')
      );
      if (!running && w.dispatches.length < 3) {
        // Auto-suggest best matching reserve companion + let user pick
        const sorted = [...reserves].sort((a, b) => {
          const ma = COMPANIONS_BY_ID[a]?.sect === m.requiredSect ? 0 : 1;
          const mb = COMPANIONS_BY_ID[b]?.sect === m.requiredSect ? 0 : 1;
          return ma - mb;
        });
        let pickId = sorted[0];
        const sel = el('select', undefined, 'side-select');
        for (const cid of sorted) {
          const c = COMPANIONS_BY_ID[cid];
          const matchTag = c?.sect === m.requiredSect ? ' ⭐ +40%' : '';
          const opt = el('option', `${c?.name ?? cid} (${c?.sect ?? 'Tự do'})${matchTag}`);
          opt.value = cid;
          sel.append(opt);
        }
        sel.onchange = () => {
          pickId = sel.value;
        };
        card.append(
          sel,
          btn('Phái cử ngay', () => action('dispatch_start', { missionId: m.id, companionIds: [pickId] }))
        );
      } else {
        card.append(el('span', running ? 'Đang có đội thực hiện' : 'Đã đầy 3/3 đội', 'hint'));
      }
      grid.append(card);
    }
    p.append(grid);
  }
  root.append(p);
}

export function renderCampKitchen(app, root, { action }) {
  const s = app.model.session;
  const w = ensureSideState(s, app.model.now());
  const p = el('section', undefined, 'panel side-activity-panel');
  p.append(
    banner(
      'assets/images/scenes/bep_lua_doanh_trai.webp',
      'Bếp Lửa Doanh Trại · Nấu Ăn & Tiệc Rượu',
      `Cá: ${count(s, 'food_fish')} · Thảo dược: ${count(s, 'herb')} · Bạc: ${count(s, 'silver')} · Mời đồng hành tăng Thân Mật hoặc buff toàn đội`
    )
  );

  if (w.campMealBuff) {
    p.append(el('p', `Lương thực đang kích hoạt cho trận tới: ${w.campMealBuff.name} (${w.campMealBuff.label})`, 'side-rule-banner'));
  }

  let targetComp = s.party.unlocked[0] ?? '';
  if (s.party.unlocked.length) {
    const pickRow = el('div', undefined, 'side-inline-row');
    pickRow.append(el('label', 'Chọn đồng hành mời dự tiệc (+Thân Mật):'));
    const sel = el('select', undefined, 'side-select');
    for (const cid of s.party.unlocked) {
      const c = COMPANIONS_BY_ID[cid];
      const aff = s.companionsAffinity?.[cid] ?? 0;
      const opt = el('option', `${c?.name ?? cid} (${c?.sect ?? 'Tự do'}) · Thân mật ${aff}/100`);
      opt.value = cid;
      sel.append(opt);
    }
    sel.onchange = () => {
      targetComp = sel.value;
    };
    pickRow.append(sel);
    p.append(pickRow);
  }

  const grid = el('div', undefined, 'side-card-grid');
  for (const r of CAMP_RECIPES) {
    const owned = count(s, r.id);
    const canCook = Object.entries(r.cost).every(([id, q]) => count(s, id) >= q);
    const costLabel = Object.entries(r.cost)
      .map(([id, q]) => `${q} ${id === 'silver' ? 'bạc' : id === 'herb' ? 'thảo dược' : id === 'food_fish' ? 'cá' : id}`)
      .join(' + ');
    const card = el('article', undefined, 'side-feature-card');
    card.append(
      el('h3', `${r.name} (Có: ${owned})`),
      el('small', `Nguyên liệu: ${costLabel} · Hợp phái: ${r.preferredSects.slice(0, 3).join(', ')}`, 'side-kicker'),
      el('p', r.desc, 'hint')
    );
    const row = el('div', undefined, 'side-card-actions');
    row.append(btn('Nấu món', () => action('kitchen_cook', r.id), !canCook));
    if (owned > 0) {
      if (targetComp) {
        row.append(btn(`Mời tiệc (+${r.affinity} TM)`, () => action('kitchen_feast', { recipeId: r.id, companionId: targetComp })));
      }
      row.append(btn('Ăn buff trận sau', () => action('kitchen_set_meal', r.id), Boolean(w.campMealBuff)));
    }
    card.append(row);
    grid.append(card);
  }
  p.append(grid);
  root.append(p);
}

export function renderDungeonMerchant(app, container, d, { action }) {
  const box = el('div', undefined, 'side-merchant-box');
  box.append(
    el('h3', `Thương Nhân Bí Cảnh · Xu hiện có: ${d.coins ?? 0}`),
    el('p', 'Dùng Xu Bí Cảnh kiếm được sau mỗi tầng để mua hồi phục hoặc bùa tăng sức mạnh.', 'hint')
  );
  const grid = el('div', undefined, 'side-btn-grid');
  for (const offer of DUNGEON_MERCHANT_OFFERS) {
    grid.append(
      btn(
        `${offer.name} (${offer.cost} Xu) — ${offer.desc}`,
        () => action('dungeon_merchant_buy', offer.id),
        (d.coins ?? 0) < offer.cost
      )
    );
  }
  box.append(grid);
  container.append(box);
}

export function renderIdleChestCard(app, root, { action }) {
  renderSupplyChestPanel(app, root, { action });
}
