# Privacy pre-bake: standee name + hand-keyed screen rects -> strong feathered blur
import cv2,numpy as np,subprocess,sys,json
sys.path.insert(0,sys.argv[3]);from keys import TRACKS,KEEP,rects
SRC,DST=sys.argv[1],sys.argv[2];W,H=1080,1920
st=json.load(open(sys.argv[3]+'/stand.json'))
N=len(st);arr=np.array([st[str(i)][1:] for i in range(N)],float)
k=5  # smooth within shots only: a jump in position (hard cut in the source) starts a new run
cut=[0]+[i for i in range(1,N) if abs(arr[i,0]-arr[i-1,0])+abs(arr[i,1]-arr[i-1,1])>25]+[N]
sm=arr.copy()
for a0,b0 in zip(cut,cut[1:]):
  for i in range(a0,b0): sm[i]=arr[max(a0,i-k):min(b0,i+k+1)].mean(0)
KER=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11))
rd=subprocess.Popen(['ffmpeg','-v','error','-i',SRC,'-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE)
wr=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264','-crf','15','-preset','medium','-g','15','-pix_fmt','yuv420p',DST],stdin=subprocess.PIPE)
i=0
while True:
  b=rd.stdout.read(W*H*3)
  if len(b)<W*H*3:break
  im=np.frombuffer(b,np.uint8).reshape(H,W,3).copy();t=i/30
  m=np.zeros((H,W),np.float32)
  if i<N:  # standee: name + DSHN line, and the stamp/signer block to its right -> heavier blur layer
    x,y,w,h=sm[i];ms=np.zeros((H,W),np.float32)
    cv2.rectangle(ms,(int(x-45),int(y-18)),(int(x+w+45),int(y+2*h+14)),1,-1)
    # stamp + signer block, but never over the phone in front: per row, drop everything left of the
    # phone's dark bezel (thick dark run; thin dark text strokes are removed by the opening)
    sx0,sy0,sx1,sy1=int(x+0.86*w),int(y+2.5*h),int(x+1.26*w),int(y+5.6*h)
    st=np.zeros((H,W),np.float32);cv2.rectangle(st,(sx0,sy0),(sx1,sy1),1,-1)
    lim=min(W,int(x+1.08*w));y0c,y1c=max(0,sy0-40),min(H,sy1+40)
    g=cv2.cvtColor(im[y0c:y1c,max(0,sx0-60):lim],cv2.COLOR_BGR2GRAY)
    dk=cv2.morphologyEx((g<55).astype(np.uint8),cv2.MORPH_OPEN,KER)
    for r in range(dk.shape[0]):
      c=np.nonzero(dk[r])[0]
      if len(c): st[y0c+r,:max(0,sx0-60)+c.max()+14]=0
    ms=np.clip(cv2.GaussianBlur(ms,(0,0),12)*1.7,0,1)
    ms=np.maximum(ms,np.clip(cv2.GaussianBlur(st,(0,0),16)*1.5,0,1))[...,None]
    hb=cv2.GaussianBlur(cv2.resize(cv2.resize(im,(W//14,H//14),interpolation=cv2.INTER_AREA),(W,H)),(0,0),14)
    im=(im*(1-ms)+hb*ms).astype(np.uint8)
  for r in rects(t):cv2.rectangle(m,(int(r[0])-8,int(r[1])-6),(int(r[2])+8,int(r[3])+6),1,-1)
  for r in rects(t,KEEP):cv2.rectangle(m,(int(r[0]),int(r[1])),(int(r[2]),int(r[3])),0,-1)
  if m.max()>0:
    m=cv2.GaussianBlur(m,(0,0),9);m=np.clip(m*1.6,0,1)[...,None]
    bl=cv2.GaussianBlur(cv2.resize(cv2.resize(im,(W//6,H//6),interpolation=cv2.INTER_AREA),(W,H)),(0,0),9)
    im=(im*(1-m)+bl*m).astype(np.uint8)
  wr.stdin.write(im.tobytes());i+=1
wr.stdin.close();wr.wait();print('frames',i)
