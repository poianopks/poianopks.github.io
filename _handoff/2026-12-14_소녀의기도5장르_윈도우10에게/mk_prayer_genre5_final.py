import json,re,os
D={'s':.25,'e':.5,'de':.75,'q':1,'dq':1.5,'h':2,'dh':3,'w':4}
NM={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def midi(n):
    m=re.match(r'([A-G])([#b]?)(-?\d)',n);return 12*(int(m[3])+1)+NM[m[1]]+(1 if m[2]=='#' else -1 if m[2]=='b' else 0)
# 8마디 주제 (내림마장조). [화음, 오른손, 손가락]
MEL=[("Eb","Eb4:e G4:e Bb4:e Eb5:e G5:dq F5:e","1 2 3 1 3 2"),
("Fm/Ab","F5:q Eb5:e Eb5:e D5:e C5:e C5:q","4 3 3 2 1 1"),
("Bb7","Bb3:e D4:e F4:e Bb4:e D5:dq C5:e","1 2 3 1 3 2"),
("Eb","C5:q Bb4:e Ab4:e G4:e G4:dq","4 3 2 1 1"),
("Ab","C5:e Eb5:e Ab5:dq G5:e F5:e Eb5:e","1 2 5 4 3 2"),
("Eb/Bb","Eb5:q D5:e Eb5:e G5:e F5:e Eb5:q","2 1 2 4 3 2"),
("Bb7","F5:q Ab5:e G5:e F5:e Eb5:e D5:q","3 5 4 3 2 1"),
("Eb","Eb5:h r:h","1")]
CT={"Eb":("Eb2","Bb2","Eb3","G3"),"Fm/Ab":("Ab2","C3","F3","Ab3"),"Bb7":("Bb2","D3","F3","Ab3"),
"Ab":("Ab2","C3","Eb3","Ab3"),"Eb/Bb":("Bb2","Eb3","G3","Bb3")}
def lh(style,ch):
    r,a,b,c=CT[ch]
    if style=="tango": return f"{r}:de {r}:s {a}:e {b}:e {r}:de {r}:s {a}:e {b}:e","5 5 2 1 5 5 2 1"
    if style=="trot":  return f"{r}:q {b}+{c}:e {b}+{c}:e {b}+{c}:q {b}+{c}:q","5 2+1 2+1 2+1 2+1"
    if style=="jazz":  return f"{r}:q {a}:q {b}:q {a}:q","5 2 1 2"
    if style=="ballad":return f"{r}:e {a}:e {b}:e {c}:e {b}:e {a}:e {b}:e {c}:e","5 3 2 1 2 3 2 1"
    if style=="waltz": return f"{r}:q {a}+{b}+{c}:q {a}+{b}+{c}:q","5 3+2+1 3+2+1"
def trotify(seq):
    t=seq.split();o=[];i=0;pos=0
    while i<len(t):
        if i+1<len(t) and t[i].endswith(':e') and t[i+1].endswith(':e') and abs(pos-round(pos))<1e-9:
            o+= [t[i][:-2]+':de',t[i+1][:-2]+':s'];pos+=1;i+=2
        else: o.append(t[i]);pos+=D[t[i].split(':')[1]];i+=1
    return " ".join(o)
def g44(id,name,en,bpm,style,swing,note,mel=lambda s:s,end=None):
    bars=[]
    for k,(ch,s,f) in enumerate(MEL):
        L,LF=lh(style,ch)
        if k==7: L,LF=("Eb2+Eb3:h r:h","5+1")
        bars.append([ch,mel(s),f,L,LF])
    if end: bars[7]=end
    return {"id":id,"name":name,"en":en,"sig":"4/4","beatsPerBar":4,"bpm":bpm,"swing":swing,"note":note,"bars":bars}
W=[["Eb","Eb4:e G4:e Bb4:e Eb5:e G5:q","1 2 3 1 3"],["Eb","G5:h F5:q","3 2"],
["Fm/Ab","F5:q Eb5:e Eb5:e D5:e C5:e","4 3 3 2 1"],["Fm/Ab","C5:dh","1"],
["Bb7","Bb3:e D4:e F4:e Bb4:e D5:q","1 2 3 1 3"],["Bb7","D5:h C5:q","3 2"],
["Eb","C5:q Bb4:e Ab4:e G4:q","4 3 2 1"],["Eb","G4:dh","1"],
["Ab","C5:e Eb5:e Ab5:h","1 2 5"],["Ab","G5:q F5:q Eb5:q","4 3 2"],
["Eb/Bb","Eb5:q D5:e Eb5:e G5:q","2 1 2 4"],["Eb/Bb","F5:q Eb5:h","3 2"],
["Bb7","F5:q Ab5:e G5:e F5:q","3 5 4 3"],["Bb7","Eb5:q D5:h","2 1"],["Eb","Eb5:dh","1"]]
waltz={"id":"waltz","name":"왈츠","en":"Waltz","sig":"3/4","beatsPerBar":3,"bpm":168,"swing":False,
 "note":"3박자 '쿵 짝 짝'. 원곡 한 마디를 왈츠 두 마디로 늘려요. 첫 박 '쿵'을 조금 무겁게.",
 "bars":[[c,m,f]+list(lh("waltz",c)) for c,m,f in W]}
waltz["bars"][-1][3:]=["Eb2+Eb3:dh","5+1"]
_w=open('/tmp/claude-0/s/634668176986/scratchpad/prayer5/w10.js').read()
G=json.loads(_w[_w.index('=[')+1:].rstrip().rstrip(';'))
CT.update({"Ab":("Ab2","C3","Eb3","Ab3")})
for g in G:
    if g["id"]=="trot":
        g["bpm"]=138
        g["note"]="왼손 '쿵 짜작 짝 짝'! 첫 박 '쿵'은 낮은 베이스로 묵직하게, '짜작 짝 짝'은 화음을 짧게 톡톡. 오른손은 '따-안 따' 꺾기로 구성지게. 끝은 '빰, 빠바 빰!'"
        for k,b in enumerate(g["bars"]):
            if k<7: b[3],b[4]=lh("trot",b[0])
            else: b[3],b[4]="Eb2:q Bb2+Eb3+G3:e Bb2+Eb3+G3:e Eb2+Eb3:h","5 3+2+1 3+2+1 5+1"
for g in G:
    for i,b in enumerate(g["bars"]):
        for seq,fs in [(b[1],b[2]),(b[3],b[4])]:
            s=sum(D[t.split(':')[1]] for t in seq.split());assert abs(s-g["beatsPerBar"])<1e-9,(g["id"],i+1,seq,s)
            nn=[t for t in seq.split() if not t.startswith('r:')];assert len(nn)==len(fs.split()),(g["id"],i+1,seq,fs)
            for t,f in zip(nn,fs.split()):assert len(t.split(':')[0].split('+'))==len(f.split('+')),(g['id'],i+1,t,f)
notes=[];sections=[];T=2.0;bar_no=0;barsT=[]
for g in G:
    spb=60/g["bpm"];t0=T
    for bi,b in enumerate(g["bars"]):
        bar_no+=1;barsT.append({"bar":bar_no,"g":g["id"],"t":round(T,4),"chord":b[0]})
        for seq,fs,hand in [(b[1],b[2],'R'),(b[3],b[4],'L')]:
            fl=iter(fs.split());bb=0
            for tok in seq.split():
                p,d=tok.split(':');L=D[d]
                on=bb
                if g["swing"] and d=='e': on=bb+(1/6 if abs(bb-int(bb)-.5)<1e-9 else 0)
                if p!='r':
                    f=next(fl).split('+')
                    leg={'tango':.6,'ballad':1.0}.get(g["id"],.92)
                    if g['id']=='trot' and hand=='L' and bb>0: leg=.3
                    for j,n in enumerate(p.split('+')):
                        notes.append({"t":round(T+on*spb,4),"d":round(L*spb*leg,4),"m":midi(n),"n":n,"h":hand,"f":int(f[j]),"g":g["id"],"bar":bar_no,"beat":bb,"len":d})
                bb+=L
        T+=g["beatsPerBar"]*spb
    sections.append({"id":g["id"],"name":g["name"],"en":g["en"],"bpm":g["bpm"],"sig":g["sig"],"t0":round(t0,3),"t1":round(T,3)});T+=2.0
R='/home/user/poianopks.github.io/claude'
os.makedirs(R+'/media/prayer-genre5',exist_ok=True)
json.dump({"title":"소녀의 기도 · 5장르 (최종판: 클라우드 + 윈도우10)","composer":"T. Badarzewska (1856, public domain)","key":"Eb major","end":round(T+1,3),
 "range":[min(n['m'] for n in notes),max(n['m'] for n in notes)],"sections":sections,"bars":barsT,"notes":notes},
 open(R+'/media/prayer-genre5/prayer-genre5-notes.json','w'),ensure_ascii=False)
js=("/* 소녀의 기도 · 5장르 (탱고 → 왈츠 → 트로트 → 재즈 스윙 → 발라드) 최종판 (클라우드 클로드 + 윈도우10 클로드 강점 합침). 원곡 바다르제프스카 1856 (저작권 없음), 주제 8마디를 쉽게 (내림마장조 ♭3)\n"
 " 마디 = [화음, 오른손 음표, 오른손 손가락, 왼손 음표, 왼손 손가락]\n 음표 \"음이름:길이\" s=1/4박 e=1/2 de=3/4 q=1 dq=1.5 h=2 dh=3 (4분음표=1박), 쉼표 r, 동시에 누르기 A+B, 손가락 1=엄지~5=새끼 */\n"
 "window.PRAYER_GENRE5="+json.dumps(G,ensure_ascii=False)+";\n")
open(R+'/js/prayer-genre5-data.js','w').write(js)
print([(s['name'],s['t0'],s['t1']) for s in sections],len(notes),round(T,1),min(n['m'] for n in notes),max(n['m'] for n in notes))
