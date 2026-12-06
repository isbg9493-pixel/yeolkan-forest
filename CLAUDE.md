# 열칸숲 규칙집 (CLAUDE.md)

6세~중3 아이가 혼자 하는 수학 웹앱. 6세 1단원은 '10 만들기'. 공부 → 열매 → 알 뽑기(3D 알 부화 기계) → 수 친구 도감 → 키우기·꾸미기.
학년(나이)을 고르면 그 학년 단원이 나온다. 6개 노선(수 감각·변화·넓이·관계·도형·확률·논리)이 학년을 따라 이어져 중3 '미적분 다리'(순간 기울기·쌓인 넓이)에 닿는다.

## 구조
- 빌드 도구 없음. 순수 HTML·CSS·JS(ES 모듈). GitHub Pages에 그대로 배포.
- `js/app.js` 시작 · `js/router.js` 화면 전환 · `js/store.js` 상태와 저장 · `js/firebase.js` Firebase · `js/sound.js` 효과음과 음성 · `js/game.js` 게임 규칙 · `js/ui.js` 공통 조각 · `js/data.js` 콘텐츠 읽기
- `js/screens/*.js` 화면 하나에 파일 하나. `render(root, params)` 를 내보내고, 필요하면 정리 함수를 돌려준다.
- `js/parts/` 10칸 틀, 수 친구 그림
- `js/questions/u1.js`~`u8.js` 6·7세·초1·2 단원(단원마다 파일), `e1.js`~`e6.js`·`m1.js`~`m3.js` 학년마다 파일(단원 id 앞 두 글자로 연결)
  - **초1~중3 생성기(e1~m3)의 원본은 wonri-engine `v1/gen/yk/`** (MKL WORLD 공용 엔진, 2026-12 M7). 시작할 때 `loadEngineGens()`가 엔진 모듈로 바꿔 끼우고, 못 불러오면 이 폴더 사본을 쓴다. 생성기를 고칠 땐 **엔진 쪽을 먼저** 고치고 사본도 맞춰 둔다. u1~u8은 열칸숲에만 있다., `kit.js`·`kit2.js` 문제 그림 재료(`kit2.mc()` 로 보기형 문제를 짧게 만든다), `index.js` 단원 연결
- `js/three/` 3D: `index.js`(불러오기·켜고 끄기, 화면은 이것만 쓴다) · `world.js`(숲섬·알 부화 기계·가벼운 물리·연출) · `friend3d.js`(툰 수 친구·도감 썸네일). monstudy 에서 가져와 고친 코드.
- `js/screens/road.js` '미적분까지 가는 길'(노선 × 학년 표)
- `js/parts/effects.js` 별가루·빛줄기
- `assets/sfx/*.mp3` 효과음(Kenney CC0). 새로 가져온 소리·그림·코드는 `assets/LICENSES.md` 에 출처·라이선스를 꼭 적는다. 라이선스 없는 저장소·CC-NC·GPL 은 가져오지 않는다.
- `data/units.json`: `lines`(노선 6개), `levels`(k6·k7·e1~e6·m1~m3, 학년마다 단원 3개), `units`(33단원, 각 단원 `seed`=미적분으로 이어지는 씨앗, 스테이지의 types 로 문제 유형을 고른다), `data/friends.json`, `data/items.json`

## 문제 하나의 모양 (questions/*.js 의 gen 이 돌려줌)
`{ type, desc, text, say, answer, visual | visualMount(el) | mount(el)→{value(),blink(),solve()}, options[{v,html,label}], timed?, hint2(x), hint3(x), reveal?(), sentence, sentenceSay }`
- 힌트 1(다시 듣기)과 4(정답 보여 주기)는 엔진(play.js)이 처리, 2·3은 단원 파일이 정한다.
- 새 문제 유형: 단원 파일에 분기 추가 → units.json 스테이지 types 에 이름 추가.

## 학년과 단원 개방
- `settings.level`(기본 k6) 학년의 단원만 공부 숲길에 나온다. 부모 화면 '학년(나이)'에서 바꾼다.
- 학년마다 첫 단원은 늘 열려 있고, 나머지는 `settings.units.{단원id} = true` 일 때 열린다(부모 화면 '단원 열기'·'이 학년 단원 모두 열기').
- 화면 번호는 `data.js` 의 `stageNo(unitId, stageId)` 로 만든다(예: 초3 2-3). 단원 id 모양에 기대어 자르지 않는다.
- attempts 의 stage 값은 `{단원id}{스테이지id}`(예: e3bs2). 나눌 때는 `splitStageKey()`.
- `settings.openStages` 가 켜지면 스테이지 잠금 없이 모두 열린다.

## 3D
- three.js 0.170 은 index.html importmap(CDN). 물리 엔진은 쓰지 않고 world.js 안에서 알 14개를 직접 계산한다.
- 수 친구 3D 몸은 `assets/models/n1~n9.glb`·`c1~c5.glb`(Quaternius CC0, 움직임 Idle·Walk·Jump·Yes·Dance/Wave). `buildFriendAsync(id)` 로 만들고, 못 불러오면 절차 친구로 대체. 움직임은 `friendAct(g, 'Walk'|'Idle'|'Jump'|'Yes'|'Dance')`.
- 머리 위 잎 수 = 자기 수는 어떤 몸이든 꼭 붙인다(머리 뼈 'Head' 를 따라다님). 모델 geometry 는 여러 친구가 같이 써서 지우지 않는다(`userData.shared`).
- 3D는 마을·알 부화 기계·도감 썸네일만. 문제 화면은 2D. 화면 전환 때 router 가 `hideWorld()`, 3D 화면이 `showWorld(mode)` 로 다시 켠다.
- 3D를 못 쓰면(WebGL 없음·CDN 실패·부모가 끔 `settings.use3d=false`) `getWorld()` 가 null → 2D 그대로. 3D 화면도 2D 경로를 지운 적 없다.
- 3D 화면의 DOM은 `.screen.three`, 2D 전용 그림은 `.hide3d`, 3D 누르기는 `.world-tap` → `world.pickAt(x, y)`.

## 꼭 지킬 것
1. 색·글꼴·크기는 `css/tokens.css` 변수만 쓴다(글꼴은 나눔스퀘어라운드 하나, 제목 `--fw-title` 800·본문 `--fw-body` 700, `assets/fonts` 에 들어 있음). 화면 파일에 색 코드를 새로 쓰지 않는다(SVG 그림 안 색은 예외).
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
profile · wallet.berry · progress.u1.s1{stars,best,tries} · friends.n3a{count,level,exp,got} · combos.c3 · partner · items · room.slot1 · settings{limitOn,playMin,drawMax,sound,pin,units,openStages,level,use3d} · lastUnit · daily.YYYYMMDD{playMs,draws} · pending.draw{result,at} · meta.sinceNew · attempts(push)
