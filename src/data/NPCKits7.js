import {deepFreeze} from './DataUtils.js';
const make=(type,power,target,effects)=>({type,targetType:target,dmgMultiplier:power,effects});
const kit=(type,basic,power,target,effects)=>({autoAttack:{...make(type,basic,'nearest_enemy',[]),energyGain:15},ultimate:{...make(type,power,target,effects),energyCost:100}});
export const NPC_KITS7=deepFreeze({
 quan_chu:kit('physical',1,1.6,'enemy_area',[{type:'area_damage',width:3,height:3},{type:'stun',duration:.5},{type:'shield',recipient:'caster',maxHpRatio:.12,duration:4}]),
 doi_truong:kit('physical',1.05,1.8,'front_enemy',[{type:'row_damage'},{type:'physical_defense_down',ratio:.15,duration:4}]),
 doc_le:kit('physical',1.1,2.0,'enemy_area',[{type:'area_damage',width:3,height:3},{type:'burn',duration:4},{type:'taunt',duration:1}]),
 kha_van:kit('physical',1,1.35,'lowest_hp_enemy',[{type:'blink'},{type:'multi_hit',hits:2},{type:'haste',recipient:'caster',ratio:.2,duration:4}]),
 do_mau:kit('magical',1,1.5,'front_enemy',[{type:'root',duration:1.4},{type:'slow',ratio:.25,duration:4},{type:'shield',recipient:'caster',maxHpRatio:.15,duration:4}]),
 trinh_nghiem:kit('magical',1,1.65,'enemy_area',[{type:'area_damage',width:3,height:3},{type:'internal_injury',ratio:.3,duration:4},{type:'silence',duration:1.6},{type:'poison',stacks:1,duration:3}]),
 cao_le:kit('physical',1.15,1.95,'front_enemy',[{type:'row_damage'},{type:'physical_defense_down',ratio:.3,duration:5},{type:'shield',recipient:'caster',maxHpRatio:.16,duration:5}]),
 tay_sai:kit('physical',1,1.1,'nearest_enemy',[{type:'multi_hit',hits:2},{type:'knockback'}]),
 huyen_co_tu:kit('magical',1.05,1.75,'enemy_area',[{type:'area_damage',width:3,height:3},{type:'freeze',duration:1.0},{type:'magical_defense_down',ratio:.25,duration:4},{type:'shield',recipient:'caster',maxHpRatio:.14,duration:4}]),
 nguyet_linh:kit('magical',1,1.6,'lowest_hp_ally',[{type:'heal',scalingStat:'magicalAtk',multiplier:1.6},{type:'haste',ratio:.25,duration:4},{type:'energy_restore',amount:20}]),
 huyet_sat:kit('magical',1.12,1.75,'enemy_area',[{type:'area_damage',width:3,height:3},{type:'bleed',duration:4},{type:'internal_injury',ratio:.28,duration:4},{type:'silence',duration:1.8}]),
 thiet_dien_quy:kit('physical',1.12,1.85,'front_enemy',[{type:'row_damage'},{type:'stun',duration:.8},{type:'attack_down',ratio:.25,duration:4},{type:'taunt',duration:1.5}])
});
