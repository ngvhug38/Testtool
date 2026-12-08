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
scenes["pain"]=(11.0,"""
.scrim{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 0%,rgba(0,0,0,.55) 30%,rgba(0,0,0,.55) 62%,rgba(0,0,0,0) 85%);}
.tag{font-weight:900;font-size:46px;letter-spacing:.06em;color:#FFE14D;margin-bottom:22px;}
.line{display:inline-block;font-weight:900;font-size:72px;line-height:1.08;padding:18px 34px;border-radius:18px;}
.red{background:#FF2E3F;color:#fff;box-shadow:0 14px 0 #8f0a17;}
.ink{background:#fff;color:#111;box-shadow:0 14px 0 #c9c9c9;}
.x{font-weight:900;font-size:150px;color:#FF2E3F;line-height:1;}
.big{font-weight:900;font-size:104px;line-height:1.02;color:#FFE14D;text-shadow:0 6px 0 #000;}
""","""
<div id="pain-scrim" class="scrim"></div>
<div id="pain-a" class="k clip" data-start="0" data-duration="3.45" style="top:620px;width:660px"><div class="in">
  <div class="tag">VẤN ĐỀ #1</div><div class="line red">Sổ sách viết tay</div><div class="line ink" style="margin-top:26px;font-size:38px">chép tay, mất trang, khó tra</div></div></div>
<div id="pain-b" class="k clip" data-start="3.45" data-duration="3.2" style="top:620px;width:660px"><div class="in">
  <div class="tag">VẤN ĐỀ #2</div><div class="line red">Quên lịch hẹn</div><div class="line ink" style="margin-top:26px;font-size:38px">sót buổi liệu trình của khách</div></div></div>
<div id="pain-c" class="k clip" data-start="6.65" data-duration="2.5" style="top:620px;width:660px"><div class="in">
  <div class="tag">VẤN ĐỀ #3</div><div class="line red">Công nợ tính tay</div><div class="line ink" style="margin-top:26px;font-size:38px">cuối ngày chốt sổ dễ sai</div></div></div>
<div id="pain-d" class="k clip" data-start="9.15" data-duration="1.85" style="top:760px"><div class="in">
  <div class="big">BỎ SỔ<br>ĐI THÔI!</div></div></div>
""","""
const tl=gsap.timeline({paused:true});
tl.fromTo("#pain-scrim",{opacity:0},{opacity:1,duration:.3},0);
[["#pain-a",0,3.45],["#pain-b",3.45,3.2],["#pain-c",6.65,2.5]].forEach(([id,s,d])=>{
  const lines=document.querySelectorAll(id+" .line, "+id+" .tag");
  tl.fromTo(lines,{opacity:0,y:60,scale:.8,rotation:-3},{opacity:1,y:0,scale:1,rotation:-2,duration:.32,ease:"back.out(2.2)",stagger:.12},s+.05);
  tl.fromTo(id+" .red",{x:0},{x:10,duration:.05,repeat:5,yoyo:true,ease:"none"},s+.45);
  tl.to(id+" .in",{opacity:0,y:-40,duration:.18,ease:"power2.in"},s+d-.2);
});
tl.fromTo("#pain-d .big",{opacity:0,scale:2.2},{opacity:1,scale:1,duration:.3,ease:"power4.out"},9.2);
tl.to("#pain-d .big",{scale:1.06,duration:1.2,ease:"sine.inOut"},9.5);
tl.to("#pain-scrim",{opacity:0,duration:.25},10.7);
window.__timelines["pain"]=tl;
""")

# REVEAL: abs 13.95..16.55 (2.6)
scenes["reveal"]=(2.6,"""
.chip{display:inline-block;background:#FFE14D;color:#111;font-weight:900;font-size:42px;padding:12px 26px;border-radius:999px;}
.t{font-weight:900;font-size:62px;line-height:1.08;margin-top:18px;text-shadow:0 6px 24px rgba(0,0,0,.6);}
.card{background:rgba(12,14,24,.82);border-radius:32px;padding:32px 30px 38px;width:768px;}
""","""
<div id="rv-box" class="k clip" data-start="0" data-duration="2.6" style="top:300px"><div class="card"><div class="chip">GIẢI PHÁP</div><div class="t">Cả spa gói gọn trong<br>1 chiếc điện thoại</div></div></div>
""","""
const tl=gsap.timeline({paused:true});
tl.fromTo("#rv-box .card",{opacity:0,y:-80,scale:.9},{opacity:1,y:0,scale:1,duration:.4,ease:"back.out(1.8)"},0.05);
tl.fromTo("#rv-box .chip",{scale:0},{scale:1,duration:.3,ease:"back.out(3)"},0.25);
tl.to("#rv-box .card",{opacity:0,y:-60,duration:.25,ease:"power2.in"},2.3);
window.__timelines["reveal"]=tl;
""")

USPCSS="""
.card{background:rgba(12,14,24,.86);border-radius:36px;padding:26px 30px 30px;width:768px;display:flex;flex-direction:column;align-items:flex-start;text-align:left;border:3px solid rgba(255,225,77,.9);}
.row{display:flex;align-items:center;gap:22px;}
.num{font-weight:900;font-size:36px;flex:none;background:#FFE14D;color:#111;border-radius:16px;padding:6px 16px;}
.ttl{font-weight:900;font-size:56px;line-height:1.08;}
.sub{font-weight:600;font-size:32px;line-height:1.25;color:#e8e8ee;margin-top:14px;}
.pts{position:absolute;left:120px;width:660px;top:900px;height:340px;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;gap:12px;}
.pt{font-weight:800;font-size:34px;background:#FFE14D;color:#111;padding:12px 26px;border-radius:999px;box-shadow:0 8px 0 rgba(0,0,0,.35);}
.pt b{font-weight:900;}
"""
def usp(sid,dur,num,ttl,sub,points,extra_html="",extra_js=""):
    # points: list of (local_start, html)
    html=f"""
<div id="{sid}-hd" class="k clip" data-start="0" data-duration="{dur}" style="top:300px"><div class="card"><div class="row"><div class="num">{num}</div><div class="ttl">{ttl}</div></div><div class="sub">{sub}</div></div></div>
<div id="{sid}-pts" class="pts clip" data-start="0" data-duration="{dur}">""" + "".join(f'<div id="{sid}-pt{i}" class="pt">{h}</div>' for i,(_,h) in enumerate(points)) + "</div>"+extra_html
    js=f"""
const tl=gsap.timeline({{paused:true}});
tl.fromTo("#{sid}-hd .card",{{opacity:0,y:-70,scale:.92}},{{opacity:1,y:0,scale:1,duration:.38,ease:"back.out(1.7)"}},0.05);
tl.fromTo("#{sid}-hd .num",{{scale:0,rotation:-20}},{{scale:1,rotation:0,duration:.3,ease:"back.out(3)"}},0.22);
tl.fromTo("#{sid}-hd .sub",{{opacity:0,x:-30}},{{opacity:1,x:0,duration:.3,ease:"power2.out"}},0.4);
"""+"".join(f'tl.fromTo("#{sid}-pt{i}",{{opacity:0,x:-80,scale:.85}},{{opacity:1,x:0,scale:1,duration:.32,ease:"back.out(2)"}},{s});\n' for i,(s,_) in enumerate(points))+extra_js+f"""
tl.to(["#{sid}-hd .card","#{sid}-pts .pt"],{{opacity:0,y:-30,duration:.22,ease:"power2.in",stagger:.03}},{dur-0.35});
window.__timelines["{sid}"]=tl;
"""
    return (dur,USPCSS,html,js)

# abs 16.55..22.75 (6.2)
scenes["usp1"]=usp("usp1",6.2,"01","Lịch hẹn rõ ràng","Ai đến, mấy giờ, làm dịch vụ gì, nhân viên nào phụ trách",
  [(1.2,"Xem theo khách · giờ · nhân viên"),(2.6,"Đặt lịch chỉ vài chạm"),(4.0,"Không còn quên khách")])
# abs 22.75..29.65 (6.9)
scenes["usp2"]=usp("usp2",6.9,"02","Doanh thu tức thì","Mỗi hóa đơn tự cộng vào tổng, không cần bấm máy tính",
  [(1.1,'Hôm nay: <b id="usp2-num">0</b>đ'),(2.6,"10 hóa đơn · ghi rõ từng dịch vụ"),(4.2,"Biết ngay khách nào đã thanh toán")],
  extra_js='const o={v:0};tl.fromTo(o,{v:0},{v:7014000,duration:1.3,ease:"power2.out",onUpdate:()=>{document.querySelector("#usp2-num").textContent=Math.round(o.v/1000).toLocaleString("vi-VN")+".000"}},1.2);\n')
# abs 29.65..48.45 (18.8)
scenes["usp3"]=usp("usp3",18.8,"03","Nhớ từng khách","Hồ sơ đầy đủ: liệu trình, sinh nhật, công nợ, lịch sử mua",
  [(2.5,"Liệu trình còn <b>8/10 buổi</b>"),(6.0,"Biết hôm nay <b>sinh nhật</b> khách"),(9.5,"Công nợ hiển thị rõ ràng"),(13.5,"Lịch sử mua tra trong 1 giây")])
# abs 48.45..60.45 (12.0)
scenes["usp4"]=usp("usp4",12.0,"04","Chốt sổ 1 chạm","Báo cáo cuối ngày tự động, ở đâu cũng xem được",
  [(2.0,"Có sẵn mục <b>Báo cáo</b> · <b>Sổ quỹ</b>"),(5.4,"Tách <b>tiền mặt / chuyển khoản</b>"),(8.6,"Top gói dịch vụ bán chạy")])

# CTA abs 60.45..65.5 (5.05)
scenes["cta"]=(5.05,"""
.bg{position:absolute;inset:0;background:radial-gradient(120% 80% at 50% 40%,#23284a 0%,#0b0d18 70%);}
.chip{display:inline-block;background:#FF2E3F;color:#fff;font-weight:900;font-size:40px;padding:12px 28px;border-radius:999px;}
.t{font-weight:900;font-size:84px;line-height:1.05;margin-top:26px;}
.y{color:#FFE14D;}
.list{margin-top:40px;display:flex;flex-direction:column;gap:14px;align-items:center;}
.li{font-weight:800;font-size:40px;color:#e8e8ee;}
.btn{margin-top:54px;display:inline-block;background:#FFE14D;color:#111;font-weight:900;font-size:44px;padding:24px 40px;border-radius:999px;box-shadow:0 12px 0 #b39a12;}
""","""
<div id="cta-bg" class="bg clip" data-start="2.35" data-duration="2.7"></div>
<div id="cta-box" class="k clip" data-start="2.35" data-duration="2.7" style="top:330px"><div class="in">
  <div class="chip">CHỦ SPA ƠI!</div>
  <div class="t">Bỏ sổ tay,<br><span class="y">quản lý bằng app</span></div>
  <div class="list"><div class="li">✓ Lịch hẹn &nbsp;✓ Hóa đơn</div><div class="li">✓ Khách hàng &nbsp;✓ Báo cáo</div></div>
  <div class="btn" data-var-text="cta">Inbox ngay để được tư vấn</div>
</div></div>
""","""
const tl=gsap.timeline({paused:true});
tl.fromTo("#cta-bg",{opacity:0},{opacity:1,duration:.3},2.35);
tl.fromTo("#cta-box .chip",{opacity:0,scale:0},{opacity:1,scale:1,duration:.3,ease:"back.out(3)"},2.45);
tl.fromTo("#cta-box .t",{opacity:0,y:50},{opacity:1,y:0,duration:.35,ease:"power3.out"},2.55);
tl.fromTo("#cta-box .li",{opacity:0,y:20},{opacity:1,y:0,duration:.25,stagger:.12,ease:"power2.out"},2.85);
tl.fromTo("#cta-box .btn",{opacity:0,scale:.6},{opacity:1,scale:1,duration:.35,ease:"back.out(2.4)"},3.2);
tl.to("#cta-box .btn",{scale:1.06,duration:.4,yoyo:true,repeat:2,ease:"sine.inOut"},3.6);
window.__timelines["cta"]=tl;
""")

order=[("pain",2.95),("reveal",13.95),("usp1",16.55),("usp2",22.75),("usp3",29.65),("usp4",48.45),("cta",60.45)]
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

ROOTDUR=65.5
open(P+"/index.html","w").write(f"""<!doctype html>
<html lang="vi" data-composition-variables='[{{"id":"cta","type":"string","label":"Nút kêu gọi","default":"Inbox ngay để được tư vấn"}}]'>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/vendor/gsap.min.js"></script>
    <style>
      {FONT}
      * {{ margin:0; padding:0; box-sizing:border-box; }}
      html, body {{ margin:0; width:1080px; height:1920px; overflow:hidden; background:#000; }}
      #root {{ position:relative; width:1080px; height:1920px; overflow:hidden; font-family:"Be Vietnam Pro",sans-serif; }}
      #cam {{ position:absolute; left:0; top:0; width:1080px; height:1920px; }}
      #footage {{ position:absolute; left:0; top:0; width:1080px; height:1920px; object-fit:cover; }}
      #flash {{ position:absolute; inset:0; background:#fff; opacity:0; z-index:4; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{ROOTDUR}" data-width="1080" data-height="1920">
      <div id="cam" data-layout-allow-overflow>
        <video id="footage" class="clip" src="assets/cut.mp4" data-start="0" data-duration="63.49" data-track-index="0" playsinline data-has-audio="true" data-volume="1" style="z-index:1"></video>
      </div>
      <div id="flash" data-layout-ignore></div>{hosts}
    </div>
    <script>
      const tl = gsap.timeline({{ paused: true }});
      // Hook 0–2.95 untouched. Pain: slow push on the notebooks.
      tl.fromTo("#cam", {{ scale: 1, transformOrigin: "50% 50%" }}, {{ scale: 1.1, duration: 11, ease: "none" }}, 2.95);
      // Cut to the app: white flash + punch-in on the phone screen.
      tl.fromTo("#flash", {{ opacity: 0 }}, {{ opacity: .85, duration: .08 }}, 13.9);
      tl.to("#flash", {{ opacity: 0, duration: .3 }}, 13.98);
      tl.fromTo("#cam", {{ scale: 1.1, transformOrigin: "50% 58%" }}, {{ scale: 1.32, duration: .5, ease: "power3.out", immediateRender: false }}, 13.95);
      // Gentle breathing zooms per USP chapter, re-punched at each chapter start.
      [[16.55,6.2],[22.75,6.9],[29.65,18.8],[48.45,12.0]].forEach(([s,d],i)=>{{
        tl.fromTo("#cam", {{ scale: 1.26, transformOrigin: "50% 58%" }}, {{ scale: 1.36, duration: .35, ease: "power3.out", immediateRender: false }}, s);
        tl.to("#cam", {{ scale: 1.42, duration: d - .4, ease: "sine.inOut" }}, s + .35);
      }});
      tl.to("#cam", {{ scale: 1.15, duration: .6, ease: "power2.inOut" }}, 60.45);
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
""")
print("ok")
