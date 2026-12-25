import {MAX_AFFINITY7} from '../data/MaxAffinity7.js';
import {storyPerson} from '../data/DaiVietCast.js';
import {icon} from './Visuals.js';
import {sectBonuses} from '../data/StrategyData.js';
import {getActiveSynergies} from '../data/SynergiesData.js';
import {getActiveBondCombos, getPotentialBondCombos} from '../data/BondCombosData.js';
import {SECTS} from '../data/SectsData.js';
import {COMPANIONS_BY_ID} from '../data/CompanionsData.js';
import {storyHeroBuild} from '../data/HeroIdentity.js';

export function teamEffects(session){
 const activeIds = session.party.active ?? [];
 const sects=[storyHeroBuild(session).sect,...activeIds.map(id=>session.adventure.tactics.affiliations[id]??COMPANIONS_BY_ID[id]?.sect)].filter(Boolean);
 const names={ThieuLam:'khiên vào trận',VoDang:'tích nội lực',CaiBang:'sát thương',NgaMi:'hiệu quả hồi máu',DuongMon:'sát thương'};
 const combos = getActiveBondCombos(activeIds).map(c => {
   const pA = COMPANIONS_BY_ID[c.pair[0]] ? storyPerson(session, COMPANIONS_BY_ID[c.pair[0]]).name : c.pair[0];
   const pB = COMPANIONS_BY_ID[c.pair[1]] ? storyPerson(session, COMPANIONS_BY_ID[c.pair[1]]).name : c.pair[1];
   return `✦ Hợp Kích · ${c.name} (${pA} × ${pB}): ${c.description}`;
 });
 return [
   ...combos,
   ...sectBonuses(sects).map(b=>`${SECTS[b.sect].name} ${b.count} người · ${b.tier===6?15:b.tier===4?10:5}% ${names[b.sect]}${b.sect==='DuongMon'?' × 0,7':''}`),
   ...getActiveSynergies(sects).map(v=>`${v.name}: ${v.description}`),
   ...activeIds.filter(id=>(session.companionsAffinity?.[id]??0)>=100&&MAX_AFFINITY7[id]).map(id=>`${storyPerson(session,COMPANIONS_BY_ID[id]).name} · ${MAX_AFFINITY7[id].name} (duyên phận 100/100)`)
 ];
}

export function mountTeamEffects(root,session){
 const box=document.createElement('details');box.className='team-effects';box.open=true;
 const effects=teamEffects(session),title=document.createElement('summary');
 title.textContent=`Hiệu ứng đội hình · ${effects.length} đã kích hoạt`;
 box.append(title);
 if(!effects.length){
   const p=document.createElement('p');
   p.textContent='Ghép từ 2 người cùng phái, phối phái tương trợ hoặc xếp cặp tướng có duyên phận để kích hoạt Hợp Kích.';
   box.append(p);
 }
 for(const effect of effects){
   const p=document.createElement('p');
   if(effect.startsWith('✦ Hợp Kích')) p.className='bond-combo-active';
   p.append(icon('check'),document.createTextNode(effect));
   box.append(p);
 }
 const hints = getPotentialBondCombos(session.party.active ?? [], session.party.unlocked ?? []).slice(0, 2);
 for(const h of hints){
   const present = COMPANIONS_BY_ID[h.presentId] ? storyPerson(session, COMPANIONS_BY_ID[h.presentId]).name : h.presentId;
   const missing = COMPANIONS_BY_ID[h.missingId] ? storyPerson(session, COMPANIONS_BY_ID[h.missingId]).name : h.missingId;
   const p=document.createElement('p');
   p.className='bond-combo-hint';
   p.textContent=`Gợi ý Hợp Kích: Xếp thêm ${missing} cùng ${present} để mở liên chiêu «${h.combo.name}».`;
   box.append(p);
 }
 root.append(box);return box;
}
