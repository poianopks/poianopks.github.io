import sys, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
S, mode, t, out, lang = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5]
F = '/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc'
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', t, '-i', f'{S}/schubert-serenade-{mode}.mp4', '-frames:v', '1', f'{S}/fr.png'], check=True)
im = Image.open(f'{S}/fr.png').convert('RGB')
if mode == 'long':
    im = im.resize((1280, 720)); W, H = 1280, 720
else:
    im = im.resize((720, 1280)); W, H = 720, 1280
im = ImageEnhance.Brightness(im).enhance(.8)
d = ImageDraw.Draw(im, 'RGBA')
def T(xy, s, sz, col, st=8, anchor='la'):
    d.text(xy, s, font=ImageFont.truetype(F, sz), fill=col, stroke_width=st, stroke_fill=(15, 10, 40), anchor=anchor)
L = {'ko': ('슈베르트 세레나데', '쉬운 피아노', '손가락 번호 1 2 3 4 5', '3D 손 · 악보'),
     'en': ('Schubert Serenade', 'Easy Piano', 'Fingering 1 2 3 4 5', '3D hands · sheet music')}[lang]
if mode == 'long':
    d.rectangle((0, 0, W, 250), fill=(11, 8, 32, 200))
    T((40, 30), L[0], 92, (255, 209, 102), 10)
    T((44, 150), L[1] + ' · ' + L[2], 52, (255, 255, 255), 8)
    d.rounded_rectangle((W - 330, H - 110, W - 30, H - 30), 20, fill=(194, 31, 53, 255))
    T((W - 180, H - 70), L[3], 38, (255, 255, 255), 0, 'mm')
else:
    d.rectangle((0, 0, W, 360), fill=(11, 8, 32, 210))
    T((W // 2, 110), L[0], 76 if lang == 'ko' else 64, (255, 209, 102), 9, 'mm')
    T((W // 2, 220), L[1], 64, (255, 255, 255), 8, 'mm')
    T((W // 2, 300), L[2], 40, (159, 224, 255), 6, 'mm')
im.save(out, quality=90)
print('ok', out)
