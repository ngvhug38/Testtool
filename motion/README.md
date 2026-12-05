# Thao tác cuộn học từ video

Nguồn: bản quay màn hình 13,5 giây, 60fps, iPhone 1179×2556 (393×852 pt).
Trong video không có chấm hiển thị điểm chạm (vòng tròn xám là nút AssistiveTouch),
nên các cử chỉ được suy ra từ độ dịch chuyển của nội dung giữa các khung hình.

## Mẫu di chuyển
| Pha | Thời gian | Cử chỉ |
|---|---|---|
| 1 | 0–2,1s | 6 cú vuốt **lên** nhanh, cách nhau ~0,3s (1800–3200 pt/s) để cuộn tới tin mới nhất; cuối pha nội dung nảy lại (chạm đáy danh sách) |
| 2 | 2,8–8,2s | 8 cú vuốt **xuống** chậm, mỗi cú cách nhau 0,5–1,1s (400–1800 pt/s), dừng lại để đọc |
| 3 | 8,2–12,2s | 9 cú vuốt **xuống** nhanh và dồn dập (2000–3400 pt/s), cách nhau ~0,3–0,5s |
| 4 | 12,5–13,5s | 2 cú vuốt **lên** mạnh để quay lại |

Mỗi cú vuốt là một **fling**: kéo ngắn (~0,1–0,3s) rồi thả tay, nội dung tiếp tục trôi và chậm dần theo quán tính.

## Tệp
- `gestures.json`: danh sách 25 cú vuốt (thời điểm, hướng, toạ độ bắt đầu/kết thúc tính theo point, thời gian kéo).
- `replay.py`: phát lại qua Appium (XCUITest). `python motion/replay.py --dry-run` để chỉ in kế hoạch.
- `scroll.py`, `seg.py`: script phân tích video (đo độ dịch chuyển, rồi tách thành từng cú vuốt).

## Cách hiển thị (xem `display.json`)
- **Thanh cuộn dọc bên phải**: rộng 3pt, sát mép phải, màu đen mờ 39%. Chạy trong vùng từ dưới thẻ tin ghim (y≈93pt) tới trên ô nhập tin (y≈767pt).
  Chiều cao = vùng nhìn / tổng nội dung, nên khi tải thêm tin cũ thì thanh ngắn lại (67 → 49 → 40 → 36pt) và nhảy xuống.
  Khi chạm đáy, thanh bị nén lại rồi bật về trong khoảng 0,5s.
- **Nhãn ngày nổi** (vd `T2, 30/11`): hình viên thuốc cao 16pt, nền đen mờ 23%, chữ trắng 11pt, nằm ngay bên trái thanh cuộn (cách 7pt).
  Nhãn chạy dọc theo tiến độ cuộn, hiện **ngày của tin nhắn ngang hàng với nhãn**, đổi chữ bằng hiệu ứng mờ chồng, ẩn khi ở đáy.
  Định dạng `T2…T7 / CN, dd/MM`, kể cả hôm nay (`T7, 05/12`).
- **Mốc thời gian trong danh sách**: `HH:mm Hôm nay`, `HH:mm Hôm qua`, `HH:mm dd/MM/yyyy`, nằm giữa màn hình.
- **Nút ⌄⌄** (tròn trắng 38pt, góc dưới phải): hiện khi cách đáy hơn khoảng 1 màn hình (mờ dần vào trong 0,4s), ẩn khi ở đáy.
- **Tải thêm tin cũ**: khi còn cách đầu danh sách khoảng 3–4 màn hình. Trong video xảy ra 3 lần, ở các giây 8,3, 10,5 và 11,1.

`demo.html` tái hiện các điểm trên bằng dữ liệu mẫu và nút "Phát lại 25 cú vuốt" (quán tính kiểu iOS, đã chỉnh để quãng trượt khớp video).
`bar.py` là script đo thanh cuộn và nhãn ngày qua từng khung hình.

## Biến ảnh chụp màn hình thành video cuộn
`python motion/screens_to_video.py anh1.jpg anh2.jpg anh3.jpg --chip "T3, 17/11" -o out.mp4`
- Ảnh xếp từ cũ tới mới. Script tự phóng ảnh về cùng chiều rộng, tự tìm phần chồng nhau để ghép, và xoá thanh cuộn tĩnh có sẵn trong ảnh.
- Chuyển động: các cú vuốt có quán tính kiểu iOS. Nhịp lấy từ video mẫu: đọc chậm, vuốt nhanh tới cuối rồi nảy lại, dừng, vuốt ngược nhanh, rồi vuốt mạnh về cuối.
- Hiển thị: thanh cuộn đi qua đúng vị trí thanh cuộn trong từng ảnh gốc và bị nén khi chạm đáy. Nhãn ngày nổi cạnh thanh cuộn, ẩn khi ở cuối. Nút ⌄⌄ hiện khi cách cuối hơn 1 màn hình. Cả hai mờ đi sau 1 giây đứng yên.
- Xuất video 60fps, cùng độ phân giải với ảnh.
