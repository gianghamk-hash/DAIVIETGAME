/**
 * DAIVIETGAME v2.54.0 — Story-Synced Map Atmosphere & Day/Night VFX Engine
 * Renders cohesive environmental layers across all scenes, reacting dynamically
 * to story lighting ('day' | 'dusk' | 'night' | 'storm'):
 *   1. Fire (fires): animated multi-layer flickering flames, warm lighting-scaled glow & rising embers
 *   2. Fog / Mist (fog): layered drifting volumetric mist banks tinted by time of day
 *   3. Clouds (clouds): multi-puff drifting clouds + ground cloud shadows (outdoor maps only)
 *   4. Wind (wind): curved translucent wind-gust ribbons sweeping across outdoor scenes
 *   5. Day/Dusk Sunbeams & Night Fireflies: subtle outdoor atmospheric accents synced to lighting
 */

export const SCENE_ATMOSPHERE = {
  filmset: {
    fires: [],
    fog: { count: 2, color: '148, 163, 184', alpha: 0.08, speed: 0.012, scale: 0.9 },
    clouds: null,
    wind: null,
  },
  arena: {
    fires: [
      { x: 1035, y: 365, scale: 0.72 },
      { x: 1625, y: 365, scale: 0.72 },
    ],
    fog: { count: 3, color: '226, 232, 240', alpha: 0.08, speed: 0.014, scale: 1.0 },
    clouds: { count: 4, color: '255, 252, 244', alpha: 0.14, speed: 0.018, shadowAlpha: 0.055 },
    wind: { count: 5, color: '241, 245, 249', alpha: 0.24, speed: 1.05, angle: 0.12 },
  },
  inn: {
    fires: [
      { x: 370, y: 534, scale: 1.05 },
      { x: 245, y: 420, scale: 0.65 },
    ],
    fog: { count: 2, color: '241, 245, 249', alpha: 0.07, speed: 0.011, scale: 0.9 },
    clouds: { count: 3, color: '255, 250, 240', alpha: 0.12, speed: 0.015, shadowAlpha: 0.045 },
    wind: { count: 4, color: '254, 243, 199', alpha: 0.20, speed: 0.85, angle: 0.08 },
  },
  forge: {
    fires: [
      { x: 440, y: 325, scale: 1.35 },
      { x: 235, y: 430, scale: 0.85 },
    ],
    fog: { count: 2, color: '120, 113, 108', alpha: 0.11, speed: 0.010, scale: 0.85 },
    clouds: null,
    wind: null,
  },
  bamboo: {
    fires: [],
    fog: { count: 4, color: '216, 243, 220', alpha: 0.14, speed: 0.016, scale: 1.15 },
    clouds: { count: 3, color: '248, 250, 252', alpha: 0.12, speed: 0.017, shadowAlpha: 0.05 },
    wind: { count: 6, color: '220, 252, 231', alpha: 0.28, speed: 1.25, angle: 0.16 },
  },
  east_pass: {
    fires: [{ x: 1320, y: 425, scale: 0.78 }],
    fog: { count: 4, color: '203, 213, 225', alpha: 0.14, speed: 0.018, scale: 1.1 },
    clouds: { count: 4, color: '248, 250, 252', alpha: 0.15, speed: 0.022, shadowAlpha: 0.06 },
    wind: { count: 7, color: '226, 232, 240', alpha: 0.30, speed: 1.4, angle: 0.18 },
  },
  free_roam: {
    fires: [{ x: 370, y: 534, scale: 1.0 }],
    fog: { count: 4, color: '226, 232, 240', alpha: 0.10, speed: 0.014, scale: 1.05 },
    clouds: { count: 5, color: '255, 252, 244', alpha: 0.14, speed: 0.018, shadowAlpha: 0.05 },
    wind: { count: 5, color: '241, 245, 249', alpha: 0.24, speed: 1.05, angle: 0.12 },
  },
  region2: {
    fires: [
      { x: 215, y: 485, scale: 0.72 },
      { x: 545, y: 485, scale: 0.72 },
    ],
    fog: { count: 3, color: '224, 242, 254', alpha: 0.10, speed: 0.014, scale: 0.95 },
    clouds: { count: 4, color: '255, 252, 246', alpha: 0.15, speed: 0.018, shadowAlpha: 0.05 },
    wind: { count: 5, color: '220, 252, 231', alpha: 0.25, speed: 1.1, angle: 0.14 },
  },
  region2_hall: {
    fires: [
      { x: 272, y: 608, scale: 0.64 },
      { x: 426, y: 515, scale: 0.64 },
    ],
    fog: { count: 2, color: '254, 243, 199', alpha: 0.06, speed: 0.008, scale: 0.8 },
    clouds: null,
    wind: null,
  },
  region2_mountain: {
    fires: [],
    fog: { count: 5, color: '224, 242, 254', alpha: 0.18, speed: 0.020, scale: 1.2 },
    clouds: { count: 5, color: '255, 255, 255', alpha: 0.22, speed: 0.024, shadowAlpha: 0.065 },
    wind: { count: 7, color: '224, 242, 254', alpha: 0.32, speed: 1.45, angle: 0.15 },
  },
  region3: {
    fires: [
      { x: 240, y: 445, scale: 0.66 },
      { x: 525, y: 445, scale: 0.66 },
    ],
    fog: { count: 2, color: '241, 245, 249', alpha: 0.08, speed: 0.012, scale: 0.9 },
    clouds: { count: 3, color: '255, 250, 240', alpha: 0.13, speed: 0.016, shadowAlpha: 0.045 },
    wind: { count: 4, color: '254, 249, 195', alpha: 0.22, speed: 0.9, angle: 0.10 },
  },
  region3_vault: {
    fires: [
      { x: 285, y: 585, scale: 0.62 },
      { x: 505, y: 585, scale: 0.62 },
    ],
    fog: { count: 3, color: '148, 163, 184', alpha: 0.10, speed: 0.009, scale: 0.85 },
    clouds: null,
    wind: null,
  },
  region3_dock: {
    fires: [{ x: 185, y: 695, scale: 0.72 }],
    fog: { count: 5, color: '186, 230, 253', alpha: 0.17, speed: 0.019, scale: 1.15 },
    clouds: { count: 4, color: '241, 245, 249', alpha: 0.15, speed: 0.020, shadowAlpha: 0.05 },
    wind: { count: 6, color: '186, 230, 253', alpha: 0.28, speed: 1.25, angle: 0.12 },
  },
  region3_prison: {
    fires: [
      { x: 175, y: 565, scale: 0.78 },
      { x: 555, y: 575, scale: 0.78 },
    ],
    fog: { count: 3, color: '100, 116, 139', alpha: 0.12, speed: 0.010, scale: 0.9 },
    clouds: null,
    wind: null,
  },
  region4: {
    fires: [{ x: 350, y: 495, scale: 0.75 }],
    fog: { count: 5, color: '186, 230, 253', alpha: 0.18, speed: 0.020, scale: 1.15 },
    clouds: { count: 4, color: '248, 250, 252', alpha: 0.17, speed: 0.022, shadowAlpha: 0.06 },
    wind: { count: 6, color: '224, 242, 254', alpha: 0.30, speed: 1.35, angle: 0.14 },
  },
  region4_haivan: {
    fires: [
      { x: 378, y: 315, scale: 0.78 },
    ],
    fog: { count: 6, color: '224, 242, 254', alpha: 0.22, speed: 0.024, scale: 1.3 },
    clouds: { count: 6, color: '255, 255, 255', alpha: 0.25, speed: 0.028, shadowAlpha: 0.07 },
    wind: { count: 8, color: '224, 242, 254', alpha: 0.36, speed: 1.65, angle: 0.20 },
  },
  region4_bacgiang: {
    fires: [{ x: 215, y: 615, scale: 0.72 }],
    fog: { count: 4, color: '203, 213, 225', alpha: 0.15, speed: 0.017, scale: 1.05 },
    clouds: { count: 4, color: '248, 250, 252', alpha: 0.16, speed: 0.020, shadowAlpha: 0.05 },
    wind: { count: 5, color: '226, 232, 240', alpha: 0.26, speed: 1.2, angle: 0.12 },
  },
  region5: {
    fires: [
      { x: 118, y: 545, scale: 1.15 },
      { x: 150, y: 920, scale: 0.92 },
      { x: 610, y: 880, scale: 0.95 },
    ],
    fog: { count: 4, color: '203, 213, 225', alpha: 0.14, speed: 0.022, scale: 1.1 },
    clouds: { count: 5, color: '226, 232, 240', alpha: 0.18, speed: 0.026, shadowAlpha: 0.07 },
    wind: { count: 7, color: '254, 215, 170', alpha: 0.30, speed: 1.5, angle: 0.18 },
  },
  region5_refuge: {
    fires: [
      { x: 298, y: 448, scale: 0.92 },
      { x: 494, y: 548, scale: 0.95 },
      { x: 255, y: 640, scale: 0.92 },
    ],
    fog: { count: 4, color: '203, 213, 225', alpha: 0.15, speed: 0.018, scale: 1.05 },
    clouds: { count: 4, color: '226, 232, 240', alpha: 0.16, speed: 0.022, shadowAlpha: 0.06 },
    wind: { count: 6, color: '241, 245, 249', alpha: 0.28, speed: 1.35, angle: 0.15 },
  },
  region5_supply: {
    fires: [{ x: 310, y: 640, scale: 0.80 }],
    fog: { count: 5, color: '203, 213, 225', alpha: 0.18, speed: 0.020, scale: 1.2 },
    clouds: { count: 4, color: '241, 245, 249', alpha: 0.18, speed: 0.024, shadowAlpha: 0.06 },
    wind: { count: 7, color: '226, 232, 240', alpha: 0.32, speed: 1.45, angle: 0.16 },
  },
  region6: {
    fires: [
      { x: 185, y: 495, scale: 1.05 },
      { x: 575, y: 925, scale: 1.05 },
    ],
    fog: { count: 5, color: '185, 28, 28', alpha: 0.20, speed: 0.024, scale: 1.25 },
    clouds: { count: 5, color: '153, 27, 27', alpha: 0.16, speed: 0.026, shadowAlpha: 0.08 },
    wind: { count: 8, color: '252, 165, 165', alpha: 0.32, speed: 1.6, angle: 0.20 },
  },
  region6_command: {
    fires: [
      { x: 272, y: 472, scale: 0.72 },
      { x: 482, y: 472, scale: 0.72 },
      { x: 274, y: 545, scale: 0.72 },
      { x: 480, y: 545, scale: 0.72 },
      { x: 230, y: 682, scale: 0.86 },
      { x: 526, y: 682, scale: 0.86 },
      { x: 210, y: 965, scale: 0.94 },
      { x: 548, y: 965, scale: 0.94 },
    ],
    fog: { count: 2, color: '127, 29, 29', alpha: 0.10, speed: 0.012, scale: 0.9 },
    clouds: null,
    wind: null,
  },
  region7: {
    fires: [
      { x: 205, y: 645, scale: 1.12 },
      { x: 550, y: 645, scale: 1.12 },
    ],
    fog: { count: 5, color: '153, 27, 27', alpha: 0.20, speed: 0.022, scale: 1.25 },
    clouds: { count: 5, color: '127, 29, 29', alpha: 0.18, speed: 0.025, shadowAlpha: 0.085 },
    wind: { count: 8, color: '254, 202, 202', alpha: 0.34, speed: 1.55, angle: 0.18 },
  },
  region7_dawn: {
    fires: [
      { x: 185, y: 485, scale: 0.76 },
      { x: 570, y: 485, scale: 0.76 },
      { x: 185, y: 735, scale: 0.76 },
      { x: 570, y: 735, scale: 0.76 },
    ],
    fog: { count: 4, color: '253, 230, 138', alpha: 0.12, speed: 0.014, scale: 1.1 },
    clouds: { count: 5, color: '254, 243, 199', alpha: 0.20, speed: 0.018, shadowAlpha: 0.045 },
    wind: { count: 5, color: '254, 240, 138', alpha: 0.26, speed: 1.0, angle: 0.10 },
  },
  world: {
    fires: [],
    fog: { count: 3, color: '241, 245, 249', alpha: 0.09, speed: 0.012, scale: 1.2 },
    clouds: { count: 8, color: '255, 252, 244', alpha: 0.20, speed: 0.018, shadowAlpha: 0.06 },
    wind: { count: 6, color: '255, 251, 235', alpha: 0.22, speed: 0.95, angle: 0.08 },
  },
  dynamic: {
    fires: [],
    fog: { count: 3, color: '226, 232, 240', alpha: 0.10, speed: 0.015, scale: 1.0 },
    clouds: { count: 3, color: '255, 252, 244', alpha: 0.14, speed: 0.018, shadowAlpha: 0.05 },
    wind: { count: 4, color: '241, 245, 249', alpha: 0.22, speed: 1.0, angle: 0.12 },
  },
};

export function getSceneAtmosphere(sceneId) {
  return SCENE_ATMOSPHERE[sceneId] || SCENE_ATMOSPHERE.dynamic;
}

/**
 * Draw animated flickering fire tongues + warm radial glow + rising sparks
 * Intensity scales dynamically with story lighting (stronger warm pool at night/dusk, stronger wind sway in storm).
 */
function drawFireNode(ctx, fx, fy, scale, now, sparks, seedOffset, lighting = 'day') {
  const isNight = lighting === 'night';
  const isDusk = lighting === 'dusk';
  const isStorm = lighting === 'storm';
  const swayMul = isStorm ? 1.55 : 1.0;
  const pulse = 0.88 + Math.sin(now * 0.011 + seedOffset) * 0.12;
  const sway = Math.sin(now * 0.015 + seedOffset * 1.7) * 3.8 * scale * swayMul + (isStorm ? 2.4 * scale : 0);
  const sway2 = Math.cos(now * 0.019 + seedOffset * 2.3) * 2.4 * scale * swayMul + (isStorm ? 1.4 * scale : 0);

  // Warm ambient ground/air glow (expanded & brighter at night/dusk)
  const glowScale = isNight ? 1.38 : (isDusk ? 1.2 : 1.0);
  const glowCoreA = isNight ? 0.62 : (isDusk ? 0.54 : 0.46);
  const glowMidA = isNight ? 0.27 : (isDusk ? 0.22 : 0.18);
  const glowR = 88 * scale * pulse * glowScale;
  const glow = ctx.createRadialGradient(fx, fy - 6 * scale, 4, fx, fy - 6 * scale, glowR);
  glow.addColorStop(0, `rgba(255, 174, 62, ${glowCoreA})`);
  glow.addColorStop(0.5, `rgba(234, 88, 12, ${glowMidA})`);
  glow.addColorStop(1, 'rgba(234, 88, 12, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(fx, fy - 6 * scale, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Outer crimson-orange flame tongue
  ctx.fillStyle = 'rgba(234, 88, 12, 0.90)';
  ctx.beginPath();
  ctx.moveTo(fx - 13 * scale, fy + 2 * scale);
  ctx.quadraticCurveTo(fx - 15 * scale, fy - 18 * scale, fx + sway, fy - 33 * scale * pulse);
  ctx.quadraticCurveTo(fx + 15 * scale, fy - 18 * scale, fx + 13 * scale, fy + 2 * scale);
  ctx.closePath();
  ctx.fill();

  // Middle amber flame tongue
  ctx.fillStyle = 'rgba(251, 146, 60, 0.92)';
  ctx.beginPath();
  ctx.moveTo(fx - 9 * scale, fy + 1 * scale);
  ctx.quadraticCurveTo(fx - 10 * scale, fy - 14 * scale, fx + sway2, fy - 25 * scale * pulse);
  ctx.quadraticCurveTo(fx + 10 * scale, fy - 14 * scale, fx + 9 * scale, fy + 1 * scale);
  ctx.closePath();
  ctx.fill();

  // Hot white-gold inner core
  ctx.fillStyle = 'rgba(254, 240, 138, 0.95)';
  ctx.beginPath();
  ctx.moveTo(fx - 5.2 * scale, fy);
  ctx.quadraticCurveTo(fx - 5 * scale, fy - 8 * scale, fx + sway * 0.45, fy - 15 * scale * pulse);
  ctx.quadraticCurveTo(fx + 5 * scale, fy - 8 * scale, fx + 5.2 * scale, fy);
  ctx.closePath();
  ctx.fill();

  // Rising glowing embers
  if (sparks && sparks.length) {
    const step = Math.max(1, Math.floor(sparks.length / 8));
    for (let i = 0; i < sparks.length; i += step) {
      const s = sparks[i];
      const alpha = Math.max(0, (1 - s.life) * (isNight ? 0.98 : 0.90));
      ctx.fillStyle = `rgba(255, 205, 95, ${alpha})`;
      ctx.beginPath();
      ctx.arc(
        fx + s.x * 1.15 * scale + sway * 0.4,
        fy + s.y * 1.35 * scale,
        Math.max(1, s.size * 0.85 * scale * (1 - s.life * 0.45)),
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }
}

/**
 * Draw layered drifting fog/mist bands tinted by time-of-day lighting
 */
function drawFogLayer(ctx, sc, cfg, now, lighting = 'day') {
  if (!cfg || !cfg.count) return;
  const cb = sc.camBounds || { minX: 0, maxX: sc.worldW, minY: 0, maxY: sc.worldH };
  const spanW = Math.max(400, cb.maxX - cb.minX);
  const spanH = Math.max(400, cb.maxY - cb.minY);
  const count = cfg.count;
  const scale = cfg.scale || 1.0;

  let color = cfg.color;
  let alpha = cfg.alpha;
  let speed = cfg.speed;
  if (lighting === 'night') {
    color = '148, 163, 198';
    alpha = Math.min(0.28, cfg.alpha * 1.18);
  } else if (lighting === 'dusk') {
    color = '251, 191, 148';
    alpha = Math.min(0.25, cfg.alpha * 1.12);
  } else if (lighting === 'storm') {
    color = '100, 116, 139';
    alpha = Math.min(0.30, cfg.alpha * 1.25);
    speed = cfg.speed * 1.45;
  }

  for (let i = 0; i < count; i++) {
    const dir = i % 2 === 0 ? 1 : -0.72;
    const period = spanW + 420;
    const raw = (now * speed * dir + i * 270) % period;
    const mx = cb.minX + ((raw + period) % period) - 210;
    const my = cb.minY + ((i + 0.5) / count) * spanH + Math.sin(now * 0.00055 + i * 1.9) * 26;
    const rx = (195 + (i % 3) * 45) * scale;
    const ry = (64 + (i % 2) * 22) * scale;

    const g = ctx.createRadialGradient(mx, my, 16, mx, my, rx);
    g.addColorStop(0, `rgba(${color}, ${alpha.toFixed(3)})`);
    g.addColorStop(0.55, `rgba(${color}, ${(alpha * 0.45).toFixed(3)})`);
    g.addColorStop(1, `rgba(${color}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(mx, my, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Draw soft drifting clouds + translucent ground shadows on outdoor maps,
 * adapting palette and speed to story lighting (day / dusk / night / storm).
 */
function drawCloudsLayer(ctx, sc, cfg, now, lighting = 'day') {
  if (!cfg || !cfg.count) return;
  const cb = sc.camBounds || { minX: 0, maxX: sc.worldW, minY: 0, maxY: sc.worldH };
  const spanW = Math.max(400, cb.maxX - cb.minX);
  const spanH = Math.max(400, cb.maxY - cb.minY);
  const count = cfg.count;

  let color = cfg.color;
  let alpha = cfg.alpha;
  let shadowAlpha = cfg.shadowAlpha || 0;
  let speedMul = 1.0;
  if (lighting === 'dusk') {
    color = '253, 186, 116';
    alpha = Math.min(0.28, cfg.alpha * 1.15);
    shadowAlpha = shadowAlpha * 1.15;
  } else if (lighting === 'night') {
    color = '148, 163, 198';
    alpha = cfg.alpha * 0.82;
    shadowAlpha = shadowAlpha * 0.55;
  } else if (lighting === 'storm') {
    color = '71, 85, 105';
    alpha = Math.min(0.32, cfg.alpha * 1.35);
    shadowAlpha = Math.min(0.14, shadowAlpha * 1.45);
    speedMul = 1.55;
  }

  for (let i = 0; i < count; i++) {
    const speed = cfg.speed * speedMul * (0.82 + (i % 3) * 0.16);
    const period = spanW + 460;
    const cx = cb.minX + ((now * speed + i * 310) % period) - 230;
    const cy = cb.minY + ((i + 0.35) / count) * spanH + Math.sin(now * 0.00035 + i * 2.1) * 20;
    const baseR = 95 + (i % 3) * 28;

    // Subtle ground cloud shadow offset slightly down-right
    if (shadowAlpha > 0) {
      const sg = ctx.createRadialGradient(cx + 34, cy + 56, 12, cx + 34, cy + 56, baseR * 1.45);
      sg.addColorStop(0, `rgba(15, 23, 42, ${shadowAlpha.toFixed(3)})`);
      sg.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse(cx + 34, cy + 56, baseR * 1.55, baseR * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3 overlapping soft puffs for organic cloud silhouette
    const puffs = [
      [0, 0, baseR * 1.15, baseR * 0.42, alpha],
      [-baseR * 0.52, 6, baseR * 0.78, baseR * 0.32, alpha * 0.8],
      [baseR * 0.55, 8, baseR * 0.82, baseR * 0.34, alpha * 0.85],
    ];
    for (const [ox, oy, rx, ry, a] of puffs) {
      const cg = ctx.createRadialGradient(cx + ox, cy + oy, 10, cx + ox, cy + oy, rx);
      cg.addColorStop(0, `rgba(${color}, ${a.toFixed(3)})`);
      cg.addColorStop(0.6, `rgba(${color}, ${(a * 0.45).toFixed(3)})`);
      cg.addColorStop(1, `rgba(${color}, 0)`);
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(cx + ox, cy + oy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/**
 * Draw graceful curved wind-gust ribbons sweeping across the scene
 */
function drawWindLayer(ctx, sc, cfg, now, lighting = 'day') {
  if (!cfg || !cfg.count) return;
  const cb = sc.camBounds || { minX: 0, maxX: sc.worldW, minY: 0, maxY: sc.worldH };
  const spanW = Math.max(400, cb.maxX - cb.minX);
  const spanH = Math.max(400, cb.maxY - cb.minY);
  const count = cfg.count;
  const angle = cfg.angle || 0.12;

  let color = cfg.color;
  let speed = cfg.speed;
  let alphaMul = 1.0;
  if (lighting === 'night') {
    color = '186, 230, 253';
    alphaMul = 0.82;
  } else if (lighting === 'dusk') {
    color = '254, 215, 170';
    alphaMul = 1.05;
  } else if (lighting === 'storm') {
    color = '203, 213, 225';
    speed = cfg.speed * 1.5;
    alphaMul = 1.32;
  }

  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const cycleSec = 4.2 + (i % 4) * 0.9;
    const t = ((now * 0.001 * speed) / cycleSec + i * 0.27) % 1;
    const fade = Math.sin(t * Math.PI);
    if (fade < 0.04) continue;

    const gx = cb.minX - 110 + t * (spanW + 220);
    const gy = cb.minY + (((i * 0.618 + 0.14) % 0.84) + 0.08) * spanH + Math.sin(t * Math.PI * 2 + i) * 18;
    const len = 78 + (i % 3) * 32;
    const curl = (i % 2 === 0 ? -1 : 1) * (10 + (i % 3) * 4);
    const a = Math.min(0.55, cfg.alpha * alphaMul * fade);

    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate(angle);
    const lg = ctx.createLinearGradient(-len * 0.5, 0, len * 0.5, 0);
    lg.addColorStop(0, `rgba(${color}, 0)`);
    lg.addColorStop(0.35, `rgba(${color}, ${a.toFixed(3)})`);
    lg.addColorStop(0.75, `rgba(${color}, ${(a * 0.85).toFixed(3)})`);
    lg.addColorStop(1, `rgba(${color}, 0)`);
    ctx.strokeStyle = lg;
    ctx.lineWidth = 1.6 + (i % 2) * 0.7;

    ctx.beginPath();
    ctx.moveTo(-len * 0.5, 0);
    ctx.bezierCurveTo(-len * 0.15, curl, len * 0.2, -curl * 0.85, len * 0.5, curl * 0.35);
    ctx.stroke();

    if (i % 2 === 0) {
      ctx.beginPath();
      ctx.arc(len * 0.5 + 3, curl * 0.35 - 4, 4.5, 0.2, Math.PI * 1.45);
      ctx.stroke();
    }
    ctx.restore();
  }
}

/**
 * Draw subtle glowing fireflies floating on outdoor scenes during 'night' lighting
 */
function drawNightFireflies(ctx, sc, now) {
  const cb = sc.camBounds || { minX: 0, maxX: sc.worldW, minY: 0, maxY: sc.worldH };
  const spanW = Math.max(360, cb.maxX - cb.minX);
  const spanH = Math.max(360, cb.maxY - cb.minY);
  const count = sc.id === 'world' ? 14 : 10;

  for (let i = 0; i < count; i++) {
    const t = now * 0.00055 + i * 1.73;
    const fx = cb.minX + (((i * 0.37 + 0.11) % 0.82) + 0.09) * spanW + Math.sin(t * 1.2 + i) * 34;
    const fy = cb.minY + (((i * 0.61 + 0.13) % 0.80) + 0.10) * spanH + Math.cos(t * 0.9 + i * 2.1) * 26;
    const glow = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(now * 0.0038 + i * 2.4), 2);
    const r = 7 + (i % 3) * 2.5;
    const rg = ctx.createRadialGradient(fx, fy, 0.5, fx, fy, r);
    rg.addColorStop(0, `rgba(254, 240, 138, ${(0.82 * glow).toFixed(3)})`);
    rg.addColorStop(0.45, `rgba(190, 242, 100, ${(0.32 * glow).toFixed(3)})`);
    rg.addColorStop(1, 'rgba(190, 242, 100, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(fx, fy, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Draw gentle diagonal sunlight/sunset rays across outdoor scenes during 'day' and 'dusk'
 */
function drawSunbeams(ctx, sc, now, lighting) {
  const cb = sc.camBounds || { minX: 0, maxX: sc.worldW, minY: 0, maxY: sc.worldH };
  const spanW = Math.max(360, cb.maxX - cb.minX);
  const spanH = Math.max(360, cb.maxY - cb.minY);
  const isDusk = lighting === 'dusk';
  const isDawn = sc.id === 'region7_dawn';
  const color = isDusk ? '253, 186, 116' : (isDawn ? '254, 240, 138' : '255, 251, 235');
  const baseA = isDusk ? 0.075 : (isDawn ? 0.085 : 0.045);

  ctx.save();
  for (let i = 0; i < 3; i++) {
    const pulse = 0.72 + 0.28 * Math.sin(now * 0.0007 + i * 2.1);
    const sx = cb.minX + (0.18 + i * 0.30) * spanW + Math.sin(now * 0.00025 + i) * 24;
    const sy = cb.minY;
    const beamW = 78 + (i % 2) * 32;
    const slant = spanW * 0.28;
    const g = ctx.createLinearGradient(sx, sy, sx + slant, sy + spanH * 0.85);
    g.addColorStop(0, `rgba(${color}, ${(baseA * pulse).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(${color}, ${(baseA * 0.45 * pulse).toFixed(3)})`);
    g.addColorStop(1, `rgba(${color}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(sx - beamW * 0.5, sy);
    ctx.lineTo(sx + beamW * 0.5, sy);
    ctx.lineTo(sx + slant + beamW * 0.85, sy + spanH * 0.88);
    ctx.lineTo(sx + slant - beamW * 0.35, sy + spanH * 0.88);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Render ground-level atmosphere layers (Fire + Fog) BEFORE actors or in ambient pass
 */
export function renderAtmosphereGround(ctx, sc, now, sparks, lighting = 'day') {
  const cfg = getSceneAtmosphere(sc?.id);
  if (!cfg) return;
  const cb = sc.camBounds || { minX: 0, maxX: sc.worldW, minY: 0, maxY: sc.worldH };
  const inView = (x, y) => x >= cb.minX - 90 && x <= cb.maxX + 90 && y >= cb.minY - 90 && y <= cb.maxY + 90;

  ctx.save();
  if (cfg.fires && cfg.fires.length) {
    for (let i = 0; i < cfg.fires.length; i++) {
      const f = cfg.fires[i];
      if (!inView(f.x, f.y)) continue;
      drawFireNode(ctx, f.x, f.y, f.scale || 1.0, now, sparks, i * 1.37, lighting);
    }
  }
  if (cfg.fog) {
    drawFogLayer(ctx, sc, cfg.fog, now, lighting);
  }
  ctx.restore();
}

/**
 * Render overhead atmosphere layers (Clouds + Wind + Sunbeams / Night Fireflies) ABOVE actors
 */
export function renderAtmosphereSky(ctx, sc, now, lighting = 'day') {
  const cfg = getSceneAtmosphere(sc?.id);
  if (!cfg) return;
  const isOutdoor = Boolean(cfg.clouds);
  ctx.save();
  if (isOutdoor && (lighting === 'day' || lighting === 'dusk')) {
    drawSunbeams(ctx, sc, now, lighting);
  }
  if (cfg.clouds) {
    drawCloudsLayer(ctx, sc, cfg.clouds, now, lighting);
  }
  if (cfg.wind) {
    drawWindLayer(ctx, sc, cfg.wind, now, lighting);
  }
  if (isOutdoor && lighting === 'night') {
    drawNightFireflies(ctx, sc, now);
  }
  ctx.restore();
}
