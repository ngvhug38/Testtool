# Usage: python privblur.py public/footage/main.mp4 public/footage/main-priv.mp4  (needs opencv-python-headless, numpy, ffmpeg)
# Natural "defocus" of the customer's phone screen: per-frame mask from the screen's own pixels
# (lavender UI), convex hull, dilated + feathered, temporally smoothed; strong Gaussian blur inside only.
import cv2, numpy as np, subprocess, sys, json
SRC, DST = sys.argv[1], sys.argv[2]
W, H, FPS = 1080, 1920, 30
RANGES = [(32.4, 45.8)]          # source seconds where the phone screen is on camera
inr = lambda t: any(a <= t <= b for a, b in RANGES)
rd = subprocess.Popen(["ffmpeg","-v","error","-i",SRC,"-f","rawvideo","-pix_fmt","bgr24","-"], stdout=subprocess.PIPE)
wr = subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","bgr24","-s",f"{W}x{H}","-r",str(FPS),"-i","-",
                       "-c:v","libx264","-crf","16","-preset","medium","-g","15","-pix_fmt","yuv420p",DST], stdin=subprocess.PIPE)
prev = None; n = 0; stats = {}; lastbx = None; lastn = -99
RC = json.load(open(__import__("os").path.join(__import__("os").path.dirname(__file__), "data-receipt.json")))
BOX = json.load(open(__import__("os").path.join(__import__("os").path.dirname(__file__), "..", "src", "data-phone.json")))
def rrect(m, x0, y0, x1, y1, r=70):
    x0, y0, x1, y1 = int(max(0, x0)), int(max(0, y0)), int(min(W, x1)), int(min(H, y1))
    if x1 - x0 < 2*r or y1 - y0 < 2*r: cv2.rectangle(m, (x0, y0), (x1, y1), 1, -1); return
    cv2.rectangle(m, (x0+r, y0), (x1-r, y1), 1, -1); cv2.rectangle(m, (x0, y0+r), (x1, y1-r), 1, -1)
    for cx, cy in ((x0+r, y0+r), (x1-r, y0+r), (x0+r, y1-r), (x1-r, y1-r)): cv2.circle(m, (cx, cy), r, 1, -1)
K = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25))
while True:
    buf = rd.stdout.read(W*H*3)
    if len(buf) < W*H*3: break
    fr = np.frombuffer(buf, np.uint8).reshape(H, W, 3).copy()
    t = n / FPS
    if inr(t):
        b, g, r = [fr[..., i].astype(np.int16) for i in range(3)]
        m = ((r > 170) & (b > 180) & (g > 150) & (b - g > 8) & (r - g > 2)).astype(np.uint8)
        m[:760] = 0                               # screen is always in the lower part; keeps the POS display out
        m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
        cnt, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        cur = np.zeros((H, W), np.float32)
        big = [c for c in cnt if cv2.contourArea(c) > 2500]
        if big:
            c = max(big, key=cv2.contourArea)
            near = [d for d in big if cv2.contourArea(d) > 800]
            hull = cv2.convexHull(np.vstack(near if len(near) < 6 else [c]))
            hm = np.zeros((H, W), np.uint8); cv2.fillConvexPoly(hm, hull, 1)
            hm = cv2.dilate(hm, K)                 # cover the dark UI parts (keypad, header) inside the screen
            cur = hm.astype(np.float32)
        bx = BOX.get(str(n)) or (lastbx if n - lastn <= 20 else None)
        if BOX.get(str(n)): lastbx, lastn = bx, n
        if bx:
            # the colour key follows the screen exactly while its UI is light; only when it is dark (PIN pad,
            # dimmed header) does the tracked box take over, padded upward where the header sits
            area = (bx[2] - bx[0]) * (bx[3] - bx[1])
            dark = cur.sum() < 0.55 * area and not (975 <= n <= 1020)  # 975–1020: hand-keyed phone bounds
            bm = np.zeros((H, W), np.uint8)
            if dark: rrect(bm, bx[0]-30, bx[1]-170, bx[2]+25, bx[3]+40)
            else: rrect(bm, bx[0]-10, bx[1]-10, bx[2]+10, bx[3]+20, r=50)
            # never spread more than ~60 px beyond the box: keeps the POS display and its sticker sharp
            lim = np.zeros((H, W), np.uint8); rrect(lim, bx[0]-60, bx[1]-(200 if dark else 60), bx[2]+60, bx[3]+80)
            cur = np.maximum(cur * lim, bm.astype(np.float32))
        # temporal: hold & decay over detection misses / motion blur, follow quickly when found
        mask = cur if prev is None else np.maximum(cur, prev * 0.6)
        prev = mask
        soft = cv2.GaussianBlur(mask, (0, 0), 14)[..., None]       # feathered edge
        small = cv2.resize(fr, (W // 6, H // 6), interpolation=cv2.INTER_AREA)
        bl = cv2.resize(cv2.GaussianBlur(small, (0, 0), 4.5), (W, H), interpolation=cv2.INTER_CUBIC)
        bl = cv2.GaussianBlur(bl, (0, 0), 6)
        fr = (fr * (1 - soft) + bl * soft).astype(np.uint8)
        stats[n] = int(mask.sum())
    else:
        prev = None
    # restaurant address / phone lines on the printed receipt (keep title, "PHIẾU TÍNH TIỀN" and items sharp)
    rm = None
    if str(n) in RC:
        _, x, y, w, h, sc, ang = RC[str(n)]
        cx, cy = x + w / 2, y + h / 2
        a = np.deg2rad(ang); dy = 0.98 * h
        c = (cx + dy * np.sin(a), cy + dy * np.cos(a))
        pts = cv2.boxPoints((c, (w + 100 * sc, 0.95 * h), -ang)).astype(np.int32)
        rm = np.zeros((H, W), np.uint8); cv2.fillConvexPoly(rm, pts, 1)
    elif 1462 <= n <= 1472:
        rm = np.zeros((H, W), np.uint8); rrect(rm, 220, 690, 760, 900, r=40)
    if rm is not None:
        soft = cv2.GaussianBlur(rm.astype(np.float32), (0, 0), 7)[..., None]
        bl = cv2.GaussianBlur(fr, (0, 0), 9)
        fr = (fr * (1 - soft) + bl * soft).astype(np.uint8)
    wr.stdin.write(fr.tobytes()); n += 1
wr.stdin.close(); wr.wait()
json.dump(stats, open("privblur_stats.json", "w"))
print("frames", n, "processed", len(stats), "empty-mask frames", [k for k, v in stats.items() if v == 0][:40])
