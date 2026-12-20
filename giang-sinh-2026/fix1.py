import numpy as np, cv2
from PIL import Image, ImageDraw
from scipy.ndimage import binary_fill_holes
U='/root/.claude/uploads/42de70ac-4c0e-5194-b207-9e8d7a30ee57/909e9d6c-image.jpg'
im=np.array(Image.open(U).convert('RGB')); H,W=im.shape[:2]
a=np.array(Image.open('cut1.png'))[...,3].astype(np.float32)/255
t=np.array(Image.open('tree1.png')).astype(np.float32)/255
u=np.maximum(a,t); b=u>0.5; pad=np.pad(b,1); pad[0,:]=True; pad[:,-1]=True
f=binary_fill_holes(pad)[1:-1,1:-1]; u=np.where(f&~b,1.0,u)
# top-right wall polygon
m=Image.new('L',(W,H),0); d=ImageDraw.Draw(m)
d.polygon([(2300,0),(2350,120),(2390,300),(2450,460),(2576,640),(2576,0)],fill=255)
pm_=cv2.GaussianBlur(np.array(m).astype(np.float32)/255,(0,0),14); pm_=np.clip(pm_*2,0,1); u=u*(1-pm_)
# zones where grey = background (display coords of z1b crop: x*1.1+1500, y*1.1+850)
P=lambda pts:[(int(x*1.1+1500),int(y*1.1+850)) for x,y in pts]
z=Image.new('L',(W,H),0); zd=ImageDraw.Draw(z)
zd.polygon(P([(95,95),(470,95),(470,160),(440,215),(330,190),(250,175),(160,190),(95,215)]),fill=255)
zd.polygon(P([(600,150),(640,60),(978,40),(978,500),(895,500),(885,420),(830,340),(790,300),(700,295),(640,310),(610,280)]),fill=255)
zd.polygon(P([(440,150),(600,130),(640,290),(605,292),(560,262),(480,262),(440,282)]),fill=255)
z=np.array(z)>0
hsv=cv2.cvtColor(im,cv2.COLOR_RGB2HSV)
grey=(hsv[...,1]<50)&(hsv[...,2]>90)&(hsv[...,2]<225)
g=(grey&z).astype(np.uint8)
g=cv2.morphologyEx(g,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
g=cv2.morphologyEx(g,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))
g=cv2.dilate(g,np.ones((3,3),np.uint8))
u[(g>0)&z]=0
# remove tiny isolated islands inside zones
n,lab,st,_=cv2.connectedComponentsWithStats((u>0.5).astype(np.uint8),8)
for k in range(1,n):
    if st[k,4]<1500: u[(lab==k)]=0
cx,cy,r=1830,1105,80
yy,xx=np.mgrid[0:H,0:W]; circ=((xx-cx)**2+(yy-cy)**2)<r*r
sx,sy=1688,1100
src=np.roll(np.roll(im,cy-sy,0),cx-sx,1).astype(np.float32)
dist=np.sqrt((xx-cx)**2+(yy-cy)**2)
w=np.clip((r+12-dist)/24,0,1)[...,None]
im=(im*(1-w)+src*w).astype(np.uint8)
alpha=cv2.GaussianBlur(u.astype(np.float32),(0,0),1.1)
Image.fromarray(np.dstack([im,(alpha*255).clip(0,255).astype(np.uint8)])).save('final_cut1.png')
c=Image.open('final_cut1.png'); bg=Image.new('RGBA',c.size,(255,0,255,255)); bg.alpha_composite(c)
x=bg.convert('RGB'); s=Image.new('RGB',(1076,1100)); s.paste(x.crop((1500,300,2576,850)),(0,0)); s.paste(x.crop((1500,850,2576,1400)),(0,550)); s.thumbnail((1000,1000)); s.save('z1c.jpg')
