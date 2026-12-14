import json,glob,os,subprocess,numpy as np
J=json.load(open('/home/user/poianopks.github.io/claude/media/prayer-genre5/prayer-genre5-notes.json'))
js=open('/home/user/poianopks.github.io/claude/js/prayer-genre5-data.js').read()
G=json.loads(js[js.index('=[')+1:].rstrip().rstrip(';'))
LEAD=2.5
bars=[];k=0
for g in G:
    for b in g['bars']:
        bt=J['bars'][k];bars.append({'t':round(bt['t']+LEAD,3),'rh':b[1].split(),'lh':b[3].split(),'chord':b[0],'sig':g['beatsPerBar'],'g':g['id']});k+=1
notes=[]
for n in J['notes']:
    notes.append({'t':round(n['t']+LEAD,3),'d':n['d'],'m':n['m'],'h':n['h'],'f':n['f'],'bar':n['bar']-1,'pos':n['beat'],'g':n['g']})
secs=[dict(s,t0=round(s['t0']+LEAD,3),t1=round(s['t1']+LEAD,3)) for s in J['sections']]
last=max(n['t']+n['d'] for n in notes)
D={'bars':bars,'notes':notes,'sections':secs,'intro':3.6,'end':round(last+5.5,2)}
OUT='/home/user/poianopks.github.io/claude/media/prayer-genre5'
json.dump(D,open(OUT+'/prayer-genre5-video.json','w'),ensure_ascii=False)
print('end',D['end'],'bars',len(bars))
# ---- sound: Salamander Grand Piano (Yamaha C5) ----
SR=44100;NAMES={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11};smp={}
for f in glob.glob('/tmp/claude-0/s/634668176986/scratchpad/sal/*.mp3'):
    nm=os.path.basename(f)[:-4];m=12*(int(nm[-1])+1)+NAMES[nm[0]]+(1 if 's' in nm[1:-1] else 0)
    raw=subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout
    smp[m]=np.frombuffer(raw,dtype=np.float32).reshape(-1,2)
keys=sorted(smp);rng=np.random.default_rng(7)
total=D['end']+1;buf=np.zeros((int((total+4)*SR),2),np.float32)
barEnd={}
for i,b in enumerate(bars): barEnd[i]=bars[i+1]['t'] if i+1<len(bars) else b['t']+3
for n in notes:
    m=n['m'];s0=min(keys,key=lambda q:abs(q-m));x=smp[s0];rate=2**((m-s0)/12)
    d=n['d']
    if n['g']=='ballad' and n['h']=='L': d=max(d,barEnd[n['bar']]-n['t']-.03)   # 페달
    if n['g']=='trot' and n['h']=='L' and n['pos']!=0: d=min(d,.16)
    L=int((d+1.4)*SR);idx=np.arange(L)*rate;idx=idx[idx<len(x)-1]
    i0=idx.astype(int);fr=(idx-i0)[:,None];y=x[i0]*(1-fr)+x[i0+1]*fr
    env=np.ones(len(y),np.float32);r=int(d*SR)
    if r<len(y): env[r:]=np.exp(-np.arange(len(y)-r)/((.35 if n['g']=='ballad' else .16)*SR))
    v=.62 if n['h']=='R' else .27
    if n['pos']==0: v*=1.12 if n['g']!='waltz' else (1.25 if n['h']=='L' else 1.1)
    if n['g']=='tango' and n['h']=='L' and n['pos'] in (0,2): v*=1.2
    if n['g']=='jazz' and n['h']=='R' and abs(n['pos']%1)>.1: v*=.82
    if n['g']=='ballad': v*=.85
    if n['g']=='trot' and n['h']=='L':
        if n['pos']==0: v*=1.5
        else: v*=1.25; d=min(d,.16)
    if n['g']=='trot' and n['h']=='R': v*=1.08
    v*=1+rng.uniform(-.05,.05);t=n['t']+rng.uniform(-.006,.006)
    st=int(t*SR);e=min(len(buf),st+len(y));buf[st:e]+=(y*env[:,None]*v)[:e-st]
irL=int(2.2*SR);xx=np.arange(irL)/SR
ir=np.stack([rng.standard_normal(irL)*np.exp(-xx/.6),rng.standard_normal(irL)*np.exp(-xx/.65)],1).astype(np.float32)
ir[:int(.015*SR)]=0;ir/=np.sqrt((ir**2).sum(0))
nf=1<<int(np.ceil(np.log2(len(buf)+irL)))
wet=np.stack([np.fft.irfft(np.fft.rfft(buf[:,c],nf)*np.fft.rfft(ir[:,c],nf),nf)[:len(buf)] for c in range(2)],1)
mix=(buf*.78+wet*.28)[:int(total*SR)];mix/=np.abs(mix).max()*1.12
fade=int(1.5*SR);mix[-fade:]*=np.linspace(1,0,fade)[:,None]
(mix*32767).astype(np.int16).tofile('a.raw')
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar',str(SR),'-ac','2','-i','a.raw','-af','loudnorm=I=-16:TP=-1.5','-ar','44100','prayer5.wav'],check=True)
subprocess.run(['ffmpeg','-loglevel','error','-y','-i','prayer5.wav','-b:a','160k',OUT+'/prayer-genre5.mp3'],check=True);os.remove('a.raw');print('audio ok')
