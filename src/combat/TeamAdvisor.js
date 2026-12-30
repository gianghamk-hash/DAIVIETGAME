import { HOME_WIDTH } from './BoardGeometry.js';
/** Descriptive observations, never a claim that one change guarantees a win. */
export function formationAdvice(members) {
  const notes = [];
  const front = members.filter((u) => u.position?.x === HOME_WIDTH-1);
  if (!front.length)
    notes.push(
      'Tuyến trước đang trống. Có thể đặt người chịu đòn ở cột sát đối thủ.'
    );
  if (!members.some((u) => ['Tank', 'SubTank', 'Bruiser'].includes(u.role)))
    notes.push(
      'Đội thiếu người chịu đòn. Thử ghép một người đỡ đòn với sát thương phía sau.'
    );
  if (!members.some((u) => u.role === 'Healer'))
    notes.push(
      'Đội chưa có người chuyên hồi máu; hãy cân nhắc sức bền khi đi bí cảnh nhiều tầng.'
    );
  for (const u of front.filter((u) => ['Healer', 'RangedDPS'].includes(u.role)))
    notes.push(u.name + ' đang đứng tuyến trước, dễ bị áp sát.');
  if (
    !members.some((u) =>
      Object.values(u.skills ?? {}).some(
        (skill) =>
          skill.dmgMultiplier > 0 ||
          skill.effects?.some((effect) =>
            ['poison', 'burn', 'bleed', 'area_damage'].includes(effect.type)
          )
      )
    )
  )
    notes.push(
      'Đội chưa có chiêu gây sát thương trong bộ kỹ năng hiện tại. Hãy ghép thêm người tấn công để tránh kéo dài.'
    );
  if (!notes.length)
    notes.push(
      'Đội đã có người chịu đòn, hồi phục và gây sát thương. Thử đổi vị trí theo đối thủ; thành phần đội chưa bảo đảm chiến thắng.'
    );
  return notes;
}
export function battleAdvice(result) {
  const home = result.statistics.filter((s) => s.team === 'home'),
    notes = [];
  const first = home
    .filter((s) => Number.isFinite(s.deathAt))
    .sort((a, b) => a.deathAt - b.deathAt)[0];
  if (first)
    notes.push(
      first.name +
        ' bị hạ đầu tiên ở ' +
        first.deathAt.toFixed(1) +
        ' giây, nhận ' +
        Math.ceil(first.damageTaken ?? 0) +
        ' sát thương HP. Hãy xem lại vị trí và nguồn bảo vệ.'
    );
  const top = [...home].sort((a, b) => b.damage - a.damage)[0];
  if (top)
    notes.push(
      top.name +
        ' gây nhiều sát thương nhất đội: ' +
        Math.ceil(top.damage) +
        '.'
    );
  const blocked = [...home].sort(
    (a, b) => (b.blockedTime ?? 0) - (a.blockedTime ?? 0)
  )[0];
  if (blocked?.blockedTime > 3)
    notes.push(
      blocked.name +
        ' có ' +
        blocked.blockedTime.toFixed(1) +
        ' giây không tìm được đường tới mục tiêu. Thử chừa lối đi hoặc dùng người đánh xa.'
    );
  const attacks = home.reduce((a, s) => a + (s.attempts ?? 0), 0),
    misses = home.reduce((a, s) => a + (s.misses ?? 0), 0);
  if (attacks && misses / attacks > 0.3)
    notes.push(
      'Đội đánh hụt ' +
        misses +
        '/' +
        attacks +
        ' lượt trúng đích được kiểm tra. Xem né tránh và hiệu ứng giảm chính xác của đối thủ.'
    );
  if (result.reason === 'timeout')
    notes.push(
      'Cả hai phe còn người khi hết giờ. So sánh hồi máu, khiên và sát thương; đây là các số đo, chưa đủ kết luận một nguyên nhân duy nhất.'
    );
  return notes;
}

export function classifyRoleLine(role = '') {
  const r = String(role || '').toLowerCase();
  if (/tank|subtank|bruiser|đỡ đòn|chống chịu|tiên phong|hộ vệ|thiết giáp|đấu sĩ/.test(r)) return 'front';
  if (/healer|support|ranged|hồi phục|trị liệu|hỗ trợ|tầm xa|ám khí|độc|cung|sáo|y sư/.test(r)) return 'back';
  return 'mid';
}

export function recommendBattleSquad(save, allCompanions = [], maxSlots = 4) {
  const recruited = Array.isArray(save?.recruited)
    ? save.recruited.filter((id) => id && id !== 'kha_van')
    : [];
  const byId = new Map(allCompanions.map((c) => [c.id, c]));
  const pool = [...new Set(recruited)]
    .map((id) => {
      const c = byId.get(id);
      if (!c) return null;
      const stars = Math.max(1, Number(save?.compStars?.[id] || 1));
      const sigLv = Math.max(0, Number(save?.signatureWeapons?.[id] || 0));
      const tier = Math.max(1, Number(c.tier || 2));
      const line = classifyRoleLine(c.role);
      const isHealer = /healer|hồi phục|trị liệu|nga mi/i.test(`${c.role || ''} ${c.sect || ''}`);
      const isTank = line === 'front';
      const powerScore = stars * 40 + tier * 24 + sigLv * 12 + (c.sect === save?.skills?.sect ? 12 : 0);
      return { id, comp: c, line, isHealer, isTank, powerScore };
    })
    .filter(Boolean)
    .sort((a, b) => b.powerScore - a.powerScore);

  if (pool.length <= maxSlots) return pool.map((p) => p.id);

  const picked = [];
  const pickOne = (pred) => {
    const idx = pool.findIndex((p) => !picked.includes(p.id) && pred(p));
    if (idx >= 0) picked.push(pool[idx].id);
  };
  // Ensure balanced core: 1 Frontline Tank/Bruiser + 1 Healer/Support if available
  pickOne((p) => p.isTank);
  pickOne((p) => p.isHealer);
  for (const p of pool) {
    if (picked.length >= maxSlots) break;
    if (!picked.includes(p.id)) picked.push(p.id);
  }
  return picked.slice(0, maxSlots);
}

export function recommendFormationCells(squadDescriptors = []) {
  const used = new Set();
  const res = {};
  const slotOrder = {
    front: [
      { x: 3, y: 1 }, { x: 3, y: 2 }, { x: 3, y: 0 }, { x: 3, y: 3 },
      { x: 2, y: 1 }, { x: 2, y: 2 }, { x: 2, y: 0 }, { x: 2, y: 3 },
    ],
    mid: [
      { x: 2, y: 1 }, { x: 2, y: 2 }, { x: 3, y: 1 }, { x: 3, y: 2 },
      { x: 2, y: 0 }, { x: 2, y: 3 }, { x: 1, y: 1 }, { x: 1, y: 2 },
    ],
    back: [
      { x: 0, y: 1 }, { x: 0, y: 2 }, { x: 1, y: 1 }, { x: 1, y: 2 },
      { x: 0, y: 0 }, { x: 0, y: 3 }, { x: 1, y: 0 }, { x: 1, y: 3 },
    ],
  };
  const fallback = [];
  for (let x = HOME_WIDTH - 1; x >= 0; x--) {
    for (const y of [1, 2, 0, 3]) fallback.push({ x, y });
  }

  // Place frontline first, then mid, then back so tanks always claim col 3
  const ordered = [...squadDescriptors].sort((a, b) => {
    const rank = (u) => (u.isHero ? 0 : classifyRoleLine(u.role) === 'front' ? 1 : classifyRoleLine(u.role) === 'mid' ? 2 : 3);
    return rank(a) - rank(b);
  });

  for (const u of ordered) {
    const line = u.isHero ? 'front' : classifyRoleLine(u.role);
    const prefs = [...(slotOrder[line] || slotOrder.mid), ...fallback];
    const chosen = prefs.find((c) => !used.has(`${c.x},${c.y}`)) || { x: 0, y: 0 };
    used.add(`${chosen.x},${chosen.y}`);
    res[u.key] = { x: chosen.x, y: chosen.y };
  }
  return res;
}

