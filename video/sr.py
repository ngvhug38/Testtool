import cv2, sys, time
from cv2 import dnn_superres
m=dnn_superres.DnnSuperResImpl_create(); m.readModel('/tmp/claude-0/s/122954361524/scratchpad/sr/EDSR_x4.pb'); m.setModel('edsr',4)
for k in sys.argv[1:]:
    t=time.time(); im=cv2.imread(f'crops/s{k}.png'); out=m.upsample(im)
    cv2.imwrite(f'crops_sr/s{k}.png',out); print(k,out.shape,round(time.time()-t,1),flush=True)
