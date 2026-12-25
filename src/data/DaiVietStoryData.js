import { THINH_VO_QUESTS } from './ThinhVoChapter.js';
import { CHAPTER_25_QUESTS } from './dai-viet/chapter25.js';
import { CHAPTERS_26_TO_28_QUESTS } from './dai-viet/chapters26to28.js';
import { STORY_BRANCH_CHOICES, STORY_CROSS_CHAPTER_CALLBACKS } from './StoryChoicesData.js';
import { karmaEndingEpilogue } from './KarmaTiersData.js';
import {storyRecruitAt7} from './Recruitment7.js';
import {combatFocused} from './CombatStory6.js';
import {connectChapter} from './StoryContinuity.js';
import c01 from './dai-viet/chapter01.js';
import c02 from './dai-viet/chapter02.js';
import c03 from './dai-viet/chapter03.js';
import c04 from './dai-viet/chapter04.js';
import c05 from './dai-viet/chapter05.js';
import c06 from './dai-viet/chapter06.js';
import c07 from './dai-viet/chapter07.js';
import c08 from './dai-viet/chapter08.js';
import c09 from './dai-viet/chapter09.js';
import c10 from './dai-viet/chapter10.js';
import c11 from './dai-viet/chapter11.js';
import c12 from './dai-viet/chapter12.js';
import c13 from './dai-viet/chapter13.js';
import c14 from './dai-viet/chapter14.js';
import c15 from './dai-viet/chapter15.js';
import c16 from './dai-viet/chapter16.js';
import c17 from './dai-viet/chapter17.js';
import c18 from './dai-viet/chapter18.js';
import c19 from './dai-viet/chapter19.js';
import c20 from './dai-viet/chapter20.js';
import c21 from './dai-viet/chapter21.js';
import c22 from './dai-viet/chapter22.js';
import c23 from './dai-viet/chapter23.js';
import c24 from './dai-viet/chapter24.js';
import home from './dai-viet/chapter24home.js';
import {deepFreeze} from './DataUtils.js';
import {stageCombat} from './DaiVietCombatStory.js';
import {enrichExpansion} from './ExpansionStory.js';
import {enrichAllCompanions} from './AllCompanionsStoryArcs.js';
import {personalizeStory} from './HeroIdentity.js';
export const DAI_VIET_CHAPTERS=deepFreeze([c01,c02,c03,c04,c05,c06,c07,c08,c09,c10,c11,c12,c13,c14,c15,c16,c17,c18,c19,c20,c21,c22,c23,c24]);
export const DAI_VIET_HOME_CHAPTER=deepFreeze(home);
export const DAI_VIET_REVISION=6;
export const episodeId=(c,e)=>`D${String(c).padStart(2,'0')}H${String(e).padStart(2,'0')}`;
const sceneNames=[
 'jianghu-village','willow_ferry','willow_ferry','u_minh','hoa_lu','hoa_lu','willow_ferry','jianghu-village','hoa_lu',
 'willow_ferry','willow_ferry','phong_nha','hoa_lu','binh_dinh','u_minh','u_minh','jianghu-village','u_minh',
 'u_minh','yen_tu','willow_ferry','yen_tu','yen_tu','jianghu-village'
];
const grantAt={'D04H20':'companion_23','D05H10':'companion_08','D07H20':'companion_01','D12H18':'companion_10','D15H03':'companion_07'};
const xpBudget=[260,360,500,650,850,1050,1250,1450,1650,1750,1850,2000,2050,2100,2200,2300,2300,2300,2300,2350,2400,2500,500,500];
const moneyBudget=[70,80,100,115,125,135,150,165,180,185,195,210,215,220,225,230,240,245,250,255,260,280,100,100];
const levels=[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24];
// Player-facing recaps describe what is known on entry, not the chapter's eventual outcome.
const briefs=[
 'Trần Phong — cascadeur MMA 26 tuổi — gặp tia sét cổ ngữ khi đóng thế trên vách núi Tây Bắc, rơi thẳng vào lễ khai hội Ngũ Đại Võ Viện và bị cuốn vào bí ẩn Mật Ấn Lôi Quang.',
 'Sau biến cố ở quán Rồng Lửa, Trần Phong tới sân Ngũ Đại Võ Viện dự kỳ sát hạch và tìm hiểu năm con đường võ học.',
 'Chính thức nhập môn, Trần Phong bước vào những tuần khổ luyện võ công cùng Thanh Lan, Tiểu Sáo, Thiết Yến và lần đầu chạm tới dấu vết của Ngũ Hành Mật Ấn.',
 'Kỳ khảo hạch hạ sơn bắt đầu! Trần Phong phải chứng minh bản lĩnh bảo vệ đồng đội để được xuống núi cùng Mộc An và A Lụa tiến về kinh thành Thăng Long.',
 'Đặt chân tới Thăng Long phồn hoa, Phong đụng độ cô nàng lanh lợi Mai Tước, kết giao Vệ Thanh và bất ngờ bị cuốn vào vụ sát hại Lục Thư giữa đêm.',
 'Để minh oan và tìm ra kẻ đứng sau Hắc Ảnh Minh, Phong, Mai Tước, Kha Vân và Thanh Tâm chạy đua với thời gian lần theo từng dấu vết trong thành.',
 'Đầu mối dẫn cả nhóm tới bến Chương Dương — nơi tráng sĩ côn pháp Lôi Nam đang bị vu oan và che giấu một nỗi đau quá khứ liên quan tới kẻ mang mặt nạ sắt.',
 'Sau khi gỡ oan ở bến sông, Phong, Mai Tước và Lôi Nam trở lại quán Rồng Lửa kết nghĩa đồng hành dưới sự chứng kiến của Kim Cang Thánh Mẫu.',
 'Cả nhóm đột kích mật khố thương hội Vạn Lợi ngoài thành Thăng Long, kết nạp Hùng Côn Đại Hiệp và phát hiện âm mưu đánh tráo lương thảo lẫn Mật Ấn.',
 'Mật thư dính bùn sông của Mộc An kéo cả nhóm ra bến ngoại ô giải cứu người bạn cũ, lần ra tuyến thuyền vũ khí lậu và lần đầu chạm trán sát khí lạnh lùng của đại tướng Cao Lệ.',
 'Cuộc rượt đuổi trên dòng sông Hồng đầy sóng gió cùng Truy Phong và Thiên Âm Thánh Sứ, lần đầu chạm trán trực diện đô thống Thiết Diện Quỷ.',
 'Hành trình dài ngày đưa nhóm tới đèo Hải Vân huyền bí — nơi Thánh Nữ Nguyệt Linh, thần tiễn Bách Bộ và quân sư Ngô Sách đang đối mặt Đàn Huyết Nguyệt của Huyết Sát Tôn Giả.',
 'Trên đường đưa đoàn nhân chứng về dự Đại Hội, Trần Phong nhận thiếp mời uống trà đêm của Trịnh Nghiêm để bước vào cuộc đấu lý nảy lửa, trước khi biến cố độc châm khiến Huyền Cơ Tử trọng thương rời tiền tuyến.',
 'Trở về Thăng Long dự Đại Hội Võ Lâm với đầy đủ nhân chứng và bằng chứng, nhóm Phong chuẩn bị vạch trần bộ mặt thật của Trịnh Nghiêm trước toàn thể võ lâm.',
 'Khói lửa bất ngờ bùng lên nơi biên ải phía Bắc! Đại quân Cao Lệ tràn qua cửa ải khi Huyền Cơ Tử còn dưỡng thương hậu phương, buộc Phong phải tự gánh trọng trách chỉ huy.',
 'Địch bất ngờ đổi hướng giữa màn Huyết Vụ dày đặc, đe dọa toàn tuyến rút quân. Năm vị Chưởng môn trực tiếp giữ các cửa hậu tuyến để mở lối sống cho thương binh.',
 'Giữa đống tro tàn hậu chiến, Trần Phong cùng Mai Tước, Lôi Nam, Thợ Bảy và các đồng đội bắt tay xây dựng Thiết Giáp Quân để chuẩn bị phản công.',
 'Cao Lệ tung kế ngược đốt kho lương giả nhử Thiết Giáp Quân vào Hẻm Núi Đỏ, buộc Nguyệt Linh phải đối diện lựa chọn khắc nghiệt nhất đời mình giữa lời thề môn phái và sinh tử đồng đội.',
 'Thiết Giáp Quân mở chiến dịch du kích đêm bằng tiếng chiêng nghi binh của Cẩm Tú và ánh sáng Linh Điệp của Nguyệt Linh, nhắm thẳng vào tuyến tiếp tế và Huyết Đàn tiền phương.',
 'Kho lương cạn đáy ngay trước thềm tổng tiến công; Mộc An dẫn đoàn dân quân vượt núi tiếp viện kịp thời, còn Huyền Cơ Tử trở lại trao trọn quyền chỉ huy cho Phong trước giờ phá ba tiền đồn Chi Lăng.',
 'Ba khoảng mở chiến lược vừa lộ diện! Thiết Giáp Quân chia ba mũi thủy – bộ – trung lộ đồng loạt tổng phản công, hạ Thiết Diện Quỷ và đánh trọng thương Huyết Sát Tôn Giả buộc lão rút về Chi Lăng.',
 'Cả đại tướng Cao Lệ, Huyết Sát Tôn Giả lẫn Trịnh Nghiêm cùng bị dồn vào tử địa Chi Lăng — nơi diễn ra trận quyết chiến cao trào kép định đoạt vận mệnh Đại Việt.',
 'Chiến tranh đã khép lại trong niềm thương tiếc năm vị Chưởng môn. Đêm Huyết Nguyệt trăm năm có một đang tới gần trên đỉnh Tây Bắc, đặt Trần Phong trước ngã rẽ lớn nhất đời mình.',
 'Trần Phong đã chọn ở lại Đại Việt. Giữa nhịp sống thanh bình đang hồi sinh, anh cùng những người bạn thân thiết bước tới chương cuối lắng đọng của hành trình.'
];
const BOSS_ENEMIES={
 D10H19:'cao_le',
 D11H19:'thiet_dien_quy',
 D12H19:'huyet_sat',
 D13H19:'trinh_nghiem',
 D17H19:'thiet_dien_quy',
 D18H19:'cao_le',
 D19H14:'huyet_sat',
 D20H19:'thiet_dien_quy',
 D21H09:'thiet_dien_quy',
 D21H14:'huyet_sat',
 D22H09:'thiet_dien_quy',
 D22H12:'trinh_nghiem',
 D22H13:'huyet_sat',
 D22H16:'cao_le'
};
export const DAI_VIET_QUESTS=deepFreeze(DAI_VIET_CHAPTERS.flatMap(c=>{
 const weights=c.scenes.map((_,i)=>c.battles.includes(i+1)?2:1),total=weights.reduce((a,b)=>a+b,0);
 const distribute=budget=>{const values=weights.map(w=>Math.floor(budget*w/total));values[19]+=budget-values.reduce((a,b)=>a+b,0);return values;};
 const xp=distribute(xpBudget[c.number-1]),silver=distribute(moneyBudget[c.number-1]);
 return c.scenes.map((scene,i)=>{
  const episode=i+1,id=episodeId(c.number,episode),battle=c.battles.includes(episode);
  const q={id,canon:'dai-viet',chapter:c.number,episode,chapterTitle:c.title,chapterGoal:c.goal,chapterSummary:c.summary,act:c.number<=4?1:c.number<=9?2:c.number<=15?3:c.number<=22?4:5,title:scene.title,location:c.place,level:levels[c.number-1],xp:Math.round(xp[i]*1.15),silver:Math.round(silver[i]*1.15),kind:battle?'battle':'story',boss:battle&&c.battles.at(-1)===episode,objectiveText:scene.objective,previous:i?c.scenes[i-1].lines[0][1]:c.number>1?DAI_VIET_CHAPTERS[c.number-2].bridge:'Trần Phong đang đóng một cảnh hành động ở hiện đại, chưa hề biết về Đại Việt.',lines:scene.lines,scene:sceneNames[c.number-1],choices:[{id:'continue',text:battle?'Thực hiện nhiệm vụ trận.':'Tiếp tục câu chuyện.',karma:0}],spotlights:[]};
  if(id==='D01H01'){q.location='Hiện đại · trường quay trên sườn núi';q.scene='modern';}
  q.chapterSummary=briefs[c.number-1];
  if(episode===20)q.flags={[`STORY_CHAPTER_${c.number}`]:true};
  if(battle){
   q.encounter=`dai_viet_${c.number}_${episode}`;
   q.guide=c.number<=4?'kha_van':c.number<=7?'companion_08':null;
   q.enemyId=BOSS_ENEMIES[id]??(c.number===7&&episode===5?'companion_01':c.number<=4?'kha_van':c.number>=15?'cao_le':'tay_sai');
   if(!BOSS_ENEMIES[id]&&(!q.boss||[15,16,17,18,19,20,21,22].includes(c.number))&&!(c.number===7&&episode===5))q.enemyId='tay_sai';
   if(c.number===1||(c.number===4&&episode===19))q.enemyId='tay_sai';
  }
  if(q.enemyId==='kha_van')q.guide='dao_tinh';
  if(grantAt[id])q.recruitCompanion=grantAt[id];
  if(id==='D22H15'){q.flags={...(q.flags??{}),SUPREME_ART_PHA_QUAN:true,SUPREME_ART_KIM_CANG:true};}
  if(id==='D22H16'){q.soloDuel=true;q.boss=true;q.enemyId='cao_le';}
  if(id==='D23H12')q.choices=[{id:'together',text:'Muốn thử tìm hiểu nhau và cùng bước tiếp một tương lai chung.',karma:0},{id:'friends',text:'Giữ tình bằng hữu tri kỷ và tôn trọng con đường riêng của nhau.',karma:0}];
  if(id==='D23H18')q.choices=[{id:'home',text:'Trở về hiện đại. Gặp lại mẹ; chia tay Đại Việt và khép lại cánh cổng Huyết Nguyệt.',karma:0},{id:'stay',text:'Ở lại Đại Việt. Gắn bó cùng những người bạn vào sinh ra tử trên mảnh đất này.',karma:0}];
  if(id==='D24H20'){q.flags={...(q.flags??{}),STORY_CHAPTER_24:true};}
  const recruit=storyRecruitAt7(id);if(recruit)q.recruitCompanion=recruit.id;
  const cleanMd=v=>typeof v==='string'?v.replace(/\*\*([^*]+)\*\*/g,'$1').replace(/\*([^*]+)\*/g,'$1').replace(/\*/g,''):v;
  const built=enrichAllCompanions(combatFocused(enrichExpansion(connectChapter(stageCombat(q)))));
  if(STORY_BRANCH_CHOICES[id])built.choices=STORY_BRANCH_CHOICES[id].map(c=>({...c}));
  built.title=cleanMd(built.title);
  built.objectiveText=cleanMd(built.objectiveText);
  if(Array.isArray(built.lines))built.lines=built.lines.map(l=>[cleanMd(l[0]),cleanMd(l[1]),...l.slice(2)]);
  if(Array.isArray(built.aftermath))built.aftermath=built.aftermath.map(l=>[cleanMd(l[0]),cleanMd(l[1]),...l.slice(2)]);
  if(Array.isArray(built.fullLines))built.fullLines=built.fullLines.map(l=>[cleanMd(l[0]),cleanMd(l[1]),...l.slice(2)]);
  if(Array.isArray(built.fullAftermath))built.fullAftermath=built.fullAftermath.map(l=>[cleanMd(l[0]),cleanMd(l[1]),...l.slice(2)]);
  return built;
 });
}).flatMap(q => q.id === 'D21H20' ? [q, ...THINH_VO_QUESTS.map(enrichAllCompanions)] : q.id === 'D24H20' ? [q, ...CHAPTER_25_QUESTS, ...CHAPTERS_26_TO_28_QUESTS] : [q]));
export const MAX_STORY_CHAPTER=Math.max(...DAI_VIET_QUESTS.map(q=>Math.floor(q.chapter)));
export const TOTAL_STORY_CHAPTERS=new Set(DAI_VIET_QUESTS.map(q=>q.chapter)).size;
export const ALL_DAI_VIET_CHAPTERS=deepFreeze(Array.from(DAI_VIET_QUESTS.reduce((map,q)=>{
 if(!map.has(q.chapter))map.set(q.chapter,{number:q.chapter,title:q.chapterTitle,goal:q.chapterGoal,summary:q.chapterSummary,place:q.location});
 return map;
},new Map()).values()));
export const DAI_VIET_BY_ID=deepFreeze(Object.fromEntries(DAI_VIET_QUESTS.map(q=>[q.id,q])));
const returns={
 D23H19:{title:'Một bước qua ánh sáng Huyết Nguyệt',lines:[['Người kể','Trần Phong hít một hơi thật sâu, siết chặt chiếc bật lửa Zippo và những lá thư kỷ niệm trong tay. Anh đã chọn trở về hiện đại để gặp lại mẹ — không kéo ai đi cùng, chỉ trao cho Mai Tước và Lôi Nam cái ôm tạm biệt ấm áp nhất trước khi bước qua mép sáng bạc.'],['Trần Phong','Cảm ơn mọi người vì cả một năm thanh xuân rực rỡ nhất đời ta! Hãy sống thật hạnh phúc ở Đại Việt nhé!'],['Mai Tước','Huynh cũng thế! Về tới nơi nhớ ăn một bữa cơm thật ngon với mẹ đấy!'],['Lôi Nam','Đi mạnh khỏe nhé người anh em! Quán Rồng Lửa mãi giữ một chỗ trống cho đệ!']],objective:'Bước qua Cổng Huyết Nguyệt theo lựa chọn trở về hiện đại.'},
 D23H20:{title:'Ánh trăng chia đôi hai thế giới',lines:[['Người kể','Cột sáng Huyết Nguyệt khép lại trong làn mưa đốm sáng lấp lánh, năm mảnh Mật Ấn hóa thành đá thường. Trên đỉnh Tây Bắc, Mai Tước, Lôi Nam và Huyền Cơ Tử mỉm cười xuống núi tiếp tục cuộc sống mới; còn bên kia ranh giới thời không, Trần Phong nghe thấy tiếng gọi quen thuộc giữa ánh đèn trường quay hiện đại.'],['Mai Tước','Cánh cổng đóng rồi. Chúng ta về Thăng Long thôi, còn cả một tương lai phía trước đang chờ!'],['Lôi Nam','Đi thôi! Bữa nay ta khao cả nhóm một chầu cơm rượu quán Rồng Lửa mừng Phong về nhà!'],['Trần Phong','(Mở mắt giữa sườn đồi hiện đại) Cho tôi mượn điện thoại... tôi muốn gọi về cho mẹ ngay bây giờ!']],objective:'Mở ra hậu truyện song song giữa hiện đại và Đại Việt.'}
};
function resolveRawDaiVietQuest(q,session){
 if(q?.canon!=='dai-viet')return q;
 const returning=session.storyProgress.decisions.D23H18==='home';
 if(returning&&returns[q.id]){const{objective,...scene}=returns[q.id];return{...q,...scene,objectiveText:objective};}
 if(returning&&q.chapter===24){const scene=home.scenes[q.episode-1],ancient=[4,7,8,10,12,15,17].includes(q.episode);const isHomeEnd=q.episode===20;return{...q,title:scene.title,chapterTitle:home.title,chapterSummary:home.summary,chapterGoal:home.goal,location:q.episode===19?'Hai thế giới · hai bữa cơm':ancient?'Đại Việt · sau đêm Huyết Nguyệt':'Hiện đại · sau ngày trở về',scene:ancient?'jianghu-village':'modern',lines:scene.lines,objectiveText:scene.objective,ending:isHomeEnd,kind:isHomeEnd?'ending':q.kind,choices:isHomeEnd?[]:q.choices,previous:q.episode===1?returns.D23H20.lines[0][1]:home.scenes[q.episode-2].lines[0][1]};}
 return q;
}
export function resolveDaiVietQuest(q,session){
 if(q?.canon!=='dai-viet')return q;
 let resolved=resolveRawDaiVietQuest(q,session);
 if(session.storyProgress.decisions.D23H18==='home'&&(q.chapter===24||q.chapter===23&&q.episode>=19)){
  const original=resolved.lines;
  resolved={...resolved,fullLines:original,fullAftermath:null,lines:original};
  if(q.encounter)resolved={...resolved,combatContext:'memory',lines:[['Người kể',`Hồi ức chiến đấu — ${resolved.title}: Một mảnh ký ức rực lửa từ Đại Việt ùa về trong tâm trí Trần Phong.`],['Trần Phong','Những bài học và đồng đội năm đó vẫn luôn sống mãi trong mình.']],aftermath:original,fullAftermath:original,fullLines:[['Người kể','Ôn lại một trận đánh kỷ niệm ở Đại Việt; kết quả không đổi lựa chọn trở về hiện đại.']]};
 }
 return personalizeStory(resolved,session);
}
export function daiVietLines(quest,session){
 const q=resolveDaiVietQuest(quest,session),lines=q.lines.map(l=>[...l]);
 const decisions=session?.storyProgress?.decisions??{};
 for(const cb of STORY_CROSS_CHAPTER_CALLBACKS){
  if(cb.targetQuestId!==q.id)continue;
  if(cb.requireStayBranch&&decisions.D23H18==='home')continue;
  const chosen=decisions[cb.sourceQuestId];
  if(chosen&&cb.textByChoice?.[chosen]){
   lines.push([cb.speaker,cb.textByChoice[chosen]]);
  }
 }
 if(q.chapter===24&&decisions.D23H18!=='home'&&[3,13].includes(q.episode)){
  const romance=decisions.D23H12==='together';
  lines.push(['Mai Tước',romance?'Ta đã đồng ý đi cùng huynh rồi đấy nhé, đừng có mà mải mê việc công quên mất lời hẹn đi ngắm trăng với ta!':'Giữ tình tri kỷ thế này thật thoải mái — hai ta cứ tự do sống đời mình và luôn đứng sau lưng ủng hộ nhau nhé!']);
 }
 return lines;
}
export function endingLinesWithKarma(ending,session){
 if(!ending?.lines)return [];
 const karma=session?.storyProgress?.karmaScore??0;
 return [...ending.lines,...karmaEndingEpilogue(ending.id,karma)];
}
export const DAI_VIET_ENDINGS=deepFreeze([
 {id:'home',name:'Trở về · Người giữ hai mái nhà',requirement:'Đã chọn trở về hiện đại ở chương 23.',description:'Đoàn tụ với gia đình ở hiện đại, sống trưởng thành hơn và lưu giữ mãi ký ức đẹp về Đại Việt.',lines:[['Người kể','Trần Phong trở về hiện đại, bù đắp cho mẹ những bữa cơm từng lỡ hẹn và sống trọn vẹn bằng bản lĩnh đã rèn giũa nơi đất Đại Việt. Ở thế giới bên kia, Mai Tước, Lôi Nam và Ngũ Viện tiếp tục viết nên một thời đại thái bình rực rỡ.'],['Trần Phong','Con ra ngay đây mẹ ơi! Lần này con sẽ không bao giờ để lời hẹn ấy bị bỏ quên nữa.']]},
 {id:'actor',name:'Trọng trách · Đại Tổng Quản Chấp Chính',requirement:'Đã chọn ở lại Đại Việt.',description:'Nhận trọng trách Đại Tổng Quản Chấp Chính dưới cơ chế giám sát minh bạch của Hội Đồng Ngũ Viện, mở ra kỷ nguyên thịnh trị mới.',lines:[['Người kể','Trần Phong nhận trọng trách Đại Tổng Quản Chấp Chính có nhiệm kỳ rõ ràng dưới sự giám sát minh bạch của Hội Đồng Ngũ Viện. Không chỉ giữ yên bờ cõi, anh còn đưa Đại Việt bước vào thời kỳ thái bình, công bằng và ấm no.'],['Mai Tước','Thương Hội Sông Hồng luôn sẵn sàng đồng hành cùng Hội Đồng — nhưng chuyện riêng thì Đại Tổng Quản vẫn phải nghe lời ta đấy nhé!'],['Lôi Nam','Làm quan lớn hay làm tướng thì cũng nhớ ghé quán Rồng Lửa ăn cơm cá kho với anh em đều đặn đấy!'],['Trần Phong','Yên tâm! Ngày mai họp xong ta trốn ra quán ngồi với mọi người ngay!']]},
 {id:'justice',name:'Trao quyền · Hiệp Khách Tự Do',requirement:'Đã chọn ở lại Đại Việt.',description:'Trao quyền trị quốc cho Hội Đồng Ngũ Viện, tự do hành hiệp bảo vệ công lý khắp bốn phương.',lines:[['Người kể','Trần Phong mỉm cười trao lại quyền chấp chính cho Hội Đồng Ngũ Viện có nhiệm kỳ rõ ràng, để chính mình trở lại làm một hiệp khách tự do chu du khắp Đại Việt, giúp đỡ dân lành và giữ trọn lời hứa với năm vị Chưởng môn.'],['Mai Tước','Thế này mới đúng chất Trần Phong mà ta quen chứ! Chuyến thuyền tới miền trong còn trống một chỗ cho huynh đấy!'],['Trần Phong','Đất nước đã có Hội Đồng vững vàng lo liệu rồi — giờ là lúc chúng ta đi ngắm trọn non sông Đại Việt!']]},
 {id:'retire',name:'Quán cũ · Một đời an yên',requirement:'Đã chọn ở lại Đại Việt.',description:'Bàn giao mọi chức vụ, trở về quán Rồng Lửa sống đời bình dị và truyền dạy võ học cho thế hệ trẻ.',lines:[['Người kể','Trần Phong bàn giao trọn vẹn quyền hành rồi trở về gắn bó với quán Rồng Lửa ấm áp, ban ngày phụ Bé Na dạy chữ và chỉ bảo võ nghệ cho lũ trẻ trong vùng, tối đến lại ngồi nâng chén cùng Quán chủ, Lôi Nam và Mai Tước.'],['Lôi Nam','Cơm quán Rồng Lửa từ ngày có đại hiệp Chi Lăng phụ bếp ngon hẳn lên đấy nhé!'],['Trần Phong','Haha, vào ngồi đi Lôi huynh — bữa nay ta khao cả bàn, không ghi sổ nợ nữa đâu!']]}
]);
