# 해도 — life-haedo

대표 메뉴는 **뉴스·일정·자료·설정**입니다(2026-11-02). 로그인 뒤 첫 화면은 일정 목록(내 글 날짜순)이며 단계 막대로 연·분기·월·주·일을 오가고, 연간 계획·목표·습관·연표는 같은 틀의 계획 화면에서 관리합니다(2026-11-08 [일정 통합 정리](docs/design-review/schedule-consolidation.md)). `글쓰기`는 모든 화면의 같은 자리(데스크톱 왼쪽 메뉴 맨 위, iPhone 오른쪽 위)에 있고, 옛 `?section=home|tools` 주소는 일정으로 이어집니다. 공개 표지·공개 페이지는 설정에 있습니다. 자료 메뉴에서 모아 보기·자료 작성을, 일정의 계획에서 연간 계획·목표·습관·연표를, 읽던 글의 더보기에서 해당 글의 공개·보관과 근거 파일을 엽니다. 설정의 파일은 **자료·글 / 계획·연표**로 모았습니다. [목적별 동선·검수·출시 상태](docs/design-review/purpose-workflow-implementation.md).

[다른 기기에서 같은 글 이어쓰기](docs/design-review/account-blog-continuity.md)의 구현·최종 로컬 검수를 마쳤습니다. 2026-11-01부터는 저장한 글과 초안(원본 사진 포함)을 BlogSync가 로그인한 모든 기기에 자동으로 올리고 받으며, 글별 받기·서버 보관 중지 선택은 없습니다. 충돌하면 최신 쪽을 남기고 진 쪽은 `복구 사본`으로 남깁니다([계정 연동 규칙](docs/design-review/account-sync-everywhere.md)). 공개는 계속 명시 선택입니다. 최종 통합 CI·출시 결과는 [PR123](https://github.com/wonchance-art/life-haedo/pull/123)에 갱신하며 실제 기기 확인은 별도입니다.

**뉴스 설정 → 추천 → 읽기 비교**에서 현재 조건의 소수 글을 고정하고, 원문을 직접 읽은 뒤 의향·읽은 범위·도움·목록 선호를 저장·재열기·삭제합니다. 저장한 판단은 계정 문서 동기화로 로그인한 모든 기기에 올라갑니다(2026-11-01). 응답은 좋아요나 학습 신호로 자동 반영하지 않습니다. `언어학`과 `Linguistics`의 좁은 연결, 태그 하나가 여러 추천 근거로 부풀려지지 않는 규칙, 공식 언어교육 연구 공급을 함께 보완했습니다. [사용·보존·검수](docs/design-review/discovery-quality.md).

작성 중인 글은 입력이 멈춘 뒤 0.3초, 연속 입력 중에는 최대 2초를 기준으로 **자동 임시저장**합니다. 초안은 BlogSync로 계정에 올라가 로그인한 모든 기기의 초안 목록에서 이어 씁니다(2026-11-01). **글 저장**한 본문·원본 사진도 비공개로 계정에 보관되며 공개는 별도로 선택합니다. 저장 완료 전 종료되거나 브라우저 자료를 삭제한 경우에는 마지막 입력을 복구하지 못할 수 있습니다. [보관·검수 범위](docs/life-tools-design/blog-completion.md).

[이 브라우저에서 글 찾기](docs/design-review/local-post-finder.md): **일정 → 글 메뉴 → 글 공개·보관**에서 목록과 별도로 저장된 글 본문을 읽기 전용으로 확인합니다. 현재 계정의 모든 공간과 명시 선택한 로그인 전 자료를 조사하고, 고른 글만 미리보기·파일 보관합니다. 실제 누락 글의 발견·복구는 사용자 브라우저의 조사 결과로 확인해야 합니다.

[뉴스](https://wonchance-art.github.io/life-haedo/index.html?section=news)에서 최신 외부 글을 바로 찾습니다. 뉴스 설정의 `관심 주제`·`출처·갱신`에서 표현·출처를, `언어 옵션`에서 콘텐츠 언어를 고르고, 원문 또는 선택한 언어의 번역 링크를 엽니다. 공개 RSS의 제목·링크 메타데이터만 자동 수집하며 본문은 복사하지 않습니다. 좋아요·담기는 독립 목록이고 개인 추천은 기본 꺼짐입니다. 링크를 명시 보관한 뒤 **이 자료로 글쓰기**로 정확한 자료가 연결된 작성 준비를 열고, 내 문단·출처를 골라 글 저장·재열기와 뉴스 복귀까지 이어갑니다. [뉴스에서 글 완성까지](docs/design-review/news-to-writing.md). [첫 예약 수집·현재 검수](docs/design-review/discovery-scheduled-operation.md), [동일 조건 읽기 비교](docs/design-review/discovery-field-languages.md), [현재 로드맵](docs/life-tools-design/roadmap.md)을 따릅니다.

뉴스는 **피드 / 좋아요 / 담기**로 둘러봅니다. 기사 제목은 원문, **글 옵션**은 자료 보관·읽음·관련 없음, **기사 정보**는 확보 범위와 추천 근거를 엽니다. **뉴스 설정 → 기록 관리 → 반응 해제 기록**은 좋아요와 담기를 모두 해제한 글이며 dislike가 아닙니다. **뉴스 설정 → 추천 → 읽기 비교**에서 직접 판단을 저장·재열기할 수 있습니다. [새 뉴스 UI·반응 의미](docs/design-review/news-social-redesign.md).

내 생각과 일상을 글로 쓰고, 기록과 취향을 모으는 개인 블로그.
메인은 실제 프로필·짧은 글쓰기·사진과 본문이 이어지는 SNS형 피드를 보여주고, 기존 메모·연표·목표·습관은 자료실과 계획에서 이어 쓴다. 빌드 없이 정적 호스팅에서 실행한다.

[사용 흐름 중심 개편·검수](docs/design-review/blog-user-journeys.md) · [SNS형 UX·UI 설계와 검수](docs/design-review/sns-blog-experience.md) · [블로그 중심 방향과 공개 후속](docs/life-tools-design/blog-platform-direction.md) · [메인 구현·검수](docs/design-review/blog-platform-home.md). 새 글·사진의 브라우저 비공개 보관과 기존 선택 내용의 공개 사본은 다른 범위다.

[글 관리·원본 사진·선택 공개](docs/life-tools-design/blog-completion.md)를 연결했습니다. **일정 → 글 메뉴 → 글 공개·보관**에서 저장 글·초안을 찾고 서버 보관 상태·재시도와 선택 공개를 관리합니다. 10월20일 사용자 결정으로 기본 작성기의 **글 저장 → 본문·모든 원본 사진의 계정 서버 비공개 보관**을 기본으로 하는 보완을 구현했습니다. 초안은 로컬이며 명시한 보관 중지와 공개 사진 선택·게시 동의는 유지합니다. 서버 실패 때도 로컬 글은 남으며, [PR120](https://github.com/wonchance-art/life-haedo/pull/120)의 전체 CI·배포와 공개 파일 대조를 완료했습니다. 방문자는 별도 블로그 주소에서 공개 목록과 글만 읽습니다. 원문에서 선택한 구절은 인용 글이나 9칸 구성으로 연결하며 정확한 버전으로 돌아갑니다. 새 인용의 구조화된 근거는 브라우저에 별도로 보관하므로 사진 ZIP·글별 서버 보관에는 포함되지 않습니다.

서버의 비공개 버킷·RPC·원본 사진 Edge와 필요한 자료 준비 설치, 통합 후보/Pages의 실제 확인 범위는 [최신 통합 출시 기록](docs/design-review/integrated-release-20261019.md)을 따릅니다. 개인 자료를 자동 전송·시험 게시하지 않으며 실제 Google·Apple 체험은 자동 검사와 구분합니다. [기존 블로그 설치 기록](docs/life-tools-design/blog-installation.md).

글·자료 준비·연재·9칸·공개 표지는 [통합 출시 #107](https://github.com/wonchance-art/life-haedo/pull/107)에서 운영에 반영했습니다. 아래 개별 작업 기록의 설치·배포 대기 설명은 당시 상태이며 실제 설치·출시는 통합 기록을 따릅니다.

[여행 글의 이탈·복귀](docs/design-review/travel-writing-resume.md)는 사진을 붙여 쓰던 페이지가 캐시에 유지되는 동안 입력과 작성기를 보존하고, 복귀 계정을 새로 확인한 뒤 같은 위치로 이어 쓰는 보완입니다. 사진 처리 중에는 이미 받아들인 본문만 로컬 보관하며 원본을 변환하거나 자동 전송하지 않습니다. OS 강제 종료·실제 Apple 체험과 검수 범위를 구분합니다.

[보관 범위·정확한 근거 파일](docs/design-review/preservation-portability.md): **관리 → 보관 범위·근거 파일**에서 자료별 브라우저·서버·파일 범위를 확인하고, 선택한 저장 글·원본 사진·9칸·필요한 정확 원문 버전을 비공개 ZIP으로 옮깁니다. 파일 내용을 확인한 뒤 현재 로그인한 계정의 새 작업공간에 복원하면 같은 옛 원문 구절과 저장 글 근거를 다시 열 수 있습니다. 계정 미연결 공간의 선택 자료도 원본을 보존한 새 사본으로 가져옵니다. 이 전용 파일은 기존 사진 ZIP·전체 자료 백업·글별 서버 보관과 구분하며 서버 연결·공개를 자동 시작하지 않습니다.

[글 이어쓰기·9칸 초안](docs/design-review/blog-continuity-usability.md): **내 페이지 → 9칸 구성 → 영역 선택 → 선택 영역으로 글쓰기 검토**에서 이미지와 전체 설명·출처를 확인하고 새 비공개 글 초안을 만듭니다. 원래 구성과 개인 메모·인용 근거는 그대로 두며, 서버 보관과 공개는 글에서 따로 선택합니다. 기기 간 글 충돌은 최신 비교를 다시 확인한 뒤 양쪽 사본을 보존하는 방식으로 해결합니다.

[연재·모음](docs/design-review/blog-series.md): **자료실 → 내 페이지 → 연재·모음**에서 저장한 사진·텍스트 글을 목차로 엮고 순서를 바꿔 이전·다음 편으로 읽습니다. 담은 시점의 본문과 원본 사진을 별도로 보관하며, 모음 ZIP은 내용을 확인한 뒤 새 모음으로 복원합니다. 공개할 때는 이미 공개한 글을 직접 골라 별도 공개 목차를 게시합니다. 개별 글과 목차의 철회는 각각 관리합니다. 브랜치 구현이며 운영 배포 전입니다.

[자료에서 내 글 완성하기](docs/design-review/material-writing.md): **자료실 → 선택 자료 페이지 → 자료로 글쓰기**에서 정확한 원문 버전을 비교하고, 내 문단과 채택한 구절을 개요로 정리해 기존 글 작성기로 이어 씁니다. 완성 글은 같은 준비 화면에서 선택 공개·철회와 근거 포함 ZIP 보관·새 공간 복원으로 연결합니다. 질문·자료 메모·작성 준비는 브라우저에 비공개로 남으며 글·공개본·근거 파일에 자동 포함하지 않습니다. 브랜치 구현이며 운영 배포 전입니다.

[기기 간 자료·개요 이어쓰기](docs/design-review/material-continuity.md): 2026-11-01부터 계정의 모든 작성 준비(질문·메모·개요와 선택한 정확 원문 전체)를 `material-continuity-sync.js`가 자동으로 비공개 송수신하고 삭제도 전파합니다. 검토·동의 단계는 없습니다. 저장한 글과 원본 사진은 BlogSync 자동 동기화로 옮기고, 같은 준비의 정확한 근거와 함께 설치합니다.

[공개 표지](docs/design-review/public-cover.md): **설정 → 공개 표지 → 새 표지**에서 이미 공개한 글·연재·9칸 형식 페이지를 골라 순서와 제목·소개를 정합니다. 전체 미리보기와 별도 동의 뒤 한 주소로 게시하며, 방문자는 현재 공개본을 읽고 정확한 표지 항목으로 돌아옵니다. 표지에는 본문·사진을 복사하지 않으며 표지 철회와 개별 항목 철회는 독립적입니다. 공개 표지는 기존 Share-v1을 재사용하며 새 SQL은 추가하지 않습니다.

[공개 9칸 취향 페이지](docs/design-review/nine-public.md): **자료실 → 선택 자료 페이지 → 9칸 구성 → 영역 선택 → 선택 영역 공개 검토**에서 제목·항목·출처를 미리보고 동의한 뒤 별도 공개 주소를 만듭니다. 방문자는 9칸에서 항목의 전체 제목·만든 사람·출처를 열어 읽으며, 지원되는 책 표지는 직접 켤 때만 불러옵니다. 처음 공개할 때 소개는 빈 입력에서 직접 쓰고, 다시 열면 이전에 공개한 제목·소개를 이어 고칩니다. 개인 설명·선택 이유·인용 근거·다른 영역은 자동 포함하지 않습니다. 비공개 수정은 명시 갱신으로만 반영되며 공개 철회는 원래 구성을 유지합니다. 브랜치 구현이며 운영 배포 전입니다.


[통합 릴리스·여행 글 검수와 배포 준비](docs/life-tools-design/blog-release-integration.md): 완료된 홈·작성기·시각 개편과 원본 보관·선택 공개·정확한 근거 파일을 한 후보에서 검수합니다. 이후 진행 중인 애니메이션은 별도이며, main 병합·서비스 배포·실제 Google/Apple 기기 체험과 구분합니다.

[배포 사이트](https://wonchance-art.github.io/life-haedo/) · 로컬 변경은 배포 전까지 사이트에 반영되지 않는다.

[핵심 경험 품질 기준](docs/design-review/core-experience.md): 읽던 원문에서 `함께 읽을 기록`을 바로 열고 같은 버전·위치로 돌아온다. 내 페이지는 본문·코멘트를 먼저 보여주며 설정은 펼쳐 편집한다. 짧은 지시도 목표·범위·보존·완료 기준으로 구체화하고, 기능 검사·사용 흐름·시각 검토를 나눠 확인한다. 후속 [구성 이어쓰기](docs/life-tools-design/device-continuity.md)는 명시 연결·양쪽 비교·복구 사본까지 구현했다. **신규 운영 SQL 설치와 배포는 대기 중**이며 [관리자 인계](docs/life-tools-design/composition-installation.md)를 따른다. 후속 [선택한 글쓰기 초안 이어쓰기](docs/design-review/writing-continuity.md)도 구현·검증했으며, 두 단계의 [Local 일괄 설치 순서](docs/life-tools-design/continuity-batch-installation.md)를 함께 준비했다.

[첫 책 작업실](docs/design-review/book-workshop.md): 기록 선택 → 회고 → 연도/묶음별 목차 → 장별 집필·개정 → 전체 점검 → PDF로 이어집니다. 선행 기능과 함께 Local 병합·운영 적용을 기다리는 브랜치 구현이며, 배포 사이트의 현재 기능으로 단정하지 않습니다.

[원고 중심 A안](docs/design-review/book-design-reset-integration.md): 비교 후 선택한 디자인을 실제 책 목록·집필·읽기에 적용했습니다. 원고를 앞세우고 목차·근거·관리는 펼쳐 사용합니다. 실제 앱 화면·기능 검증과 Local 인계는 연결 문서에서 확인할 수 있으며, 병합·배포와는 구분합니다.

[회고에서 목차로](docs/design-review/reflection-to-outline.md): 선택한 글의 앞부분을 읽고 현재 생각을 쓰며, 읽던 자료와 목차 후보로 돌아오는 흐름을 같은 A안으로 연결했습니다. 별도 후속 브랜치이며 Local의 통합·배포를 기다립니다.

[독자용 책자](docs/design-review/book-edition.md): 책 전체를 표지·목차·본문·출처 부록으로 읽고, 장을 고쳐 다시 확인한 뒤 A5/A4 HTML·PDF로 받습니다. 기존 검토용 출력은 유지하며 해석과 원문 본문은 각각 선택합니다.

[저장한 책으로 돌아오기](docs/design-review/book-completion.md): 홈에서 책과 목차를 찾고 원하는 장으로 바로 들어가 수정·출력합니다. 복원 전 책·장·개정본도 확인합니다.

[장에 자료 가져오기](docs/design-review/book-import-return.md): 집필 중 자료를 가져와 정확한 원문 버전을 고르고, 같은 장에 명시 연결한 뒤 원고로 돌아옵니다. 자료 보관과 장 연결은 별도 저장입니다.

[복원한 책으로 이어가기](docs/design-review/book-restore-entry.md): 통합 백업의 책 목록을 바로 열어 장을 선택하고 수정·출력합니다. 보관한 책과 기존 작업공간은 그대로 유지합니다.

전체 화면의 최신 디자인은 [Life 기준 사이트 재구성](docs/design-review/life-design-site.md)을 따른다.

후속 [자료 보관·복원·동기화](docs/design-review/life-management.md)는 JSON 내용 미리보기·새 사본 복원·이전 공간 복귀, 상태별 동기화 행동과 실패 복구를 정리한다. 연표 값과 계산은 유지한다.

[웹 글·출처 가져오기](docs/design-review/social-import.md)는 네이버 블로그·Instagram 링크의 원천 설정 제안, 복사한 본문·포함 범위 검토, 출처 주소 대조를 제공한다. 링크만으로 본문·사진·영상을 수집하지 않는다.

[첫 접속 홈과 기록 통합](docs/design-review/home-entry-proposal.md)은 최근 기록·묶음·내 페이지 요약을 현재 작업공간에서 보여준다. 묶음과 페이지 구성의 저장·이어쓰기·선택 공개는 글별 서버 보관과 별도다.

[기록 정리](docs/design-review/record-to-page.md): 기록의 체크 아이콘으로 여러 원문을 고른 뒤 묶음/내 페이지에 담는다. 읽던 원문은 연결 아이콘으로 바로 전달한다. 다음 화면에서 버전과 담을 곳을 확인하며 선택·취소만으로 저장하지 않는다.

앞선 [통합 홈과 검증](docs/design-review/unified-home.md)은 자료·연표를 기록에 묶고 목표·습관은 도구, 계정·동기화·백업은 관리에 배치한다.

자료 화면은 승인된 본문 중심 한 열과 A 인용 아이콘을 [실제 검색·원문·발췌 저장](docs/design-review/integration.md)에 연결했다. 후속으로 [가져오기·내 발췌·주제 모음](docs/design-review/collections-integration.md)도 정리하고 로컬 검증을 마쳤다. 최신 [피드 마감과 검증](docs/design-review/feed-refinement.md), [PR #20의 공개 적용 결과](https://github.com/wonchance-art/life-haedo/pull/20)를 함께 확인한다. `social-sample.html`과 `design-sample.html`은 저장 기능에 연결하지 않은 [이전 비교 시안](docs/design-review/README.md)이며 후속 화면 개발은 [DESIGN.md](DESIGN.md)를 따른다.

## 사용

1. 홈에서 Google 로그인하면 최근 기록과 각 기능 진입이 보인다. 기록을 누르면 원문과 저장한 문장·메모를 함께 볼 수 있다. 기록 상단의 연표 아이콘 → 연표 목록 → `새 연표`에서 이름과 기준 날짜를 입력한다. 목표·습관은 도구, 계정·백업·동기화는 관리에서 연다.
2. `＋ 추가`로 사건·기간·생각을 추가한다. 입력을 마치거나 `완료`를 누르면 기기에 저장된다.
3. `기록`에서 제목·내용·날짜와 종류로 찾고 편집한다. `⌘/Ctrl+K`로 전체 검색도 가능하다.
4. `파일 → 전체 문서 백업`으로 JSON을 보관한다. 가져오기는 항상 **새 사본**을 만든다.

- 행복도는 −1~+1. 같은 달의 사건·명시적 값은 평균을 내고, 기록이 없는 달은 기간 값으로 채운다.
- 연표에서 드래그·확대·기간 조절, 실행 취소/다시 실행, 지도·생애 격자, PNG/SVG 내보내기를 지원한다.
- 데이터는 브라우저 localStorage에 저장된다. 저장 상태는 상단에 표시된다. 브라우저 데이터 삭제에 대비해 파일 백업을 보관한다.
- 로그인은 공용 Supabase SDK의 Google OAuth·PKCE를 사용한다. 사용자가 별도 DB 키나 비밀번호를 입력하지 않는다. 운영 Google 제공자·콜백 등록과 Mac Comet에서의 실제 로그인·개인 화면 복귀를 확인했다. 공용 인증 PR #17은 병합되었으며 사용자의 정상 작동 확인을 받은 기반이다. 이번 디자인 검증과 이전 인증 검증은 구분한다.
- 계정 간 서버 접근은 RLS, 기기 자료 노출은 계정별 저장과 화면 보호로 제한한다. 기존 무소유 연표는 원본 백업·본인 확인 후 새 계정 사본으로 연결한다.
- [기존 연표 찾기·연결 재시도](docs/timeline-recovery.md): 빈 목록에서 기기 원본 연결과 JSON 백업 가져오기를 찾고, 서버 저장 실패 뒤 같은 사본으로 재시도한다. 실제 개인 연표의 복구 여부와 앱 개선을 구분한다.

## 자료 모아보기

**뉴스 바로 사용:** [뉴스 열기](https://wonchance-art.github.io/life-haedo/index.html?section=news) → Google 로그인 → 글 제목으로 원문 열기. 첫 화면은 최신 글이며, `주제·출처`에서 주제를 추가한 뒤 `관심순으로 보기`로 찾는다. 영문 글은 `Linguistics`처럼 원문에 쓰인 표현으로도 찾을 수 있다. `언어 옵션`에서 콘텐츠 언어와 번역할 언어를 따로 선택하고, 좋아요·담기는 각각의 목록에서 다시 연다. 개인 추천은 직접 켰을 때만 좋아요를 활용한다. [동작·검수](docs/design-review/news-ready.md) · [같은 언어로 읽기 비교](docs/design-review/discovery-field-languages.md).

기존 메모·글을 가져와 필요한 구절과 출처를 주제로 모으는 개인 도구다. [통합 홈](index.html)의 기록에서 연다. 기존 [life.html](life.html) 주소도 유지한다.

[직접 글쓰기](docs/design-review/direct-writing.md): 홈·기록의 연필 아이콘에서 제목과 본문을 쓰고 기록으로 저장한다. 초안은 계정에 자동 동기화되어 로그인한 모든 기기에서 이어 쓰며(2026-11-01, `writing-sync.js`), 저장한 글은 검색·발췌·묶음·내 페이지 선택에 사용할 수 있다. 수정은 새 본문 버전을 만들고 기존 발췌를 보존한다. 초안은 TXT로, 저장한 글은 기존 자료 백업으로 옮긴다.

[앱 표면 개선](docs/design-review/app-feel.md)은 옅은 색상·공통 탐색·검색 조작과 모바일 하단 편집 시트를 적용한다. 본문·원문 출처와 기존 기능은 유지하며 화면 크기 검증과 실제 기기 체험을 구분한다.

[선택한 페이지 공개](docs/design-review/page-publication.md)는 별도 사본의 게시·갱신·철회와 로그인 없는 방문 화면, 다른 기기에서도 접근하는 소유자 관리 목록을 구현한다. 운영 설치·배포 상태는 해당 기록을 따른다. 구성 동기화와 공개 게시를 구분하며, 초안 편집만으로 공개본을 바꾸지 않는다.

[영역별 최소 동작](docs/life-tools-design/working-sections.md): 기록의 `묶음`에서 원문을 묶고, `내 페이지`에서 보여줄 부분과 메모를 골라 비공개로 미리 본다. 도구의 [다시 찾기](docs/design-review/rediscovery.md)는 정확 검색과 기준 기록의 관련 자료 최대 3개·근거·제외/복원을 제공한다. 선택 자료 `회고`도 유지한다. 구성은 계정·작업공간별로 저장되며 2026-11-01부터 `CompositionSync`가 원문 연결 뒤 자동으로 모든 기기에 동기화한다([구성 이어쓰기](docs/life-tools-design/device-continuity.md)). 설정의 `자료·구성 백업`은 파일 사본용이다. SNS 자동 연결·공개 게시·AI 분석 기능은 아니다.

1. `가져오기`에서 Apple 메모·Obsidian·네이버 블로그·인스타그램 등 원천을 고르고 본문, UTF-8 `.txt`/`.md` 파일 또는 링크를 제공한다.
2. 받은 원문과 누락 범위를 확인한다. `자료만 보관`으로 끝내거나 필요한 구절을 선택해 주제와 보완 메모를 붙인다.
3. 모음에서 발췌를 열면 보관한 원문 구간을 확인할 수 있다. 링크만 있는 자료는 본문 미확보로 남는다.
4. JSON 백업에는 보관한 원문·발췌·출처를 포함한다. 복원은 새 작업공간 사본을 만든다. Markdown 내보내기는 읽기·재사용용이다.

- 선택한 여러 텍스트·Markdown 파일의 검토 단위는 로컬 구현·검증을 완료했다. `가져오기 → 여러 텍스트 파일 가져오기`에서 최대 10개·파일당 1 MiB·선택 합계 5 MiB를 로컬 초안으로 받고 한 파일씩 확인·확정한다. 파일 선택만으로 원문을 확정하거나 동기화를 새로 시작하지 않는다. [이번 단위의 흐름·실패 재개·직접 확인](docs/life-tools-design/r2-implementation.md)을 따른다.
- 일치한 원문 버전을 열고 발췌한 뒤 검색 목록으로 돌아오는 단위도 로컬 구현·검증을 완료했다. `원천 기록`에서 검색하면 버전별 문맥을 확인해 `자료 읽기`로 열고, `검색 결과로 돌아가기`로 조건을 유지한다. 과거 버전에만 있는 구절을 최신 버전으로 대신 열지 않으며 제목 일치와 본문 일치를 구분한다. [검색 체험·지원 한계·검증 결과](docs/life-tools-design/r2-search.md)를 참고한다.
- 새 자료는 이 브라우저의 IndexedDB에 저장된다. 기존 연표 localStorage·Supabase `charts`와 별도다.
- Mac·iPad·iPhone에서 이어 쓰려면 `기기 간 동기화`에서 올릴 작업공간의 동기화를 시작한다. 다른 기기는 같은 계정의 서버 목록에서 받는다. 공용 로그인만으로 미연결 자료를 올리지 않는다. 해도 프로젝트의 [SQL 설치와 HTTP 검증](docs/life-tools-design/local-handoff-verification.md)은 완료했다.
- 계정이 달라지면 이전 계정의 목록·본문·초안을 닫는다. 기존 무소유 자료는 직접 선택해 새 ID의 계정 사본으로 가져오며 원본을 유지한다. 계정 연결 정보는 백업에 넣지 않는다.
- 양쪽 변경이 충돌하면 비교 후 선택하고 다른 쪽은 새 로컬 사본으로 보관한다. 오프라인 편집과 전송 대기는 브라우저에 남으므로 데이터 삭제 전 JSON 백업이 필요하다. 백업 파일 복원은 새 사본이며 기존 공간과 자동 연결하지 않는다.
- 미디어·PDF·OCR·계정 전체 내보내기·자동 웹 수집·AI 추출은 현재 입력 지원 범위에 포함하지 않는다. 텍스트 파일은 한 건당 1 MiB까지 받는다.
- Apple 메모의 공식 파일 내보내기 지원을 뜻하지 않는다. Obsidian YAML·위키 링크·미디어 참조는 문자로 보관하며 해석·연결·첨부 수집을 실행하지 않는다. 파일 수정 시각을 원작성일로 대신하지 않는다.
- 개인 브라우저 프로필에서 사용한다. 로컬 저장은 암호화·기기 잠금이나 별도 백업을 뜻하지 않는다. 브라우저 데이터를 지우기 전에 실제 백업 파일을 보관한다.
- 새 자료 화면은 연표 편집 엔진과 외부 지도를 로드하지 않는다. 파일 내용·Markdown은 실행하지 않고 받은 텍스트로 표시한다.
- 개인 공간의 `연표·목표·습관 백업`과 자료 화면의 `자료 JSON 백업`은 별도 형식이다. 각 화면에서 복원하며 서로의 자료를 포함한다고 표시하지 않는다.
- 자료 백업·읽기용 Markdown에는 확정한 자료만 들어가며 검토 초안·파일 선택 목록·실패/미읽기 항목·전송 대기 요청·계정 연결은 제외된다. 새로고침으로 재개할 수 있는 것은 같은 브라우저·계정·작업공간에 저장된 검토와 결과이며, 저장되지 않은 파일은 다시 선택해야 한다.

현재 화면·인증·자료 경계는 [공용 인증·자료 통합 기록](docs/supabase-integration.md)을 따른다. 이전 단계의 구현·검증은 [R1 로컬 구현](docs/life-tools-design/r1-implementation.md)과 [R3 개인 동기화](docs/life-tools-design/r3-implementation.md)에 남아 있다.

## 로컬 실행과 검사

새 글 찾기 체험은 로그인 후 **뉴스 → 관심 확인 → `AI` 또는 `전시` 입력·보관 → 새 글 찾기**로 진행한다. 준비된 카탈로그에서는 각각 5개·3개가 표시되며 관심에 맞는 글이 없으면 수를 채우지 않는다. 제목으로 원문을 열고 돌아온 뒤 `링크 보관 검토 → 원문·출처 확인 → 자료만 보관`을 누른다. 보관한 글을 확인하고 목록으로 돌아오면 같은 URL은 제외된다. 읽음·관련 없음은 직접 누를 때만 반영하며 되돌릴 수 있다. 개인 화면에는 공용 인증 설정이 필요하고 검사에서 사용한 익명 인증 모사는 실제 Google 로그인을 대신하지 않는다.

공급을 새로 수집하려면 `python3 scripts/update-discovery-feed.py --report /tmp/haedo-discovery-update.json`을 명시 실행한다. 일부 출처 실패는 종료 코드 2와 출처별 실패·이전 성공 자료로 남는다. 현재 D2는 robots의 HTTP 이동으로 실패 상태다. 화면의 `목록 다시 불러오기`는 준비된 JSON을 다시 받으며 원천 피드를 갱신하거나 사이트를 배포하지 않는다.

관심순·최신순 공개 비교 자료는 `node scripts/evaluate-discovery.cjs --out .local/discovery-comparison-new`로 만든다. 같은 카탈로그에서 고정 공개 관심 9개를 비교한 JSON·Markdown과 미평가 양식을 생성한다. 기존 폴더는 덮어쓰지 않으며 개인 관심·자료·피드백은 읽거나 전송하지 않는다. 후보 수나 교집합으로 실제 유용성을 판정하지 않는다. 현재 신간은 7개(표시 5), 공연은 1개이며 독서·클라우드·기후변화·접근성은 표현 일치 0개다.

Node.js 20 이상과 Python 3이 필요하다. 앱용 패키지 설치와 빌드는 없다.

```sh
npm run check
npm test
npm run dev
```

`http://127.0.0.1:4173`에서 확인한다. 서버 종료는 실행 터미널에서 `Ctrl+C`.
Node 없이 화면만 실행하려면 `python3 scripts/dev-server.py`. 이 서버는 OAuth 콜백 쿼리를 로그에 남기지 않는다.
공개 홈은 설정 없이 열린다. 개인 화면은 [공용 인증 설정](docs/platform.md)이 필요하며, 저장소의 빈 설정을 실제 연결 완료로 취급하지 않는다.

로컬 주소와 배포 사이트는 저장 공간이 다르다. 개발 시 익명 샘플을 사용하며 개인 기록·DB 설정은 자동으로 옮겨오지 않는다.
지도·장소 검색·폰트는 외부 서비스에 의존한다. 이미 검증해 열린 화면은 오프라인 편집을 보존한다. 개인 화면을 처음 열거나 새로고침하면 서버에서 계정을 다시 확인해야 한다.

- `npm run check`: JavaScript 구문, 로컬 리소스와 PWA 셸.
- `npm test`: 날짜·데이터 보존·동기화 충돌·서비스워커 회귀 검사.
- `npm run test:sql-replay`: 일회용 로컬 PostgreSQL에 테스트 전용 Supabase 대역(`tests/helpers/supabase-pg-stub.cjs`)과 `supabase/migrations/` 전체를 파일 이름 순서로 적용한다. 계정 동기화 설치 SQL 재실행의 무변경, 네이버 상태 확인 12행(5.5 포함), [SQL 최종 정의 목록](docs/design-review/sql-final-definitions.md)을 함께 확인한다. 검토할 운영 SQL은 `npm run test:sql-replay -- 경로.sql`로 재생한 DB의 새 사본에 먼저 적용해 본다. PostgreSQL이 없으면 건너뛰고(`SQL_REPLAY_REQUIRED=1`이면 실패), `npm ci --prefix tests/sql-ci`가 필요하다. 실제 Supabase(Auth·Storage·pg_cron·pg_net·Vault)와 같다는 증명은 아니다.
- 마이그레이션을 추가하거나 고치면 `node scripts/sql-final-definitions.mjs`로 최종 정의 목록을 다시 만든다.
- 실제 편집과 모바일 화면은 프로젝트 스킬의 격리 브라우저 절차로 검증한다.
- 브라우저 검사는 `tests/*-browser.cjs`를 하나씩 `node`로 실행한다. 먼저 `npm run dev`(4173) 또는 `python3 scripts/dev-server.py --port 4184`(CI와 같은 서버)를 띄우고 `BASE_URL`을 그 주소로 맞춘다. 검사마다 기본 주소가 다르므로 `BASE_URL`을 생략하지 않는다. 모든 요청이 `ERR_CONNECTION_REFUSED`로 끝난 출력은 검사 결과가 아니다. 설치된 Playwright와 Chromium은 `PW_MODULE_PATH`·`CHROMIUM_PATH`로 지정한다. 예: `BASE_URL=http://127.0.0.1:4173 node tests/structure-baseline-browser.cjs`.
- CI가 실제로 실행하는 검사의 목록과 순서는 [`.github/workflows/pages.yml`](.github/workflows/pages.yml)이 기준이다. 이 README에는 실행 방법만 적는다.
- `--prepare-database`를 받는 스위트는 실제 PostgreSQL에 마이그레이션을 설치한 뒤 검사한다. CI는 네트워크 없는 `postgres:17` 컨테이너(`haedo-blog-postgres-N`)를 쓴다. 로컬에서는 소켓 전용 일회용 클러스터를 `BLOG_POSTGRES_SOCKET`(소켓 디렉터리 절대 경로)으로 지정할 수 있다.
  - DB 이름(`BLOG_POSTGRES_DATABASE`)은 `haedo_blog_qa` 또는 `haedo_blog_qa_…` 형식이어야 한다. 다른 이름은 거절한다.
  - 클러스터는 UTF-8로 만든다(`initdb -E UTF8`). `SQL_ASCII`이면 한글·이모지 길이 검사가 바이트로 계산되어 준비 이어쓰기 등이 `life_material_invalid_remote_data`로 실패한다.
  - 소켓 파일 경로(`디렉터리/.s.PGSQL.5432`)는 107바이트 이하여야 한다. `postgres` 사용자가 그 디렉터리까지 들어갈 수 있어야 하며, 서버가 도는 동안 권한을 다시 좁히면 서버가 멈춘다.
- (당시 기준) 이전 기능 통합 검사에서 여러 파일 검토와 정확한 원문 검색을 포함해 Node 181개·브라우저 60개가 통과했다. 현재 검사 수와 다르다. 별도 관리자 검증에서 실제 Mac Comet의 Google 로그인·개인 공간 새로고침·자료 화면 진입을 확인했다. iPad/iPhone·한글 IME·Files 제공자는 미검증이다. 해당 기능 PR #17/#19는 병합되었으며 이번 디자인 변경의 검증과 적용 상태는 [최신 기록](docs/design-review/feed-refinement.md)을 따른다. [통합 검증의 환경과 한계](docs/supabase-integration.md#실제-로그인-확인과-남은-외부-항목), [검색 단위의 검사별 결과와 한계](docs/life-tools-design/r2-search.md#검증-상태)를 참고한다.
- `main` 푸시는 GitHub Pages 배포로 이어진다.
- 운영 DB 조회용 MCP는 `.mcp.json`의 `haedo-supabase`다. 해도 프로젝트 하나에만 연결하며 조회와 운영 SQL·마이그레이션·Edge 함수 적용이 가능하다. 운영 쓰기는 `AGENTS.md` 운영 체계의 운영 DB 절차를 따른다. 클라우드 환경에 아래 두 가지를 넣는다.
  - 환경 변수 `HAEDO_SUPABASE_PROJECT_REF`, `SUPABASE_ACCESS_TOKEN`(Supabase 개인 액세스 토큰)
  - 네트워크 허용 도메인 `mcp.supabase.com`

  토큰 값은 저장소·대화에 넣지 않는다. 개인 글 본문은 조회 결과로 꺼내지 않는다.

## 코드와 작업 지침

| 경로 | 역할 |
| --- | --- |
| `index.html`, `login.html`, `workspace.html` | 통합 홈·Google 로그인·연표 목록/관리 |
| `assets/haedo-navigation.js`, `assets/haedo-shell.css` | 뉴스·일정·자료·설정 공통 탐색과 화면 스타일 |
| `timeline.html`, `goals.html`, `habits.html` | 계정별 연표·목표·습관 |
| `assets/platform-*.js` | 공용 인증·계정 저장·플랫폼 화면·자료 원격 어댑터 |
| `assets/app.css` | 테마·그래프·반응형 레이아웃 |
| `assets/app.js` | 연표 계산·렌더링·편집·로컬 저장·지도·클라우드 연결 |
| `assets/data.js` | 달력 검증·데이터 정규화·안전한 가져오기 |
| `assets/sync.js` | 문서별 전송 큐·조건부 원격 쓰기 |
| `assets/workspace.js` | 기록 보기·파일 메뉴·모달 포커스 |
| `life.html`, `assets/life/` | 자료 가져오기·원문/발췌·모음·새 로컬 저장·백업 사본 복원 |
| `vendor/idb/` | 버전 고정한 IndexedDB 래퍼와 ISC 고지 |
| `vendor/supabase/` | 버전 고정한 공식 Supabase SDK와 MIT 고지 |
| `supabase/migrations/` | 새 생활 자료의 소유자 권한·CAS 동기화 SQL |
| `sw.js` | 버전별 오프라인 앱 셸 |
| `tests/` | Node 표준 테스트 러너를 사용하는 회귀 검사 |

- [AGENTS.md](AGENTS.md): Claude/Codex 공통 규칙과 운영 체계(Claude 총괄). 기능별 상세는 [기능별 작업 계약](docs/agents/feature-contracts.md)
- [프로젝트 스킬](.agents/skills/life-haedo-dev/SKILL.md): 실행·검증 절차
- [현재 구조와 과거 설계](docs/architecture.md)
- [GPT-6 설정 조사](docs/codex-setup.md)
- [2026-09-10 리뷰 이력](docs/review-update.md)

스크러버·검색 등 일부 UX 패턴은 [Timelines Studio](https://github.com/sreegjl/timelines)(GPL-3.0)에서 착안해 독자 구현했다.

### 컬렉션 보관함

로그인 후 자료 → 컬렉션, 또는 `index.html?section=records&view=collection`에서 직접 입력·검색·수정·보관·전용 백업/사본 복구를 사용합니다. 계정·작업공간별 저장이며 2026-11-01부터 자료 분류 메타와 함께 계정에 자동 동기화됩니다. 공개는 미연결입니다. [검증 증거와 Local 인계](docs/design-review/collection-library.md).

컬렉션 출처 주소의 **주소로 정보 확인**에서 GitHub 저장소/YouTube 영상의 후보를 검토하고 선택한 제목·주소·종류만 입력에 적용할 수 있습니다. 저장은 별도이며 개인 메모·만든 사람은 자동 변경하지 않습니다. GitHub는 실제 브라우저 조회 확인, YouTube는 환경 네트워크 제한으로 모의 응답 검증까지입니다. [검증·Local 인계](docs/design-review/collection-metadata.md)를 참고하세요. 표지·임베드는 이번 범위가 아닙니다.

컬렉션의 **외부 이미지 보기**는 책(Open Library ISBN/edition)·영상(YouTube)의 표지/썸네일을 선택적으로 표시합니다. 책 편집의 **표지·썸네일**에서 ISBN을 출처로 연결할 수 있으며 저장·백업 형식은 그대로입니다. 외부 이미지는 기본 꺼짐이고 파일로 백업하지 않습니다. [검증 화면·제공자 접속 제한·Local 인계](docs/design-review/collection-covers.md). 현재 Cloud 검증은 이미지 응답 fixture 기준이며 실제 제공자 접속은 네트워크 설정 또는 Local 검증이 필요합니다.

컬렉션 `+`는 **찾기 → 선택 → 메모 → 저장**으로 이어집니다. 이름은 내 컬렉션에서 찾고, YouTube·GitHub는 링크를 명시 조회합니다. 기존 항목은 메모를 이어 쓰고 신규 후보는 정보를 확인한 뒤 저장합니다. [화면·검증·Local 인계](docs/design-review/collection-picker.md). 외부 음악/장소 이름 검색과 글·프로필 첨부는 후속입니다.

### Obsidian 보관함 전체 가져오기

깨끗한 Git 보관함은 `node scripts/import-obsidian-vault.mjs --vault /private/vault --output /private/new-export --repository https://github.com/OWNER/REPO`로 변환합니다. 모든 Markdown과 보조 파일을 각각 `notes.json`·`supporting-files.json`에 보존하고, 전체 Git 이력·해시/미해결 참조 목록도 남깁니다. `review.html`·`review.json`은 판단할 노트와 첨부/외부 주소/보조 파일 안내를 구분하고 중복 참조를 묶습니다. 개인 출력은 앱 저장소 밖에만 생성합니다. 로그인 후 설정의 내보내기·사본 복원에서 JSON을 새 작업공간으로 복원하세요. [범위·보존·사용 순서·한계](docs/design-review/obsidian-vault-integration.md).

`review-tool.html`에서는 같은 폴더의 변환 파일 6개를 선택해 원문/후보를 비교하고, 참조별 선택 저장·재열기 → 변경 미리보기 → 새 사본 ZIP을 사용할 수 있습니다. 기존 패키지에는 `node scripts/create-obsidian-review-tool.mjs --output /private/review-tool.html`로 도구만 추가하세요. CLI의 `node scripts/apply-obsidian-decisions.mjs --input PATH --decisions FILE --preview`는 검증·집계만, `--output NEW_PRIVATE_PATH`는 별도 새 패키지를 만듭니다. 실제 연결은 명시 선택만 반영하며 원문과 기존 작업공간을 유지합니다. [사용 순서·보존·검수](docs/design-review/obsidian-decisions.md).

변환기는 `vault-package.zip`도 만듭니다. 설정 → 내보내기·사본 복원의 **Obsidian 패키지에서 복원**에서 이 ZIP 또는 검토 도구의 새 사본 ZIP을 그대로 선택하세요. 노트와 선택한 보조 파일 공간을 한 번에 새 사본으로 복원하며 저장 실패 시 둘 다 반영하지 않습니다. 검토 도구도 ZIP 직접 열기를 지원합니다. [ZIP 검토·동시 복원·기존 공간 보존](docs/design-review/obsidian-package.md). [서버 받기·정확 위치·검색 복귀 품질 검수](docs/design-review/obsidian-hardening.md). 로컬 브라우저 검사는 `BASE_URL=http://127.0.0.1:4173`을 명시하면 `npm run dev`와 주소를 맞출 수 있습니다.


네이버 블로그 연결은 로그인 뒤 **자료 → 네이버 블로그 연결** 또는 **가져오기 → 네이버 블로그 아이디로 연결**에서 연다. 실행 주소는 `index.html?section=records&view=naver-blog`다(옛 `section=tools` 주소도 열린다). 같은 계정의 기존 연결을 고른 뒤 확인한 공개 목록과 현재 공간 자료를 대조하고, 과거 글의 본문·사진 수집을 명시 요청한다. 수집 사본 검토 → 자료로 받기/새 원문 버전으로 보완 → 정확 원문과 사진 보기 → 선택 사진의 새 비공개 글 초안 또는 전용 ZIP 저장으로 이어진다. 원문 전체를 새 글에 자동 복사하거나 공개하지 않는다.

수집 사진은 최초 업로드 원본 여부 미확인이며 실패/미보관 범위를 따로 표시한다. 전용 ZIP은 선택한 원문 한 버전과 사진만 담고 개인 메모·발췌·작성 글·계정 연결을 제외해 새 독립 공간으로 복원한다. 기존 자료 JSON·글 ZIP과는 별도다. 운영 수집·예약 상태는 [최신 로드맵](docs/life-tools-design/roadmap.md)과 `PRODUCT.md`의 네이버 절을 따르며, 구현·합성 검수를 실제 수집 완료로 표시하지 않는다. [기존 연결·설치](docs/design-review/naver-blog-connection.md), [본문·사진 구현과 실제 가동 조건](docs/design-review/naver-capture-completion.md).
