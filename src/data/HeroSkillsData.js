import {deepFreeze} from './DataUtils.js';
import {effectDescription} from './CharacterKits7.js';

export const HERO_MMA_SKILL = deepFreeze({
  id: 'hero_mma_combo',
  name: 'Liên Hoàn MMA',
  type: 'physical',
  targetType: 'nearest_enemy',
  dmgMultiplier: 1.15,
  energyCost: 50,
  effects: [
    { type: 'multi_hit', hits: 2 },
    { type: 'stun', duration: 0.45 }
  ],
  description:
    'Thế võ MMA cận chiến: tung liên hoàn 2 đòn đấm móc – lên gối gây 115% ngoại công mỗi đòn lên địch gần nhất và làm choáng 0.45 giây. Tốn 50% Nộ (50 MP).',
  icon: 'assets/images/skills7/untrained_attack.webp'
});

export const HERO_MMA_UNTRAINED_SKILL = deepFreeze({
  ...HERO_MMA_SKILL,
  energyCost: 100,
  effects: HERO_MMA_SKILL.effects.map((e) => ({ ...e })),
  description:
    'Thế võ MMA cận chiến: tung liên hoàn 2 đòn đấm móc – lên gối gây 115% ngoại công mỗi đòn lên địch gần nhất và làm choáng 0.45 giây. Tốn 100% Nộ khi chưa nhập môn (giảm còn 50% Nộ sau khi gia nhập Ngũ Đại Võ Viện).'
});

const specs={
 ThieuLam:{basic:'Kim Thân Quyền',type:'physical',power:1.05,ult:'Thiền Chung Hộ Mệnh',target:'enemy_area',hit:1.75,effects:[{type:'area_damage',width:3,height:3},{type:'stun',duration:.7},{type:'shield',maxHpRatio:.15,duration:4,recipient:'caster'}]},
 VoDang:{basic:'Trúc Lâm Kiếm Khí',type:'magical',power:.95,ult:'Ngự Kiếm Định Tâm',target:'nearest_enemy',hit:1.35,effects:[{type:'row_damage'},{type:'internal_injury',ratio:.25,duration:4},{type:'energy_restore',amount:10,recipient:'caster'}]},
 CaiBang:{basic:'Tản Viên Phá Quyền',type:'physical',power:1.05,ult:'Hỏa Côn Liên Hoàn',target:'nearest_enemy',hit:1.25,effects:[{type:'multi_hit',hits:2},{type:'burn',duration:4}]},
 NgaMi:{basic:'Thất Sơn Thủy Châm',type:'magical',power:.92,ult:'Liên Tâm Hồi Nguyên',target:'lowest_hp_ally',hit:0,effects:[{type:'heal',scalingStat:'magicalAtk',multiplier:1.4},{type:'heal_over_time',scalingStat:'magicalAtk',multiplier:.25,duration:4},{type:'cleanse',statuses:['poison','burn','stun','root','internal_injury']}]},
 DuongMon:{basic:'Vân Đồn Phi Châm',type:'physical',power:1,ult:'Bích Vũ Tỏa Mạch',target:'farthest_enemy',hit:.9,effects:[{type:'piercing_projectiles',count:3},{type:'poison',stacks:2,duration:4},{type:'internal_injury',ratio:.25,duration:3}]}
};

export const HERO_SKILLS=deepFreeze(Object.fromEntries(Object.entries(specs).map(([sect,s])=>[sect,{
  autoAttack:{id:'hero_'+sect+'_basic',name:s.basic,type:s.type,targetType:'nearest_enemy',dmgMultiplier:s.power,energyGain:15,effects:[],description:'Gây '+Math.round(s.power*100)+'% '+(s.type==='physical'?'ngoại công':'nội công')+' lên địch gần nhất; nhận 15 nộ.',icon:'assets/images/skills7/hero_'+sect+'_basic.webp'},
  mmaSkill:HERO_MMA_SKILL,
  ultimate:{id:'hero_'+sect+'_ult',name:s.ult,type:s.type,targetType:s.target,dmgMultiplier:s.hit,energyCost:100,effects:s.effects,description:'Mục tiêu: '+({enemy_area:'cụm địch quanh mục tiêu',nearest_enemy:'địch gần nhất',farthest_enemy:'địch xa nhất',lowest_hp_ally:'đồng đội có tỉ lệ HP thấp nhất'})[s.target]+'. '+(s.hit?'Gây '+Math.round(s.hit*100)+'% '+(s.type==='physical'?'ngoại công':'nội công')+' mỗi lần trúng. ':'')+s.effects.map(effectDescription).join('; ')+'. Tốn 100% Nộ (100 MP).',icon:'assets/images/skills7/hero_'+sect+'_ult.webp'}
}])));
