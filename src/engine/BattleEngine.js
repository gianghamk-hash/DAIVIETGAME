/**
 * DAIVIETGAME v0.3.0 — Location-Matched Battle Arena Engine
 * Supports tactical 4-slot formation (Tiền Phong +15% Thủ / Hậu Vệ +15% Công),
 * story-accurate battle stage crops + lighting, and dramatic KHAI CHIẾN intro banner.
 */

const FIGHTER_KEYS = ['tran_phong', 'kha_van', 'ha_lap', 'van_loi', 'son_tac', 'hac_anh', 'ngu_vien'];

// 4-slot ally coordinates on 960x600 battle stage
// 0: Tiền Phong Trên, 1: Tiền Phong Dưới, 2: Hậu Vệ Trên, 3: Hậu Vệ Dưới
const ALLY_SLOTS = [
  { x: 285, y: 275, row: 'front', label: 'Tiền Phong' },
  { x: 265, y: 445, row: 'front', label: 'Tiền Phong' },
  { x: 145, y: 275, row: 'back', label: 'Hậu Vệ' },
  { x: 130, y: 445, row: 'back', label: 'Hậu Vệ' },
];

const BATTLE_STAGES = {
  D01H06: { crop: [90, 320, 760, 460], tint: 'rgba(28, 18, 10, 0.22)', label: 'Sân Quán Rồng Lửa' },
  D01H10: { crop: [60, 390, 740, 450], tint: 'rgba(42, 22, 10, 0.28)', label: 'Sân Bếp Quán Rồng Lửa' },
  D01H14: { crop: [110, 325, 760, 460], tint: 'rgba(10, 18, 46, 0.52)', label: 'Sân Quán Rồng Lửa · Nửa Đêm' },
  D01H17: { crop: [1040, 35, 820, 480], tint: 'rgba(10, 26, 44, 0.48)', label: 'Rừng Trúc Sau Quán · Đêm' },
  D01H19: { crop: [1100, 330, 800, 480], tint: 'rgba(44, 24, 14, 0.30)', label: 'Lối Núi Phía Đông' },
};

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
    this.state = null;
    this.onVictory = null;
  }

  start(pack, heroLevel, formation, epId, onVictory) {
    this.onVictory = onVictory;
    this.canvas.width = 960;
    this.canvas.height = 600;
    this.ui.resultEl.hidden = true;

    const hpScale = 1 + (heroLevel - 1) * 0.14;
    const atkScale = 1 + (heroLevel - 1) * 0.12;
    const form = formation || { hero: 0, kv: 3 };

    const heroSlot = ALLY_SLOTS[form.hero] || ALLY_SLOTS[0];
    const kvSlot = ALLY_SLOTS[form.kv] || ALLY_SLOTS[3];

    const makeAlly = (id, name, sprite, baseHp, baseAtk, baseMp, slot) => {
      const isFront = slot.row === 'front';
      return {
        id,
        side: 'ally',
        name,
        sprite,
        row: slot.row,
        x: slot.x,
        y: slot.y,
        hp: Math.round(baseHp * hpScale),
        maxHp: Math.round(baseHp * hpScale),
        mp: baseMp,
        atk: Math.round(baseAtk * atkScale * (isFront ? 1.0 : 1.15)),
        defMul: isFront ? 0.85 : 1.0, // Tiền Phong giảm 15% sát thương nhận vào
        pose: 0,
        lunge: 0,
        hitT: 0,
      };
    };

    const allies = [
      makeAlly('hero', 'Trần Phong', 'tran_phong', 320, 54, 45, heroSlot),
      makeAlly('kv', 'Kha Vân', 'kha_van', 295, 50, 55, kvSlot),
    ];

    const ySlots = pack.enemies.length === 2 ? [290, 445] : [225, 355, 480];
    const xSlots = pack.enemies.length === 2 ? [730, 710] : [700, 785, 700];
    const enemies = pack.enemies.map((e, i) => ({
      id: `e${i}`,
      side: 'enemy',
      name: e.name,
      sprite: e.sprite,
      row: 'front',
      x: xSlots[i] || 730,
      y: ySlots[i] || 355,
      hp: e.hp,
      maxHp: e.hp,
      mp: 0,
      atk: e.atk,
      defMul: 1.0,
      pose: 0,
      lunge: 0,
      hitT: 0,
    }));

    const units = [...allies, ...enemies];
    const stage = BATTLE_STAGES[epId] || { crop: [950, 310, 820, 480], tint: 'rgba(18, 12, 8, 0.3)', label: 'Sân Hội Tây Bắc' };

    this.state = {
      pack,
      stage,
      introT: 1.05, // Dramatic KHAI CHIẾN intro banner
      round: 1,
      over: false,
      won: false,
      timer: 0.45,
      shake: 0,
      turnOrder: units.map((u) => u.id),
      turnIdx: 0,
      units,
      fx: [],
      floats: [],
    };

    this.ui.logEl.textContent = `${stage.label} — Đội hình đã vào vị trí! Tích đủ 100 Nộ để tung Tuyệt Kỹ.`;
    this.ui.roundEl.textContent = 'Hiệp 1';
    this.syncButtons();
  }

  stop() {
    this.state = null;
  }

  toggleSpeed() {
    this.speed = this.speed === 1 ? 2 : 1;
    return this.speed;
  }

  syncButtons() {
    if (!this.state) return;
    const h = this.state.units.find((u) => u.id === 'hero');
    const k = this.state.units.find((u) => u.id === 'kv');
    const hReady = !this.state.over && this.state.introT <= 0 && h.hp > 0 && h.mp >= 100;
    const kReady = !this.state.over && this.state.introT <= 0 && k.hp > 0 && k.mp >= 100;

    this.ui.btnHero.disabled = !hReady;
    this.ui.btnHero.classList.toggle('ready', hReady);
    this.ui.heroSub.textContent = hReady ? 'Sẵn sàng! Bấm tung chiêu' : `Nộ: ${Math.min(100, Math.round(h.mp))} / 100`;

    this.ui.btnKv.disabled = !kReady;
    this.ui.btnKv.classList.toggle('ready', kReady);
    this.ui.kvSub.textContent = kReady ? 'Sẵn sàng! Chém toàn sân' : `Nộ: ${Math.min(100, Math.round(k.mp))} / 100`;
  }

  castUltimate(id) {
    if (!this.state || this.state.over || this.state.introT > 0) return;
    const u = this.state.units.find((x) => x.id === id);
    if (!u || u.hp <= 0 || u.mp < 100) return;
    u.mp = 0;
    u.lunge = 1;
    u.pose = 2;
    this.state.shake = 10;

    const enemies = this.state.units.filter((x) => x.side === 'enemy' && x.hp > 0);
    if (id === 'hero') {
      const t = enemies[0];
      if (t) {
        const dmg = Math.round(u.atk * 2.55 + Math.random() * 18);
        this.applyDamage(t, dmg, '#ffd15c', 'LIÊN HOÀN CƯỚC!');
        this.ui.logEl.textContent = `Trần Phong tung Liên Hoàn Cước MMA giáng ${dmg} sát thương vào ${t.name}!`;
      }
    } else {
      enemies.forEach((e) => {
        const dmg = Math.round(u.atk * 1.7 + Math.random() * 14);
        this.applyDamage(e, dmg, '#7bf0d4', 'KIẾM ẢNH!');
      });
      this.ui.logEl.textContent = 'Kha Vân quét Kiếm Ảnh Ngũ Viện chém trúng toàn bộ địch!';
    }
    this.checkEnd();
    this.syncButtons();
  }

  applyDamage(target, rawDmg, color = '#fff2d0', tag = '') {
    const dmg = Math.max(1, Math.round(rawDmg * (target.defMul ?? 1)));
    target.hp = Math.max(0, target.hp - dmg);
    target.hitT = 0.28;
    target.pose = 3;
    this.state.floats.push({ x: target.x, y: target.y - 80, text: tag ? `${tag} -${dmg}` : `-${dmg}`, color, t: 0 });
    this.state.fx.push({ x: target.x, y: target.y - 25, color, t: 0 });
    return dmg;
  }

  checkEnd() {
    if (!this.state || this.state.over) return;
    const alliesAlive = this.state.units.some((u) => u.side === 'ally' && u.hp > 0);
    const enemiesAlive = this.state.units.some((u) => u.side === 'enemy' && u.hp > 0);
    if (!enemiesAlive) {
      this.state.over = true;
      this.state.won = true;
      this.ui.resultMsg.textContent = 'Chiến thắng! Địch đã bị đánh bật.';
      this.ui.resultEl.hidden = false;
      this.onVictory?.();
    } else if (!alliesAlive) {
      this.state.over = true;
      this.state.won = false;
      this.ui.resultMsg.textContent = 'Thất bại! Bạn có thể đổi đội hình hoặc bấm Đấu lại.';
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

    for (const u of st.units) {
      if (u.lunge > 0) u.lunge = Math.max(0, u.lunge - sdt * 3.5);
      if (u.hitT > 0) u.hitT = Math.max(0, u.hitT - sdt);
      if (u.lunge <= 0 && u.hitT <= 0) u.pose = 0;
    }
    st.floats.forEach((f) => { f.t += sdt; f.y -= sdt * 44; });
    st.floats = st.floats.filter((f) => f.t < 1);
    st.fx.forEach((f) => { f.t += sdt * 3.2; });
    st.fx = st.fx.filter((f) => f.t < 1);

    if (st.over) return;
    st.timer -= sdt;
    if (st.timer <= 0) {
      st.timer = 0.82;
      let attacker = null;
      for (let i = 0; i < st.turnOrder.length; i++) {
        const id = st.turnOrder[st.turnIdx % st.turnOrder.length];
        st.turnIdx++;
        if (st.turnIdx % st.turnOrder.length === 0) {
          st.round++;
          this.ui.roundEl.textContent = `Hiệp ${st.round}`;
        }
        const cand = st.units.find((u) => u.id === id);
        if (cand && cand.hp > 0) { attacker = cand; break; }
      }
      if (!attacker) return;

      let opps = st.units.filter((u) => u.side !== attacker.side && u.hp > 0);
      if (!opps.length) return;
      // Formation rule: enemies prioritize alive Front Row (Tiền Phong) allies first!
      if (attacker.side === 'enemy') {
        const frontOpps = opps.filter((u) => u.row === 'front');
        if (frontOpps.length) opps = frontOpps;
      }
      const target = opps[Math.floor(Math.random() * opps.length)];
      const rawDmg = Math.round(attacker.atk * (0.9 + Math.random() * 0.24));
      attacker.lunge = 1;
      attacker.pose = 1;
      if (attacker.side === 'ally') attacker.mp = Math.min(100, attacker.mp + 34);
      if (target.side === 'ally') target.mp = Math.min(100, target.mp + 16);
      const dealt = this.applyDamage(target, rawDmg, attacker.side === 'ally' ? '#ffe082' : '#ff8a80');
      this.ui.logEl.textContent = `${attacker.name} đánh trúng ${target.name} (-${dealt} Sinh lực).`;
      this.checkEnd();
      this.syncButtons();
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

    // Subtle formation row markers on ally side
    ctx.save();
    ctx.strokeStyle = 'rgba(244, 201, 107, 0.22)';
    ctx.lineWidth = 1.5;
    for (const s of ALLY_SLOTS) {
      ctx.beginPath();
      ctx.ellipse(s.x, s.y + 44, 52, 15, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    for (const u of st.units) {
      if (u.hp <= 0) continue;
      const dir = u.side === 'ally' ? 1 : -1;
      const ux = u.x + dir * Math.sin(u.lunge * Math.PI) * 95;
      const uy = u.y + Math.sin(now * 0.004 + u.x) * 3;

      ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.beginPath();
      ctx.ellipse(ux, u.y + 44, 48, 14, 0, 0, Math.PI * 2);
      ctx.fill();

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
        if (u.hitT > 0) ctx.filter = 'brightness(1.8)';
        ctx.drawImage(sheet, sx, sy, sw, sh, -78, -108, 156, 156);
        ctx.restore();
      }

      const bw = 98;
      const bx = ux - bw / 2;
      const by = uy - 118;
      ctx.fillStyle = 'rgba(15, 11, 8, 0.84)';
      ctx.fillRect(bx - 2, by - 18, bw + 4, 30);
      ctx.font = '700 12px Inter, system-ui, sans-serif';
      ctx.fillStyle = u.side === 'ally' ? '#f9e3ad' : '#ffc9c2';
      ctx.textAlign = 'center';
      ctx.fillText(u.name, ux, by - 6);

      ctx.fillStyle = '#3b241d';
      ctx.fillRect(bx, by, bw, 7);
      ctx.fillStyle = u.side === 'ally' ? '#3ec48f' : '#e04f44';
      ctx.fillRect(bx, by, bw * (u.hp / u.maxHp), 7);

      if (u.side === 'ally') {
        ctx.fillStyle = '#24201c';
        ctx.fillRect(bx, by + 8, bw, 4);
        ctx.fillStyle = '#f4c96b';
        ctx.fillRect(bx, by + 8, bw * (u.mp / 100), 4);
      }
    }

    for (const f of st.fx) {
      ctx.save();
      ctx.strokeStyle = f.color;
      ctx.globalAlpha = 1 - f.t;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(f.x, f.y, 18 + f.t * 48, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const fl of st.floats) {
      ctx.save();
      ctx.globalAlpha = 1 - fl.t;
      ctx.font = '900 22px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#140c08';
      ctx.lineWidth = 4;
      ctx.strokeText(fl.text, fl.x, fl.y);
      ctx.fillStyle = fl.color;
      ctx.fillText(fl.text, fl.x, fl.y);
      ctx.restore();
    }

    // Dramatic KHAI CHIẾN intro banner
    if (st.introT > 0) {
      const alpha = Math.min(1, st.introT * 2.2);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(12, 8, 6, 0.72)';
      ctx.fillRect(0, h / 2 - 68, w, 136);
      ctx.strokeStyle = '#f4c96b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, h / 2 - 68); ctx.lineTo(w, h / 2 - 68);
      ctx.moveTo(0, h / 2 + 68); ctx.lineTo(w, h / 2 + 68);
      ctx.stroke();
      ctx.font = '900 44px Inter, system-ui, sans-serif';
      ctx.fillStyle = '#ffe59c';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('KHAI CHIẾN', w / 2, h / 2 - 14);
      ctx.font = '700 20px Inter, system-ui, sans-serif';
      ctx.fillStyle = '#f6d8be';
      ctx.fillText(`${st.stage.label} · ${st.pack.title}`, w / 2, h / 2 + 32);
      ctx.restore();
    }

    ctx.restore();
  }
}
