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
