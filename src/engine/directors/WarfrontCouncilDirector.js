/**
 * DAIVIETGAME v2.38.0 — WarfrontCouncilDirector (Assistant Director #5)
 * Automatically stages non-crime major dramatic scenarios across all 530 episodes (Ch.3–28):
 * 1. Hostage / Captive / Refugee Rescues (62 eps): stages captive NPC + cage/restraint prop + 'assistant_rescue_breach'
 * 2. Ancient Formations & Blood Rituals (90 eps): stages glowing rune/altar prop ('ritual') + 'assistant_ritual_disrupt'
 * 3. War Councils & Sect Summits (87 eps): stages sand-table / nghị sự desk + 'assistant_council_briefing'
 * 4. Arson & Burning Depots (40 eps): stages multi-point fire props ('fire') + flickering ember cues
 */

const RESCUE_RE = /giải cứu|con tin|bị bắt|bị giam|ngục|cứu người|cứu dân|nhân chứng|trói gô|bị trói|lồng sắt|lồng giam/i;
const RITUAL_RE = /huyết đàn|tế đàn|trăng máu|huyết nguyệt|cổ trận|hiến tế|phong ấn|phá trận|lõi cổ trận/i;
const COUNCIL_RE = /hội nghị|bàn kế|đại hội|nghị sự|quân cơ|sa bàn|chỉ huy|triệu tập|tập hợp|lều chỉ huy/i;
const FIRE_RE = /phóng hỏa|đốt kho|biển lửa|khói lửa|cháy rụi|thiêu|châm lửa|hỏa công/i;
const PEACEFUL_STORY_RE = /đêm hội|hoa đăng|đèn lồng|lễ hội|hát bội|khai giảng|tưởng niệm|tiệc|xóa nợ|chương kết|lời hẹn|giao hữu|bình minh/i;

export function applyWarfrontAndCouncilStaging(stage, ep, scene, findClearSpot) {
  if (!stage || !ep || !scene) return stage;
  if (ep.chapter < 3) return stage;

  const fullText = [
    ep.title || '',
    ep.location || '',
    ep.objective || '',
    ...(Array.isArray(ep.lines) ? ep.lines.slice(0, 6).map((l) => (Array.isArray(l) ? l[1] : (l?.text || ''))) : []),
  ].join(' ');

  const mp = stage.epMeta?.mainPos || { x: 378, y: 520 };
  const isBattle = ep.kind === 'battle' || ep.kind === 'boss';
  const isPeacefulStory = !isBattle && ((Number(ep.chapter) >= 24 && Number(ep.chapter) <= 25) || PEACEFUL_STORY_RE.test(ep.title || ''));
  const isSigClimax = Boolean(stage.triggerZone?.cutscene?.startsWith('climax_'));
  const isGuardRaid = stage.triggerZone?.cutscene === 'assistant_guard_raid';

  // 1) Hostage / Witness / Refugee Rescue staging
  if (!isPeacefulStory && RESCUE_RE.test(fullText) && !stage.cast.some((a) => a.id?.startsWith('captive_'))) {
    const capPos = findClearSpot(scene, mp.x - 68, mp.y - 42, 22);
    const capName = /nhân chứng/i.test(fullText)
      ? 'Nhân Chứng Cần Bảo Vệ'
      : /dân|tị nạn/i.test(fullText)
        ? 'Dân Làng Bị Vây'
        : 'Con Tin Bị Bắt';
    stage.cast.push({
      id: `captive_${ep.id}`,
      name: capName,
      sprite: /dân|tị nạn/i.test(fullText) ? 'nguoi_phu' : 'cam_tu',
      x: capPos.x,
      y: capPos.y,
      facingX: 1,
      scale: 0.92,
      alpha: 1,
      isEnemy: false,
      interactable: false,
      alert: '!',
      ambient: 'Cứu với! Mau giúp ta thoát khỏi đây!',
    });
    if (!stage.props.some((p) => p.propKind === 'cage')) {
      const cagePos = findClearSpot(scene, capPos.x + 34, capPos.y + 12, 18);
      stage.props.push({
        id: `cage_${ep.id}`,
        name: /nhân chứng/i.test(fullText) ? 'Vòng Bảo Vệ Nhân Chứng' : 'Điểm Giam Giữ Con Tin',
        x: cagePos.x,
        y: cagePos.y,
        target: false,
        propKind: 'cage',
        hint: ep.title,
      });
    }
    if (isBattle && stage.triggerZone && !isSigClimax && !isGuardRaid && ep.kind !== 'boss') {
      stage.triggerZone.cutscene = 'assistant_rescue_breach';
    }
  }

  // 2) Ancient Formation / Blood Ritual / Cổ Trận staging
  if (RITUAL_RE.test(fullText) && !stage.props.some((p) => p.propKind === 'ritual')) {
    const altarPos = findClearSpot(scene, mp.x, mp.y - 46, 22);
    const altarName = /huyết đàn|huyết nguyệt|trăng máu/i.test(fullText)
      ? 'Huyết Đàn Trăng Máu'
      : 'Lõi Cổ Trận Đá Cổ';
    stage.props.push({
      id: `ritual_${ep.id}`,
      name: altarName,
      x: altarPos.x,
      y: altarPos.y,
      target: isBattle && !isSigClimax,
      propKind: 'ritual',
      hint: ep.title,
    });
    if (isBattle && stage.triggerZone && !isSigClimax && !isGuardRaid && ep.kind !== 'boss') {
      stage.triggerZone.cutscene = 'assistant_ritual_disrupt';
    }
  }

  // 3) War Council / Sect Summit staging (story episodes)
  if (!isBattle && COUNCIL_RE.test(fullText)) {
    if (!stage.props.some((p) => p.propKind === 'council')) {
      const tblPos = findClearSpot(scene, mp.x, mp.y + 28, 22);
      stage.props.push({
        id: `council_${ep.id}`,
        name: /sa bàn|quân cơ|chỉ huy|lều/i.test(fullText) ? 'Sa Bàn Quân Cơ' : 'Án Thư Nghị Sự',
        x: tblPos.x,
        y: tblPos.y,
        target: false,
        propKind: 'council',
        hint: ep.title,
      });
    }
    if (!stage.autoCutscene) {
      stage.autoCutscene = 'assistant_council_briefing';
    }
  }

  // 4) Arson / Fire props on battle or story episodes
  if (FIRE_RE.test(fullText) && !stage.props.some((p) => p.propKind === 'fire')) {
    const f1 = findClearSpot(scene, mp.x - 85, mp.y + 18, 20);
    const f2 = findClearSpot(scene, mp.x + 85, mp.y - 12, 20);
    stage.props.push(
      { id: `fire1_${ep.id}`, name: 'Đám Cháy Dữ Dội', x: f1.x, y: f1.y, target: false, propKind: 'fire', hint: ep.title },
      { id: `fire2_${ep.id}`, name: 'Khói Lửa Bốc Cao', x: f2.x, y: f2.y, target: false, propKind: 'fire', hint: ep.title }
    );
  }

  return stage;
}
