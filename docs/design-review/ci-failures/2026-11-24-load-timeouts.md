# 부하 때만 나는 브라우저 검사 실패: `page.goto`·`ready()` 시간 초과와 초안 탭 누름 (2026-11-24)

- 대상: 로컬 통합 실행(load average 19–33, 브라우저 검사 여러 개 동시)에서만 나고 낮은 부하 재실행에서는 통과한 실패.
  - `notes-menu-browser` `page.goto` 15초, `home-entry-browser` 10초, `settings-browser` 12초(int5 `8d1a02d`, 모두 `waiting until "load"`).
  - `unified-home-browser` `ready()` 15초(`goto`는 끝났고, 실패 직후 화면에는 자료 화면이 떠 있었다).
  - `account-library-browser` 한 번 멈춤(W4, [W4 보고](../notion-w4-report.md)의 미해결 항목).
- 측정 환경: 이 컨테이너(4 vCPU, 16GB), Chromium 153(`chromium-1243`), Playwright 1.63, `scripts/dev-server.py`. 다른 세션이 같은 기계를 함께 쓴다. 실제 Apple 기기 측정이 아니다.
- 측정 도구는 검사 파일을 바꾸지 않는 `NODE_OPTIONS=--require` 탐침이다. 모든 `goto`·`reload`의 시간, 시간 초과 때 페이지 상태(`readyState`, 받은 리소스, 남은 리소스, 해석한 스크립트 수, 시작 안내 문구)를 남긴다.

## 판정

| 실패 | 판정 | 근거 요약 |
| --- | --- | --- |
| `goto` 10·12·15초 | **원인 확인(CPU 과다 할당), 앱·검사 결함 아님** | 시간은 첫 화면의 스크립트 158개 실행에 쓰인다. 렌더러를 32배 느리게 하면(부하 1.5) `settings-browser`가 같은 `Timeout 12000ms`로 결정적으로 실패한다 |
| `unified-home` `ready()` 15초 | **재현 안 됨, 원인 모름** | 부하 37에서 `ready` 72회 최대 2.5초. CPU 비례로는 설명되지 않는다(아래) |
| `notes-menu` 초안 탭 누름(이번에 새로 찾음) | **원인 확인, 검사 수정** | 부드러운 스크롤 도중의 누름이 `.life-app`에 떨어졌다. 페이지 안 기록으로 확인 |
| `account-library` 멈춤 | **재현 안 됨** | 부하 23–24에서 4개 동시 실행 모두 종료 코드 0. 기존 감시 장치(`stall-watch`)는 그대로 둔다 |

## 1. `goto` 시간 초과: 기계가 넘치게 할당된 동안의 CPU 부족

### `goto`가 기다리는 것

- 다섯 검사 모두 기본값 `waitUntil: 'load'`로 `index.html`을 연다. 공용 맥락(`makeContext`)은 서비스워커를 막는다(`serviceWorkers: 'block'`). 따라서 load 전 서비스워커 설치·사전 캐시는 없다.
- `index.html`은 동기 `<script>` 158개(5.1MB), 스타일시트 31개, 미리 받는 글꼴 1개(2.0MB)를 연다. 요청은 약 198개, 본문은 약 7.6MB다.
- load는 DOMContentLoaded 뒤 0–80ms 안에 온다. 스크립트가 모두 동기이므로 `domcontentloaded`로 바꿔도 줄어드는 시간이 없다. `commit`으로 바꾸면 같은 일이 `ready()`의 제한시간으로 옮겨 갈 뿐이다.
- Playwright는 경로 가로채기(`context.route`)가 하나라도 있으면 HTTP 캐시를 끄고 모든 요청을 Node 쪽으로 보낸다(`Network.setCacheDisabled`, `Fetch.enable` 패턴 `*`). 공용 맥락은 가짜 인증 서버 때문에 항상 가로챈다. 그래서 검사 안의 모든 `goto`·`reload`는 캐시 없는 첫 방문 비용을 낸다.

### 낮은 부하의 비용(한 번의 `goto`)

| 항목 | 값 |
| --- | --- |
| `goto`(공용 맥락, 부하 2 안팎) | 0.45–0.6초. `settings-browser` 33회 중앙값 0.6초, 최대 0.84초 |
| 마지막 스크립트 응답 → DOMContentLoaded | 20–150ms. 받기와 실행이 겹쳐 진행된다 |
| 주 스레드 스크립트 실행 합(추적) | 80–174ms. 큰 것: `quill.js` 26–28ms, `page-composer.js` 11ms |
| 프로세스별 CPU(6회 평균) | 렌더러 0.80–0.94초, 브라우저 0.34–0.49초, 네트워크 0.20–0.29초, GPU 0.04초, 개발 서버 0.11–0.13초, 검사 Node 0.11–0.18초. 합 약 2.1 CPU초 |
| 가로채기의 몫 | 가로채기 없는 맥락보다 CPU 약 0.38초(+27%) 더 쓴다 |

- 제한시간(10–15초)은 낮은 부하 비용의 15–20배다. 실패하려면 한 번의 탐색이 그만큼 느려져야 한다.

### 부하를 올린 측정

| 조건 | `goto` 결과 |
| --- | --- |
| 브라우저 검사 6개 동시(부하 17–20) | 검사별 최대 2.5–4.0초, p90 1.6–2.4초. 실패 0 |
| 같은 6개 + 바쁜 반복 16개(부하 28–35) | 최대 8.3초(`home-entry`, 제한 10초), 다른 검사 최대 3.1–6.2초 |
| `unified-home` 해당 검사 8개 동시 × 3회(부하 약 37) | `goto` 최대 6.8초(제한 15초), 실패 0 |
| 부하 20에서 측정 탐색 | 문서 응답 직후부터 DOMContentLoaded까지가 거의 전부다. 응답 대기 중앙값 약 1초, 마지막 스크립트 응답과 DCL 차이 20–150ms |

- 시간은 응답을 받으며 스크립트를 실행하는 데 쓰이고, 네트워크·서버를 기다리는 구간은 없다. 시간 초과 순간에도 남은 리소스는 0개였다(아래).
- 부하가 두 배가 되면 최대값도 대략 두 배다. 원래 실패 때는 int5의 같은 검사들이 평소보다 2.5–5배 오래 걸렸다(`settings` 143초 대 28초, `notes-menu` 663초 대 237초).

### 결정적 재현

- 렌더러만 느리게 하는 CDP `Emulation.setCPUThrottlingRate`로 측정했다(공용 맥락, 부하 2 안팎).

| 배율 | `goto` | `ready`까지 |
| --- | --- | --- |
| 1 | 0.55초 | 0.64초 |
| 4 | 1.0–1.2초 | 1.5–1.7초 |
| 8 | 2.3–2.5초 | 3.2–3.4초 |
| 16 | 5.4–6.0초 | 7.6–8.5초 |

- 32배에서 `settings-browser` 전체를 돌리면 종료 코드 1이고, 두 검사가 int5와 같은 `page.goto: Timeout 12000ms exceeded`로 실패한다. 그때 기계의 부하는 1.3–1.5였다.
  - 한 번은 `readyState: loading`, 스크립트 158개 중 93개 해석, 받은 리소스 190개, 남은 리소스 0개, 시작 안내 `홈을 여는 중입니다.`였다.
  - 다른 한 번은 load가 12.15초에 왔다(제한 12초 직후).
- 결론: `goto` 제한시간은 첫 화면 스크립트를 실행하는 렌더러 주 스레드가 다 쓴다. 기계가 넘치게 할당돼 이 일이 15–20배 이상 느려질 때만 실패한다.

### 앱 쪽에 느리거나 끝없는 대기가 있는가

- 없다. load 전에 서비스워커·IndexedDB·원격 응답을 기다리지 않는다. 시간 초과 순간에도 남은 리소스는 0개였다.
- 실제 사용자 비교(로그인 전 `index.html`, 같은 기계, 2026-11-24):

| 대상 | 첫 방문(캐시 없음) | 다시 방문(서비스워커·HTTP 캐시) |
| --- | --- | --- |
| 배포 판 `wonchance-art.github.io/life-haedo` | DOMContentLoaded 0.87–1.20초 | 84–195ms |
| 로컬 개발 서버 | 0.44–0.61초 | 62–172ms |

- 사용자는 두 번째 방문부터 캐시로 5–10배 싸게 연다. 검사는 가로채기 때문에 매번 첫 방문 비용을 낸다. 사용자 체감 문제로 고칠 근거는 이번 측정에 없다.
- 첫 방문 비용을 줄이려면 158개 스크립트의 지연 로드 같은 구조 변경이 필요하다. 이번 범위가 아니며 별도 판단 대상이다.

### 고치지 않은 것과 이유

- 제한시간은 올리지 않았다. 낮은 부하에서 15–20배 여유가 있고, 실패는 실행 방식(동시 실행 수)에서 온다.
- `waitUntil` 변경은 효과가 없다(위 "goto가 기다리는 것").
- 개발 서버의 연결 유지(HTTP/1.1)는 시험했으나 더 느렸다. 같은 198개 요청이 1.3초 걸렸고, 지금 서버는 0.12초다. 서버 처리는 탐색 CPU의 약 6%다.
- 가로채기 없이 캐시를 쓰려면 가짜 인증 서버를 경로 가로채기가 아닌 별도 서버로 바꿔야 한다. 검사 180여 개의 공용 기반을 바꾸는 일이라 이번에 하지 않았다.

### 권고(저장소 밖, 통합 실행 스크립트)

- 4 vCPU에서는 브라우저 검사 프로세스를 동시에 두 개까지만 돌린다. 각 검사를 시작하기 전에 1분 부하가 `2 × nproc`(여기서는 8) 아래로 내려올 때까지 기다린다.
- 측정상 부하 20 안팎에서는 최대 `goto`가 4초(제한의 27–40%)였고, 부하 35 안팎에서는 8.3초(제한의 55–83%)였다.
- CI(`pages.yml`)는 한 job 안에서 검사를 하나씩 돌리므로 바꿀 것이 없다.

## 2. `unified-home` `ready()` 15초: 재현 안 됨

- 실패 지점은 `unified-home-browser.cjs` 396행 `ready(page)`다. `goto`(load)는 이미 끝난 뒤였다. 기록은 scratchpad `revC/moved/unified-home-fail1/`에 있다.
- `ready()`의 조건은 `HaedoLife.Shell.storage`와 `#lifeApp`이 보이는 것이다. 이를 위해 가짜 인증 서버 확인, 계정 자료 준비, 화면 붙이기가 끝나야 한다.
- 측정에서 load 뒤 `ready`까지는 낮은 부하에서 0.1–0.4초, 부하 37에서 최대 2.5초(72회), 렌더러 32배에서 2.0–4.3초였다. 15초가 되려면 CPU 비례로 40–100배가 필요하다. 앞 절의 원인만으로는 설명되지 않는다.
- 앱에는 인증 확인 제한(`VERIFY_LIMIT_MS` 10초)과 자동 재시도(2·5·15초)가 있다. 실패가 이 경로를 탔다면 15초를 넘을 수 있다. 하지만 이번 측정에서는 그 경로가 한 번도 열리지 않았다.
- 다시 나오면 실패 순간의 `#lifeStartup` 문구로 단계를 가른다. `로그인을 확인하고 있습니다.`이면 인증 확인, `계정 자료를 확인하고 있습니다.`이면 계정 자료 준비, 재시도 단추가 있으면 확인 실패다. 공용 `ready()`가 시간 초과 오류에 이 문구를 함께 남기게 하는 것이 다음 후보다. `ready`를 쓰는 검사가 많아 이번에는 바꾸지 않았다.

## 3. `notes-menu` 초안 탭 누름이 빗나감(새로 찾음, 고침)

- 재현: 위 부하 실험(검사 6개 + 바쁜 반복 16개)에서 전체 실행 1회가 실패했다. 해당 검사 8개 동시 실행(부하 약 40)에서는 32회 중 1회 실패했다.
  - 실패 지점은 `locator.click: Timeout 15000ms`, `#homePostList .home-draft-open` "쓰다 만 익명 초안"이다. 실패 화면에는 `글` 탭이 선택돼 있고 검색어가 비어 있다.
- 페이지 안 기록(탐침): `#homePostSearch` 입력 `''` 뒤의 click 대상이 `#homeTab-drafts`가 아니라 `.life-app`이었다. 탭 전환은 일어나지 않았다.
- 기전:
  1. `fill('')`이 검색 칸에 초점을 주면 그 스크롤이 `assets/life/ui.css`의 `html{scroll-behavior:smooth}`로 애니메이션이 된다. 낮은 부하에서도 약 0.7초 동안 중간 위치 40개를 지난다(1535 → 72).
  2. 이어지는 `click`의 위치 계산과 실제 누름 사이에 페이지가 계속 움직인다.
  3. 같은 기전이 `tests/helpers/instant-scroll.cjs` 주석에 이미 적혀 있다.
- 고친 것(검사만): `notes-menu-browser`의 맥락에 기존 `instantScroll`을 적용한다. 앱의 스크롤 호출은 원래 `behavior: 'instant'`라 앱 동작은 같다. 단언과 제한시간은 그대로다.
- 확인:
  - 고친 뒤 입력과 누름 사이의 scroll 이벤트는 1–2회다(초점 이동과 Playwright의 화면 안으로 가져오기가 각각 한 번에 이동). 고치기 전에는 약 40회였다.
  - 낮은 부하 전체 실행은 종료 코드 0(9/9)이다.
  - 같은 부하 실험(해당 검사 8개 동시 × 5회, 바쁜 반복 12개, 부하 21–40)에서 40회 모두 종료 코드 0이다. 고치기 전 실패율이 낮아(약 1/33) 이 숫자만으로 충분한 증거는 아니다. 기전 확인은 위 scroll 이벤트 수로 한다.
- 변이 확인(고친 검사가 앱 결함을 계속 잡는가):
  - `home.js`에서 초안 탭 누름이 탭을 바꾸지 않게 하면 같은 지점에서 종료 코드 1이다.
  - `ui.js`의 복귀 스크롤을 200px 어긋나게 하면 273행 위치 단언에서 종료 코드 1이다.
- 같은 원인을 검사마다 따로 막은 곳: `integrated-release`·`publish-recovery`(맥락에 즉시 스크롤), `subview-navigation`(`clickAtRest`), `core-experience`·`reading-quality`(스크롤이 멎을 때까지 대기), `life-rediscovery`(`scrollend` 대기).
  - 공용 `makeContext`에 `instantScroll`을 넣으면 한 곳에서 막힌다. `makeContext`를 쓰는 검사가 170여 개라 전체 브라우저 재실행이 필요해서 이번에는 하지 않았다.

## 4. `account-library` 멈춤: 재현 안 됨

- 부하 23–24에서 4개를 동시에 실행했다. 모두 종료 코드 0(220–226초)이었다. 그 전 기록은 W4 보고의 75회 통과와 int5 실행이다.
- `tests/helpers/stall-watch.cjs`는 그대로 둔다. 다시 멈추면 30초 뒤 실패로 끝나고, 주 스레드 응답 여부·뷰포트·주소·마지막 콘솔 줄을 남긴다.

## 남은 일

- `unified-home` `ready()` 15초의 원인은 모른다(위 2절).
- 1–3절의 수치는 이 공유 컨테이너 한 대의 측정이다. GitHub Actions 러너의 수치는 아니다.
- 원래 실패 순간의 부하 구성(다른 세션의 Docker·PostgreSQL 등)은 다시 만들지 못했다. 부하 실험은 브라우저 검사와 바쁜 반복으로 대신했다.

## 후속(2026-12-02): 공용 도우미의 진단 문구, 그리고 철회한 즉시 스크롤 기본값

- 결과: 진단 문구는 들어갔다. 공용 `makeContext`의 즉시 스크롤 기본값은 시도했다가 같은 날 철회했다. 즉시 스크롤은 검사가 고르는 선택(`{ instantScroll: true }`)으로만 남는다.
- 범위: 검사 도우미, 검사 파일 세 개, 이 문서. 앱 코드(`assets/`, `*.html`, `sw.js`)는 바꾸지 않았다. 대기 조건과 제한시간도 그대로다.
- 위 "남은 일"의 두 미해결 실패(`unified-home` `ready()` 15초, `account-library` 멈춤)는 여전히 재현되지 않았다. 이번 변경은 원인을 고치지 않는다. 다음에 나오면 멈춘 단계가 오류에 남는다.

### 공용 도우미가 지금 하는 일

- `ready(page)`·`shellReady(page)`(`tests/unified-home-browser.cjs`)는 기다리는 조건과 제한시간이 그대로다. 실패했을 때만 `tests/helpers/startup-state.cjs`가 같은 오류 객체의 `message`와 `stack`에 한 단락을 덧붙인다.
  - 원래 오류의 종류·이름·첫 줄은 그대로다(`TimeoutError`, `page.waitForFunction: Timeout 15000ms exceeded.`).
  - 통과한 대기에서는 페이지를 읽지 않는다. 진단 읽기는 `page.evaluate` 한 번이고 2초로 제한한다. 페이지가 답하지 않으면 그 사실을 적고 원래 오류를 던진다.
- 공용 `makeContext`는 기준 커밋과 같은 맥락을 만든다(페이지의 부드러운 스크롤 그대로). 더한 것은 둘이다.
  - `#lifeStartup`의 변화를 시각과 함께 적어 두는 초기 스크립트(문서에 심볼로 보관, 전역 이름 없음, 최대 24건, 맨 위 문서만).
  - `{ instantScroll: true }` 선택. 줄 때만 `tests/helpers/instant-scroll.cjs`를 넣는다. 지금 쓰는 검사는 `notes-menu`, `publish-recovery`, `integrated-release` 셋이고, 셋 다 기준 커밋에서 모든 맥락이 이미 즉시였다.
- 공용 진입 도우미 두 곳(`helpers/records-reader.cjs`의 `suite.open`·`list`, `helpers/writing-input.cjs`의 `home`)은 `page.goto` 실패에도 같은 단락을 붙인다. 검사가 직접 부르는 `page.goto`는 그대로다(1절의 세 실패가 난 `notes-menu`·`home-entry`·`settings`가 여기에 든다).

### 새 오류 문구 읽는 법

```
page.waitForFunction: Timeout 15000ms exceeded.
  Startup state when ready() failed after 15004ms: Address http://127.0.0.1:4184/index.html?section=records. #lifeStartup shown, role=status, text "로그인을 확인하고 있습니다.", no button; #lifeApp hidden; HaedoLife yes, Shell yes, Shell.storage no, Shell.sync no, account known to HaedoAuth no; readyState complete, scripts parsed so far 158 (158 with a file: 158 fetched, 0 pending), resources fetched 191.
  #lifeStartup changes (ms since navigation, read at 15351): 343 status "로그인을 확인하고 있습니다."
```

| 문구 | 뜻 | 다음에 볼 것 |
| --- | --- | --- |
| 첫 줄이 `page.waitForFunction` | 조건(`Shell.storage`가 있고 `#lifeApp`이 보임)이 제한시간 안에 참이 되지 않았다 | 아래 줄들 |
| 첫 줄이 `page.evaluate` | 조건은 참이 됐고 `HaedoLife.Shell.ready`가 거절됐다 | 그 줄의 원래 오류 |
| `text "홈을 여는 중입니다."`, `Shell no` | 셸이 시작되지 않았다. `readyState loading`이고 `scripts parsed so far`가 158보다 작으면 스크립트 실행 중이다(1절의 CPU 부족과 같은 모양) | `scripts`의 `pending`이 0이 아니면 받지 못한 파일이 있다 |
| `text "로그인을 확인하고 있습니다."` | 인증 확인이 끝나지 않았다 | 변화 기록에 이 문구만 있으면 한 번의 확인이 그동안 답을 받지 못했다. 가짜 인증 서버 쪽 요청 기록을 본다 |
| `text "계정 자료를 확인하고 있습니다."` | 인증은 끝났고 계정 자료 준비에서 멈췄다 | IndexedDB 열기·계정 문서 읽기 |
| `role=alert`, `다시 확인 button` | 확인이 실패했다 | 2절의 "15초를 넘을 수 있는 경로"가 이것이다. 변화 기록의 `alert`가 한 번이어도 자동 재시도(2·5·15초)는 돌았을 수 있다. 시간 재시도는 `#lifeStartup`을 바꾸지 않는다(`assets/life/shell.js`). 재시도 횟수는 가짜 인증 서버가 받은 요청 수로 센다(검수 탐침: `auth/v1/user` 4회에 기록은 `status → alert` 한 건) |
| `#lifeStartup hidden`, `#lifeApp shown`, `Shell.storage yes` | 읽는 순간에는 조건이 참이다. 제한시간 직후에 준비가 끝났다 | 변화 기록의 `hidden` 시각을 `read at`과 견준다. 두 값은 탐색 시작부터 센다. `failed after`는 `ready()`를 부른 때부터 세므로 직접 견주지 않는다. 원래 실패 직후 화면에 자료 화면이 떠 있던 것과 같은 모양이다 |
| `no answer from the page in 2000ms` | 주 스레드가 2초 동안 답하지 않았다 | 긴 작업이나 CPU 부족. 부하 기록을 함께 본다 |
| `the page could not be read: …` | 페이지나 맥락이 닫혔거나 이동 중이다 | 그 줄의 원래 오류 |

- `Address`는 질의 이름만 남긴다. 값은 앱의 화면 항목(`section`·`view`·`compose`·`unit`·`date`·`tab`·`mode`)만 보이고 나머지는 `…`로 적는다. `#` 뒤는 항상 `#…`로 적는다.
  - 한계: 호스트와 경로는 그대로 나온다. 화면 항목의 짧은 값(글자·숫자·`.`·`_`·`-`, 40자까지)도 그대로 나온다. `#lifeStartup` 문구는 앱이 쓴 그대로라 실패 사유(`error.message`)가 들어갈 수 있다. 검사는 익명 샘플만 쓴다.
- 변화 기록은 `DOMContentLoaded`부터 감시한다. 그 전의 문구 변화는 남지 않고, 첫 항목의 시각은 변화 시각이 아니라 감시를 시작한 시각이다.
- `account-library` 멈춤에 대해서는 다음과 같다.
  - `captureThree`의 `evaluateAll`에서 다시 멈추면 기존 `stall-watch` 문구(`Main thread: answers` 또는 `no answer in 3000ms`)가 나온다. 이번에 바꾸지 않았다.
  - `ready()`·`shellReady()`의 대기에서 멈춰 제한시간에 걸리면 위 단락이 붙는다.
  - `ready()` 안의 `page.evaluate(() => HaedoLife.Shell.ready)`에는 제한시간이 없다. 여기서 멈추면 오류가 나지 않아 문구도 남지 않는다. 제한을 새로 넣는 일은 대기를 바꾸는 것이라 이번 범위에서 뺐다.

### 즉시 스크롤 기본값: 시도와 철회

- 시도: 3절의 누름 경합을 한 곳에서 막으려고 공용 `makeContext`가 기본으로 즉시 스크롤을 쓰게 하고, 같은 원인을 검사마다 막던 우회 7곳(`instantScroll` 호출 2, 인라인 사본 1, `clickAtRest`, 멎기 대기 2, `scrollend` 대기)을 걷어 냈다.
- 문제: 즉시 스크롤은 앱이 부르는 스크롤까지 즉시로 만든다. 그 맥락의 검사는 앱의 `behavior: 'instant'`가 빠져도 알아채지 못한다. 그래서 변이로 "앱의 즉시 스크롤을 지키는 검사"를 갈라 그 검사들만 부드러운 스크롤을 유지하게 했다.
- 가르기가 두 번 틀렸다.
  - 1차 검수 MAJOR-1: `blog-user-journeys`가 빠졌다. `home.js`의 기준 줄(`row.scrollIntoView({ block: 'start', behavior: 'instant' })`) 한 줄을 지키는 단언이 위치를 한 번만 읽어, 부하 6에서 돌린 변이 실행이 통과했다.
  - 재검수 MAJOR-2: `book-manuscript-layout`의 `BOOK_MANUSCRIPT_LAYOUT_MOTION=no-preference` 단계가 빠졌다. `workbench-ui.js:2185`·`:2653` 두 줄을 지키는데(`Auto height input must not jump the page`), 실행 목록에 이 검사가 없었다.
  - 재검수 MINOR-3: 실행 목록을 만든 스크립트가 여러 줄 `run: |` 단계와 `path.join(…)`·`root + '/tests/…'`로 도우미를 불러오는 검사를 읽지 못해, 공용 `makeContext`를 쓰는 등록 검사 7개(8실행)가 "전체"에서 빠져 있었다: `management-clarity`, `life-management`, `life-news`, `purpose-workflow`, `startup-performance`, `reflection-to-outline`, `book-manuscript-layout`(2).
- 철회(총괄 결정): 수정 회차마다 새 무력화 경로가 나왔으므로 무력화 경로가 없던 마지막 판(기준 동작)으로 되돌렸다(`AGENTS.md` 2026-11-16 규칙). 변이로 기본값 변경을 지키는 방식은 증명이 되지 못했다. 이유는 셋이다.
  - 한 번 읽는 단언은 부하에 따라 변이를 놓친다.
  - 실행 목록이 모집단 전체라는 보장이 없었다.
  - 변이 실행이 Chrome 158뿐이었다(CI는 Chromium 153).
- 지금 상태:
  - `makeContext` 기본은 기준과 같다. `smoothScroll` 옵션은 없다.
  - `{ instantScroll: true }`는 기준 커밋 `219cece`에서 모든 맥락이 이미 즉시였던 세 검사만 쓴다. `notes-menu`·`publish-recovery`는 자체 `instantScroll(context)` 호출이, `integrated-release`는 같은 초기 스크립트의 인라인 사본이 `makeContext` 호출 한 곳의 모든 맥락에 걸려 있었다.
  - 나머지 검사 파일은 기준 커밋과 바이트 단위로 같다. 걷어 냈던 `clickAtRest`, 멎기 대기, `scrollend` 대기도 그대로 돌아왔다.
- 남긴 것: `instant-scroll.cjs`의 방식 변경. `<html>`의 `style` 속성 대신 만든 스타일시트(`document.adoptedStyleSheets`)를 쓰고 맨 위 문서에만 적용한다. 시도 중에 `style` 속성 방식의 결함이 드러났다.
  - `style` 속성은 문서의 HTML을 바꾼다. 모든 검사에 적용하자 `book-edition`이 실패했다(생성한 인쇄 문서를 맨 위 문서로 열어 원본과 글자 단위로 비교한다).
  - 프레임에서 `DOMContentLoaded`를 기다리던 수신기는 샌드박스 프레임(책 인쇄 미리보기)에서 "차단된 스크립트" 콘솔 오류가 됐다(`book-print`·`book-workshop`·`book-completion`·`book-restore-entry`).
  - 만든 스타일시트는 문서가 생길 때 바로 들어가 수신기가 필요 없고, CSP `style-src 'self'` 공개 화면(blog·share·cover·series)에서도 적용된다(계산된 값 `auto`, 콘솔 오류 0).
  - opener가 있는 `window.open` 팝업에는 적용되지 않는다(Chromium이 처음의 `about:blank` Window를 다시 써서 초기 스크립트가 한 번만 돈다). 이전 방식도 같았다.
  - 세 검사 가운데 이 컨테이너에서 돌릴 수 있는 것은 `notes-menu`뿐이다. `publish-recovery`·`integrated-release`는 Docker 전용이라 새 방식으로 돌려 보지 못했다.

### 스크롤 때문에 누름이 빗나가는 실패가 다시 나오면

1. 그 검사에서 원인을 재현한다(3절처럼 누름 대상과 그 순간의 scroll 이벤트를 기록한다). 재현되지 않으면 실패 로그를 보존하고 미해결로 적는다.
2. 그 검사의 단언이 앱의 스크롤 동작에 기대지 않는지 확인한다. 단언이 지나는 앱 줄에서 `behavior: 'instant'`를 한 줄씩 뺀 사본으로, `{ instantScroll: true }`를 준 검사가 여전히 실패하는지 본다. 한 번 읽는 위치 단언이 있으면 낮은 부하와 높은 부하에서 여러 번 돌린다.
3. 기대지 않을 때만 그 검사(가능하면 그 맥락)에 `{ instantScroll: true }`를 주고 근거를 주석으로 남긴다. 기댄다면 즉시 스크롤 대신 그 누름만 고친다(멎은 뒤 누르기 등, 단언과 제한시간은 그대로).
4. 공용 기본값은 바꾸지 않는다.

### 어느 검사가 앱의 스크롤 동작을 지키는가(변이 자료)

기본값 시도 때 모은 자료다. 정책 근거로는 쓰지 못했지만 "이 검사가 실패하면 앱의 스크롤 동작이 바뀐 것일 수 있다"를 알려 준다.

- 변이: 임시 사본에서 `assets/life`의 `behavior: 'instant'`가 든 72줄을 `'auto'`로 바꾸고 `history.scrollRestoration`을 항상 `auto`로 두었다.
- 실행은 두 번이다. 1차는 기준 커밋의 검사 파일로 194개 실행(다른 세션과 겹쳐 1분 부하 6–13). 2차는 당시 브랜치의 검사 파일을 모든 맥락이 부드러운 스크롤이 되게 한 사본으로 같은 194개 실행(동시 두 개, 부하 2–10). 아래 목록은 2차의 종료 코드다.
- 2차의 검사 파일은 우회를 걷어 낸 당시 판이다. `life-rediscovery`·`reading-quality`는 뺀 대기 때문에 기준 모사가 아니었고, 대기가 있는 기준 검사 파일로 따로 돌렸다(비고).
- 목록에서 빠졌던 8개 실행은 독립 검수자가 같은 변이로 돌린 결과를 옮겼다(`실행` 열의 `검수자`). 이 가운데 `no-preference` 행을 뺀 7행의 "무변이" 값은 검수자의 실행이 아니라 철회한 판의 202개 실행(작업자, 기본이 부드러운 스크롤)에서 온 값이다. 검수자의 무변이 실행은 당시 기본값(즉시)이었다.
- 변이에서 실패한 검사(앱의 스크롤 동작을 지키는 검사):
  - 검사 전체: `blog-user-journeys`, `book-manuscript-layout`(`no-preference` 단계), `news-card-feed`, `news-wide-search`, `obsidian-link-integration`, `reader-markdown-excerpt`, `reader-position-resize`, `reading-resume`, `reading-writing-quality`, `records-reader-small`, `records-split-resize`, `search-quality`, `settings`, `source-reader-compose`, `travel-writing-history`.
  - 일부: `subview-navigation`의 `history:` 검사 세 건, `writing-minor`의 `read-view-follows-another-tab` 장면, `notes-menu`의 `scrollRestoration` 직접 단언 두 건.
  - 공용 `makeContext`를 쓰지 않는 검사: `nine-public-reader`, `blog-series-reader`.
  - 판별하지 못한 것: `blog-editor-sync`. 통과 3회(부하 2.0·2.0·8.0), 실패 1회(부하 9.4, `scroll stays 7 !== 14`). 변이 탐지인지 부하 흔들림인지 판별하지 못했다.
- 독립 검수의 한 줄 변이에서 `ui.js:2341`(`holdPosition`), `ui.js:2773`(`restoreOriginView`), `ui.js:4036`은 어느 검사도 잡지 못했다(돌린 범위에서). 72줄을 줄마다 어느 검사가 지키는지는 조사하지 않았다.

<details>
<summary>변이 실행 원본 목록(202개 실행, 종료 코드)</summary>

- 변이 + 부드러운 스크롤: 위 변이 사본에서 모든 맥락을 부드러운 스크롤로 돌린 종료 코드. 여러 번 돌린 것은 `·`로 잇는다.
- 무변이 + 부드러운 스크롤: 변이에서 실패한 검사와 대기를 뺐던 검사만 돌렸다. `—`는 돌리지 않은 것이다.
- 브라우저는 Chrome for Testing 158.0.8127.36이다(CI는 Chromium 153.0.8010.12).

| 검사 | 변이 + 부드러운 스크롤 | 무변이 + 부드러운 스크롤 | 변이를 잡는가 | 비고 | 실행 |
| --- | --- | --- | --- | --- | --- |
| `account-blog-receipt` | 0 | — | 못 잡음 |  |  |
| `account-doc-focus-sync` | 0 | — | 못 잡음 |  |  |
| `account-library` | 0 | — | 못 잡음 |  |  |
| `account-materials` | 0 | — | 못 잡음 |  |  |
| `account-save-status` | 0 | — | 못 잡음 |  |  |
| `ai-authorship` | 0 | — | 못 잡음 |  |  |
| `app-feel` | 0 | — | 못 잡음 |  |  |
| `app-motion` | 0 | — | 못 잡음 |  |  |
| `artwork-metadata` | 0 | — | 못 잡음 |  |  |
| `artwork-reference` | 0 | — | 못 잡음 |  |  |
| `attachment-edit` | 0 | — | 못 잡음 |  |  |
| `blog-autosave` | 0 | — | 못 잡음 |  |  |
| `blog-default-server` | 0 | — | 못 잡음 |  |  |
| `blog-editor-sync` | 0·0·0 | 0 | 판별 못 함 | 통과 3회(부하 2.0·2.0·8.0). 1차 실행에서 실패 1회(부하 9.4, `scroll stays 7 !== 14`). 변이 탐지인지 부하 흔들림인지 판별하지 못함 |  |
| `blog-manager` | 0 | — | 못 잡음 |  |  |
| `blog-platform-home` | 0 | — | 못 잡음 |  |  |
| `blog-public` | 0 | — | 못 잡음 |  |  |
| `blog-release` | 1·1 | — | 판정 불가 | 얕은 복제에 옛 커밋이 없어 브라우저 실행 전에 끝난다 |  |
| `blog-series` | 0 | — | 못 잡음 |  |  |
| `blog-series-reader` | 1·1 | 0 | 잡음(자체 맥락) | 공용 `makeContext`를 쓰지 않는다 |  |
| `blog-user-journeys` | 1 | 0 | 잡음 | 한 번 읽는 단언. 1차 실행(부하 6.1)에서는 통과했다 |  |
| `blog-writing-completion` | 0 | — | 못 잡음 |  |  |
| `book-completion` | 0 | — | 못 잡음 |  |  |
| `book-edition` | 0 | — | 못 잡음 |  |  |
| `book-history` | 0 | — | 못 잡음 |  |  |
| `book-import` | 0 | — | 못 잡음 |  |  |
| `book-import-recovery` | 0 | — | 못 잡음 |  |  |
| `book-insights` | 0 | — | 못 잡음 |  |  |
| `book-manuscript-layout` | 0 | 0 | 못 잡음 | 기본 설정(`reduce`) | 검수자 |
| `book-manuscript-layout+BOOK_MANUSCRIPT_LAYOUT_MOTION=no-preference` | 1·1·1 | 0·0 | 잡음 | `Auto height input must not jump the page`. `workbench-ui.js:2185`·`:2653` 두 줄만 빼도 실패한다 | 검수자 |
| `book-preview` | 0 | — | 못 잡음 |  |  |
| `book-print` | 0 | — | 못 잡음 |  |  |
| `book-projects` | 0 | — | 못 잡음 |  |  |
| `book-restore-entry` | 0 | — | 못 잡음 |  |  |
| `book-search-navigation` | 0 | — | 못 잡음 |  |  |
| `book-workshop` | 0 | — | 못 잡음 |  |  |
| `book-workshop-recovery` | 0 | — | 못 잡음 |  |  |
| `collection-library` | 0 | — | 못 잡음 |  |  |
| `collection-media` | 0 | — | 못 잡음 |  |  |
| `collection-metadata` | 0 | — | 못 잡음 |  |  |
| `collection-picker` | 0 | — | 못 잡음 |  |  |
| `composition-storage` | 0 | — | 못 잡음 |  |  |
| `composition-sync` | 0 | — | 못 잡음 |  |  |
| `core-experience` | 0 | 0·0 | 못 잡음 | 기준 검사 파일도 변이에서 2/2 통과 |  |
| `daily-entry` | 0 | — | 못 잡음 |  |  |
| `edition-collection` | 0 | — | 못 잡음 |  |  |
| `expression-design` | 0 | — | 못 잡음 |  |  |
| `feature-flow` | 0 | — | 못 잡음 |  |  |
| `full-backup` | 0 | — | 못 잡음 |  |  |
| `full-backup-dates` | 0 | — | 못 잡음 |  |  |
| `habit-tracker` | 0 | — | 못 잡음 |  |  |
| `happiness-days` | 0 | — | 못 잡음 |  |  |
| `home-entry` | 0 | — | 못 잡음 |  |  |
| `home-refinement` | 0 | — | 못 잡음 |  |  |
| `import-flow-quality` | 0 | — | 못 잡음 |  |  |
| `input-output-quality` | 0 | — | 못 잡음 |  |  |
| `integrated-release-entry` | 0 | — | 못 잡음 |  |  |
| `life-annual-plan` | 0 | — | 못 잡음 |  |  |
| `life-annual-plan-sync` | 0 | — | 못 잡음 |  |  |
| `life-discovery-automation` | 0 | — | 못 잡음 |  |  |
| `life-discovery-languages` | 0 | — | 못 잡음 |  |  |
| `life-discovery-reactions` | 0 | — | 못 잡음 |  |  |
| `life-discovery-reading` | 0 | — | 못 잡음 |  |  |
| `life-external-discovery` | 0 | — | 못 잡음 |  |  |
| `life-external-discovery-pwa` | 0 | — | 못 잡음 |  |  |
| `life-external-discovery-pwa+EXTERNAL_DISCOVERY_PWA_PREVIOUS_VERSION=162+EXTERNAL_DISCOVERY_PWA_OUTPUT=.local_external-discovery-pwa-v162` | 0 | — | 못 잡음 |  |  |
| `life-interest` | 0 | — | 못 잡음 |  |  |
| `life-interest-pwa` | 0 | — | 못 잡음 |  |  |
| `life-management` | 0 | 0 | 못 잡음 |  | 검수자 |
| `life-naver-capture` | 0 | — | 못 잡음 |  |  |
| `life-news` | 0 | 0 | 못 잡음 |  | 검수자 |
| `life-personal-discovery` | 0 | — | 못 잡음 |  |  |
| `life-rediscovery` | 1·1 | 0·0·1 | 못 잡음 | 이 실행은 `scrollend` 대기를 뺀 당시 검사 파일이라 기준 모사가 아니다(무변이에서도 1/3 실패). 대기가 있는 기준 검사 파일은 변이에서 3/3 통과 |  |
| `life-share` | 0 | — | 못 잡음 |  |  |
| `life-social-import` | 0 | — | 못 잡음 |  |  |
| `life-workbench` | 0 | — | 못 잡음 |  |  |
| `life-writing` | 0 | — | 못 잡음 |  |  |
| `life-writing-sync` | 0 | — | 못 잡음 |  |  |
| `local-post-finder` | 0 | — | 못 잡음 |  |  |
| `management-clarity` | 0 | 0 | 못 잡음 |  | 검수자 |
| `material-library` | 0 | — | 못 잡음 |  |  |
| `material-writing-ai` | 0 | — | 못 잡음 |  |  |
| `material-writing-output` | 0 | — | 못 잡음 |  |  |
| `material-writing-sources` | 0 | — | 못 잡음 |  |  |
| `material-writing-visual` | 0 | — | 못 잡음 |  |  |
| `minor-defects-ui` | 0 | — | 못 잡음 |  |  |
| `naver-blog` | 0 | — | 못 잡음 |  |  |
| `naver-media-continuity` | 0 | — | 못 잡음 |  |  |
| `naver-source-photo-status` | 0 | — | 못 잡음 |  |  |
| `naver-ui-continuity` | 0 | — | 못 잡음 |  |  |
| `news-card-feed` | 1 | 0 | 잡음 |  |  |
| `news-old-shell-sync` | 0 | — | 못 잡음 |  |  |
| `news-pick` | 0 | — | 못 잡음 |  |  |
| `news-social` | 0 | — | 못 잡음 |  |  |
| `news-wide-search` | 1 | 1 | 잡음 | 무변이의 실패 한 건은 브라우저 판 차이(Chrome 158의 `scrollend`)로 알려진 것. 변이에서만 `held back 350ms` 검사가 더 실패한다 |  |
| `nine-board` | 0 | — | 못 잡음 |  |  |
| `nine-board-compose` | 0 | — | 못 잡음 |  |  |
| `nine-board-evidence` | 0 | — | 못 잡음 |  |  |
| `nine-board-image` | 0 | — | 못 잡음 |  |  |
| `nine-board-recovery` | 0 | — | 못 잡음 |  |  |
| `nine-board-search` | 0 | — | 못 잡음 |  |  |
| `nine-public-reader` | 1·0 | 0 | 잡음(자체 맥락) | 공용 `makeContext`를 쓰지 않는다. 두 번 중 한 번 실패 |  |
| `notes-menu` | 1·1 | 0 | 직접 단언으로 잡음 | 실패 두 건은 `scrollRestoration === 'manual'` 직접 단언. 위치 단언이 `behavior` 변이를 잡는지는 판별하지 못했다 |  |
| `obsidian-decisions` | 0 | — | 못 잡음 |  |  |
| `obsidian-link-integration` | 1 | 0 | 잡음 |  |  |
| `obsidian-markdown` | 0 | — | 못 잡음 |  |  |
| `obsidian-package` | 0 | — | 못 잡음 |  |  |
| `obsidian-reading-scale` | 0 | — | 못 잡음 |  |  |
| `obsidian-receive` | 0 | — | 못 잡음 |  |  |
| `obsidian-review` | 0 | — | 못 잡음 |  |  |
| `obsidian-update+OBSIDIAN_INTEGRATED=1` | 0 | — | 못 잡음 |  |  |
| `obsidian-vault` | 0 | — | 못 잡음 |  |  |
| `original-attachments+ORIGINALS_INTEGRATED=1` | 0 | — | 못 잡음 |  |  |
| `other-space-post` | 0 | — | 못 잡음 |  |  |
| `page-composer` | 0 | — | 못 잡음 |  |  |
| `page-draft-conflict` | 0 | — | 못 잡음 |  |  |
| `page-draft-recovery` | 0 | — | 못 잡음 |  |  |
| `page-expression` | 0 | — | 못 잡음 |  |  |
| `page-flow-quality` | 0 | — | 못 잡음 |  |  |
| `photo-post` | 0 | — | 못 잡음 |  |  |
| `photo-post-d1` | 0 | — | 못 잡음 |  |  |
| `photo-post-delete` | 0 | — | 못 잡음 |  |  |
| `photo-post-evidence` | 0 | — | 못 잡음 |  |  |
| `photo-post-markdown-edit` | 0 | — | 못 잡음 |  |  |
| `planning-frame` | 0 | — | 못 잡음 |  |  |
| `platform-recovery` | 0 | — | 못 잡음 |  |  |
| `post-limit-notice` | 0 | — | 못 잡음 |  |  |
| `post-markdown-editor` | 0 | — | 못 잡음 |  |  |
| `post-markdown-manager-preview` | 0 | — | 못 잡음 |  |  |
| `post-markdown-old-tab` | 0 | — | 못 잡음 |  |  |
| `post-markdown-old-tab-input` | 0 | — | 못 잡음 |  |  |
| `post-markdown-packing` | 0 | — | 못 잡음 |  |  |
| `post-markdown-public` | 0 | — | 못 잡음 |  |  |
| `post-markdown-thumbnails` | 0 | — | 못 잡음 |  |  |
| `preservation` | 0 | — | 못 잡음 |  |  |
| `product-flow-quality` | 0 | — | 못 잡음 |  |  |
| `profile-feed-media` | 0 | — | 못 잡음 |  |  |
| `public-expression` | 0 | — | 못 잡음 |  |  |
| `public-photo-copy` | 0 | — | 못 잡음 |  |  |
| `purpose-news` | 0 | — | 못 잡음 |  |  |
| `purpose-workflow` | 0 | 0 | 못 잡음 |  | 검수자 |
| `purpose-writing` | 0 | — | 못 잡음 |  |  |
| `reader-markdown-excerpt` | 1 | 0 | 잡음 |  |  |
| `reader-panels` | 0 | — | 못 잡음 |  |  |
| `reader-position-resize` | 1 | 0 | 잡음 |  |  |
| `reading-position-storage` | 0 | — | 못 잡음 |  |  |
| `reading-quality` | 0·0·0 | 1·1 | 못 잡음 | 이 실행은 멎기 대기를 뺀 당시 검사 파일이라 기준 모사가 아니다(무변이에서 2/2 실패). 대기가 있는 기준 검사 파일은 변이에서 3/3 통과 |  |
| `reading-resume` | 1 | 0 | 잡음 |  |  |
| `reading-writing-quality` | 1 | 0 | 잡음 |  |  |
| `record-arrange` | 0 | — | 못 잡음 |  |  |
| `records-news` | 0 | — | 못 잡음 |  |  |
| `records-reader-small` | 1 | 0 | 잡음 |  |  |
| `records-split-resize` | 1 | 0 | 잡음 |  |  |
| `reflection-lenses` | 0 | — | 못 잡음 |  |  |
| `reflection-page` | 0 | — | 못 잡음 |  |  |
| `reflection-reading` | 0 | — | 못 잡음 |  |  |
| `reflection-to-outline` | 0 | 0 | 못 잡음 |  | 검수자 |
| `rss-connection` | 0 | — | 못 잡음 |  |  |
| `rss-inbox-reflection` | 0 | — | 못 잡음 |  |  |
| `schedule` | 0 | — | 못 잡음 |  |  |
| `schedule-day-change` | 0 | — | 못 잡음 |  |  |
| `schedule-entries` | 0 | — | 못 잡음 |  |  |
| `schedule-exits` | 0 | — | 못 잡음 |  |  |
| `schedule-quarter-layout` | 0 | — | 못 잡음 |  |  |
| `search-quality` | 1 | 0 | 잡음 |  |  |
| `search-source-isolation` | 0 | — | 못 잡음 |  |  |
| `settings` | 1 | 0 | 잡음 |  |  |
| `shell-same-account-reverify` | 0 | — | 못 잡음 |  |  |
| `sns-blog-experience` | 0 | — | 못 잡음 |  |  |
| `source-edit-draft` | 0 | — | 못 잡음 |  |  |
| `source-folders` | 0 | — | 못 잡음 |  |  |
| `source-merge` | 0 | — | 못 잡음 |  |  |
| `source-merge-limits` | 0 | — | 못 잡음 |  |  |
| `source-reader-compose` | 1 | 0 | 잡음 |  |  |
| `source-reimport` | 0 | — | 못 잡음 |  |  |
| `startup-performance` | 0 | 0 | 못 잡음 |  | 검수자 |
| `structure-baseline` | 0 | — | 못 잡음 |  |  |
| `subview-navigation` | 1·1 | 0 | 일부 검사가 잡음 | `history:` 검사 세 건 |  |
| `sync-common-mixed` | 0 | — | 못 잡음 |  |  |
| `sync-lifecycle` | 0 | — | 못 잡음 |  |  |
| `sync-state-display` | 0 | — | 못 잡음 |  |  |
| `sync-state-read-performance` | 0 | — | 못 잡음 |  |  |
| `taste-link` | 0 | — | 못 잡음 |  |  |
| `taste-writing` | 0 | — | 못 잡음 |  |  |
| `timeline-display-sync` | 0 | — | 못 잡음 |  |  |
| `timeline-single-writer` | 0 | — | 못 잡음 |  |  |
| `travel-writing-history` | 1 | 0 | 잡음 |  |  |
| `travel-writing-history+NATIVE_SCROLL_DRIFT=20` | 1 | 0 | 잡음 |  |  |
| `travel-writing-resume` | 0 | — | 못 잡음 |  |  |
| `two-cycle` | 0 | — | 못 잡음 |  |  |
| `unified-home` | 0 | — | 못 잡음 |  |  |
| `unified-search` | 0 | — | 못 잡음 |  |  |
| `workbench-storage` | 0 | — | 못 잡음 |  |  |
| `writing-ai` | 0 | — | 못 잡음 |  |  |
| `writing-ai-toolbar` | 0 | — | 못 잡음 |  |  |
| `writing-input` | 0 | — | 못 잡음 |  |  |
| `writing-minor` | 1·1 | 0 | 일부 장면이 잡음 | `read-view-follows-another-tab` 장면 |  |
| `writing-recovery` | 0 | — | 못 잡음 |  |  |
| `writing-revision` | 0 | — | 못 잡음 |  |  |
| `writing-sync` | 0 | — | 못 잡음 |  |  |
| `writing-sync-incoming` | 0 | — | 못 잡음 |  |  |
| `writing-sync-storage` | 0 | — | 못 잡음 |  |  |

</details>

- 남는 한계:
  - 실행 목록은 `pages.yml`을 읽는 임시 스크립트가 만들었다. 첫 판은 한 줄 `run: node tests/…`와 `require('./…')`만 읽어 194개였다. 고친 판은 여러 줄 `run: |`와 `path.join`·`root + '/tests/…'` 불러오기를 읽어 202개(Docker 전용 18개 제외)다. 다른 형태의 등록·불러오기가 더 있으면 여전히 빠진다.
  - 판정은 한 번 읽는 단언의 시점에 기댄다. "못 잡음"은 돌린 조건에서 통과했다는 뜻이다.
  - 변이 실행은 모두 Chrome 158이다. Chromium 153에서 같은 결과인지는 확인하지 않았다.
  - Docker 전용 18개는 돌리지 못했다.
  - 공용 `makeContext`를 쓰지 않는 맥락(검사 36개 파일의 `browser.newContext`)은 자료에 직접 들어 있지 않다.

### 확인(이 컨테이너, 2026-12-02)

- 환경: 4 vCPU 공유 컨테이너, Chrome for Testing 158.0.8127.36(경로 이름은 `chromium-1243`이지만 CI의 Chromium 153.0.8010.12와 다른 판이다), Playwright 1.63.0, `scripts/dev-server.py`. 실제 Apple 기기나 GitHub Actions 러너의 결과가 아니다.
- 진단 문구(임시 검사, 저장소 밖):
  - 인증 요청이 답하지 않게 하면 `ready()` 오류에 `text "로그인을 확인하고 있습니다."`, `Shell.storage no`가 남는다. `shell.js`를 막으면 `text "홈을 여는 중입니다."`, `Shell no`가 남는다(`shellReady()`도 같다).
  - 스크립트 하나가 오지 않게 하면 공용 진입 도우미의 `goto` 오류에 `readyState loading, scripts parsed so far 97 (… 96 fetched, 1 pending)`이 남는다.
  - 주 스레드를 8초 막으면 진단 읽기는 2.0초에 `no answer from the page in 2000ms`로 끝나고 원래 오류가 그대로 던져진다. 통과한 단계에서는 `page.evaluate`를 한 번도 부르지 않는다.
  - 정상 `ready()` 12회: 바꾼 뒤 75–112ms(중앙값 93ms), 기준 커밋 76–105ms(중앙값 87ms).
- 철회 뒤 기준 커밋과의 차이(`git diff 219cece --stat -- tests/`)는 아홉 파일이다. 도우미 다섯(`helpers/startup-state.cjs` 신규, `helpers/instant-scroll.cjs`, `helpers/records-reader.cjs`, `helpers/writing-input.cjs`, `helpers/README.md`), `unified-home-browser.cjs`, 즉시 스크롤을 고른 세 검사(`notes-menu`, `publish-recovery`, `integrated-release`). 나머지 검사 파일은 기준과 같다.
- 철회한 판에서 한 줄 변이가 다시 잡히는지 확인했다(브라우저 검사 한 번에 하나, 1분 부하 0.2–3.7).
  - `book-manuscript-layout`의 `no-preference` 단계: `workbench-ui.js:2185`·`:2653`에서 `behavior`만 뺀 사본에서 종료 코드 1 ×3(`Auto height input must not jump the page`), 무변이 0 ×2. 기본 설정(`reduce`)은 같은 사본에서 0이다(움직임을 줄인 설정에서는 앱 CSS가 스크롤을 즉시로 만든다).
  - `blog-user-journeys`: `home.js`의 기준 줄에서 `behavior`만 뺀 사본에서 종료 코드 1 ×3, 무변이 0 ×2.
- 철회한 판에서 공용 도우미를 불러오는 등록 브라우저 검사 실행 202개(Docker 전용 18개 제외)를 돌렸다(동시 두 개, 1분 부하 2–8). 종료 코드 0이 200개다.
  - `news-wide-search`: 종료 코드 1. `a page pulled up by a shorter document…` 한 건이 `scroll@729 end scroll@0 end`로 실패한다. 기준 커밋의 검사로도 이 컨테이너에서 같은 문구로 실패한다. 원인은 브라우저 판이다. 문서가 짧아져 끌려 올라간 스크롤 뒤에 Chromium 153.0.8010.12(CI)는 `scrollend`를 내지 않고 이 컨테이너의 Chrome 158.0.8127.36은 낸다. 검사 수정과 기록은 [news-wide-search 끌려 올라간 스크롤 기록](2026-12-02-news-wide-scrollend.md)에 있고 이 변경과 같은 PR로 합쳤다. 위 종료 코드 1은 합치기 전 작업 브랜치(`core6/test-diagnostics`)에서 잰 값이다.
  - `daily-entry`: 한 번 실패했다(부하 6.2). `m2: a connection that answers every account check after 12 seconds…`에서 계정 확인 요청이 기대보다 하나 더 기록됐다(`[36000, null, null]`). 같은 실행 묶음의 재실행과 낮은 부하 3회는 통과했고, 바쁜 반복 6개를 건 실행도 이 브랜치 2/2, 기준 검사 파일 2/2 통과다. 그때는 재현하지 못했다(아래 2026-12-03 원인 확정). 이 검사 파일은 기준과 같다.
    - 보존한 실패 출력(2026-12-02, Chrome for Testing 158.0.8127.36, 철회한 판 `53a689f1`, 검사 파일은 기준과 같음):

      ```
      FAIL m2: a connection that answers every account check after 12 seconds: the opening’s own check is given up at 10 s, the first timed try (limit 20 s) is answered and the app opens by itself; the opening does not ask again for what that try answered
      AssertionError [ERR_ASSERTION]: after the check that was given up: as many checks as the ordinary opening, each answered after its 12 s
      + actual - expected
        [ [ 0, 'aborted', 10000 ... ],
      +   [ 36000, null, null ]
        ]
          at check.expect (tests/daily-entry-browser.cjs:306:14)
      ```
    - 독립 검수의 판단: 이번에 맥락마다 더해진 초기 스크립트(`startupTrail`)는 수신기 하나와 `#lifeStartup` 감시 하나뿐이고 요청·저장소·타이머·이벤트를 건드리지 않는다. 이 check는 `ready()`·`shellReady()`를 부르지 않는다. 인과 경로를 코드에서 찾지 못했다.
    - 검수자의 재현 시도는 모두 통과했다: 이 check만 바쁜 반복 6개에서 12/12(이 브랜치), 12/12(기준 검사 파일), 전체 검사 3회.
    - 다음 조사의 출발점: 계정 확인이 하나 더 나가는 앱 쪽 조건은 `assets/platform-auth.js`의 `authGeneration` 증가(SDK Auth 이벤트, 다른 탭의 storage 이벤트, pagehide/pageshow, 취소)와 가짜 시계상의 기한 초과다. 앱이 열린 뒤 4초 동안 일상적인 추가 확인은 없었다(기준 3회, 이 브랜치 3회 계측). 더 나간 요청은 가짜 시계 36000에 기록됐고 답이 없다.
    - **원인 확정(2026-12-03, 검사 쪽 문제, 앱 결함 아님).** 화면을 붙일 때 글 동기화(BlogSync)의 첫 회차가 0 ms 타이머로 걸린다(`assets/life/ui.js`의 `BlogSync.create` → `blog-sync.js`의 `start → schedule(0)`). 검사의 멈춘 가짜 시계에서는 이 타이머가 검사가 시계를 옮길 때에야 돈다. `answerAfter`가 24초에서 36초로 옮기고 곧바로 세 번째 답을 보내면, 회차의 Web Lock 응답과 답 전달이 실제로 같은 순간에 겹친다. 회차의 `auth.verify()`가 나가 있는 세 번째 확인에 합류하면 통과하고, 답이 몇 ms 먼저 처리되면 자기 확인을 새로 내서 36000에 네 번째 행이 기록된다. 실제 시계에서는 타이머가 답보다 훨씬 먼저 돌고, 이 확인은 화면 열기가 기다리지 않는 배경 요청이다.
      - 재현: 기준 검사에서 BlogSync의 lock 응답을 5–15 ms 늦추면 같은 출력(`[36000, null, null]`)이 Chrome for Testing 158과 Chromium 153에서 나온다(작업자, 독립 검수자가 각자 도구로 확인). 지연 없이 부하만으로도 독립 검수자가 기준 검사에서 2/15 실패를 얻었고(바쁜 반복 6개), 탐침을 붙인 실행에서 lock 요청 → 세 번째 답 → lock 콜백 순서와 `blog-sync.js`의 확인 호출을 기록했다.
      - 위 총괄 가설(가짜 시계가 새어 열기 예산을 넘김)은 반증됐다. 멈춘 시계는 실제 1.5초 동안 0 ms 움직였고, 예산 초과를 일부러 만들면 확인이 6개가 되고 앱이 더 늦게 열린다.
      - 고친 것: `tests/daily-entry-browser.cjs`의 `answerAfter`가 시계를 옮기기 전에 지금 기한인 타이머를 돌리고(`runFor(0)`), 페이지가 요청한 Web Lock이 모두 응답될 때까지 기다린다. 단언·제한시간은 그대로다. 고친 검사는 같은 지연에서 종료 0이고(158에서 0/40, 153에서 0/10 실패), 변이 6종(열기 예산 10초 고정, 나가 있는 확인 공유 제거, 열기가 세 번째 답 뒤 한 번 더 물음 두 가지, shell이 끝에 한 번 더 물음, BlogSync 회차가 두 번 확인)을 모두 종료 1로 잡는다.
      - 남는 한계: 고침은 "지금 기한인" 타이머만 덮는다. 앱이 첫 회차를 0 ms가 아닌 지연(12초 구간 안)으로 걸게 바뀌면 같은 경합이 돌아온다(검수 MINOR-1, 그때는 시계를 옮긴 뒤에도 lock 응답을 한 번 더 기다린다). 콜백 없이 끝난 lock 요청(중단·거절)은 "미응답"으로 남아 120초 뒤 메시지와 함께 실패한다(검수 MINOR-2, 이 check에는 그런 요청이 없다).
- 기본값을 시도하던 판에서 본 것 하나를 미해결로 남긴다. `writing-sync`의 `account switch rejects held draft response…`가 한 번 실패했다(부하 8.3, `page.goto: Navigation to "…/login.html?next=index.html" is interrupted by another navigation to "…/index.html"`). 다시 돌린 3회와 철회한 판의 실행은 통과했다. 로그아웃 뒤 앱의 이동과 검사의 `goto`가 겹친 것으로 보이지만 재현하지 못했다.
- `npm run check`, `node scripts/check-markdown-links.cjs`, `npm test`(2898건)는 종료 코드 0이다.
- Docker 전용 18개는 돌리지 못했다. 그중 `publish-recovery`·`integrated-release`만 기준과 다르다(`{ instantScroll: true }`).
