# 소녀의 기도 3장르 쇼츠: 맥 스튜디오 작업 안내 (2026-12-14)

엘리제 쇼츠(https://youtube.com/shorts/vC9kXZX-JxI)와 같은 방법으로 만들어요.

## 데이터
- `claude/js/prayer-genre-data.js` : `window.PRAYER_GENRE` = 탱고 4/4 → 왈츠 3/4 → 트로트 4/4
  - 엘리제와 같은 모양: 마디 = [화음, 오른손 음표, 오른손 손가락, 왼손 음표, 왼손 손가락], 쉼표 r, 동시음 A+B
  - 원곡 주제 앞 4마디(내림마장조 ♭3)를 쉽게 한 음 멜로디로. 왈츠는 원곡 한 마디를 두 마디로 나눔
  - 박 수와 손가락 개수 검사 끝 (mk_prayer_genre.py)
- `claude/media/prayer-genre/prayer-genre-notes.json` : 초 단위 시간표 (약 34초, 장르 사이 1.2초 쉼)
- 원곡: 테클라 바다르제프스카 「소녀의 기도」 Op.4 (1856, 저작권 없음)
