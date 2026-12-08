import re,subprocess,json,sys
src="assets/source.mp4"
out=subprocess.run(["ffmpeg","-i",src,"-af","silencedetect=n=-35dB:d=0.5","-f","null","-"],capture_output=True,text=True).stderr
s=[float(x) for x in re.findall(r"silence_start: ([\d.]+)",out)]
e=[float(x) for x in re.findall(r"silence_end: ([\d.]+)",out)]
dur=84.30
# merge adjacent silences (gaps < 0.08s)
sil=[]
for a,b in zip(s,e):
    if sil and a-sil[-1][1]<0.08: sil[-1][1]=b
    else: sil.append([a,b])
PAD=0.14
keep=[];cur=0.0
for a,b in sil:
    if b-a < 0.45: continue
    ca,cb=a+PAD,b-PAD
    if ca>cur: keep.append([round(cur,3),round(ca,3)])
    cur=cb
keep.append([round(cur,3),dur])
keep=[k for k in keep if k[1]-k[0]>0.1]
t=0;rows=[]
for a,b in keep:
    rows.append({"in":a,"out":b,"at":round(t,3)}); t+=b-a
print(json.dumps(rows,indent=0)); print("total",round(t,2),file=sys.stderr)
json.dump(rows,open("tools/keep.json","w"))
