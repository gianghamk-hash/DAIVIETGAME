/**
 * DAIVIETGAME v2.58.0 — Modular Codex, Sổ Án Giang Hồ, Ending Gallery & NG+ View
 * Extracted from src/main.js to keep main orchestration lean and maintainable.
 */
import { ENDING_META, UI_ICONS, karmaTitle, resolveStoryEnding } from '../data/rpgSystems.js';
import { ACHIEVEMENTS, FISH_TABLE, SUBMAP_TREASURES } from '../data/sideActivities.js';
import { getUnlockedCasebook } from '../data/CasebookData.js';

export const NG_PLUS_MAX_CYCLE = 5;

const ENDING_HINTS = Object.freeze({
  actor: 'Chọn lối trở về nhà ở ngã rẽ Trăng Máu (Hồi D23H18) và hoàn thành Chương 28.',
  justice: 'Ở lại Đại Việt và giữ Đạo Nghiệp Chính Nghĩa (≥ +12 Đạo) khi phá đảo Chương 28.',
  wealth: 'Ở lại Đại Việt với Đạo Nghiệp Quyền Mưu (≤ +2 Đạo) khi phá đảo Chương 28.',
  retire: 'Ở lại Đại Việt với Đạo Nghiệp Cân Bằng (+3 đến +11 Đạo) khi phá đảo Chương 28.',
});

export function canStartNewGamePlus(save, maxChapter = 1) {
  const cycle = Math.max(0, Number(save?.ngPlusCycle || 0));
  if (cycle >= NG_PLUS_MAX_CYCLE) return false;
  if (cycle > 0) {
    // Once inside an NG+ cycle, must clear up to Ch.28 in this cycle before launching NG+(cycle+1)
    return maxChapter >= 28;
  }
  return maxChapter >= 28 || (Array.isArray(save?.unlockedEndings) && save.unlockedEndings.length > 0);
}

export function renderCodexAndCasebookDrawer({
  drawerTitle,
  drawerBody,
  save,
  subTab,
  setSubTab,
  maxChapter,
  totalEpisodes,
  totalCompanions,
  totalGear,
  statChip,
  onClaimAchievement,
  onReplayEnding,
  onStartNgPlus,
}) {
  const activeTab = ['ach', 'casebook', 'endings'].includes(subTab) ? subTab : 'ach';
  const maxEp = Math.max(save.epIndex || 0, save.maxEpIndex || 0);
  const cb = getUnlockedCasebook(maxChapter, Boolean(save.unlockAllRegions));
  const unlockedEndings = Array.isArray(save.unlockedEndings) ? save.unlockedEndings : [];
  const ngCycle = Math.max(0, Number(save.ngPlusCycle || 0));

  drawerTitle.textContent = activeTab === 'casebook'
    ? `Sổ Án Giang Hồ (${cb.clues.length}/${cb.totalClues})`
    : activeTab === 'endings'
      ? `Kết Cục & Tái Xuất (${unlockedEndings.length}/4)`
      : 'Đồ Giám & Thành Tựu';

  // Sub-tab bar
  const tabsBar = document.createElement('div');
  tabsBar.className = 'subtab-bar';
  const tabDefs = [
    ['ach', 'Thành Tựu'],
    ['casebook', `Sổ Án (${cb.clues.length}/${cb.totalClues})`],
    ['endings', `Kết Cục (${unlockedEndings.length}/4)`],
  ];
  for (const [key, label] of tabDefs) {
    const tb = document.createElement('button');
    tb.type = 'button';
    tb.className = `subtab-btn${activeTab === key ? ' active' : ''}`;
    tb.textContent = label;
    tb.addEventListener('click', () => setSubTab(key));
    tabsBar.appendChild(tb);
  }
  drawerBody.appendChild(tabsBar);

  if (activeTab === 'ach') {
    const stat = document.createElement('div');
    stat.className = 'card-row';
    stat.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.codex}" class="card-thumb-ic" alt="" /><div><h3>${karmaTitle(save.karma)}${ngCycle > 0 ? ` · NG+${ngCycle}` : ''}</h3><div class="stat-chip-row">${statChip(UI_ICONS.scroll, `${maxEp}/${totalEpisodes}`)}${statChip(UI_ICONS.roster, `${save.recruited.length}/${totalCompanions}`)}${statChip(UI_ICONS.bag, `${save.ownedGear.length}/${totalGear}`)}${statChip(UI_ICONS.fish, `${save.sideStats.fishCaught.length}/${FISH_TABLE.length}`)}${statChip(UI_ICONS.chest, `${(save.openedTreasures || []).length}/${SUBMAP_TREASURES.length}`)}</div></div></div>`;
    drawerBody.appendChild(stat);

    for (const ach of ACHIEVEMENTS) {
      const done = ach.check(save);
      const claimed = save.sideStats.claimedAch.includes(ach.id);
      const ic = claimed ? UI_ICONS.check : done ? UI_ICONS.trophy : UI_ICONS.lock;
      const row = document.createElement('div');
      row.className = 'card-row';
      row.innerHTML = `<div class="card-visual-lead"><img src="${ic}" class="card-thumb-ic" alt="" /><div><h3>${ach.name}</h3><p>${ach.desc}</p><div class="stat-chip-row">${statChip(UI_ICONS.coin, `+${ach.silver}B`)}${statChip(UI_ICONS.xp, `+${ach.xp} KN`)}</div></div></div>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `jump-btn${done && !claimed ? ' cinematic' : ''}`;
      btn.textContent = claimed ? 'Xong' : done ? 'Nhận' : 'Khóa';
      btn.disabled = !done || claimed;
      btn.addEventListener('click', () => onClaimAchievement(ach));
      row.appendChild(btn);
      drawerBody.appendChild(row);
    }
    return;
  }

  if (activeTab === 'casebook') {
    const sum = document.createElement('div');
    sum.className = 'card-row';
    sum.style.cssText = 'border-color:rgba(212,168,83,0.48);background:rgba(24,18,12,0.92);';
    sum.innerHTML = `<div class="card-visual-lead"><img src="${UI_ICONS.scroll}" class="card-thumb-ic" alt="" /><div><h3>Hồ Sơ Điều Tra Đại Việt</h3><p>Thu thập tự động theo tiến độ Chương 1–28 · Manh mối: <strong>${cb.clues.length}/${cb.totalClues}</strong> · Án đã phá: <strong>${cb.resolvedThreads}/${cb.totalThreads}</strong></p></div></div>`;
    drawerBody.appendChild(sum);

    const thTitle = document.createElement('div');
    thTitle.className = 'casebook-sec-title';
    thTitle.textContent = 'Mạch Án Trọng Điểm';
    drawerBody.appendChild(thTitle);

    for (const th of cb.threads) {
      const row = document.createElement('div');
      row.className = `card-row casebook-card${th.resolved ? ' resolved' : ''}`;
      row.style.cssText = 'flex-direction:column;align-items:stretch;gap:4px;';
      row.innerHTML = `<div class="casebook-head"><strong>${th.question}</strong><span class="casebook-badge ${th.resolved ? 'done' : 'open'}">${th.resolved ? 'ĐÃ PHÁ ÁN' : 'ĐANG ĐIỀU TRA'}</span></div><p class="casebook-body">${th.resolved ? th.answer : th.pendingHint}</p>`;
      drawerBody.appendChild(row);
    }

    const clTitle = document.createElement('div');
    clTitle.className = 'casebook-sec-title';
    clTitle.textContent = `Vật Chứng & Nhân Chứng (${cb.clues.length}/${cb.totalClues})`;
    drawerBody.appendChild(clTitle);

    for (const cl of cb.clues) {
      const row = document.createElement('div');
      row.className = 'card-row casebook-card';
      row.style.cssText = 'flex-direction:column;align-items:stretch;gap:4px;';
      row.innerHTML = `<div class="casebook-head"><strong>Ch.${cl.chapter} · ${cl.title}</strong><span class="casebook-badge clue">${cl.category} · ${cl.faction}</span></div><p class="casebook-body">${cl.summary}</p>`;
      drawerBody.appendChild(row);
    }
    return;
  }

  // Tab: Endings Gallery + New Game+ (Tái Xuất Giang Hồ)
  const curEnd = resolveStoryEnding(save);
  const ngEligible = canStartNewGamePlus(save, maxChapter);
  const ngCard = document.createElement('div');
  ngCard.className = 'card-row ng-plus-card';
  ngCard.style.cssText = 'flex-direction:column;align-items:stretch;gap:8px;';
  const nextCycle = Math.min(NG_PLUS_MAX_CYCLE, ngCycle + 1);
  ngCard.innerHTML = `
    <div class="card-visual-lead">
      <img src="${ngEligible ? UI_ICONS.trophy : UI_ICONS.lock}" class="card-thumb-ic" alt="" />
      <div>
        <h3>Tái Xuất Giang Hồ (NG+${ngCycle > 0 ? ` · Vòng ${ngCycle}/${NG_PLUS_MAX_CYCLE}` : ''})</h3>
        <p>${ngCycle >= NG_PLUS_MAX_CYCLE
          ? 'Bạn đã đạt đỉnh cao Vòng 5 Ác Mộng! Mọi trang bị và đồng hành đều đang ở trạng thái tối thượng.'
          : ngEligible
            ? `Bắt đầu Vòng ${nextCycle} từ Chương 1: giữ 100% Tướng, Trang bị, Cường hóa & Tâm Pháp; địch nâng lên Lv.26–30+ và thưởng cốt truyện tăng +${nextCycle * 35}% Bạc!`
            : 'Hoàn thành Chương 28 (D28H10) để mở khóa chế độ Tái Xuất Giang Hồ (New Game+) và săn đủ 4 Kết Cục!'}</p>
      </div>
    </div>
  `;
  const ngBtn = document.createElement('button');
  ngBtn.type = 'button';
  ngBtn.className = `dlg-btn ${ngEligible ? 'danger' : 'subtle'}`;
  ngBtn.disabled = !ngEligible;
  ngBtn.textContent = ngCycle >= NG_PLUS_MAX_CYCLE
    ? 'Đã Đạt Đỉnh NG+5'
    : ngEligible
      ? `Khởi Hành Vòng NG+${nextCycle} (Tự động sao lưu trước)`
      : `Cần hoàn thành Chương 28 (Hiện tại Ch.${maxChapter})`;
  ngBtn.addEventListener('click', () => {
    if (ngEligible) onStartNgPlus();
  });
  ngCard.appendChild(ngBtn);
  drawerBody.appendChild(ngCard);

  const endHead = document.createElement('div');
  endHead.className = 'casebook-sec-title';
  endHead.textContent = `Bộ Sưu Tập Đa Kết Cục (${unlockedEndings.length}/4 · Đạo hiện tại: ${save.karma} · Hướng: ${curEnd.title})`;
  drawerBody.appendChild(endHead);

  for (const [key, meta] of Object.entries(ENDING_META)) {
    const isUnlocked = unlockedEndings.includes(key) || Boolean(save.unlockAllRegions);
    const row = document.createElement('div');
    row.className = 'card-row';
    row.innerHTML = `<div class="card-visual-lead"><img src="${isUnlocked ? UI_ICONS.trophy : UI_ICONS.lock}" class="card-thumb-ic" alt="" /><div><h3>${meta.title}</h3><p>${isUnlocked ? meta.subtitle : ENDING_HINTS[key]}</p></div></div>`;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `jump-btn${isUnlocked ? ' cinematic' : ''}`;
    btn.textContent = isUnlocked ? 'Xem lại' : 'Chưa mở';
    btn.disabled = !isUnlocked;
    btn.addEventListener('click', () => onReplayEnding(key));
    row.appendChild(btn);
    drawerBody.appendChild(row);
  }
}
