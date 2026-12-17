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
# PIN-entry stretch: the phone is tilted, so a box misses the status bar and keypad — hand-keyed screen
# quads (TL, TR, BR, BL), interpolated between keyframes
QUAD = {1094: [(580,1060),(900,1000),(1010,1630),(730,1780)], 1100: [(590,1090),(900,1020),(1020,1660),(760,1790)],
        1106: [(600,1120),(920,1040),(1030,1680),(760,1820)], 1112: [(570,1150),(840,1060),(1020,1720),(740,1820)],
        1118: [(580,1150),(840,1060),(1030,1700),(760,1820)], 1124: [(550,1140),(870,1060),(1020,1720),(750,1850)],
        1130: [(560,1140),(860,1070),(1020,1740),(740,1860)], 1138: [(560,1140),(880,1070),(1060,1720),(740,1840)],
        1146: [(570,1130),(880,1080),(1020,1700),(750,1810)], 1152: [(570,1130),(890,1080),(1010,1700),(740,1820)]}
QK = sorted(QUAD)
def quad(n):
    if n < QK[0] or n > QK[-1] + 6: return None
    n = min(n, QK[-1])
    a = max(k for k in QK if k <= n); b = min(k for k in QK if k >= n)
    t = 0 if a == b else (n - a) / (b - a)
    q = np.array(QUAD[a], float) * (1 - t) + np.array(QUAD[b], float) * t
    c = q.mean(0); return ((q - c) * 1.1 + c).astype(np.int32)   # 10 % margin around the screen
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
        qd = quad(n)
        bx = None if qd is not None else (BOX.get(str(n)) or (lastbx if n - lastn <= 20 else None))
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
        if qd is not None:
            qm = np.zeros((H, W), np.uint8); cv2.fillConvexPoly(qm, qd, 1)
            cur = np.maximum(cur, qm.astype(np.float32))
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
        a = np.deg2rad(ang)
        rm = np.zeros((H, W), np.uint8)
        # (dx, dy, width, height) in the title's own rotated frame: the ĐC + ĐT lines just under the title,
        # plus the end of the address ("…Ninh Bình"), which rises to the right of the title
        for dx, dy, bw, bh in ((0, 0.76 * h, w + 150 * sc, 0.84 * h), (w / 2 + 45 * sc, 0.42 * h, 120 * sc, 0.75 * h)):
            c = (cx + dx * np.cos(a) + dy * np.sin(a), cy - dx * np.sin(a) + dy * np.cos(a))
            pts = cv2.boxPoints((c, (bw, bh), -ang)).astype(np.int32)
            cv2.fillConvexPoly(rm, pts, 1)
    elif 1462 <= n <= 1472:
        rm = np.zeros((H, W), np.uint8); rrect(rm, 220, 690, 760, 900, r=40)
    if rm is not None:
        soft = cv2.GaussianBlur(rm.astype(np.float32), (0, 0), 4)[..., None]
        bl = cv2.GaussianBlur(fr, (0, 0), 9)
        fr = (fr * (1 - soft) + bl * soft).astype(np.uint8)
    wr.stdin.write(fr.tobytes()); n += 1
wr.stdin.close(); wr.wait()
json.dump(stats, open("privblur_stats.json", "w"))
print("frames", n, "processed", len(stats), "empty-mask frames", [k for k, v in stats.items() if v == 0][:40])
