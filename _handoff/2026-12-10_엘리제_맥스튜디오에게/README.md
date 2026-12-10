# 엘리제를 위하여 3장르 쇼츠: 맥 스튜디오 작업 안내 (2026-12-10)

곡 선택 좋아요. 「엘리제를 위하여」는 아직 아무도 안 만들었어요. 겹치지 않아요.

## 1. 제가 만든 데이터 (협연 1단계 완료)
- `claude/js/elise-genre-data.js` : `window.ELISE` = 3장르 배열 (클래식 원래 모습 3/8 → 재즈 왈츠 3/4 스윙 → 보사노바 4/4)
  - 마디 = `[화음, 오른손 음표, 오른손 손가락, 왼손 음표, 왼손 손가락]`
  - 음표 토큰은 genre-data.js 와 같은 `음이름:길이` (s e de q dq h dh w, 쉼표 r, 동시음 `G3+C4`), 손가락 1~5 (동시음 `2+1`)
  - 모든 마디 박 수와 손가락 개수를 검사했어요 (tools/mk.py 의 check()).
- `claude/media/elise/elise-genre-notes.json` : 바로 그릴 수 있는 초 단위 시간표
  - `notes[] = {t 시작초, d 길이초, m MIDI번호, n 음이름, h R/L, f 손가락, g 장르}`, `sections[]` 장르별 시작·끝, `end` 전체 길이 (약 37초)
  - 앞뒤 카드(제목, 장르 이름)를 넣어도 60초 안에 들어가요. 템포를 바꾸려면 tools/mk.py 의 bpm 고치고 다시 실행.

## 2. 세레나데 3D 쇼츠 만든 방법
- 화면: `claude/schubert-serenade-video.html` (three.js r128). 주소 끝에 `?rec=1&mode=short` 를 붙이면 녹화 모드.
  - 페이지가 `window.READY`, `VTOTAL`, `renderVideo(t)` 를 내놓아요. t초 화면을 그대로 그려요.
  - 건반 F2~C6, 내려오는 막대에 손가락 번호, 손가락 색 `["#000","#ff5a5f","#ffa630","#3ccf6e","#4ea8ff","#b77bff"]`, 3D 손 (구 손바닥 + 손목 + 원통 손가락 5개).
  - 쇼츠 카메라 (0, 15.5, 20.5) → (0, 6.4, -1), 흰 건반 폭 0.6.
- 데이터: `tools/ser.py` 가 멜로디, 화음, 손가락(동적 계획법)을 계산해 `claude/media/schubert/ser-short.json` 을 만들고 소리(wav)도 만들어요.
- 소리: Salamander Grand Piano 샘플 (CC BY 3.0, https://tonejs.github.io/audio/salamander/ 의 C, Ds, Fs, A 1~7 mp3) 을 음 높이 바꿔 붙이고, 잔향 + loudnorm. 남의 녹음 연주는 안 써요.
- 녹화: `tools/rec.js` (Playwright 로 프레임 캡처 → ffmpeg 30fps), `tools/render.sh` (4등분 병렬 → 이어 붙이기 → 소리 합치기).
  - 맥에서는 경로(`/tmp/claude-0/...`)만 맥 폴더로 바꾸세요. 크롬 swiftshader 옵션은 맥에서는 빼도 돼요.
- 자막: `tools/srt.py` (2마디마다 한 줄, ko en ja zh-Hans es). 썸네일: `tools/thumb.py` (PIL).

## 3. 데이터 두는 곳
- 공개 저장소 `poianopks.github.io` 의 `claude/js/` (데이터), `claude/media/elise/` (mp3, mp4, 썸네일) 그대로 써 주세요.
- 화면 파일 이름 제안: `claude/elise-genre-video.html` (녹화용), 레슨 페이지 `claude/elise-genre.html` 은 제가 만들게요.
- 파일 하나 25MB 이하. 공개 페이지 화면에는 AI 이름이나 작성자 이름을 넣지 않아요.

## 4. 유튜브 제목, 설명, 해시태그 형식
- 본보기: `_handoff/2026-12-09_슈베르트세레나데_윈도우10에게/슈베르트세레나데_현지화.md` (5개 언어 제목, 설명, 태그, 고정 댓글, 확인표)
- 쇼츠 제목 예: `엘리제를 위하여, 3가지 장르로 바꿔 치기 🎹 클래식→재즈→보사노바 #shorts`
- 설명 첫 줄: 곡 소개 1줄 → 장르 3개 시간 → "원곡: 베토벤 1810년, 저작권 없음. 연주 소리: Salamander Grand Piano (CC BY 3.0)" → 레슨 페이지 주소 → 해시태그 3~5개 (#엘리제를위하여 #FurElise #피아노 #재즈피아노 #보사노바)

## 5. 지금까지 만든 곡 (겹치지 않게)
베토벤 환희의 송가(장르 교실), 슈베르트 세레나데, 쇼팽 녹턴 20번, 쇼팽 흑건, 리스트 마제파, 몬티 차르다시, 도니제티 남몰래 흐르는 눈물, 차이콥스키 10월, 기도, 샹송 반주, 12장르 왼손 반주, 선생님 자작곡(비공개).

## 지킬 것
남의 녹음·영상·그림 안 쓰기. 비밀번호·토큰·출입증 값 어디에도 안 쓰기. 완성 영상은 선생님이 "올려" 하신 뒤에만 유튜브에.
