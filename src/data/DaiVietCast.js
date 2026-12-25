import { effectiveTier } from './ProgressionBalance.js';
import {storyRecruit7} from './Recruitment7.js';
import {deepFreeze} from './DataUtils.js';
import {heroText} from './HeroIdentity.js';
import {EXPANSION_CAST,expansionAvailable} from './ExpansionCast.js';
import {EXTRA_44_STORY_CAST,EXTRA_44_PROGRESSIVE_ROLES,extra44Available} from './AllCompanionsStoryArcs.js';
const npc=(id)=>`assets/images/npcs/${id}.webp`;
const companion=(id)=>`assets/images/companions/${id}.webp`;
const rows=[
 ['kha_van','Kha Vân','kha_van','Người kiểm hội và võ quan giữ việc đối chiếu','npc'],
 ['quan_chu','Quán chủ','quan_chu','Chủ quán Rồng Lửa, người giữ chỗ ăn và việc làm','npc'],
 ['be_na','Bé Na','be_na','Con Vũ Bình, học chữ và giúp người đọc giấy','npc'],
 ['ba_tu','Bà Tư','ba_tu','Người trồng lúa, đại diện nhu cầu trả thóc và giữ giống','npc'],
 ['vu_binh','Vũ Bình','vu_binh','Người chép sổ phải đối diện phần trách nhiệm của mình','npc'],
 ['tay_sai','Hà Lập','tay_sai','Người vũ trang chặn đường theo lệnh tuyến hàng','npc'],
 ['dao_tinh','Đạo Tĩnh','dao_tinh','Chưởng môn Trúc Lâm – Võ Đang, dạy đạo hỏi và giữ tâm tĩnh','npc'],
 ['tho_bay','Thợ Bảy','tho_bay','Người thợ kiểm vật liệu, sửa đồ và giữ quyền dừng lô lỗi','npc'],
 ['son_quan','Sơn Quân','son_quan','Chưởng môn Hoa Lư – Thiếu Lâm, giữ cương kỷ và nghĩa đưa đủ người về','npc'],
 ['bach_son','Bạch Sơn','bach_son','Chưởng môn Tản Viên – Cái Bang, phóng khoáng giữ nền tảng và nghĩa khí','npc'],
 ['van_khach','Vân Khách','van_khach','Chưởng môn Vân Đồn – Đường Môn, tinh thông cơ quan, đường thư và lối rút','npc'],
 ['lien_su','Liên Sư','lien_su','Chưởng môn Thất Sơn – Nga Mi, y đức cứu người và giữ mạch linh dược','npc'],
 ['companion_03','Thanh Lan','companion_03','Y sinh Thất Sơn theo dõi đối luyện, bảo vệ người có quyền nghỉ','companion'],
 ['companion_23','Mộc An','companion_23','Bạn học của Phong, cùng sửa lịch tập sau chấn thương','companion'],
 ['nguoi_danh_xe','Người đánh xe','nguoi_danh_xe','Người vận chuyển có thể xác nhận xe và phiếu hàng','npc'],
 ['nguoi_lai_do','Người lái đò','nguoi_lai_do','Người chỉ huy chuyến sông bằng hiểu biết con nước','npc'],
 ['companion_08','Mai Tước','companion_08','Người điều tuyến Vân Đồn, học minh bạch và nhận trách nhiệm với gia đình','companion'],
 ['do_mau','Đỗ Mậu','do_mau','Quan kho phải trả lời về những lệnh đã ký','npc'],
 ['trinh_nghiem','Trịnh Nghiêm','trinh_nghiem','Chủ Vạn Lợi, dùng nỗi sợ thiếu đói để biện hộ việc nắm đường lương','npc'],
 ['companion_01','Lôi Nam','companion_01','Người giữ bến có nỗi sợ bỏ người, học cách về cùng đội','companion'],
 ['nguoi_phu','Người phu','nguoi_phu','Người làm công có quyền đòi phần thiếu và chọn mức tham gia','npc'],
 ['companion_07','Ngô Sách','companion_07','Người giữ lịch trời Hải Vân, phân biệt quan sát với điều mong thấy','companion'],
 ['companion_10','Bách Bộ','companion_10','Người dạy cung, giữ giới hạn tầm bắn và quyền hạ cung','companion'],
 ['cam_tu','Cẩm Tú','cam_tu','Người tổ chức tín hiệu, tìm thân nhân và giữ công thợ sân khấu','npc'],
 ['cao_le','Cao Lệ','doc_le','Tướng xâm lược đánh đường lương, phải trả lời về lệnh của mình','npc'],
 ['luc_thu','Lục Thư','thu_lai','Người chép sổ để lại bản sao; cái chết mở oan án kho Đông','npc'],
 ['huyen_co_tu','Huyền Cơ Tử','huyen_co_tu','Kỳ nhân cổ trận nắm bí mật Ngũ Hành Mật Ấn và cổng Huyết Nguyệt','npc'],
 ['nguyet_linh','Nguyệt Linh','nguyet_linh','Thánh nữ canh Đàn Huyết Nguyệt ở Hải Vân, cảm ứng linh mạch','npc'],
 ['huyet_sat','Huyết Sát Tôn Giả','huyet_sat','Đại hộ pháp Hắc Ảnh Minh luyện Huyết Nguyệt Ma Công','npc'],
 ['thiet_dien_quy','Thiết Diện Quỷ','thiet_dien_quy','Đô thống tiên phong Cao Lệ cầm trọng đao Hắc Lôi, kẻ thù cũ của Lôi Nam','npc']
];
export const DAI_VIET_CAST=deepFreeze([...rows.map(([id,name,assetId,role,kind])=>({id,name,assetId,role,portrait:kind==='npc'?npc(assetId):companion(assetId),kind})),...EXPANSION_CAST.map(p=>({...p,assetId:p.id,role:p.bio,kind:'companion'})),...EXTRA_44_STORY_CAST]);
export const DAI_VIET_CAST_BY_ID=deepFreeze(Object.fromEntries(DAI_VIET_CAST.map(p=>[p.id,p])));
export const DAI_VIET_CAST_BY_NAME=deepFreeze(Object.fromEntries(DAI_VIET_CAST.map(p=>[p.name,p])));
export const PLOT_COMPANIONS=deepFreeze(['companion_23','companion_08','companion_01','companion_07','companion_10']);
export const PLOT_UNLOCKS=deepFreeze({companion_23:'D04H20',companion_08:'D05H10',companion_01:'D07H20',companion_10:'D12H18',companion_07:'D15H03'});
export const isDaiViet=session=>session?.storyProgress?.storyRevision===4;
function namedSkills(id,skills){return skills;}
export function storyPerson(session,person){if(person)person={...person,tier:effectiveTier(session,person),level:session.hero.level};const p=DAI_VIET_CAST_BY_ID[person?.id];return isDaiViet(session)&&p?({...person,name:p.name,portrait:p.portrait,skills:namedSkills(person.id,person.skills),storyRole:heroText(p.role,session),biography:heroText(person.biography??p.role,session),recruitment:{...person.recruitment,description:PLOT_COMPANIONS.includes(p.id)?'Tham gia theo diễn biến chính truyện; không cần trả phí mời lại.':person.recruitment?.description}}):person;}
export function storyPoolAllows(session,id){return (!storyRecruit7(id)||!isDaiViet(session))&&expansionAvailable(session,id)&&extra44Available(session,id)&&(!isDaiViet(session)||!PLOT_COMPANIONS.includes(id)||session.party.unlocked.includes(id));}
export function applyDaiVietName(unit){const p=DAI_VIET_CAST_BY_ID[unit.templateId??unit.id];if(p){unit.name=p.name;unit.portrait=p.portrait;unit.storyActorId=p.id;unit.canon='dai-viet';unit.skills=namedSkills(p.id,unit.skills);}return unit;}

const PROGRESSIVE_ROLES = deepFreeze({
  ...EXTRA_44_PROGRESSIVE_ROLES,
  son_quan: [[1,14,'Chưởng môn Hoa Lư – Thiếu Lâm · Ngũ Đại Võ Viện'],[15,15,'Chưởng môn Hoa Lư · Tử thủ ải Đá biên thùy'],[16,24,'Cố Chưởng môn Hoa Lư · Bậc tiền bối mở Huyết Ấn hộ quốc']],
  dao_tinh: [[1,14,'Chưởng môn Trúc Lâm – Võ Đang · Ngũ Đại Võ Viện'],[15,15,'Chưởng môn Trúc Lâm · Cơ động yểm trợ tuyến biên ải'],[16,24,'Cố Chưởng môn Trúc Lâm · Bậc tiền bối mở Huyết Ấn hộ quốc']],
  bach_son: [[1,14,'Chưởng môn Tản Viên – Cái Bang · Ngũ Đại Võ Viện'],[15,15,'Chưởng môn Tản Viên · Trấn giữ dốc Thông biên giới'],[16,24,'Cố Chưởng môn Tản Viên · Bậc tiền bối mở Huyết Ấn hộ quốc']],
  lien_su: [[1,14,'Chưởng môn Thất Sơn – Nga Mi · Chưởng quản linh dược'],[15,15,'Chưởng môn Thất Sơn · Giữ trạm thuốc tiền phương'],[16,24,'Cố Chưởng môn Thất Sơn · Bậc tiền bối mở Huyết Ấn hộ quốc']],
  van_khach: [[1,14,'Chưởng môn Vân Đồn – Đường Môn · Giữ đường thư và cơ quan'],[15,15,'Chưởng môn Vân Đồn · Khóa tuyến sông biên ải'],[16,24,'Cố Chưởng môn Vân Đồn · Bậc tiền bối mở Huyết Ấn hộ quốc']],
  kha_van: [[1,4,'Kiểm sát viên Ngũ Đại Võ Viện · Giữ quy củ sát hạch'],[5,13,'Võ quan Kiểm sát Thăng Long · Điều tra án Kho Đông'],[14,22,'Chỉ huy phối hợp · Giữ tuyến luật pháp & hậu cần thời chiến'],[23,24,'Đại biểu chấp chính · Giữ trật tự Đại Việt hậu chiến']],
  companion_08: [[1,5,'Nữ hiệp áo đỏ Vân Đồn · Truy tìm sự thật gia đình'],[6,13,'Đồng hành Vân Đồn · Phá án Thăng Long & truy dấu Vạn Lợi'],[14,22,'Phó tướng hậu cần Thiết Giáp Quân · Cắt tuyến sông địch'],[23,24,'Người gầy dựng tuyến thuyền Vân Đồn · Đồng hành tri kỷ']],
  companion_01: [[1,7,'Hào kiệt giữ bến Chương Dương · Mang nỗi oan mất lương'],[8,15,'Huynh đệ kết nghĩa Rồng Lửa · Xung phong tuyến đầu'],[16,22,'Đại tướng tiên phong Thiết Giáp Quân · Quyết đấu Thiết Diện Quỷ'],[23,24,'Hào kiệt đất Bắc · Giữ bình yên bến sông Đại Việt']],
  companion_23: [[1,4,'Bạn đồng môn tại Ngũ Viện · Khổ luyện vượt chấn thương'],[5,15,'Đồng hành trẻ · Sát cánh cùng Trần Phong qua Thăng Long'],[16,24,'Cốt cán Thiết Giáp Quân · Điểm tựa vững vàng của cả đội']],
  companion_03: [[1,4,'Y sinh Thất Sơn · Chăm sóc thương tích khóa tân đệ tử'],[5,15,'Y sư tiền tuyến · Bảo vệ tính mạng đồng đội'],[16,24,'Trưởng ban y tế Thiết Giáp Quân · Cứu thương giữa chiến trận']],
  companion_07: [[1,14,'Thiên văn sư đỉnh Hải Vân · Giữ lịch chu kỳ Huyết Nguyệt'],[15,22,'Quân sư địa hình & khí tượng Thiết Giáp Quân'],[23,24,'Thiên văn sư cố vấn · Người chép sử kỷ nguyên mới']],
  companion_10: [[1,12,'Thần cung canh giữ đền cổ Hải Vân'],[13,22,'Xạ thủ chủ lực Thiết Giáp Quân · Phá sương Huyết Vụ'],[23,24,'Giáo đầu cung thủ · Giữ bình yên vùng biên']],
  vu_binh: [[1,7,'Người chép sổ tại quán Rồng Lửa · Cha của Bé Na'],[8,15,'Cựu thủ thư Vạn Lợi · Người giải mã mật đồ chuộc lỗi'],[16,24,'Thư ký hậu cần Thiết Giáp Quân · Công khai minh bạch sổ sách']],
  be_na: [[1,7,'Con gái Vũ Bình · Cô bé ham học chữ ở quán Rồng Lửa'],[8,15,'Trợ thủ nhỏ quán Rồng Lửa · Tiếp lửa tinh thần cho nhóm'],[16,24,'Cô bé hậu phương · Biểu tượng hy vọng của Thiết Giáp Quân']],
  luc_thu: [[1,4,'Người giữ sổ sách Mật Các Kho Đông Thăng Long'],[5,24,'Cố thủ thư Kho Đông · Người để lại bản sao vạch trần oan án']],
  do_mau: [[1,5,'Quan trấn quản kho lương Thăng Long'],[6,13,'Quan kho bị nghi vấn dính líu đường dây Vạn Lợi'],[14,24,'Cựu quan kho phải đối diện tội chứng cấu kết Vạn Lợi']],
  trinh_nghiem: [[1,8,'Minh chủ thương hội Vạn Lợi · Nắm đường lương kinh thành'],[9,13,'Chủ Vạn Lợi · Kẻ đứng sau mật khố vũ khí ngoại bang'],[14,21,'Kẻ phản quốc lộ mặt · Dẫn đường cho đại quân Cao Lệ'],[22,24,'Tội phạm phản quốc bị bắt sống tại cửa ải Chi Lăng']],
  cao_le: [[1,14,'Đại tướng ngoại bang · Đang tập kết quân ngoài biên giới'],[15,21,'Tổng soái quân xâm lược Cao Lệ · Ép tuyến biên ải'],[22,24,'Bại tướng cửa ải Chi Lăng · Kết thúc mộng xâm lăng']],
  huyen_co_tu: [[1,4,'Kỳ nhân cổ trận · Người phát hiện Lôi Quang trên tay Phong'],[5,15,'Ẩn sĩ truy tung Hắc Ảnh Minh và Ngũ Hành Mật Ấn'],[16,22,'Cố vấn trận pháp · Phá tà công Huyết Sát cùng Thiết Giáp Quân'],[23,24,'Kỳ nhân giữ bí mật cổ trận · Chứng nhân đêm Huyết Nguyệt']],
  nguyet_linh: [[1,11,'Thánh nữ bí ẩn trên đỉnh Hải Vân'],[12,16,'Thánh nữ canh Đàn Huyết Nguyệt · Nắm bí mật linh mạch'],[17,22,'Đồng minh Linh Điệp · Dẫn đường trinh sát đêm cho Thiết Giáp Quân'],[23,24,'Thánh nữ giữ cân bằng linh mạch Đại Việt']],
  huyet_sat: [[1,8,'Bóng áo đỏ bí ẩn của Hắc Ảnh Minh'],[9,20,'Đại hộ pháp Hắc Ảnh Minh · Kẻ săn Ngũ Hành Mật Ấn'],[21,24,'Đầu sỏ Huyết Nguyệt Ma Công · Bại trận trước Thiết Giáp Quân']],
  thiet_dien_quy: [[1,14,'Võ tướng đeo mặt nạ sắt · Kẻ thù xưa của Lôi Nam'],[15,21,'Đô thống tiên phong Cao Lệ cầm trọng đao Hắc Lôi'],[22,24,'Mãnh tướng thất bại dưới tay Lôi Nam tại Chi Lăng']],
  quan_chu: [[1,15,'Chủ quán Rồng Lửa · Chỗ dựa ấm áp đầu tiên của Trần Phong'],[16,24,'Người giữ bếp hậu phương · Nấu cơm nuôi quân Thiết Giáp']],
  tho_bay: [[1,15,'Thợ rèn kỳ cựu · Người rèn binh khí chuẩn mực'],[16,24,'Tổng công tượng Thiết Giáp Quân · Rèn khiên đồng khắc Hắc Lôi']],
  cam_tu: [[1,15,'Trưởng gánh hát giang hồ · Tinh thông tín hiệu sân khấu'],[16,24,'Chỉ huy nghi binh Thiết Giáp Quân · Tiếng chiêng làm rối loạn địch']]
});
export function characterStoryRole(personOrName, chapter = 1, session = null) {
  const person = typeof personOrName === 'string'
    ? (DAI_VIET_CAST_BY_ID[personOrName] ?? DAI_VIET_CAST_BY_NAME[personOrName])
    : personOrName;
  if (!person) return '';
  const ch = Math.max(1, Number(chapter ?? session?.storyProgress?.currentChapter ?? 1));
  const stages = PROGRESSIVE_ROLES[person.id];
  if (stages) {
    const match = stages.find(([lo, hi]) => ch >= lo && ch <= hi) ?? stages.at(-1);
    return heroText(match[2], session);
  }
  return heroText(person.role ?? '', session);
}
