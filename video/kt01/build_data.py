"""Build src/captions.json, src/cues.json, src/scenes.json from vo_script.json + vo_words.json + steps.py"""
import json, re, subprocess
from PIL import Image
from steps import STEPS
S = json.load(open('vo_script.json')); Wd = json.load(open('vo_words.json'))
REP = [('Mẫu không một T K N, C N K D.', 'Mẫu 01/TKN-CNKD.'),('Mẫu không một T K N, C N K D,', 'Mẫu 01/TKN-CNKD,'), ('Thông tư tám mươi chín năm hai không hai sáu', 'Thông tư 89/2026/TT-BTC'),
       ('ba mươi mốt tháng một năm hai không hai bảy', '31/01/2027'), ('năm hai không hai sáu', 'năm 2026'),
       ('từ một tỷ', 'từ 1 tỷ'), ('dưới một tỷ', 'dưới 1 tỷ'), ('trên một tỷ', 'trên 1 tỷ'), ('chín bước', '9 bước'), ('bước ba', 'bước 3'),
       ('giá trị gia tăng', 'GTGT'), ('thuế thu nhập cá nhân', 'thuế TNCN'), ('thu nhập cá nhân', 'TNCN'),
       ('kỳ sáu tháng', 'kỳ 6 tháng'), ('sáu tháng', '6 tháng'), ('tháng chín', 'tháng 9'),
       ('Đối tượng một:', 'Đối tượng 1:'), ('Đối tượng hai:', 'Đối tượng 2:'), ('Đối tượng năm:', 'Đối tượng 5:'), ('đối tượng hai', 'đối tượng 2'),
       ('hoạt động số một', 'hoạt động số 1'), ('ô số hai', 'ô số 2'), ('thương mại điện tử', 'TMĐT'),
       ('ba trăm tám mươi bảy triệu đồng', '387.000.000 đồng'), ('Ba trăm tám mươi bảy triệu', '387 triệu'), ('ba trăm tám mươi bảy triệu', '387 triệu'), ('không đồng', '0 đồng'),
       ('một phần trăm và không phẩy năm phần trăm', '1% và 0,5%'), ('năm phần trăm và hai phần trăm', '5% và 2%'), ('năm phần trăm và năm phần trăm', '5% và 5%'),
       ('năm mươi nghìn đồng', '50.000 đồng'), ('O T P', 'OTP'), ('năm phút', '5 phút'),
       ('Bước một.', 'Bước 1.'), ('Bước hai.', 'Bước 2.'), ('Bước ba.', 'Bước 3.'), ('Bước bốn.', 'Bước 4.'), ('Bước năm.', 'Bước 5.'),
       ('Bước sáu.', 'Bước 6.'), ('Bước bảy.', 'Bước 7.'), ('Bước tám.', 'Bước 8.'), ('Bước chín.', 'Bước 9.')]
def disp(p):
    for a, b in REP: p = p.replace(a, b)
    return p
caps, scenes, cues = {}, [], {}
for k, text in S.items():
    words = Wd[k]; toks = text.split()
    assert len(toks) == len(words), (k, len(toks), len(words))
    phrases, cur = [], []
    for tok, (w, s, e) in zip(toks, words):
        cur.append((tok, s, e))
        if re.search(r'[.,:!?]$', tok) and not ' '.join(x[0] for x in cur).endswith('T K N,'): phrases.append(cur); cur = []
    if cur: phrases.append(cur)
    out = []
    for ph in phrases:
        t = disp(' '.join(x[0] for x in ph)); s, e = ph[0][1], ph[-1][2]
        dw = t.split(' '); n = len(dw)
        ws = [x[1] for x in ph] if n == len(ph) else [s + (e - s) * i / n for i in range(n)]
        out.append({'t': t, 's': round(s, 3), 'e': round(e, 3), 'w': [round(x, 3) for x in ws]})
    cues[k] = [p['s'] for p in out]
    merged = []
    for p in out:
        if merged and not re.search(r'[.!?]$', merged[-1]['t']) and (len(merged[-1]['t'].split()) < 5 or len(p['t'].split()) < 2) and len(merged[-1]['t'].split()) + len(p['t'].split()) <= 13:
            m = merged[-1]; m['t'] += ' ' + p['t']; m['e'] = p['e']; m['w'] += p['w']
        else: merged.append(dict(p))
    caps[k] = merged
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'public/vo/{k}.mp3']))
    sc = {'id': k, 'vo': round(min(dur, words[-1][2] + 0.25), 3)}
    if k in STEPS:
        m = dict(STEPS[k]); c = cues[k]; ci = lambda i: c[min(i, len(c) - 1)]
        sc['k'] = int(k[1:])
        im = Image.open(f'public/phones/{k}.png'); sc['ar'] = round(im.width / im.height, 4)
        sc['fo'] = round(ci(m.pop('fo')) + 0.15, 2)
        if 'rings' in m: m['rings'] = [[0, m['hl']]] + [[round(ci(i), 2), b] for i, b in m['rings']]
        if 'xb' in m: m['xb'] = [round(ci(m['xb'][0]), 2), m['xb'][1]]
        if 'ov' in m: m['ov'] = [round(ci(m['ov'][0]), 2)] + m['ov'][1:]
        m.setdefault('tag', None); sc.update(m)
    scenes.append(sc)
json.dump(caps, open('src/captions.json', 'w'), ensure_ascii=False, indent=1)
json.dump(cues, open('src/cues.json', 'w'), indent=1)
json.dump(scenes, open('src/scenes.json', 'w'), ensure_ascii=False, indent=1)
for k, v in caps.items(): print(k, ' | '.join(p['t'] for p in v))
print('total vo', sum(s['vo'] for s in scenes))
