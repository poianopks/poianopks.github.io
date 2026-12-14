import json,re
D={'s':.25,'e':.5,'de':.75,'q':1,'dq':1.5,'h':2,'dh':3,'w':4}
NM={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def midi(n):
    m=re.match(r'([A-G])([#b]?)(-?\d)',n); v=NM[m[1]]+(1 if m[2]=='#' else -1 if m[2]=='b' else 0); return 12*(int(m[3])+1)+v
def toks(s): return s.split()
P=lambda s:s  # plain
# 각 마디: [화음, 오른손 음표, 오른손 손가락, 왼손 음표, 왼손 손가락]
G=[
{"id":"tango","name":"탱고","en":"Tango","sig":"4/4","beatsPerBar":4,"bpm":112,"swing":False,
 "note":"왼손 하바네라 리듬 '쿵-따 쿵 쿵'(점8분+16분+8분+8분)을 반 마디마다. 오른손은 또박또박 끊어서. 끝은 '빰! 빰!'",
 "pickup":None,
 "bars":[
 ["Eb","Eb4:e G4:e Bb4:e Eb5:e G5:dq F5:e","1 2 3 1 3 2","Eb2:de Eb2:s Bb2:e Eb3:e Eb2:de Eb2:s Bb2:e Eb3:e","5 5 2 1 5 5 2 1"],
 ["Fm/Ab","F5:q Eb5:e Eb5:e D5:e C5:e C5:q","4 3 3 2 1 1","Ab2:de Ab2:s C3:e F3:e Ab2:de Ab2:s C3:e F3:e","5 5 3 1 5 5 3 1"],
 ["Bb7","Bb3:e D4:e F4:e Bb4:e D5:dq C5:e","1 2 3 1 3 2","Bb2:de Bb2:s F3:e Ab3:e Bb2:de Bb2:s F3:e Ab3:e","5 5 2 1 5 5 2 1"],
 ["Eb","C5:q Bb4:e Ab4:e G4:e G4:dq","4 3 2 1 1","Eb2:de Eb2:s Bb2:e Eb3:e Eb2:de Eb2:s Bb2:e Eb3:e","5 5 2 1 5 5 2 1"],
 ["Eb","Eb5:q r:e Eb4:e r:h","5 1","Eb2+Eb3:q r:e Eb2:e r:h","5+1 5"]]},
{"id":"waltz","name":"왈츠","en":"Waltz","sig":"3/4","beatsPerBar":3,"bpm":168,"swing":False,
 "note":"3박자 '쿵 짝 짝'. 원곡 한 마디를 왈츠 두 마디로 나눠요. 첫 박 '쿵'을 조금 무겁게.",
 "pickup":None,
 "bars":[
 ["Eb","Eb4:e G4:e Bb4:e Eb5:e G5:q","1 2 3 1 3","Eb2:q Bb2+Eb3+G3:q Bb2+Eb3+G3:q","5 3+2+1 3+2+1"],
 ["Eb","G5:h F5:q","3 2","Eb2:q Bb2+Eb3+G3:q Bb2+Eb3+G3:q","5 3+2+1 3+2+1"],
 ["Fm/Ab","F5:q Eb5:e Eb5:e D5:e C5:e","4 3 3 2 1","Ab2:q C3+F3+Ab3:q C3+F3+Ab3:q","5 3+2+1 3+2+1"],
 ["Fm/Ab","C5:dh","1","Ab2:q C3+F3+Ab3:q C3+F3+Ab3:q","5 3+2+1 3+2+1"],
 ["Bb7","Bb3:e D4:e F4:e Bb4:e D5:q","1 2 3 1 3","Bb2:q D3+F3+Ab3:q D3+F3+Ab3:q","5 3+2+1 3+2+1"],
 ["Bb7","D5:h C5:q","3 2","Bb2:q D3+F3+Ab3:q D3+F3+Ab3:q","5 3+2+1 3+2+1"],
 ["Eb","C5:q Bb4:e Ab4:e G4:q","4 3 2 1","Eb2:q Bb2+Eb3+G3:q Bb2+Eb3+G3:q","5 3+2+1 3+2+1"],
 ["Eb","Eb5:dh","5","Eb2:q Bb2+Eb3+G3:h","5 3+2+1"]]},
{"id":"trot","name":"트로트","en":"Trot","sig":"4/4","beatsPerBar":4,"bpm":126,"swing":False,
 "note":"'쿵짝 쿵짝' 2박 리듬. 오른손은 '따-안 따'(점8분+16분)로 흥겹게 꺾어서.",
 "pickup":None,
 "bars":[
 ["Eb","Eb4:de G4:s Bb4:de Eb5:s G5:dq F5:e","1 2 3 1 3 2","Eb2:q G3+Bb3:q Bb2:q G3+Bb3:q","5 2+1 5 2+1"],
 ["Fm/Ab","F5:dq Eb5:e Eb5:de D5:s C5:q","4 3 3 2 1","Ab2:q C3+F3:q Eb2:q C3+F3:q","5 2+1 5 2+1"],
 ["Bb7","Bb3:de D4:s F4:de Bb4:s D5:dq C5:e","1 2 3 1 3 2","Bb2:q D3+Ab3:q F2:q D3+Ab3:q","5 2+1 5 2+1"],
 ["Eb","C5:dq Bb4:e Ab4:de G4:s G4:q","4 3 2 1 1","Eb2:q G3+Bb3:q Bb2:q G3+Bb3:q","5 2+1 5 2+1"],
 ["Eb","Eb5:h r:h","5","Eb2:h Bb2+Eb3+G3:h","5 3+2+1"]]}]
def dur(tok): return D[tok.split(':')[1]]
for g in G:
    for i,b in enumerate(g["bars"]):
        for k,(seq,fs) in enumerate([(b[1],b[2]),(b[3],b[4])]):
            s=sum(dur(t) for t in seq.split()); assert abs(s-g["beatsPerBar"])<1e-9,(g["id"],i+1,k,s)
            nn=[t for t in seq.split() if not t.startswith('r:')]; assert len(nn)==len(fs.split()),(g["id"],i+1,k)
            for t,f in zip(nn,fs.split()): assert len(t.split(':')[0].split('+'))==len(f.split('+')),(g['id'],i+1,t,f)
notes=[];sections=[];T=1.0
for g in G:
    spb=60/g["bpm"]; t0=T
    for b in g["bars"]:
        for seq,fs,hand in [(b[1],b[2],'R'),(b[3],b[4],'L')]:
            fl=iter(fs.split()); bb=0
            for tok in seq.split():
                p,d=tok.split(':'); L=D[d]
                if p!='r':
                    f=next(fl).split('+')
                    for j,n in enumerate(p.split('+')):
                        notes.append({"t":round(T+bb*spb,4),"d":round(L*spb*.95,4),"m":midi(n),"n":n,"h":hand,"f":int(f[j]),"g":g["id"]})
                bb+=L
        T+=g["beatsPerBar"]*spb
    sections.append({"id":g["id"],"name":g["name"],"t0":round(t0,3),"t1":round(T,3)}); T+=1.2
import os
R='/home/user/poianopks.github.io/claude'
os.makedirs(R+'/media/prayer-genre',exist_ok=True)
json.dump({"title":"소녀의 기도 · 3장르","composer":"T. Bądarzewska (1856, public domain)","key":"Eb major (♭3)","end":round(T+1,3),"sections":sections,"notes":notes},open(R+'/media/prayer-genre/prayer-genre-notes.json','w'),ensure_ascii=False)
js="/* 소녀의 기도 · 3장르 (탱고 → 왈츠 → 트로트) 협연 데이터. 원곡: 바다르제프스카 1856 (저작권 없음), 주제 앞 4마디를 쉽게 (내림마장조 ♭3)\n 마디 = [화음, 오른손 음표, 오른손 손가락, 왼손 음표, 왼손 손가락]\n 음표 \"음이름:길이\"  s=1/4박 e=1/2 de=3/4 q=1 dq=1.5 h=2 dh=3 w=4 (4분음표=1박), 쉼표 r, 동시에 누르기 A+B, 손가락 1=엄지~5=새끼 */\nwindow.PRAYER_GENRE="+json.dumps(G,ensure_ascii=False)+";\n"
open(R+'/js/prayer-genre-data.js','w').write(js)
print(sections,len(notes),round(T,2))
