"""Ghep 3 anh chup man hinh chat thanh video cuon, dung chuyen dong + cach hien thi hoc tu video mau.

python motion/screens_to_video.py a.jpg b.jpg c.jpg -o out.mp4
(anh theo thu tu cu -> moi; anh dau duoc phong len cung chieu rong)
"""
import argparse, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FPS = 60
W, H = 1188, 2576
CHAT_T, CHAT_B = 272, 2350           # vung noi dung (duoi header, tren o nhap tin)
V = CHAT_B - CHAT_T                  # chieu cao vung nhin
BG = (226, 233, 241)
PT = W / 393                         # px moi point
DECEL = 0.998                        # iOS UIScrollView normal deceleration / ms
FONTS = ["/System/Library/Fonts/SFNS.ttf", "/usr/share/fonts/opentype/inter/Inter-Medium.otf",
         "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]
REF_RANGE = 3130                     # scroll range the gesture plan was tuned for


def load(paths):
    ims = []
    for p in paths:
        im = Image.open(p).convert("RGB")
        if im.size != (W, H):            # exact size: never leaves black rows
            im = im.resize((W, H), Image.LANCZOS)
        ims.append(np.array(im))
    return ims


def find_offset(p, q):
    """q row y == p row y+off. Search on grayscale, ignoring right edge (scrollbar/buttons)."""
    P, Q = p[..., :].mean(2), q.mean(2)
    errs = []
    for off in range(200, V - 200):
        ys = np.arange(CHAT_T, CHAT_B - off)
        errs.append((((P[ys + off, 20:1040:4] - Q[ys, 20:1040:4]) ** 2).mean(), off))
    best = min(errs)
    if best[0] > 0.1 * np.median([e for e, _ in errs]):
        raise SystemExit(f"Hai anh khong chong nhau du de ghep (sai so {best[0]:.0f}). Chup them anh o giua.")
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
        lum = im[CHAT_T:CHAT_B, 1166:1186].mean(2)          # right-edge strip (content never reaches it)
        dark = lum.min(1) < 190                               # darkest column = thumb (tolerates upscaled/blurred images)
        ys = np.where(dark)[0]
        if len(ys) > 50:
            run = max(np.split(ys, np.where(np.diff(ys) > 3)[0] + 1), key=len)
            out.append((run[0] + CHAT_T, run[-1] + CHAT_T) if len(run) > 50 else None)
        else:
            out.append(None)
    return out


# ---------------- motion: flings with iOS deceleration + rubber band ----------------
def plan_gestures(smax):
    """(t_start, signed distance px [+ = toi tin moi hon], gap to next gesture s)
    Nhip lay tu video mau: doc cham -> vuot nhanh toi cuoi (nay) -> dung -> vuot nguoc nhanh -> vuot manh ve cuoi."""
    g = [(0.80, 420, 1.0), (1.80, 470, 0.9), (2.70, 380, 1.1), (3.80, 520, 0.8),
         (4.60, 600, 0.35), (4.95, 1100, 2.65),
         (7.60, -450, 0.55), (8.15, -600, 0.5), (8.65, -700, 0.45), (9.10, -480, 1.4),
         (10.50, 700, 0.35), (10.85, 900, 0.35), (11.20, 1300, 2.6)]
    k = smax / REF_RANGE                 # scale distances to this conversation's length
    return [(t, d * k, gap) for t, d, gap in g]


def simulate(duration, smax, gestures):
    n = int(duration * FPS)
    s, v, over, ov_v = 0.0, 0.0, 0.0, 0.0
    OMEGA = 7.0                          # critically damped spring: ~0.6s bounce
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
        if over or ov_v:                               # in rubber band: spring takes over
            h = dt / 1000
            ov_v += (-OMEGA * OMEGA * over - 2 * OMEGA * ov_v) * h
            over += ov_v * h
            if over <= PT and ov_v <= 0: over, ov_v = 0.0, 0.0   # settled (< 1pt)
            v = 0
        else:
            s += v * dt / 1000
            if s > smax:                               # hit bottom: hand velocity to the spring
                over, ov_v = s - smax, v * 1.6; s = smax; v = 0
            if s < 0:                                  # top: same spring, mirrored
                over, ov_v = 0.0, 0.0; s = 0; v = 0
        pos.append(s); overs.append(over); moving.append(abs(v) > 8 or over > 0)
    return np.array(pos), np.array(overs), np.array(moving)


def fade(moving, fade_in, fade_out, hold):
    """opacity: 1 while moving, stays for `hold` s after stop, then fades out."""
    a, op, idle = [], 0.0, 99
    for m in moving:
        idle = 0 if m else idle + 1 / FPS
        target = 1.0 if idle < hold else 0.0
        step = (1 / FPS) / (fade_in if target > op else fade_out)
        op = min(target, op + step) if target > op else max(target, op - step)
        a.append(op)
    return np.array(a)


# scroll-to-bottom button, measured on the real button (screenshot 1 + sample recording):
# circle d=34pt at (364.9, 743.8)pt, two chevrons 9pt wide x 4.6pt tall (incl. stroke), 4.6pt apart, ~1pt stroke,
# grey #737373, very soft shadow 1pt down.
BTN_C = (364.9, 743.8); BTN_R = 16.95


def make_button(scale=1.0):
    S = 4; r = BTN_R * PT * scale; pad = 8 * PT; size = int(2 * (BTN_R * PT + pad)) | 1
    c = size * S / 2
    big = Image.new("RGBA", (size * S, size * S), (0, 0, 0, 0))
    sh = Image.new("RGBA", big.size, (0, 0, 0, 0))
    off = 1.0 * PT * S * scale
    ImageDraw.Draw(sh).ellipse([c - r * S, c - r * S + off, c + r * S, c + r * S + off], fill=(30, 45, 70, 34))
    big = Image.alpha_composite(big, sh.filter(ImageFilter.GaussianBlur(2.2 * PT * S * scale + 1)))
    d = ImageDraw.Draw(big)
    d.ellipse([c - r * S, c - r * S, c + r * S, c + r * S], fill=(255, 255, 255, 255))
    k = PT * S * scale
    hw, hh, lw = 3.95 * k, 3.6 * k, max(1, round(0.95 * k))   # centre-line size (stroke adds ~1pt)
    col = (115, 115, 115, 255)
    for top in (-4.3 * k, 0.33 * k):
        pts = [(c - hw, c + top), (c, c + top + hh), (c + hw, c + top)]
        d.line(pts, fill=col, width=lw, joint="curve")
        for x, y in (pts[0], pts[2]):                      # round caps
            d.ellipse([x - lw / 2, y - lw / 2, x + lw / 2, y + lw / 2], fill=col)
    return big.resize((size, size), Image.LANCZOS)


def button_track(show):
    """Per frame (scale, alpha). Learned from the sample: appears with a quick pop (30% -> 100% size,
    ease-out, ~0.15s, opaque almost at once); disappears with a short fade (~0.1s) at full size."""
    out, t_on, t_off, vis = [], None, None, bool(show[0])
    for f, b in enumerate(show):
        t = f / FPS
        if b and not vis: t_on, vis = t, True
        if not b and vis: t_off, vis = t, False
        if vis:
            if t_on is None: out.append((1.0, 1.0)); continue
            u = min(1, (t - t_on) / 0.15); e = 1 - (1 - u) ** 3
            out.append((0.3 + 0.7 * e, min(1, 0.4 + (t - t_on) / 0.05 * 0.6)))
        else:
            a = 0.0 if t_off is None else max(0, 1 - (t - t_off) / 0.1)
            out.append((1.0, a))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("images", nargs="+")
    ap.add_argument("-o", "--out", default="chat_scroll.mp4")
    ap.add_argument("--chip", default=None, help="chu tren nhan ngay, vd 'T3, 17/11'")
    ap.add_argument("--seconds", type=float, default=None, help="mac dinh: het cu vuot cuoi + 2.8s")
    a = ap.parse_args()

    ims = load(a.images)
    canvas, offs = stitch(ims)
    smax = offs[-1]
    anchors = thumb_anchor(ims)
    track_top = round(93 * PT)
    if any(anchors):
        th_h = np.mean([b - t for t, b in [x for x in anchors if x]])
        th_s = [o for o, x in zip(offs, anchors) if x]
        th_y = [x[0] for x in anchors if x]
        track_bot = max(x[1] for x in anchors if x)
    else:                                            # no thumb in the screenshots: use the learned spec
        track_bot = round(767 * PT); th_h = round(67 * PT)
        th_s, th_y = [0, smax], [track_top + 0.75 * (track_bot - track_top - th_h), track_bot - th_h]
    print("offsets", offs, "thumb anchors", anchors)

    header = Image.fromarray(ims[-1][:CHAT_T])           # status bar + header (moi nhat)
    footer = Image.fromarray(ims[-1][CHAT_B:])
    bx, by = BTN_C[0] * PT, BTN_C[1] * PT
    btn_cache = {}

    gestures = plan_gestures(smax)
    seconds = a.seconds or gestures[-1][0] + gestures[-1][2] + 0.2
    pos, over, moving = simulate(seconds, smax, gestures)
    bar_op = fade(moving, 0.12, 0.25, 1.0)
    at_bottom = (smax - pos < 2) | (over > 0)
    chip_op = fade(moving & ~at_bottom, 0.15, 0.2, 1.0)
    chip_op = np.minimum(chip_op, np.array([max(0.0, 1 - k) for k in np.convolve(at_bottom.astype(float), np.ones(12) / 12)[:len(at_bottom)]]))  # an ngay khi cham day (~0.2s)
    btn_show = (smax - pos) > V
    btn_anim = button_track(btn_show)
    font = next(ImageFont.truetype(f, round(11 * PT)) for f in FONTS if __import__("os").path.exists(f))
    chip_text = a.chip

    ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                           "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
                           "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-pix_fmt", "yuv420p",
                           "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                           "-movflags", "+faststart", a.out], stdin=subprocess.PIPE)
    for f in range(len(pos)):
        s, ov = pos[f], over[f]
        frame = np.empty((H, W, 3), np.uint8); frame[:] = BG
        y0 = int(round(s + ov)) + CHAT_T
        src = canvas[y0:y0 + V]
        frame[CHAT_T:CHAT_T + len(src)] = src
        img = Image.fromarray(frame).convert("RGBA")
        ov_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov_layer)

        # scrollbar thumb (piecewise-linear through the screenshots' own thumb positions)
        top = float(np.interp(s, th_s, th_y, left=None, right=None))
        if s > th_s[-1]: top = th_y[-1]
        h = th_h
        if ov > 0:                                     # compress toward ~10pt at the bottom edge
            nh = max(10 * PT, h - ov * 3); top += h - nh; h = nh
        if bar_op[f] > 0:
            d.rounded_rectangle([1170, top, 1179, top + h], radius=4.5, fill=(0, 0, 0, int(100 * bar_op[f])))
        # floating date chip, left of the thumb, moves with scroll progress
        if chip_text and chip_op[f] > 0:
            prog = min(1, max(0, (top - track_top) / max(1, track_bot - th_h - track_top)))
            cy = track_top + prog * (track_bot - track_top - 16 * PT)   # spec: follows progress along the track
            tw = d.textlength(chip_text, font=font); pad = 6 * PT; ch = 16 * PT
            right = 1170 - 7 * PT
            d.rounded_rectangle([right - tw - 2 * pad, cy, right, cy + ch], radius=ch / 2,
                                fill=(0, 0, 0, int(59 * chip_op[f])))
            d.text((right - pad - tw, cy + ch / 2), chip_text, font=font, anchor="lm",
                   fill=(255, 255, 255, int(255 * chip_op[f])))
        img = Image.alpha_composite(img, ov_layer)
        sc, al = btn_anim[f]
        if al > 0:
            key = round(sc, 2)
            if key not in btn_cache: btn_cache[key] = make_button(key)
            b = btn_cache[key]
            if al < 1: b = b.copy(); b.putalpha(b.getchannel("A").point(lambda x: int(x * al)))
            img.alpha_composite(b, (round(bx - b.width / 2), round(by - b.height / 2)))
        img = img.convert("RGB")
        img.paste(header, (0, 0)); img.paste(footer, (0, CHAT_B))
        ff.stdin.write(img.tobytes())
    ff.stdin.close(); ff.wait()
    print("wrote", a.out, f"{len(pos)/FPS:.1f}s", "scroll range", round(pos.min()), round(pos.max()), "of", smax)


if __name__ == "__main__":
    main()
