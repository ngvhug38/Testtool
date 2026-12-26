import json, math, sys
S=json.load(open('src/scenes.json')); LEAD=5; TAIL={'hook':10,'intro':10,'warn':12,'a22':30,'outro':60}
acc=0; out={}
for s in S:
    d=max(math.ceil(s['vo']*30)+LEAD+TAIL.get(s['id'],7), 75 if 'k' in s else 0)
    out[s['id']]=(acc,d,s); acc+=d
if __name__=='__main__':
    print('TOTAL',acc, acc/30)
    for k,(a,d,s) in out.items(): print(k,a,d, s.get('fo'))
