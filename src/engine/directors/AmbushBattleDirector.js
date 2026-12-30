/**
 * DAIVIETGAME v2.38.0 — AmbushBattleDirector (Assistant Director #2)
 * 7 Live Overworld Cutscenes for SceneDirector across all 28 chapters:
 * 1. assistant_guard_raid: Discover fallen victim -> doors burst open -> guards rush in & surround!
 * 2. assistant_night_ambush: Smoke bombs -> rooftop assassins leap down around Phong & allies!
 * 3. assistant_martial_duel: Formal inner-qi aura clash -> sect masters/rivals step into arena!
 * 4. assistant_war_front: War horn + crimson smoke -> vanguard charges while allies flank!
 * 5. assistant_rescue_breach: Camera pans to captive/witness -> enemies block -> rescue clash!
 * 6. assistant_ritual_disrupt: Lightning/crimson surge strikes Cổ Trận / Huyết Đàn -> guardians appear!
 * 7. assistant_council_briefing: Sweeping camera across gathered commanders & sand-table!
 */

export function runAssistantCutscene(director, key, cs, at, player, audio) {
  const meta = director.stageMeta || {};
  const mp = meta.mainPos || { x: player.x, y: player.y - 140 };

  const INDOOR_IDS = new Set(['filmset', 'forge', 'region2_hall', 'region3_vault', 'region3_prison', 'region6_command']);
  const sceneId = director.scene?.id || meta.sceneId || '';
  const isIndoor = INDOOR_IDS.has(sceneId);
  const isVault = sceneId === 'region3_vault';

  if (key === 'assistant_guard_raid') {
    const victim = director.actors.find((a) => a.knocked);
    const ally = director.actors.find((a) => !a.isEnemy && !a.knocked);
    const enemies = director.actors.filter((a) => a.isEnemy);
    const focusX = victim ? victim.x : mp.x;
    const focusY = victim ? victim.y : mp.y;

    cs.dur = 3.15;
    cs.camFocus = { x: focusX, y: focusY };

    at(0.05, () => {
      cs.caption = meta.raidDiscoverCaption
        || (victim
          ? `Phát hiện ${victim.name.replace(/\s*\(.*?\)/g, '')} đã ngã gục ngay tại hiện trường — dấu vết vẫn còn mới!`
          : 'Hiện trường hỗn loạn — dấu vết vừa mới xảy ra!');
      director.spawnSmoke(focusX, focusY, 10, 'crimson');
      director.triggerFlash('#b91c1c', 0.28);
      if (ally) {
        ally.alert = '!';
        const nearX = Math.max(director.scene.bounds.minX + 36, player.x - 52);
        const nearY = player.y - 12;
        director.addTween(ally, { x: nearX, y: nearY }, 0.48, 'out');
      }
    });

    at(1.15, () => {
      cs.caption = meta.raidChargeCaption
        || (isIndoor
          ? 'RẦM! Cửa phòng bị đạp tung — toán địch cầm binh khí xông ập vào bao vây tứ phía!'
          : 'RẦM! Toán địch từ các hướng đồng loạt xông ập vào khép chặt vòng vây!');
      director.triggerShake(12, 0.38);
      director.triggerFlash('#ffcf70', 0.42);
      if (audio?.playSfx) {
        try { audio.playSfx('hit'); } catch (_) {}
      }

      enemies.forEach((e, idx) => {
        const dstX = e.x;
        const dstY = e.y;
        const sx = e.spawnFrom?.x ?? (player.x + (idx - 1) * 75);
        const sy = e.spawnFrom?.y ?? Math.min(director.scene.bounds.maxY - 28, player.y + 135);
        e.x = sx;
        e.y = sy;
        e.alpha = 1;
        e.alert = '!';
        e.facingX = dstX >= player.x ? -1 : 1;
        director.spawnDust(sx, sy, 48, 'rgba(255, 180, 100, 0.85)');
        director.addTween(e, { x: dstX, y: dstY }, 0.65, 'out');
      });

      cs.camFocus = { x: player.x, y: (player.y + focusY) * 0.5 };
    });

    at(2.15, () => {
      const foeLead = enemies[0]?.name || meta.primary?.name || 'Đội trưởng hộ vệ';
      cs.caption = meta.raidStandoffCaption
        || (isVault
          ? `${foeLead}: "Bắt sống kẻ sát nhân! Không cho chúng thoát khỏi mật các!"`
          : `${foeLead}: "Vây chặt lối ra! Không cho kẻ nào thoát khỏi đây!"`);
      director.spawnDust(player.x, player.y, 72, 'rgba(244, 201, 107, 0.85)');
    });
    return true;
  }

  if (key === 'assistant_night_ambush') {
    const enemies = director.actors.filter((a) => a.isEnemy);
    const ally = director.actors.find((a) => !a.isEnemy && !a.knocked);
    cs.dur = 2.35;
    cs.camFocus = { x: player.x, y: player.y - 35 };

    at(0.05, () => {
      cs.caption = meta.ambushCaption
        || (isIndoor
          ? 'Ánh đèn chợt lóe tắt — khói đen bùng lên, thích khách đồng loạt hiện thân!'
          : 'Tiếng gió rít trên mái ngói — khói đen bùng lên, sát thủ đồng loạt đáp xuống!');
      director.triggerFlash('#1e293b', 0.5);
      director.triggerShake(10, 0.3);
      if (ally) ally.alert = '!';
      enemies.forEach((e, idx) => {
        e.alpha = 0.05;
        e.z = 135 + idx * 18;
        e.alert = '!';
        director.spawnSmoke(e.x, e.y, 16, 'dark');
        director.addTween(e, { alpha: 1, z: 0 }, 0.52, 'out');
      });
    });

    at(1.15, () => {
      cs.caption = `${meta.primary?.name || 'Sát thủ'} rút binh khí — chuẩn bị giao chiến!`;
      director.spawnDust(player.x, player.y, 76, 'rgba(148, 163, 184, 0.82)');
    });
    return true;
  }

  if (key === 'assistant_martial_duel') {
    const foe = director.actors.find((a) => a.isEnemy);
    cs.dur = 2.15;
    cs.camFocus = { x: (mp.x + player.x) * 0.5, y: (mp.y + player.y) * 0.5 };

    at(0.05, () => {
      cs.caption = meta.duelCaption
        || (isIndoor
          ? `${meta.primary?.name || 'Cao thủ'} bước lên giữa chính điện chắp tay — chân khí lan tỏa khắp gian phòng!`
          : `${meta.primary?.name || 'Cao thủ'} bước lên giữa đài chắp tay — chân khí khuấy động gió cát!`);
      director.triggerFlash('#fff1b8', 0.42);
      director.spawnDust(mp.x, mp.y, 88, 'rgba(255, 224, 130, 0.92)');
      if (foe) {
        foe.alert = '!';
        const origY = foe.y;
        foe.y = origY - 26;
        director.addTween(foe, { y: origY }, 0.5, 'out');
      }
    });

    at(1.05, () => {
      director.spawnDust(player.x, player.y, 68, 'rgba(244, 201, 107, 0.85)');
    });
    return true;
  }

  if (key === 'assistant_war_front') {
    const enemies = director.actors.filter((a) => a.isEnemy);
    const allies = director.actors.filter((a) => !a.isEnemy && !a.knocked);
    cs.dur = 2.35;
    cs.camFocus = { x: mp.x, y: mp.y };

    at(0.05, () => {
      cs.caption = meta.warCaption || `Hồi trống thúc quân vang dội — ${meta.primary?.name || 'Quân địch'} tràn lên tuyến trước!`;
      director.triggerFlash('#ff8c52', 0.48);
      director.triggerShake(12, 0.36);
      director.spawnSmoke(mp.x, mp.y, 16, 'crimson');
      enemies.forEach((e) => {
        e.alert = '!';
        e.alpha = 1;
        const origY = e.y;
        e.y = Math.max(director.scene.bounds.minY + 18, origY - 65);
        director.addTween(e, { y: origY }, 0.55, 'out');
      });
      allies.forEach((al) => {
        al.alert = '!';
        director.spawnDust(al.x, al.y, 44, 'rgba(244, 201, 107, 0.8)');
      });
    });

    at(1.15, () => {
      cs.caption = 'Giữ vững trận địa — toàn quân xuất kích!';
      director.spawnDust(player.x, player.y, 92, 'rgba(251, 146, 60, 0.88)');
    });
    return true;
  }

  if (key === 'assistant_rescue_breach') {
    const captive = director.actors.find((a) => a.id?.startsWith('captive_'));
    const enemies = director.actors.filter((a) => a.isEnemy);
    const focusX = captive ? captive.x : mp.x;
    const focusY = captive ? captive.y : mp.y;
    cs.dur = 2.45;
    cs.camFocus = { x: focusX, y: focusY };

    at(0.05, () => {
      cs.caption = meta.rescueCaption || `${captive?.name || 'Người bị nạn'} đang bị vây khốn — mau phá vòng vây giải cứu!`;
      if (captive) captive.alert = '!';
      director.spawnDust(focusX, focusY, 68, 'rgba(251, 191, 36, 0.85)');
      director.triggerFlash('#fbbf24', 0.32);
    });

    at(1.05, () => {
      cs.caption = `${meta.primary?.name || 'Đám địch'} quay lại chặn mũi đột kích!`;
      director.triggerShake(9, 0.28);
      enemies.forEach((e) => {
        e.alert = '!';
        e.alpha = 1;
        const origY = e.y;
        e.y = origY - 38;
        director.addTween(e, { y: origY }, 0.45, 'out');
      });
      cs.camFocus = { x: player.x, y: (player.y + focusY) * 0.5 };
    });
    return true;
  }

  if (key === 'assistant_ritual_disrupt') {
    const altar = director.props.find((p) => p.propKind === 'ritual');
    const enemies = director.actors.filter((a) => a.isEnemy);
    const fx = altar ? altar.x : mp.x;
    const fy = altar ? altar.y : mp.y;
    cs.dur = 2.45;
    cs.camFocus = { x: fx, y: fy };

    at(0.05, () => {
      cs.caption = meta.ritualCaption
        || (isIndoor
          ? 'Ánh sáng trận pháp bùng lên dữ dội — chân khí chấn động khắp đại trướng!'
          : 'Ánh sáng cổ trận bùng lên dữ dội — chân khí chấn động cả sườn núi!');
      director.triggerFlash('#c084fc', 0.46);
      director.triggerShake(11, 0.35);
      director.spawnSmoke(fx, fy, 16, 'crimson');
      director.spawnDust(fx, fy, 96, 'rgba(192, 132, 252, 0.88)');
    });

    at(1.05, () => {
      cs.caption = `${meta.primary?.name || 'Hộ pháp cổ trận'} hiện thân ngăn cản phá trận!`;
      enemies.forEach((e, idx) => {
        e.alpha = 0.05;
        e.z = 110 + idx * 14;
        e.alert = '!';
        director.addTween(e, { alpha: 1, z: 0 }, 0.5, 'out');
      });
      cs.camFocus = { x: (fx + player.x) * 0.5, y: (fy + player.y) * 0.5 };
    });
    return true;
  }

  if (key === 'assistant_council_briefing') {
    cs.dur = 1.95;
    cs.camFocus = { x: mp.x, y: mp.y };

    at(0.05, () => {
      cs.caption = `${meta.title || 'Hội nghị quân cơ'} — các đồng đội và chưởng môn đã tề tựu đầy đủ!`;
      director.spawnDust(mp.x, mp.y, 76, 'rgba(244, 201, 107, 0.78)');
      const allies = director.actors.filter((a) => !a.isEnemy);
      allies.forEach((al) => {
        al.facingX = al.x <= mp.x ? 1 : -1;
      });
    });

    at(1.0, () => {
      cs.camFocus = { x: player.x, y: player.y - 35 };
    });
    return true;
  }

  return false;
}
