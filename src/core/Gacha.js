import { COMPANIONS, COMPANIONS_BY_ID } from '../data/CompanionsData.js';
import { RARITIES, GACHA, shardsNeededForRank } from '../data/GachaData.js';
import { storyPoolAllows, isDaiViet } from '../data/DaiVietCast.js';
const integer = (n) => Number.isSafeInteger(n) && n >= 0;
export const freshGacha = () => ({
  version: 1,
  total: 0,
  sinceEpic: 0,
  sinceLegendary: 0,
  tokens: 0,
  history: []
});
export function validateGacha(g) {
  if (
    !g ||
    g.version !== 1 ||
    ![g.total, g.sinceEpic, g.sinceLegendary].every(integer) ||
    (g.tokens !== undefined && !integer(g.tokens)) ||
    g.sinceEpic >= GACHA.epicPity ||
    g.sinceLegendary >= GACHA.legendaryPity ||
    g.sinceEpic > g.sinceLegendary ||
    g.sinceLegendary > g.total ||
    !Array.isArray(g.history) ||
    g.history.length !== Math.min(g.total, GACHA.historyLimit)
  )
    throw Error('Tiến trình Chiêu hiền không hợp lệ.');
  let last = g.total - g.history.length;
  for (const r of g.history) {
    last++;
    if (
      !r ||
      r.pull !== last ||
      !Object.hasOwn(COMPANIONS_BY_ID, r.id) ||
      r.tier !== COMPANIONS_BY_ID[r.id].tier ||
      (r.promotedTier !== undefined && (!Number.isInteger(r.promotedTier) || r.promotedTier < r.tier || r.promotedTier > 6)) ||
      typeof r.duplicate !== 'boolean' ||
      (r.duplicate ? !integer(r.refund) : r.refund !== 0) ||
      (r.tokensGained !== undefined && !integer(r.tokensGained)) ||
      !['none', 'epic', 'legendary'].includes(r.guarantee) ||
      !integer(r.time)
    )
      throw Error('Lịch sử Chiêu hiền không hợp lệ.');
  }
}
function secureRandom() {
  if (!globalThis.crypto?.getRandomValues)
    throw Error('Thiết bị chưa hỗ trợ quay ngẫu nhiên an toàn.');
  return globalThis.crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
}
/** Pure transaction. Caller commits the complete result once; invalid rolls never spend silver. */
export function rollGacha(
  session,
  count,
  { random = secureRandom, now = Date.now() } = {}
) {
  if (![1, 5].includes(count)) throw Error('Chỉ có thể mời 1 hoặc 5 lượt.');
  if (
    !session.hero.sect ||
    !session.storyProgress.completedQuests.includes('Q101')&&!session.storyProgress.completedQuests.includes('D01H06')
  )
    throw Error('Vượt trận mở đầu để mở Chiêu hiền.');
  if (session.storyProgress.pendingEncounter)
    throw Error('Kết thúc thử thách đang chờ trước khi quay.');
  const next = structuredClone(session);
  next.gacha ??= freshGacha();
  next.gacha.tokens ??= 0;
  validateGacha(next.gacha);
  const price = count === 5 ? GACHA.fiveCost : GACHA.singleCost;
  if (
    next.inventory
      .filter((i) => i.itemId === 'silver')
      .reduce((sum, i) => sum + i.quantity, 0) < price
  )
    throw Error(`Cần ${price} bạc để mời ${count} lượt.`);
  let debt = price;
  for (const i of next.inventory.filter((i) => i.itemId === 'silver')) {
    const take = Math.min(i.quantity, debt);
    i.quantity -= take;
    debt -= take;
  }
  next.inventory = next.inventory.filter((i) => i.quantity > 0);
  const roll = () => {
    const n = random();
    if (!Number.isFinite(n) || n < 0 || n >= 1)
      throw Error('Kết quả ngẫu nhiên không hợp lệ.');
    return n;
  };
  const results = [];
  for (let i = 0; i < count; i++) {
    const g = next.gacha,
      guarantee =
        g.sinceLegendary === 79
          ? 'legendary'
          : g.sinceEpic === 9
            ? 'epic'
            : 'none';
    let ticket = roll() * 100,
      tier = 5;
    for (const r of RARITIES) {
      ticket -= r.rate;
      if (ticket < 0) {
        tier = r.tier;
        break;
      }
    }
    if (guarantee === 'legendary') tier = 5;
    else if (guarantee === 'epic') tier = Math.max(4, tier);
    let pool = COMPANIONS.filter((c) => c.tier === tier && storyPoolAllows(next, c.id));
    if (!pool.length && isDaiViet(next)) {
      for (let t = tier - 1; t >= 1 && !pool.length; t--) {
        pool = COMPANIONS.filter((c) => c.tier === t && storyPoolAllows(next, c.id));
      }
      for (let t = tier + 1; t <= 5 && !pool.length; t++) {
        pool = COMPANIONS.filter((c) => c.tier === t && storyPoolAllows(next, c.id));
      }
    }
    if (!pool.length) pool = COMPANIONS.filter((c) => c.tier === tier);
    const unit = pool[Math.floor(roll() * pool.length)],
      actualTier = unit.tier,
      duplicate = next.party.unlocked.includes(unit.id),
      refund = duplicate ? RARITIES[actualTier - 1].refund : 0;
    let tokensGained = 0;
    let promoted = false;
    let shardsCurrent = 0;
    let shardsNeeded = 0;
    if (duplicate) {
      next.party.ranks ??= {};
      next.party.shards ??= {};
      const prevRank = next.party.ranks[unit.id] ?? unit.tier;
      if (prevRank >= 6) {
        tokensGained = GACHA.maxRankBonusTokens;
        g.tokens = (g.tokens ?? 0) + tokensGained;
        next.party.shards[unit.id] = 0;
      } else {
        const need = shardsNeededForRank(prevRank);
        let cur = (next.party.shards[unit.id] ?? 0) + 1;
        let finalRank = prevRank;
        if (need > 0 && cur >= need) {
          cur -= need;
          finalRank = Math.min(6, prevRank + 1);
          next.party.ranks[unit.id] = finalRank;
          promoted = true;
        }
        next.party.shards[unit.id] = finalRank >= 6 ? 0 : cur;
        shardsCurrent = next.party.shards[unit.id];
        shardsNeeded = shardsNeededForRank(finalRank);
      }
      let silver = next.inventory.find((i) => i.itemId === 'silver');
      if (silver) silver.quantity += refund;
      else next.inventory.push({ itemId: 'silver', quantity: refund });
    } else {
      next.party.unlocked.push(unit.id);
      next.companionsAffinity[unit.id] = 15;
    }
    g.total++;
    g.sinceEpic = (guarantee === 'epic' || guarantee === 'legendary' || actualTier >= 4) ? 0 : g.sinceEpic + 1;
    g.sinceLegendary = (guarantee === 'legendary' || actualTier === 5) ? 0 : g.sinceLegendary + 1;
    const result = {
      pull: g.total,
      id: unit.id,
      tier: actualTier,
      duplicate,
      promotedTier: next.party.ranks?.[unit.id] ?? actualTier,
      ...(promoted ? { promoted: true } : {}),
      ...(duplicate && !tokensGained ? { shardsCurrent, shardsNeeded } : {}),
      refund,
      ...(tokensGained ? { tokensGained } : {}),
      guarantee,
      time: Math.max(0, Math.floor(now))
    };
    results.push(result);
    g.history.push(result);
    if (g.history.length > GACHA.historyLimit) g.history.shift();
  }
  validateGacha(next.gacha);
  return { session: next, results, price };
}
/** Exchange accumulated max-rank duplicate tokens (100) for an unowned Tier 4-5 gacha companion. */
export function exchangeGachaToken(session, targetId = null) {
  const next = structuredClone(session);
  next.gacha ??= freshGacha();
  next.gacha.tokens ??= 0;
  validateGacha(next.gacha);
  if (next.gacha.tokens < GACHA.exchangeCost)
    throw Error(`Cần ${GACHA.exchangeCost} Điểm Chiêu Hiền để đổi tướng bậc 4–5.`);
  const eligible = COMPANIONS.filter(
    (c) => c.tier >= 4 && storyPoolAllows(next, c.id) && !next.party.unlocked.includes(c.id)
  );
  const promotable = COMPANIONS.filter(
    (c) => c.tier >= 4 && next.party.unlocked.includes(c.id) && (next.party.ranks?.[c.id] ?? c.tier) < 6
  );
  let chosen = null;
  if (targetId) {
    chosen = eligible.find((c) => c.id === targetId) || promotable.find((c) => c.id === targetId);
    if (!chosen) throw Error('Nhân vật này không nằm trong danh sách đổi thưởng.');
  } else {
    chosen = eligible.find((c) => c.tier === 5) || eligible[0] || promotable[0];
  }
  if (!chosen) throw Error('Tất cả tướng bậc 4–5 đã đạt tối đa bậc 6.');
  next.gacha.tokens -= GACHA.exchangeCost;
  const alreadyOwned = next.party.unlocked.includes(chosen.id);
  if (alreadyOwned) {
    next.party.ranks ??= {};
    next.party.ranks[chosen.id] = Math.min(6, (next.party.ranks[chosen.id] ?? chosen.tier) + 1);
  } else {
    next.party.unlocked.push(chosen.id);
    next.companionsAffinity[chosen.id] = 15;
  }
  validateGacha(next.gacha);
  return { session: next, companion: chosen, promoted: alreadyOwned };
}
export const gachaMethods = {
  drawCompanions(count) {
    this._guard();
    const result = rollGacha(this.snapshot(), count, { now: this.now() });
    this._commit(result.session, 'gacha');
    return result;
  },
  exchangeCompanionToken(targetId = null) {
    this._guard();
    const result = exchangeGachaToken(this.snapshot(), targetId);
    this._commit(result.session, 'gacha');
    return result;
  }
};
