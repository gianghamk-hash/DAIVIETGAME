/**
 * DAIVIETGAME — Seamless In-Game Battle Arena Engine (Real 3x2 HD Fighter Sprite Sheets)
 */

const FIGHTER_KEYS = ['tran_phong', 'kha_van', 'ha_lap', 'van_loi', 'son_tac', 'hac_anh', 'ngu_vien'];

export class BattleEngine {
  constructor(canvas, mapImg, audio, ui) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.mapImg = mapImg;
    this.audio = audio;
    this.ui = ui; // { logEl, roundEl, btnHero, btnKv, heroSub, kvSub, resultEl, resultMsg }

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

  start(pack, heroLevel, onVictory) {
    this.onVictory = onVictory;
    this.canvas.width = 960;
    this.canvas.height = 600;
    this.ui.resultEl.hidden = true;

    const hpScale = 1 + (heroLevel - 1) * 0.14;
    const atkScale = 1 + (heroLevel - 1) * 0.12;

    const allies = [
      { id: 'hero', side: 'ally', name: 'Trần Phong', sprite: 'tran_phong', x: 240, y: 295, hp: Math.round(320 * hpScale), maxHp: Math.round(320 * hpScale), mp: 45, atk: Math.round(54 * atkScale), pose: 0, lunge: 0, hitT: 0 },
      { id: 'kv', side: 'ally', name: 'Kha Vân', sprite: 'kha_van', x: 185, y: 445, hp: Math.round(295 * hpScale), maxHp: Math.round(295 * hpScale), mp: 55, atk: Math.round(50 * atkScale), pose: 0, lunge: 0, hitT: 0 },
    ];

    const ySlots = pack.enemies.length === 2 ? [290, 445] : [225, 355, 480];
    const xSlots = pack.enemies.length === 2 ? [730, 710] : [700, 785, 700];
    const enemies = pack.enemies.map((e, i) => ({
      id: `e${i}`,
      side: 'enemy',
      name: e.name,
      sprite: e.sprite,
      x: xSlots[i] || 730,
      y: ySlots[i] || 355,
      hp: e.hp,
      maxHp: e.hp,
      mp: 0,
      atk: e.atk,
      pose: 0,
      lunge: 0,
      hitT: 0,
    }));

    const units = [...allies, ...enemies];
    this.state = {
      pack,
      round: 1,
      over: false,
      won: false,
      timer: 0.55,
      shake: 0,
      turnOrder: units.map((u) => u.id),
      turnIdx: 0,
      units,
      fx: [],
      floats: [],
    };

    this.ui.logEl.textContent = `${pack.title} — Tích đủ 100 Nộ để tung Tuyệt Kỹ!`;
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
    const hReady = !this.state.over && h.hp > 0 && h.mp >= 100;
    const kReady = !this.state.over && k.hp > 0 && k.mp >= 100;

    this.ui.btnHero.disabled = !hReady;
    this.ui.btnHero.classList.toggle('ready', hReady);
    this.ui.heroSub.textContent = hReady ? 'Sẵn sàng! Bấm tung chiêu' : `Nộ: ${Math.min(100, Math.round(h.mp))} / 100`;

    this.ui.btnKv.disabled = !kReady;
    this.ui.btnKv.classList.toggle('ready', kReady);
    this.ui.kvSub.textContent = kReady ? 'Sẵn sàng! Chém toàn sân' : `Nộ: ${Math.min(100, Math.round(k.mp))} / 100`;
  }

  castUltimate(id) {
    if (!this.state || this.state.over) return;
    const u = this.state.units.find((x) => x.id === id);
    if (!u || u.hp <= 0 || u.mp < 100) return;
    u.mp = 0;
    u.lunge = 1;
    u.pose = 2;
    this.state.shake = 10;
    this.audio.skill();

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

  applyDamage(target, dmg, color = '#fff2d0', tag = '') {
    target.hp = Math.max(0, target.hp - dmg);
    target.hitT = 0.28;
    target.pose = 3;
    this.state.floats.push({ x: target.x, y: target.y - 80, text: tag ? `${tag} -${dmg}` : `-${dmg}`, color, t: 0 });
    this.state.fx.push({ x: target.x, y: target.y - 25, color, t: 0 });
  }

  checkEnd() {
    if (!this.state || this.state.over) return;
    const alliesAlive = this.state.units.some((u) => u.side === 'ally' && u.hp > 0);
    const enemiesAlive = this.state.units.some((u) => u.side === 'enemy' && u.hp > 0);
    if (!enemiesAlive) {
      this.state.over = true;
      this.state.won = true;
      this.audio.win();
      this.ui.resultMsg.textContent = 'Chiến thắng! Địch đã bị đánh bật.';
      this.ui.resultEl.hidden = false;
      this.onVictory?.();
    } else if (!alliesAlive) {
      this.state.over = true;
      this.state.won = false;
      this.ui.resultMsg.textContent = 'Thất bại! Bạn có thể bấm Đấu lại ngay.';
      this.ui.resultEl.hidden = false;
    }
  }

  update(dt) {
    const st = this.state;
    if (!st) return;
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
      const opps = st.units.filter((u) => u.side !== attacker.side && u.hp > 0);
      if (!opps.length) return;
      const target = opps[Math.floor(Math.random() * opps.length)];
      const dmg = Math.round(attacker.atk * (0.9 + Math.random() * 0.24));
      attacker.lunge = 1;
      attacker.pose = 1;
      if (attacker.side === 'ally') attacker.mp = Math.min(100, attacker.mp + 34);
      if (target.side === 'ally') target.mp = Math.min(100, target.mp + 16);
      this.audio.hit();
      this.applyDamage(target, dmg, attacker.side === 'ally' ? '#ffe082' : '#ff8a80');
      this.ui.logEl.textContent = `${attacker.name} đánh trúng ${target.name} (-${dmg} Sinh lực).`;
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

    if (this.mapImg && this.mapImg.complete && this.mapImg.naturalWidth > 0) {
      ctx.drawImage(this.mapImg, 950, 310, 820, 480, 0, 0, w, h);
    } else {
      ctx.fillStyle = '#221a13';
      ctx.fillRect(0, 0, w, h);
    }
    ctx.fillStyle = 'rgba(18, 12, 8, 0.3)';
    ctx.fillRect(0, 0, w, h);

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
        const cw = sheet.naturalWidth / cols;
        const ch = sheet.naturalHeight / rows;
        const cellIdx = u.pose === 1 ? 1 : u.pose === 2 ? 2 : u.pose === 3 ? 4 : 0;
        const sx = (cellIdx % cols) * cw;
        const sy = Math.floor(cellIdx / cols) * ch;

        ctx.save();
        ctx.translate(ux, uy);
        if (u.side === 'enemy') ctx.scale(-1, 1);
        if (u.hitT > 0) ctx.filter = 'brightness(1.8)';
        ctx.drawImage(sheet, sx, sy, cw, ch, -78, -108, 156, 156);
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

    ctx.restore();
  }
}
