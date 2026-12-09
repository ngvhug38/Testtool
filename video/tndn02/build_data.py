"""Build src/captions.json and src/scenes.json from vo_script.json + vo_words.json (edge-tts word boundaries)."""
import json, re, subprocess
S = json.load(open('vo_script.json')); Wd = json.load(open('vo_words.json'))
REP = [('Mẫu không hai T N D N', 'Mẫu 02/TNDN'), ('năm trường hợp', '5 trường hợp'), ('một điều kiện', '1 điều kiện'), ('Mẫu không một T N D N', 'Mẫu 01/TNDN'),
       ('Thông tư hai mươi năm hai không hai sáu', 'Thông tư 20/2026'), ('Thông tư bảy mươi tám', 'Thông tư 78/2014'),
       ('năm hai không hai lăm', 'năm 2025'), ('Mẫu không hai', 'Mẫu 02'), ('năm triệu đồng', '5 triệu đồng'),
       ('Năm trường hợp', '5 trường hợp'), ('cột chín', 'cột 9'), ('Mười cột', '10 cột'), ('hai thứ', '2 thứ'),
       ('nhân đơn giá', '× đơn giá')]
NUM = {'Một:': '①', 'Hai:': '②', 'Ba:': '③', 'Bốn:': '④', 'Năm:': '⑤'}
def disp(p):
    for a, b in REP: p = p.replace(a, b)
    w = p.split(' ')
    if w and w[0] in NUM: w[0] = NUM[w[0]]
    return ' '.join(w)
caps, scenes, cues = {}, [], {}
for k, text in S.items():
    words = Wd[k]; toks = text.split()
    # spoken tokens map 1:1 to boundary words (punctuation stays attached to the token)
    assert len(toks) == len(words), (k, len(toks), len(words))
    phrases, cur = [], []
    for tok, (w, s, e) in zip(toks, words):
        cur.append((tok, s, e))
        if re.search(r'[.,:!?]$', tok): phrases.append(cur); cur = []
    if cur: phrases.append(cur)
    out = []
    for ph in phrases:
        t = disp(' '.join(x[0] for x in ph)); s, e = ph[0][1], ph[-1][2]
        dw = t.split(' '); n = len(dw)
        if n == len(ph): ws = [x[1] for x in ph]
        else: ws = [s + (e - s) * i / n for i in range(n)]
        out.append({'t': t, 's': round(s, 3), 'e': round(e, 3), 'w': [round(x, 3) for x in ws]})
    cues[k] = [p['s'] for p in out]
    merged = []
    for p in out:
        if merged and not re.search(r'[.!?]$', merged[-1]['t']) and (len(merged[-1]['t'].split()) < 5 or len(p['t'].split()) < 2) and len(merged[-1]['t'].split()) + len(p['t'].split()) <= 13:
            m = merged[-1]; m['t'] += ' ' + p['t']; m['e'] = p['e']; m['w'] += p['w']
        else: merged.append(dict(p))
    caps[k] = merged
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'public/vo/{k}.mp3']))
    scenes.append({'id': k, 'vo': round(min(dur, words[-1][2] + 0.25), 3)})
json.dump(caps, open('src/captions.json', 'w'), ensure_ascii=False, indent=1)
json.dump(cues, open('src/cues.json', 'w'), indent=1)
json.dump(scenes, open('src/scenes.json', 'w'), ensure_ascii=False, indent=1)
for k, v in caps.items(): print(k, ' | '.join(p['t'] for p in v))
