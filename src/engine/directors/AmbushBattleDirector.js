/**
 * DAIVIETGAME v2.37.0 — AmbushBattleDirector (Assistant Director #2)
 * Real-time Overworld Cutscene choreography for SceneDirector across Ch.3–28:
 * - assistant_guard_raid: Discover fallen victim -> doors burst open -> guards rush in & surround!
 * - assistant_night_ambush: Smoke bombs -> rooftop assassins leap down around Phong & allies!
 * - assistant_martial_duel: Formal inner-qi aura clash -> sect masters/rivals step into arena!
 * - assistant_war_front: War horn + crimson smoke -> vanguard charges while allies flank!
 */

export function runAssistantCutscene(director, key, cs, at, player, audio) {
  const meta = director.stageMeta || {};
  const mp = meta.mainPos || { x: player.x, y: player.y - 140 };

  if (key === 'assistant_guard_raid') {
    const victim = director.actors.find((a) => a.knocked);
    const ally = director.actors.find((a) => !a.isEnemy && !a.knocked);
    const enemies = director.actors.filter((a) => a.isEnemy);
    const focusX = victim ? victim.x : mp.x;
    const focusY = victim ? victim.y : mp.y;

    cs.dur = 3.15;
    cs.camFocus = { x: focusX, y: focusY };

    // Beat 1: Discover the fallen victim & blood-seal clue
    at(0.05, () => {
      cs.caption = meta.raidDiscoverCaption
        || (victim
          ? `Phát hiện ${victim.name.replace(/\s*\(.*?\)/g, '')} đã tử nạn ngay tại chỗ — trên ngực hằn vết chưởng đỏ sẫm!`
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

    // Beat 2: Loud footsteps & doors smashed open — guards rush into the room!
    at(1.15, () => {
      cs.caption = meta.raidChargeCaption
        || 'RẦM! Cửa phòng bị đạp tung — toán hộ vệ cầm đao xông ập vào bao vây tứ phía!';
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

    // Beat 3: Standoff caption before dialogue & battle
    at(2.15, () => {
      const foeLead = enemies[0]?.name || meta.primary?.name || 'Đội trưởng hộ vệ';
      cs.caption = meta.raidStandoffCaption
        || `${foeLead}: "Bắt sống kẻ sát nhân! Không cho chúng thoát khỏi mật các!"`;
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
      cs.caption = meta.ambushCaption || 'Tiếng gió rít trên mái ngói — khói đen bùng lên, sát thủ đồng loạt đáp xuống!';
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
      cs.caption = `${meta.primary?.name || 'Cao thủ'} bước lên giữa đài chắp tay — chân khí khuấy động gió cát!`;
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
      cs.caption = `Hồi trống thúc quân vang dội — ${meta.primary?.name || 'Quân địch'} tràn lên tuyến trước!`;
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

  return false;
}
