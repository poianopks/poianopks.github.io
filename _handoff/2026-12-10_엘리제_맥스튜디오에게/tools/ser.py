"""슈베르트 세레나데 (Ständchen D.957 No.4) 쉬운 편곡: 원곡 멜로디(1895 브라이트코프 전집판, 퍼블릭 도메인) + 쉬운 왼손
출력: ser-long.json / ser-short.json (마디·음·손가락) + wav"""
import json, subprocess, glob, os, sys, numpy as np
OUT = sys.argv[1]
BPM = 66
BEAT = 60 / BPM
DUR = {'dh': 3, 'h': 2, 'dq': 1.5, 'q': 1, 'de': .75, 'e': .5, 's': .25, 't': 1 / 3}
NAMES = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def midi(n):
    l = n[0]; acc = n[1:-1]; o = int(n[-1])
    return 12 * (o + 1) + NAMES[l] + {'': 0, '#': 1, 'b': -1}[acc]
V = """A4:t Bb4:t A4:t D5:dq A4:e
G4:t A4:t G4:t D5:q G4:e r:e
A4:dq G4:e G4:t F4:t E4:t
F4:h r:q
A5:dq G5:e G5:t F5:t E5:t
F5:dh
A4:t Bb4:t A4:t F5:dq A4:e
G4:t A4:t G4:t E5:dq D5:e
C5:dq Bb4:e Bb4:t A4:t G4:t
A4:h r:q
C5:dq Bb4:e Bb4:t A4:t G4:t
A4:dh
A4:de C#5:s F5:dq E5:e
D5:de A4:s F4:dq D4:e
Bb4:t A4:t Bb4:t D5:dq Bb4:e
A4:dh
G4:t F#4:t G4:t Bb4:dq G4:e
F4:dh
A4:de C#5:s F5:dq E5:e
D5:de A4:s F#4:dq D4:e
B4:t A#4:t B4:t D5:dq B4:e
A4:dh
E5:t D#5:t E5:t G5:dq C#5:e
D5:dh""".split('\n')
CH = 'Dm Gm A7 Dm A7 Dm Dm Gm C7 F C7 F A7 Dm Gm F C7 F A7 D G D A7 D'.split()
LHV = {'Dm': ('D3', 'F3', 'A3'), 'Gm': ('G2', 'Bb2', 'D3'), 'A7': ('A2', 'E3', 'G3'), 'C7': ('C3', 'E3', 'G3'),
       'F': ('F2', 'A2', 'C3'), 'D': ('D3', 'F#3', 'A3'), 'G': ('G2', 'B2', 'D3')}
WORDS = ['Lei-se fle-hen', 'mei-ne Lie-der', 'durch die Nacht zu', 'dir', '(피아노 대답)', '', 'in den stil-len', 'Hain her-nie-der',
         'Lieb-chen, komm zu', 'mir', '(피아노 대답)', '', 'Flüs-ternd schlan-ke', 'Wip-fel rau-schen', 'in des Mon-des', 'Licht',
         'in des Mon-des', 'Licht', 'des Ver-rä-thers', 'feind-lich Lau-schen', 'fürch-te, Hol-de,', 'nicht', 'fürch-te, Hol-de,', 'nicht!']
def rh_bars():
    out = []
    for line in V:
        toks = line.split(); out.append(toks)
    return out
RHB = rh_bars()
# ---- 오른손 손가락 (동적 계획) ----
BLACK = {1, 3, 6, 8, 10}
def cost(n1, f1, n2, f2):
    d = n2 - n1; fd = f2 - f1
    c = 0
    if fd == 0:
        c = 0 if d == 0 else 6 + abs(d)
    elif d == 0:
        c = 1.5
    elif (d > 0) == (fd > 0):
        span = abs(d); fs = abs(fd)
        c = abs(span - 2 * fs) * 0.6 + (4 if span > 2 * fs + 4 else 0) + (6 if span < fs else 0)
    else:
        if f1 == 1 or f2 == 1:
            c = 3 + abs(d) * 0.3
            if abs(fd) > 3: c += 4
        else:
            c = 25
    if f2 == 1: c += 1.2
    if f2 == 1 and n2 % 12 in BLACK: c += 2.5
    if f2 == 5 and n2 % 12 in BLACK: c += 1
    return c
def finger_rh(notes):
    if not notes: return []
    INF = 1e9; best = [{f: (0 if f in (1, 2, 3) else 1, None) for f in range(1, 6)}]
    for i in range(1, len(notes)):
        row = {}
        for f2 in range(1, 6):
            row[f2] = min(((best[-1][f1][0] + cost(notes[i - 1], f1, notes[i], f2), f1) for f1 in range(1, 6)), key=lambda x: x[0])
        best.append(row)
    f = min(range(1, 6), key=lambda k: best[-1][k][0]); seq = [f]
    for i in range(len(notes) - 1, 0, -1):
        f = best[i][f][1]; seq.append(f)
    return seq[::-1]
def build(mode):
    intro = ['Dm', 'Gm', 'A7', 'Dm'] if mode == 'long' else ['A7', 'Dm']
    verses = 2 if mode == 'long' else 1
    bars = []  # {rh:[tokens], lh:[tokens], chord, words}
    for c in intro:
        bars.append({'rh': ['r:dh'], 'chord': c, 'words': '(전주)'})
    for v in range(verses):
        for i, toks in enumerate(RHB):
            bars.append({'rh': list(toks), 'chord': CH[i], 'words': WORDS[i], 'verse': v + 1})
    bars.append({'rh': ['D5:dh'], 'chord': 'Dm' if False else 'D', 'words': '(끝)', 'final': True})
    t = 0.0; notes = []; rhseq = []
    for bi, b in enumerate(bars):
        b['t'] = round(t, 3); pos = 0.0
        for tok in b['rh']:
            n, d = tok.split(':'); L = DUR[d]
            if n != 'r':
                notes.append({'t': round(t + pos * BEAT, 3), 'd': round(L * BEAT * (2.2 if b.get('final') else 0.95), 3), 'm': midi(n), 'h': 'R', 'bar': bi, 'pos': pos})
                rhseq.append(len(notes) - 1)
            pos += L
        assert abs(pos - 3) < 1e-6, (bi, b['rh'], pos)
        bs, c1, c2 = LHV[b['chord']]
        if b.get('final'):
            b['lh'] = [f'{bs}+{c1}+{c2}:dh']
            for x, f in ((bs, 5), (c1, 3), (c2, 1)):
                notes.append({'t': round(t, 3), 'd': round(3 * BEAT * 2.2, 3), 'm': midi(x), 'h': 'L', 'bar': bi, 'pos': 0, 'f': f})
        else:
            b['lh'] = [f'{bs}:q', f'{c1}+{c2}:q', f'{c1}+{c2}:q']
            notes.append({'t': round(t, 3), 'd': round(BEAT * 1.9, 3), 'm': midi(bs), 'h': 'L', 'bar': bi, 'pos': 0, 'f': 5})
            for k in (1, 2):
                for x, f in ((c1, 2), (c2, 1)):
                    notes.append({'t': round(t + k * BEAT, 3), 'd': round(BEAT * 0.85, 3), 'm': midi(x), 'h': 'L', 'bar': bi, 'pos': k, 'f': f})
        t += 3 * BEAT * (1.6 if b.get('final') else 1)
    fs = finger_rh([notes[i]['m'] for i in rhseq])
    for i, f in zip(rhseq, fs): notes[i]['f'] = f
    end = t + 2.5
    return {'bars': [{k: v for k, v in b.items()} for b in bars], 'notes': notes, 'bpm': BPM, 'beat': BEAT, 'end': round(end, 2), 'intro': 3.0}
SR = 44100
smp = {}
for f in glob.glob(OUT + '/../sal/*.mp3'):
    nm = os.path.basename(f)[:-4]; l = nm[0]; acc = 's' in nm[1:-1]; o = int(nm[-1])
    m = 12 * (o + 1) + NAMES[l] + (1 if acc else 0)
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
    smp[m] = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2)
keys = sorted(smp)
def render(D, path, lead):
    total = D['end'] + lead
    buf = np.zeros((int((total + 3) * SR), 2), np.float32)
    for n in D['notes']:
        m = n['m']; s0 = min(keys, key=lambda q: abs(q - m)); x = smp[s0]; rate = 2 ** ((m - s0) / 12)
        L = int((n['d'] + 1.2) * SR); idx = np.arange(L) * rate; idx = idx[idx < len(x) - 1]
        i0 = idx.astype(int); fr = (idx - i0)[:, None]; y = x[i0] * (1 - fr) + x[i0 + 1] * fr
        env = np.ones(len(y), np.float32); r = int(n['d'] * SR)
        if r < len(y): env[r:] = np.exp(-np.arange(len(y) - r) / (.18 * SR))
        v = (0.62 if n['h'] == 'R' else 0.30) * (0.8 + 0.2 * (n['pos'] == 0))
        st = int((n['t'] + lead) * SR); e = min(len(buf), st + len(y)); buf[st:e] += (y * env[:, None] * v)[:e - st]
    rng = np.random.default_rng(3); irL = int(2.0 * SR); xx = np.arange(irL) / SR
    ir = np.stack([rng.standard_normal(irL) * np.exp(-xx / .55), rng.standard_normal(irL) * np.exp(-xx / .6)], 1).astype(np.float32)
    ir[:int(.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0))
    nf = 1 << int(np.ceil(np.log2(len(buf) + irL)))
    wet = np.stack([np.fft.irfft(np.fft.rfft(buf[:, c], nf) * np.fft.rfft(ir[:, c], nf), nf)[:len(buf)] for c in range(2)], 1)
    mix = buf * .75 + wet * .3; mix = mix[:int(total * SR)]; mix /= np.abs(mix).max() * 1.12
    fade = int(2 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
    (mix * 32767).astype(np.int16).tofile(path + '.raw')
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', path + '.raw', '-af', 'loudnorm=I=-16:TP=-1.5', '-ar', '44100', path + '.wav'], check=True)
    os.remove(path + '.raw')
for mode in ('long', 'short'):
    D = build(mode); lead = D['intro']
    for n in D['notes']: n['t'] = round(n['t'] + lead, 3)
    for b in D['bars']: b['t'] = round(b['t'] + lead, 3)
    D['end'] = round(D['end'] + lead, 2)
    json.dump(D, open(f'{OUT}/ser-{mode}.json', 'w'), ensure_ascii=False)
    render(D, f'{OUT}/ser-{mode}', 0)
    print(mode, 'bars', len(D['bars']), 'notes', len(D['notes']), 'end', D['end'])
D = json.load(open(f'{OUT}/ser-short.json'))
print('RH fingers bar1-4:', [(n['m'], n['f']) for n in D['notes'] if n['h'] == 'R'][:16])
