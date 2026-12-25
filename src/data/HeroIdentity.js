import {SECTS} from './SectsData.js';
export const ENROLLMENT_QUEST='D02H10';
export const currentStory=s=>s?.storyProgress?.storyRevision===4;
export const hasEnrollment=s=>!currentStory(s)||s.storyProgress.completedQuests.includes(ENROLLMENT_QUEST);
export const sectReady=s=>Boolean(s?.hero?.sect)&&hasEnrollment(s);
export function storyHeroBuild(s){
 if(!currentStory(s)||hasEnrollment(s))return s.hero;
 // Older saves may already contain a build. Preserve it on disk, but the opening remains untrained.
 return {...s.hero,sect:null,allocatedSkills:[],freeSkillPoints:s.hero.level,equippedGear:{weapon:null,armor:null,accessory:null,helmet:null}};
}
export function heroAppearance(s,quest){
 if(!currentStory(s))return s?.hero?.sect??'VoDang';
 const q=quest??{chapter:s.storyProgress.currentChapter,episode:s.storyProgress.currentEpisode};
 const c=q.chapter??1,e=q.episode??1,home=(s.storyProgress.decisions.D23H18??s.storyProgress.decisions.D19H18)==='home';
 let stage=c===1&&e===1?'modern':c<2||(c===2&&e<=10)?'traveler':c>=23?'peace':c>=17||(c===16&&e===20)?'commander':c>=16?'grief':s.hero.sect??'traveler';
 if(home&&(c===24||(c===23&&e===20)))stage='modern';
 return {id:'hero',characterId:'hero_'+stage,sect:hasEnrollment(s)?s.hero.sect:null,portrait:`assets/images/hero/${stage}.webp`,storyStage:stage};
}
export function heroSectLabel(s){return sectReady(s)?SECTS[s.hero.sect]?.name??'Hiệp khách':'Chưa nhập môn';}
export function heroStoryTitle(s,chapterOverride=null){
 if(!currentStory(s))return heroSectLabel(s);
 const c=Number(chapterOverride??s?.storyProgress?.currentChapter??1);
 const sect=sectReady(s)?(SECTS[s.hero.sect]?.name??'Ngũ Viện'):null;
 if(c<=1)return 'Diễn viên đóng thế xuyên không · Quán Rồng Lửa';
 if(c===2)return sect?`Tân đệ tử ${sect} · Ngũ Đại Võ Viện`:'Thí sinh dự sát hạch Ngũ Đại Võ Viện';
 if(c<=4)return `${sect??'Tân đệ tử'} · Kỳ khổ luyện & khảo hạch hạ sơn`;
 if(c<=6)return `${sect??'Hiệp khách'} · Sứ giả Ngũ Viện phá án Thăng Long`;
 if(c<=9)return `${sect??'Hiệp khách'} · Kết nghĩa Rồng Lửa, truy vết Vạn Lợi`;
 if(c<=13)return `${sect??'Hiệp khách'} · Truy dấu Huyết Nguyệt tới Hải Vân`;
 if(c<=15)return `${sect??'Hiệp khách'} · Đại diện Ngũ Viện nơi biên ải`;
 if(c===16)return `${sect??'Hiệp khách'} · Người giữ hậu tuyến giữa bi thương`;
 if(c<=21)return `${sect??'Thống soái'} · Thống soái Thiết Giáp Quân`;
 if(c===22)return `${sect??'Thống soái'} · Tổng chỉ huy trận quyết chiến Chi Lăng`;
 if(c===23)return `${sect??'Hiệp khách'} · Người nắm giữ Ngũ Hành Mật Ấn`;
 return (s?.storyProgress?.decisions?.D23H18??s?.storyProgress?.decisions?.D19H18)==='home'
  ?'Hiệp khách trở về · Ký ức Đại Việt'
  :`${sect??'Hiệp khách'} · Người giữ lời thề hòa bình Đại Việt`;
}
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
export function heroText(text,s){
 if(!currentStory(s)||!s.hero?.name||typeof text!=='string')return text;
 const name=s.hero.name;
 // Protect a name already substituted (including a player's name containing "Phong").
 const preserved=['Truy Phong','Phong Trần Lãng Khách'];
 const aliases=[...new Set([name,...preserved,'Trần Phong','Phong'])].sort((a,b)=>b.length-a.length).map(escape).join('|');
 const pattern=new RegExp(`(?<![\\p{L}\\p{N}_])(?:${aliases})(?![\\p{L}\\p{N}_]| Nha)`,'gu');
 return text.replace(pattern,matched=>preserved.includes(matched)?matched:name);
}
export function heroLines(lines,s){
 if(!currentStory(s)||!s.hero?.name)return lines;
 return lines.map(([speaker,text,actor])=>actor==='hero'||speaker==='Trần Phong'?[s.hero.name,heroText(text,s),'hero']:[speaker,heroText(text,s)]);
}
export function personalizeStory(value,s){
 if(typeof value==='string')return heroText(value,s);
 if(Array.isArray(value))return value[0]==='Trần Phong'||value[2]==='hero'?heroLines([value],s)[0]:value.map(v=>personalizeStory(v,s));
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([key,v])=>[key,personalizeStory(v,s)]));
 return value;
}
