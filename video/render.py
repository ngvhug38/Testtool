import sys, subprocess, math, os
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from hl import HL

W, H, FPS = 1080, 1920, 30
RED = (165, 14, 20); DRED = (110, 6, 12); GOLD = (245, 183, 0); BG = (255, 247, 238)
INK = (43, 27, 23); GREY = (110, 95, 90); WHITE = (255, 255, 255)
FR = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
_fc = {}
def F(sz, b=False):
    k = (sz, b)
    if k not in _fc: _fc[k] = ImageFont.truetype(FB if b else FR, sz)
    return _fc[k]

def ease(x):
    x = max(0, min(1, x)); return 1 - (1 - x) ** 3
def easeio(x):
    x = max(0, min(1, x)); return x * x * (3 - 2 * x)

def tokens(s):
    out = []
    parts = s.split('**')
    for i, part in enumerate(parts):
        for j, w in enumerate(part.split()):
            glue = j == 0 and i > 0 and bool(out) and part[:1] not in (' ', '') and parts[i-1][-1:] not in (' ', '')
            out.append((w, i % 2 == 1, glue))
    return out

def rich(draw, s, x, y, width, sz, color=INK, bcolor=RED, lh=1.38, align='left', bsz=None):
    """draw rich text; returns bottom y. draw may be None to measure"""
    toks = tokens(s); lines = []; cur = []; cw = 0; sp = F(sz).getlength(' ')
    for w, b, g in toks:
        wl = F(bsz or sz, b).getlength(w) if b else F(sz).getlength(w)
        if cur and not g and cw + sp + wl > width:
            lines.append((cur, cw)); cur = []; cw = 0
        cw += (sp if cur and not g else 0) + wl; cur.append((w, b, wl, g))
    if cur: lines.append((cur, cw))
    for ln, lw in lines:
        cx = x + (width - lw) / 2 if align == 'center' else x
        if draw:
            first = True
            for w, b, wl, g in ln:
                if g and not first: cx -= sp
                first = False
                draw.text((cx, y), w, font=F(bsz or sz, True) if b else F(sz), fill=bcolor if b else color)
                cx += wl + sp
        y += sz * lh
    return y

def phone_img(k):
    im = Image.open(f'crops/s{k}.png').convert('RGBA')
    # make outer white background transparent
    tmp = im.convert('RGB'); key = (1, 254, 3)
    w, h = tmp.size
    for p in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, 0), (w // 2, h - 1)]:
        if sum(tmp.getpixel(p)) > 660:
            ImageDraw.floodfill(tmp, p, key, thresh=45)
    mask = Image.new('L', (w, h), 255)
    px = tmp.load(); mp = mask.load()
    for yy in range(h):
        for xx in range(w):
            if px[xx, yy] == key: mp[xx, yy] = 0
    g = im.convert('L').load(); mp = mask.load()
    for yy in range(h):
        dark = [xx for xx in range(w) if g[xx, yy] < 90]
        if len(dark) < 2:
            continue
        x0, x1 = dark[0], dark[-1]
        for xx in range(0, max(0, x0 - 1)): mp[xx, yy] = 0
        for xx in range(min(w, x1 + 2), w): mp[xx, yy] = 0
    mask = mask.filter(ImageFilter.GaussianBlur(0.8))
    if os.path.exists(f'crops_sr/s{k}.png'):
        big = Image.open(f'crops_sr/s{k}.png').convert('RGB')
        th = 1700; tw = round(big.width * th / big.height)
        big = big.resize((tw, th), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.4, 70, 2))
        im = big.convert('RGBA'); mask = mask.resize((tw, th), Image.LANCZOS)
    im.putalpha(mask)
    return im

def header(img, d, prog=None):
    d.rectangle((0, 0, W, 150), fill=RED)
    d.text((W / 2, 52), 'HƯỚNG DẪN KÊ KHAI TỜ KHAI 03/CNKD-TMĐT', font=F(38, True), fill=WHITE, anchor='mm')
    d.text((W / 2, 106), 'Ứng dụng eTax Mobile  •  Nghị định 117/2025/NĐ-CP', font=F(28), fill=(255, 220, 210), anchor='mm')
    d.rectangle((0, 150, W, 162), fill=DRED)
    if prog is not None: d.rectangle((0, 150, int(W * prog), 162), fill=GOLD)

def footer(d):
    d.rectangle((0, 1840, W, H), fill=RED)
    d.text((W / 2, 1880), 'Sếp Hưng Trùm Kiotviet  •  Hướng dẫn thuế cho hộ kinh doanh', font=F(28, True), fill=WHITE, anchor='mm')

# --------------------------------------------------------------------------------
STEPS = {
1: ('Mở danh sách chức năng', 'Đăng nhập **eTax Mobile** → chọn **Xem tất cả chức năng**.'),
2: ('Chọn tờ khai 03/CNKD-TMĐT', 'Chọn tab **Hộ kinh doanh** → **Hoàn thuế** → **Tờ khai đề nghị hoàn thuế cho hoạt động kinh doanh TMĐT áp dụng cho năm 2025 (03/CNKD-TMĐT)**.'),
3: ('Nộp hồ sơ', 'Hệ thống hiển thị thủ tục hành chính tương ứng với tờ khai 03/CNKD-TMĐT. Nhấn **Nộp hồ sơ**.'),
4: ('Kiểm tra kỳ kê khai', 'Hệ thống hiển thị thông tin người nộp thuế và kỳ kê khai (**năm hiện tại − 1**). Nhấn **Tiếp tục** để ứng dụng kiểm tra điều kiện hoàn thuế.'),
5: ('Xác nhận doanh thu', 'Hệ thống tự động lấy số liệu cơ quan thuế đã tổng hợp. Đồng ý → giữ **Không** và nhấn **Tiếp tục**. Muốn khai theo số thực tế → chọn **Có**.'),
6: ('Khai doanh thu thực tế', 'Khi chọn **Có**, hệ thống hiển thị thêm các trường để nhập **doanh thu kê khai**, **lý do** và **đính kèm hồ sơ**.'),
7: ('Xem chi tiết doanh thu', 'Nhấn **Xem chi tiết** tại từng nhóm ngành nghề để xem bảng doanh thu chi tiết – giống chức năng Tra cứu doanh thu Hộ kinh doanh.'),
8: ('Số thuế đã nộp NSNN', 'Kê khai **số thuế đã nộp vào NSNN** cho hoạt động kinh doanh trên nền tảng TMĐT. Số liệu được **tự động lấy** từ dữ liệu cơ quan thuế.'),
9: ('Đề nghị xử lý nộp thừa', 'Mục III: chỉ tiêu **[18] Đề nghị hoàn trả** và **[19] Đề nghị bù trừ nghĩa vụ thuế phải nộp các kỳ khác** do hệ thống **tự động tính**, không cho sửa.'),
10: ('Thông tin nhận tiền hoàn', 'Khi [18.3] ≥ 0, mặc định chọn **Chuyển khoản** (Tiền mặt bị khóa). Nhập đủ **Tên chủ tài khoản, Số tài khoản, Tỉnh/Thành phố, Ngân hàng/KBNN**.'),
11: ('Đề nghị bù trừ', 'Màn hình này chỉ hiển thị khi chỉ tiêu **[19.3] Tổng cộng đề nghị bù trừ** nghĩa vụ thuế phải nộp các kỳ khác **lớn hơn 0**.'),
12: ('Kiểm tra lại tờ khai', 'Nhấn **Tiếp tục** → màn hình **Thông tin chi tiết tờ khai**. Kiểm tra lại toàn bộ thông tin đã chính xác chưa.'),
13: ('Đính kèm tài liệu', 'Nhấn **Tiếp tục** → màn hình **Đính kèm tài liệu**: chọn tên tài liệu và tải hồ sơ lên (PDF, JPG, PNG, DOC, XLS…).'),
14: ('Xác thực OTP', 'Nhấn **Nộp tờ khai** → nhập **mã OTP** được gửi về **SMS và email**.'),
15: ('Nộp thành công!', 'Hệ thống thông báo **Nộp tờ khai thành công**, kèm mã giao dịch, mã hồ sơ, số tiền đề nghị hoàn, ngày nộp và cơ quan thuế tiếp nhận.'),
}
KEY = {4: '⚠ DỄ BỊ TỪ CHỐI', 5: 'QUAN TRỌNG', 9: 'TỰ ĐỘNG TÍNH', 10: '⚠ NHẬP KỸ', 14: 'SẮP XONG!', 15: '✔ HOÀN TẤT'}
WARN = [
 'Đã có hồ sơ hoàn thuế **đang xử lý** → chờ kết quả, **không cho nộp tiếp**.',
 'Đã **được hoàn thuế** của năm đó → không được nộp tiếp đề nghị hoàn cùng năm.',
 'Tổng doanh thu **> 100 triệu**, hoặc ≤ 100 triệu nhưng **không có doanh thu** từ tờ khai 01, 02/CNKD-TMĐT → không thuộc trường hợp được hoàn. Tra cứu tại **Tra cứu doanh thu Hộ kinh doanh**.',
]

def content_alpha(t, dur):
    return min(ease(t / 0.4), ease((dur - t) / 0.3))

# ---------------- step scene ----------------
def step_frames(k):
    title, desc = STEPS[k]
    dur = 4.6 + len(desc) / 24
    phone = phone_img(k)
    base = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(base)
    header(base, d, k / 15); footer(d)
    # text layer
    tl = Image.new('RGBA', (W, H), (0, 0, 0, 0)); td = ImageDraw.Draw(tl)
    bw = td.textlength(f'BƯỚC {k}', font=F(40, True)) + 60
    td.rounded_rectangle((60, 200, 60 + bw, 264), 32, fill=RED)
    td.text((60 + bw / 2, 232), f'BƯỚC {k}', font=F(40, True), fill=WHITE, anchor='mm')
    td.text((80 + bw, 232), f'/ 15', font=F(32), fill=GREY, anchor='lm')
    if k in KEY:
        kt = KEY[k]; kw = td.textlength(kt, font=F(30, True)) + 44
        td.rounded_rectangle((W - 60 - kw, 204, W - 60, 260), 28, fill=GOLD)
        td.text((W - 60 - kw / 2, 232), kt, font=F(30, True), fill=INK, anchor='mm')
    y = rich(td, '**' + title + '**', 60, 285, 960, 54, bcolor=INK, lh=1.25) + 12
    y = rich(td, desc, 60, y, 960, 39, color=INK, bcolor=RED, lh=1.42)
    top = int(y + 24); bottom = 1815
    area = (40, top, W - 40, bottom); aw, ah = area[2] - area[0], area[3] - area[1]
    pw0, ph0 = phone.size
    s0 = min((ah - 20) / ph0, 620 / pw0)
    hb = HL[k]; hcx, hcy = (hb[0] + hb[2]) / 2, (hb[1] + hb[3]) / 2
    hw = (hb[2] - hb[0]) * pw0; hh = (hb[3] - hb[1]) * ph0
    # zoom factor so highlight occupies ~ 80% width or 55% height of area
    z = min(aw * 0.86 / (hw * s0), ah * 0.6 / (hh * s0), 1.3); z = max(z, 1.0)
    amask = Image.new('L', (aw, ah), 0); ImageDraw.Draw(amask).rounded_rectangle((0, 0, aw - 1, ah - 1), 36, fill=255)
    n = int(dur * FPS)
    zin, zout = 2.4, dur - 1.0
    for i in range(n):
        t = i / FPS
        fr = base.copy()
        a = content_alpha(t, dur)
        if k == 1 and t < 0.5: fr = Image.blend(RED_BG(), fr, ease(t / 0.5))
        # phone
        e_in = ease((t - 0.1) / 0.7)
        ez = easeio((t - zin) / 0.9) * (1 - easeio((t - zout) / 0.7))
        s = s0 * (1 + (z - 1) * ez) * (0.94 + 0.06 * e_in)
        pw, ph = int(pw0 * s), int(ph0 * s)
        cx0, cy0 = aw / 2, ah / 2 + (1 - e_in) * 120
        # place: at ez=0 phone centered; at ez=1 highlight centered
        hx = cx0 + (hcx - 0.5) * pw; hy = cy0 + (hcy - 0.5) * ph
        tx = hx + (cx0 - hx) * ez; ty = hy + (cy0 - hy) * ez
        px = tx - hcx * pw; py = ty - hcy * ph
        if ez > 0:
            px = min(max(px, aw - pw), 0) if pw > aw else min(max(px, 0), aw - pw)
            py = min(max(py, ah - ph), 0) if ph > ah else min(max(py, 0), ah - ph)
        layer = Image.new('RGBA', (aw, ah), (0, 0, 0, 0))
        # soft shadow
        pim = phone.resize((pw, ph), Image.LANCZOS, reducing_gap=2.0)
        layer.alpha_composite(pim, (int(px), int(py))) if -pw < px < aw and -ph < py < ah else None
        # highlight box
        hl_a = easeio((t - (zin + 0.6)) / 0.4) * (1 - easeio((t - zout) / 0.4))
        if hl_a > 0:
            puls = 0.5 + 0.5 * math.sin((t - zin) * 6)
            ld = ImageDraw.Draw(layer)
            pad = 8 + 6 * puls
            r = (px + hb[0] * pw - pad, py + hb[1] * ph - pad, px + hb[2] * pw + pad, py + hb[3] * ph + pad)
            ov = Image.new('RGBA', (aw, ah), (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
            od.rounded_rectangle(r, 18, outline=GOLD + (int(255 * hl_a),), width=9)
            glow = ov.filter(ImageFilter.GaussianBlur(10))
            layer.alpha_composite(glow); layer.alpha_composite(ov)
        m = amask.point(lambda v: int(v * a)) if a < 1 else amask
        fr.paste(layer.convert('RGB'), area[:2], Image.composite(layer.getchannel('A'), Image.new('L', (aw, ah), 0), m) if True else None)
        # text
        ta = ease((t - 0.05) / 0.45) if t < 1 else content_alpha(t, dur)
        if ta >= 0.999: fr.paste(tl, (0, 0), tl)
        else:
            al = tl.getchannel('A').point(lambda v: int(v * ta))
            fr.paste(tl, (0, int((1 - ta) * 30)), al)
        yield fr

# ---------------- warning scene ----------------
def warn_frames():
    dur = 13.0
    base = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(base)
    header(base, d, 4 / 15); footer(d)
    cards = []
    y = 470
    for j, s in enumerate(WARN):
        hgt = rich(None, s, 190, 0, 820, 41, lh=1.4) + 76
        cards.append((y, hgt, s)); y += hgt + 40
    tipy = y + 20
    n = int(dur * FPS)
    for i in range(n):
        t = i / FPS; fr = base.copy()
        L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ld = ImageDraw.Draw(L)
        a0 = ease(t / 0.4)
        ld.rounded_rectangle((60, 200, 380, 264), 32, fill=GOLD)
        ld.text((220, 232), 'LƯU Ý BƯỚC 4', font=F(36, True), fill=INK, anchor='mm')
        ld.text((60, 300), 'Ứng dụng sẽ CẢNH BÁO', font=F(54, True), fill=RED)
        ld.text((60, 370), 'và không cho nộp nếu:', font=F(46, True), fill=INK)
        for j, (cy, ch, s) in enumerate(cards):
            ca = ease((t - 0.6 - j * 1.6) / 0.5)
            if ca <= 0: continue
            C = Image.new('RGBA', (W, H), (0, 0, 0, 0)); cd = ImageDraw.Draw(C)
            cd.rounded_rectangle((60, cy, W - 60, cy + ch), 28, fill=WHITE, outline=(240, 200, 190), width=3)
            cd.rounded_rectangle((60, cy, 76, cy + ch), 8, fill=RED)
            cd.ellipse((100, cy + 32, 164, cy + 96), fill=RED)
            cd.text((132, cy + 64), str(j + 1), font=F(36, True), fill=WHITE, anchor='mm')
            rich(cd, s, 190, cy + 36, 820, 41, lh=1.4)
            C.putalpha(C.getchannel('A').point(lambda v: int(v * ca)))
            L.alpha_composite(C, (int((1 - ca) * 80), 0))
        ta2 = ease((t - 6.0) / 0.5)
        if ta2 > 0:
            T = Image.new('RGBA', (W, H), (0, 0, 0, 0)); tdd = ImageDraw.Draw(T)
            tdd.rounded_rectangle((60, tipy, W - 60, tipy + 230), 28, fill=RED)
            tdd.text((W / 2, tipy + 50), 'MẸO: KIỂM TRA TRƯỚC KHI NỘP', font=F(40, True), fill=GOLD, anchor='mm')
            rich(tdd, 'Vào **Hộ kinh doanh → Tra cứu doanh thu Hộ kinh doanh** để xem doanh thu và số thuế sàn đã khấu trừ.', 90, tipy + 90, 900, 36, color=WHITE, bcolor=GOLD, align='center')
            T.putalpha(T.getchannel('A').point(lambda v: int(v * ta2)))
            L.alpha_composite(T, (0, int((1 - ta2) * 60)))
        a = min(a0, ease((dur - t) / 0.3))
        fr.paste(L, (0, 0), L.getchannel('A').point(lambda v: int(v * a)))
        yield fr

# ---------------- intro / outro ----------------
_rb = []
def RED_BG():
    if not _rb: _rb.append(bg_red())
    return _rb[0]

def cream_base():
    b = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(b); header(b, d, 1.0); footer(d); return b

def bg_red():
    im = Image.new('RGB', (W, H), RED); d = ImageDraw.Draw(im)
    for r in range(0, 1400, 6):
        c = tuple(int(RED[q] + (DRED[q] - RED[q]) * r / 1400) for q in range(3))
    # radial-ish gradient
    g = Image.radial_gradient('L').resize((W * 2, H * 2)).crop((W // 2, H // 2 - 300, W // 2 + W, H // 2 - 300 + H))
    im = Image.composite(Image.new('RGB', (W, H), DRED), im, g)
    d = ImageDraw.Draw(im)
    for q in range(-20, 40):
        d.line((q * 80, 0, q * 80 - 1200, H), fill=(175, 22, 28), width=2)
    return im

def warning_icon(d, cx, cy, s, col=GOLD):
    if s < 2: return
    d.regular_polygon((cx, cy, s), 3, rotation=0, fill=col)
    d.text((cx, cy + s * 0.12), '!', font=F(int(s * 0.9), True), fill=RED, anchor='mm')

def hook_frames():
    dur = 5.2; base = bg_red(); n = int(dur * FPS)
    ph = phone_img(15); pw0, ph0 = ph.size; ps = 820 / ph0
    phs = ph.resize((int(pw0 * ps), int(ph0 * ps)), Image.LANCZOS)
    lines = [(300, 'BÁN HÀNG TRÊN SÀN TMĐT?', 60, GOLD, -1.0),
             (420, 'Doanh thu **không quá 100 triệu**', 54, WHITE, 0.3),
             (500, 'mà sàn vẫn **khấu trừ thuế**?', 54, WHITE, 0.8)]
    for i in range(n):
        t = i / FPS; fr = base.copy()
        L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
        for y, s_, sz, col, t0 in lines:
            a = ease((t - t0) / 0.3)
            if a <= 0: continue
            T = Image.new('RGBA', (W, 110), (0, 0, 0, 0))
            rich(ImageDraw.Draw(T), s_ if '**' in s_ else '**' + s_ + '**', 30, 10, 1020, sz, color=WHITE, bcolor=GOLD if col == WHITE else col, align='center')
            sc = 1 + 0.25 * (1 - a)
            T = T.resize((int(W * sc), int(110 * sc)), Image.LANCZOS)
            T.putalpha(T.getchannel('A').point(lambda v: int(v * a)))
            L.alpha_composite(T, (int((W - W * sc) / 2), int(y - 55 * (sc - 1))))
        a = ease((t - 1.4) / 0.35)
        if a > 0:
            b = 1 + 0.12 * math.sin(min(1, (t - 1.4) / 0.5) * math.pi) + 0.03 * math.sin(t * 8)
            d.rounded_rectangle((W / 2 - 500 * b, 680 - 80 * b, W / 2 + 500 * b, 680 + 80 * b), 40, fill=GOLD + (int(255 * a),))
            d.text((W / 2, 680), 'BẠN CÓ THỂ ĐƯỢC HOÀN THUẾ!', font=F(int(48 * b), True), fill=RED + (int(255 * a),), anchor='mm')
        a = ease((t + 1.0) / 0.6)
        if a > 0:
            P = phs.copy(); P.putalpha(P.getchannel('A').point(lambda v: int(v * a)))
            L.alpha_composite(P, (int((W - P.width) / 2), int(860 + (1 - a) * 300)))
        a = ease((t - 2.8) / 0.4)
        if a > 0:
            d.rounded_rectangle((90, 1700, W - 90, 1800), 50, fill=WHITE + (int(255 * a),))
            d.text((W / 2, 1750), 'Xem hết 15 bước để không bị từ chối hồ sơ ▼', font=F(34, True), fill=RED + (int(255 * a),), anchor='mm')
        aa = ease((dur - t) / 0.25)
        fr.paste(L, (0, 0), L.getchannel('A').point(lambda v: int(v * aa)))
        yield fr

def intro_frames():
    dur = 5.5; base = bg_red(); n = int(dur * FPS)
    for i in range(n):
        t = i / FPS; fr = base.copy()
        L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
        e = ease((t + 0.4) / 0.6); puls = 1 + 0.06 * math.sin(t * 7)
        warning_icon(d, W / 2, 330, 120 * e * puls)
        items = [(560, 'SẮP KẾT THÚC NĂM', 72, GOLD, -0.5), (680, 'HỘ KINH DOANH', 62, WHITE, 0.15),
                 (760, 'TRÊN SÀN THƯƠNG MẠI ĐIỆN TỬ', 44, WHITE, 0.3)]
        for y, s, sz, col, t0 in items:
            a = ease((t - t0) / 0.5)
            if a > 0: d.text((W / 2, y + (1 - a) * 40), s, font=F(sz, True), fill=col + (int(255 * a),), anchor='mm')
        a = ease((t - 0.6) / 0.4)
        if a > 0:
            sc = 0.8 + 0.2 * a
            d.rounded_rectangle((W / 2 - 470 * sc, 970 - 130 * sc, W / 2 + 470 * sc, 970 + 130 * sc), 30, fill=(255, 255, 255, int(255 * a)))
            d.text((W / 2, 920), 'ĐỪNG BỎ QUA HƯỚNG DẪN', font=F(int(52 * sc), True), fill=RED + (int(255 * a),), anchor='mm')
            d.text((W / 2, 1015), 'ĐỀ NGHỊ HOÀN THUẾ!', font=F(int(66 * sc), True), fill=RED + (int(255 * a),), anchor='mm')
        a = ease((t - 1.2) / 0.5)
        if a > 0:
            yy = 1180
            for ln in ['Kê khai tờ khai **03/CNKD-TMĐT**', 'trên ứng dụng **eTax Mobile**', 'theo **Nghị định 117/2025/NĐ-CP**']:
                T = Image.new('RGBA', (W, 80), (0, 0, 0, 0)); rich(ImageDraw.Draw(T), ln, 60, 10, 960, 42, color=WHITE, bcolor=GOLD, align='center')
                T.putalpha(T.getchannel('A').point(lambda v: int(v * a))); L.alpha_composite(T, (0, int(yy + (1 - a) * 30)))
                yy += 70
        a = ease((t - 2.0) / 0.5)
        if a > 0:
            d.rounded_rectangle((W / 2 - 300, 1510, W / 2 + 300, 1600), 45, fill=GOLD + (int(255 * a),))
            d.text((W / 2, 1555), '15 BƯỚC ĐƠN GIẢN  ▶', font=F(40, True), fill=INK + (int(255 * a),), anchor='mm')
        d.text((W / 2, 1830), 'Sếp Hưng Trùm Kiotviet', font=F(38, True), fill=(255, 220, 210, int(255 * e)), anchor='mm')
        aa = ease((dur - t) / 0.35)
        fr.paste(L, (0, 0), L.getchannel('A').point(lambda v: int(v * aa)))
        yield fr

def outro_frames():
    dur = 8.0; base = bg_red(); n = int(dur * FPS); cb = cream_base()
    for i in range(n):
        t = i / FPS; fr = base.copy() if t >= 0.5 else Image.blend(cb, base, ease(t / 0.5))
        L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
        def txt(y, s, sz, col, t0, bold=True):
            a = ease((t - t0) / 0.5)
            if a > 0: d.text((W / 2, y + (1 - a) * 30), s, font=F(sz, bold), fill=col + (int(255 * a),), anchor='mm')
        e = ease(t / 0.5)
        d.ellipse((W / 2 - 110 * e, 380 - 110 * e, W / 2 + 110 * e, 380 + 110 * e), fill=GOLD)
        if e > 0.5: d.line([(W / 2 - 50, 385), (W / 2 - 10, 425), (W / 2 + 55, 340)], fill=RED, width=20, joint='curve')
        txt(600, 'HỘ KINH DOANH', 64, WHITE, 0.3)
        txt(690, 'HÃY LƯU LẠI HƯỚNG DẪN!', 64, GOLD, 0.5)
        txt(820, 'Chủ động kiểm tra doanh thu, số thuế đã nộp', 34, WHITE, 1.0, False)
        txt(870, 'và kê khai đúng hướng dẫn khi thuộc', 34, WHITE, 1.1, False)
        txt(920, 'trường hợp đề nghị hoàn thuế.', 34, WHITE, 1.2, False)
        a = ease((t - 1.8) / 0.5)
        if a > 0:
            p = 1 + 0.04 * math.sin(t * 6)
            d.rounded_rectangle((W / 2 - 450 * p, 1050 - 60 * p, W / 2 + 450 * p, 1050 + 60 * p), 60, fill=WHITE + (int(255 * a),))
            d.text((W / 2, 1050), '👉 CHIA SẺ cho hộ kinh doanh khác'.replace('👉 ', ''), font=F(38, True), fill=RED + (int(255 * a),), anchor='mm')
        txt(1240, 'Follow', 34, WHITE, 2.3, False)
        txt(1300, 'Sếp Hưng Trùm Kiotviet', 60, GOLD, 2.4)
        txt(1380, 'Cập nhật chính sách, hướng dẫn thủ tục thuế', 32, WHITE, 2.6, False)
        txt(1425, 'dễ hiểu, dễ thực hiện!', 32, WHITE, 2.7, False)
        txt(1560, '#SepHungTrumKiotviet  #HoKinhDoanh  #eTaxMobile', 30, (255, 210, 200), 3.2, False)
        txt(1610, '#03CNKDTMDT  #HoanThue  #ThuongMaiDienTu', 30, (255, 210, 200), 3.3, False)
        aa = ease(t / 0.3) * ease((dur - t) / 0.6)
        fr.paste(L, (0, 0), L.getchannel('A').point(lambda v: int(v * aa)))
        yield fr

def render(job):
    name, gen = job
    out = f'clips/{name}.mp4'
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS),
                          '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-tune', 'stillimage', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
    G = {'hook': hook_frames, 'intro': intro_frames, 'warn': warn_frames, 'outro': outro_frames}
    it = G[name]() if name in G else step_frames(int(name[1:]))
    for fr in it: p.stdin.write(fr.tobytes())
    p.stdin.close(); p.wait(); return out

ORDER = ['hook', 'intro', 's01', 's02', 's03', 's04', 'warn'] + [f's{k:02d}' for k in range(5, 16)] + ['outro']
if __name__ == '__main__':
    os.makedirs('clips', exist_ok=True)
    sel = sys.argv[1:] or ORDER
    jobs = [(n, None) for n in sel]
    with Pool(4) as pool:
        for o in pool.imap_unordered(render, jobs): print('done', o, flush=True)
    with open('clips/list.txt', 'w') as f:
        for n in ORDER: f.write(f"file '{n}.mp4'\n")
