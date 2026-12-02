/* Unified entry journeys: real app/SDK/IDB, anonymous intercepted Auth only.
 * npm run dev; node tests/unified-home-browser.cjs
 * Never uses real Google, production Supabase or Apple-device claims.
 */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { openRecordsMenu } = require('./helpers/feature-menus.cjs');
const { instantScroll } = require('./helpers/instant-scroll.cjs');
const { withStartupState, startupTrail } = require('./helpers/startup-state.cjs');
const { FakeCloud, platformContext, accounts, cloud, base, openManagement, openAccount, openBackupCenter } = require('./life-sync-browser.cjs');
function playwright() {
  for (const name of [process.env.PW_MODULE_PATH, 'playwright', 'playwright-core', '/opt/codex/cua_node/lib/node_modules/playwright'].filter(Boolean)) {
    try { return require(name); } catch (error) { if (error.code !== 'MODULE_NOT_FOUND') throw error; }
  }
  throw new Error('Set PW_MODULE_PATH to the installed Playwright module.');
}
const settle = page => page.waitForFunction(() => !document.querySelector('.life-app[aria-busy="true"]'));
// The waits and their time limits are what they were. When one fails, the error also says where the app's startup
// stood (helpers/startup-state.cjs): the #lifeStartup notice and its earlier changes, which half of the condition was
// missing, readyState, scripts and the address without query values.
async function ready(page) {
  await withStartupState(page, 'ready()', async () => {
    await page.waitForFunction(() => globalThis.HaedoLife?.Shell?.storage && !document.querySelector('#lifeApp').hidden);
    await page.evaluate(() => HaedoLife.Shell.ready);
  });
}
async function shellReady(page) {
  await withStartupState(page, 'shellReady()', async () => { await page.waitForFunction(() => globalThis.HaedoLife?.Shell); await page.evaluate(() => HaedoLife.Shell.ready); });
}
// The main area at rest: a screen's enter motion (HaedoMotion, a 160–260ms translate that starts once the screen is
// drawn) has ended, so a caller measures boxes where they come to rest. It waits two frames (the motion starts after
// the draw) and then for the finite animations of #lifeMain only, never for a read (aria-busy): checks of late
// responses hold a read across nav() on purpose (home-entry, subview-navigation), so nav()'s wide path does not wait
// and the side that measures does (2026-11-18, N re-review m-b: at 1440 nav(page, 'tools') returned while Y was still
// moving, up to 8px off, in 11 of 12 runs).
async function atRest(page) {
  await page.evaluate(async () => {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const main = document.querySelector('#lifeMain');
    if (main) await Promise.all(main.getAnimations({ subtree: true }).filter(animation => Number.isFinite(animation.effect?.getComputedTiming().endTime)).map(animation => animation.finished.catch(() => {})));
  });
}
// 2026-11-16 menu 뉴스·일정·노트·자료·설정 (notes-menu): the former home (일정's list until then) is 노트; the
// former tools (계획) is 일정's Y, opened from the 보기 단위 switch as a person does. 일정 itself opens a calendar unit.
async function nav(page, section) {
  const control = page.locator('[data-haedo-navigation] [data-haedo-section="' + (section === 'home' ? 'notes' : section === 'tools' ? 'schedule' : section) + '"]');
  const planSwitch = page.locator('#lifeApp [data-schedule-view="tools"]');
  if (section !== 'tools' || !await planSwitch.isVisible()) { await control.click(); await settle(page); }
  if (section === 'tools') {
    // A phone has no 보기 단위 bar: 일정 opens a unit and its ‹ goes up to 연 (월 → 연, 일 → 월 → 연).
    if ((page.viewportSize()?.width || 1440) > 760) { await planSwitch.click(); await settle(page); }
    else {
      for (let step = 0; step < 3; step++) {
        const up = page.locator('#lifeApp .schedule-up');
        await page.locator('#lifeMain[data-mode="tools"], #lifeApp .schedule-up').first().waitFor();
        if (!await up.count()) break;
        const from = await page.locator('#lifeMain').getAttribute('data-mode');
        await up.click();
        await page.waitForFunction(mode => document.querySelector('#lifeMain')?.dataset.mode !== mode, from); await settle(page);
      }
      await page.locator('#lifeMain[data-mode="tools"]').waitFor();
      // The ‹ up is a back motion (translateX for 200ms) that starts once Y is drawn: a caller measures the rows where
      // they come to rest. Wait for the calendar's read, two frames (the motion starts after it), then the finite
      // animations of the main area (as blog-writing-completion-browser waits for them). Only this phone path moves by
      // ‹; the wide path's bar switch is unchanged (its callers hold reads across it and measure nothing moving).
      await page.waitForFunction(() => document.querySelector('#lifeSchedule')?.getAttribute('aria-busy') === 'false');
      await atRest(page);
    }
    await page.locator('#lifeMain[data-mode="tools"]').waitFor();
  }
  assert.equal(await control.getAttribute('aria-current'), 'page');
}
async function button(page, name) { await page.getByRole('button', { name, exact: true }).click(); await settle(page); }
async function assertCommonNavigation(page) {
  // The brand is another link to the first screen, separate from the five section
  // controls (2026-11-16: 뉴스·일정·노트·자료·설정; until then four, 일정 at index.html); 글쓰기 is its own control above them.
  assert.deepEqual(await page.locator('[data-haedo-navigation] a[data-haedo-section]').evaluateAll(links => links.map(link => ({
    section: link.dataset.haedoSection, href: link.getAttribute('href'), label: link.getAttribute('aria-label')
  }))), [
    { section: 'news', href: 'index.html?section=news', label: '뉴스' },
    { section: 'schedule', href: 'index.html?section=schedule&view=month', label: '일정' },
    { section: 'notes', href: 'index.html?section=notes', label: '노트' },
    { section: 'records', href: 'index.html?section=records', label: '자료' },
    { section: 'manage', href: 'index.html?section=manage', label: '설정' }
  ]);
  const write = page.locator('[data-haedo-navigation] a[data-haedo-compose]');
  assert.equal(await write.count(), 1); assert.equal(await write.getAttribute('href'), 'index.html?compose=1');
  assert.equal(await write.getAttribute('aria-label'), '글쓰기'); assert.equal(await write.getAttribute('data-haedo-section'), null);
  const brand = page.locator('[data-haedo-navigation] .haedo-brand');
  assert.equal(await brand.count(), 1); assert.equal(await brand.getAttribute('href'), 'index.html');
  assert.equal(await brand.getAttribute('aria-label'), '해도 홈');
}
const stored = page => page.evaluate(async () => HaedoLife.Shell.storage.read(await HaedoLife.Shell.storage.getActive()));
async function logoutToPublicHome(page) {
  await openAccount(page);
  const previousDocument = await page.evaluate(() => __homeInstance);
  await button(page, '로그아웃');
  // Both the private view and the redirect use index.html. Matching pathname
  // can resolve on the old document, before location.replace commits.
  await page.waitForFunction(previous => window.__homeInstance && __homeInstance !== previous, previousDocument);
  await shellReady(page);
  assert.equal(new URL(page.url()).pathname, '/index.html');
}

// instantScroll (not a Playwright option): by default a context is the page as the app serves it, its smooth scrolling
// included (html{scroll-behavior:smooth} in assets/life/ui.css). { instantScroll: true } makes the top document scroll
// at once (helpers/instant-scroll.cjs), so a click never lands on a page that Playwright's own scroll-into-view or a
// focus is still moving (2026-11-24 load-timeouts record, section 3).
// It is a choice of one suite, never the default: a context that scrolls at once cannot notice an app scroll that lost
// its behavior: 'instant'. Making it the default was tried and withdrawn on 2026-12-02 (same record, 후속): suites
// whose single read of a position guards such a line went blind (blog-user-journeys, book-manuscript-layout). Ask
// for it only after the miss was reproduced in that suite and a one-line mutant showed that its assertions do not
// lean on how the app scrolls.
async function makeContext(browser, server, device, seed = accounts.a, options = {}) {
  const { instantScroll: scrollAtOnce = false, ...contextOptions } = options;
  const context = await browser.newContext({ serviceWorkers: 'block', acceptDownloads: true, viewport: { width: 820, height: 1000 }, ...contextOptions });
  if (scrollAtOnce) await instantScroll(context);
  await startupTrail(context);
  await platformContext(context, server, device, seed);
  // Existing goal/habit/workspace screens read their own platform tables.
  // Return empty anonymous collections; writes still fail the FakeCloud contract.
  await context.route(`${cloud}/rest/v1/**`, route => {
    const url = new URL(route.request().url());
    if (route.request().method() === 'GET' && ['/rest/v1/haedo_documents', '/rest/v1/haedo_items', '/rest/v1/charts'].includes(url.pathname))
      return route.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '[]' });
    return route.fallback();
  });
  await context.addInitScript(() => {
    window.__homeDbOpens = []; window.__homeInstance = Math.random().toString(36);
    const open = IDBFactory.prototype.open;
    IDBFactory.prototype.open = function (...args) { __homeDbOpens.push({ verified: !!globalThis.HaedoAuth?.user }); return open.apply(this, args); };
  });
  return context;
}
function observe(page, report, name) {
  page.on('console', event => {
    if (event.type() !== 'error') return;
    if (page.expectedAuthFailure && event.location().url.startsWith(cloud) && /Failed to load resource:.*ERR_INTERNET_DISCONNECTED/.test(event.text())) report.expectedErrors++;
    else report.consoleErrors.push({ check: name, message: event.text() });
  });
  page.on('pageerror', error => report.pageErrors.push({ check: name, message: error.message }));
}
async function importExcerpt(page, title, raw, quote) {
  await nav(page, 'records'); await button(page, '가져오기');
  await page.locator('#lifeImportTitle').fill(title); await page.locator('#lifeImportText').fill(raw);
  await button(page, '원문·출처 확인');
  await page.locator('#lifeReviewText').evaluate((el, text) => {
    const start = el.value.indexOf(text); if (start < 0) throw new Error('Fixture quote missing');
    el.focus(); el.setSelectionRange(start, start + text.length); el.dispatchEvent(new Event('select', { bubbles: true }));
  }, quote);
  await page.locator('#lifeExcerptTopic').fill('다시 읽기'); await page.locator('#lifeExcerptNote').fill('출처를 기억할 익명 메모');
  await button(page, '발췌 후보 추가'); await button(page, '선택한 발췌 모음에 반영');
}
function annotation(message) {
  if (process.env.GITHUB_ACTIONS) console.error('::error title=Unified home::' + String(message).replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A'));
}
async function main() {
  await fs.mkdir('.local/unified-home', { recursive: true });
  const browser = await playwright().chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const report = { checks: [], consoleErrors: [], pageErrors: [], expectedErrors: 0, realRemoteWrites: 0 };
  async function check(name, run, seed = accounts.a) {
    if (process.env.HOME_TEST_MATCH && !new RegExp(process.env.HOME_TEST_MATCH).test(name)) return;
    const server = new FakeCloud(), device = 'home-' + report.checks.length;
    const context = await makeContext(browser, server, device, seed), page = await context.newPage(); page.setDefaultTimeout(15000); observe(page, report, name);
    try { await run({ page, context, server, device }); assert.equal(server.writes().length, 0); report.checks.push({ name, pass: true }); console.log('PASS ' + name); }
    catch (error) {
      report.checks.push({ name, pass: false, error: error.stack }); console.error('FAIL ' + name + '\n' + error.stack); annotation(name + '\n' + error.stack);
      await page.screenshot({ path: '.local/unified-home/failure-' + report.checks.length + '.png', fullPage: true }).catch(() => {});
    }
    finally { await context.close(); }
  }
  try {
    await check('anonymous common home is usable in all sections without redirect or private IDB', async ({ page }) => {
      for (const suffix of ['', '?section=news', '?section=tools', '?section=manage']) {
        await page.goto(base + '/index.html' + suffix); await shellReady(page);
        assert.equal(new URL(page.url()).pathname, '/index.html'); assert.equal(await page.locator('#lifeWelcome').isVisible(), true);
        assert.equal(await page.locator('#lifeApp').isHidden(), true); assert.deepEqual(await page.evaluate(() => __homeDbOpens), []);
        assert.equal(await page.title(), '해도 · 내 블로그', 'the public home keeps its own tab title (2026-11-08 S2)');
        await assertCommonNavigation(page);
        assert.equal(await page.locator('[data-life-login=compose]').isVisible(), true);
        assert.equal(await page.locator('[data-life-return-login]').isVisible(), true);
        assert.match(await page.locator('[data-life-login=compose]').getAttribute('href'), /compose%3D1/);
      }
    }, null);
    await check('public readonly home does not mount even an authenticated account', async ({ page }) => {
      await page.goto(base + '/index.html?view-only=1'); await shellReady(page);
      assert.equal(await page.locator('#lifeApp').isHidden(), true); assert.deepEqual(await page.evaluate(() => __homeDbOpens), []);
      assert.equal(await page.evaluate(() => HaedoLife.Shell.storage), null);
    });
    await check('server verification completes before any account storage opens', async ({ page, context }) => {
      let release, entered; const gate = new Promise(resolve => { release = resolve; }), arrived = new Promise(resolve => { entered = resolve; });
      await context.route(`${cloud}/auth/v1/user`, async route => { entered(); await gate; return route.fallback(); });
      try {
        await page.goto(base + '/index.html?section=tools', { waitUntil: 'domcontentloaded' }); await arrived;
        assert.equal(await page.locator('#lifeApp').isHidden(), true); assert.deepEqual(await page.evaluate(() => __homeDbOpens), []);
      } finally { release(); }
      await ready(page); assert.equal(await page.locator('[data-haedo-navigation] a[data-haedo-section="schedule"]').getAttribute('aria-current'), 'page');
      assert.equal(await page.locator('#lifeMain').getAttribute('data-mode'), 'tools');
      assert.ok((await page.evaluate(() => __homeDbOpens)).length > 0);
      assert.ok((await page.evaluate(() => __homeDbOpens)).every(item => item.verified));
    });
    await check('Google PKCE fixture returns to selected home section with only allowed query state', async ({ page, server, device }) => {
      server.oauthAccounts.set(device, accounts.a);
      await page.goto(base + '/index.html?section=manage&view=transfer&unknown=drop'); await shellReady(page);
      // General login preserves the destination; the first-write CTA has its own compose intent.
      await page.locator('[data-life-return-login]').click(); await page.locator('#googleLogin').click();
      await page.waitForURL(url => url.pathname.endsWith('/index.html')); await ready(page);
      const url = new URL(page.url()); assert.equal(url.searchParams.get('section'), 'manage'); assert.equal(url.searchParams.get('view'), 'transfer');
      assert.equal(url.searchParams.has('unknown'), false); assert.equal(url.searchParams.has('code'), false);
      assert.equal(await page.locator('#lifeRestoreFile').isVisible(), true);
      assert.equal(await page.evaluate(() => HaedoAuth.safeNext('https://outside.invalid/steal')), 'index.html');
      assert.equal(await page.evaluate(() => HaedoAuth.safeNext('index.html?section=bad&view=bad&doc=secret')), 'index.html');
    }, null);
    await check('Google PKCE default return opens personal home without inventing a records selection', async ({ page, context, server, device }) => {
      server.oauthAccounts.set(device, accounts.a);
      await page.goto(base + '/index.html'); await shellReady(page);
      // The HTML can render before the login handler arrives on a slow link.
      // Do not offer an enabled button which silently ignores that first click.
      let release;
      const handlerReady = new Promise(resolve => { release = resolve; });
      await context.route('**/assets/platform-ui.js', async route => { await handlerReady; await route.fallback(); });
      const navigation = page.locator('[data-life-return-login]').click();
      try {
        await page.locator('#googleLogin').waitFor({ state: 'visible' });
        assert.equal(await page.locator('#googleLogin').isDisabled(), true);
      } finally { release(); await navigation; }
      await page.locator('#googleLogin').click();
      await page.waitForURL(url => url.pathname.endsWith('/index.html')); await ready(page);
      await page.locator('#lifeHome').waitFor();
      assert.equal(await page.locator('#lifeMain').getAttribute('data-mode'), 'home');
      // Rule change (2026-11-16): the first screen after login is 노트 (until then 일정's list).
      assert.equal(await page.locator('a[data-haedo-section="notes"]').getAttribute('aria-current'), 'page');
      assert.equal(new URL(page.url()).searchParams.has('code'), false);
    }, null);
    await check('import draft and reviewed exact excerpt survive tools/manage switching without page reload', async ({ page }) => {
      await page.goto(base + '/index.html'); await ready(page); const instance = await page.evaluate(() => __homeInstance);
      const raw = '통합 홈에서 보관할 본문\r\n다시 읽을 문장🌱\r\n끝 문장', quote = '다시 읽을 문장🌱';
      // 2026-11-08 S3: 가져오기 is in the global 자료 (the list's former 자료 block is gone).
      await nav(page, 'records'); await button(page, '가져오기'); await page.locator('#lifeImportTitle').fill('전환 중 보존할 익명 초안'); await page.locator('#lifeImportText').fill(raw);
      await nav(page, 'tools'); await nav(page, 'manage'); await nav(page, 'records'); await button(page, '가져오기');
      assert.equal(await page.locator('#lifeImportTitle').inputValue(), '전환 중 보존할 익명 초안');
      assert.equal(await page.locator('#lifeImportText').inputValue(), raw.replaceAll('\r\n', '\n'));
      await button(page, '원문·출처 확인'); await page.locator('#lifeReviewText').evaluate((el, quote) => {
        const start = el.value.indexOf(quote); el.focus(); el.setSelectionRange(start, start + quote.length); el.dispatchEvent(new Event('select', { bubbles: true }));
      }, quote);
      await page.locator('#lifeExcerptTopic').fill('남길 질문'); await page.locator('#lifeExcerptNote').fill('검토 도중 보존할 메모'); await button(page, '발췌 후보 추가');
      await nav(page, 'tools'); await nav(page, 'manage'); await nav(page, 'records'); await button(page, '가져오기');
      assert.match(await page.locator('#lifeDraftExcerpts').innerText(), /검토 도중 보존할 메모/);
      assert.equal((await stored(page)).records.length, 0); await button(page, '선택한 발췌 모음에 반영');
      const b = await stored(page); assert.equal(b.records[0].text, quote);
      assert.equal(b.sourceVersions[0].contentText.slice(b.records[0].sourceRefs[0].locator.start, b.records[0].sourceRefs[0].locator.end), quote);
      assert.equal(await page.evaluate(() => __homeInstance), instance, 'section navigation reloaded the page');
    });
    await check('reader quote/search context and backup scope remain exact through common navigation', async ({ page }) => {
      await page.goto(base + '/index.html'); await ready(page);
      const raw = '앞 문장\n보존할 구절🌱\n끝 문장', quote = '보존할 구절🌱';
      await importExcerpt(page, '통합 홈 익명 원문', raw, quote);
      await page.locator('#lifeSearch').fill('출처를 기억할'); const open = page.locator('.life-excerpt-open').first();
      const key = await open.getAttribute('data-focus-key'); await open.click(); await settle(page);
      await page.waitForFunction(text => getSelection().toString() === text, quote);
      await nav(page, 'tools'); await nav(page, 'manage'); await nav(page, 'records');
      assert.equal(await page.locator('#lifeSourceText').textContent(), raw);
      await page.waitForFunction(text => getSelection().toString() === text, quote);
      await page.locator('#lifeSearchReturn').click(); await settle(page);
      assert.equal(await page.locator('#lifeSearch').inputValue(), '출처를 기억할');
      await page.waitForFunction(value => document.activeElement?.dataset.focusKey === value, key);
      await openBackupCenter(page); await button(page, '내보내기·사본 복원');
      await page.locator('#lifeTransferScope summary').focus(); await page.keyboard.press('Enter');
      const scope = await page.locator('#lifeTransferScope').innerText();
      assert.match(scope, /연표·목표·습관.*포함하지 않습니다/);
      assert.match(scope, /묶음·내 페이지·회고·책.*포함하지 않습니다/);
      const download = page.waitForEvent('download'); await button(page, 'JSON 백업');
      const backup = JSON.parse(await fs.readFile(await (await download).path(), 'utf8'));
      assert.equal(backup.format, 'life-tools-backup-v1'); assert.equal(backup.manifest.stagingIncluded, false);
      assert.equal(backup.workspace.sourceVersions[0].contentText, raw); assert.equal(backup.workspace.records[0].text, quote);
      assert.deepEqual(backup.workspace.records[0].sourceRefs[0].locator, { start: raw.indexOf(quote), end: raw.indexOf(quote) + quote.length });
    });
    await check('a home with originals and no excerpts shows real text and opens the complete original', async ({ page }) => {
      await page.goto(base + '/index.html'); await ready(page);
      const raw = '아직 발췌하지 않은 원문도 첫 화면에서 다시 읽는다. '.repeat(14);
      await nav(page, 'records'); await button(page, '가져오기'); await page.locator('#lifeImportTitle').fill('발췌 전 보관한 익명 자료'); await page.locator('#lifeImportText').fill(raw);
      await button(page, '원문·출처 확인'); await button(page, '자료만 보관'); await button(page, '자료로 돌아가기');
      assert.equal(await page.locator('#lifeMain').getAttribute('data-mode'), 'sources');
      const card = page.locator('#lifeSearchResults .life-source-card'); assert.equal(await card.count(), 1);
      assert((await card.locator('.life-search-context').textContent()).startsWith(raw.slice(0, 100))); // Unified list still shows the stored original, even without saved quotes.
      assert.equal((await stored(page)).records.length, 0);
      await card.locator('h3 .life-source-open').click(); await settle(page);
      assert.equal(await page.locator('#lifeSourceText').textContent(), raw);
      await page.locator('#lifeSearchReturn').click(); await settle(page); assert.equal(await card.count(), 1);
      // 2026-11-08 S3: 일정's list is posts only; the former recent-records block lives in 자료 (above).
      await nav(page, 'home'); await page.locator('#homePosts[aria-busy="false"]').waitFor();
      assert.equal(await page.locator('#lifeHome .home-library, #homeRecent, #homeGroups, #homeBooks, #homeReadingResume').count(), 0);
      await nav(page, 'records'); await card.locator('h3 .life-source-open').click(); await settle(page);
      assert.equal(await page.locator('#lifeSourceText').textContent(), raw);
    });
    await check('tools lead to existing goal/habit editors and account timeline list with the same five-way navigation', async ({ page }) => {
      await page.goto(base + '/index.html?section=tools'); await ready(page);
      for (const target of ['goals', 'habits']) {
        // Y's 계획 link line (an empty 목표 칸 also links to goals.html as 목표 추가).
        await page.locator('#lifeMain .schedule-plan-links a[href="' + target + '.html"]').click();
        await page.waitForFunction(target => document.body.dataset.page === target && !document.querySelector('[data-private]').hidden, target);
        await assertCommonNavigation(page);
        assert.equal(await page.locator('[data-haedo-navigation] a[data-haedo-section="schedule"]').getAttribute('aria-current'), 'page');
        await page.locator('#addItem').click(); assert.equal(await page.locator('#itemDialog').isVisible(), true);
        await page.keyboard.press('Escape'); await nav(page, 'tools'); await ready(page);
      }
      // 2026-11-08 S4·S8: Y's link line opens the 연표 목록 directly (no 연표 screen in between).
      await nav(page, 'tools'); await page.locator('#lifeMain .schedule-plan-links a[href="workspace.html"]').click();
      await page.waitForFunction(() => document.body.dataset.page === 'workspace' && !document.querySelector('[data-private]').hidden);
      await assertCommonNavigation(page);
      await page.locator('#newTimeline').click(); assert.equal(await page.locator('#timelineDialog').isVisible(), true); await page.keyboard.press('Escape');
    });
    // Rule change (2026-11-16 notes-menu address table): the list addresses open 노트 and are written `?section=notes`;
    // until then they were 일정 at the plain index.html. tools stays 일정's Y.
    await check('old section addresses and standalone pages open the new 뉴스·일정·노트·자료·설정 screens', async ({ page }) => {
      // home is an alias of 노트, tools of 일정, and addresses are normalized to the new IDs.
      // The old home links to the public cover/pages (now 설정 views) are covered by feature-flow-browser.
      const cases = [
        ['index.html', 'notes', 'home', '/index.html?section=notes'],
        ['index.html?section=home', 'notes', 'home', '/index.html?section=notes'],
        ['index.html?section=schedule', 'notes', 'home', '/index.html?section=notes'],
        ['index.html?section=notes', 'notes', 'home', '/index.html?section=notes'],
        ['index.html?section=schedule&date=2026-10-29', 'schedule', 'month', '/index.html?section=schedule&date=2026-10-29&view=month'],
        ['index.html?section=schedule&view=year', 'schedule', 'tools', '/index.html?section=schedule&view=tools'],
        ['index.html?section=tools', 'schedule', 'tools', '/index.html?section=schedule&view=tools'],
        ['index.html?section=tools&view=annual-plan', 'schedule', 'annual-plan', '/index.html?section=schedule&view=annual-plan'],
        ['index.html?section=records', 'records', 'sources', '/index.html?section=records'],
        ['index.html?section=manage', 'manage', 'manage', '/index.html?section=manage'],
        ['index.html?section=manage&view=backup', 'manage', 'backup', '/index.html?section=manage&view=backup'],
        ['index.html?section=news', 'news', 'external-discovery', '/index.html?section=news'],
        ['life.html', 'records', 'sources', '/life.html?section=records'],
        ['life.html?section=tools', 'schedule', 'tools', '/life.html?section=schedule&view=tools']
      ];
      for (const [suffix, section, mode, address] of cases) {
        await page.goto(base + '/' + suffix); await ready(page); await settle(page);
        await page.locator('#lifeMain[data-mode="' + mode + '"]').waitFor();
        assert.equal(await page.locator('[data-haedo-navigation] a[aria-current="page"]').evaluateAll(links => links.map(link => link.dataset.haedoSection)).then(list => list.join()), section, suffix);
        assert.equal(await page.evaluate(() => document.body.dataset.haedoSection), section, suffix);
        assert.equal(await page.evaluate(() => location.pathname + location.search), address, suffix);
        // 2026-11-08 S2: the tab names the open section (일정 · 해도); 해도 · 내 블로그 is the public home's.
        assert.equal(await page.title(), { schedule: '일정 · 해도', notes: '노트 · 해도', records: '자료 · 해도', manage: '설정 · 해도', news: '뉴스 · 해도' }[section], suffix);
        await assertCommonNavigation(page);
      }
      // 2026-11-08 S8: the former 연표 screen's addresses open the 연표 목록 in their place.
      for (const suffix of ['index.html?view=time', 'index.html?section=tools&view=time', 'index.html?section=schedule&view=time', 'life.html?view=time']) {
        await page.goto(base + '/' + suffix);
        await page.waitForFunction(() => document.body.dataset.page === 'workspace' && !document.querySelector('[data-private]').hidden);
        assert.equal(await page.evaluate(() => location.pathname + location.search), '/workspace.html', suffix);
        assert.equal(await page.locator('[data-haedo-navigation] a[data-haedo-section="schedule"]').getAttribute('aria-current'), 'page', suffix);
      }
      for (const [file, pageName] of [['timeline.html', 'workspace'], ['workspace.html', 'workspace'], ['goals.html', 'goals'], ['habits.html', 'habits']]) {
        await page.goto(base + '/' + file);
        await page.waitForFunction(name => document.body.dataset.page === name && !document.querySelector('[data-private]').hidden, pageName);
        assert.equal(await page.locator('[data-haedo-navigation] a[data-haedo-section="schedule"]').getAttribute('aria-current'), 'page', file);
        await assertCommonNavigation(page);
      }
      // The former 계획 back link of goals/habits still lands on 일정's plan view.
      await page.locator('[data-section-back]').click(); await ready(page); await page.locator('#lifeMain[data-mode="tools"]').waitFor();
      assert.equal(await page.locator('#lifeApp [data-schedule-view="tools"]').getAttribute('aria-current'), 'true');
    });
    await check('통합 검색 keeps the section it was opened from marked through reload, return and history (2026-11-08 S2)', async ({ page }) => {
      const current = () => page.locator('[data-haedo-navigation] a[aria-current="page"]').evaluateAll(links => links.map(link => link.dataset.haedoSection).join());
      const find = async () => { await page.locator('#lifeMain[data-mode="find"]').waitFor(); await settle(page); };
      await page.goto(base + '/index.html'); await ready(page); await settle(page);
      // Rule change (2026-11-16): the first screen is 노트, so 통합 검색 opened there is 노트's (until then 일정's).
      await page.locator('#lifeFindOpen').click(); await find();
      assert.equal(await current(), 'notes'); assert.equal(await page.title(), '노트 · 해도');
      assert.equal(await page.evaluate(() => location.search), '?section=notes&view=find');
      await page.reload(); await ready(page); await find(); assert.equal(await current(), 'notes', 'a reload keeps the section');
      await page.locator('#lifeSubviewReturn').click(); await page.locator('#lifeMain[data-mode="home"]').waitFor(); assert.equal(await current(), 'notes');
      // From 자료 the same screen is 자료's; browser back/forward keep each entry's own section.
      await nav(page, 'records'); await page.locator('#lifeFindOpen').click(); await find();
      assert.equal(await current(), 'records'); assert.equal(await page.evaluate(() => location.search), '?section=records&view=find');
      await page.goBack(); await page.locator('#lifeMain[data-mode="sources"]').waitFor(); await page.goForward(); await find(); assert.equal(await current(), 'records');
      // The '/' shortcut on Y is the same 통합 검색 and stays 일정, also after back and forward.
      await nav(page, 'tools'); await page.locator('#lifeApp .life-page-title').focus(); await page.keyboard.press('/'); await find(); assert.equal(await current(), 'schedule');
      await page.goBack(); await page.locator('#lifeMain[data-mode="tools"]').waitFor(); assert.equal(await current(), 'schedule');
      await page.goForward(); await find(); assert.equal(await current(), 'schedule');
      assert.equal(await page.evaluate(() => document.body.dataset.haedoSection), 'schedule');
    });
    await check('only a screen begun with 글쓰기 is the 글쓰기 screen, also after a reload (edit copy and draft tab stay 노트)', async ({ page }) => {
      const write = page.locator('[data-haedo-navigation] a[data-haedo-compose]'), schedule = page.locator('[data-haedo-navigation] a[data-haedo-section="notes"]'); // 2026-11-16: posts are 노트's (until then 일정's)
      await page.goto(base + '/index.html'); await ready(page); await settle(page);
      await page.evaluate(async () => {
        const s = HaedoLife.Shell.storage, ws = await s.getActive(), P = HaedoLife.PhotoPost;
        const saved = P.create(HaedoLife.Core.id); saved.status = 'saved'; saved.title = '저장해 둔 익명 글'; saved.ops = [{ insert: '저장 본문\n' }]; await s.savePhotoPost(ws, saved, 0);
        const draft = P.create(HaedoLife.Core.id); draft.title = '예전에 남긴 익명 초안'; draft.ops = [{ insert: '초안 본문\n' }]; await s.savePhotoPost(ws, draft, 0);
      });
      await page.reload(); await ready(page); await settle(page); await page.locator('#homePosts[aria-busy="false"]').waitFor();
      // (a) Editing a saved post makes a replacing copy; it is not a new post, before or after a reload.
      await page.getByRole('button', { name: '저장해 둔 익명 글', exact: true }).first().click(); await page.locator('.photo-article').waitFor(); await settle(page);
      await page.getByRole('button', { name: '글 수정', exact: true }).click(); await page.locator('#photoTitle').waitFor(); await settle(page);
      await page.locator('#photoTitle').fill('고치는 중인 익명 글');
      // The open editor's own post (blog=photo.<id>) is the stored copy that replaces the saved post.
      const copy = () => page.evaluate(async () => { const s = HaedoLife.Shell.storage, id = new URLSearchParams(location.search).get('blog')?.split('.')[1];
        try { const post = id && await s.readPhotoPost(await s.getActive(), id); return !!post?.replaces && post.status !== 'saved'; } catch (_) { return false; } });
      for (const deadline = Date.now() + 10000; !await copy();) { assert(Date.now() < deadline, 'edit copy stored'); await new Promise(resolve => setTimeout(resolve, 50)); }
      assert.equal(await write.getAttribute('aria-current'), null); assert.equal(await schedule.getAttribute('aria-current'), 'page');
      await page.reload(); await ready(page); await settle(page); await page.locator('#photoTitle').waitFor();
      assert.equal(await write.getAttribute('aria-current'), null, 'edit copy after reload'); assert.equal(await schedule.getAttribute('aria-current'), 'page');
      const editing = page.url(); await write.click(); await settle(page); await page.waitForFunction(url => location.href !== url, editing);
      assert.equal(await write.getAttribute('aria-current'), 'page', '글쓰기 starts a new post from the edit copy');
      // (b) A draft opened from the drafts tab is 일정, also after a reload.
      await nav(page, 'home'); await page.locator('#homePosts[aria-busy="false"]').waitFor();
      await page.locator('#homeTab-drafts').click(); await settle(page);
      await page.locator('#lifeHome button:visible', { hasText: '예전에 남긴 익명 초안' }).first().click(); await page.locator('#photoTitle').waitFor(); await settle(page);
      assert.equal(await write.getAttribute('aria-current'), null); assert.equal(await schedule.getAttribute('aria-current'), 'page');
      await page.reload(); await ready(page); await settle(page); await page.locator('#photoTitle').waitFor();
      assert.equal(await page.locator('#photoTitle').inputValue(), '예전에 남긴 익명 초안');
      assert.equal(await write.getAttribute('aria-current'), null, 'draft tab after reload'); assert.equal(await schedule.getAttribute('aria-current'), 'page');
    });
    await check('a successful 글 저장 ends the 글쓰기 screen: editing the saved post is 노트 in the session and after a reload', async ({ page }) => {
      const write = page.locator('[data-haedo-navigation] a[data-haedo-compose]'), schedule = page.locator('[data-haedo-navigation] a[data-haedo-section="notes"]'); // 2026-11-16: posts are 노트's (until then 일정's)
      const recorded = () => page.evaluate(() => history.state?.haedo?.entry?.compose ?? null);
      for (const reload of [true, false]) {
        await page.goto(base + '/index.html?section=records'); await ready(page); await settle(page);
        await write.click(); await page.locator('#photoTitle').waitFor(); await settle(page);
        await page.locator('#photoTitle').fill(reload ? '새로고침 전에 저장한 익명 글' : '세션 안에서 저장한 익명 글'); await page.locator('.ql-editor').fill('저장할 본문');
        assert.equal(await write.getAttribute('aria-current'), 'page');
        await page.getByRole('button', { name: '글 저장', exact: true }).click(); await page.locator('.photo-article').waitFor(); await settle(page);
        // The shown entry no longer claims 글쓰기 (replaced, not a new entry).
        await page.waitForFunction(() => history.state?.haedo?.entry?.compose === undefined);
        assert.equal(await recorded(), null);
        if (reload) { await page.reload(); await ready(page); await settle(page); await page.locator('.photo-article').waitFor(); }
        assert.equal(await write.getAttribute('aria-current'), null, 'saved post ' + (reload ? 'after reload' : 'in session'));
        await page.getByRole('button', { name: '글 수정', exact: true }).click(); await page.locator('#photoTitle').waitFor(); await settle(page);
        assert.equal(await write.getAttribute('aria-current'), null, 'editing the saved post ' + (reload ? 'after reload' : 'in session'));
        assert.equal(await schedule.getAttribute('aria-current'), 'page');
        const editing = page.url(); await write.click(); await settle(page); await page.waitForFunction(url => location.href !== url, editing);
        await page.locator('#photoTitle').waitFor();
        assert.equal(await page.locator('#photoTitle').inputValue(), '', '글쓰기 opens a new post');
        assert.equal(await write.getAttribute('aria-current'), 'page');
      }
    });
    await check('a new post saved in another tab is no longer the 글쓰기 screen here after a reload', async ({ page, context }) => {
      const write = page.locator('[data-haedo-navigation] a[data-haedo-compose]'), schedule = page.locator('[data-haedo-navigation] a[data-haedo-section="notes"]'); // 2026-11-16: posts are 노트's (until then 일정's)
      await page.goto(base + '/index.html?section=records'); await ready(page); await settle(page);
      await write.click(); await page.locator('#photoTitle').waitFor(); await settle(page);
      await page.locator('#photoTitle').fill('다른 탭에서 저장할 익명 글'); await page.locator('.ql-editor').fill('두 탭 본문');
      await page.waitForFunction(() => /^photo\./.test(new URLSearchParams(location.search).get('blog') || ''));
      const draft = () => page.evaluate(async () => { const s = HaedoLife.Shell.storage, id = new URLSearchParams(location.search).get('blog').split('.')[1];
        try { return (await s.readPhotoPost(await s.getActive(), id)).title; } catch (_) { return null; } });
      for (const deadline = Date.now() + 10000; await draft() !== '다른 탭에서 저장할 익명 글';) { assert(Date.now() < deadline, 'draft stored'); await new Promise(resolve => setTimeout(resolve, 50)); }
      assert.equal(await page.evaluate(() => history.state?.haedo?.entry?.compose), true);
      // The second tab opens the same address and saves the post.
      const other = await context.newPage(); other.setDefaultTimeout(15000);
      await other.goto(page.url()); await ready(other); await settle(other); await other.locator('#photoTitle').waitFor();
      await other.getByRole('button', { name: '글 저장', exact: true }).click(); await other.locator('.photo-article').waitFor(); await settle(other);
      await other.close();
      // This tab still carries compose: true in its entry; the saved post decides.
      await page.reload(); await ready(page); await settle(page);
      assert.equal(await write.getAttribute('aria-current'), null, 'saved elsewhere, after reload');
      const edit = page.getByRole('button', { name: '글 수정', exact: true });
      if (!await edit.isVisible()) { await page.locator('.photo-article').waitFor(); }
      await edit.click(); await page.locator('#photoTitle').waitFor(); await settle(page);
      assert.equal(await write.getAttribute('aria-current'), null, 'editing the post saved elsewhere');
      assert.equal(await schedule.getAttribute('aria-current'), 'page');
      const editing = page.url(); await write.click(); await settle(page); await page.waitForFunction(url => location.href !== url, editing);
      await page.locator('#photoTitle').waitFor(); assert.equal(await page.locator('#photoTitle').inputValue(), '');
      assert.equal(await write.getAttribute('aria-current'), 'page');
    });
    // Pages whose heading scrolls with the page carry the phone pencil inside that heading (review M3).
    async function inlinePencil(page, file) {
      const fixedPencil = page.locator('[data-haedo-navigation] a[data-haedo-compose]');
      const pencil = page.locator('.haedo-page-heading a[data-haedo-compose="heading"]');
      assert.equal(await fixedPencil.isVisible(), false, file + ': no floating pencil');
      assert.equal(await pencil.isVisible(), true, file + ': pencil in the heading');
      assert.equal(await pencil.getAttribute('aria-label'), '글쓰기'); assert.equal(await pencil.getAttribute('href'), 'index.html?compose=1');
      // A taller page (spacer added by the check only) shows the pencil leaving with its heading.
      await page.evaluate(() => { const spacer = document.createElement('div'); spacer.style.height = '2400px'; document.body.append(spacer); });
      const before = await pencil.evaluate(node => node.getBoundingClientRect().top);
      await page.evaluate(() => scrollTo({ top: 300, behavior: 'instant' }));
      const after = await pencil.evaluate(node => node.getBoundingClientRect().top);
      assert(Math.abs(before - after - 300) < 2, file + ': pencil scrolls with the heading');
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      const overlaps = await pencil.evaluate(node => {
        const p = node.getBoundingClientRect();
        return [...document.querySelectorAll('a, button, summary, input, select')].filter(other => other !== node && !other.contains(node) && !other.closest('[data-haedo-navigation]') && other.checkVisibility()).map(other => [other, other.getBoundingClientRect()])
          .filter(([, r]) => Math.min(p.right, r.right) - Math.max(p.left, r.left) > 0.5 && Math.min(p.bottom, r.bottom) - Math.max(p.top, r.top) > 0.5).map(([other]) => other.getAttribute('aria-label') || other.textContent.trim());
      });
      assert.deepEqual(overlaps, [], file + ': pencil overlaps');
    }
    await check('phone pencil scrolls with the heading on pages whose heading does not stick and never covers their controls', async ({ page, context }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      // One anonymous timeline document so timeline.html?doc= opens the editor instead of the list.
      await context.route(`${cloud}/rest/v1/haedo_documents**`, route => route.request().method() !== 'GET' ? route.fallback() : route.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' },
        body: JSON.stringify([{ id: 'abc', name: '익명 연표', updated_at: '2026-11-01T00:00:00.000Z', data: { profile: { name: '익명' }, events: [], spans: [], eras: [], happiness: [], thoughts: [], records: [] } }]) }));
      for (const [file, name] of [['goals.html', 'goals'], ['habits.html', 'habits'], ['workspace.html', 'workspace'], ['timeline.html?doc=abc', 'timeline'], ['privacy.html', 'privacy']]) {
        await page.goto(base + '/' + file);
        await page.waitForFunction(name => document.body.dataset.page === name && !document.querySelector('[data-private]')?.hidden && !document.querySelector('#timelineAccess:not([hidden])'), name);
        await inlinePencil(page, file);
      }
      // The app pages keep their sticky heading row and the pencil beside it.
      await page.goto(base + '/index.html'); await ready(page); await settle(page);
      assert.equal(await page.locator('[data-haedo-navigation] a[data-haedo-compose]').isVisible(), true);
      assert.equal(await page.locator('a[data-haedo-compose="heading"]').count(), 0);
      // Wider layouts: one 글쓰기 (the menu's), on every page whatever the page's link rules. 2026-11-16 W1
      // (notion-visual-contract.md): a quiet teal item on the menu surface, no longer white on a teal fill.
      for (const width of [1440, 820]) {
        await page.setViewportSize({ width, height: 900 });
        for (const [file, name] of [['goals.html', 'goals'], ['workspace.html', 'workspace'], ['timeline.html?doc=abc', 'timeline'], ['privacy.html', 'privacy'], ['index.html', 'home']]) {
          await page.goto(base + '/' + file); await page.waitForFunction(name => document.body.dataset.page === name, name);
          const write = await page.evaluate(() => { const nav = document.querySelector('[data-haedo-navigation] a[data-haedo-compose]'), cs = getComputedStyle(nav);
            return { visible: nav.checkVisibility(), color: cs.color, background: cs.backgroundColor, heading: !!document.querySelector('a[data-haedo-compose="heading"]')?.checkVisibility() }; });
          assert.deepEqual(write, { visible: true, color: 'rgb(20, 91, 80)', background: 'rgba(0, 0, 0, 0)', heading: false }, file + ' ' + width);
        }
      }
    });
    await check('signed-out login page carries the phone pencil in its heading', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(base + '/login.html'); await page.waitForFunction(() => document.body.dataset.page === 'login' && document.querySelector('#googleLogin'));
      assert.deepEqual(await page.evaluate(() => __homeDbOpens), []);
      await inlinePencil(page, 'login.html');
    }, null);
    await check('글쓰기 keeps one place, marks the writing screen current and the 일정 views switch with history', async ({ page }) => {
      await page.goto(base + '/index.html?section=records'); await ready(page); await settle(page);
      const write = page.locator('[data-haedo-navigation] a[data-haedo-compose]');
      await write.click(); await settle(page); await page.locator('#lifeMain[data-mode="page"]').waitFor(); await page.locator('.ql-editor').waitFor();
      assert.equal(await write.getAttribute('aria-current'), 'page');
      assert.equal(await page.locator('[data-haedo-navigation] a[data-haedo-section][aria-current]').count(), 0);
      // A second press on the current 글쓰기 neither opens another post nor moves.
      await page.waitForFunction(() => new URLSearchParams(location.search).has('blog'));
      const url = page.url(), posts = await page.evaluate(() => document.querySelectorAll('.ql-editor').length);
      await write.click(); await settle(page); assert.equal(page.url(), url); assert.equal(await page.evaluate(() => document.querySelectorAll('.ql-editor').length), posts);
      // A reload keeps a never-saved new post as the 글쓰기 screen, and 글쓰기 still opens no second post.
      await page.locator('#photoTitle').fill('새로고침 뒤에도 쓰는 중인 글');
      const stored = () => page.evaluate(async () => { const s = HaedoLife.Shell.storage; return (await s.listPhotoPosts(await s.getActive())).map(post => post.status); });
      // Poll the awaited IDB read (a pending Promise is truthy inside waitForFunction).
      for (const deadline = Date.now() + 10000; (await stored()).length !== 1;) { assert(Date.now() < deadline, 'draft stored'); await new Promise(resolve => setTimeout(resolve, 50)); }
      await page.reload(); await ready(page); await settle(page); await page.locator('#lifeMain[data-mode="page"]').waitFor(); await page.locator('#photoTitle').waitFor();
      assert.equal(await page.locator('#photoTitle').inputValue(), '새로고침 뒤에도 쓰는 중인 글');
      assert.equal(await write.getAttribute('aria-current'), 'page');
      const reloaded = page.url(); await write.click(); await settle(page);
      assert.equal(page.url(), reloaded); assert.deepEqual(await stored(), ['draft']);
      await page.goBack(); await settle(page); await page.locator('#lifeMain[data-mode="sources"]').waitFor();
      assert.equal(await write.getAttribute('aria-current'), null);
      assert.equal(await page.locator('[data-haedo-navigation] a[data-haedo-section="records"]').getAttribute('aria-current'), 'page');
      // Rule change (2026-11-16 notes-menu): the list is 노트 (no 보기 단위 bar there); 일정 opens 월 and its bar is
      // Y·Q·M·W·D. Until then the bar began with 목록 and the list shared it. The bar keeps one place in every unit.
      await nav(page, 'home'); await page.locator('#lifeHome').waitFor();
      assert.equal(await page.locator('#lifeApp nav[aria-label="보기 단위"]').count(), 0, '노트 has no 보기 단위 bar');
      // The bar's anchored edge: the right one in the one-row heading from 1101px (the actions are end-aligned), the left
      // one in the two-row iPad heading. The current unit's bold letter changes the bar's width by under 1px (W vs M), so
      // the free edge is not a stable measure; until 2026-11-16 the list's 목록 was the reference and the left edge happened to round equal.
      const switchX = () => page.locator('#lifeApp nav[aria-label="보기 단위"]').evaluate(node => { const box = node.getBoundingClientRect(); return Math.round(innerWidth > 1100 ? box.right : box.left); });
      for (const width of [1440, 820]) {
        await page.setViewportSize({ width, height: 900 }); await nav(page, 'schedule'); await page.locator('#lifeMain[data-mode="month"]').waitFor();
        const first = await switchX();
        for (const unit of ['tools', 'quarter', 'month', 'week', 'day']) {
          await page.locator('[data-schedule-view="' + unit + '"]').click(); await settle(page); await page.locator('#lifeMain[data-mode="' + unit + '"]').waitFor();
          assert.equal(await switchX(), first, 'switch x of ' + unit + ' at ' + width);
          assert.equal(await page.locator('#lifeApp .life-toolbar [role="toolbar"][aria-label="화면 동작"]').count(), 1);
        }
        await page.locator('[data-schedule-view="month"]').click(); await settle(page); await page.locator('#lifeMain[data-mode="month"]').waitFor();
      }
      // iPhone (2026-11-02/03 decisions): no unit buttons; each unit goes one level up and 연 is the top.
      await page.setViewportSize({ width: 390, height: 844 });
      await page.locator('[data-schedule-up="tools"]').click(); await settle(page); await page.locator('#lifeMain[data-mode="tools"]').waitFor();
      assert.equal(await page.locator('#lifeApp nav[aria-label="보기 단위"]').isVisible(), false);
      assert.equal(await page.locator('.schedule-up').count(), 0);
      await page.setViewportSize({ width: 820, height: 1000 });
      const views = page.locator('#lifeApp nav[aria-label="보기 단위"] a');
      assert.deepEqual(await views.evaluateAll(links => links.map(link => [link.textContent, link.getAttribute('aria-label'), link.getAttribute('aria-current')])),
        [['Y', '연', 'true'], ['Q', '분기', null], ['M', '월', null], ['W', '주', null], ['D', '일', null]]);
      await page.locator('[data-schedule-view="week"]').click(); await settle(page); await page.locator('#lifeMain[data-mode="week"]').waitFor();
      assert.equal(await page.evaluate(() => document.activeElement?.dataset.scheduleView), 'week');
      assert.equal(new URL(page.url()).searchParams.get('view'), 'week');
      await page.goBack(); await settle(page); await page.locator('#lifeMain[data-mode="tools"]').waitFor();
      await page.goForward(); await settle(page); await page.locator('#lifeMain[data-mode="week"]').waitFor();
      assert.equal(await page.locator('[aria-current="page"]').count(), 1, 'one current page per document');
      assert.equal(await page.locator('[data-haedo-navigation] a[data-haedo-section="schedule"]').getAttribute('aria-current'), 'page');
      await nav(page, 'home'); await page.locator('#lifeHome').waitFor();
      assert.equal(await page.locator('[data-haedo-navigation] a[data-haedo-section="notes"]').getAttribute('aria-current'), 'page');
    });
    await check('history keeps a management subview and a legacy life sync link keeps its destination', async ({ page }) => {
      await page.goto(base + '/index.html?section=manage&view=transfer'); await ready(page);
      assert.equal(await page.locator('#lifeRestoreFile').isVisible(), true);
      await nav(page, 'records'); await page.goBack(); await settle(page);
      await page.locator('#lifeRestoreFile').waitFor({ state: 'visible' });
      assert.equal(new URL(page.url()).searchParams.get('view'), 'transfer');
      assert.equal(await page.locator('[data-haedo-navigation] a[data-haedo-section="manage"]').getAttribute('aria-current'), 'page');
      await page.goto(base + '/life.html?view=sync'); await ready(page);
      assert.equal(await page.locator('#lifeSyncState').isVisible(), true);
      assert.equal(await page.locator('[data-haedo-navigation] a[data-haedo-section="manage"]').getAttribute('aria-current'), 'page');
    });
    await check('account change cannot reveal previous home content and returning account recovers its own data', async ({ page, server, device }) => {
      await page.goto(base + '/index.html'); await ready(page); await importExcerpt(page, '익명 A 기록', 'A만 읽을 구절', 'A만 읽을 구절');
      const id = (await stored(page)).workspaceId;
      await logoutToPublicHome(page);
      assert.equal(await page.locator('#lifeApp').isHidden(), true); assert.doesNotMatch(await page.locator('body').innerText(), /A만 읽을 구절/);
      server.oauthAccounts.set(device, accounts.b); await page.locator('[data-life-return-login]').click(); await page.locator('#googleLogin').click(); await page.waitForURL(url => url.pathname.endsWith('/index.html')); await ready(page);
      assert.equal((await stored(page)).sources.length, 0);
      assert.equal(await page.evaluate(async id => { try { await HaedoLife.Shell.storage.read(id); return false; } catch (_) { return true; } }, id), true);
      assert.doesNotMatch(await page.locator('body').innerText(), /A만 읽을 구절/);
      await logoutToPublicHome(page);
      server.oauthAccounts.set(device, accounts.a); await page.locator('[data-life-return-login]').click(); await page.locator('#googleLogin').click(); await page.waitForURL(url => url.pathname.endsWith('/index.html')); await ready(page);
      assert.equal((await stored(page)).workspaceId, id); assert.equal((await stored(page)).records[0].text, 'A만 읽을 구절');
    });
    await check('a late verification response after signout cannot remount the previous private home', async ({ page, context }) => {
      await page.goto(base + '/index.html', { waitUntil: 'domcontentloaded' }); await ready(page);
      await importExcerpt(page, '지연 검증 익명 원문', '늦은 응답 비공개 구절', '늦은 응답 비공개 구절');
      let release, entered; const gate = new Promise(resolve => { release = resolve; }), arrived = new Promise(resolve => { entered = resolve; });
      await context.route(`${cloud}/auth/v1/user`, async route => { entered(); await gate; return route.fallback(); });
      try {
        await page.evaluate(() => { window.__lateVerify = HaedoAuth.verify().then(() => null, error => error.code); }); await arrived;
        // signOut ends with location.replace('index.html'). The public state below
        // already holds on the page being replaced, so mark that document and wait
        // for the one that replaces it; evaluating on the old one races the navigation.
        await page.evaluate(() => { window.__signedOutDocument = true; window.__lateSignOut = HaedoAuth.signOut().catch(error => error.code); });
        await page.waitForFunction(() => document.querySelector('#lifeApp').hidden);
      } finally { release(); }
      await page.waitForFunction(() => !window.__signedOutDocument && globalThis.HaedoLife?.Shell && !document.querySelector('#lifeWelcome').hidden && HaedoAuth.user === null);
      assert.equal(await page.evaluate(() => HaedoAuth.user), null); assert.equal(await page.evaluate(() => HaedoLife.Shell.storage), null);
      assert.equal(await page.locator('#lifeApp').isHidden(), true); assert.equal(await page.title(), '해도 · 내 블로그');
      assert.doesNotMatch(await page.locator('body').innerText(), /늦은 응답 비공개 구절/);
    });
    await check('failed server verification shows recoverable error without opening private storage', async ({ page, server, device }) => {
      server.offline.add(device); page.expectedAuthFailure = true;
      await page.goto(base + '/index.html'); await shellReady(page);
      assert.deepEqual(await page.evaluate(() => __homeDbOpens), []); assert.equal(await page.locator('#lifeApp').isHidden(), true);
      assert.equal(await page.getByRole('button', { name: '다시 확인', exact: true }).isVisible(), true);
      server.offline.delete(device); await button(page, '다시 확인'); await ready(page); page.expectedAuthFailure = false;
      assert.ok((await page.evaluate(() => __homeDbOpens)).every(item => item.verified));
    });
  } finally {
    report.capturedAt = new Date().toISOString(); report.browser = browser.version(); await browser.close();
    await fs.writeFile(process.env.HOME_TEST_MATCH ? '.local/unified-home/recheck-report.json' : '.local/unified-home/browser-report.json', JSON.stringify(report, null, 2) + '\n');
  }
  const failed = report.checks.filter(item => !item.pass).length;
  console.log(JSON.stringify({ passed: report.checks.length - failed, failed, consoleErrors: report.consoleErrors.length, pageErrors: report.pageErrors.length, expectedErrors: report.expectedErrors, realRemoteWrites: 0 }));
  for (const error of [...report.consoleErrors, ...report.pageErrors]) annotation(JSON.stringify(error));
  if (failed || report.consoleErrors.length || report.pageErrors.length) process.exitCode = 1;
}
module.exports = { playwright, ready, shellReady, settle, atRest, nav, makeContext, observe, importExcerpt };
if (require.main === module) main().catch(error => { console.error(error.stack); annotation(error.stack); process.exitCode = 1; });
