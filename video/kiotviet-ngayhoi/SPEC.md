# KiotViet × Ngày hội Đầu bếp Hà Nội lần 4 — Reel recap (Cùng sáng tạo)

Trạng thái: **Đã duyệt vòng 2 → đang dựng (Remotion, `src/`).** Vòng 1 đã duyệt (xem §0).

## 0. Đã chốt ở vòng 1
- Hook **A**: "Chủ quán ơi, đừng mở quán mới khi chưa xem các bếp trưởng thử gì ở đây".
- CTA ở **cuối video**, theo mẫu Outro của kit: "Liên hệ em Hưng KiotViet" · 0327 012 877 · "Quét mã QR nhận ưu đãi" + `img/zalo-qr.jpg` (QR Zalo người dùng đã gửi ở repo trước).
- Dùng bộ nhận diện KiotViet trong `video/_kit-hung`, **bỏ qua vòng styleframe** (đã có quy chuẩn thương hiệu được duyệt ở 2 video trước). Người dùng trả lời câu này bằng "-l"; Agent hiểu là đồng ý.
Chế độ video-shotcraft: Cùng sáng tạo (người dùng chọn). Nhạc nền: BGM có sẵn của skill (người dùng chọn).

## 1. Tóm tắt (Agent điền, chờ duyệt)

| Mục | Đề xuất của Agent | Căn cứ |
|---|---|---|
| Định vị | KiotViet: phần mềm và thiết bị quản lý bán hàng, **nhà tài trợ** Ngày hội Đầu bếp Hà Nội lần 4 | Poster nhà tài trợ (IMG_9390) có logo KiotViet; áo, tờ rơi "Mở quán – chọn KiotViet" |
| Chương trình | Ngày hội Đầu bếp Hà Nội lần 4 · 17/12/2026 · CTM Palace, 131 Nguyễn Phong Sắc · chủ đề "Cầu nối nguồn nhân lực đầu bếp và giải pháp công nghệ quản lý bếp – nhà hàng" · HPC & HANTA tổ chức | Poster IMG_9390, IMG_9391 |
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
| Khách / đầu bếp ghé thăm | 9 clip + 3 ảnh | Chương 3 (dài nhất) | Theo thứ tự: bắt tay → bếp trưởng HPC → demo tận tay → in hoá đơn → tư vấn | — |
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
| 03 Ghé thăm (a) | 15–22s | IMG_1787 (bếp trưởng HPC) → IMG_1803 (bếp trưởng TBV) | "Các bếp trưởng ghé thăm" · "Trò chuyện chuyện mở quán, vận hành bếp" |
| 03 Ghé thăm (b) | 22–31s | IMG_1723 → IMG_1764 → IMG_1774 | "Trải nghiệm tận tay" · "Order, thanh toán vài chạm" · "Hoá đơn, phiếu bếp in ngay" |
| 03 Ghé thăm (c) | 31–35s | IMG_1581 → ảnh IMG_1799 | "Tư vấn cho từng chủ quán" |
| Payoff | 35–37s | Ảnh IMG_1813 (bắt tay) | "Cảm ơn các bếp trưởng đã ghé KiotViet!" |
| CTA | 37–42s | Màn kết (theo câu hỏi 2) | "Mở quán – chọn KiotViet" · hotline/website |

Không dùng: IMG_1551 bản trùng; IMG_1733 (giây cuối nghiêng máy, nội dung trùng IMG_1723); IMG_1732 (trùng IMG_1723, giữ làm dự phòng).

## 5. Ghép nội dung – hiệu ứng (vòng 2, chờ duyệt)

Mỗi cảnh chỉ có **một** hiệu ứng chính; mỗi kiểu chuyển cảnh chỉ dùng một lần. Cột "Có sẵn trong kit" là phần đã cài sẵn trong video KiotViet Hưng, giữ nguyên thông số đã tinh chỉnh.

| Nội dung | Hiệu ứng chính (card · style) | Phương án dự phòng | Ý nghĩa trên màn hình | Có sẵn trong kit |
|---|---|---|---|---|
| Hook (IMG_1551 bắt tay) | tension-camera-moves · slow-push-in | crash-zoom-punch | Máy đẩy chậm vào cái bắt tay; chữ hook bật lên kiểu chip cam của kit | chữ: HookV2 |
| Nhãn chương 01/02/03 | title-demote-to-label | — | Tiêu đề chương hiện to giữa màn hình rồi thu nhỏ thành nhãn ở góc | — |
| Hook → Chương 1 | color-block-step-wipe | — | Khối xanh KiotViet phủ màn hình theo bậc, huy hiệu logo bật lên | ✔ BlockWipeA |
| Poster diễn giả | spotlight-sweep-moves · slide-spotlight-pan | slow-push-in | Đèn quét ngang poster, chữ tên chương trình/ngày/địa điểm | — |
| Tường nhà tài trợ | fui-hud-moves · reticle-lock-on | scan-bracket-sweep | Khung ngắm tìm và **khoá vào logo KiotViet**: "Nhà tài trợ đồng hành" | — |
| Chương 1 → Chương 2 | shot-transitions · whip-pan | — | Lia máy nhanh có vệt mờ | ✔ whip |
| Set up thiết bị | list-reveal (chip thiết bị) | floating-glossy-label-pills | Chip thiết bị hiện lần lượt, có dấu ✓ xanh | ✔ DeviceChips |
| Chương 2 → Chương 3 (**drop nhạc**) | transition-hidden-cut · light-leak-burn | shot-transitions · flash-cut | Vệt sáng ấm "cháy" qua khung hình đúng lúc drop, vào không khí sự kiện | flash-cut có sẵn |
| Montage ghé thăm | beat-cut-moves · beat-cut-accelerando | trailer-grammar-moves · card-footage-cadence | Các clip cắt đúng phách, càng về sau càng nhanh dần | — |
| Một vài chỗ nối trong montage | shot-transitions · focus-handoff | — | Cảnh trước mờ dần, cảnh sau nét dần (2 lần) | ✔ focus |
| Cảm ơn (IMG_1813) | speed-ramp-freeze · freeze-annotate | — | Ảnh bắt tay "đóng băng", vẽ chú thích "Cảm ơn các bếp trưởng!" | — |
| Cảm ơn → CTA | circle-match-iris | — | Huy hiệu logo tròn nhấp nháy rồi mở vòng tròn ra màn kết | ✔ iris |
| CTA | Outro (kit) | — | Logo · "Liên hệ em Hưng KiotViet" · 0327 012 877 · QR Zalo nhận ưu đãi | ✔ Outro |

## 6. Storyboard theo nhịp (vòng 2, chờ duyệt)

Nhạc: `bgm-tech-house.mp3`, phát từ giây 0. Lưới nhịp: 124 BPM, 1 phách 0,484s, 1 ô nhịp (4 phách) = 1,935s ≈ 58f, đo ở phiên trước với độ khớp kick 98,5%. Cường độ nhạc đo lại: 0–7,7s nhẹ (−18,6 dB) → 7,7s dâng → **15,5s drop (−10,6 dB)**. Mọi chuyển cảnh rơi vào phách 1 của ô nhịp.

| # | Ô nhịp | Thời gian | Cảnh / nguồn | Hiệu ứng | Chữ trên màn hình | SFX |
|---|---|---|---|---|---|---|
| 1 | 0–2 | 0,0–3,9s | IMG_1551 (bắt tay dưới backdrop) | slow-push-in | "Chủ quán ơi," → chip cam **"đừng mở quán mới"** → "khi chưa xem các bếp trưởng thử gì ở đây ↓" | hit nhẹ khi chip bật |
| 2 | 2 | 3,9s | — | color-block-step-wipe + nhãn **01 · Chương trình** | — | pop ×3 + snap |
| 3 | 2–4 | 3,9–7,7s | Poster diễn giả IMG_9391 | slide-spotlight-pan | **Ngày hội Đầu bếp Hà Nội lần 4** · 17/12/2026 · CTM Palace · chip "Cầu nối nhân lực đầu bếp & công nghệ quản lý bếp – nhà hàng" | shimmer khi đèn quét |
| 4 | 4–6 | 7,7–11,6s (nhạc dâng) | Tường nhà tài trợ IMG_9390 | reticle-lock-on → khoá logo KiotViet, hold ≥1s | "KiotViet – **nhà tài trợ đồng hành**" | lock click |
| 5 | 6 | 11,6s | — | whip-pan + nhãn **02 · Chuẩn bị** | — | whoosh |
| 6 | 6–8 | 11,6–15,5s | IMG_1313 (xếp máy) → ảnh IMG_1824 (quầy xong, ô 7) | list-reveal | "Từ sáng sớm, quầy đã sẵn sàng" + chip ✓ Máy POS D68 · ✓ Máy in hoá đơn · ✓ Màn hình QR · ✓ Loa báo thanh toán KV66 | pop mỗi chip |
| 7 | 8 | **15,5s DROP** | — | light-leak-burn + nhãn **03 · Khách ghé thăm** | — | impact |
| 8 | 8–10 | 15,5–19,4s | IMG_1787 (bếp trưởng HPC) | beat-cut (2 cắt) | "Các bếp trưởng HPC ghé thăm" | — |
| 9 | 10–11,5 | 19,4–22,3s | IMG_1803 (bếp trưởng TBV) | focus-handoff vào | "Trò chuyện chuyện mở quán, vận hành bếp" | swoosh |
| 10 | 11,5–13 | 22,3–25,2s | IMG_1723 (đầu bếp nước ngoài thử máy) | beat-cut | "Trải nghiệm tận tay máy bán hàng" | — |
| 11 | 13–14 | 25,2–27,1s | IMG_1764 (chạm màn hình) | beat-cut | "Order, thanh toán vài chạm" | tick |
| 12 | 14–15 | 27,1–29,0s | IMG_1774 (máy in) | beat-cut | "Hoá đơn, phiếu bếp in ngay" | click |
| 13 | 15–16 | 29,0–31,0s | IMG_1581 (tư vấn) | focus-handoff vào | "Tư vấn cho từng chủ quán" | — |
| 14 | 16–18 | 31,0–34,8s | 4 cắt nhanh dần (accelerando): IMG_1732 · IMG_1313 · ảnh IMG_1799 · ảnh IMG_1815 | beat-cut-accelerando | "Gian hàng luôn kín khách" | tick theo phách |
| 15 | 18–20 | 34,8–38,7s | Ảnh IMG_1813 (bắt tay bếp trưởng) | freeze-annotate, hold ≥1s; 1 ô nhịp cuối là nhịp tim huy hiệu iris | "Cảm ơn các bếp trưởng đã ghé KiotViet!" | sparkle |
| 16 | 20–25 | 38,7–48,4s | Màn kết | circle-match-iris → Outro | Logo · "Phần mềm & thiết bị bán hàng" · **Liên hệ em Hưng KiotViet** · **0327 012 877** · QR Zalo "Quét mã QR nhận ưu đãi" (giữ ≥5s để kịp quét) | soft whoosh → impact → sparkle |

Tổng thời lượng **khoảng 48 giây** (dài hơn bản nháp 42 giây vì màn kết có QR cần giữ lâu để kịp quét). Xuất 2 bản: có BGM và chỉ SFX + tiếng hiện trường.
Tiếng hiện trường giữ ở mức nền thấp (−18 dB dưới nhạc), riêng đoạn hook nhạc còn nhẹ thì cho tiếng hiện trường to hơn.


## 7. Thay đổi khi dựng (sau khi duyệt)
- Người dùng gửi thêm 3 ảnh set up (IMG_9392 quầy, IMG_9393 trọn bộ máy, IMG_9394 két tiền). Chương 02 thành 4 cắt cứng, mỗi cắt 2 phách: IMG_1313 → 9392 → 9393 → 9394. Chip thiết bị: Máy POS D68 · Máy in hoá đơn KV804 · Màn hình QR & VietQR · Két tiền (bỏ loa KV66 vì không có ảnh rõ).
- IMG_1824 chuyển sang đoạn cắt nhanh dần (phách 67) và làm nền màn kết.
- Đoạn cắt nhanh dần: IMG_1732 → ảnh 1824 → ảnh 1799 → ảnh 1815 → IMG_1551 (giây 10,5, khác đoạn dùng ở hook) → ảnh 1813.
- freeze-annotate làm trên **ảnh tĩnh**: ảnh đẩy nhẹ 1→1,06 trong 20f rồi dừng hẳn (thay cho "đóng băng video"), vẽ vòng marker cam quanh cái bắt tay, mũi tên xuống dòng chữ cảm ơn.
- Không dùng LogoBadge của kit ở góc trái trên: vị trí đó dành cho nhãn chương (title-demote). Logo xuất hiện ở step-wipe, khung ngắm nhà tài trợ, huy hiệu iris và màn kết.
- Chỗ nối phách 16 (poster diễn giả → tường nhà tài trợ) là cắt cứng đúng phách.
- Nhạc: BGM âm lượng 0,34, tắt dần 1,5s cuối; tiếng hiện trường 0,55 ở hook, 0,12 sau đó. Bản không nhạc: tiếng hiện trường ×2 + SFX.
- Tổng: 100 phách = 1452f = 48,4s.
- Sau rà soát độc lập: sửa nhãn "Nhà tài trợ đồng hành" bị lệch khỏi khung; bỏ backdrop-filter ở màn kết (gây khung đen 1 frame khi mở iris); huy hiệu iris trùng tâm logo màn kết; đoạn cắt nhanh dùng cảnh đông khách (IMG_1787, 1581, 1803) thay ảnh trùng; chữ phụ ≥40px, chip 44px; QR 400px; chuẩn hoá âm lượng −14 LUFS, đỉnh −1,1 dBFS.


## 8. Bản 2 — sau góp ý của người dùng và rà soát giữ chân người xem (độc lập)
Người dùng: nhóm đầu bếp là **HPC** (không phải IIPC); câu "Trò chuyện về mở quán, vận hành và thanh toán xuyên biên giới"; gửi thêm ảnh team trước backdrop (IMG_9395).
Rà soát độc lập chỉ ra: 7,7s poster tĩnh ngay sau hook (đúng đoạn nhạc nhẹ nhất), hook không được trả lời, đoạn cuối phẳng. Đã sửa (giữ nguyên thứ tự 4 chương và drop nhạc ở phách 32):

| Phách | Thời gian | Cảnh | Thay đổi |
|---|---|---|---|
| 0–8 | 0–3,9s | IMG_1551 từ giây 2,6 (bếp trưởng đã đứng trước POS) | Chữ hook hiện đủ trong ~1s |
| 8–12 | 3,9–5,8s | Poster diễn giả | Rút từ 8 xuống 4 phách |
| 12–18 | 5,8–8,7s | Tường nhà tài trợ | Khoá logo ở frame 38, giữ ~1,6s |
| 18–22 | 8,7–10,7s | **Ảnh team IMG_9395** | Mở chương 02, "Đội KiotViet có mặt từ sớm" |
| 22–27 | 10,7–13,1s | IMG_1313 → ảnh quầy | Thẻ "Một quầy thu ngân thật, chờ bếp trưởng thử" + 4 chip |
| 27–30 | 13,1–14,5s | Ảnh set | Vòng sáng quanh standee "Thanh toán xuyên biên giới" (gài trước cho câu trò chuyện ở phách 40) |
| 32–40 | 15,5–19,4s | IMG_1787 (2 cắt) | "Bếp trưởng HPC dừng chân ở quầy KiotViet" |
| 46–60 | | 1723 · 1764 · 1774 · 1581 | Chữ mới: "Tự tay bấm thử máy POS D68" · "Vài chạm: order xong, thanh toán xong" · "Bấm là in: hoá đơn, phiếu bếp" |
| 60–64 | 29–31s | **IMG_1551 giây 13** (bếp trưởng cười trước màn hình POS) | Trả lời hook: "Đây là thứ các bếp trưởng đã thử!" |
| 64–71 | | Cắt nhanh dần (1732 · 1774 · ảnh 1799 · 1581 · 1803) | "Người ghé, người hỏi, người thử" (bỏ câu "luôn kín khách" vì không chứng minh được) |
| 71–80 | 34,4–38,7s | Ảnh bắt tay, **ảnh vẫn đẩy chậm** (không đứng hình) | Câu cầu nối "Bếp trưởng thử rồi. Đến lượt quán của bạn ↓" + "Cảm ơn các bếp trưởng HPC đã ghé!" |
| 80–96 | 38,7–46,5s | Màn kết | SĐT và QR nảy theo phách 84/88/92; QR hiện ~5,6s |

Tổng 96 phách = 46,6s. Âm lượng: −14 LUFS, limiter đỉnh −1,2 dBFS.

## 9. v3 — the event around the booth (user brief: more of the event and other booths, not longer)
Same 96 beats (46.6 s), the beat-32 drop untouched.

| beats | v2 | v3 |
|---|---|---|
| 8–12 | speaker poster spotlight | **ev-hall** (IMG_9402, CTM Palace hall) + program info + theme line "công nghệ quản lý bếp – nhà hàng" |
| 12–20 | sponsor reticle lock + whip | **booth wall** — video-shotcraft `panel-grid-moves` A (grid-flash-mosaic): 8 other booths hard-in on half-beats with category tags, KiotViet team lands in the centre on beat 16 ("…và một quầy không bán món nào: KiotViet mang quầy thu ngân"), centre swallows the frame (×3.06) into chapter 02 |
| 20–32 | setup (14 beats) | setup (12 beats), card 23–27 |
| 32–40 | 1787 @2 / @13 | 1787 @1 "Hội trường kín người…" / @13 "Đọc kỹ từng trang giới thiệu" |
| 46 | "Tự tay bấm thử máy POS D68" | "Khách quốc tế cũng tự tay bấm thử POS D68" |
| 51 | — | synthesized "ting ting" payment SFX (the Ting Ting prop) |
| 56 | "Tư vấn cho từng chủ quán" | "Em Hưng tư vấn cho từng chủ quán" |
| 60 | payoff 1551 @13.0 | @13.35: the chef's thumbs-up; ends before the other brand's "GIẢM 20%" flyer |
| 71–80 | "Bếp trưởng thử rồi…" | "Mở quán? Chọn KiotViet." (the standee slogan closes the hook loop) |
| CTA | name line | em Hưng's face (crop of IMG_1824) + "người tư vấn cho các bếp trưởng" |

## 10. Story cut (composition `NgayHoiStory`, prop `variant: 'story'`)
Same 92-beat timeline as v3 from beat 8; only the cold open and the narrator copy change.

**Hook (yt-script, hookscore.py).** Five storytelling hooks scored; kept the top two:
- 62 WORKABLE · The Warning — "If you open a restaurant, watch this before you buy anything: on 17/12, HPC head chefs stopped at the one booth with no food."
- 56 WORKABLE · Superlative / Impossible (**used**, it is the story one) — "If you open a restaurant, watch this first: on 17/12 the only booth with no food got a thumbs-up from HPC head chefs. Why?" (weakest: STAKES)

On screen: "Sắp mở quán? Xem trước đã:" / chip "quầy duy nhất không bán món" / "lại được bếp trưởng HPC giơ ngón cái." / "Vì sao?"

**Structure (flash-forward → rewind → linear story → loop closes):**
| f / beats | beat of the story | picture |
|---|---|---|
| 0–20f | climax first | IMG_1551 13.35 s: the thumbs-up rises |
| 20–78f | freeze + question | freeze on 14.0 s, desaturated punch-in, white flash, hook lines, "Vì sao?" |
| 78–104f | rewind | "⏪ Tua lại sáng 17/12": 13 images back through the day, 2 f each, VHS skew + scanlines |
| 8–20 | "Sáng 17/12 · Ngày hội đầu bếp" | hall → booth wall "Gian hàng nào cũng mang theo món ngon… / …riêng 5 người KiotViet mang theo một quầy thu ngân" |
| 20–32 | "Trước giờ mở cửa · Quầy không bán món" | setup; card asks the tension question "Câu hỏi: liệu có bếp trưởng nào ghé?" |
| 32–64 | "Rồi khách tới · Bếp trưởng ghé" | the drop answers it: "Câu trả lời: có. Hội trường kín người, bếp trưởng HPC vẫn dừng lại" … |
| 60 | loop closes | the same thumbs-up, now in colour: "Và đây là khoảnh khắc ở đầu video!" |
| 71–92 | moral + CTA | "Mở quán? Chọn KiotViet." → em Hưng CTA |

## 11. v4 pacing (client: "tốc độ hơi nhanh"; independent reviewer: most captions had < half their reading time)
The edit stays written in v3 beat numbers; `slowBeat()` in timeline.ts maps them onto the grid with extra beats:
hook 8→10, program 4→6, booths 8→12 (KiotViet centre lands 1 beat later), setup 12→14, visit 32→44 (every visit cut +1–2 beats,
first caption starts 0.7 s after the drop instead of 1.1 s), rush/thanks/CTA unchanged → 114 beats = 55.3 s. The music now starts at
beat 10 (end of the field-sound cold open), so its drop still lands on the first visit cut. Also: rewind at f104, hook text faster
in, shorter booth/payoff copy, chapter-01 title demotes sooner, team caption waits for the 02 label, setup chips spaced 10 f apart.
This applies to both compositions (NgayHoi and NgayHoiStory); only NgayHoiStory was re-rendered.
