import { App } from './core/App.js?v=1.1.0';
import { OverworldBridge } from './overworld/OverworldBridge.js?v=1.1.0';

function showFailure(error) {
  console.error('[DAIVIETGAME] Không thể khởi động:', error);
  const status = document.getElementById('boot-status');
  if (status) {
    status.hidden = false;
    status.textContent = `Chưa thể mở game: ${error?.message ?? error}. Hãy tải lại trang; bản lưu chưa bị xóa.`;
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', (ev) => {
    const msg = ev?.reason?.message || String(ev?.reason || 'Lỗi bất ngờ');
    console.error('[DAIVIETGAME] Unhandled rejection:', ev?.reason);
    const toast = document.getElementById('app-message');
    if (toast) toast.textContent = `Phát hiện lỗi tạm thời (${msg}). Bản lưu của bạn vẫn an toàn.`;
  });
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => {
      let reloaded = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (reloaded || sessionStorage.getItem('dvg_sw_reloaded_110')) return;
        reloaded = true;
        sessionStorage.setItem('dvg_sw_reloaded_110', '1');
        window.location.reload();
      });
      navigator.serviceWorker.register('./sw.js?v=1.1.0').then((reg) => {
        try { reg.update(); } catch {}
      }).catch(() => {});
    });
  }
}

try {
  const app = new App();
  app.init()
    .then(() => {
      try {
        window.__dvgOverworld = new OverworldBridge(app);
      } catch (err) {
        console.warn('[DAIVIETGAME] Overworld fallback:', err);
      }
    })
    .catch(showFailure);
} catch (error) {
  showFailure(error);
}
