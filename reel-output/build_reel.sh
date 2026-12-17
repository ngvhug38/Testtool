#!/usr/bin/env bash
# Build a vertical recap reel (1080x1920, 30fps) from the event clips and photos.
set -euo pipefail
U=/root/.claude/uploads/7b2db561-e5da-573b-9957-3bb6c1681111
W=$(cd "$(dirname "$0")" && pwd)
OUT=${1:-$W/reel.mp4}
SEG=$W/seg; TXT=$W/txt; mkdir -p "$SEG" "$TXT"; rm -f "$SEG"/*.mp4
FB=/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf
FS=/usr/share/fonts/opentype/inter/Inter-SemiBold.otf
AMB=$U/05c1c139-IMG_1313.mov   # crowd ambience under the photo scenes
V="-c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -ar 48000 -ac 2"

# caption filter: big line + optional small line, fading in, in the upper third
cap() { # $1 id  $2 big  $3 small  $4 y
  printf '%s' "$2" > "$TXT/$1a.txt"; printf '%s' "$3" > "$TXT/$1b.txt"
  local y=${4:-260}
  local f="drawtext=fontfile=$FB:textfile=$TXT/$1a.txt:fontsize=68:fontcolor=white:box=1:boxcolor=0x0b2a5b@0.82:boxborderw=26:x=(w-text_w)/2:y=$y:alpha='min(1,t/0.35)'"
  if [ -n "$3" ]; then
    f="$f,drawtext=fontfile=$FS:textfile=$TXT/$1b.txt:fontsize=44:fontcolor=0x0b2a5b:box=1:boxcolor=white@0.92:boxborderw=18:x=(w-text_w)/2:y=$y+130:alpha='min(1,max(0,(t-0.2)/0.35))'"
  fi
  echo "$f"
}

n=0
clip() { # file start dur big small
  n=$((n+1)); local id=$(printf %02d $n)
  ffmpeg -v error -y -ss "$2" -t "$3" -i "$U/$1" \
    -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,$(cap $id "$4" "$5")" \
    -af "afade=t=in:d=0.08,afade=t=out:st=$(echo "$3-0.08"|bc):d=0.08" $V "$SEG/$id.mp4"
}
photo() { # file dur amb_start big small y
  n=$((n+1)); local id=$(printf %02d $n); local fr=$(echo "$2*30/1"|bc)
  ffmpeg -v error -y -loop 1 -t "$2" -i "$U/$1" -ss "$3" -t "$2" -i "$AMB" \
    -filter_complex "[0:v]scale=1188:2112:force_original_aspect_ratio=increase,crop=1188:2112,zoompan=z='1+0.06*on/$fr':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,setsar=1,$(cap $id "$4" "$5" "${6:-260}")[v];[1:a]volume=0.6,afade=t=in:d=0.08,afade=t=out:st=$(echo "$2-0.08"|bc):d=0.08[a]" \
    -map "[v]" -map "[a]" -t "$2" $V "$SEG/$id.mp4"
}

photo eed3ff8d-image.jpg 2.6 0   "KiotViet tại" "Ngày hội Đầu bếp Hà Nội lần thứ 4"
clip 755182d3-IMG_1551.mov 0.3 3.0 "Đông vui ngay từ đầu" ""
clip 73454d7c-IMG_1787.mov 2.0 3.4 "Các bếp trưởng ghé thăm" "gian hàng KiotViet"
clip cca2e822-IMG_1803.mov 3.0 3.0 "Trò chuyện về" "chuyện mở quán, vận hành bếp"
clip 5ce48d19-IMG_1723.mov 5.0 3.4 "Trải nghiệm tận tay" "máy bán hàng KiotViet"
clip d00280e9-IMG_1732.mov 2.0 3.0 "Demo trực tiếp tại bàn" ""
clip f1a2c3df-IMG_1764.mov 1.0 3.0 "Order, thanh toán" "chỉ vài chạm"
clip 3f199477-IMG_1774.mov 6.0 3.4 "In hoá đơn, phiếu bếp" "ngay tại quầy"
clip b8948ee3-IMG_1581.mov 2.0 3.0 "Tư vấn tận tình" "cho từng chủ quán"
clip 05c1c139-IMG_1313.mov 4.0 3.0 "Gian hàng luôn kín khách" ""
photo 60f0810e-image.jpg 2.4 7.0 "Cảm ơn các đầu bếp" "đã ghé thăm KiotViet!"
photo 7b11a954-image.png 3.4 2.0 "Mở quán – chọn KiotViet" "kiotviet.vn" 560

ls "$SEG"/*.mp4 | sed "s/.*/file '&'/" > "$W/list.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$W/list.txt" -c copy "$W/joined.mp4"
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$W/joined.mp4")
ffmpeg -v error -y -i "$W/joined.mp4" \
  -vf "fade=t=in:d=0.3,fade=t=out:st=$(echo "$D-0.5"|bc):d=0.5" \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11,afade=t=out:st=$(echo "$D-0.6"|bc):d=0.6" \
  -c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUT"
echo "done: $OUT ($D s)"
