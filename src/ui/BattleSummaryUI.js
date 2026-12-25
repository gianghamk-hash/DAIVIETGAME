/**
 * Compact Post-Battle MVP & Simultaneous 3-Metric Horizontal Bar Chart Summary
 * (v8.9.0 AFK-style Overview + Sát thương / Chống chịu / Hồi phục tabs).
 * Designed to fit cleanly in a single mobile viewport with minimal scrolling.
 */

export function computeMvp(statistics = []) {
  const home = statistics.filter((s) => s.team === 'home');
  if (!home.length) return null;
  let best = null;
  let bestScore = -1;
  for (const s of home) {
    const tanked = (s.damageTaken ?? 0) + (s.absorbed ?? 0);
    const score =
      (s.damage ?? 0) +
      (s.healing ?? 0) * 1.15 +
      tanked * 0.45 +
      (s.kills ?? 0) * 280 +
      (s.ultimates ?? 0) * 120;
    if (score > bestScore) {
      bestScore = score;
      best = s;
    }
  }
  return best ? { ...best, score: Math.round(bestScore) } : null;
}

const el = (tag, text, cls) => {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = text;
  if (cls) n.className = cls;
  return n;
};

const fmtShort = (v) => {
  const n = Math.ceil(v ?? 0);
  if (n >= 100000) return `${(n / 1000).toFixed(0)}k`;
  if (n >= 10000) return `${(n / 1000).toFixed(1)}k`;
  return n.toLocaleString('vi-VN');
};

const METRICS = [
  { key: 'all', label: '3 Chỉ số', cls: 'bar-tri', get: (s) => (s.damage ?? 0) + (s.healing ?? 0) * 1.15 + ((s.damageTaken ?? 0) + (s.absorbed ?? 0)) * 0.45 },
  { key: 'damage', label: 'Sát thương', cls: 'bar-dmg', get: (s) => s.damage ?? 0 },
  { key: 'tank', label: 'Chống chịu', cls: 'bar-tank', get: (s) => (s.damageTaken ?? 0) + (s.absorbed ?? 0) },
  { key: 'healing', label: 'Hồi phục', cls: 'bar-heal', get: (s) => s.healing ?? 0 }
];

const TRI_BARS = [
  { key: 'damage', short: 'ST', title: 'Sát thương', cls: 'bar-dmg', get: (s) => s.damage ?? 0 },
  { key: 'tank', short: 'Đỡ', title: 'Gánh đòn', cls: 'bar-tank', get: (s) => (s.damageTaken ?? 0) + (s.absorbed ?? 0) },
  { key: 'healing', short: 'Hồi', title: 'Hồi phục', cls: 'bar-heal', get: (s) => s.healing ?? 0 }
];

export function buildBattleSummary(statistics = []) {
  const root = el('div', undefined, 'battle-summary-wrap compact-summary');
  const mvp = computeMvp(statistics);

  if (mvp) {
    const tanked = (mvp.damageTaken ?? 0) + (mvp.absorbed ?? 0);
    const banner = el('div', undefined, 'battle-mvp-banner compact-mvp');
    banner.append(
      el('span', '★ MVP', 'battle-mvp-crown'),
      el('strong', mvp.name, 'battle-mvp-name'),
      el(
        'span',
        `ST ${fmtShort(mvp.damage)} · Đỡ ${fmtShort(tanked)} · Hồi ${fmtShort(mvp.healing)}`,
        'battle-mvp-metrics'
      )
    );
    root.append(banner);
  }

  let activeMetric = METRICS[0];
  const tabs = el('div', undefined, 'bsum-tabs');
  tabs.setAttribute('role', 'tablist');
  const legend = el('div', undefined, 'bsum-legend');
  for (const bar of TRI_BARS) {
    const item = el('span', undefined, 'bsum-legend-item');
    item.append(el('i', undefined, `bsum-dot ${bar.cls}`), el('span', bar.title));
    legend.append(item);
  }
  const columns = el('div', undefined, 'battle-meter-columns compact-cols');

  const renderColumns = () => {
    columns.replaceChildren();
    const isTri = activeMetric.key === 'all';
    legend.hidden = !isTri;

    const maxByKey = {
      damage: Math.max(1, ...statistics.map((s) => s.damage ?? 0)),
      tank: Math.max(1, ...statistics.map((s) => (s.damageTaken ?? 0) + (s.absorbed ?? 0))),
      healing: Math.max(1, ...statistics.map((s) => s.healing ?? 0))
    };
    const maxVal = Math.max(1, ...statistics.map((s) => activeMetric.get(s)));

    const renderGroup = (title, teamKey) => {
      const rows = statistics
        .filter((s) => s.team === teamKey)
        .sort((a, b) => activeMetric.get(b) - activeMetric.get(a));
      if (!rows.length) return null;

      const sec = el('div', undefined, `battle-meter-group team-${teamKey}`);
      sec.append(el('h4', title, 'battle-meter-title'));

      for (const s of rows) {
        const isMvp = mvp && s.id === mvp.id && s.team === 'home';
        const row = el(
          'div',
          undefined,
          `bsum-unit-row${isTri ? ' is-tri' : ''}${isMvp ? ' is-mvp' : ''}${s.alive === false ? ' is-fallen' : ''}`
        );

        if (isTri) {
          const top = el('div', undefined, 'bsum-unit-top');
          const nameEl = el('span', (isMvp ? '★ ' : '') + s.name, 'bsum-unit-name');
          const metaBits = [];
          if ((s.kills ?? 0) > 0) metaBits.push(`${s.kills} hạ`);
          if ((s.ultimates ?? 0) > 0) metaBits.push(`${s.ultimates} nộ`);
          const metaEl = el('span', metaBits.join(' · '), 'bsum-unit-meta');
          top.append(nameEl, metaEl);

          const triWrap = el('div', undefined, 'bsum-tri-bars');
          for (const bar of TRI_BARS) {
            const val = bar.get(s);
            const pct = val > 0 ? Math.max(4, Math.min(100, Math.round((val / maxByKey[bar.key]) * 100))) : 0;
            const line = el('div', undefined, 'bsum-tri-line');
            const lbl = el('span', bar.short, 'bsum-tri-lbl');
            const track = el('div', undefined, 'meter-track bsum-tri-track');
            const fill = el('div', undefined, `meter-fill ${bar.cls}`);
            fill.style.width = `${pct}%`;
            track.append(fill);
            const valEl = el('span', fmtShort(val), 'bsum-tri-val');
            line.append(lbl, track, valEl);
            triWrap.append(line);
          }
          row.append(top, triWrap);
        } else {
          const val = activeMetric.get(s);
          const pct = Math.max(val > 0 ? 5 : 0, Math.min(100, Math.round((val / maxVal) * 100)));
          const top = el('div', undefined, 'bsum-unit-top');
          const nameEl = el('span', (isMvp ? '★ ' : '') + s.name, 'bsum-unit-name');
          const valEl = el('span', fmtShort(val), 'bsum-unit-val');
          top.append(nameEl, valEl);

          const track = el('div', undefined, 'meter-track');
          const fill = el('div', undefined, `meter-fill ${activeMetric.cls}`);
          fill.style.width = `${pct}%`;
          track.append(fill);

          row.append(top, track);
        }
        sec.append(row);
      }
      return sec;
    };

    const homeSec = renderGroup('Phe Ta', 'home');
    const enemySec = renderGroup('Phe Địch', 'enemy');
    if (homeSec) columns.append(homeSec);
    if (enemySec) columns.append(enemySec);
  };

  for (const m of METRICS) {
    const btn = el('button', m.label, 'bsum-tab-btn');
    btn.type = 'button';
    btn.dataset.metric = m.key;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', String(m.key === activeMetric.key));
    btn.classList.toggle('is-active', m.key === activeMetric.key);
    btn.addEventListener('click', () => {
      activeMetric = m;
      for (const b of tabs.querySelectorAll('.bsum-tab-btn')) {
        const active = b === btn;
        b.setAttribute('aria-selected', String(active));
        b.classList.toggle('is-active', active);
      }
      renderColumns();
    });
    tabs.append(btn);
  }

  renderColumns();
  root.append(tabs, legend, columns);

  // Collapsible raw table for players who want full numbers
  const details = document.createElement('details');
  details.className = 'battle-raw-table';
  details.append(el('summary', 'Bảng số liệu chi tiết'));
  const table = el('table');
  const head = el('thead');
  const header = el('tr');
  for (const title of ['Tướng', 'ST', 'Hồi', 'Chịu', 'Hạ', 'Nộ']) {
    header.append(el('th', title));
  }
  head.append(header);
  table.append(head);
  const body = el('tbody');
  for (const stat of statistics) {
    const row = el('tr');
    const tanked = (stat.damageTaken ?? 0) + (stat.absorbed ?? 0);
    for (const value of [
      stat.name,
      Math.ceil(stat.damage ?? 0),
      Math.ceil(stat.healing ?? 0),
      Math.ceil(tanked),
      stat.kills ?? 0,
      stat.ultimates ?? 0
    ]) {
      row.append(el('td', String(value)));
    }
    body.append(row);
  }
  table.append(body);
  details.append(table);
  root.append(details);

  return root;
}
