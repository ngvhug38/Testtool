import numpy as np, wave, sys
SR=44100; dur=float(sys.argv[1]); bpm=96; beat=60/bpm
N=int(SR*dur); out=np.zeros(N)
def note(f,t0,ln,amp,dec=2.5):
    i0=int(t0*SR); n=min(int(ln*SR),N-i0)
    if n<=0: return
    t=np.arange(n)/SR
    env=np.minimum(t/0.01,1)*np.exp(-t*dec)
    w=np.sin(2*np.pi*f*t)+0.35*np.sin(4*np.pi*f*t)+0.12*np.sin(6*np.pi*f*t)
    out[i0:i0+n]+=amp*env*w
mf=lambda m:440*2**((m-69)/12)
prog=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]]  # Am F C G
bar=4*beat; t=0; k=0
while t<dur:
    ch=prog[k%4]
    for m in ch: note(mf(m-12),t,bar,0.10,0.6)          # pad
    note(mf(ch[0]-24),t,bar,0.18,0.8)                   # bass
    note(mf(ch[0]-24),t+2*beat,2*beat,0.12,1.2)
    arp=[ch[0],ch[1],ch[2],ch[1]+12,ch[2]+12,ch[1]+12,ch[2],ch[1]]
    for j,m in enumerate(arp): note(mf(m),t+j*beat/2,beat*1.5,0.07,3.5)
    # soft hat
    for j in range(8):
        i0=int((t+j*beat/2)*SR); n=min(int(0.04*SR),N-i0)
        if n>0: out[i0:i0+n]+=0.015*np.random.randn(n)*np.exp(-np.arange(n)/SR*90)
    t+=bar; k+=1
fade=np.ones(N); fi=int(1.5*SR); fo=int(3*SR)
fade[:fi]=np.linspace(0,1,fi); fade[-fo:]=np.linspace(1,0,fo)
out=out*fade; out=out/np.abs(out).max()*0.5
d=(out*32767).astype(np.int16); st=np.stack([d,d],1)
w=wave.open('music.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes()); w.close()
