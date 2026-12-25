import {describeSkill7} from './CharacterKits7.js';
import { deepFreeze } from './DataUtils.js';
import { SECTS } from './SectsData.js';
import { HERO_SKILLS } from './HeroSkillsData.js';

const variants = {
  ThieuLam: [
    { name: 'Kim Cang Trấn Sơn', type: 'physical', targetType: 'enemy_area', dmgMultiplier: 2.6, effects: [{ type: 'area_damage', width: 3, height: 3 }, { type: 'stun', duration: 2 }] },
    { name: 'Bất Hoại Kim Thân', type: 'physical', targetType: 'enemy_area', dmgMultiplier: 2.05, effects: [{ type: 'area_damage', width: 3, height: 3 }, { type: 'stun', duration: .8 }, { type: 'shield', recipient: 'caster', maxHpRatio: .45, duration: 6 }, { type: 'melee_reflect', recipient: 'caster', ratio: .35, duration: 6 }] }
  ],
  VoDang: [
    { name: 'Lưỡng Nghi Kiếm Trận', type: 'magical', targetType: 'enemy_area', dmgMultiplier: 2.65, effects: [{ type: 'area_damage', width: 3, height: 3 }] },
    { name: 'Thái Cực Vô Cực', type: 'magical', targetType: 'self', dmgMultiplier: 0, effects: [{ type: 'shield', maxHpRatio: .45, duration: 7 }] }
  ],
  CaiBang: [
    { name: 'Đả Cẩu Trấn Giang Hồ', type: 'physical', targetType: 'enemy_area', dmgMultiplier: 2.6, effects: [{ type: 'area_damage', width: 3, height: 3 }, { type: 'stun', duration: 1 }] },
    { name: 'Túy Bộ Hộ Thân', type: 'physical', targetType: 'self', dmgMultiplier: 0, effects: [{ type: 'dodge_up', ratio: .4, duration: 6 }, { type: 'shield', maxHpRatio: .4, duration: 6 }] }
  ],
  NgaMi: [
    { name: 'Cửu Âm Liên Châm', type: 'magical', targetType: 'enemy_area', dmgMultiplier: 2.75, effects: [{ type: 'area_damage', width: 3, height: 3 }] },
    { name: 'Liên Hoa Phổ Độ', type: 'magical', targetType: 'all_allies', dmgMultiplier: 0, effects: [{ type: 'heal', scalingStat: 'magicalAtk', multiplier: 1.8 }, { type: 'heal_over_time', scalingStat: 'magicalAtk', multiplier: .6, duration: 5, tickInterval: 1 }] }
  ],
  DuongMon: [
    { name: 'Vạn Tiễn Bách Độc', type: 'physical', targetType: 'enemy_area', dmgMultiplier: 2.25, effects: [{ type: 'area_damage', width: 3, height: 3 }, { type: 'poison', stacks: 2, duration: 5, tickInterval: 1 }] },
    { name: 'Ảnh Bộ Tàng Phong', type: 'physical', targetType: 'self', dmgMultiplier: 0, effects: [{ type: 'dodge_up', ratio: .5, duration: 6 }, { type: 'shield', maxHpRatio: .25, duration: 6 }] }
  ]
};
const descriptions = {
  ThieuLam: ['Đánh vùng 3×3 với 260% ngoại công, gây choáng 2 giây.', 'Chấn sóng vùng 3×3 với 205% ngoại công, choáng 0.8 giây, tạo khiên 45% HP tối đa và phản 35% sát thương cận chiến trong 6 giây.'],
  VoDang: ['Kiếm trận vùng 3×3, gây 265% nội công.', 'Tạo khiên bằng 45% HP tối đa trong 7 giây.'],
  CaiBang: ['Đánh vùng 3×3 với 260% ngoại công, gây choáng 1 giây.', 'Tăng 40% né tránh và tạo khiên 40% HP tối đa trong 6 giây.'],
  NgaMi: ['Liên châm vùng 3×3 gây 275% nội công.', 'Hồi ngay 180% nội công cho toàn đội, rồi hồi 60% nội công mỗi giây trong 5 giây.'],
  DuongMon: ['Đánh vùng 3×3 với 225% ngoại công, gây thêm 2 tầng độc trong 5 giây.', 'Tăng 50% né tránh và tạo khiên 25% HP tối đa trong 6 giây.']
};
export const SKILL_TREES = deepFreeze(Object.fromEntries(Object.keys(SECTS).map(sect => {
  const attack = ['VoDang', 'NgaMi'].includes(sect) ? 'magicalAtk' : 'physicalAtk';
  const nodes = [];
  for (const [index, branch] of ['attack', 'guard'].entries()) {
    const names = branch === 'attack' ? ['Công pháp nhập môn', (['VoDang', 'NgaMi'].includes(sect) ? 'Chân khí tinh thông' : 'Kình lực tinh thông'), 'Hội tâm bí quyết', variants[sect][index].name] : ['Dưỡng sinh nhập môn', 'Hộ thể tinh thông', 'Thân pháp bí quyết', variants[sect][index].name];
    const bonuses = branch === 'attack' ? [{ [attack]: 15 }, { [attack]: 25 }, { critRate: .08 }, { [attack]: 30 }] : [{ maxHp: 100 }, { physicalDef: 12, magicalDef: 12 }, { maxHp: 200, dodgeRate: .05 }, { maxHp: 250 }];
    for (let tier = 1; tier <= 4; tier++) {
      nodes.push({ id: `${sect}_t${tier}_${branch}`, sect, tier, branch, name: names[tier - 1],
        minLevel: [1, 3, 5, 8][tier - 1], cost: [1, 1, 2, 3][tier - 1],
        prerequisites: tier === 1 ? [] : [`${sect}_t${tier - 1}_${branch}`], stats: bonuses[tier - 1],
        description: tier === 4 ? `${descriptions[sect][index]} Có thể học nhánh khác; tuyệt kỹ học sau cùng được sử dụng.` : (branch === 'attack' ? 'Tăng khả năng tấn công theo nhánh môn phái.' : 'Tăng sức bền và khả năng phòng thủ.'),
        exclusiveGroup: null,
        ...(tier === 4 ? { ultimate: { ...structuredClone(HERO_SKILLS[sect].ultimate), ...variants[sect][index], description: descriptions[sect][index], id: `hero_${sect}_t4_${branch}` } } : {}) });
    }
  }
  const balancedNames=['Hợp khí nhập môn','Công thủ tương hỗ','Bền nhịp giao tranh','Trung Hòa Hộ Trận'];
  const balancedStats=[{[attack]:8,maxHp:60},{[attack]:12,physicalDef:8,magicalDef:8},{maxHp:100,attackSpeed:.04},{[attack]:18,maxHp:140}];
  for(let tier=1;tier<=4;tier++)nodes.push({id:`${sect}_t${tier}_balanced`,sect,tier,branch:'balanced',name:balancedNames[tier-1],minLevel:[1,3,5,8][tier-1],cost:[1,1,2,3][tier-1],prerequisites:tier===1?[]:[`${sect}_t${tier-1}_balanced`],stats:balancedStats[tier-1],description:tier===4?'Đánh vùng với 160% công kích chủ đạo, tạo khiên 20% HP cho bản thân trong 5 giây. Có thể học nhánh khác; tuyệt kỹ học sau cùng được sử dụng.':'Kết hợp công kích và chống chịu, phù hợp đội hình thiếu người giữ nhịp.',exclusiveGroup:null,...(tier===4?{ultimate:{...structuredClone(HERO_SKILLS[sect].ultimate),id:`hero_${sect}_t4_balanced`,name:'Trung Hòa Hộ Trận',type:['VoDang','NgaMi'].includes(sect)?'magical':'physical',targetType:'enemy_area',dmgMultiplier:1.6,effects:[{type:'area_damage',width:3,height:3},{type:'shield',recipient:'caster',maxHpRatio:.2,duration:5}]}}:{})});
  for(const branch of ['attack','balanced','guard'])for(let tier=5;tier<=8;tier++){
   const rank=tier-4,stats=branch==='attack'?{[attack]:18+rank*7,critRate:.01}:branch==='guard'?{maxHp:100+rank*60,physicalDef:5+rank*3,magicalDef:5+rank*3}:{[attack]:10+rank*4,maxHp:70+rank*30,attackSpeed:.015};
   nodes.push({id:`${sect}_t${tier}_${branch}`,sect,tier,branch,name:({attack:['Kình khí liên hoàn','Phá giáp tâm pháp','Hội tâm quyết','Cực ý sát lực'],balanced:['Tụ khí hồi nguyên','Công thủ hợp nhất','Lưu chuyển chân khí','Cực ý trung hòa'],guard:['Thiết bích căn cơ','Giữ mạch hộ thân','Kiên tâm bất thoái','Cực ý thủ trận']})[branch][rank-1],minLevel:[10,12,15,18][rank-1],cost:[1,1,2,2][rank-1],prerequisites:[`${sect}_t${tier-1}_${branch}`],stats,description:'Chuyên sâu cùng hướng đã chọn; cần tuyệt kỹ tầng 4 của nhánh này. '+(tier===8?'Hoàn thiện sở trường bằng chỉ số thường trực.':'Tăng sức mạnh thường trực, không tự đổi tuyệt kỹ.'),exclusiveGroup:null});
  }
  nodes.forEach(n=>{n.icon='assets/images/skills7/'+(n.ultimate?.id??n.id)+'.webp';if(n.ultimate){n.ultimate.description=describeSkill7(n.ultimate);}if(n.ultimate)n.ultimate.icon='assets/images/skills7/'+n.ultimate.id+'.webp';});
  return [sect, nodes.sort((a, b) => a.tier - b.tier || a.branch.localeCompare(b.branch))];
})));
export const SKILLS_BY_ID = deepFreeze(Object.fromEntries(Object.values(SKILL_TREES).flat().map(node => [node.id, node])));
