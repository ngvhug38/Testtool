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
BOX = json.load(open(__import__("os").path.join(__import__("os").path.dirname(__file__), "..", "src", "data-phone.json")))
def rrect(m, x0, y0, x1, y1, r=70):
    x0, y0, x1, y1 = int(max(0, x0)), int(max(0, y0)), int(min(W, x1)), int(min(H, y1))
    if x1 - x0 < 2*r or y1 - y0 < 2*r: cv2.rectangle(m, (x0, y0), (x1, y1), 1, -1); return
    cv2.rectangle(m, (x0+r, y0), (x1-r, y1), 1, -1); cv2.rectangle(m, (x0, y0+r), (x1, y1-r), 1, -1)
    for cx, cy in ((x0+r, y0+r), (x1-r, y0+r), (x0+r, y1-r), (x1-r, y1-r)): cv2.circle(m, (cx, cy), r, 1, -1)
K = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41))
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
        if bx:                                    # tracked screen box: guarantees cover where the colour key fails (dark UI)
            bm = np.zeros((H, W), np.uint8); rrect(bm, bx[0]-40, bx[1]-170, bx[2]+30, bx[3]+60)
            cur = np.maximum(cur, bm.astype(np.float32))
        # temporal: hold & decay over detection misses / motion blur, follow quickly when found
        mask = cur if prev is None else np.maximum(cur, prev * 0.82)
        prev = mask
        soft = cv2.GaussianBlur(mask, (0, 0), 14)[..., None]       # feathered edge
        small = cv2.resize(fr, (W // 6, H // 6), interpolation=cv2.INTER_AREA)
        bl = cv2.resize(cv2.GaussianBlur(small, (0, 0), 4.5), (W, H), interpolation=cv2.INTER_CUBIC)
        bl = cv2.GaussianBlur(bl, (0, 0), 6)
        fr = (fr * (1 - soft) + bl * soft).astype(np.uint8)
        stats[n] = int(mask.sum())
    else:
        prev = None
    wr.stdin.write(fr.tobytes()); n += 1
wr.stdin.close(); wr.wait()
json.dump(stats, open("privblur_stats.json", "w"))
print("frames", n, "processed", len(stats), "empty-mask frames", [k for k, v in stats.items() if v == 0][:40])
