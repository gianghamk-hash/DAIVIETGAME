import {deepFreeze} from './DataUtils.js';
export const GEAR_RARITIES=[{id:'common',name:'Thường',rate:55,color:'#aeb9b5',rank:1},{id:'rare',name:'Hiếm',rate:29,color:'#65b6ee',rank:2},{id:'excellent',name:'Xuất sắc',rate:13,color:'#bd8beb',rank:3},{id:'exceptional',name:'Trác việt',rate:3,color:'#e7bd62',rank:4}];
export const GEAR_DRAW={singleCost:90,tenCost:400,excellentPity:10,exceptionalPity:50};
export const GEAR_FAMILIES7=[
 {id:'phong_hanh',name:'Vân Hành',weapon:{physicalAtk:18,magicalAtk:14},armor:{maxHp:85,physicalDef:6},accessory:{attackSpeed:.025,physicalAtk:6},helmet:{maxHp:60,critRate:.01},two:{physicalAtk:12,magicalAtk:10},three:{critRate:.03,attackSpeed:.04},four:{physicalAtk:22,magicalAtk:16,maxHp:160,attackSpeed:.04},description:'Công kích và nhịp đánh linh hoạt.'},
 {id:'thiet_ve',name:'Thiết Vệ',weapon:{physicalAtk:14,physicalDef:5},armor:{maxHp:125,physicalDef:8},accessory:{maxHp:70,magicalDef:7},helmet:{maxHp:100,magicalDef:6},two:{maxHp:150,physicalDef:10},three:{blockRate:.035,magicalDef:15},four:{maxHp:320,physicalDef:20,magicalDef:20,blockRate:.03},description:'Giữ tuyến, chống chịu và đỡ đòn.'},
 {id:'thanh_tam',name:'Thanh Tâm',weapon:{magicalAtk:20,physicalAtk:6},armor:{maxHp:95,magicalDef:8},accessory:{magicalAtk:8,magicalDef:6},helmet:{maxHp:70,magicalAtk:5},two:{magicalAtk:14,magicalDef:8},three:{maxHp:120,attackSpeed:.04},four:{magicalAtk:30,maxHp:220,magicalDef:15},description:'Nội công, hồi phục và giữ mạch.'},
 {id:'thien_loi',name:'Thiên Lôi',weapon:{magicalAtk:24,physicalAtk:3},armor:{maxHp:75,magicalDef:6},accessory:{magicalAtk:10,critRate:.015},helmet:{magicalAtk:8,critRate:.01},two:{magicalAtk:18,critRate:.02},three:{critDmg:.12,magicalDef:10},four:{magicalAtk:35,maxHp:180,critRate:.035},description:'Nội công bộc phát và bạo kích.'},
 {id:'tam_anh',name:'Tầm Ảnh',weapon:{physicalAtk:22,magicalAtk:5},armor:{maxHp:70,physicalDef:5},accessory:{attackSpeed:.035,critRate:.01},helmet:{physicalAtk:6,dodgeRate:.01},two:{physicalAtk:16,attackSpeed:.02},three:{dodgeRate:.03,critRate:.02},four:{physicalAtk:28,maxHp:180,attackSpeed:.05},description:'Ngoại công tầm xa, tốc đánh và né.'}
];
export const NEW_GEAR=GEAR_FAMILIES7.flatMap(f=>GEAR_RARITIES.flatMap(r=>['weapon','armor','accessory','helmet'].map(slot=>({id:'gear_'+f.id+'_'+r.id+'_'+slot,name:({weapon:'Binh khí',armor:'Áo giáp',accessory:'Ngọc bội',helmet:'Mũ'})[slot]+' '+f.name+' · '+r.name,slot,rarity:r.id,tier:r.rank,sect:null,setId:f.id,stats:Object.fromEntries(Object.entries(f[slot]).map(([key,n])=>[key,n<1?Number((n*[0,1,1.45,2,2.7][r.rank]).toFixed(4)):Math.round(n*[0,1,1.45,2,2.7][r.rank])])),description:'Bộ '+f.name+': mốc 2, 3 và đủ 4 món cộng dồn, phối được khác phẩm chất. '+f.description}))));
/** Buff set milestones without altering the stats of the individual items.
 *  2 pieces: +50%, 3 pieces: +75%, 4 pieces: +100%.
 *  Percentage stats keep precision; fixed stats remain readable integers. */
export const SET_BONUS_MULTIPLIERS=deepFreeze({2:1.5,3:1.75,4:2});
export function boostedSetStats(stats,pieces){
 const factor=SET_BONUS_MULTIPLIERS[pieces]??1;
 return Object.fromEntries(Object.entries(stats).map(([key,value])=>
  [key,value<1?Number((value*factor).toFixed(5)):Math.round(value*factor)]));
}
export const NEW_GEAR_SETS=GEAR_FAMILIES7.flatMap(f=>[2,3,4].map(n=>({id:f.id+'_'+n,setId:f.id,name:f.name+' · '+n+' món',requiredPieces:n,stats:boostedSetStats(n===2?f.two:n===3?f.three:f.four,n)})));
export const gearRarity=item=>GEAR_RARITIES.find(r=>r.id===item.rarity)??GEAR_RARITIES[0];
export const LEGACY_HELMETS7=['ThieuLam','VoDang','CaiBang','NgaMi','DuongMon'].map((sect,i)=>({id:sect.toLowerCase()+'_helmet',name:['Thiền Quan','Trúc Lâm Đạo Quan','Tản Viên Hộ Ngạch','Thất Sơn Liên Quan','Vân Đồn Ảnh Mão'][i],slot:'helmet',rarity:'rare',tier:2,sect,setId:sect.toLowerCase()+'_set',stats:{maxHp:65,physicalDef:5,magicalDef:5},description:'Mảnh thứ tư của bộ môn phái, kích hoạt thêm thưởng đủ bốn món.'}));
export const LEGACY_FULL_SETS7=LEGACY_HELMETS7.map(h=>({id:h.setId+'_4',setId:h.setId,name:h.sect+' · 4 món',requiredPieces:4,stats:boostedSetStats({maxHp:180,physicalAtk:12,magicalAtk:12},4)}));
export const STORY_GEAR={D02H12:'starter_helmet',D03H10:'gear_thiet_ve_common_armor',D04H20:'gear_phong_hanh_rare_weapon',D08H20:'gear_thanh_tam_rare_accessory',D11H18:'gear_thanh_tam_excellent_weapon',D15H20:'gear_thiet_ve_excellent_armor',D16H08:'gear_thien_loi_excellent_helmet',D18H20:'gear_tam_anh_exceptional_helmet',D19H20:'gear_thanh_tam_exceptional_accessory',D21H20:'gear_thiet_ve_exceptional_armor',D22H20:'gear_thien_loi_exceptional_weapon',D24H20:'gear_phong_hanh_exceptional_weapon'};
for(const v of [GEAR_RARITIES,GEAR_DRAW,GEAR_FAMILIES7,NEW_GEAR,NEW_GEAR_SETS,LEGACY_HELMETS7,LEGACY_FULL_SETS7,STORY_GEAR])deepFreeze(v);

export const GEAR_SET_PASSIVES_4 = deepFreeze({
  phong_hanh_4: {
    id: 'phong_hanh_4',
    name: 'Khinh Phong Liên Kích',
    description: 'Mỗi đòn đánh thường thứ 3 nhận Tăng Tốc (+15% tốc đánh trong 3 giây).'
  },
  thiet_ve_4: {
    id: 'thiet_ve_4',
    name: 'Bất Động Sơn Hải',
    description: 'Vào trận nhận khiên 12% HP (6s); khi máu dưới 40% tự kích hoạt thêm khiên 10% HP (1 lần/trận).'
  },
  thanh_tam_4: {
    id: 'thanh_tam_4',
    name: 'Thanh Tịnh Quy Nguyên',
    description: 'Khi tung Tuyệt Kỹ tự hồi 10% HP tối đa và giải trừ hiệu ứng bất lợi.'
  },
  thien_loi_4: {
    id: 'thien_loi_4',
    name: 'Thiên Lôi Phá Giới',
    description: 'Tuyệt Kỹ có 35% xác suất gây Giảm Kháng Phép 20% lên mục tiêu trong 3 giây.'
  },
  tam_anh_4: {
    id: 'tam_anh_4',
    name: 'Đoạt Hồn Liên Kích',
    description: 'Đòn đánh bạo kích gây thêm trạng thái Chảy Máu trong 3 giây.'
  }
});

export const GEAR_ENHANCE_CONFIG = deepFreeze({
  maxLevel: 10,
  bonusPerLevel: 0.08,
  costs: [
    { silver: 40, ore: 1 },
    { silver: 80, ore: 2 },
    { silver: 140, ore: 3 },
    { silver: 220, ore: 5 },
    { silver: 340, ore: 8 },
    { silver: 480, ore: 11 },
    { silver: 650, ore: 15 },
    { silver: 860, ore: 20 },
    { silver: 1120, ore: 26 },
    { silver: 1450, ore: 34 }
  ]
});

export const GEAR_REFORGE_CONFIG = deepFreeze({
  allowedRarities: ['excellent', 'exceptional'],
  cost: { silver: 260, ore: 6 }
});

export const GEAR_REFORGE_AFFIXES = deepFreeze([
  { id: 'rf_patk', label: 'Phá Quân (+Ngoại công)', stats: { physicalAtk: 26 } },
  { id: 'rf_matk', label: 'Ngưng Thần (+Nội công)', stats: { magicalAtk: 26 } },
  { id: 'rf_hp', label: 'Cố Bản (+Sinh lực)', stats: { maxHp: 240 } },
  { id: 'rf_def', label: 'Thiết Bích (+Ngoại/Nội phòng)', stats: { physicalDef: 16, magicalDef: 16 } },
  { id: 'rf_crit', label: 'Điểm Huyệt (+Bạo kích)', stats: { critRate: 0.05 } },
  { id: 'rf_cdmg', label: 'Tuyệt Sát (+ST Bạo kích)', stats: { critDmg: 0.14 } },
  { id: 'rf_spd', label: 'Khinh Công (+Tốc đánh)', stats: { attackSpeed: 0.06 } },
  { id: 'rf_dodge', label: 'Lăng Ba (+Né tránh)', stats: { dodgeRate: 0.045 } }
]);

export function rollGearReforge(seed = Date.now(), prevId = null) {
  const pool = GEAR_REFORGE_AFFIXES.filter((a) => a.id !== prevId);
  const idx = Math.abs(Math.imul(Number(seed) || 1, 2654435761)) % pool.length;
  return pool[idx];
}

export const GEAR_SYNTHESIS_NEXT = deepFreeze({
  common: 'rare',
  rare: 'excellent',
  excellent: 'exceptional'
});

export const GEAR_SYNTHESIS_COUNT = 3;

export function enhancedGearStats(stats, level = 0) {
  const lv = Math.max(0, Math.min(GEAR_ENHANCE_CONFIG.maxLevel, Number(level) || 0));
  if (!lv || !stats) return stats;
  const factor = 1 + lv * GEAR_ENHANCE_CONFIG.bonusPerLevel;
  return Object.fromEntries(
    Object.entries(stats).map(([key, value]) => [
      key,
      value < 1 ? Number((value * factor).toFixed(4)) : Math.round(value * factor)
    ])
  );
}

export function gearPowerScore(item) {
  if (!item?.stats) return 0;
  const w = {
    physicalAtk: 4,
    magicalAtk: 4,
    maxHp: 0.45,
    physicalDef: 3,
    magicalDef: 3,
    critRate: 350,
    critDmg: 120,
    dodgeRate: 300,
    blockRate: 280,
    attackSpeed: 400
  };
  let score = (item.tier ?? 1) * 35;
  for (const [k, v] of Object.entries(item.stats)) score += v * (w[k] ?? 1);
  return Math.round(score);
}
