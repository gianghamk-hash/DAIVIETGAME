import {MAX_AFFINITY7} from '../data/MaxAffinity7.js';
import {affinityMilestoneDetails} from '../data/AffinityMilestones.js';
import {COMPANIONS_BY_ID} from '../data/CompanionsData.js';
import {storyPerson,isDaiViet} from '../data/DaiVietCast.js';
import {acquisitionText7} from '../data/Recruitment7.js';
import {companionLifecycle} from '../data/CompanionLifecycleData.js';
import {Companion} from '../entities/Companion.js';
import {fighterKey,fighterURL,fighterUsesPortrait,fighterGrid} from '../data/PresentationData.js';
import {ELEMENTS} from '../data/StrategyData.js';
import {NPC_KITS7} from '../data/NPCKits7.js';
import {STORY_ACTORS7} from '../data/StoryActors7.js';
const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
export function appendDossier7(root,unit,session){
 const base=unit.canon==='dai-viet'&&unit.storyActorId&&!unit.storyActorId.startsWith('companion_')?null:COMPANIONS_BY_ID[unit.templateId??unit.id],person=base?storyPerson(session,base):unit;
 const section=node('section',undefined,'dossier7');let preview;
 const key=fighterKey(unit)??(base?base.id:null);
 const canFight=Boolean(unit.skills||base||NPC_KITS7[unit.assetId??unit.characterId??unit.id]||STORY_ACTORS7[unit.id]?.template);
 const portrait=fighterUsesPortrait(key);
 const grid=key?fighterGrid(key):{cols:3,rows:2,frames:6};
 const is12=!portrait&&grid.frames===12;
 const poses12=[
  ['Đứng 1',0,0,0],['Đứng 2',33.333,0,0],['Chạy 1',66.667,0,1],['Chạy 2',100,0,1],
  ['Ra chiêu',0,50,2],['Đánh thường',33.333,50,2],['Thu chiêu',66.667,50,2],['Gồng nộ',100,50,3],
  ['Tuyệt kỹ',0,100,3],['Hộ thể',33.333,100,0],['Trúng đòn',66.667,100,4],['Gục',100,100,5]
 ];
 const poses=portrait?[['Hơi thở',0,0,0],['Dịch chuyển',0,0,1],['Nghiêng người',0,0,2],['Nhịp nâng',0,0,3],['Giật mình',0,0,4],['Dừng',0,0,5]]:is12?poses12:canFight?[['Đứng',0,0,0],['Chạy',50,0,1],['Đánh thường',100,0,2],['Tuyệt kỹ',0,100,3],['Trúng đòn',50,100,4],['Gục',100,100,5]]:[['Đứng',0,0,0],['Bước đi',50,0,1],['Trò chuyện',100,0,2],['Giúp đỡ',0,100,3],['Ngạc nhiên',50,100,4],['Nghỉ ngơi',100,100,5]];
 if(key){const model=node('div',undefined,'model-preview7');model.dataset.motion='0';if(portrait){model.style.backgroundSize='contain';model.style.backgroundPosition='center';}else{model.style.backgroundSize=`${grid.cols*100}% ${grid.rows*100}%`;model.style.backgroundPosition='0% 0%';}model.setAttribute('role','img');model.setAttribute('aria-label','Mô hình '+unit.name);model.style.backgroundImage=`url("${fighterURL(key)}")`;const controls=node('div',undefined,'model-controls7'+(is12?' grid-12':''));for(const [pose,[label,x,y,motionIdx]]of poses.entries()){const b=node('button',label);b.type='button';if(pose===0)b.classList.add('is-active');b.onclick=()=>{model.style.backgroundPosition=portrait?'center':x+'% '+y+'%';model.dataset.pose=label;model.dataset.motion=String(motionIdx??pose);for(const ob of controls.querySelectorAll('button'))ob.classList.toggle('is-active',ob===b);};controls.append(b);}preview=node('details',undefined,'model-preview-panel7');preview.append(node('summary',portrait?'Chuyển động chân dung':is12?'Mô hình chuyển động · 12 tư thế':'Mô hình chuyển động · 6 tư thế'),model,controls);}
 if(base&&MAX_AFFINITY7[base.id]){const affinity=session.companionsAffinity?.[base.id]??0;for(const stage of affinityMilestoneDetails(base.id)){const active=affinity>=stage.at,card=node('article',undefined,stage.at===100?'max-affinity-card':'affinity-milestone-card');card.dataset.active=String(active);card.dataset.affinityId=base.id;card.dataset.milestone=String(stage.at);card.append(node('h3',stage.at+'/100 · '+stage.title),node('p',active?'Đã mở · '+stage.at+'/100':'Mở khi duyên phận đạt '+stage.at+'/100'),node('p',stage.description));section.append(card);}}
 if(base){section.append(node('p',person.biography,'dossier-bio7'));if(isDaiViet(session)){section.append(node('p','Nguồn sở hữu: '+acquisitionText7(base.id),'hint'));const lc=companionLifecycle(base.id);if(lc){const lcCard=node('article',undefined,'affinity-milestone-card');lcCard.append(node('h3','Hành trình gia nhập · '+lc.joinLabel),node('p','Lý do gia nhập: '+lc.joinReason),node('p','Mục đích đồng hành: '+lc.purpose),node('p',lc.departureStage+': '+lc.leaveReason));section.append(lcCard);}}}
 if(unit.id==='hero'&&isDaiViet(session))section.append(node('p','Một diễn viên đóng thế lạc đến Đại Việt sau tai nạn trường quay. Học võ để tự bảo vệ mình, rồi tìm hiểu đường lương bị chặn và tìm lối trở về.','dossier-bio7'));
 const stats=unit.stats??(base?new Companion(base.id,{level:session.hero.level,rank:session.party.ranks?.[base.id]}).stats:null);
 if(stats){section.append(node('h3','Chỉ số · cấp '+(unit.level??session.hero.level)),node('p',[['HP','maxHp'],['Ngoại công','physicalAtk'],['Nội công','magicalAtk'],['Ngoại phòng','physicalDef'],['Nội phòng','magicalDef'],['Tốc đánh','attackSpeed'],['Tầm đánh','attackRange']].filter(([,k])=>Number.isFinite(stats[k])).map(([label,k])=>label+' '+Number(stats[k].toFixed(2))).join(' · ')));}
 const element=unit.element??base?.element;
 if(element&&ELEMENTS[element]){const vulnerable=Object.entries(ELEMENTS).find(([,v])=>v.beats===element)?.[0];section.append(node('p',`Khắc ${ELEMENTS[ELEMENTS[element].beats].name}: +75% sát thương. Gặp ${ELEMENTS[vulnerable].name}: −40%. Mục tiêu khác, hồi máu và khiên giữ nguyên.`, 'counter-guide7'));}
 const skills=unit.stats?unit.skills:base?new Companion(base.id,{level:session.hero.level,rank:session.party.ranks?.[base.id]}).skills:unit.skills;
 if(skills)for(const[key,label]of [['autoAttack','Chiêu thường'],['ultimate','Tuyệt kỹ']]){const skill=skills[key];if(!skill)continue;const card=node('article',undefined,'skill-detail7');if(skill.icon){const im=node('img');im.className='skill-art7';im.src=new URL('../../'+skill.icon,import.meta.url).href;im.alt=skill.name;im.loading='lazy';card.append(im);}card.append(node('h3',label+' · '+skill.name),node('p',skill.description??'Chiêu cơ bản của nhân vật.'));section.append(card);}
 if(preview)section.append(preview);
 if(unit.inCombat){const details=node('details',undefined,'combat-dossier7');details.append(node('summary','Tiểu sử, chỉ số và hình kỹ năng'),section);root.append(details);}else root.append(section);
}
