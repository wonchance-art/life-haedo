# Supabase JS 2.119.2

공식 UMD 원본을 수정 없이 동봉했습니다. 전역 `supabase.createClient`를 제공합니다. 앱 패키지 설치·빌드는 필요 없습니다.

- source: https://github.com/supabase/supabase-js/releases/tag/v2.119.2
- npm metadata: https://registry.npmjs.org/@supabase%2Fsupabase-js/2.119.2
- tarball: https://registry.npmjs.org/@supabase/supabase-js/-/supabase-js-2.119.2.tgz
- verified integrity: `sha512-4HvF4G2DwdqjmwPBpz9RHnXWfdK0wSkw4yBhxe64CdeF8gdxsTF9WZuHFuNWtQnHllq71ZDyAghr4Q8nC0m/NA==` (shasum `c67eb4c1053a3327936ef6c0ce8d2b85984f2e95`)
- tarball SHA-256: `7d30bf47ece9223a4b2a4d483cb8966f47f3031550b5f1457aab7893a404f1c6`
- `supabase.js` SHA-256: `8816af04d9915dbba1882d6f84f0b402dc40268063a63d9c66d24f52f371c263`
- published: 2026-11-19 UTC; retrieved: 2026-12-02 UTC

`supabase.js`는 tarball의 `package/dist/umd/supabase.js`입니다. 같은 tarball의 MIT LICENSE와 UPSTREAM-README.md를 보존합니다.
Auth/REST 등 SDK 구성요소는 원본 UMD에 포함됩니다. 외부 CDN 요청·새 앱 빌드 없이 사용하며, 앱의 계정/동기화 정책은 별도 adapter에서 검증합니다.

이전 동봉판은 2.117.2(`supabase.js` SHA-256 `59d39487c3589843b410322d8a3d562ce022aba1e5ccb16898ef3fb2a0da2ecd`)입니다. 판 사이의 동작 차이와 앱 영향은 `docs/life-tools-design/open-source-review.md`의 2026-12-02 갱신 기록에 있습니다.
