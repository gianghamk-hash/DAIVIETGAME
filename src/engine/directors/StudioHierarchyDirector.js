/**
 * DAIVIETGAME v2.46.0 — StudioHierarchyDirector
 * 4-Tier Hierarchical Studio Directing & Governance Pipeline:
 *   Tier 1: EpisodeAssistantDirector (530 per-episode staging directors: EAD_<epId>)
 *   Tier 2: ChapterDirector (29 per-chapter arc directors: CD_CH01..CD_CH28 + CD_CH21_5)
 *   Tier 3: TrilogyChiefDirector (10 3-chapter Chief Directors: TCD_01..TCD_10)
 *           with ACTIVE AUDIT & IMMEDIATE AUTO-CORRECTION authority
 *   Tier 4: QA_debug_assistant.mjs (Director-General Approval Gate — Suite 20)
 */
import { isWalkablePoint, MAP_NAV_DATA } from '../MapNavigation.js';

// =========================================================================
// TIER 2: 29 CHAPTER DIRECTORS (Ch.1–28 + Ch.21.5)
// =========================================================================
export const CHAPTER_DIRECTORS = Object.freeze({
  1:    { id: 'CD_CH01',   chapter: 1,    arcTitle: 'Khởi Nguyên Quán Rồng Lửa & Làng Tây Bắc', primaryRegion: 'r1', pacingStyle: 'explore_gradual', defaultMood: 'warm_hearth' },
  2:    { id: 'CD_CH02',   chapter: 2,    arcTitle: 'Nhập Môn Ngũ Đại Võ Viện',                 primaryRegion: 'r2', pacingStyle: 'academy_rotation', defaultMood: 'bamboo_serene' },
  3:    { id: 'CD_CH03',   chapter: 3,    arcTitle: 'Rèn Luyện & Đường Dược Liệu Thất Sơn',     primaryRegion: 'r2', pacingStyle: 'academy_rotation', defaultMood: 'mountain_mist' },
  4:    { id: 'CD_CH04',   chapter: 4,    arcTitle: 'Khảo Hạch Ngũ Viện & Bóng Mây Kinh Thành', primaryRegion: 'r2', pacingStyle: 'academy_rotation', defaultMood: 'martial_tension' },
  5:    { id: 'CD_CH05',   chapter: 5,    arcTitle: 'Huyết Án Thăng Long & Đại Lao Kinh Thành', primaryRegion: 'r3', pacingStyle: 'capital_intrigue', defaultMood: 'night_mystery' },
  6:    { id: 'CD_CH06',   chapter: 6,    arcTitle: 'Phá Án Kho Đông & Trận Quyết Chiến Thăng Long', primaryRegion: 'r3', pacingStyle: 'capital_intrigue', defaultMood: 'lantern_storm' },
  7:    { id: 'CD_CH07',   chapter: 7,    arcTitle: 'Bến Sông Chương Dương & Đường Dây Ngầm',   primaryRegion: 'r3', pacingStyle: 'capital_intrigue', defaultMood: 'river_dusk' },
  8:    { id: 'CD_CH08',   chapter: 8,    arcTitle: 'Tập Hợp Anh Hào & Lệnh Lôi Nam',           primaryRegion: 'r3', pacingStyle: 'capital_intrigue', defaultMood: 'rally_resolve' },
  9:    { id: 'CD_CH09',   chapter: 9,    arcTitle: 'Đột Kích Kho Vạn Lợi & Thức Tỉnh Lôi Quang', primaryRegion: 'r3', pacingStyle: 'capital_intrigue', defaultMood: 'vault_raid' },
  10:   { id: 'CD_CH10',   chapter: 10,   arcTitle: 'Phong Ba Sông Hồng & Đỉnh Cao Kinh Bắc',   primaryRegion: 'r3', pacingStyle: 'capital_intrigue', defaultMood: 'climax_storm' },
  11:   { id: 'CD_CH11',   chapter: 11,   arcTitle: 'Ải Sông Hồng & Đền Cổ Trận Hải Vân',       primaryRegion: 'r4', pacingStyle: 'river_campaign', defaultMood: 'ancient_mist' },
  12:   { id: 'CD_CH12',   chapter: 12,   arcTitle: 'Bóng Ma Huyết Sát Trên Đỉnh Hải Vân',      primaryRegion: 'r4', pacingStyle: 'river_campaign', defaultMood: 'crimson_omen' },
  13:   { id: 'CD_CH13',   chapter: 13,   arcTitle: 'Cổ Thành Bắc Giang & Phá Trận Ngoại Vi',   primaryRegion: 'r4', pacingStyle: 'river_campaign', defaultMood: 'fortress_dusk' },
  14:   { id: 'CD_CH14',   chapter: 14,   arcTitle: 'Đại Hội Võ Lâm Thăng Long',                primaryRegion: 'r3', pacingStyle: 'capital_intrigue', defaultMood: 'grand_arena' },
  15:   { id: 'CD_CH15',   chapter: 15,   arcTitle: 'Biên Ải Khởi Chiến & Thiết Giáp Quân',     primaryRegion: 'r5', pacingStyle: 'border_war', defaultMood: 'war_embers' },
  16:   { id: 'CD_CH16',   chapter: 16,   arcTitle: 'Tang Thương Biên Thùy & Lời Thề Thép',     primaryRegion: 'r5', pacingStyle: 'border_war', defaultMood: 'somber_ash' },
  17:   { id: 'CD_CH17',   chapter: 17,   arcTitle: 'Rừng Đá Lạng Sơn & Bảo Vệ Tuyến Tiếp Tế',  primaryRegion: 'r5', pacingStyle: 'border_war', defaultMood: 'supply_ambush' },
  18:   { id: 'CD_CH18',   chapter: 18,   arcTitle: 'Trại Tị Nạn Hậu Tuyến & Lòng Dân Đại Việt', primaryRegion: 'r5', pacingStyle: 'border_war', defaultMood: 'campfire_hope' },
  19:   { id: 'CD_CH19',   chapter: 19,   arcTitle: 'Hội Quân Tiền Tuyến & Mũi Nhọn Phản Công', primaryRegion: 'r5', pacingStyle: 'border_war', defaultMood: 'war_drums' },
  20:   { id: 'CD_CH20',   chapter: 20,   arcTitle: 'Hẻm Núi Đỏ Chi Lăng · Đại Chiến Bắc Triều', primaryRegion: 'r6', pacingStyle: 'canyon_siege', defaultMood: 'red_canyon' },
  21:   { id: 'CD_CH21',   chapter: 21,   arcTitle: 'Đại Doanh Chỉ Huy & Phá Thế Vây Hãm',      primaryRegion: 'r6', pacingStyle: 'canyon_siege', defaultMood: 'siege_dusk' },
  21.5: { id: 'CD_CH21_5', chapter: 21.5, arcTitle: 'Ngoại Truyện Thịnh Võ · Luyện Binh Chi Lăng', primaryRegion: 'r6', pacingStyle: 'canyon_siege', defaultMood: 'martial_forge' },
  22:   { id: 'CD_CH22',   chapter: 22,   arcTitle: 'Tuyệt Đỉnh Chi Lăng · Khải Hoàn Cửa Ải',   primaryRegion: 'r6', pacingStyle: 'canyon_siege', defaultMood: 'victory_dusk' },
  23:   { id: 'CD_CH23',   chapter: 23,   arcTitle: 'Bí Cảnh Huyết Đàn · Quyết Chiến Trăng Máu', primaryRegion: 'r7', pacingStyle: 'bloodmoon_finale', defaultMood: 'bloodmoon_night' },
  24:   { id: 'CD_CH24',   chapter: 24,   arcTitle: 'Bình Minh Tây Bắc & Ngày Trở Về',          primaryRegion: 'r7', pacingStyle: 'peace_epilogue', defaultMood: 'golden_dawn' },
  25:   { id: 'CD_CH25',   chapter: 25,   arcTitle: 'Chính Sử Con Người Bình Dị',               primaryRegion: 'r7', pacingStyle: 'peace_epilogue', defaultMood: 'serene_day' },
  26:   { id: 'CD_CH26',   chapter: 26,   arcTitle: 'Hành Trình Tái Thiết Sông Hồng',           primaryRegion: 'r4', pacingStyle: 'peace_epilogue', defaultMood: 'river_morning' },
  27:   { id: 'CD_CH27',   chapter: 27,   arcTitle: 'Tân Kỷ Nguyên Thăng Long',                 primaryRegion: 'r3', pacingStyle: 'peace_epilogue', defaultMood: 'festival_lantern' },
  28:   { id: 'CD_CH28',   chapter: 28,   arcTitle: 'Đài Luận Võ · Ngũ Đại Huyền Thoại',        primaryRegion: 'r7', pacingStyle: 'peace_epilogue', defaultMood: 'legend_dawn' },
});

// =========================================================================
// TIER 3: 10 TRILOGY CHIEF DIRECTORS (1 per 3-chapter block)
// =========================================================================
export const TRILOGY_CHIEF_DIRECTORS = Object.freeze([
  { id: 'TCD_01', chapters: [1, 2, 3],       blockName: 'Khối 1 (Ch.1–3): Khởi Nguyên & Ngũ Đại Võ Viện' },
  { id: 'TCD_02', chapters: [4, 5, 6],       blockName: 'Khối 2 (Ch.4–6): Khảo Hạch & Huyết Án Thăng Long' },
  { id: 'TCD_03', chapters: [7, 8, 9],       blockName: 'Khối 3 (Ch.7–9): Thương Cảng & Kho Vạn Lợi' },
  { id: 'TCD_04', chapters: [10, 11, 12],    blockName: 'Khối 4 (Ch.10–12): Sông Hồng & Đỉnh Hải Vân' },
  { id: 'TCD_05', chapters: [13, 14, 15],    blockName: 'Khối 5 (Ch.13–15): Bắc Giang · Đại Hội · Biên Ải' },
  { id: 'TCD_06', chapters: [16, 17, 18],    blockName: 'Khối 6 (Ch.16–18): Tang Thương · Lạng Sơn · Hậu Tuyến' },
  { id: 'TCD_07', chapters: [19, 20, 21],    blockName: 'Khối 7 (Ch.19–21): Tiền Tuyến & Phản Công Chi Lăng' },
  { id: 'TCD_08', chapters: [21.5, 22, 23],  blockName: 'Khối 8 (Ch.21.5–23): Thịnh Võ & Quyết Chiến Huyết Đàn' },
  { id: 'TCD_09', chapters: [24, 25, 26],    blockName: 'Khối 9 (Ch.24–26): Thanh Bình & Tái Thiết Đại Việt' },
  { id: 'TCD_10', chapters: [27, 28],        blockName: 'Khối 10 (Ch.27–28): Tân Kỷ Nguyên & Ngũ Đại Huyền Thoại' },
]);

export function getChapterDirector(chapter) {
  const ch = Number(chapter);
  return CHAPTER_DIRECTORS[ch] || CHAPTER_DIRECTORS[Math.floor(ch)] || CHAPTER_DIRECTORS[1];
}

export function getTrilogyChiefDirector(chapter) {
  const ch = Number(chapter);
  return (
    TRILOGY_CHIEF_DIRECTORS.find((t) => t.chapters.includes(ch)) ||
    TRILOGY_CHIEF_DIRECTORS[TRILOGY_CHIEF_DIRECTORS.length - 1]
  );
}

// =========================================================================
// TIER 1: EPISODE ASSISTANT DIRECTOR (Per-Episode Mise-en-Scène)
// =========================================================================
function classifyEpisodeArchetype(ep, stage) {
  const text = `${ep?.title || ''} ${ep?.location || ''} ${ep?.objective || ''}`.toLowerCase();
  if (stage.sceneId === 'region3_prison' || /phòng giam|đại lao|nhà giam|bị giam|thẩm vấn|vu oan/.test(text)) {
    return { archetype: 'prison_detention', formation: 'detention_watch', propLabel: 'Án Thư Đại Lao' };
  }
  if (ep?.kind === 'boss') {
    return { archetype: 'boss_climax', formation: 'boss_standoff', propLabel: 'Ấn Ký Quyết Chiến' };
  }
  if (/mật thư|huyết án|chứng cứ|điều tra|dấu vết|trạm trung chuyển|lén|rình rập|sát thủ/.test(text)) {
    return { archetype: 'investigation', formation: 'clue_triangle', propLabel: 'Manh Mối Hiện Trường' };
  }
  if (/tỷ thí|sát hạch|đối luyện|luận võ|khảo hạch|nhập môn|chọn môn phái/.test(text)) {
    return { archetype: 'martial_trial', formation: 'duel_faceoff', propLabel: 'Bia Đá Luận Võ' };
  }
  if (/đột kích|phục kích|công thành|biên ải|chi lăng|thiết kỵ|tiền tuyến|tiếp tế/.test(text)) {
    return { archetype: 'warfront_siege', formation: 'war_vanguard', propLabel: 'Cờ Lệnh Tiền Tuyến' };
  }
  if (/nghị sự|họp|bàn bạc|chưởng môn|trưởng lão|lều chỉ huy|đại doanh/.test(text)) {
    return { archetype: 'council_meeting', formation: 'council_semicircle', propLabel: 'Sa Bàn Nghị Sự' };
  }
  if (/quán rồng lửa|bữa cơm|lò rèn|thợ bảy|hồi ức|sáng sớm|bình minh/.test(text)) {
    return { archetype: 'hometown_hearth', formation: 'hearth_circle', propLabel: 'Đèn Lồng Quán Trọ' };
  }
  return { archetype: 'journey_beat', formation: 'road_encounter', propLabel: 'Dấu Mốc Hành Trình' };
}

export function directEpisodeAssistant(stage, ep, scene, findClearSpot) {
  const { archetype, formation, propLabel } = classifyEpisodeArchetype(ep, stage);
  const cast = Array.isArray(stage.cast) ? stage.cast : [];
  const primary = cast[0];

  // Orient every secondary actor cleanly toward the primary focal point or player
  if (primary && stage.playerStart) {
    primary.facingX = primary.x >= stage.playerStart.x ? -1 : 1;
    for (let i = 1; i < cast.length; i++) {
      const actor = cast[i];
      if (!actor) continue;
      actor.facingX = actor.x <= primary.x ? 1 : -1;
    }
  }

  // Ensure every episode has at least one context-grounded environmental prop
  if (!Array.isArray(stage.props)) stage.props = [];
  if (stage.props.length === 0 && primary && scene) {
    const pSpot = findClearSpot(scene, primary.x + 82, primary.y - 34, 22);
    stage.props.push({
      id: `ead_prop_${ep.id}`,
      name: propLabel,
      x: pSpot.x,
      y: pSpot.y,
      target: false,
      hint: ep.title || propLabel,
    });
  }

  stage.directorMeta = stage.directorMeta || {};
  stage.directorMeta.episodeAssistant = {
    id: `EAD_${ep.id}`,
    epId: ep.id,
    archetype,
    formation,
  };
  return stage;
}

// =========================================================================
// TIER 2: CHAPTER DIRECTOR (Chapter-Wide Arc & Mood Coherence)
// =========================================================================
export function directChapter(stage, ep, scene) {
  const cd = getChapterDirector(ep.chapter);

  // Align chapter-wide lighting coherence while respecting explicit opening time-of-day cues
  const openCue = `${ep.title || ''} ${ep.location || ''} ${(ep.lines || []).slice(0, 2).map((r) => (Array.isArray(r) ? r[1] : (r?.text || ''))).join(' ')}`;
  const cueDay = /\b(sáng sớm|bình minh|nắng sớm|giữa trưa|buổi trưa|buổi sáng|trời hửng sáng|nắng rực rỡ|sáng hôm sau)\b/i.test(openCue);
  const cueNight = /\b(nửa đêm|đêm khuya|đêm hôm đó|canh ba|canh tư|đêm tối|dưới ánh trăng|ánh trăng thanh|ánh trăng mờ|đêm hội)\b/i.test(openCue);
  if (cd.pacingStyle === 'bloodmoon_finale' && stage.sceneId === 'region7' && !cueDay) {
    stage.lighting = 'night';
  } else if (cd.pacingStyle === 'peace_epilogue' && stage.sceneId === 'region7_dawn' && stage.lighting === 'night' && !cueNight) {
    stage.lighting = 'day';
  }

  stage.directorMeta = stage.directorMeta || {};
  stage.directorMeta.chapterDirector = {
    id: cd.id,
    chapter: cd.chapter,
    arcTitle: cd.arcTitle,
    pacingStyle: cd.pacingStyle,
    mood: cd.defaultMood,
  };
  return stage;
}

// =========================================================================
// TIER 3: TRILOGY CHIEF DIRECTOR (Audit & Immediate Auto-Correction)
// =========================================================================
function isValidWalkable(scene, x, y) {
  if (!scene || !Number.isFinite(x) || !Number.isFinite(y)) return false;
  return isWalkablePoint(scene.id, x, y);
}

export function reviewAndCorrectByChiefDirector(stage, ep, scene, findClearSpot, prevStageCtx = null) {
  const chief = getTrilogyChiefDirector(ep.chapter);
  const corrections = [];
  const ch = Number(ep.chapter) || 1;

  // Rule 1: Walkability & Portal-Clearance enforcement for playerStart, all cast actors, target props & triggerZone
  const scenePortals = Array.isArray(MAP_NAV_DATA[scene?.id]?.portals) ? MAP_NAV_DATA[scene.id].portals : [];
  const inAnyPortal = (x, y) => scenePortals.some((pt) => Math.hypot(x - pt.x, y - pt.y) <= (pt.r || 44) + 18);
  const ensureSafeClearSpot = (x, y, pad = 24) => {
    let sx = x;
    let sy = y;
    if (!isValidWalkable(scene, sx, sy)) {
      const f = findClearSpot(scene, sx, sy, pad);
      sx = f.x;
      sy = f.y;
    }
    if (scenePortals.length && inAnyPortal(sx, sy)) {
      // Search concentric rings for a walkable spot outside all portal radii
      const b = scene.bounds || { minX: 40, maxX: 716, minY: 80, maxY: 1260 };
      let best = null;
      for (const rad of [72, 108, 148, 196, 250]) {
        for (let k = 0; k < 16; k++) {
          const ang = (k / 16) * Math.PI * 2;
          const cx = Math.max(b.minX + pad, Math.min(b.maxX - pad, Math.round(sx + Math.cos(ang) * rad)));
          const cy = Math.max(b.minY + pad, Math.min(b.maxY - pad, Math.round(sy + Math.sin(ang) * rad)));
          if (isValidWalkable(scene, cx, cy) && !inAnyPortal(cx, cy)) {
            best = { x: cx, y: cy };
            break;
          }
        }
        if (best) break;
      }
      if (best) {
        sx = best.x;
        sy = best.y;
      }
    }
    return { x: sx, y: sy };
  };

  if (scene && stage.playerStart) {
    const fixed = ensureSafeClearSpot(stage.playerStart.x, stage.playerStart.y, 24);
    if (fixed.x !== stage.playerStart.x || fixed.y !== stage.playerStart.y) {
      corrections.push(`Relocated playerStart (${stage.playerStart.x},${stage.playerStart.y}) -> (${fixed.x},${fixed.y})`);
      stage.playerStart = fixed;
    }
  }

  const cast = Array.isArray(stage.cast) ? stage.cast : [];
  for (const actor of cast) {
    if (!actor) continue;
    // Rule 2: Zero premature spoilers (Huyết Sát Tôn Giả cannot appear before canonical Ch.7 debut D07H13)
    if (ch < 7 && (actor.sprite === 'huyet_sat_ton_gia' || /huyết sát tôn giả/i.test(actor.name || ''))) {
      corrections.push(`Replaced premature spoiler '${actor.name}' in Ch.${ch} with 'Ám Sứ Hắc Ảnh'`);
      actor.id = 'hac_anh';
      actor.name = 'Ám Sứ Hắc Ảnh';
      actor.sprite = 'hac_anh';
    }
    if (scene) {
      const fixed = ensureSafeClearSpot(actor.x, actor.y, 24);
      if (fixed.x !== actor.x || fixed.y !== actor.y) {
        corrections.push(`Relocated actor '${actor.name}' (${actor.x},${actor.y}) -> (${fixed.x},${fixed.y})`);
        actor.x = fixed.x;
        actor.y = fixed.y;
      }
    }
  }

  // Enforce walkability & portal clearance for target props and triggerZone
  if (scene && Array.isArray(stage.props)) {
    for (const pr of stage.props) {
      if (!pr || !pr.target) continue;
      const fixed = ensureSafeClearSpot(pr.x, pr.y, 24);
      if (fixed.x !== pr.x || fixed.y !== pr.y) {
        corrections.push(`Relocated prop '${pr.name}' (${pr.x},${pr.y}) -> (${fixed.x},${fixed.y})`);
        pr.x = fixed.x;
        pr.y = fixed.y;
      }
    }
  }
  if (scene && stage.triggerZone) {
    const fixed = ensureSafeClearSpot(stage.triggerZone.x, stage.triggerZone.y, 24);
    if (fixed.x !== stage.triggerZone.x || fixed.y !== stage.triggerZone.y) {
      corrections.push(`Relocated triggerZone (${stage.triggerZone.x},${stage.triggerZone.y}) -> (${fixed.x},${fixed.y})`);
      stage.triggerZone.x = fixed.x;
      stage.triggerZone.y = fixed.y;
    }
  }

  // Rule 3: Anti-same-spot consecutive NPC spawn enforcement (< 75px on same scene -> immediate auto-relocate!)
  const primary = cast[0];
  if (
    scene &&
    primary &&
    prevStageCtx &&
    prevStageCtx.sceneId === stage.sceneId &&
    Number.isFinite(prevStageCtx.primaryX) &&
    Number.isFinite(prevStageCtx.primaryY)
  ) {
    const distPrev = Math.hypot(primary.x - prevStageCtx.primaryX, primary.y - prevStageCtx.primaryY);
    if (distPrev < 75) {
      const b = scene.bounds;
      const candidates = [
        [b.minX + (b.maxX - b.minX) * 0.25, b.minY + (b.maxY - b.minY) * 0.28],
        [b.minX + (b.maxX - b.minX) * 0.75, b.minY + (b.maxY - b.minY) * 0.30],
        [b.minX + (b.maxX - b.minX) * 0.25, b.minY + (b.maxY - b.minY) * 0.72],
        [b.minX + (b.maxX - b.minX) * 0.75, b.minY + (b.maxY - b.minY) * 0.72],
      ];
      let bestSpot = null;
      let bestDist = -1;
      for (const [cx, cy] of candidates) {
        const spot = findClearSpot(scene, cx, cy, 24);
        const d = Math.hypot(spot.x - prevStageCtx.primaryX, spot.y - prevStageCtx.primaryY);
        if (d > bestDist) {
          bestDist = d;
          bestSpot = spot;
        }
      }
      if (bestSpot && bestDist >= 75) {
        corrections.push(
          `Auto-separated same-spot NPC '${primary.name}' (${Math.round(distPrev)}px -> ${Math.round(bestDist)}px)`
        );
        primary.x = bestSpot.x;
        primary.y = bestSpot.y;
      }
    }
  }

  // Rule 4: Guarantee playerStart never spawns directly on top of primary NPC (< 65px)
  if (scene && primary && stage.playerStart) {
    const dPlayerNpc = Math.hypot(primary.x - stage.playerStart.x, primary.y - stage.playerStart.y);
    if (dPlayerNpc < 65) {
      const b = scene.bounds;
      const altX = primary.x > (b.minX + b.maxX) * 0.5 ? b.minX + (b.maxX - b.minX) * 0.25 : b.minX + (b.maxX - b.minX) * 0.75;
      const altY = primary.y > (b.minY + b.maxY) * 0.5 ? b.minY + (b.maxY - b.minY) * 0.28 : b.minY + (b.maxY - b.minY) * 0.75;
      const fixedP = findClearSpot(scene, altX, altY, 24);
      corrections.push(`Separated overlapping playerStart from '${primary.name}' (${Math.round(dPlayerNpc)}px -> ${Math.round(Math.hypot(primary.x - fixedP.x, primary.y - fixedP.y))}px)`);
      stage.playerStart = fixedP;
    }
    primary.facingX = primary.x >= stage.playerStart.x ? -1 : 1;
  }

  // Rule 6 (v2.51.0): 100% Overworld-to-Battle Faction Sync — never show Vạn Lợi chibi when battle is Hắc Ảnh Minh (or vice versa)!
  if (ep?.battlePack?.enemies?.length) {
    const lead = ep.battlePack.enemies[0];
    const fid = ep.battlePack.factionId || '';
    const factionChibiMap = {
      van_loi: { sprite: 'van_loi', label: 'Hộ Vệ Vạn Lợi' },
      hac_anh: { sprite: 'hac_anh', label: 'Sát Thủ Hắc Ảnh' },
      huyet_sat: { sprite: 'huyet_sat', label: 'Huyết Sát Cuồng Đồ' },
      bac_trieu: { sprite: 'thiet_ky', label: 'Thiết Kỵ Bắc Triều' },
      son_tac: { sprite: 'son_tac', label: 'Sơn Tặc' },
      ngu_vien: { sprite: 'ngu_vien', label: 'Đệ Tử Đối Luyện' },
    };
    const canonicalLeadSprite = (lead?.sprite && /^(companion_\d+|thiet_dien_quy|trinh_nghiem|huyet_sat|cao_le|ha_lap|do_mau)$/.test(lead.sprite))
      ? lead.sprite
      : (factionChibiMap[fid]?.sprite || null);
    const genericFoeSprites = new Set(['ho_ve', 'van_loi', 'hac_anh', 'huyet_sat', 'huyet_sat_linh', 'thiet_ky', 'son_tac', 'ngu_vien', 'linh_gac']);
    if (canonicalLeadSprite) {
      let leadSynced = false;
      for (const actor of cast) {
        if (!actor || !actor.isEnemy) continue;
        if (genericFoeSprites.has(actor.sprite)) {
          const targetSp = (!leadSynced && canonicalLeadSprite) ? canonicalLeadSprite : (factionChibiMap[fid]?.sprite || canonicalLeadSprite);
          const targetName = (!leadSynced && lead?.name) ? lead.name.split('·')[0].trim() : (factionChibiMap[fid]?.label || actor.name);
          if (actor.sprite !== targetSp) {
            corrections.push(`Synced overworld enemy '${actor.name}' (${actor.sprite}) -> '${targetName}' (${targetSp})`);
            actor.sprite = targetSp;
            actor.name = targetName;
          }
          leadSynced = true;
        }
      }
    }
  }

  // Rule 5: Keep triggerZone walkable and aligned between playerStart & primary NPC
  if (scene && stage.triggerZone && !isValidWalkable(scene, stage.triggerZone.x, stage.triggerZone.y)) {
    const fixedTz = findClearSpot(scene, stage.triggerZone.x, stage.triggerZone.y, 22);
    corrections.push(`Relocated unwalkable triggerZone -> (${fixedTz.x},${fixedTz.y})`);
    stage.triggerZone.x = fixedTz.x;
    stage.triggerZone.y = fixedTz.y;
  }

  // Rule 7 (v2.53.0): Anti-Overlapping Cast Spacing — ensure no two cast actors stack (< 38px apart)
  if (scene && cast.length > 1) {
    const MIN_ACTOR_GAP = 38;
    for (let i = 1; i < cast.length; i++) {
      const cur = cast[i];
      if (!cur) continue;
      const tooClose = (x, y) => {
        for (let j = 0; j < i; j++) {
          if (cast[j] && Math.hypot(x - cast[j].x, y - cast[j].y) < MIN_ACTOR_GAP) return true;
        }
        return false;
      };
      if (tooClose(cur.x, cur.y)) {
        let placed = null;
        for (let r = 46; r <= 180 && !placed; r += 26) {
          for (let k = 0; k < 12; k++) {
            const ang = (k / 12) * Math.PI * 2;
            const tx = Math.round(cur.x + Math.cos(ang) * r);
            const ty = Math.round(cur.y + Math.sin(ang) * r);
            if (isValidWalkable(scene, tx, ty) && !tooClose(tx, ty)) {
              placed = { x: tx, y: ty };
              break;
            }
          }
        }
        if (placed) {
          corrections.push(`Separated overlapping actor '${cur.name}' (${cur.x},${cur.y}) -> (${placed.x},${placed.y})`);
          cur.x = placed.x;
          cur.y = placed.y;
        }
      }
    }
  }

  stage.directorMeta = stage.directorMeta || {};
  stage.directorMeta.chiefDirector = {
    id: chief.id,
    blockName: chief.blockName,
    chapters: chief.chapters,
    correctionsApplied: corrections,
    status: 'APPROVED',
  };
  return stage;
}

// =========================================================================
// UNIFIED 3-TIER DIRECTING PIPELINE (Called by EpisodeMapDirector & QA Suite 20)
// =========================================================================
export function runStudioDirectingPipeline(stage, ep, scene, findClearSpot, prevStageCtx = null) {
  if (!stage || !ep) return stage;
  directEpisodeAssistant(stage, ep, scene, findClearSpot);
  directChapter(stage, ep, scene);
  reviewAndCorrectByChiefDirector(stage, ep, scene, findClearSpot, prevStageCtx);
  return stage;
}
