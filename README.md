# 열칸숲

입학 전후 아이가 혼자 하는 수 놀이 웹앱. 1단원 '10 만들기'.

- 공부 숲길: 스테이지 5개(0과 1, 열 칸 둥지, 짝꿍 찾기, 반짝 3초, 열매 도전)
- 알 부화 나무: 열매 10개를 10칸에 채워야 돌아가는 뽑기
- 친구 도감: 수 친구 27마리 + 합이 10인 짝꿍 합체 5마리
- 내 방: 열매로 친구 키우기, 가구 사서 꾸미기
- 부모 화면: 마을 홈 오른쪽 위 열쇠 버튼 → 비밀번호(처음 0000)

## 바로 써 보기
Firebase 없이도 돌아간다. 기록은 그 기기 브라우저에만 저장된다.
아이패드 Safari에서 열고 공유 → '홈 화면에 추가' 하면 앱처럼 쓸 수 있다.

## Firebase 연결 (다른 기기에서도 이어 하기)
1. https://console.firebase.google.com 에서 프로젝트 만들기
2. 빌드 → Authentication → 시작하기 → 로그인 방법에서 **익명** 사용 설정 (Google 계정 연결도 쓰려면 **Google** 도 사용 설정)
3. Authentication → 설정 → 승인된 도메인에 `isbg9493-pixel.github.io` 추가
4. 빌드 → Realtime Database → 데이터베이스 만들기 (위치: 싱가포르 asia-southeast1, 잠금 모드)
5. Realtime Database → 규칙 탭에 이 저장소의 `database.rules.json` 내용을 붙여 넣고 게시
6. 프로젝트 설정 → 일반 → 내 앱 → 웹 앱 추가 → 나오는 설정값을 `js/firebase-config.js` 에 붙여 넣기 (`databaseURL` 포함)
7. 저장하고 푸시하면 끝. 부모 화면 '계정' 칸에 연결 상태가 보인다.

## 개발
규칙은 `CLAUDE.md` 참고. 빌드 없이 `python3 -m http.server` 로 로컬에서 열 수 있다.
