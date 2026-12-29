/**
 * DAIVIETGAME QA Assistant — Suite 17: Combat Balance & 28-Chapter Economy Auditor
 * Simulates full end-to-end milestone battles across Chapters 1, 5, 10, 15, 22, 28
 * and audits the 530-episode Silver & XP progression curve.
 */
import { ALL_EPISODES } from '../src/data/storyAdapter.js';
import { COMPANIONS } from '../src/data/CompanionsData.js';
import { BattleEngine } from '../src/engine/BattleEngine.js';
import { resolveHeroAppearance } from '../src/engine/EpisodeMapDirector.js';
import { resolveStoryPartyForEpisode } from '../src/engine/directors/StorySquadDirector.js';

export function runBalanceAndEconomyAudit({ fail, warn }) {
  // 1. Audit 530-episode Silver & XP economy curve
  let totalSilver = 0;
  let totalXp = 0;
  let badRewards = 0;
  for (const ep of ALL_EPISODES) {
    const s = Number(ep.silver ?? 0);
    const x = Number(ep.xp ?? 0);
    if (!Number.isFinite(s) || s < 0 || !Number.isFinite(x) || x < 0) {
      badRewards++;
      fail('ECONOMY', `Episode ${ep.id} has invalid reward silver=${ep.silver} xp=${ep.xp}`);
    }
    totalSilver += s;
    totalXp += x;
  }
  if (totalSilver < 5000) {
    fail('ECONOMY', `Total story silver across 530 episodes is too low (${totalSilver}) for upgrades & gifting!`);
  }

  // 2. Full-battle simulation across 6 milestone chapters
  const makeMockCtx = () => ({
    save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    clearRect() {}, fillRect() {}, strokeRect() {}, beginPath() {}, closePath() {},
    moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, clip() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: (t) => ({ width: String(t || '').length * 8 }),
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
    setTransform() {}, resetTransform() {}, setLineDash() {},
  });
  const mockCanvas = {
    width: 756,
    height: 1344,
    getContext: makeMockCtx,
    style: {},
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 756, height: 1344, right: 756, bottom: 1344 }),
  };
  const mockAudio = { playSfx() {}, playHit() {}, playSkill() {}, playVictory() {}, playDefeat() {} };
  const mockUi = { onHudUpdate() {}, onBattleEnd() {}, onSkillBanner() {} };

  const milestoneChapters = [1, 5, 10, 15, 22, 28];
  const results = [];

  for (const ch of milestoneChapters) {
    const ep = ALL_EPISODES.find((e) => e.chapter === ch && e.battlePack);
    if (!ep) continue;
    const engine = new BattleEngine(mockCanvas, null, mockAudio, mockUi);
    const lv = Math.min(30, Math.max(2, Math.round(1 + (ch - 1) * 1.08)));
    const mockSave = {
      level: lv,
      skills: { sect: 'ThieuLam', hasChosenSect: ch >= 3 },
      ownedCompanions: ['companion_01', 'companion_03', 'companion_08', 'companion_45'],
      battleSquad: ['companion_01', 'companion_03', 'companion_08', 'companion_45'],
    };
    const party = resolveStoryPartyForEpisode(ep, mockSave, COMPANIONS);
    const members = (party.effectiveCompanionIds || [])
      .map((id) => COMPANIONS.find((c) => c.id === id))
      .filter(Boolean);
    const affinityById = Object.fromEntries(members.map((m) => [m.id, Math.min(100, ch * 4)]));

    try {
      engine.start(ep.battlePack, lv, null, ep.id, () => {}, {
        includeKv: party.includeKv,
        members,
        affinityById,
        heroAppearance: resolveHeroAppearance({ chapter: ch, epId: ep.id, sect: 'ThieuLam', hasChosenSect: ch >= 3 }),
      });
      let ticks = 0;
      const maxTicks = 600; // up to 60s simulated combat
      while (!engine.state?.over && !engine.combat?.finished && ticks < maxTicks) {
        engine.update(0.1);
        ticks++;
      }
      const nanUnits = (engine.combat?.units || []).filter(
        (u) => !Number.isFinite(u.stats?.hp) || !Number.isFinite(u.stats?.maxHp)
      );
      if (nanUnits.length > 0) {
        fail('BALANCE', `Ch.${ch} (${ep.id}) produced NaN HP on ${nanUnits.map((u) => u.name).join(', ')}!`);
      }
      results.push({
        chapter: ch,
        epId: ep.id,
        lv,
        ticks,
        finished: Boolean(engine.state?.over || engine.combat?.finished),
        winner: engine.combat?.winner || 'ongoing',
      });
    } catch (err) {
      fail('BALANCE', `Ch.${ch} (${ep.id}) crashed during full balance simulation: ${err?.message || err}`);
    }
  }

  return {
    totalStorySilver: totalSilver,
    totalStoryXp: totalXp,
    badRewards,
    milestonesSimulated: results.length,
  };
}
