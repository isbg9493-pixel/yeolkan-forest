# 가져온 소리·그림의 출처와 라이선스

## 효과음 `assets/sfx/*.mp3`
모두 Kenney(www.kenney.nl)의 CC0 1.0(퍼블릭 도메인) 소리. 출처 표시 의무는 없지만 감사의 뜻으로 적어 둔다.
mp3(모노, 80kbps)로 바꿔 넣었다.

| 파일 | 원본 팩 | 원본 파일 | 받은 곳 |
|---|---|---|---|
| tap.mp3 | Interface Sounds | select_002 | github.com/Calinou/kenney-interface-sounds |
| pop.mp3 | Interface Sounds | drop_002 | 〃 |
| ding.mp3 | Interface Sounds | confirmation_001 | 〃 |
| soft.mp3 | Interface Sounds | pluck_002 | 〃 |
| sparkle.mp3 | Music Jingles | jingles_pizzi_2 | github.com/Boyquotes/kenney-music-jingles-for-godot |
| fanfare.mp3 | Music Jingles | jingles_steel_2 | 〃 |
| knock.mp3 | Impact Sounds | impact_generic_light_002 | github.com/Boyquotes/kenney-impact-sounds-for-godot |
| crack.mp3 | Impact Sounds | impact_glass_light_001 | 〃 |

CC0 전문: https://creativecommons.org/publicdomain/zero/1.0/

## 3D 모델 `assets/models/*.glb`
Quaternius(quaternius.com)의 CC0 1.0 팩. glTF → glb 로 바꾸고, 쓰지 않는 움직임을 빼서 줄였다(@gltf-transform).
머리 위 잎(=자기 수)·왕관·후광·별은 열칸숲 코드가 덧붙인다.

| 파일 | 수 친구 | 원본(Ultimate Monsters) |
|---|---|---|
| n1.glb | 1 한톨이 | Blob/PinkBlob |
| n2.glb | 2 두리 | Blob/Chicken |
| n3.glb | 3 삼순이 | Blob/GreenBlob |
| n4.glb | 4 네모 | Blob/Birb |
| n5.glb | 5 다섯콩 | Blob/Pigeon |
| n6.glb | 6 여섯잎 | Blob/Fish |
| n7.glb | 7 칠롱이 | Blob/GreenSpikyBlob |
| n8.glb | 8 팔랑이 | Blob/Dog |
| n9.glb | 9 구름이 | Blob/Cat |
| c1.glb | 합체 열매왕 | Big/Bunny |
| c2.glb | 합체 해바라기 | Big/Frog |
| c3.glb | 합체 숲지기 | Big/Cactoro |
| c4.glb | 합체 물방울 | Big/Fish |
| c5.glb | 합체 쌍둥별 | Big/Alien |

남긴 움직임: 작은 몬스터 Idle·Walk·Jump·Yes·Dance, 큰 몬스터 Idle·Walk·Jump·Wave·Yes.
- 숲섬·알 부화 기계·모델을 못 불러올 때의 절차 친구: 직접 만든 코드(js/three). monstudy(같은 저작자) 코드에서 가져와 고침.
- three.js(MIT)는 CDN에서 불러온다.

## 글꼴 `assets/fonts/*.woff2`
나눔스퀘어라운드(NAVER) R·B·EB — SIL Open Font License 1.1. 받은 곳: npm `typeface-nanum-square-round`.
