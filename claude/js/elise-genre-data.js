/* 엘리제를 위하여 · 3장르 (클래식 → 재즈 → 보사노바) 협연 데이터
 마디 = [화음, 오른손 음표, 오른손 손가락, 왼손 음표, 왼손 손가락]
 음표 "음이름:길이"  s=1/4박 e=1/2 de=3/4 q=1 dq=1.5 h=2 dh=3 w=4 (4분음표=1박), 쉼표 r, 동시에 누르기 A+B
 손가락 1=엄지 ~ 5=새끼, 동시음은 2+1 처럼. 편곡: 원곡 베토벤 1810 (저작권 없음) */
window.ELISE=[
{
"id": "classical",
"name": "클래식 (원래 모습)",
"en": "Classical (original)",
"sig": "3/8",
"beatsPerBar": 1.5,
"bpm": 104,
"swing": false,
"note": "bpm 은 4분음표 기준 (점4분음표 약 69). 원곡 첫 8마디(A 부분) 그대로. 왼손은 베토벤 원래 분산화음.",
"pickup": {
"rh": "E5:s D#5:s",
"rhF": "5 4"
},
"bars": [
[
"Am",
"E5:s D#5:s E5:s B4:s D5:s C5:s",
"5 4 5 2 4 3",
"r:dq",
""
],
[
"Am",
"A4:e r:s C4:s E4:s A4:s",
"1 1 2 3",
"A2:s E3:s A3:s r:s r:e",
"5 2 1"
],
[
"E",
"B4:e r:s E4:s G#4:s B4:s",
"4 1 3 4",
"E2:s E3:s G#3:s r:s r:e",
"5 2 1"
],
[
"Am",
"C5:e r:s E4:s E5:s D#5:s",
"5 1 5 4",
"A2:s E3:s A3:s r:s r:e",
"5 2 1"
],
[
"Am",
"E5:s D#5:s E5:s B4:s D5:s C5:s",
"5 4 5 2 4 3",
"r:dq",
""
],
[
"Am",
"A4:e r:s C4:s E4:s A4:s",
"1 1 2 3",
"A2:s E3:s A3:s r:s r:e",
"5 2 1"
],
[
"E",
"B4:e r:s E4:s C5:s B4:s",
"4 1 4 3",
"E2:s E3:s G#3:s r:s r:e",
"5 2 1"
],
[
"Am",
"A4:dq",
"2",
"A2:s E3:s A3:s r:s r:e",
"5 2 1"
]
]
},
{
"id": "jazz",
"name": "재즈 (재즈 왈츠, 스윙)",
"en": "Jazz waltz (swing)",
"sig": "3/4",
"beatsPerBar": 3,
"bpm": 150,
"swing": true,
"note": "16분음표를 8분음표로 늘리고 스윙(따-안 따). 화음은 7화음 Am7, E7. 왼손: 근음 쿵 + 2·3박 셸 화음(3음+7음).",
"pickup": {
"rh": "E5:e D#5:e",
"rhF": "5 4"
},
"bars": [
[
"Am7",
"E5:e D#5:e E5:e B4:e D5:e C5:e",
"5 4 5 2 4 3",
"A2:q G3+C4:q G3+C4:q",
"5 2+1 2+1"
],
[
"Am7",
"A4:q r:e C4:e E4:e A4:e",
"1 1 2 3",
"A2:q G3+C4:q G3+C4:q",
"5 2+1 2+1"
],
[
"E7",
"B4:q r:e E4:e G#4:e B4:e",
"4 1 3 4",
"E2:q D3+G#3:q D3+G#3:q",
"5 2+1 2+1"
],
[
"Am7",
"C5:q r:e E4:e E5:e D#5:e",
"5 1 5 4",
"A2:q G3+C4:q G3+C4:q",
"5 2+1 2+1"
],
[
"Am7",
"E5:e D#5:e E5:e B4:e D5:e C5:e",
"5 4 5 2 4 3",
"A2:q G3+C4:q G3+C4:q",
"5 2+1 2+1"
],
[
"Am7",
"A4:q r:e C4:e E4:e A4:e",
"1 1 2 3",
"A2:q G3+C4:q G3+C4:q",
"5 2+1 2+1"
],
[
"E7",
"B4:q r:e E4:e C5:e B4:e",
"4 1 4 3",
"E2:q D3+G#3:q D3+G#3:q",
"5 2+1 2+1"
],
[
"Am7",
"A4:dh",
"2",
"A2:q G3+C4+E4:h",
"5 3+2+1"
]
]
},
{
"id": "bossa",
"name": "보사노바",
"en": "Bossa nova",
"sig": "4/4",
"beatsPerBar": 4,
"bpm": 120,
"swing": false,
"note": "고른 8분음표(스윙 아님). 두 마디 원곡을 한 마디 4/4에 담음. 왼손: 보사노바 베이스 '쿵-(쉬고)-둥 쿵' + 화음 당김.",
"pickup": {
"rh": "E5:e D#5:e",
"rhF": "5 4"
},
"bars": [
[
"Am7",
"E5:e D#5:e E5:e B4:e D5:e C5:e A4:q",
"5 4 5 2 4 3 1",
"A2:dq G3+C4:e E2:q G3+C4:q",
"5 2+1 5 2+1"
],
[
"E7",
"r:e C4:e E4:e A4:e B4:h",
"1 2 3 4",
"E2:dq D3+G#3:e B2:q D3+G#3:q",
"5 2+1 5 2+1"
],
[
"E7",
"r:e E4:e G#4:e B4:e C5:e E4:e E5:e D#5:e",
"1 3 4 5 1 5 4",
"E2:dq D3+G#3:e B2:q D3+G#3:q",
"5 2+1 5 2+1"
],
[
"Am7",
"E5:e D#5:e E5:e B4:e D5:e C5:e A4:q",
"5 4 5 2 4 3 1",
"A2:dq G3+C4:e E2:q G3+C4:q",
"5 2+1 5 2+1"
],
[
"E7",
"r:e C4:e E4:e A4:e B4:h",
"1 2 3 4",
"E2:dq D3+G#3:e B2:q D3+G#3:q",
"5 2+1 5 2+1"
],
[
"Am9",
"r:e E4:e C5:e B4:e A4:h",
"1 4 3 2",
"A2:dq G3+B3+C4:e E2:q G3+B3+C4:q",
"5 3+2+1 5 3+2+1"
],
[
"Am9",
"r:w",
"",
"A2:h G3+B3+C4+E4:h",
"5 4+3+2+1"
]
]
}
];
