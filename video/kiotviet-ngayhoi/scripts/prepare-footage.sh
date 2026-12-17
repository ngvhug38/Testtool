#!/usr/bin/env bash
# Footage from the user's uploads -> public/footage (H.264, upright 1080x1920, 30fps, dense keyframes for seeking).
set -euo pipefail
U=${UPLOADS:-/root/.claude/uploads/7b2db561-e5da-573b-9957-3bb6c1681111}
D=$(cd "$(dirname "$0")/.." && pwd)/public; mkdir -p "$D/footage" "$D/img"
for p in 05c1c139-IMG_1313 b8948ee3-IMG_1581 755182d3-IMG_1551 5ce48d19-IMG_1723 d00280e9-IMG_1732 f1a2c3df-IMG_1764 3f199477-IMG_1774 73454d7c-IMG_1787 cca2e822-IMG_1803; do
  n=${p#*-}
  [ -f "$D/footage/$n.mp4" ] || ffmpeg -v error -y -i "$U/$p.mov" -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,format=yuv420p" \
    -c:v libx264 -preset fast -crf 17 -g 15 -c:a aac -b:a 160k -ar 48000 "$D/footage/$n.mp4"
done
cp "$U/7b11a954-image.png" "$D/img/ph-1824-setup.png"
cp "$U/eed3ff8d-image.jpg" "$D/img/ph-1815-handshake.jpg"
cp "$U/60f0810e-image.jpg" "$D/img/ph-1813-handshake2.jpg"
cp "$U/0fef5bcb-image.jpg" "$D/img/ph-1799-brochure.jpg"
cp "$U/be60d620-image.jpg" "$D/img/poster-sponsors.jpg"
cp "$U/a1719311-image.jpg" "$D/img/poster-speakers.jpg"
echo ok
chmod u+w "$D"/img/*
python3 -I - "$D/img" "$U" <<'PY'
import sys, os
from PIL import Image, ImageOps
d = sys.argv[1]
for src, dst in [('5ead9daf-image.jpg', 'ph-9392-counter.jpg'), ('6e569363-image.jpg', 'ph-9393-set.jpg'), ('179a0764-image.jpg', 'ph-9394-drawer.jpg')]:
    ImageOps.exif_transpose(Image.open(os.path.join(sys.argv[2], src))).convert('RGB').save(os.path.join(d, dst), quality=92)
for f in ['ph-1799-brochure.jpg', 'ph-1813-handshake2.jpg', 'ph-1815-handshake.jpg', 'ph-1824-setup.png']:
    p = os.path.join(d, f); im = ImageOps.exif_transpose(Image.open(p)).convert('RGB')
    if max(im.size) > 2400: im.thumbnail((2400, 2400))
    out = p.rsplit('.', 1)[0] + '.jpg'; im.save(out, quality=92)
    if out != p: os.remove(p)
PY
# team photo at the backdrop (IMG_9395)
python3 -I -c "import sys;from PIL import Image,ImageOps;ImageOps.exif_transpose(Image.open(sys.argv[1])).convert('RGB').save(sys.argv[2],quality=92)" "$U/ec51546a-image.jpg" "$D/img/ph-9395-team.jpg"
# v3: event hall + other booths (IMG_9396–9407) and em Hưng's avatar (face crop of IMG_1824)
python3 -I - "$D/img" "$U" <<'PY'
import sys, os
from PIL import Image, ImageOps
d, u = sys.argv[1], sys.argv[2]
for src, dst in [('3472c0c4', 'ev-hall'), ('198e481b', 'bo-fully'), ('5175baba', 'bo-lau'), ('7d8fc20b', 'bo-kewpie'), ('24871f51', 'bo-eurobeer'),
                 ('d1881286', 'bo-kalite'), ('2f5a4bd8', 'bo-unie'), ('93b8c765', 'bo-korea'), ('99794862', 'bo-merci')]:
    ImageOps.exif_transpose(Image.open(os.path.join(u, src + '-image.jpg'))).convert('RGB').save(os.path.join(d, dst + '.jpg'), quality=92)
im = Image.open(os.path.join(d, 'ph-1824-setup.jpg')); im.crop((925, 760, 1505, 1340)).resize((400, 400), Image.LANCZOS).save(os.path.join(d, 'hung-avatar.jpg'), quality=94)
PY
