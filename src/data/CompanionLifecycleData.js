import { deepFreeze } from './DataUtils.js';
import { EXTRA_44_STORY_CAST, EXTRA_44_PROGRESSIVE_ROLES, extra44DebutQuest } from './AllCompanionsStoryArcs.js';
import { STORY_RECRUITS7 } from './Recruitment7.js';
import { EXPANSION_BY_ID } from './ExpansionCast.js';

const parseQuestLabel = (qid) => {
  const m = /^D(\d+)H(\d+)$/.exec(qid || '');
  return m ? `Chương ${Number(m[1])} · Hồi ${Number(m[2])}` : 'Chính truyện';
};

/**
 * Canonical join reasons, individual purposes, and departure / post-war arcs
 * for all 15 main story recruits + 2 expansion gacha heroes.
 */
export const STORY_COMPANION_LIFECYCLE = deepFreeze({
  companion_03: {
    joinQuest: 'D03H01',
    joinReason: 'Chứng kiến Trần Phong luyện tập quá sức tới chấn thương, Thanh Lan tình nguyện theo sát khóa tân đệ tử để giữ nhịp hồi phục an toàn.',
    purpose: 'Bảo vệ tính mạng và sức bền của đồng đội, giữ nguyên tắc y đạo không để ai phải đánh đổi thân thể vì nóng vội.',
    departureStage: 'Tạm tách hậu phương & Hậu truyện',
    leaveReason: 'Khi đội chia mũi ở các chiến dịch dài, nàng thường trực trạm cứu thương Thất Sơn; sau chiến thắng Chi Lăng trở về mở rộng y quán và đào tạo y sinh mới.'
  },
  companion_51: {
    joinQuest: 'D03H02',
    joinReason: 'Nhờ Trần Phong bảo vệ túi thư mật khi trạm giao liên bị chặn, Tiểu Sáo tin tưởng xin theo làm liên lạc viên cho nhóm.',
    purpose: 'Giữ đường báo tin thông suốt giữa Ngũ Viện, quán Rồng Lửa và tiền tuyến khi cờ hiệu bị làm giả.',
    departureStage: 'Hậu truyện — Trở về học chữ',
    leaveReason: 'Giữ đúng lời hứa ban đầu: sau khi chiến sự kết thúc, cậu trở về quán Rồng Lửa tiếp tục học chữ cùng Bé Na và phụ trách trạm thư dân sinh.'
  },
  companion_53: {
    joinQuest: 'D03H10',
    joinReason: 'Sau khi sát cánh chặn phục kích bảo vệ đoàn xe dược liệu Thất Sơn trên dốc hẹp, Thiết Yến nhận ra nhóm Phong biết trân trọng công sức người thợ.',
    purpose: 'Kiểm định binh khí, dựng tuyến chắn vững vàng và giữ quyền dừng mọi lô trang bị kém chất lượng.',
    departureStage: 'Hậu truyện — Về xưởng rèn',
    leaveReason: 'Hết chiến tranh, nàng quay về cùng Thợ Bảy dựng lại xưởng công tượng, truyền nghề kiểm vật liệu cho lớp thợ trẻ.'
  },
  companion_52: {
    joinQuest: 'D04H12',
    joinReason: 'Được nhóm Phong giúp dẹp toán côn đồ Vạn Lợi ép bến trước ngày hạ sơn, A Lụa tự nguyện dẫn đường thủy cho chuyến lên kinh.',
    purpose: 'Chỉ huy nhịp thuyền trên tuyến sông Hồng – Vân Đồn và bảo đảm không một người dân nào bị bỏ lại khỏi sổ chở.',
    departureStage: 'Hậu truyện — Giữ bến sông Hồng',
    leaveReason: 'Sau ngày khải hoàn, nàng không nhận chức quan mà cùng Mai Tước mở lại tuyến thuyền thương mại minh bạch trên sông Hồng.'
  },
  companion_23: {
    joinQuest: 'D04H20',
    joinReason: 'Cùng Trần Phong vượt qua kỳ khảo hạch hạ sơn sau khi tự điều chỉnh lại lịch tập chấn thương, Mộc An quyết định rời núi đồng hành lên Thăng Long.',
    purpose: 'Trở thành điểm tựa kiên định bên cánh sườn của Trần Phong, cùng bạn đồng môn đối diện những biến cố ngoài võ viện.',
    departureStage: 'Hậu truyện — Cốt cán Ngũ Viện',
    leaveReason: 'Hoàn thành chiến dịch Chi Lăng, Mộc An trở về Ngũ Đại Võ Viện trực tiếp giảng dạy khóa đệ tử mới theo giáo trình khoa học.'
  },
  companion_54: {
    joinQuest: 'D05H01',
    joinReason: 'Chứng kiến sự minh bạch của nhóm Phong ngay tại cửa thành Thăng Long, lính tuần trẻ Vệ Thanh xin đồng hành bảo vệ nhân chứng vụ án Kho Đông.',
    purpose: 'Giữ an toàn cho nhân chứng tới buổi đối chất công đường, đặt sự thật lên trên mệnh lệnh che đậy của quan trên.',
    departureStage: 'Hậu truyện — Giữ luật công đường',
    leaveReason: 'Khi án oan Kho Đông và tội phản quốc của Trịnh Nghiêm khép lại, Vệ Thanh trở lại đội tuần thành giữ gìn kỷ cương kinh kỳ.'
  },
  companion_08: {
    joinQuest: 'D05H10',
    joinReason: 'Sau khi cùng Trần Phong phá vòng vây Mật Các và thấy anh chọn giữ sự thật thay vì kết tội oan thương đội Vân Đồn, Mai Tước chính thức nhập đội.',
    purpose: 'Lần theo đường dây sổ sách Vạn Lợi để minh oan cho gia đình và cắt đứt nguồn tiếp tế ngầm cho ngoại bang.',
    departureStage: 'Hậu truyện — Thương Hội Sông Hồng',
    leaveReason: 'Nếu Phong trở về hiện đại, nàng tiếp quản Thương Hội Sông Hồng giữ vững lời hứa minh bạch; nếu Phong ở lại, nàng vẫn độc lập điều hành tuyến thương mại song hành cùng anh.'
  },
  companion_57: {
    joinQuest: 'D05H18',
    joinReason: 'Cháu gái cố thủ thư Lục Thư chấp thuận đồng hành sau khi Trần Phong cam kết giữ nguyên vẹn hòm thư nhà để tìm đúng hung thủ.',
    purpose: 'Truy ra kẻ chủ mưu thực sự đứng sau cái chết của Lục Thư, không chấp nhận bất kỳ lời minh oan qua loa nào.',
    departureStage: 'Hoàn thành lời thề — Rời đội hậu chiến',
    leaveReason: 'Nàng giao ước ngay từ đầu chỉ đi hết chặng phá án và trừng trị kẻ phản quốc; sau khi Trịnh Nghiêm đền tội, nàng trở về chăm lo từ đường họ Lục.'
  },
  companion_55: {
    joinQuest: 'D06H01',
    joinReason: 'Được Liên Sư cử tới hỗ trợ khám nghiệm vết độc vụ Kho Đông, Thanh Tâm gia nhập để ngăn tà dược Huyết Sa lan ra dân thường.',
    purpose: 'Phân định rạch ròi chứng cứ y học và duy trì ca trực cứu thương khoa học trên tuyến đường dài.',
    departureStage: 'Tạm tách luân phiên & Hậu truyện',
    leaveReason: 'Giữ nguyên tắc đổi ca để thầy thuốc không kiệt sức; sau chiến tranh trở về Thất Sơn biên soạn bộ dược thư giải độc.'
  },
  companion_01: {
    joinQuest: 'D07H20',
    joinReason: 'Sau khi được nhóm Phong gỡ oan lệnh bắt giả, cùng cứu dân bến Chương Dương khỏi trận hỏa công và xoa dịu vết sẹo Hắc Lôi, Lôi Nam tự nguyện gia nhập.',
    purpose: 'Kề vai cùng Phong và Mai Tước truy diệt Hắc Ảnh Minh, đồng thời trực tiếp thanh toán món nợ máu với Thiết Diện Quỷ.',
    departureStage: 'Hậu truyện — Về bến Chương Dương',
    leaveReason: 'Sau khi đập vỡ mặt nạ Thiết Diện Quỷ tại Chi Lăng và khép lại nợ cũ, ông trở về bến Chương Dương sửa mái nhà, chăm lo cho chị dâu và cháu nhỏ.'
  },
  companion_59: {
    joinQuest: 'D08H16',
    joinReason: 'Chứng kiến bộ ba Phong – Mai – Lôi lập lời kết nghĩa giữ quyền phản đối và cùng cứu người phu kho Vạn Lợi, Kim Cang Thánh Mẫu nhận lời xuất sơn một chặng.',
    purpose: 'Truyền dạy kỷ luật giữ đội hình sống sót cho Thiết Giáp Quân, không để lớp trẻ tự ý liều mạng vô ích.',
    departureStage: 'Hoàn thành truyền dạy — Rút về võ đường',
    leaveReason: 'Bà nói rõ không bỏ đời cũ để theo mãi một người: khi lớp trẻ đủ bản lĩnh giữ trật tự hậu chiến, bà trao lại sân tập và trở về ẩn cư.'
  },
  companion_58: {
    joinQuest: 'D09H11',
    joinReason: 'Bàng hoàng khi tự tay mở mật khố thấy vũ khí Cao Lệ trong những chuyến hàng mình từng áp tải cho Vạn Lợi, Hùng Côn Đại Hiệp quay đầu gia nhập.',
    purpose: 'Dùng cây thiết côn chặn chính đường dây cũ của Trịnh Nghiêm và bảo vệ sống nhân chứng để chuộc lỗi.',
    departureStage: 'Hoàn thành chuộc lỗi — Trình diện đoàn phu',
    leaveReason: 'Sau ngày giải phóng, ông giữ đúng lời hứa: tự nguyện rời vị trí tướng lĩnh để quay về đứng trước đoàn phu xe cũ nhận phần trách nhiệm của mình.'
  },
  companion_56: {
    joinQuest: 'D11H18',
    joinReason: 'Nhờ nhóm Phong mở lại ba chốt chặn trên tuyến sông Hồng – Hải Vân cho người làng trở về, Truy Phong xin gia nhập tổ trinh sát.',
    purpose: 'Đo đạc địa hình, phát hiện những khoảng trắng bị che giấu trên bản đồ và mở đường rút an toàn cho toàn quân.',
    departureStage: 'Hậu truyện — Vẽ lại bản đồ Đại Việt',
    leaveReason: 'Hòa bình lập lại, anh tiếp tục hành trình đo vẽ bản đồ các vùng núi biên viễn, bảo đảm không bản làng nào bị bỏ quên.'
  },
  companion_10: {
    joinQuest: 'D12H18',
    joinReason: 'Cảm phục tinh thần bảo vệ đài thiên văn và Đàn Huyết Nguyệt trên đỉnh Hải Vân trước Huyết Sát Tôn Giả, Thần Cung Bách Bộ xuống núi đồng hành.',
    purpose: 'Dùng mũi tên phá sương yểm trợ tầm xa cho Thiết Giáp Quân và giữ kỷ luật tầm bắn không làm hại dân thường.',
    departureStage: 'Hậu truyện — Giáo đầu vùng biên',
    leaveReason: 'Hoàn thành chiến dịch Chi Lăng, anh trở về huấn luyện đội cung thủ phòng thủ biên giới phía Bắc.'
  },
  companion_07: {
    joinQuest: 'D15H03',
    joinReason: 'Khi đại quân Cao Lệ tràn qua biên ải và màn sương Huyết Vụ làm rối loạn hướng quân, thiên văn sư Ngô Sách xuống núi hội quân ngay đầu chiến dịch.',
    purpose: 'Tính toán thiên thời, hướng gió và địa hình trận địa giúp Thiết Giáp Quân phá bẫy và chọn đúng thời điểm tổng phản công.',
    departureStage: 'Hậu truyện — Biên soạn chính sử',
    leaveReason: 'Chiến tranh kết thúc, ông trở về đài thiên văn Hải Vân và Hội Đồng Ngũ Viện chép lại chính sử kỷ nguyên mới.'
  },
  companion_60: {
    joinQuest: 'D11H01',
    joinReason: 'Gặp gỡ nhóm Phong trên tuyến sông Hồng khi trạm đèn nối thuyền bị thủy tặc đánh phá, Thiên Âm Thánh Sứ sẵn lòng tiếp ứng đường thủy.',
    purpose: 'Kết nối tín hiệu và điều phối nguồn lực giữa các mũi thuyền nhưng luôn tôn trọng quyết định của người lái đò tại chỗ.',
    departureStage: 'Hậu truyện — Nối tuyến thương cảng',
    leaveReason: 'Hòa bình lập lại, ông quay về phục hồi hệ thống hải đăng và trạm báo bão dọc cửa biển Vân Đồn.'
  },
  companion_61: {
    joinQuest: 'D12H10',
    joinReason: 'Chưởng môn Vân Đồn – Đường Môn ra tay dùng lưới Thiên Cơ Vạn Tiễn phá vòng phong tỏa bến cảng, mở cơ duyên chiêu mộ qua bản vẽ cơ quan.',
    purpose: 'Chứng minh cơ quan Đường Môn sinh ra để hộ quốc an dân, đồng thời truyền lại tinh hoa trận pháp cho hậu bối.',
    departureStage: 'Hy sinh cuối Chương 15 (Di nguyện cơ quan)',
    leaveReason: 'Cuối Chương 15, Vân Khách cùng bốn vị Chưởng môn tử thủ khóa tuyến sông biên ải và khai Huyết Ấn hộ quốc; từ Chương 16 trở đi chỉ còn di nguyện và tuyệt học Thiên Cơ đồng hành.'
  }
});

/**
 * Temporary story guest allies who fight alongside the hero for a specific arc
 * and explicitly leave the combat roster when their story duty concludes.
 */
export const GUEST_ALLY_LIFECYCLE = deepFreeze({
  kha_van: {
    id: 'kha_van',
    name: 'Kha Vân',
    joinQuest: 'D01H04',
    leaveQuest: 'D04H20',
    joinReason: 'Kiểm sát viên Ngũ Đại Võ Viện trực tiếp kèm cặp và bảo vệ tân đệ tử trong suốt giai đoạn nhập môn – khảo hạch (Chương 1–4).',
    purpose: 'Giữ kỷ luật đối luyện, kiểm chứng năng lực Trần Phong và bảo đảm an toàn cho khóa học trò trước khi hạ sơn.',
    leaveReason: 'Từ đầu Chương 5, Kha Vân trở về phủ Kiểm sát Thăng Long trực tiếp thụ lý hồ sơ án Kho Đông — chuyển sang phối hợp điều tra công đường thay vì theo đội đánh lẻ.'
  },
  five_masters: {
    id: 'five_masters',
    name: 'Ngũ Đại Chưởng Môn',
    joinQuest: 'D15H01',
    leaveQuest: 'D15H20',
    joinReason: 'Trước sức ép của đại quân Cao Lệ tại biên ải Chương 15, năm vị Chưởng môn đích thân xuất quan yểm trợ lớp trẻ mở đường rút.',
    purpose: 'Giữ vững năm cửa ải trọng yếu để bảo toàn lực lượng cho Thiết Giáp Quân và dân tị nạn.',
    leaveReason: 'Cuối Chương 15, cả năm vị Chưởng môn đồng loạt kích hoạt Huyết Ấn hộ quốc và hy sinh trên chiến trường — chính thức rời khỏi đội hình chiến đấu từ Chương 16.'
  }
});

const EXTRA_44_BY_ID = Object.fromEntries(EXTRA_44_STORY_CAST.map((c) => [c.id, c]));

/**
 * Returns complete lifecycle metadata (joinQuest, joinLabel, joinReason, purpose,
 * departureStage, leaveReason) for ANY of the 61 companions.
 */
export function companionLifecycle(id) {
  if (STORY_COMPANION_LIFECYCLE[id]) {
    const info = STORY_COMPANION_LIFECYCLE[id];
    const sr = STORY_RECRUITS7.find((p) => p.id === id);
    const exp = EXPANSION_BY_ID[id];
    const m = /^D(\d+)H(\d+)$/.exec(info.joinQuest || '');
    return {
      id,
      source: sr ? 'story' : 'gacha_expansion',
      joinQuest: info.joinQuest,
      joinChapter: m ? Number(m[1]) : (sr?.chapter ?? exp?.chapter ?? 1),
      joinLabel: parseQuestLabel(info.joinQuest),
      joinReason: info.joinReason,
      purpose: info.purpose,
      departureStage: info.departureStage,
      leaveReason: info.leaveReason
    };
  }
  const extra = EXTRA_44_BY_ID[id];
  if (extra) {
    const debut = extra44DebutQuest(id);
    const m = /^D(\d+)H(\d+)$/.exec(debut || '');
    const ch = m ? Number(m[1]) : 1;
    const stages = EXTRA_44_PROGRESSIVE_ROLES[id] ?? [];
    const postWar = stages.at(-1)?.[2] ?? '';
    return {
      id,
      source: 'gacha_story_gated',
      joinQuest: debut,
      joinChapter: ch,
      joinLabel: parseQuestLabel(debut),
      joinReason: `Gặp gỡ Trần Phong tại ${parseQuestLabel(debut)} trong chính truyện; từ mốc này có thể kết nghĩa tại Chiêu hiền quán.`,
      purpose: extra.role,
      departureStage: 'Hậu truyện — Đường riêng',
      leaveReason: postWar
        ? `Sau đại thắng Chi Lăng, nhân vật quay về gánh vác phần việc riêng: ${postWar}.`
        : 'Hoàn thành chiến dịch bảo vệ Đại Việt, nhân vật trở về tiếp tục công việc và chí hướng riêng.'
    };
  }
  return null;
}
