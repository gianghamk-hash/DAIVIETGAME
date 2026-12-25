/**
 * DAIVIETGAME v0.4.0 — Core 8x4 Auto-Battler Tactical Combat Engine
 * Ported directly from wuxia-autobattler core mechanics:
 * - 8x4 Grid (Home x=0..3, Enemy x=4..7, y=0..3) with Chebyshev distance & 8-dir BFS pathfinding
 * - Real-time independent attack timers, Energy/Nộ (0-100), Auto/Manual Ultimate toggle
 * - Ngũ Hành 5-element counter multiplier (+20% khắc hệ), Stun (Choáng) & Shield (Hộ thuẫn)
 * - Tap enemy on grid to set Focus Target (Tập trung hỏa lực), 1x/2x Speed, 3x2 HD fighter sheets
 */

export const GRID_COLS = 8;
export const GRID_ROWS = 4;
export const HOME_COLS = 4;

const FIGHTER_KEYS = ['tran_phong', 'kha_van', 'ha_lap', 'van_loi', 'son_tac', 'hac_anh', 'ngu_vien'];

// Ngũ Hành counter cycle: Kim > Mộc > Thổ > Thủy > Hỏa > Kim
const ELEMENT_COUNTERS = {
  Kim: 'Mộc',
  Mộc: 'Thổ',
  Thổ: 'Thủy',
  Thủy: 'Hỏa',
  Hỏa: 'Kim',
};

const ELEMENT_COLORS = {
  Kim: '#f4d37a',
  Mộc: '#72d98c',
  Thủy: '#6bc9ff',
  Hỏa: '#ff7d5c',
  Thổ: '#d4a36a',
};

function elementMultiplier(attacker, defender) {
  if (!attacker?.element || !defender?.element) return 1;
  if (ELEMENT_COUNTERS[attacker.element] === defender.element) return 1.2;
  if (ELEMENT_COUNTERS[defender.element] === attacker.element) return 0.9;
  return 1;
}

function enemyElementForSprite(sprite) {
  if (sprite === 'hac_anh') return 'Thủy';
  if (sprite === 'son_tac') return 'Mộc';
  if (sprite === 'ngu_vien') return 'Kim';
  if (sprite === 'ha_lap') return 'Thổ';
  return 'Thổ';
}

function enemyRangeForSprite(sprite) {
  if (sprite === 'hac_anh') return 2;
  return 1;
}

const BATTLE_STAGES = {
  D01H06: { crop: [90, 320, 760, 460], tint: 'rgba(24, 16, 10, 0.32)', label: 'Sân Quán Rồng Lửa' },
  D01H10: { crop: [60, 390, 740, 450], tint: 'rgba(38, 20, 10, 0.36)', label: 'Sân Bếp Quán Rồng Lửa' },
  D01H14: { crop: [110, 325, 760, 460], tint: 'rgba(10, 18, 46, 0.56)', label: 'Sân Quán Rồng Lửa · Nửa Đêm' },
  D01H17: { crop: [1040, 35, 820, 480], tint: 'rgba(10, 26, 44, 0.50)', label: 'Rừng Trúc Sau Quán · Đêm' },
  D01H19: { crop: [1100, 330, 800, 480], tint: 'rgba(40, 22, 12, 0.34)', label: 'Lối Núi Phía Đông' },
};

// Grid pixel geometry on 960x600 canvas
const BOARD = { x: 48, y: 128, w: 864, h: 416 };
const CELL_W = BOARD.w / GRID_COLS;
const CELL_H = BOARD.h / GRID_ROWS;

function cellCenter(gx, gy) {
  return {
    x: BOARD.x + (gx + 0.5) * CELL_W,
    y: BOARD.y + (gy + 0.5) * CELL_H,
  };
}

function chebyshev(a, b) {
  return Math.max(Math.abs(a.gx - b.gx), Math.abs(a.gy - b.gy));
}

export class BattleEngine {
  constructor(canvas, mapImg, audio, ui) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.mapImg = mapImg;
    this.audio = audio;
    this.ui = ui;

    this.sheets = {};
    for (const k of FIGHTER_KEYS) {
      const im = new Image();
      im.src = `./assets/images/fighters/${k}.webp`;
      this.sheets[k] = im;
    }

    this.speed = 1;
    this.autoUltimate = true;
    this.state = null;
    this.onVictory = null;

    // Tap enemy on 8x4 grid to set Focus Target (exact wuxia-autobattler mechanic)
    this.canvas.addEventListener('pointerdown', (e) => {
      if (!this.state || this.state.over) return;
      const rect = this.canvas.getBoundingClientRect();
      const sx = ((e.clientX - rect.left) / rect.width) * this.canvas.width;
      const sy = ((e.clientY - rect.top) / rect.height) * this.canvas.height;
      const hit = this.state.units.find(
        (u) => u.side === 'enemy' && u.hp > 0 && Math.hypot(sx - u.vx, sy - (u.vy - 24)) < 54
      );
      if (hit) {
        this.state.focusId = this.state.focusId === hit.id ? null : hit.id;
        this.ui.logEl.textContent = this.state.focusId
          ? `Tập trung hỏa lực vào ${hit.name}!`
          : 'Đã hủy khóa mục tiêu tập trung.';
      }
    });
  }

  start(pack, heroLevel, formation, epId, onVictory) {
    this.onVictory = onVictory;
    this.canvas.width = 960;
    this.canvas.height = 600;
    this.ui.resultEl.hidden = true;

    const hpScale = 1 + (heroLevel - 1) * 0.14;
    const atkScale = 1 + (heroLevel - 1) * 0.12;
    const form = formation || { hero: { x: 3, y: 1 }, kv: { x: 1, y: 2 } };
    const hc = form.hero || { x: 3, y: 1 };
    const kc = form.kv || { x: 1, y: 2 };

    const makeUnit = (cfg) => {
      const pos = cellCenter(cfg.gx, cfg.gy);
      return {
        ...cfg,
        vx: pos.x,
        vy: pos.y,
        maxHp: cfg.hp,
        shield: 0,
        stun: 0,
        attackCd: 0.35 + Math.random() * 0.25,
        moveCd: 0,
        pose: 0,
        lunge: 0,
        hitT: 0,
      };
    };

    const heroIsFront = hc.x >= 2;
    const kvIsFront = kc.x >= 2;

    const allies = [
      makeUnit({
        id: 'hero',
        side: 'ally',
        name: 'Trần Phong',
        sprite: 'tran_phong',
        element: 'Hỏa',
        gx: Math.max(0, Math.min(3, hc.x)),
        gy: Math.max(0, Math.min(3, hc.y)),
        hp: Math.round(330 * hpScale),
        mp: 40,
        atk: Math.round(52 * atkScale * (heroIsFront ? 1.0 : 1.1)),
        defMul: heroIsFront ? 0.88 : 1.0,
        range: 1,
        atkInterval: 1.05,
      }),
      makeUnit({
        id: 'kv',
        side: 'ally',
        name: 'Kha Vân',
        sprite: 'kha_van',
        element: 'Kim',
        gx: Math.max(0, Math.min(3, kc.x)),
        gy: Math.max(0, Math.min(3, kc.y)),
        hp: Math.round(300 * hpScale),
        mp: 50,
        atk: Math.round(48 * atkScale * (kvIsFront ? 1.0 : 1.12)),
        defMul: kvIsFront ? 0.88 : 1.0,
        range: 2,
        atkInterval: 1.12,
      }),
    ];

    const enemyCells = pack.enemies.length === 2
      ? [{ x: 4, y: 1 }, { x: 5, y: 2 }]
      : [{ x: 4, y: 0 }, { x: 5, y: 1 }, { x: 4, y: 3 }];

    const enemies = pack.enemies.map((e, i) => {
      const c = enemyCells[i] || { x: 5, y: i % 4 };
      return makeUnit({
        id: `e${i}`,
        side: 'enemy',
        name: e.name,
        sprite: e.sprite,
        element: enemyElementForSprite(e.sprite),
        gx: c.x,
        gy: c.y,
        hp: e.hp,
        mp: 0,
        atk: e.atk,
        defMul: 1.0,
        range: enemyRangeForSprite(e.sprite),
        atkInterval: 1.22,
      });
    });

    const stage = BATTLE_STAGES[epId] || { crop: [950, 310, 820, 480], tint: 'rgba(18, 12, 8, 0.36)', label: 'Sân Hội Tây Bắc' };

    this.state = {
      pack,
      stage,
      introT: 0.95,
      elapsed: 0,
      over: false,
      won: false,
      focusId: null,
      shake: 0,
      units: [...allies, ...enemies],
      fx: [],
      floats: [],
    };

    this.ui.logEl.textContent = `${stage.label} — Bàn cờ 8×4 khai trận! Chạm địch để tập trung hỏa lực.`;
    this.ui.roundEl.textContent = '00:00';
    this.syncButtons();
  }

  stop() {
    this.state = null;
  }

  toggleSpeed() {
    this.speed = this.speed === 1 ? 2 : 1;
    return this.speed;
  }

  toggleAutoUltimate() {
    this.autoUltimate = !this.autoUltimate;
    return this.autoUltimate;
  }

  isCellOccupied(gx, gy, excludeId = null) {
    return this.state.units.some((u) => u.hp > 0 && u.id !== excludeId && u.gx === gx && u.gy === gy);
  }

  /** Exact 8-direction BFS pathfinding from wuxia-autobattler GridSystem.js */
  nextStepToward(unit, target) {
    const startKey = `${unit.gx},${unit.gy}`;
    const q = [{ gx: unit.gx, gy: unit.gy, first: null }];
    const seen = new Set([startKey]);
    const dirs = [[1, 0], [-1, 0], [0, -1], [0, 1], [1, -1], [1, 1], [-1, -1], [-1, 1]];

    while (q.length) {
      const cur = q.shift();
      if (Math.max(Math.abs(cur.gx - target.gx), Math.abs(cur.gy - target.gy)) <= unit.range) {
        return cur.first;
      }
      for (const [dx, dy] of dirs) {
        const nx = cur.gx + dx;
        const ny = cur.gy + dy;
        if (nx < 0 || nx >= GRID_COLS || ny < 0 || ny >= GRID_ROWS) continue;
        const key = `${nx},${ny}`;
        if (seen.has(key)) continue;
        if (this.isCellOccupied(nx, ny, unit.id)) continue;
        seen.add(key);
        q.push({ gx: nx, gy: ny, first: cur.first || { gx: nx, gy: ny } });
      }
    }
    return null;
  }

  pickTarget(unit) {
    const opps = this.state.units.filter((u) => u.side !== unit.side && u.hp > 0);
    if (!opps.length) return null;
    if (unit.side === 'ally' && this.state.focusId) {
      const focused = opps.find((o) => o.id === this.state.focusId);
      if (focused) return focused;
    }
    opps.sort((a, b) => chebyshev(unit, a) - chebyshev(unit, b) || a.hp - b.hp);
    return opps[0];
  }

  syncButtons() {
    if (!this.state) return;
    const h = this.state.units.find((u) => u.id === 'hero');
    const k = this.state.units.find((u) => u.id === 'kv');
    const hReady = !this.state.over && this.state.introT <= 0 && h.hp > 0 && h.mp >= 100;
    const kReady = !this.state.over && this.state.introT <= 0 && k.hp > 0 && k.mp >= 100;

    this.ui.btnHero.disabled = !hReady;
    this.ui.btnHero.classList.toggle('ready', hReady);
    this.ui.heroSub.textContent = hReady ? 'Sẵn sàng! (Choáng 1.8s)' : `Nộ: ${Math.min(100, Math.round(h.mp))} / 100`;

    this.ui.btnKv.disabled = !kReady;
    this.ui.btnKv.classList.toggle('ready', kReady);
    this.ui.kvSub.textContent = kReady ? 'Sẵn sàng! (Quét + Hộ thuẫn)' : `Nộ: ${Math.min(100, Math.round(k.mp))} / 100`;
  }

  castUltimate(id) {
    if (!this.state || this.state.over || this.state.introT > 0) return;
    const u = this.state.units.find((x) => x.id === id);
    if (!u || u.hp <= 0 || u.mp < 100 || u.stun > 0) return;
    u.mp = 0;
    u.lunge = 1;
    u.pose = 2;
    this.state.shake = 10;

    const enemies = this.state.units.filter((x) => x.side === 'enemy' && x.hp > 0);
    if (!enemies.length) return;

    if (id === 'hero') {
      const t = this.pickTarget(u);
      if (t) {
        const em = elementMultiplier(u, t);
        const dmg = Math.round(u.atk * 2.45 * em + Math.random() * 14);
        t.stun = 1.8;
        this.applyDamage(t, dmg, '#ffd15c', em > 1 ? 'KHẮC HỆ · CHOÁNG!' : 'LIÊN HOÀN CƯỚC!');
        this.ui.logEl.textContent = `Trần Phong tung Liên Hoàn Cước MMA gây ${dmg} sát thương và làm Choáng ${t.name}!`;
      }
    } else {
      u.shield = Math.round(u.maxHp * 0.22);
      enemies.forEach((e) => {
        const em = elementMultiplier(u, e);
        const dmg = Math.round(u.atk * 1.65 * em + Math.random() * 12);
        this.applyDamage(e, dmg, '#7bf0d4', em > 1 ? 'KHẮC HỆ · KIẾM ẢNH!' : 'KIẾM ẢNH!');
      });
      this.ui.logEl.textContent = 'Kha Vân quét Kiếm Ảnh Ngũ Viện toàn sân và dựng Hộ Thuẫn!';
    }
    this.checkEnd();
    this.syncButtons();
  }

  applyDamage(target, rawDmg, color = '#fff2d0', tag = '') {
    let dmg = Math.max(1, Math.round(rawDmg * (target.defMul ?? 1)));
    if (target.shield > 0) {
      const absorbed = Math.min(target.shield, dmg);
      target.shield -= absorbed;
      dmg -= absorbed;
    }
    target.hp = Math.max(0, target.hp - dmg);
    target.hitT = 0.24;
    target.pose = 3;
    this.state.floats.push({ x: target.vx, y: target.vy - 68, text: tag ? `${tag} -${dmg}` : `-${dmg}`, color, t: 0 });
    this.state.fx.push({ x: target.vx, y: target.vy - 22, color, t: 0 });
    return dmg;
  }

  checkEnd() {
    if (!this.state || this.state.over) return;
    const alliesAlive = this.state.units.some((u) => u.side === 'ally' && u.hp > 0);
    const enemiesAlive = this.state.units.some((u) => u.side === 'enemy' && u.hp > 0);
    if (!enemiesAlive) {
      this.state.over = true;
      this.state.won = true;
      this.ui.resultMsg.textContent = 'Chiến thắng! Địch đã bị đánh bật khỏi trận địa.';
      this.ui.resultEl.hidden = false;
      this.onVictory?.();
    } else if (!alliesAlive) {
      this.state.over = true;
      this.state.won = false;
      this.ui.resultMsg.textContent = 'Thất bại! Thử đổi lại vị trí trên bàn cờ 4×4 rồi đấu lại.';
      this.ui.resultEl.hidden = false;
    }
  }

  update(dt) {
    const st = this.state;
    if (!st) return;
    if (st.introT > 0) {
      st.introT = Math.max(0, st.introT - dt);
      if (st.introT === 0) this.syncButtons();
      return;
    }

    const sdt = dt * this.speed;
    if (st.shake > 0) st.shake = Math.max(0, st.shake - dt * 28);

    // Smooth visual interpolation to grid cell center
    for (const u of st.units) {
      const targetPos = cellCenter(u.gx, u.gy);
      u.vx += (targetPos.x - u.vx) * Math.min(1, sdt * 10);
      u.vy += (targetPos.y - u.vy) * Math.min(1, sdt * 10);
      if (u.lunge > 0) u.lunge = Math.max(0, u.lunge - sdt * 3.8);
      if (u.hitT > 0) u.hitT = Math.max(0, u.hitT - sdt);
      if (u.stun > 0) u.stun = Math.max(0, u.stun - sdt);
      if (u.lunge <= 0 && u.hitT <= 0) u.pose = 0;
    }
    st.floats.forEach((f) => { f.t += sdt; f.y -= sdt * 40; });
    st.floats = st.floats.filter((f) => f.t < 1);
    st.fx.forEach((f) => { f.t += sdt * 3.2; });
    st.fx = st.fx.filter((f) => f.t < 1);

    if (st.over) return;
    st.elapsed += sdt;
    const mins = String(Math.floor(st.elapsed / 60)).padStart(2, '0');
    const secs = String(Math.floor(st.elapsed % 60)).padStart(2, '0');
    this.ui.roundEl.textContent = `${mins}:${secs}`;

    // Real-time independent unit AI on 8x4 grid
    for (const u of st.units) {
      if (u.hp <= 0 || u.stun > 0) continue;

      if (u.side === 'ally' && this.autoUltimate && u.mp >= 100) {
        this.castUltimate(u.id);
        if (st.over) return;
      }

      const target = this.pickTarget(u);
      if (!target) continue;

      const dist = chebyshev(u, target);
      if (dist > u.range) {
        u.moveCd -= sdt;
        if (u.moveCd <= 0) {
          const step = this.nextStepToward(u, target);
          if (step) {
            u.gx = step.gx;
            u.gy = step.gy;
          }
          u.moveCd = 0.58;
        }
      } else {
        u.attackCd -= sdt;
        if (u.attackCd <= 0) {
          u.attackCd = u.atkInterval;
          const em = elementMultiplier(u, target);
          const rawDmg = Math.round(u.atk * em * (0.92 + Math.random() * 0.18));
          u.lunge = 1;
          u.pose = 1;
          if (u.side === 'ally') u.mp = Math.min(100, u.mp + 24);
          if (target.side === 'ally') target.mp = Math.min(100, target.mp + 14);
          const tag = em > 1 ? 'Khắc hệ!' : '';
          const dealt = this.applyDamage(target, rawDmg, u.side === 'ally' ? '#ffe082' : '#ff8a80', tag);
          this.ui.logEl.textContent = `${u.name} đánh ${target.name} (-${dealt}${em > 1 ? ' · Khắc hệ' : ''}).`;
          this.checkEnd();
          this.syncButtons();
          if (st.over) return;
        }
      }
    }
  }

  render(now) {
    const st = this.state;
    if (!st) return;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    ctx.save();
    if (st.shake > 0) {
      ctx.translate((Math.random() - 0.5) * st.shake, (Math.random() - 0.5) * st.shake);
    }

    const [cx, cy, cw, ch] = st.stage.crop;
    if (this.mapImg && this.mapImg.complete && this.mapImg.naturalWidth > 0) {
      ctx.drawImage(this.mapImg, cx, cy, cw, ch, 0, 0, w, h);
    } else {
      ctx.fillStyle = '#221a13';
      ctx.fillRect(0, 0, w, h);
    }
    ctx.fillStyle = st.stage.tint;
    ctx.fillRect(0, 0, w, h);

    // Draw 8x4 Tactical Grid (Home x=0..3 warm jade, Enemy x=4..7 crimson tint)
    ctx.save();
    for (let gy = 0; gy < GRID_ROWS; gy++) {
      for (let gx = 0; gx < GRID_COLS; gx++) {
        const px = BOARD.x + gx * CELL_W;
        const py = BOARD.y + gy * CELL_H;
        const isHome = gx < HOME_COLS;
        ctx.fillStyle = isHome ? 'rgba(30, 91, 77, 0.14)' : 'rgba(168, 44, 36, 0.12)';
        ctx.fillRect(px + 2, py + 2, CELL_W - 4, CELL_H - 4);
        ctx.strokeStyle = isHome ? 'rgba(140, 236, 199, 0.22)' : 'rgba(255, 168, 158, 0.22)';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(px + 2, py + 2, CELL_W - 4, CELL_H - 4);
      }
    }
    // Center dividing line between Home & Enemy
    ctx.strokeStyle = 'rgba(244, 201, 107, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(BOARD.x + HOME_COLS * CELL_W, BOARD.y);
    ctx.lineTo(BOARD.x + HOME_COLS * CELL_W, BOARD.y + BOARD.h);
    ctx.stroke();
    ctx.restore();

    // Sort units by Y row for clean overlap
    const sorted = [...st.units].filter((u) => u.hp > 0).sort((a, b) => a.vy - b.vy);
    for (const u of sorted) {
      const dir = u.side === 'ally' ? 1 : -1;
      const ux = u.vx + dir * Math.sin(u.lunge * Math.PI) * 44;
      const uy = u.vy + Math.sin(now * 0.004 + u.vx) * 2.5;

      // Focus target reticle
      if (st.focusId === u.id) {
        ctx.save();
        ctx.strokeStyle = '#ff6b5c';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(ux, u.vy + 24, 44, 15, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Ground shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
      ctx.beginPath();
      ctx.ellipse(ux, u.vy + 26, 36, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      // 3x2 HD Fighter Sprite Sheet
      const sheet = this.sheets[u.sprite];
      if (sheet && sheet.complete && sheet.naturalWidth > 0) {
        const cols = 3;
        const rows = 2;
        const sw = sheet.naturalWidth / cols;
        const sh = sheet.naturalHeight / rows;
        const cellIdx = u.pose === 1 ? 1 : u.pose === 2 ? 2 : u.pose === 3 ? 4 : 0;
        const sx = (cellIdx % cols) * sw;
        const sy = Math.floor(cellIdx / cols) * sh;

        ctx.save();
        ctx.translate(ux, uy);
        if (u.side === 'enemy') ctx.scale(-1, 1);
        if (u.hitT > 0) ctx.filter = 'brightness(1.85)';
        ctx.drawImage(sheet, sx, sy, sw, sh, -60, -86, 120, 120);
        ctx.restore();
      }

      // Shield ring
      if (u.shield > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(123, 240, 212, 0.85)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(ux, uy - 24, 44, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // HP + Element + Energy + Stun bar
      const bw = 92;
      const bx = ux - bw / 2;
      const by = uy - 94;
      ctx.fillStyle = 'rgba(15, 11, 8, 0.86)';
      ctx.fillRect(bx - 2, by - 18, bw + 4, 31);
      ctx.font = '700 11px Inter, system-ui, sans-serif';
      ctx.fillStyle = ELEMENT_COLORS[u.element] || '#f9e3ad';
      ctx.textAlign = 'left';
      ctx.fillText(`[${u.element}]`, bx + 1, by - 6);
      ctx.fillStyle = u.side === 'ally' ? '#f9e3ad' : '#ffc9c2';
      ctx.textAlign = 'right';
      ctx.fillText(u.name.slice(0, 11), bx + bw - 1, by - 6);

      ctx.fillStyle = '#3b241d';
      ctx.fillRect(bx, by, bw, 6.5);
      ctx.fillStyle = u.side === 'ally' ? '#3ec48f' : '#e04f44';
      ctx.fillRect(bx, by, bw * (u.hp / u.maxHp), 6.5);
      if (u.shield > 0) {
        ctx.fillStyle = '#7bf0d4';
        ctx.fillRect(bx, by, bw * Math.min(1, u.shield / u.maxHp), 2.5);
      }

      if (u.side === 'ally') {
        ctx.fillStyle = '#24201c';
        ctx.fillRect(bx, by + 7.5, bw, 4);
        ctx.fillStyle = '#f4c96b';
        ctx.fillRect(bx, by + 7.5, bw * (u.mp / 100), 4);
      }

      if (u.stun > 0) {
        ctx.font = '800 12px Inter, system-ui, sans-serif';
        ctx.fillStyle = '#ffe56b';
        ctx.textAlign = 'center';
        ctx.fillText('CHOÁNG', ux, by - 24);
      }
    }

    for (const f of st.fx) {
      ctx.save();
      ctx.strokeStyle = f.color;
      ctx.globalAlpha = 1 - f.t;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(f.x, f.y, 14 + f.t * 40, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const fl of st.floats) {
      ctx.save();
      ctx.globalAlpha = 1 - fl.t;
      ctx.font = '900 19px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#140c08';
      ctx.lineWidth = 4;
      ctx.strokeText(fl.text, fl.x, fl.y);
      ctx.fillStyle = fl.color;
      ctx.fillText(fl.text, fl.x, fl.y);
      ctx.restore();
    }

    if (st.introT > 0) {
      const alpha = Math.min(1, st.introT * 2.2);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(12, 8, 6, 0.76)';
      ctx.fillRect(0, h / 2 - 66, w, 132);
      ctx.strokeStyle = '#f4c96b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, h / 2 - 66); ctx.lineTo(w, h / 2 - 66);
      ctx.moveTo(0, h / 2 + 66); ctx.lineTo(w, h / 2 + 66);
      ctx.stroke();
      ctx.font = '900 42px Inter, system-ui, sans-serif';
      ctx.fillStyle = '#ffe59c';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('KHAI CHIẾN', w / 2, h / 2 - 14);
      ctx.font = '700 19px Inter, system-ui, sans-serif';
      ctx.fillStyle = '#f6d8be';
      ctx.fillText(`${st.stage.label} · ${st.pack.title}`, w / 2, h / 2 + 30);
      ctx.restore();
    }

    ctx.restore();
  }
}
