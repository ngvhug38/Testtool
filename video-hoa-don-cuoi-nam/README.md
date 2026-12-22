# Video "Hóa đơn cuối năm" – DSMB

Phim hoạt hình đồ họa 1920x1080, 30 hình/giây, 5 phút 45 giây.

- `scenes.js`: hình ảnh từng cảnh. `lib.js`: nhân vật, bong bóng thoại, hóa đơn.
- `tts.py`: lời thoại và mốc thời gian (tạo `tl.json` và `vo/*.wav`).
- `mix.py`: nhạc, hiệu ứng, trộn tiếng (tạo `mix_raw.wav`).
- `rend.js`: xuất hình theo đoạn 15 giây vào `seg/`.

Dựng lại:

    pip install edge-tts numpy scipy
    npm install --prefix np @fontsource/be-vietnam-pro @fontsource/jetbrains-mono
    mkdir -p seg st && python3 tts.py && python3 mix.py
    node rend.js 0 1
    for f in seg/??.mp4; do echo "file '$f'"; done > list.txt
    ffmpeg -f concat -i list.txt -i mix_raw.wav -af loudnorm=I=-15:TP=-1.5 -c:v copy -c:a aac -b:a 192k video.mp4
