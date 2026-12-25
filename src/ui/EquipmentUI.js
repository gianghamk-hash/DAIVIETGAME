import {gearImage} from './GearArt.js';
import {
  GEAR_RARITIES,
  GEAR_DRAW,
  GEAR_FAMILIES7,
  GEAR_SET_PASSIVES_4,
  GEAR_ENHANCE_CONFIG,
  GEAR_REFORGE_CONFIG,
  GEAR_SYNTHESIS_NEXT,
  GEAR_SYNTHESIS_COUNT,
  enhancedGearStats,
  gearRarity,
  NEW_GEAR
} from '../data/GearCatalog.js';
import {EQUIPMENT,EQUIPMENT_BY_ID,EQUIPMENT_SETS} from '../data/EquipmentData.js';
import {COMPANIONS_BY_ID} from '../data/CompanionsData.js';
import {storyPerson} from '../data/DaiVietCast.js';
import {equipItem,GEAR_SLOTS} from '../entities/HeroBuild.js';
import {sectReady} from '../data/HeroIdentity.js';
import {chapterBossAvailable,chapterBossRewards,gearSalePrice,spareEquipment,effectiveSignatureLevel} from '../core/Loot.js';
import {SIGNATURE_WEAPONS,RELIC_GACHA_CONFIG,SIGNATURE_MAX_LEVEL,SIGNATURE_COSTS,signatureWeaponFor,scaledSignatureStats,signaturePassiveDescription} from '../data/SignatureWeaponsData.js';
import {remainingEntries,EXTRA_ENTRY_PRICE} from '../core/DungeonEntries.js';
import {count} from '../core/WorldProgress.js';
import {
  EQUIP_WHEEL_SEGMENTS,
  computeWheelTargetAngle,
  createWuxiaWheel
} from './FortuneWheelUI.js';

const n=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const btn=(text,fn,disabled=false)=>{const e=n('button',text);e.type='button';e.disabled=disabled;e.onclick=fn;return e;};
const labels={physicalAtk:'Ngoại công',magicalAtk:'Nội công',maxHp:'HP',physicalDef:'Ngoại phòng',magicalDef:'Nội phòng',critRate:'Bạo kích',critDmg:'ST bạo kích',dodgeRate:'Né tránh',blockRate:'Đỡ đòn',attackSpeed:'Tốc đánh'};
const fmtVal=(k,v)=>k==='attackSpeed'?`${Number(v.toFixed(3))} lần/s`:Math.abs(v)<1?`${Number((v*100).toFixed(2))}%`:String(Math.round(v));
const statsText=stats=>Object.entries(stats||{}).map(([k,v])=>`${labels[k]??k} +${fmtVal(k,v)}`).join(' · ');

const RARITY_RANK = { common: 1, rare: 2, excellent: 3, exceptional: 4 };
let equipWheelAngle = 0;
let equipWheelSpinning = false;
let equipWheelTimer = null;
let equipWheelQuick = false;
let equipWheelStatus = '';

function buildStatDiff(candidate, current){
  const wrap=n('div',undefined,'gear-diff');
  const keys=[...new Set([...Object.keys(candidate?.stats??{}),...Object.keys(current?.stats??{})])];
  let any=false;
  for(const k of keys){
    const diff=(candidate?.stats?.[k]??0)-(current?.stats?.[k]??0);
    if(Math.abs(diff)<1e-6)continue;
    any=true;
    const chip=n('span',`${labels[k]??k} ${diff>0?'+':''}${fmtVal(k,diff)}`,diff>0?'diff-up':'diff-down');
    wrap.append(chip);
  }
  if(!any)wrap.append(n('span','Chỉ số tương đương món đang mặc','diff-same'));
  return wrap;
}

const wear=(app,item)=>app.run(()=>{const live=app.model.session;if(live.storyProgress.pendingEncounter)throw Error('Hãy kết thúc trận đang chờ.');app.model.updateProfile(equipItem(live.hero,item.slot,item.id,live.inventory),live.inventory);renderEquipmentRefresh(app);});

/**
 * Dedicated "Trang bị" view: Hero 4 slots (+10), Reforge, Companion Relics & Tâm Pháp,
 * Owned Inventory with Stat Diff, 3->1 Synthesis, and Bulk Sell.
 */
export function renderEquipment(app,root,onOpenCatalog,section='all'){
 const s=app.model.session,l=s.loot??{total:0,sinceExcellent:0,sinceExceptional:0,history:[]},panel=n('section',undefined,'panel gear-panel');panel.id='equipment-panel';
 const blocked=app.model.running||Boolean(s.storyProgress.pendingEncounter)||Boolean(s.adventure.dungeon);
 const enhancements=l.enhancements??{},reforges=l.reforges??{},pendingReforges=l.pendingReforges??{};
 const companionGear=l.companionGear??{};

 // 1. Equipment & Forge Header (only in full mode; focused tabs use compact icon hub)
 if(section==='all'){
 const hero=n('div',undefined,'gacha-hero');
 const heroCopy=n('div',undefined,'gacha-hero-copy');
 heroCopy.append(
   n('p','KHO TÀNG GIANG HỒ','gacha-eyebrow'),
   n('h2','Trang bị & Rèn đúc'),
   n('p','80 báu vật thuộc 5 bộ trang bị với nội tại 4 món, cường hóa ô đồ (+10), tẩy luyện, hợp thành 3→1 và Pháp Bảo · Tâm Pháp cho đồng hành.','gacha-subtitle'),
   n('strong',`Bạc: ${count(s,'silver').toLocaleString('vi-VN')} · Khoáng thạch: ${count(s,'ore').toLocaleString('vi-VN')} · Thảo dược: ${count(s,'herb').toLocaleString('vi-VN')}`,'gacha-wallet')
 );
 const showcase=n('div',undefined,'gacha-showcase');
 for(const id of ['gear_thien_loi_exceptional_weapon','gear_thanh_tam_exceptional_helmet','gear_phong_hanh_excellent_armor']){
   const item=EQUIPMENT_BY_ID[id];if(item){const picture=gearImage(item);picture.classList.add('gacha-showcase-piece');showcase.append(picture);}
 }
 hero.append(heroCopy,showcase);panel.append(hero);
 }

 if(section==='all'||section==='slots'){
 // 2. Hero 4 Equipped Slots + Enhancement (+0..+10) + Active Set Passives + Quick Actions
 const loadout=n('div',undefined,'gear-loadout-box');
 loadout.append(n('h3',`4 Ô Trang Bị Nhân Vật Chính & Cường Hóa (+${GEAR_ENHANCE_CONFIG.maxLevel})`,'gear-section-title'));
 const slotGrid=n('div',undefined,'gear-slots-grid');
 const equippedItems=[];
 for(const [slot,label] of Object.entries(GEAR_SLOTS)){
   const eqId=s.hero.equippedGear?.[slot];
   const item=eqId?EQUIPMENT_BY_ID[eqId]:null;
   if(item)equippedItems.push(item);
   const lv=enhancements[slot]??0;
   const justEnhanced=app._lastEnhancedSlot?.slot===slot&&Date.now()-app._lastEnhancedSlot.at<950;
   const card=n('div',undefined,justEnhanced?'gear-slot-card v920-forge-pop':'gear-slot-card');
   card.append(n('div',`${label} · +${lv}${lv>0?' (+'+Math.round(lv*GEAR_ENHANCE_CONFIG.bonusPerLevel*100)+'%)':''}`,'gear-slot-head'));
   if(item){
     const r=gearRarity(item);
     card.style.setProperty('--gear-color',r.color);
     const row=n('div',undefined,'gear-slot-body');
     row.append(gearImage(item));
     const info=n('div',undefined,'gear-slot-info');
     info.append(n('strong',item.name),n('p',statsText(enhancedGearStats(item.stats,lv)),'gear-slot-stats'));
     const rf=reforges[slot];
     if(rf?.label)info.append(n('p',`✧ Tẩy luyện: ${rf.label} (${statsText(rf.stats)})`,'gear-reforge-tag'));
     row.append(info);
     card.append(row);
   }else{
     card.append(n('p','Chưa trang bị','hint'));
   }
   if(lv<GEAR_ENHANCE_CONFIG.maxLevel){
     const cost=GEAR_ENHANCE_CONFIG.costs[lv];
     const canPay=count(s,'silver')>=cost.silver&&count(s,'ore')>=cost.ore;
     const eBtn=btn(`Cường hóa +${lv+1} (${cost.silver} bạc, ${cost.ore} khoáng)`,()=>app.run(()=>{
       const res=app.model.enhanceGearSlot(slot);
       app._lastEnhancedSlot={slot,at:Date.now()};
       app.sound?.forgeEnhance?.();
       app.toast(`Đã cường hóa ô ${label} lên +${res.level}!`);
       renderEquipmentRefresh(app);
     }),blocked||!canPay);
     eBtn.className='gear-enhance-btn';
     card.append(eBtn);
   }else{
     card.append(n('span',`✦ Đã đạt tối đa (+${GEAR_ENHANCE_CONFIG.maxLevel} · +${Math.round(GEAR_ENHANCE_CONFIG.maxLevel*GEAR_ENHANCE_CONFIG.bonusPerLevel*100)}%)`,'gear-max-tag'));
   }
   if(item&&GEAR_REFORGE_CONFIG.allowedRarities.includes(item.rarity)){
     const pend=pendingReforges[slot];
     if(pend?.label){
       const pBox=n('div',undefined,'gear-reforge-pending');
       pBox.append(n('p',`✦ Dòng mới: ${pend.label} (${statsText(pend.stats)})`,'gear-reforge-new'));
       const actRow=n('div',undefined,'controls');
       actRow.append(
         btn('Nhận dòng mới',()=>app.run(()=>{
           app.model.resolveReforgeGearSlot(slot,true);
           app.toast(`Đã nhận dòng mới ${pend.label} cho ô ${label}!`);
           renderEquipmentRefresh(app);
         }),blocked),
         btn('Giữ dòng cũ',()=>app.run(()=>{
           app.model.resolveReforgeGearSlot(slot,false);
           app.toast(`Đã giữ nguyên dòng cũ ở ô ${label}.`);
           renderEquipmentRefresh(app);
         }),blocked)
       );
       pBox.append(actRow);
       card.append(pBox);
     }
     const rc=GEAR_REFORGE_CONFIG.cost;
     const canReforge=count(s,'silver')>=rc.silver&&count(s,'ore')>=rc.ore;
     const rfBtn=btn(`Tẩy luyện (${rc.silver} bạc, ${rc.ore} khoáng)`,()=>app.run(()=>{
       const res=app.model.reforgeGearSlot(slot);
       app.sound?.reforge?.();
       app.toast(res.pending?`Xuất hiện dòng mới ${res.affix.label} — chọn Nhận mới hoặc Giữ cũ!`:`Tẩy luyện ô ${label}: nhận ${res.affix.label}!`);
       renderEquipmentRefresh(app);
     }),blocked||!canReforge);
     rfBtn.className='gear-reforge-btn';
     card.append(rfBtn);
   }
   slotGrid.append(card);
 }
 loadout.append(slotGrid);

 // Active set summary + 4-piece passives
 const activeSets=EQUIPMENT_SETS.filter(set=>equippedItems.filter(it=>it.setId===(set.setId??set.id)).length>=set.requiredPieces);
 if(activeSets.length){
   const setBar=n('div',undefined,'gear-active-sets');
   for(const set of activeSets){
     const p4=GEAR_SET_PASSIVES_4[set.id];
     setBar.append(n('p',`✦ ${set.name}: ${statsText(set.stats)}${p4?` · Nội tại «${p4.name}»: ${p4.description}`:''}`,p4?'gear-passive-4':'gear-set-active'));
   }
   loadout.append(setBar);
 }

 // Quick actions: Auto-Equip + Bulk Sell + Shortcut to Wheel & Catalog
 const quickBar=n('div',undefined,'controls gear-quick-bar');
 const autoBtn=btn('Mặc nhanh mạnh nhất',()=>app.run(()=>{
   const r=app.model.autoEquipBestHero();
   app.toast(r.equippedCount?`Đã tự động mặc ${r.equippedCount} trang bị mạnh nhất!`:'Nhân vật chính đang mặc bộ mạnh nhất hiện có.');
   renderEquipmentRefresh(app);
 }),!sectReady(s)||blocked);
 autoBtn.className='gear-auto-btn';
 const spareCR=EQUIPMENT.filter(i=>['common','rare'].includes(i.rarity)).reduce((sum,i)=>sum+spareEquipment(s,i.id),0);
 const bulkBtn=btn(`Bán nhanh đồ dư Thường/Hiếm (${spareCR} món)`,()=>app.run(()=>{
   const r=app.model.bulkSellSpareEquipment('rare');
   app.toast(`Đã bán nhanh ${r.soldCount} món dư · +${r.totalSilver} bạc!`);
   renderEquipmentRefresh(app);
 }),blocked||spareCR===0);
 bulkBtn.className='gear-bulk-btn';
 const goWheelBtn=btn('Đến Vòng Quay Trang Bị',()=>app.run(()=>{
   app.setView('gacha');
   app.selectGachaTab?.('equip');
 }));
 quickBar.append(autoBtn,bulkBtn,goWheelBtn);
 if(onOpenCatalog){
   const link=btn('Xem kho 80 trang bị',onOpenCatalog);
   link.dataset.uiIcon='bag';
   quickBar.append(link);
 }
 loadout.append(quickBar);
 panel.append(loadout);

 }
 if(section==='all'||section==='signature'){
 // 2.5. Hệ thống 65 Bản Mệnh Thần Binh (5 Môn Phái NV Chính + 60 Đồng Hành)
 const sigBox=n('details');sigBox.className='sig-weapon-box';sigBox.open=section==='signature'?true:(app.sigWeaponOpen??true);
 sigBox.addEventListener('toggle',()=>{if(sigBox.isConnected)app.sigWeaponOpen=sigBox.open;});
 const activeIds=new Set(s.party?.active??[]);
 const unlockedIds=new Set(s.party?.unlocked??[]);
 const ownedSigCount=(s.hero?.sect&&sectReady(s)?1:0)+SIGNATURE_WEAPONS.filter(w=>w.kind==='companion'&&effectiveSignatureLevel(s,w.ownerId)>0).length;
 sigBox.append(n('summary',`Bản Mệnh Thần Binh (${ownedSigCount}/66 đã kích hoạt · Tinh luyện 1★–5★)`));
 const sigFilter=app.sigWeaponFilter??'active';
 const filterBar=n('div',undefined,'sig-filter-bar');
 for(const [key,label] of [['active','Đội ra trận'],['unlocked','Đã chiêu mộ'],['all','Đồ giám 66 Thần Binh']]){
   const fb=btn(label,()=>{app.sigWeaponFilter=key;renderEquipmentRefresh(app);});
   fb.className=sigFilter===key?'sig-filter-btn active':'sig-filter-btn';
   filterBar.append(fb);
 }
 sigBox.append(filterBar);
 const sigGrid=n('div',undefined,'sig-weapon-grid');
 const sectNames={ThieuLam:'Thiếu Lâm',VoDang:'Võ Đang',CaiBang:'Cái Bang',NgaMi:'Nga Mi',DuongMon:'Đường Môn'};
 const listToShow=SIGNATURE_WEAPONS.filter(w=>{
   if(w.kind==='hero_sect')return sigFilter==='all'||(sectReady(s)&&s.hero?.sect===w.ownerId);
   if(sigFilter==='active')return activeIds.has(w.ownerId);
   if(sigFilter==='unlocked')return unlockedIds.has(w.ownerId);
   return true;
 });
 for(const w of listToShow){
   const lv=effectiveSignatureLevel(s,w.ownerId);
   const isHeroW=w.kind==='hero_sect';
   const tpl=!isHeroW?COMPANIONS_BY_ID[w.ownerId]:null;
   const ownerLabel=isHeroW?`NV Chính · ${sectNames[w.ownerId]??w.ownerId}`:(tpl?storyPerson(s,tpl).name:w.ownerId);
   const canOwn=isHeroW?(sectReady(s)&&s.hero?.sect===w.ownerId):unlockedIds.has(w.ownerId);
   const card=n('div',undefined,`sig-card${lv>0?' activated':''}${isHeroW?' hero-sig':''}`);
   const topRow=n('div',undefined,'sig-card-top');
   const ico=document.createElement('img');
   ico.className='sig-icon';
   ico.src=w.icon;
   ico.alt=w.name;
   ico.loading='lazy';
   const infoCol=n('div',undefined,'sig-info-col');
   const head=n('div',undefined,'sig-card-head');
   head.append(
     n('strong',`${w.name}`),
     n('span',lv>0?'★'.repeat(lv)+'☆'.repeat(SIGNATURE_MAX_LEVEL-lv):'Chưa rèn','sig-stars')
   );
   const savedRelicLv = Math.max(0, Math.min(SIGNATURE_MAX_LEVEL, Math.floor(Number(s.loot?.signatureWeapons?.[w.ownerId]) || 0)));
   const relicMetaHint = !isHeroW && lv === 0
     ? (savedRelicLv > 0 ? ` · Đã quay ra ${savedRelicLv}★ (chờ chiêu mộ)` : ' · Mở tại Vòng Quay Cổ Vật')
     : '';
   infoCol.append(head,n('div',`${ownerLabel} · ${w.weaponType}${relicMetaHint}`,'sig-owner-meta'));
   topRow.append(ico,infoCol);
   card.append(topRow);
   const showStats=scaledSignatureStats(w,Math.max(1,lv));
   card.append(n('p',`${lv>0?'Chỉ số hiện tại':'Chỉ số 1★'}: ${statsText(showStats)}`,'sig-stats'));
   card.append(n('p',`✦ ${w.passive.name}: ${signaturePassiveDescription(w,Math.max(1,lv))}`,'sig-passive'));
   if(canOwn){
     if(!isHeroW&&lv===0){
       const goRelicBtn=btn('Mở tại Vòng Quay Cổ Vật',()=>app.run(()=>{
         app.selectGachaTab?.('relic');
         app.setView('gacha');
       }),blocked);
       goRelicBtn.className='sig-forge-btn';
       card.append(goRelicBtn);
     }else if(lv<SIGNATURE_MAX_LEVEL){
       const cost=SIGNATURE_COSTS[lv];
       const canPay=count(s,'silver')>=cost.silver&&count(s,'ore')>=cost.ore;
       const fBtn=btn(`${lv===0?'Rèn 1★':'Tinh luyện '+(lv+1)+'★'} (${cost.silver} bạc, ${cost.ore} khoáng)`,()=>app.run(()=>{
         const res=app.model.forgeSignatureWeapon(w.ownerId);
         if(res.level>=3)app.sound?.breakthrough?.();else app.sound?.forgeEnhance?.();
         app.toast(`Đã ${res.level===1?'rèn':'tinh luyện'} ${w.name} lên ${res.level}★!`);
         renderEquipmentRefresh(app);
       }),blocked||!canPay);
       fBtn.className='sig-forge-btn';
       card.append(fBtn);
     }else{
       card.append(n('span','✦ Đã thức tỉnh cực hạn 5★','sig-max-tag'));
     }
   }else{
     card.append(n('span',isHeroW?'Cần nhập môn phái này':(savedRelicLv>0?`Đã quay ra ${savedRelicLv}★ · Chờ chiêu mộ`:'Chưa chiêu mộ đồng hành'),'hint'));
   }
   sigGrid.append(card);
 }
 if(!listToShow.length)sigGrid.append(n('p','Chưa có Bản Mệnh phù hợp bộ lọc này.','hint'));
 sigBox.append(sigGrid);
 panel.append(sigBox);

 }
 if(section==='all'||section==='relics'){
 // 3. Companion 1-Slot Relic / Weapon Manager + Tâm Pháp (Lv.0..10)
 const activeComps=s.party?.active??[];
 if(activeComps.length){
   const compBox=n('details');compBox.className='gear-companions-box';compBox.open=section==='relics'?true:(app.companionGearOpen??true);
   compBox.addEventListener('toggle',()=>{if(compBox.isConnected)app.companionGearOpen=compBox.open;});
   compBox.append(n('summary',`Pháp Bảo & Tâm Pháp Đồng Hành · ${activeComps.length} tướng ra trận`));
   const compFilterBar=n('div',undefined,'gear-comp-filters');
   const fRarity=document.createElement('select');
   fRarity.className='gear-comp-filter-sel';
   for(const [val,lbl] of [['','Tất cả phẩm chất'],['common','Thường'],['rare','Hiếm'],['excellent','Xuất sắc'],['exceptional','Trác việt']]){
     const o=document.createElement('option');o.value=val;o.textContent=lbl;
     if((app.compGearRarity??'')===val)o.selected=true;
     fRarity.append(o);
   }
   fRarity.addEventListener('change',()=>{app.compGearRarity=fRarity.value;renderEquipmentRefresh(app);});
   const fSet=document.createElement('select');
   fSet.className='gear-comp-filter-sel';
   const setIds=[...new Set(EQUIPMENT.map(i=>i.setId).filter(Boolean))];
   const optAllSet=document.createElement('option');optAllSet.value='';optAllSet.textContent='Tất cả bộ trang bị';fSet.append(optAllSet);
   for(const sid of setIds){
     const o=document.createElement('option');o.value=sid;o.textContent=sid.replace(/^set_/,'Bộ ').replace(/_/g,' ');
     if((app.compGearSet??'')===sid)o.selected=true;
     fSet.append(o);
   }
   fSet.addEventListener('change',()=>{app.compGearSet=fSet.value;renderEquipmentRefresh(app);});
   const salvageBtn=n('button','Phân giải đồ thừa (Thường + Hiếm)','gear-salvage-btn');
   salvageBtn.type='button';
   salvageBtn.disabled=blocked;
   salvageBtn.addEventListener('click',()=>app.run(()=>{
     const r=app.model.salvageSpareEquipment('rare');
     app.sound?.sfx?.('click');
     app.toast(`Đã phân giải ${r.count} trang bị thừa: +${r.silver} bạc, +${r.ore} khoáng thạch!`);
     renderEquipmentRefresh(app);
   }));
   compFilterBar.append(fRarity,fSet,salvageBtn);
   compBox.append(compFilterBar);
   const compGrid=n('div',undefined,'gear-comp-grid');
   const ownedPool=EQUIPMENT.filter(i=>count(s,i.id)>0&&(!app.compGearRarity||i.rarity===app.compGearRarity)&&(!app.compGearSet||i.setId===app.compGearSet));
   for(const cid of activeComps){
     const tpl=COMPANIONS_BY_ID[cid];if(!tpl)continue;
     const cname=storyPerson(s,tpl).name;
     const curId=companionGear[cid]??'';
     const curItem=curId?EQUIPMENT_BY_ID[curId]:null;
     const row=n('div',undefined,'gear-comp-card');
     row.append(n('strong',`${cname} (${tpl.role})`));
     if(curItem)row.append(n('p',`Đang mang: ${curItem.name} (${statsText(curItem.stats)})`,'gear-comp-stat'));
     else row.append(n('p','Chưa trang bị Pháp Bảo','hint'));
     const sel=document.createElement('select');
     sel.className='gear-comp-select';
     sel.disabled=blocked;
     const optNone=document.createElement('option');optNone.value='';optNone.textContent='— Tháo / Không mang —';sel.append(optNone);
     for(const item of ownedPool){
       const avail=spareEquipment(s,item.id)+(curId===item.id?1:0);
       if(avail<=0)continue;
       const opt=document.createElement('option');
       opt.value=item.id;
       opt.textContent=`${item.name} (${gearRarity(item).name}) · còn ${avail}`;
       if(curId===item.id)opt.selected=true;
       sel.append(opt);
     }
     sel.addEventListener('change',()=>app.run(()=>{
       app.model.equipCompanionGear(cid,sel.value||null);
       app.toast(sel.value?`Đã trang bị Pháp Bảo cho ${cname}!`:`Đã tháo Pháp Bảo của ${cname}.`);
       renderEquipmentRefresh(app);
     }));
     row.append(sel);
     const trLv = Math.max(0, Math.min(10, Math.floor(s.party?.training?.[cid] ?? 0)));
     const trSilver = 60 + trLv * 45, trHerb = 1 + Math.floor(trLv / 2);
     const trBtn = n('button', trLv >= 10 ? 'Tâm Pháp Tối Đa (+60%)' : `Tu luyện Tâm Pháp Lv.${trLv}→${trLv + 1} (+6% · ${trSilver} bạc, ${trHerb} dược)`);
     trBtn.type = 'button';
     trBtn.className = 'gear-comp-train-btn';
     trBtn.disabled = blocked || trLv >= 10 || count(s, 'silver') < trSilver || count(s, 'herb') < trHerb;
     trBtn.addEventListener('click', () => app.run(() => {
       const res = app.model.trainCompanion(cid);
       app.sound?.breakthrough?.();
       app.toast(`${cname} đột phá Tâm Pháp Lv.${res.level} (+${res.level * 6}% chỉ số)!`);
       renderEquipmentRefresh(app);
     }));
     row.append(trBtn);
     compGrid.append(row);
   }
   compBox.append(compGrid);
   panel.append(compBox);
 }

 if(!activeComps.length)panel.append(n('p','Chưa có đồng hành nào ra trận. Hãy thêm đồng hành ở menu Đội hình.','hint'));
 }
 if(section==='all'||section==='synth'){
 // 4. Owned Inventory with Filters, Direct Stat Diff & 3->1 Synthesis
 const owned=n('details');owned.className='gear-owned';owned.open=section==='synth'?true:(app.equipmentInventoryOpen??true);owned.addEventListener('toggle',()=>{if(owned.isConnected)app.equipmentInventoryOpen=owned.open;});
 owned.append(n('summary','Trang bị đang sở hữu · lọc, so sánh, mặc & hợp thành 3→1'));

 const fBar=n('div',undefined,'gear-filter-bar');
 const slotSel=document.createElement('select');
 slotSel.innerHTML='<option value="">Tất cả ô</option><option value="weapon">Vũ khí</option><option value="armor">Áo giáp</option><option value="accessory">Ngọc bội</option><option value="helmet">Mũ</option>';
 slotSel.value=app.gearSlotFilter??'';
 const rarSel=document.createElement('select');
 rarSel.innerHTML='<option value="">Tất cả phẩm chất</option><option value="exceptional">Trác việt</option><option value="excellent">Xuất sắc</option><option value="rare">Hiếm</option><option value="common">Thường</option>';
 rarSel.value=app.gearRarFilter??'';
 fBar.append(slotSel,rarSel);
 owned.append(fBar);

 const list=n('div',undefined,'gear-inventory');
 const drawOwned=()=>{
  list.innerHTML='';
  const sf=slotSel.value,rf=rarSel.value;
  for(const item of EQUIPMENT.filter(i=>count(s,i.id)>0&&(!sf||i.slot===sf)&&(!rf||i.rarity===rf))){
   const r=gearRarity(item),card=n('article',undefined,'gear-card');card.style.setProperty('--gear-color',r.color);card.dataset.gearId=item.id;card.dataset.gearRarity=r.id;
   const set=EQUIPMENT_SETS.filter(set=>(set.setId??set.id)===item.setId),equipped=s.hero.equippedGear[item.slot]===item.id;
   const curSlotItem=s.hero.equippedGear[item.slot]?EQUIPMENT_BY_ID[s.hero.equippedGear[item.slot]]:null;
   card.append(gearImage(item),n('h3',item.name),n('span',`${r.name} · x${count(s,item.id)}`,'gear-grade'),n('p',statsText(item.stats)));
   if(!equipped&&curSlotItem)card.append(buildStatDiff(item,curSlotItem));
   card.append(n('p',item.description,'hint'));
   if(set.length)card.append(n('p',set.map(v=>`${v.name}: ${statsText(v.stats)}`).join(' / '),'gear-set'));
   card.append(btn(equipped?'Đang mặc':'Mặc trang bị',()=>wear(app,item),equipped||!sectReady(s)||Boolean(s.storyProgress.pendingEncounter)||Boolean(item.sect&&item.sect!==s.hero.sect)));
   const spare=spareEquipment(s,item.id);
   const nextRar=GEAR_SYNTHESIS_NEXT[item.rarity];
   const canSynth=Boolean(nextRar&&NEW_GEAR.some(g=>g.id===item.id)&&spare>=GEAR_SYNTHESIS_COUNT);
   if(nextRar&&NEW_GEAR.some(g=>g.id===item.id)){
     const nextLabel=GEAR_RARITIES.find(x=>x.id===nextRar)?.name??nextRar;
     const sBtn=btn(`Rèn hợp thành 3→1 (${nextLabel})`,()=>app.run(()=>{
       const res=app.model.synthesizeEquipment(item.id);
       app.sound?.breakthrough?.();
       app.toast(`Hợp thành thành công: nhận ${res.name}!`);
       renderEquipmentRefresh(app);
     }),blocked||!canSynth);
     sBtn.className='gear-synth-btn';
     card.append(sBtn);
   }
   card.append(n('p',`Có thể bán/hợp thành: ${spare} · ${gearSalePrice(item)} bạc/món${equipped?' · Giữ lại món đang mặc':''}`,'gear-sale-hint'));
   for(const amount of [...new Set([1,...(spare>1?[spare]:[])])]){const sell=btn(`Bán ${amount===1?'1 món':amount+' món dư'} · +${gearSalePrice(item)*amount} bạc`,()=>app.run(()=>{const result=app.model.sellEquipment(item.id,amount);app.toast(`Đã bán ${result.quantity} món · +${result.silver} bạc`);renderEquipmentRefresh(app);}),blocked||amount>spare);sell.dataset.sellGear=item.id;sell.dataset.sellQuantity=amount;card.append(sell);}
   list.append(card);
  }
 };
 slotSel.addEventListener('change',()=>{app.gearSlotFilter=slotSel.value;drawOwned();});
 rarSel.addEventListener('change',()=>{app.gearRarFilter=rarSel.value;drawOwned();});
 drawOwned();
 owned.append(list);
 panel.append(owned);
 }
 root.append(panel);
}

/**
 * Dedicated Equipment Fortune Wheel Gacha inside the "Vòng quay" view.
 */
export function renderEquipmentGacha(app, root, onOpenCatalog) {
  const s = app.model.session;
  const l = s.loot ?? { total: 0, sinceExcellent: 0, sinceExceptional: 0, history: [] };
  const panel = n('section', undefined, 'panel gear-panel gacha-panel');
  panel.id = 'equipment-gacha-panel';

  const heading = n('div', undefined, 'section-title');
  heading.append(
    n('h2', 'Vòng Quay Trang Bị · Kho Tàng'),
    n('span', `BẠC: ${count(s, 'silver').toLocaleString('vi-VN')}`, 'tiny-label')
  );
  panel.append(
    heading,
    n(
      'p',
      '80 báu vật thuộc 5 bộ trang bị với nội tại 4 món. Đồ trùng vẫn vào túi và hoàn 80% giá thực trả/lượt; đồ dư có thể Rèn Hợp Thành 3→1 tại mục Trang bị.',
      'hint'
    )
  );

  const locked = !sectReady(s) || app.model.running || Boolean(s.storyProgress.pendingEncounter);

  const triggerEquipDraw = (amount) => {
    if (equipWheelSpinning) return;
    app.run(() => {
      const result = app.model.drawEquipment(amount);
      const pulled = (result.items ?? []).length
        ? result.items
        : [...(app.model.session.loot?.history ?? [])].slice(-amount).map((row) => EQUIPMENT_BY_ID[row.id]).filter(Boolean);
      const best = pulled.reduce(
        (a, b) => ((RARITY_RANK[b?.rarity] ?? 0) > (RARITY_RANK[a?.rarity] ?? 0) ? b : a),
        pulled[0]
      );
      const targetRar = best?.rarity ?? 'common';
      const bestLabel = best ? `${best.name} (${gearRarity(best).name})` : 'Trang bị mới';
      const nextAngle = computeWheelTargetAngle(equipWheelAngle, EQUIP_WHEEL_SEGMENTS, targetRar);

      if (equipWheelQuick) {
        app.sound?.wheelWin?.((RARITY_RANK[targetRar] ?? 1) + 1);
        equipWheelAngle = nextAngle;
        equipWheelStatus = `✦ ${bestLabel}`;
        renderEquipmentRefresh(app);
        app.toast(`Trang bị đã vào túi${result.refund ? ' · Hoàn ' + result.refund + ' bạc do trùng' : ''}.`);
        return;
      }

      equipWheelSpinning = true;
      equipWheelStatus = `Đang khai vận ${amount} rương…`;
      app.sound?.playWheelSpin?.(2000);
      renderEquipmentRefresh(app);
      requestAnimationFrame(() => {
        const disc = document.querySelector('#gacha-equip-root .wuxia-wheel-disc');
        if (disc) {
          disc.classList.add('animate-spin');
          equipWheelAngle = nextAngle;
          disc.style.transform = `rotate(${equipWheelAngle.toFixed(2)}deg)`;
        }
      });
      clearTimeout(equipWheelTimer);
      equipWheelTimer = setTimeout(() => {
        equipWheelSpinning = false;
        app.sound?.wheelWin?.((RARITY_RANK[targetRar] ?? 1) + 1);
        equipWheelStatus = `✦ ${bestLabel}`;
        renderEquipmentRefresh(app);
        app.toast(`Trang bị đã vào túi${result.refund ? ' · Hoàn ' + result.refund + ' bạc do trùng' : ''}.`);
      }, 2050);
    });
  };

  const wheel = createWuxiaWheel({
    id: 'equip',
    segments: EQUIP_WHEEL_SEGMENTS,
    emblemText: 'BÁU VẬT',
    angle: equipWheelAngle,
    spinning: equipWheelSpinning,
    highlightLabel: equipWheelStatus,
    centerDisabled: locked || count(s, 'silver') < GEAR_DRAW.singleCost,
    onCenterClick: () => triggerEquipDraw(1)
  });
  panel.append(wheel.stage);

  const pity = n('div', undefined, 'gacha-pity');
  pity.append(
    n('span', `Xuất sắc+ trong ${10 - l.sinceExcellent} lượt`),
    n('span', `Trác việt trong ${50 - l.sinceExceptional} lượt`)
  );
  panel.append(pity);

  const controls = n('div', undefined, 'controls gacha-draw-controls');
  for (const [amount, cost] of [
    [1, GEAR_DRAW.singleCost],
    [5, GEAR_DRAW.tenCost]
  ]) {
    const b = btn(
      `Quay ${amount} rương · ${cost} bạc`,
      () => triggerEquipDraw(amount),
      equipWheelSpinning || locked || count(s, 'silver') < cost
    );
    b.dataset.equipmentDraw = amount;
    b.classList.add('gacha-draw-button');
    controls.append(b);
  }
  panel.append(controls);

  const skipLabel = n('label', undefined, 'wuxia-wheel-skip');
  const skipBox = document.createElement('input');
  skipBox.type = 'checkbox';
  skipBox.checked = equipWheelQuick;
  skipBox.addEventListener('change', () => {
    equipWheelQuick = skipBox.checked;
  });
  skipLabel.append(skipBox, document.createTextNode(' Bỏ qua hoạt ảnh xoay'));
  panel.append(skipLabel);

  if (onOpenCatalog) {
    const link = btn('Xem kho đồ · 80 trang bị có thể quay ra', onOpenCatalog);
    link.className = 'gacha-vault-link';
    link.dataset.uiIcon = 'bag';
    panel.append(link);
  }

  if (!equipWheelSpinning) {
    const history = n('div', undefined, 'gear-results');
    history.id = 'equipment-results';
    history.tabIndex = 0;
    history.setAttribute('role', 'region');
    history.setAttribute('aria-label', 'Kết quả vòng quay trang bị gần đây');
    for (const row of [...l.history].slice(-5).reverse()) {
      const item = EQUIPMENT_BY_ID[row.id];
      if (!item) continue;
      const r = gearRarity(item);
      const card = n('article', undefined, 'gear-card');
      const equipped = s.hero.equippedGear[item.slot] === item.id;
      card.dataset.gearRarity = r.id;
      card.style.setProperty('--gear-color', r.color);
      card.append(
        gearImage(item),
        n('strong', item.name),
        n('span', r.name, 'gear-grade'),
        n('p', statsText(item.stats)),
        n(
          'p',
          row.duplicate
            ? 'Trùng · Hoàn ' + row.refund + ' bạc'
            : row.duplicate === false
              ? 'Trang bị mới'
              : 'Kết quả đã lưu trước cập nhật',
          'gear-refund'
        ),
        btn(
          equipped ? 'Đang mặc' : count(s, item.id) ? 'Mặc món này' : 'Đã bán hết',
          () => wear(app, item),
          equipped || count(s, item.id) === 0 || !sectReady(s) || Boolean(s.storyProgress.pendingEncounter)
        )
      );
      history.append(card);
    }
    panel.append(history);
  }

  const rates = n('details');
  rates.append(n('summary', 'Tỉ lệ, bảo đảm & Nội tại đủ 4 món'));
  for (const r of GEAR_RARITIES)
    rates.append(n('p', `${r.name}: ${r.rate}% · ${NEW_GEAR.filter((e) => e.rarity === r.id).length} món trong bậc, chia đều.`));
  rates.append(n('p', 'Trong 10 lượt liên tiếp có ít nhất một món Xuất sắc trở lên; trong 50 lượt có ít nhất một món Trác việt.'));
  for (const f of GEAR_FAMILIES7) {
    const p4 = GEAR_SET_PASSIVES_4[f.id + '_4'];
    if (p4) rates.append(n('p', `Bộ ${f.name} (4 món) · ${p4.name}: ${p4.description}`));
  }
  panel.append(rates);

  root.append(panel);
}

let relicWheelAngle = 0;
let relicWheelSpinning = false;
let relicWheelQuick = false;
let relicWheelStatus = 'Quay Cổ Vật Bát Quái Đồng Hành';
let relicWheelTimer = null;

export function renderRelicGacha(app, root) {
  const s = app.model.session;
  const rg = s.loot?.relicGacha ?? { total: 0, sinceNew: 0, history: [] };
  const sigMap = s.loot?.signatureWeapons ?? {};
  const allRelics = SIGNATURE_WEAPONS.filter((w) => w.kind === 'companion');
  const ownedCount = allRelics.filter((w) => (sigMap[w.ownerId] ?? 0) > 0).length;
  const panel = n('section', undefined, 'panel gear-panel gacha-panel');
  panel.id = 'relic-gacha-panel';

  const heading = n('div', undefined, 'section-title');
  heading.append(
    n('h2', 'Vòng Quay Cổ Vật Bát Quái'),
    n('span', `ĐÃ MỞ: ${ownedCount}/${allRelics.length} · BẠC: ${count(s, 'silver').toLocaleString('vi-VN')}`, 'tiny-label')
  );
  panel.append(
    heading,
    n(
      'p',
      'Toàn bộ 61 Cổ Vật Bát Quái (Bản Mệnh) của các đồng hành được mở khóa qua vòng quay này. Quay trùng tự động tinh luyện +1★ (tối đa 5★); trùng cổ vật 5★ hoàn 80% bạc và +4 khoáng thạch.',
      'hint'
    )
  );

  const locked = !sectReady(s) || app.model.running || Boolean(s.storyProgress.pendingEncounter);

  const triggerRelicDraw = (amount) => {
    if (relicWheelSpinning) return;
    app.run(() => {
      const result = app.model.drawSignatureRelic(amount);
      const best = (result.results ?? [])[0];
      const targetRar = best?.status === 'unlocked' ? 'exceptional' : best?.status === 'upgraded' ? 'excellent' : 'rare';
      const bestLabel = best
        ? `${best.name} (${best.level}★ · ${best.status === 'unlocked' ? 'Mở khóa mới' : best.status === 'upgraded' ? 'Tinh luyện +1★' : 'Hoàn tài nguyên'})`
        : 'Cổ vật Bát Quái';
      const nextAngle = computeWheelTargetAngle(relicWheelAngle, EQUIP_WHEEL_SEGMENTS, targetRar);

      if (relicWheelQuick) {
        app.sound?.wheelWin?.(best?.status === 'unlocked' ? 4 : 3);
        relicWheelAngle = nextAngle;
        relicWheelStatus = `✦ ${bestLabel}`;
        renderEquipmentRefresh(app);
        app.toast(`Nhận ${result.results.length} Cổ Vật Bát Quái${result.refundSilver ? ` · Hoàn ${result.refundSilver} bạc, +${result.refundOre} khoáng` : ''}.`);
        return;
      }

      relicWheelSpinning = true;
      relicWheelStatus = `Đang khai ấn ${amount} Cổ Vật…`;
      app.sound?.playWheelSpin?.(2000);
      renderEquipmentRefresh(app);
      requestAnimationFrame(() => {
        const disc = document.querySelector('#gacha-relic-root .wuxia-wheel-disc');
        if (disc) {
          disc.classList.add('animate-spin');
          relicWheelAngle = nextAngle;
          disc.style.transform = `rotate(${relicWheelAngle.toFixed(2)}deg)`;
        }
      });
      clearTimeout(relicWheelTimer);
      relicWheelTimer = setTimeout(() => {
        relicWheelSpinning = false;
        app.sound?.wheelWin?.(best?.status === 'unlocked' ? 4 : 3);
        relicWheelStatus = `✦ ${bestLabel}`;
        renderEquipmentRefresh(app);
        app.toast(`Nhận ${result.results.length} Cổ Vật Bát Quái${result.refundSilver ? ` · Hoàn ${result.refundSilver} bạc, +${result.refundOre} khoáng` : ''}.`);
      }, 2050);
    });
  };

  const wheel = createWuxiaWheel({
    id: 'relic',
    segments: EQUIP_WHEEL_SEGMENTS,
    emblemText: 'CỔ VẬT',
    angle: relicWheelAngle,
    spinning: relicWheelSpinning,
    highlightLabel: relicWheelStatus,
    centerDisabled: locked || count(s, 'silver') < RELIC_GACHA_CONFIG.singleCost,
    onCenterClick: () => triggerRelicDraw(1)
  });
  panel.append(wheel.stage);

  const pity = n('div', undefined, 'gacha-pity');
  pity.append(
    n('span', `Cổ vật mới chắc chắn trong ${Math.max(1, RELIC_GACHA_CONFIG.pityNew - (rg.sinceNew ?? 0))} lượt`),
    n('span', `Ưu tiên 65% cho đồng hành đã chiêu mộ`)
  );
  panel.append(pity);

  const controls = n('div', undefined, 'controls gacha-draw-controls');
  for (const [amount, cost] of [
    [1, RELIC_GACHA_CONFIG.singleCost],
    [5, RELIC_GACHA_CONFIG.fiveCost]
  ]) {
    const b = btn(
      `Quay ${amount} cổ vật · ${cost} bạc`,
      () => triggerRelicDraw(amount),
      relicWheelSpinning || locked || count(s, 'silver') < cost
    );
    b.dataset.relicDraw = amount;
    b.classList.add('gacha-draw-button');
    controls.append(b);
  }
  panel.append(controls);

  const skipLabel = n('label', undefined, 'wuxia-wheel-skip');
  const skipBox = document.createElement('input');
  skipBox.type = 'checkbox';
  skipBox.checked = relicWheelQuick;
  skipBox.addEventListener('change', () => {
    relicWheelQuick = skipBox.checked;
  });
  skipLabel.append(skipBox, document.createTextNode(' Bỏ qua hoạt ảnh xoay'));
  panel.append(skipLabel);

  if (!relicWheelSpinning && (rg.history ?? []).length) {
    const history = n('div', undefined, 'gear-results');
    history.id = 'relic-results';
    history.setAttribute('role', 'region');
    history.setAttribute('aria-label', 'Kết quả vòng quay cổ vật gần đây');
    for (const row of [...rg.history].slice(-5).reverse()) {
      const w = signatureWeaponFor(row.ownerId);
      if (!w) continue;
      const tpl = COMPANIONS_BY_ID[row.ownerId];
      const ownerName = tpl ? storyPerson(s, tpl).name : row.ownerId;
      const card = n('article', undefined, 'gear-card');
      const img = document.createElement('img');
      img.className = 'sig-icon';
      img.src = w.icon;
      img.alt = w.name;
      card.append(
        img,
        n('strong', `${w.name} (${'★'.repeat(row.level)})`),
        n('span', `${ownerName} · ${w.weaponType}`, 'gear-grade'),
        n(
          'p',
          row.status === 'unlocked'
            ? 'Mở khóa Cổ Vật mới (1★)'
            : row.status === 'upgraded'
              ? `Trùng · Tự động tinh luyện lên ${row.level}★`
              : `Đã đạt 5★ · Hoàn ${row.refundSilver} bạc & +${row.refundOre} khoáng`,
          'gear-refund'
        )
      );
      history.append(card);
    }
    panel.append(history);
  }

  root.append(panel);
}

function renderEquipmentRefresh(app){app.world.render();}

export function renderChapterBosses(app,root){
 const s=app.model.session;if(s.storyProgress.storyRevision!==4)return;
 const panel=n('section',undefined,'panel');panel.id='chapter-boss-panel';panel.append(n('h2','Boss chương · ôn trận'),n('p','Mở sau khi hoàn thành chương. Đây là tập trận/hồi ức, không thay diễn biến truyện; kể cả khi đã trở về hiện đại. Mỗi boss có 2 lượt/ngày và được mua thêm 1 lượt với 60 bạc; đặt lại 00:00 giờ Việt Nam. Thua/rút lui vẫn tính lượt, tiếp tục bản lưu không trừ thêm. Thua không nhận thưởng. Thắng nhận XP, bạc và có cơ hội nhận đồ; lần đầu nhận đồ chắc chắn, các lần sau 45%.','hint'));
 const rates=n('details');rates.append(n('summary','Phẩm chất đồ boss và hướng cày'),n('p','Lần thắng đầu, kể cả trong chính truyện: Hiếm (chương 1–12), Xuất sắc (13–18), Trác việt (19–20). Những lần sau có 45% rơi đồ. Nếu rơi: trần Hiếm ở chương 1–4, trần Xuất sắc ở chương 5–10; từ chương 11 là Trác việt 3%, Xuất sắc 19,4%, Hiếm 42,68%, Thường 34,92%. Phần vượt trần dồn xuống trần; từ chương 15 phần Thường nâng thành Hiếm. Hơn cấp boss quá 2 cấp giảm XP/bạc 10% mỗi cấp, tối thiểu còn 10%; nút đã tính số nhận hiện tại. Không có tiền cọc.'));panel.append(rates);
 for(let c=1;c<=24;c++){
  const remaining=remainingEntries(s,'boss_'+c),available=chapterBossAvailable(s,c),wins=s.loot?.bossWins[c]??0,reward=chapterBossRewards(s,c),b=btn(`Chương ${c} · ${available?'Đấu boss':'Chưa mở'} · ${reward.xp} XP / ${reward.silver} bạc${wins?' · Thắng '+wins+' lần':''}`,()=>app.run(()=>{app.clearBattle();app.model.startChapterBoss(c);app.enterBattle();}),!available||remaining<=0||app.model.running||Boolean(s.storyProgress.pendingEncounter));b.dataset.chapterBoss=c;panel.append(b,n('span',`Còn ${remaining}/ngày`,'hint'));if(available&&remaining===0&&!s.adventure.daily.entryPurchases?.['boss_'+c])panel.append(btn('Mua thêm 1 lượt · 60 bạc',()=>app.run(()=>{app.model.buyDungeonEntry('boss_'+c);app.world.render();}),count(s,'silver')<EXTRA_ENTRY_PRICE));
 }root.append(panel);
}
