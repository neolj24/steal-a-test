# 시험지 훔치기

기말 이틀 전, 공부를 하나도 안 해서 시험지를 훔쳤다. 경비원과 야간 당직 선생님을 피해 후문까지 탈출하는 횡스크롤 게임.
(대학교 동아리 대회 제출용)

## 실행 방법 (VS Code)
1. VS Code에서 이 폴더를 연다. (`파일 > 폴더 열기`)
2. 확장 프로그램 **Live Server**를 설치한다. (폴더를 열면 추천 알림이 뜬다)
3. `index.html`을 우클릭 → **Open with Live Server**
   - 서버 없이 `index.html`을 더블클릭해서 열어도 동작한다.
   - 또는 상단 메뉴 **실행 → 디버깅 시작(F5)** → `게임 실행 (Chrome)` 선택 (Chrome이 없으면 Edge). `.vscode/launch.json`에 설정되어 있다.

## GitHub에 올리기
```bash
git init
git add .
git commit -m "시험지 탈출 첫 버전"
git branch -M main
git remote add origin https://github.com/<아이디>/<저장소이름>.git
git push -u origin main
```

## GitHub Pages로 배포 (링크로 플레이)
저장소 → **Settings → Pages** → Source: `Deploy from a branch` → Branch: `main` / `(root)` → Save  
잠시 뒤 `https://<아이디>.github.io/<저장소이름>/` 에서 플레이할 수 있다. 모바일에서도 같은 링크로 접속하면 된다.

## 폴더 구조
| 파일 | 내용 |
|---|---|
| `index.html` | 화면 틀 (캔버스, 터치 버튼) |
| `style.css` | 시작 화면·버튼·스토리 글자 스타일 |
| `game.js` | 게임 전체 로직 |
| `assets/` | 이미지 넣는 곳 (`guard_sheet.png` = 경비원(서있기 1 + 걷기 4프레임 시트), `player.png` = 플레이어(서있는 모습 한 장), `player_walk.png` = 걷기 4프레임 시트, `bg_hudong3.png` = 후동 3층 복도 배경, `teacher1~3_sheet.png` = 당직 선생님 3명(서있기 1 + 걷기 4프레임)) |

## 자주 고치는 곳 (`game.js`)
- `TS` : 당직 선생님 3명의 시트 크기와 발 기준점
- `SG` : 구간 데이터. `w`(길이), `g`(경비원 수), `t`(당직 선생님 수), `doors`(숨는 곳 위치), `lbs`(숨는 곳 이름), `end`(출구 위치·문구)
- `L1`, `E` : 시작 스토리, 엔딩 스토리 문장
- `upd()` 안의 `230`(플레이어 속도), `e.sp`(적 속도 — `load()`), 시야 범위 `200`(경비)·`230`(선생님)
- `RD`, `startAtk()` : 공격 장면의 한 번 길이, 공격 횟수

## 조작
- PC: ← → 또는 A D 이동, 스페이스바 상호작용(숨기·층 이동), 공격 장면에서는 ← → / A D로 칸 이동
- 모바일: 왼쪽 ◀ ▶ 꾹 누르기, 오른쪽 상호작용 버튼, 공격 장면에서는 화면 좌우 터치

## 참고
- 학번 로그인, 닉네임, 랭킹, "첫 플레이 여부"는 브라우저 `localStorage`에 저장되어 기기마다 따로 기록된다.
- 스태미나는 `game.js`의 `STM`·`USE`·`REC`·`BACK`으로 조절한다.

- 시점: 좀비고등학교처럼 위에서 내려다보는 쿼터뷰. 벽(문·창문)은 위쪽, 복도 바닥은 가운데, 캐릭터는 `chibi()` 함수로 그린다. 이미지로 바꿀 때는 `drw()`(배경)와 `chibi()`(캐릭터)를 고치면 된다.
- 배경 이미지: `SG`의 `bg`를 가진 구간은 이미지를 가로로 반복해 깐다. `BGW`(1장 너비)·`BGD`(문 위치)·`BGN`(반복 횟수)를 바꾸면 다른 이미지로 교체할 수 있다. 이미지가 없으면 도형 배경으로 대신 그려진다.
- 플레이어: `assets/player.png` 한 장을 쓰고, 왼쪽으로 갈 때는 자동으로 좌우 반전한다. 크기는 `game.js`의 `PS.sc`, 발 위치는 `PS.ax`·`PS.ay`로 조절한다.
- 조작감: `game.js`의 `WALK`(걷기 속도), `RUN`(달리기 속도), `NR`(달리기 소리가 들리는 거리)로 조절한다. 적 속도는 `load()`의 `sp`(순찰)·`sa`(소리를 듣고 다가올 때), 시야는 `upd()`의 `200`(경비)·`230`(선생님).
- 후문 가는 길(`SG`의 마지막 구간): `doors`=운동장으로 내려가는 길(숨죽이기), `stand`=스탠드 계단 구간, `vinyl`=바닥 비닐 위치.
- 걷기 모션: `assets/player_walk.png`(걷기 GIF에서 만든 시트)를 이동 중에만 쓰고, 멈추면 `player.png`로 돌아간다. 걸음 속도는 `CYW`(걷기)·`CYR`(달리기) 값(작을수록 발이 빨리 움직임)으로 조절한다. 다른 GIF로 바꾸려면 `python tools/make_walk_sheet.py 걷기.gif assets/player_walk.png`를 실행하고, 출력된 값을 `WS`에 넣는다.


## 기록 모으기 (구글 시트)
1. 새 스프레드시트 → 확장 프로그램 → Apps Script에 `tools/sheet_script.gs` 내용을 붙여넣고 저장
2. 배포 → 새 배포 → 웹 앱 (실행: 나, 액세스: 모든 사용자)
3. 나온 `/exec` 주소를 `game.js`의 `SHEET_URL`에 입력

비밀번호는 전송하지 않는다. 시트는 공유하지 않아야 운영자만 볼 수 있다.
