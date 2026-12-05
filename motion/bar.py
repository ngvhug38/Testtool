import subprocess,numpy as np,sys,json
v=sys.argv[1];W,H=1180,2556
p=subprocess.Popen(['ffmpeg','-v','error','-i',v,'-vf','crop=120:2556:1060:0','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
bg=np.array([221,229,240.])
res=[];i=0
while True:
    b=p.stdout.read(120*2556*3)
    if len(b)<120*2556*3:break
    f=np.frombuffer(b,np.uint8).reshape(2556,120,3).astype(float)
    col=f[:,105:109].mean(1)  # x=1165..1168
    d=(bg-col).mean(1)        # darkness vs background
    rows=np.where((d>15)&(np.abs(col[:,0]-col[:,2])<25))[0]
    rows=rows[(rows>280)&(rows<2380)]
    if len(rows)>20:
        # longest contiguous run
        sp=np.split(rows,np.where(np.diff(rows)>3)[0]+1);r=max(sp,key=len)
        top,bot=int(r[0]),int(r[-1]);dark=float(d[r].mean())
        mid=(top+bot)//2
        # chip: gray pixels at x 1100..1140 (cols 40..80) near mid
        reg=f[max(0,mid-150):mid+150,40:80]
        g=(np.abs(reg[...,0]-reg[...,2])<14)&(reg.mean(2)<205)&(reg.mean(2)>120)
        rr=np.where(g.mean(1)>0.6)[0]
        chip=None
        if len(rr)>15: chip=[int(rr[0]+mid-150),int(rr[-1]+mid-150),float((bg-reg[rr].reshape(-1,3).mean(0)).mean())]
        res.append([i,top,bot,round(dark,1),chip])
    else: res.append([i,None,None,0,None])
    i+=1
json.dump(res,open('bar.json','w'))
