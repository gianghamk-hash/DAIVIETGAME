/**
 * DAIVIETGAME v2.37.0 — InvestigationDirector (Assistant Director #1)
 * Stages crime scenes, fallen victims (knocked: true), blood-seal clues, arson/fire clues,
 * locked-room inspections, and stealth roof/shadow spies across Chapters 3–28.
 */

const CRIME_SCENE_RE = /huyết án|án mạng|xác chết|xác người|phát hiện xác|tìm thấy xác|thi thể|đã chết|tử nạn|bị sát hại|bị giết|phòng kín|vết chưởng|máu tươi/i;
const ARSON_FIRE_RE = /phóng hỏa|đốt kho|biển lửa|khói lửa|cháy rụi|thiêu rụi|lửa cháy/i;
const STEALTH_SPY_RE = /hắc ảnh|mật thám|rình rập|lén|ám sát|bóng đen|mái nhà|dấu vết|điều tra|mật thư|lẻn vào/i;
const PEACEFUL_EP_RE = /đêm hội|hoa đăng|đèn lồng|lễ hội|hát bội|khai giảng|tưởng niệm|tiệc|xóa nợ|chương kết|lời hẹn|giao hữu|bình minh/i;

export function classifyInvestigationBeat(ep) {
  const fullText = [
    ep?.title || '',
    ep?.location || '',
    ep?.objective || '',
    ...(Array.isArray(ep?.lines) ? ep.lines.slice(0, 6).map((l) => (Array.isArray(l) ? l[1] : (l?.text || ''))) : []),
  ].join(' ');

  const isPeacefulStory = (ep?.kind !== 'battle' && ep?.kind !== 'boss')
    && ((Number(ep?.chapter) >= 24 && Number(ep?.chapter) <= 25) || PEACEFUL_EP_RE.test(ep?.title || ''));

  return {
    isCrimeScene: !isPeacefulStory && CRIME_SCENE_RE.test(fullText),
    isArson: !isPeacefulStory && ARSON_FIRE_RE.test(fullText),
    isStealth: !isPeacefulStory && STEALTH_SPY_RE.test(fullText),
    fullText,
  };
}

/**
 * Enhances a stage built by EpisodeMapDirector with crime-scene / investigation choreography:
 * - Adds fallen victim actor (knocked: true) + blood-seal clue prop when crime scene is detected
 * - Adds burning debris / smoke clue prop on arson beats
 * - Adds vanishing roof/shadow spy on espionage beats
 * - Upgrades triggerZone cutscene to 'assistant_guard_raid' when guards storm a crime scene
 */
export function applyInvestigationStaging(stage, ep, scene, findClearSpot) {
  if (!stage || !ep || !scene) return stage;
  const beat = classifyInvestigationBeat(ep);
  const mp = stage.epMeta?.mainPos || { x: 378, y: 520 };
  const ps = stage.playerStart || { x: 378, y: 920 };
  const isBattle = ep.kind === 'battle' || ep.kind === 'boss';

  // 1) Crime Scene / Fallen Victim staging (e.g., murder, locked-room mystery, slain informant)
  if (beat.isCrimeScene && !stage.cast.some((a) => a.knocked)) {
    const victimPos = findClearSpot(scene, mp.x - 56, mp.y - 24, 24);
    const victimName = /lục thư/i.test(beat.fullText)
      ? 'Lục Thư (Tử Nạn)'
      : /mật sứ|sứ giả/i.test(beat.fullText)
        ? 'Mật Sứ (Ngã Gục)'
        : /đệ tử|môn sinh/i.test(beat.fullText)
          ? 'Đệ Tử Bị Hại'
          : 'Nạn Nhân Hiện Trường';
    const victimSprite = /đệ tử|môn sinh/i.test(beat.fullText)
      ? 'ngu_vien'
      : /lính|quân/i.test(beat.fullText)
        ? 'thiet_giap_linh'
        : 'vu_binh';

    stage.cast.push({
      id: `victim_${ep.id}`,
      name: victimName,
      sprite: victimSprite,
      x: victimPos.x,
      y: victimPos.y,
      facingX: 1,
      scale: 0.94,
      alpha: 1,
      knocked: true,
      isEnemy: false,
      interactable: false,
      ambient: '...',
    });

    const cluePos = findClearSpot(scene, victimPos.x + 52, victimPos.y + 18, 20);
    stage.props.push({
      id: `crime_clue_${ep.id}`,
      name: /huyết nguyệt|vết chưởng/i.test(beat.fullText) ? 'Vết Chưởng Huyết Nguyệt' : 'Dấu Vết Hiện Trường',
      x: cluePos.x,
      y: cluePos.y,
      target: isBattle,
      propKind: 'blood_seal',
      hint: ep.title,
    });

    // If this is a battle crime scene (guards/assassins storming in), hide enemies at the entrance
    // and trigger 'assistant_guard_raid' so they physically rush in!
    if (isBattle && stage.triggerZone && !stage.triggerZone.cutscene?.startsWith('climax_')) {
      const doorX = Math.max(scene.bounds.minX + 45, Math.min(scene.bounds.maxX - 45, ps.x));
      const doorY = Math.min(scene.bounds.maxY - 45, ps.y + 115);
      const enemies = stage.cast.filter((a) => a.isEnemy);
      enemies.forEach((e, idx) => {
        e.alpha = 0;
        e.spawnFrom = { x: doorX + (idx - 1) * 44, y: doorY };
      });
      stage.triggerZone = {
        x: victimPos.x,
        y: victimPos.y + 42,
        r: 105,
        cutscene: 'assistant_guard_raid',
        autoTargetNpc: stage.triggerZone.autoTargetNpc || enemies[0]?.id || null,
      };
      stage.trackerHint = `ĐIỀU TRA: Kiểm tra ${victimName} tại hiện trường`;
    }
  }

  // 2) Arson / Fire clue staging
  if (beat.isArson && !stage.props.some((p) => p.propKind === 'fire')) {
    const firePos = findClearSpot(scene, mp.x + 68, mp.y - 24, 22);
    stage.props.push({
      id: `fire_clue_${ep.id}`,
      name: 'Đống Tro & Hồ Sơ Cháy Dở',
      x: firePos.x,
      y: firePos.y,
      target: false,
      propKind: 'fire',
      hint: ep.title,
    });
  }

  // 3) Stealth spy peek on non-battle mystery episodes
  if (!isBattle && beat.isStealth && !stage.ambientTrigger && !stage.cast.some((a) => a.id === 'shadow_peek')) {
    const spyPos = findClearSpot(scene, mp.x + 115, mp.y - 68, 22);
    stage.cast.push({
      id: 'shadow_peek',
      name: 'Bóng Đen Mật Thám',
      sprite: 'hac_anh',
      x: spyPos.x,
      y: spyPos.y,
      facingX: -1,
      scale: 0.92,
      isEnemy: true,
      interactable: false,
      ambient: '...',
    });
    stage.ambientTrigger = { x: spyPos.x, y: spyPos.y, r: 210, type: 'shadow_vanish' };
  }

  return stage;
}
