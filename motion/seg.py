import numpy as np, json
s=np.load('shifts.npy').astype(float)
s[np.abs(s)>350]=0  # one outlier (+400 inside a downward fling)
pos=np.concatenate([[0],np.cumsum(s)])/3.0   # points (3x display), +=content moved up
fps=60; t=np.arange(len(pos))/fps
k=6; ps=np.convolve(pos,np.ones(k)/k,'same')
v=np.gradient(ps)*fps   # pt/s
sp=np.abs(v)
# fling starts: speed rises >40% above the min of the last 0.15s and above 300pt/s
starts=[]
i=1
while i<len(v)-3:
    lo=sp[max(0,i-9):i].min()
    if sp[i]>300 and sp[i+3]>sp[i] and sp[i]>1.4*lo+150 and (not starts or i-starts[-1]>12):
        starts.append(i); i+=12
    else: i+=1
gs=[]
for n,a in enumerate(starts):
    b=starts[n+1] if n+1<len(starts) else len(v)-1
    seg=slice(a,b)
    j=a+int(np.argmax(sp[seg]))
    d=pos[b]-pos[a]
    gs.append(dict(t=round(t[a],2),dir='up' if d>0 else 'down',dist_pt=round(abs(d)),peak_pt_s=round(sp[j]),gap_s=round(t[b]-t[a],2)))
json.dump(gs,open('gestures_raw.json','w'),indent=1)
for g in gs: print(g)
print('total net',round(pos[-1]),'pt')
