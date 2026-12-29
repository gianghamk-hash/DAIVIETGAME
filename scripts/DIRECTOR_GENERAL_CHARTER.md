# GIÁM ĐỐC KIỂM DUYỆT — BỘ QUY TẮC CHUẨN BẮT BUỘC (`DAIVIETGAME`)

Mọi bản cập nhật của **DAIVIETGAME** trước khi đóng gói ZIP gửi người chơi **BẮT BUỘC** phải chạy qua Cổng Kiểm Duyệt Xuất Bản (`node scripts/release_gate.mjs`) và đạt **20/20 bộ kiểm thử — 0 lỗi, 0 cảnh báo**.

## 1. Hệ Thống Đạo Diễn 4 Tầng (Suite 19 & 20)
- **530 Trợ Lý Đạo Diễn Hồi (`EAD_<epId>`):** 1 trợ lý riêng cho mỗi hồi — lo sắc thái cảnh, đội hình, hướng nhìn, đạo cụ hiện trường.
- **29 Đạo Diễn Chương (`CD_CH01..28`, `CD_CH21_5`):** 1 đạo diễn riêng cho mỗi chương — giữ mạch chương, không khí, ánh sáng, luân chuyển map nhỏ.
- **10 Tổng Đạo Diễn Khối 3 Chương (`TCD_01..10`):** rà soát từng cụm 3 chương và **tự sửa lỗi tức thì** (kẹt tường, trùng chỗ spawn `< 75px`, Trần Phong đè NPC `< 65px`, nhân vật spoil sớm).
- **Giám Đốc Kiểm Duyệt (`qa_debug_assistant.mjs` + `release_gate.mjs`):** duyệt toàn bộ 20 bộ kiểm thử; còn dù chỉ 1 lỗi/cảnh báo sẽ **TỪ CHỐI XUẤT BẢN** và yêu cầu làm lại ngay.

## 2. Góc Nhìn Bản Đồ & Phân Bổ Không Gian (Suite 3, 19, 20)
- **Góc nhìn 3/4 xiên (~40–45°):** mọi bản đồ mới (kể cả nội thất như Phòng Giam `map_r3_prison.webp`) phải khớp góc nhìn 3/4 với nhân vật chibi đứng; **cấm** bản đồ nhìn thẳng 90° từ trên xuống.
- **0 điểm kẹt tường & 0 trùng NPC:** mọi NPC, cổng dịch chuyển, vật cản đi lại phải nằm trong đa giác hợp lệ; không để trùng NPC cùng nhân vật ở 2 cảnh kề nhau (như Thợ Bảy).
- **Chống spawn dính một chỗ (`consecutiveSameSpotSpawns = 0`):** hai hồi liên tiếp trên cùng bản đồ không được spawn NPC chính cách nhau `< 60px`.
- **Chuyển cảnh thông minh (`src/main.js`):** map nhỏ trong cùng vùng giữ người chơi đi qua cổng kế bên; hồi chuyển sang vùng khác tự động chuyển cảnh mượt kèm thông báo tên địa điểm.

## 3. Đồng Hành Cốt Truyện & Hội Thoại Tiến Triển (Suite 14, 15, 16, 18, 20)
- **Trần Phong độc hành mặc định ngoài bản đồ:** TUYỆT ĐỐI không kéo đội hình ra trận (`save.battleSquad`) đi theo ngoài bản đồ thế giới; chỉ đồng hành theo đúng mạch cốt truyện (`Kha Vân, Thanh Lan, Mộc An, Mai Tước, Lôi Nam`) mới đi cùng.
- **Chống rung lắc / nhảy loạn quanh lửa trại (`followerLateJitterPx = 0`).**
- **Hội thoại đầy đặn theo tiến độ cốt truyện (`MaiTuocPhongBanter100.js`):** tối thiểu **100** hội thoại Trần Phong ↔ Mai Tước, **24** hội thoại bộ ba Trần Phong · Lôi Nam · Mai Tước, và **16** hội thoại đồng hành cốt truyện.
- **0 spoil sớm, 0 sai giới tính/xưng hô, 0 văn mẫu/placeholder, 87/87 nhân vật thoại có đúng chân dung.**

## 4. Giao Diện Di Động, Kho Tướng AFK & PWA (Suite 2, 15, 16, 20)
- **0 emoji hình vẽ** trong toàn bộ UI game (`emojiHits = 0`).
- **Không bị thanh điều hướng 3 nút Android che nút thao tác** (`safe-area-inset-bottom` + đệm đáy trong `css/game.css`).
- **Kho Tướng phong cách AFK Arena (`RosterAfkView.js`):** lưới thẻ có khung 5 cấp phẩm chất, lọc vai trò/môn phái, modal chi tiết diễn hoạt toàn bộ sprite nhân vật + hình ảnh chiêu thức & tuyệt kỹ.
- **Cài đặt được thành ứng dụng Chrome PWA:** đủ icon `192×192`, `512×512`, `manifest.webmanifest`, `sw.js` có `fetch` listener và cache đủ 100% tài nguyên.

## 5. Chiến Đấu, Cân Bằng & Khởi Động (Suite 12, 13, 17)
- Mô phỏng chiến đấu thực tế 4 trận mốc không lỗi, kiểm thử 3 chế độ khởi động (`bootModesPassed = 3`), mô phỏng kinh tế Bạc/XP 28 chương cân bằng, **0 softlock**.
