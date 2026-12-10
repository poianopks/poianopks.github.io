import json, sys, os
S = sys.argv[1]; OUT = sys.argv[2]
os.makedirs(OUT, exist_ok=True)
PAIRS = [(0, 1), (2, 3), (6, 7), (8, 9), (12, 13), (14, 15), (16, 17), (18, 19), (20, 21), (22, 23)]
DE1 = ['Leise flehen meine Lieder', 'durch die Nacht zu dir;', 'In den stillen Hain hernieder,', 'Liebchen, komm zu mir!', 'Flüsternd schlanke Wipfel rauschen', 'in des Mondes Licht,', 'in des Mondes Licht;', 'des Verräters feindlich Lauschen', 'fürchte, Holde, nicht,', 'fürchte, Holde, nicht!']
DE2 = ['Hörst die Nachtigallen schlagen?', 'Ach! sie flehen dich,', 'Mit der Töne süßen Klagen', 'flehen sie für mich.', 'Sie verstehn des Busens Sehnen,', 'kennen Liebesschmerz,', 'kennen Liebesschmerz,', 'rühren mit den Silbertönen', 'jedes weiche Herz,', 'jedes weiche Herz.']
T1 = {
 'ko': ['나의 노래가 조용히 간청하네', '밤을 건너 그대에게', '고요한 숲으로 내려와', '사랑하는 이여, 내게로 오라!', '가느다란 나무 끝이 속삭이네', '달빛 속에서', '달빛 속에서', '엿듣는 이의 나쁜 귀를', '두려워 말아요, 그대여', '두려워 말아요, 그대여!'],
 'en': ['Softly my songs implore', 'through the night to you;', 'down into the quiet grove,', 'beloved, come to me!', 'Slender treetops whisper and rustle', 'in the moonlight,', 'in the moonlight;', "the traitor's hostile listening", 'do not fear, my dear,', 'do not fear, my dear!'],
 'ja': ['わが歌は静かに願う', '夜を越えて君へ', '静かな森へと降りて', '恋人よ、わがもとへ!', '細い梢がささやく', '月の光の中で', '月の光の中で', '裏切り者の意地悪な耳を', '恐れないで、愛しい人', '恐れないで、愛しい人!'],
 'zh-Hans': ['我的歌声轻轻恳求', '穿过夜色飞向你', '来到这寂静的树林', '亲爱的，到我身边来!', '纤细的树梢沙沙低语', '在月光之中', '在月光之中', '那背叛者充满敌意的窥听', '不要害怕，亲爱的', '不要害怕，亲爱的!'],
 'es': ['Suavemente imploran mis canciones', 'a través de la noche hacia ti;', 'baja al bosque silencioso,', '¡amada, ven a mí!', 'Las esbeltas copas susurran', 'a la luz de la luna,', 'a la luz de la luna;', 'la hostil escucha del traidor', 'no temas, querida,', '¡no temas, querida!']}
T2 = {
 'ko': ['나이팅게일 우는 소리 들리나요?', '아, 그들이 그대에게 간청하네', '달콤하고 슬픈 노래로', '나를 위해 간청하네', '가슴의 그리움을 알고', '사랑의 아픔을 아네', '사랑의 아픔을 아네', '은빛 노랫소리로', '모든 여린 마음을 울리네', '모든 여린 마음을'],
 'en': ['Do you hear the nightingales sing?', 'Ah, they are pleading with you;', 'with the sweet laments of their song', 'they plead for me.', "They understand the heart's longing,", 'they know the pain of love,', 'they know the pain of love;', 'with their silvery tones they move', 'every tender heart,', 'every tender heart.'],
 'ja': ['ナイチンゲールの声が聞こえる?', 'ああ、彼らは君に願う', '甘く嘆く調べで', '私のために願う', '胸の憧れを知り', '恋の痛みを知る', '恋の痛みを知る', '銀の調べで', 'やさしい心を揺さぶる', 'やさしい心を'],
 'zh-Hans': ['你听见夜莺在歌唱吗?', '啊，它们在向你恳求', '用甜美哀怨的歌声', '为我恳求', '它们懂得心中的渴望', '懂得爱的痛苦', '懂得爱的痛苦', '用银铃般的歌声', '打动每一颗柔软的心', '每一颗柔软的心'],
 'es': ['¿Oyes cantar a los ruiseñores?', '¡Ah, te están suplicando!', 'Con dulces lamentos de sus notas', 'suplican por mí.', 'Comprenden el anhelo del pecho,', 'conocen el dolor del amor,', 'conocen el dolor del amor;', 'con sus tonos de plata conmueven', 'a todo corazón tierno,', 'a todo corazón tierno.']}
INTRO = {'ko': '슈베르트 「세레나데」 · 쉬운 피아노 (손가락 번호)', 'en': 'Schubert "Serenade" · Easy Piano (with fingering)', 'ja': 'シューベルト「セレナーデ」· やさしいピアノ(指番号つき)', 'zh-Hans': '舒伯特《小夜曲》· 简易钢琴(附指法)', 'es': 'Schubert «Serenata» · Piano fácil (con digitación)'}
INTER = {'ko': '(피아노가 대답해요)', 'en': '(the piano answers)', 'ja': '(ピアノがこたえます)', 'zh-Hans': '(钢琴来回应)', 'es': '(el piano responde)'}
def ts(x):
    ms = int(round(x * 1000)); return '%02d:%02d:%02d,%03d' % (ms // 3600000, ms // 60000 % 60, ms // 1000 % 60, ms % 1000)
for mode in ('long', 'short'):
    D = json.load(open(f'{S}/ser-{mode}.json')); B = D['bars']
    vstart = [i for i, b in enumerate(B) if b.get('verse')]
    starts = {}
    for i in vstart: starts.setdefault(B[i]['verse'], i)
    def bt(i): return B[i]['t'] if i < len(B) else D['end']
    for lang in INTRO:
        cues = [(0.3, B[0]['t'] + 3 * D['beat'] * 2, INTRO[lang])]
        for v, s0 in sorted(starts.items()):
            de = DE1 if v == 1 else DE2; tr = (T1 if v == 1 else T2)[lang]
            for k, (a, b) in enumerate(PAIRS):
                cues.append((bt(s0 + a), bt(s0 + b + 1) - 0.1, de[k] + '\n' + tr[k]))
            for a in (4, 10):
                cues.append((bt(s0 + a) + .2, bt(s0 + a + 2) - .2, INTER[lang]))
        cues.sort()
        open(f'{OUT}/schubert-serenade-{mode}.{lang}.srt', 'w', encoding='utf-8').write('\n'.join('%d\n%s --> %s\n%s\n' % (i + 1, ts(a), ts(b), x) for i, (a, b, x) in enumerate(cues)))
print('srt ok')
