import asyncio, json, os, sys
import edge_tts
S = json.load(open('vo_script.json'))
out = {}
async def one(k, t):
    c = edge_tts.Communicate(t, 'vi-VN-NamMinhNeural', rate='+20%', boundary='WordBoundary', proxy=os.environ['HTTPS_PROXY'])
    ws = []
    with open(f'public/vo/{k}.mp3', 'wb') as f:
        async for ch in c.stream():
            if ch['type'] == 'audio': f.write(ch['data'])
            elif ch['type'] == 'WordBoundary':
                ws.append([ch['text'], ch['offset'] / 1e7, (ch['offset'] + ch['duration']) / 1e7])
    out[k] = ws
async def main():
    for k, t in S.items():
        for a in range(4):
            try: await one(k, t); break
            except Exception as e: print(k,'retry',a,type(e).__name__); await asyncio.sleep(3)
asyncio.run(main())
json.dump(out, open('vo_words.json', 'w'), ensure_ascii=False)
for k, w in out.items(): print(k, len(w), w[-1][2] if w else None)
