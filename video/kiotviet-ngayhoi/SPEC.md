# KiotViet × Ngày hội Đầu bếp Hà Nội lần 4 — Reel recap (Cùng sáng tạo)

Trạng thái: **Vòng 1 — chờ duyệt tóm tắt sản phẩm, bảng quyết định và kịch bản nháp.**
Chế độ video-shotcraft: Cùng sáng tạo (người dùng chọn). Nhạc nền: BGM có sẵn của skill (người dùng chọn).

## 1. Tóm tắt (Agent điền, chờ duyệt)

| Mục | Đề xuất của Agent | Căn cứ |
|---|---|---|
| Định vị | KiotViet: phần mềm và thiết bị quản lý bán hàng, **nhà tài trợ** Ngày hội Đầu bếp Hà Nội lần 4 | Poster nhà tài trợ (IMG_9390) có logo KiotViet; áo, tờ rơi "Mở quán – chọn KiotViet" |
| Chương trình | Ngày hội Đầu bếp Hà Nội lần 4 · 17/12/2026 · CTM Palace, 131 Nguyễn Phong Sắc · chủ đề "Cầu nối nguồn nhân lực đầu bếp và giải pháp công nghệ quản lý bếp – nhà hàng" · IIPC & HANTA tổ chức | Poster IMG_9390, IMG_9391 |
| Người xem | Chủ quán, bếp trưởng, quản lý nhà hàng (F&B) ở Hà Nội | Chủ đề sự kiện và khách ghé gian hàng |
| Mục đích video | Recap kể chuyện trên Reels/TikTok/Shorts: KiotViet có mặt, sẵn sàng, được giới đầu bếp quan tâm → liên hệ | Yêu cầu người dùng |
| Mạch truyện (đã chốt) | Thông tin chương trình → Set up thiết bị → Khách/đầu bếp ghé thăm → CTA | Yêu cầu người dùng |
| Thiết bị nhìn thấy trong cảnh quay | Máy POS D68 (chữ "D68 by KiotViet"), máy in hoá đơn, két tiền, màn hình QR, hộp loa KV66 | Khung hình IMG_1824, IMG_1723, IMG_1733 |
| Khung hình / thời lượng / ngôn ngữ | 1080×1920, 30fps, khoảng 42 giây, chữ tiếng Việt, không lồng tiếng | Reel; video gốc quay dọc |
| Âm thanh | BGM của skill, chuyển cảnh khớp nhịp + SFX; xuất 2 bản (có BGM / chỉ SFX) | Người dùng chọn; quy tắc skill |
| Dữ liệu | Chỉ dùng thông tin công khai trên poster và cảnh quay tại gian hàng. Không bịa con số (lượt khách, doanh số) | Quy tắc yt-script và video-shotcraft |
| Bộ nhận diện | Bộ KiotViet đã dùng ở các video trước: logo thật (mark/word/full), Be Vietnam Pro 500–900, xanh #006FFF, sky #00B2FF, navy #0C2D5E, nền #F0F2F6, cam #FF8A00, thẻ trắng bo 28–40, bóng navy mềm; thẻ FeatureCard, Captions, Outro, chuyển cảnh step-wipe/whip/focus/iris/flash-cut | `video/_kit-hung` (lấy từ nhánh `claude/sharp-cannon-wkjxb4`) và SPEC §2 của `video/kiotviet-promo` |

## 2. Từ yêu cầu đến quyết định dựng

| Yêu cầu đã chốt | Căn cứ | Ảnh hưởng | Đề xuất của Agent | Cần xác nhận |
|---|---|---|---|---|
| Recap kể chuyện, 4 chương | Người dùng | Thứ tự cảnh, chữ | Mỗi chương mở bằng 1 nhãn chương nhỏ (01 Chương trình · 02 Chuẩn bị · 03 Khách ghé thăm) để người xem thấy mạch truyện | — |
| Thông tin chương trình | 2 poster | Cảnh mở | Pan/zoom trên poster diễn giả → tường nhà tài trợ, khoá vào logo KiotViet | — |
| Set up thiết bị | IMG_1313, IMG_1824 | Chương 2 | Cảnh nhân viên xếp máy + các chip thiết bị lần lượt hiện | — |
| Khách / đầu bếp ghé thăm | 9 clip + 3 ảnh | Chương 3 (dài nhất) | Theo thứ tự: bắt tay → bếp trưởng IIPC → demo tận tay → in hoá đơn → tư vấn | — |
| CTA ở dưới video | Người dùng | Màn kết | **Cần làm rõ** (câu hỏi 2) | ✔ |
| Bộ chữ, logo KiotViet | Bộ kit đã tìm thấy | Mọi lớp chữ | Dùng nguyên bộ kit, **bỏ qua vòng styleframe** (skill cho phép khi đã có quy chuẩn thương hiệu) | ✔ |
| Chuyển cảnh mượt | video-shotcraft | Ranh giới cảnh | Chọn ở vòng 2 (ghép cảnh – hiệu ứng) từ Gallery | vòng 2 |

## 3. Hook (yt-script)

`hookscore.py` chỉ nhận chữ không dấu, nên điểm dưới đây là của **bản dịch tiếng Anh** tương đương. Bộ chấm được hiệu chỉnh cho lời thoại YouTube; với Reel chữ trên màn hình, chỉ xem điểm là tham khảo.

| # | Hook (tiếng Việt, chữ trên màn hình) | Công thức | Điểm |
|---|---|---|---|
| A | **Chủ quán ơi, đừng mở quán mới khi chưa xem các bếp trưởng thử gì ở đây** | The Warning / Direct Address | 47 (WEAK) |
| B | **Chủ quán ơi, bếp trưởng Hà Nội vừa chỉ ra thứ bếp bạn còn thiếu** | The Direct Address | 45 (WEAK) |
| C | Vì sao bếp trưởng Hà Nội dừng ở gian KiotViet thay vì quầy đồ ăn? | The Question | 44 |

Chỗ yếu chung mà bộ chấm chỉ ra: thiếu "cái giá phải trả" (stakes). Muốn tăng điểm cần một con số thật (ví dụ số lượt khách ghé gian hàng, số đầu bếp tham dự); không có thì giữ nguyên, không bịa.

## 4. Kịch bản nháp (khoảng 42 giây)

| Nhịp | Thời gian | Trên màn hình (ON SCREEN) | Chữ |
|---|---|---|---|
| Hook | 0–3s | IMG_1551: bếp trưởng bắt tay dưới backdrop "Ngày hội Đầu bếp Hà Nội" | Hook A hoặc B |
| 01 Chương trình | 3–9s | Poster diễn giả (IMG_9391) zoom chậm → tường nhà tài trợ (IMG_9390), khoá vào logo KiotViet | "Ngày hội Đầu bếp Hà Nội lần 4" · "17/12 · CTM Palace" · chip chủ đề "Công nghệ quản lý bếp – nhà hàng" · "KiotViet – nhà tài trợ đồng hành" |
| 02 Chuẩn bị | 9–15s | IMG_1313 (xếp máy) → ảnh IMG_1824 (quầy đã dựng xong) | "Từ sáng sớm, quầy đã sẵn sàng" + chip: Máy POS D68 · Máy in hoá đơn · Màn hình QR · Loa báo thanh toán KV66 |
| 03 Ghé thăm (a) | 15–22s | IMG_1787 (bếp trưởng IIPC) → IMG_1803 (bếp trưởng TBV) | "Các bếp trưởng ghé thăm" · "Trò chuyện chuyện mở quán, vận hành bếp" |
| 03 Ghé thăm (b) | 22–31s | IMG_1723 → IMG_1764 → IMG_1774 | "Trải nghiệm tận tay" · "Order, thanh toán vài chạm" · "Hoá đơn, phiếu bếp in ngay" |
| 03 Ghé thăm (c) | 31–35s | IMG_1581 → ảnh IMG_1799 | "Tư vấn cho từng chủ quán" |
| Payoff | 35–37s | Ảnh IMG_1813 (bắt tay) | "Cảm ơn các bếp trưởng đã ghé KiotViet!" |
| CTA | 37–42s | Màn kết (theo câu hỏi 2) | "Mở quán – chọn KiotViet" · hotline/website |

Không dùng: IMG_1551 bản trùng; IMG_1733 (giây cuối nghiêng máy, nội dung trùng IMG_1723); IMG_1732 (trùng IMG_1723, giữ làm dự phòng).
