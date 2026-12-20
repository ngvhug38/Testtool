import random, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

F = "/tmp/claude-0/s/604462459455/scratchpad/fonts/"
S = 2048
OUT = "/home/user/Testtool/giang-sinh-2026"
import os; os.makedirs(OUT, exist_ok=True)

def font(n, s): return ImageFont.truetype(F + n, s)

GOLD = (246, 205, 110)
WHITE = (255, 255, 255)

def background(seed):
    rnd = random.Random(seed)
    y, x = np.mgrid[0:S, 0:S].astype(np.float32)
    d = np.sqrt(((x - S * 0.5) / S) ** 2 + ((y - S * 0.42) / S) ** 2)
    t = np.clip(d / 0.75, 0, 1)[..., None]
    c0 = np.array([196, 22, 38], np.float32)
    c1 = np.array([70, 4, 14], np.float32)
    img = c0 * (1 - t) + c1 * t
    base = Image.fromarray(img.astype(np.uint8)).convert("RGBA")
    # bokeh
    bok = Image.new("RGBA", (S, S), (0, 0, 0, 0)); bd = ImageDraw.Draw(bok)
    for _ in range(70):
        r = rnd.randint(12, 70); cx = rnd.randint(0, S); cy = rnd.randint(0, S)
        col = rnd.choice([(255, 215, 120), (255, 240, 200), (255, 160, 120), (255, 255, 255)])
        bd.ellipse((cx - r, cy - r, cx + r, cy + r), fill=col + (rnd.randint(25, 70),))
    base.alpha_composite(bok.filter(ImageFilter.GaussianBlur(6)))
    # soft spotlight behind products
    glow = Image.new("L", (S, S), 0); ImageDraw.Draw(glow).ellipse((150, 450, S - 150, 1850), fill=110)
    glow = glow.filter(ImageFilter.GaussianBlur(220))
    base.alpha_composite(Image.merge("RGBA", (*[Image.new("L", (S, S), 255)] * 3, glow)).convert("RGBA") if False else
                         Image.composite(Image.new("RGBA", (S, S), (255, 230, 200, 255)), Image.new("RGBA", (S, S), (0, 0, 0, 0)), glow))
    # snow
    sn = Image.new("RGBA", (S, S), (0, 0, 0, 0)); sd = ImageDraw.Draw(sn)
    for _ in range(420):
        r = rnd.choice([2, 3, 3, 4, 5, 6]); cx = rnd.randint(0, S); cy = rnd.randint(0, S)
        sd.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(255, 255, 255, rnd.randint(90, 220)))
    base.alpha_composite(sn.filter(ImageFilter.GaussianBlur(0.8)))
    # snowflake glyphs
    fl = Image.new("RGBA", (S, S), (0, 0, 0, 0)); fd = ImageDraw.Draw(fl)
    for _ in range(14):
        cx = rnd.randint(0, S); cy = rnd.randint(0, 1700); r = rnd.randint(18, 46)
        for k in range(6):
            a = k * math.pi / 3
            fd.line((cx, cy, cx + r * math.cos(a), cy + r * math.sin(a)), fill=(255, 255, 255, 120), width=3)
    base.alpha_composite(fl)
    return base

def baubles(img):
    d = ImageDraw.Draw(img)
    for x, L, r, col in [(90, 150, 46, (230, 180, 60)), (190, 80, 34, (255, 255, 255)), (285, 190, 40, (30, 140, 70))]:
        d.line((x, 0, x, L), fill=(246, 205, 110, 255), width=4)
        d.rounded_rectangle((x - 12, L - 6, x + 12, L + 8), 4, fill=(200, 160, 70, 255))
        cy = L + 8 + r
        d.ellipse((x - r, cy - r, x + r, cy + r), fill=col + (255,))
        d.ellipse((x - r * 0.55, cy - r * 0.6, x - r * 0.1, cy - r * 0.2), fill=(255, 255, 255, 150))

def shadow_text(img, xy, text, f, fill, anchor="mm", blur=8, off=4, salpha=160):
    sh = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).text((xy[0] + off, xy[1] + off), text, font=f, fill=(40, 0, 5, salpha), anchor=anchor)
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(blur)))
    ImageDraw.Draw(img).text(xy, text, font=f, fill=fill, anchor=anchor)

def header(img):
    shadow_text(img, (S // 2, 125), "Merry Christmas", font("GreatVibes-Regular.ttf", 190), GOLD, blur=10, off=5, salpha=200)
    f = font("BeVietnamPro-ExtraBold.ttf", 54)
    shadow_text(img, (S // 2, 262), "GIÁNG SINH 2026 · ƯU ĐÃI THIẾT BỊ BÁN HÀNG", f, WHITE, blur=8, salpha=220)

def place(img, i, cfg):
    c = Image.open(f"final_cut{i}.png").crop(cfg["bbox"])
    w = cfg["w"]; h = round(c.height * w / c.width)
    c = c.resize((w, h), Image.LANCZOS)
    a = np.array(c.getchannel("A")).astype(np.float32)
    ft = cfg.get("fade_top", 0)
    if ft:
        ramp = np.clip(np.arange(h) / ft, 0, 1)
        top = (a[:6].max(axis=0) > 20).astype(np.float32)   # columns cut by the photo's top edge
        import cv2 as _cv
        top = _cv.dilate(top[None, :], np.ones((1, 61), np.uint8))[0]
        wx = _cv.GaussianBlur(top[None, :], (0, 0), 25)[0].clip(0, 1)
        wx = np.clip(wx * 1.5, 0, 1)
        k = (1 - ramp[:, None]) * wx[None, :]          # 1 at cut edge, 0 inside
        rgb = np.array(c.convert("RGB")).astype(np.float32)
        dark = np.array([58, 3, 11], np.float32)
        dk = np.clip(k * 1.2, 0, 1)[..., None] ** 0.9   # darken first ...
        rgb = rgb * (1 - dk) + dark * dk
        a *= (1 - k) ** 1.6                            # ... then dissolve
        c = Image.fromarray(rgb.clip(0, 255).astype(np.uint8)).convert("RGBA")
    c.putalpha(Image.fromarray(a.clip(0, 255).astype(np.uint8)))
    x, y = cfg["x"], cfg["y"]
    # contact shadow
    m = Image.new("L", (S, S), 0)
    bx0, bx1 = x + int(w * cfg.get("sh0", 0.05)), x + int(w * cfg.get("sh1", 0.95))
    by = y + int(h * cfg.get("shy", 0.97))
    ImageDraw.Draw(m).ellipse((bx0, by - 45, bx1, by + 45), fill=150)
    m = m.filter(ImageFilter.GaussianBlur(40))
    img.alpha_composite(Image.composite(Image.new("RGBA", (S, S), (25, 0, 5, 255)), Image.new("RGBA", (S, S), (0, 0, 0, 0)), m))
    img.alpha_composite(c, (x, y))

def phone_icon(img, cx, cy, r, col):
    d = ImageDraw.Draw(img)
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=col)
    em = Image.new("RGBA", (160, 160), (0, 0, 0, 0))
    ImageDraw.Draw(em).text((80, 80), "📞", font=ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf", 109), embedded_color=True, anchor="mm")
    # white silhouette of emoji
    al = em.getchannel("A")
    wht = Image.new("RGBA", em.size, (255, 255, 255, 255)); wht.putalpha(al)
    s = int(r * 1.25); wht = wht.resize((s, s), Image.LANCZOS)
    img.alpha_composite(wht, (cx - s // 2, cy - s // 2))

QR_SRC = "/root/.claude/uploads/42de70ac-4c0e-5194-b207-9e8d7a30ee57/45051522-image.jpg"
QR_BOX = (240, 470, 745, 975)

def qr_tile(size):
    q = Image.open(QR_SRC).convert("L").crop(QR_BOX)
    bb = q.point(lambda v: 255 if v < 128 else 0).getbbox()
    q = q.crop(bb)
    pad = int(q.width * 0.06)
    t = Image.new("L", (q.width + 2 * pad, q.height + 2 * pad), 255); t.paste(q, (pad, pad))
    t = t.point(lambda v: 0 if v < 140 else 255)
    return t.resize((size, size), Image.LANCZOS).convert("RGBA")

def footer(img):
    y0 = 1640
    band = Image.new("RGBA", (S, S - y0 + 40), (0, 0, 0, 0))
    bd = ImageDraw.Draw(band)
    for k in range(band.height):
        a = min(255, int(255 * min(1, k / 60)))
        bd.line((0, k, S, k), fill=(60, 4, 12, int(a * 0.85)))
    img.alpha_composite(band, (0, y0 - 40))
    x0, x1, cy0, cy1 = 70, S - 70, y0, S - 46
    sh = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((x0 + 6, cy0 + 12, x1 + 6, cy1 + 12), 48, fill=(0, 0, 0, 150))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(18)))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((x0, cy0, x1, cy1), 48, fill=(255, 255, 255, 255), outline=GOLD + (255,), width=6)
    midy = (cy0 + cy1) // 2
    phone_icon(img, x0 + 125, midy - 40, 88, (34, 160, 90, 255))
    d = ImageDraw.Draw(img)
    tx = x0 + 260
    d.text((tx, cy0 + 34), "Liên hệ em Hưng KiotViet", font=font("BeVietnamPro-Bold.ttf", 56), fill=(150, 15, 30), anchor="la")
    d.text((tx - 4, cy0 + 100), "0327 012 877", font=font("BeVietnamPro-Black.ttf", 132), fill=(20, 120, 65), anchor="la")
    # zalo pill
    py0, py1 = cy1 - 100, cy1 - 30
    px1 = 1580
    d.rounded_rectangle((x0 + 40, py0, px1, py1), 35, fill=(0, 104, 255))
    d.text(((x0 + 40 + px1) // 2, (py0 + py1) // 2), "Zalo 0327012877 · Quét mã QR bên cạnh để nhận ưu đãi", font=font("BeVietnamPro-Bold.ttf", 42), fill=WHITE, anchor="mm")
    # QR
    qs = cy1 - cy0 - 36
    qx = x1 - 22 - qs
    d.rounded_rectangle((qx - 8, cy0 + 10, qx + qs + 8, cy1 - 10), 24, outline=(0, 104, 255), width=6)
    img.alpha_composite(qr_tile(qs - 8), (qx + 4, cy0 + 22))

CFG = {
    1: dict(bbox=(67, 0, 2576, 1876), w=1800, x=S - 1800, y=0, fade_top=0),
    2: dict(bbox=(90, 191, 1837, 2279), w=1110, x=(S - 1110) // 2 + 20, y=0),
    3: dict(bbox=(24, 0, 2561, 2417), w=1460, x=S - 1460, y=0),
    4: dict(bbox=(70, 0, 2560, 2560), w=1420, x=S - 1420, y=0),
}

def build(i):
    img = background(100 + i)
    cfg = CFG[i]
    c = Image.open(f"final_cut{i}.png").crop(cfg["bbox"])
    h = round(c.height * cfg["w"] / c.width)
    bottom = {1: 1665, 2: 1665, 3: 1672, 4: 1784}[i]
    cfg["y"] = bottom - h
    cfg["fade_top"] = {1: 260, 2: 0, 3: 200, 4: 240}[i]
    if i == 4: cfg["shy"] = 0.8; cfg["fade_x0"] = 0.8; cfg["fade_w"] = 120
    if i == 1: cfg["fade_x0"] = 0.52; cfg["fade_w"] = 200
    if i == 3: cfg["fade_x0"] = 0.62; cfg["fade_w"] = 240
    place(img, i, cfg)
    if i in (1, 3, 4):
        # darken top band slightly so header stays readable over faded tree
        g = Image.new("L", (S, S), 0); gd = ImageDraw.Draw(g)
        for k in range(340): gd.line((0, k, S, k), fill=int(170 * (1 - k / 340) ** 1.3))
        img.alpha_composite(Image.composite(Image.new("RGBA", (S, S), (90, 5, 15, 255)), Image.new("RGBA", (S, S), (0, 0, 0, 0)), g))
    baubles(img)
    header(img)
    footer(img)
    out = f"{OUT}/kiotviet-giang-sinh-{i}.jpg"
    img.convert("RGB").save(out, quality=92)
    print(out, cfg["y"])

import sys
for i in (map(int, sys.argv[1:]) if len(sys.argv) > 1 else (1, 2, 3, 4)):
    build(i)
