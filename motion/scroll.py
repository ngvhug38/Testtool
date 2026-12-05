import subprocess, numpy as np, sys
v=sys.argv[1]; W,H=295,639
raw=subprocess.run(['ffmpeg','-v','error','-i',v,'-vf',f'scale={W}:{H},format=gray','-f','rawvideo','-'],capture_output=True).stdout
F=np.frombuffer(raw,np.uint8).reshape(-1,H,W).astype(np.float32)
y0,y1=95,590  # chat area (below pinned msg, above input bar)
x0,x1=10,230  # avoid AssistiveTouch button
def prof(f): p=f[y0:y1,x0:x1].mean(1); return p-p.mean()
out=[]
for i in range(1,len(F)):
    a,b=F[i-1][y0:y1,x0:x1],F[i][y0:y1,x0:x1]
    best=(1e18,0)
    for s in range(-120,121):
        if s>=0: d=((a[s:]-b[:a.shape[0]-s])**2).mean()
        else: d=((a[:s]-b[-s:])**2).mean()
        best=min(best,(d,s))
    out.append(best[1]*4)  # in original px; positive = content moved up (finger swipe up, scroll down)
print(len(F))
np.save('shifts.npy',np.array(out))
