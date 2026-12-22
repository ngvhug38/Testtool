const W=1920,H=1080,TAU=Math.PI*2;let c,T=0,TL={};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),pr=(t,a,b)=>cl((t-a)/(b-a)),mix=(a,b,k)=>a+(b-a)*k;
const eo=k=>1-(1-k)**3,eio=k=>k<.5?4*k*k*k:1-((-2*k+2)**3)/2,back=k=>k<=0?0:k>=1?1:1+2.7*((k-1)**3)+1.7*((k-1)**2);
const rnd=i=>{const x=Math.sin(i*127.1+3.7)*43758.5453;return x-Math.floor(x)};
const RED='#c4281c',BLUE='#0b63d6',INK='#241512',PAPER='#fffdf8',YEL='#ffc531';
function R(x,y,w,h,f,r=0){c.fillStyle=f;c.beginPath();r?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);c.fill()}
function C(x,y,r,f,ry){c.fillStyle=f;c.beginPath();c.ellipse(x,y,r,ry??r,0,0,TAU);c.fill()}
function poly(p,f){c.fillStyle=f;c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.fill()}
function ln(p,s,w,cap='round'){c.strokeStyle=s;c.lineWidth=w;c.lineCap=cap;c.lineJoin='round';c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke()}
function path(d,f,s,w){const p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke(p)}}
function tx(s,x,y,z,f,al='center',wt=800,fam='BV'){c.font=`${wt} ${z}px ${fam}`;c.textAlign=al;c.textBaseline='alphabetic';c.fillStyle=f;c.fillText(s,x,y)}
const mono=(s,x,y,z,f,al='left',wt=700)=>tx(s,x,y,z,f,al,wt,'JB');
function wrap(s,z,mw,wt=800){c.font=`${wt} ${z}px BV`;const o=[];let l='';for(const w of s.split(' ')){if(c.measureText(l+' '+w).width>mw&&l){o.push(l);l=w}else l=l?l+' '+w:w}o.push(l);return o}
function at(x,y,s,f,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,Math.abs(s));f();c.restore()}
function bg(a,b){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);R(0,0,W,H,g)}
const talk=id=>{const l=TL[id];return l&&T>=l.s&&T<=l.e};
const on=(id,a=0,b=.6)=>T>=TL[id].s-a&&T<=TL[id].e+b;
// speech bubble: tail points to (tx0,ty0)
function bub(id,x,y,tx0,ty0,o={}){const l=TL[id];if(!on(id,.05,o.hold??.6))return;const z=o.z||50,k=back(pr(T,l.s-.05,l.s+.25));
 const s=o.text||l.x,ls=wrap(s,z,o.w||620),mw=Math.max(...ls.map(q=>{c.font=`800 ${z}px BV`;return c.measureText(q).width})),w=mw+76,h=ls.length*z*1.28+52;
 c.save();c.translate(tx0,ty0);c.scale(k,k);c.translate(-tx0,-ty0);
 const bx=cl(tx0,x-w/2+50,x+w/2-50),by=ty0>y?y+h/2-6:y-h/2+6;poly([[bx-26,by],[bx+26,by],[tx0,ty0]],PAPER);
 R(x-w/2,y-h/2,w,h,PAPER,34);ls.forEach((q,i)=>tx(q,x,y-h/2+26+z*(1.02+i*1.28),z,INK));c.restore()}
function cap(id,o={}){const l=TL[id];if(!on(id,.05,.5))return;const z=52,ls=wrap(l.x,z,1640),k=eo(pr(T,l.s-.05,l.s+.2));c.save();c.globalAlpha=k*(1-pr(T,l.e+.3,l.e+.5));
 const mw=Math.max(...ls.map(q=>c.measureText(q).width)),h=ls.length*68+34,y=1030-h;R(960-mw/2-44,y,mw+88,h,'rgba(24,10,8,.86)',24);ls.forEach((q,i)=>tx(q,960,y+64+i*68,z,'#fff'));c.restore()}
function arm(sx,sy,hx,hy,bend,col,skin,w=30){const L=82,dx=hx-sx,dy=hy-sy,d=cl(Math.hypot(dx,dy),1,L*2-1),a=Math.atan2(dy,dx),b=Math.acos(d/(2*L))*bend,ex=sx+Math.cos(a+b)*L,ey=sy+Math.sin(a+b)*L,fx=sx+Math.cos(a)*d,fy=sy+Math.sin(a)*d;
 ln([[sx,sy],[ex,ey],[fx,fy]],col,w);C(fx,fy,17,skin)}
/* person: feet at x,y. o: shirt,skin,hair:'short|long|bun|old',hat,face,talk,l,r (hand targets),walk,apron,sit,prop */
function P(x,y,s,o={}){const sk=o.skin||'#f0bd92',sh=o.shirt||BLUE,pa=o.pants||'#27324a',hr=o.hc||'#231a1a',bob=o.walk!=null?-Math.abs(Math.sin(o.walk))*12:Math.sin(T*2.4+x)*2.5;
 at(x,y,s,()=>{
 if(!o.noShadow)C(0,4,o.sit?70:88,'rgba(0,0,0,.16)',15);
 if(o.sit){ln([[-26,-120],[34,-112],[36,-14]],pa,42);ln([[20,-120],[78,-112],[80,-14]],pa,42);R(16,-18,62,22,INK,10);R(62,-18,62,22,INK,10)}
 else if(o.walk!=null){for(const q of[1,-1]){const a=Math.sin(o.walk)*q*.75,k=Math.max(0,-Math.cos(o.walk)*q)*.8,hx=0,hy=-140,kx=hx+Math.sin(a)*66,ky=hy+Math.cos(a)*66,fx=kx+Math.sin(a-k)*66,fy=ky+Math.cos(a-k)*66;ln([[hx,hy+bob],[kx,ky+bob],[fx,fy-8]],q>0?pa:'#1c2537',42);at(fx,fy-4,1,()=>R(-18,-16,58,22,INK,10))}}
 else if(!o.skirt){ln([[-32,-140],[-32,-14]],pa,44);ln([[32,-140],[32,-14]],pa,44);R(-60,-18,56,22,INK,10);R(4,-18,56,22,INK,10)}
 else{poly([[-70,-160],[70,-160],[96,-16],[-96,-16]],pa);R(-50,-18,44,20,INK,8);R(6,-18,44,20,INK,8)}
 c.translate(0,bob);c.rotate(o.lean||0);
 if(o.hair==='long')R(-72,-420,144,190,hr,60);
 if(o.l&&o.lback)arm(-62,-272,o.l[0],o.l[1],o.lb||(o.l[1]<-285?-1:1),sh,sk);
 c.fillStyle=sh;c.beginPath();c.roundRect(-78,-300,156,o.coat?230:180,[52,52,20,20]);c.fill();
 c.fillStyle='rgba(0,0,0,.09)';c.beginPath();c.roundRect(26,-300,52,o.coat?230:180,[0,52,20,0]);c.fill();
 if(o.aodai){c.fillStyle=sh;poly([[-76,-140],[76,-140],[92,-26],[-92,-26]],sh);ln([[0,-296],[40,-250],[52,-130]],'rgba(255,255,255,.5)',5)}
 if(o.apron){R(-54,-240,108,150,o.apron,14);ln([[-44,-236],[-30,-298]],o.apron,10);ln([[44,-236],[30,-298]],o.apron,10)}
 if(sh===BLUE&&!o.apron){R(20,-252,36,24,'#fff',5);poly([[-24,-300],[24,-300],[0,-262]],'#fff')}
 R(-20,-322,40,38,sk,12);
 // head
 at(0,-384,1,()=>{if(o.tilt)c.rotate(o.tilt);C(-68,6,14,sk);C(68,6,14,sk);C(0,0,68,sk,72);
  const f=o.face||'smile',look=o.look||0,bl=((T*1+x*.013)%3.7)<.12;
  if(o.hair==='long'){path('M-73 10C-88-114 88-114 73 10C62-34 20-44-6-46C-34-40-62-30-72 10Z',hr)}
  else if(o.hair==='bun'){C(0,-84,30,hr);path('M-72 4C-84-106 84-106 72 4C56-40-56-40-71 4Z',hr)}
  else if(o.hair==='old'){path('M-71 0C-78-40-66-56-54-58C-60-30-62-16-64 4Z','#dcd6cf');path('M71 0C78-40 66-56 54-58C60-30 62-16 64 4Z','#dcd6cf');path('M-26 28C-10 18 10 18 26 28C12 34-12 34-26 28Z','#dcd6cf')}
  else path('M-71 2C-86-96 84-96 71 2C64-22 56-36 44-44C10-30-34-34-52-42C-62-30-66-18-71 2Z',hr);
  const ey=2;
  if(f==='happy'){for(const q of[-1,1])path(`M${q*28-13+look} ${ey+3}Q${q*28+look} ${ey-15} ${q*28+13+look} ${ey+3}`,null,INK,6)}
  else if(bl)for(const q of[-1,1])ln([[q*28-9+look,ey],[q*28+9+look,ey]],INK,5);
  else if(f==='wide')for(const q of[-1,1]){C(q*28+look,ey,17,'#fff');C(q*28+look,ey,7,INK)}
  else for(const q of[-1,1])C(q*28+look,ey,7.5,INK,9);
  if(f==='serious')for(const q of[-1,1])ln([[q*14+look,ey-15],[q*42+look,ey-24]],INK,7);
  if(f==='sad')for(const q of[-1,1])ln([[q*16+look,ey-26],[q*40+look,ey-18]],INK,5);
  if(o.glasses){c.strokeStyle=INK;c.lineWidth=4;for(const q of[-1,1]){c.beginPath();c.arc(q*28,ey,19,0,TAU);c.stroke()}ln([[-9,ey],[9,ey]],INK,4)}
  C(-46+look*.6,24,11,'rgba(226,92,72,.28)');C(46+look*.6,24,11,'rgba(226,92,72,.28)');
  const m=o.talk?Math.abs(Math.sin(T*13))*.8+.2:0;
  if(o.talk)C(look,36,16,'#7c2620',4+13*m);
  else if(f==='sad')path(`M${-15+look} 42Q${look} 28 ${15+look} 42`,null,INK,5);
  else if(f==='serious'||f==='flat')ln([[-13+look,37],[13+look,37]],INK,5);
  else if(f==='wide')C(look,40,9,'#7c2620',12);
  else if(f==='happy')path(`M${-24+look} 28Q${look} 62 ${24+look} 28Z`,'#7c2620');
  else path(`M${-19+look} 32Q${look} 50 ${19+look} 32`,null,INK,5);
  if(o.sweat){const q=(T*1.3)%1;C(62,-20+q*50,8,'#7cc8f5',11)}
  if(o.hat==='helmet'){path('M-78-8C-84-104 84-104 78-8L78-2L-78-2Z',o.hcol||RED);R(-84,-14,168,15,'rgba(0,0,0,.25)',7);path('M-40-72Q-10-88 24-80',null,'rgba(255,255,255,.55)',8);ln([[-66,0],[-40,66],[40,66],[66,0]],'#444',5)}
  if(o.hat==='xep'){path('M-72-18C-70-86 70-86 72-18C30-44-30-44-72-18Z','#1d1d2b');for(let i=0;i<3;i++)path(`M${-66+i*6} ${-32-i*13}Q0 ${-62-i*13} ${66-i*6} ${-32-i*13}`,null,'#3c3c55',4)}
  if(o.hat==='hood'){const h='M-84 66C-124-136 124-136 84 66C74 84 58 84 56 62C74-66-74-66-56 62C-58 84-74 84-84 66Z';path(h,sh);path('M-56 62C-74-66 74-66 56 62',null,'rgba(150,95,0,.55)',7);path('M-40-78Q0-96 40-78',null,'rgba(255,255,255,.55)',7)};
  if(o.hat==='cap'){path('M-72-14C-74-92 74-92 72-14Z',o.hcol||RED);R(20,-24,84,14,o.hcol||RED,7)}
 });
 if(o.prop)o.prop();
 if(o.l&&!o.lback)arm(-62,-272,o.l[0],o.l[1],o.lb||(o.l[1]<-285?-1:1),sh,sk);else if(!o.l)arm(-62,-272,-92,-140,1,sh,sk);
 if(o.r)arm(62,-272,o.r[0],o.r[1],o.rb||(o.r[1]<-285?1:-1),sh,sk);else arm(62,-272,92,-140,-1,sh,sk);
 if(o.top)o.top();
 })}
function tablet(x,y,rot=0,s=1){at(x,y,s,()=>{R(-56,-40,112,80,INK,10);R(-48,-32,96,64,'#eaf3ff',4);R(-40,-24,44,8,BLUE,3);R(-40,-8,80,6,'#b8cce6',3);R(-40,4,60,6,'#b8cce6',3);R(14,16,28,10,RED,3)},rot)}
function phone(x,y,rot=0,s=1){at(x,y,s,()=>{R(-19,-36,38,72,INK,8);R(-14,-29,28,56,'#bfe0ff',3)},rot)}
function bike(x,y,s,col,o={}){at(x,y,s,()=>{C(0,6,190,'rgba(0,0,0,.16)',16);const sp=o.spin??T*9;for(const wx of[-130,130]){C(wx,-46,48,'#2a2426');C(wx,-46,31,'#cfc9c4');for(let i=0;i<3;i++){const a=sp+i*TAU/6;ln([[wx+Math.cos(a)*30,-46+Math.sin(a)*30],[wx-Math.cos(a)*30,-46-Math.sin(a)*30]],'#8d8683',4)}C(wx,-46,8,'#444')}
 path('M-180-86C-190-140-140-150-90-150L-20-150C0-150 6-96 30-92L64-92C74-130 84-170 96-206L122-200C126-150 138-116 150-92C120-104 98-90 84-62L-60-62C-80-104-150-112-180-86Z',col);R(-150,-168,150,24,'#2a2426',12);ln([[104,-200],[92,-236],[60,-232]],'#3a3436',11);C(128,-176,14,'#fff3b8');R(-192,-116,18,14,'#ff6a55',4)},o.rot||0)}
function rider(x,y,s,col,o={}){bike(x,y,s,col,o);at(x,y,s,()=>P(-64,-26,.86,{noShadow:1,sit:1,hat:'helmet',hcol:col,r:[132,-240],l:[122,-236],lback:1,...o.p}),o.rot||0)}
function steam(x,y,n=3,col='rgba(255,255,255,.55)'){for(let i=0;i<n;i++){const q=(T*.45+i/n)%1;c.save();c.globalAlpha=Math.sin(q*Math.PI);path(`M${x+(i-1)*34} ${y-q*130}q-22-28 0-54q22-26 0-54`,null,col,11);c.restore()}}
function conf(t0,n=150){const t=T-t0;if(t<0)return;for(let i=0;i<n;i++){const d=rnd(i)*1.6,q=t-d;if(q<0)continue;const v=230+rnd(i+9)*230,y=-40+(q*v)%(H+120),x=rnd(i+50)*W+Math.sin(q*2+i)*50;at(x,y,1,()=>R(-10,-6*Math.abs(Math.cos(q*5+i)),20,12*Math.abs(Math.cos(q*5+i))+1,[YEL,'#fff','#ff7c66','#6fc3ff'][i%4],2),q*3+i)}}
// receipt paper; torn bottom
function paper(x,y,w,h){c.save();c.shadowColor='rgba(0,0,0,.28)';c.shadowBlur=34;c.shadowOffsetY=12;c.fillStyle=PAPER;c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y);c.lineTo(x+w,y+h);const n=24;for(let i=1;i<=n;i++)c.lineTo(x+w-w*i/n,y+h+(i%2?16:0));c.closePath();c.fill();c.restore()}
function dash(x,y,w){c.save();c.setLineDash([14,10]);ln([[x,y],[x+w,y]],INK,4,'butt');c.restore()}
const ITEMS=[["3 team, 0 chỗ đỗ xe","HÀ NỘI"],["1 con dốc, 2 team đẩy","PHÚ THỌ"],["10 ấm chè, 1 chữ ký","THÁI NGUYÊN"],["1 làn điệu, 0 từ chối","BẮC NINH"],["1 bát phở, 1 khách mới","NAM ĐỊNH"],["3 lần từ chối, 1 chùm nem","THANH HÓA"],["1 cuộc gọi, 2 thứ tiếng","NGHỆ AN"]];
function bill(x,y,w,n,k=1,o={}){const h=200+7*62+(o.tot?130:50);paper(x,y,w,o.h||h);mono('DSMB',x+w/2,y+62,40,INK,'center');mono('HÓA ĐƠN CUỐI NĂM',x+w/2,y+112,38,INK,'center');dash(x+36,y+142,w-72);
 for(let i=0;i<n;i++){const kk=i===n-1?k:1,yy=y+196+i*62,s=ITEMS[i][0];mono(s.slice(0,Math.ceil(s.length*cl(kk*1.6))),x+36,yy,30,INK,'left',400);if(kk>.65)mono(ITEMS[i][1],x+w-36,yy,30,RED,'right')}
 if(o.tot){dash(x+36,y+200+7*62-16,w-72);if(o.tot>0){mono('TỔNG CỘNG',x+36,y+200+7*62+50,44,INK);mono('1 ĐỘI DSMB',x+w-36,y+200+7*62+50,44,RED,'right')}}}
// end-of-region beat: scan flash then receipt line prints
function tit(n,t0,end){if(T<t0)return;const k=eo(pr(T,t0+.15,t0+.65)),q=pr(T,t0,t0+.3);c.save();c.globalAlpha=.55*k;R(0,0,W,H,'#1c0b08');c.restore();
 bill(500,mix(H+40,150,k),920,n,pr(T,t0+.9,t0+1.9));
 if(q<1){R(0,q*H-7,W,14,'#ff2b18');c.globalAlpha=.25;R(0,q*H-60,W,120,'#ff2b18');c.globalAlpha=1}
 if(T>t0+1.9){const p=back(pr(T,t0+1.9,t0+2.15));at(1530,300,p,()=>{C(0,0,120,RED);tx('TÍT!',0,24,70,'#fff')},-.18)}}
function tag(t0,name,sub,dy=670){const k=eo(pr(T,t0,t0+.4))*(1-pr(T,t0+3.2,t0+3.6));if(k<=0)return;c.save();c.translate(-(1-k)*900,0);c.font='800 74px BV';const w=c.measureText(name).width;c.font='400 36px BV';const w2=c.measureText(sub).width,m=Math.max(w,w2)+130;c.translate(0,dy);R(0,70,m,170,RED);R(m,70,18,170,YEL);tx(name,70,152,74,'#fff','left');tx(sub,72,210,36,'#fff','left',400);c.restore()}
function wipe(t0,col=RED){const k=pr(T,t0-.25,t0+.25);if(k<=0||k>=1)return;const x=mix(-W-300,W+300,k);poly([[x,0],[x+W+200,0],[x+W,H],[x-200,H]],col)}
