export const LAYOUT_STORAGE_KEY = 'wuxia_layout_mode';
export const LAYOUT_MODES = Object.freeze(['portrait', 'landscape', 'auto']);

export function normalizeLayoutMode(mode) {
  return LAYOUT_MODES.includes(mode) ? mode : 'portrait';
}

export function resolveEffectiveLayout(mode, viewport = { width: 390, height: 844 }) {
  const normalized = normalizeLayoutMode(mode);
  if (normalized === 'portrait') return 'portrait';
  if (normalized === 'landscape') return 'landscape';
  const w = Number(viewport?.width) || 390;
  const h = Number(viewport?.height) || 844;
  return w > h && w >= 600 ? 'landscape' : 'portrait';
}

export function loadLayoutMode(storage = globalThis.localStorage) {
  try {
    return normalizeLayoutMode(storage?.getItem?.(LAYOUT_STORAGE_KEY));
  } catch {
    return 'portrait';
  }
}

export function saveLayoutMode(mode, storage = globalThis.localStorage) {
  const normalized = normalizeLayoutMode(mode);
  try {
    storage?.setItem?.(LAYOUT_STORAGE_KEY, normalized);
  } catch {
    // Ignore storage quota or private-mode errors
  }
  return normalized;
}

export function initLayoutMode({ onLayoutChange, toast } = {}) {
  const doc = globalThis.document;
  const win = globalThis.window;
  if (!doc || !win) {
    return {
      getMode: () => 'portrait',
      getEffective: () => 'portrait',
      setMode: () => 'portrait',
      toggle: () => 'landscape'
    };
  }

  let mode = loadLayoutMode();
  let effective = resolveEffectiveLayout(mode, {
    width: win.innerWidth,
    height: win.innerHeight
  });
  let rafId = 0;

  const syncNavState = () => {
    const nav = doc.getElementById('main-nav');
    const navVisible = Boolean(nav && !nav.hidden);
    doc.documentElement.dataset.navVisible = navVisible ? 'true' : 'false';
  };

  const syncControls = () => {
    const toggleBtn = doc.getElementById('btn-layout-toggle');
    if (toggleBtn) {
      const isLandscape = effective === 'landscape';
      toggleBtn.dataset.layout = effective;
      toggleBtn.setAttribute('aria-pressed', String(isLandscape));
      toggleBtn.title = isLandscape
        ? 'Đang ở bố cục ngang — bấm để chuyển về màn hình dọc'
        : 'Đang ở bố cục dọc — bấm để chuyển sang màn hình ngang';
      toggleBtn.setAttribute('aria-label', toggleBtn.title);
      const label = toggleBtn.querySelector('.layout-toggle-label');
      if (label) label.textContent = isLandscape ? 'Ngang' : 'Dọc';
    }

    for (const btn of doc.querySelectorAll('[data-layout-choice]')) {
      const active = btn.dataset.layoutChoice === mode;
      btn.setAttribute('aria-pressed', String(active));
      btn.classList.toggle('is-active', active);
    }

    const statusEl = doc.getElementById('layout-mode-status');
    if (statusEl) {
      const modeLabel =
        mode === 'auto'
          ? `Tự động (hiện tại: ${effective === 'landscape' ? 'Màn hình ngang' : 'Màn hình dọc'})`
          : mode === 'landscape'
            ? 'Màn hình ngang (bố cục đa cột & sàn đấu 16:9)'
            : 'Màn hình dọc (mặc định tối ưu cầm tay)';
      statusEl.textContent = 'Chế độ hiện tại: ' + modeLabel;
    }

    const lockBtn = doc.getElementById('btn-portrait-mode');
    if (lockBtn) {
      lockBtn.textContent =
        effective === 'landscape'
          ? 'Khóa ngang toàn màn hình'
          : 'Khóa dọc toàn màn hình';
    }
  };

  const apply = (notify = true) => {
    const nextEffective = resolveEffectiveLayout(mode, {
      width: win.innerWidth,
      height: win.innerHeight
    });
    const changed =
      nextEffective !== effective ||
      doc.documentElement.dataset.layout !== nextEffective ||
      doc.documentElement.dataset.layoutMode !== mode;
    effective = nextEffective;
    doc.documentElement.dataset.layout = effective;
    doc.documentElement.dataset.layoutMode = mode;
    syncNavState();
    syncControls();
    if (notify && changed) {
      onLayoutChange?.(effective, mode);
    }
    return effective;
  };

  const setMode = (nextMode, { announce = false } = {}) => {
    mode = saveLayoutMode(nextMode);
    const eff = apply(true);
    if (announce && toast) {
      if (mode === 'auto') {
        toast(
          `Đã bật bố cục Tự động theo xoay máy (hiện tại: ${eff === 'landscape' ? 'Ngang' : 'Dọc'}).`
        );
      } else if (eff === 'landscape') {
        toast('Đã chuyển sang bố cục Màn hình ngang (đa cột & sàn đấu 16:9).');
      } else {
        toast('Đã chuyển về bố cục Màn hình dọc mặc định.');
      }
    }
    return eff;
  };

  const toggle = () => {
    const target = effective === 'landscape' ? 'portrait' : 'landscape';
    return setMode(target, { announce: true });
  };

  const scheduleSync = () => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      apply(true);
    });
  };

  doc.getElementById('btn-layout-toggle')?.addEventListener('click', toggle);
  for (const btn of doc.querySelectorAll('[data-layout-choice]')) {
    btn.addEventListener('click', () =>
      setMode(btn.dataset.layoutChoice, { announce: true })
    );
  }

  const navEl = doc.getElementById('main-nav');
  if (navEl && typeof MutationObserver !== 'undefined') {
    new MutationObserver(syncNavState).observe(navEl, {
      attributes: true,
      attributeFilter: ['hidden']
    });
  }

  win.addEventListener('resize', scheduleSync);
  win.addEventListener('orientationchange', scheduleSync);

  apply(false);

  return {
    getMode: () => mode,
    getEffective: () => effective,
    setMode,
    toggle,
    syncNavState
  };
}

export const ARENA_STYLE_STORAGE_KEY = 'wuxia_arena_style';
export const ARENA_STYLES = Object.freeze(['afk', 'classic']);

export function normalizeArenaStyle(style) {
  return ARENA_STYLES.includes(style) ? style : 'afk';
}

export function loadArenaStyle(storage = globalThis.localStorage) {
  try {
    return normalizeArenaStyle(storage?.getItem?.(ARENA_STYLE_STORAGE_KEY));
  } catch {
    return 'afk';
  }
}

export function saveArenaStyle(style, storage = globalThis.localStorage) {
  const normalized = normalizeArenaStyle(style);
  try {
    storage?.setItem?.(ARENA_STYLE_STORAGE_KEY, normalized);
  } catch {}
  return normalized;
}

export function initArenaStyle({ onStyleChange, toast } = {}) {
  const doc = globalThis.document;
  if (!doc) {
    return { getStyle: () => 'afk', setStyle: () => 'afk', toggle: () => 'classic' };
  }
  let style = loadArenaStyle();

  const syncControls = () => {
    for (const btn of doc.querySelectorAll('[data-arena-style-choice]')) {
      const active = btn.dataset.arenaStyleChoice === style;
      btn.setAttribute('aria-pressed', String(active));
      btn.classList.toggle('is-active', active);
    }
    const statusEl = doc.getElementById('arena-style-status');
    if (statusEl) {
      statusEl.textContent =
        style === 'afk'
          ? 'Chế độ hiện tại: Sân Ngang AFK (Lưới 8×4 ẩn viền + Dãy thẻ tướng đáy)'
          : 'Chế độ hiện tại: Sân Dọc Cổ Điển (Lưới 4×8 trên/dưới)';
    }
  };

  const apply = (notify = true) => {
    const changed = doc.documentElement.dataset.arenaStyle !== style;
    doc.documentElement.dataset.arenaStyle = style;
    syncControls();
    if (notify && changed) onStyleChange?.(style);
    return style;
  };

  const setStyle = (nextStyle, { announce = false } = {}) => {
    style = saveArenaStyle(nextStyle);
    apply(true);
    if (announce && toast) {
      toast(
        style === 'afk'
          ? 'Đã bật Sân Ngang AFK (lưới 8×4 ẩn viền + dãy thẻ tướng đáy).'
          : 'Đã chuyển về Sân Dọc Cổ Điển (lưới 4×8 truyền thống).'
      );
    }
    return style;
  };

  const toggle = () => setStyle(style === 'afk' ? 'classic' : 'afk', { announce: true });

  for (const btn of doc.querySelectorAll('[data-arena-style-choice]')) {
    btn.addEventListener('click', () => setStyle(btn.dataset.arenaStyleChoice, { announce: true }));
  }

  apply(false);
  return { getStyle: () => style, setStyle, toggle, syncControls };
}
