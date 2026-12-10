import json,re
D={'s':.25,'e':.5,'de':.75,'q':1,'dq':1.5,'h':2,'dh':3,'w':4}
NM={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def midi(n):
    m=re.match(r'([A-G])([#b]?)(-?\d)',n); v=NM[m[1]]+(1 if m[2]=='#' else -1 if m[2]=='b' else 0); return 12*(int(m[3])+1)+v
def toks(s): return s.split()
P=lambda s:s  # plain
# 각 마디: [화음, 오른손 음표, 오른손 손가락, 왼손 음표, 왼손 손가락]
G=[
{"id":"classical","name":"클래식 (원래 모습)","en":"Classical (original)","sig":"3/8","beatsPerBar":1.5,"bpm":104,"swing":False,
 "note":"bpm 은 4분음표 기준 (점4분음표 약 69). 원곡 첫 8마디(A 부분) 그대로. 왼손은 베토벤 원래 분산화음.",
 "pickup":{"rh":"E5:s D#5:s","rhF":"5 4"},
 "bars":[
 ["Am","E5:s D#5:s E5:s B4:s D5:s C5:s","5 4 5 2 4 3","r:dq",""],
 ["Am","A4:e r:s C4:s E4:s A4:s","1 1 2 3","A2:s E3:s A3:s r:s r:e","5 2 1"],
 ["E","B4:e r:s E4:s G#4:s B4:s","4 1 3 4","E2:s E3:s G#3:s r:s r:e","5 2 1"],
 ["Am","C5:e r:s E4:s E5:s D#5:s","5 1 5 4","A2:s E3:s A3:s r:s r:e","5 2 1"],
 ["Am","E5:s D#5:s E5:s B4:s D5:s C5:s","5 4 5 2 4 3","r:dq",""],
 ["Am","A4:e r:s C4:s E4:s A4:s","1 1 2 3","A2:s E3:s A3:s r:s r:e","5 2 1"],
 ["E","B4:e r:s E4:s C5:s B4:s","4 1 4 3","E2:s E3:s G#3:s r:s r:e","5 2 1"],
 ["Am","A4:dq","2","A2:s E3:s A3:s r:s r:e","5 2 1"]]},
{"id":"jazz","name":"재즈 (재즈 왈츠, 스윙)","en":"Jazz waltz (swing)","sig":"3/4","beatsPerBar":3,"bpm":150,"swing":True,
 "note":"16분음표를 8분음표로 늘리고 스윙(따-안 따). 화음은 7화음 Am7, E7. 왼손: 근음 쿵 + 2·3박 셸 화음(3음+7음).",
 "pickup":{"rh":"E5:e D#5:e","rhF":"5 4"},
 "bars":[
 ["Am7","E5:e D#5:e E5:e B4:e D5:e C5:e","5 4 5 2 4 3","A2:q G3+C4:q G3+C4:q","5 2+1 2+1"],
 ["Am7","A4:q r:e C4:e E4:e A4:e","1 1 2 3","A2:q G3+C4:q G3+C4:q","5 2+1 2+1"],
 ["E7","B4:q r:e E4:e G#4:e B4:e","4 1 3 4","E2:q D3+G#3:q D3+G#3:q","5 2+1 2+1"],
 ["Am7","C5:q r:e E4:e E5:e D#5:e","5 1 5 4","A2:q G3+C4:q G3+C4:q","5 2+1 2+1"],
 ["Am7","E5:e D#5:e E5:e B4:e D5:e C5:e","5 4 5 2 4 3","A2:q G3+C4:q G3+C4:q","5 2+1 2+1"],
 ["Am7","A4:q r:e C4:e E4:e A4:e","1 1 2 3","A2:q G3+C4:q G3+C4:q","5 2+1 2+1"],
 ["E7","B4:q r:e E4:e C5:e B4:e","4 1 4 3","E2:q D3+G#3:q D3+G#3:q","5 2+1 2+1"],
 ["Am7","A4:dh","2","A2:q G3+C4+E4:h","5 3+2+1"]]},
{"id":"bossa","name":"보사노바","en":"Bossa nova","sig":"4/4","beatsPerBar":4,"bpm":120,"swing":False,
 "note":"고른 8분음표(스윙 아님). 두 마디 원곡을 한 마디 4/4에 담음. 왼손: 보사노바 베이스 '쿵-(쉬고)-둥 쿵' + 화음 당김.",
 "pickup":{"rh":"E5:e D#5:e","rhF":"5 4"},
 "bars":[
 ["Am7","E5:e D#5:e E5:e B4:e D5:e C5:e A4:q","5 4 5 2 4 3 1","A2:dq G3+C4:e E2:q G3+C4:q","5 2+1 5 2+1"],
 ["E7","r:e C4:e E4:e A4:e B4:h","1 2 3 4","E2:dq D3+G#3:e B2:q D3+G#3:q","5 2+1 5 2+1"],
 ["E7","r:e E4:e G#4:e B4:e C5:e E4:e E5:e D#5:e","1 3 4 5 1 5 4","E2:dq D3+G#3:e B2:q D3+G#3:q","5 2+1 5 2+1"],
 ["Am7","E5:e D#5:e E5:e B4:e D5:e C5:e A4:q","5 4 5 2 4 3 1","A2:dq G3+C4:e E2:q G3+C4:q","5 2+1 5 2+1"],
 ["E7","r:e C4:e E4:e A4:e B4:h","1 2 3 4","E2:dq D3+G#3:e B2:q D3+G#3:q","5 2+1 5 2+1"],
 ["Am9","r:e E4:e C5:e B4:e A4:h","1 4 3 2","A2:dq G3+B3+C4:e E2:q G3+B3+C4:q","5 3+2+1 5 3+2+1"],
 ["Am9","r:w","","A2:h G3+B3+C4+E4:h","5 4+3+2+1"]]}]
def dur(tok): return D[tok.split(':')[1]]
def check():
    for g in G:
        bp=g["beatsPerBar"]
        for i,b in enumerate(g["bars"]):
            for k,(seq,fs) in enumerate([(b[1],b[2]),(b[3],b[4])]):
                s=sum(dur(t) for t in toks(seq)); assert abs(s-bp)<1e-9,(g["id"],i+1,'RH' if k==0 else 'LH',s)
                nn=[t for t in toks(seq) if not t.startswith('r:')]; assert len(nn)==len(fs.split()),(g["id"],i+1,k,nn,fs)
                for t,f in zip(nn,fs.split()): assert len(t.split(':')[0].split('+'))==len(f.split('+')),(g['id'],i+1,t,f)
check()
# 시간표 (초) 만들기: 장르 사이 1마디 쉼
notes=[];sections=[];T=1.0
for g in G:
    spb=60/g["bpm"]; t0=T
    def put(seq,fs,t,hand,swing):
        fl=iter(fs.split()) if fs else iter([]); b=0
        for tok in toks(seq):
            p,d=tok.split(':'); L=D[d]
            if p!='r':
                f=next(fl).split('+')
                for j,n in enumerate(p.split('+')):
                    bb=b
                    if swing and abs((bb%1)-.5)<1e-9 and d=='e': bb+= 1/6
                    ln=L*spb*.95
                    notes.append({"t":round(t+bb*spb,4),"d":round(ln,4),"m":midi(n),"n":n,"h":hand,"f":int(f[j]),"g":g["id"]})
            b+=L
    pk=g["pickup"]; pkb=sum(dur(x) for x in toks(pk["rh"]))
    put(pk["rh"],pk["rhF"],T,'R',g["swing"]); T+=pkb*spb
    for i,b in enumerate(g["bars"]):
        put(b[1],b[2],T,'R',g["swing"]); put(b[3],b[4],T,'L',g["swing"]); T+=g["beatsPerBar"]*spb
    sections.append({"id":g["id"],"name":g["name"],"t0":round(t0,3),"t1":round(T,3)}); T+=1.2
json.dump({"title":"엘리제를 위하여 · 3장르","composer":"L. v. Beethoven (1810, public domain)","end":round(T+1,3),"sections":sections,"notes":notes},open('/home/user/poianopks.github.io/claude/media/elise/elise-genre-notes.json','w'),ensure_ascii=False)
js="/* 엘리제를 위하여 · 3장르 (클래식 → 재즈 → 보사노바) 협연 데이터\n 마디 = [화음, 오른손 음표, 오른손 손가락, 왼손 음표, 왼손 손가락]\n 음표 \"음이름:길이\"  s=1/4박 e=1/2 de=3/4 q=1 dq=1.5 h=2 dh=3 w=4 (4분음표=1박), 쉼표 r, 동시에 누르기 A+B\n 손가락 1=엄지 ~ 5=새끼, 동시음은 2+1 처럼. 클라우드 클로드(Cloud_Claude_Music) 편곡, 원곡 베토벤 1810 (저작권 없음) */\nwindow.ELISE="+json.dumps(G,ensure_ascii=False,indent=0)+";\n"
open('/home/user/poianopks.github.io/claude/js/elise-genre-data.js','w').write(js)
print(sections, len(notes), T)
