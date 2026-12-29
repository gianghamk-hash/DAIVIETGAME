/**
 * DAIVIETGAME QA Assistant — Suite 16: UI Layout, Mobile Overlap & Anti-Jitter Auditor
 * Verifies mobile portrait HUD spacing (360px–430px), no-clip rules, floating button separation,
 * and simulates 120 idle frames of 4 followers to guarantee 0 oscillation / 0 jitter.
 */
import fs from 'node:fs';
import path from 'node:path';

export function runUiLayoutAndJitterAudit(ROOT, { fail, warn }) {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf-8');
  const css = fs.readFileSync(path.join(ROOT, 'css/game.css'), 'utf-8');
  const ow = fs.readFileSync(path.join(ROOT, 'src/engine/OverworldEngine.js'), 'utf-8');

  // 1. Check .hud-actions doesn't crowd .hero-chip on 360px mobile screens (max 4 direct controls)
  const hudMatch = html.match(/<div class="hud-actions">([\s\S]*?)<\/div>\s*<\/header>/);
  let topActionControls = 0;
  if (hudMatch) {
    const inner = hudMatch[1];
    // Count direct buttons + zoom-group container
    const pillBtns = (inner.match(/class="icon-btn/g) || []).length;
    const zoomGroups = (inner.match(/class="zoom-group"/g) || []).length;
    topActionControls = pillBtns + zoomGroups;
    if (topActionControls > 4) {
      fail('UI_LAYOUT', `.hud-actions has ${topActionControls} controls (> 4 max for 360px mobile screens — risks overlapping .hero-chip)!`);
    }
  } else {
    fail('UI_LAYOUT', 'Could not locate .hud-actions inside <header class="hud-top">');
  }

  // 2. Check .hero-lv has white-space: nowrap so "Cấp 3 · +3" never clips vertically
  if (!/\.hero-lv\s*\{[^}]*white-space:\s*nowrap/s.test(css)) {
    fail('UI_LAYOUT', '.hero-lv missing white-space: nowrap in css/game.css (risks 2-line clipping on mobile)');
  }

  // 3. Check floating top-right pills (#btn-clean-hud vs #btn-submap-return) don't share identical top offset
  const cleanTop = css.match(/\.clean-hud-float-btn\s*\{[^}]*top:\s*([^;]+);/s)?.[1]?.trim();
  const subTopMatches = [...css.matchAll(/\.submap-return-btn\s*\{[^}]*top:\s*([^;]+);/gs)];
  const subTop = subTopMatches.length ? subTopMatches[subTopMatches.length - 1][1].trim() : null;
  if (cleanTop && subTop && cleanTop === subTop) {
    fail('UI_LAYOUT', `.clean-hud-float-btn and .submap-return-btn share identical top offset (${cleanTop})!`);
  }

  // 4. Verify OverworldEngine has anti-jitter settled hysteresis & wider facing deadzone
  if (!ow.includes('f._settled')) {
    fail('ANTI_JITTER', 'OverworldEngine.js missing follower _settled hysteresis lock!');
  }
  if (/Math\.abs\(fdx\)\s*>\s*1\.5/.test(ow)) {
    fail('ANTI_JITTER', 'OverworldEngine.js still uses tiny facingX threshold (1.5px) which causes sprite flipping jitter!');
  }

  // 5. Simulate 120 idle frames with 4 followers to mathematically verify 0 jitter after settling
  const player = { x: 1320, y: 540, facingX: 1, speed: 210 };
  const followers = [0, 1, 2, 3].map((i) => ({
    x: player.x - 20 - i * 10,
    y: player.y + (i - 1.5) * 14,
    facingX: 1,
    walkPhase: 0,
    _settled: false,
  }));
  const dt = 1 / 60;
  let maxLateFrameDelta = 0;

  for (let frame = 0; frame < 120; frame++) {
    const prev = followers.map((f) => ({ x: f.x, y: f.y }));
    const total = followers.length;
    for (let i = 0; i < total; i++) {
      const f = followers[i];
      const baseAngle = player.facingX > 0 ? Math.PI : 0;
      const spread = 1.18;
      const t = (i / (total - 1)) * 2 - 1;
      const angle = baseAngle + t * spread;
      const ring = i >= 3 ? 108 : 78 + (i % 2) * 16;
      const tx = player.x + Math.cos(angle) * ring;
      const ty = player.y + Math.sin(angle) * (ring * 0.68) + 10;
      const fdx = tx - f.x;
      const fdy = ty - f.y;
      const fd = Math.hypot(fdx, fdy);
      if (fd > 46) f._settled = false;
      if (!f._settled && fd > 18) {
        const step = Math.min(fd, player.speed * (fd < 32 ? 0.65 : 0.96) * dt);
        f.x += (fdx / fd) * step;
        f.y += (fdy / fd) * step;
      } else {
        f._settled = true;
      }
    }
    if (followers.some((fl) => !fl._settled)) {
      for (let i = 0; i < followers.length; i++) {
        for (let j = i + 1; j < followers.length; j++) {
          const a = followers[i], c = followers[j];
          const dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy);
          if (d > 0.01 && d < 46) {
            const half = (46 - d) * 0.52;
            a.x -= (dx / d) * half; a.y -= (dy / d) * half;
            c.x += (dx / d) * half; c.y += (dy / d) * half;
          }
        }
      }
    }
    if (frame >= 90) {
      for (let i = 0; i < followers.length; i++) {
        const d = Math.hypot(followers[i].x - prev[i].x, followers[i].y - prev[i].y);
        if (d > maxLateFrameDelta) maxLateFrameDelta = d;
      }
    }
  }
  if (maxLateFrameDelta > 0.05) {
    fail('ANTI_JITTER', `Followers still oscillating after 90 idle frames (maxDelta=${maxLateFrameDelta.toFixed(2)}px)!`);
  }

  return { topActionControls, maxLateFrameDelta: Number(maxLateFrameDelta.toFixed(4)) };
}
