# 오픈소스 검토와 재사용 결정

## SNS 수신 전용 연결 — 설계 비교, 도입 전 — 2026-11-05

[SNS 자동 연결 전략](sns-automation-strategy.md)의 서비스별 공식 경로·요금·보존 조건과 기존 네이버/PR145 재사용 표를 비교 근거로 삼는다. 확인 기준은 `main 9570f3d`, 총괄 요청은 [#193](https://github.com/wonchance-art/life-haedo/issues/193)이다. 아직 구현·계정 연결·운영 설치는 하지 않았다.

- **우선안:** 기존 Supabase Edge/Cron·Auth·비공개 자료·계정 동기화의 계약을 재사용하고 원천별 adapter만 분리한다. Naver 전용 parser/기준선·허용 호스트는 범용으로 개방하지 않는다. PR145의 미병합 개인 본문 캐시 원본도 재사용 검토 대상이다.
- **조건부 parser 후보:** fast-xml-parser v5.12.0(MIT, 11/03 릴리스)의 보안 수정 이력·Deno 호환·자원 제한과 RSS/Atom 정규화를 fixture 실험으로 비교한다. rss-parser의 manifest 3.13.0은 확인했지만 최신 npm·전이 보안 감사는 미확인이다.
- **보류/참고:** atproto 공식 lex/API/OAuth SDK는 공개 GET 이후 필요할 때 호환 검증한다. Mastodon 서버 자체 배포는 필요 없다. n8n 2.46.6은 별도 실행 서버·보안 업데이트 부담, Postiz 2.25.3은 외부 발행 목적 때문에 이번 수신 전용 범위에 도입하지 않는다.
- 공식 릴리스·라이선스·직접 보안 공지와 정확 출처는 위 전략 문서에 있다. 설치·의존성 감사·성능 실험 완료나 최신 버전 무취약을 주장하지 않는다. X/YouTube 등의 정책 제한 캐시를 불변 원문·백업으로 우회 보관하지 않는다.

## 기기 안 비슷한 문단 — Obsidian Smart Connections 비교, 실험 후 기각 — 2026-11-02

| 비교 | 확인 내용(2026-11-02 KST) | 판단 |
| --- | --- | --- |
| [Smart Connections](https://github.com/brianpetro/obsidian-smart-connections) | README 기준 v4다. 플러그인에 로컬 임베딩 모델이 들어 있고, 지금 보는 노트와 의미가 비슷한 노트를 점수와 함께 Connections 보기에 보여 준다(점수는 모델에 따라 달라진다고 명시). "Private and offline by default". 문단(블록) 단위 연결과 점수·순위 설정은 유료 Pro 기능이다. 라이선스는 Smart Plugins License(소스 공개, 경쟁 제품 제한)다. GitHub Releases 항목은 비어 있다. | **설계 참고만 하고 직접 도입하지 않는다.** Obsidian 플러그인 API와 라이선스 제한 때문에 해도에 코드를 가져올 수 없다. "후보와 점수만 보여 주고 연결은 사람이" 원칙만 참고했다. |
| 기존 해도 임베딩 워커 재사용 | 해도의 워커는 Transformers.js 4.3.1 + MiniLM-L12 다국어, 고정 revision, 명시 준비 방식이다. 새 의존성 없이 문단 색인 실험에 그대로 썼다(제품 파일 무수정). | 합성 평가 세트에서 오탐 ≤ 0.20 임계값의 Hit@3가 0.229로, 기존 공통어 규칙과 같았다. 275자 문단 200개 색인이 CPU 4배 감속에서 243초였다. **기각.** 기존 `rediscovery.js` 규칙을 유지한다. 근거는 [실험 문서](../design-review/similar-paragraphs-experiment.md). |

다시 검토할 조건은 실험 문서의 "바꿀 조건"을 따른다. 같은 크기 안의 문장 유사도 보정 모델과 개발 세트 선행 기준이 필요하다. 이번 조회는 README 확인이며 플러그인 설치·실행·보안 감사는 하지 않았다.

## 자료실 기본 계정 보관과 기존 CAS/outbox 재사용 — 2026-10-24

사용자 요청으로 자료 영역의 기본 정책을 비공개 계정 자동 보관으로 바꾼다. 새 프레임워크보다 기존 단일 Supabase SDK/인증·Core Sync/CompositionSync의 두 엔진·owner/revision CAS·영속 operation 영수증과 IDB 캐시를 재사용하고 LibraryMeta를 도메인 adapter로 연결한다. 원본 첨부도 기존 ZIP 검증/Blob DB를 재사용한다. [대상·이관·순서·실패 복구](../design-review/account-library.md). 앱의 새 런타임 의존성은0이며 범용 복제 엔진·SDK 업그레이드는 추가하지 않았다.

| 공식 후보 | 최신 확인·라이선스·유지관리 | 판단·비용 |
| --- | --- | --- |
| PowerSync Web2.5.0 | npm latest와 [web 개별 공식 릴리스](https://github.com/powersync-ja/powersync-js/releases/tag/%40powersync/web%402.5.0),2026-10-19. 정확 태그 commit `c8f90891d3f95e8f124bc649cfd7a9887790bf72`의 [Apache-2.0 SDK LICENSE](https://github.com/powersync-ja/powersync-js/blob/c8f90891d3f95e8f124bc649cfd7a9887790bf72/LICENSE). 비보관 repo·10/22 push. 모노레포 latest인 React Native와 web 릴리스를 구분했다. | [공식 구조](https://docs.powersync.com/architecture/architecture-overview.md)는 SQLite client+별도 sync service+[업로드 backend connector](https://docs.powersync.com/configuration/app-backend/setup.md)다. 현재 JSON snapshot/RPC·정확 판·백업을 그대로 연결하는 교체품이 아니다. [Cloud 가격](https://www.powersync.com/pricing)은 Free $0/월·1주 비활성 후 중지, Pro $49/월부터/초과량 별도. [자가 호스팅](https://docs.powersync.com/intro/self-hosting.md)도 운영이 필요하며 [Service LICENSE](https://github.com/powersync-ja/powersync-service/blob/main/LICENSE)는 SDK와 다른 FSL-1.1-ALv2(경쟁 사용 제한·해당 버전 공개2년 후Apache)다. 영속 업로드/체크포인트 **설계 참고**, 직접 도입 없음. |
| RxDB17.6.0 | 기존10/6 조사와 같은 npm latest·[공식 릴리스](https://github.com/pubkey/rxdb/releases/tag/17.6.0),2026-10-05 UTC. gitHead `9d60a86373730211c291f8c25668fca7aa531887`, [Apache-2.0 core 전문](https://github.com/pubkey/rxdb/blob/17.6.0/LICENSE.txt). 비보관·10/23 push. | [Supabase 플러그인](https://github.com/pubkey/rxdb/blob/17.6.0/docs-src/docs/replication-supabase.md)의 PostgREST·Realtime·checkpoint/_modified/soft-delete와 로컬 스키마 이전이 필요하다. [기본 충돌 처리](https://github.com/pubkey/rxdb/blob/17.6.0/src/replication-protocol/default-conflict-handler.ts)는 master를 남기고 fork를 버려 양쪽 보존을 별도 구현해야 한다. [공식 가격](https://rxdb.info/premium/)의 무료 core와 Pro 월환산$99부터/Pro Plus$239부터·연간 계약을 구분한다. 증분 복제/재시도 **설계 참고**, 직접 도입 없음. |

정확 버전의 직접 공개 advisory [PowerSync Web2.5.0](https://api.github.com/advisories?ecosystem=npm&affects=%40powersync%2Fweb%402.5.0&per_page=100)·[RxDB17.6.0](https://api.github.com/advisories?ecosystem=npm&affects=rxdb%4017.6.0&per_page=100)는2026-10-23 UTC 공개 GET에서200·빈 목록이었다. 전이 의존성·PowerSync Service·WASM 전체 감사나 안전성 보장이 아니다. 후보 설치/audit/실행은 하지 않았다. Service 라이선스는 조사 시점 main 전문이며 제품에 복사하지 않았다. 기존 Supabase 재사용에도 DB/대역폭·polling 비용과 상태 기계/보존 회귀 비용은 남으며 실사용 요금은 조회하지 않았다.

Supabase 스킬을 읽고 공식 [changelog.md](https://supabase.com/changelog.md)를 확인했다. 관련10/12 [TLS CBC 중단](https://supabase.com/changelog/cbc-tls-ciphers-deprecated)은11/10부터 구형 클라이언트에 영향 가능·TLS1.3 변화 없음,9/25 [Postgres15.19/17.11](https://supabase.com/changelog/postgres-15-19-17-11-breaking-changes)은ltree/legacy PGP/btree_gist/custom operator 변경이라 이번 일반 JSONB/CAS와 구분했다.4/28 [새 테이블 API 자동 노출 중단](https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically)에 따라 접근 GRANT와 RLS는 별도 확인한다. 실제 프로젝트 영향/설치를 이 조회로 확정하지 않는다.

`supabase_search_docs`의 Content API schema504 뒤 공식 Markdown으로 [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security.md)·[RPC/functions](https://supabase.com/docs/guides/database/functions.md)·[JSONB](https://supabase.com/docs/guides/database/json.md)·[Postgres Changes](https://supabase.com/docs/guides/realtime/postgres-changes.md)를 확인했다. 인증 role만으로 owner 격리되지 않으며 owner 조건·권한/EXECUTE·고정 search_path를 검수한다. JSONB 외곽 직렬화의 공백/키순서를 원문 해시로 삼지 않고 raw 문자열/기존 해시를 보존한다. Realtime의 구독자별 권한 검사·순서용 단일스레드·DELETE RLS 예외를 고려해 기존 visible/online/focus polling을 우선한다. 이 선택은 자동 복제 보장이 아니며 재연결/확인·충돌·유실 ACK 복구는 앱의 책임이다.

SQL 검수 전용 [pg8.23.1](https://registry.npmjs.org/pg/latest)은 공식 npm 최신·gitHead `0980cefebe0ae461da8883703be049fe13ca96cf`·[고정 태그 MIT 전문](https://github.com/brianc/node-postgres/blob/pg%408.23.1/LICENSE)을 확인하고 [검수 전용 package](../../tests/sql-ci/package.json)·[lock](../../tests/sql-ci/package-lock.json)에 고정했다. 해당 lock audit은0이며 [정확 버전 직접 advisory](https://api.github.com/advisories?ecosystem=npm&affects=pg%408.23.1&per_page=100)도 빈 목록이었다. GitHub releases/latest는404여서 npm 배포와 공식 고정 태그로 확인했으며 앱 런타임/공개 셸에 싣지 않는다.

최종 전체 단위1,469개·정적22/169/714·SDK/IDB 브라우저5흐름·SW159→160 PWA9개, 실제 PostgreSQL SQL28개(경합2개 포함)·PGlite26개와 운영의 정확SQL3개 설치/감사·합성HTTP26개를 통과했다. 운영 Storage preflight400과 manifest owner 변수42702를 별도 교정 SQL로 해결했고 기존 Core/Composition7개 정의·grant는 유지했다. 마지막 표시 교정의 focused 왕복·새3폭도 통과했으며 정확 CI·공개 배포·사용자 실기 확인과는 구분한다. 검수 범위와 최초 실패/복구 근거는 연결 설계의 최신 결과를 따른다.

## 자료실 가상 폴더와 기존 CAS 재사용 — 2026-10-23

작은 계층형 분류·선택 이동·필터·백업에는 기존 Core 자료 목록·정확 판·Storage CAS/원자 설치·Workbench 백업 패턴과 네이티브 선택/목록을 재사용한다. 새 트리 프레임워크나 jQuery를 추가하지 않는다. Workbench의 `groups:{id,title,versionIds}`는 정확 판 묶음이며, 별도 Collection은 미디어 메타데이터라 폴더 상태로 이름만 바꾸지 않는다. 분류는 source ID의 별도 로컬 관계이고 기존 원문·원래 파일 경로를 유지한다. [제품·실패 복구·백업 계약](../design-review/material-folders.md).

| 공식 후보 | 최신 확인 버전·라이선스·유지관리 | 이번 판단 |
| --- | --- | --- |
| jsTree3.3.17 | [공식 릴리스](https://github.com/vakata/jstree/releases/tag/3.3.17),2024-09-03. npm latest와 gitHead `6256df013ebd98aea138402d8ac96db3efe0c0da`의 [MIT 전문](https://github.com/vakata/jstree/blob/6256df013ebd98aea138402d8ac96db3efe0c0da/LICENSE-MIT)·[README](https://github.com/vakata/jstree/blob/6256df013ebd98aea138402d8ac96db3efe0c0da/README.md)를 확인했다. 저장소는 비보관이지만 확인한 마지막 코드 push도2024-09-03이라 최근 활발한 유지관리라고 표시하지 않는다. | jQuery `^3.5.0`과 이벤트/트리 테마·드래그/지연 로드 등을 들여오는 비용보다 현재의 작은 분류 UI가 작다. 직접 도입·코드/자산 복사 없이 기능 대안으로 비교했다. |
| Fancytree2.38.5 | [공식 릴리스](https://github.com/mar10/fancytree/releases/tag/v2.38.5),2025-04-05. npm latest·gitHead `781e74f26ae02644ebf0b82fd22c05c0aad70cb4`의 [MIT 전문](https://github.com/mar10/fancytree/blob/781e74f26ae02644ebf0b82fd22c05c0aad70cb4/LICENSE.txt)·[README](https://github.com/mar10/fancytree/blob/781e74f26ae02644ebf0b82fd22c05c0aad70cb4/README.md)를 대조했다. 저장소는 비보관·2026-10-01 push이며 공식 README는 기능 완성·버그 수정 유지와 큰 신규 기능 미예정을 명시한다. | jQuery peer와 범용 tree/grid·키보드/인라인 편집·드래그/지연 로드 도입을 이번 필수 조건으로 만들지 않는다. 읽기/정확 원문/백업의 기존 저장 경계를 그대로 연결하는 데 네이티브 조작이 적합하다. |

정확 버전의 직접 공개 advisory는 [jsTree3.3.17](https://api.github.com/advisories?ecosystem=npm&affects=jstree%403.3.17&per_page=100)·[Fancytree2.38.5](https://api.github.com/advisories?ecosystem=npm&affects=jquery.fancytree%402.38.5&per_page=100) 모두0건이었다. 이는2026-10-23 직접 조회 결과이며 jQuery/전이 의존성 전체 감사나 안전성 보장은 아니다. 후보2개만 비교했으며 새 npm/vendor/런타임 의존성을 추가하지 않는다.

직접 유지할 범위는 제한된 깊이·순환/동일 형제 이름·분류 참조 검사, source ID별 한 기본 폴더와 하위 포함 필터, 기존 저장/복원에 연결하는 작은 어댑터다. 원격 파일시스템·드래그 트리·외부 링크 해석 엔진을 자체 개발하는 선택이 아니다. 대규모 가상화·트리 키보드 동작·지연 로드가 실제로 필요한 때 공식 프레임워크와 다시 비교하며 이번 검사만으로 그 성능/상호작용까지 입증하지 않는다. 실제 기존 기능 통합은 전체 단위1,367개·신규 분류4흐름·기존 자료3/Obsidian4/공통 백업3흐름과 SW158→159 PWA9개로 검수했다. 최초 로컬 ship 이후 CI가 확인한 네이티브 선택기14px를16px로 교정하고, 새4흐름/3폭에서 입력·선택기16px 이상 실측과 기존 조작 검사를 유지했다. Book의 기존 실패/지연 주입을 새 설치 경로에 연결한 것은 검사 보완이며 새 라이브러리 도입은 없다. PhotoPost는 제품 변경 없이 실제 진입 준비 대기를 보완해 기존14개 단언·15초/30초 제한을 유지한 최종14/14를 통과했다. 최초 CI 실패는 원형 로컬에서 재현되지 않아 정확 원인을 확정하지 않는다. 교정 소스·새3폭·최종 회귀 증거의 독립 판단은 검토한 로컬 범위에서 ship이며 교정 CI·공개 배포는 [PR134](https://github.com/wonchance-art/life-haedo/pull/134)의 확정 기록과 구분한다. 이 결과는 두 후보 라이브러리를 설치/실행하거나 실제 개인 보관함·기기의 분류 효용을 확인한 결과가 아니다.

## Obsidian YAML 속성과 원문 위치 — 2026-10-23

YAML의 따옴표·목록·줄바꿈·오류를 작은 정규식 파서로 다시 만들지 않는다. Markdown-it/DOMPurify·정확 원문/위치 어댑터를 유지하면서 일반 YAML 해석만 공식 로컬 파서에 맡긴다. 머리말의 시작/끝과 속성의 안전한 표시·원문 앵커는 제품의 제한 어댑터로 둔다. [공식 문법·지원표·보존](../design-review/obsidian-markdown.md).

| 후보 | 확인한 공식 배포/라이선스·유지관리 | 적합성 판단 |
| --- | --- | --- |
| js-yaml5.5.0 | [공식 npm latest](https://registry.npmjs.org/js-yaml/latest), gitHead `cb62b2dbbaa0b3e7379d83a5d69d8d52d21b6efb`; [CHANGELOG](https://github.com/nodeca/js-yaml/blob/cb62b2dbbaa0b3e7379d83a5d69d8d52d21b6efb/CHANGELOG.md)의2026-10-16과 [MIT 원문](https://github.com/nodeca/js-yaml/blob/cb62b2dbbaa0b3e7379d83a5d69d8d52d21b6efb/LICENSE)을 확인했다. 비보관 저장소의10/15 push, 공식 npm tarball SRI와 `dist/browser/js-yaml.umd.min.js`62,553바이트·공식 browser export를 대조했다. | 기존 빌드 없는 UMD 앱에 직접 도입한다. 최신5의 실제 타입 선언에 `load`·`JSON_SCHEMA`·`maxAliases`·`maxDepth`·중복 키 거절을 확인했으며4.x API를 추정해 쓰지 않는다. 브라우저 UMD에는 외부 require가 없고 npm의 argparse는 CLI 의존성과 구분한다. |
| yaml2.9.1 | [공식 릴리스](https://github.com/eemeli/yaml/releases/tag/v2.9.1),2026-09-11; npm latest·gitHead `1440ecd3d1bff41e4ac399f8f6839e810328bd16`, [ISC 원문](https://github.com/eemeli/yaml/blob/1440ecd3d1bff41e4ac399f8f6839e810328bd16/LICENSE)·비보관 저장소의9/23 push를 확인했다. browser export는 `browser/index.js` ESM이다. | 파서/문서 API 대안으로 비교했으나 현재 배포물은 여러 파일의 브라우저 ESM이며 공식 단일 UMD로 동봉하는 경로가 없어 이번 우선안으로 고르지 않는다. 직접 번들 체계를 추가해 문제 범위를 늘리지 않는다. |
| markdown-it-front-matter0.2.4 | [공식 npm latest](https://registry.npmjs.org/markdown-it-front-matter/latest), gitHead `a7f5e178f2f8f907e89cc0881d799243a0e98809`; MIT·[공식 코드](https://github.com/ParkSB/markdown-it-front-matter/blob/a7f5e178f2f8f907e89cc0881d799243a0e98809/index.js)·비보관 저장소의 마지막 push2024-06-16을 확인했다. | 첫 경계를 소비해 콜백에 문자열을 넘기는 플러그인이지 YAML 값 검증기가 아니다. 기존 정확 줄/블록 위치와 실패 원문 표시를 자동 보장하지 않으므로 직접 도입하지 않는다. |

각 정확 버전의 직접 공개 advisory는 [js-yaml5.5.0](https://api.github.com/advisories?ecosystem=npm&affects=js-yaml%405.5.0&per_page=100)·[yaml2.9.1](https://api.github.com/advisories?ecosystem=npm&affects=yaml%402.9.1&per_page=100)·[front-matter0.2.4](https://api.github.com/advisories?ecosystem=npm&affects=markdown-it-front-matter%400.2.4&per_page=100) 모두0건이었다. 이는2026-10-23 직접 조회이며 전이 의존성 감사·실행 안전성 보장이 아니다. 브라우저 UMD 밖의 CLI-only argparse3.0.3도 [정확 버전 직접 advisory](https://api.github.com/advisories?ecosystem=npm&affects=argparse%403.0.3&per_page=100)를 별도 조회했으며 직접 권고0건이었다. js-yaml GitHub `releases/latest`404는 npm 최신 버전·정확 gitHead·고정 CHANGELOG/LICENSE/실제 배포물 확인으로 보완했다.

공식 js-yaml UMD의 별도 익명 로컬 실험에서 제한 schema의 제목/날짜 문자열·목록과 `[[연결]]` 문자열은 해석했고, alias0·중복 키·JS 사용자 정의 태그·깊이 초과는 각각 거절했다. 이 별도 실험은 앱 전체 검수와 구분한다. 실제 통합은 공식 UMD62553바이트/SHA `02970a652376ad653ff069c606ee7440b0514f52ed94a98426cb52426c8e5a02`와 MIT·CLI-only argparse PSF 고지·manifest를 고정했고 소스맵의42개 소스에서 argparse가 브라우저에 동봉되지 않음을 확인했다. 최종 전체 단위1,344개·브라우저4흐름/15반례·기존 자료3흐름·SW157→158 PWA9개로 표시·위치·편집/백업·기존 데이터 보존을 검수했다. 독립 검토는 최종 소스와 동일 정상 투영/3폭 기하가 확인된 기존 캡처3장을 재사용한 범위의 ship이다. 최종 파서는 공식 `realMapTag`를 schema에 더해 비문자열 키를 먼저 문자열로 바꾸지 않은 상태에서 거절하고, 최상위 문자열 키·스칼라/스칼라 목록만 표시한다. parser에서 허용한 일반 YAML을 모두 화면 기능이나 실행 권한으로 승격하지 않는다. Obsidian 공식 [Properties](https://help.obsidian.md/properties)는 속성 안 Markdown과 중첩 속성 UI가 지원되지 않음을 명시하고 내부 링크의 따옴표와 고유 키를 요구한다.

## 연간 계획의 날짜표와 로컬 저장 — 2026-10-23

연도/나이를 붙인 연간 문장과12개 월 구간의 직접 편집이 목적이다. 기존 공통 탐색·네이티브 입력·계정/작업공간별 IndexedDB CAS를 재사용하고, 새 라이브러리 없이 엄격한 시간대 없는 달력 날짜 모델과 전용 계획 UI를 구현한다. 서버·이벤트 캘린더·날짜 전체 표준 구현을 자체 개발하는 선택이 아니다. [사용 장면·날짜 보존·교체 조건](../design-review/annual-plan.md).

| 후보와 확인 버전 | 공식 근거와 유지관리 | 이번 판단 |
| --- | --- | --- |
| date-fns4.4.0 · MIT | [공식 릴리스](https://github.com/date-fns/date-fns/releases/tag/v4.4.0),2026-05-29. npm latest와 일치하며 비보관 저장소의2026-10-22 push를 확인했다. 고정 commit `cd53d2538cfa318404eff7ade6449b49bf34562e`의 [MIT 원문](https://github.com/date-fns/date-fns/blob/cd53d2538cfa318404eff7ade6449b49bf34562e/pkgs/core/LICENSE.md)과 [addMonths](https://github.com/date-fns/date-fns/blob/cd53d2538cfa318404eff7ade6449b49bf34562e/pkgs/core/src/addMonths/index.ts)를 대조했다. | 월말 처리의 대안으로 참고했다. 현재 요구는 시간대 없는 연도·월·일과12개의 제한 구간뿐이어서 새 Date 기반 API·배포물을 추가하지 않는다. 기존 날짜를 보존하는 표시 투영 규칙은 별도 제품 정책으로 검수한다. |
| FullCalendar core7.1.3 · MIT | [공식 릴리스](https://github.com/fullcalendar/fullcalendar/releases/tag/v7.1.3),2026-10-16. npm latest·비보관 저장소의 같은 날 push·고정 [MIT 원문](https://github.com/fullcalendar/fullcalendar/blob/v7.1.3/LICENSE.md)과 [공식 문서](https://fullcalendar.io/docs)를 확인했다. [Premium 조건](https://fullcalendar.io/license)은 표준 MIT와 구분한다. | 날짜별 이벤트·드래그 캘린더는 여러 연도의 행과 같은 위치의 월별 텍스트를 비교하는 이번 구조와 다르다. 컴포넌트·코드·Premium 기능을 도입하지 않는다. 일/주 일정과 상호 이동이 실제로 필요해지면 다시 비교한다. |
| @js-temporal/polyfill0.5.1 · ISC | [공식 npm 메타데이터](https://registry.npmjs.org/@js-temporal/polyfill/latest)의 버전·gitHead `f3c07e503632ddf7ff918066f2eb30a9dcfa06ff`와 [ISC 원문](https://github.com/js-temporal/temporal-polyfill/blob/f3c07e503632ddf7ff918066f2eb30a9dcfa06ff/LICENSE), [고정 README](https://github.com/js-temporal/temporal-polyfill/blob/f3c07e503632ddf7ff918066f2eb30a9dcfa06ff/README.md)를 대조했다. 저장소는 비보관,2026-09-22 push를 확인했다. | PlainDate처럼 날짜와 시간대를 분리하는 설계를 참고했다. 전체 polyfill과 JSBI 의존성·별도 동봉/업데이트 비용보다 현재의 제한 날짜 검증이 작다. 사용자 지역·시간대·반복 규칙·여러 달력이 요구되면 직접 구현 범위를 늘리기 전에 재검토한다. |

각 정확 버전의 직접 공개 advisory 조회는 [date-fns](https://api.github.com/advisories?ecosystem=npm&affects=date-fns%404.4.0&per_page=100)·[FullCalendar core](https://api.github.com/advisories?ecosystem=npm&affects=%40fullcalendar%2Fcore%407.1.3&per_page=100)·[Temporal polyfill](https://api.github.com/advisories?ecosystem=npm&affects=%40js-temporal%2Fpolyfill%400.5.1&per_page=100) 모두0건이었다. 이는2026-10-23 조회 결과이며 전이 의존성 감사나 안전성 보장이 아니다. 직접 설치하지 않으므로 새 vendor·lockfile·런타임 의존성은 추가하지 않는다. date-fns의 [보안 정책](https://github.com/date-fns/date-fns/blob/main/SECURITY.md)은 최신 릴리스에 보안 수정을 적용한다고 명시한다. 확인한 FullCalendar·Temporal 루트 `SECURITY.md` 경로의404만으로 보안 정책 전체가 없다고 단정하지 않는다.

조회 한계: Temporal의 GitHub `releases/latest`는404여서 npm latest의 정확 gitHead·고정 README/CHANGELOG/LICENSE로 확인했다. date-fns의 과거 루트 `LICENSE.md`·`src/addMonths/index.ts` 경로는404였으며 해당 태그의 재귀 tree에서 관측한 `pkgs/core` 경로로 해결했다. 후보의 소스나 자산은 제품에 복사하지 않았다. 제한 날짜 모델의 유지 비용은 윤년·월말·기준 전환·순수 날짜/UTC 비혼용 테스트이며, 범용 시간대/일정 엔진의 유지 비용으로 넓히지 않는다. 자체 모델·기존 CAS를 포함한 최종 전체 단위1,328개, 실제 SDK/IDB의 연간 계획 브라우저10개와 SW156→157 PWA9개를 통과했다. 이 결과는 위 후보 라이브러리를 실행하거나 실제 사용자 계획·외부 일정·Apple 기기를 검증한 결과가 아니다.

## 다중 콘텐츠 언어·관련 표현·심리학 RSS — 2026-10-22

기존 네이티브 checkbox·Discovery 언어 필터·언어 설정 CAS·Reading 불변 비교·Python 표준 XML 수집기를 재사용한다. 별도 다중 선택 라이브러리·번역 SDK·다국어 사전 API·추천 서버는 추가하지 않는다. 이미 여러 언어 선택을 지원하므로 화면의 선택 요약과 실제 공급 구분을 보완하는 편이 저장 형식·기기 데이터·오프라인 보존 비용이 작다. 새 패키지 도입이 없어 기존 vendor 버전·라이선스는 변경하지 않았다.

동등한 별칭과 방향성 관련 표현은 별도 작은 공개 목록으로 둔다. 관련 표현을 개인 좋아요 특징으로 승격하거나 일반 reading/attention/persistence로 넓히지 않는다. 기존 정확 제목 위치와 이유를 설명할 수 있는 범위가 이번의 선택 근거다. 다국어 의미 검색 엔진의 적합성·효용을 이 변경으로 입증하지 않는다.

공급은 [Frontiers 공식 RSS](https://www.frontiersin.org/journals/psychology/rss)와 [공식 CC-BY 조건](https://www.frontiersin.org/journals/psychology/about#copyright-statement)을 확인해 제목·링크·첫 작성자·날짜만 채택한다. 원연구와 연구 보도, 논문 유형과 주제 태그를 구분한다. PsyPost는 공식 약관 임베드까지 추적했지만 정책 본문을 확보하지 못해 제외, APS는 확인한 공식 홈페이지에서 RSS 선언을 찾지 못해 제외했다. 접근·robots·권리·메타데이터 호환성의 실제 확인 범위와 사용 한계는 [통합 설계](../design-review/discovery-multilingual.md)를 따른다.

## 자료 Markdown 읽기·정확 원문·수정/휴지통 — 2026-10-22 구현

직접 도입은 **markdown-it15.0.3 + DOMPurify3.4.17의 공식 로컬 고정 UMD**로 확정했다. 일반 Markdown parser를 자체 정규식으로 만들지 않고 Core·원문/발췌·Storage CAS·Writing/가져오기·기존 사본/동기화를 재사용한다. 직접 유지하는 범위는 읽기 정책·block/raw 위치 adapter·엄격한 source-edit/예약 link와 기존 입출력 연결이다. [통합 설계·구현·검수 경계](../design-review/material-markdown-edit-delete.md).

- **markdown-it15.0.3:** npm latest와 [공식 태그 commit a8c00d474ec9b304fad9b71c16d6fa8b4909279e](https://github.com/markdown-it/markdown-it/tree/a8c00d474ec9b304fad9b71c16d6fa8b4909279e), 고정 MIT LICENSE/package를 대조했다. [Token.map의 원문 줄 범위](https://github.com/markdown-it/markdown-it/blob/a8c00d474ec9b304fad9b71c16d6fa8b4909279e/src/token.ts)와 [메모리 개행 정규화](https://github.com/markdown-it/markdown-it/blob/a8c00d474ec9b304fad9b71c16d6fa8b4909279e/src/rules_core/normalize.ts)가 이어 읽기의 원문 줄 시작 mapping에 적합하다. 공식 package는 browser export `dist/browser/markdown-it.umd.min.js`를 제공한다. runtime 의존성6개가 있으므로 실제 동봉 때 배포물·전이 라이선스/권고·digest를 함께 고정한다.
- **DOMPurify3.4.17:** [공식 안정 릴리스](https://github.com/cure53/DOMPurify/releases/tag/3.4.17)(2026-10-12), 고정 package의 `MPL-2.0 OR Apache-2.0`와 Apache LICENSE를 확인했다. [정제 후 변형의 위험](https://github.com/cure53/DOMPurify/blob/3.4.17/README.md)을 따르고, 정제만으로 외부 이미지 요청이 막힌다고 취급하지 않는다. 출력 allowlist와 이미지/media 비요청 대체가 별도 필수다.
- **Marked18.1.1:** [공식 안정 릴리스](https://github.com/markedjs/marked/releases/tag/v18.1.1)(2026-10-12), 고정 package/MIT 전체 LICENSE·runtime 의존성0·UMD와 README의 DOMPurify 권장을 확인했다. 다만 [Lexer의 reference 정의 소비/토큰 생략](https://github.com/markedjs/marked/blob/v18.1.1/src/Lexer.ts#L217-L232) 때문에 token.raw 단순 누적은 원문 전체 위치를 보장하지 않는다. 가벼운 배포보다 기존 이어 읽기 보존을 우선해 이번 1순위로 고르지 않는다.
- **mdast-util-from-markdown2.1.0:** [공식 릴리스](https://github.com/syntax-tree/mdast-util-from-markdown/releases/tag/2.1.0)(2026-10-03)/MIT/ESM only·micromark 의존성을 확인했다. [unist offset은 UTF-16](https://github.com/syntax-tree/unist#point)이지만 서식 DOM의 글자 가공과 raw 문자열 대응이 자동 해결되는 것은 아니다. 직접 정밀 서식 발췌가 필요해질 때 비교한다.

정확 버전의 공개 advisory 조회는 [markdown-it](https://api.github.com/advisories?ecosystem=npm&affects=markdown-it%4015.0.3&per_page=100)·[DOMPurify](https://api.github.com/advisories?ecosystem=npm&affects=dompurify%403.4.17&per_page=100)·[Marked](https://api.github.com/advisories?ecosystem=npm&affects=marked%4018.1.1&per_page=100)·[mdast](https://api.github.com/advisories?ecosystem=npm&affects=mdast-util-from-markdown%402.1.0&per_page=100) 모두0건이었다. 이는 전이 의존성 전체 감사·실행 성능·안전성 보장이 아니다. markdown-it의10/20 공개 DoS 권고는15.0.3, Marked18.0.0~18.0.1 recursion/OOM은18.0.2에서 수정된 범위를 대조했다. DOMPurify의 최근 IN_PLACE 권고도 과거 버전 범위다.

조회 한계: markdown-it releases/latest는404여서 npm latest·공식 태그로 대조했다. 다른3개 npm latest 요청의 timeout은 GitHub 공식 안정 릴리스·고정 package와 구분한다. 첫 오래된 markdown-it lib/*.mjs 경로의404는 해당 태그 tree의 src/*.ts로 확인해 해결했다. 위 조회는 설계 시점 기록이다. 후속 구현에서 공식 registry tarball·SRI·실제 UMD digest와 전이6종의 고정 버전/라이선스/정확 버전 advisory를 대조했다. vendor 각 디렉터리의 manifest.json·LICENSE·README와 markdown-it/licenses를 보존한다. 익명 block/raw·BOM/CRLF/reference 정의 왕복, 한도 초과 원문 복구, 실제 DOMPurify와 외부 요청0을 검수했다. 정확 버전 advisory0은 전체 안전성 보장이 아니다. parser와 sanitizer는 CDN 없이 기존 정적 앱/PWA에 동봉한다.

**2026-12-02 갱신 — DOMPurify 3.5.0.** 위 3.4.17은 도입 시점 기록이다. 지금 동봉한 판은 [3.5.0](https://github.com/cure53/DOMPurify/releases/tag/3.5.0)(2026-11-22)이다. 3.4 계열은 더 이상 수정판이 나오지 않아 올렸다. 공식 npm registry tarball의 `dist.integrity`(sha512)와 shasum을 대조한 뒤 `package/dist/purify.min.js`를 그대로 옮겼고, LICENSE·LICENSE-MPL·`license_header`는 3.4.17과 바이트가 같다. 판·tarball·파일 해시는 [manifest](../../vendor/dompurify/manifest.json)에 있다. 3.4.18·3.5.0의 변경은 `SAFE_FOR_TEMPLATES`·`IN_PLACE`·DOM 노드 입력·hook·사용자 정의 요소에 한정된다. 앱의 유일한 호출(`assets/life/source-markdown.js:192`)은 문자열 입력과 `RETURN_DOM_FRAGMENT`만 쓴다. 앱 설정으로 3.4.17과 3.5.0에 같은 표본 28개(허용 서식·script·이벤트 속성·`javascript:` 링크·form·svg/math·template)를 넣어 출력이 모두 같음을 확인했다. `tests/obsidian-markdown-browser.cjs`에 읽기 화면이 실제로 넘기는 설정으로 악성 표본을 직접 정제하는 검사를 넣었다. 조회 한계: GitHub advisory API는 이 세션에서 403이라 정확 버전 조회를 하지 못했다. Security 탭 1쪽(최신 10건)과 OSV(0건)만 읽었고, 이는 안전성 보장이 아니다.

## 언어 주제 연결·당시 비교 근거 — 2026-10-21 KST

기존 Discovery의 공개 동의어·Recommendations의 로컬 규칙·Reading 불변 스냅샷/Storage CAS와 native details·문자 노드를 재사용한다. 직역 두 묶음과 저장된 근거 표시를 위해 범용 추천 서버·검색/번역 SDK·파서를 추가하지 않는다. 같은 날 아래에서 확인한 feedparser/idb 및 SNS 패턴 검토를 재사용하며, 이번 작은 보완을 새 라이브러리 보안 감사로 표시하지 않는다. [범위·보존·교체 조건](../design-review/news-usefulness.md).

기존8개 공개 출처를 한 번 점검했다. [OpenLearn 언어 페이지](https://www.open.edu/openlearn/languages)는 공식 RSS 선언과 재이용 권리 확인이 충족되지 않아 보류했고, [The Conversation robots](https://theconversation.com/robots.txt)의 명시 AI 접근 제한을 확인한 뒤 후속 피드/권리 요청을 중단했다. 추측 피드·호스트/UA 우회·HTML 본문 수집으로 공급을 늘리지 않는다. LLT 정상 회복과 Woowa의 로컬 단일200은 이번 제품 변경 성과나 운영 안정성 증거로 합산하지 않는다.

## 네이버 개수 불일치와 관측 기준선 — 2026-10-29 KST

표시 총계와 실제 목록 집합이 다른 문제는 새 HTML parser나 범용 crawler로 해결되지 않는다. 기존 고정 Cheerio 추출기·robots/시간 한도 네트워크·PostgreSQL `inventory_seen`·CAS/lease/영수증을 재사용하고, scan의 연속 관측 증거와 기준선 방식만 추가한다. 숫자를 억지로 맞추거나 금지된 PostList/RSS 경로를 사용하는 대안은 채택하지 않았다. 독립된 두 완주 집합이 같아도 전체 공개 글 수의 증명으로 표시하지 않는다. [계약·실제 관측·검수](../design-review/naver-operational-readiness.md).

새 앱 의존성·확장·공급망은 추가하지 않았다. 현재 [Supabase 변경 기록](https://supabase.com/changelog.md)과 [Database Functions](https://supabase.com/docs/guides/database/functions)의 트랜잭션·검색 경로·실행 권한을 확인했다. 기존 public RPC는 invoker, 비공개 구현은 고정 search_path와 서비스 전용 grant를 유지한다. 마이그레이션 파일은 확인한 [Supabase CLI v2.122.0](https://github.com/supabase/cli/releases/tag/v2.122.0)의 `migration new`로 생성했다. CLI는 개발 작업에만 고정 실행했고 앱에 넣지 않았다. 자체 구현은 기존 보존 모델의 두 관측/원자 커밋 조건만 담당하며 수집·보관·복원 전체를 다시 만들지 않는다.

## 네이버 본문·사진 추출의 실제 재사용 — 2026-10-21 UTC

RSS 비교와 별도로 [추출 후보의 고정 소스·라이선스·유지관리](../design-review/naver-extraction-open-source.md)를 대조한 뒤 **sansoohan/naver-blog-to-markdown v1.5.1, commit 0bc8cc10200879c52f99585b429bb0fcec4fe5bc의 에디터별 본문 root 선택자 일부를 실제 재사용했다.** 원저작자의 MIT 전문·저작권·고정 버전과 재사용 파일을 [THIRD_PARTY_NOTICES](../../supabase/functions/haedo-naver-blog/THIRD_PARTY_NOTICES.txt)에 보존했다. CLI 전체, 브라우저/파일시스템/네트워크 처리, Markdown/HTML 변환 전체를 그대로 도입한 것은 아니다. molpass의 목록 완전성·구형/접힘 처리 등은 설계 참고로 구분한다. GPL 후보와 라이선스 불명 후보의 코드는 복사하지 않는다.

DOM 파싱은 **Cheerio 1.2.0의 slim entry**를 Edge에서만 고정 사용한다. [공식 패키지](https://www.npmjs.com/package/cheerio/v/1.2.0)와 [MIT LICENSE](https://github.com/cheeriojs/cheerio/blob/v1.2.0/LICENSE)를 대조했고 npm exact, [function Deno lock](../../supabase/functions/haedo-naver-blog/deno.lock)과 [Node fixture lock](../../tests/fixtures/naver-extractor/package-lock.json)을 유지한다. Cheerio 고정 패키지의 고지를 보존하며 브라우저 앱에 새 DOM parser를 싣지 않는다. 확인한 직접 공개 advisory가 없다는 결과는 전이 의존성 전체 감사나 안전성 보장이 아니다.

본문·목록은 load를 주입하는 순수 어댑터, 네트워크는 고정 호스트/HTTPS·robots·리디렉션 거절·응답/시간 한도를 갖춘 별도 경계로 분리했다. 기존 제한 RSS와 단순 문자열 처리만으로 복잡한 HTML 본문을 대신 읽지 않으며, 반대로 파서 라이브러리 도입을 수집 권한·네트워크 안전의 보장으로 쓰지 않는다. 기존 Core·Auth/RPC·Storage/idb·PhotoPost·fflate를 재사용하고 서버·작성기·백업 전체를 새로 만들지 않는다.

현재 worker는 text/plain의 partial/link_only만 만들며 raw HTML은 SHA만 명세에 남긴다. 헤더로 확인한 사진 형식·픽셀과 전체 디코딩을 구분하고 기존 PhotoPost의 실파일 SHA/바이트/픽셀 검증 뒤에만 표시·저장·복원한다. URL 변형·쿼리 제거·높은 해상도 요청만으로 최초 업로드 원본을 확보했다고 주장하지 않는다. originalStatus는 unverified로 유지한다.

고정 fixture의 추출/네트워크/배치 검수와 Deno 2.9.6 locked check·주입 fetcher 합성 실행은 수행했다. 이는 Supabase 실 Edge 번들러·라이브 HTTP·현재 네이버 페이지 호환성·정기 수집 성공의 증거가 아니다. 현재 spec363 네이버 차단과 runtime/DB 비활성·Cron 미가동은 유지한다. [전체 구현·보존·가동 완료 조건](../design-review/naver-capture-completion.md), 최종 통합/CI/운영 결과는 해당 PR 기록을 따른다. 아래 RSS 도입 결정은 당시 연결 기능의 범위로 보존한다.

## 개인 네이버 블로그 연결·수집 — 2026-10-21 UTC

기존 Core의 원문·불변 버전, Storage의 계정/CAS/원자 설치와 Supabase의 단일 Auth·RPC를 재사용한다. 개인 구독을 공용 뉴스 피드로 합치지 않고 서버의 비공개 연결·보관함과 작은 네이버 글 정체성 어댑터로 분리한다. 별도 CMS·범용 크롤러·클라이언트 계정 쿠키를 도입하지 않는다. [제품·보존·가동 조건](../design-review/naver-blog-connection.md).

- **rss-parser 3.13.0:** 담당자가 공식 [npm 메타데이터](https://registry.npmjs.org/rss-parser)에서 2023-04-11 배포를 확인하고, 현재 비보관 저장소의 2026-08-25 활동과 릴리스 gitHead `74bdfd293c82bbd604831c63acae0394ccd90306`의 [MIT LICENSE](https://raw.githubusercontent.com/bobby-brennan/rss-parser/74bdfd293c82bbd604831c63acae0394ccd90306/LICENSE)를 직접 대조했다. `parseURL`의 기본 redirect와 xml2js/entities 의존성만으로 고정 호스트·응답 한도·네이버 접근 조건이 충족되지는 않는다. [해당 버전의 GitHub 공개 advisory 조회](https://api.github.com/advisories?ecosystem=npm&affects=rss-parser%403.13.0&per_page=50)는 직접 권고 0개였으나 전이 의존성 감사나 전체 안전성 보증은 아니다.
- **fast-xml-parser 5.11.2:** 공식 [릴리스](https://github.com/NaturalIntelligence/fast-xml-parser/releases/tag/v5.11.2)(2026-09-29)와 고정 태그의 [MIT LICENSE](https://raw.githubusercontent.com/NaturalIntelligence/fast-xml-parser/v5.11.2/LICENSE)를 확인했다. [해당 버전 advisory 조회](https://api.github.com/advisories?ecosystem=npm&affects=fast-xml-parser%405.11.2&per_page=50)에는 직접 권고가 없었지만, 과거 권고12개와 최근 DOCTYPE 반복 제한 우회 [GHSA-8r6m-32jq-jx6q](https://github.com/advisories/GHSA-8r6m-32jq-jx6q)(5.10.1 미만)를 구분한다. XML 라이브러리 도입만으로 외부 입력의 크기·DTD/entity·호스트·리다이렉트 보호를 대체할 수 없다.

이번 선택은 새 의존성 도입 없이 기존 수집기의 경계 설계를 참고하는 제한 RSS2·HTML 평문 투영이다. DTD/entity를 허용하거나 임의 XML·복잡한 웹 본문을 처리하는 범용 parser로 확장하지 않는다. 제한 문법 밖의 입력은 오류/미확보로 남기고 이전 성공 자료를 보존한다. 실제 피드가 현재 범위를 벗어나면 정규 parser와 고정 버전·전이 의존성·자원 제한을 다시 비교한다. Supabase 공식 [Schedule Edge Functions](https://supabase.com/docs/guides/functions/schedule-functions)의 pg_cron·pg_net·Vault 방식은 서버 일정의 설계 참고이며 설치·가동 증거가 아니다.

현재 실제 네이버 접근은 403으로 차단돼 피드·robots·현행 접근 조건을 확인하지 못했다. `HAEDO_NAVER_INGESTION_ENABLED=false`를 기본 유지하며 연결 저장과 수집 실행을 분리한다. 라이브 접근을 우회하지 않았고 합성 fixture 검수를 실제 글·정기 수집 성공으로 표시하지 않는다.

서버 CAS의 native PostgreSQL 거절 성공과 hosted HTTP 완료는 별도 검수했다. 실제 REST의 `40001` 충돌 요청이 두 차례30초 동안 응답하지 않아, Supabase 공식 [PostgREST custom error 재시도 안내](https://supabase.com/docs/guides/troubleshooting/high-cpu-and-infinite-transaction-retries-when-using-custom-error-codes-in-rpc-functions-77326b)에 따라 추가 migration으로 두 CAS 예외만 `PT409`로 바꿨다. 같은 요청의 즉시 HTTP409와 기존 owner/revision/권한 보존을 각각 확인했다. SDK 교체·새 재시도 라이브러리로 덮지 않고 기존 고정 SDK와 명시 재시도·오류 코드의 의미를 유지한다. 실제 설치·합성 계정 정리·비활성 상태는 위 제품 기록을 따른다.

## SNS·뉴스 피드 UI 재사용 — 2026-10-21 KST

[Google News 공식 맞춤설정](https://support.google.com/googlenews/answer/9010862?hl=en)의 더보기와 부정 피드백 범위, [Mastodon 공식 Network](https://docs.joinmastodon.org/user/network/)의 빠른 행동·Favourite/Bookmark 분리, [FreshRSS 공식 Configuration](https://freshrss.github.io/FreshRSS/en/users/05_Configuration.html)의 제목·출처 유지와 읽기 밀도를 확인했다. 최신 확인 릴리스는 [Mastodon4.7.3](https://github.com/mastodon/mastodon/releases/tag/v4.7.3)(2026-10-01)와 [FreshRSS1.30.2](https://github.com/FreshRSS/FreshRSS/releases/tag/1.30.2)(2026-10-19), 두 코드베이스의 라이선스는AGPLv3다. 서비스·라이브러리로 직접 도입하지 않고 공개 안내의 상호작용 패턴만 참고한다. 서버·테마·코드·자산·의존성을 복사하지 않으므로 설치 대상의 새 취약성·전이 의존성은 추가되지 않는다. 이번 조사 자체로 전체 보안성을 보증하지 않는다.

기존 native details/summary·버튼·동봉 SVG·DiscoveryUI·로컬 CAS를 재사용했다. 정적 앱과 계정/자료/추천 경계를 유지하면서 뉴스의 구조만 교체하는 데 더 작은 유지 비용이 든다. 추가 heart/more는 통상 도형을 자체 작성했고, 기존 공유 아이콘의 출처·라이선스를 유지한다. 자동 읽음·유사 글 감소 학습·외부 SNS 반응/알림·외부 이미지 자동 요청은 도입하지 않는다. Feedly의 시도한 공식 도움말은404여서 선택 근거에서 제외했다. [전체 설계·검수](../design-review/news-social-redesign.md).


## 뉴스 품질과 직접 읽기 비교 — 2026-10-21 KST

기존 Discovery/Recommendations·Actions의 링크 메타데이터 검증과 Storage/idb CAS를 재사용한다. 새 평가는 별도 로컬 메타 행과 네이티브 폼·URL·Web Crypto로 같은 조건의 소수 목록을 고정한다. 기관 태그를 한 표현으로 세는 규칙 보완에 추천 서버·학습 프레임워크를 추가하지 않는다. Gorse·LensKit·implicit 등은 앞선 비교대로 실제 학습 근거·운영 요구가 있을 때 재검토한다.

공식 [feedparser 6.0.14](https://github.com/kurtmckee/feedparser/releases/tag/v6.0.14)(2026-07-30, BSD-2-Clause)와 [idb 8.0.4](https://github.com/jakearchibald/idb/compare/v8.0.3...v8.0.4)(2026-10-06, ISC)를 재확인했다. feedparser는 도입하지 않고 제한 Python 표준 파서를 유지한다. 기존 idb8.0.3은 이번에 갱신하지 않는다. 새 patch의 NaN primitive 읽기 수정과 현재 strict JSON 평가 요구를 구분했으며 저장 라이브러리 교체·마이그레이션을 추가하지 않는다. PyPI의 해당 feedparser 버전 vulnerabilities 빈 결과를 전체 안전성 보증으로 해석하지 않는다. GitHub advisory 조회는 연결 도구의 승인 리소스 범위 제한으로 별도 최신 확인을 완료하지 못했다. 관련 권고나 실제 결함이 확인되면 별도 검증한 변경으로 처리한다.

Language Learning & Technology의 [공식 홈](https://www.lltjournal.org/)이 선언한 [RSS](https://www.lltjournal.org/feedlet/)·[공개 이용 조건](https://www.lltjournal.org/about/)을 확인하고 제목·링크만 받는다. 날짜·저자·태그를 만들지 않는다. Cambridge ELT는 공식 약관의 수집·저장 제한 때문에 채택하지 않았다. 새 RSS는 기존 제한 파서에서 처리되므로 parser/큐/백엔드 의존성을 추가하지 않았다. [전체 사용·보존·선택 근거](../design-review/discovery-quality.md).

## 추천 언어·원문 번역 열기 재사용 — 2026-10-19 KST

기존 Discovery URL/출처 검증·후보 풀·개인 추천, idb/CAS와 native DOM을 재사용했다. `Intl.getCanonicalLocales`, `URL`/`URLSearchParams`, checkbox/select/anchor로 고정 언어 비교와 명시 외부 열기를 구현하며 새 i18n parser·번역 SDK/모델·서버·전이 의존성을 넣지 않는다. 기존 idb의 라이선스·고정 버전/공개 공지 검토는 앞선 보존·설정 구현을 재사용한다. 번역 링크는 오픈소스 번역 엔진이나 공식 번역 API 도입이 아니다. 공식 Google 웹사이트 번역 안내와 빈 UI의 8개 대상 코드를 확인했으나 URL 바로가기의 안정 API 보장은 없어 원문 링크와 실패 대안을 유지한다. 본문 번역 보관이나 실제 실패가 새 근거로 생기면 정식 API·권리·전송 범위·비용을 재비교한다. [계약·공식 출처·검수](../design-review/discovery-languages.md).


## 공식 공급·로컬 평가 후속 재사용 — 2026-10-19 KST

고정 Python 표준 urllib/robotparser/XML 제한 수집기·기존 feedparser 비교를 재사용해 arXiv/MIT 공식 RSS2 두 개만 추가했다. 새 parser·의존성·모델·서비스는 넣지 않았다. arXiv 공식 API/RSS 약관의3초/단일연결을 작은 monotonic/sleep/RLock gate로 제한하고 실제 HTTPS redirect/실패/응답 닫힘까지 보존한다. 다른 출처 동작은 유지하며 더 큰 작업 큐/수집 프레임워크를 도입하지 않는다. 로컬 평가 CLI는 기존 rank/actions/평가 유틸을 조합하고 Node fs의새폴더·권한·배타생성과 strict UTF8/형식검증을 쓴다. 운영/개인데이터·UI 설문·자동 효용평가를 늘리지 않는다. 라이브러리 자체 도입이 필요한 새 형식/확장성 요구가 생기면 앞선 후보를 재비교한다. [공식 조건·보류·검수·교체 조건](../design-review/discovery-field-validation.md).


## 좋아요·담기 구현 재사용 — 2026-10-19 KST

아래 종합 조사와 기존 고정 idb를 재사용해 첫 반응→목록→개인 추천 흐름을 구현했다. 별도 추천 패키지·서버·모델·전이 의존성을 추가하지 않았다. 기존 Discovery 후보 검증/정렬, Storage/idb CAS·scope/dispose, native DOM·File/Blob·fatal TextDecoder를 재사용한다. 직접 유지하는 범위는 독립 반응 schema·사본 검증과 공개 제목/태그의 두 단어 중첩 규칙이다. 범용 추천 서비스를 도입하는 운영/개인 전송 비용보다 현재 50개 링크 후보와 로컬 제어에 맞지만, 규칙값의 최적성이나 의미 이해/유용성은 입증하지 않았다. 실패 근거와 시간 분리 평가가 생기면 아래 후보를 재비교한다. [구현·검수·교체 조건](../design-review/discovery-reactions.md).

## 좋아요·담기와 개인 추천 연구 — 2026-10-19 KST

사용자가 요청한 SNS 사례·오픈소스·피드백 기반 추천을 [종합 조사·설계](../design-review/recommendation-feedback-research.md)로 정리했다. 공식 SNS 5개 사례, 추천 도구6개와 SNS 공개 저장소3개의 release/HEAD·라이선스·archive·공개 advisory를 실제 대조했다. [확인 시각·버전·제품 불변 해시](../design-review/evidence/recommendation-research/verification.json)를 남겼다. 설치·모델 학습·제품 변경·개인 데이터 전송·배포는 수행하지 않았다.

현 단계는 기존 Discovery의 공개 후보 검증·canonical URL·근거와 계정/공간별 idb/CAS·실패 복구를 재사용한다. 좋아요와 담기는 독립된 로컬 반응이며 담기를 자동 긍정 레이블로 합치지 않는다. 작은 전체 후보의 설명 가능한 내용 기반 점수와 기존 관심순/최신순 비교에는 새 추천 서버·분산 학습·벡터 DB를 즉시 도입하지 않는다. 단순 랭커는 유지 비용이 작고 근거·끄기·철회 반영을 추적할 수 있지만, 의미 이해/품질 향상은 새 독립 평가로 확인해야 한다.

- [Recommenders](https://github.com/recommenders-team/recommenders): 현재 가장 먼저 참고할 분할·기준선·평가 자료. 패키지 전체 설치 결정은 아니다.
- [implicit](https://github.com/benfred/implicit): 공유 상호작용이 생겼을 때 오프라인 ALS/BPR 등의 비교 후보. 현재 개인 기록에 협업 효과를 가정하지 않는다.
- [Gorse](https://github.com/gorse-io/gorse): 별도 추천 서비스를 실제 선택할 때 우선 검토. 정적 JS 라이브러리가 아니며 데이터/인증/운영 수명주기가 추가된다.
- [RecBole](https://github.com/RUCAIBox/RecBole): 연구 비교에 유용하나 MIT LICENSE와 README의 academic-purpose 문구 범위를 먼저 확인한다.
- [TFRS](https://github.com/tensorflow/recommenders), [TorchRec](https://github.com/meta-pytorch/torchrec): 각각 feature 학습과 대형 분산 embedding을 위한 도구. 학습 자료·개선 가설 또는 규모 병목이 생기기 전 직접 도입 보류.

SNS 공개 코드는 직접 채택이 아니라 구조 참고다. X의 이전 AGPL-3.0 저장소와 2026 Apache-2.0 저장소, MIT Bluesky starter를 구분했다. 공개 신호 가중치를 임의의 좋아요 횟수 점수로 옮기지 않는다. 코드·데이터·모델 라이선스는 별도이며 공개 advisory 0건을 설치물의 안전성 증명으로 해석하지 않는다. 버전·고정 commit·라이선스 링크와 선택을 바꿀 조건은 종합 조사 표를 따른다.


## 주제·옵션과 자동 갱신 — 2026-10-19 KST

기존 Discovery/InterestProfile, 계정·공간별 Storage/idb CAS, Python 표준 라이브러리 수집기와 GitHub Pages Actions를 재사용한다. 브라우저의 네이티브 타이머·Page Visibility·AbortController로 15분 화면 갱신을 제어하므로 새 scheduler 라이브러리·백그라운드 작업 서버를 넣지 않는다. 앱이 닫힌 동안의 공개 수집은 기존 CI의 `schedule`로 분리한다. 기존 pinned Actions 버전·라이선스 고지를 유지하며 패키지·전이 의존성을 추가하지 않는다. 범용 작업 큐·크론 서버·클라이언트 RSS parser 도입은 이 정적 사이트의 고정 공개 메타데이터 수집에 필요한 범위보다 크다.

공식 [GitHub schedule 문서](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule), [Page Visibility](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API), [AbortController](https://developer.mozilla.org/en-US/docs/Web/API/AbortController)의 실행·취소 모델을 설계 참고로 삼는다. 정시 실행 보장이나 브라우저가 닫힌 동안의 타이머 실행을 가정하지 않는다. 기존 feedparser/idb 비교·권리·제한 파서 검토는 아래 이력을 재사용한다. [계약·구현·검수](../design-review/discovery-automation.md).


## 공급 보완·비교 준비 — 2026-10-19 KST

앞선 feedparser 6.0.14/BSD-2-Clause와 Python 표준 XML 보안·idb 비교를 재사용한다. 고정 피드 2개를 추가하되 새 parser/검색/모델 패키지는 도입하지 않는다. collector와 브라우저의 query 정체성·미래 날짜 해석을 맞추고 새 RSS도 같은 제한 파서·robots·권리·원자 저장 계약을 통과시켰다. Node 비교 CLI는 기존 Discovery.rank/validateFeed/canonicalUrl을 그대로 재사용하며 공개 고정 표본의 두 순서를 읽기 전용으로 투영한다. 별도 추천 엔진·개인자료 전송·사용자 판단 자동 생성·기존 검토 덮어쓰기는 추가하지 않는다. 새 인덱스/라이브러리 도입은 실제 크기·오타/의미 검색 요구가 기존 계약보다 나을 때 다시 비교한다. [선택·공식 권리 근거·미채택 대안·검수](../design-review/discovery-expansion.md).

## 외부 글 공급·일치 표현 검색 — 2026-10-19 KST

공급은 고정된 공식 RSS2/Atom의 제목·URL·공식 날짜·작성자·분류만 다룬다. 공식 PyPI의 **feedparser 6.0.14 / BSD-2-Clause / 2026-07-30**과 공식 저장소·공개 보안 공지를 확인했다. 공개 공지 0개는 취약점 부재 보증이 아니다. 다양한 피드 복구·본문 처리가 필요하지 않아 Python 표준 urllib/robotparser/ElementTree/HTMLParser로 제한된 어댑터를 유지한다. Python 3.12.14 / Expat 2.8.3에서 DTD/entity·미검토 인코딩 거절, 크기·항목·시간·HTTPS/호스트 제한, 실패 시 이전 성공 보존을 검수했다. 임의 출처·복잡한 형식이 필요해지면 범용 파서를 직접 확장하기보다 feedparser 재사용을 재비교한다. [공식 링크·권리·실제 실행·실패 증거](../design-review/discovery-sources.md).

브라우저는 기존 Core 가져오기·Storage/idb·관심 메타 CAS·native anchor를 재사용한다. Fuse/MiniSearch 등 일반 검색 엔진은 앞선 정확 검색 비교를 참고했으나, 20개 공개 메타데이터에서 최대 40개 수동 관심의 정확 UTF-16 일치 근거·작은 공개 동의어·한국어 조사 경계를 유지하는 이번 요구에 새 인덱스나 fuzzy 의존성을 넣지 않았다. 자체 유지 범위는 제한된 문자열 일치, URL 정체성, 공급 유효성·캐시 수명과 비공개 피드백 투영이다. 의미/문맥 판정 엔진으로 부르지 않는다. 실제 공급량·지연이나 사용자 오타 검색 요구가 확인되면 기존 검색 라이브러리를 다시 비교한다. 모델 채택 기각은 유지하며 새 모델/서버/자동 수집 타이머를 추가하지 않는다. [구현·검수·한계](../design-review/external-discovery.md).

## 관심 확인·로컬 의미 검증 — 2026-10-19 KST

새 저장 프레임워크/백엔드/AI API를 도입하지 않고 기존 Core·Storage·idb와 일반 JS/Worker를 재사용했다. 구조적 보존/CAS/정확 근거 검증은 기존 앱 계약을 확장했으며 외부 모델 라이브러리로 대체하지 않았다. 관련 공식 검토와 실측은 [독립 검증](../design-review/interest-validation.md)에 있다.

- Transformers.js **4.3.1**, 공식 GitHub/npm 배포·Apache-2.0·공개 보안 권고를 확인했다. 정적 브라우저는 공식 독립 `transformers.min.js`를 사용한다. `transformers.web.min.js`의 bare import 문제와 내부 preliminary metadata의 revision 미전달을 재현했고, 단일 모델 Worker와 고정 remotePathTemplate으로 보완했다. 공개 advisory 빈 결과는 전체 보안 증명이 아니다. [공식 릴리스](https://github.com/huggingface/transformers.js/releases/tag/4.3.1).
- `Xenova/paraphrase-multilingual-MiniLM-L12-v2` revision `2c4055b12046f11709e9df2c122e59ffbdc2f900`: upstream 고정 카드의 Apache-2.0, conversion base_model 연결, q8 공식 크기/SHA와 실제 별도 다운로드 SHA를 대조했다. 변환 recipe/source commit 전체 재현성은 입증하지 않았다. [고정 변환 카드](https://huggingface.co/Xenova/paraphrase-multilingual-MiniLM-L12-v2/tree/2c4055b12046f11709e9df2c122e59ffbdc2f900). MODEL-02 추출 품질이 미달해 실제 자동 분석 버튼은 꺼 두었다.
- 한국어 NLI가 명시된 `onnx-community/mDeBERTa-v3-base-xnli-multilingual-nli-2mil7-ONNX` revision `cdc8277b4682665e2f2e87cd83da7da07b153d75`: conversion/upstream MIT, 모델/토크나이저/WASM registry와 q8 338,341,610-byte metadata를 확인했다. 새 12쌍에서 후속 가능성만 통과했고 앱 모델·의존성으로 도입하지 않았다. [고정 공식 변환](https://huggingface.co/onnx-community/mDeBERTa-v3-base-xnli-multilingual-nli-2mil7-ONNX/tree/cdc8277b4682665e2f2e87cd83da7da07b153d75).

직접 keyword 확장/임계값 상향은 부정·인용의 의미를 해결하지 못해 채택하지 않았다. 문맥 embedding 보완은 독립 48문서 실험에서 기각했다. 이어서 후보 생성·NLI를 분리한 [MODEL-03 새 60문서 검증](../design-review/interest-extraction-model03.md)을 실제 CPU로 실행했다. 질문 구간 검출은 18/18이었으나 최종 주제·질문은 0개로 현재 파이프라인도 기각했다. 준비 포함 약 169초, 관측 브라우저 합산 RSS 최대 약 652MiB이며 Apple 실기 성능은 미검증이다. 작은 NLI 12쌍의 성공을 전체 추출 채택으로 바꾸지 않는다. 현재 선택은 수동 관심 보관이며 외부 글 발견 구현을 추가 모델 연구로 막지 않는다.


확인일: 2026-10-03 UTC. 공식 저장소·태그별 LICENSE·릴리스·문서를 읽은 초기 비교다.
라이브러리 설치나 앱 통합·성능 검증은 아직 하지 않았다. 구현 단계마다 최신 상태를 다시 확인한다.
최신 R1은 새 기록 입력보다 기존 기록의 가져오기·발췌·검토·통합·원문 추적이다. 아래 저장 후보는 유지하고 import 후보/원천 경로를 추가 조사했다.

## 작업 원칙

새 기능을 만들기 전에 기존 코드와 관련 오픈소스에서 이미 해결한 부분을 찾는다.
**직접 도입 → 필요한 부분의 재사용 → 설계 참고 → 자체 구현**을 비교하고, 요구에 맞는 가장 유지하기 쉬운 방식을 선택한다.
최신 버전이라는 이유만으로 도입하지 않고 안정판·유지보수·라이선스·보안 권고·실제 API와 현재 앱의 적합성을 확인한다.
공개 저장소의 존재는 오픈소스 라이선스나 자유로운 코드 재사용의 증거가 아니다. 설계 참고와 코드 복사를 구분한다.

각 단계의 담당자는 후보·확인일·정확한 버전·출처·선택 이유를 남긴다. 도입할 때는 다음을 함께 확인한다.

- 요구: 실제 필요한 기능과 실패/복구 조건을 충족하는가. 이미 앱에 있는 라이브러리로 해결할 수 있는가.
- 유지보수: 공식 안정 릴리스와 기본 브랜치의 차이, 변경 이력·관련 미해결 문제·보안 수정·보관 처리 여부. 별 개수만으로 판단하지 않는다.
- 배포: 일반 JavaScript·브라우저·PWA·오프라인 동작, 전이 의존성·파일 크기·서버/빌드 요구·업데이트 부담.
- 라이선스: 사용할 버전의 LICENSE·NOTICE·하위 구성요소를 확인하고 고지·소스 제공 등 필요한 조건을 적용한다.
- 교체: adapter 안에 사용을 제한하고 데이터 내보내기·마이그레이션·의존성 제거 경로를 유지한다.

자체 구현을 선택한다면 후보가 충족하지 못하는 요구와 직접 유지할 범위를 짧게 적는다.
큰 기반 모듈을 다 만든 뒤 라이브러리를 찾아보는 순서로 진행하지 않는다. 해당 단계의 소수 후보와 작은 실행 검증으로 결정을 내린다.

## 대표 공개 결과의 한 주소 표지 — 2026-10-19 KST

공식 확인일 2026-10-19 KST. 기존 블로그 시간순 목록·연재 목차·공개 9칸을 재구현하지 않고, 사용자가 고른 대표 결과의 순서/소개와 익명 읽기 왕복을 연결한다. [제품·반대 검토·아직 미실행인 검수](../design-review/public-cover.md)를 따른다. 기존 Share-v1·CAS/영속 영수증·각 공개 독자·네이티브 HTML/CSS를 재사용하고 새 의존성은 도입하지 않는다.

| 후보 | 공식 릴리스·라이선스·유지관리 | 이번 요구와의 대조 |
| --- | --- | --- |
| [LinkStack](https://github.com/LinkStackOrg/LinkStack/releases/tag/v4.8.6) | latest API v4.8.6, 2026-02-17T16:53:47Z. [고정 태그 LICENSE](https://raw.githubusercontent.com/LinkStackOrg/LinkStack/v4.8.6/LICENSE)는 AGPL v3 전문. [repo API](https://api.github.com/repos/LinkStackOrg/LinkStack) archived/disabled=false·pushed2026-10-04, 확인 HEAD `8ccdee4`는 2026-10-03 변경 | [README](https://github.com/LinkStackOrg/LinkStack/blob/v4.8.6/README.md)의 한 주소에 여러 링크/명시 편집은 설계 참고. PHP/Laravel·별도 서버/계정·테마·관리 엔진을 현재 정적 앱에 직접 도입할 이유가 없어 코드 복사·설치 없음 |
| [LinkFree → BioDrop](https://github.com/EddieHubCommunity/BioDrop) | 공식 README가 rename·서비스 종료를 명시. [repo API](https://api.github.com/repos/EddieHubCommunity/BioDrop) archived=true·disabled=false·pushed2024-07-01, latest API v3.4.7(2024-07-01T07:13:30Z). [main LICENSE](https://raw.githubusercontent.com/EddieHubCommunity/BioDrop/main/LICENSE)는 MIT. 최신 태그는 redirect 전용이며 LICENSE 파일은 404라 **그 태그의 LICENSE 확인으로 표현하지 않음** | 한 주소 프로필의 읽기 출발점만 참고. 공식 보관 상태·Next.js/MongoDB와 별도 플랫폼 정책이 현재 요구와 달라 새 엔진 도입 보류. 종료한 호스팅 서비스를 현재 동작하는 대안으로 추천하지 않음 |

공식 출처: [LinkStack latest API](https://api.github.com/repos/LinkStackOrg/LinkStack/releases/latest)·[HEAD](https://api.github.com/repos/LinkStackOrg/LinkStack/commits?per_page=1), [BioDrop latest API](https://api.github.com/repos/EddieHubCommunity/BioDrop/releases/latest)·[main README](https://github.com/EddieHubCommunity/BioDrop/blob/main/README.md)·[최신 태그 README](https://github.com/EddieHubCommunity/BioDrop/blob/v3.4.7/README.md). LinkFree의 원래 repo API는 moved 응답을 반환해 현재 BioDrop 저장소를 확인했다.

보안 권고 API는 GitHub 도구의 endpoint 미지원 400이라 확인하지 못했다. 공식 [LinkStack advisories](https://github.com/LinkStackOrg/LinkStack/security/advisories)·[BioDrop advisories](https://github.com/EddieHubCommunity/BioDrop/security/advisories) 페이지는 게시된 권고 없음으로 표시됐다. LinkStack v4.8.6 릴리스는 중요한 보안/의존성 수정을 명시하므로 페이지의 빈 목록을 과거/현재 취약점 부재로 해석하지 않는다. 전체 의존성 감사나 보안 검증 통과를 주장하지 않으며 이번 작업은 두 엔진의 코드를 실행하지 않는다. 자유 외부 링크·테마·별도 CMS가 실제 필요해질 때 현재 버전/라이선스/정책을 다시 비교한다.

확정 구현은 기존 Share-v1에 고정 종류 라벨과 같은 사이트의 공개 URL 포인터만 보관하고 현재 대상 snapshot을 읽는다. 원본문/사진·개인 메모는 복사하지 않으며 공개/철회와 복귀는 기존 엔진을 연결한다. Supabase 스킬에 따라 현재 공식 [Database functions/RPC](https://supabase.com/docs/guides/database/functions)·[API keys](https://supabase.com/docs/guides/getting-started/api-keys)를 MCP search_docs에서 확인했다. 공개 키와 사용자 소유 권한을 구분하고 secret/service_role은 브라우저에서 사용하지 않는다. changelog.md는 직접 요청이 프록시 CONNECT403으로 막혀 본문 미확인이고 우회하지 않았다. 새 SQL·키 교체·SDK 설치·운영 접근은 수행하지 않는다.

## 자료 준비 한 개의 명시 기기 이어쓰기 — 2026-10-19 KST

공식 조회일 2026-10-18 UTC(2026-10-19 KST). [준비 기기 전환 계약](../design-review/material-continuity.md)은 선택한 준비·정확 원문 closure와 연결된 완성 글을 명시적으로 보관/받는 기능이다. 문자 단위 자동 합동 편집과 비교하되 기존 Core/SourceReference·idb·CAS/영속 영수증·BlogSync·동봉 Supabase SDK를 우선 재사용한다.

| 후보 | 공식 릴리스·라이선스·유지보수 | 이번 요구와의 차이·선택 |
| --- | --- | --- |
| [Automerge](https://github.com/automerge/automerge/releases/tag/js/automerge-3.5.0) | 최신 확인 `js/automerge-3.5.0`, 2026-09-16T14:25:23Z. [해당 태그 LICENSE](https://raw.githubusercontent.com/automerge/automerge/js/automerge-3.5.0/LICENSE) MIT, repo archived/disabled=false·pushed 2026-10-17 | 공식 README의 CRDT/오프라인 자동 병합은 새 자료 모델·전송/영속화 계층이 필요하다. 정확 원문 버전·글 claim·의미 충돌 보존은 별도 앱 검증이므로 직접 도입 보류 |
| [Yjs](https://github.com/yjs/yjs/releases/tag/v13.6.33) | 최신 확인 `v13.6.33`, 2026-09-23T16:37:33Z. [해당 태그 LICENSE](https://raw.githubusercontent.com/yjs/yjs/v13.6.33/LICENSE) MIT, repo archived/disabled=false·pushed 2026-10-18 | 편집기 통합/공동 편집·오프라인 CRDT와 provider 구성이 목표다. 이번 명시 한 개 CAS 이어쓰기에는 편집기·형식·전송 계층을 더 바꿀 이유가 없어 직접 도입 보류 |

추가 공식 근거: [Automerge README](https://github.com/automerge/automerge), [Yjs README](https://github.com/yjs/yjs), 각 저장소의 [Automerge 공개 권고](https://github.com/automerge/automerge/security/advisories)·[Yjs 공개 권고](https://github.com/yjs/yjs/security/advisories). 권고 API는 커넥터 미지원으로 조회하지 못했고 공식 페이지의 ‘게시된 권고 없음’을 확인했다. 이는 취약점 부재나 전이 의존성 감사 완료가 아니다. 실제 공동 편집·문자 단위 자동 병합이 필요해지면 당시 버전·provider·라이선스·입력/오프라인 요구를 다시 대조한다.

Supabase의 현재 공식 [upsert 문서](https://supabase.com/docs/reference/javascript/upsert)는 `onConflict` 열에 따른 insert/update를 설명하며 앱의 revision CAS·영수증·충돌 양쪽 보존을 대신하지 않는다. 공식 [Storage ownership](https://supabase.com/docs/guides/storage/security/ownership)은 `owner_id` 자체가 접근제어가 아니고 RLS가 필요함을 명시한다. 따라서 기존 `auth.verify`·계정 소유 RPC·CAS/응답 유실 복구를 재사용한다. 새로 설치하거나 SDK 버전을 갱신한 것은 아니다. `changelog.md`는 웹 도구의 markdown 형식 미지원과 직접 요청 403으로 현재 변경 내역 확인이 제한되었고, 확인한 공식 search_docs API 문서와 한계를 분리한다. 이번 조사에서 운영 DB/Storage·개인 계정은 읽거나 변경하지 않았다.

## 자료 비교·개요에서 기존 글 완성 — 2026-10-19 KST

공식 조회일은 2026-10-18 UTC(2026-10-19 KST). 자료를 나란히 읽고 필요한 구절·자기 문단을 고르는 이번 작업에 diff·드래그 라이브러리가 필요한지 비교했다. 새 의존성을 추가하지 않으며 기존 SourceReference/BlogEvidence·PhotoPost/Quill·idb·근거 파일을 재사용한다.

| 후보 | 확인한 버전·라이선스·상태 | 요구와의 대조·결정 |
| --- | --- | --- |
| [jsdiff](https://github.com/kpdecker/jsdiff) | 공식 master package.json 9.0.0, 고정 v9.0.0 LICENSE BSD-3-Clause. archived/disabled=false, 최신 확인 커밋 `4ee9d163506fb6184625e0663a1d313b94650aad`(2026-10-16). releases/latest는 404, tags 조회 제한으로 **최신 발행 릴리스 일자는 미확인** | 서로 다른 자료의 견해를 읽고 정확 구절을 채택하는 요구는 텍스트 버전 diff와 다르다. 비교 화면·정확 참조는 기존 DOM/SourceReference로 구현하며 코드 도입은 보류 |
| [SortableJS 1.15.7](https://github.com/SortableJS/Sortable/releases/tag/1.15.7) | 공식 최신 릴리스 2026-02-11T22:31:13Z, 태그 LICENSE MIT. archived=false, 확인 HEAD `48b626bbc61afbb0f179730c1dd3cca3dcc8b788`(2026-03-24) | 순서 있는 개요는 네이티브 입력과 위/아래 버튼으로 키보드·터치에서 조작할 수 있다. 현재 요구만으로 drag 계층·추가 수명주기를 도입하지 않음 |

공식 근거: jsdiff [package.json](https://raw.githubusercontent.com/kpdecker/jsdiff/master/package.json), [고정 라이선스](https://github.com/kpdecker/jsdiff/blob/v9.0.0/LICENSE), [커밋](https://api.github.com/repos/kpdecker/jsdiff/commits?per_page=1); SortableJS [고정 라이선스](https://github.com/SortableJS/Sortable/blob/1.15.7/LICENSE), [커밋](https://api.github.com/repos/SortableJS/Sortable/commits?per_page=1).

jsdiff 공식 [GHSA-73rr-hh4g-fpgx / CVE-2026-24001](https://github.com/kpdecker/jsdiff/security/advisories/GHSA-73rr-hh4g-fpgx)(2026-01-14)는 parsePatch/applyPatch의 서비스 거부를 설명하고 수정 버전 8.0.3/5.2.2/4.0.4/3.5.1을 제시하며 다른 diff API는 영향이 없다고 명시한다. 이번 기능은 해당 코드를 도입하지 않는다. [SortableJS 공개 권고](https://github.com/SortableJS/Sortable/security/advisories)는 조회 시 게시된 권고가 없었으며 취약점 부재를 보장하지 않는다. 실제 자료 버전 차이 계산이나 drag가 필요한 사용 사례가 확인되면 해당 버전·권고·라이선스·오프라인/입력 품질을 다시 검토한다. 공식 자료 조사와 이번 앱의 실제 통합·성능 검수를 구분한다.

## R1 저장 계층: 우선 비교한 후보

버전·날짜는 조회 시 공식 안정 배포 정보다. idb는 GitHub Releases 게시물 대신 태그와 npm 게시 정보를 확인했다.
세 후보 모두 npm `latest`와 대조했으며, 최신 배포일만으로 유지보수 중단 여부를 단정하지 않는다.

| 후보 | 확인한 안정판·게시일 | 태그의 라이선스 | 우리 요구와의 적합성 | 현재 판단 |
| --- | --- | --- | --- | --- |
| [idb](https://github.com/jakearchibald/idb/tree/v8.0.3) | 8.0.3 · 2025-05-07 | [ISC](https://github.com/jakearchibald/idb/blob/v8.0.3/LICENSE) | 일반 script/ESM, 다중 저장소 트랜잭션·`tx.done`·upgrade/blocked/blocking. 현재 bundle+operations 원자 커밋과 맞음 | **우선 도입 후보**, 작은 브라우저 검증 후 확정 |
| [Dexie.js](https://github.com/dexie/Dexie.js/releases/tag/v4.4.6) | 4.4.6 · 2026-09-10 | [Apache-2.0](https://github.com/dexie/Dexie.js/blob/v4.4.6/LICENSE) | 일반 script/ESM, 다중 테이블 트랜잭션·선언적 스키마·버전 이전. 조회·마이그레이션 요구가 커질 때 유리 | idb와 비교할 대안 |
| [localForage](https://github.com/localForage/localForage/releases/tag/1.10.0) | 1.10.0 · 2021-08-18 | [Apache-2.0](https://github.com/localForage/localForage/blob/1.10.0/LICENSE) | 간단한 비동기 key-value API. 공개 API에 여러 저장소를 묶는 트랜잭션·사용자 정의 upgrade callback이 없음 | 핵심 원자 저장에는 부적합, 단순 캐시 용도로만 별도 판단 |

idb에서는 개별 `put()`이 아닌 `tx.done` 성공, Dexie에서는 최상위 `db.transaction()` Promise 성공을 `stored`의 경계로 삼는다.
트랜잭션 내부에서 fetch·AI 같은 무관한 비동기 작업을 기다리지 않는다. 원격 요청은 커밋 이후 별도 adapter가 처리한다.
localForage의 IndexedDB `setItem()`도 단일 트랜잭션 완료를 기다리지만 여러 `setItem()`을 하나의 원자적 커밋으로 묶어주지는 않는다.
revision 비교·성공 영수증·활동의 의미·공유 권한은 앱의 규칙이다. 라이브러리가 자동 제공하는 보장으로 오인하지 않는다.

공식 근거: [idb API·완료/트랜잭션 주의사항](https://github.com/jakearchibald/idb/blob/v8.0.3/README.md), [idb 태그](https://github.com/jakearchibald/idb/tags), [idb npm 게시 정보](https://registry.npmjs.org/idb), [Dexie 트랜잭션 공식 문서 원본](https://github.com/dexie/dexie-website/blob/master/docs/Dexie/Dexie.transaction%28%29.md), [Dexie 버전 이전 공식 문서 원본](https://github.com/dexie/dexie-website/blob/master/docs/Version/Version.upgrade%28%29.md), [localForage API](https://github.com/localForage/localForage/blob/1.10.0/docs/api.md), [localForage 저장 구현](https://github.com/localForage/localForage/blob/1.10.0/src/drivers/indexeddb.js).

[idb](https://github.com/jakearchibald/idb/security/advisories), [Dexie](https://github.com/dexie/Dexie.js/security/advisories), [localForage](https://github.com/localForage/localForage/security/advisories)의 공개 보안 권고 페이지는 확인일에 게시된 권고가 없다고 표시했다.
이는 취약점 부재나 전이 의존성 감사 완료를 뜻하지 않는다. 실제 도입 버전과 배포 파일을 정한 뒤 관련 권고를 다시 확인한다.

R1의 적합성 검증은 bundle+operations 동시 성공/중단, quota 오류, 두 탭 revision 경합, 다른 탭이 열린 상태의 업그레이드, 새로고침·PWA 오프라인 재시작이다.
통과한 후보를 버전 고정해 배포하고 라이선스 고지를 보존한다. 런타임에서 이동하는 `latest` URL에 의존하지 않는다.

## 분야 도구와 화면: 설계 참고 후보

아래는 기능·데이터 구조의 참고 후보다. 전체 제품 도입·코드 재사용 결정은 별도로 한다.

| 프로젝트 | 확인한 안정 릴리스·발행일 | 태그의 라이선스 | 참고할 부분 | 현재 앱과의 차이 |
| --- | --- | --- | --- | --- |
| [SilverBullet](https://github.com/silverbulletmd/silverbullet/releases/tag/2.11.1) | 2.11.1 · 2026-09-22 | [MIT](https://github.com/silverbulletmd/silverbullet/blob/2.11.1/LICENSE.md) | Markdown·양방향 링크·작업/자료 연결·선택적 템플릿. 같은 기록 재사용과 반복 입력 감소 | 해당 버전은 Rust 서버와 TypeScript/CodeMirror 6/Preact/ESBuild 구조. 전체 도입 시 실행·빌드 구성이 달라짐 |
| [Monica](https://github.com/monicahq/monica/releases/tag/v4.1.2) | v4.1.2 · 2024-05-04 | [GNU AGPL v3](https://github.com/monicahq/monica/blob/v4.1.2/LICENSE.md) | 사용자가 직접 남긴 사람 메모·공동 활동·대화·다음 약속·내보내기 | 안정판 PHP/Laravel·Composer·MySQL 기반. main은 개발 중 베타, 안정 4.x와 구분 필요 |
| [BookWyrm](https://github.com/bookwyrm-social/bookwyrm/releases/tag/v0.9.3) | v0.9.3 · 2026-09-09 | [Anti-Capitalist Software License v1.4](https://github.com/bookwyrm-social/bookwyrm/blob/v0.9.3/LICENSE.md) | 작품/판본·독서 회차·진도 이력·리뷰/인용/공유 범위 구분 | Django·PostgreSQL·Celery·Redis·ActivityPub. 사용 주체 조건이 있는 공개 소스 참고 대상으로 구분하고 자유로운 코드 재사용을 전제하지 않음 |

BookWyrm의 페이지/퍼센트 진도만으로 우리의 실제 읽은 구간·재독·이해 계약을 대체하지 않는다.
SilverBullet을 과거 Deno 서버 구조로 설명하거나 BookWyrm을 과거 라이선스 기억으로 분류하지 않는다.
Monica의 오래된 안정판 날짜만으로 현재 개발 활동을 판단하지 않고, 실제 적용 단계에 안정 4.x와 개발 버전 상태를 다시 대조한다.

공식 근거: [SilverBullet 해당 버전 구조](https://github.com/silverbulletmd/silverbullet/blob/2.11.1/README.md), [Monica 안정판 기능·실행 요구](https://github.com/monicahq/monica/blob/v4.1.2/README.md), [Monica main 베타 안내](https://github.com/monicahq/monica/blob/main/README.md), [BookWyrm 작품/판본 모델](https://github.com/bookwyrm-social/bookwyrm/blob/v0.9.3/bookwyrm/models/book.py), [독서 회차·진도 모델](https://github.com/bookwyrm-social/bookwyrm/blob/v0.9.3/bookwyrm/models/readthrough.py).

## 설계와 작업 배치에 반영한 결정

1. IndexedDB라는 저장 방식은 유지하되 원시 API 래퍼 자체 구현을 기본값으로 두지 않는다. idb를 우선 비교하고 Dexie를 대안으로 검증한다.
2. `assets/life/`는 adapter와 앱 고유 규칙의 경계다. 오픈소스를 그 안에서 재사용할 수 있고, 모듈마다 기능을 새로 작성할 필요는 없다.
3. 이미 사용 중인 daisyUI·Leaflet의 적용 범위를 먼저 확인해 화면·지도 기능의 중복 구현을 피한다. 이번 조사에서 이들의 최신판 업데이트를 결정한 것은 아니다.
4. 분야 담당은 책·노트·관계의 구체적 사용 흐름을 위 후보와 비교한다. 코드 재사용 시에는 실제 범위의 라이선스 조건을 따로 적용한다.
5. 새 동기화·검색·날짜·편집·AI/공유도 해당 단계에서 공식 근거와 작은 적합성 검증으로 후보를 선택한다. 이번 여섯 후보를 전체 기술 선정 완료로 취급하지 않는다.

인계에 남길 최소 기록: `해결할 요구 / 후보·버전·확인일 / 공식 출처·라이선스 / 직접 도입·부분 재사용·설계 참고·자체 구현 / 이유 / 실제 검증·미검증 / 재확인 조건`.
릴리스 변경·보안 권고·라이선스 변경·현재 요구를 깨는 API 변경·새 구현 단계 착수 시 해당 기록을 갱신한다.

## 네 원천과 iPad Chrome 입력 경로

확인일: 2026-10-03 UTC. 공식 문서 확인과 실제 기기 검증을 구분한다. **실제 iPad에서 아래 경로를 실행하지 않았다.**
공식 Obsidian 도움말은 그 팀이 운영하는 GitHub 원본을 확인했다. Apple·네이버·Meta 도움말은 현재 환경의 프록시에서 HTTP 403으로 차단됐다.
차단은 해당 서비스나 export 기능이 없다는 증거가 아니다. 확인하지 못한 메뉴·형식·버전 조건을 기억으로 채우지 않는다.

| 원천 | 공식 근거로 확인한 범위 | R1에 제안하는 입력 | 미확인·기기 실험 범위 |
| --- | --- | --- | --- |
| Apple 메모 | Obsidian 공식 도움말/Importer 소스는 Apple Notes 이동을 **macOS 전용, iOS 미지원**이라고 명시 | 사용자가 제공한 선택 본문을 붙여넣거나 실제 받은 `.txt/.md`를 선택. Apple 자체 export 형식이라고 단정하지 않음 | Apple 기본 앱의 iPad 보내기/복사/Markdown·PDF export 메뉴와 iPadOS 버전별 조건은 공식 확인 미완료. Mac 경로를 iPad 지원으로 확대하지 않음 |
| Obsidian | vault는 로컬 폴더의 평문 `.md`; iCloud vault는 `iCloud Drive/Obsidian/[vault]`, Files 앱에서 위치 확인 공식 안내 | 접근 가능한 선택 `.md` 파일 또는 본문을 제공. 첨부·`[[링크]]`·YAML은 원문 보존하며 자동 해석/수집하지 않음 | Chrome 파일 선택에서 로컬/동기화 vault 실제 접근, 미다운로드 파일, 파일명/경로, 첨부 누락, 개별 note 외부앱 재열기를 기기로 확인 |
| 네이버 블로그 | 공식 도움말 접근 차단으로 export/복사 지원 형식과 공개 본문 API는 미확인 | 사용자가 적법하게 제공한 선택 본문+원문 URL, 또는 URL만 등록 | 공개 URL 방문 가능과 다른 origin 앱의 fetch/CORS 허용은 별개. 실제 서버 CORS·비공개 글·삭제/수정·본문/사진 수신 범위를 미확인으로 둠 |
| 인스타그램 | Meta 공식 도움말 접근 차단으로 계정 export 형식/신청 메뉴/기기 조건은 미확인 | 사용자가 제공한 자기 기록/허용된 발췌+게시물 URL, 또는 URL만 등록 | 본인 계정 export와 타인 게시물의 저장 목록/본문/미디어 접근권한은 구분. 저장한 타인 콘텐츠의 전체 본문/미디어가 export에 담긴다고 약속하지 않음 |

R1의 앱 입력은 **본문 붙여넣기 / 접근 가능한 UTF-8 `.txt/.md` 파일 선택 / 링크 보관**이다.
서비스별 iPad 메뉴를 성공 경로로 확정한 것이 아니다. 본문을 얻지 못하면 `coverage.status=link_only`, `contentText:null`로 보관한다.
수신한 일부 본문은 `partial`, 전체라는 근거가 있는 수신은 `full_text`, 범위를 판단할 수 없으면 `unknown`이다.
사용자 계정 로그인·자동 크롤링·ZIP 계정 export parser·사진 OCR을 첫 기본 경로에 포함하지 않는다.
업로드된 ZIP은 이번 설계의 참고자료이며 서비스 연동·전체 수집·외부 전송의 허가로 해석하지 않는다.

Obsidian의 native Share Sheet는 공식 문서상 **iOS/iPadOS 18+와 Obsidian 1.13.0+**가 필요하다.
다른 앱의 Share → Obsidian → 위치 선택 → 본문 검토 → Save 경로이며 URL만/Full Text 옵션이 있다.
이는 다른 앱에서 **Obsidian으로** 보내는 경로다. 우리 정적 웹앱이 iPad Chrome의 공유 수신 대상이 된다는 근거가 아니다.
Obsidian Web Clipper 문서는 Safari의 iOS/iPadOS 확장을 안내한다. 데스크톱 Chrome 확장이 iPad Chrome에서 된다고 확대하지 않는다.
원천 앱 재열기·URL 방문이 실패해도 이미 받은 SourceVersion은 그대로 읽는다. 삭제/비공개 원문을 재수집하려고 권한을 우회하지 않는다.

공식 확인 자료:

- [Obsidian 데이터 저장](https://github.com/obsidianmd/obsidian-help/blob/master/en/Files%20and%20folders/How%20Obsidian%20stores%20data.md), [iCloud·iPad vault 위치](https://github.com/obsidianmd/obsidian-help/blob/master/en/Getting%20started/Sync%20your%20notes%20across%20devices.md)
- [Obsidian iOS/iPadOS Share Sheet](https://github.com/obsidianmd/obsidian-help/blob/master/en/Obsidian/Obsidian%20for%20iOS%20and%20iPadOS.md), [Web Clipper 지원 브라우저](https://github.com/obsidianmd/obsidian-help/blob/master/en/Obsidian%20Web%20Clipper/Introduction%20to%20Obsidian%20Web%20Clipper.md)
- [Apple Notes Importer macOS 제한](https://github.com/obsidianmd/obsidian-help/blob/master/en/Import%20notes/Import%20from%20Apple%20Notes.md), [해당 버전의 플랫폼 검사](https://github.com/obsidianmd/obsidian-importer/blob/3.1.11/src/formats/apple-notes.ts)
- 확인 시도했으나 차단된 공식 대상: [Apple iPad 사용 설명서](https://support.apple.com/guide/ipad/welcome/ipados), [네이버 블로그 도움말](https://help.naver.com/service/5593), [Instagram 정보 다운로드 도움말](https://www.facebook.com/help/instagram/181231772500920). 본문/현재 메뉴를 확인한 출처로 인용하지 않는다.

## 가져오기·읽기 추출: 두 후보와 내장 API

아래 두 후보는 소스/태그/라이선스를 읽었으며 설치·실행·실제 입력 적합성은 검증하지 않았다.

| 후보 | 최신 안정 버전·날짜와 라이선스 | 유지관리·실제 경계 | 판단 |
| --- | --- | --- | --- |
| [Obsidian Importer](https://github.com/obsidianmd/obsidian-importer/releases/tag/3.1.11) | **3.1.11 · 2026-10-02 UTC**, [MIT](https://github.com/obsidianmd/obsidian-importer/blob/3.1.11/LICENSE) | 최신 release/manifest 일치, min Obsidian 1.13.0. README는 community-led이며 Obsidian 팀이 새 import 능력을 적극 추가하는 주체는 아니라고 명시. Apple importer는 macOS 파일시스템/SQLite 사용 | **설계 참고**: 원천별 변환·선택·미리보기·파일 fixture 비교. 전체 플러그인을 vanilla 웹앱에 직접 넣지 않음. `isDesktopOnly:false`가 Apple Notes의 iPad 지원을 뜻하지 않음 |
| [Mozilla Readability](https://github.com/mozilla/readability/tree/0.6.0) | **0.6.0 · 2025-03-03 UTC**, [Apache-2.0](https://github.com/mozilla/readability/blob/0.6.0/LICENSE.md) | 공식 tag와 npm latest 게시일 일치. 브라우저 script로 받은 DOM에서 기사 본문·title/byline을 후보 추출. 네트워크/CORS·로그인·허가를 해결하지 않음 | **후속 HTML 입력의 부분 도입 후보**. R1 평문/Markdown에는 불필요. 받은 원문과 추출 결과를 분리하고 누락을 검토해야 함 |

Readability는 sanitization 도구가 아니다. [해당 버전 README](https://github.com/mozilla/readability/blob/0.6.0/README.md)는 HTML 출력 표시 시 sanitizer/CSP를 별도로 권고한다.
[공식 보안 권고 GHSA-3p6v-hrg8-8qj7](https://github.com/mozilla/readability/security/advisories/GHSA-3p6v-hrg8-8qj7)는 특수 title의 정규식 과도 연산을 설명하며 영향 `<0.6.0`, 수정 `0.6.0`이다.
따라서 과거 버전 복사를 하지 않는다. HTML을 도입할 때 입력 크기·시간·실행/리소스 로딩·출력 표시를 다시 검증한다.
[Importer 공개 권고 페이지](https://github.com/obsidianmd/obsidian-importer/security/advisories)는 확인일에 게시된 권고 없음으로 표시했다. 의존성 감사 완료는 아니다.
Importer의 [manifest](https://github.com/obsidianmd/obsidian-importer/blob/3.1.11/manifest.json), [실행 의존성](https://github.com/obsidianmd/obsidian-importer/blob/3.1.11/package.json), [README](https://github.com/obsidianmd/obsidian-importer/blob/3.1.11/README.md)를 함께 봤다.
Readability는 [태그](https://github.com/mozilla/readability/tags)와 [npm 게시 정보](https://registry.npmjs.org/@mozilla%2Freadability)를 대조했다. 최신 배포일이 오래됐다는 이유만으로 유지관리 중단을 단정하지 않는다.

R1 기본 처리는 브라우저 `File/Blob.arrayBuffer()` + `TextDecoder('utf-8',{fatal:true})`와 문자열 선택이다.
별도 Markdown parser 없이 문자열 원문과 UTF-16 locator를 보존하면 앱 요구를 충족한다. 이는 범용 parser를 새로 작성하는 선택이 아니다.
`Blob.text()`는 UTF-8을 가정한다. 잘못된 인코딩·BOM·줄바꿈을 미리보기에서 확인하고 조용한 문자 교체로 원문을 바꾸지 않는다.
공식 MDN 문서 원본: [TextDecoder](https://github.com/mdn/content/blob/main/files/en-us/web/api/textdecoder/index.md), [Blob.text](https://github.com/mdn/content/blob/main/files/en-us/web/api/blob/text/index.md), [CORS](https://github.com/mdn/content/blob/main/files/en-us/web/http/guides/cors/index.md).
읽기 추출 라이브러리나 service worker는 다른 origin의 공개 페이지를 읽을 권한을 새로 주지 않는다. 네이버의 실제 CORS 응답은 이번에 검사하지 않았다.

R1 선택 가설: 내장 텍스트 수신 + 수동 발췌 + 좁은 결정적 규칙이 입력 부담과 추적 정확도를 충족하면 그대로 유지한다.
다른 선택으로 바꿀 조건: 실제 소량 샘플에서 반복된 HTML 입력 요구·원문 누락·첨부 연결 요구가 확인될 때만 해당 parser를 비교한다.
최소 실험은 iPad Chrome에서 네 원천의 제공 가능한 입력 한 건씩 → 수신 범위 확인 → 발췌 → 원문 구간 재열기 → 내보낸 파일 재선택이다.
Apple/Naver/Meta 공식 경로 확인은 기술 담당의 다음 자료 조사, 실제 메뉴/파일 수신/재열기는 경험·검증 담당의 기기 실험에서 확정한다.
이 조사를 완료했다는 이유로 서비스 연동·원문 전체 확보·자동 통합·외부 전송이 구현됐다고 보고하지 않는다.

## 개인 동기화 구현: Supabase SDK 고정 도입

확인일 **2026-10-03 UTC**. 공식 npm의 `latest`와 GitHub 안정 릴리스를 대조했다. `@supabase/supabase-js` **2.117.2**는 npm 게시 **2026-09-25 10:08:51 UTC**, GitHub 릴리스 **2026-09-25 10:05:55 UTC**이며 실제 배포 tarball LICENSE는 **MIT**다. next/beta/canary는 선택하지 않았다. 공식 저장소에 최근 안정 배포와 문서 갱신이 있으며 유지관리 중단의 근거가 없다. 공식 security advisories 페이지는 확인일에 게시된 권고 없음으로 표시했다. 이것을 전체 의존성 감사나 무취약성 보증으로 표현하지 않는다.

| 대안 | 실제 요구와 비용 | 이번 결정 |
| --- | --- | --- |
| 기존 앱의 fetch REST 경로 확장 | 전송 자체는 작지만 기존 charts의 연결·세션 상태와 새 자료의 권한을 분리해야 하고, 토큰 갱신·동시 갱신·여러 탭·로그아웃 처리를 또 유지해야 함 | 기존 charts 코드는 유지. 새 모델의 Auth 재사용 기반으로 선택하지 않음 |
| 공식 supabase-js 안정판 UMD | Auth의 refresh·session coordination·이벤트·REST를 재사용하고 별도 adapter에서 원문 해시·크기·CAS 결과·연결 세대를 검증. 약 218 KB 원본 배포물 | **고정 도입**. 프레임워크·앱 빌드·CDN 런타임 의존 추가 없음 |
| CRDT·로컬 우선 전체 전환 | 문서별 자동 병합·실시간 공동 편집이 현재 요구가 아니며 새 데이터형·서버·운영 검증이 필요 | 이번 범위에 넣지 않음. 개인 스냅샷 CAS와 충돌 사본 보존으로 요구를 검증 |

원본 `package/dist/umd/supabase.js`와 LICENSE, upstream README를 `vendor/supabase/`에 그대로 동봉했다. 전역은 `supabase.createClient`다. 공식 registry의 tarball SHA-512 integrity와 내려받은 tarball을 대조했고 UMD SHA-256도 기록했다. 앱 패키지에 npm 실행 의존성을 설치하지 않았다.

- [공식 릴리스 2.117.2](https://github.com/supabase/supabase-js/releases/tag/v2.117.2)
- [npm 전체 게시 정보·dist-tags](https://registry.npmjs.org/@supabase%2Fsupabase-js), [고정 버전 metadata](https://registry.npmjs.org/@supabase%2Fsupabase-js/2.117.2)
- [원본 tarball](https://registry.npmjs.org/@supabase/supabase-js/-/supabase-js-2.117.2.tgz), [동봉 출처·integrity·UMD hash](../../vendor/supabase/README.md), [실제 MIT 고지](../../vendor/supabase/LICENSE)
- [고정 태그의 README](https://github.com/supabase/supabase-js/blob/v2.117.2/README.md), [공식 공개 보안 권고](https://github.com/supabase/supabase-js/security/advisories)

SDK 2.117.2는 기본으로 Web Locks를 새로 설정하지 않는다. 공식 [lockless coordination 설명](https://github.com/supabase/supabase-js/blob/v2.117.2/packages/core/auth-js/migrations/lockless-coordination.md)에 따라 같은 탭 refresh는 single-flight, 여러 탭은 서버의 refresh 처리와 storage commit guard를 사용한다. 이전 `lock` 옵션은 지정할 때만 호환되며 deprecated다. 이번 구현은 SDK의 기본 coordination을 재사용한다. `onAuthStateChange`의 callback은 동기 상태 수집만 하고 앱 알림은 다음 이벤트 순서로 넘겨 재귀 refresh를 피한다.

[고정 태그 GoTrueClient](https://github.com/supabase/supabase-js/blob/v2.117.2/packages/core/auth-js/src/GoTrueClient.ts)의 `_signOut`은 정상 유효 세션의 `/logout` 실패에도 로컬 세션을 제거하고 `SIGNED_OUT`을 방송한다. 실제 동봉 SDK+모의 503 서버 시험에서 이 경로를 확인했다. 다만 만료 세션의 `_useSession`에서 refresh가 먼저 실패하면 조기 반환할 수 있어, 명시 로그아웃은 manager의 연결 설정 제거와 함께 새로고침 자동 재개를 차단한다. SDK private 메서드나 BroadcastChannel 메시지를 직접 호출하지 않는다. 공개 `auth.dispose()`로 refresh·visibility listener·채널을 정리하고 adapter의 abort/세대 검사·storage 쓰기 guard로 폐기된 인스턴스의 늦은 응답을 막는다. 전용 auth storageKey는 프로젝트별 `life_tools_sync_auth_v1:` 접두를 쓰며 기존 charts 설정·세션은 읽지 않는다.

수신/송신은 Core 구조와 모든 받은 본문의 WebCrypto SHA-256, 작업공간 ID, 최대 16 MiB JSON을 확인한다. 서버 JSONB 직렬화에는 공백 등 크기 차이가 있으므로 클라이언트 통과 후 서버가 크기를 거절할 수 있다. 고정 SQL 오류 식별자만 안전한 `payload_too_large`/`operation_mismatch` 등으로 바꾸고 raw error·본문·토큰·비밀번호는 제품이나 로그에 내보내지 않는다. 실제 서버 설치·권한 검사는 SQL 담당과 총괄의 별도 결과이며, fixture adapter 통과를 실서비스 RLS 검증으로 표현하지 않는다.

SQL 담당의 시험 전용 도구는 **@electric-sql/pglite 0.5.8**, npm latest/게시 **2026-08-26 18:40:08 UTC**, **Apache-2.0**다. [공식 npm 정보](https://registry.npmjs.org/@electric-sql%2Fpglite), [공식 저장소](https://github.com/electric-sql/pglite), `/tmp/life-pglite-check/node_modules/@electric-sql/pglite/LICENSE` 실제 파일을 확인했다. SQL 담당은 임시 폴더 설치·audit 0·SQL/RLS 17개 통과를 보고했다. 앱 런타임·배포물에는 넣지 않으며 실제 Supabase 권한·설치 검사를 대체하지 않는다.

**2026-12-02 갱신 — Supabase JS 2.119.2.** 위 2.117.2는 도입 시점 기록이다. 지금 동봉한 판은 [2.119.2](https://github.com/supabase/supabase-js/releases/tag/v2.119.2)(2026-11-19, MIT)다. 보안 권고가 있어서가 아니라 유지 갱신이다. 공식 npm registry tarball의 `dist.integrity`(sha512)와 shasum을 대조한 뒤 `package/dist/umd/supabase.js`를 그대로 옮겼다([출처·해시](../../vendor/supabase/README.md)). 묶인 auth-js·storage-js·postgrest-js·functions-js·realtime-js도 2.119.2이며, 두 판의 npm 소스를 받아 비교했다. 앱에 닿는 차이는 다음과 같다.

- **auth-js 로그아웃 순서(2.119.0, PR #2786):** `signOut({ scope: 'local' })`이 로컬 세션을 먼저 지우고 `SIGNED_OUT`을 보낸 뒤에 서버 폐기 요청을 보낸다. 2.117.2는 서버 요청이 먼저였다. 위 문단의 "`/logout` 실패에도 로컬 세션을 제거"는 그대로다. 새로고침이 실패한 경우(오프라인·5xx)에도 이제 local 로그아웃은 세션을 지운다. 개인 화면의 `SIGNED_OUT` 처리기가 그 시점에 `login.html`로 보내서 폐기 요청 도중에 화면이 떠났고, `tests/life-sync-browser.cjs` 16건 중 4건이 실패했다(2.117.2는 16건 통과). `assets/platform-auth.js`가 내 로그아웃이 진행되는 동안에는 보내지 않도록 고쳤고, 실제 동봉 SDK로 그 순서를 확인하는 검사를 `tests/platform-auth.test.cjs`에 넣었다. 주간 점검 2·5회차는 이 변경을 `global` 범위만 보고 "해당 없음"으로 적었다.
- **storage-js 키 검사(2.119.2, PR #2878):** 객체 요청 URL을 정규화하고 버킷 밖으로 나가는 키를 요청 전에 거절한다. 앱이 만드는 키 세 종류(블로그 사진, 자료 원본 조각, 네이버 사진)는 UUID·해시·고정 접두사와 `[A-Za-z0-9_-]`뿐이라 두 판의 요청 URL·폼 필드·순서가 같다. `download()`의 세 번째 인자(중단 신호)도 그대로 fetch에 간다. `remove()`는 키를 본문으로 보내며 그대로다. 앱은 `exists()`를 쓰지 않는다.
- **기본 `X-Client-Info`(2.119.1, PR #2837):** `supabase-js/2.117.2; runtime=web`이 `supabase-js/2.119.2; platform=browser`로 바뀐다. 공용 인증 클라이언트는 `haedo-platform`으로 덮어 쓰므로 그대로다.
- **그 밖:** postgrest-js는 fetch를 감싸는 자리가 바뀌었지만 시간 제한 → 인증 → 앱 fetch 순서는 같다. functions-js는 Blob 본문의 Content-Type만 바뀌었고 앱은 JSON 본문만 보낸다. realtime-js는 앱이 쓰지 않는다.

확인일의 npm `latest`는 2.120.0(2026-11-30, `global.clientInfo` 추가와 SIWS 문구 수정)이고 이번에는 올리지 않았다. 실제 Supabase 프로젝트와 실제 Safari·iPad에서는 확인하지 않았다.

## 공용 인증 통합: 기존 모듈 재사용

2026-10-03 같은 날 확인한 SDK 2.117.2와 idb 8.0.3을 유지했다. PR #17의 Google PKCE·플랫폼 화면·저장 코드와 Cloud 원문·발췌·CAS를 통합하며 새 프레임워크나 인증 라이브러리를 도입하지 않았다. 단일 SDK 경로와 공용 세션을 사용하고, 앞 절의 별도 `life_tools_sync_auth_v1:` 세션은 독립 어댑터 검증용에만 남는다. 제품 `life.html`에서는 공용 `HaedoAuth` SDK를 빌려 쓰며 신규 독립 세션을 만들지 않는다. 같은 버전의 배포 원본·라이선스·해시 고정을 재사용했다.

## R2 다중 TXT·Markdown 가져오기 재확인

**2026-10-03 09:58 UTC**에 공식 자료를 다시 조회했다. 결정은 **새 라이브러리 없이**, 사용자가 선택한 `.txt/.md` 파일을 내장 API로 받고 기존 idb·파일별 staging·원자 저장을 재사용하는 것이다.

| 후보·기능 | 실제 확인 근거·한계 | 선택 |
| --- | --- | --- |
| idb **8.0.3 · ISC** | [npm latest](https://registry.npmjs.org/idb), 게시 **2025-05-07 08:12:54 UTC**; [태그 LICENSE](https://github.com/jakearchibald/idb/blob/v8.0.3/LICENSE) 실제 확인. [README](https://github.com/jakearchibald/idb/blob/v8.0.3/README.md)의 여러 store 트랜잭션·`tx.done`과 트랜잭션 중 외부 `await` 금지를 확인 | 동봉 버전 유지. 파일 읽기·해시는 트랜잭션 밖에서 하고, 기존 `saveStage`/`commitLocal` 경계 사용 |
| Obsidian Importer **3.1.11 · MIT** | [최신 릴리스](https://github.com/obsidianmd/obsidian-importer/releases/tag/3.1.11) **2026-10-02 23:06:10 UTC**, [실제 LICENSE](https://github.com/obsidianmd/obsidian-importer/blob/3.1.11/LICENSE), manifest 최소 Obsidian 1.13.0 확인. [README](https://github.com/obsidianmd/obsidian-importer/blob/3.1.11/README.md)는 MD/TXT 가져오기 안내와 community-led 유지관리·Obsidian 팀의 새 기능 추가 비활성을 명시 | 선택·검토·fixture 비교의 설계 참고. Obsidian 플러그인 전체를 웹앱에 넣지 않음. 이번 재확인에서는 MD/TXT 변환 소스를 직접 읽거나 설치·실행하지 않았으므로 변환 동작 검증으로 표현하지 않음 |
| 내장 File·TextDecoder | [multiple](https://github.com/mdn/content/blob/main/files/en-us/web/html/reference/attributes/multiple/index.md), [File](https://github.com/mdn/content/blob/main/files/en-us/web/api/file/index.md), [Blob.arrayBuffer](https://github.com/mdn/content/blob/main/files/en-us/web/api/blob/arraybuffer/index.md), [TextDecoder 생성자](https://github.com/mdn/content/blob/main/files/en-us/web/api/textdecoder/textdecoder/index.md) 공식 MDN 원본 확인. FileList의 여러 File, Promise 읽기 실패, `fatal:true`의 잘못된 UTF-8 거절 지원 | 기존 브라우저 기능 재사용. 새 실행 패키지·라이선스 동봉 없음. 기본 `ignoreBOM:false`는 BOM을 출력에서 제외하므로 원래 파일 바이트의 완전 보존을 주장하지 않음 |

idb와 [Importer](https://github.com/obsidianmd/obsidian-importer/security/advisories)의 공개 security advisories는 확인일에 게시된 권고 없음으로 표시했다([idb 페이지](https://github.com/jakearchibald/idb/security/advisories)). 전체 의존성 감사는 아니다. idb의 GitHub `releases/latest`는 릴리스 목록으로 이동했고 별도 릴리스 날짜·최근 commit 날짜는 확정하지 못했으므로 npm 게시일을 사용하며 유지관리 활성을 단정하지 않는다. 조회는 허용된 공식 npm/GitHub 경로로 했고 새 패키지를 설치하지 않았다.

[Obsidian 공식 도움말](https://github.com/obsidianmd/obsidian-help/blob/master/en/Files%20and%20folders/How%20Obsidian%20stores%20data.md)은 vault note가 평문 Markdown임을 확인해 준다. 이번 범위는 선택 파일의 본문을 그대로 받는 것이며 폴더·vault 탐색, ZIP, frontmatter·wiki 링크 해석, 첨부 미디어 수집은 포함하지 않는다. 파일마다 검토·중복 선택·명시 저장을 하고, 다음 항목의 실패나 취소가 앞서 저장한 자료를 되돌리지 않는다.

iPad Chrome의 실제 다중 선택·Files 제공자 다운로드는 문서 확인으로 증명하지 않았다. 실제 기기에서 읽기 실패·중복·부분 성공·재개를 확인한다. TXT/MD 샘플에서 반복되는 변환·첨부·폴더 요구가 확인되거나 idb의 보안 권고·지원 환경이 바뀔 때만 라이브러리 선택을 재검토한다.

## R2 검색 결과의 원문 버전·구절 복귀

**2026-10-03 UTC**에 공식 npm/GitHub의 안정 버전·실제 배포 LICENSE·공개 권고를 재확인했다. 이번 문제는 여러 버전 중 일치한 본문과 위치 대신 최신 버전을 여는 것이다. 결정은 **새 검색 라이브러리 없이 기존 문자열 검색을 재사용**하고, 결과에 실제 `sourceVersionId`와 원문 UTF-16 locator를 연결하는 것이다. fuzzy·순위·tokenizer·영속 검색 인덱스는 도입하지 않는다.

| 후보 | 최신 안정판·유지관리·라이선스 확인 | 이번 요구와 비교 |
| --- | --- | --- |
| Fuse.js **7.5.0 · Apache-2.0** | [npm](https://registry.npmjs.org/fuse.js) 게시 **2026-07-13 17:23:36 UTC**, [GitHub 릴리스](https://github.com/krisk/Fuse/releases/tag/v7.5.0) **17:19:30 UTC**. [공식 tarball](https://registry.npmjs.org/fuse.js/-/fuse.js-7.5.0.tgz)의 `package/LICENSE` 확인. [공식 commit 조회](https://api.github.com/repos/krisk/Fuse/commits?per_page=1)는 최근 **2026-08-09** | [README](https://github.com/krisk/Fuse/blob/v7.5.0/README.md)의 작은·중간 규모 브라우저 fuzzy 검색과 `includeMatches`는 적합한 후속 후보. 정확한 부분 문자열·원문 추적에는 fuzzy 결과 해석과 위치 변환이 추가되어 이번 도입은 불필요 |
| MiniSearch **7.2.0 · MIT** | [npm](https://registry.npmjs.org/minisearch) 게시 **2025-09-16 12:42:12 UTC**, [고정 태그](https://github.com/lucaong/minisearch/tree/v7.2.0) 일치. [공식 tarball](https://registry.npmjs.org/minisearch/-/minisearch-7.2.0.tgz)의 `package/LICENSE.txt` 확인. [공식 commit 조회](https://api.github.com/repos/lucaong/minisearch/commits?per_page=1)는 최근 **2025-09-16**. `releases/latest` API는 404여서 GitHub 릴리스 게시일은 확정하지 못함 | [README](https://github.com/lucaong/minisearch/blob/v7.2.0/README.md)의 기본 Unicode 공백·구두점 토큰 분리, prefix·fuzzy·필드 순위는 전체 텍스트 검색용. 현재 substring 동작·정확한 원문 구절 locator를 대체하지 않음 |

두 패키지의 해당 npm 버전은 runtime dependencies가 없고, 확인일의 [Fuse](https://github.com/krisk/Fuse/security/advisories)/[MiniSearch](https://github.com/lucaong/minisearch/security/advisories) 공개 advisories는 게시된 권고 없음으로 표시했다. 이것은 전체 보안 감사가 아니다. beta는 선택하지 않았고, 마지막 배포·commit 시각만으로 장기 지원 여부를 단정하지 않는다.

작은 실제 API 비교는 `/tmp/life-search-oss/probe.cjs`에서만 실행했다. 공식 tarball을 registry SHA-512 integrity와 대조한 뒤 원본 배포 파일을 사용했으며 앱 설치·vendor 추가·제품 코드 변경은 하지 않았다. 익명 본문 `🌱 JavaScript 기록`의 `Script` 검색은 native `indexOf`가 옛 버전과 **[7,13)**을 반환했고, Fuse는 **[7,12]** 일치 구간을 반환했다. MiniSearch 기본 토큰 검색에는 결과가 없었다. 오타 `JavaScrpt`는 native 결과가 없지만 Fuse는 fuzzy 결과를 반환했다. 최신 버전으로 잘못 여는 문제는 어느 엔진에서도 버전 연결을 별도로 고쳐야 한다.

locator는 받은 원문에서 계산한다. `İ abc 🌱`는 원문에서 `abc` 시작이 2지만 `toLowerCase()` 후에는 3이므로, 변환 문자열의 index를 원문 위치로 그대로 사용하지 않는다. 대소문자 정책을 정하고 원문 `indexOf` 또는 escape한 literal의 원문 정규식 결과에서 UTF-16 시작·실제 일치 길이를 얻는다. 제목만 일치하거나 본문 미확보이면 본문 구절을 찾았다고 표시하지 않는다.

실제 사용에서 오타 허용·여러 단어 관련도·큰 자료의 검색 지연이 확인될 때만 두 후보를 다시 비교한다. 현재 작은 로컬 bundle에서는 원문 버전·일치 위치·줄바꿈/emoji·옛 버전 일치·본문 없는 링크·대소문자 경계를 먼저 검증한다. 이번 임시 Node API 비교는 실제 Apple 기기나 사용자의 검색 평가가 아니다.

## 네이버 블로그·Instagram 글과 출처 입력 개선

확인일 **2026-10-05 UTC**. 사용자는 다음 입력 개선의 우선 원천으로 네이버 블로그와 Instagram을 선택했다. 이번 조사 범위는 사용자가 가져온 글과 URL을 검토·저장하는 부담을 줄이는 것이다. 서비스 계정 연결, 자동 수집, HTML/계정 ZIP 해석은 별도 요구다.

| 대안 | 이번에 확인한 공식 근거 | 이번 범위의 선택 |
| --- | --- | --- |
| 브라우저 `URL`과 기존 평문 입력·검토·저장 | [MDN URL 원본](https://github.com/mdn/content/blob/main/files/en-us/web/api/url/index.md)은 URL 구성요소 파싱과 `protocol`·`username`·`password`·`searchParams`를 설명한다. [paste 원본](https://github.com/mdn/content/blob/main/files/en-us/web/api/element/paste_event/index.md)은 사용자가 시작한 붙여넣기와 textarea의 기본 삽입을 구분한다. | **기존 구현 재사용**. URL에서 제한적으로 원천을 제안하고, 사용자가 제공한 평문·포함 범위·원문 URL을 기존 staging에서 검토한다. 새 실행 패키지·범용 parser·빌드 단계가 필요하지 않다. |
| Mozilla Readability **0.6.0 · Apache-2.0** | [공식 npm](https://registry.npmjs.org/@mozilla%2Freadability)의 latest는 0.6.0, 게시일 **2025-03-03 21:50:47 UTC**. [태그 LICENSE](https://github.com/mozilla/readability/blob/0.6.0/LICENSE.md)와 [README](https://github.com/mozilla/readability/blob/0.6.0/README.md)를 재확인했다. [main commit 조회](https://api.github.com/repos/mozilla/readability/commits?per_page=1)의 최신 commit은 **2026-07-09**였다. | **후속 HTML 입력 후보로 유지**, 이번에는 도입하지 않는다. 이미 확보한 DOM에서 본문 후보를 추출하므로 URL만으로 원격 본문을 얻는 문제를 해결하지 않는다. 평문을 그대로 보존하는 현재 요구에는 추출·정제·위치 매핑 비용만 추가한다. |
| 네이버 공식 검색 API·Meta Instagram API/oEmbed | 아래 공식 사이트의 현재 문서는 모두 프록시 HTTP 403으로 읽지 못했다. 현행 권한·응답 범위·지원 계정·요금·반출 메뉴를 이번 조사에서 확정하지 않았다. | **도입 보류**. 확인하지 못한 API를 일반 게시물 본문 수집 API로 간주하지 않는다. 계정 연결·서버·비밀값 관리가 필요한지까지 공식 조건과 실제 샘플로 확인한 뒤 별도 비교한다. |

Readability의 GitHub `releases/latest` API는 **404**였으므로 GitHub 릴리스 게시일을 새로 확인했다고 쓰지 않는다. npm 게시 정보와 고정 태그를 기준으로 했다. [공식 공개 보안 권고 API](https://api.github.com/repos/mozilla/readability/security-advisories)에는 [GHSA-3p6v-hrg8-8qj7](https://github.com/mozilla/readability/security/advisories/GHSA-3p6v-hrg8-8qj7)가 있으며 영향 `<0.6.0`, 수정 `0.6.0`을 재확인했다. 해당 README는 Readability가 sanitizer가 아니며 비신뢰 HTML 출력에 sanitizer와 CSP를 권고한다. 이번에는 설치·실행·의존성 전체 감사를 하지 않았다. 최근 commit이나 권고 한 건의 확인을 무취약성 보증으로 표현하지 않는다.

직접 읽지 못한 공식 경로는 [네이버 블로그 검색 API](https://developers.naver.com/docs/serviceapi/search/blog/blog.md), [네이버 블로그 도움말](https://help.naver.com/service/5593), [Instagram API with Instagram Login](https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login), [Instagram oEmbed](https://developers.facebook.com/docs/instagram-platform/oembed), [Instagram 정보 다운로드 도움말](https://www.facebook.com/help/instagram/181231772500920)이다. 모두 TLS 검증을 유지한 요청에서 프록시 연결 403으로 실패했다. 이를 서비스 장애나 해당 기능의 부재로 해석하지 않는다. 허용 경로를 우회하거나 사용자 계정·게시물을 조회하지 않았다.

### 원문 URL 보존과 제한적인 제안

URL은 원문 재추적 자료다. **저장된 원문 URL을 조용히 고쳐 쓰지 않는다.** 입력 중 원천 제안과 저장할 출처 값은 구분한다. `URL` 파싱은 문자열 정규식으로 호스트를 추측하는 일을 줄일 뿐, 주소의 실제 존재·게시물 공개 여부·본문 일치를 증명하지 않는다.

- HTTP(S)와 정확한 호스트를 구분한다. `blog.naver.com`·`m.blog.naver.com`, `instagram.com`·`www.instagram.com`을 확인하며 유사 도메인, 다른 suffix, 사용자명/비밀번호가 들어간 주소에 출처 제안을 표시하지 않는다.
- 네이버 `/{blogId}/{숫자}`와 `/PostView.naver?blogId=…&logNo=…`, Instagram `/p/{shortcode}`와 `/reel/{shortcode}` 같은 형태의 분류는 **이번에 채택하지 않은 후속 후보**다. 현재 구현은 호스트로 원천만 제안하며 게시물 경로를 판정하지 않는다. 이번 공식 문서 접근으로 영속 식별자 계약을 확인한 것은 아니다. 이 형태만으로 새 원문 ID·중복 병합 기준을 만들지 않는다.
- 네이버 `blogId`·`logNo`와 모르는 query/hash를 보존한다. Instagram의 공유 query도 자동 삭제하지 않는다. 추적값으로 보이는 값이 있어도 원형 보존이 기본이며, 향후 정리 기능은 원래 URL을 보존하고 사용자가 확인하는 별도 제안이어야 한다.
- `naver.me`, Instagram 공유·프로필·미확인 경로는 URL 그대로 받을 수 있어도 게시물 주소로 자동 확장하지 않는다. 리다이렉트 확인이나 본문 조회를 위해 외부 요청을 추가하지 않는다. 가져온 본문을 그대로 두고 제목·출처·포함 범위만 사용자가 검토한다.
- URL만 받으면 본문 미확보 상태를 유지한다. 텍스트가 있다고 자동으로 전체 본문이라고 판단하지 않는다. 사용자가 이미 고친 제목·원천·포함 범위를 뒤늦은 URL 제안이 덮어쓰지 않게 한다.

[MDN CORS 공식 원본](https://github.com/mdn/content/blob/main/files/en-us/web/http/guides/cors/index.md)은 다른 origin의 응답을 script가 읽으려면 서버가 허용하는 CORS 헤더가 필요하다고 설명한다. service worker·Readability·붙여넣기 개선이 이 권한을 대신하지 않는다. 이번 조사에서는 네이버·Instagram 실제 게시물 응답의 CORS, URL 리다이렉트, 실제 Apple 기기의 복사 메뉴를 검사하지 않았다.

반대 검토: 원천 추론이 잘못되면 수동 수정 가능하고 기존 평문 입력으로 끝낼 수 있어야 한다. 더 단순한 기본 경로인 글+URL 직접 입력을 남긴다. 실제 iPad/iPhone에서 복사한 한 건의 본문·출처 대조와 링크 다시 열기를 다음 기기 체험에서 확인하며, 반복되는 누락·HTML 입력·공식 export 요구가 확인될 때만 parser/API 연결을 다시 비교한다. 이번 문서 조사는 기능·브라우저·기기 검증 결과를 대신하지 않는다.

## 활동·내 페이지·돌아보기의 최소 로컬 구성

**2026-10-05 UTC**에 공식 npm registry와 GitHub를 실제로 조회했다. 이번 요구는 보관한 원문의 특정 버전을 활동으로 묶고, 별도로 구성한 내 페이지와 돌아보기를 같은 계정·작업공간에서 다시 여는 것이다. **기존 idb 8.0.3, native DOM과 `Core.searchSources()`를 재사용**한다. 구성 전용 revision과 원자적인 통합 사본 복원을 추가하는 범위이며, 새 에디터·라우터·저장 라이브러리는 도입하지 않는다.

### 배포·유지관리·라이선스 비교

| 후보 | 이번 실제 조회 결과 | 요구와 비교·선택 |
| --- | --- | --- |
| **idb 8.0.3 · ISC** | [npm latest](https://registry.npmjs.org/idb)는 **8.0.3**, 게시 **2025-05-07 08:12:54 UTC**. [공식 태그](https://github.com/jakearchibald/idb/tree/v8.0.3) 존재와 [배포 tarball](https://registry.npmjs.org/idb/-/idb-8.0.3.tgz)의 `package/LICENSE`를 확인했다. [최근 기본 브랜치 commit](https://github.com/jakearchibald/idb/commit/77dd8bebf3669bbce9628e470a021ff63eb4acaf)은 **2025-05-07 08:10:45 UTC**이며 저장소는 archived/disabled가 모두 false였다. | **동봉판 그대로 사용**. 기존 여러 store 트랜잭션과 `tx.done` 경계를 확장할 수 있다. 작은 래퍼를 새로 만들거나 이미 검증한 저장 경계를 교체할 필요가 없다. 마지막 commit 시각만으로 장기 지원이나 활발한 유지관리를 보장하지 않는다. |
| **Dexie 4.4.6 · Apache-2.0** | [npm latest](https://registry.npmjs.org/dexie)는 **4.4.6**, 게시 **2026-09-10 13:26:36 UTC**. [공식 안정 릴리스](https://github.com/dexie/Dexie.js/releases/tag/v4.4.6)는 같은 날 **13:45:16 UTC**이며 prerelease가 아니다. [태그](https://github.com/dexie/Dexie.js/tree/v4.4.6)와 [배포 tarball](https://registry.npmjs.org/dexie/-/dexie-4.4.6.tgz)의 `package/LICENSE`를 확인했다. [최근 commit](https://github.com/dexie/Dexie.js/commit/9282725a40bb659dca8e5971970243ef48238811)은 **2026-09-28 07:30:55 UTC**이며 archived/disabled가 모두 false였다. | **대안으로 검토하고 이번에는 도입하지 않음**. 선언적 스키마·인덱스 조회·버전 이전·여러 테이블 트랜잭션은 유용하지만, 이번 구성은 기존 `meta` store와 bundle을 함께 다루면 된다. 저장 API 교체와 회귀 검증 부담에 비해 현재 필요한 추가 기능이 없다. Dexie Cloud도 도입하지 않는다. |
| 브라우저 native DOM·기존 검색/저장 모듈 | 현재 `assets/life/ui.js`의 `createElement`·`textContent`·입력 컨트롤과 `Core.searchSources()`의 원문 버전별 검색 계약을 확인했다. | **기존 코드 재사용**. 선택·제목·메모·표시/정렬 구성에는 서식 에디터나 새 라우터가 필요하지 않다. 검색 결과의 버전·구절을 그대로 전달하고, HTML 변환·새 검색 인덱스·원시 IndexedDB 래퍼 자체 구현을 추가하지 않는다. |

두 tarball은 npm metadata의 SHA-512 integrity와 실제 내려받은 바이트가 일치했다. idb의 `package/build/umd.js`와 LICENSE는 현재 동봉 파일과 바이트가 같고, UMD SHA-256은 `ff4b3763d5b8e7981f606cb3d46df37ac5b7fc1d4b4eca34da129b47219edd59`다. 기존 [배포 고지](../../vendor/idb/README.md)와 [ISC LICENSE](../../vendor/idb/LICENSE)를 유지한다. npm package 설치·vendor 교체·배포 코드 실행은 하지 않았다. 해당 두 버전의 npm metadata에는 runtime dependencies가 없었다.

idb의 [GitHub `releases/latest`](https://api.github.com/repos/jakearchibald/idb/releases/latest)는 HTTP 404였으므로 GitHub 릴리스 게시일을 확인했다고 쓰지 않는다. npm 게시 정보·태그·실제 배포 파일을 근거로 했다. [idb 공개 보안 권고 API](https://api.github.com/repos/jakearchibald/idb/security-advisories)와 [Dexie 공개 보안 권고 API](https://api.github.com/repos/dexie/Dexie.js/security-advisories)는 조회 시 모두 빈 배열을 반환했다. 이는 해당 저장소에 공개된 권고를 조회한 결과이며, 미공개 문제·전체 취약점 데이터베이스·모든 의존성을 감사했거나 취약점이 없다는 보증이 아니다.

### 저장 계약에 적용할 경계

[idb 8.0.3 README](https://github.com/jakearchibald/idb/blob/v8.0.3/README.md)는 `tx.done`을 전체 트랜잭션의 성공 커밋 신호로 설명한다. 개별 `put()` 성공을 구성 저장 완료로 표시하지 않는다. 파일 읽기·해시 등 다른 비동기 작업은 트랜잭션 전에 끝내고, 내부에서는 IndexedDB 요청만 이어 간다. [Dexie 트랜잭션 문서](https://github.com/dexie/dexie-website/blob/master/docs/Dexie/Dexie.transaction%28%29.md)도 최상위 transaction Promise의 완료와 외부 비동기 대기 시 자동 커밋 문제를 명시한다. 따라서 라이브러리를 바꿔도 계정 검사·revision 충돌·복원 범위의 제품 계약은 별도로 필요하다.

- **계정·작업공간:** 기존 저장소의 계정 범위 검사와 bundle 소유권 확인을 재사용한다. IndexedDB 라이브러리가 인증이나 계정 격리를 제공한다고 가정하지 않는다. 계정이 바뀌어 닫힌 화면의 늦은 저장·읽기 결과도 기존 scope 경계에서 다룬다.
- **활동과 페이지:** 활동은 선택한 `sourceVersionId`를 고정 참조한다. 내 페이지의 선택·순서·표시 설정은 활동 배열과 별도 사본으로 편집하되 원문 버전은 계속 추적한다. 참조가 사라지면 누락으로 표시하고 최신 버전으로 조용히 바꾸지 않는다. 검색은 `Core.searchSources()`의 일치 버전·위치를 재사용한다.
- **독립 revision:** 구성은 기존 `meta` store에서 별도 revision으로 저장한다. 같은 readwrite 트랜잭션에서 소유권과 기준 revision을 확인하고 다음 revision을 확정한다. 구성 변경만으로 원문 bundle revision이나 기존 동기화 큐를 갱신하지 않는다. 이번에는 구성의 기기 간 자동 동기화를 지원한다고 표시하지 않는다.
- **통합 사본 복원:** 기존 원문 백업 검증과 새 구성 검증·ID 참조 재연결을 먼저 끝낸 뒤, 새 bundle·구성·소유권·활성 작업공간을 한 트랜잭션으로 설치한다. 부분 성공으로 한쪽만 남기지 않고 기존 작업공간은 보존한다. 기존 자료 전용 백업과 구성 포함 백업은 구분한다.
- **변경 범위:** 기존 IndexedDB의 store/DB schema version, Core bundle 형식, Supabase SQL·원격 동기화 형식을 바꾸는 근거로 이 조사를 사용하지 않는다. 새 로컬 구성 계약의 허용 필드·실패 복구·원자성 검증은 앱 구현에서 별도로 수행한다.

반대 검토: 페이지를 구성하려고 원문을 다시 복사·편집하거나 동기화 형식 전체를 확장하면 현재 필요보다 변경 범위가 커진다. 기존 자료를 읽고 선택한 버전을 참조하는 작은 로컬 구성으로 먼저 완결한다. 실제 사용에서 복잡한 인덱스 조회·반응형 구독·반복되는 스키마 이전 문제가 확인되거나 보안 권고·지원 환경이 달라지면 Dexie를 다시 비교한다. 이번 공식 문서·배포 파일 확인은 앱의 계정 전환·동시 탭 충돌·용량 부족·사본 복원 테스트 및 실제 Apple 기기 검증을 대신하지 않는다.

## 선택한 사본의 공개 게시 — 기존 Supabase와 별도 CMS 비교

**2026-10-05 UTC**에 공식 GitHub API·고정 릴리스 태그·npm registry를 다시 확인했다. 이번 사용 장면은 내 페이지의 표시 설정과 선택한 본문을 확인한 뒤 **공개 사본 한 개를 게시하고, 같은 주소에서 명시적으로 갱신하거나 철회**하는 것이다. 철회 후 재게시는 새 주소를 받아 이전 주소를 계속 차단한다. 개인 작업공간·백업 전체를 익명으로 읽게 하거나 SNS 원본에 쓰는 기능은 포함하지 않는다. 아래는 도입 판단과 검증할 설계이며 실제 SQL 설치·운영 게시 완료 보고가 아니다.

### 공식 배포·유지보수와 적합성

| 후보 | 확인한 안정판·라이선스·유지보수 | 해도의 이번 요구와 결정 |
| --- | --- | --- |
| **Supabase JS 2.117.2 · MIT** + 기존 관리형 Supabase | [공식 릴리스](https://github.com/supabase/supabase-js/releases/tag/v2.117.2) **2026-09-25 10:05:55 UTC**, [npm latest](https://registry.npmjs.org/@supabase%2Fsupabase-js) 같은 버전·게시 **10:08:51 UTC**. [고정 태그 LICENSE](https://github.com/supabase/supabase-js/blob/v2.117.2/LICENSE) 본문 확인. [기본 브랜치 최근 commit](https://github.com/supabase/supabase-js/commit/cb7682857665fd9e83cfae4212f8d1550370b41c)은 **2026-10-02**. | **기존 동봉판과 검증된 공용 인증을 재사용**한다. 소유자는 기존 계정으로 전용 RPC에 선택 사본만 보낸다. 방문자는 공개 사본 조회만 수행하며 개인 계정 저장소를 열지 않는다. 새 CMS·별도 SDK·두 번째 로그인 세션을 추가할 이유가 없다. |
| **PostgREST 16.4 · MIT** | [공식 안정 릴리스](https://github.com/PostgREST/postgrest/releases/tag/v16.4) **2026-09-24 05:31:39 UTC**, [고정 태그 LICENSE](https://github.com/PostgREST/postgrest/blob/v16.4/LICENSE) 확인. [최근 commit](https://github.com/PostgREST/postgrest/commit/d42ae9d55d12989cdc2f0fda8d551b07af4e6ab5)은 **2026-10-04**. | **Supabase의 기존 PostgreSQL/RPC 경로를 이용하는 설계 근거**다. 별도 서버를 설치하거나 업그레이드하지 않는다. 이 버전은 upstream 최신 조회이며, 현재 해도 프로젝트가 실행하는 관리형 PostgREST 버전을 확인한 결과가 아니다. |
| **Ghost 6.67.0 · MIT** | [공식 안정 릴리스](https://github.com/TryGhost/Ghost/releases/tag/v6.67.0) **2026-09-29 17:23:19 UTC**, [npm](https://registry.npmjs.org/ghost) 게시 **17:40:56 UTC**. [고정 태그 LICENSE](https://github.com/TryGhost/Ghost/blob/v6.67.0/LICENSE)·[README](https://github.com/TryGhost/Ghost/blob/v6.67.0/README.md) 확인. [최근 commit](https://github.com/TryGhost/Ghost/commit/43e2122dcb50efb34c870f93c08b399ddeda29d7)은 **2026-10-05**. | **도입하지 않음.** 완성된 발행·편집 제품은 장점이지만, 이번 작은 공유 사본에 별도 Node 서버·배포·업데이트·CMS 계정과 콘텐츠 저장 경계를 더한다. Ghost 편집 데이터와 해도의 불변 원문/선택 구성 사이의 변환·동기화도 필요하다. 독립 출판 서비스·회원/뉴스레터 운영이 실제 요구가 되면 재검토한다. |
| **Decap CMS 3.16.3 · MIT** | [공식 안정 릴리스](https://github.com/decaporg/decap-cms/releases/tag/decap-cms%403.16.3) **2026-09-22 12:51:56 UTC**, [npm](https://registry.npmjs.org/decap-cms) 게시 **12:49:24 UTC**. [고정 태그 LICENSE](https://github.com/decaporg/decap-cms/blob/decap-cms%403.16.3/LICENSE)·[README](https://github.com/decaporg/decap-cms/blob/decap-cms%403.16.3/README.md) 확인. [최근 commit](https://github.com/decaporg/decap-cms/commit/1d5868347d3d8648d7d5f7f59fc1b46595881b29)은 **2026-09-22**. | **도입하지 않음.** Git 저장소의 콘텐츠를 편집하는 정적 사이트 CMS다. 해도의 계정별 자료에서 고른 공유 사본을 위해 Git 인증·커밋·사이트 재배포와 별도 편집 화면을 추가하게 된다. 공개 Git 이력에 사본을 넣으면 현재 DB 조회를 차단하는 철회와 보존/삭제 모델도 달라진다. Git을 원본 콘텐츠 저장소로 운영할 별도 요구가 생길 때 재검토한다. |

조회한 네 저장소는 모두 `archived=false`, `disabled=false`였다. 최근 commit과 안정판 존재는 확인 사실이며 장기 지원이나 모든 배포의 안전을 보증하지 않는다. 설치하지 않은 Ghost/Decap의 전체 의존성 감사를 수행한 것으로 보고하지 않는다. Supabase 동봉 파일의 기존 무결성 기록은 [vendor 안내](../../vendor/supabase/README.md)에 있다. 이번에는 앱 런타임 의존성을 추가하지 않는다.

### 공개 보안 권고와 재사용 경계

[Supabase JS](https://api.github.com/repos/supabase/supabase-js/security-advisories)와 [PostgREST](https://api.github.com/repos/PostgREST/postgrest/security-advisories)의 해당 저장소 공개 보안 권고 API는 조회 시 빈 배열을 반환했다. 미공개 문제·다른 데이터베이스·전체 전이 의존성까지 검사했거나 취약점이 없다는 뜻은 아니다.

[Ghost 공개 권고](https://github.com/TryGhost/Ghost/security/advisories)에서 2026-10-01 공개된 가져오기 SVG의 저장형 XSS([GHSA-hqq2-xqr2-fmx2](https://github.com/TryGhost/Ghost/security/advisories/GHSA-hqq2-xqr2-fmx2), 영향 `>=4.0.0,<6.67.0`)와 embed 미리보기 XSS([GHSA-69qc-f5m6-889c](https://github.com/TryGhost/Ghost/security/advisories/GHSA-69qc-f5m6-889c), 영향 `>=6.34.0,<6.67.0`)를 확인했으며 두 권고의 수정 버전은 **6.67.0**이다. 이는 Ghost를 위험한 제품으로 분류하는 근거가 아니라, 미디어·embed·HTML 가져오기를 추가할 때 함께 생기는 유지관리 범위를 보여준다. 해도의 첫 공개 사본은 평문을 DOM `textContent`로 표시하고 원격 미디어·embed·비신뢰 HTML을 실행하지 않는 범위로 한정한다.

[Decap 공개 권고](https://github.com/decaporg/decap-cms/security/advisories)에는 Bitbucket OAuth refresh token의 URL 노출([GHSA-jm5q-pq3r-26g9](https://github.com/decaporg/decap-cms/security/advisories/GHSA-jm5q-pq3r-26g9), `decap-cms <=3.15.1` 영향, **3.16.0** 수정)과 별도 `decap-server`의 저장소 경계 path traversal([GHSA-5rrq-v82w-qpfr](https://github.com/decaporg/decap-cms/security/advisories/GHSA-5rrq-v82w-qpfr), `<=3.10.0` 영향, **3.11.0** 수정)이 있었다. 이번에 Decap 인증·로컬 서버를 추가하지 않으며 두 패키지를 동일한 버전으로 취급하지 않는다.

### 채택한 설계와 검증해야 할 비용

공개 기능 자체를 새 CMS로 만들지 않고 **기존 인증·저장·RPC 기반을 재사용하며 해도에 필요한 선택 사본과 게시 경계만 구현**한다. 별도 서버 운영과 편집 데이터 이중화를 줄이는 대신, 아래 앱 고유 계약의 구현·회귀 검증을 직접 유지해야 한다.

- **개인 자료와 공개 사본을 분리한다.** 전송 스키마는 페이지 제목·허용한 소개·표시할 항목·선택 본문/구절·페이지용 코멘트·출처 정보만 허용한다. 계정·작업공간·내부 원문/버전 ID, 원문 hash, 개인 기록의 메모와 회고, 미선택 항목을 제외한다. 정확한 버전을 찾을 수 없는 선택 항목은 다른 버전으로 대체하거나 일부만 조용히 게시하지 않는다.
- **익명 사용자는 공개 식별자 한 개로 사본만 읽는다.** 개인 원문 테이블, 소유자 상태, 공개 사본 목록을 조회할 권한을 주지 않는다. 소유자 RPC는 서버의 `auth.uid()`에서 계정을 정하며 클라이언트의 소유자 주장을 받지 않는다. 소유자에게만 공개본의 관리용 목록을 제공하여 원래 로컬 구성을 잃어도 철회할 수 있게 한다. 이 복구 경로는 공개 본문/개인 초안 동기화와 별개다. 함수의 기본 실행 권한과 직접 테이블 권한을 함께 막아야 한다. [Supabase 공식 함수 지침](https://github.com/supabase/supabase/blob/master/apps/docs/content/guides/database/functions.mdx)은 기본 `security invoker`를 권하며, 필요한 `security definer`에는 제한한 `search_path`와 스키마 명시, `PUBLIC`/역할별 `EXECUTE` 철회를 설명한다. 이번 목적을 위해 기존 앱 함수 전체 권한을 일괄 변경하지 않는다.
- **재시도·동시 수정과 철회를 함께 다룬다.** 서버 revision 비교와 operation ID/요청 내용 일치 검사로 중복 쓰기를 막는다. 응답을 받지 못한 요청은 같은 ID·같은 선택 사본으로 다시 확인한다. 과거 게시 요청의 영수증을 재생해도 철회 후 사본이 되살아나면 안 된다. 이미 처리된 과거 응답과 현재 서버 상태가 다를 수 있으므로 사용자에게 완료를 표시할 때 현재 게시 상태를 다시 확인한다.
- **캐시가 철회를 뒤집지 않도록 한다.** 공개 데이터 응답과 클라이언트 요청의 캐시를 금지하고 서비스워커의 공개 사본 저장을 제외한다. [PostgREST 공식 응답 헤더 지침](https://github.com/PostgREST/postgrest/blob/v16.4/docs/references/transactions.rst#response-headers)의 `response.headers`와 `Cache-Control: no-cache, no-store, must-revalidate`를 검토 근거로 쓴다. 실제 관리형 HTTP 응답 헤더·철회 뒤 재접속은 별도로 검증해야 한다. 방문자가 이미 읽거나 외부에 저장한 사본까지 회수할 수 있다고 표현하지 않는다.
- **게시 전 실제 전송 내용을 보여준다.** 본문을 선택하지 않아도 제목·URL·작성자 표시는 공개 사본에 포함될 수 있다. 원문 URL의 쿼리를 조용히 바꾸는 대신 공개할 출처 주소를 확인할 수 있게 하고, 방문자 외부 링크는 `noopener noreferrer` 등으로 공개 페이지 주소의 불필요한 전달을 줄인다. 자동 가져오기·로컬 표시 변경을 실제 게시/갱신 승인으로 취급하지 않는다.

확인·자료 수집은 상속된 프록시와 TLS 검증을 유지한 공식 GitHub/npm HTTPS 요청으로 수행했다. 운영 DB·실제 계정·개인 자료는 이 조사에 사용하지 않았다. 로컬 모델/SQL/브라우저 검사와 관리형 Supabase의 실제 설치·HTTP 권한 검사, 공개 배포는 각각 별도 완료 조건이다.

## 직접 글쓰기 — 기본 textarea와 편집기 비교

확인일 **2026-10-05 UTC**. 이번 시작 조건은 로그인한 사용자가 현재 작업공간에서 제목·평문 본문을 쓰고, 초안을 다시 열거나 기록으로 저장하는 것이다. 저장한 글은 기존 읽기·검색·원문 버전·발췌·백업 흐름에 연결하며, 글쓰기만으로 공개 사본을 게시하거나 SNS에 전송하지 않는다. 서식 편집·공동 편집·Markdown 미리보기는 이번 요구가 아니다. 아래는 구현 선택과 검증할 계약이며 직접 글쓰기 구현 완료 보고가 아니다.

**결정: 기존 공통 필드와 native `<textarea>`를 재사용하고 편집기 패키지는 추가하지 않는다.** `assets/life/ui.js`의 `field()`와 본문 입력·원문 선택에 이미 textarea가 있다. 편집 화면을 새로 구성하더라도 브라우저 기본 편집·선택 기능 위에 해도의 초안·불변 저장본 연결만 구현한다. 이 선택이 한글 IME·초안 복구·계정 분리까지 자동으로 해결한다는 뜻은 아니다.

### 공식 배포·라이선스·유지관리

공식 npm의 `latest`와 배포 시각, 실제 tarball의 LICENSE·README·가능한 CHANGELOG를 읽었다. 세 tarball 모두 registry의 SHA-512 integrity와 대조했으며 설치·실행·전역 설정·런타임 의존성 추가는 하지 않았다. CodeMirror 6과 ProseMirror는 모듈마다 버전이 다르므로 아래 숫자는 비교한 **DOM 편집 모듈**의 버전이다.

| 대안 | 확인한 공식 배포와 유지관리 | 해도와의 적합성·선택 |
| --- | --- | --- |
| **브라우저 `<textarea>` + 기존 필드** | [MDN 공식 원본](https://github.com/mdn/content/blob/main/files/en-us/web/html/reference/elements/textarea/index.md), [WHATWG HTML 원본](https://github.com/whatwg/html/blob/main/source)의 textarea API 값·선택 규칙 확인. 별도 패키지 라이선스나 배포 버전을 추가하지 않으며 사용자의 브라우저 업데이트와 실제 기기 검증을 따른다. | **재사용.** 평문 작성·기본 선택·붙여넣기·키보드 입력에 맞고 기존 UI 토큰·레이블·계정별 저장을 유지한다. 입력 중 전체 DOM 교체와 `.value` 재설정을 피한다. 초안 저장·충돌·이탈·재개는 앱에서 별도로 구현·검증한다. |
| **CodeMirror 6 — `@codemirror/view` 6.43.13 · MIT** | [npm](https://registry.npmjs.org/@codemirror%2Fview) 게시 **2026-09-22 07:16:47 UTC**, [배포 tarball](https://registry.npmjs.org/@codemirror/view/-/view-6.43.13.tgz)의 `LICENSE`·`CHANGELOG.md` 확인. 6.43.12는 조합 중 DOM·Firefox composition·VoiceOver 보완, 6.43.11은 iOS Enter/Backspace 처리를 기록한다. [기존 GitHub README](https://github.com/codemirror/view/blob/fbff59ba004d80d8c914f64c42586387b08706ac/README.md)는 `code.haverbeke.berlin/codemirror/view`로 이전했음을 명시한다. | **현재 제외, 고급 평문/Markdown 편집의 후속 후보.** 일반 JS에서 사용할 수 있고 텍스트 편집에 더 가까운 선택이다. 다만 DOM view 외에도 state·스타일·키 처리 모듈을 추가하고 번들 또는 동봉 배포를 관리해야 한다. 지금 필요하지 않은 코드 편집·확장 구조의 비용을 먼저 부담할 이유가 없다. |
| **Tiptap Core 3.31.4 · MIT** | [npm](https://registry.npmjs.org/@tiptap%2Fcore) 게시 **2026-09-30 13:16:54 UTC**, [GitHub 릴리스](https://github.com/ueberdosis/tiptap/releases/tag/v3.31.4) **12:56:57 UTC**. [tarball](https://registry.npmjs.org/@tiptap/core/-/core-3.31.4.tgz)의 `LICENSE.md` 확인. [최근 commit](https://github.com/ueberdosis/tiptap/commit/13675ea215a33dfc39819fd42a5f87e3118b13f2)은 **2026-10-02**이며 저장소는 archived/disabled 모두 false다. | **현재 제외.** [공식 README](https://github.com/ueberdosis/tiptap/blob/v3.31.4/README.md)대로 일반 JS도 지원하므로 React가 필수여서 제외하는 것은 아니다. ProseMirror 기반 문서 스키마·확장·HTML/Markdown 변환과 `@tiptap/pm` peer를 관리할 필요가 생긴다. 서식 없는 글을 기존 불변 평문에 연결하는 첫 단위에는 추가 이득이 작다. |
| **ProseMirror View 1.42.6 · MIT** | [npm](https://registry.npmjs.org/prosemirror-view) 게시 **2026-09-25 17:10:10 UTC**, [tarball](https://registry.npmjs.org/prosemirror-view/-/prosemirror-view-1.42.6.tgz)의 `LICENSE`·`CHANGELOG.md` 확인. 1.42.6은 Safari/Firefox 커서 위치, 1.42.4는 선택 구간에서 시작한 composition 수정을 기록한다. [기존 GitHub README](https://github.com/ProseMirror/prosemirror-view/blob/ca4c78e9b56f1b164c0b3758b59d8748f11b7534/README.md)는 `code.haverbeke.berlin/prosemirror/prosemirror-view/`로 이전했음을 명시한다. | **현재 제외.** 일반 JS로 직접 통합할 수 있는 문서 스키마·트랜잭션·contentEditable 기반 편집 도구다. `prosemirror-model/state/transform`과 스키마·키맵·직렬화 설계를 앱에서 관리해야 한다. 구조화된 서식 문서의 위치를 기존 평문 UTF-16 구간으로 바꾸는 계약도 별도로 필요하다. |

CodeMirror/ProseMirror의 기존 GitHub 저장소는 `archived=true`였고 `releases/latest`는 각각 404였다. 이를 유지관리 중단이나 최신 배포 없음으로 해석하지 않았다. **이전 안내와 2026년 9월 npm 배포·배포 CHANGELOG**를 근거로 했으며, 옮긴 서버의 최신 commit·전체 이슈 상태까지 조회한 것은 아니다. Tiptap과 ProseMirror는 독립적인 세 가지 문서 엔진 중 둘이 아니라 상위 편집 도구와 그 기반 도구의 비교다. 최근 배포가 있다고 해도의 한글 입력·저장 계약까지 검증된 것은 아니다.

### 보안 권고를 읽은 범위

- **CodeMirror:** [기존 view 저장소 공개 권고](https://api.github.com/repos/codemirror/view/security-advisories)와 GitHub 공식 전체 권고의 [`@codemirror/view`](https://api.github.com/advisories?ecosystem=npm&affects=%40codemirror%2Fview&per_page=100)·[`@codemirror/state`](https://api.github.com/advisories?ecosystem=npm&affects=%40codemirror%2Fstate&per_page=100) 조회는 빈 목록이었다. 패키지명으로 확인한 공개 권고 범위이며, 이전한 서버의 모든 보안 정보·전이 의존성·미공개 문제의 감사는 아니다.
- **ProseMirror View:** [GHSA-c8x8-7fp4-3x9w](https://github.com/ProseMirror/prosemirror-view/security/advisories/GHSA-c8x8-7fp4-3x9w)는 **2026-08-25** 공개된 붙여넣기 HTML의 XSS다. 영향 `<1.42.3`, 수정 **1.42.3**으로 명시되며 실제 1.42.3 CHANGELOG에도 clipboard slice context의 속성 검증 추가가 기록돼 있다. 조사한 최신 버전은 1.42.6이다. 이는 편집기 전체를 위험하다고 분류하는 근거가 아니라 HTML 붙여넣기·스키마·속성 검증을 채택하면 함께 관리할 경계를 보여준다.
- **Tiptap Core:** 공식 [GHSA-cp6q-959q-f8rh](https://github.com/ueberdosis/tiptap/security/advisories/GHSA-cp6q-959q-f8rh)는 비신뢰 속성 병합과 DOM 속성 처리, [GHSA-j95f-988m-3j2f](https://github.com/ueberdosis/tiptap/security/advisories/GHSA-j95f-988m-3j2f)는 Markdown 속성 parser의 ReDoS를 다룬다. API의 `patched_versions`는 각각 **3.30.4**, **3.30.5**다. 다만 같은 권고의 영향 범위에는 상한이 없고 설명 일부는 발견 당시의 미수정 상태를 담고 있어, 이 조회만으로 현행 모든 경로의 안전을 보증하지 않는다. 별도 [CollaborationCaret 권고](https://github.com/ueberdosis/tiptap/security/advisories/GHSA-pmh9-4rj3-c67g)는 `@tiptap/extension-collaboration-caret <=3.31.2`, 수정 `>=3.31.3`이며 Core 단독과 구분했다. 이번에는 해당 편집기·Markdown 해석·공동 편집 확장을 도입하지 않는다.

해도의 새 평문 입력은 `.value`로 읽고 원문 표시는 기존 `Text`/`textContent` 경로를 따른다. 입력을 `innerHTML`·Markdown HTML로 해석하거나 외부 embed를 실행하지 않는다. 그렇더라도 계정 경계·저장 유효성·본문 크기·복원 검사는 별도로 필요하다. 이번 조사는 패키지를 설치한 전체 의존성 감사나 실제 취약점 재현 검사가 아니다.

### textarea를 선택해도 직접 지켜야 하는 계약

1. **초안과 불변 원문 버전을 구분한다.** 미완성 입력을 초안에 보관하고, 명시적 기록 저장은 그때 확정한 문자열의 새 버전을 만든다. 수정으로 예전 버전·이미 저장한 발췌 위치·페이지 사본을 덮어쓰지 않는다. 기본 편집기의 undo가 앱 저장 이력·백업·충돌 복구를 대신하지 않는다.
2. **줄바꿈과 UTF-16 기준을 섞지 않는다.** WHATWG 원문의 textarea API 값은 줄바꿈을 LF로 정규화하며 선택 위치는 해당 값의 code unit을 기준으로 한다. 새 직접 작성본은 저장 때 확정한 `textarea.value`를 기준으로 하고, 저장 뒤 공백 trim·Unicode 정규화·HTML/Markdown 왕복 변환을 추가하지 않는다. `trim()`은 빈 입력 여부 판단에만 사용할 수 있다. 기존 가져온 CRLF 원문을 textarea에 넣었다는 이유로 다시 직렬화하거나, 정규화한 초안의 선택 위치를 옛 원문의 위치로 재사용하지 않는다.
3. **한글 조합 중 화면과 값을 재설정하지 않는다.** [InputEvent.isComposing](https://github.com/mdn/content/blob/main/files/en-us/web/api/inputevent/iscomposing/index.md)·[KeyboardEvent.isComposing](https://github.com/mdn/content/blob/main/files/en-us/web/api/keyboardevent/iscomposing/index.md)와 composition 시작/종료를 고려한다. Enter는 본문 줄바꿈이며 조합 확정과 저장 단축키를 혼동하지 않는다. 조합 중 저장 버튼·이동·자동 초안 저장이 겹칠 때 마지막 글자가 사라지지 않는지 검증한다. 값 변화마다 textarea를 새로 만들거나 앱이 선택 구간을 되돌리는 방식을 피한다.
4. **초안은 계정·작업공간에 묶는다.** 저장 실패면 현재 입력을 유지하고 성공한 것처럼 닫지 않는다. 늦은 저장/읽기 응답이 새 계정·새 작업공간·다른 초안을 덮지 않게 한다. 새 글과 기존 글 수정의 충돌·중복 클릭·용량 부족·재열기·사본 복원 결과를 구별한다. 로컬 저장 완료와 원격 동기화 완료도 구분한다.
5. **브라우저 기본 편집을 실제 입력으로 확인한다.** 한글 조합·선택 후 교체·붙여넣기·되돌리기·emoji/결합 문자·빈 줄·긴 본문, 조합 중 저장/이탈을 대표 사례로 삼는다. Mac/iPad/iPhone의 IME·소프트 키보드·선택 손잡이·앱 복귀는 자동 Chromium 폭 검사나 synthetic composition 이벤트만으로 통과라고 보고하지 않는다. 조사 담당은 편집기 실행·브라우저·실기 검사를 수행하지 않았으며 구현 담당이 이 계약을 검증한다.

실제 사용에서 긴 문서의 편집 지연, Markdown 구문 이동·접기, 필요한 서식·블록 편집처럼 **native 입력으로 해결하지 못한 요구가 관찰될 때** 후보를 다시 비교한다. CodeMirror는 고급 평문 편집, Tiptap/ProseMirror는 구조화된 서식 문서 요구에서 검토한다. 그때도 기존 저장본과 발췌 위치를 보존하는 변환·백업·업데이트 비용을 작은 한글 샘플 실험으로 먼저 확인한다. 이번 선택은 새 기반을 먼저 만들기보다 이미 쓰는 브라우저 입력과 앱 저장 경계를 재사용하는 것이다.

## 기록 재발견 — 근거가 보이는 로컬 연결과 검색 도구 비교

확인일 **2026-10-05 UTC**. 사용 장면은 현재 작업공간에서 기준 원문 버전 하나를 골라 **다시 읽을 다른 기록을 최대 3개** 보고, 표시된 이유를 확인한 뒤 해당 원문을 여는 것이다. 외부 콘텐츠 검색·의미 임베딩·AI 분석·개인 본문 전송은 포함하지 않는다. 기존 정확 검색을 대체하는 것도 아니다. 앞의 R2 비교는 검색어와 원문 구절의 복귀 문제였고, 이번에는 검색어 없이 기준 기록과의 연결 이유를 정하는 문제다.

**결정: 새 검색 패키지 없이 기존 자료·토픽·묶음 참조를 재사용하고, 근거에 따라 후보를 정렬하는 작은 순수 JS 모듈을 둔다.** 명시적 연결·같은 토픽을 먼저 보고 공통어는 제한된 보조 근거로 사용한다. 일반 검색엔진의 relevance 점수를 사용자의 관심·신념·지식 성장으로 표현하지 않는다. 아래는 도입 판단과 구현 계약이며 재발견 기능의 검증 완료 보고가 아니다.

### 최신 공식 배포와 선택 근거

세 후보의 공식 npm `latest`, GitHub 릴리스/최근 commit/공개 권고를 재조회했다. 실제 npm tarball의 LICENSE·README를 읽고 registry의 SHA-512 integrity와 대조했다. 설치·패키지 실행·CDN 연결·전역 설정 변경은 하지 않았다.

| 후보 | 확인한 배포·라이선스·유지관리 | 이번 요구와 비교 |
| --- | --- | --- |
| **Fuse.js 7.5.0 · Apache-2.0** | [npm](https://registry.npmjs.org/fuse.js) 게시 **2026-07-13 17:23:36 UTC**, [GitHub 릴리스](https://github.com/krisk/Fuse/releases/tag/v7.5.0) **17:19:30 UTC**. [tarball](https://registry.npmjs.org/fuse.js/-/fuse.js-7.5.0.tgz)의 `package/LICENSE` 확인. [최근 commit](https://github.com/krisk/Fuse/commit/edf2fb608eca0461508d1d71317e6e58309ffada)은 **2026-08-09**. | [공식 README](https://github.com/krisk/Fuse/blob/v7.5.0/README.md)의 작은·중간 자료군 fuzzy/token 검색은 오타·여러 검색어 입력의 후속 후보다. **현재 도입하지 않음.** 기준 기록을 검색어로 바꾸는 규칙과 토픽/명시적 연결 우선순위는 별도로 필요하다. 특히 7.5.0 릴리스는 필드 길이 정규화·가중치 등 수정으로 **점수와 결과 순위가 바뀜**을 명시한다. 엔진 점수를 연결 사실의 근거로 쓰지 않는다. |
| **MiniSearch 7.2.0 · MIT** | [npm](https://registry.npmjs.org/minisearch) 게시 **2025-09-16 12:42:12 UTC**, [고정 태그](https://github.com/lucaong/minisearch/tree/v7.2.0)와 [tarball](https://registry.npmjs.org/minisearch/-/minisearch-7.2.0.tgz)의 `package/LICENSE.txt` 확인. [최근 commit](https://github.com/lucaong/minisearch/commit/3d239d1c3ae7aef1bf5d8945dd7b5f0709f646f5)은 **2025-09-16**. `releases/latest`는 이번에도 404였다. | [공식 README](https://github.com/lucaong/minisearch/blob/v7.2.0/README.md)는 메모리 full-text index, 필드 가중치, prefix/fuzzy, 사용자 tokenizer를 제공한다. 기본 토큰은 Unicode 공백·구두점에서 나눈다. **현재 도입하지 않음.** 반복 검색량이 많아 인덱스가 필요할 때 적합하지만, 지금은 최신 후보·정확한 버전의 연결 근거·제외 상태를 직접 확인해야 한다. 인덱스 갱신·폐기 경계를 추가해도 이 계약은 남는다. |
| **FlexSearch 0.8.212 · Apache-2.0** | [npm](https://registry.npmjs.org/flexsearch) 게시 **2025-09-06 23:41:14 UTC**, [tarball](https://registry.npmjs.org/flexsearch/-/flexsearch-0.8.212.tgz)의 `package/LICENSE`·README 확인. [최근 commit](https://github.com/nextapps-de/flexsearch/commit/f7ed963096a0792da7b2fd63bb7114b3fbac55ed)은 **2026-05-29**. GitHub의 [최신 release 0.8.2](https://github.com/nextapps-de/flexsearch/releases/tag/0.8.2)는 **2025-05-21**로, npm 최신 번호·게시일과 구분했다. | [배포 원본 README](https://github.com/nextapps-de/flexsearch/blob/20b36c243c4f65a6dc6f97f64d4dcfc12934aa92/README.md)의 CJK charset·문서/태그 검색·worker·영속 인덱스는 자료량이 커졌을 때 비교할 후보다. **현재 도입하지 않음.** 대규모 인덱스·비동기 작업·캐시 수명 관리를 먼저 추가할 필요가 없고, 정확한 버전 참조와 연결 이유는 별도 구현해야 한다. CJK 지원이나 README의 성능 수치를 해도의 한글 의미 이해·실측 성능으로 간주하지 않는다. |

세 패키지의 해당 npm 버전에는 runtime dependencies 선언이 없거나 빈 객체였고, 세 GitHub 저장소는 `archived=false`, `disabled=false`였다. 확인일의 [Fuse](https://api.github.com/repos/krisk/Fuse/security-advisories?per_page=100)·[MiniSearch](https://api.github.com/repos/lucaong/minisearch/security-advisories?per_page=100)·[FlexSearch](https://api.github.com/repos/nextapps-de/flexsearch/security-advisories?per_page=100) 공개 권고 API는 모두 빈 목록이었다. 이것은 해당 저장소의 공개 권고 확인이며 전체 보안 감사·장기 지원·미공개 취약점 없음의 보증이 아니다. 이 절에서 새 라이브러리 벤치마크나 이전 R2 API 비교를 다시 실행하지 않았다.

### 자체 정렬의 범위와 정확한 근거

자체 구현은 검색엔진·한국어 형태소 분석기를 새로 만드는 범위가 아니다. 기존 자료의 고정 참조를 확인하고 제한된 후보에 **실제로 확인한 연결 이유**를 붙이는 앱 고유 규칙이다. 새 엔진 도입 비용을 줄이는 대신 아래 정책과 회귀 사례를 직접 유지해야 한다.

- **기준 버전과 후보 버전을 구별한다.** 기준은 사용자가 고른 정확한 버전이며 이전 버전도 가능하다. 후보는 각 source의 배열상 마지막, 즉 기존 앱이 사용하는 최신 버전만 허용한다. 기준과 같은 source의 다른 버전은 모두 제외하고 결과도 source별 한 개, 최대 3개다. 옛 후보 버전에만 있는 연결·토픽·문장을 최신 후보에 승계하지 않는다. 근거가 부족하면 결과 수를 억지로 채우지 않는다.
- **연결은 실제 참조에서 확인한다.** 저장한 문장·토픽의 `sourceRefs`, 묶음의 `versionIds` 등을 사용할 때 기준/후보의 정확한 버전 ID를 확인한다. 같은 제목이나 같은 source라는 이유만으로 연결을 만들지 않는다. 설명은 해당 연결·토픽·공통어를 표시하며 실제 본문을 확보하지 못한 링크를 읽은 글처럼 표현하지 않는다. 저장 사실을 동의나 사용자의 신념으로 해석하지 않는다.
- **공통어 비교의 한계를 표시한다.** 제목·본문 등 승인된 범위에서 제한된 어휘 일치를 비교하며, 공통어만으로 추천하려면 서로 다른 일치어 최소 2개를 요구한다. 본문 비교는 버전마다 앞 **16,000 UTF-16 code unit**으로 제한하는 계약이다. 한글 조사·활용형·띄어쓰기·동의어·의미까지 이해했다고 주장하지 않는다. 잘린 범위 밖에 근거가 없다고 단정하지 않으며 이 범위를 사용자 설명과 코드의 LIMITS에 함께 둔다.
- **비교용 정규화와 원문을 분리한다.** 정규화한 토큰은 공통어 비교 키로만 쓴다. 원문 표시용 근거는 실제 문자열에서 얻고, 정규화 문자열의 위치를 원문 UTF-16 위치로 재사용하지 않는다. 이번 API는 근거 snippet을 제공하며 새로운 발췌 offset 계약을 만들지 않는다. 원문 열기는 선택한 후보 버전 ID를 유지한다. 기존 source 제목은 현재 메타데이터이므로 과거 기준 버전의 제목 이력이 보존된 것처럼 표현하지 않는다.
- **결과 계산은 개인 자료를 바꾸지 않는다.** 현재 계정·작업공간의 자료만 읽고 원문·토픽·묶음·공개 사본을 자동 수정하지 않는다. 제외 기능은 추천 표시의 선택으로 다루며 원문 삭제·공개 철회와 구분한다. 계정/작업공간 전환 뒤 늦은 계산·저장 응답이 다른 공간의 목록에 적용되지 않게 한다. 외부 서버·임베딩 API·원격 로그에 개인 본문을 보내지 않는다.

검증은 연결된 정확한 버전과 같은 토픽, 옛 버전에만 있는 근거, 같은 source의 중복 버전, 본문 없는 링크, 공통어 한 개/두 개 경계, 긴 본문의 비교 범위, 동점 순서·제외/다시 표시·원문 복귀를 중심으로 한다. 자료량·길이 증가로 실제 지연이 확인되거나 오타 허용·검색어 기반 순위가 필요해질 때 MiniSearch/Fuse/FlexSearch를 해당 한글 샘플과 비교한다. 먼저 계정/작업공간별 인덱스 수명·원문 버전 참조·캐시 폐기·백업 복원 후 재생성을 정하고, worker나 영속 인덱스는 측정된 문제를 해결하는 범위에서만 도입한다.

## 핵심 사용 흐름 CI — 브라우저 도구와 배포 전 검사

확인일 **2026-10-05 UTC**. 기존 CI는 정적 검사와 Node 회귀만 실행했다. 실제 공용 진입·계정 경계·기록 읽기·내 페이지와 관련 기록의 화면 동작을 배포 전에 검사하기 위해 기존 Node 기반 브라우저 스크립트를 재사용한다. **앱의 production dependency는 추가하지 않고**, `tests/browser-ci/package.json`과 lockfile에 Playwright만 테스트용으로 고정한다. 새 테스트 프레임워크나 제품 내 SDK를 도입하는 변경은 아니다.

### 공식 배포·라이선스·보안 확인

| 도구 | 확인한 최신 공식 배포와 라이선스 | 채택 범위 |
| --- | --- | --- |
| **Playwright 1.63.0 · Apache-2.0** | [공식 npm](https://registry.npmjs.org/playwright) 게시 **2026-09-04 22:45:21 UTC**, [GitHub 릴리스](https://github.com/microsoft/playwright/releases/tag/v1.63.0) **22:40:31 UTC**. [배포 tarball](https://registry.npmjs.org/playwright/-/playwright-1.63.0.tgz)의 LICENSE·NOTICE와 registry SHA-512 integrity를 확인했다. [최근 commit](https://github.com/microsoft/playwright/commit/2a8ba77a33a5a39a52372c42f12d254506296c76)은 **2026-10-05**. 패키지의 Node 요구는 `>=20`이다. | `playwright`·`playwright-core`를 **1.63.0**으로 lock한다. 기존 `chromium.launch`·context·locator 기반 검사와 fake Auth/IndexedDB helper를 재사용한다. `@playwright/test`를 추가해 기존 runner를 다시 만들 필요는 없다. 테스트 작업의 Node는 기존 CI와 같은 **22**로 유지한다. |
| **actions/checkout v7.0.1 · MIT** | [릴리스](https://github.com/actions/checkout/releases/tag/v7.0.1) **2026-07-20**, [LICENSE](https://github.com/actions/checkout/blob/v7.0.1/LICENSE), [action.yml](https://github.com/actions/checkout/blob/v7.0.1/action.yml). | 검증한 태그의 commit `3d3c42e5aac5ba805825da76410c181273ba90b1`로 고정하고 checkout 자격 증명을 작업 디렉터리에 지속하지 않는다. |
| **actions/setup-node v7.0.0 · MIT** | [릴리스](https://github.com/actions/setup-node/releases/tag/v7.0.0) **2026-07-14**, [LICENSE](https://github.com/actions/setup-node/blob/v7.0.0/LICENSE), [README](https://github.com/actions/setup-node/blob/v7.0.0/README.md). | commit `820762786026740c76f36085b0efc47a31fe5020`로 고정한다. 브라우저 작업만 전용 lockfile 기준 npm cache를 사용하고 check/build의 불필요한 자동 cache는 끈다. |
| **actions/upload-artifact v7.0.1 · MIT** | [릴리스](https://github.com/actions/upload-artifact/releases/tag/v7.0.1) **2026-04-10**, [LICENSE](https://github.com/actions/upload-artifact/blob/v7.0.1/LICENSE), [action.yml](https://github.com/actions/upload-artifact/blob/v7.0.1/action.yml). | commit `043fb46d1a93c77aae656e7c1c64a875d1fc6a0a`로 고정한다. 성공·실패 보고서와 익명 샘플 스크린샷만 지정 경로에서 **7일** 보관한다. 저장소 전체·환경 파일을 artifact로 올리지 않는다. |

세 Action의 실행 runtime은 Node **24**이며, 이것은 앱 검사에 선택한 Node **22**와 별개다. 공식 README의 runner 최소 버전 **2.327.1** 요구에 맞춰 GitHub 호스팅 Ubuntu runner에서 사용한다. 새 browser 작업은 `ubuntu-24.04`로 두고, 기존 Pages 전용 configure/upload/deploy Action은 이 변경에서 교체하지 않는다.

Playwright의 저장소 공개 권고가 비어 있다는 사실만으로 끝내지 않고 [GitHub 전역 npm 권고](https://api.github.com/advisories?ecosystem=npm&affects=playwright&per_page=100)를 확인했다. [GHSA-7mvr-c777-76hp](https://github.com/advisories/GHSA-7mvr-c777-76hp)는 브라우저 다운로드의 TLS 인증서 검증 문제이며, 영향 범위 **`<1.55.1`**, 첫 수정 **`1.55.1`**이다. 선택한 1.63.0은 해당 영향 범위 밖이다. `playwright-core`·`@playwright/test` 전역 npm 조회와 세 Action 저장소의 공개 권고 API는 확인 당시 빈 목록이었다. `npm audit --prefix tests/browser-ci --audit-level=high`도 **0건**을 반환했다. 이는 해당 시점에 공개된 권고 확인이며 미공개 문제 없음이나 전체 보안 감사 결과를 뜻하지 않는다. TLS·다운로드 무결성 검증을 끄거나 임의 미러로 바꾸지 않는다.

### 실행과 실패 자료의 계약

- **브라우저도 패키지와 함께 선택한다.** [1.63.0 공식 browsers.json](https://github.com/microsoft/playwright/blob/v1.63.0/packages/playwright-core/browsers.json)의 Chromium은 **153.0.8010.12, revision 1243**이다. `npm ci --prefix tests/browser-ci --ignore-scripts` 뒤 해당 패키지 CLI의 `install --with-deps chromium`을 사용한다. `chromium.executablePath()`가 반환한 실제 파일을 확인해 `CHROMIUM_PATH`로 전달하며 runner의 임의 시스템 Chromium에 의존하지 않는다. 한글 렌더링용 `fonts-noto-cjk`도 설치한다.
- **캐시는 설치를 대신하지 않는다.** [공식 CI 지침](https://github.com/microsoft/playwright/blob/v1.63.0/docs/src/ci.md#caching-browsers)에 따라 브라우저 바이너리 cache를 만들지 않는다. npm cache는 lockfile의 integrity 검증과 `npm ci`를 거쳐 사용한다. 브라우저·OS 의존성 설치 실패를 통과로 바꾸지 않는다.
- **실제 앱과 익명 자료로 검사한다.** OAuth 쿼리를 로그에 쓰지 않는 `scripts/dev-server.py --port 4184`를 시작하고, 제한 시간 내 HTTP 200과 앱 셸 내용을 확인한 뒤 실행한다. 고정 시간 sleep만으로 준비 완료를 판단하지 않는다. `tests/unified-home-browser.cjs`와 `tests/core-experience-browser.cjs`는 합성 계정·자료와 가짜 Auth HTTP를 사용하며 운영 Supabase 자격 증명을 받지 않는다. 공개 빌드는 `check`와 `browser` **둘 다 성공해야** 시작한다.
- **한 검사의 실패가 다음 진단을 막지 않는다.** 서버가 준비됐다면 두 스크립트를 각각 실행하고 실패 exit code를 유지한다. 서버는 종료 단계에서 정리하며, 항상 보고서 수집을 시도한다. `.local/core-experience/`, `.local/unified-home/`, `.local/quality-audit/after/`와 요청 내용을 기록하지 않는 서버 로그만 업로드한다. `.local`을 포함하기 위해 `include-hidden-files`를 켜되 전체 `.local`을 수집하지 않는다.
- **검증 환경을 구분한다.** 이번 클라우드의 기존 브라우저 도구는 Playwright **1.57.0**이었으며 새 전용 lock과 섞어 보고하지 않는다. 새 1.63.0의 `npm ci`와 audit, 워크플로 YAML·Bash 구문·build 의존 관계 검사는 통과했다. 고정 Chromium의 로컬 다운로드는 `cdn.playwright.dev`에 대한 환경 네트워크 **403 Domain forbidden**으로 중단됐다. 따라서 기존 시스템 Chromium을 사용한 로컬 실행과 새 고정 Chromium을 내려받는 GitHub Actions 실행 결과를 구분해 후속 검증한다. 실제 GitHub CI·Apple 기기·한글 실물 IME 검증은 이 문서의 설치/구문 확인으로 대체하지 않는다.

## 기기 간 구성 이어쓰기 — CRDT·복제 엔진과 기존 CAS 비교

확인일 **2026-10-06 KST**. 사용 장면은 같은 계정의 A 기기에서 저장한 묶음·내 페이지 코멘트/순서/표시를 B 기기에서 이어 쓰고, 양쪽이 오프라인에서 편집했을 때 어느 쪽도 조용히 잃지 않는 것이다. 글쓰기·가져오기 초안, 공동 편집, 원문 수정, 공개 페이지 자동 갱신은 이번 범위가 아니다. [구현 전 계약](device-continuity.md)의 별도 구성 revision·명시 동의·정확 버전 참조를 기준으로 비교했다.

**결정: 기존 Supabase RPC와 IndexedDB의 CAS·operation ID 영수증 계약을 구성에 별도로 적용한다. 새 동기화 라이브러리는 도입하지 않는다.** 이는 CAS가 자동 병합보다 우월하다는 주장이 아니다. 현재 사용 장면에서는 완결된 구성 한 건의 충돌을 감지하고 양쪽 사본을 복구할 수 있으면 된다. 새 엔진의 데이터 모델·저장 이력·전송 경로로 이전하는 비용을 추가해도 계정·동의·참조·공개 경계는 앱에서 별도로 책임져야 한다. 이 절은 선택 근거이며 운영 SQL 설치나 실제 기기 검증 완료의 증거가 아니다.

### 최신 공식 배포와 적합성

npm의 `latest`, GitHub의 최신 안정 릴리스, 해당 태그의 실제 라이선스 원문을 대조했다. prerelease 태그는 안정판으로 선택하지 않았다. 비교를 위해 패키지를 설치·실행하거나 앱 의존성을 바꾸지는 않았다.

| 후보 | 확인한 안정판·라이선스·관리 상태 | 해도에 적용할 때의 이익과 비용 |
| --- | --- | --- |
| **Yjs 13.6.33 · MIT** | [npm](https://registry.npmjs.org/yjs), [공식 릴리스](https://github.com/yjs/yjs/releases/tag/v13.6.33), [태그 LICENSE](https://github.com/yjs/yjs/blob/v13.6.33/LICENSE). npm 게시 **2026-09-24 KST**. 최신 릴리스는 deep event observer의 `currentTarget` 수정이다. 저장소는 비보관 상태이며 10월에도 push가 있다. | [공식 README의 provider 계약](https://github.com/yjs/yjs/blob/v13.6.33/README.md#providers)은 네트워크와 영속 저장을 분리하며, 브라우저에서는 `y-indexeddb`와 네트워크 provider를 조합한다. 문자 단위 공동 편집에는 유력하지만 현재 JSON 구성을 Y.Map/Y.Array/Y.Text로 모델링하고, 인증된 update 전송·압축/보관·기존 JSON 백업 변환을 추가해야 한다. **설계 참고만**: 오프라인 영속성과 전송 수명을 분리한다. |
| **Automerge JS 3.5.0 · MIT** | [npm](https://registry.npmjs.org/@automerge%2Fautomerge), [공식 릴리스](https://github.com/automerge/automerge/releases/tag/js/automerge-3.5.0), [태그 LICENSE](https://github.com/automerge/automerge/blob/js/automerge-3.5.0/LICENSE). npm 게시 **2026-09-16 KST**. 3.5.0은 변경 author metadata 추가와 큰 목록·rich text patch 복구, `__proto__` 할당 거부 등을 포함한다. 저장소는 비보관 상태이며 10월에도 push가 있다. | 오프라인 변경의 병합과 이력이 장점이다. [충돌 값 구현](https://github.com/automerge/automerge/blob/js/automerge-3.5.0/javascript/src/conflicts.ts)은 같은 속성의 여러 값을 조회할 수 있게 하므로, 충돌 없는 수렴이 사용자의 의도까지 자동 결정한다는 뜻은 아니다. Rust/WASM 기반 JS 배포의 로딩·PWA 캐시·구성 모델 이전·저장 이력/백업 정책을 새로 검증해야 한다. **설계 참고만**: 충돌하는 값을 숨겨 버리지 말고 복구 가능하게 노출한다. |
| **RxDB 17.6.0 · Apache-2.0 core** | [npm](https://registry.npmjs.org/rxdb), [공식 릴리스](https://github.com/pubkey/rxdb/releases/tag/17.6.0), [태그 LICENSE](https://github.com/pubkey/rxdb/blob/17.6.0/LICENSE.txt). npm 게시 **2026-10-06 KST**. 이 릴리스는 replication 재시작·취소 후 쓰기·다중 탭 migration 정지 등 복구 수정도 포함한다. 저장소는 비보관 상태다. | [공식 Supabase 플러그인](https://github.com/pubkey/rxdb/blob/17.6.0/docs-src/docs/replication-supabase.md)은 optimistic push, checkpoint pull, Realtime을 제공해 세 후보 중 현재 인프라와 가장 가깝다. 그러나 현재의 RPC 전용 권한·JSON 스냅샷/영수증을 그대로 꽂는 어댑터는 아니다. 테이블 모델·삭제 표식·checkpoint/권한·로컬 컬렉션 이전이 필요하다. [기본 충돌 처리](https://github.com/pubkey/rxdb/blob/17.6.0/src/replication-protocol/default-conflict-handler.ts)는 master를 남기고 fork를 버리므로 해도의 양쪽 보존과 다르다. **설계 참고만**: 원자적 revision 검사와 실패 후 재개. [무료 Dexie 저장소와 Premium IndexedDB](https://github.com/pubkey/rxdb/blob/17.6.0/docs-src/docs/rx-storage-dexie.md)의 이용 범위도 구별한다. |

Yjs 저장소의 현재 HEAD에 대한 GitHub 라이선스 요약은 `NOASSERTION`이었다. 따라서 라이선스 판단에는 이를 추측해서 쓰지 않고 **13.6.33 태그의 MIT 원문**을 사용했다. 14 prerelease나 이후 배포본의 조건을 이번 확인으로 보증하지 않는다. RxDB core의 Apache-2.0 확인도 Premium 제품 전체의 이용 허락을 뜻하지 않는다.

보안은 세 저장소의 공개 권고 API([Yjs](https://api.github.com/repos/yjs/yjs/security-advisories?per_page=100)·[Automerge](https://api.github.com/repos/automerge/automerge/security-advisories?per_page=100)·[RxDB](https://api.github.com/repos/pubkey/rxdb/security-advisories?per_page=100))와 GitHub 전역 npm 권고([yjs](https://api.github.com/advisories?ecosystem=npm&affects=yjs&per_page=100)·[@automerge/automerge](https://api.github.com/advisories?ecosystem=npm&affects=%40automerge%2Fautomerge&per_page=100)·[rxdb](https://api.github.com/advisories?ecosystem=npm&affects=rxdb&per_page=100))를 조회했다. 모두 **HTTP 200, 빈 목록**이었다. Yjs의 runtime dependency `lib0`에 대한 [전역 npm 조회](https://api.github.com/advisories?ecosystem=npm&affects=lib0&per_page=100)도 빈 목록이었다. 전체 전이 의존성의 설치·audit를 실행한 것은 아니며 미공개 취약점 없음의 보증이 아니다.

### 선택을 성립시키는 세 가지 복구 계약

1. **충돌 감지 뒤 실제로 양쪽을 다시 열 수 있어야 한다.** 구성 한 건을 CAS로 저장하면 서로 다른 항목의 변경도 충돌할 수 있다. 기본 해결은 선택한 쪽을 남기되 선택하지 않은 쪽을 영속 사본으로 보존하는 것이다. 코멘트·순서·표시·제외 쌍까지 함께 보관하고, 비교 뒤 revision이 바뀌면 다시 선택하게 한다. 입력 중인 DOM 값과 한글 조합을 원격 응답으로 덮지 않는다. 현재 원문 동기화의 `core.makeBackup`/`restoreBackup`만 재사용하면 구성은 사본에 들어가지 않는다. 자료·구성의 같은 시점 스냅샷과 `Workbench.restoreBackup`의 참조 재매핑을 이용하거나, 원래 공간·버전 참조를 유지하는 별도 구성 사본을 내보내고 복구하는 경로가 필요하다. 사본 저장 실패 시 최신 구성 적용도 함께 실패해야 한다.
2. **별도 revision은 원문과 구성 사이의 분산 트랜잭션이 아니다.** 구성의 source version이 B 기기에 아직 없거나 원문 업로드와 구성 업로드 사이 연결이 끊길 수 있다. 정확한 참조를 유지하고 미도착 상태를 표시하며, 원문을 받은 뒤 같은 버전으로 해소한다. 최신 버전으로 대체하거나 누락 항목을 제거하지 않는다. 원문 동기화가 충돌/중지/미완료이면 구성까지 모두 이어졌다고 표시하지 않는다. 서버가 요구하는 원문 revision/참조 검증과 클라이언트의 수신 순서를 정의하고, 오래된 응답·같은 revision의 다른 내용·계정 전환을 차단한다. 이런 경계는 CRDT로 바꾸어도 남는다.
3. **구성 연결 동의는 원문 연결·로그인에서 자동 승계하지 않는다.** 기존 연결은 원문·발췌 범위였다. 추가 연결 화면에서 묶음, 페이지 코멘트와 표시 선택, 회고, 관련 기록 제외가 개인 서버로 전송됨을 알려야 한다. 초안·가져오기 파일 바이트·읽기 행동·공개 사본은 자동 포함하지 않는다. 오프라인의 ‘연결’ 클릭을 구현한다면 그 동의 범위와 계정/공간 binding을 영속화하고 재연결 시 서버 충돌부터 확인한다. 이번 UI가 최초 연결을 온라인에서만 허용한다면 실패 후 대기 업로드가 생긴 것처럼 표현하지 않는다. 중지는 이후 전송을 멈추는 동작이며 이미 보낸 서버 사본 삭제/공개 철회와 구별한다.

검증 담당은 이번 구성 동기화의 구현·QA 담당자다. 최소 실험은 **두 독립 브라우저의 같은 기준 revision → 각각 오프라인 편집 → 연결 복귀 → 충돌 비교/양쪽 복구**, 성공 응답 유실 뒤 같은 operation ID 재시도, 로컬 사본 저장 실패, 원문 미도착, 중지·계정 전환 후 늦은 응답이다. 운영 설치 확인과 HTTP 검증, 브라우저 모의 기기 전환, 실제 Mac/iPad/iPhone 사용을 서로 대체하지 않는다.

### 다시 선택할 조건

같은 페이지를 자주 동시에 편집해 문서 단위 충돌이 실제 사용을 방해하면 먼저 항목 단위 revision이나 공통 조상 기반의 보수적 병합을 비교한다. 문자 단위 공동 편집·자동 이력 병합이 제품 요구가 되면 Yjs/Automerge를 익명 한글 편집·IME·삭제/재삽입·백업 변환 사례로 실험한다. 자료량이 커져 전체 스냅샷 전송·조회 지연이 측정되면 RxDB의 증분 복제를 실제 migration/권한 비용과 비교한다. 지금 유지하는 자체 CAS의 비용은 상태 기계·정합성·영수증·복구 UI의 회귀 검사이며, 비슷한 엔진을 무제한 복제하지 않고 공통 계약을 유지해야 한다.

## 선택한 글쓰기 초안 이어쓰기 — 같은 비교를 재사용하는 범위

결정일 **2026-10-06 KST**. 같은 날 위 절에서 확인한 **Yjs 13.6.33·Automerge JS 3.5.0·RxDB 17.6.0**의 공식 배포·라이선스·공개 보안 권고 결과를 재사용한다. 초안 기능을 이유로 이를 다시 조회하거나 새 패키지를 설치하지 않았으며, 추가 보안 검사를 수행한 것으로 보고하지 않는다. 이번 사용 장면은 A에서 쓰던 **선택한 초안 한 건**을 B에서 받고 이어 쓰는 것이다. 문자 단위 공동 편집·실시간 커서 공유·가져오기 파일 전송은 포함하지 않는다.

**결정: 기존 JSON 글쓰기 모델과 계정별 CAS·영수증 계약을 유지한다. 새 편집기·복제 라이브러리는 도입하지 않는다.** 기존 `Writing.validateDraft`의 `life-writing-draft-v1`에는 제목·본문·정확한 원문 기준과 `draft`/`applied` 상태가 이미 있다. 이를 CRDT 문서나 RxDB 컬렉션으로 옮기면 데이터 변환·PWA 배포·백업 호환성을 새로 검증해야 하지만, 명시 전송 동의와 기록 저장 이후의 종료 처리는 여전히 앱에서 해결해야 한다. 이번에는 초안 한 건의 충돌을 비교하고 선택하지 않은 입력을 다시 열 수 있으면 사용 장면을 충족한다.

재사용과 분리의 기준은 다음과 같다.

- **인증·모델을 재사용한다.** 공용 Auth가 검증한 SDK를 기존 제한 어댑터에서 빌리고, 글쓰기 전용 RPC 범위만 허용한다. 별도 로그인·세션 복사·SDK를 추가하지 않는다. `kind: writing`만 대상이며 가져오기 검토 초안은 전송하지 않는다. 본문 UTF-8 1 MiB 제한과 원문 수정 기준을 유지한다.
- **저장 계약을 재사용하고 전송 단위는 분리한다.** 계정·작업공간·초안 ID를 고정한 독립 revision, 변경할 수 없는 outbox, operation ID 영수증, 계정/연결 세대 검사, 원문 선행 동기화를 사용한다. 기존 원문이나 구성 연결에서 모든 초안의 전송 동의를 자동 승계하지 않는다. 재시도·중지 후 재개·늦은 응답 차단의 검증 기준도 구성 이어쓰기와 공유한다. 공통 수명·인증 처리는 재사용하되 초안의 종료 규칙을 구성의 일반 JSON 교체와 같게 취급하지 않는다.
- **충돌 사본은 기존 글쓰기에서 다시 연다.** 양쪽이 초안이면 선택하지 않은 쪽의 제목·본문·원문 기준을 새 미연결 초안으로 같은 로컬 트랜잭션에 보관한다. 기존 초안 목록·TXT 내보내기를 이용하며, 본문을 빠뜨리는 구성 백업에 초안을 억지로 넣지 않는다. 복구 사본 보관이 실패하면 선택 적용도 중단한다.
- **기록 저장은 종료 상태와 정확한 원문을 연결한다.** 기존 원문 저장·초안 `applied`·로컬 영수증의 원자성을 유지한다. 서버의 `applied` 쓰기와 기기의 종료 상태 적용에는 원문 revision 도착뿐 아니라 `appliedResult`의 정확한 source/version 쌍 확인을 요구한다. 같은 초안 ID를 다시 `draft`로 만들지 않으며, 종료된 초안과 충돌한 입력은 새 미연결 초안으로 보존한다. 원문이 나중에 없어지면 자동으로 다른 버전에 연결하지 않고 보존 오류로 남긴다.

이 계약은 **전역에서 한 번만 기록을 저장한다는 보장이 아니다.** A/B가 오프라인에서 각각 명시 저장하면 서로 다른 로컬 원문이 생길 수 있다. 기존 원문 CAS 충돌을 먼저 해결하고 양쪽 자료를 보존하며, 두 원문을 자동 합치거나 삭제하지 않는다. 종료 표시의 정확한 원문을 확인하지 못하면 동기화 완료로 표시하지 않는다. 전역 단일 저장이 제품 요구가 되면 서버의 저장 직렬화·원문과 초안의 원자적 확정 계약을 별도로 설계해야 한다. CRDT를 추가하는 것만으로 이 경계가 해결되지는 않는다.

원격 변경으로 편집 DOM을 다시 만들지 않는 것도 도입 판단의 조건이다. 한글 조합·커서·저장 중 추가 입력을 보존하고, 새 서버 내용은 알린 뒤 명시적으로 다시 열거나 비교한다. 최소 검증은 두 기기의 오프라인 편집/동시 기록 저장, 종료 표시와 원문 도착 순서, 입력 중 원격 갱신, 영수증 응답 유실, 사본 저장 공간 부족, 계정·작업공간 전환이다. 잦은 문서 단위 충돌이 실제 글쓰기를 방해하거나 문자 단위 공동 편집이 필요해질 때 위 CRDT 비교를 다시 연다. 이 절은 채택 계약의 근거이며 구현 검사·운영 SQL 설치·실제 Apple 기기 검증의 완료 보고가 아니다.

## 기억나는 한글 문구 찾기 — 검색 계약을 보존하는 작은 개선

확인일 **2026-10-08 KST**(공식 조회 2026-10-07 15:42 UTC 이후). 이번 목표는 **기억나는 글자를 입력해 보관한 원문의 실제 버전·구간을 다시 여는 것**이다. 검색어 없이 관련 기록을 고르는 재발견의 의미·유용성 평가와 구분한다. [재발견 품질 평가](../design-review/rediscovery-quality.md)의 상투어 오탐을 검색 라이브러리 교체로 해결했다고 주장하지 않는다.

**이번 선택: literal 검색을 기본으로 유지한다. 사용자가 선택한 경우에만 한글 음절 사이의 수평 공백을 유연하게 찾는 native 정규식 방식을 검증하고, 많은 결과의 UI는 40개씩 더보기로 나눈다. 새 runtime 검색 패키지는 도입하지 않는다.** 공백 유연 검색은 원문을 정규화한 별도 문자열에서 위치를 계산하지 않고 원문 자체에서 `match.index`와 실제 일치 문자열을 얻는 조건이다. 이는 구현·회귀 검증 전제의 선택이며 이 절만으로 기능 완료를 선언하지 않는다. 결과 40개씩 표시는 DOM 표시량에 대한 선택이고, 검색 계산 자체가 빨라졌다는 증거는 아니다.

### 공식 배포 재확인과 적합성

세 npm `latest`와 GitHub 최신 릴리스·기본 브랜치 commit·공개 보안 권고를 새로 조회했다. 실제 npm tarball의 SHA-512를 registry `dist.integrity`와 대조한 뒤 README·LICENSE를 읽었다. 패키지 설치·실행·앱 의존성 추가는 하지 않았다. 아래 링크의 이전 조사 버전과 같아도 이번 조회 결과와 과거 관찰을 구분한다.

| 후보 | 이번에 확인한 배포·라이선스·유지관리 | 원문 검색에 맞는 부분과 도입하지 않는 이유 |
| --- | --- | --- |
| **Fuse.js 7.5.0 · Apache-2.0** | [npm](https://registry.npmjs.org/fuse.js/7.5.0) 게시 2026-07-13 17:23 UTC, [GitHub v7.5.0](https://github.com/krisk/Fuse/releases/tag/v7.5.0) 같은 날. 기본 브랜치 [최근 commit](https://github.com/krisk/Fuse/commit/edf2fb608eca0461508d1d71317e6e58309ffada)은 2026-08-09. [배포 LICENSE·README](https://github.com/krisk/Fuse/tree/457fe762c6418357896d78311f7def8c937a64f8)와 공식 tarball 확인. | 여러 단어를 기억하는 검색·오타 허용의 후속 비교에 적합하다. 7.5.0 README의 `useTokenSearch`, `tokenMatch: 'all'`, `includeMatches`를 작은 실험에 사용할 수 있다. 기본 token 방식의 `'any'`는 일부 단어만 일치해도 결과를 내므로 요구를 구분해야 한다. fuzzy의 여러 match 범위를 기존 단일 정확 locator로 그대로 바꿀 수 없고, 최신 릴리스 자체도 점수·순위 변경을 명시한다. **이번 공백 유연 검색에는 제외.** |
| **MiniSearch 7.2.0 · MIT** | [npm](https://registry.npmjs.org/minisearch/7.2.0) 게시 2025-09-16. [최근 commit](https://github.com/lucaong/minisearch/commit/3d239d1c3ae7aef1bf5d8945dd7b5f0709f646f5)도 같은 날. GitHub `releases/latest`는 404여서 별도 최신 GitHub release 번호를 만들지 않는다. [태그의 README·LICENSE.txt](https://github.com/lucaong/minisearch/tree/v7.2.0)와 배포본 확인. | token/prefix/fuzzy와 필드 가중치가 있는 메모리 인덱스다. 기본 tokenizer는 Unicode 공백·구두점 분리이며 `tokenize`·`processTerm`을 바꿀 수 있다. 원문 버전별 ID를 인덱싱할 수 있지만 반환된 단어·필드 정보가 원문 UTF-16 구간을 대신하지 않는다. 현재의 작은 요구에는 인덱스 갱신·계정 전환 폐기·정확 구간 재탐색 부담이 추가된다. **이번에는 제외, 반복 질의·자료량 문제의 후속 비교 후보.** |
| **FlexSearch 0.8.212 · Apache-2.0** | [npm](https://registry.npmjs.org/flexsearch/0.8.212) 게시 2025-09-06. GitHub 최신 [release 0.8.2](https://github.com/nextapps-de/flexsearch/releases/tag/0.8.2)는 2025-05-21로 npm 버전과 다르다. [최근 commit](https://github.com/nextapps-de/flexsearch/commit/f7ed963096a0792da7b2fd63bb7114b3fbac55ed)은 2026-05-29. [배포 commit의 README·LICENSE](https://github.com/nextapps-de/flexsearch/tree/20b36c243c4f65a6dc6f97f64d4dcfc12934aa92)와 tarball 확인. | CJK charset/encoder, 부분 검색, 문서 필드·worker·하이라이트 기능을 제공한다. CJK 지원을 한국어 조사·띄어쓰기·의미 이해 또는 정확 offset 보장의 증거로 취급하지 않는다. encoder/토큰화·인덱스 수명을 정하고 원문 좌표를 별도로 검증해야 한다. **이번에는 제외.** 대량 자료에서 실제 지연을 측정한 뒤 비교한다. |

세 저장소는 조회 시 `archived=false`, `disabled=false`였고 해당 npm 버전의 runtime dependencies는 빈 객체 또는 미선언이었다. [Fuse 공개 권고](https://api.github.com/repos/krisk/Fuse/security-advisories?per_page=100), [MiniSearch 공개 권고](https://api.github.com/repos/lucaong/minisearch/security-advisories?per_page=100), [FlexSearch 공개 권고](https://api.github.com/repos/nextapps-de/flexsearch/security-advisories?per_page=100)는 모두 빈 목록이었다. 이는 해당 GitHub 저장소의 공개 목록 조회 결과이며 전체 취약점 부재·장기 지원의 보증이 아니다. SHA-512 무결성 대조를 패키지 서명 검증으로 표현하지 않는다. 공식 GitHub API·npm 접근은 성공했고 허용 정책을 우회하지 않았다. 조회 JSON과 읽은 배포 문서는 `.local/korean-search-review/`에 보관했다.

### `Core.searchSources()`와의 공통 계약

기존 함수는 검색어 양끝만 trim하고 메타문자를 escape한 native `iu` 정규식을 **변경하지 않은 원문**에서 실행한다. 본문에 처음 일치한 raw UTF-16 `[start,end)`와 `quote`를 반환한다. 한 원문의 이전 버전도 각각 찾고, 제목만 일치하면 현재 제목의 최신 버전만 연다. 본문 없는 링크는 `locator/quote/snippet=null`이다. UI의 내 메모 일치는 별도 경로로 정확한 `sourceRef`를 유지하며 내 메모 단어를 원문 위치로 꾸미지 않는다.

어떤 후속 엔진도 아래 조건을 대신하지 못한다.

- 인덱스의 단위와 결과 ID는 **원문 버전**이어야 한다. 같은 source의 여러 버전을 합쳐 문구를 만들거나 일치한 옛 버전을 최신으로 치환하지 않는다. 원문 제목에는 별도 버전 이력이 없다는 한계를 유지한다.
- 정확 검색의 quote는 `original.slice(start,end)`와 같아야 한다. lowercase·NFC/NFD·공백 제거·형태소 분석을 거친 문자열의 offset을 raw 원문에 적용하지 않는다. fuzzy/다중어의 떨어진 구간을 한 문장처럼 합치지 않는다.
- 공백 유연 옵션은 **한글 음절 사이 수평 공백**으로 제한하고 허용 문자의 범위를 테스트에 명시한다. 줄바꿈·문단·구두점·단어순서를 마음대로 건너뛰는 `.*` 검색으로 확대하지 않는다. NFD 정규화·조사 제거·동의어 이해·초성 검색은 별도 요구다.
- 계정/작업공간·원천 필터·검색어/스크롤 복귀·한글 조합 완료 시점·기존 발췌 위치를 보존한다. 더보기는 검색 결과의 일부 표시일 뿐 검색 대상 버전이나 보관 데이터를 줄이지 않는다.

직접 구현 선택의 유지 비용은 수평 공백의 경계, UTF-16·surrogate·CRLF·이전 버전 검증이다. 현재 native matcher와 locator 검증을 재사용할 수 있으므로 이 작은 요구에서는 검색 인덱스 도입 비용보다 작다. 여러 단어의 독립적 일치·오타·순위가 사용 장면에서 필요해지면 Fuse token search와 MiniSearch를 동일 자료로 비교한다. 그때도 literal 결과와 approximate 결과의 뜻을 구분하고 원문 대조를 유지한다.

### 실측하기 좋은 작은 한글 질의셋

아래는 **제안하는 검색 평가 입력**이며 세 엔진에서 실행한 벤치마크 결과가 아니다. query가 없는 재발견 후보 평가와 합산하지 않는다. 각 사례의 원문·버전 ID·예상 raw 구간을 미리 고정하고, 반환 결과에서 정답을 다시 만들어 검사하지 않는다.

| 원문/상태 → 입력 질의 | 구분 | 확인할 기대 |
| --- | --- | --- |
| `빛과 나무의 간격이 눈에 들어왔다.` → `나무의 간격` | literal | 기본 검색에서 같은 버전과 정확 구간 |
| `천천히 걸었다.` → `천천히걸었다` | 공백 유연 | 기본은 불일치, 옵션에서만 실제 공백을 포함한 quote |
| `천천히걸었다.` → `천천히 걸었다` | 공백 유연 역방향 | 옵션 정책에 맞게 공백 없는 실제 quote, 원문 불변 |
| `정원  산책`, `정원\t산책`, `정원\n산책` → `정원산책` | 수평/수직 경계 | 허용한 수평 공백만 연결하고 줄바꿈을 넘기지 않음 |
| `정원의 산책은 조용했다.` → `정원 산책` | 조사 | 공백 옵션만으로 해결됐다고 주장하지 않음. 후속 어형 비교의 별도 항목 |
| `빛과 나무의 간격` → `빛 간격`, `간격 나무` | 떨어진 다중어/순서 | 이번 literal·공백 옵션의 성공 조건으로 넣지 않음. 후속 token 방식의 별도 목표 |
| `젖은 나뭇잎을 보았다.` → `나뭇입` | 오타 | 이번에는 불일치. fuzzy 후속 비교에서 무관 결과 증가도 함께 측정 |
| NFC `산책` → 같은 글자의 NFD 입력 | Unicode 정규화 | 이번에는 동등 처리하지 않음. 후속 정규화는 raw 좌표 매핑을 별도 검증 |
| `봄, a.b [기억]` → `봄`, `a.b`, `[기억]` | 짧은 한글/메타문자 | 1음절 검색과 문자 그대로의 검색 보존; 엔진 연산자로 해석하지 않음 |
| raw `İ\r\n🌱AbC abc\r\n끝` → `aBc` | UTF-16/대소문자 | 첫 `AbC`의 raw `[5,8)`, quote 그대로. 반쪽 surrogate 검색 불가 |
| 옛 버전 `기억할 구절`, 최신 `다른 내용` → `기억할` | 이전 버전 | 옛 버전 열기, 최신으로 대체하지 않음 |
| 링크 제목 `박물관 예약 안내` → `박물관 예약`; 내 메모 `다음엔 북문` → 같은 질의 | 제목/메모 전용 | 각각 확보된 필드의 근거만 표시, 원문 본문 locator를 만들지 않음 |

성능 실험은 동일 원문 세트를 100/1,000/10,000개 버전 규모로 고정하고 최초 준비시간·질의 p50/p95·메모리·반환 버전 수·40개 표시/더보기 시간을 분리한다. 같은 문자열 복제만으로 의미 정확도를 평가하지 않는다. 이전 버전·공백·CRLF·짧은 질의·잘못된 후보가 섞인 고정 사례에서 결과 정확성을 먼저 확인하고, 실제 기기 검증 없이 iPad/iPhone 성능 수치를 약속하지 않는다.

## 책 프로젝트·목차·원고 — 기존 편집과 출처 모델 위에 구성 추가

확인일 **2026-10-08 KST**. 이번 목표는 ‘20대’ 또는 나이와 무관한 특정 주제의 책을 만들고, 장의 순서·원고·근거를 보관한 뒤 책별 Markdown을 꺼내는 것이다. [회고와 책 설계](reflection-book.md)의 다음 구현 단위다. 자동 자기 분석·리치 편집·PDF 조판·공개 출판을 완료하는 범위가 아니다.

**선택: mdBook과 novelWriter의 목차·자료 분리·선택 출력 설계를 참고하고, 새 의존성 없이 기존 textarea·Workbench 구성 저장·Reflection 원고 변환을 확장한다.** 외부 프로젝트 파일을 읽는 importer, 출판 엔진의 브라우저 내 실행, 소스 코드·아이콘·서식의 복사는 하지 않는다. 비교 도구를 설치·실행한 결과가 아니라 공식 배포·문서·설정 파일을 읽고 내린 결정이다.

### 공식 배포·라이선스·유지관리

두 저장소의 GitHub API에서 `releases/latest`, 저장소 상태, 기본 브랜치 최근 commit, 공개 보안 권고를 조회했다. 최신 안정 릴리스의 tree와 실제 `LICENSE`·README·패키지 설정·관련 가이드를 Contents API로 읽었다. 현재 브랜치의 라이선스 배지나 과거 기억만으로 태그의 배포 조건을 대신하지 않았다.

| 후보 | 이번에 확인한 공식 배포·라이선스·유지관리 | 장/목차/원고에서 참고할 부분과 도입 판단 |
| --- | --- | --- |
| **mdBook v0.5.4 · MPL-2.0** | [최신 안정 릴리스](https://github.com/rust-lang/mdBook/releases/tag/v0.5.4) 게시 **2026-07-06 15:28 UTC**, 태그 tree `2ea30c00f00647d2b3f4c0f79b3e0e1eabc0b66d`. [LICENSE](https://github.com/rust-lang/mdBook/blob/v0.5.4/LICENSE)·[README](https://github.com/rust-lang/mdBook/blob/v0.5.4/README.md)·[Cargo.toml](https://github.com/rust-lang/mdBook/blob/v0.5.4/Cargo.toml)이 MPL-2.0으로 일치한다. 기본 브랜치 [최근 commit](https://github.com/rust-lang/mdBook/commit/d4658998d44112e873c90049767d7eb002169a2d)은 **2026-10-05**다. | [`SUMMARY.md` 가이드](https://github.com/rust-lang/mdBook/blob/v0.5.4/guide/src/format/summary.md)는 포함할 장·순서·계층·파일 위치를 별도 목차에 명시한다. 해도에는 **장 배열이 명시적 목차 순서**라는 원칙을 참고한다. 전체 도입은 Rust 도구와 Markdown 파일 기반 build를 추가하며, 계정별 편집·불변 원문 버전·근거 선택 저장은 별도로 필요하다. 태그는 Rust 1.88.0 이상을 명시한다. 이번 정적 앱 런타임에 도입하지 않음. |
| **novelWriter v26.2.1 · GPL-3.0-or-later 및 동봉 자산 조건** | [최신 안정 릴리스](https://github.com/saga-soft/novelWriter/releases/tag/v26.2.1) 게시 **2026-09-26 17:37 UTC**, 태그 tree `99b0f48d923c80ed0301f690f5253795cfbfc466`. 기존 `vkbo/novelWriter` API가 공식 현재 저장소 **`saga-soft/novelWriter`**로 연결됨을 확인했다. [LICENSE.md](https://github.com/saga-soft/novelWriter/blob/v26.2.1/LICENSE.md)는 GPL v3 전문이며, [pyproject.toml](https://github.com/saga-soft/novelWriter/blob/v26.2.1/pyproject.toml)의 배포 라이선스 표현은 **`GPL-3.0-or-later AND Apache-2.0 AND CC-BY-4.0 AND ISC`**다. 동봉 자산을 GPL 하나로 뭉뚱그리지 않는다. 기본 브랜치 [최근 commit](https://github.com/saga-soft/novelWriter/commit/3ea0240bcca17e214ed772293f1ff932dbfe98a8)은 **2026-10-07**다. | [프로젝트 정리](https://github.com/saga-soft/novelWriter/blob/v26.2.1/docs/source/usage/organising_project.rst)는 원고 문서와 참고 노트를 구분하며, 일반 폴더 자체보다 **문서 순서**가 원고 구성에 쓰인다고 설명한다. [Manuscript Build](https://github.com/saga-soft/novelWriter/blob/v26.2.1/docs/source/user_interface/manuscript.rst)는 문서 선택과 문서 안에 포함할 내용 선택을 구분한다. 해도에는 **장 원고와 근거 원문 분리, 원문 본문의 명시적 출력 선택**을 참고한다. Python 3.11+·Qt6/PyQt6 데스크톱 앱이므로 iPad 브라우저 편집기의 직접 대체가 아니다. 독자 문법·프로젝트 파서·앱 전체를 도입하지 않음. |

두 저장소는 조회 시 `archived=false`, `disabled=false`였고 최신 릴리스는 prerelease·draft가 아니었다. 최근 commit과 배포가 있다는 사실은 지속 지원이나 해도의 한글 입력·기기 적합성을 보증하지 않는다. novelWriter가 평문을 쓰더라도 README는 **Markdown에서 영감을 받은 문법과 별도 메타데이터**라고 설명한다. 일반 Markdown 내보내기가 novelWriter 프로젝트 형식과 곧바로 호환된다는 주장은 하지 않는다.

### 보안 권고와 확인 한계

[mdBook 공개 권고](https://api.github.com/repos/rust-lang/mdBook/security-advisories?per_page=100)는 **1건**이었다. [GHSA-gx5w-rrhp-f436 / CVE-2020-26297](https://github.com/rust-lang/mdBook/security/advisories/GHSA-gx5w-rrhp-f436)는 검색 질의의 XSS와 수정 버전 **0.4.5**를 명시한다. API의 영향 범위 문자열은 `>= 0.1.4`로 상한이 없으므로 그 문자열만 보고 이번 0.5.4가 같은 문제에 취약하다고 단정하지 않는다. HTML 검색 화면을 도입하면 생성물 갱신과 escape 경계를 관리해야 한다는 참고 근거다.

[novelWriter 공개 권고](https://api.github.com/repos/saga-soft/novelWriter/security-advisories?per_page=100)는 조회에서 **0건**이었다. 이는 해당 GitHub 공개 목록만 확인한 결과이며 Python/Qt·Rust 전이 의존성 감사, 미공개 취약점 부재, 배포 바이너리 서명 검증을 뜻하지 않는다. 라이선스·문서 확인은 코드나 자산을 가져온 사실과도 구분한다.

클라우드 런타임·네트워크 스킬, 현재 환경 상태와 정책 파일을 읽고 허용된 공식 GitHub API만 사용했다. 상속된 프록시와 TLS 검증을 유지했고 차단 목적지 재요청·중계·우회, 실제 계정 자료 수집·전송은 하지 않았다. 공개 응답과 읽은 태그 파일은 이번 작업의 임시 조사 경로 `/tmp/haedo-book-review-20261008/`에 보관했다. 이 임시 경로의 영구 보존을 약속하지 않으며 검토 근거는 위의 고정 버전 링크로 남긴다.

### 해도에서 재사용할 경계

1. **목차는 내용과 별도인 명시적 순서다.** optional `books`의 각 `chapters` 배열 순서를 사용한다. 날짜나 제목이 바뀌었다고 장을 자동 재배치하지 않는다. 프로젝트 기간은 설명용 메타데이터이며 근거 선택을 몰래 제한하는 필터가 아니다.
2. **원고와 근거는 독립적으로 둔다.** 장의 `note`는 사용자가 지금 쓰는 원고이고, `versionIds`는 이미 보관한 정확 버전의 참조다. 같은 버전을 여러 장에서 사용해도 원문은 복제하지 않는다. 원문·현재 원고·타인 인용·후속 AI 제안을 한 본문으로 합쳐 저장하지 않는다.
3. **기존 회고에서 복사해 시작한다.** 단일 `reflection`은 유지하며 사용자가 선택한 경우에만 새 책의 장에 선택 목록과 메모를 복사한다. 이후 책 편집이 기존 회고에 자동 전파되지 않는다.
4. **출력 범위를 명시한다.** 책별 Markdown은 책 질문·장 원고·근거 출처가 기본이고, 원문 본문은 명시적으로 선택할 때만 포함한다. mdBook의 HTML renderer나 novelWriter의 Manuscript Build를 실행하지 않으며 이 파일을 PDF·인쇄본·두 도구의 프로젝트 백업으로 표시하지 않는다.
5. **새 구조도 기존 보존 계약을 통과해야 한다.** 계정/공간 경계, CAS 충돌, 초안 입력 보존, 정확 버전, JSON 새 사본 복원의 ID 재매핑을 확장한다. SQL validator의 additive 갱신은 Local 설치·확인 대상이며 파일 작성만으로 서버가 책 구성을 받는다고 보고하지 않는다.

장별 리치 서식, 여러 단계의 목차, 쪽나눔·각주·이미지·폰트 포함이 실제 원고 편집에서 필요해지면 이 도구들의 출력과 별도 조판 후보를 한글 샘플로 다시 비교한다. 지금은 기존 입력과 저장 경계를 재사용하는 비용이 새 데스크톱·Rust 기반을 연결하는 비용보다 작다. **책 모델·UI·브라우저·서버의 실제 상태는 [별도 구현 기록](../design-review/book-projects.md)을 따르며, 이 공식 조사로 통과를 대신하지 않는다.**

## 장별 자기 해석·근거·반례 — 질적 분석과 주석 도구 참고

확인일 **2026-10-08 KST**. 이번 목적은 장에 **사용자가 직접 쓴 해석, 뒷받침하는 원문, 반례가 되는 원문, 모르는 점**을 저장하고 다시 검토하는 것이다. 자동 주제 추론·AI 보고서·성격 평가가 아니다. [책 설계](reflection-book.md)의 optional `chapter.insights`로 다루며, 이번 근거는 **정확한 원문 버전 전체**이고 구절 locator는 없다.

### 공식 배포와 실제 유지관리

두 GitHub 저장소의 최근 release·commit·상태·공개 권고와 고정 버전의 실제 라이선스·문서·모델을 읽었다. **두 저장소 모두 `releases/latest`가 2019년 배포를 반환**했으므로 이를 현재 배포·소스의 최신 상태로 확대하지 않았다. Taguette는 공식 PyPI 버전과 GitHub 태그까지 대조했고 Hypothesis는 현재 소스 commit을 별도로 고정했다.

| 후보 | 확인한 배포·라이선스·유지관리 | 참고할 설계와 직접 도입 판단 |
| --- | --- | --- |
| **Taguette 1.5.2 · BSD-3-Clause** | [공식 PyPI](https://pypi.org/pypi/taguette/json)의 최신 버전은 **1.5.2**, sdist 게시 **2025-12-08 22:17 UTC**, 철회되지 않은 배포다. [v1.5.2 태그](https://github.com/remram44/taguette/tree/v1.5.2) commit은 `bf23807d749dd15aed81ebfd6e3967f00d1353a1`이며 [pyproject.toml](https://github.com/remram44/taguette/blob/v1.5.2/pyproject.toml)의 버전·BSD-3-Clause와 [LICENSE.txt](https://github.com/remram44/taguette/blob/v1.5.2/LICENSE.txt)가 일치한다. [GitHub 마지막 release v0.5](https://github.com/remram44/taguette/releases/tag/v0.5)는 **2019-03-25**다. GitHub [최근 commit](https://github.com/remram44/taguette/commit/52fcdce95709375a4085cb10852bf7dd251ccb3d)은 **2026-09-28**. 현재 공식 README·패키지 메타데이터가 안내하는 주 저장소는 **GitLab**이며 그쪽 최신 이슈·commit까지 확인한 것은 아니다. | [README](https://github.com/remram44/taguette/blob/v1.5.2/README.rst)의 **사용자가 만든 코드로 구절을 분류하고 선택 결과를 내보내는 방식**을 참고한다. [모델](https://github.com/remram44/taguette/blob/v1.5.2/taguette/database/models.py)은 문서·구간 highlight·tag 관계를 분리한다. 이것이 사용자의 해석을 자동 입증하거나 근거/반례의 의미를 판정한다는 뜻은 아니다. 직접 도입하면 Python/Tornado·SQLAlchemy와 문서 변환·별도 프로젝트를 연결해야 한다. 이번 평문·버전 ID 연결에는 전체 앱·importer·구간 모델을 도입하지 않는다. |
| **Hypothesis h · BSD-2-Clause, 현재 소스 참고** | [GitHub 마지막 release v0.39.0](https://github.com/hypothesis/h/releases/tag/v0.39.0)은 **2019-11-05**다. 이번에 읽은 기본 브랜치 [commit `66cd441`](https://github.com/hypothesis/h/commit/66cd44126b2700630eead3675f0c212b6a450f26)은 **2026-09-28**, 저장소 push 시점은 **2026-10-06**이다. 고정 commit의 [LICENSE](https://github.com/hypothesis/h/blob/66cd44126b2700630eead3675f0c212b6a450f26/LICENSE)는 BSD 2-Clause 전문이다. 현재 소스를 2019년 release의 코드나 새로운 안정판 번호로 표현하지 않는다. | [API 모델](https://github.com/hypothesis/h/blob/66cd44126b2700630eead3675f0c212b6a450f26/docs/_extra/api-reference/schemas/annotation.yaml)은 주석 본문과 대상 URI·selector·권한을 분리한다. Text Quote/Position selector는 **후속 구절 근거**를 검토할 참고다. [README](https://github.com/hypothesis/h/blob/66cd44126b2700630eead3675f0c212b6a450f26/README.md)는 h가 웹/API 서버이며 browser client는 별도라고 명시한다. 서버·client·계정/공유 경계를 해도에 연결하지 않고, 별도 주석 서비스로 개인 원문을 전송하지 않는다. |

두 GitHub 저장소는 `archived=false`, `disabled=false`였다. 오래된 GitHub release만으로 유지관리 중단을 단정하지 않으며, 최근 commit만으로 배포 안정성이나 iPad 적합성을 보증하지도 않는다. Taguette PyPI 아카이브를 다운로드·설치·무결성 검증한 것은 아니며 이번 라이선스 본문 확인은 GitHub v1.5.2 태그를 기준으로 했다.

### 보안 권고를 읽은 범위

[Taguette 공개 권고](https://api.github.com/repos/remram44/taguette/security-advisories?per_page=100)는 3건이다. [태그/문서명 등의 XSS](https://github.com/remram44/taguette/security/advisories/GHSA-g9qw-g6rv-3889)와 [비밀번호 재설정 링크 변조](https://github.com/remram44/taguette/security/advisories/GHSA-7rc8-5c8q-jr6j)는 `<1.5.0` 영향·`1.5.0` 수정, [open redirect](https://github.com/remram44/taguette/security/advisories/GHSA-5923-r76v-mprm)는 `<=1.5.1` 영향·`1.5.2` 수정을 명시한다. 오래된 0.5 release를 신규 도입 기준으로 삼지 않는 이유이기도 하다. 수정 배포 확인은 전체 의존성에 문제가 없다는 보증이 아니다.

[Hypothesis h 공개 권고](https://api.github.com/repos/hypothesis/h/security-advisories?per_page=100)는 0건이었다. 이는 h 저장소의 공개 목록 조회이며 별도 browser client·Python 의존성·운영 서비스 전체의 감사가 아니다. 두 도구의 인증·HTML 표시·외부 링크 처리 코드를 이번에 가져오지 않는다.

현재 환경 상태와 네트워크 정책을 다시 확인하고, 앞서 읽은 런타임·네트워크 지침대로 공식 GitHub API와 허용된 PyPI만 요청했다. 프록시·TLS 검증을 유지했고 차단 우회·운영 계정 접근·개인 자료 수집은 하지 않았다. 공개 응답과 읽은 파일은 임시 경로 `/tmp/haedo-insight-review-20261008/`에 두고 고정 링크를 검토 근거로 남긴다.

### 이번에 충분한 재사용과 바꿀 조건

**설계 참고만 채택한다.** 현재 요구는 사용자가 쓰는 두 텍스트 필드(`statement`, `uncertainty`), 정확 버전 ID의 두 목록, 제외/복원 상태다. 기존 textarea·원문 선택기·계정별 Workbench 저장·CAS·Reflection Markdown·JSON 복원을 확장하면 되고, 새로운 주석 엔진이나 질적 분석 앱을 실행할 이유는 없다. 평문 작성과 원문 ID는 재사용하되 저장 한도·명시적 근거 선택·수정 후 저장·실패 복구는 앱에서 검사한다.

Taguette의 구간 offset이나 Hypothesis의 selector를 이번 전체 버전 참조와 동등하게 취급하지 않는다. 같은 버전을 근거와 반례에 모두 선택할 수 있지만 어느 문장이 각각을 지지하는지는 아직 지정하지 않는다. ‘자료가 연결됨’과 ‘해석이 맞다고 검증됨’을 구분하고, 기록 개수·긍정/부정 목록 수로 확신도나 성격 점수를 만들지 않는다.

실제 원고에서 ‘이 원문의 어느 구절인가’를 반복해서 찾거나 인용 위치를 보존해야 할 때, 기존 `sourceRefs`의 UTF-16 locator와 quote 대조를 먼저 비교하고 주석 selector의 필요성을 작은 샘플로 검토한다. 여러 연구자의 공동 코딩·PDF 좌표·외부 웹문서 주석 공유가 필요해지면 위 도구와 제공 범위를 다시 비교한다. AI 해석이 필요하면 근거 선택·생성 기원·제공처·전송 범위·수정 이력을 별도 계약으로 정한다. **이번 조사나 수동 해석 기능을 AI 보고서·주석 도구 통합 완료로 보고하지 않는다.**

## 책 읽기·편집 복귀 — 같은 내용을 화면과 파일로 보기

검토일 **2026-10-08 KST**. [책 읽기 단위](../design-review/book-reading.md)는 장 원고·현재 해석·근거를 읽고, 해당 장을 고친 뒤 돌아와 같은 범위의 Markdown을 받는 흐름이다. **저장 schema·SQL·새 parser/editor를 추가하지 않는다.** `Books.project`의 공통 출력 모델을 UI와 Markdown이 공유하고, 브라우저는 기존 DOM의 안전한 평문 표시와 textarea 편집을 재사용한다. 구현·브라우저 검사 결과는 별도 보고 전까지 미검증이다.

### 공식 비교를 재사용하는 이유

이번에는 같은 날 수행한 [mdBook·novelWriter 비교](#책-프로젝트목차원고--기존-편집과-출처-모델-위에-구성-추가)와 앞선 [기본 textarea·편집기 비교](#직접-글쓰기--기본-textarea와-편집기-비교)를 읽고 현재 코드에 대조했다. 새 네트워크 요청·최신 릴리스 재조회·패키지 설치를 수행한 것은 아니다. 이번 요구는 서식 엔진 선택이 아니라 **현재 구성의 읽기와 편집 연결**이므로 기존 검토를 재사용할 수 있다.

| 선택지 | 이번 단위의 판단 |
| --- | --- |
| **mdBook v0.5.4의 목차·출력 구조 참고** | [`SUMMARY.md`](https://github.com/rust-lang/mdBook/blob/v0.5.4/guide/src/format/summary.md)의 명시적 장 순서와 [renderer 분리](https://github.com/rust-lang/mdBook/blob/v0.5.4/guide/src/format/configuration/renderers.md)는 같은 내용을 여러 출력에 사용하는 설계 근거다. Rust build·HTML renderer를 실행하거나 해도의 원고가 mdBook과 같은 화면이 된다고 약속하지 않는다. |
| **novelWriter v26.2.1의 원고 읽기·선택 출력 참고** | [Manuscript Build](https://github.com/saga-soft/novelWriter/blob/v26.2.1/docs/source/user_interface/manuscript.rst)의 미리보기와 출력 범위 구분을 참고한다. Python/Qt 앱의 편집기·원고 문법을 이식하지 않는다. 기존 브라우저 저장·정확 버전·원문 복귀가 이번 흐름의 기반이다. |
| **기존 DOM·textarea·Books/Reflection 재사용 — 채택** | 책·장·활성 해석·출처·선택 본문의 공통 출력 모델을 만들고 UI는 읽기 가능한 평문, 파일은 기존 Markdown으로 직렬화한다. 새 parser나 editor 없이도 읽기→기존 장 편집→복귀를 완결할 수 있다. |

### Markdown 파일과 브라우저 표시의 차이

현재 `Books.markdown`은 출처 메타데이터·보관 원문·구조화된 해석을 동적 길이의 코드 fence로 감싸고 **`chapter.note`는 사용자가 쓴 raw Markdown 문자열로 유지**한다. 따라서 ‘Markdown을 HTML로 바꿔 같은 모양을 보여준다’가 이번 선택은 아니다. 화면의 책/장 제목은 앱 구조로 배치하지만 원고 안의 `#`, `**`, 링크·이미지 구문·HTML은 `Text`/`textContent`로 **글자 그대로** 표시한다.

공통 출력 모델은 장 순서, 포함된 해석, 근거/반례 역할, 정확 버전, 본문 포함 범위를 공유하기 위한 것이다. 화면 HTML을 Markdown으로 역변환하거나 Markdown fence를 파싱해 UI 모델을 재구성하지 않는다. 미리보기의 줄바꿈·글꼴·여백이 외부 Markdown 편집기나 인쇄물과 같다는 약속도 하지 않는다. 원문 URL은 출처 정보이며 본문·HTML·외부 embed를 자동 실행하거나 원격 원문을 새로 가져오지 않는다.

유지해야 할 비용은 새 라이브러리 업데이트보다 **공통 출력 모델의 범위 대조, 저장 성공 뒤 전환, 정확한 장/원문 복귀, 실패 때 편집 내용 유지**다. 기본값과 명시적 본문 포함, 제외한 해석, 같은 버전의 여러 역할, 빈/없는 원문을 UI와 파일에서 비교해야 한다. SQL을 늘리지 않아도 이 사용자 흐름의 검증은 필요하다.

실제 사용에서 서식이 적용된 원고를 읽거나 인쇄 조판을 확인해야 하면 Markdown parser/renderer와 sanitize·출처 경계를 작은 원고로 새로 비교한다. 그때는 raw 원고 보존·내보내기 호환·외부 리소스 요청·한글/각주를 함께 확인한다. 먼저 필요한 후속 단위는 **명시적으로 고른 원고 개정본 보존**, 그다음은 개인용/공개용 범위를 구분한 한글 PDF·책자 출력이다. 이번 읽기 화면을 개정 이력·PDF 미리보기·출판 완료로 표시하지 않는다.


## 원고 개정본·복구와 한글 PDF — 2026-10-08 KST

책의 개정본은 기존 Workbench CAS·JSON 백업·정확 버전 참조를 확장한다. 소스 본문 복사나 별도 version-control 엔진을 넣지 않는다. 앞서 검토한 novelWriter의 명시적인 원고 보관과 원고/참고자료 분리 원칙을 참고하고, 브라우저 계정/작업공간 및 기존 2 MiB 계약에 맞춰 작은 스냅샷을 사용한다. 개정본 한도를 넘으면 자동 정리하지 않는다.

인쇄 담당이 다음 공식 배포·라이선스·유지보수 정보를 실제 조회했다. 도입 라이브러리는 없다.

| 후보 | 확인한 공식 상태 | 적용 판단 |
| --- | --- | --- |
| 브라우저 `window.print()` | [print](https://developer.mozilla.org/en-US/docs/Web/API/Window/print), [afterprint](https://developer.mozilla.org/en-US/docs/Web/API/Window/afterprint_event). 반환은 파일 저장 증명이 아니며 afterprint도 저장 성공 판정 불가 | 채택. 평문 원고와 선택한 출처만 담은 독립 문서에 인쇄 CSS 적용. 추가 서버·패키지 없이 네이티브 PDF 저장 사용 |
| Paged.js | [npm](https://registry.npmjs.org/pagedjs) 최신 배포 0.4.3(2023-07-06), MIT LICENSE.md. [공식 source](https://github.com/pagedjs/pagedjs/tree/677cdc1e537365e1b3c03c550e2463360164d3fc) main 최근 커밋 2026-10-06, archived=false. GitHub latest release endpoint 404로 npm 배포와 source 활동을 구분 | running header·정밀 조판이 실제 필요해질 때 후보. 현재 A4·장 나눔에 polyfill/fragmented-layout 엔진을 추가하지 않음 |
| pdf-lib | [공식 v1.17.1](https://github.com/Hopding/pdf-lib/releases/tag/v1.17.1)(2021-11-06), MIT LICENSE.md. default branch 최근 커밋 2021-11-12와 repository pushed 2024-07-17을 구분, archived=false. [README](https://github.com/Hopding/pdf-lib/blob/v1.17.1/README.md)는 HTML/CSS embed 미지원·custom font에 별도 fontkit 요구 | 현재 제외. 한글 줄 배치·페이지 모델·폰트 자산 관리를 별도로 만들어야 하며 기존 브라우저 조판과 중복 |

두 저장소의 공개 security-advisories API는 빈 배열이었다. 모든 취약점이 없다는 뜻은 아니다. 외부 CSS·폰트·이미지·변환 서버는 인쇄에 요청하지 않고 사용자가 제공한 HTML/Markdown도 실행하지 않는다. 최대 인쇄 문서 크기를 초과하면 잘라 출력하지 않고 오류와 재시도를 제공한다. 실제 인쇄/한글 PDF 결과는 [구현·검증](../design-review/book-recovery-print.md)에 기록한다.

## 첫 책 만들기 — 시간·주제에서 목차와 원고로 연결

확인일 **2026-10-08 KST**. 이번 목표는 **선택한 글을 시간·주제로 읽기 → 책의 질문 직접 적기 → 목차 후보 선택·수정 → 장 원고 쓰기 → 전체 읽기·검토·보관·출력**을 잇는 것이다. 새 편집기나 출판 엔진을 고르는 작업이 아니다. 기존 회고의 연도·묶음별 읽기, 책의 질문·장·정확 버전 참조, 원고 개정본과 인쇄를 연결한다.

### 공식 상태 재확인과 참고한 설계

이번 단위에서 공식 GitHub API의 최신 안정 릴리스·기본 브랜치 최근 commit·저장소 상태·공개 보안 권고를 다시 조회했다. 두 최신 버전이 앞선 [책 프로젝트 비교](#책-프로젝트목차원고--기존-편집과-출처-모델-위에-구성-추가)와 같음을 확인하고, 당시 해당 태그에서 읽은 실제 라이선스·패키지 설정·가이드를 다시 대조했다. 라이선스 본문을 이번에 새로 내려받거나 두 앱을 설치·실행한 것은 아니다.

| 공식 후보 | 다시 확인한 상태와 고정 출처 | 이번 흐름에서 참고할 부분 |
| --- | --- | --- |
| **mdBook v0.5.4 · MPL-2.0** | [최신 안정판](https://github.com/rust-lang/mdBook/releases/tag/v0.5.4), 게시 2026-07-06. 기본 브랜치 [d465899](https://github.com/rust-lang/mdBook/commit/d4658998d44112e873c90049767d7eb002169a2d), 2026-10-05. 태그의 [LICENSE](https://github.com/rust-lang/mdBook/blob/v0.5.4/LICENSE)·[Cargo.toml](https://github.com/rust-lang/mdBook/blob/v0.5.4/Cargo.toml)의 MPL-2.0 확인 기록 유지 | [`SUMMARY.md`](https://github.com/rust-lang/mdBook/blob/v0.5.4/guide/src/format/summary.md)는 명시적인 장 순서와 아직 원고 파일이 없는 **draft chapter**를 구분한다. 해도에서도 목차 후보는 사용자가 고칠 수 있는 구성안이고, 빈 장은 앞으로 쓸 자리로 취급한다. 후보 수나 원고 유무를 글의 품질 점수로 만들지 않는다. |
| **novelWriter v26.2.1 · GPL-3.0-or-later 및 동봉 자산 조건** | [최신 안정판](https://github.com/saga-soft/novelWriter/releases/tag/v26.2.1), 게시 2026-09-26. 기본 브랜치 [3ea0240](https://github.com/saga-soft/novelWriter/commit/3ea0240bcca17e214ed772293f1ff932dbfe98a8), 2026-10-07 UTC. [LICENSE.md](https://github.com/saga-soft/novelWriter/blob/v26.2.1/LICENSE.md)·[pyproject.toml](https://github.com/saga-soft/novelWriter/blob/v26.2.1/pyproject.toml)의 배포 표현 `GPL-3.0-or-later AND Apache-2.0 AND CC-BY-4.0 AND ISC`를 유지하며 API의 단일 라이선스 표기로 축약하지 않음 | [프로젝트 정리](https://github.com/saga-soft/novelWriter/blob/v26.2.1/docs/source/usage/organising_project.rst)의 원고와 참고 노트 분리·문서 순서, [Manuscript Build](https://github.com/saga-soft/novelWriter/blob/v26.2.1/docs/source/user_interface/manuscript.rst)의 구성 미리보기·포함 선택을 참고한다. 해도는 고른 원문을 장의 근거로 연결하고, 질문·현재 원고를 사용자가 직접 쓴다. |

두 저장소는 이번 조회에서도 `archived=false`, `disabled=false`였고 릴리스는 draft·prerelease가 아니었다. [mdBook 공개 권고](https://api.github.com/repos/rust-lang/mdBook/security-advisories?per_page=100)는 기존 [검색 XSS 권고 1건](https://github.com/rust-lang/mdBook/security/advisories/GHSA-gx5w-rrhp-f436), [novelWriter 공개 권고](https://api.github.com/repos/saga-soft/novelWriter/security-advisories?per_page=100)는 0건으로 같았다. mdBook 권고의 수정 버전은 0.4.5이며 현재 버전의 취약 여부를 과거 영향 범위 문자열만으로 단정하지 않는다. 공개 권고 수는 전이 의존성 감사나 미공개 문제 부재를 뜻하지 않는다.

### 기존 구현을 재사용하는 선택

**두 프로젝트는 설계 참고이며 코드·자산·파일 importer·런타임 의존성을 가져오지 않는다.** mdBook 전체 도입은 Rust와 Markdown 파일 build를, novelWriter 전체 도입은 Python·Qt와 별도 프로젝트 형식을 추가한다. 어느 쪽도 해도의 계정별 저장, 정확한 과거 버전 선택, 실패한 입력 보존을 대신하지 않는다. 이번에 필요한 것은 새 서식 기능이 아니라 이미 읽고 고른 자료를 다시 찾지 않고 장에 배치하는 연결이다.

| 흐름 | 재사용할 현재 구현 | 유지할 경계 |
| --- | --- | --- |
| 시간·주제에서 목차 후보 만들기 | [`Reflection.chronology/themes`](../../assets/life/reflection.js), 기존 원문 선택·출처 표시 | 원문 작성 연도와 경험 시기는 다르다. 주제는 사용자가 만든 묶음이며 AI 추론이 아니다. 작성 시기 미확인·묶음 밖 자료를 조용히 버리지 않는다. |
| 질문·목차 확인 후 새 책 만들기 | [`Workbench`](../../assets/life/workbench.js)의 기존 `books` 필드·검증·저장, 기존 버튼·입력·`details` | 후보 제목과 포함 여부를 명시적으로 고른 뒤 새 책의 장 순서·정확 버전 연결로 저장한다. 기존 책·원문·회고를 덮어쓰지 않고, 회고 노트를 여러 장에 자동 복제하지 않는다. 질문은 사용자가 직접 작성한다. |
| 장 원고 쓰고 전체 검토하기 | 기존 textarea·원문 왕복, [`Books.project`](../../assets/life/books.js)의 공통 출력 모델 | 빈 원고·없는 정확 참조·타인 글·본문 확보 범위처럼 확인 가능한 사실을 보여준다. 완성도 점수·자동 자기 분석·신념 판정을 만들지 않으며 빈 장도 계속 쓸 수 있다. |
| 수정 전 원고 보관과 출력 | [`BookHistory`](../../assets/life/book-history.js), 기존 Markdown·[`BookPrint`](../../assets/life/book-print.js) | 개정본·JSON 복구와 읽기용 파일을 구분한다. 본문 포함은 명시 선택이며 인쇄 창을 열었다고 파일 저장 완료로 표시하지 않는다. |

별도 단계 진행률 저장, 새 책 schema·SQL, Markdown parser, rich editor, 목차 UI 라이브러리는 추가하지 않는다. 기존 native CSS·입력과 계정/작업공간·저장 실패 경계를 재사용한다. **이번 연결 흐름의 구현·기능 검사·시각 검토는 담당 검증 전까지 미검증**이며 앞선 책·PDF 검사 결과를 새 흐름의 통과로 대체하지 않는다. 실제 Apple 기기의 입력·Files 체험과 사용자의 첫 책 완성도도 별도 판단이다.

외부 자료는 허용된 공식 API로만 읽었고 프록시·TLS 검증을 유지했다. 패키지 설치·개인 자료 분석·외부 전송·공개 게시를 수행하지 않았다. 이후 실제 집필에서 여러 단계 목차·구절 인용 편집·각주·전문 조판이 필요한지 확인되면 해당 요구만 별도 비교한다.

## 독자용 책자 출력 — 기본 인쇄와 전문 조판의 범위

확인일 **2026-10-08 KST**. 이번 검토는 초고를 읽기 좋은 책자로 꺼내기 위한 **용지·여백·장 나눔·쪽번호·목차 링크**의 구현 선택이다. 독자용 표현은 읽을 파일의 편집 목적이며 공개 게시·자료 전송에 대한 새 동의가 아니다. 기존 [`BookPrint`](../../assets/life/book-print.js)의 선택 책 하나, 안전한 평문, 외부 리소스 없는 격리 문서, 계정/화면 전환 취소 경계를 기준으로 비교했다.

### 공식 배포·라이선스·유지관리 재조회

공식 GitHub API의 최신 release·기본 브랜치 commit·저장소 상태·공개 보안 권고와 공식 npm 메타데이터를 다시 읽었다. 아래 라이선스는 실제 배포 commit 또는 release 태그의 본문·패키지 설정으로 확인했다. 후보를 설치하거나 개인 원고를 외부 뷰어에 올리지는 않았다.

| 후보 | 확인한 최신 배포와 라이선스 | 유지관리·기능과 도입 판단 |
| --- | --- | --- |
| **브라우저 CSS Paged Media + `window.print()`** | 새 패키지·라이선스 없음. [MDN `@page`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@page)와 [Paged Media 안내](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Paged_media), [공식 호환성 데이터](https://github.com/mdn/browser-compat-data/blob/d52747be1e963612aec91bee6677ba567ed90291/css/at-rules/page.json)를 읽음 | **이번 우선 선택.** 기본 용지·여백·명시적 장 나눔은 기존 CSS를 확장한다. 쪽번호는 지원 브라우저의 추가 표현으로 다루고, 내부 목차 링크와 자동 목차 쪽번호를 구분한다. 인쇄 설정과 PDF 결과는 실제 출력으로 확인해야 한다. |
| **Paged.js 0.4.3 · MIT** | [공식 npm](https://registry.npmjs.org/pagedjs) latest는 **2023-07-06** 배포 0.4.3. GitHub `releases/latest`는 이번에도 404이며 이를 새 release가 있다고 해석하지 않음. npm의 배포 commit [`703297d`](https://github.com/pagedjs/pagedjs/tree/703297df075c6f3ba717e04c1de5315d31c3bd60)의 [LICENSE.md](https://github.com/pagedjs/pagedjs/blob/703297df075c6f3ba717e04c1de5315d31c3bd60/LICENSE.md)·[package.json](https://github.com/pagedjs/pagedjs/blob/703297df075c6f3ba717e04c1de5315d31c3bd60/package.json)에서 MIT 확인 | 공식 main [최근 commit](https://github.com/pagedjs/pagedjs/commit/677cdc1e537365e1b3c03c550e2463360164d3fc)은 **2026-10-06**. [배포 README](https://github.com/pagedjs/pagedjs/blob/703297df075c6f3ba717e04c1de5315d31c3bd60/README.md)는 `@page`를 클래스·카운터·생성 콘텐츠로 변환하는 polyfill과 페이지 분할을 설명하며 specs는 Chrome/Puppeteer 기반이다. 정밀한 페이지 미리보기·생성 콘텐츠가 실제 필수일 때 후보. 현재 단순 출력에 CSS parser·DOM 분할·런타임 의존성을 추가하지 않는다. |
| **Vivliostyle.js / `@vivliostyle/core` 2.45.2 · AGPL-3.0** | [공식 v2.45.2](https://github.com/vivliostyle/vivliostyle.js/releases/tag/v2.45.2), 게시 **2026-09-23**. [npm core](https://registry.npmjs.org/@vivliostyle%2fcore) latest도 2.45.2로 일치. 태그 [LICENSE](https://github.com/vivliostyle/vivliostyle.js/blob/v2.45.2/LICENSE)는 GNU AGPL v3 전문, [core package](https://github.com/vivliostyle/vivliostyle.js/blob/v2.45.2/packages/core/package.json)의 표현은 `AGPL-3.0` | 기본 브랜치 [최근 commit](https://github.com/vivliostyle/vivliostyle.js/commit/6b2b9f508989594d183bc366d677e5e17363fcb1)은 **2026-10-07**. [지원 CSS](https://github.com/vivliostyle/vivliostyle.js/blob/v2.45.2/docs/supported-css-features.md)는 페이지 여백 영역, `target-counter()` 교차 참조, 각주·다양한 판형을 명시한다. 전문 조판·각주·자동 목차 쪽번호·다문서/EPUB 요구가 확정될 때 비교할 후보. 현재 원고 편집·저장과 다른 조판 엔진이므로 직접 도입하지 않는다. 향후 코드·배포본을 포함한다면 AGPL 및 [README](https://github.com/vivliostyle/vivliostyle.js/blob/v2.45.2/README.md)에 명시된 Apache-2.0 기반 코드의 조건을 함께 검토한다. |

Paged.js와 Vivliostyle 저장소는 모두 `archived=false`, `disabled=false`였다. [Paged.js 공개 권고](https://api.github.com/repos/pagedjs/pagedjs/security-advisories?per_page=100)와 [Vivliostyle 공개 권고](https://api.github.com/repos/vivliostyle/vivliostyle.js/security-advisories?per_page=100)는 각각 빈 배열이었다. 이는 공개된 해당 GitHub 목록만 확인한 결과이며 전이 의존성 감사·배포 바이너리 검증·미공개 취약점 부재를 의미하지 않는다. 최신 소스 활동과 npm 안정 배포 시점을 구분한다.

### 브라우저와 출력물의 차이

MDN 호환성 데이터의 해당 파일 마지막 변경은 **2026-10-05**, commit `d52747be1e963612aec91bee6677ba567ed90291`이다. 이번에 조회한 내용은 다음과 같다.

| 표현 | 확인된 지원과 실제 확인이 필요한 범위 |
| --- | --- |
| 용지 크기·방향·기본 여백 | `@page`와 `size`로 요청한다. BCD의 `size` 지원은 Chrome 15+, Firefox 95+, Safari 18.2+이며 `safari_ios`는 Safari를 따른다. OS 인쇄 창의 용지·배율·여백 선택이 최종 결과에 영향을 주므로 CSS 선언만으로 판형 적용 완료를 보고하지 않는다. |
| 하단 쪽번호 영역 | `@bottom-center` 등 page-margin at-rule은 **Chrome 131+**, Firefox·Safari는 **지원 안 함**으로 기록되어 있고 iOS Safari는 mirror다. 지원 엔진에서는 페이지 카운터를 사용할 수 있지만 이를 모든 기기의 쪽번호 보장으로 표현하지 않는다. 미지원 시 원고가 사라지거나 조작을 막지 않고 쪽번호 없이 읽을 수 있어야 한다. |
| 목차의 장 이동 링크 | 앱이 만든 목차 항목을 해당 장의 내부 `#id`로 연결하는 것과 목차에 실제 쪽수를 계산해 넣는 것은 다른 기능이다. PDF 내부 링크 보존·도착 장은 실제 생성 PDF에서 별도로 검사해야 한다. 위 `@page` BCD는 PDF 링크나 자동 목차 쪽수의 지원 증거가 아니다. |
| 자동 목차 쪽수·각주·전문 조판 | 일반 `counter()`의 지원만으로 목적지의 인쇄 쪽수를 구하는 `target-counter()`까지 지원된다고 추정하지 않는다. Vivliostyle 공식 기능에는 교차 참조가 명시돼 있지만 이번 기본 브라우저 출력에서의 자동 목차 쪽수는 미확인이다. 양면 제본 배치·재단선·도련·출판용 파일 규격은 별도 범위다. MDN은 native 도련·재단선 지정이 아직 브라우저에서 지원되지 않는다고 설명한다. |

착수 시 기존 인쇄는 `iframe.srcdoc`를 사용했다. [MDN iframe 설명과 예제](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe#embedding_source_code_in_an_iframe)는 `about:srcdoc`의 상대 URL 기준이 부모 문서이며, 내부 이동에는 `about:srcdoc#...`처럼 목적지를 명시해야 한다고 설명한다. 따라서 독립 HTML에서 `#장ID`가 동작했다는 결과를 실제 srcdoc 인쇄의 PDF 내부 링크 성공으로 대신하지 않는다. 이번 구현은 `base-uri 'none'` 경계를 유지하면서 미리보기·인쇄를 Blob 문서로 바꿔 같은 문서의 fragment를 사용한다. 실제 출력 경로에서 링크가 앱 주소·외부 주소가 아닌 해당 장으로 향하는지는 별도로 검증한다.

조판 라이브러리가 브라우저 차이를 모두 없애는 것도 아니다. Vivliostyle의 해당 태그 [지원 문서](https://github.com/vivliostyle/vivliostyle.js/blob/v2.45.2/docs/supported-css-features.md)는 Safari/WebKit의 중첩 다단과 페이지 분할 차이를 명시한다. Paged.js의 Chromium 기반 specs를 실제 iPad·iPhone 검증으로 대신하지 않는다. iPad의 Chrome이라는 이름만으로 데스크톱 Chromium과 같은 인쇄 지원이라고 판단하지 않는다. 이번 조사에는 실제 Mac·iPad·iPhone·Files·OS 인쇄 창 검증이 없다.

### 해도의 선택과 바꿀 조건

**새 의존성 없이 현재 책 출력 모델과 native CSS를 재사용한다.** 독자용으로 담을 항목과 출처의 포함 범위는 앱에서 명시적으로 결정하고, 원고 텍스트나 원문을 HTML/Markdown으로 실행하지 않는다. 내부 목차 링크를 추가하더라도 원문 사이트·이미지·외부 글꼴을 자동으로 요청하는 통로로 넓히지 않는다. 현재 저장·백업·회고·개정본을 바꾸거나 독자용 출력을 공개 사본으로 전환하지 않는다.

Paged.js/Vivliostyle 직접 도입은 패키지 크기뿐 아니라 **조판 스크립트의 실행 위치, DOM 분할 후 원고·출처 순서, 계정 전환 취소, 폰트 준비, 메모리·인쇄 완료 경계**를 다시 검증해야 한다. 지금 필요한 기본 판형·문단·장 나눔에 이 비용을 먼저 추가할 이유는 없다. 실제 원고에서 자동 목차 쪽번호·각주·양면 조판이 필수로 드러나면 두 후보의 동일 한글 원고 출력을 직접 비교하고 결정한다.

이 절은 공식 자료 조사와 선택 근거다. 조사 뒤 수행한 새 독자용 화면·PDF 검증은 [책자 검토](../design-review/book-edition.md)에 별도로 기록했다. 기존 7쪽 PDF 검사나 라이브러리의 지원 표로 새 출력을 대신하지 않는다. 라이브러리·폰트 설치, 외부 AI, 운영 SQL·계정 자료·병합·배포 작업은 수행하지 않았다.

## 선택 자료의 읽기 관점 — 2026-10-11

기존 Taguette/Hypothesis 비교와 PR #63의 독립 시제품을 실제 회고 자료의 **읽기 전용 근거 보기**에 적용한다. PyPI Taguette 1.5.2(BSD-3-Clause), npm Hypothesis client 1.1766.0(BSD-2-Clause)의 공식 최신 배포 메타데이터를 다시 확인했다. 위의 Hypothesis **h 서버**와 **client 패키지**는 다른 구성 요소이며 버전을 혼용하지 않는다. 라이선스·공개 권고 검토는 앞선 비교 범위를 이어가며 새로운 패키지를 설치하거나 코드를 가져오지 않았다.

채택한 것은 사용자 묶음과 인용을 분리하고 원문으로 돌아가는 방식이다. 이번 관심은 실제 사용자 묶음, 질문은 물음표 구절의 기계적 추출, 변화는 사용자가 고른 두 글의 비교다. 의미 분석·자동 군집·외부 AI가 아니므로 Python 분석 서버나 주석 서비스가 필요하지 않다. `Reflection.chronology`, 정확 버전 sourceRow, 기존 원문 선택 복원, 공용 UI 토큰을 재사용한다. 새 모듈은 이 읽기 계산과 표시만 담당하며 저장 스키마·SQL·공개 API를 추가하지 않는다.

[구현·한계·Local 통합](../design-review/reflection-lenses.md). 참고 출처: [Taguette PyPI](https://pypi.org/project/taguette/), [Taguette 공식 저장소](https://gitlab.com/remram44/taguette), [Hypothesis client](https://github.com/hypothesis/client), [npm 공식 메타데이터](https://registry.npmjs.org/hypothesis/latest).

## 2026-10-12 · 컬렉션 실제 저장

- 기존 동봉 [idb 8.0.3](https://github.com/jakearchibald/idb/tree/v8.0.3), ISC를 재사용한다. [npm 공식 latest](https://registry.npmjs.org/idb/latest)는 확인 시 8.0.4/ISC. GitHub 저장소는 archived=false, pushed_at=2026-10-06이며 공개 repository security-advisories 응답은 빈 목록이었다. 공개 알림 부재를 보안 보증으로 해석하지 않는다. GitHub latest-release API는 404라 배포 확인에는 npm을 사용했다.
- [8.0.3…8.0.4 공식 비교](https://github.com/jakearchibald/idb/compare/v8.0.3...v8.0.4)는 NaN 읽기 수정과 바이트 절약이다. 이번 컬렉션은 JSON 가능한 문자열·유한 revision 등만 허용하며 NaN을 보관하지 않는다. 공통 저장소 라이브러리 교체를 이번 기능과 섞지 않고 기존 검증된 배포본을 유지한다.
- 새 DB 라이브러리보다 기존 계정 소유권·원자 트랜잭션·BroadcastChannel 계약 재사용이 적합하다. 새 의존성과 DB 버전/운영 SQL은 없다. 자체 구현은 해도 컬렉션의 유형 검증·충돌/백업 의미·UI에 한정한다. [설계와 유지 범위](../design-review/collection-library.md).

## 2026-10-12 — 컬렉션 공개 주소 메타데이터

- GitHub 공식 [CORS 문서](https://docs.github.com/en/rest/using-the-rest-api/using-cors-and-jsonp-to-make-cross-origin-requests)는 [공식 docs 저장소 원문](https://github.com/github/docs/blob/main/content/rest/using-the-rest-api/using-cors-and-jsonp-to-make-cross-origin-requests.md)으로 확인했다(문서 사이트 직접 접속은 환경 차단). 공개 REST `/repos/{owner}/{repo}`를 자격 증명 없이 사용한다. 실제 API HTTP 200/ACAO `*`와 Linux Chromium 앱 어댑터 성공을 확인했다. 비인증 rate limit/403/429/404, 이름 변경 리디렉션을 수동 입력으로 복구한다. 지속 캐시나 자동 재조회는 없다.
- [oEmbed 레지스트리 YouTube 항목](https://github.com/iamcal/oembed/blob/master/providers/youtube.yml)은 공식 배포 소스의 `https://www.youtube.com/oembed` 등록을 확인했다. 레지스트리 저장소는 MIT, archived=false, 당시 pushed_at=2026-10-10. 라이브러리 런타임을 배포하지 않는 데이터/규격 참고다. 등록된 playlist 전체를 지원한다고 표시하지 않고 단일 영상만 정규화한다. 환경에서 YouTube HTTP 연결은 프록시 403으로 실패했으므로 CORS/실서비스 성공은 Local 확인으로 남긴다. 원격 HTML/iframe/이미지는 사용하지 않는다.
- 범용 Open Graph/메타데이터 스크래퍼는 임의 사이트 서버 조회·비밀 키·프록시·추가 의존성과 유지보수가 필요하다. 현재 정적 Pages의 두 제공자 읽기에 맞지 않아 도입하지 않는다. 기존 DOM/저장 모델과 네이티브 fetch/URL/AbortController를 재사용한 약 60줄의 어댑터를 선택했다. 외부 코드를 복사하거나 새 패키지를 설치하지 않았으므로 새 런타임 버전/라이선스 등록은 없다.
- 검토를 바꿀 조건: 대상 사이트 확대, 인증 필요 API, 법적 근거를 갖춘 이미지 표시/캐시 요구. 그때 공식 배포/라이선스/유지보수/보안 권고와 제공자 약관을 다시 비교한다. 이번 조회를 작품 이미지 재사용 권한이나 아티스트 확정 근거로 삼지 않는다.

## 2026-10-13 — 출처에서 연결하는 책 표지·영상 썸네일

- [Open Library](https://github.com/internetarchive/openlibrary)의 공식 master `4df22ff68db5d6544b865131dc449c8ef6a59351`과 커버 서버 [ASGI/CORS](https://github.com/internetarchive/openlibrary/blob/4df22ff68db5d6544b865131dc449c8ef6a59351/openlibrary/coverstore/asgi_app.py), [조회 구현](https://github.com/internetarchive/openlibrary/blob/4df22ff68db5d6544b865131dc449c8ef6a59351/openlibrary/coverstore/code.py), [실서비스 검사](https://github.com/internetarchive/openlibrary/blob/4df22ff68db5d6544b865131dc449c8ef6a59351/tests/integration/test_coverstore_prod.py), [실제 책 표지 템플릿](https://github.com/internetarchive/openlibrary/blob/4df22ff68db5d6544b865131dc449c8ef6a59351/openlibrary/templates/covers/book_cover.html)을 참고했다. repo archived=false, pushed_at=2026-10-12T20:40:53Z, 코드 라이선스 AGPL-3.0. 서버 서비스의 공식 현재 소스를 API 근거로 확인했으며 SDK 버전을 설치한 것이 아니다. 문서 사이트/실제 이미지에는 환경 403으로 접근하지 못했다.
- 커버 API는 ISBN/edition과 M 크기, `default=false`를 사용한다. 서버의 `Access-Control-Allow-Origin:*`, credentials=false와 이미지/404 분기를 확인했다. 배포된 서버가 그 소스와 동일한지는 실 HTTP로 확인하지 못했으므로 라이브 CORS 성공으로 보고하지 않는다. 원본 비율 유지와 없음 상태를 채택하고 서버 코드를 복사하지 않았다. 코드 라이선스를 도서 표지 이미지의 재배포 허가로 해석하지 않는다.
- 공개 보안 권고 API에서 5건을 확인했다: GHSA-f93m-7x4r-g296(SQL injection), GHSA-ghv9-wx77-wg5v(stored XSS), GHSA-mcjc-2c93-3r8c·GHSA-22xr-xvw5-m2r9(login redirect), GHSA-jcxx-2953-qvvw(cover upload SSRF). 이 서버를 설치하거나 로그인·업로드 endpoint를 호출하지 않는다. 고정 커버 GET과 검증된 식별자만 사용하며 제공자 보안 감사를 대신했다고 주장하지 않는다.
- YouTube는 앞 절의 oEmbed를 재사용해 응답이 제공한 동일 영상의 `i.ytimg.com/vi/<id>/*.jpg`만 허용한다. 임의 `thumbnail_url`, 다른 영상, 쿼리·HTML/iframe은 사용하지 않는다. 썸네일은 영상 식별을 위한 비공개 표시이며 음악 앨범 표지나 원저작자 확정 근거로 쓰지 않는다. 실서비스 조회·이미지는 여전히 Local 확인 사항이다.
- 선택: 네이티브 Image/IntersectionObserver/AbortController + 기존 컬렉션 URL. 이미지 라이브러리/임의 URL 프록시/이미지 파일 저장은 필요하지 않아 추가하지 않았다. 서비스워커·백업 형식을 늘리지 않고 이미지 캐시/미리보기만 화면 수명에 둔다. 기존 모듈 재사용으로 컬렉션 저장 v1/backup v1을 유지한다. 향후 이미지 편집·실제 오프라인 표지·공개 재사용·음악/영화/작품 제공자가 필요해질 때 라이선스·인증·유지 비용을 다시 비교한다.

### 2026-10-12 · 컬렉션 선택창

Radix Dialog 공식 npm 배포 1.3.1 / MIT와 최신 유지보수 변경을 확인했다. React 기반 도입 비용 때문에 설치하지 않고 native dialog·기존 조회/저장 모듈을 재사용한다. [비교 근거·출처·검증](../design-review/collection-picker.md)을 참고한다.

### 2026-10-12 — 내 페이지 작성과 구조화된 첨부

공식 npm `@radix-ui/react-dialog` 1.3.1/MIT와 공식 저장소 Dialog 변경 `925c88b773bb32aecf1b52a296a1a21ba7a720b9`를 다시 확인했다. 선택창은 선행 native dialog를 재사용하고 plain textarea·공통 아이콘·기존 IndexedDB CAS로 작성→첨부→피드를 구현했다. React/새 편집기/HTML 파서 도입은 필요한 행동에 비해 런타임·빌드·마이그레이션 비용이 커 채택하지 않았다. 새 앱 의존성은 없다. 자세한 [출처·선택 이유·검증](../design-review/page-composer.md)을 따른다.

## 2026-10-12 · 페이지 피드의 표지·영상

- 공식 [lite-youtube-embed v0.3.4](https://github.com/paulirish/lite-youtube-embed/releases/tag/v0.3.4), 2025-11-10 배포를 GitHub releases API로 확인했다. [LICENSE](https://github.com/paulirish/lite-youtube-embed/blob/v0.3.4/LICENSE)의 실제 본문은 **Apache-2.0**이며 API의 `NOASSERTION`을 라이선스 부재로 해석하지 않는다. 최근 src 변경 `46977648f019187075c463dfad63e1b033a7d52c`(2025-11-10) 확인. 공개 security-advisories API 응답은 빈 배열이었다. 이것이 알려지지 않은 취약점 부재를 증명하지는 않는다.
- 눌러야 iframe을 만드는 구성을 참고했다. 공식 소스는 hover/focus 시 preconnect, 기본 autoplay, 일부 환경의 별도 IFrame API 로딩을 포함한다. 해도의 외부 연결 기본 꺼짐, 재생 자동 시작 없음, 계정/화면 종료 시 해제 계약에는 **기존 CollectionMedia + native dialog를 연결하는 작은 PageMedia 어댑터**가 적합했다. 소스 복사·패키지 도입은 없다. iframe lifecycle과 제공자 변경을 유지 관리하는 비용은 남는다.
- 공식 [YouTube player parameters](https://developers.google.com/youtube/player_parameters)의 `autoplay=0`, `playsinline=1`, 기본 JS API 비활성 계약을 확인했다. iframe은 고정된 youtube-nocookie.com 호스트와 검증한 영상 ID만 사용한다. 별도 iframe API·자동 재생·외부 SDK는 없다. `strict-origin-when-cross-origin`으로 페이지의 개인 경로/쿼리 대신 출처 origin만 전달한다. no-cookie 호스트는 무전송을 의미하지 않으므로 클릭 전 연결 안내를 유지한다.
- 실제 사이트의 밀집 피드와 매체별 형태라는 기존 비교 방향은 유지하되, 음악 링크의 YouTube 영상을 실제 앨범 표지로 가장하지 않는다. [구현·한계·시각 근거](../design-review/profile-feed-media.md).


## 통합 비공개 검색 — 2026-10-13 UTC

공식 npm `latest` 메타데이터, 해당 버전 LICENSE, GitHub 저장소 상태와 공개 보안 권고 API를 확인했다. 새 의존성은 추가하지 않았다.

| 후보 | 확인한 배포·라이선스 | 유지보수·보안 확인 | 이번 선택 |
| --- | --- | --- | --- |
| [MiniSearch](https://github.com/lucaong/minisearch) | [7.2.0 공식 배포](https://registry.npmjs.org/minisearch/latest), [태그 LICENSE.txt](https://github.com/lucaong/minisearch/blob/v7.2.0/LICENSE.txt), MIT | archived=false, 마지막 push 2025-09-16. 공개 저장소 security-advisories 응답 0건 | 인덱싱·접두/퍼지 검색은 유용하지만 이번 정확 문자·버전별 원문 위치 검색에 인덱스 갱신 계약을 추가할 이유가 부족해 미도입 |
| [Fuse.js](https://github.com/krisk/Fuse) | [7.5.0 공식 배포](https://registry.npmjs.org/fuse.js/latest), [태그 LICENSE](https://github.com/krisk/Fuse/blob/v7.5.0/LICENSE), Apache-2.0 | archived=false, 마지막 push 2026-08-09. 공개 저장소 security-advisories 응답 0건 | 유사어 순위는 기본 문자 그대로 검색과 의미가 달라 미도입 |
| 기존 `Core.searchSources` / `searchPattern` | 저장소 구현 재사용 | 기존 정확 버전·한글 공백·UTF-16 위치 검사에 신규 교차 저장소 검사를 추가 | 채택. 원문을 바꾸지 않고 저장한 페이지·컬렉션 필드와 결과 식별자만 읽기 전용으로 묶음 |

권고 0건은 취약점 부재의 증명이 아니며 비공개 권고·전이 의존성을 감사한 결과도 아니다. 이번 코드는 외부 코드를 복사하거나 배포하지 않는다. 직접 유지할 범위는 저장소별 필드 투영, 종류별 제한 표시, 정확 항목 열기와 실패·계정/작업공간 변경 처리다. 검색 시 전체 로컬 자료를 읽는 방식의 대규모 성능은 미검증이다. 실제 자료에서 입력 지연이 확인되면 동일 익명 표본의 시간·메모리를 측정한 뒤 지연 실행/worker/인덱스를 비교한다. 인덱스만 추가하고 계정 삭제·변경에 남는 사본을 만들지 않는다.


## 입력·활용 품질 묶음 — 2026-10-13 KST

파일 한 건의 읽기 실패를 성공한 다른 초안과 분리해 다시 선택하는 요구다. 공식 npm `latest` 배포 tarball의 integrity를 검증하고 동봉 LICENSE를 읽었다. 비교만 수행했고 다운로드 코드를 실행하거나 앱에 설치하지 않았다.

| 후보 | 확인한 공식 배포·유지 상태 | 라이선스·공개 보안 권고 | 선택 |
| --- | --- | --- | --- |
| [Uppy Core](https://github.com/transloadit/uppy) | [@uppy/core 6.2.0](https://registry.npmjs.org/@uppy/core/latest), archived=false, push 2026-10-12 | 동봉 MIT. 저장소 공개 권고 1건: [GHSA-6g8p-fj8f-2wqf](https://github.com/transloadit/uppy/security/advisories/GHSA-6g8p-fj8f-2wqf)는 별도 `@uppy/companion <7.0.2`의 SSRF/OAuth redirect이며 Core 취약점으로 일반화하지 않음 | 대규모 업로드/제공자 플러그인에는 유용하나 현재 로컬 TXT/MD 검토·CAS와 별도 상태 계층을 만들 이유가 없어 미도입 |
| [FilePond](https://github.com/pqina/filepond) | [4.32.12](https://registry.npmjs.org/filepond/latest), archived=false, push 2026-10-02 | 동봉 MIT. 저장소 공개 security-advisories 응답 0건 | 업로드/미디어 처리 UI보다 현재 파일 목록과 성공 초안 보존이 우선이므로 미도입 |
| 기존 File 입력·TextDecoder·검토초안 CAS | 현재 앱의 파일 선택/용량/UTF-8 처리와 IndexedDB 저장 | 원문 바이트/텍스트 구별, 입력 실패/중단/계정 변경을 브라우저로 재검증 | 채택. 최초 선택과 한 행 재선택이 같은 읽기 함수를 재사용 |

공개 권고 수는 전체 취약점 부재나 전이 의존성 감사가 아니다. MiniSearch/Fuse의 당일 공식 배포 비교는 위 통합 검색 절을 재사용했으며 이번에는 측정한 중복 순회를 제거하고 한 화면 세션의 결과만 재사용했다. 회고 활용은 기존 PagePosts·파일 출력·공통 아이콘/버튼을 재배치했다. 새로운 저장소·편집기·업로드 서버·의존성은 없다.

## 이름으로 책·프로젝트 찾기 — 2026-10-13

기존 `CollectionMetadata`의 제한된 JSON 요청과 native dialog/평문 행/수정 폼을 재사용했다. 새 런타임 패키지·서버·저장 구조는 추가하지 않는다.

| 공식 출처와 확인 | 선택과 한계 |
| --- | --- |
| [Open Library Search API](https://openlibrary.org/dev/docs/api/search), [사용 지침](https://openlibrary.org/developers/api), [데이터 권리 안내](https://openlibrary.org/developers/licensing) 모두 HTTP 200 확인. `/search.json`의 `key,title,author_name,first_publish_year`, `limit=6` 사용 | 사람의 명시적 책 찾기에 한정. 입력마다 요청·대량 수집·계정 연결 없음. 작품 ID를 사용하며 특정 판본·번역·표지로 추정하지 않는다. 데이터 권리 안내는 Internet Archive가 새 권리를 주장하지 않지만 기여분·관할에 기존 권리가 있을 수 있다고 명시한다. 이를 CC0 또는 모든 콘텐츠의 자유 이용으로 확대하지 않는다. 제목·저자·원천 링크만 사용하며 본문·표지는 가져오지 않는다. |
| [Open Library 공식 소스](https://github.com/internetarchive/openlibrary/tree/510e39f1d3d39bb5ab2191e6e5678bc7aeba5922), [LICENSE](https://github.com/internetarchive/openlibrary/blob/510e39f1d3d39bb5ab2191e6e5678bc7aeba5922/LICENSE): AGPL-3.0. 저장소 미보관, 최신 push 2026-10-13. 확인한 master SHA를 고정하며 이를 안정 릴리스라고 부르지 않는다. | 코드 설치/복사 없이 공식 API만 사용. 대규모 자체 호스팅은 현재 정적 앱의 요구와 맞지 않는다. |
| [GitHub 검색 API 공식 문서](https://github.com/github/docs/blob/main/content/rest/search/search.md), [Octokit REST v22.0.1](https://github.com/octokit/rest.js/releases/tag/v22.0.1) 2025-10-31, [MIT LICENSE](https://github.com/octokit/rest.js/blob/v22.0.1/LICENSE). 미보관, 최신 push 2026-10-13 | 공개 저장소 검색 1개 endpoint 때문에 전체 SDK를 새로 넣지 않는다. 기존 fetch/AbortController/64KiB 응답 제한 재사용. `private:false`와 정규화된 저장소 경로 확인. 소유자와 저자/아티스트를 혼동하지 않는다. |

Open Library 기본 비식별 요청 제한은 초당 1회, GitHub 비인증 검색은 분당 10회다. 앱은 각각 최소 1.1초/6.1초 간격, 한 선택창에서 최대 12개 검색 응답 재사용, 자동 재시도 없음으로 요청을 줄인다. 앱 차원의 간격이 여러 탭·공유 IP의 제공자 제한을 보장하지는 않으므로 403/429는 직접 입력 또는 나중에 재시도로 복구한다. 브라우저 User-Agent에 임의 연락처를 넣거나 고식별 한도를 주장하지 않는다. 향후 빈번한 공용 서비스 사용은 Open Library 앱 등록·운영 용량 정책을 다시 확인한다.

[Open Library 공개 권고](https://api.github.com/repos/internetarchive/openlibrary/security-advisories)에는 조회 시 5건(SQL injection, stored XSS, 두 open redirect, cover upload SSRF), [Octokit REST 공개 권고](https://api.github.com/repos/octokit/rest.js/security-advisories)는 0건이었다. 이는 공개 목록 결과이며 서비스/의존성 전체의 무결성 보증이 아니다. 제공자 HTML·임의 응답 URL·이미지·계정 코드를 실행하지 않고, 제한된 JSON을 `textContent`로 표시하며 정해진 HTTPS API만 호출한다.

실제 Linux Chromium에서 앱 어댑터로 Open Library `채식주의자` 후보 1개(저자 `Han Kang`, 작품 ID `OL17334243W`), GitHub `idb` 후보 6개를 받았다. 익명 공개 검색만 수행했으며 실계정/개인 글 전송 없음. 한국어 검색 품질·판본 완전성을 이 두 검색으로 일반화하지 않는다. [실행 증거](../design-review/evidence/taste-writing/live-providers.json).

## 판본·컬렉션 재사용과 다음 제공자 — 2026-10-14 KST

[Open Library 공식 Books 문서](https://openlibrary.org/dev/docs/api/books)의 작품별 `/editions.json`을 직접 읽고 실제 브라우저에서 확인했다. #77의 라이선스·정책 검토를 재사용하며 기존 제한 JSON fetch에 판본 투영만 추가했다. 작품에 속한 판본인지 `works`로 확인하고 저자·번역자 이름을 추정하지 않는다. 작품/판본의 식별자가 달라 동일 제목 자동 병합은 부적절하므로, 컬렉션 보관은 기존 모델·CAS의 정확 출처 일치 규칙을 사용했다. 새 SDK·런타임·저장 스키마 없음.

영화·예술 작품·인물의 공식 소스·현재 릴리스/유지보수·라이선스와 실제로 확인하지 못한 조건은 [후속 제공자 비교](../design-review/taste-provider-expansion.md)에 정리했다. AIC 서버 코드를 설치하는 대신 기존 명시적 후보 검토를 재사용하는 방향을 우선한다. 차단된 API/약관 확인이나 한국어 검색 실험은 완료로 표현하지 않는다.

## 책 검색 다음 결과와 한국어판 — 2026-10-14

[Open Library Search API 공식 문서](https://openlibrary.org/dev/docs/api/search)의 `page`, `language:kor`, `editions`와 선택 필드를 직접 확인했다. 언어 순위 힌트 `lang`과 필터를 구분하고, 하위 판본은 현재 대표 한 개만 반환한다는 제한을 UI에 표시한다. 기존 #77~#78의 공식 소스·라이선스 검토와 제한 JSON 어댑터를 재사용했으며 새 패키지/런타임/서버를 도입하지 않았다. [구현과 실제 한글/원어 검색 6개 비교](../design-review/book-search-navigation.md)에 채택 이유·정확 판본·누락 한계를 기록했다. 외부 검색 라이브러리는 제공자 색인 누락을 해결하지 못해 추가하지 않았다.

## 작품 출처의 수동 검토 — 2026-10-14

후속 [작품 메타데이터 연결](../design-review/artwork-metadata-selection.md)에서는 현재 공식 API의 메타데이터 라이선스/통합 안내와 실제 CORS·앱 흐름을 근거로 REST 조회를 진행했다. 공식 데이터 저장소는 메타데이터와 이미지/미디어 라이선스를 구분한다. 기존 native fetch/제한 JSON·명시 선택·CAS를 재사용했고 서버 코드·wrapper·SDK는 도입하지 않았다. 이미지·설명문과 약관 전체 본문 확인 완료는 범위에 포함하지 않는다. 아래 수동 단계의 미연결 설명은 당시 이력이다.

시카고 미술관의 [공식 API 문서 원본](https://github.com/art-institute-of-chicago/data-aggregator/blob/780e6c86025d5f80387dac7574d0f056bf26ff1a/docs/.sections/preface.md)에 있는 작품 링크 형식을 참고했다. [이전 제공자 검토](../design-review/taste-provider-expansion.md)의 소스/라이선스 범위를 유지하고 기존 CollectionPicker·Share.safeURL·수동 폼을 재사용했다. URL 식별에 SDK·서버 전체 도입은 필요하지 않다. 실제 API/현재 약관은 환경 접근 적용 후 확인해야 하므로 자동 검색이나 이미지 연결은 추가하지 않았다. [구현·검증·외부 조건](../design-review/artwork-reference.md).

## 2026-10-14 내 페이지 초안 선택 복구 재사용

새 기반 모듈이나 의존성을 도입하는 작업이 아니다. 기존 `PagePosts`의 엄격 검증·평문 `PagePostsView`·선택창의 네이티브 dialog/CSS와 이미 동봉한 idb 8.0.3(ISC)의 저장 트랜잭션/CAS를 확장했다. 별도 파일 파서·모달·저장 라이브러리 도입은 이 작은 v1 JSON 선택 복구에 불필요하며 설치·버전·스키마 유지 비용을 늘린다. 라이브러리 코드를 새로 복사하거나 라이선스 조건을 바꾸지 않았다. 기존 [idb 트랜잭션 완료 계약](https://github.com/jakearchibald/idb/blob/v8.0.3/README.md)을 재사용하고 새 저장 구조가 필요해질 때 최신 릴리스·권고를 다시 조사한다. [구현·실패/경합·파일 재사용 검증](../design-review/page-draft-recovery.md).

## 2026-10-14 초안 충돌 비교 확장

#84의 PageComposer 미리보기/명시 복원·PagePosts 검증과 기존 idb 8.0.3 트랜잭션/CAS를 다시 사용했다. 비교 기준은 실제 성공 payload이며 미변경 자료의 재추가나 일부 변경 누락을 막는 도메인 규칙만 추가했다. 저장 엔진·파서·모달 라이브러리·스키마를 새로 도입하지 않으므로 새로운 패키지 선정/설치가 필요하지 않다. [결정·실패/경합·저장 중 입력 검수](../design-review/page-draft-conflict.md).

## 2026-10-14 영역별 9칸 구성

공식 GitHub API로 현재 [GridStack v14.0.0](https://github.com/gridstack/gridstack.js/releases/tag/v14.0.0)(2026-09-21 릴리스, MIT)와 [idb v8.0.4](https://github.com/jakearchibald/idb/tree/v8.0.4)(ISC)를 확인했다. 양 저장소의 공개 security-advisories 응답은 빈 배열이었다. 비공개 권고나 전체 의존성 감사 완료를 뜻하지 않는다. idb는 GitHub releases/latest가 없으므로 공식 tags·package 및 [8.0.3 대비 차이](https://github.com/jakearchibald/idb/compare/v8.0.3...v8.0.4)를 확인했다. NaN 값 읽기 수정이며 이번 데이터는 엄격한 문자열/배열/객체와 safe integer revision이다. 동봉한 8.0.3의 기존 트랜잭션 완료 계약을 재사용하고 이번 기능에서 vendor 업그레이드 범위를 넓히지 않는다.

GridStack 직접 도입은 드래그/가변 크기 대시보드에 적합하다. 이번의 고정 3×3·최대 9개·키보드/터치 동등한 선택과 버튼 순서 변경에는 CSS Grid/native input을 쓰는 편이 요구를 작게 유지한다. 배치 아이디어만 참고하고 라이브러리 코드는 복사하지 않았다. 자체 구현은 저장 snapshot/계정 CAS/복구 규칙이며, 기존 CollectionPicker·PagePosts.attachment·PagePostsView·idb 저장 엔진을 재사용한다. 새 패키지·네트워크 SDK·프레임워크는 없다. [선택 근거·복구·검증](../design-review/nine-board.md).

## 2026-10-14 9칸 구성의 선택 파일 복구

기존 v1 parser/backup/copies와 idb 8.0.3의 트랜잭션 완료·CAS를 확장했다. 구성 내용의 정확한 중복 표시와 native checkbox/details만 추가하고, 초안 선택 복구의 기본 미선택/명시 복사 원칙을 재사용한다. 위 공식 릴리스/라이선스 확인과 GridStack 미도입 근거를 유지한다. 새로운 기반 모듈·외부 파서·파일/모달 라이브러리는 도입하지 않았다. [현재/전체 범위·선택·경합 계약](../design-review/nine-board-selective-recovery.md).

## 저장한 9칸 구성의 검색 확장 — 2026-10-14 UTC

새 엔진 대신 기존 `UnifiedSearch`의 읽기 전용 필드 투영·`Core.findSearchText`·저장소 구독·왕복 탐색을 재사용한다. 이날 npm 공식 registry의 최신판은 Fuse.js 7.5.0(게시 2026-07-13, Apache-2.0), MiniSearch 7.2.0(2025-09-16, MIT)으로 기존 고정 태그 LICENSE/README 검토와 같았다. 공식 GitHub 저장소는 모두 archived=false, 최근 pushed_at은 각각 2026-08-09/2025-09-16이며 공개 security-advisories 목록은 각각 0개였다. 이것을 전체 취약점 부재로 해석하지 않는다. 출처: [Fuse npm](https://registry.npmjs.org/fuse.js), [MiniSearch npm](https://registry.npmjs.org/minisearch), [Fuse 저장소](https://github.com/krisk/Fuse), [MiniSearch 저장소](https://github.com/lucaong/minisearch).

도입 후보의 fuzzy/token 인덱스는 정확한 문자열 검색·계정/공간 폐기·저장본 재읽기·동일 항목 확인을 대신하지 못한다. 이번에는 이미 검증한 구현에 구성·영역·항목 필드만 더한다. 직접 유지할 부분은 작은 투영과 안정된 ID/정확 항목 스냅샷 확인이다. 실제 자료량에서 반복 검색 지연이나 오타 검색 요구가 확인되면 엔진 비교를 재개한다. 새 의존성·인덱스 저장·검색어 전송은 추가하지 않는다.

## 사진 글 편집·원본 ZIP 보관 — 2026-10-15 KST

사용자 요구는 대량 사진 관리가 아닌 블로그처럼 글과 사진을 편하게 편집·읽고 원본 해상도를 보존하는 것이다. 직접 contenteditable/선택·IME·실행 취소 엔진을 새로 만드는 대신 **Quill 2.0.3(BSD-3-Clause)** 공식 일반 script 배포와 Snow CSS를 재사용했다. [npm](https://registry.npmjs.org/quill)의 latest/게시일(2024-11-30)과 [공식 최신 release v2.0.3](https://github.com/slab/quill/releases/tag/v2.0.3)을 대조했다. [저장소](https://github.com/slab/quill)는 archived=false, pushed_at=2025-07-25, 공개 security-advisories 목록 0개였다. 장기 지원이나 전체 취약점 부재의 증거로 해석하지 않는다. 공식 tarball의 LICENSE를 읽고 SHA-512 registry integrity를 대조한 뒤 dist/quill.js·quill.snow.css만 vendor에 보관했다.

사진을 base64 JSON에 넣거나 ZIP 엔진을 직접 만드는 대안 대신 **fflate 0.8.3(MIT)**의 공식 UMD를 재사용했다. [npm](https://registry.npmjs.org/fflate)의 latest/게시일(2026-05-16)과 [공식 release v0.8.3](https://github.com/101arrowz/fflate/releases/tag/v0.8.3)이 일치했고 저장소 archived=false, pushed_at=2026-05-16, 공개 advisories 0개였다. 배포본 LICENSE/registry SHA-512를 확인했다. ZIP은 원본을 level=0으로 담으며 이미지 재인코딩을 하지 않는다. 입력은 파일 수·펼친 크기·중복/경로·manifest 필드·사진 해시를 검사한다.

채택 이유: 정적 앱에 새 빌드/서버 없이 동봉·오프라인 사용 가능하며 기존 편집/저장 형식을 건드리지 않는다. 자체 유지 범위는 제한된 Delta 필드 검증, 원본 사진 embed, 계정/공간별 CAS, 읽기 DOM, 백업 새 사본 복원이다. 직접 구현한 rich-text 엔진은 선택/IME/undo 유지 비용 때문에 제외했다. 실제 Apple 한글/Files 체험과 보안 후속 권고는 적용 때 다시 확인한다. **선정 이유 보정:** Tiptap은 일반 JavaScript도 지원하며 기존 화면 전체나 앱 빌드를 반드시 바꿔야 하는 것은 아니다. 현재 교체 비용은 커스텀 사진 노드·배포 의존성·기존 Delta/ZIP 이관·저장/읽기 어댑터와 재검증에 있다. 아래 제품 비교로 근거를 보완했다.

## 블로그 편집기 제품·엔진 재비교 — 2026-10-15 KST

사용자 요청으로 Ghost/Koenig, 네이버 SmartEditor ONE/2, WordPress/Gutenberg, Tiptap, Editor.js/Image Tool, Quill, Lexical, TOAST UI Editor를 공식 기능·최신 배포·라이선스·유지보수·공개 보안 권고와 대조했다. [비교표·현재 부족한 흐름·선택을 바꿀 조건·출처](../design-review/blog-editor-comparison.md). 외부 제품의 동일 과제 실사용 비교는 하지 않았다.

Ghost와 ONE의 본문·사진 중심 흐름은 설계 참고, Quill은 현재 저장/복구 호환성을 유지하며 단기 사용, Tiptap 3.32.0(MIT)은 엔진 교체 비교의 우선 후보로 둔다. TOAST 저장소는 보관 상태, SmartEditor2는 ONE과 다른 오래된 제품이므로 신규 직접 도입을 권하지 않는다. 옛 Koenig 저장소의 보관은 개발 중단이 아니라 Ghost/koenig로 이동한 결과다. 원본 화질은 엔진이 대신 보장하지 않으므로 원본 저장·표시·확대·ZIP 계약을 유지한다. 새 패키지/코드를 추가하지 않았으며, 먼저 두 작성 진입점·사진 설명 패널·긴 글 저장/읽기·실제 Apple 입력을 개선/검수할 대상으로 정했다.

후속 [글쓰기 흐름 개선](../design-review/blog-editor-flow.md)은 기존 Quill 2.0.3의 embed 갱신·Delta handler/history를 재사용해 설명 입력 DOM을 보존했다. 공식 고정 태그의 scroll/core 코드를 확인했다. UI 진입·수정일 피드·상단 저장만 연결하며 모델/ZIP/vendor 버전은 유지한다. 신규 라이브러리를 설치하거나 다른 편집기 코드를 복사하지 않았다.


## 글쓰기 개편 시안의 편집 엔진 재확인 — 2026-11-02 KST

[글쓰기·읽기 개편 시안](../design-review/write-read-redesign.md)의 Markdown 저장 + 블록 편집 가설을 확인하려고, 위 비교의 1순위인 Tiptap을 최신 배포로 다시 확인하고 임시 폴더에서 실험했다. 앱 코드는 바꾸지 않았다.

- **확인한 배포 (npm 공식 메타데이터, 확인일 2026-11-02):**
  - `@tiptap/core`·`@tiptap/markdown` 3.32.2: 2026-10-30 배포, MIT
  - 함께 설치한 53개 패키지: 모두 MIT, `npm audit` 0건
  - `@tiptap/markdown`은 marked ^17을 쓴다.
  - 「직접 글쓰기 — 기본 textarea와 편집기 비교」 절에 기록한 Tiptap 공개 권고는 3.30.4·3.30.5 패치 이후 판이다. 그 절이 적은 대로 영향 범위에 상한이 없으므로 안전을 보증하지는 않는다. GitHub 권고 목록은 이번에 다시 조회하지 못했다(실험 환경은 npm만 허용).
- **번들:** 공식 UMD가 없어 esbuild IIFE로 직접 묶었다. min 492,588B, gzip 156,167B다. 도입한다면 빌드 명령·lock·해시를 vendor 기록에 남긴다.
- **결과:**
  - 블록 편집, 실행 취소, 한글 조합 중 메뉴 억제(Chromium 모사), 블록을 넘는 선택은 기본 확장으로 동작했다.
  - Obsidian 형식(`[[ ]]`, 콜아웃, HTML 주석)을 왕복하려면 직접 만든 확장이 약 150줄 필요했다.
  - 상세 표와 채택 조건은 시안 문서의 「편집 엔진 실험」 절에 있다.
- **선택:** 후보 유지. 지금 Quill 저장을 바꾸지 않는다. 저장 형식을 정하는 Delta 왕복 실험과 실제 기기 입력 확인 뒤에 다시 판단한다.

## 같은 작성기의 첨부·보관·읽기 파일 — 2026-10-15 KST

같은 날의 위 공식 릴리스/라이선스/공개 권고 대조와 [편집기 비교](../design-review/blog-editor-comparison.md)를 재사용했다. Quill 2.0.3·fflate 0.8.3을 유지하며 새 엔진/패키지는 추가하지 않는다. 첨부는 기존 CollectionPicker·PagePosts.attachment/validateAttachments·PagePostsView를 작은 어댑터로 연결한다. 새 검색 SDK나 별도 첨부 데이터 모델은 기존 메타데이터 검토·출처·개인 메모 제외 규칙을 중복시키므로 도입하지 않았다.

사진 탐색은 이미 사용한 native dialog, 독립 읽기 HTML은 기존 안전한 읽기 DOM + native FileReader/Blob 다운로드를 재사용한다. HTML 생성기를 추가해도 계정 폐기·입력 보호·원본 바이트 계약을 대신하지 못한다. 직접 유지 범위는 v1/v2 검증·ZIP manifest 호환, 보관 CAS, 뷰어 URL 수명, 제한된 정적 스타일이다. HTML에서 편집/복원하지 않으므로 편집기 런타임을 동봉하지 않는다. 사용자 장면·파일 재사용·한계는 [검수 기록](../design-review/blog-writing-completion.md)에 둔다.

## Obsidian 보관함 전체 통합 — 2026-10-16 KST

기존 Core의 자료·해시·JSON 새 사본 복원과 Node/Git 표준 기능을 재사용한다. 새 Markdown 엔진·YAML 실행기·패키지는 도입하지 않는다. 공식 [Obsidian 내부 링크 문서](https://github.com/obsidianmd/obsidian-help/blob/master/en/Linking%20notes%20and%20files/Internal%20links.md)의 Wikilink/Markdown, URL 인코딩, 제목·블록 표현을 확인했다. Wikilink의 문자 `%`와 Markdown URL의 인코딩을 구분하고 원문은 바꾸지 않는다.

직접 도입 후보 [obsidian-export](https://github.com/zoni/obsidian-export)는 최신 공식 release `v25.3.0`(2025-03-25), 저장소 archived=false/pushed_at=2026-10-15, 공개 security-advisories 0개를 확인했다. GitHub의 SPDX는 NOASSERTION이며 LICENSE 원문은 재배포 조건 두 개와 특허 허여를 포함한다. 전체 취약점 부재를 뜻하지 않는다. 이 도구의 Obsidian→Markdown 변환은 유용하지만 이번의 불변 원문/정확 발췌 위치/기존 JSON 복원에는 본문 재작성이 필요하지 않다. 소스 코드를 복사하거나 실행 파일을 설치하지 않았다. 자체 유지 부분은 오프라인 경로/바이트 검증·보존 어댑터·제한된 노트 참조 스캐너이며 일반 Markdown 렌더러라고 표현하지 않는다. 복잡한 링크가 반복되면 원문과 참조 인덱스를 분리한 parser 도입을 다시 비교한다. [선택·보존·사용·검수](../design-review/obsidian-vault-integration.md).

같은 날의 검토 목록 갱신은 이 오프라인 어댑터에 감사 투영·중복 묶음·native details 기반 정적 읽기 보고서만 더한다. 기존 공식 표현/도구 비교를 유지하며 새 parser·패키지·네트워크 요청을 추가하지 않는다. 원문/연결을 바꾸지 않는 사유 분류와 명확한 경로 후보를 자체 유지하며, 실제 전체 파일 대조와 익명 HTML 재열기로 검증한다.

2026-10-17 연결 선택 도구도 기존 Core·native file API·fflate를 재사용한다. 공식 [fflate 최신 릴리스](https://github.com/101arrowz/fflate/releases/tag/v0.8.3)는 `v0.8.3`(2026-05-16), archived=false·동일 날짜 유지 이력·MIT·공개 security-advisories 0개를 GitHub API로 재확인했다. 전체 취약점 부재를 뜻하지 않는다. 기존 vendor를 그대로 쓰고 독립 도구 HTML에도 MIT 원문을 포함한다. 새 ZIP 엔진/프레임워크/DB와 원문 재작성 도구 도입 대신, 해도의 정확 버전/감사/선택 계약을 잇는 공유 어댑터만 자체 유지한다. 무압축 ZIP은 기존 사진 글 방식을 따르며, 큰 압축 작업/원격 서비스가 필요해지면 실측 후 다시 비교한다. [구현·검수](../design-review/obsidian-decisions.md).

## 선택한 글·근거의 비공개 이동 — 2026-10-18 KST

새 ZIP/저장 엔진 대신 동봉한 **fflate 0.8.3(MIT)**·**idb 8.0.3(ISC)**와 기존 PhotoPost·Blog.hydrate·Core·SourceReference·NineBoard 검증을 재사용한다. 라이브러리는 파일 압축과 트랜잭션을 담당하고, 선택 의존성의 최소 투영·정확 버전/구절 확인·새 사본 ID 매핑만 앱의 도메인 어댑터로 유지한다. 전체 계정 백업 엔진이나 CMS·프레임워크 교체는 이 요구의 선행 조건이 아니다. [제품·보존 계약](../design-review/preservation-portability.md)을 따른다.

ZIP 담당은 공식 [최신 릴리스 API](https://api.github.com/repos/101arrowz/fflate/releases/latest)에서 v0.8.3·2026-05-16 03:02:37 UTC, [저장소](https://api.github.com/repos/101arrowz/fflate)의 archived=false/disabled=false·2026-05-16 유지 이력을 확인했다. [고정 태그 LICENSE](https://github.com/101arrowz/fflate/blob/v0.8.3/LICENSE)는 MIT·Copyright 2026 Arjun Barrett이며 동봉 고지와 일치한다. 릴리스에는 Zip64 extra buffer over-read 수정이 명시돼 있다. 공개 security-advisories 재조회는 현재 GitHub 연결에서 지원하지 않는 endpoint로 실패했다. 이번에 권고 0건을 다시 확인했다거나 취약점 부재를 보증하지 않는다. 기존 level 0 ZIP과 고정 경로·파일 수/크기·UTF-8·사진 서명/해시/픽셀 검증을 유지하며 새 의존성을 설치하지 않는다.

담당자의 합성 DEFLATE 실험에서 중앙 헤더의 펼친 크기를 줄이면 fflate가 실제 내용의 접두 버퍼만 반환할 수 있음을 확인했다. 원래 압축된 JPEG·PNG·WebP를 몇 장 옮기는 이번 요구에는 새 형식을 stored 0 전용으로 제한한다. fflate는 ZIP 생성/읽기 엔진으로 유지하고, 그 전에 연속된 로컬 payload·중앙 목록·두 헤더의 경로/크기/CRC32를 실제 바이트와 대조한다. 일반 ZIP 지원이나 기존 ZIP 형식의 동작 변경은 아니다. 전체 메모리 방식의 256 MiB 상한을 실제 Apple 기기 처리 보장으로 표현하지 않는다.

저장 검토 담당은 공식 [npm latest](https://registry.npmjs.org/idb/latest)의 8.0.4/ISC와 [저장소](https://api.github.com/repos/jakearchibald/idb)의 archived=false/disabled=false·2026-10-06 유지 이력을 확인했다. 이번 공개 보안 권고 재조회 성공은 확인하지 않았다. 기존 8.0.3의 [LICENSE](https://github.com/jakearchibald/idb/blob/v8.0.3/LICENSE)와 [트랜잭션 문서](https://github.com/jakearchibald/idb/blob/v8.0.3/README.md#transaction-lifetime)를 직접 읽었다. 외부 await 중 트랜잭션이 자동 종료될 수 있으며 `tx.done`이 최종 커밋 완료의 신호다. 따라서 ZIP·사진/본문 해시 검증은 저장 전에 마치고, 기존 계정 범위/CAS/원자 트랜잭션 어댑터를 확장한다. 기존 저장소 전반의 vendor 업그레이드와 새 파일 복원 계약을 함께 바꾸지 않는다. 새 모듈의 실제 검사·실기·배포 결과는 위 구현 기록에서 별도로 보고한다.

## 원본 첨부·선택 갱신·9칸 PNG — 2026-10-18

- 원본 ZIP: 공식 fflate v0.8.3/MIT와 기존 ZIP 모듈을 비교했다. 원본 파트는 ZIP_STORED만 쓰므로 Blob.slice/CRC/SHA 기반 제한 읽기를 선택해 489 MB 전체 복사를 피한다. 임의 ZIP/ZIP64를 지원하지 않는다. [공식 출처·검증·한도](../design-review/original-attachments.md#구현-선택).
- 갱신: 공식 jsdiff v9.0.0/BSD-3-Clause·패치 파서 보안 권고와 archived diff-match-patch를 비교했다. 자동 패치가 필요 없으므로 기존 ObsidianPackage/Core/SHA/원자 사본 복원에 작은 경로 비교 어댑터만 더했다. [출처·선택을 바꿀 조건](../design-review/obsidian-update.md#오픈소스-선택과-반대-검토).
- PNG: 기존 NineBoard 모델과 브라우저 Canvas를 재사용해 별도 그래픽 의존성 없이 한 영역만 출력한다. 전체 편집 데이터는 기존 JSON/HTML이 보존한다. [범위·실패 복구](../design-review/nine-board-image.md).

## 여행 글 연재·모음 — 2026-10-18 KST

새 CMS나 편집기 라이브러리는 도입하지 않는다. 기존 PhotoPost/계정별 저장·파일 패키지/ShareRemote와 공개 목차를 재사용해 ‘선택한 저장 글 사본의 명시 순서’만 연결한다. 책의 장 원고·선택 자료 페이지/원문 묶음과 역할을 분리한다. [범위·반대 검토·검수](../design-review/blog-series.md#구현과-오픈소스-선택).

- Ghost: 공식 [latest release API](https://api.github.com/repos/TryGhost/Ghost/releases/latest)에서 v6.71.0(2026-10-15), [저장소](https://api.github.com/repos/TryGhost/Ghost) archived/disabled=false와 [MIT LICENSE](https://github.com/TryGhost/Ghost/blob/main/LICENSE)를 확인했다. [공식 Collections 문서 소스](https://github.com/TryGhost/docs/blob/main/themes/routing.mdx#collections)는 목록 URL과 글 URL 구조를 분리하지만 한 글이 한 collection에만 속한다. 주소/목록의 구분만 참고하며 우리 독립 다중 모음에 엔진을 직접 도입하지 않는다.
- WordPress Gutenberg: 공식 [latest release API](https://api.github.com/repos/WordPress/gutenberg/releases/latest)에서 v24.2.0(2026-10-14), [저장소](https://api.github.com/repos/WordPress/gutenberg) archived/disabled=false 확인. [LICENSE](https://github.com/WordPress/gutenberg/blob/trunk/LICENSE.md)의 프로젝트 GPL-2.0-or-later와 2021-04-15 이후 기여의 GPL/MPL 이중 라이선스 조건을 구분했다. [공식 Query Loop 소스 문서](https://github.com/WordPress/gutenberg/blob/trunk/packages/block-library/src/query/README.md)의 query/order/orderBy·목록·이동 분리는 참고하되 명시 사본 순서를 동적 날짜/조건 query로 대체하지 않는다. Gutenberg/React/PHP 또는 코드는 도입하지 않는다.

확인일은 2026-10-18 KST다. docs.ghost.org·wordpress.org 문서 사이트 직접 조회는 프록시 403이라 공식 GitHub 문서 소스를 읽었다. 공개 보안 권고 API는 현재 GitHub 도구의 endpoint 미지원으로 확인하지 못했으며 0건/보안 감사 통과라고 기록하지 않는다. 두 프로젝트는 설계 참고일 뿐 새 실행 의존성이 아니고 기존 vendor 업그레이드도 이번 모음과 함께 수행하지 않는다.

## 선택 영역의 공개 9칸 — 2026-10-18 KST

독립 오픈소스 검토 담당이 공식 [Muuri latest release API](https://api.github.com/repos/haltu/muuri/releases/latest), [HEAD 이력](https://api.github.com/repos/haltu/muuri/commits?per_page=1), [0.9.5 LICENSE](https://github.com/haltu/muuri/blob/0.9.5/LICENSE.md)·[README](https://github.com/haltu/muuri/blob/0.9.5/README.md)를 확인했다. 최신 배포는 0.9.5(2021-07-09 UTC), MIT이며 archived/disabled=false다. 저장소 pushed 2024-05-25와 기본 HEAD 219e008의 2022-09-14 문서 변경을 구분하며 최근 기능 릴리스로 표현하지 않는다.

Muuri는 임의 레이아웃·드래그/필터/정렬·worker·Web Animations와 추가 DOM 구조를 제공한다. 이번 고정 순서의 최대 9개 읽기에는 불필요하므로 코드/의존성을 도입하지 않는다. 기존 CSS Grid·NineBoard의 허용 필드 투영·항목 설명·ShareRemote와 접근 가능한 버튼/상세를 재사용한다. 향후 자유 배치나 실제 대규모 동적 갤러리가 필요해질 때 다시 비교한다. 공개 보안 권고는 현재 도구의 endpoint 미지원 및 공식 웹 API 접근 제한/429로 확인하지 못했다. 권고 0건·보안 감사 통과를 주장하지 않으며 우회/추가 설치를 하지 않았다. [제품·검수 범위](../design-review/nine-public.md)를 따른다.

## 홈의 서버 글 발견·정확 재개 — 2026-10-21

공식 [Supabase JS 최신 릴리스](https://api.github.com/repos/supabase/supabase-js/releases/latest)는 v2.118.0·2026-10-15이며, 동봉한 2.117.2(MIT)를 유지한다. [idb npm latest](https://registry.npmjs.org/idb/latest)는 8.0.4/ISC이며 기존 8.0.3/ISC를 유지한다. 두 저장소의 공개 [SDK 보안 권고](https://api.github.com/repos/supabase/supabase-js/security-advisories)·[idb 보안 권고](https://api.github.com/repos/jakearchibald/idb/security-advisories) 응답은 각각 0개였다. 비공개 권고나 전체 취약점 감사의 결론으로 확대하지 않는다.

공식 MCP 문서로 [Auth getUser](https://supabase.com/docs/reference/javascript/auth-getuser)의 서버 확인에 따른 사용자 정당성 검증과 기존 Auth/RLS 경계의 재사용을 확인했다. [changelog.md](https://supabase.com/changelog.md)는 직접 조회가 URLError로 실패해 본문을 확인하지 못했으며 우회하지 않았다. 이번에 SDK·키·스키마를 바꾸지 않는다.

요구는 선택한 서버 판을 검증해 같은 로컬 사본으로 재개하는 것이다. 기존 BlogSync의 CAS·영속 작업 영수증, idb의 원자 트랜잭션과 계정 가드를 확장했다. 글 관리의 서버 새 판 읽기 비교도 기존 원문 조회와 metadata CAS를 사용해 업로드 없이 수행한다. 새 CRDT·동기화 엔진·SDK를 추가하면 기존 사본·충돌 보존과 성공 기준을 중복 관리해야 하므로 도입하지 않는다. [제품 계약·최종 로컬 검수 범위](../design-review/account-blog-continuity.md)의 여정6개·단위1142개를 확인했으며 최종 통합 CI·출시·실제 Apple 체험은 별도 증거로 확정한다.

## Obsidian 링크 후보와 기존 원문 계약 — 2026-10-26

[remark-wiki-link](https://github.com/landakram/remark-wiki-link)는 MIT, npm 최신 2.0.1(2023-10-10 수정)로 위키 링크를 Markdown AST에 표현한다. 공식 GitHub 저장소는 보관 상태가 아니며 마지막 push는 2023-10-10이다. 앱은 이미 공식 배포본 markdown-it 15.0.3과 DOMPurify를 읽기 렌더에 사용한다(`vendor/markdown-it/manifest.json`). 이 후보를 새로 도입해도 원래 UTF-16 토큰 범위·보관함 경계·중복 제목/블록의 명시 선택·기존 Core 관계/CAS를 완성하지 못하므로 렌더러 변경이나 새 런타임 의존성은 추가하지 않는다. 기존 `scripts/lib/obsidian-vault.mjs`와 `obsidian-decisions.js`는 각각 Node 감사와 명시 결정 파일에 쓰되 실시간 후보 UI에서 private 감사 파일을 요구하지 않는다. 브라우저에서는 원문을 수정하지 않는 좁은 후보 해석기와 기존 Core 링크 저장을 사용하며, 지원하지 못한 문법·미확인 첨부는 미확인으로 남긴다. 실제 대형 보관함 사용성과 Apple 기기·외부 네이버 수집은 별도다.


## 원문 판·사진 영수증 복구 — 2026-10-29 KST

기존 원문 CAS/영속 전송 대기·NaverMedia의 SHA/픽셀 검증·Supabase private Storage를 재사용한다. 폴더·9칸 LibraryMeta v1은 정확 필드 계약이므로 사진 영수증을 섞지 않는다. CompositionSync의 전체 스냅샷 CAS 도메인도 비교했지만, 이 연결은 원문 판별 append-only 값이므로 별도 불변 registry RPC와 로컬 원자 대기/멱등 ACK가 더 작고 구기기의 metadata 덮어쓰기에도 독립적이다. ShareRemote는 공개/철회 의미라 사용하지 않는다.

공식 npm의 [supabase-js](https://www.npmjs.com/package/@supabase/supabase-js)와 [릴리스](https://github.com/supabase/supabase-js/releases/tag/v2.118.0)를 확인했다. 확인 당시 최신 2.118.0/MIT이며 기존 vendor 2.117.2의 RPC·private download로 필요한 동작을 구현할 수 있어 SDK/새 동기화 라이브러리를 추가하지 않는다. 공식 [RLS 문서](https://supabase.com/docs/guides/database/postgres/row-level-security)의 소유자 정책·역할별 권한과 기존 private helper/public invoker wrapper를 따른다. 플랫폼 changelog 도메인은 실행 환경 허용 목록 밖이라 직접 확인하지 못했으며 전체 플랫폼의 변경·보안 권고가 없다고 주장하지 않는다.


## 네이버 운영 사전검사와 자동 재개 — 2026-10-29 KST

새 크롤러나 브라우저 자동화 서비스를 추가하지 않고 기존 collector·harvest-network·extractor를 읽기 전용 CLI에서 재사용한다. 공식 npm의 [Cheerio](https://www.npmjs.com/package/cheerio)는 확인 당시1.2.0/MIT(공식메타데이터갱신2026-07-17)이며 기존worker와검수fixture의고정1.2.0을유지한다. 실제probe때만기존고정검수의존성을사용하고기본정책진단은추가패키지나외부요청없이실행된다. 전체본문·사진원본여부·예약가동을공개표본추출과혼동하지않는다. 새sync/추출엔진·쿠키수집·headless우회를도입하지않는다.

## HEIC 보기용 사본 — 2026-11-01 KST

소유자 결정은 HEIC 원본 바이트 보존 + 보기용 JPEG다. 이번에는 라이브러리를 추가하지 않고 기기 내장 디코더(`createImageBitmap`/`<img>`)와 캔버스 JPEG 인코딩을 사용한다. iPhone·iPad Safari는 HEIC를 직접 열 수 있어 추가 다운로드·WASM 메모리가 필요 없고, 원본은 어느 경로에서도 다시 쓰지 않는다. 디코더가 없는 브라우저는 명시 오류로 거절한다.

나중 선택지로 WASM 디코더를 확인했다(확인일 2026-11-01, npm 공식 메타데이터): [libheif-js](https://www.npmjs.com/package/libheif-js) 1.23.5 / LGPL-3.0(최근 갱신 2026-10-04), [heic-to](https://www.npmjs.com/package/heic-to) 1.6.7 / LGPL-3.0(최근 갱신 2026-10-27, libheif 기반). 둘 다 수 MB의 WASM과 디코딩 시 전체 비트맵 메모리가 필요하고 LGPL 고지·교체 가능성 요건이 있다. 데스크톱 Chrome에서도 HEIC를 추가해야 하는 요구가 확인되거나 iOS 내장 디코더의 방향·색 결과가 기대와 다를 때 vendor 도입(라이선스 파일 보존, 지연 로드)을 다시 검토한다. 보안 권고는 npm 메타데이터 외에 별도 확인하지 않았다.

## 공통 틀의 아이콘 — Lucide 1.51.0 모양 재확인, 2026-11-02 KST

부드러운 판 묶음 A(공통 틀)에서 앱 전체의 아이콘을 [시안 결정 15](../design-review/write-read-redesign.md)(Lucide 1.51.0 모양, 조작 20px·글 안 16px, 선 굵기 1.8, 같은 개념은 같은 그림)에 맞췄다.

- **확인한 배포(확인일 2026-11-02, npm 공식 레지스트리):**
  - 최신 릴리스는 `lucide-static` **1.66.0**(2026-10-31 배포)이다. 시안이 기준으로 삼은 **1.51.0**은 2026-10-03 배포이고, 저장소에 이미 같은 판의 GitHub 원본 13개와 고지가 있다.
  - 라이선스: **ISC**. Feather에서 온 아이콘의 MIT 고지가 `LICENSE`에 함께 있어 `vendor/lucide/LICENSE`에 그대로 보존한다.
  - 의존성 0개. `npm audit`(lucide-static@1.51.0) 0건, OSV 조회(npm `lucide-static`) 0건. GitHub 보안 권고 목록은 이 세션에서 GitHub API 접근이 막혀 다시 조회하지 못했다. SVG 기하만 쓰고 실행 코드를 넣지 않으므로 패키지 실행 경로의 권고는 해당하지 않는다.
  - 이번에 쓰는 35개 모양은 1.51.0과 1.66.0의 SVG 본문이 같다(두 tarball 비교). 판을 올려도 모양은 바뀌지 않으므로 시안과 같은 1.51.0을 유지한다.
- **비교:**
  - 직접 도입(npm `lucide` 런타임·아이콘 글꼴·CDN): 빌드 없는 정적 앱에 런타임과 수천 개 아이콘이 들어오고, CDN은 프로젝트 규칙(로컬 vendor만)과 오프라인 셸에 맞지 않는다.
  - 자체 SVG만 그리기(이전 방식의 일부): 관리·클라우드·홈 등 자체 도형과 Lucide 원본이 섞여 같은 개념의 모양과 굵기가 화면마다 달랐다.
  - **선택: 공식 tarball의 SVG 원본 중 쓰는 것만 `vendor/lucide/icons/`에 두고, `assets/life/icons.js`가 그 기하를 그대로 쓴다.** 파일마다 SHA-256을 `vendor/lucide/UPSTREAM.json`에 남기고 `tests/icons.test.cjs`가 기하·해시·한 그림 한 개념을 확인한다. 런타임·글꼴·외부 요청은 없다.
- **개념별 그림:** 일정 = calendar, 자료 = book-open, 뉴스 = newspaper, 설정 = settings, 글쓰기 = pencil(데스크톱 메뉴의 `+ 글쓰기`는 plus), 편집 = square-pen, 인용 = text-quote, 웹 주소 = link, 뒤로 = chevron-left. 이전의 해도 A 따옴표는 결정 15의 "인용 = 줄과 세로 바"로 대체했다.
- **선택을 바꿀 조건:** 쓰려는 개념에 1.51.0 모양이 없거나, 최신 판에서 쓰는 모양이 바뀌어 시안을 새로 정할 때 판을 올리고 해시와 고지를 함께 갱신한다.

## 디자인 스킬·모션 오픈소스 재확인 — 2026-11-04 KST

소유자 요청: benji.org/stageshow처럼 최근 1~2개월에 화제가 된 디자인 스킬·오픈소스를 조사한다. 목표는 AI가 만든 듯한 느낌을 없애면서 웹앱다운 모양과 효과를 살리는 것이다. 도입 적절성도 함께 본다. 확인일은 2026-11-04다.

- **판단 기준:**
  - 빌드 없는 일반 JS·CSS 앱이다. 프레임워크·빌드·AI API를 더하지 않는다(AGENTS).
  - 시각 기준은 `DESIGN.md`와 소유자 결정이다. 본문 집중, 절제한 틀, 생동감은 담기·선택의 짧은 반응에 한정한다.
  - 지금 쓰는 것: Impeccable 4.5.0 지침(엔진·훅 꺼짐), Lucide 1.51.0, 자체 `haedo-motion.js`(WAAPI, transform·opacity, 260ms 이하, 동작 줄이기 존중).
- **benji.org:** 이 세션의 네트워크 허용 목록 밖이라 열지 못했다. GitHub 원본과 2차 보도로 확인했다.

| 이름 | 최근 변화(날짜) | 성격·의존성 | 판단 |
| --- | --- | --- | --- |
| [Stageshow](https://github.com/benjitaylor/skills/tree/main/stageshow) (Benji Taylor, MIT) | 2026-10-31 공개 | 제품을 흉내 낸 UI(정지 화면·커서 시연·벤토 그리드)를 만드는 에이전트 스킬. React 18 이상, lucide-react, 녹화 검사(`film.mjs --gate`) | **직접 도입하지 않는다.** 앱 화면이 아니라 홍보용 가짜 UI를 만들고, React가 필요하다. **설계 참고로 쓴다:** "모든 움직임에는 원인이 있다", "내용은 바뀌지 않고 움직인다", 제품의 실제 토큰·아이콘 사용, 반짝이·보라·가짜 로고 금지, 390px 녹화 검사 |
| [emilkowalski/skills](https://github.com/emilkowalski/skills) (MIT, 약 5.3만 별) | `remove-animations` 10-28, `animation-performance` 10-11, `break-ui` 10-02, `mobile-native` 09-15 | 애니메이션 판단 스킬 16개. React·Motion 전용 부분과 CSS·WAAPI 공통 부분이 섞여 있다 | **가장 적합. 일부를 감사 도구로 도입을 권한다.** `remove-animations`의 관문은 하루 100번 이상 보는 탐색·탭·목록 움직임과 키보드로 일어나는 움직임을 삭제하고, 반복 스크롤 등장을 금지한다. `animation-performance`는 transform·opacity만 쓰고, `transition: all`을 금지하고, `will-change`는 마지막에 둔다. 우리 기준과 같은 방향이고 수치가 있다 |
| [Impeccable](https://github.com/pbakaus/impeccable/releases) | Skill 4.6–4.8(10-15–10-26) | 지금 4.5.0 지침을 쓴다. 4.7에 글자 검사(`straggler`·`unbalanced-heading`), 4.8에 오탐 감소·`detect --github` | **지침 문서만 4.8로 올리기를 권한다.** 엔진·훅은 계속 끈다. CLI 4.x는 Node 24 이상이고 CI는 Node 22다. 한글 줄바꿈(`keep-all`)에서 새 글자 검사가 오탐하는지 먼저 확인한다 |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) (MIT, 약 11만 별) | v2 10-13, v2.1 10-18(앱·대시보드 경로, 스크롤 장면 엔진), v2.1.5 10-24 | 20개 아트 디렉션 중 하나를 고르는 방식. 움직임은 GSAP ScrollTrigger와 선택적 Lenis, 수상작 사이트 기준. 사진을 찾으려고 외부 망을 쓴다 | **도입하지 않는다.** 확정된 해도 디자인 체계를 다른 방향으로 바꾸고, 스크롤 장면 연출은 절제 기준과 반대다. 참고만 한다: 앱 경로의 "모든 상태 그리기"와 세 폭 브라우저 검사(우리도 하고 있다) |
| [AgentsORG/design-engineering](https://github.com/agentsorg/design-engineering) (MIT, 약 40별) | 10월 말 공개, 벤치마크 측정일 09-05·09-28 | 노드 173개짜리 스킬 그래프(Emil·Benji 등 출처 종합) | **지켜본다.** 쓰는 곳이 적고, 위 원 출처와 겹친다 |
| [avoid-ai-design](https://github.com/funboy322/avoid-ai-design) (MIT, 약 140별) | 날짜를 확인하지 못했다 | 의존성 없는 Node 18 스캐너, AI 티 67가지 | **도입하지 않는다.** Impeccable 탐지와 겹친다. 둘째 단계 기본값(크림색+테라코타, 세리프 제목) 목록만 참고한다 |
| [Motion](https://motion.dev/changelog?lib=motion) (vanilla `animate`) | 12.x 계열. Emil 스킬이 14.2를 언급하지만 공식 기록으로 확인하지 못했다 | JS 애니메이션 라이브러리 | **도입하지 않는다.** CSS → WAAPI → JS 순서를 지키고, 지금 WAAPI로 충분하다 |

- **플랫폼 기능(오픈소스 아님):** 요소 범위 View Transitions(`element.startViewTransition`)는 Chrome·Edge 147부터만 된다. Safari·Firefox는 아직 안 된다. iPad·iPhone Safari가 주 사용 환경이라 기대지 않는다. 문서 단위 View Transitions와 지금의 WAAPI를 쓴다.
- **우리 코드에 위 관문을 대 본 결과(2026-11-04):**
  - `haedo-motion.js`의 화면 진입은 push 220ms, back 200ms, tab 160ms, compose 260ms다. 탐색 메뉴의 선택 표시 이동도 있다. 탭·탐색처럼 하루에도 여러 번 보는 곳이라 `remove-animations` 기준으로는 삭제나 투명도만 남기기 후보다.
  - 버튼 누름 축소(100ms, 0.975)는 피드백이라 유지 대상이다.
  - 연표 편집기 `assets/app.css`에 `transition: all .15s`가 2곳, `width` 전환이 1곳 있다. 성능 기준 위반이다.
  - 무한 반복과 300ms를 넘는 화면 움직임은 없다.
- **권고(총괄 판단):**
  - `.agents/skills/`에 Emil의 `remove-animations`·`review-animations`·`animation-performance`·`break-ui`를 Impeccable처럼 커밋을 고정해 넣는다. 탐색·탭 움직임을 한 번 감사하고, 소유자에게 "유지/투명도만/삭제"를 묻는다.
  - Impeccable 지침을 4.8로 올린다.
  - `.agents/` 변경은 작업자 금지 범위라 총괄이 한다.
- **바꿀 조건:**
  - 실제 iPhone에서 탐색 움직임이 느리게 느껴진다는 소유자 평가가 있으면 삭제 쪽으로 간다.
  - Safari가 요소 범위 View Transitions를 내놓으면 화면 전환 방식을 다시 본다.

## 글쓰기 AI 제안의 공급자 호출 — 2026-11-04 KST

- **확인한 근거(확인일 2026-11-04, 공식 문서):**
  - [요금표](https://platform.claude.com/docs/en/about-claude/pricing)
    - Claude Haiku 5.5: 입력 $0.10, 출력 $0.50 /MTok(프롬프트 10만 토큰 이하). 넘으면 $0.50/$2.50.
    - Claude Sonnet 5.5: 입력 $2, 출력 $10 /MTok.
  - [API 보존](https://platform.claude.com/docs/en/manage-claude/api-and-data-retention)
    - 프롬프트·출력은 기본 보존하지 않는다고 적는다. Covered Model(Fable 5/5.1·Mythos 5/5.1)만 30일 보존이 필요하다.
    - 상용 보존 정책은 30일 안 자동 삭제라고 적어 표현이 다르다. 소유자에게는 긴 쪽(최대 30일)으로 알린다([검토 문서 §8.2](writing-ai-review.md)).
    - 보존 데이터는 명시 허락 없이는 학습에 쓰지 않는다.
    - 구조화 출력은 JSON 스키마만 최대 24시간 캐시한다.
- **비교:**
  - 공식 SDK(`@anthropic-ai/sdk`): Edge 함수에 npm 의존성과 잠금 파일이 늘어난다. 쓰는 기능도 요청 1회(비스트리밍)뿐이다.
  - **선택: SDK 없이 Messages API를 fetch로 직접 호출한다.** 헤더 세 개와 본문을 Claude API skill의 curl 참조 그대로 쓴다. 의존성 0개.
  - 이 앱에 맞지 않아 쓰지 않은 기능:
    - 스트리밍: 출력 상한이 16K 이하다.
    - prompt caching: 사용량이 적고 지시문이 짧다.
    - server-side fallback: Haiku 5.5에는 없다.
- **선택을 바꿀 조건:**
  - 긴 출력이 필요해 스트리밍을 써야 할 때.
  - 도구 사용을 넣을 때.
  - 요청 모양이 바뀌는 새 API 판으로 옮길 때. 이때 SDK 도입을 다시 비교한다.
  - 모델·요금이 바뀌면 마이그레이션의 단가 함수와 이 기록을 함께 고친다.

## D2 준비 — Tiptap 채택 조건 대조와 Delta → Markdown 변환기, 2026-11-04 KST

총괄 작업 지시서(11-04) 작업 2다. 화면·편집기는 바꾸지 않았고 새 vendor 파일도 넣지 않았다. 상세 형식과 검사는 [D2 Markdown 형식](../design-review/post-markdown-d2.md)에 있다.

- **확인한 배포(확인일 2026-11-04, npm 공식 레지스트리):**
  - `@tiptap/core`·`@tiptap/markdown`·`@tiptap/pm`·`@tiptap/starter-kit`: 최신 3.32.2(2026-10-30 배포, `dist-tags.latest`), MIT. 11-02 기록 이후 새 판은 없다.
  - `@tiptap/markdown`은 `marked ^17.0.1`을 쓰고, 설치 결과는 17.0.6이다. marked 최신은 18.1.3(2026-11-02)이지만 Tiptap이 ^17로 묶는다.
  - 격리 폴더에 위 4개를 새로 설치했다. 함께 설치된 44개 패키지가 모두 MIT이고 `npm audit` 0건이다.
  - npm 보안 권고 일괄 조회(`/-/npm/v1/security/advisories/bulk`, 위 4개 + marked 17.0.6 + prosemirror-model)도 0건이었다.
  - GitHub 보안 권고 목록과 OSV는 이 세션에서 접근이 막혀 다시 조회하지 못했다. 11-02까지 기록한 Tiptap 권고 3개(속성 병합 3.30.4, Markdown 정규식 3.30.5, CollaborationCaret 3.31.3)는 모두 3.32.2보다 이전 판에서 고쳐졌다.
  - 이 조회는 의존성 전체의 안전을 보증하지 않는다.
- **번들(esbuild IIFE, minify, 같은 날 측정):**
  - `Editor`+`StarterKit`+`Markdown`: min 455,791B, gzip 143,733B, brotli 122,888B
  - 지금 vendor `quill.js`: 209,274B, gzip 58,787B. Tiptap 쪽이 gzip 약 2.4배다.
  - 측정 방법: Node `zlib.gzipSync(level 9)`·`brotliCompressSync`(기본값). 도구마다 값이 다르다. 같은 `quill.js`가 `gzip -9`로는 59,009B, `gzip -6`으로는 59,229B다(11-04 재확인).
  - 공식 UMD가 없으므로 도입한다면 빌드 명령·lock·SHA-256을 vendor 기록에 둔다.
  - 11-02 실험의 값(min 492,588B)은 Link와 직접 만든 확장을 포함한 크기라 이번 값과 묶음이 다르다.
- **채택 조건 5가지(11-02 실험) — 지금 상태:**

| 조건 | 상태 | 할 일(D2 본 작업) |
|---|---|---|
| 1. 편집기마다 `Marked` 인스턴스를 따로 둔다(전역 규칙 누수 방지) | 미착수 | 편집기 생성 때 새 인스턴스를 넘기고, 두 편집기 동시 열기 검사를 둔다 |
| 2. 줄머리 기호 이스케이프 | **변환기 쪽 해결** | `post-markdown.js`가 줄 첫머리 `#`·`>`·`-`·`+`·`1.`·`1)`·`---`·`===`를 이스케이프하고, markdown-it 재판독 검사가 있다. 편집기 직렬화도 같은 시험 문서로 맞춘다 |
| 3. 잠긴 인용 카드 보호 | 미착수 | 카드 노드에 선택 시 입력 차단을 두고 검사한다 |
| 4. 고치지 않은 블록의 원래 바이트 유지 | 부분 | v2 → Markdown은 결정적(같은 입력은 같은 출력)이다. Obsidian 원문 바이트 보존은 편집기 직렬화 몫으로 남는다 |
| 5. 읽기(markdown-it)와 편집(marked)의 규칙 일치 | 부분 | 변환기 출력은 markdown-it으로 검증했다. 편집기 쪽 marked 결과를 같은 시험 문서로 맞추는 검사가 필요하다 |

- **변환기 비교(같은 날, npm 메타데이터):**
  - `quill-delta-to-markdown` 0.6.0(2019-01-23, ISC)과 `@slite/quill-delta-markdown` 0.0.8(2017-09-27, ISC)은 유지되지 않는다. 사진 embed·AI 표시·CommonMark 이스케이프도 보장하지 않는다.
  - **선택: 순수 모듈 `assets/life/post-markdown.js`를 자체 유지한다(약 200줄).** 무작위 v2 문서를 시드 4개 × 20,000개 돌려 markdown-it 재판독 일치를 확인했다.
  - 바꿀 조건: Tiptap 직렬화가 같은 시험·무작위 문서를 통과하면, 새 글 저장은 그쪽으로 옮기고 이 모듈은 v2 이행에만 쓴다.
- **선택:** Tiptap 3.32.2를 후보로 유지한다. 엔진 연결과 번들 도입은 D1 뒤 D2 본 작업에서 위 조건 1·3·4·5의 검사와 함께 한다.

## D2 1단계 — 최소 Tiptap 번들과 공통 Markdown 직렬화, 2026-11-05 KST

- **선택:** Tiptap 3.32.2의 vanilla 편집 엔진과 필요한 확장만 채택했다. 실행 앱에는 빌드 단계를 추가하지 않고 [vendor 재현 절차](../../vendor/tiptap/README.md)의 고정 lock·소스·생성 번들을 보관한다. `photo-post-ui.js` 연결은 A 병합 뒤 2단계다.
- **공식 배포·유지관리:** [npm core](https://www.npmjs.com/package/@tiptap/core)의 latest는 3.32.2, 마지막 배포 2026-10-30, MIT다. GitHub가 latest로 반환한 [릴리스](https://github.com/ueberdosis/tiptap/releases/tag/v3.32.0)는 3.32.0(2026-10-13)으로 npm 배포와 구분했다. `@tiptap/*` 직접 의존성은 모두 3.32.2에 고정했다.
- **보안 확인:** [공식 권고 목록](https://github.com/ueberdosis/tiptap/security/advisories)을 실제 재조회했다. [속성 병합](https://github.com/ueberdosis/tiptap/security/advisories/GHSA-cp6q-959q-f8rh)은 3.30.4, [Markdown 정규식](https://github.com/ueberdosis/tiptap/security/advisories/GHSA-j95f-988m-3j2f)은 3.30.5에서 고쳐졌다. [CollaborationCaret CSS](https://github.com/ueberdosis/tiptap/security/advisories/GHSA-pmh9-4rj3-c67g)는 3.31.3 이상이 수정 판이며 이번 번들에는 해당 확장이 없다. `npm audit --omit=dev --json`은 알려진 런타임 권고 0건을 반환했다. 공식 권고의 범위 표기와 확인 시점에 한정한 결과이며 안전 보증이 아니다.
- **번들:** 348,538 B, Node `gzipSync` 기본 압축 107,490 B. SHA-256 `377704d46eceba690541f1f60594b3a7c5018bd34dd71076e7d47676b53ea6cd`. 실제 포함된 27개 패키지의 버전·라이선스는 [manifest](../../vendor/tiptap/manifest.json)와 [라이선스 원문](../../vendor/tiptap/LICENSES.txt)에 남긴다. 이전 StarterKit+Markdown 실험보다 작지만 Quill보다 여전히 크다.
- **B2 export 보완(2026-11-05):** 같은 고정 패키지에서 `closeHistory`·`isHistoryTransaction`·`TextSelection`·`EditorState`를 추가 노출했다. 의존성·버전은 그대로이며 두 번의 재생성 바이트가 같았다(348,667 B, gzip 107,559 B, SHA-256 `d13bf6b8b13cd97800a56c356de7f7afda5b3a7eb8881b219593f0cf8f35f90d`).
- **직렬화 판단:** Tiptap 기본 Markdown 확장 대신 `PostMarkdown.toDelta → ProseMirror JSON → PostMarkdown.fromDelta`를 사용한다. 기존 `life-post-md-v1`의 정확 링크·AI·사진·공백·엔티티 이스케이프와 서로 다른 parser 두 개를 계속 맞추는 비용을 줄인다. 마크다운 파싱은 매 호출 독립된 markdown-it이고 marked 전역 상태가 없다. 직접 유지하는 부분은 제한된 블록/mark의 모델 어댑터이며 parser를 새로 만들지 않았다.
- **지원 경계:** 제목 1·2, 문단, 굵게·기울임, 평면 목록, 문단 인용, 사진 참조, 안전한 링크, AI span과 undo/redo다. 밑줄·정렬·중첩 목록·임의 HTML은 새 편집기에서 만들지 않는다. 붙여넣은 외부 이미지 HTML은 사진 참조로 만들지 않으며 사진 DOM은 주입한 Blob URL만 사용한다. 잠긴 근거 카드·실제 화면 툴바·최초 수정 복구 사본은 2단계 연결 대상이다.
- **IME 보호:** 조합 중에는 `getMarkdown`·`setMarkdown`·AI 선택 적용을 거부하고 마지막 완료 문자열을 따로 유지한다. 조합 종료 후 실제 편집 상태를 직렬화한다. 독립 검수자의 `node tests/post-markdown-editor-browser.cjs`가 390·1440에서 합성 한글 조합, 500자 붙여넣기, 저장·재열기, 사진·AI, 늦은 선택 적용 거부, undo, 안전하지 않은 HTML의 외부 요청 0을 포함한 11개 흐름을 통과했다. 첫 검수에서 공백·역슬래시가 든 기존 링크의 저장 거부를 발견해 공통 codec 링크 판정을 재사용하도록 고쳤고 재검수를 통과했다. 추가 독립 검수에서 임의 번호 목록 입력의 저장 불가와 다른 편집기 선택 토큰 재사용을 발견했다. `1.`만 목록으로 변환하고 지원하지 않는 붙여넣기·트랜잭션은 기존 입력을 바꾸기 전에 안내하며, 선택 토큰을 편집기 인스턴스에 결속해 고쳤다. 단일 항목 목록의 붙여넣기에서도 번호가 조용히 사라지지 않도록 DOM 변환 전 목록 속성을 확인한다. Node 무작위 어댑터 왕복 1,000개도 통과했다. 실제 Mac/iPad/iPhone 한글 입력과 키보드·앱 전환 체험은 미검증이다.
- **원문 보존 경계:** 이 어댑터는 정규화한 앱 작성 Markdown을 위한 것이다. Obsidian 원문 바이트를 다시 저장하는 경로가 아니며 원문 바이트 보존을 주장하지 않는다. 기존 글을 열기만 할 때는 변환·저장하지 않고 최초 수정 시점의 복구 사본은 2단계에서 연결한다.
- **대안·변경 조건:** Quill은 현재 화면 호환용으로 유지하지만 새 정본 편집 모델에는 사용하지 않는다. Tiptap 기본 Markdown 직렬화가 같은 왕복 사례를 손실 없이 처리하고 제한 문법을 강제할 수 있을 때 어댑터 유지 비용을 다시 비교한다. 이번 선택만으로 전체 편집기 이행·실기기 검수·출시가 완료된 것은 아니다.

## 습관 트래커의 달력 격자 — 2026-11-07 KST

- **요구:** 습관마다 한 달 7열 격자, 칸마다 누를 수 있는 `button`(`aria-pressed`·한국어 이름·44px), 다시 그린 뒤 같은 칸으로 초점 복귀, 빌드 없는 일반 JavaScript, 오프라인 셸.
- **확인한 후보(npm 레지스트리 메타데이터와 npm 보안 권고 bulk API, 같은 날 조회):**
  - [cal-heatmap](https://www.npmjs.com/package/cal-heatmap) 4.2.4(마지막 배포 2023-12-29, MIT). d3·@observablehq/plot·popper·dayjs·lodash-es 등 9개 의존성, 풀린 크기 약 6.9 MB. SVG 열지도라 칸이 버튼이 아니고, 체크 입력·초점 복귀를 직접 덧대야 한다. 알려진 권고 0건.
  - [frappe-charts](https://www.npmjs.com/package/frappe-charts) 1.6.2(2021-06-16, MIT). 의존성은 없지만 열지도가 보기 전용 SVG이고 5년 가까이 배포가 없다. 알려진 권고 0건.
  - [react-calendar-heatmap](https://www.npmjs.com/package/react-calendar-heatmap) 1.10.0(2025-02-23, MIT). React가 필요해 빌드 없는 앱에 맞지 않는다.
  - 권고 0건은 조회 시점의 공식 목록 기준이며 안전 보증이 아니다. GitHub 저장소의 권고 화면은 이 세션에서 열 수 없어 npm 쪽만 봤다.
- **선택: 자체 구현(`assets/habit-tracker.js` 약 100줄, CSS grid).** 필요한 것은 날짜 계산(기존 `addDays`·`scheduled`·`streak` 재사용)과 버튼 격자뿐이다. 후보는 모두 보기 전용 열지도라 입력·접근성·초점을 더 만들어야 하고, 의존성 크기가 격자보다 훨씬 크다.
- **바꿀 조건:** 여러 해 열지도(연간 잔디)처럼 보기 전용 큰 시각화가 필요해지면 그때 cal-heatmap 같은 열지도 도구를 다시 비교한다.

## 뉴스 넓게 찾기의 공급원과 XML 파서 — 2026-11-11 KST

[넓게 찾기 서버](../design-review/news-wide-feed.md)(소유자 승인 2026-11-11)에서 정한 것이다. 화면과 운영 적용은 이 기록의 범위가 아니다.

- **요구:** 계정이 직접 적은 관심 주제(최대 8개, 한국어·영어)로 여러 매체의 최신 글 링크를 받는다. 비용 0원, 키·계정 없음, 서버 캐시 가능, 본문·이미지 불필요.
- **공급원 비교(총괄 조사, 같은 날 실호출):**
  - Google 뉴스 RSS 검색 피드(`news.google.com/rss/search`): 한 번에 최대 100건, 제목·Google 경유 주소·발행 시각·매체 이름. 이미지 없음. 피드 저작권 문구는 개인 피드 리더의 개인·비상업 용도만 허용한다. **선택.**
  - GDELT DOC 2.0: 연결 뒤 12초 만에 끊기고 다른 경로에서 HTTP 503이 두 번 왔다. 형식을 확인하지 못해 보류한다.
  - 네이버 뉴스 검색 API: 약관이 다른 내용과 섞기·순위 수정·저장을 금지해 캐시·병합과 맞지 않는다.
  - 유료 뉴스 API: 비용 조건에서 제외.
- **파서: 새 의존성 없이 기존 묶음을 재사용한다.** `haedo-rss`가 이미 보관한 [fast-xml-parser](https://www.npmjs.com/package/fast-xml-parser) 5.12.1(MIT) 번들(SHA-256 `e26d0aed2252e8a9c9c1226229a90f2dec4d3d29e4d8a7f1c1fcf976aa1e5e10`)을 새 함수의 `index.ts`가 그대로 가져온다. 사본을 하나 더 두지 않는다.
  - 같은 날 npm 레지스트리 조회: `latest`가 5.12.0(마지막 배포 2026-11-03)이라 고정 판이 최신이다. `tests/fixtures/rss`의 고정 lock으로 `npm audit --json`을 돌려 알려진 권고 0건(운영 의존성 9개)을 받았다. 조회 시점의 공식 목록 기준이며 안전 보증이 아니다.
  - 2026-11-16 보안 갱신: [GHSA-7cfw-w2rf-f3jc](https://github.com/NaturalIntelligence/fast-xml-parser/security/advisories/GHSA-7cfw-w2rf-f3jc)(Moderate, 2026-11-13) — 5.12.0 이하의 `XMLValidator.validate`가 이름 없는 `=` 앞 공백을 다시 훑어 제곱 시간이 걸린다. 두 함수 모두 파싱 전에 이 검사를 부르므로 5.12.1(2026-11-13 배포, 전이 의존성은 fast-xml-builder 1.3.1→1.3.2만 바뀜, 둘 다 MIT·라이선스 본문 동일)로 올렸다. 5.12.1의 소스 변경은 검사기 공백 건너뛰기, 속성 값 정규식(지연 일치+역참조 → 따옴표별 부정 문자 집합), 태그 안 따옴표 값 한 번에 건너뛰기뿐이며 결과는 같고 시간만 줄어든다. fast-xml-builder는 번들에 들어가지 않는다. 이름 없는 `=` 앞 공백 80,000자 입력의 검사 시간: 5.12.0 약 15 s → 5.12.1 수 ms.
  - [rss-parser](https://www.npmjs.com/package/rss-parser) 3.13.0(MIT, 마지막 배포 2023-04-11)은 xml2js에 의존하고 `<source url>` 같은 항목별 속성을 따로 꺼내야 한다. 새 의존성을 들일 이유가 없다.
  - 정규식으로 직접 파싱하는 방법은 엔티티·CDATA 처리에서 틀리기 쉬워 제외했다.
- **직접 만든 부분과 이유:** `haedo-rss/feed.mjs`의 파서 설정은 본문 보존·Atom·페이지 이동용이라 `<source>`를 내보내지 않는다. 그래서 같은 거절 규칙(DOCTYPE·엔티티 선언·처리 명령·UTF-8 외 인코딩·깊이·노드 수)을 쓰는 작은 읽기 모듈(`xml.mjs`)과 Google 항목 추출(`suppliers/google-news.mjs`)을 새로 두었다. 숫자 문자 참조(`&#39;`)를 글자로 바꾸는 `htmlEntities` 설정을 켰고, 이름 있는 HTML 엔티티는 파싱 전에 거절한다.
- **바꿀 조건:** Supabase Edge의 IP에서 Google이 동의 화면·429로 계속 답하면 공급원을 다시 고른다(GDELT 형식 확인부터). 수신처를 바꾸는 일은 소유자 승인이 먼저다. 파서 번들을 올릴 때는 `haedo-rss`와 이 함수가 같은 파일을 쓰므로 두 검사 묶음을 함께 돌린다.

## 노션풍 화면의 참고 오픈소스·스킬 — 2026-11-16 KST

소유자 요청: "노션 디자인 오픈소스나 스킬을 여러 개 찾아 종합하라. 신뢰성 있는 것 위주로, 다른 방안도." 시안·진단은 [노션 방향 시안](../design-review/notion-direction.md)에 있다. 앱 코드는 바꾸지 않았다. 조사는 두 작업자에게 나눠 맡겼고, 핵심 사실(npm 판·날짜·라이선스, 대비 계산)은 Designer가 다시 확인했다.

- **판단 기준:**
  - 빌드 없는 일반 JS·CSS이고 vendor에는 판·라이선스·SHA-256을 고정한다.
  - Pretendard·`keep-all`, iPad·iPhone 터치(호버 전용 조작 불가), 조작 44px, 글자 대비 4.5:1을 지킨다.
  - 글 정본은 제한 Markdown이다. 편집 엔진은 이미 Tiptap 3.32.2로 정했다(위 D2 절).
- **확인 방법:**
  - npm 레지스트리 메타데이터, `npm pack`, `git clone --depth 1`으로 원문을 직접 읽었다.
  - npm 일괄 보안 권고를 조회했다.
  - api.github.com·github.com 웹, notion.com, tiptap.dev, radix-ui.com, getdesign.md, figma.com은 이 세션의 네트워크에서 막혔다. 문서 사이트는 문서 저장소 원문(tiptap-docs `86c8d38`, radix-ui/website `402e749`)으로 대신했다.

**디자인 명세·스킬**

| 이름 | 값의 출처 | 라이선스·최근 변경 | 판단 |
| --- | --- | --- | --- |
| [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md) 노션 v1(`fc722f6`) | notion.com **홍보 사이트**에서 뽑은 값. 절차는 밝히지 않음 | MIT, 2026-05-01 | 참고(선·그림자 절제 수치 몇 개). 앱 값이 아니다 |
| 같은 저장소 노션 v2(현재 main), shadcn.io·nexu-io 등 복사본 | v1·v2의 복사·번역 | MIT·Apache-2.0, 일부는 CC BY-NC-SA로 다시 붙음 | **쓰지 않는다.** v2는 보라 버튼·남색 머리·파스텔 카드다. "노션이 아니다" 이슈(#421)가 닫혔지만 파일은 그대로다. 라이선스 사슬도 흐리다 |
| [awesome-design-md-jp](https://github.com/kzhrknt/awesome-design-md-jp) 노션 | notion.so/ja의 computed style 실측, 비공식이라고 밝힘 | MIT, 2026-04-07 | 참고. 노션은 CJK 글꼴·자간을 따로 두지 않고 OS에 맡긴다. 그래서 "노션처럼"을 이유로 Pretendard·`keep-all`을 바꿀 필요가 없다 |
| 노션 이름의 스킬(ihlamury `notion-ui-skills` 등), [skillui](https://github.com/amaancoderx/npxskillui) | 스크린샷 AI 분석, 또는 사이트 긁기 | LICENSE 파일 없음 등 | **쓰지 않는다.** 강조색 대비 1.75:1, 입력칸 높이 0px 같은 오류가 있다. 브랜드를 복제하는 도구다 |
| [anthropics/skills `frontend-design`](https://github.com/anthropics/skills/tree/main/skills/frontend-design) | 공식 일반 지침. 노션 값은 없다 | Apache-2.0, 2026-09-03 | 참고. "강조는 한 곳", 같은 카드·같은 그림자 반복과 `A · B · C` 메타 문자열을 AI 기본값으로 짚는다. Impeccable·unslop과 겹쳐 설치하지 않는다 |
| [ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill), [ui-craft](https://github.com/educlopez/ui-craft) | 제3자 지침·데이터 | MIT, 2026-11 | 참고(문장 몇 개). 하나는 한글 조합 중 Enter(`isComposing`·`keyCode 229`) 지침이고 D2에서 인용한다. 다른 하나는 강조 화면당 1곳 지침이다. Tailwind·Inter 전제이고, 데이터 오류("Notion-style" → 네오브루탈리즘)가 있다 |
| [google-labs-code/design.md](https://github.com/google-labs-code/design.md) `lint` | 공식 형식·검사기. 노션 값은 없다 | Apache-2.0, npm 0.4.0(2026-07-27), 형식 alpha | **보류.** 해도 `DESIGN.md`와 같은 앞머리 형식이라 토큰 참조·대비를 기계로 검사할 수 있다. 다만 아래 두 가지 때문에 보류한다 |
| tweakcn·Figma 노션 키트 | tweakcn에는 노션 프리셋이 없다. Figma 키트는 화면 재현물이다 | — | 쓰지 않는다. Tailwind 전제이고, 상표·화면 복제 위험이 있다 |

`design.md` 0.4.0을 보류한 이유:
- 격리 폴더에 `--ignore-scripts`로 설치하고 `npm audit`을 돌렸다. 의존성 `zod` 3.x에 고위험 권고 [GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5)(큰 입력에서 메모리 고갈)가 있고 고친 판이 없다. 우리 파일만 읽는 로컬 도구라 실제 위험은 낮다.
- 실제 실행 시험은 이 세션의 권한 검사에서 막혀 하지 못했다.

**색·토큰 라이브러리** (대비는 WCAG 2, 반투명 값은 실제 바탕에 합성해 계산)

| 이름 | 라이선스·판 | 노션 색조와의 거리 | 판단 |
| --- | --- | --- | --- |
| [Radix Colors](https://www.npmjs.com/package/@radix-ui/colors) sand | MIT, 3.0.0(2023-10-02). 값은 그 뒤로 바뀌지 않았다 | OKLCH H 92–107, C ≤ 0.008로 **가장 가깝다** | **참고(값 차용).** 그대로 쓰면 본문 `#21201C`(16.3:1)로 노션보다 거칠고, 3단계(10번) `#82827C`는 3.87:1로 미달이다. 밝은 화면은 시안 값을 유지한다. 어두운 화면을 만들 때 sand-dark 12·11단계를 바탕으로 하고 메타만 직접 맞춘다. 옮겨 적은 값에는 MIT 고지를 둔다 |
| [Open Props](https://www.npmjs.com/package/open-props) stone/sand | MIT, 1.7.23(2026-01-31) | 차가운 색조(H 128–228) | 쓰지 않는다. `--gray-hue`·`--gray-chroma`로 단계를 만드는 방식만 참고한다 |
| [Tailwind CSS](https://www.npmjs.com/package/tailwindcss) stone·taupe·olive | MIT, 4.3.5(2026-11-06) | 붉은 갈색·누런 기 | 쓰지 않는다(대조용) |
| [react-notion-x](https://github.com/NotionX/react-notion-x) `styles.css` | MIT, 8.0.8(2026-09-03) | 노션 2020–21 값 | 참고. 다음 값을 읽었다(파일·줄은 작업 노트). 본문 16/1.5, 제목 40/600, 꼬리표 20px·좌우 6px·모서리 3px, 속성 이름 폭 160·높이 34, 머리 45px, 링크는 글자색에 옅은 밑줄. 보조 글자 `.6` 알파는 흰 바탕 3.64:1로 미달이다 |
| [notion-enhancer](https://github.com/notion-enhancer/notion-enhancer) | MIT, npm 0.11.0(2021-12-31). 2024-11 이후 멈춤 | 2022-12 값(dev): 사이드바 `#FBFBFA`, 선 `rgb(233,233,231)`, 보조 `rgba(25,23,17,.6)` | 값의 역사 자료로만 쓴다 |
| AFFiNE `@toeverything/theme` | MPL-2.0, 1.1.23 | 차가운 회색. 보조 4.29:1 미달 | 쓰지 않는다 |

**노션풍 편집기 화면 패턴**

| 이름 | 라이선스·판 | 판단 |
| --- | --- | --- |
| `@tiptap/extensions` Placeholder·Focus | MIT, 3.32.2. 이미 `vendor/tiptap` lock 안에 있다 | **D2 도입 후보, 새 의존성 0.** 빈 줄 안내와 현재 블록 표시다. `entry.mjs`에서 내보내기만 더하면 된다 |
| [`@tiptap/suggestion`](https://www.npmjs.com/package/@tiptap/suggestion) | MIT, 3.34.0(2026-11-13). 3.32.2도 있다 | **D2 도입 후보.** `/` 메뉴의 바탕으로 쓰고, Markdown으로 저장되는 항목만 둔다. 번들 실험 결과 기본 295,200 B(gzip 90,962) → 320,038 B(gzip 100,226)다. iPhone은 보이는 `+`·`⋯` 버튼을 주 진입으로 둔다 |
| [`@tiptap/extension-drag-handle`](https://www.npmjs.com/package/@tiptap/extension-drag-handle) | MIT, 3.34.0 | 보류. 협업 모듈(yjs)을 끌고 오고(gzip +44 KB, stub alias로 줄일 수 있음), `mousemove`·HTML5 끌기로만 동작한다. 터치에서는 블록 `⋯` 메뉴의 `위로/아래로 옮기기`로 대신한다. Editor.js처럼 캐럿 블록에 도구를 붙이는 패턴을 참고한다 |
| Tiptap Notion-like 템플릿, slash·drag context menu 부품 | 유료(Start plan, Pro License), React, 협업·AI JWT 필요(tiptap-docs 원문) | 쓰지 않는다 |
| BlockNote | MPL-2.0, `xl-*`는 GPL-3.0, 0.57.0(2026-10-30) | 쓰지 않는다. React UI이고 Markdown 내보내기가 손실형이며, Tiptap 위에 엔진이 하나 더 생긴다 |
| Novel / Yoopta / Plate | Apache-2.0 / MIT / MIT. Novel은 2025-01 이후 멈춤 | 쓰지 않는다(React) |
| AppFlowy·Docmost / Outline | AGPL-3.0 / BSL 1.1 | 쓰지 않는다. 화면 관찰만 하고 CSS 조각도 복사하지 않는다 |

- **알게 된 것:**
  - 노션 앱의 기본 글꼴은 Inter가 아니라 시스템 글꼴이다(react-notion-x 2~5행).
  - "노션 강조색"은 출처마다 다르다: `#2383E2`, `#0075DE`, `#5645D4` 등.
  - 노션이 차분해 보이는 이유 중 하나는 4.5:1에 못 미치는 옅은 회색 보조 글자다. 해도는 이 부분을 옮기지 않고 시안처럼 더 짙은 회색(`#5F5E5B`·`#6F6E69`)을 쓴다. 의도한 차이다.
- **선택:**
  - 노션 값을 통째로 들이지 않는다. 노션 원칙을 해도 `DESIGN.md` 하나에 옮긴다. DESIGN.md 파일을 둘로 만들지 않는다.
  - 색은 직접 정한 값을 유지하고, Radix sand로 대조한다. 어두운 화면의 출처도 Radix sand-dark다.
  - 편집기의 노션 느낌은 D2에서 이미 들인 Tiptap의 MIT 확장으로 낸다.
- **바꿀 조건:**
  - `design.md`가 zod 4로 올라가 권고가 사라지면 격리 실행을 1회 시험하고 CI 편입을 총괄에 제안한다.
  - 소유자가 어두운 화면을 요청하면 Radix sand-dark 값과 MIT 고지를 함께 들인다.
  - Tiptap 무료 부품에 터치 블록 이동이 생기면 drag-handle을 다시 본다.
