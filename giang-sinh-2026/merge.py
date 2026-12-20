import numpy as np, cv2
from PIL import Image
from scipy.ndimage import binary_fill_holes
U="/root/.claude/uploads/42de70ac-4c0e-5194-b207-9e8d7a30ee57/"
files={1:"909e9d6c-image.jpg",2:"f827dec9-image.jpg",3:"ee35472f-image.jpg",4:"8f55ea03-image.jpg"}
for i in (1,2,3,4):
    a=np.array(Image.open(f"cut{i}.png"))[...,3].astype(np.float32)/255
    if i==2:
        alpha=a
    else:
        if i==3:
            s=(np.array(Image.open("sam3.png"))>127).astype(np.uint8)
            k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41))
            s=cv2.morphologyEx(s,cv2.MORPH_CLOSE,k)
            s=cv2.morphologyEx(s,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)))
            t=np.maximum(s.astype(np.float32),np.array(Image.open("b.png")).astype(np.float32)/255)
        else:
            t=np.array(Image.open(f"tree{i}.png")).astype(np.float32)/255
        u=np.maximum(a,t)
        # fill interior holes treating top/right border as foreground
        b=(u>0.5); pad=np.pad(b,1); pad[0,:]=True; pad[:,-1]=True
        f=binary_fill_holes(pad)[1:-1,1:-1]
        u=np.where(f&~b,1.0,u)
        alpha=cv2.GaussianBlur(u,(0,0),1.2)
        alpha=np.maximum(alpha,a)
    im=np.array(Image.open(U+files[i]).convert("RGB"))
    out=np.dstack([im,(alpha*255).clip(0,255).astype(np.uint8)])
    Image.fromarray(out).save(f"final_cut{i}.png")
