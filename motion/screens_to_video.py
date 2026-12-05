"""Ghep 3 anh chup man hinh chat thanh video cuon, dung chuyen dong + cach hien thi hoc tu video mau.

python motion/screens_to_video.py a.jpg b.jpg c.jpg -o out.mp4
(anh theo thu tu cu -> moi; anh dau duoc phong len cung chieu rong)
"""
import argparse, math, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FPS = 60
W, H = 1188, 2576
CHAT_T, CHAT_B = 272, 2350           # vung noi dung (duoi header, tren o nhap tin)
V = CHAT_B - CHAT_T                  # chieu cao vung nhin
BG = (226, 233, 241)
PT = W / 393                         # px moi point
DECEL = 0.998                        # iOS UIScrollView normal deceleration / ms
FONT = "/usr/share/fonts/opentype/inter/Inter-Medium.otf"


def load(paths):
    ims = []
    for p in paths:
        im = Image.open(p).convert("RGB")
        if im.size != (W, H):
            im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS).crop((0, 0, W, H))
        ims.append(np.array(im))
    return ims


def find_offset(p, q):
    """q row y == p row y+off. Search on grayscale, ignoring right edge (scrollbar/buttons)."""
    P, Q = p[..., :].mean(2), q.mean(2)
    best = None
    for off in range(200, V - 200):
        ys = np.arange(CHAT_T, CHAT_B - off)
        d = ((P[ys + off, 20:1040:4] - Q[ys, 20:1040:4]) ** 2).mean()
        if best is None or d < best[0]:
            best = (d, off)
    return best[1]


def stitch(ims):
    offs = [0]
    for i in range(1, len(ims)):
        offs.append(offs[-1] + find_offset(ims[i - 1], ims[i]))
    total = offs[-1] + CHAT_B
    canvas = np.zeros((total, W, 3), np.uint8)
    canvas[:] = BG
    for i, (im, o) in enumerate(zip(ims, offs)):
        top = CHAT_T
        # each later image takes over 15% into the overlap (drops overlays at the bottom of the previous one)
        if i > 0:
            overlap = offs[i - 1] + CHAT_B - (o + CHAT_T)
            top = o + CHAT_T + int(overlap * 0.15)
        piece = im[top - o:CHAT_B].copy()
        piece[:, 1158:] = BG          # xoa thanh cuon tinh trong anh
        canvas[top:top + len(piece)] = piece
    return canvas, offs


def thumb_anchor(ims):
    out = []
    for im in ims:
        col = im[CHAT_T:CHAT_B, 1176].mean(1)
        ys = np.where(col < 190)[0]
        out.append((ys.min() + CHAT_T, ys.max() + CHAT_T) if len(ys) > 50 else None)
    return out


# ---------------- motion: flings with iOS deceleration + rubber band ----------------
def plan_gestures():
    """(t_start, signed distance px [+ = toi tin moi hon], gap to next gesture s)
    Nhip lay tu video mau: doc cham -> vuot nhanh toi cuoi (nay) -> dung -> vuot nguoc nhanh -> vuot manh ve cuoi."""
    g = [(0.80, 420, 1.0), (1.80, 470, 0.9), (2.70, 380, 1.1), (3.80, 520, 0.8),
         (4.60, 600, 0.35), (4.95, 1000, 2.0),
         (7.00, -450, 0.55), (7.55, -600, 0.5), (8.05, -700, 0.45), (8.50, -480, 1.4),
         (9.90, 700, 0.35), (10.25, 900, 0.35), (10.60, 1100, 2.0)]
    return g


def simulate(duration, smax, gestures):
    n = int(duration * FPS)
    s, v, over = 0.0, 0.0, 0.0
    ramp = []  # (t0, v_target)
    pos, overs, moving = [], [], []
    gi = 0
    dt = 1000 / FPS
    for f in range(n):
        t = f / FPS
        while gi < len(gestures) and gestures[gi][0] <= t:
            t0, d, gap = gestures[gi]
            vt = d / (0.4995 * (1 - DECEL ** (gap * 1000)))
            ramp = (t0, v, vt); gi += 1
        if ramp and t - ramp[0] < 0.09:            # finger drag: speed builds up over ~90ms
            k = (t - ramp[0]) / 0.09; k = k * k * (3 - 2 * k)
            v = ramp[1] + (ramp[2] - ramp[1]) * k
        else:
            v *= DECEL ** dt
        if abs(v) < 8: v = 0
        s += v * dt / 1000
        if s > smax:                                   # rubber band at the bottom
            over += s - smax; s = smax; v *= 0.55
        if s < 0: s = 0; v = 0
        if v == 0 and over:
            over *= 0.86 ** (dt / 16.7)
            if over < 0.5: over = 0
        else:
            over = min(over, 260)
        pos.append(s); overs.append(over); moving.append(abs(v) > 8 or over > 0)
    return np.array(pos), np.array(overs), np.array(moving)


def fade(moving, start_delay, fade_in, fade_out, hold):
    """opacity: 1 while moving, stays for `hold` s after stop, then fades out."""
    a, op, idle = [], 0.0, 99
    for m in moving:
        idle = 0 if m else idle + 1 / FPS
        target = 1.0 if idle < hold else 0.0
        step = (1 / FPS) / (fade_in if target > op else fade_out)
        op = min(target, op + step) if target > op else max(target, op - step)
        a.append(op)
    return np.array(a)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("images", nargs="+")
    ap.add_argument("-o", "--out", default="chat_scroll.mp4")
    ap.add_argument("--chip", default=None, help="chu tren nhan ngay, vd 'T3, 17/11'")
    ap.add_argument("--seconds", type=float, default=12.6)
    a = ap.parse_args()

    ims = load(a.images)
    canvas, offs = stitch(ims)
    smax = offs[-1]
    anchors = thumb_anchor(ims)
    th_h = np.mean([b - t for t, b in [x for x in anchors if x]])
    th_s = [o for o, x in zip(offs, anchors) if x]
    th_y = [x[0] for x in anchors if x]
    track_top, track_bot = round(93 * PT), max(x[1] for x in anchors if x)
    print("offsets", offs, "thumb anchors", anchors)

    header = Image.fromarray(ims[-1][:CHAT_T])           # status bar + header (moi nhat)
    footer = Image.fromarray(ims[-1][CHAT_B:])
    # scroll-to-bottom button lifted from the first screenshot (it is visible there)
    bx, by, R = 1102, 2247, 70
    btn = Image.fromarray(ims[0][by - R:by + R, bx - R:bx + R]).convert("RGBA")
    yy, xx = np.mgrid[-R:R, -R:R]; rr = np.hypot(xx, yy)
    btn_alpha = np.clip((66 - rr) / 10, 0, 1)

    pos, over, moving = simulate(a.seconds, smax, plan_gestures())
    bar_op = fade(moving, 0, 0.12, 0.25, 1.0)
    at_bottom = (smax - pos < 2) | (over > 0)
    chip_op = fade(moving & ~at_bottom, 0, 0.15, 0.2, 1.0)
    chip_op = np.minimum(chip_op, np.array([max(0.0, 1 - k) for k in np.convolve(at_bottom.astype(float), np.ones(12) / 12)[:len(at_bottom)]]))  # an ngay khi cham day (~0.2s)
    btn_show = (smax - pos) > V
    btn_op, o = [], 0.0
    for b in btn_show:
        o = min(1, o + 1 / FPS / 0.4) if b else max(0, o - 1 / FPS / 0.25); btn_op.append(o)
    font = ImageFont.truetype(FONT, round(11 * PT))
    chip_text = a.chip

    ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                           "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
                           "-pix_fmt", "yuv420p", "-movflags", "+faststart", a.out], stdin=subprocess.PIPE)
    for f in range(len(pos)):
        s, ov = pos[f], over[f]
        frame = np.empty((H, W, 3), np.uint8); frame[:] = BG
        y0 = int(round(s + ov * 0.5)) + CHAT_T     # rubber band shows half the overscroll
        src = canvas[y0:y0 + V]
        frame[CHAT_T:CHAT_T + len(src)] = src
        img = Image.fromarray(frame).convert("RGBA")
        ov_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov_layer)

        # scrollbar thumb (piecewise-linear through the screenshots' own thumb positions)
        top = float(np.interp(s, th_s, th_y, left=None, right=None))
        if s > th_s[-1]: top = th_y[-1]
        h = th_h
        if ov > 0:                                     # compress at the bottom edge
            nh = max(30, h - ov * 1.2); top += h - nh; h = nh
        if bar_op[f] > 0:
            d.rounded_rectangle([1170, top, 1179, top + h], radius=4.5, fill=(0, 0, 0, int(100 * bar_op[f])))
        # floating date chip, left of the thumb, moves with scroll progress
        if chip_text and chip_op[f] > 0:
            prog = (top - track_top) / max(1, track_bot - th_h - track_top)
            cy = top + prog * (h - 16 * PT)
            tw = d.textlength(chip_text, font=font); pad = 6 * PT; ch = 16 * PT
            right = 1170 - 7 * PT
            d.rounded_rectangle([right - tw - 2 * pad, cy, right, cy + ch], radius=ch / 2,
                                fill=(0, 0, 0, int(59 * chip_op[f])))
            d.text((right - pad - tw, cy + ch / 2), chip_text, font=font, anchor="lm",
                   fill=(255, 255, 255, int(255 * chip_op[f])))
        img = Image.alpha_composite(img, ov_layer)
        if btn_op[f] > 0:
            b = btn.copy(); b.putalpha(Image.fromarray((btn_alpha * 255 * btn_op[f]).astype(np.uint8)))
            img.alpha_composite(b, (bx - R, by - R))
        img = img.convert("RGB")
        img.paste(header, (0, 0)); img.paste(footer, (0, CHAT_B))
        ff.stdin.write(img.tobytes())
    ff.stdin.close(); ff.wait()
    print("wrote", a.out, f"{len(pos)/FPS:.1f}s", "scroll range", round(pos.min()), round(pos.max()), "of", smax)


if __name__ == "__main__":
    main()
