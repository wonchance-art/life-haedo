# 주간 기술 동향 점검

매주 월요일 09:37 KST에 총괄 세션이 공식 출처를 확인하고, 이 앱(빌드 없는 GitHub Pages, Mac·iPad·iPhone) 기준으로 "적용 필요 / 관찰 / 무관"을 판정해 회차별로 기록한다. 적용 필요 항목은 작업 지시서 → 독립 검수 → CI → 병합·배포 관문을 따른다. 새 기능·외부 전송·삭제·권한 완화는 소유자 승인 뒤에만 한다.

**정정(2026-12-02):** 2회차·5회차의 supabase-js 2.119.0 판정("global 로그아웃 수정이라 해당 없음, 앱은 `scope: 'local'`만 사용")은 틀렸다. 같은 변경(auth-js PR #2786)이 `scope: 'local'`의 순서도 바꿨다: 로컬 세션 제거와 `SIGNED_OUT` 통지가 서버 폐기 요청보다 먼저다. 개인 화면의 `SIGNED_OUT` 처리기가 그 시점에 `login.html`로 보내, 그대로 올리면 로그아웃이 `index.html`에 닿지 못하고 폐기 요청이 잘렸다(`life-sync-browser` 실패로 드러남). 12-02 갱신에서 `assets/platform-auth.js`를 함께 고쳤다. **교훈:** 릴리스 노트의 요약 문장이 아니라 판 사이의 소스 차이를 앱의 호출 인자와 대조한다. 동작 순서 변경은 "보안 표시 없음"이어도 적용 전에 등록 검사로 확인한다.

**보안 권고 확인 절차(3회차 추가):** OSV 일괄 조회 0건은 안전 근거가 아니다. 3회차에 DOMPurify GHSA-qm7q·fast-xml-parser GHSA-7cfw가 OSV에 아직 없었고 각 저장소 Security 탭에만 있었다. 동봉·Edge 의존성마다 **GitHub 저장소 Security 탭(advisories)** 을 함께 읽는다.

## 주간 기술 동향 점검 — 2026-12-07 (6회차)

기준: 저장소 `main` 68f6c908(`haedo-v226`, 12-03 병합 #269). 5회차 기준(53b77b1) 뒤로 앱에 들어온 것은 v225(#267: DOMPurify 3.5.0, supabase-js 2.119.2, 로그아웃 순서)와 v226(#269: 로그아웃 대기 상한 5초)이다. `supabase/functions/`와 `deno.lock`은 바뀌지 않았다. 조사 담당 셋(동봉·Edge 의존성 / 브라우저·표준 / Supabase·Anthropic)이 읽기 전용으로 조사했고, 총괄이 npm registry로 주요 판·게시일을 다시 확인했다. 확인일은 모두 2026-12-07이고, 아래에는 5회차 뒤에 생기거나 바뀐 것만 적는다.

**도구 제약:** `gh api repos/<소유자>/<저장소>/security-advisories`·`/releases`와 GitHub `releases.atom`은 이번에도 HTTP 403이다(이 세션에 연결되지 않은 저장소). 그래서 Security 탭과 릴리스 쪽은 WebFetch로 읽었다(요약을 거치므로 원문 그대로가 아닌 곳이 있다). npm registry·tarball·OSV는 열려 있어 판 사이 차이는 tarball을 풀어 `diff`로 읽었다. chromium.googlesource.com의 기록 보기는 로그인 요구로 막혀 GitHub 커밋 검색과 chromiumdash로 대신했다.

### 1. 동봉 라이브러리·Edge 의존성

| 항목 | 바뀐 점 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| DOMPurify 3.5.0(`vendor/dompurify/manifest.json:3`) | **3.5.1(12-02).** `WHOLE_DOCUMENT` 오류 3건, `body`·`html` 노드 입력의 루트 처리, `IN_PLACE`의 `<selectedcontent>` 보강이다. 보안 수정 표기와 새 권고는 없다(Security 탭 맨 위는 11-23 GHSA-hrxw 그대로) | 유일한 호출 `assets/life/source-markdown.js:192`는 문자열 입력 + `RETURN_DOM_FRAGMENT`다. `dist/purify.js` 차이를 읽었고, 돌려주는 fragment는 두 판에서 같다. `IN_PLACE`·`WHOLE_DOCUMENT`·`SAFE_FOR_TEMPLATES`·`addHook`은 `assets/`에서 0건이다 | 관찰(다음 vendor 갱신 후보 3.5.1, 보안 사유 없음) | https://github.com/cure53/DOMPurify/releases , https://github.com/cure53/DOMPurify/security/advisories |
| supabase-js 2.119.2(`vendor/supabase/README.md:1`) | 2.120.0(11-30) 뒤로 새 판이 없다. 하위 패키지 `src` 차이: auth-js는 주석과 SIWS 메시지 한 글자, supabase-js는 `global.clientInfo` 옵션 추가, postgrest-js는 주석, storage-js·realtime-js·functions-js는 판 상수뿐이다. `_signOut`·세션·갱신 코드는 그대로다. Security 탭 0건 | 앱의 `createClient`(`assets/platform-auth.js:211`)는 `global.headers`만 넘긴다. `clientInfo`·web3 로그인은 0건이다 | 관찰(갱신 사유 없음) | https://github.com/supabase/supabase-js/releases |
| @tiptap/* 3.32.2, prosemirror-view 1.42.9 외(`vendor/tiptap/package-lock.json`) | tiptap은 3.35.1 그대로다. **prosemirror-view 1.44.1(12-04):** "Safari에서 Enter로 조합을 확정할 때의 키 이벤트 순서 우회를 복구(1.43.0에서 멈췄음)", "단순 터치 탭이 클릭 처리를 다시 실행(1.43.0에서 멈췄음)", 문단 사이 클릭 선택 수정. prosemirror-transform 1.12.8·prosemirror-history 1.5.3(12-04)도 나왔다. 새 권고는 없다 | 번들은 아직 화면에 연결되지 않았다(B2 대기). 동봉판 1.42.9는 1.43.0 이전이라 두 회귀가 없다. **5회차 총괄 결정의 하한 "1.44.0 이상"은 두 회귀(Safari 한글 조합 뒤 Enter, 터치 탭)를 안은 판을 허용한다.** 아래 총괄 판정에서 1.44.1로 올린다 | 관찰(B2 연결 때 하한 1.44.1) | https://prosemirror.net/docs/changelog/ , https://registry.npmjs.org/prosemirror-view |
| undici 7.30.1(`haedo-naver-blog`·`haedo-discovery-private` `deno.lock`, `tests/fixtures/naver-extractor/package-lock.json`) | **7.30.4(12-04)가 권고 13건을 고쳤다**(High 7, Medium 4, Low 2: 리다이렉트의 TLS `servername` 재사용, HTTP/1.1 응답 해석기 단언 실패, 캐시 인터셉터 등). 7.30.5(12-04)는 RISC-V SIMD 끄기뿐이고 npm `seven` 태그가 가리킨다. 잠긴 7.30.1은 권고 범위 안이다. OSV에는 이 권고들이 없다(404) | 취약 조건은 모두 undici 클라이언트로 요청을 보낼 때다. 두 함수는 `npm:cheerio@1.2.0/slim`만 불러오고(`haedo-naver-blog/index.ts:5`, `haedo-discovery-private/index.ts:4`), cheerio 1.2.0의 `slim.js`에는 undici import가 없다. `supabase/functions`·`assets`의 직접 사용은 0건이다 | 관찰(다음 Edge 배포 때 lock 목표를 7.30.2에서 **7.30.5**로) | https://github.com/nodejs/undici/security/advisories , https://registry.npmjs.org/undici |
| **cheerio 전이 의존성(새 항목):** domutils 3.2.2, dom-serializer 2.0.0, css-what 6.2.2(두 `deno.lock`, naver-extractor lock) | **12-02~12-03 권고 11건.** domutils 6건(깊게 중첩된 문서에서 `find()`·`findAll()` 2차 시간, `findOne()`·텍스트 추출 스택 넘침, `getFeed()` 증폭 등), dom-serializer 2건(약 6,000단 중첩에서 `render()` 스택 넘침, `noscript` 등의 텍스트가 이스케이프 없이 직렬화), css-what 3건(공격자가 선택자 문자열을 넣을 때). 패치는 domutils 4.1.0, dom-serializer 3.1.2, css-what 8.1.0에만 있고, cheerio 1.2.0의 범위(`domutils ^3.2.2`, `dom-serializer ^2.0.0`)로는 받을 수 없다. cheerio 최신은 1.2.0(01-23) 그대로다 | 두 함수는 외부 HTML을 이 경로로 해석한다(`haedo-naver-blog/extractor.mjs:92-133`, `haedo-discovery-private/article-intake.mjs:183-203`). 선택자는 모두 코드에 고정돼 있고 `getFeed()`는 쓰지 않는다. `.html()` 결과는 `htmlText`가 다시 해석해 글자만 돌려주므로 직렬화 권고의 조건(결과를 HTML로 표시)에 닿지 않는다. **총괄 로컬 실험(Node 22.23.5, 저장소의 cheerio 1.2.0 `/slim`, 두 해석기 직접 호출):** 1,000단은 정상(45ms), 6,000단·20,000단은 `RangeError`로 끝난다(41ms·965ms), **100,000단(1.1 MiB)은 `RangeError`까지 약 25초가 걸린다.** 입력 상한(4 MiB·2 MiB) 안에서 가능한 깊이다. 남는 영향은 조작된 문서 한 건의 가져오기가 실패하거나 Edge CPU 한도에 걸리는 것이다. 입력은 소유자가 고른 네이버 블로그와 고정된 출처(MIT News·출판사 RSS)의 글이다 | 관찰(패치 경로 없음. 아래 총괄 판정 2번) | https://github.com/fb55/domutils/security/advisories , https://github.com/cheeriojs/dom-serializer/security/advisories , https://github.com/fb55/css-what/security/advisories |
| js-yaml 5.5.0(`vendor/js-yaml/manifest.json:3`) | **5.5.1(12-06)과 GHSA-2xrw-5p2q-h55j(High, 12-06).** 권고 대상은 3.x(3.15.3 미만)·4.x(4.3.3 미만)의 `load`다(시퀀스 키에 같은 별칭을 반복하면 힙 고갈). 권고문은 5.x 기본 설정은 해당하지 않고 `legacyMapTag`를 켜면 같은 동작이라고 적는다. 5.5.1은 그 경우를 20개·256자로 자르고 `...` 뒤 같은 줄 내용을 거절한다. OSV에는 없다(404) | 호출은 `assets/life/source-markdown.js:59-67` 한 곳이다. `JSON_SCHEMA.withTags(yaml.realMapTag)`라 `legacyMapTag`가 아니고, `maxAliases: 0`에 별칭·앵커·태그가 있는 이벤트는 `load` 전에 거절한다(`:63-66`). 입력 상한은 64 KiB다. `dump` 호출은 0건이다 | 무관(보안) / 관찰(다음 vendor 갱신 후보 5.5.1) | https://github.com/nodeca/js-yaml/security/advisories/GHSA-2xrw-5p2q-h55j |
| fast-xml-parser 5.12.1(`haedo-rss/vendor`) | 새 판·새 권고 없음. 전이 의존성 xml-naming 0.3.1(11-27, lock은 0.3.0)이 `nmTokens` 정규식 역추적을 고쳤다 | fast-xml-parser는 xml-naming의 `qName`만 DOCTYPE 해석에서 쓰고, 앱은 해석 전에 `<!DOCTYPE`을 거절한다(`haedo-rss/feed.mjs:86`, `haedo-news-wide/xml.mjs:49`) | 무관 | https://github.com/NaturalIntelligence/fast-xml-parser/security/advisories |
| Quill 2.0.3, markdown-it 15.0.3, idb 8.0.3, fflate 0.8.3, Pretendard 1.3.9, cheerio 1.2.0, daisyUI 5.7.16, lucide-static 1.51.0 | 새 권고 없음. lucide-static만 1.88.0(12-05, 아이콘 추가)까지 나왔다 | 5회차 판정 유지 | 무관 | npm registry, 각 저장소 Security 탭 |
| Playwright 1.63.0(`tests/browser-ci/package.json:9`, CI 검사 도구) | 1.65.2(12-01, Chromium 159.0.8154.6). 1.64.1이 Chromium 156(아래 `scrollend` 변경의 첫 판)을 싣는다 | 배포물에 들어가지 않는다. CI는 Chromium 153이라 156 이후 동작(고정 뒤 `scrollend`)을 돌리지 못한다. 해당 검사는 두 경우를 모두 단언한다(`tests/news-wide-search-browser.cjs:770`) | 관찰(CI 판올림은 따로 정한다. 올리면 등록 브라우저 검사 전체를 다시 돌려야 한다) | https://registry.npmjs.org/playwright |

### 2. Safari·WebKit·Apple

| 항목 | 바뀐 점 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| Apple 보안 릴리스 | 11-30 이후 새 항목은 12-02 HomeView 27.2.2(CVE 없음) 하나다. iOS·iPadOS·macOS는 27.2.1(11-09)이 그대로 최신이다 | — | 무관 | https://support.apple.com/en-us/100100 |
| **Safari 27.3: 정식 출시되지 않았다** | iOS·iPadOS·macOS 27.3 **beta 3**(11-30)이 올랐다. RC·정식은 없다. Safari 릴리스 노트 JSON은 "Beta" 제목과 Last-Modified 11-14 그대로다. OS beta 3 노트의 WebKit 항목은 macOS의 앱 제어 권한 관련 수정(192510863) 하나다 | `color-scheme: light` 그대로(`assets/app.css:3`, `assets/life/ui.css:4`) | 관찰(정식 출시 대기) | https://developer.apple.com/news/releases/rss/releases.rss , https://developer.apple.com/tutorials/data/documentation/safari-release-notes/safari-27_3-release-notes.json |
| Safari Technology Preview·WebKit 블로그 | STP 257(11-18)과 WebKit 글 11-18이 여전히 마지막이다 | — | 무관 | https://webkit.org/feed/ |

### 3. Chromium

| 항목 | 바뀐 점 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| **Chrome 158 stable 158.0.8127.107/.108(데스크톱 12-01)** | **보안 수정 229건: Critical 21, High 182, Medium 21, Low 5.** "in the wild" 문장은 없다. IndexedDB(Critical CVE-2026-141839), ServiceWorker(High 5건), CacheStorage, Editing(Critical), Navigation(Critical), Layout(Critical) 등 앱이 쓰는 기능의 구성요소가 들어 있다. Extended Stable 156.0.8078.129(12-01)는 151건이다 | 모두 브라우저 쪽 결함이라 앱 코드로 막을 수 없다. 소유자 Mac Chrome 업데이트 몫이다. iPad·iPhone Chrome은 WebKit이라 해당하지 않는다 | 관찰(소유자: Mac Chrome 158.0.8127.107 이상) | https://chromereleases.googleblog.com/2026/12/stable-channel-update-for-desktop.html |
| Chrome 159: 정식 stable 전(일정 12-08) | early stable 159.0.8154.58/.59(12-02, 일부 사용자)와 iOS 159.0.8154.57(12-02, 보안 항목 표기 없음)만 나왔다. chromestatus 159 목록은 5회차와 같은 14건이다 | 대조 결과 닿는 것이 없다(`AccentColor` 시스템 색·`cssRules`·`scroll-snap`·SW `addRoutes`·Sanitizer 모두 0건) | 무관(정식판은 다음 회차) | https://chromereleases.googleblog.com/2026/12/early-stable-update-for-desktop.html , https://chromestatus.com/api/v0/features?milestone=159 |
| **`scrollend`와 스크롤 고정: 156에서 바뀌었다(12-02 기록의 원인 확정)** | Chromium 커밋 5df6fb0767 "Fire scrollend event after layout scroll clamping and anchoring"(crbug 482681552). 레이아웃 변화로 스크롤이 고정·앵커 조정될 때 `scroll`만 보내던 것을, 진행 중 애니메이션·제스처가 없으면 `scrollend`도 보낸다. 첫 판은 156.0.8070.0이다. 되돌림 커밋은 제목 검색으로 찾지 못했다 | `assets/life/discovery-ui.js:745-746`의 주석("Chromium 153 sends none, Chrome 158 does")과 맞는다. 앱은 양쪽을 처리한다(`:754`, `:2069`). 코드 변경은 필요 없다. [12-02 기록](../design-review/ci-failures/2026-12-02-news-wide-scrollend.md)에 출처를 덧붙였다 | 관찰(원인 확정) | https://chromiumdash.appspot.com/fetch_commit?commit=5df6fb0767afb2d104a9d5a8aa4172775ef3f75f , https://chromium-review.googlesource.com/c/chromium/src/+/8428159 |
| CI 153과 로컬 158 사이의 그 밖의 차이 | 154: `AbortController` 사유를 Response·스트림에도 전달. 156: IndexedDB SQLite 백엔드(새 저장소만, 단계 배포). 157: WebSocket 페이지의 bfcache 진입 | `abort()`는 모두 사유 없이 부른다. WebSocket·Realtime은 0건이다. IndexedDB는 `assets/life/storage.js:304` 한 곳에서 연다. 로컬 158의 새 프로필은 SQLite 백엔드일 수 있다(켜져 있는지는 확인하지 못함) | 관찰(IndexedDB 시간·순서에 기대는 검사가 한쪽에서만 실패하면 이 차이부터 본다) | https://chromestatus.com/api/v0/features?milestone=154 , https://chromestatus.com/api/v0/features/5161589557821440 |

### 4. Supabase

| 항목 | 바뀐 점 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| Auth | 정식 판은 v2.199.0(11-25) 그대로다. v2.199.1-rc(12-02·12-04)의 내용은 MFA 마지막 인증 수단 제거 방지 하나다 | `assets/`의 `mfa`·`aal`은 0건이다 | 무관 | https://github.com/supabase/auth/releases |
| Storage v1.101.2–v1.104.3(11-30~12-04) | S3 `If-None-Match` 준수, JWKS 캐시 무효화, imgproxy v4(1.104.0), **서명 URL 토큰에 `exp` 필수(1.104.1)**, 그 밖은 성능·큐 관리다. Breaking·보안 표시는 없다 | 앱은 `upload`·`download`·`remove`만 쓴다(`assets/life/blog-remote.js:296,308,328,349` 등). Edge 함수는 `/storage/v1/object/…`만 쓴다. `createSignedUrl`·`object/sign`·`render/image`는 0건이다 | 무관 | https://github.com/supabase/storage/releases |
| PostgREST v16.7(12-05) | `PGRST205` 오류에서 `hint`를 뺐다. `Retry-After`가 항상 `0`이던 문제를 고쳤다 | 앱은 `error.code`만 비교하고 `hint`를 읽지 않는다. `retry-after`를 읽는 곳은 네이버 응답용 한 곳뿐이다(`haedo-naver-blog/harvest-network.mjs:7`) | 무관 | https://github.com/PostgREST/postgrest/releases/tag/v16.7 |
| Edge Runtime 1.81.0(12-04) | worker 재사용 여부 노출 하나다. Deno 판올림은 없다 | 앱 함수는 worker를 직접 만들지 않는다 | 무관 | https://github.com/supabase/edge-runtime/releases |
| 보안 권고·Changelog·레거시 키 | 11-30 뒤로 새 권고가 없다. Changelog 새 항목은 Data API의 ES256 검증 속도 개선(프로젝트 업그레이드 조건), Storage Versioning·Lifecycle(공개 알파, 버킷별로 켬), Kotlin SDK v4다. 레거시 키 문구는 "early 2027" 그대로다. Auth 옛 세션 무효화(v2.198.0)의 호스팅 적용 공지는 여전히 없다 | 2·5회차 판정 유지 | 무관 / 관찰(유지) | https://supabase.com/changelog , 각 저장소 Security 탭 |
| **Auth 세션의 기본 수명(v226의 남은 한계에 대한 문서 확인)** | 새 변경이 아니라 문서 확인이다. "By default, it lasts indefinitely", "refresh tokens never expire but can only be used once", "all sessions are active until the user signs out". time-box·inactivity timeout·single session은 "only available on Pro Plans and up"이다. 설정을 바꿔도 세션을 바로 끊지 않고 다음 갱신 때 검사한다. JWT 만료 기본값은 1시간이고, 로그아웃이 성공해도 access token은 만료까지 유효하다. 재사용 간격 기본값은 10초다 | v226에서 로그아웃이 5초 상한에 닿으면 서버 폐기 요청이 생략·중단된다(`assets/platform-auth.js:26,411-424`). **그 세션은 설정이 없으면 서버에서 자동으로 끝나지 않는다.** 기기에는 토큰이 남지 않으므로, 로그아웃 전에 refresh token이 복사된 경우에만 쓰일 수 있다 | 관찰(소유자 결정, 아래) | https://supabase.com/docs/guides/auth/sessions , https://supabase.com/docs/guides/auth/signout |

### 5. Anthropic API

| 항목 | 바뀐 점 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| 모델 수명·요금·API 판·보존 | 변동 없음. `claude-haiku-5-5`·`claude-sonnet-5-5`는 Active, API 판은 `2026-10-21`, 요금과 보존 문서도 그대로다. Sonnet 4.5는 11-30에 퇴역했다 | 앱은 두 5.5 모델만 쓴다(`supabase/functions/haedo-ai/handler.mjs:48-49`). 단가 표(`supabase/migrations/20261104090000_life_ai_usage.sql:56-64`)와 일치한다 | 무관 | https://platform.claude.com/docs/en/about-claude/model-deprecations , https://platform.claude.com/docs/en/about-claude/pricing |
| 릴리스 노트 11-30~12-04 | Opus 4.8 fast mode 제거, Analytics·Compliance API, Bedrock Managed Agents, Terraform provider(beta), Inference hooks File checks(beta). Messages API 형식 변경은 없다 | 앱 요청은 `model`·`max_tokens`·`system`·`messages`·`output_config`뿐이다(`handler.mjs:230-258`) | 무관 | https://platform.claude.com/docs/en/release-notes/overview |
| 요금 주석 | 요금표의 Sonnet 5.5 캐시 읽기는 기본 입력가의 0.05배다(언제 바뀌었는지는 확인하지 못함) | `handler.mjs:279` 주석은 "reads 0.1x"라고 쓴다. 코드는 읽기를 1배, 쓰기를 2배로 세고(`:287`) 앱은 `cache_control`을 보내지 않으므로 과소 계상은 없다 | 관찰(다음에 `haedo-ai`를 고칠 때 주석 정정) | https://platform.claude.com/docs/en/about-claude/pricing |

### 6. 접근성·보안 표준

| 항목 | 바뀐 점 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| W3C WAI·뉴스·TR | WAI 뉴스는 11-10 글이 최신이다. TR은 Web App Manifest WD 12-04(편집성 둘), HTML-AAM 1.0 WD 12-04(날짜 입력의 ATK 매핑), Core-AAM 1.2 CRD 12-03(변경 목록 미확인)이 새로 나왔다. w3c/aria의 12-02~12-04 커밋은 image 역할의 이름 필수 명확화와 암묵적 `aria-setsize` 조건 정정이다 | manifest는 `display: standalone`과 아이콘뿐이다. `role="img"`는 모두 `aria-label`이 있다(`assets/life/discovery-ui.js:1539`, `assets/life/schedule-ui.js:152`). `aria-setsize`는 0건이다. ATK 매핑은 Apple 기기와 무관하다 | 무관 | https://www.w3.org/WAI/news/ , https://www.w3.org/TR/appmanifest/ , https://www.w3.org/TR/html-aam-1.0/ |
| OWASP | owasp.org는 "The most current released version is the OWASP Top 10 2025"라고 쓴다. 2026판·RC의 공식 언급은 없다 | — | 관찰(미확인 유지) | https://owasp.org/projects/top-ten |

### 5회차 관찰 항목 현황

- **DOMPurify 3.5.0·supabase-js 2.119.2:** v225(12-02)에서 반영했다. 그 뒤 3.5.1·2.120.0이 나왔고 둘 다 앱 호출 경로의 동작 차이가 없다.
- **tiptap·prosemirror(B2):** 미연결. 후보 판이 바뀌었다(아래 판정 1번).
- **undici lock:** 미반영(7.30.1). 목표가 7.30.5로 바뀌었다.
- **Safari 27.3·`only light`:** beta 3까지만 나왔다. 결정 시점이 오지 않았다.
- **Chrome 159 정식:** 12-08 예정. 다음 회차에 본다.
- **Auth 옛 세션 무효화(v2.198.0):** 호스팅 적용 공지는 여전히 없다.
- **`haedo-blog-publish`·`haedo-ai` 재배포:** 총괄이 운영 함수 목록을 읽기 조회했다(2026-12-07). `haedo-blog-publish` 11-05 14:48 UTC(v4), `haedo-ai` 11-04 18:27 UTC(v4)로 5회차와 같다. 재배포되지 않았다.

### 총괄 판정 (2026-12-07)

- **적용 필요:** 이번 회차에도 없다. 새 권고 가운데 앱의 실제 사용 조건에 닿는 것은 cheerio 전이 의존성의 깊은 중첩 문서뿐이고, 올릴 판이 없다.
- **관찰(다음 작업에 묶음):**
  1. **B2 판 결정 갱신(5회차 총괄 결정 3번을 대체):** B2 연결 때 tiptap 3.35 계열 최신 패치(오늘 기준 3.35.1)에 **prosemirror-view 1.44.1 이상**, prosemirror-transform 1.12.8 이상, prosemirror-history 1.5.3 이상, prosemirror-model 1.25.13 이상을 lock에 명시한다. 1.43.0·1.44.0은 쓰지 않는다(Safari 한글 조합 뒤 Enter와 터치 탭의 회귀). 소유자 결정(11-24)의 목적인 한글 조합 수정은 그대로 지킨다. B2 실기기 확인 항목에 "Safari에서 한글 조합 직후 Enter가 줄바꿈 한 번으로 끝나는지"와 "iPad·iPhone에서 탭으로 커서가 놓이는지"를 넣는다.
  2. **cheerio 전이 의존성:** 관찰로 둔다. 근거는 세 가지다. 입력이 소유자가 고른 블로그와 고정 출처의 글이다. 실패는 그 한 건의 가져오기에 그친다(예외가 잡혀 실패 상태로 기록됨, `harvest-worker.mjs:172`, `haedo-discovery-private/handler.mjs:70-71`). 고칠 판이 없다. 다만 로컬 실험에서 100,000단 문서가 약 25초를 썼으므로, **다음 Edge 배포 묶음(undici lock)에서 해석 전에 중첩 깊이를 거절하는 방어를 함께 넣을지 정한다.** 그때 확인할 것: Edge CPU 한도로 worker가 끊긴 가져오기 작업이 같은 문서를 되풀이해 잡지 않는지(임대 만료 뒤 재시도 횟수). cheerio 새 판이 먼저 나오면 그것으로 대체한다.
  3. 다음 Edge 배포 때 undici lock을 7.30.5로 올린다(직접 사용 0건이라 급하지 않다).
  4. 다음 vendor 갱신 후보: DOMPurify 3.5.1, js-yaml 5.5.1, supabase-js 2.120.0. 셋 다 보안 사유가 없어 단독 출시는 하지 않는다. `sw.js` CACHE 판올림은 통합 담당이 한다.
  5. CI의 Playwright·Chromium(1.63.0·153)은 그대로 둔다. 올리는 일은 등록 브라우저 검사 전체의 재확인이 필요한 별도 작업이다. 로컬 158과의 차이는 [12-02 규칙](../../AGENTS.md)대로 두 판에서 재현해 가른다.
  6. Safari 27.3 정식, Chrome 159 정식(12-08), cheerio 새 판은 다음 회차에 다시 본다.
- **소유자 확인·승인:**
  1. **Mac Chrome을 158.0.8127.107 이상으로 업데이트한다**(12-01 보안 수정 229건, Critical 21건). 5회차의 기준(.88)이 올랐다. iPad·iPhone Chrome은 App Store의 159.0.8154.57이 최신이다. Apple OS는 27.2.1이 그대로 최신이다.
  2. **Supabase Auth 세션 설정 결정**(대시보드 Auth → Sessions, Pro 요금제 이상에서만 가능). 지금처럼 비워 두면 로그아웃 상한에 걸려 폐기되지 않은 서버 세션이 기한 없이 남는다.
     - 비활성 만료(inactivity timeout) N: N 동안 열지 않은 기기는 다시 로그인한다. 남은 세션이 끝나는 유일한 자동 경로다.
     - 기간 제한(time-box) N: 쓰고 있는 기기도 N마다 다시 로그인한다.
     - 사용자당 세션 하나: 세 기기를 함께 쓰는 11-01 지시와 충돌하므로 권하지 않는다.
     - 요금제와 현재 값은 이 조사에서 읽지 않았다. Free 요금제면 선택지가 없고, 로드맵 12-03의 다음 묶음 3번(느린 연결에서도 폐기 요청 전달)이 유일한 보완이다.
  3. `haedo-blog-publish`·`haedo-ai` CLI 재배포(`--no-verify-jwt`)는 여전히 남은 일이다. B2 출시 전에 필요하다.
  4. Safari 27.3 정식 출시 때 `color-scheme: only light` 여부를 결정한다(4회차 그대로).

### 미검증·한계

- 권고 API와 GitHub 릴리스 API가 403이라 Security 탭·릴리스 쪽을 WebFetch 요약으로 읽었다. DOMPurify·undici Security 탭은 1~2쪽만 읽었다. 권고 본문은 일부만 읽었다(undici 14건 중 2건, domutils 6건 중 2건, css-what 3건 중 1건). 나머지는 제목과 릴리스 노트로 판단했다.
- OSV에는 undici 12-04 권고, js-yaml GHSA-2xrw, fast-xml-parser GHSA-g62r가 없다(404). 일괄 조회 0건은 이번에도 안전 근거가 아니다.
- 깊은 중첩 실험은 Node 22에서 두 해석기를 직접 부른 것이다. 실제 Edge 런타임(Deno)의 스택 깊이·CPU 한도, worker가 끊긴 뒤 가져오기 작업의 재시도 동작은 확인하지 않았다.
- prosemirror-view 1.44.1의 Safari 한글 조합 + Enter 동작은 소스 차이로만 읽었다. 실기기 확인은 B2 때 한다.
- js-yaml 5.5.1의 `...` 거절이 앱 화면에 내는 차이는 실행으로 확인하지 않았다.
- supabase-js UMD 산출물끼리는 압축 때문에 직접 대조하지 못했고, 하위 패키지 `src`와 의존성 범위로 대신 확인했다.
- Chrome 158.0.8127.109(12-02)는 chromiumdash에만 있어 변경 내용을 확인하지 못했다. `scrollend` 커밋의 되돌림 여부는 제목 검색으로만 확인했고 diff는 읽지 못했다. Safari가 스크롤 고정 뒤 `scrollend`를 보내는지는 공식 기록을 찾지 못했다.
- 운영의 Auth 세션 설정·요금제·호스팅 판·S3 프로토콜 상태는 읽지 않았다. 총괄은 함수 목록과 배포 시각만 읽었다.
- Sessions 문서는 WebFetch 요약과 문서 검색 도구의 원문 사이에 문장 차이가 있었다. 위 인용은 문서 검색 도구의 원문 기준이다.

### 자가개선 (지난 주 작업)

- **지시서에 확인하지 않은 가정을 사실처럼 썼다(두 번):** 12-03 지시서의 "상한 뒤 정리가 SDK 세션 잠금 뒤에서 멈춘다"와 "가짜 시계가 새어 열기 예산을 넘겼다"는 둘 다 틀렸고 작업자가 코드와 실행으로 바로잡았다. → `AGENTS.md` 운영에서 배운 점에 한 줄(2026-12-07): 지시서의 원인·내부 동작 서술은 확인한 것과 가정을 구분해 적고, 작업자는 가정부터 확인한다.
- **공용 검사 도우미의 기본값 변경:** 검수 두 회차에서 각각 새 누락이 나와 철회했다. 규칙은 12-02에 넣었고, 이번에 그 문장을 줄였다.
- **검사마다 다른 기본 주소:** 서버를 4173에 띄우고 기본 주소가 4184인 검사 7개를 돌려 전부 `ERR_CONNECTION_REFUSED`가 났다. 5회차의 "서버 없이 돌린 검사"와 같은 종류인데, 그때의 방지책은 저장소 밖 스크립트라 이번 경우를 막지 못했다. → `README.md`의 브라우저 검사 줄에 "`BASE_URL`을 생략하지 않는다, 전부 연결 거부인 출력은 검사 결과가 아니다"를 넣었다.
- **작업자의 환경 서술을 그대로 받지 않기:** 작업자가 "로컬에는 158만 있다"고 보고했으나 153 실행 파일이 있었다. 검수자와 통합 확인은 153으로 돌렸다. 추가 규칙은 없다(12-02 규칙 "실제 브라우저 판 기록, 두 판에서 재현"이 이미 있다). 지시서에 두 실행 파일 경로를 적는다.
- **5회차 판정의 빈틈이 이번에 드러났다:** 5회차 총괄 결정 "prosemirror-view 1.44.0 이상"은 릴리스 노트의 수정 항목만 보고 정했고, 그 판이 1.43.0의 회귀를 안고 있는지는 보지 않았다. 12-04의 1.44.1 노트가 알려 줬다. → 아직 연결하지 않은 라이브러리의 판 결정은 "착수 때의 최신 패치"로 적고 특정 하한을 근거로 삼지 않는다. 착수 때 그 판 뒤의 수정 노트(회귀 표시)를 다시 읽는다.

## 주간 기술 동향 점검 — 2026-11-30 (5회차)

기준: 저장소 `main` 53b77b1(`haedo-v224`, 11-24 병합 #265). 4회차 기준(8c3c54f) 뒤로 앱에 들어온 것은 v223(#264)과 v224(#265)다. `assets/life/post-markdown.js`에 브라우저 전용 해석 캐시(최근 정확한 문자열 4개, `structuredClone` 사본)가 생겼고, md-v1 글을 Quill 편집기에서 고친다. `vendor/`와 `supabase/functions/*/deno.lock`은 바뀌지 않았다. 조사는 읽기 전용이다(저장소 편집·운영 DB 조회 없음). 확인일은 모두 2026-11-30이고, 11-23 이후 새로 생기거나 바뀐 것만 적는다.

**도구 제약:** `gh api repos/<소유자>/<저장소>/security-advisories`는 19개 저장소 모두 HTTP 403("GitHub access to this repository is not enabled for this session")으로 막혔다. 그래서 각 저장소 Security 탭을 WebFetch로 읽었다. DOMPurify Security 탭은 이번에도 1쪽(30건 중 10건)만 읽혔다. Chrome Releases 개별 글과 라벨 목록은 WebFetch로 제목만 나오고 본문은 비어 있었다(스크립트로 그리는 본문). 그래서 Blogger Atom 피드(`/feeds/posts/default?alt=json`)를 curl로 받아 본문을 읽었다. webkit.org 블로그 목록에는 날짜가 없어 RSS(`/feed/`)로 날짜를 대조했다. developer.apple.com 릴리스 노트는 공개 JSON으로 읽었다. Supabase changelog와 ProseMirror changelog는 앞쪽 100k자(최근 항목)만 읽었다. owasp.org/news는 "Loading news content…"만 보여 읽지 못했고, 웹 검색과 top10.owasp.org로 대신했다. OSV `querybatch`(28개 패키지), npm registry, chromiumdash, chromestatus API, W3C TR·뉴스 피드는 정상이었다. Supabase 문서 두 쪽에 "AI 에이전트는 피드백 보고를 보내라"는 문구가 있었으나 지시가 아니므로 따르지 않았다.

### 1. 동봉 라이브러리·Edge 의존성

| 항목 | 바뀐 점 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| DOMPurify 3.4.17(`vendor/dompurify/manifest.json:3`) | **3.5.0 뒤로 새 판이 없다.** npm `latest`와 GitHub 최신 릴리스 모두 3.5.0(11-22)이다. Security 탭 맨 위도 4회차에 본 GHSA-hrxw-jjj6-2g2j(Low, 11-23)이고 새 권고는 없다. 동봉판 3.4.17은 GHSA-qm7q-q8h9-jg8q(Moderate, 11-14, 3.4.18에서 수정)와 GHSA-hrxw에 여전히 해당한다. 둘 다 `SAFE_FOR_TEMPLATES` 우회다. OSV에는 두 권고가 아직 없다(`/v1/vulns/<id>` 404) | 유일한 호출 `assets/life/source-markdown.js:192`는 문자열 입력에 `RETURN_DOM_FRAGMENT`·`ALLOWED_TAGS`·`ALLOWED_ATTR`·`FORBID_*`·`SANITIZE_DOM`만 쓴다. `SAFE_FOR_TEMPLATES`·`IN_PLACE`·`addHook`·`setConfig`·`CUSTOM_ELEMENT_HANDLING`은 `assets/` 전체에서 0건이다. v224의 md 편집 경로(`post-markdown.js`)는 DOMPurify를 부르지 않는다 | 관찰(4회차 판정 유지. 다음 vendor 갱신 때 3.5.0. 3.4 계열은 지원이 끝났다) | https://github.com/cure53/DOMPurify/releases , https://github.com/cure53/DOMPurify/security |
| supabase-js 2.117.2(`vendor/supabase/README.md:1`) | 2.119.2(11-19) 뒤로 새 판이 없다. Security 탭 권고는 0건이다. auth-js·storage-js도 2.119.2가 최신이다 | 4회차 판정 유지(Storage 경로는 UUID·해시·고정 접두사). 2.119.0의 "global 로그아웃 실패 때 로컬 세션을 지우던 문제" 수정도 해당하지 않는다. 앱의 `signOut`은 모두 `scope: 'local'`이다(`assets/platform-auth.js:374,394`, `assets/life/remote.js:175`) | 관찰(다음 vendor 갱신 후보) | https://github.com/supabase/supabase-js/releases , https://github.com/supabase/supabase-js/security |
| @tiptap/* 3.32.2, prosemirror-view 1.42.9 외(`vendor/tiptap/manifest.json`) | **tiptap 3.35.1(11-27):** Android에서 포커스 직후 Backspace의 선택 오류를 고쳤다. `extension-list`가 "Dr."·"Ms." 같은 경칭을 번호 목록 표지로 보지 않는다. RubyText 확장의 안전하지 않은 HTML 해석을 고쳤다(GHSA·심각도 표기 없음). `@tiptap/markdown`은 표지 안쪽 공백을 밖으로 옮긴다. **prosemirror-view 1.43.1(11-23):** 바로 바깥에서 들어올 때 내용 있는 인라인 노드 안쪽으로 선택을 맞춘다. 편집 불가 편집기에서 끌어 선택하던 문제를 고쳤다. **1.44.0(11-24):** Safari에서 포커스 없는 편집기의 커서 자리를 누르면 선택이 문서 처음으로 가던 문제를 고쳤다. 줄바꿈 지점 클릭 때 커서 쪽을 바로 잡고, `posAtCoords`가 affinity를 돌려준다. Security 탭의 새 권고는 없다(마지막 09-04). `@tiptap/pm` 3.35.x는 `prosemirror-view: ^1.42.6`이라 lock이 없으면 판이 떠다닌다 | 번들은 여전히 화면에 연결되지 않았다. HTML·`sw.js`의 참조는 0건이고, 참조는 `tests/post-markdown-editor-browser.cjs:15`뿐이다. 동봉 번들에는 RubyText·`@tiptap/markdown`이 없다(`vendor/tiptap/package.json` 의존성 13개). 앱의 번호 목록 입력 규칙은 `/^(1)\.\s$/`로 따로 정한다(`assets/life/post-markdown-editor.js:130`). Backspace 수정은 Android 전용이다. **1.44.0의 Safari 선택 수정은 iPad·iPhone·Mac Safari에 바로 해당한다.** 1.43.0이 마우스 선택을 라이브러리가 직접 처리하도록 바꾼 뒤의 후속 수정이기 때문이다 | 관찰(B2 연결 때. 소유자 결정(11-24, 로드맵 결정 3)은 "3.35.0"이다. 총괄 판단 후보: patch 판인 3.35.1과, lock에 prosemirror-view **1.44.0**을 명시. iPad 터치 선택·한글 조합 회귀 확인) | https://github.com/ueberdosis/tiptap/releases , https://prosemirror.net/docs/changelog/ , https://github.com/ueberdosis/tiptap/security |
| undici 7.30.1(`haedo-naver-blog`·`haedo-discovery-private` deno.lock) | 11-05 뒤로 새 권고가 없다(Security 탭 최신 11-05). 7.x 최신은 여전히 7.30.2다(npm `seven` 태그). 8.14.0(11-27)은 다른 계열이다 | 2회차 판정 유지(cheerio `/slim`만 쓰고 undici 직접 사용 0건). 두 lock은 아직 `undici@7.30.1`이다 | 관찰(다음 Edge 배포 때 lock 7.30.2) | https://github.com/nodejs/undici/security , https://registry.npmjs.org/undici |
| fast-xml-parser 5.12.1(`haedo-rss/vendor`, `tests/fixtures/rss/package-lock.json`) | 새 판과 새 권고가 없다(최신 5.12.1, 마지막 권고 11-13 GHSA-g62r·GHSA-7cfw). 두 권고 모두 OSV에는 아직 없다(404) | 저장소는 반영 완료다(719224f) | 무관 | https://github.com/NaturalIntelligence/fast-xml-parser/security |
| Quill 2.0.3(`vendor/quill/UPSTREAM.json`) | 새 판과 새 권고가 없다. Security 탭 0건, OSV에는 GHSA-v3m3-f69x-jf25(패치 없음)와 번들 lodash-es 2건만 있고 모두 이전 회차에 본 것이다 | **v224부터 md-v1 글도 Quill에서 고치므로 다시 대조했다.** HTML 내보내기(`getSemanticHTML`·`getHTML`·`dangerouslyPasteHTML`)는 `assets/`에서 0건이다. 편집기 `formats` 목록(`assets/life/photo-post-ui.js:3109`)에 formula·video가 없다. 1회차 판정이 그대로 맞다 | 무관(감시) | https://api.osv.dev/v1/vulns/GHSA-v3m3-f69x-jf25 , https://github.com/slab/quill/security |
| markdown-it 15.0.3, js-yaml 5.5.0, idb 8.0.3, fflate 0.8.3, Pretendard 1.3.9, cheerio 1.2.0 | 새 판과 새 권고가 없다. Security 탭 기준 markdown-it 마지막 권고는 10-16, js-yaml 08-26, idb·fflate·cheerio 0건이다. Pretendard 최신 릴리스도 v1.3.9다 | markdown-it은 `html: true`로 쓴다(`assets/life/post-markdown.js:261`). 해당 권고 GHSA-vfgh-jcmw-g37q(Low, `html: true`의 인라인 HTML 2차 시간)는 15.0.3에서 고쳐졌고 동봉판이 15.0.3이다. v224의 해석 캐시(`post-markdown.js:371-388`)는 같은 문자열의 해석을 다시 하지 않을 뿐이고, 입력 상한 1 MiB(`LIMITS`, 256행)는 그대로다 | 무관 | npm registry, https://api.osv.dev/v1/querybatch , https://github.com/markdown-it/markdown-it/security/advisories/GHSA-vfgh-jcmw-g37q |
| lucide-static 1.51.0 → 1.84.0, daisyUI 5.7.16 → 5.8.3 | 아이콘 추가와 CSS 테마판만 나왔다. 두 저장소 Security 탭 모두 0건이다 | — | 무관 | npm registry, https://github.com/lucide-icons/lucide/security , https://github.com/saadeghi/daisyui/security |

### 2. Safari·WebKit·Apple

| 항목 | 바뀐 점 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| Apple 보안 릴리스 | iOS·iPadOS·macOS는 11-09의 27.2.1 이후 새 항목이 없다. 11-16 이후 새 항목은 11-18 HomeView 27.2.1(CVE 없음) 하나다 | — | 무관 | https://support.apple.com/en-us/100100 |
| **Safari 27.3: 정식 출시되지 않았다** | 개발자 릴리스 RSS의 마지막 OS 항목은 여전히 iOS·iPadOS 27.3 beta 2 v2(11-19)와 macOS 27.3 beta 2(11-16)다. beta 3·RC는 없다. 릴리스 노트 JSON의 제목은 "Safari 27.3 Beta Release Notes"이고 Last-Modified는 11-14 그대로라 내용 변화가 없다. `color-scheme: only light`(191328852), 조합 확정 시 요소 삭제 수정(184918934), dead key `compositionend`(166881240), URLPattern SW 라우팅(183434701), IndexedDB `getAllRecords()`(181043154) 항목도 그대로다 | 앱은 여전히 `color-scheme: light`(`assets/app.css:3`, `assets/life/ui.css:4`)다. IndexedDB 새 API는 쓰지 않는다(idb 8.0.3 경유) | 관찰(정식 출시 대기) | https://developer.apple.com/news/releases/rss/releases.rss , https://developer.apple.com/documentation/safari-release-notes/safari-27_3-release-notes |
| Safari Technology Preview | 257(11-18)이 마지막이다. 258은 없고, WebKit 블로그 RSS에도 11-18 뒤의 글이 없다 | — | 무관 | https://webkit.org/feed/ |

### 3. Chromium

| 항목 | 바뀐 점 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| **Chrome 158 stable 158.0.8127.88/.89(데스크톱 11-23)** | 보안 수정 1건: **Critical CVE-2026-134401(Variations 입력 검증 미흡, Google 내부 보고)**. "in the wild" 문장은 없다. chromiumdash에는 158.0.8127.90(11-24)도 있으나 블로그 글은 없다. Extended Stable 156.0.8078.114(11-23)도 같은 CVE를 고쳤다 | 앱 코드와 무관하다. 소유자가 Mac Chrome을 쓴다면 최신 158로 업데이트한다. iPad·iPhone Chrome은 WebKit이라 해당하지 않는다 | 관찰(소유자 Mac Chrome 업데이트) | https://chromereleases.googleblog.com/2026/11/stable-channel-update-for-desktop_01734282054.html , https://chromiumdash.appspot.com/fetch_releases?channel=Stable&platform=Mac |
| Chrome 159: 정식 stable 전 | early stable이 159.0.8154.33/.34(11-24, 일부 사용자)로 올랐다. 일정표의 정식 stable은 **12-08**이다. chromestatus 159 목록에는 4회차에 적은 항목 밖에 `CSSImportRule.styleSheet`, 교차 출처 iframe 미리 렌더링, SW 정적 라우팅의 경합 취소 `TypeError` 문구, WebTransport 여러 건이 있다. 160 dev(160.0.8171.0)에는 `WebAppLaunch` 사용자 활성화, 표준 XML MIME 판정이 들어 있다 | `scrollend`(`assets/life/discovery-ui.js:742-746`), `:has()`, forced-colors, `details`/`summary`, `history.scrollRestoration`(`assets/life/ui.js:2204`), `overflow-anchor`(`assets/life/photo-post.css:105`), IndexedDB, Service Worker를 바꾸는 항목은 없다. SW 정적 라우팅(`addRoutes`)은 `sw.js`에서 0건이다. manifest는 `display: standalone`(`manifest.webmanifest:7`)뿐이고 `launch_handler`가 없다. 브라우저에서 XML을 해석하지 않는다(`DOMParser`는 `text/html` 한 곳, `assets/life/photo-post-ui.js:3263`) | 무관(12-08 정식 출시 뒤 다음 회차에 다시 본다) | https://chromereleases.googleblog.com/2026/11/early-stable-update-for-desktop_027920431.html , https://chromiumdash.appspot.com/fetch_milestone_schedule?mstone=159 , https://chromestatus.com/api/v0/features?milestone=159 , https://chromestatus.com/api/v0/features?milestone=160 |

### 4. Supabase

| 항목 | 바뀐 점 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| Auth v2.199.0(11-25) | 사용자 정의 OAuth·OIDC 제공자에 `private_key_jwt` 클라이언트 인증을 넣었다. DB 연결 풀 advisor를 뺐다. 미확인 제공자 이메일이 이미 있으면 가입이 422 `email_exists`를 돌려준다. OpenTelemetry 1.47.0(취약점 검사 지적) 갱신은 의존성 보안 수정이다. "Breaking" 표시는 없다 | 앱은 Google 제공자 `signInWithOAuth`(`assets/platform-auth.js:398`)를 쓰고 `signUp` 호출은 0건이다. 사용자 정의 OIDC 제공자도 쓰지 않는다. v2.198.0의 "AAL이 null인 옛 세션 무효화"는 이번 노트에 다시 나오지 않는다 | 무관 | https://github.com/supabase/auth/releases |
| Storage v1.99.3–v1.101.1(11-25~11-27) | 성능 개선과 관리용 기능만 있다. S3 세션 토큰 JWT 검증 캐시, SCRAM 캐시, 수명 주기 관리 엔드포인트가 들어갔다. 보안·Breaking 표시는 없다 | 앱은 표준 Storage API만 쓴다. 운영 S3 프로토콜 상태는 여전히 미확인이다 | 무관 | https://github.com/supabase/storage/releases |
| 보안 권고(Auth·Storage·PostgREST·supabase-js·Edge Runtime) | 11-23 뒤로 새 권고가 없다. Storage 마지막 권고는 11-06(GHSA-fgvp, Critical)이고 2회차에 판정했다. Auth는 03-11이고 PostgREST·supabase-js·Edge Runtime은 0건이다 | 2회차 판정 유지 | 관찰(유지) | https://github.com/supabase/storage/security , https://github.com/supabase/auth/security , https://github.com/PostgREST/postgrest/security , https://github.com/supabase/edge-runtime/security |
| PostgREST v16.6(11-16), Edge Runtime 1.79.4·1.79.5·1.80.0(11-23·11-24·11-26) | PostgREST는 Warp 500 응답을 JSON으로 고쳤다. Edge Runtime 1.79.4는 npm 가상 파일 시스템 항목을 정렬한다. 1.79.5는 릴리스 CI의 Action을 SHA로 고정했다. 1.80.0은 worker 자원 고갈·회수 이벤트와 요청 취소 사유를 보고한다. Deno 판올림은 없다 | 앱 코드 변경은 필요 없다. `npm:cheerio`를 쓰는 두 함수는 1.79.4의 npm 가상 파일 시스템 경로를 지나지만, 수정은 정렬뿐이다 | 무관 | https://github.com/PostgREST/postgrest/releases , https://github.com/supabase/edge-runtime/releases |
| Changelog | 11-18 이후 새 항목은 11-23(`supabase init`이 `config.jsonc` 생성)과 11-25(Unified Logs 저장 보기) 둘이다. Breaking·Deprecation·Security 표시는 없다 | 앱은 `supabase init`을 다시 돌리지 않는다 | 무관 | https://supabase.com/changelog |
| **레거시 키 일정 문구 변경** | API 키 문서와 이전 안내가 이제 "deprecating the `anon` and `service_role` keys in **early 2027**"라고 쓴다. 4회차의 "by the end of 2026"에서 바뀌었다. 끄기 전까지 유효하고, 끈 뒤 다시 켤 수 있다는 설명은 그대로다 | 소유자가 레거시 키를 이미 껐다(4회차 소유자 보고). Edge 함수는 `SUPABASE_SECRET_KEYS`·`SUPABASE_PUBLISHABLE_KEYS`의 `default`를 먼저 읽고 레거시 값은 대체값으로만 쓴다(`supabase/functions/_shared/supabase-keys.mjs:27-29`). 일정이 미뤄져도 할 일은 없다 | 무관(기록만) | https://supabase.com/docs/guides/api/api-keys , https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys |

### 5. Anthropic API

| 항목 | 바뀐 점 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| 모델 수명 | `claude-haiku-5-5`(2027-10-07 전에 퇴역 안 함)와 `claude-sonnet-5-5`(2027-09-28 전에 퇴역 안 함)는 변동 없이 Active다. 새 공지는 11-23의 Claude Opus 4.5(`claude-opus-4-5-20251101`, 2027-01-22 퇴역) 하나다. Sonnet 4.5는 오늘(11-30) 퇴역한다 | 앱은 두 5.5 모델만 쓴다(`supabase/functions/haedo-ai/handler.mjs:49`). 저장소 전체에서 `claude-opus-4-5`·`claude-sonnet-4-5`·`claude-3` 참조는 0건이다 | 무관 | https://platform.claude.com/docs/en/about-claude/model-deprecations |
| 요금 | 변동 없음. Haiku 5.5는 $0.10/$0.50(프롬프트 100K 토큰 초과 시 $0.50/$2.50), Sonnet 5.5는 $2/$10, `inference_geo:"us"`는 1.1배다 | 마이그레이션 단가 표(`supabase/migrations/20261104090000_life_ai_usage.sql:56-64`)와 일치한다. 앱은 `inference_geo`를 보내지 않는다 | 무관 | https://platform.claude.com/docs/en/about-claude/pricing |
| API 판 | `2026-10-21`이 여전히 최신이다 | 앱은 `anthropic-version: 2026-10-21`을 보낸다(`handler.mjs:48`) | 무관 | https://platform.claude.com/docs/en/api/versioning |
| 보존 | 변동 없음. 30일 뒤 삭제하고, 정책 위반 표시 시 최대 2년이다. 문서 최종 갱신은 2026-07-01이다. 11-23 릴리스 노트의 Enterprise Frontier Safeguards(beta, 자격 있는 조직의 ZDR)는 별도 계약 기능이다 | 첫 사용 안내 문구 결정(1회차)과 맞는다 | 무관 | https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data |
| 릴리스 노트 11-17~11-23 | Linked billing(beta, `billing_policy`), Enterprise Analytics API 집계 수정, 조직 webhook `external_storage.*` 이벤트, EFS(beta), Opus 4.5 퇴역 공지 | 해당 기능을 쓰지 않는다. Haiku 5.5·Sonnet 5.5·Messages API 형식 변경은 없다 | 무관 | https://platform.claude.com/docs/en/release-notes/overview |

### 6. 접근성·보안 표준

| 항목 | 바뀐 점 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| W3C WAI·뉴스 | WAI 뉴스는 11-10 글이 여전히 최신이다. W3C 뉴스의 새 항목은 11-24 FPWD 두 건(Filter Effects Level 2, Pointer-driven Animations Level 1)이다 | 앱은 두 기능에 기대지 않는다 | 무관 | https://www.w3.org/WAI/news/ , https://www.w3.org/news/feed/ |
| TR 개정 | Service Workers 1 CRD가 11-17과 11-23에 다시 나왔다. 자동 게시되는 living document이고, 변경 목록은 문서에 없다. 그 밖의 표기 날짜는 WCAG 2.2 2024-12-12, ARIA 1.3 06-04, CSP3 10-27, IndexedDB 3.0 10-30, Trusted Types 10-07, Web App Manifest 11-18(4회차에 봄), Core-AAM 1.2 11-05, AccName 1.2 11-04로, 11-23 뒤의 개정은 없다 | Service Workers CRD는 변경 내용을 확인하지 못했다. 브라우저 구현이 앱에 닿을 때 해당 회차에서 본다 | 관찰(SW CRD) / 무관 | https://www.w3.org/TR/service-workers/ , https://www.w3.org/TR/appmanifest/ , https://www.w3.org/TR/CSP3/ , https://www.w3.org/TR/IndexedDB-3/ |
| OWASP | 공식 사이트(top10.owasp.org)는 여전히 Top 10:2025로 보낸다. 2차 출처(보안 뉴스)에는 "Top 10:2026 RC1(11-06)" 보도가 있으나 OWASP 공식 페이지로 확인하지 못했다 | — | 관찰(미확인: 공식 발표 확인 전에는 기준으로 쓰지 않음) | https://top10.owasp.org/ , https://owasp.org/ |

### 4회차 관찰 항목 현황

- **DOMPurify 3.5.0 갱신:** 미반영이다. `vendor/dompurify/manifest.json`은 3.4.17이고, 8c3c54f..53b77b1 사이 `vendor/` 변경은 0건이다. 3.5.0 뒤로 새 판·새 권고가 없어 올릴 판은 3.5.0 그대로다.
- **supabase-js 2.119.2:** 미반영(2.117.2). 2.119.2가 여전히 최신이고 보안 사유는 없다. 유지.
- **tiptap 3.35.0 / prosemirror-view 1.43.0:** B2 미연결(소유자 결정 11-24: B2는 v223 실기기 확인 뒤). 그 사이 tiptap 3.35.1, prosemirror-view 1.43.1·1.44.0이 나왔다. 1.44.0에는 Safari 클릭 선택 수정이 있다. B2 때 올릴 후보를 "tiptap 3.35.1 + prosemirror-view 1.44.0(lock 명시) + model 1.25.13"으로 바꿀지는 총괄이 판단한다. 소유자 결정 문구는 3.35.0이다.
- **undici lock 7.30.2:** 미반영(두 lock 모두 7.30.1). 새 권고는 없다. 다음 Edge 배포 때 올린다.
- **`only light` 결정:** Safari 27.3이 아직 beta 2라 결정 시점이 오지 않았다. 앱은 `color-scheme: light` 그대로다.
- **Auth 옛 세션 무효화(v2.198.0):** 호스팅 적용 시점은 여전히 공개 출처에 없다. v2.199.0 노트에도 언급이 없다. 소유자의 갑작스러운 로그아웃 보고 여부는 이 세션에서 알 수 없다.
- **`haedo-blog-publish`·`haedo-ai` 배포 대기:** 소유자 CLI 몫이다. 이 조사는 운영을 읽지 않으므로 배포 여부를 확인하지 못했다. 저장소 기준으로 두 함수의 마지막 변경은 여전히 `fb9fdb7`(11-16)이다. v224 로드맵에 따르면 `post-markdown.js`가 `haedo-blog-publish` 번들에 들어가므로, 재배포 전까지 배포 소스가 저장소와 다르다.

### 총괄 판정 (2026-11-30)

- **적용 필요:** 이번 회차에는 없다. 새 보안 수정은 Chrome 158의 Critical 1건(브라우저 업데이트 몫), tiptap RubyText(동봉 번들에 없음), Auth의 OpenTelemetry 갱신(호스팅 몫)뿐이다. 동봉판이 해당하는 DOMPurify 권고 두 건도 앱이 쓰지 않는 `SAFE_FOR_TEMPLATES`에 한정된다.
- **관찰(다음 작업에 묶음):**
  1. 다음 vendor 갱신 때 DOMPurify 3.5.0(4회차 1번 그대로). `sw.js` CACHE 판올림(지금 `haedo-v224`, `sw.js:2`)은 통합 담당이 한다.
  2. supabase-js 2.119.2는 같은 묶음의 후보로 둔다.
  3. B2 연결 때 tiptap·prosemirror를 올린다. 이번 회차의 새 근거는 prosemirror-view 1.44.0의 Safari 클릭 선택 수정이고, `@tiptap/pm`의 `^1.42.6` 범위 때문에 lock에 판을 명시해야 한다. **총괄 결정(11-30):** B2 착수 때의 3.35 계열 최신 패치(오늘 기준 3.35.1)를 쓰고 prosemirror-view는 1.44.0 이상을 lock에 명시한다. 소유자 결정(11-24 "3.35.0으로 올림")의 목적(한글 조합 갇힘 수정 포함)을 같은 계열의 패치판으로 지키는 것이며, 보고에 적는다.
  4. undici lock은 다음 Edge 배포 때 7.30.2로 올린다.
  5. Safari 27.3 정식 출시, Chrome 159 정식(12-08)은 다음 회차에 다시 본다.
- **소유자 확인·승인:**
  1. Mac Chrome을 158.0.8127.88 이상으로 업데이트한다(Critical 1건). Apple 기기는 27.2.1이 그대로 최신이다.
  2. Safari 27.3 정식 출시 때 `color-scheme: only light` 여부를 결정한다(디자인 판단, Designer와 함께, 4회차 그대로).
  3. `haedo-blog-publish`·`haedo-ai` CLI 재배포(`--no-verify-jwt`)는 여전히 남은 일이다. B2 출시 전에 필요하다(v224 로드맵). 총괄이 운영 함수 목록을 읽기 조회했다(2026-11-30): `haedo-blog-publish` 11-05 14:48 UTC(v4), `haedo-ai` 11-04 18:27 UTC(v4)로 4회차와 같다. v224의 `post-markdown.js` 변경도 이 재배포에 포함된다.
  4. Auth 옛 세션 무효화로 한 번 다시 로그인하게 될 수 있음을 계속 알아 둔다.

### 미검증·한계

- 저장소 권고 API(`gh api .../security-advisories`)가 403으로 막혀 Security 탭 화면만 읽었다. DOMPurify는 1쪽(10/30건)만 읽었다.
- OSV에는 DOMPurify GHSA-hrxw·GHSA-qm7q와 fast-xml-parser GHSA-7cfw·GHSA-g62r가 아직 없다(404). 일괄 조회 0건은 이번에도 안전 근거가 아니다.
- tiptap 3.35.1의 RubyText 수정은 GHSA·심각도 표기가 없어 영향 범위를 노트로만 판단했다(동봉 번들에 확장 없음).
- Chrome 158.0.8127.90(11-24)은 chromiumdash에만 있고 블로그 글이 없어 변경 내용을 확인하지 못했다.
- W3C TR 날짜는 페이지의 `dt-published`·`dt-updated`로 읽었다. 4회차 기록(CSP3·IndexedDB 10-13, Trusted Types 09-17, Service Workers 11-02)과 오늘 읽은 날짜(10-27·10-30·10-07, 그리고 11-17·11-23 CRD)가 다르다. 4회차가 다른 표기를 읽었는지, 페이지가 뒤에 바뀌었는지는 확정하지 못했다. 모두 11-23 이전 날짜이거나 내용 변경이 없는 자동 게시라 판정은 바뀌지 않는다.
- OWASP Top 10:2026 RC1 보도는 공식 페이지로 확인하지 못했다.
- Supabase changelog·ProseMirror changelog는 앞쪽 100k자만 읽었다(대상 기간 항목은 모두 그 안에 있다).
- 조사 담당은 운영 Supabase를 읽지 않았다. 총괄은 함수 목록·배포 시각만 읽었고(위 소유자 3번), lock·S3 프로토콜·Auth 세션은 읽지 않았다.

### 자가개선 (지난 주 작업)

- **새 브라우저 검사의 CI 첫 실패:** v224에 넣은 `photo-post-markdown-edit-browser`가 로컬 26/26 통과 뒤 CI에서 한 사례 실패했다. `사본으로 이어 쓰기`를 누른 뒤 이미 화면에 있는 `.ql-editor`를 기다려서, 비동기 저장이 끝나기 전에 목록을 읽었다. 총괄의 첫 재현 시도(저장소 메서드 바꿔 끼우기, CPU 30배)는 효과가 없었다. 저장소 객체가 고정돼 바꿔 끼운 메서드가 쓰이지 않았다. 작업자가 IndexedDB 쓰기 트랜잭션을 1.5초 붙잡아 결정적으로 재현했다. → 동작 뒤 결과를 읽는 단언은 이미 있는 요소가 아니라 그 동작의 결과(저장된 항목, 바쁨 해제)를 기다린다. 재현용 지연은 바꿔 끼운 함수가 실제로 불렸는지부터 확인한다(AGENTS.md에 한 줄).
- **개발 서버 없이 돌린 검사:** 컨테이너 재시작 뒤 서버를 다시 띄우지 않고 브라우저 검사를 돌려 `ERR_CONNECTION_REFUSED`로 실패한 적이 두 번 있다. 검사 실패와 구별해 다시 돌렸다. → 총괄 실행 스크립트가 검사 전에 서버 응답을 확인한다(scratchpad, 저장소 밖).
- **소유자 결정 절 먼저 읽기(11-04 교훈)가 효과를 봤다:** B2 착수 전 조사에서 11-16 결정 2("실기기 확인 한 바퀴 뒤에 시작")를 찾아 지시서를 내기 전에 멈췄고, 남은 결정 네 가지를 소유자에게 물어 기록했다. 추가할 규칙은 없다.

## 주간 기술 동향 점검 — 2026-11-23 (4회차)

기준: 저장소 `origin/main` 8c3c54f(`haedo-v222`, 11-17 병합 #262), 조사 작업 트리 b1fb704. 조사는 읽기 전용이다(저장소 편집·운영 DB 조회 없음). 확인일은 모두 2026-11-23이고, 11-16 이후 새로 생기거나 바뀐 것만 적는다.

**도구 제약:** `gh api /advisories`는 쓰지 않고 각 저장소 Security 탭을 WebFetch로 읽었다. DOMPurify Security 탭은 1쪽(10건)만 읽혔다. OSV `querybatch`(24개 패키지)와 npm registry는 정상이었다. developer.apple.com 릴리스 노트 HTML은 본문이 읽히지 않아 공개 JSON(`/tutorials/data/...json`)과 개발자 릴리스 RSS로 대신 읽었다. Supabase changelog는 앞쪽 100k자(최근 항목)만 읽었다. OWASP는 웹 검색으로만 확인했다(공식 발표 목록을 직접 읽지 않음).

### 1. 동봉 라이브러리·Edge 의존성

| 항목 | 바뀐 점 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| DOMPurify 3.4.17(`vendor/dompurify`) | **3.5.0(11-22).** GHSA-hrxw-jjj6-2g2j(Low, 11-23 공개): `SAFE_FOR_TEMPLATES` 우회(nested `form` 재파싱). 그 밖에 `IN_PLACE` 실패 시 닫힘, `CUSTOM_ELEMENT_HANDLING` 이름공간 검사, hook 안의 `sanitize()` 호출이 바깥 설정을 덮던 문제를 고쳤다. 동작 변경은 DOM 노드 입력, `IN_PLACE`, hook, 사용자 정의 요소에 한정된다. **"No further 3.4.x release"**: 3.4 계열은 이제 수정판이 없다 | 유일한 호출 `assets/life/source-markdown.js:192`는 **문자열 입력**에 `RETURN_DOM_FRAGMENT`·`ALLOWED_TAGS`·`ALLOWED_ATTR`·`FORBID_TAGS`(`form`·`svg`·`template` 포함)·`FORBID_ATTR`·`SANITIZE_DOM`만 쓴다. `SAFE_FOR_TEMPLATES`·`IN_PLACE`·`addHook`·`setConfig`·`CUSTOM_ELEMENT_HANDLING` 사용 0건이고 클라이언트 템플릿 엔진(Vue·AngularJS)도 없다. 3.5.0의 동작 변경도 이 호출에 해당하지 않는다 | 관찰(다음 vendor 갱신 때 **3.5.0**으로 올림. 3.4 지원이 끝나 우선순위를 올린다) | https://github.com/cure53/DOMPurify/releases/tag/3.5.0 , https://github.com/cure53/DOMPurify/security/advisories/GHSA-hrxw-jjj6-2g2j |
| supabase-js 2.117.2(`vendor/supabase`) | 2.119.1(11-18): `X-Client-Info` 헤더 내용. 2.119.2(11-19): storage-js가 객체 요청 URL을 정규화하고 버킷 경계를 벗어나는 키(`../other/...`)를 로컬에서 거절한다(PR #2878). 보안 권고나 GHSA 표시는 없다. Security 탭 권고는 0건 | 앱의 Storage 경로는 모두 UUID·해시·고정 접두사로 만들고 정규식으로 검사한다(`assets/life/blog-remote.js:7-8,347`, `library-originals-remote.js:8-9,51`). 버킷 이름도 상수다. 서버 쪽 소유자 접두사 RLS가 따로 있다. 방어를 한 겹 더하는 수정일 뿐 앱에 노출된 경로는 없다 | 관찰(다음 vendor 갱신 후보) | https://github.com/supabase/supabase-js/releases , https://github.com/supabase/supabase-js/pull/2878 |
| @tiptap/* 3.32.2, prosemirror-view 1.42.9 외(`vendor/tiptap`) | tiptap 3.35.0(11-20): 캡처 그룹이 있는 input rule에서 마지막 글자가 두 번 들어가던 문제를 고쳤다. 3.34.0은 11-13에 나왔다. **prosemirror-view 1.43.0(11-19): 브라우저가 `compositionend`를 보내지 않으면 조합 상태에 갇히던 문제를 고쳤다.** IE 지원을 뺐고, 마우스 선택을 라이브러리가 직접 처리하며, 다른 스키마에서 붙여넣을 때 나던 충돌을 고쳤다. inputrules 1.7.0, transform 1.12.7, history 1.5.2(되돌리기 선택 위치)도 나왔다. 보안 수정은 없다. 동봉판의 옛 권고 GHSA-c8x8-7fp4-3x9w(<1.42.3)는 해당하지 않는다 | 번들은 여전히 화면에 연결되지 않았다. 참조는 `assets/life/post-markdown-editor.js` 하나이고, 그 파일을 불러오는 HTML과 `sw.js` SHELL 항목은 0건이다. `compositionend` 수정은 한글 IME와 직결되므로 B2 연결 때 같이 올릴 이유가 커졌다 | 관찰(B2 연결 때 tiptap 3.35.0·prosemirror-view 1.43.0·model 1.25.13과 함께. 1.43.0의 마우스 선택 변경은 iPad 터치 선택으로 회귀 확인) | https://github.com/ueberdosis/tiptap/releases , https://prosemirror.net/docs/changelog/ |
| undici 7.30.1(`haedo-naver-blog`·`haedo-discovery-private` deno.lock) | 11-05 이후 새 권고는 없다. 7.x 최신은 여전히 7.30.2이고 8.13.0·8.13.1(11-20)은 다른 계열이다 | 2회차 판정 유지(cheerio `/slim`만 쓰고 undici 사용 0건). 두 lock은 아직 `undici@7.30.1`이다 | 관찰(다음 Edge 배포 때 lock 7.30.2) | https://github.com/nodejs/undici/security |
| fast-xml-parser(`haedo-rss/vendor`, `haedo-news-wide` 공유) | 11-14 이후 새 권고와 새 판이 없다(최신 5.12.1, 마지막 권고 11-13) | 지난 회차의 "적용 필요"는 저장소에 반영됐다(719224f, `origin/main`에 포함, `tests/fixtures/rss/package-lock.json` 5.12.1). 운영 배포 상태는 이 세션에서 확인하지 않았다 | 완료(저장소) / 배포 미확인 | https://github.com/NaturalIntelligence/fast-xml-parser/security |
| markdown-it 15.0.3, js-yaml 5.5.0, Quill 2.0.3, idb 8.0.3, fflate 0.8.3, Pretendard 1.3.9, cheerio 1.2.0 | 새 판이나 새 권고가 없다. Security 탭 기준 markdown-it 마지막 권고는 10-16, js-yaml은 08-26, Quill은 0건이다. OSV에는 Quill GHSA-v3m3·lodash-es 2건만 있고, 이는 1회차 판정과 같다 | — | 무관 | npm registry, https://api.osv.dev/v1/querybatch , 각 저장소 Security 탭 |
| lucide-static 1.51.0 → 1.78.0, daisyUI 5.7.16 → 5.8.2 | 아이콘 추가와 CSS 테마판만 나왔고 보안 판은 없다 | — | 무관 | npm registry |

### 2. Safari·WebKit·Apple

| 항목 | 바뀐 점 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| Apple 보안 릴리스 | iOS·iPadOS·macOS는 11-09의 27.2.1 이후 새 항목이 없다(11-12·11-18 HomeView, 11-13 tvOS만) | — | 무관 | https://support.apple.com/en-us/100100 |
| iOS/iPadOS 27.3 beta 2(11-16, iOS·iPadOS는 11-19 beta 2 v2), macOS 27.3 beta 2(11-16) | Safari 27.3은 아직 beta다 | 정식 출시 대기 | 관찰 | https://developer.apple.com/news/releases/rss/releases.rss |
| Safari 27.3 beta 릴리스 노트: **`color-scheme: only light`로 Adaptive Dark Mode를 끌 수 있다(191328852)** | 1회차 기록("beta 1은 `only` 미지원")과 다르다. 문서 Last-Modified는 11-14라서 지난 회차(11-16)에 놓쳤을 수 있다 | 앱은 `color-scheme: light`만 선언한다(`assets/app.css:3`, `assets/life/ui.css:4`). 그래서 사용자가 Adaptive Dark Mode를 켜면 변환 대상이고, 검증한 대비가 깨질 수 있다. 끄는 방법은 이제 정해졌다: 두 줄을 `only light`로 바꾸면 된다. 표준 CSS라 다른 브라우저에도 해가 없지만, 적용은 디자인 판단이다 | 관찰(정식 출시 때 결정. 선택지는 `only light` 하나로 확정. 디자인 판단이라 소유자·Designer 확인) | https://developer.apple.com/documentation/safari-release-notes/safari-27_3-release-notes |
| Safari 27.3 beta의 그 밖의 항목(재확인) | `interactive-widget`, IME 확정 시 요소 삭제 수정, dead key `compositionend` 수정, URLPattern(SW 라우팅) 수정, `fetch()` 스트리밍 요청 본문, Temporal | 2회차 판정 유지 | 관찰(정식 출시 대기) | 같은 출처 |
| Safari Technology Preview 257(11-18) | 동시 `CacheStorage` 작업 오류, `Cache.put()`이 요청을 갱신하지 않던 문제, manifest를 항상 UTF-8로 해석, `pagehide` beacon 유실, 닫힌 `<details>` 글꼴 폭, Adaptive Dark Mode 그라디언트 성능 등을 고쳤다 | `sw.js`는 `cache.addAll`·`cache.put`(`sw.js:57,81`)을 쓰고 `<details>`는 12곳에서 쓴다. 모두 버그 수정 쪽이라 코드 변경은 필요 없다. View Transitions·`content-visibility` 사용은 0건이다 | 관찰/무관 | https://webkit.org/blog/18652/release-notes-for-safari-technology-preview-257/ |
| GPC WebKit API(11-18) | `WKWebView` 앱용 설정이다 | 웹 앱 무관 | 무관 | https://webkit.org/blog/18646/global-privacy-control-gpc-webkit-api/ |

### 3. Chromium

| 항목 | 바뀐 점 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| **Chrome 158 stable(데스크톱 11-17, 158.0.8127.36/.37 Win·Mac)** | 보안 수정 204건(Critical 6). 게시물에 "in the wild" 표시는 없다. 157.0.8103.80·.81(11-12·11-18), Extended 156.0.8078.108(11-17)도 나왔다 | 앱 코드 무관. 소유자가 Mac Chrome을 쓴다면 158로 업데이트한다. iPad·iPhone Chrome은 WebKit이라 해당 없다 | 관찰(소유자 Mac Chrome 업데이트) | https://chromereleases.googleblog.com/2026/11/ , https://chromiumdash.appspot.com/fetch_releases?channel=Stable&platform=Mac |
| Chrome 159 early stable(11-18, 159.0.8154.13), 160 dev | 159: 단축 스크롤 컨테이너의 scroll snap, `AccentColor`, background 목록 계산값, Sanitizer `javascriptURLs`. 160: View Transitions `shadowRoots`, XML MIME 판정 정리, CSS corner shorthand | 앱이 기대는 `scrollend`(`assets/life/discovery-ui.js`), `:has()`(18개 파일), forced-colors(14개), `details`/`summary`, `history.scrollRestoration`(`assets/life/ui.js`)을 바꾸는 항목은 없다. scroll-snap·View Transitions·`content-visibility` 사용도 0건이다 | 무관 | https://chromestatus.com/api/v0/features?milestone=159 , https://chromestatus.com/api/v0/features?milestone=160 |

### 4. Supabase

| 항목 | 바뀐 점 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| Auth v2.198.0(11-16) | Go 1.27.4·x/net 보안 갱신. OAuth 서버(`/oauth/token`)가 발급한 토큰은 OAuth 엔드포인트와 읽기 전용 접근만 허용한다. **AAL이 null인 옛 세션을 무효화한다** | 앱은 Google 제공자 `signInWithOAuth`(`assets/platform-auth.js:398`)로 일반 세션을 쓰고, Supabase를 OAuth 서버로 쓰지 않는다. 그래서 토큰 제한은 무관하다. 옛 세션 무효화는 호스팅 적용 시점을 알 수 없고, 기기에서 한 번 다시 로그인하게 될 수 있다(입력 보존은 앱 안전 원칙대로) | 관찰(소유자가 갑자기 로그아웃되면 원인 후보) | https://github.com/supabase/auth/releases |
| Storage·Auth·PostgREST·supabase-js 보안 권고 | 11-09 이후 새 권고가 없다(Storage 마지막 11-06, Auth 03-11, PostgREST·supabase-js 0건) | 2회차 판정 유지. 운영 S3 프로토콜 상태는 여전히 미확인 | 관찰(유지) | https://github.com/supabase/storage/security , https://github.com/supabase/auth/security |
| Changelog | 11-16 Breaking: Management API·MCP로 브랜치를 병합하려면 Production Branches 읽기·쓰기 토큰이 필요하다. 11-17: 대시보드에서 사용자 정의 OIDC 제공자 등록 | 앱은 브랜치 병합을 쓰지 않는다. 총괄의 MCP 운영 SQL 경로도 브랜치 병합을 쓰지 않는다 | 무관 | https://supabase.com/changelog |
| Edge Runtime 1.79.2·1.79.3(11-18·11-20) | AI 확장 onnxruntime 자산, brotli 해제 복사 줄임 | — | 무관 | https://github.com/supabase/edge-runtime/releases |
| 레거시 키 일정 | 변동 없음("by the end of 2026", 수동으로 끄기 전까지 유효) | 1회차 대기 항목 그대로(소유자 몫) | 변동 없음 | https://supabase.com/docs/guides/api/api-keys |

### 5. Anthropic API

| 항목 | 바뀐 점 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| 모델 수명 | 변동 없음. `claude-haiku-5-5`는 2027-10-07, `claude-sonnet-5-5`는 2027-09-28 전에 퇴역하지 않는다. 09-30 이후 새 퇴역 공지 없음 | 앱은 두 모델만 쓴다(`supabase/functions/haedo-ai/handler.mjs:49`, 마이그레이션 `20261104090000_life_ai_usage.sql:31`) | 무관 | https://platform.claude.com/docs/en/about-claude/model-deprecations |
| 요금 | 변동 없음. Haiku 5.5는 $0.10/$0.50(100K 초과 시 $0.50/$2.50), Sonnet 5.5는 $2/$10, `inference_geo:"us"`는 1.1배 | 마이그레이션 단가 표(`20261104090000_life_ai_usage.sql:56-64`)와 일치 | 무관 | https://platform.claude.com/docs/en/about-claude/pricing |
| 보존 | 변동 없음(30일, 정책 위반 표시 시 최대 2년, 문서 최종 갱신 2026-07-01) | 첫 사용 안내 문구 결정(1회차)과 일치 | 무관 | https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data |
| 릴리스 노트 11-16~11-17 | 텍스트 워터마크(Opus 4.6·4.5, Sonnet 4.5, Haiku 4.5만), 조직 webhook 키 이벤트, Linked billing(beta) | 해당 모델과 기능을 쓰지 않는다 | 무관 | https://platform.claude.com/docs/en/release-notes/overview |

### 6. 접근성·보안 표준

| 항목 | 바뀐 점 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| W3C WAI·TR | WAI 뉴스는 11-10 글 하나뿐이고 지난 회차에 이미 봤다. W3C 뉴스는 11-17 TAG 선거. Web App Manifest WD를 11-18에 다시 개정했다. 마지막 개정일은 WCAG 2.2 2024-12-12, ARIA 1.3 06-04, CSP3·IndexedDB 3.0 10-13, Trusted Types 09-17, Service Workers 11-02로 모두 11-16 이후 갱신이 없다 | — | 무관/관찰 | https://www.w3.org/WAI/news/ , https://www.w3.org/news/feed/ , https://www.w3.org/TR/appmanifest/ |
| OWASP | 11월 새 표준·Top 10 발표를 찾지 못했다(검색 기준, 이사회 일정만 있음) | — | 무관(미확인: 공식 발표 목록 직접 대조 안 함) | https://owasp.org/ |

### 3회차 관찰 항목 현황

- fast-xml-parser 5.12.1: 저장소 반영 완료(719224f). `haedo-news-wide` 소유자 CLI 배포 상태는 로드맵 11-12 기준 "미배포"이고, 이 세션에서는 운영을 읽지 않아 확인하지 않았다(총괄 몫).
- DOMPurify: 3.4.18이 아니라 이제 3.5.0으로 올린다. 3.4 계열 지원 종료.
- tiptap·prosemirror: B2 아직 미연결. 올릴 판은 tiptap 3.35.0, prosemirror-view 1.43.0(한글 IME 관련 수정 포함), model 1.25.13.
- undici lock 7.30.2: 미반영(두 lock 모두 7.30.1), 다음 Edge 배포 때.
- `interactive-widget`·Adaptive Dark Mode: 27.3 beta 2 단계. 끄는 방법(`only light`)은 문서로 확인.
- Storage S3 프로토콜: 미확인(이 세션 도구로 설정을 읽을 수 없음).
- supabase-js 2.119.2·idb 8.0.4: 보안 사유 없음, 유지.

### 총괄 판정 (2026-11-23)

- **적용 필요:** 이번 회차에는 없다. 새 권고 두 건(DOMPurify GHSA-hrxw, supabase-js storage URL 검증)은 앱이 쓰는 옵션·입력 경로와 맞지 않는다. 플랫폼 변경도 코드 수정을 요구하지 않는다.
- **관찰(다음 작업에 묶음):**
  1. 다음 vendor 갱신 때 DOMPurify 3.5.0으로 올린다. 3.4 지원 종료로 이전 회차보다 우선한다. 대상은 `vendor/dompurify/purify.min.js`·`manifest.json`·`license_header`이고 `sw.js` CACHE 판올림은 통합 담당이 한다. 검사는 `source-markdown`을 불러오는 CI 등록 검사 전체. 위험도 낮음, 소유자 승인 불필요(보안 유지 갱신).
  2. supabase-js 2.119.2는 같은 갱신 묶음의 후보로 둔다.
  3. tiptap·prosemirror는 B2 연결 때 함께 올린다. iPad 터치 선택과 한글 조합으로 회귀를 확인한다.
  4. undici lock은 다음 Edge 배포 때 갱신한다.
- **소유자 확인·승인:**
  1. Mac Chrome 158 업데이트. Apple 기기는 27.2.1이 그대로 최신이다.
  2. Safari 27.3 정식 출시 때 Adaptive Dark Mode를 `color-scheme: only light`로 끌지 결정한다(디자인 판단, Designer와 함께).
  3. `haedo-blog-publish`·`haedo-ai` CLI 배포(`--no-verify-jwt`)는 아직 대기다. 운영 함수 목록(총괄 읽기 조회, 2026-11-23)에서 두 함수의 배포 시각은 11-04·11-05이고, 저장소의 마지막 변경은 11-16(`fb9fdb7`)이다.
  4. Vault `sb_secret_` 교체와 레거시 키 끄기, `haedo-news-wide` 배포는 끝났다. Vault·레거시 키는 소유자 보고(11-1x)로, `haedo-news-wide`는 운영 배포 시각(11-16 09:51 UTC)이 fast-xml-parser 5.12.1 커밋(`719224f`, 11-16 01:04 UTC) 뒤인 것으로 확인했다. 배포 소스 해시는 저장소와 대조하지 않았다.
  5. Auth 옛 세션 무효화로 한 번 다시 로그인하게 될 수 있음을 알아 둔다.

### 미검증·한계

- DOMPurify Security 탭은 1쪽만 읽었다. 3.5.0 릴리스 노트에는 GHSA 번호가 없고, 권고 페이지는 GHSA-hrxw 하나만 대조했다.
- Safari 27.3 `only light` 항목이 beta 1부터 있었는지 beta 2에서 추가됐는지는 문서에 판 구분이 없어 확정하지 못했다.
- Supabase Auth v2.198.0의 호스팅 적용 시점은 공개 출처에 없다.
- 운영 Supabase의 S3 프로토콜 상태와 Edge 함수별 lock은 읽지 않았다. 함수 목록·배포 시각만 총괄이 읽었다.

### 자가개선 (지난 주 작업)

- **CI 설치 단계 멈춤:** 11-18 `browser` 실패 두 번이 같은 원인이었다. 러너 이미지의 apt 미러 이름이 `azure.archive…`에서 `us-east-2.ec2.archive…`로 바뀌어, 그 이름 하나만 바꾸던 우회(`0ff8ee1`)가 맞지 않았다. 첫 실패 때 재실행이 통과해 원인을 늦게 찾았다. → 멈춘 지점을 로그의 시각 간격으로 찾았고, 우회를 이름 패턴(`*.archive.ubuntu.com`)과 제한 시간·재시도로 바꿨다(`d313d2e`). 재실행 통과는 원인 판정이 아니다.
- **작업자가 사용 한도로 멈춤:** 복귀 위치 작업자가 구현·검사를 거의 끝낸 채 멈췄는데, 커밋이 하나도 없었다(지시서에는 "단위마다 커밋"이 있었다). 총괄이 저장해 둔 최종 사본과 작업 트리를 대조해 커밋했다. → 지시서의 커밋 조항을 "검사를 통과한 단위는 전체 점검 전에 바로 커밋"으로 구체화한다(AGENTS.md에 한 줄).
- **디자인 세션의 회신 경로:** Designer 세션은 총괄에게 메시지를 보낼 수 없어, W5 완료 전달문이 그 세션의 기록에만 있었다. 총괄은 회신을 기다리기만 했다. → 다른 세션에 맡긴 일은 회신을 기다리지 않고 그 세션의 기록(`list_events`)을 읽어 확인한다(AGENTS.md에 한 줄).
- **로컬 연속 검사의 결과 폴더:** "새 결과 폴더" 조건이 있는 검사 세 개가 앞선 실행의 폴더 때문에 0초 만에 종료 코드 1로 끝났다. 검사 실패와 실행 조건 실패를 구분해 다시 돌렸다. 로컬 실행 스크립트가 오류 문구 세 가지를 모두 알아보게 고친다(총괄 scratchpad, 저장소 밖).

## 주간 기술 동향 점검 — 2026-11-16 (3회차)

기준: 저장소 `main` bb49a46(`haedo-v220`). 조사는 읽기 전용(확인일 모두 2026-11-16), 11-09 이후 새로 생기거나 바뀐 것만 적는다.

**도구 제약:** `gh api /advisories`는 이번에도 막혔다(세션이 지정 저장소에 묶임) → 각 저장소 Security 탭·권고 페이지를 읽었다. OSV 77개 일괄 조회는 quill·lodash-es 기존 3건만 돌려줬다(아래 두 새 권고 없음). developer.apple.com은 공개 JSON으로 읽었고 `api.deno.land`는 proxy 502.

### 1. 동봉 라이브러리·Edge 의존성

| 항목 | 바뀐 점 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| fast-xml-parser 5.12.0(`haedo-rss/vendor`, `haedo-news-wide` 공유) | 5.12.1(11-13). **GHSA-7cfw-w2rf-f3jc**(Moderate): `XMLValidator.validate`의 속성 스캐너가 이름 없는 `=` 앞 공백을 다시 훑어 제곱 시간. 기본 옵션에서 해당 | `haedo-rss/feed.mjs:88`, `haedo-news-wide/xml.mjs:51`이 외부 XML에 `validate`를 부른다. 앞단 검사가 `<a      =>`를 막지 못함. 재현: 공백 80k에서 5.12.0 15.3 s, 5.12.1 9 ms. 실제 위험은 낮다(`haedo-rss` `ALLOWED_HOSTS` 빈 배열, `haedo-news-wide`는 `news.google.com`만이고 미배포, 피해는 소유자 요청 실패뿐) | **적용 필요**(news-wide 배포 전) | https://github.com/NaturalIntelligence/fast-xml-parser/security/advisories/GHSA-7cfw-w2rf-f3jc |
| fast-xml-parser 다른 권고 2건(GHSA-474x-hrwr-fgx4, fast-xml-builder GHSA-g62r-xqpr-7fwx) | 비기본 `stopNodes`·`XMLBuilder` 필요 | 사용 0건 | 무관 | 같은 저장소 Security 탭 |
| DOMPurify 3.4.17 | 3.4.18(11-14). GHSA-qm7q-q8h9-jg8q(Moderate) `SAFE_FOR_TEMPLATES` 우회, hook 허용 목록 잔존·clobbering 검사 수정 | 유일한 호출(`assets/life/source-markdown.js:173-176`)은 `SAFE_FOR_TEMPLATES`·hook·`USE_PROFILES` 미사용, `form`·`svg`·`template`·`id`·`name` 금지, 입력은 markdown-it `html:false` 출력 | 관찰(다음 vendor 갱신 때) | https://github.com/cure53/DOMPurify/releases/tag/3.4.18 |
| @tiptap/* 3.32.2, prosemirror-* | tiptap 3.33.1·3.34.0(mark 잔존, undo, 캐럿), inputrules 1.6.0. 보안·IME 수정 없음 | 편집기 번들이 아직 화면에 연결되지 않음 | 관찰(B2 연결 때 함께) | https://github.com/ueberdosis/tiptap/releases , https://prosemirror.net/docs/changelog/ |
| undici 7.30.1(deno.lock 2개) | 새 권고·판 없음 | 2회차 판정 유지(cheerio `/slim`만, undici 사용 0건) | 관찰(다음 Edge 배포 때 lock 7.30.2) | https://github.com/nodejs/undici/security |
| supabase-js 2.117.2, idb 8.0.3 | 새 판·권고 없음(최신 2.119.0·8.0.4 그대로) | — | 관찰(유지) | GitHub releases, npm registry |
| lucide 1.51.0, daisyUI 5.7.16, Quill 2.0.3, markdown-it, js-yaml, fflate, Pretendard, cheerio | 아이콘·테마 추가판만, 보안 판 없음(Quill GHSA-v3m3 패치 판 여전히 없음) | — | 무관 | npm registry, OSV |

### 2. Safari·WebKit·Apple

| 항목 | 바뀐 점 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| iOS/iPadOS/macOS 27.2.1(11-09) | 보안 수정 9건(AirPlay·Bluetooth·Messages·brotli 등), WebKit·Safari 항목 없음 | 웹 앱 동작 무관 | 관찰(소유자 기기 업데이트) | https://support.apple.com/en-us/149715 |
| Safari 27.3 | 여전히 beta 1. Adaptive Dark Mode·`interactive-widget`·IME 수정 그대로 | 2회차 판정 유지 | 관찰(정식 출시 대기) | https://developer.apple.com/documentation/safari-release-notes/safari-27_3-release-notes |

### 3. Chromium

| 항목 | 바뀐 점 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| Chrome 157.0.8103.50(11-09)·.78/.79(11-11) | 보안 수정, **CVE-2026-125350(XML use-after-free) 실제 악용 확인** | 앱 코드 무관. Mac Chrome 사용 시 157.0.8103.50 이상 필요. iPad·iPhone Chrome은 WebKit이라 해당 없음 | 관찰(소유자 Mac Chrome 업데이트 확인) | https://chromereleases.googleblog.com/2026/11/ |
| Chrome 158 early stable, 159 beta | Sanitizer `javascriptURLs`, scroll snap, SW static routing 메시지 | 사용 0건 | 무관 | https://chromestatus.com/api/v0/features?milestone=159 |

### 4. Supabase

| 항목 | 바뀐 점 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| Storage·Auth·PostgREST·supabase-js 권고 | 11-09 이후 새 권고 없음 | 2회차 판정 유지(S3 프로토콜 상태는 여전히 미확인) | 관찰(유지) | https://github.com/supabase/storage/security |
| Changelog | 계정 백업 로그인·MFA 복구 코드(11-13), Correlated Logs | 대시보드 계정 보안. 앱 코드 무관 | 관찰(소유자 선택) | https://supabase.com/changelog |
| 레거시 키 일정, Edge Runtime 1.78~1.79.1 | 일정 변동 없음("by the end of 2026"), 런타임은 지표·TLS 견고성 | — | 변동 없음/무관 | https://supabase.com/docs/guides/api/api-keys , https://github.com/supabase/edge-runtime/releases |

### 5. Anthropic API

| 항목 | 바뀐 점 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| 새 모델 Fable 5.2·Mythos 5.2(11-09), self-hosted Managed Agents(11-12) | 5.2 전용 규칙 | 앱은 `claude-haiku-5-5`·`claude-sonnet-5-5`만(`supabase/functions/haedo-ai/handler.mjs:42`) | 무관 | https://platform.claude.com/docs/en/release-notes/overview |
| 요금·수명·보존 | 변동 없음(단가는 `20261104090000_life_ai_usage.sql` 표와 일치, 퇴역 공지 없음, 보존 30일) | — | 무관 | https://platform.claude.com/docs/en/about-claude/pricing , https://platform.claude.com/docs/en/about-claude/model-deprecations |

### 6. 접근성·보안 표준

- WAI 뉴스는 11-10 "authoring tools" 글 하나, Web App Manifest WD 11-11 개정. WCAG·CSP3·Trusted Types·Service Workers·IndexedDB 3.0·Permissions Policy는 11-09 이후 갱신 없음. OWASP 새 발표 없음. 분류: 무관/관찰. 출처: https://www.w3.org/WAI/news/ , https://www.w3.org/TR/

### 2회차 관찰 항목 현황

- undici lock 7.30.2: 미반영(두 함수 11-09 이후 변경·배포 없음), 다음 Edge 배포 때.
- prosemirror-model 1.25.13: 미반영, B2 때 tiptap 3.34.0과 함께.
- `interactive-widget`·Adaptive Dark Mode: Safari 27.3 beta 1 그대로, 대기.
- Storage S3 프로토콜: 미확인(이 세션 도구로 설정을 읽을 수 없음).
- supabase-js 2.119.0·idb 8.0.4: 보안 사유 없음, 유지.

### 총괄 판정 (2026-11-16)

- **적용 필요:** fast-xml-parser 5.12.1 번들 교체(작업자 → 독립 검수 → CI → 병합). `haedo-news-wide` 소유자 CLI 배포는 이 병합 뒤에. `haedo-rss`는 RSS 운영 활성화 때 함께 재배포.
- **관찰:** DOMPurify 3.4.18(쓰는 옵션과 무관, 다음 vendor 갱신 때), tiptap·prosemirror(B2 때), 나머지 2회차 관찰 유지.
- **소유자 확인·승인:** Mac Chrome 157.0.8103.50 이상과 Apple 기기 27.2.1 업데이트 확인, Vault `sb_secret_` 교체·레거시 키 끄기(1회차부터 대기), 원하면 Supabase 계정 백업 로그인.

### 자가개선 (지난 주 작업)

- **유실 경로를 연 총괄 지시:** 11-12 W1 2차 검수의 q5("두 기기가 지운 글을 각자 고침 → 글 둘")를 규칙대로 하나로 합치려고 총괄이 결정적 식별자를 지시했고, 3차 검수가 그것이 같은 식별자 재생성을 다시 열어 판 2 이상에서 사본 없이 덮는 BLOCKER를 재현했다. 무작위 식별자로 되돌리고 q5를 한계로 남긴 뒤, 근본 해결은 서버 기록(`retired_posts`, #256)으로 했다. → 수정 회차마다 새 유실 경로가 나오면 총괄 지시도 가설로 보고 되돌린다(AGENTS.md에 추가).
- **저장소 전체 상태를 단언한 검사:** `run-news-wide-postgres`가 "이 마이그레이션이 마지막"을 단언해 무관한 새 마이그레이션(#256)이 CI를 멈췄다. 재현(종료 1) → 앞선 마이그레이션만 재생하도록 수정(종료 0). → 검사는 자기가 기대는 것과의 관계만 단언한다(AGENTS.md에 추가).
- **배포 단계에서만 나는 실패:** v219 배포가 공개 피드 갱신(외부 공급원 상태 의존)에서 멈췄다. 원인은 수집기 정리 함수의 비멱등(#253). PR CI는 외부 공급원 실패 조합을 만들지 않아 못 잡았다 → 같은 조합을 고정본 검사로 추가했다(#253). 시험 작업이 모두 녹색이어도 배포 실행 결과까지 확인한 것이 실패를 놓치지 않게 했다.
- **검사 경합 2건**(`publish-recovery`의 smooth scroll과 Playwright 클릭, `account-wide-home`의 폭 변경 직후 한 프레임): 모두 재현 장치로 결정적으로 만든 뒤 검사만 고쳤다(제품 결함 아님 근거 기록).

## 주간 기술 동향 점검 — 2026-11-09 (2회차)

기준: 저장소 `main` 078159e(`haedo-v217`), 작업 브랜치 dfbf377. 읽기 전용 조사(편집·운영 DB 조회 없음), 확인일은 모두 2026-11-09. 11-04 이후 새로 생기거나 바뀐 것만 적는다.

**네트워크 제약:** `gh api` 권고 경로(`/advisories`, 저장소 security-advisories)는 이번에도 HTTP 403이었다. OSV `api.osv.dev/v1/querybatch`(74개 패키지)·npm registry·github.com 웹 페이지로 대신 확인했다. **OSV에는 undici의 새 GHSA가 아직 GHSA ID로 올라오지 않아 CVE alias로만 조회된다.** OSV 일괄 조회 0건을 안전 근거로 쓰지 않는다.

### 1. 동봉 라이브러리·Edge 의존성

| 항목 | 바뀐 점 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| undici 7.30.1(deno.lock, `haedo-naver-blog`·`haedo-discovery-private`) | 7.30.2(11-05) 보안 수정 6건, 그중 GHSA-mqg3-3v4r-cm32 High(캐시+리다이렉트 오염, 7.30.1만), GHSA-r4pc-4jcp-7pqc(SRI 공백 우회) 등 | 두 함수는 `npm:cheerio@1.2.0/slim`만 불러오고(`haedo-naver-blog/index.ts:5`, `haedo-discovery-private/index.ts:4`), slim은 htmlparser2·dom-serializer만 쓴다. undici·`fromURL` 사용 0건, 네트워크는 Deno 내장 fetch. lock에만 잡힌 전이 의존성 | 관찰(다음 Edge 배포 때 lock 7.30.2 갱신) | https://github.com/nodejs/undici/releases/tag/v7.30.2 |
| @tiptap/* 3.32.2(14개) | 3.32.3·3.33.0(11-05): link defaultProtocol, bubble/floating-menu IME, collaboration. 보안 수정 없음 | 동봉본에 해당 확장 없음. 링크는 자체 mark·`safeLink`(`assets/life/post-markdown-editor.js:108`) | 무관 | https://github.com/ueberdosis/tiptap/releases |
| prosemirror-model 1.25.12 | 1.25.13(11-08): V8의 텍스트 노드 부분 문자열 메모리 누수 회피 | Chrome에서 긴 글 편집 때만 해당, Safari 무관 | 관찰(B2 편집기 연결 때 vendor 갱신 후보) | https://prosemirror.net/docs/changelog/ |
| supabase-js 2.117.2 | 2.119.0(11-04): global 로그아웃 실패 시 로컬 세션 유지 등. 보안 표시 없음 | 앱은 `signOut({scope:'local'})`만 사용(`assets/platform-auth.js:252,258,272`) | 관찰 | https://github.com/supabase/supabase-js/releases/tag/v2.119.0 |
| idb 8.0.3 | 8.0.4 공식 CHANGELOG 여전히 없음. tarball 비교로 내부 정리뿐(보안 아님) | — | 관찰(유지) | npm tarball 비교 |
| Quill 2.0.3 GHSA-v3m3-f69x-jf25 | 변동 없음(패치 판 없음) | HTML 내보내기 미사용(1회차 판정 유지) | 무관(감시) | https://api.osv.dev/v1/vulns/GHSA-v3m3-f69x-jf25 |
| `haedo-rss` 동봉 fast-xml-parser 5.12.0 외 7개(새 확인) | 5.12.0 최신, OSV 0건 | — | 무관 | https://registry.npmjs.org/fast-xml-parser |
| markdown-it·DOMPurify·js-yaml·fflate·Pretendard·cheerio·daisyUI·lucide | 새 보안 판 없음(lucide는 아이콘 추가만) | — | 무관 | npm registry |

### 2. Safari·WebKit·Apple

| 항목 | 바뀐 점 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| Apple 보안 릴리스 | 10-29 이후 새 항목 없음 | — | 무관 | https://support.apple.com/en-us/100100 |
| Adaptive Dark Mode | 아직 Safari 27.3 **beta**. `color-scheme: light only` 지원 공지 없음 | 앱은 `color-scheme: light`(`assets/app.css:3`, `assets/life/ui.css:4`) | 관찰(정식 출시 때 결정, 1회차 유지) | https://developer.apple.com/documentation/safari-release-notes/safari-27_3-release-notes |
| Safari 27.3 beta: viewport `interactive-widget` 지원 | 화상 키보드 때 페이지 반응 방식 지정 | 로드맵의 "모바일 편집기 머리 영역이 키보드를 열면 편집 영역을 가림" 항목과 직결. 지금은 `visualViewport`로 처리(`assets/life/photo-post-ui.js:374`) | 관찰(정식 출시 뒤 실기기 글쓰기 묶음에서 `resizes-content`와 비교 실험) | 같은 출처 |
| Safari 27.3 beta: IME 조합 확정 시 요소 삭제·dead key `compositionend` 수정, IndexedDB `getAllRecords()`, SW URLPattern·CSP 수정, line-clamp % 값 폐기 | — | 한글 입력에 유리. API·CSS 변경 불필요(line-clamp는 정수만 사용) | 관찰/무관 | 같은 출처, https://webkit.org/blog/18602/release-notes-for-safari-technology-preview-256/ |

### 3. Chromium

| 항목 | 바뀐 점 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| Chrome 157 stable(11-03, 보안 213건), 158 early stable(11-04) | 158: Web Install API, Permissions-Policy `focus-without-user-activation`, XSLT 단계 제거. IndexedDB·bfcache·SW 변경 없음 | XSLT 사용 0건, 설치 API 도입하지 않음 | 무관 | https://chromereleases.googleblog.com/2026/11/ , https://chromestatus.com/api/v0/features?milestone=158 |

### 4. Supabase

| 항목 | 바뀐 점 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| Storage 권고 3건: GHSA-fgvp-cqg6-q8h2(Critical, JWT role `none` RLS 우회, 호스팅 이미 패치), GHSA-3m3f-pjv4-x2fp(High, S3 SigV4 presigned PUT), GHSA-2p28-q2vx-mw6w(Moderate, S3 서명 재전송) | 1은 `none` role JWT를 발급하는 신뢰 발급자(custom access token hook 등)가 있어야, 2·3은 S3 프로토콜을 써야 해당 | 앱은 표준 Storage REST만 사용(`assets/life/blog-remote.js:216,228`, `library-originals-remote.js:86,93`). S3·`x-amz`·signed upload URL·resumable·custom access token hook 사용 0건 | 관찰(운영 Storage S3 프로토콜이 꺼져 있는지 총괄이 대시보드로 확인) | https://github.com/supabase/storage/security |
| JWT 검증 방침이 문서마다 다름 | Functions Auth 문서는 사용자 대상 함수에 verify_jwt=true·`withSupabase` 권고, Signing keys 문서는 회전 전 Verify JWT를 끄라고 함 | `haedo-discovery-private`만 verify_jwt=true로 운영(#214 결정), 나머지 5개는 false | 관찰(서명 키 회전 전 이 함수만 따로 결정) | https://supabase.com/docs/guides/auth/signing-keys , https://supabase.com/docs/guides/functions/auth |
| 새 키 Edge 읽기 방식 | `SUPABASE_JWKS` 문서화, `@supabase/server` 권고. 직접 읽기(`SUPABASE_SECRET_KEYS`의 `default`)도 여전히 문서에 있음 | `_shared/supabase-keys.mjs`는 문서의 직접 방식과 같아 변경 불필요 | 관찰 | https://supabase.com/docs/guides/functions/secrets |
| 레거시 키 폐지 일정, CLI v3 기본값 변경 | 일정은 여전히 "by the end of 2026". CLI는 저장소 CI에서 쓰지 않음 | — | 변동 없음/무관 | https://supabase.com/changelog |

### 5. Anthropic API

| 항목 | 바뀐 점 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| 요금·보존·모델 수명 | 변동 없음. `claude-haiku-5-5`는 2027-10-07, `claude-sonnet-5-5`는 2027-09-28 전 퇴역 없음 | `haedo-ai` 단가·모델 ID 일치 | 무관 | https://platform.claude.com/docs/en/about-claude/pricing , https://platform.claude.com/docs/en/about-claude/model-deprecations |
| IP allowlisting(beta, 11-05) | 조직 단위 API 호출 IP 제한 | 키 유출 피해를 줄일 수 있으나 Supabase Edge 송신 IP가 고정인지 미확인 | 관찰 | https://platform.claude.com/docs/en/release-notes/overview |
| Message threads·텍스트 워터마크·요청 128MB | — | 단일 턴·64KiB 요청이라 해당 없음 | 무관 | 같은 출처 |

### 6. 접근성·보안 표준

- W3C WAI 뉴스는 09-25 이후 새 항목 없음. Web App Manifest(11-06)·AccName 1.2(11-04)·Core-AAM 1.2 CR(11-05) 개정, CSP·Trusted Types·WCAG 문서는 11월 갱신 없음. OWASP 신규 발표 없음. 분류: 관찰/무관. 출처: https://www.w3.org/TR/ , https://www.w3.org/WAI/news/

### 1회차 미결 항목 현황

1. **Supabase 새 키 이전:** 코드 완료(Edge 6개 함수가 새 키를 먼저 읽고 naver cron은 `apikey` 헤더). 남은 일은 소유자 몫인 Vault `haedo_naver_service_role_key`를 `sb_secret_`로 교체하는 것과 레거시 키 끄기 승인.
2. **iOS 27 HEIC 경로:** 실기기 확인 전 그대로(27.3 beta에도 HEIC 변경 없음).
3. **haedo-ai verify_jwt:** false로 배포 완료. 서명 키 회전 전에는 `haedo-discovery-private`(true)만 따로 결정.
4. **개인 화면 CSP:** 여전히 미적용(로드맵 "다른 사용자를 전제로 한 작업은 뒤로").
5. **idb·supabase-js:** 보안 사유가 없어 유지(최신 8.0.4·2.119.0).
6. **Adaptive Dark Mode:** 아직 beta, 결정 보류.

### 총괄 판정 (2026-11-09)

- **적용 필요:** 이번 회차에는 없다. 영향이 확인된 보안 권고가 없고 플랫폼 변경도 앱 코드 수정을 요구하지 않는다.
- **관찰(다음 작업에 묶음):** undici lock 7.30.2 갱신은 다음 Edge 배포 때, prosemirror-model 1.25.13은 B2 편집기 연결의 vendor 갱신 때 함께. `interactive-widget`은 Safari 27.3 정식 출시 뒤 실기기 글쓰기 묶음에서 비교 실험. 운영 Storage S3 프로토콜 상태는 총괄이 대시보드 조회 권한이 생기면 확인(이번 세션 도구로는 설정을 읽을 수 없음).
- **소유자 승인·조치 필요:** Vault 비밀값 `sb_secret_` 교체와 레거시 키 끄기(1회차부터 대기). 서명 키 회전을 할 계획이 생기면 그 전에 `haedo-discovery-private` verify_jwt 방침 결정.

### 자가개선 (지난 주 작업)

- **검사 판정 실수:** 11-08 통합에서 `$(node … | tail -1)` 뒤에 `${PIPESTATUS[0]}`를 읽어 실패한 검사(feature-flow 11/12)를 통과로 기록했다가 다시 돌려 찾았다. → 실제 종료 코드로만 판정한다(AGENTS.md 운영에서 배운 점에 추가).
- **병렬 작업 통합 회귀:** 작업자 셋이 각자 통과했지만 합치자 820px 글 메뉴 패널이 단계 막대를 가렸고, 새 `목표 추가` 링크가 기존 검사 선택자 3곳을 모호하게 만들었다. 총괄이 새로 짠 연결 코드는 같은 일을 하는 기존 도우미를 쓰지 않아 거짓 떠남 확인창을 만들었다(검수 MAJOR). → 통합본 전체 재검사, 기존 도우미 재사용(AGENTS.md에 추가).
- **CI 실패 처리:** 이번 주 CI·통합 검사 실패는 모두 재현해 원인을 확정한 뒤 고쳤다. 검사 경합(홈 복귀 초점과 입력, 메뉴 초점 대기, 늦게 불러오는 RSS 모듈), 제품 동작 변화에 따른 규칙 변경(RSS 격리 Auth 호출 수, 새 링크로 모호해진 선택자), 실제 통합 결함(820px 메뉴 패널)이었다. 재현이 안 된 11-07 `nine-public` 1건은 미해결 기록을 유지한다. 타이밍을 고정하는 재현 장치(rAF 지연 주입, 프레임 붙잡기)가 "간헐"을 결정적으로 만드는 데 효과적이었다.

## 주간 기술 동향 점검 — 2026-11-04 (1회차)

기준: 저장소 `main` 작업 트리 f99a344, AI 제안 브랜치 `origin/claude/relaxed-mayer-7e42wi`(ed0e539). 읽기 전용으로 조사했다(편집·커밋·운영 DB 조회 없음). 확인일은 모두 2026-11-04.

**네트워크 제약:** 이 세션에서 `gh api`(GitHub REST, 대상 저장소 releases·advisories)는 HTTP 403(“GitHub access … not enabled for this session”)으로 막혔다. 그래서 GitHub Advisory DB를 직접 조회하지 못했고, GHSA를 모아 두는 OSV API(`api.osv.dev`)와 npm registry, github.com 웹 페이지(WebFetch)로 대신 확인했다. 그 밖의 공식 출처는 모두 열렸다.

### 1. 동봉 라이브러리 (`vendor/`, Edge 의존성)

| 라이브러리 | 저장소 판 | 최신 공식 판 | 보안 권고(해당 판) | 실제 영향 | 분류 | 출처 |
|---|---|---|---|---|---|---|
| Quill | 2.0.3 | 2.0.3 (2025-01) | **GHSA-v3m3-f69x-jf25 / CVE-2025-15056**, LOW(CVSS4 2.0), 패치 없음. `getSemanticHTML()`/`getHTML()`로 내보낸 HTML에 formula·video embed 값이 이스케이프 없이 들어감 | 앱은 HTML 내보내기를 쓰지 않음(`getSemanticHTML`/`getHTML`/`dangerouslyPasteHTML` 호출 0, AI 브랜치도 0). `assets/life/photo-post-ui.js:1536` formats에 formula·video 없음. 본문은 Delta ops로 저장(`:1585`) | 무관(감시 유지) | https://github.com/advisories/GHSA-v3m3-f69x-jf25 , https://fluidattacks.com/advisories/diomedes |
| Quill 번들의 lodash-es 4.17.21 | 번들 포함 | — | GHSA-r5fr-rjxr-66jc(`_.template`), GHSA-xxjr-mmjv-4gpg(`_.unset/_.omit/_.pullAt`) | `vendor/quill/quill.js`에 해당 함수 없음(트리셰이킹, 검색 0건) | 무관 | https://osv.dev/vulnerability/GHSA-xxjr-mmjv-4gpg |
| markdown-it | 15.0.3 | 15.0.3 | 없음 | `html:false, linkify:false`(`assets/life/source-markdown.js:99`) + DOMPurify | 무관 | https://registry.npmjs.org/markdown-it/latest |
| DOMPurify | 3.4.17 | 3.4.17 (2026-10-12) | 없음 | — | 무관 | https://registry.npmjs.org/dompurify/latest |
| js-yaml | 5.5.0 | 5.5.0 | 없음 | — | 무관 | https://registry.npmjs.org/js-yaml/latest |
| idb | 8.0.3 | 8.0.4 (2026-10-06) | 없음 | 변경 내역은 공식 CHANGELOG·Releases에 아직 없음 | 관찰 | https://registry.npmjs.org/idb |
| supabase-js(auth/storage/postgrest/realtime) | 2.117.2 | 2.118.0 (2026-10-15) | 없음 | 2.117.3: storage 멀티파트에서 필드를 파일보다 먼저 보냄, postgrest TimeoutError 처리. 2.118.0: storage content-encoding, postgrest computed field. 보안 수정은 예제·CI 의존성뿐 | 관찰 | https://github.com/supabase/supabase-js/releases/tag/v2.117.3 |
| lucide-static | 1.51.0 | 1.68.0 (2026-11-04) | 없음 | 아이콘만 추가됨. 보안 영향 없음 | 무관 | https://registry.npmjs.org/lucide-static |
| fflate | 0.8.3 | 0.8.3 | 없음 | — | 무관 | https://registry.npmjs.org/fflate/latest |
| daisyUI CSS | 5.7.16 | 5.7.50 | 없음 | `timeline.html`에서만 쓰는 CSS | 무관 | https://registry.npmjs.org/daisyui/latest |
| Pretendard | 1.3.9 | 1.3.9 (2023-11) | 없음 | — | 무관 | https://registry.npmjs.org/pretendard/latest |
| Edge `haedo-naver-blog` deno.lock(cheerio 1.2.0, undici 7.30.1 외 23개) | — | cheerio 1.2.0 최신 | 23개 모두 OSV 0건 | — | 무관 | https://api.osv.dev |

### 2. 플랫폼 (최근 약 2개월)

| 항목 | 내용 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| iOS/iPadOS 27·Safari 27.0 (09-14), 27.0.1 (09-28), 27.1 (10-23), 27.2 (10-26) | 공개 보안 릴리스 가운데 “actively exploited” 표시 없음 | 기기를 최신으로 유지하면 됨 | 관찰 | https://support.apple.com/en-us/100100 |
| Safari 27.0: **HEIC를 JPEG로 바꾸던 업로드·드래그 동작을 고침** | 앞으로 iPhone·iPad에서 고른 사진이 HEIC 그대로 들어온다 | 업로드한 HEIC는 원본으로 두고 보기용 JPEG를 만드는 처리(`assets/life/photo-post.js:427` createImageBitmap)를 모든 iPhone 사진이 지나게 된다. 실제 기기에서 확인해야 함 | **적용 필요(실기기 확인)** | https://webkit.org/blog/18325/webkit-features-for-safari-27-0/ |
| Safari 27.0: 한국어 IME가 조합을 빠져나가 스페이스를 두 번 눌러야 하던 회귀 수정, contentEditable 선택 유실 수정 | 편집기(Quill) 한글 입력에 유리하다 | iPadOS 27에서 한글 조합 회귀 검사를 다시 하면 좋다 | 관찰 | 같은 출처 |
| Safari 27.0: IndexedDB 버그 수정 3건(배경 트랜잭션 정지, upgrade abort 뒤 v0, worker 복구) | 여러 탭·앱 전환을 쓰는 동기화에 유리 | — | 관찰 | 같은 출처 |
| Safari 27.0: CSP nonce/hash/trusted-types 파싱 강화 | `blog.html`·`cover.html` CSP는 단순 source만 사용 | — | 무관 | 같은 출처 |
| Safari 27.3 beta: **Adaptive Dark Mode**(11-03) | 사용자가 켜면 dark를 지원하지 않는 밝은 사이트를 어둡게 바꾼다. `light dark`를 선언한 사이트는 그대로 두고, 끄려면 `color-scheme: light only`(beta 1은 `only` 미지원) | 앱은 `color-scheme: light`만 선언(`assets/app.css:3`, `assets/life/ui.css:4`)해서 변환될 수 있다. 그러면 검증한 대비가 깨질 수 있다 | 관찰(정식 출시 때 결정) | https://webkit.org/blog/18541/introducing-adaptive-dark-mode/ |
| Safari 27.1/27.2 | 접힘 기기 API, 쿠키 7일 상한 CNAME 예외 수정, transient activation 수정 | 무관 | 무관 | https://webkit.org/blog/18515/webkit-features-for-safari-27-2/ |
| Safari 7일 스크립트 저장소 상한 | 앱은 `navigator.storage.persist()`를 호출하지 않음(검색 0건) | 계정 자동 동기화가 기본이라 피해는 아직 올리지 못한 대기열(outbox)과 초안에 한정된다 | 관찰 | https://searchengineland.com/what-safaris-7-day-cap-on-script-writeable-storage-means-for-pwa-developers-332519 |
| Chrome 157 stable (11-03), 156 (10-29) | 156: IndexedDB SQLite 백엔드(새 저장소에만, API 변화 없음). 157: WebSocket이 열린 페이지도 bfcache에 들어감(단계 출시), Sanitizer `javascriptURLs` 옵션 | 앱은 Realtime/WebSocket을 쓰지 않음(검색 0건). Sanitizer는 Safari에서 쓸 수 없어 DOMPurify 유지 | 관찰(IDB) / 무관 | https://chromiumdash.appspot.com/fetch_releases?channel=Stable&platform=Mac , https://chromestatus.com/feature/5161589557821440 |
| Web Locks·BroadcastChannel | 두 엔진 모두 지원. Safari 27은 lock 요청이 정리된 뒤 abort 처리만 고침 | — | 무관 | WebKit 27.0 |

### 3. Supabase

| 항목 | 내용 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| **레거시 `anon`/`service_role` JWT 키 폐지 예정(“by the end of 2026”)** | Edge에서는 `SUPABASE_SECRET_KEYS`·`SUPABASE_PUBLISHABLE_KEYS`(JSON, 이름별) 사용을 권고. 단수형 `SUPABASE_PUBLISHABLE_KEY`/`SUPABASE_SECRET_KEY`는 로컬 CLI용 | 세 Edge 함수가 `SUPABASE_SERVICE_ROLE_KEY`를 읽음: `supabase/functions/haedo-blog-media/index.ts:141`, `supabase/functions/haedo-naver-blog/handler.mjs:40-42,82`, AI 브랜치의 `supabase/functions/haedo-ai/handler.mjs:248-251`. 폴백 `SUPABASE_PUBLISHABLE_KEY`(단수)는 호스팅 환경에 없다. 네이버 cron은 Vault의 service_role JWT를 `Authorization: Bearer`로 보낸다(`supabase/operations/naver-collection-activation.sql:80-83`). `sb_secret_`는 JWT가 아니어서 Bearer로 쓸 수 없다. 레거시 키를 끄면 이 경로가 모두 멈춘다. 클라이언트는 이미 `sb_publishable_`만 받는다(`assets/platform-auth.js:38`) | **적용 필요** | https://supabase.com/docs/guides/api/api-keys , https://supabase.com/docs/guides/functions/auth |
| JWT 서명 키 회전과 `verify_jwt` | “Verify JWT를 켠 Edge 함수가 있으면 회전이 앱을 깨뜨릴 수 있다. 이 설정을 꺼야 한다.” | 기존 두 함수는 `verify_jwt=false`로 직접 확인한다. haedo-ai는 주석에 “platform JWT verification may stay enabled”라고 적혀 있다 → 회전 전에 끄고 배포하는 쪽이 일관됨 | 관찰(AI 배포 때 결정) | https://supabase.com/docs/guides/auth/signing-keys |
| Postgres 15.19/17.11 (09-25) | CVE 44건 수정. ltree/btree_gist 재색인, pgcrypto 레거시 cipher 재암호화 | 마이그레이션에서 ltree·btree_gist·pgp_* 사용 0건. 쓰는 확장은 pg_cron·pg_net뿐 | 무관(운영 판 확인은 총괄 몫) | https://supabase.com/changelog |
| 시간대 버그(10-30), TLS 1.2 CBC 암호 폐지(11-10) | Vancouver 등 3개 시간대 / 오래된 TLS 클라이언트 | 해당 없음 | 무관 | https://supabase.com/changelog |
| 범위를 좁힌 개인 접근 토큰 GA (10-06) | 프로젝트·권한 단위로 제한 | `.mcp.json`의 `SUPABASE_ACCESS_TOKEN`을 이 프로젝트와 필요한 권한만 가진 토큰으로 바꾸면 피해 범위가 줄어든다 | 관찰(소유자 조치) | https://supabase.com/changelog |
| supabase-js 2.118.0 | 위 표 참고 | — | 관찰 | — |

### 4. Anthropic API (AI 제안 `haedo-ai`)

| 항목 | 확인 결과 | 설계와 대조 | 분류 | 출처 |
|---|---|---|---|---|
| 요금 | Haiku 5.5: 입력 $0.10 / 출력 $0.50 per MTok(프롬프트 100K 토큰 이하; 초과 시 $0.50/$2.50). Sonnet 5.5: $2 / $10. 캐시 읽기는 Haiku $0.01, Sonnet $0.10. `inference_geo:"us"`는 1.1배 | 마이그레이션 `20261104090000_life_ai_usage.sql:54-64`의 단가와 일치. 요청은 최대 64 KiB라 100K 구간 아래 | 무관(일치) | https://platform.claude.com/docs/en/about-claude/pricing |
| 데이터 보존 | API 입력·출력은 30일 안에 자동 삭제. 사용 정책 위반으로 표시되면 최대 2년, 분류 점수는 7년. ZDR은 계약으로만 가능 (최종 갱신 2026-07-01) | `docs/life-tools-design/writing-ai-review.md:136`에 예외까지 적혀 있다. 첫 사용 안내 UI는 아직 없음. 안내 문구에 “위반 표시 시 더 길게”를 넣을지 결정 필요 | 관찰 | https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data |
| 구조화 출력 `output_config.format` | stable, Haiku 5.5·Sonnet 5.5 지원. `additionalProperties:false` 필수. min/maxLength·minimum 미지원. refusal이나 max_tokens면 스키마와 다를 수 있음. 스키마 문법은 처음 컴파일 뒤 24시간 캐시 | 핸들러의 두 스키마는 제약에 맞는다. `stop_reason`을 확인한 뒤에만 본문을 파싱한다(`handler.mjs:325-327`) | 무관(일치) | https://platform.claude.com/docs/en/build-with-claude/structured-outputs |
| effort·thinking·버전 `2026-10-21` | Haiku 5.5 기본 effort는 medium이라 명시가 필요하다. 2026-10-21에서는 temperature/top_p/top_k가 400. Sonnet 5.5는 `thinking:{type:"disabled"}`가 400 | 핸들러가 effort를 명시하고 thinking·sampling 값을 보내지 않는다 | 무관(일치) | Claude API 스킬 문서(공식 문서 캐시), https://platform.claude.com/docs/en/api/migration-2026-10-21 |
| refusal 과금·대체 모델 | 출력 전 refusal은 `bio`·`frontier_llm`·`reasoning_extraction` 범주면 과금. Sonnet 5.5는 서버 측 `fallbacks:"default"`(beta `server-side-fallback-2026-07-01`) 사용 가능. Haiku 5.5는 서버 측 대체 모델·대체 크레디트 없음 | 핸들러는 stop_reason과 관계없이 usage로 정산한다(올바름). 대체 모델을 켜면 다른 모델 단가가 필요한데, 비용 함수가 그 모델을 거부한다 → 지금처럼 `ai_refused`로 표시하는 편이 단순 | 관찰 | https://platform.claude.com/docs/en/build-with-claude/refusals-and-fallback |

### 5. 접근성·보안 표준

| 항목 | 내용 | 앱 영향 | 분류 | 출처 |
|---|---|---|---|---|
| WCAG 3 Working Draft (2026-09-10) | 아직 초안. WCAG 2.2가 현행 기준 | 변경 불필요 | 관찰 | https://www.w3.org/WAI/news/ |
| WCAG-EM 2.0 Group Note (2026-07-23) | 웹 앱 평가 방법론 | 접근성 검수 절차를 짤 때 참고 | 관찰 | 같은 출처 |
| 개인 화면의 CSP 부재 | `blog/cover/share/series.html`에만 meta CSP가 있다. `index/life/workspace/login/timeline/privacy.html`에는 meta CSP가 없다(인라인 스크립트 0, 인라인 핸들러 0, `innerHTML =` 41곳). 단, `index.html`·`life.html`은 `assets/shell.js`가 실행 시 `frame-src`만 담은 CSP를 넣는다(PR181, 프리로드 보존 목적) — 총괄 정정 | AI 출시로 개인 글이 화면과 Edge 사이를 오가므로 XSS 2차 방어가 될 meta CSP 추가를 권고 | 관찰(다음 묶음 후보) | https://webkit.org/blog/18325/webkit-features-for-safari-27-0/ (CSP 수정 목록) |
| Permissions-Policy | GitHub Pages는 응답 헤더를 설정할 수 없고 meta로는 지원되지 않는다 | 설정할 수단 없음 | 무관 | — |

### 우선순위 조치 목록

1. **[적용 필요] Supabase 새 API 키로 이전 준비 (2026년 말 전, 레거시 키를 끄기 전)**
   - Edge 세 함수: `SUPABASE_SECRET_KEYS`의 JSON에서 `default`를, `SUPABASE_PUBLISHABLE_KEYS`의 JSON에서 `default`를 먼저 읽고, 레거시 `SUPABASE_SERVICE_ROLE_KEY`·`SUPABASE_ANON_KEY`는 폴백으로만 둔다. 대상: `supabase/functions/haedo-blog-media/index.ts:141`, `supabase/functions/haedo-naver-blog/handler.mjs:40-42,82`, `supabase/functions/haedo-ai/handler.mjs:246-251`(AI 브랜치, 출시 전에 반영하면 재작업이 없다).
   - 서버 키 일치 판정(`key !== SUPABASE_ANON_KEY …`)을 `apikey` 헤더 기준으로 바꾼다. `sb_secret_`는 JWT가 아니어서 `Authorization: Bearer`로 보낼 수 없다.
   - 네이버 cron(`supabase/operations/naver-collection-activation.sql:80-83`)은 `apikey: sb_secret_…` 헤더로 바꾸고 Vault 비밀값 이름을 새로 만든다. 운영 적용은 총괄만 한다.
   - 완료 기준: 레거시 키가 꺼진 격리 환경(로컬 CLI)에서 세 함수 회귀 검사 통과. 운영은 새 키로 배포 → 확인 → 레거시 비활성은 소유자가 승인한 뒤에 한다.
2. **[적용 필요·실기기] iOS/iPadOS 27에서 HEIC 업로드 경로 확인.** Safari 27이 HEIC를 그대로 넘기므로 iPhone 사진으로 다음을 확인한다: 원본 HEIC 보관, 보기용 JPEG 생성(`assets/life/photo-post.js:427`), 메타데이터를 뺀 공개 사본(`supabase/functions/haedo-blog-media/index.ts`). 한글 조합 회귀도 iPadOS 27에서 같이 확인한다. 사용자가 할 확인이다.
3. **[관찰→결정] haedo-ai 배포 설정:** `verify_jwt=false`로 배포해 다른 함수와 맞춘다(서명 키 회전에 대비). 첫 사용 안내 문구에 “30일 보존(정책 위반 표시 시 더 길게)”을 넣을지 정한다.
4. **[관찰] 개인 화면에 meta CSP 추가(별도 묶음):** `script-src 'self'; connect-src https://<project>.supabase.co …; object-src 'none'; base-uri 'none'`부터 시작한다. 대상 파일은 `index.html`, `life.html`, `workspace.html`, `login.html`, `timeline.html`. YouTube oEmbed 등 실제로 연결하는 곳을 먼저 목록으로 만든다.
5. **[관찰] 작은 갱신:** supabase-js 2.118.0, idb 8.0.4로 올릴지는 다음 vendor 갱신 때 정한다(보안 사유 없음). Adaptive Dark Mode는 정식 출시 때 `color-scheme: light only` 적용 여부를 정한다(`assets/app.css:3`, `assets/life/ui.css:4`). 범위를 좁힌 Supabase PAT로 교체하는 일은 소유자 조치다.

### 미검증·한계
- GitHub REST(Advisory DB, releases API)는 세션 권한 때문에 403이었다. GHSA 확인은 OSV로 대신했다.
- idb 8.0.4의 변경 내역은 공식 출처에서 찾지 못했다.
- 운영 Supabase 프로젝트의 Postgres 판·키 상태·함수별 `verify_jwt`는 운영 DB를 읽어야 해서 조회하지 않았다(총괄 몫).
- Chrome 157의 상세 deprecation은 chromestatus 기능 목록만 확인했다.

### 총괄 판정 (2026-11-04)

- **1. Supabase 새 API 키 이전:** 적용한다. AI 세션이 `haedo-ai`(출시 전)와 기존 두 함수·네이버 cron 호출을 새 키 우선·레거시 폴백으로 바꾼다. 레거시 키 비활성은 소유자 승인 뒤에만 한다.
- **2. iOS/iPadOS 27 HEIC 경로:** 소유자 실기기 확인 항목으로 로드맵에 올린다.
- **3. haedo-ai 배포 설정:** `verify_jwt=false`로 배포한다. 함수가 `/auth/v1/user`로 직접 확인하므로 다른 두 함수와 같은 방식이다. 첫 사용 안내에는 "입력은 30일 안에 삭제(정책 위반 표시 시 더 길게 보관)"를 넣는다.
- **4. 개인 화면 CSP:** 다음 묶음 후보로 둔다. `shell.js` 주입 방식과 같이 설계해야 하므로 최적화 세션 범위가 끝난 뒤 다시 정한다.
- **5. 작은 갱신:** 보안 사유가 없으므로 다음 vendor 갱신 때 함께 정한다.
