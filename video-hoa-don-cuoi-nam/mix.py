import numpy as np,json,scipy.signal as sg
from scipy.io import wavfile
SR=44100;N=SR*345;TL=json.load(open("tl.json"));rng=np.random.default_rng(7)
mus=np.zeros((N,2),np.float32);fx=np.zeros((N,2),np.float32);vo=np.zeros((N,2),np.float32)
def put(b,x,t,g=1,p=0):
    i=int(t*SR)
    if i>=N or i<0:return
    x=x[:N-i]; b[i:i+len(x),0]+=x*g*min(1,1-p); b[i:i+len(x),1]+=x*g*min(1,1+p)
T=lambda d:np.arange(int(d*SR))/SR
hz=lambda m:440*2**((m-69)/12)
nz=lambda d:rng.standard_normal(int(d*SR))
def bp(x,a,b): return sg.sosfilt(sg.butter(2,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,a): return sg.sosfilt(sg.butter(2,a,fs=SR,output='sos'),x)
def fade(x,a=.005,r=.03):
    x=x.copy();n=int(a*SR);x[:n]*=np.linspace(0,1,n);n=int(r*SR);x[-n:]*=np.linspace(1,0,n);return x
from functools import lru_cache
@lru_cache(None)
def pluck(m,d=.5):
    t=T(d);f=hz(m);return fade(sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(5+3*k))/k for k in range(1,7)),.002)*.5
@lru_cache(None)
def piano(m,d=2.6):
    t=T(d);f=hz(m);return fade(sum(np.sin(2*np.pi*f*k*(1+.0004*k*k)*t)*np.exp(-t*(1.1+.7*k))/k**1.4 for k in range(1,8)),.004,.3)*.5
@lru_cache(None)
def bass(m,d=.24):
    t=T(d);f=hz(m);return fade(np.tanh(1.6*(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)))*np.exp(-t*3))*.6
@lru_cache(None)
def pad(m,d):
    t=T(d);f=hz(m);x=sum(sg.sawtooth(2*np.pi*f*q*t) for q in(.996,1,1.004));return fade(lp(x,1100),.25,.4)*.16
@lru_cache(None)
def brass(m,d=.45):
    t=T(d);f=hz(m);return fade(lp(sg.sawtooth(2*np.pi*f*t)+sg.sawtooth(2*np.pi*f*1.005*t),2300)*np.minimum(1,t*30)*np.exp(-t*1.6),.01,.08)*.3
def flute(m,d,vib=5):
    t=T(d);f=hz(m);ph=2*np.pi*f*t+.09*f/100*np.sin(2*np.pi*vib*t);return fade((np.sin(ph)+.25*np.sin(2*ph)+.08*np.sin(3*ph))*.4+bp(nz(d),1500,4000)[:len(t)]*.02,.06,.12)
t=T(.32);KICK=fade(np.sin(2*np.pi*(48*t+18*(1-np.exp(-t*28))/3.2*1))*np.exp(-t*11))
t=T(.22);SN=fade(bp(nz(.22),900,7000)*np.exp(-t*20)*.7+np.sin(2*np.pi*190*t)*np.exp(-t*24)*.5)
t=T(.06);HH=fade(bp(nz(.06),7000,15000)*np.exp(-t*70))*.6
t=T(.5);TOM=fade(np.sin(2*np.pi*(85*t+4*(1-np.exp(-t*14))))*np.exp(-t*7))
CL=fade(bp(nz(.16),900,3500)*np.exp(-T(.16)*26))
t=T(2.2);CR=fade(bp(nz(2.2),4000,15000)*np.exp(-t*2.4),.002,.3)
def beep(d=.13,f=2050):t=T(d);return fade(np.sign(np.sin(2*np.pi*f*t))*.35+np.sin(2*np.pi*f*t)*.4,.003,.01)
def whoosh(d=.5):t=T(d);return fade(bp(nz(d),500,3500)*np.sin(np.pi*t/d)**2)*.7
def printer(d):
    t=T(d);return fade(bp(nz(d),1200,6000)*(.45+.55*(sg.square(2*np.pi*17*t)>0))*.35+np.sin(2*np.pi*310*t)*.05,.02,.05)
def horn(d,f):t=T(d);return fade(lp(np.sign(np.sin(2*np.pi*f*t))+np.sign(np.sin(2*np.pi*f*1.26*t)),3000))*.2
def knock():t=T(.12);return fade(np.sin(2*np.pi*170*t)*np.exp(-t*45)+bp(nz(.12),300,1500)*np.exp(-t*60)*.6)
# --- 120 bpm theme
PROG=[(60,64,67),(67,71,74),(69,72,76),(65,69,72)]   # C G Am F
MEL=[76,None,79,76,74,None,72,74, 74,None,79,74,71,None,74,None, 76,None,81,79,76,None,74,72, 72,74,76,None,74,None,72,None]
def theme(a,b,lead=1,drums=1,tr=0,g=1,sw=.25,busy=0):
    t0=a;i=0
    while t0<b-.01:
        ch=PROG[(i//8)%4];e=i%8
        if e%2==0 or busy: put(mus,bass(ch[0]-24+tr),t0,.55*g)
        if e%2==1:
            for k,m in enumerate(ch): put(mus,pluck(m+tr,.3),t0,.17*g,(k-1)*.4)
        if drums:
            if e%2==0: put(mus,KICK,t0,.62*g)
            if e in(2,6): put(mus,SN,t0,.36*g);put(mus,CL,t0,.3*g)
            put(mus,HH,t0,.18*g,.2)
            if busy: put(mus,HH,t0+.125,.1*g,-.2)
        if lead and MEL[i%32]: put(mus,pluck(MEL[i%32]+tr,.55),t0,.42*g*lead,.1)
        t0+=sw;i+=1
def riser(a,b,g=.3):
    d=b-a;t=T(d);put(mus,fade(bp(nz(d),800,6000)*(t/d)**2.2),a,g)
    k=a;s=.25
    while k<b-.02: put(mus,SN,k,.1+.3*(k-a)/d); s=.25 if k<a+d/2 else .125; k+=s
def tit(t0):
    put(fx,beep(),t0+.02,.55);put(fx,whoosh(.45),t0+.15,.35);put(fx,printer(1),t0+.9,.42);put(fx,beep(.1),t0+1.92,.6);put(fx,beep(.16,2500),t0+2.05,.5)
s=lambda k:TL[k]["s"];e=lambda k:TL[k]["e"]
# 0-15
for r in(0,1.25):
    if r<2.2: put(fx,np.concatenate([fade(sum(np.sin(2*np.pi*f*T(.05)) for f in((1050,),(1320,))[q%2]))*.35 for q in range(16)]),r+.02,.45)
for k in("a1","a2"):
    for q in range(3): put(mus,pluck([60,64,67][q],.4),s(k)-.3+q*.12,.35)
theme(2.5,s("a3")-.1,lead=0,drums=0,g=.45)
put(fx,np.concatenate([fade(np.sin(2*np.pi*(1100-500*T(.7)/.7)*T(.7)))*.1]),e("a3")+1.1,.6)
# 15-30
put(fx,beep(.07,1400),16.05,.5);put(fx,printer(11.3),16.2,.17)
for i in range(26):
    b=16+i*.5; ch=PROG[(i//4)%4]; put(mus,pluck(ch[i%3]+(12 if i%4==3 else 0),.6),b,.3); 
    if i%4==0: put(mus,pad(ch[0]-12,2.2),b,.5)
riser(27,30,.35)
# 30-45
theme(30,39.5,lead=.7,g=.85)
for i in range(7): put(fx,beep(.12,1700+i*90),31.5+i,.5)
tt=e("c1")+.7
for q in(0,.5): put(mus,TOM,tt+q,1);put(mus,CR,tt+q,.45);put(fx,whoosh(.3),tt+q-.25,.4)
theme(np.ceil(tt+1.1),45,g=1)
# Hanoi
theme(45,54,lead=0,drums=0,g=.7,busy=1);theme(54,59,lead=.8,busy=1,g=1,tr=2)
for i,(a,f) in enumerate([(59.1,420),(59.7,350),(60.6,480),(61.3,420),(62.4,350),(63.2,480),(64,420),(64.5,350)]): put(fx,horn(.22+.2*(i%3),f),a,.5,(-1)**i*.5)
put(fx,lp(nz(9),180)*.7,59,.25)
theme(68,75,lead=1,busy=1,tr=2,g=1);put(fx,whoosh(.6),67.8,.5)
for i in range(3): put(fx,knock(),e("h6")+.1+i*.1,.5)
theme(81,87,lead=.5,g=.6)
# Phu Tho epic
for i in range(12):
    b=90+i*.75
    if b<98.5 and i%4==0: put(mus,pad(48,3.2),b,.9);put(mus,pad(55,3.2),b,.7)
for i in range(11):
    b=99+i*.6
    if b>105.2:break
    put(mus,TOM,b,.75);put(mus,TOM,b+.3,.4);m=[60,60,63,65,67,67,70,72,72,75,79][i];put(mus,brass(m,.55),b,.5);put(mus,brass(m-12,.55),b,.45);put(mus,brass(m-5,.55),b,.3)
for m in(60,64,67,72): put(mus,brass(m,1.8),105.4,.4)
put(mus,CR,107.55,.5);put(fx,CL,107.55,1);theme(108,112,lead=.8,g=.8)
# Thai Nguyen
for i in range(12):
    b=115.3+i*.5
    if b<121.3: put(mus,pluck([69,72,74,76,79,76,74,72][i%8],.8),b,.3,.2)
for i in range(10):
    b=121.6+6.8*i/9.99; put(fx,bp(nz(.45),1200,4500)*np.sin(np.pi*T(.45)/.45),b,.2);put(fx,pluck(84+i,.3),b+.45,.5)
    for q in range(3): put(mus,bass(45+i//2,.18),b+q*.22,.6)
    put(mus,KICK,b,.5);put(mus,HH,b+.34,.3)
put(fx,flute(88,.25),e("t3"),.2);theme(e("t4")+.1,137,lead=.6,g=.6) if e("t4")<136 else 0
# Bac Ninh : own simple flute phrase on pentatonic, not the folk melody
for i in range(5): put(mus,pluck([67,69,72,69,67][i],.7),140.5+i*.5,.28)
b=s("q2")
for m,d in[(74,.9),(76,.45),(79,1.0),(76,.45),(74,.45),(72,.6),(69,1.4)]: put(mus,flute(m-12,d),b,.17,.2);b+=d*.86
for i,m in enumerate((55,62,67,74)): put(mus,pluck(m,1.6),s("q2")+i*.08,.35)
theme(155.5,162,lead=1,g=.85,tr=-5)
# Nam Dinh
for i in range(16):
    b=165.4+i*.3
    if b<170: put(mus,pluck([60,67,64,67][i%4]-3,.4),b,.3)
d0=s("n3")-1.2;put(mus,CR,d0,.3)
for i,(m,d) in enumerate([(69,.13),(74,.13),(69,.13),(74,.13),(69,.6)]): put(mus,flute(m+5,d+.05,6),d0+i*.14,.45)
put(fx,whoosh(.4),s("n3")-1,.6);put(fx,beep(),e("n3")+.3,.45)
theme(e("n3")+.7,187,lead=.35,g=.5,tr=-3)
put(fx,beep(.12),s("n4")+1.4,.4)
# Thanh Hoa
for k in("d1","d2","d3","d4"):
    b=s(k)-(1.5 if k=="d4" else 1.15)
    for q in(0,.2,.45): put(fx,knock(),b+q,.95)
    put(mus,bass(43,.4),b-.35,.5);put(mus,pluck(55,.4),b-.35,.3)
r=lp(nz(3.6),6000)-lp(nz(3.6),800);put(fx,fade(r,.3,.4),s("d2")-1.4,.07);put(fx,fade(bp(nz(3.6),300,900),.5,.6),s("d3")-1.4,.22)
for m in(60,64,67): put(mus,piano(m),e("d4")+.1,.4)
for i in range(6): put(mus,piano([60,67,72,65,69,72][i]),208+i*.55,.33)
# Nghe An
for i in range(16):
    b=215.3+i*.6
    if b<s("g3")-.5: put(mus,bass([33,33,36,32][(i//4)%4],.5),b,.75);put(mus,HH,b+.3,.25);
    if b<s("g3")-.5 and i%4==0: put(mus,pad(57,2.3),b,.4);put(mus,pad(60,2.3),b,.35)
put(fx,whoosh(.3),s("g3")-.6,.5);put(mus,CR,e("g4")+.3,.35);theme(e("g4")+.3,237,lead=.8,g=.75)
for k,(a,b) in{1:(87,0),2:(112,0),3:(137,0),4:(162,0),5:(187,0),6:(212,0),7:(237,0)}.items(): tit(a)
# tender piano 240-285
P=[(57,64,69,72),(53,60,65,69),(48,55,64,67),(55,62,67,71)]
ML=[76,74,72,None,72,74,69,None,67,72,76,74,74,None,71,None]
b=241.2;i=0
while b<277:
    c=P[(i//4)%4];put(mus,piano(c[0]-12),b,.42) if i%4==0 else 0
    put(mus,piano(c[i%4]),b,.32,-.2);put(mus,piano(c[(i+2)%4]),b+.42,.24,.2)
    if ML[i%16] and b>245: put(mus,piano(ML[i%16]),b,.36,.1)
    b+=.84;i+=1
for m in(48,55,60,64,67): put(mus,piano(m,5),277.6,.4)
for i,m in enumerate((72,71,67,64)): put(mus,piano(m,4),279.6+i*1.1,.42)
put(fx,printer(4.5),241,.1);r=fade(lp(nz(4),5000)-lp(nz(4),500),.6,.8);put(fx,r,246.4,.08)
put(fx,fade(bp(nz(1.4),400,1400)*np.sin(np.pi*T(1.4)/1.4)),s("l4")+3.4,.16)
# recap
riser(285.3,291,.35);put(fx,printer(5),285.6,.16)
for q in(291,294,297): put(mus,TOM,q,1);put(mus,KICK,q,.8);put(mus,CR,q,.45)
theme(291,300.5,lead=.6,g=.75)
put(fx,printer(e("s2")-.5-300.8),300.8,.3);put(fx,beep(.3,900),e("s2")-.4,.4)
theme(306,315,lead=.8,g=.8,tr=0);th=s("s3")+3
for q in range(5):
    t=T(1);put(fx,fade(sum(np.sin(2*np.pi*f*t)*np.exp(-t*5) for f in(1318,2637,3520)))*.25,th+q*.36,.6)
put(mus,CR,th,.5)
# finale
theme(315,e("k3")-.55,lead=.9,g=.8,tr=2,busy=1)
for i in range(7): put(fx,whoosh(.35),315+i*1.2,.22)
for i in range(10): put(fx,pluck(72+i*2 if i<9 else 91,.25),323.75+i*.55,.4)
put(fx,TOM,332.7,1.2);put(fx,CL,332.7,1)
c=e("k3")-.45
for m in(50,62,66,69,74): put(mus,brass(m,1.5),c,.45)
put(mus,KICK,c,1);put(mus,TOM,c,1);put(mus,CR,c,.7);put(fx,beep(.2),c+2.3,.6)
cr=bp(nz(2.6),700,4500)*(.5+.5*np.abs(lp(rng.standard_normal(int(2.6*SR)),30))*12).clip(0,1.3);put(fx,fade(cr,.15,1.2),c,.22)
for t0 in(45,90,115,140,165,190,215,315): put(fx,whoosh(.5),t0-.25,.4)
# voices
env=np.zeros(N,np.float32)
for k,l in TL.items():
    for i in range(l["n"]):
        _,x=wavfile.read(f"vo/{k}_{i}.wav");x=x.astype(np.float32)/32768
        x=sg.sosfilt(sg.butter(2,80,'high',fs=SR,output='sos'),x);x=x/np.sqrt(np.mean(x[np.abs(x)>.01]**2))*.15
        if k in("g3","g4","l5"): x=bp(x,250,5200)*1.15
        crowd=l["n"]>1
        put(vo,x,l["s"]+(i*.018 if crowd else 0),(1.9/np.sqrt(l["n"])/1.5 if crowd else 1),((i%3)-1)*.45 if crowd else 0)
    a,b=int((l["s"]-.12)*SR),int((l["e"]+.15)*SR);env[a:b]=1
w=int(.18*SR);env=np.convolve(env,np.ones(w)/w,'same')[:,None]
if e("a3"): # silence joke
    a=int((s("a3")-.05)*SR);b=int(14.9*SR);mus[a:b]=0
print("rms music/fx/vo",*(round(float(np.sqrt((q**2).mean())),4) for q in(mus,fx,vo)))
# light room reverb on music
ir=rng.standard_normal((int(.9*SR),2))*np.exp(-T(.9)*6)[:,None];ir/=np.sqrt((ir**2).sum(0))
wet=np.stack([sg.fftconvolve(mus[:,c],ir[:,c])[:N] for c in(0,1)],1)
m=(mus+.22*wet)*.42*(1-.62*env)+fx*.5*(1-.45*env)+vo*1.5
f=int(1*SR);m[-f:]*=np.linspace(1,0,f)[:,None]
bgm=m-vo*1.5
low=[]
for k,l in TL.items():
    a,b=int(l["s"]*SR),int(l["e"]*SR);q=lambda x:float(np.sqrt((x[a:b]**2).mean())+1e-9);low.append((round(20*np.log10(q(vo*1.5)/q(bgm)),1),k))
print("voice over background dB, lowest:",sorted(low)[:8])
m=np.tanh(m*1.05)
wavfile.write("mix_raw.wav",SR,(np.clip(m,-1,1)*32000).astype(np.int16))
