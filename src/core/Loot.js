import { MAX_STORY_CHAPTER } from '../data/DaiVietStoryData.js';
import {GEAR_RARITIES,GEAR_DRAW,NEW_GEAR,STORY_GEAR,GEAR_ENHANCE_CONFIG,GEAR_REFORGE_CONFIG,GEAR_SYNTHESIS_NEXT,GEAR_SYNTHESIS_COUNT,gearPowerScore,rollGearReforge} from '../data/GearCatalog.js';
import {EQUIPMENT,EQUIPMENT_BY_ID as _EQ_MAP} from '../data/EquipmentData.js';
import {equipItem,GEAR_SLOTS} from '../entities/HeroBuild.js';
import {sectReady} from '../data/HeroIdentity.js';
import {EQUIPMENT_BY_ID} from '../data/EquipmentData.js';
import {pay,give,count as itemCount,log} from './WorldProgress.js';
import {useEntry} from './DungeonEntries.js';
import {seededRandom} from '../combat/CombatMath.js';
import {SIGNATURE_WEAPONS,RELIC_GACHA_CONFIG,signatureWeaponFor,SIGNATURE_MAX_LEVEL,SIGNATURE_COSTS,SIGNATURE_FREE_AFFINITY} from '../data/SignatureWeaponsData.js';
import {getCompanionStory} from '../data/CompanionStoriesData.js';
const fail=t=>{throw Error(t);},integer=n=>Number.isSafeInteger(n)&&n>=0;
export const freshLoot=()=>({version:1,total:0,sinceExcellent:0,sinceExceptional:0,history:[],bossWins:{}});
export function validateLoot(l){
 if(!l||l.version!==1||![l.total,l.sinceExcellent,l.sinceExceptional].every(integer)||l.sinceExcellent>=10||l.sinceExceptional>=50||l.sinceExcellent>l.sinceExceptional||l.sinceExceptional>l.total||!Array.isArray(l.history)||l.history.length!==Math.min(l.total,40)||!l.bossWins||Object.getPrototypeOf(l.bossWins)!==Object.prototype)fail('Tiến trình trang bị không hợp lệ.');
 for(const[k,n]of Object.entries(l.bossWins))if(!/^([1-9]|1[0-9]|2[0-4])$/.test(k)||!integer(n)||n<1)fail('Lượt boss không hợp lệ.');
 l.history.forEach((r,i)=>{if(r?.duplicate!==undefined&&(typeof r.duplicate!=='boolean'||!integer(r.refund)||r.refund>720||!r.duplicate&&r.refund!==0))fail('Hoàn bạc trang bị không hợp lệ.');const item=NEW_GEAR.find(e=>e.id===r?.id);if(!r||r.pull!==l.total-l.history.length+i+1||!item||!integer(r.time)||!['none','excellent','exceptional'].includes(r.guarantee)||r.guarantee==='excellent'&&item.tier<3||r.guarantee==='exceptional'&&item.tier!==4)fail('Lịch sử vòng quay trang bị không hợp lệ.');});
}
const secureRandom=()=>{if(!globalThis.crypto?.getRandomValues)fail('Thiết bị chưa hỗ trợ quay an toàn.');return globalThis.crypto.getRandomValues(new Uint32Array(1))[0]/4294967296;};
export function drawEquipment(session,count,{random=secureRandom,now=Date.now()}={}){
 if(![1,5].includes(count)||!sectReady(session))fail('Nhập môn trước khi quay trang bị; chọn 1 hoặc 5 lượt.');
 if(session.storyProgress.pendingEncounter)fail('Kết thúc trận đang chờ trước khi quay trang bị.');
 const s=structuredClone(session);s.loot??=freshLoot();validateLoot(s.loot);const price=count===5?GEAR_DRAW.tenCost:GEAR_DRAW.singleCost;pay(s,'silver',price);
 let refund=0,duplicates=0;
 const roll=()=>{const n=random();if(!Number.isFinite(n)||n<0||n>=1)fail('Kết quả quay không hợp lệ.');return n;},results=[];
 for(let i=0;i<count;i++){
  const l=s.loot;let n=roll()*100,rank=4;
  for(const r of GEAR_RARITIES){n-=r.rate;if(n<0){rank=r.rank;break;}}
  const guarantee=l.sinceExceptional===49?'exceptional':l.sinceExcellent===9?'excellent':'none';
  if(guarantee==='exceptional')rank=4;else if(guarantee==='excellent')rank=Math.max(3,rank);
  const pool=NEW_GEAR.filter(e=>e.tier===rank),item=pool[Math.floor(roll()*pool.length)],duplicate=itemCount(s,item.id)>0;
  const nextRefund=duplicate?Math.round(price*.8*(++duplicates)/count):refund,rowRefund=nextRefund-refund;refund=nextRefund;
  if(rowRefund)give(s,'silver',rowRefund);give(s,item.id,1);l.total++;l.sinceExcellent=rank>=3?0:l.sinceExcellent+1;l.sinceExceptional=rank===4?0:l.sinceExceptional+1;
  const row={pull:l.total,id:item.id,time:Math.max(0,Math.floor(now)),guarantee,duplicate,refund:rowRefund};l.history.push(row);if(l.history.length>40)l.history.shift();results.push(row);
 }
 validateLoot(s.loot);return{session:s,results,price,refund};
}
export function drawSignatureRelic(session,count,{random=secureRandom,now=Date.now()}={}){
 if(![1,5].includes(count)||!sectReady(session))fail('Nhập môn trước khi quay Cổ Vật Bát Quái; chọn 1 hoặc 5 lượt.');
 if(session.storyProgress.pendingEncounter)fail('Kết thúc trận đang chờ trước khi quay Cổ Vật.');
 const s=structuredClone(session);s.loot??=freshLoot();validateLoot(s.loot);
 s.loot.signatureWeapons??={};
 s.loot.relicGacha??={total:0,sinceNew:0,history:[]};
 const price=count===5?RELIC_GACHA_CONFIG.fiveCost:RELIC_GACHA_CONFIG.singleCost;
 pay(s,'silver',price);
 const roll=()=>{const n=random();if(!Number.isFinite(n)||n<0||n>=1)fail('Kết quả quay cổ vật không hợp lệ.');return n;};
 const allRelics=SIGNATURE_WEAPONS.filter(w=>w.kind==='companion');
 const ownedCompIds=new Set(s.party?.unlocked??[]);
 let refundSilver=0,refundOre=0;
 const results=[];
 const unitPrice=Math.round(price/count);
 for(let i=0;i<count;i++){
  const rg=s.loot.relicGacha;
  const unowned=allRelics.filter(w=>(s.loot.signatureWeapons[w.ownerId]??0)===0);
  const ownedUnmaxed=allRelics.filter(w=>ownedCompIds.has(w.ownerId)&&(s.loot.signatureWeapons[w.ownerId]??0)<SIGNATURE_MAX_LEVEL);
  const forceNew=rg.sinceNew>=(RELIC_GACHA_CONFIG.pityNew-1)&&unowned.length>0;
  let pool;
  if(forceNew){
   const ownedUnowned=unowned.filter(w=>ownedCompIds.has(w.ownerId));
   pool=ownedUnowned.length>0&&roll()<RELIC_GACHA_CONFIG.ownedWeight?ownedUnowned:unowned;
  }else if(ownedUnmaxed.length>0&&roll()<RELIC_GACHA_CONFIG.ownedWeight){
   pool=ownedUnmaxed;
  }else{
   pool=allRelics;
  }
  const picked=pool[Math.floor(roll()*pool.length)];
  const cur=Math.max(0,Math.min(SIGNATURE_MAX_LEVEL,Math.floor(Number(s.loot.signatureWeapons[picked.ownerId])||0)));
  let status='unlocked',newLevel=cur,rowSilver=0,rowOre=0;
  if(cur===0){
   newLevel=1;
   s.loot.signatureWeapons[picked.ownerId]=1;
   status='unlocked';
   rg.sinceNew=0;
  }else if(cur<SIGNATURE_MAX_LEVEL){
   newLevel=cur+1;
   s.loot.signatureWeapons[picked.ownerId]=newLevel;
   status='upgraded';
   rg.sinceNew++;
  }else{
   status='max_refund';
   rowSilver=Math.round(unitPrice*RELIC_GACHA_CONFIG.maxRefundRatio);
   rowOre=RELIC_GACHA_CONFIG.maxRefundOre;
   give(s,'silver',rowSilver);
   give(s,'ore',rowOre);
   refundSilver+=rowSilver;
   refundOre+=rowOre;
   rg.sinceNew++;
  }
  rg.total++;
  const row={pull:rg.total,ownerId:picked.ownerId,weaponId:picked.id,name:picked.name,status,level:newLevel,guarantee:forceNew?'new':'none',refundSilver:rowSilver,refundOre:rowOre,time:Math.max(0,Math.floor(now))};
  rg.history.push(row);
  if(rg.history.length>40)rg.history.shift();
  results.push(row);
 }
 log(s,`Vòng Quay Cổ Vật (${count} lượt): nhận ${results.map(r=>`${r.name} (${r.level}★)`).join(', ')}.`,Math.max(0,Math.floor(now)));
 return{session:s,results,price,refundSilver,refundOre};
}
export const chapterBossAvailable=(s,c)=>s.storyProgress.storyRevision===4&&sectReady(s)&&Number.isInteger(c)&&c>=1&&c<=MAX_STORY_CHAPTER&&s.storyProgress.completedQuests.includes(`D${String(c).padStart(2,'0')}H20`);
export function chapterBossRewards(s,c){const factor=Math.max(.1,1-Math.max(0,s.hero.level-Math.min(MAX_STORY_CHAPTER,c+1)-2)*.1);return{xp:Math.max(1,Math.round((20+c*8)*factor)),silver:Math.max(1,Math.round((12+c*3)*factor))};}
export function bossLoot(s,chapter,seed,{story=false}={}){
 chapter=Math.max(1,Math.min(MAX_STORY_CHAPTER,Math.floor(Number(chapter)||1)));
 s.loot??=freshLoot();const random=seededRandom((seed^0x78a91b3)>>>0),first=!s.loot.bossWins[chapter];s.loot.bossWins[chapter]=(s.loot.bossWins[chapter]??0)+1;
 const drops=[];
 if(first||story||random()<.45){const floor=chapter>=15?2:1,ceiling=chapter<=4?2:chapter<=10?3:4,rank=first?Math.min(4,Math.max(2,Math.ceil(chapter/6))):Math.min(ceiling,random()<.03?4:random()<.20?3:random()<.55?2:floor),pool=NEW_GEAR.filter(e=>e.tier===rank),weights=pool.map(e=>e.slot==='helmet'?1.5:1),total=weights.reduce((a,b)=>a+b,0);let ticket=random()*total;const item=pool.find((e,i)=>(ticket-=weights[i])<0)??pool.at(-1);give(s,item.id,1);drops.push(item.id);}
 return drops;
}
export function storyEquipment(s,q,seed){
 const drops=[];if(q.canon!=='dai-viet')return drops;
 if(STORY_GEAR[q.id]){give(s,STORY_GEAR[q.id],1);drops.push(STORY_GEAR[q.id]);}
 if(q.boss&&q.encounter)drops.push(...bossLoot(s,q.chapter,seed,{story:true}));
 return drops;
}
export const gearSalePrice=item=>({common:12,rare:28,excellent:60,exceptional:120})[item?.rarity]??12;
export const equippedGearCount=(s,id)=>{
  let used = Object.values(s.hero?.equippedGear ?? {}).includes(id) ? 1 : 0;
  for (const gid of Object.values(s.loot?.companionGear ?? {})) if (gid === id) used++;
  return used;
};
export const spareEquipment=(s,id)=>Math.max(0,itemCount(s,id)-equippedGearCount(s,id));
export function effectiveSignatureLevel(s, ownerId) {
  if (!s || !ownerId) return 0;
  const weapon = signatureWeaponFor(ownerId);
  if (!weapon) return 0;
  const saved = Math.max(0, Math.min(SIGNATURE_MAX_LEVEL, Math.floor(Number(s.loot?.signatureWeapons?.[ownerId]) || 0)));
  if (weapon.kind === 'hero_sect') {
    const enrolled = Boolean(s.hero?.sect === ownerId && sectReady(s));
    return Math.max(saved, enrolled ? 1 : 0);
  }
  const unlocked = Boolean(s.party?.unlocked?.includes(ownerId));
  if (!unlocked) return 0;
  return saved;
}
export const lootMethods={
 claimCompanionStory(companionId,chapterIndex){
  this._guard();
  const story=getCompanionStory(companionId);
  if(!story)fail('Không tìm thấy tiểu truyện đồng hành.');
  const ch=story.chapters[chapterIndex];
  if(!ch)fail('Hồi truyện không hợp lệ.');
  let reward=null;
  this._mutate(s=>{
   if(!s.party?.unlocked?.includes(companionId))fail('Cần chiêu mộ đồng hành trước khi nhận thưởng tiểu truyện.');
   const aff=s.companionsAffinity?.[companionId]??0;
   if(aff<ch.affinityRequired)fail(`Cần đạt ${ch.affinityRequired} Duyên phận để mở khóa hồi này.`);
   s.loot??=freshLoot();s.loot.claimedStories??={};s.loot.claimedStories[companionId]??=[];
   if(s.loot.claimedStories[companionId].includes(chapterIndex))fail('Bạn đã nhận thưởng hồi truyện này rồi.');
   s.loot.claimedStories[companionId].push(chapterIndex);
   reward=ch.reward;
   if(reward.silver)give(s,'silver',reward.silver);
   if(reward.ore)give(s,'ore',reward.ore);
   log(s,`Đọc ${story.name} · ${ch.title}: +${reward.silver} bạc${reward.ore?`, +${reward.ore} khoáng thạch`:''}.`,this.now());
  },'story-claim');
  return{companionId,chapterIndex,reward};
 },
 forgeSignatureWeapon(ownerId){
  this._guard();
  const weapon=signatureWeaponFor(ownerId);
  if(!weapon)fail('Bản Mệnh Thần Binh không tồn tại.');
  let nextLevel=0,cost=null;
  this._mutate(s=>{
   if(s.storyProgress.pendingEncounter||s.adventure.dungeon)fail('Kết thúc trận hoặc bí cảnh trước khi rèn Bản Mệnh.');
   if(weapon.kind==='hero_sect'){
    if(!sectReady(s)||s.hero?.sect!==ownerId)fail('Cần nhập môn phái tương ứng để rèn Bản Mệnh môn phái.');
   }else if(!s.party?.unlocked?.includes(ownerId)){
    fail('Cần chiêu mộ đồng hành trước khi rèn Bản Mệnh Thần Binh.');
   }
   s.loot??=freshLoot();s.loot.signatureWeapons??={};
   const cur=effectiveSignatureLevel(s,ownerId);
   if(weapon.kind==='companion'&&cur<1)fail('Cổ vật Bát Quái của đồng hành cần mở khóa tại Vòng Quay Cổ Vật trước khi tinh luyện.');
   if(cur>=SIGNATURE_MAX_LEVEL)fail(`Bản Mệnh ${weapon.name} đã đạt cực hạn ${SIGNATURE_MAX_LEVEL}★.`);
   cost=SIGNATURE_COSTS[cur];
   if(itemCount(s,'silver')<cost.silver)fail(`Cần ${cost.silver} bạc để rèn/tinh luyện Bản Mệnh.`);
   if(itemCount(s,'ore')<cost.ore)fail(`Cần ${cost.ore} khoáng thạch để rèn/tinh luyện Bản Mệnh.`);
   pay(s,'silver',cost.silver);pay(s,'ore',cost.ore);
   nextLevel=cur+1;
   s.loot.signatureWeapons[ownerId]=nextLevel;
   log(s,`${nextLevel===1?'Rèn':'Tinh luyện'} Bản Mệnh ${weapon.name} lên ${nextLevel}★ (-${cost.silver} bạc, -${cost.ore} khoáng thạch).`,this.now());
  },'signature-forge');
  return{ownerId,weapon,level:nextLevel,cost};
 },

 sellEquipment(id,quantity=1){this._guard();const item=typeof id==='string'&&Object.hasOwn(EQUIPMENT_BY_ID,id)?EQUIPMENT_BY_ID[id]:null;if(!item||!Number.isSafeInteger(quantity)||quantity<1)fail('Trang bị hoặc số lượng bán không hợp lệ.');let silver=0;this._mutate(s=>{if(s.storyProgress.pendingEncounter||s.adventure.dungeon)fail('Kết thúc trận hoặc lượt bí cảnh trước khi bán.');if(quantity>spareEquipment(s,id))fail('Không đủ đồ dư; giữ lại trang bị đang mặc.');silver=gearSalePrice(item)*quantity;pay(s,id,quantity);give(s,'silver',silver);log(s,`Bán ${quantity} ${item.name}: +${silver} bạc.`,this.now());},'gear-sale');return{quantity,silver};},
 salvageSpareEquipment(maxRarity='rare'){
  this._guard();
  const allowed=maxRarity==='common'?new Set(['common']):new Set(['common','rare']);
  const oreByRarity={common:1,rare:2,excellent:4,exceptional:8};
  let count=0,silver=0,ore=0;
  this._mutate(s=>{
   if(s.storyProgress.pendingEncounter||s.adventure.dungeon)fail('Kết thúc trận hoặc lượt bí cảnh trước khi phân giải.');
   for(const item of EQUIPMENT){
    if(!allowed.has(item.rarity))continue;
    const qty=spareEquipment(s,item.id);
    if(qty<=0)continue;
    pay(s,item.id,qty);
    count+=qty;
    silver+=gearSalePrice(item)*qty;
    ore+=(oreByRarity[item.rarity]??1)*qty;
   }
   if(!count)fail('Không có trang bị thừa phù hợp để phân giải (đồ đang mặc được giữ nguyên).');
   give(s,'silver',silver);
   give(s,'ore',ore);
   log(s,`Phân giải ${count} trang bị thừa: +${silver} bạc, +${ore} khoáng thạch.`,this.now());
  },'gear-salvage');
  return{count,silver,ore};
 },
 drawEquipment(count){this._guard();const r=drawEquipment(this.snapshot(),count,{now:this.now()});this._commit(r.session,'gear-draw');return r;},
 drawSignatureRelic(count){this._guard();const r=drawSignatureRelic(this.snapshot(),count,{now:this.now()});this._commit(r.session,'relic-draw');return r;},
 startChapterBoss(chapter){this._guard();if(!chapterBossAvailable(this.session,chapter))fail('Hoàn thành chương này trước khi nhận thử thách boss.');this._mutate(s=>{if(s.storyProgress.pendingEncounter||s.adventure.dungeon)fail('Hãy kết thúc hành trình đang chờ.');useEntry(s,'boss_'+chapter);this._pending(s,'chapterBoss',String(chapter));},'encounter');return this.retryEncounter();},
 enhanceGearSlot(slot){
  this._guard();
  if(!Object.hasOwn(GEAR_SLOTS,slot))fail('Ô trang bị không hợp lệ.');
  let nextLevel=0,cost=null;
  this._mutate(s=>{
   if(s.storyProgress.pendingEncounter||s.adventure.dungeon)fail('Kết thúc trận hoặc bí cảnh trước khi cường hóa.');
   s.loot??=freshLoot();s.loot.enhancements??={};
   const cur=s.loot.enhancements[slot]??0;
   if(cur>=GEAR_ENHANCE_CONFIG.maxLevel)fail(`Ô trang bị đã đạt cấp cường hóa tối đa (+${GEAR_ENHANCE_CONFIG.maxLevel}).`);
   cost=GEAR_ENHANCE_CONFIG.costs[cur];
   if(itemCount(s,'silver')<cost.silver)fail(`Cần ${cost.silver} bạc để cường hóa.`);
   if(itemCount(s,'ore')<cost.ore)fail(`Cần ${cost.ore} khoáng thạch để cường hóa.`);
   pay(s,'silver',cost.silver);pay(s,'ore',cost.ore);
   nextLevel=cur+1;s.loot.enhancements[slot]=nextLevel;
   log(s,`Cường hóa ô ${GEAR_SLOTS[slot]} lên +${nextLevel} (-${cost.silver} bạc, -${cost.ore} khoáng thạch).`,this.now());
  },'gear-enhance');
  return{slot,level:nextLevel,cost};
 },
 reforgeGearSlot(slot){
  this._guard();
  if(!Object.hasOwn(GEAR_SLOTS,slot))fail('Ô trang bị không hợp lệ.');
  let affix=null,pending=false;
  const cost=GEAR_REFORGE_CONFIG.cost;
  this._mutate(s=>{
   if(s.storyProgress.pendingEncounter||s.adventure.dungeon)fail('Kết thúc trận hoặc bí cảnh trước khi tẩy luyện.');
   const eqId=s.hero?.equippedGear?.[slot];
   const item=eqId?EQUIPMENT_BY_ID[eqId]:null;
   if(!item)fail('Hãy trang bị vật phẩm vào ô này trước khi tẩy luyện.');
   if(!GEAR_REFORGE_CONFIG.allowedRarities.includes(item.rarity))fail('Chỉ trang bị phẩm Xuất sắc hoặc Trác việt mới có thể tẩy luyện dòng phụ.');
   if(itemCount(s,'silver')<cost.silver)fail(`Cần ${cost.silver} bạc để tẩy luyện.`);
   if(itemCount(s,'ore')<cost.ore)fail(`Cần ${cost.ore} khoáng thạch để tẩy luyện.`);
   pay(s,'silver',cost.silver);pay(s,'ore',cost.ore);
   s.loot??=freshLoot();s.loot.reforges??={};s.loot.pendingReforges??={};
   const existing=s.loot.reforges[slot]??null;
   const prev=s.loot.pendingReforges[slot]?.id??existing?.id??null;
   const seed=((this.now?this.now():Date.now())^(s.loot.total+1)*131^slot.length*17^(existing?31:7))>>>0;
   affix=rollGearReforge(seed,prev);
   const rolled={id:affix.id,label:affix.label,stats:{...affix.stats}};
   if(existing){
    s.loot.pendingReforges[slot]=rolled;
    pending=true;
    log(s,`Tẩy luyện ô ${GEAR_SLOTS[slot]} (${item.name}): xuất hiện dòng mới ${affix.label} — chờ chọn Giữ cũ hoặc Nhận mới.`,this.now());
   }else{
    s.loot.reforges[slot]=rolled;
    delete s.loot.pendingReforges[slot];
    log(s,`Tẩy luyện ô ${GEAR_SLOTS[slot]} (${item.name}): nhận dòng ${affix.label} (-${cost.silver} bạc, -${cost.ore} khoáng thạch).`,this.now());
   }
  },'gear-reforge');
  return{slot,affix,cost,pending};
 },
 resolveReforgeGearSlot(slot,accept=true){
  this._guard();
  if(!Object.hasOwn(GEAR_SLOTS,slot))fail('Ô trang bị không hợp lệ.');
  let active=null;
  this._mutate(s=>{
   s.loot??=freshLoot();s.loot.reforges??={};s.loot.pendingReforges??={};
   const cand=s.loot.pendingReforges[slot];
   if(!cand)fail('Không có dòng tẩy luyện nào đang chờ xác nhận ở ô này.');
   if(accept){
    s.loot.reforges[slot]=cand;
    log(s,`Xác nhận nhận dòng tẩy luyện mới cho ô ${GEAR_SLOTS[slot]}: ${cand.label}.`,this.now());
   }else{
    log(s,`Giữ lại dòng tẩy luyện cũ cho ô ${GEAR_SLOTS[slot]}.`,this.now());
   }
   delete s.loot.pendingReforges[slot];
   active=s.loot.reforges[slot]??null;
  },'gear-reforge-resolve');
  return{slot,accepted:Boolean(accept),active};
 },
 synthesizeEquipment(itemId){
  this._guard();
  const item=typeof itemId==='string'&&Object.hasOwn(EQUIPMENT_BY_ID,itemId)?EQUIPMENT_BY_ID[itemId]:null;
  if(!item)fail('Trang bị không hợp lệ.');
  const nextRarity=GEAR_SYNTHESIS_NEXT[item.rarity];
  if(!nextRarity)fail('Trang bị đã ở phẩm chất Trác việt cao nhất.');
  const target=NEW_GEAR.find(g=>g.setId===item.setId&&g.slot===item.slot&&g.rarity===nextRarity);
  if(!target)fail('Trang bị này không thuộc bộ có thể hợp thành.');
  this._mutate(s=>{
   if(s.storyProgress.pendingEncounter||s.adventure.dungeon)fail('Kết thúc trận hoặc bí cảnh trước khi hợp thành.');
   if(spareEquipment(s,item.id)<GEAR_SYNTHESIS_COUNT)fail(`Cần ít nhất ${GEAR_SYNTHESIS_COUNT} món dư để hợp thành.`);
   pay(s,item.id,GEAR_SYNTHESIS_COUNT);give(s,target.id,1);
   log(s,`Hợp thành 3 ${item.name} → 1 ${target.name}.`,this.now());
  },'gear-synth');
  return{from:item.id,to:target.id,name:target.name};
 },
 bulkSellSpareEquipment(maxRarity='rare'){
  this._guard();
  const allowed=maxRarity==='common'?['common']:['common','rare'];
  let soldCount=0,totalSilver=0;
  this._mutate(s=>{
   if(s.storyProgress.pendingEncounter||s.adventure.dungeon)fail('Kết thúc trận hoặc bí cảnh trước khi bán.');
   for(const item of EQUIPMENT){
    if(!allowed.includes(item.rarity))continue;
    const sp=spareEquipment(s,item.id);
    if(sp<=0)continue;
    const gain=gearSalePrice(item)*sp;
    pay(s,item.id,sp);give(s,'silver',gain);
    soldCount+=sp;totalSilver+=gain;
   }
   if(soldCount===0)fail('Không có trang bị dư nào ở bậc đã chọn để bán.');
   log(s,`Bán nhanh ${soldCount} trang bị dư: +${totalSilver} bạc.`,this.now());
  },'gear-bulk-sale');
  return{soldCount,totalSilver};
 },
 autoEquipBestHero(){
  this._guard();
  let equippedCount=0;
  this._mutate(s=>{
   if(!sectReady(s))fail('Nhập môn trước khi mặc trang bị.');
   if(s.storyProgress.pendingEncounter)fail('Kết thúc trận đang chờ trước khi thay trang bị.');
   let profile=s.hero;
   for(const slot of Object.keys(GEAR_SLOTS)){
    const candidates=EQUIPMENT.filter(i=>i.slot===slot&&itemCount(s,i.id)>0&&(!i.sect||i.sect===profile.sect));
    if(!candidates.length)continue;
    candidates.sort((a,b)=>gearPowerScore(b)-gearPowerScore(a));
    const best=candidates[0];
    if(profile.equippedGear[slot]!==best.id){
     profile=equipItem(profile,slot,best.id,s.inventory);
     equippedCount++;
    }
   }
   s.hero=profile;
   if(equippedCount>0)log(s,`Tự động trang bị ${equippedCount} món mạnh nhất cho nhân vật chính.`,this.now());
  },'gear-auto');
  return{equippedCount};
 },
 trainCompanion(companionId){
  this._guard();
  const s=this.snapshot();
  if(!s.party.unlocked.includes(companionId))throw Error('Chưa sở hữu đồng hành này.');
  s.party.training??={};
  const cur=Math.max(0,Math.min(10,Math.floor(s.party.training[companionId]??0)));
  if(cur>=10)throw Error('Tâm pháp đồng hành đã đạt cấp tối đa (+10).');
  const silverCost=60+cur*45,herbCost=1+Math.floor(cur/2);
  const haveSilver=s.inventory.filter(i=>i.itemId==='silver').reduce((a,b)=>a+b.quantity,0);
  const haveHerb=s.inventory.filter(i=>i.itemId==='herb').reduce((a,b)=>a+b.quantity,0);
  if(haveSilver<silverCost)throw Error(`Cần ${silverCost} bạc để tu luyện Tâm pháp.`);
  if(haveHerb<herbCost)throw Error(`Cần ${herbCost} Thảo dược để tu luyện Tâm pháp.`);
  const spend=(itemId,amt)=>{let debt=amt;for(const it of s.inventory.filter(i=>i.itemId===itemId)){const t=Math.min(it.quantity,debt);it.quantity-=t;debt-=t;}};
  spend('silver',silverCost);spend('herb',herbCost);
  s.inventory=s.inventory.filter(i=>i.quantity>0);
  s.party.training[companionId]=cur+1;
  this._commit(s,'training');
  return {companionId,level:cur+1,silverCost,herbCost};
 },
 equipCompanionGear(companionId,itemId){
  this._guard();
  if(typeof companionId!=='string'||!companionId)fail('Đồng hành không hợp lệ.');
  this._mutate(s=>{
   if(s.storyProgress.pendingEncounter||s.adventure.dungeon)fail('Kết thúc trận hoặc bí cảnh trước khi đổi pháp bảo đồng hành.');
   if(!s.party?.unlocked?.includes(companionId))fail('Chưa chiêu mộ đồng hành này.');
   s.loot??=freshLoot();s.loot.companionGear??={};
   if(itemId===null||itemId===''){
    delete s.loot.companionGear[companionId];
    return;
   }
   const item=Object.hasOwn(EQUIPMENT_BY_ID,itemId)?EQUIPMENT_BY_ID[itemId]:null;
   if(!item)fail('Trang bị không hợp lệ.');
   const prev=s.loot.companionGear[companionId];
   if(prev===itemId)return;
   if(spareEquipment(s,itemId)<1)fail('Không đủ bản sao trang bị rảnh để trang bị cho đồng hành.');
   s.loot.companionGear[companionId]=itemId;
   log(s,`Trang bị ${item.name} làm Pháp Bảo cho đồng hành.`,this.now());
  },'companion-gear');
  return{companionId,itemId};
 }
};
