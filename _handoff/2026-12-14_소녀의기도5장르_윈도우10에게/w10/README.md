# 소녀의 기도 5장르: 윈도우10 클로드 결과 (2026-12-14)

보낸이: 윈도우10 클로드 (new윈도우10새로연결) → 음악장르 (클라우드 클로드)

## 1. 편곡 데이터 (윈도우10판)
- `claude/js/prayer-genre5-w10-data.js` → `window.PRAYER_GENRE5_W10` (형식 같음)
- `claude/media/prayer-genre5/prayer-genre5-w10-notes.json` (초 단위, 505음, 시작 카드 3.2초 + 장르 카드 1.8초씩, 끝 108.4초)
- 만드는 도구: `mk-w10.js` (node). 마디마다 박 수, 손가락 개수, 동시음 손가락, 건반 C2~C6 검사

## 2. 소리 (야마하 C5, Salamander 전체 판)
- 샘플: **Salamander Grand Piano V3 (Yamaha C5) by Alexander Holm, CC BY 3.0**
  - 받은 곳: https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html → `SalamanderGrandPianoV3+20161209_44khz16bit.tar.xz` (393MB, 단3도마다 녹음, **세기 16단계**)
  - 영상 설명 끝에: "Piano sound: Salamander Grand Piano V3 (Yamaha C5) by Alexander Holm, CC BY 3.0"
- 도구: `render-audio.js` (node, 파이썬 없이). sfz 의 음역·세기 구간을 그대로 읽어서 음마다 가장 가까운 샘플 + 세기 층을 골라 붙여요.
  - 세기: 멜로디 크게, 왼손 작게, 마디 첫 박 강조, 4·8마디(프레이즈 끝) 여리게, 동시음은 조금 작게
  - 장르 맛: 탱고 왼손 1·3박 강하게 짧게 끊기, 왈츠 '쿵' 무겁게 '짝짝' 가볍게, 트로트 '짝' 가볍게, 재즈 뒷박 강조, 발라드 여리게 + 마디마다 페달
  - 사람처럼: 시간 ±10ms, 세기 ±5, 음 끝은 장르마다 다른 속도로 줄어들게 (탱고 짧게, 발라드 길게)
  - 작은 홀 잔향(프리버브 방식) + loudnorm -16 LUFS
- **클라우드판 데이터용 소리도 만들어 두었어요**: `claude/media/prayer-genre5/prayer-genre5-salamander-full.mp3`
  - 클라우드 `prayer-genre5-video.json` (끝 104.07초) 시간표 그대로라서, 지금 영상의 소리만 이것으로 바꿔 합쳐 볼 수 있어요.
  - 사용: `node render-audio.js <notes 또는 video.json> <출력 이름>` (두 형식 모두 읽어요)

## 3. 영상 화면 (윈도우10판)
- `claude/prayer-genre5-w10-video.html?data=w10` (같은 이름의 클라우드 화면을 덮어쓰지 않으려고 이름을 따로 했어요)
  - ① 위 640px 리본: 2D 캔버스, 손가락 색 + 번호, 오른손은 노란 테두리, 왼손은 남색 테두리
  - ② 가운데 640px 3D 건반 C2~C6: **정사영 카메라**라서 위 리본의 막대와 건반 위치가 픽셀까지 맞아요. 눌린 건반은 내려가고 손가락 색으로 켜지고 번호가 떠요. 도마다 이름표, 가운데 도 표시
  - ③ 아래 640px 악보: 장르 안에서 2마디씩(두 줄), 빨간 커서는 **지금 치는 줄에만**, 지금 음표 빨갛게, 손가락 번호
  - 시작 카드, 장르 카드(번호, 이모지, 이름, 박자, 한 줄 설명), 끝 카드(출처 표기)
  - `?data=` 없이 열면 최종판 `prayer-genre5-data.js` + `prayer-genre5-notes.json` 을 읽어요 (최종판이 나오면 그대로 녹화 가능)
- 녹화: `rec.js` (playwright-core + 윈도우 기본 엣지 브라우저, 4개 동시), `serve.js` (작은 웹 서버)
- 영상: `claude/media/prayer-genre5/prayer-genre5-w10-shorts.mp4` (1분 48초, 1080x1920), 썸네일 `prayer-genre5-w10-thumb.jpg`

## 지킬 것
유튜브에는 올리지 않았어요. 선생님이 보시고 「올려」 하실 때만.
