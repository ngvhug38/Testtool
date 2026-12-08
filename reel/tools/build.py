import os, json
P="."
os.makedirs(P+"/compositions",exist_ok=True)
FONT="""
@font-face{font-family:"Be Vietnam Pro";font-weight:600;src:url('assets/fonts/BeVietnamPro-600.ttf') format('truetype');}
@font-face{font-family:"Be Vietnam Pro";font-weight:800;src:url('assets/fonts/BeVietnamPro-800.ttf') format('truetype');}
@font-face{font-family:"Be Vietnam Pro";font-weight:900;src:url('assets/fonts/BeVietnamPro-900.ttf') format('truetype');}
"""
BASE=FONT+"""
#root{position:absolute;inset:0;font-family:"Be Vietnam Pro",sans-serif;color:#fff;}
.k{position:absolute;left:120px;width:768px;display:flex;flex-direction:column;align-items:center;text-align:center;}
"""
# ---------- scenes ----------
scenes={}

# PAIN: 0..11.0 local (abs 2.95..13.95)
scenes["pain"]=(12.13,"""
.scrim{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 0%,rgba(0,0,0,.55) 30%,rgba(0,0,0,.55) 62%,rgba(0,0,0,0) 85%);}
.tag{font-weight:900;font-size:46px;letter-spacing:.06em;color:#FFE14D;margin-bottom:22px;}
.line{display:inline-block;font-weight:900;font-size:72px;line-height:1.08;padding:18px 34px;border-radius:18px;}
.red{background:#FF2E3F;color:#fff;box-shadow:0 14px 0 #8f0a17;}
.ink{background:#fff;color:#111;box-shadow:0 14px 0 #c9c9c9;}
.x{font-weight:900;font-size:150px;color:#FF2E3F;line-height:1;}
.big{font-weight:900;font-size:104px;line-height:1.02;color:#FFE14D;text-shadow:0 6px 0 #000;}
""","""
<div id="pain-scrim" class="scrim"></div>
<div id="pain-a" class="k clip" data-start="0" data-duration="3.47" style="top:620px;width:660px"><div class="in">
  <div class="tag">VẤN ĐỀ #1</div><div class="line red">Sổ sách viết&nbsp;tay</div><div class="line ink" style="margin-top:26px;font-size:38px">chép tay, mất trang, khó tra</div></div></div>
<div id="pain-b" class="k clip" data-start="3.47" data-duration="3.2" style="top:620px;width:660px"><div class="in">
  <div class="tag">VẤN ĐỀ #2</div><div class="line red">Quên lịch hẹn</div><div class="line ink" style="margin-top:26px;font-size:38px">sót buổi liệu trình của khách</div></div></div>
<div id="pain-c" class="k clip" data-start="6.67" data-duration="2.8" style="top:620px;width:660px"><div class="in">
  <div class="tag">VẤN ĐỀ #3</div><div class="line red">Công nợ tính&nbsp;tay</div><div class="line ink" style="margin-top:26px;font-size:38px">cuối ngày chốt sổ dễ sai</div></div></div>
<div id="pain-d" class="k clip" data-start="9.47" data-duration="2.66" style="top:760px"><div class="in">
  <div class="big">BỎ SỔ<br>ĐI THÔI!</div></div></div>
""","""
const tl=gsap.timeline({paused:true});
tl.fromTo("#pain-scrim",{opacity:0},{opacity:1,duration:.3},0);
[["#pain-a",0,3.47],["#pain-b",3.47,3.2],["#pain-c",6.67,2.8]].forEach(([id,s,d])=>{
  const lines=document.querySelectorAll(id+" .line, "+id+" .tag");
  tl.fromTo(lines,{opacity:0,y:60,scale:.8,rotation:-3},{opacity:1,y:0,scale:1,rotation:-2,duration:.32,ease:"back.out(2.2)",stagger:.12},s+.05);
  tl.fromTo(id+" .red",{x:0},{x:10,duration:.05,repeat:5,yoyo:true,ease:"none"},s+.45);
  tl.to(id+" .in",{opacity:0,y:-40,duration:.18,ease:"power2.in"},s+d-.2);
});
tl.fromTo("#pain-d .big",{opacity:0,scale:2.2},{opacity:1,scale:1,duration:.3,ease:"power4.out"},9.5);
tl.to("#pain-d .big",{scale:1.06,duration:2.0,ease:"sine.inOut"},9.8);
window.__timelines["pain"]=tl;
""")

# REVEAL: abs 13.95..16.55 (2.6)
scenes["reveal"]=(3.03,"""
.chip{display:inline-block;background:#FFE14D;color:#111;font-weight:900;font-size:42px;padding:12px 26px;border-radius:999px;}
.t{font-weight:900;font-size:62px;line-height:1.08;margin-top:18px;text-shadow:0 6px 24px rgba(0,0,0,.6);}
.card{background:rgba(12,14,24,.82);border-radius:32px;padding:32px 30px 38px;width:768px;}
""","""
<div id="rv-box" class="k clip" data-start="0" data-duration="3.03" style="top:300px"><div class="card"><div class="chip">GIẢI PHÁP</div><div class="t">Cả spa gói gọn trong<br>1 chiếc điện thoại</div></div></div>
""","""
const tl=gsap.timeline({paused:true});
tl.fromTo("#rv-box .card",{opacity:0,y:-80,scale:.9},{opacity:1,y:0,scale:1,duration:.4,ease:"back.out(1.8)"},0.05);
tl.fromTo("#rv-box .chip",{scale:0},{scale:1,duration:.3,ease:"back.out(3)"},0.25);
tl.to("#rv-box .card",{opacity:0,y:-60,duration:.2,ease:"power2.in"},2.8);
window.__timelines["reveal"]=tl;
""")

USPCSS="""
.card{background:rgba(12,14,24,.86);border-radius:36px;padding:26px 30px 30px;width:768px;display:flex;flex-direction:column;align-items:flex-start;text-align:left;border:3px solid rgba(255,225,77,.9);}
.row{display:flex;align-items:center;gap:22px;}
.num{font-weight:900;font-size:36px;flex:none;background:#FFE14D;color:#111;border-radius:16px;padding:6px 16px;}
.ttl{font-weight:900;font-size:56px;line-height:1.08;}
.sub{font-weight:600;font-size:32px;line-height:1.25;color:#e8e8ee;margin-top:14px;}
.pts{position:absolute;left:120px;width:660px;top:1160px;height:80px;}
.pts .pt{position:absolute;left:0;bottom:0;white-space:nowrap;}
#usp4-pt3{bottom:120px;}
#usp3-pt1{bottom:190px;}
.pt{font-weight:800;font-size:34px;background:#FFE14D;color:#111;padding:12px 26px;border-radius:999px;box-shadow:0 8px 0 rgba(0,0,0,.35);}
.pt b{font-weight:900;}
"""
def usp(sid,dur,num,ttl,sub,points,extra_js=""):
    # points: list of (local_start, html); each pill holds until the next one (or chapter end)
    html=f"""
<div id="{sid}-hd" class="k clip" data-start="0" data-duration="{dur}" style="top:300px"><div class="card"><div class="row"><div class="num">{num}</div><div class="ttl">{ttl}</div></div><div class="sub">{sub}</div></div></div>
<div id="{sid}-pts" class="pts clip" data-start="0" data-duration="{dur}">""" + "".join(f'<div id="{sid}-pt{i}" class="pt">{pt[1]}</div>' for i,pt in enumerate(points)) + "</div>"
    js=f"""
const tl=gsap.timeline({{paused:true}});
tl.fromTo("#{sid}-hd .card",{{opacity:0,y:-70,scale:.92}},{{opacity:1,y:0,scale:1,duration:.38,ease:"back.out(1.7)"}},0.05);
tl.fromTo("#{sid}-hd .num",{{scale:0,rotation:-20}},{{scale:1,rotation:0,duration:.3,ease:"back.out(3)"}},0.22);
tl.fromTo("#{sid}-hd .sub",{{opacity:0,x:-30}},{{opacity:1,x:0,duration:.3,ease:"power2.out"}},0.4);
"""
    for i,pt in enumerate(points):
        st=pt[0]
        en = pt[2] if len(pt)>2 else (points[i+1][0] if i+1<len(points) else None)
        js+=f'tl.fromTo("#{sid}-pt{i}",{{opacity:0,y:40,scale:.85}},{{opacity:1,y:0,scale:1,duration:.3,ease:"back.out(2)"}},{st});\n'
        if en is not None: js+=f'tl.to("#{sid}-pt{i}",{{opacity:0,y:-30,duration:.18,ease:"power2.in"}},{en-0.2:.2f});\n'
    js+=extra_js+f"""
tl.to(["#{sid}-hd .card","#{sid}-pts .pt"],{{opacity:0,y:-30,duration:.22,ease:"power2.in"}},{dur-0.3:.2f});
window.__timelines["{sid}"]=tl;
"""
    return (dur,USPCSS,html,js)

# usp1 abs 18.1..23.45
scenes["usp1"]=usp("usp1",5.35,"01","Lịch hẹn rõ ràng","Ai đến, mấy giờ, làm dịch vụ&nbsp;gì",
  [(0.15,"Xem theo khách · giờ hẹn",1.2),(1.5,"Chi tiết từng lịch hẹn"),(3.3,"Không còn quên lịch của khách")])
# usp2 abs 23.45..29.67
scenes["usp2"]=usp("usp2",6.22,"02","Doanh thu tức thì","Mỗi hóa đơn tự cộng vào tổng, không cần bấm máy&nbsp;tính",
  [(0.9,'Hôm nay: <b id="usp2-num">0</b>đ'),(3.2,"10 hóa đơn · ghi rõ từng dịch vụ")],
  extra_js='const o={v:0};tl.fromTo(o,{v:0},{v:7014000,duration:1.3,ease:"power2.out",onUpdate:()=>{document.querySelector("#usp2-num").textContent=Math.round(o.v/1000).toLocaleString("en-US")+",000"}},1.0);\n')
# usp3 abs 29.67..48.43
scenes["usp3"]=usp("usp3",18.76,"03","Nhớ từng khách","Hồ sơ đầy đủ: sinh nhật, chi tiêu, liệu trình, lịch sử&nbsp;mua",
  [(2.7,"Biết hôm nay <b>sinh nhật</b> khách"),(4.0,"Tổng chi tiêu · số lần ghé thăm",4.95),(7.1,"Liệu trình còn <b>8/10 buổi</b>"),(11.6,"Lịch sử mua tra trong 1 giây",16.3)])
# usp4 abs 48.43..62.3
scenes["usp4"]=usp("usp4",13.87,"04","Chốt sổ cuối ngày","Báo cáo tự động, ở đâu cũng xem&nbsp;được",
  [(1.6,"Có sẵn mục <b>Báo cáo</b> · <b>Sổ quỹ</b>",4.5),(5.4,"Tách <b>tiền mặt / chuyển khoản</b>",6.45),(8.1,"Doanh thu · lợi nhuận theo biểu đồ",10.3),(12.0,"Top gói dịch vụ dùng nhiều nhất")])

# CTA abs 60.45..65.5 (5.05)
scenes["cta"]=(5.0,"""
.bg{position:absolute;inset:0;background:radial-gradient(120% 70% at 50% 46%,#262b50 0%,#0b0d18 72%);}
.chip{display:inline-block;background:#FF2E3F;color:#fff;font-weight:900;font-size:40px;padding:12px 28px;border-radius:999px;}
.t{font-weight:900;font-size:72px;line-height:1.08;margin-top:26px;}
.y{color:#FFE14D;}
.list{margin-top:40px;display:flex;flex-direction:column;gap:14px;align-items:center;}
.li{font-weight:800;font-size:34px;color:#e8e8ee;}
.who{margin-top:46px;font-weight:800;font-size:37px;color:#fff;white-space:nowrap;}
.who b{color:#FFE14D;font-weight:900;}
.btn{margin-top:20px;display:inline-block;background:#FFE14D;color:#111;font-weight:900;font-size:54px;letter-spacing:.02em;padding:18px 34px;white-space:nowrap;border-radius:999px;box-shadow:0 12px 0 #b39a12;}
""","""
<div id="cta-bg" class="bg clip" data-start="0" data-duration="5.0"></div>
<div id="cta-box" class="k clip" data-start="0" data-duration="5.0" style="top:565px;left:150px;width:780px"><div class="in">
  <div class="chip">CHỦ SPA ƠI!</div>
  <div class="t">Bỏ sổ tay,<br><span class="y">quản lý bằng&nbsp;app</span></div>
  <div class="list"><div class="li">✓ Lịch hẹn &nbsp;✓ Hóa đơn</div><div class="li">✓ Khách hàng &nbsp;✓ Báo cáo</div></div>
  <div class="who">Liên hệ em <b data-var-text="cta_name">Hưng KiotViet</b></div>
  <div class="btn" data-var-text="cta_phone">0327 012 877</div>
</div></div>
""","""
const tl=gsap.timeline({paused:true});
tl.fromTo("#cta-bg",{opacity:0},{opacity:1,duration:.25},0);
tl.fromTo("#cta-box .chip",{opacity:0,scale:0},{opacity:1,scale:1,duration:.3,ease:"back.out(3)"},0.1);
tl.fromTo("#cta-box .t",{opacity:0,y:50},{opacity:1,y:0,duration:.35,ease:"power3.out"},0.2);
tl.fromTo("#cta-box .li",{opacity:0,y:20},{opacity:1,y:0,duration:.25,stagger:.12,ease:"power2.out"},0.5);
tl.fromTo("#cta-box .who",{opacity:0,y:20},{opacity:1,y:0,duration:.3,ease:"power2.out"},0.75);
tl.fromTo("#cta-box .btn",{opacity:0,scale:.6},{opacity:1,scale:1,duration:.35,ease:"back.out(2.4)"},0.85);
tl.to("#cta-box .btn",{scale:1.03,duration:.45,yoyo:true,repeat:7,ease:"sine.inOut"},1.25);
tl.fromTo("#cta-box .t",{y:0},{y:-12,duration:3.2,ease:"sine.inOut",immediateRender:false},1.5);
window.__timelines["cta"]=tl;
""")

order=[("pain",2.933),("reveal",15.067),("usp1",18.1),("usp2",23.45),("usp3",29.667),("usp4",48.433),("cta",62.0)]
for sid,_ in order:
    dur,css,html,js=scenes[sid]
    open(f"{P}/compositions/{sid}.html","w").write(f"""<template>
  <style>{BASE}{css}</style>
  <div id="root" data-composition-id="{sid}" data-width="1080" data-height="1920">{html}
  </div>
  <script>{js}</script>
</template>
""")

hosts="".join(f"""
      <div id="{sid}" data-composition-id="{sid}" data-composition-src="compositions/{sid}.html" data-start="{st}" data-duration="{scenes[sid][0]}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index:{5+i}"></div>""" for i,(sid,st) in enumerate(order))

ROOTDUR=67.0
open(P+"/index.html","w").write(f"""<!doctype html>
<html lang="vi" data-composition-variables='[{{"id":"cta_name","type":"string","label":"Tên liên hệ","default":"Hưng KiotViet"}},{{"id":"cta_phone","type":"string","label":"Số điện thoại","default":"0327 012 877"}}]'>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/vendor/gsap.min.js"></script>
    <style>
      {FONT}
      * {{ margin:0; padding:0; box-sizing:border-box; }}
      html, body {{ margin:0; width:1080px; height:1920px; overflow:hidden; background:#000; }}
      #root {{ position:relative; width:1080px; height:1920px; overflow:hidden; font-family:"Be Vietnam Pro",sans-serif; }}
      #cam {{ position:absolute; left:0; top:0; width:1080px; height:1920px; transform-origin:50% 50%; }}
      #footage {{ position:absolute; left:0; top:0; width:1080px; height:1920px; object-fit:cover; }}
      #flash {{ position:absolute; inset:0; background:#fff; opacity:0; z-index:4; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{ROOTDUR}" data-width="1080" data-height="1920">
      <div id="cam" data-layout-allow-overflow>
        <video id="footage" class="clip" src="assets/cut.mp4" data-start="0" data-duration="63.133" data-track-index="0" playsinline data-has-audio="true" data-volume="1" data-fade-out="0.8" style="z-index:1"></video>
      </div>
      <div id="flash" data-layout-ignore></div>{hosts}
    </div>
    <script>
      const tl = gsap.timeline({{ paused: true }});
      // Hook 0–2.93 untouched. Pain: slow push on the notebooks.
      tl.fromTo("#cam", {{ scale: 1, y: 0 }}, {{ scale: 1.1, y: 0, duration: 12.13, ease: "none" }}, 2.933);
      // Real cut to the app at 15.067: flash + punch-in on the phone.
      tl.fromTo("#flash", {{ opacity: 0 }}, {{ opacity: .85, duration: .07 }}, 15.03);
      tl.to("#flash", {{ opacity: 0, duration: .3 }}, 15.1);
      tl.to("#cam", {{ scale: 1.32, y: -49, duration: .45, ease: "power3.out" }}, 15.067);
      // Cut at 18.1 to the appointment list.
      tl.fromTo("#cam", {{ scale: 1.28, y: -43 }}, {{ scale: 1.36, y: -55, duration: .35, ease: "power3.out", immediateRender: false }}, 18.1);
      tl.to("#cam", {{ scale: 1.39, y: -60, duration: 4.6, ease: "sine.inOut" }}, 18.45);
      // 23.45 invoices (in-shot, no cut): glide lower so the Tổng row clears the card.
      tl.to("#cam", {{ scale: 1.34, y: 175, duration: .6, ease: "power2.inOut" }}, 23.3);
      tl.to("#cam", {{ scale: 1.37, y: 185, duration: 5.4, ease: "sine.inOut" }}, 23.9);
      // Cut at 29.667 (customers).
      tl.fromTo("#cam", {{ scale: 1.28, y: -43 }}, {{ scale: 1.36, y: -55, duration: .35, ease: "power3.out", immediateRender: false }}, 29.667);
      tl.to("#cam", {{ scale: 1.41, y: -63, duration: 18.3, ease: "sine.inOut" }}, 30.02);
      // Cut at 48.433 (reports).
      tl.fromTo("#cam", {{ scale: 1.28, y: -43 }}, {{ scale: 1.36, y: -55, duration: .35, ease: "power3.out", immediateRender: false }}, 48.433);
      tl.to("#cam", {{ scale: 1.39, y: -60, duration: 13.4, ease: "sine.inOut" }}, 48.8);
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
""")
print("ok")
