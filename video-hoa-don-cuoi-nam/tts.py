import certifi,asyncio,json,os,subprocess
certifi.where=lambda:"/root/.ccr/ca-bundle.crt"
import edge_tts
M,F="vi-VN-NamMinhNeural","vi-VN-HoaiMyNeural"
# id, speaker, voice, pitch Hz, rate %, wanted start, text, spoken override
L=[
("a1","Khách 1",M,8,8,2.6,"Để anh suy nghĩ thêm nhé!"),
("a2","Khách 2",F,0,8,4.6,"Để chị suy nghĩ thêm nhé!"),
("a3","Khách 3",M,-28,-8,6.6,"Để bác suy nghĩ thêm nhé!"),
("a4","N",M,0,4,10.6,"Năm nay, bạn đã nghe câu này bao nhiêu lần, trước khi thôi không đếm nữa?"),
("b1","N",M,0,4,17.0,"Cả năm, mình giúp các chủ shop in hóa đơn."),
("b2","N",M,0,4,20.4,"Tối nay, mình in một tờ cho chính mình."),
("b3","N",M,0,4,23.6,"Từng món một, xem năm qua đã tốn những gì."),
("c1","ALL",M,0,0,38.6,"Có mặt!"),
("h1","DSHN1",M,10,12,47.0,"Anh chờ em năm phút!"),
("h2","DSHN2",F,10,12,49.2,"Chị chờ em năm phút!"),
("h3","DSHN3",M,28,12,51.4,"Em tới đầu ngõ rồi ạ!"),
("h4","N",M,0,4,56.5,"Tới đầu ngõ, theo giờ Hà Nội, là còn bốn mươi phút nữa."),
("h5","Chủ quán",F,-20,0,76.2,"Ơ, ba đứa cùng một công ty à?"),
("h6","ALL3",M,0,0,79.0,"Dạ, cùng một nhà ạ!"),
("h7","N",M,0,4,81.4,"Đua nhau cả năm. Nhưng khách gọi, thì ba team là một."),
("p1","Phú Thọ",M,6,0,92.4,"Quán của khách ở đâu ấy nhỉ?"),
("p2","Vĩnh Phúc",M,30,4,95.0,"Qua con dốc này thôi!"),
("p3","Phú Thọ",M,6,0,97.4,"Dốc trước ông cũng bảo thế!"),
("p4","N",M,0,0,102.5,"Dốc thì vẫn dốc. Chỉ là có thêm người đẩy."),
("t1","Khách",M,-30,-8,116.6,"Chuyện phần mềm từ từ. Uống chén nước đã!"),
("t2","Sale",F,12,0,120.4,"Dạ… em mời bác!"),
("t3","Khách",M,-30,-8,129.4,"Thôi, bác ký. Để cháu còn về ngủ."),
("t4","Sale",F,12,0,132.9,"Dạ, đêm nay cháu không ngủ được nữa đâu ạ!"),
("q1","Khách",M,-10,0,141.6,"Thôi, để hôm khác nhé!"),
("q2","Sale",F,14,-42,144.6,"Người ơi, người ở, đừng về!"),
("q3","ALL",F,0,0,150.2,"Để em tư vấn, xong rồi hãy về!"),
("q4","Khách",M,-10,0,154.2,"Hát thế này thì ai nỡ về!"),
("n1","N",M,0,4,166.6,"Bạn ấy vào đây chỉ để ăn sáng."),
("n2","Cô chủ",F,-22,-4,170.2,"Ba bát tái, hai quẩy, là bao nhiêu ấy nhỉ?"),
("n3","Sale",M,18,4,175.4,"Cô ơi, cho con mượn năm phút!"),
("n4","Cô chủ",F,-22,0,181.6,"Phở nguội rồi. Cô làm bát khác cho!"),
("d1","Khách",M,-16,4,192.6,"Anh chưa cần đâu!"),
("d2","Khách",M,-16,4,196.6,"Vẫn chưa cần!"),
("d3","Khách",M,-16,0,200.6,"Lại là em à?"),
("d4","Khách",M,-16,-4,205.2,"Vào đi. Nhà vừa hết nem."),
("d5","N",M,0,0,208.0,"Ba lần bị từ chối. Chưa lần nào bỏ về hẳn."),
("g1","Sale",M,4,0,217.2,"Anh ơi, anh đang ở mô rứa?"),
("g2","Sale",M,4,0,221.4,"Răng mà nghĩ lâu rứa?"),
("g3","Khách",M,22,0,225.8,"Anh không hiểu em nói gì cả."),
("g4","Khách",M,22,0,229.6,"Nhưng nghe thật quá. Anh ký!"),
("l1","N",M,-4,-8,242.4,"Có những món, không hóa đơn nào ghi được."),
("l2","N",M,-4,-8,247.0,"Là áo mưa mặc vội."),
("l3","N",M,-4,-8,250.4,"Là hộp cơm nguội trên yên xe."),
("l4","N",M,-4,-8,254.2,"Là lần bị từ chối, vẫn cười, rồi ra đầu ngõ mới thở dài."),
("l5","Mẹ",F,-26,-10,261.6,"Hôm nay lại về muộn à con?"),
("l6","Sale",M,8,-8,265.0,"Dạ, con về bây giờ đây."),
("l7","N",M,-4,-8,269.4,"Và là một người đồng đội, chẳng nói gì nhiều, chỉ bảo: mai đi tiếp nhé."),
("s1","N",M,0,4,286.4,"Bạn hỏi năm nay đã nghe câu đó bao nhiêu lần?"),
("s2","N",M,0,4,303.0,"Nhiều quá, máy in hết giấy."),
("s3","N",M,0,0,306.2,"Nhưng lần nào, mình cũng quay lại."),
("k1","N",M,0,0,316.4,"Bảy vùng. Mười team. Tổng cộng: một đội."),
("k2","N",M,0,0,325.0,"Tên team bạn ở trên đó. Tìm đi, rồi nâng ly với người bên cạnh."),
("k3","ALL",M,0,2,337.2,"Bảy vùng, một nhà! DSMB, chốt!","Bảy vùng, một nhà! Đê ét em bê, chốt!"),
]
jobs=[]
for l in L:
    say=l[7] if len(l)>7 else l[6]
    vs=[(l[2],l[3],l[4])]
    if l[1] in("ALL","ALL3"): vs=[(M,-18,l[4]),(M,8,l[4]),(F,0,l[4])]+([(M,28,l[4]),(F,22,l[4]),(F,-22,l[4])] if l[1]=="ALL" else [])
    for i,(v,p,r) in enumerate(vs): jobs.append((f"vo/{l[0]}_{i}.mp3",v,p,r,say))
sem=asyncio.Semaphore(5)
async def go(f,v,p,r,say):
    if os.path.exists(f) and os.path.getsize(f)>2000: return
    async with sem:
        for k in range(8):
            try:
                await asyncio.wait_for(edge_tts.Communicate(say,v,pitch=f"{p:+d}Hz",rate=f"{r:+d}%").save(f),15); return
            except Exception as ex: await asyncio.sleep(.6+k*.5); err=ex
        print("FAIL",f,type(err).__name__)
async def main(): await asyncio.gather(*(go(*j) for j in jobs))
asyncio.run(main())
def dec(j):
    w=j[0].replace(".mp3",".wav")
    subprocess.run(["ffmpeg","-v","error","-y","-i",j[0],"-af","silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse","-ar","44100","-ac","1",w],check=True)
    return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",w]))
from concurrent.futures import ThreadPoolExecutor
D=dict(zip([j[0] for j in jobs],ThreadPoolExecutor(4).map(dec,jobs)))
out={};prev=0
for l in L:
    d=max(v for k,v in D.items() if k.startswith(f"vo/{l[0]}_"))
    s=max(l[5],prev+.25); 
    if s>l[5]: print("pushed",l[0],l[5],"->",round(s,2))
    out[l[0]]=dict(who=l[1],s=round(s,3),e=round(s+d,3),x=l[6],n=sum(k.startswith(f"vo/{l[0]}_") for k in D)); prev=s+d
json.dump(out,open("tl.json","w"),ensure_ascii=False)
print(len(jobs),"files"); print(" ".join(f"{k}:{v['s']:.1f}-{v['e']:.1f}" for k,v in out.items()))
