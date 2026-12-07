# 브라우저 판에 기댄 검사: news-wide-search의 끌려 올라간 스크롤과 `scrollend` (2026-12-02)

- 대상: `tests/news-wide-search-browser.cjs`의 `a page pulled up by a shorter document during the screen's own move (scroll, no scrollend) leaves no claim…` (W4 재검수 N-1, [W4 보고](../notion-w4-report.md)).
- 증상: 로컬 컨테이너에서 기준 `219cece`·`e4d4a9e` 모두 종료 코드 1. `the pull-up ended with a scroll and no scrollend: scroll@729 end scroll@0 end`. 같은 커밋의 CI는 녹색이었다.
- 판정: **원인 확인. 검사가 브라우저 판의 동작을 사실로 단언했다. 앱 결함이 아니다.** 검사만 고쳤다.

## 원인

- 문서가 짧아져 스크롤 위치가 끌려 올라갈 때 `scrollend`가 나오는지는 브라우저 판에 따라 다르다. 앱 코드가 없는 빈 페이지(높이 4000px, 내려 둔 뒤 높이를 줄임)로 확인했다.

| 브라우저 | 멈춘 상태에서 짧아짐 | 즉시 스크롤 → 두 프레임 → 짧아짐 |
| --- | --- | --- |
| Chromium 153.0.8010.12 (headless shell) | `scroll@0` | `scroll@729 end scroll@0` |
| Chrome 158.0.8127.36 (headless shell) | `scroll@0 end` | `scroll@729 end scroll@0 end` |
| Chrome 158.0.8127.36 (전체 Chrome, 새 headless) | `scroll@0 end` | `scroll@729 end scroll@0 end` |

- `html{scroll-behavior:smooth}`를 준 페이지에서도 같은 차이다.
- CI는 Playwright 1.63.0이 내려받는 Chromium 153.0.8010.12(`chromium-1243`)로 돈다. 이 컨테이너의 `/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`은 이름과 달리 Chrome for Testing 158.0.8127.36을 실행한다(감싸는 스크립트가 `real/` 아래 실행 파일을 부른다). 그래서 로컬에서만 실패했다.
- 커밋 사이 회귀가 아니다. 11-18의 `b1fb704`(이 검사가 들어온 판)도 지금 컨테이너에서 158로는 종료 코드 1, 153으로는 0이다. 글꼴·뷰포트·문서 높이는 두 실행에서 같다(같은 기계, 같은 서버).
- 저장소의 이전 검증 기록에는 153.0.8010.12만 있다. 158은 이번에 처음 나왔다. 컨테이너의 실행 파일이 언제 바뀌었는지는 확인하지 못했다.

## 앱 쪽 확인

- 앱(`assets/life/discovery-ui.js`)은 화면이 스스로 한 스크롤을 `scrollend`까지, 또는 스크롤 없이 4프레임이 지날 때까지로 본다. 끌려 올라간 뒤 `scrollend`가 오면(158) 거기서 끝나고, 오지 않으면(153) 프레임 규칙으로 끝난다. 두 경우 모두 그 뒤 스크롤은 사람의 것으로 판정한다.
- 고친 검사의 두 사례가 이를 두 브라우저에서 확인한다(아래). `scrollend`를 듣는 앱 코드는 이 한 곳뿐이다(2026-12-02 `grep`).
- `discovery-ui.js` 745행 주석의 "a clamp fires `scroll` but no `scrollend`"는 153 기준 서술이다. 앱 파일이라 이번에 고치지 않았다.

## 고친 것(검사만)

- 사례를 둘로 나눴다. 단언과 제한시간은 그대로이고, 누른 뒤 실제로 끌려 올라갔는지(`scroll` 이벤트)를 추가로 단언한다.
  - `(scroll, no scrollend)`: `담은 글`을 누른 뒤의 `scrollend`를 앱보다 먼저 건 capture 수신기로 막는다. 앱은 어느 브라우저에서나 `scroll@729 end scroll@0`을 받는다. 프레임 규칙이 모든 브라우저에서 검사된다.
  - `(the browser's own events)`: 아무것도 막지 않는다. 158에서는 `scroll@0 end`, 153에서는 `scroll@0`이다.
- 막은 `scrollend` 수와 이벤트 순서는 `report.json`의 `pullUps`에 남는다.

## 확인(이 컨테이너)

| 실행 | Chrome 158 | Chromium 153(headless shell) |
| --- | --- | --- |
| 고치기 전 해당 검사 | 종료 1 | 종료 0 |
| `b1fb704` 해당 검사 | 종료 1 | 종료 0 |
| 고친 뒤 두 사례 | 종료 0 (막은 `scrollend` 1) | 종료 0 (막은 `scrollend` 0) |
| 고친 뒤 검사 전체 | 종료 0 (33/33) | 종료 0 (33/33) |
| 변이: 앱의 프레임 규칙 제거(`ownFrame`의 `ownMoving = false` 삭제) | 종료 1: 막은 사례 실패, 그대로 둔 사례 통과 | 종료 1: 두 사례 모두 실패 |

- 내 검사는 한 번에 하나씩 돌렸다. 검사 전체 실행 두 번은 다른 세션의 검사와 겹쳤다(1분 부하 8–9).
- 변이 결과가 막는 사례가 필요한 이유다. 158에서 브라우저의 `scrollend`가 판정을 끝내 주므로, 막지 않으면 프레임 규칙이 빠져도 검사가 통과한다.
- 153은 전체 Chrome이 아니라 headless shell로 돌렸다(이 컨테이너에 153 전체 Chrome이 없다). CI의 실행 방식(전체 Chromium 153, headless)과 같지 않다. CI 결과는 이 브랜치에서 아직 돌지 않았다.

## 남은 일

- 이 컨테이너의 로컬 실행은 CI와 다른 브라우저 판(158)으로 돈다. 실행 기록에는 경로 이름이 아니라 `browser.version()`을 적는다. CI와 같은 판으로 견줄 때는 `/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell`(153.0.8010.12)을 쓸 수 있다.
- 다른 검사가 153과 158의 차이에 기대는지는 조사하지 않았다. 같은 날 158로 돌린 등록 브라우저 검사 194개 실행 중 이 검사만 이 차이로 실패했다.

## 후속(2026-12-07): 브라우저 쪽 변경의 출처

주간 점검 6회차에서 두 판의 차이를 만든 변경을 찾았다. Chromium 커밋 5df6fb0767 "Fire scrollend event after layout scroll clamping and anchoring"(crbug 482681552)이 레이아웃 변화로 스크롤이 고정·앵커 조정될 때에도, 진행 중인 애니메이션·제스처가 없으면 `scrollend`를 보내게 했다. 첫 판은 156.0.8070.0이다. 그래서 CI의 153은 보내지 않고 로컬의 158은 보낸다.

- 출처: https://chromiumdash.appspot.com/fetch_commit?commit=5df6fb0767afb2d104a9d5a8aa4172775ef3f75f , https://chromium-review.googlesource.com/c/chromium/src/+/8428159 (확인일 2026-12-07)
- 한계: 커밋 메시지와 chromiumdash의 판 정보로 확인했다. diff는 읽지 못했고, 되돌림 커밋은 제목 검색으로만 찾아봤다(없음). Safari의 같은 동작은 공식 기록을 찾지 못했다.
- CI의 Playwright 1.63.0은 Chromium 153이라 156 이후 동작을 돌리지 못한다. 검사는 `scrollend`를 막은 경우와 그대로 둔 경우를 모두 단언하므로 CI 판을 올려도 그대로 쓸 수 있다.
