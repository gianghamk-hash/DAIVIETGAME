import {roleTag} from './RoleTagUI.js';
import {storyPerson,isDaiViet} from '../data/DaiVietCast.js';
import { COMPANIONS_BY_ID } from '../data/CompanionsData.js';
import { GACHA, RARITIES, rarityLabel } from '../data/GachaData.js';
import { itemCount } from '../core/Campaign.js';
import { freshGacha } from '../core/Gacha.js';
import { portrait, decorateRarity } from './Visuals.js';
import {
  HERO_WHEEL_SEGMENTS,
  computeWheelTargetAngle,
  createWuxiaWheel
} from './FortuneWheelUI.js';

const n = (tag, text, cls) => {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (cls) e.className = cls;
  return e;
};

export function mountGachaUI(app) {
  const root = document.getElementById('gacha-root');
  let last = null;
  let wheelAngle = 0;
  let spinning = false;
  let spinTimer = null;
  let quickSpin = false;
  let wheelStatus = '';

  function triggerDraw(count) {
    if (spinning) return;
    app.run(() => {
      const res = app.model.drawCompanions(count);
      last = res;
      const best = res.results.reduce((a, b) => (b.tier > a.tier ? b : a), res.results[0]);
      const bestPerson = storyPerson(app.model.session, COMPANIONS_BY_ID[best.id]);
      const nextAngle = computeWheelTargetAngle(wheelAngle, HERO_WHEEL_SEGMENTS, best.tier);

      if (quickSpin) {
        app.sound?.wheelWin?.(best.tier);
        wheelAngle = nextAngle;
        wheelStatus = `✦ ${bestPerson.name} (${rarityLabel(best.tier)})`;
        render();
        app.toast(
          `Đã quay ${count} lượt · ${res.results.filter((r) => !r.duplicate).length} đồng hành mới.`
        );
        return;
      }

      spinning = true;
      wheelStatus = `Đang khai vận ${count} lượt…`;
      app.sound?.playWheelSpin?.(2000);
      render();
      requestAnimationFrame(() => {
        const disc = root.querySelector('.wuxia-wheel-disc');
        if (disc) {
          disc.classList.add('animate-spin');
          wheelAngle = nextAngle;
          disc.style.transform = `rotate(${wheelAngle.toFixed(2)}deg)`;
        }
      });
      clearTimeout(spinTimer);
      spinTimer = setTimeout(() => {
        spinning = false;
        app.sound?.wheelWin?.(best.tier);
        wheelStatus = `✦ ${bestPerson.name} (${rarityLabel(best.tier)})`;
        render();
        app.toast(
          `Đã quay ${count} lượt · ${res.results.filter((r) => !r.duplicate).length} đồng hành mới.`
        );
      }, 2050);
    });
  }

  function render() {
    if (!root) return;
    const s = app.model.session,
      g = s.gacha ?? freshGacha();
    root.replaceChildren();
    if (
      last &&
      !last.results.every((r) =>
        g.history.some(
          (h) => h.pull === r.pull && h.id === r.id && h.time === r.time
        )
      )
    )
      last = null;

    const heading = n('div', undefined, 'section-title');
    heading.append(
      n('h2', 'Vòng Quay Nhân Vật · Chiêu Hiền'),
      n('span', `BẠC: ${itemCount(s, 'silver').toLocaleString('vi-VN')}`, 'tiny-label')
    );
    root.append(
      heading,
      n(
        'p',
        isDaiViet(s)
          ? '15 đồng hành gia nhập qua chính truyện (gồm 1 bậc 5). 45 hiệp khách còn lại nhận tại vòng quay này; quay không tự đổi đội hình.'
          : '15 hiệp khách nhận qua truyện, 45 người còn lại chỉ có trong vòng quay.',
        'hint'
      )
    );

    const locked =
      app.model.running ||
      Boolean(s.storyProgress.pendingEncounter) ||
      !s.hero.sect ||
      (!s.storyProgress.completedQuests.includes('Q101') &&
        !s.storyProgress.completedQuests.includes('D01H06'));

    const wheel = createWuxiaWheel({
      id: 'hero',
      segments: HERO_WHEEL_SEGMENTS,
      emblemText: 'CHIÊU HIỀN',
      angle: wheelAngle,
      spinning,
      highlightLabel: wheelStatus,
      centerDisabled: locked || itemCount(s, 'silver') < GACHA.singleCost,
      onCenterClick: () => triggerDraw(1)
    });
    root.append(wheel.stage);

    const pity = n('div', undefined, 'gacha-pity');
    pity.append(
      n('span', `Bậc 4+ trong ${10 - g.sinceEpic} lượt`),
      n('span', `Bậc 5 trong ${80 - g.sinceLegendary} lượt`),
      n('span', `Điểm đổi: ${g.tokens ?? 0}/${GACHA.exchangeCost}`)
    );
    root.append(pity);

    const controls = n('div', undefined, 'gacha-actions');
    for (const [count, cost] of [
      [1, GACHA.singleCost],
      [5, GACHA.fiveCost]
    ]) {
      const b = n('button', `Quay ${count} lượt · ${cost} bạc`);
      b.type = 'button';
      b.dataset.draw = String(count);
      b.disabled = spinning || locked || itemCount(s, 'silver') < cost;
      b.addEventListener('click', () => triggerDraw(count));
      controls.append(b);
    }
    const exBtn = n('button', `Đổi tướng 4–5★ (${g.tokens ?? 0}/${GACHA.exchangeCost})`);
    exBtn.type = 'button';
    exBtn.disabled = spinning || locked || (g.tokens ?? 0) < GACHA.exchangeCost;
    exBtn.addEventListener('click', () =>
      app.run(() => {
        const res = app.model.exchangeCompanionToken();
        app.sound?.breakthrough?.();
        render();
        app.toast(
          res.promoted
            ? `Đã đột phá ${res.companion.name} lên bậc mới!`
            : `Đã đổi thành công ${res.companion.name}!`
        );
      })
    );
    controls.append(exBtn);
    root.append(controls);

    const skipLabel = n('label', undefined, 'wuxia-wheel-skip');
    const skipBox = document.createElement('input');
    skipBox.type = 'checkbox';
    skipBox.checked = quickSpin;
    skipBox.addEventListener('change', () => {
      quickSpin = skipBox.checked;
    });
    skipLabel.append(skipBox, document.createTextNode(' Bỏ qua hoạt ảnh xoay'));
    root.append(skipLabel);

    if (locked)
      root.append(
        n(
          'p',
          'Mở sau trận đầu & chọn môn phái; kết thúc trận hoặc thử thách đang chờ để quay.',
          'hint'
        )
      );

    if (last && !spinning) {
      const result = n('section', undefined, 'gacha-reveal');
      result.setAttribute('aria-live', 'polite');
      result.append(n('h3', `Kết quả vừa quay · ${last.price} bạc`));
      const cards = n('div', undefined, 'gacha-results');
      last.results.forEach((r, idx) => {
        const u = storyPerson(s, COMPANIONS_BY_ID[r.id]),
          card = n('button', undefined, 'gacha-result v920-card-reveal');
        card.type = 'button';
        card.style.setProperty('--v920-delay', `${idx * 55}ms`);
        if ((u.tier ?? 1) >= 5) card.classList.add('v920-rarity-high');
        decorateRarity(card, u);
        card.append(
          portrait(u),
          roleTag(u),
          n('strong', u.name),
          n('span', rarityLabel(u.tier)),
          n(
            'small',
            r.duplicate
              ? (r.tokensGained
                  ? `Bậc 6 tối đa · +${r.tokensGained} điểm đổi · hoàn ${r.refund} bạc`
                  : r.promoted
                    ? `Đột phá Bậc ${r.promotedTier}! · hoàn ${r.refund} bạc`
                    : `Trùng · +1 mảnh (${r.shardsCurrent ?? 0}/${r.shardsNeeded ?? '?'}) · hoàn ${r.refund} bạc`)
              : 'Mới · đã vào bộ sưu tập'
          )
        );
        card.addEventListener('click', () => app.world.inspect(u));
        cards.append(card);
      });
      result.append(cards);
      root.append(result);
    }

    const rules = n('details');
    rules.append(n('summary', 'Tỉ lệ, bảo đảm và nhân vật trùng'));
    const table = n('table');
    table.className = 'gacha-rates';
    const head = n('tr');
    for (const text of ['Bậc', 'Tỉ lệ gốc', 'Trùng: +1 Mảnh Đột Phá & hoàn'])
      head.append(n('th', text));
    table.append(head);
    for (const r of RARITIES) {
      const row = n('tr');
      for (const t of [
        `${r.tier} · ${r.color}`,
        `${r.rate}%`,
        `${r.refund} bạc`
      ])
        row.append(n('td', t));
      table.append(row);
    }
    rules.append(
      table,
      n(
        'p',
        'Mỗi người cùng bậc có xác suất bằng nhau. Lượt thứ 10 bảo đảm bậc 4+; lượt thứ 80 bảo đảm bậc 5 (tỉ lệ gốc 2%). Gói 5 lượt giá 150 bạc (30 bạc/lượt); lượt đơn 35 bạc. Mảnh Đột Phá cần để lên bậc: 1→2 (2 mảnh), 2→3 (3 mảnh), 3→4 (5 mảnh), 4→5 (8 mảnh), 5→6 (12 mảnh). Trùng tướng Bậc 6 nhận +10 Điểm Chiêu Hiền (100 điểm đổi ngay 1 tướng 4–5★).',
        'hint'
      )
    );
    root.append(rules);

    const history = n('details');
    history.append(n('summary', `Lịch sử · tổng ${g.total} lượt`));
    if (!g.history.length) history.append(n('p', 'Chưa có cuộc gặp.'));
    for (const r of [...g.history].reverse()) {
      const u = storyPerson(s, COMPANIONS_BY_ID[r.id]);
      history.append(
        n(
          'p',
          `#${r.pull} · ${u.name} · bậc ${r.tier} · ${r.duplicate ? `trùng, hoàn ${r.refund} bạc` : 'mới'}${r.guarantee === 'legendary' ? ' · bảo đảm 80' : r.guarantee === 'epic' ? ' · bảo đảm 10' : ''}`,
          'gacha-history'
        )
      );
    }
    root.append(history);
  }
  render();
  return { render };
}
