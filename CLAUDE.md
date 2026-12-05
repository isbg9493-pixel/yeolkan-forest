# 열칸숲 규칙집 (CLAUDE.md)

7~8살 아이가 혼자 하는 수 놀이 웹앱. 1단원은 '10 만들기'. 공부 → 열매 → 알 뽑기 → 수 친구 도감 → 키우기·꾸미기.

## 구조
- 빌드 도구 없음. 순수 HTML·CSS·JS(ES 모듈). GitHub Pages에 그대로 배포.
- `js/app.js` 시작 · `js/router.js` 화면 전환 · `js/store.js` 상태와 저장 · `js/firebase.js` Firebase · `js/sound.js` 효과음과 음성 · `js/game.js` 게임 규칙 · `js/ui.js` 공통 조각 · `js/data.js` 콘텐츠 읽기
- `js/screens/*.js` 화면 하나에 파일 하나. `render(root, params)` 를 내보내고, 필요하면 정리 함수를 돌려준다.
- `js/parts/` 10칸 틀, 수 친구 그림
- `js/questions/u1.js`~`u8.js` 단원별 문제 만들기, `kit.js` 문제 그림 재료, `index.js` 단원 연결
- `js/parts/effects.js` 별가루·빛줄기
- `data/units.json` 8단원 × 스테이지 5개(스테이지의 types 로 문제 유형을 고른다), `data/friends.json`, `data/items.json`

## 문제 하나의 모양 (questions/*.js 의 gen 이 돌려줌)
`{ type, desc, text, say, answer, visual | visualMount(el) | mount(el)→{value(),blink(),solve()}, options[{v,html,label}], timed?, hint2(x), hint3(x), reveal?(), sentence, sentenceSay }`
- 힌트 1(다시 듣기)과 4(정답 보여 주기)는 엔진(play.js)이 처리, 2·3은 단원 파일이 정한다.
- 새 문제 유형: 단원 파일에 분기 추가 → units.json 스테이지 types 에 이름 추가.

## 단원 개방
- `settings.units.uN = true` 인 단원만 아이 화면에 열린다(1단원은 항상). 부모 화면 '단원 열기'에서 켠다.
- `settings.openStages` 가 켜지면 스테이지 잠금 없이 모두 열린다.

## 꼭 지킬 것
1. 색·글꼴·크기는 `css/tokens.css` 변수만 쓴다. 화면 파일에 색 코드를 새로 쓰지 않는다(SVG 그림 안 색은 예외).
2. DB는 `store.js` 의 `update()`, `addAttempt()` 로만 읽고 쓴다. 화면이 Firebase를 직접 부르지 않는다.
3. 아이에게 보이는 모든 지시는 `speak()` 로도 읽어 준다. 버튼 높이 64px 이상.
4. 오답에 벌점·빨간 X·부정 문구를 쓰지 않는다. 대신 힌트 사다리(다시 듣기 → 반짝 → 같이 세기 → 정답 보여 주기).
5. 뽑기는 결과를 먼저 저장(`pending`)하고 연출한다. 새로고침해도 같은 결과.
6. 하루 한도는 기본 꺼짐. 부모 화면에서만 켠다.
7. 앱 안에 깨봉 이름·캐릭터·문제·노래를 쓰지 않는다. 원리만.
8. 화면마다 `.screen` 요소를 새로 만들어 그 안에서만 이벤트를 단다(`#app` 에 직접 달면 쌓인다).

## 코드 고칠 때
- 파일 전체를 다시 주고, 바꾼 파일 목록과 확인 방법을 같이 적는다.
- `node --check` 로 문법 확인 후 커밋.
- 새 화면: `js/screens/이름.js` 만들고 `app.js` 의 views 에 등록.

## 저장 구조 (users/{uid})
profile · wallet.berry · progress.u1.s1{stars,best,tries} · friends.n3a{count,level,exp,got} · combos.c3 · partner · items · room.slot1 · settings{limitOn,playMin,drawMax,sound,pin,units,openStages} · lastUnit · daily.YYYYMMDD{playMs,draws} · pending.draw{result,at} · meta.sinceNew · attempts(push)
