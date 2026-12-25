import { deepFreeze } from './DataUtils.js';
export const RARITIES = deepFreeze([
  {
    tier: 1,
    name: 'Mộc',
    color: 'Xám',
    rate: 46,
    refund: 4,
    frame: 'Gỗ mộc và vải cũ'
  },
  {
    tier: 2,
    name: 'Đồng',
    color: 'Xanh lá',
    rate: 28,
    refund: 6,
    frame: 'Đồng thau'
  },
  {
    tier: 3,
    name: 'Ngân',
    color: 'Xanh lam',
    rate: 16,
    refund: 8,
    frame: 'Bạc chạm góc'
  },
  {
    tier: 4,
    name: 'Tử ngọc',
    color: 'Tím',
    rate: 8,
    refund: 10,
    frame: 'Mạ vàng khảm ngọc tím'
  },
  {
    tier: 5,
    name: 'Long phượng',
    color: 'Vàng kim',
    rate: 2,
    refund: 12,
    frame: 'Rồng phượng mạ vàng'
  }
]);
export const GACHA = deepFreeze({
  singleCost: 35,
  fiveCost: 150,
  tenCost: 150,
  epicPity: 10,
  legendaryPity: 80,
  historyLimit: 50,
  maxRankBonusTokens: 10,
  exchangeCost: 100
});
export const rarityLabel = (tier) =>
  `Bậc ${tier} · ${(tier===6?'Thần Thánh':RARITIES[tier - 1]?.name) ?? ''}`;
export const PROMOTION_SHARD_COSTS = deepFreeze({ 1: 2, 2: 3, 3: 5, 4: 8, 5: 12 });
export const shardsNeededForRank = (rank) => PROMOTION_SHARD_COSTS[rank] ?? 0;
