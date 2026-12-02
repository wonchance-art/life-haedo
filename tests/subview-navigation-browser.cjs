/* Actual app/SDK/IndexedDB with synthetic HTTP Auth. No production writes or Apple hardware. */
'use strict';
const { openRecordsMenu, openBlogMenu } = require('./helpers/feature-menus.cjs');
process.env.BASE_URL ||= 'http://127.0.0.1:4184';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { FakeCloud, accounts, base, cloud } = require('./life-sync-browser.cjs');
const { playwright, makeContext, ready, settle, nav, observe } = require('./unified-home-browser.cjs');
const { fixture, current, seedComposition, abortWorkbenchWrites } = require('./life-workbench-browser.cjs');
const { instrumentStorage, inspectHome } = require('./home-entry-browser.cjs');
const out = path.resolve('.local/subview-navigation');
const report = { createdAt: new Date().toISOString(), scope: 'Actual app/SDK/IDB, intercepted Auth; viewport/keyboard/touch simulation only', checks: [], visual: [], consoleErrors: [], pageErrors: [], expectedErrors: 0 };
// The screen's title: in the one-row heading, or (from 1101px, W2/W4/W5 screens) in the large title band after it — the
// same two places as the app's own pageHeading().
const heading = page => page.locator('#lifeApp :is(.haedo-page-heading, .haedo-title-band) h1');
async function mode(page, name) { await settle(page); await page.waitForFunction(name => document.querySelector('#lifeMain')?.dataset.mode === name, name); }
async function back(page, target) {
  const contextualReturn = page.locator('[data-subview-return]:visible');
  if (await page.locator('.photo-editor').isVisible() && !await contextualReturn.count()) await page.getByRole('button', { name: '닫기', exact: true }).click();
  else await contextualReturn.click();
  await mode(page, target);
  if (target !== 'page') assert.equal(await page.locator('#lifePhotoScreenHeading').count(), 0, 'Leaving a photo screen removes its screen heading');
}
// 2026-11-08 일정 통합 정리 S3: 일정's list is posts only. 글쓰기 is the global one; 가져오기 and the
// other former 자료 entries of the list are 자료's.
const homeLoaded = page => page.waitForFunction(() => document.querySelector('#homeComposition')?.getAttribute('aria-busy') === 'false');
async function home(page) {
  await nav(page, 'home'); await homeLoaded(page);
}
const compose = page => page.locator('[data-haedo-navigation] [data-haedo-compose]:visible');
async function openImport(page) {
  await nav(page, 'records');
  if (await page.locator('#lifeMain').getAttribute('data-mode') !== 'import') await page.getByRole('button', { name: '가져오기', exact: true }).click();
  await mode(page, 'import');
}
// 백업·복원 lists the ZIP's contents after it opens; the file-format rows below
// move down once that list fills in. #fbEstimate is written with the list.
const backupListed = page => page.waitForFunction(() => !!document.querySelector('#fbEstimate')?.textContent);
async function photoPosts(page) {
  return page.evaluate(async () => { const s = HaedoLife.Shell.storage; return (await s.listPhotoPosts(await s.getActive())).map(({ id, status, title }) => ({ id, status, title })); });
}
async function durablePhoto(page, title, status) {
  // Poll awaited IDB reads; a pending Promise is truthy inside waitForFunction.
  const deadline = Date.now() + 10000; let rows = [];
  do {
    rows = await photoPosts(page);
    const row = rows.find(post => post.title === title && (!status || post.status === status));
    if (row) return row;
    await new Promise(resolve => setTimeout(resolve, 25));
  } while (Date.now() < deadline);
  throw new Error('Photo post was not stored: ' + JSON.stringify(rows));
}
// A screen is ready for a browser move when its own content finished loading:
// the preparation's source cards, or the post's rendered article.
async function materialReady(page) { await page.locator('#mwTitle').waitFor(); await page.locator('.mw-material').first().waitFor(); }
async function postReady(page) { await page.locator('.photo-article').waitFor(); }
// Photo controls keep their compact layout while a screen-reader heading
// identifies the current surface outside the hidden generic toolbar.
async function photoEditorReady(page) {
  await page.locator('.photo-posts[data-mode="edit"] #photoTitle').waitFor();
  assert.equal(await page.locator('.photo-editor .ql-editor[contenteditable="true"]').isVisible(), true);
  assert.equal(await page.getByRole('button', { name: '글 저장', exact: true }).isVisible(), true);
  const screenHeading = page.locator('#lifeApp').getByRole('heading', { level: 1 });
  assert.equal(await screenHeading.count(), 1);
  assert.equal(await screenHeading.textContent(), '글쓰기');
  assert.equal(await page.getByRole('heading', { name: '선택 자료 페이지', exact: true }).count(), 0);
}
async function photoReaderReady(page, title) {
  await page.locator('.photo-posts[data-mode="read"] .photo-article').waitFor();
  assert.equal(await page.locator('.photo-read-heading').textContent(), title);
  assert.equal(await page.locator('.photo-read-actions').count(), 1);
  assert.equal(await page.locator('.photo-editor').count(), 0);
  const screenHeading = page.locator('#lifeApp').getByRole('heading', { level: 1 });
  assert.equal(await screenHeading.count(), 1);
  assert.equal(await screenHeading.textContent(), '글 읽기');
  assert.equal(await page.getByRole('heading', { name: '선택 자료 페이지', exact: true }).count(), 0);
}
// Holds one real storage read (next post, or the preparation's source bundle)
// until the test releases it; every other call uses real IndexedDB unchanged.
async function holdStorage(context) {
  await context.addInitScript(() => {
    const life = window.HaedoLife = window.HaedoLife || {};
    let stored;
    const hold = async (flag, ready, call) => {
      if (window[flag] && ready()) {
        window[flag] = false; window[flag + 'Held'] = true;
        await new Promise(resolve => { window[flag + 'Release'] = resolve; });
      }
      return call();
    };
    const wrap = original => !original || original.__historyHold ? original : Object.freeze({ ...original, __historyHold: true, forAccount(...args) {
      const actual = original.forAccount(...args);
      return Object.freeze({ ...actual,
        readPhotoPost: (...a) => hold('__holdPostRead', () => document.querySelector('#lifeMain')?.dataset.mode === 'page', () => actual.readPhotoPost(...a)),
        read: (...a) => hold('__holdBundleRead', () => !!document.querySelector('#mwTitle'), () => actual.read(...a)) });
    } });
    Object.defineProperty(life, 'Storage', { configurable: true, enumerable: true, get: () => stored, set: value => { stored = wrap(value); } });
  });
}
const historyRecord = page => page.evaluate(() => ({ idx: history.state?.haedo?.idx, key: history.state?.haedo?.key }));
async function capture(page, scene, width) {
  await page.evaluate(async () => { await document.fonts.ready; document.activeElement?.blur(); scrollTo({ top: 0, behavior: 'instant' }); }); await page.mouse.move(0, 0);
  const metrics = await page.evaluate(inspectHome, '#lifeApp');
  const file = `${scene}-${width}.png`; await page.screenshot({ path: path.join(out, file) });
  report.visual.push({ scene, file, ...metrics });
  assert(!metrics.horizontalOverflow && !metrics.overflow.length, JSON.stringify(metrics.overflow));
  assert.deepEqual(metrics.smallTargets, []); assert.deepEqual(metrics.unnamed, []); assert.deepEqual(metrics.contrastFailures, []);
}
async function main() {
  await fs.mkdir(out, { recursive: true });
  const browser = await playwright().chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] }); report.browser = browser.version();
  async function check(name, run, width = 820) {
    if (process.env.SUBVIEW_TEST_MATCH && !new RegExp(process.env.SUBVIEW_TEST_MATCH).test(name)) return;
    // The `history:` checks keep the page's real smooth scrolling (html{scroll-behavior:smooth}): they are about the
    // place the app puts back while the browser's own restore and the root's smooth scrolling are at work. With the
    // app's instant scrolls and manual restoration taken out (a scratch copy, 2026-12-02), 'a place put back is not held
    // against the wheel or a script scroll' fails under smooth scrolling (1050 !== 900) and passes when the context
    // scrolls at once. The other checks use the shared default (instant): a click on an off-screen row lands where it
    // was aimed, which is what clickAtRest() did here before the shared makeContext did it for every suite.
    const smoothScroll = /^history: /.test(name);
    const server = new FakeCloud(), context = await makeContext(browser, server, 'subview-' + report.checks.length, accounts.a, { viewport: { width, height: width === 390 ? 844 : 1000 }, hasTouch: width <= 820, smoothScroll });
    await context.route(`${cloud}/rest/v1/rpc/life_public_page_list`, route => route.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '[]' }));
    await context.addInitScript(() => {
      window.__subviewEvents = [];
      const identify = target => {
        const node = target instanceof Element ? target.closest('button,a,summary,input,textarea') || target : null;
        return { tag: node?.tagName, id: node?.id, home: node?.dataset.homeDestination, focusKey: node?.dataset.focusKey };
      };
      for (const type of ['focusin', 'keydown', 'keyup', 'click']) document.addEventListener(type, event => {
        if ((type === 'keydown' || type === 'keyup') && event.key !== 'Enter') return;
        __subviewEvents.push({ type, key: event.key, time: performance.now(), mode: document.querySelector('#lifeMain')?.dataset.mode,
          target: identify(event.target), active: identify(document.activeElement), libraryOpen: document.querySelector('.home-library')?.open });
        if (__subviewEvents.length > 120) __subviewEvents.shift();
      }, true);
    });
    await instrumentStorage(context); const page = await context.newPage(); page.setDefaultTimeout(12000); observe(page, report, name);
    try { await run({ page, context, server }); assert.equal(server.writes().length, 0); report.checks.push({ name, pass: true }); console.log('PASS ' + name); }
    catch (error) { const trace = await page.evaluate(() => ({ mode: document.querySelector('#lifeMain')?.dataset.mode, events: window.__subviewEvents })).catch(() => null); report.checks.push({ name, pass: false, destination: page.subviewDestination, error: error.stack, trace }); console.error('FAIL ' + name + '\n' + error.stack + '\n' + JSON.stringify({ destination: page.subviewDestination, trace })); await page.screenshot({ path: path.join(out, 'failure-' + report.checks.length + '.png') }).catch(() => {}); }
    finally { await context.close(); }
  }
  try {
    for (const width of [1440, 820, 390]) await check('home origin, keyboard/touch return and draft resume ' + width, async ({ page }) => {
      await page.goto(base + '/index.html'); await ready(page); await home(page);
      for (const [destination, targetMode, title] of [['write', 'page', '글쓰기'], ['import', 'import', '가져오기']]) {
        page.subviewDestination = destination;
        // 글쓰기 from 일정 (global); 가져오기 from 자료 (the list's 자료 block is gone).
        if (destination === 'import') { await nav(page, 'records'); await mode(page, 'sources'); }
        const start = destination === 'write' ? compose(page) : page.getByRole('button', { name: '가져오기', exact: true });
        if (width === 1440) { await start.focus(); await page.keyboard.press('Enter'); } else await start.tap();
        await mode(page, targetMode);
        if (destination === 'write') await photoEditorReady(page);
        else assert.equal(await heading(page).textContent(), title);
        if (destination === 'write') {
          assert.equal(await page.locator('[data-subview-return]').count(), 0, 'Editor keeps one close action');
          assert.equal(await page.getByRole('button', { name: '닫기', exact: true }).count(), 1);
        } else {
          assert.equal(await page.locator('[data-subview-return]').count(), 1);
          assert.equal(await page.locator('[data-subview-return]').getAttribute('aria-label'), '자료로 돌아가기');
        }
        if (destination === 'write') { await page.locator('#photoTitle').fill('산책 뒤 남긴 생각'); await page.locator('.ql-editor').fill('홈으로 돌아갔다가 다시 이어 쓸 한글 초안.'); }
        if (destination === 'import') { await page.locator('#lifeImportTitle').fill('아직 검토 중인 기록'); await page.locator('#lifeImportText').fill('원문을 자동 확정하지 않습니다.'); }
        await capture(page, destination, width);
        if (destination === 'write') { await back(page, 'home'); await page.waitForFunction(() => document.activeElement?.matches('[data-haedo-compose]')); }
        else { await back(page, 'sources'); await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === '가져오기'); await home(page); }
      }
      await page.locator('#homeTab-drafts').click();
      const homeDraft = page.locator('.home-draft[data-draft-kind="photo-draft"] .home-draft-open');
      const homeDraftFocusKey = await homeDraft.getAttribute('data-focus-key');
      assert(homeDraftFocusKey, 'The home draft must retain its exact return target');
      await homeDraft.click(); await mode(page, 'page');
      await page.locator('#photoTitle').waitFor();
      assert.equal(await page.locator('#photoTitle').inputValue(), '산책 뒤 남긴 생각');
      assert.equal((await page.locator('.ql-editor').innerText()).trim(), '홈으로 돌아갔다가 다시 이어 쓸 한글 초안.');
      await back(page, 'home');
      // Mode changes before asynchronous home lists and their tabs finish.
      await page.waitForFunction(() => document.querySelector('#homeComposition')?.getAttribute('aria-busy') === 'false');
      assert.equal(await page.locator('#homeTab-drafts').getAttribute('aria-selected'), 'true');
      await page.waitForFunction(key => document.activeElement?.dataset.focusKey === key, homeDraftFocusKey);

      // Keep the separate manager-origin return contract as well as home resume.
      await openBlogMenu(page);
      await page.getByRole('button', { name: '글 공개·보관', exact: true }).click(); await mode(page, 'blog');
      await page.locator('.blog-manager-list[data-state="ready"]').waitFor();
      const draftButton = page.getByRole('button', { name: '산책 뒤 남긴 생각', exact: true });
      const draftFocusKey = await draftButton.getAttribute('data-focus-key');
      assert(draftFocusKey?.startsWith('blog:post:photo:'));
      await draftButton.click(); await mode(page, 'page');
      await page.locator('#photoTitle').waitFor();
      assert.equal(await page.locator('#photoTitle').inputValue(), '산책 뒤 남긴 생각');
      assert.equal((await page.locator('.ql-editor').innerText()).trim(), '홈으로 돌아갔다가 다시 이어 쓸 한글 초안.');
      await back(page, 'blog');
      await page.waitForFunction(key => document.activeElement?.dataset.focusKey === key, draftFocusKey);
      await back(page, 'home'); await home(page);
      await openImport(page);
      assert.equal(await page.locator('#lifeImportText').inputValue(), '원문을 자동 확정하지 않습니다.');
      assert.equal((await current(page)).bundle.sources.length, 0);

      // The record writer remains a separate preserved entry, reached through records.
      await nav(page, 'records'); await mode(page, 'sources');
      await openRecordsMenu(page);
      await page.getByRole('button', { name: '자료 작성', exact: true }).click(); await mode(page, 'write');
      assert.equal(await page.locator('#lifeWritingClose').count(), 1);
      await page.locator('#lifeWritingTitle').fill('기록 작성기의 이전 초안');
      await page.locator('#lifeWritingBody').fill('기존 평문 작성기의 입력도 복귀 뒤 이어집니다.');
      await back(page, 'sources');
      await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === '자료 작성');
      await page.getByRole('button', { name: '자료 작성', exact: true }).click(); await mode(page, 'write');
      assert.equal(await page.locator('#lifeWritingBody').inputValue(), '기존 평문 작성기의 입력도 복귀 뒤 이어집니다.');
      assert.equal((await current(page)).bundle.sources.length, 0);
    }, width);
    await check('the list keeps no 자료 block; keyboard 글쓰기 and the 글 메뉴 return to their own controls', async ({ page }) => {
      await page.goto(base + '/index.html', { waitUntil: 'domcontentloaded' }); await ready(page); await home(page);
      const before = await current(page);
      // 2026-11-08 S3: one write action (the global 글쓰기), no second list button and no collapsed 자료 entry.
      assert.equal(await page.locator('#lifeHome .home-library, #lifeHome [data-home-destination="import"], .home-blog-write').count(), 0);
      assert.equal(await page.getByRole('button', { name: '새 글 쓰기', exact: true }).count(), 0);
      const write = compose(page); assert.equal(await write.count(), 1, 'One visible writing destination');
      await write.focus(); await page.keyboard.press('Enter'); await mode(page, 'page');
      await page.locator('#photoTitle').waitFor();
      await back(page, 'home');
      await page.waitForFunction(() => document.activeElement?.matches('[data-haedo-compose]'));
      // 글 메뉴: 글 공개·보관, 계정 보관 상태, 프로필 편집; each returns to its own item.
      const menu = await openBlogMenu(page);
      assert.equal(await menu.locator(':scope > summary').getAttribute('aria-label'), '글 메뉴');
      assert.equal(await menu.locator(':scope > summary .life-tooltip').count(), 0, 'no hover label over the open panel');
      assert.deepEqual(await menu.locator('.life-feature-menu-panel button').evaluateAll(nodes => nodes.map(node => node.getAttribute('aria-label'))), ['글 공개·보관', '계정 보관 상태', '프로필 편집']);
      await menu.getByRole('button', { name: '계정 보관 상태', exact: true }).focus(); await page.keyboard.press('Enter'); await mode(page, 'account-blog');
      assert.equal(await heading(page).textContent(), '계정 보관 상태');
      assert.equal(await page.locator('[data-subview-return]').getAttribute('aria-label'), '노트로 돌아가기'); // 2026-11-16: the list is 노트 (until then 일정으로 돌아가기)
      await back(page, 'home'); await page.waitForFunction(() => document.activeElement?.id === 'homeAccountBlog');
      await openBlogMenu(page); await page.getByRole('button', { name: '프로필 편집', exact: true }).click(); await mode(page, 'page');
      await page.locator('#wbPageTitle').waitFor(); assert.equal(await heading(page).textContent(), '프로필 편집');
      await back(page, 'home'); await page.waitForFunction(() => document.activeElement?.id === 'homeProfileEdit');
      assert.deepEqual(await current(page), before);
      // 2026-11-16 (owner decision 7): 프로필 편집 says where the public list's name and intro are
      // saved and opens that editor in 글 공개·보관.
      await openBlogMenu(page); await page.getByRole('button', { name: '프로필 편집', exact: true }).click(); await mode(page, 'page');
      const form = page.locator('#wbProfileSettings'); await form.waitFor();
      assert.match(await form.innerText(), /공개 글 목록의 이름·소개는 글 공개·보관 → 공개 이름·소개에서 따로 저장합니다/);
      assert.doesNotMatch(await form.innerText(), /기존 공개 사본은 별도로 갱신해야 바뀝니다/);
      await page.locator('#wbOpenPublicProfile').click(); await mode(page, 'blog');
      await page.locator('.blog-manager-profile-editor').waitFor();
      assert.equal(await heading(page).textContent(), '글 공개·보관');
    }, 1440);
    for (const width of [1440, 820, 390]) await check('search, tool and management origins and active menu roots ' + width, async ({ page }) => {
      await fixture(page, { many: true }); await nav(page, 'records'); await mode(page, 'sources');
      const before = await current(page);
      await page.locator('#lifeSearch').fill('산책');
      const resultIds = await page.locator('#lifeSearchResults .life-source-open').evaluateAll(nodes => nodes.map(node => node.dataset.versionId));
      await openRecordsMenu(page);
      await page.getByRole('button', { name: '선택 자료 페이지', exact: true }).click(); await mode(page, 'page');
      assert.equal(await heading(page).textContent(), '선택 자료 페이지'); await back(page, 'sources');
      assert.equal(await page.locator('#lifeSearch').inputValue(), '산책');
      assert.deepEqual(await page.locator('#lifeSearchResults .life-source-open').evaluateAll(nodes => nodes.map(node => node.dataset.versionId)), resultIds);
      await page.waitForFunction(() => document.activeElement?.textContent === '선택 자료 페이지');
      await page.getByRole('button', { name: '가져오기', exact: true }).click(); await mode(page, 'import');
      await nav(page, 'records'); await mode(page, 'sources'); assert.equal(await page.locator('#lifeSearch').inputValue(), '산책');
      await openRecordsMenu(page); await page.getByRole('button', { name: '다시 찾기', exact: true }).click(); await mode(page, 'discover');
      assert.equal(await heading(page).textContent(), '다시 찾기'); await back(page, 'sources');
      await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === '다시 찾기');
      await page.getByRole('button', { name: '다시 찾기', exact: true }).click(); await mode(page, 'discover'); await nav(page, 'tools'); await mode(page, 'tools');
      await nav(page, 'manage');
      for (const [label, destination, title] of [['내보내기·사본 복원', 'transfer', '자료 백업·복원'], ['동기화', 'sync', '동기화'], ['자료·구성 백업', 'workbench-backup', '자료·구성 백업']]) {
        // File formats open from 설정 → 백업·복원 and return there (2026-11-01).
        const parent = destination === 'sync' ? 'manage' : 'backup';
        if (parent === 'backup') { await page.getByRole('button', { name: '백업·복원', exact: true }).click(); await mode(page, 'backup'); await backupListed(page); }
        await page.getByRole('button', { name: label, exact: true }).click(); await mode(page, destination);
        assert.equal(await heading(page).textContent(), title);
        if (destination === 'transfer') await capture(page, 'transfer', width);
        await back(page, parent); await page.waitForFunction(label => document.activeElement?.getAttribute('aria-label') === label, label);
        if (parent === 'backup') await backupListed(page);
        await page.getByRole('button', { name: label, exact: true }).click(); await mode(page, destination); await nav(page, 'manage'); await mode(page, 'manage');
      }
      assert.deepEqual(await current(page), before);
    }, width);
    await check('a group renamed in 자료 and profile editing from the 글 메뉴 return to the same entry', async ({ page }) => {
      const f = await fixture(page); const { groupId } = await seedComposition(page, f.refs); await home(page);
      // 2026-11-08 S3: groups open from 자료 (묶음); the list no longer lists them.
      assert.equal(await page.locator('#homeGroups').count(), 0);
      const menu = await openRecordsMenu(page); await menu.getByRole('button', { name: '묶음', exact: true }).click(); await mode(page, 'activities');
      const group = page.locator(`article[data-group-id="${groupId}"]`), edit = group.locator('details').filter({ hasText: '묶음 편집' }).first();
      if (!await edit.evaluate(node => node.open)) await edit.locator(':scope > summary').click();
      await group.getByRole('textbox', { name: '묶음 이름', exact: true }).fill('새 이름으로 다듬은 산책 묶음');
      await back(page, 'sources'); await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === '묶음' || document.activeElement?.closest?.('#lifeRecordsMenu'));
      await openRecordsMenu(page); await page.getByRole('button', { name: '묶음', exact: true }).click(); await mode(page, 'activities');
      assert.match(await page.locator(`article[data-group-id="${groupId}"] h3`).first().textContent(), /새 이름으로 다듬은 산책 묶음/);
      await home(page); await openBlogMenu(page); await page.getByRole('button', { name: '프로필 편집', exact: true }).click(); await mode(page, 'page');
      await page.locator('#wbPageTitle').waitFor();
      await back(page, 'home');
      await page.waitForFunction(() => document.activeElement?.id === 'homeProfileEdit');
    }, 390);
    await check('failed import save blocks both return paths and retry preserves input', async ({ page }) => {
      await page.goto(base + '/index.html'); await ready(page); await openImport(page);
      await page.evaluate(() => { window.__homeFailStage = true; });
      await page.locator('#lifeImportText').fill('실패해도 남아야 할 입력');
      for (const control of [page.locator('[data-subview-return]'), page.locator('[data-haedo-navigation] [data-haedo-section="records"]')]) {
        const url = page.url(); await control.click(); await settle(page); assert.equal(page.url(), url); assert.equal(await page.locator('#lifeMain').getAttribute('data-mode'), 'import'); assert.equal(await page.locator('#lifeImportText').inputValue(), '실패해도 남아야 할 입력');
      }
      await page.evaluate(() => { window.__homeFailStage = false; });
      await page.getByRole('button', { name: '검토 내용 보관', exact: true }).click(); await settle(page); await back(page, 'sources');
      await page.getByRole('button', { name: '가져오기', exact: true }).click(); await mode(page, 'import'); assert.equal(await page.locator('#lifeImportText').inputValue(), '실패해도 남아야 할 입력');
    }, 390);
    await check('late home response cannot block navigation or steal focus after return', async ({ page }) => {
      await page.goto(base + '/index.html'); await ready(page); await home(page);
      // A subview of the list (2026-11-08: 글 메뉴 → 글 공개·보관) and back to the list.
      await openBlogMenu(page); await page.getByRole('button', { name: '글 공개·보관', exact: true }).click(); await mode(page, 'blog');
      await page.evaluate(() => { window.__homeHoldRead = true; window.__homeReadEntered = false; });
      await back(page, 'home'); await page.waitForFunction(() => __homeReadEntered);
      await nav(page, 'tools'); await mode(page, 'tools');
      const focus = await page.evaluate(() => document.activeElement?.outerHTML);
      await page.evaluate(() => __homeReleaseRead());
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      assert.equal(await page.locator('#lifeMain').getAttribute('data-mode'), 'tools');
      assert.equal(await page.evaluate(() => document.activeElement?.outerHTML), focus);
    });
    await check('page save failure blocks active records menu and contextual return', async ({ page }) => {
      await page.goto(base + '/index.html?view=page'); await ready(page); await mode(page, 'page');
      if (!await page.locator('#wbPageIntro').isVisible()) await page.getByText('제목·소개·표시 설정', { exact: true }).click();
      const before = await current(page); await abortWorkbenchWrites(page, true);
      await page.locator('#wbPageIntro').fill('돌아가기 실패에도 보존할 소개');
      for (const control of [page.locator('[data-subview-return]'), page.locator('[data-haedo-navigation] [data-haedo-section="records"]')]) {
        const url = page.url(); await control.click(); await settle(page);
        assert.equal(page.url(), url); assert.equal(await page.locator('#lifeMain').getAttribute('data-mode'), 'page');
        assert.equal(await page.locator('#wbPageIntro').inputValue(), '돌아가기 실패에도 보존할 소개');
        assert.deepEqual(await current(page), before);
      }
      await abortWorkbenchWrites(page, false); await page.getByRole('button', { name: '다시 저장', exact: true }).click();
      await page.locator('#wbError').waitFor({ state: 'hidden' }); await back(page, 'sources');
      assert.equal((await current(page)).workbench.page.intro, '돌아가기 실패에도 보존할 소개');
    });
    // W5 (2026-11-18, re-review 11-23): 자료's own list and work screens take the large title band from 1101px (the 44px row
    // keeps the path and the actions) and keep the one-row heading to 1100px. 묶음·다시 찾기 repeat that title in the body
    // for screen readers only, and entering 묶음·다시 찾기·회고·선택 자료 페이지 by keyboard puts focus on a title that shows.
    for (const width of [1440, 820]) await check('자료 sub-screens: title band from 1101px, one row to 1100px, hidden repeated titles and a visible focused title at ' + width, async ({ page }) => {
      for (const view of ['topics', 'collection', 'import', 'activities', 'discover', 'reflection']) {
        await page.goto(base + '/index.html?section=records&view=' + view); await ready(page); await mode(page, view);
        const place = await page.evaluate(() => {
          const h1 = document.querySelector('#lifeApp .life-page-title');
          return { band: !!h1?.closest('.haedo-title-band'), row: !!h1?.closest('.life-toolbar'), path: !!document.querySelector('#lifeApp .life-toolbar[data-page-head] .haedo-heading-path') };
        });
        assert.deepEqual(place, width >= 1101 ? { band: true, row: false, path: true } : { band: false, row: true, path: false }, view + ' at ' + width + ': where the title is');
      }
      for (const [view, title] of [['activities', '묶음'], ['discover', '다시 찾기']]) {
        await page.goto(base + '/index.html?section=records&view=' + view); await ready(page); await mode(page, view);
        const repeated = await page.locator('#lifeMain .wb-heading h2').evaluate(node => ({ text: node.textContent, hidden: node.classList.contains('life-sr-only') && node.getBoundingClientRect().width <= 1 }));
        assert.deepEqual(repeated, { text: title, hidden: true }, view + ': the body repeats the title for screen readers only');
        assert.equal(await heading(page).textContent(), title, view + ': the shown title');
      }
      await page.goto(base + '/index.html?section=records'); await ready(page); await mode(page, 'sources');
      for (const [view, title] of [['activities', '묶음'], ['discover', '다시 찾기'], ['reflection', '회고'], ['page', '선택 자료 페이지']]) {
        const menu = await openRecordsMenu(page); await menu.getByRole('button', { name: title, exact: true }).focus(); await page.keyboard.press('Enter'); await mode(page, view);
        await page.waitForFunction(() => /^H[12]$/.test(document.activeElement?.tagName || ''));
        const focused = await page.evaluate(() => { const node = document.activeElement, box = node.getBoundingClientRect();
          return { text: node.textContent.trim(), shown: !node.closest('.life-sr-only') && box.width > 1 && box.height > 1 && node.checkVisibility() }; });
        assert.deepEqual(focused, { text: title, shown: true }, view + ' at ' + width + ': keyboard entry focuses the shown title');
        // Back to 자료 and forward again reopens the screen with focus on the same shown title (W5 re-review MINOR-A).
        await page.goBack(); await mode(page, 'sources');
        await page.goForward(); await mode(page, view);
        await page.waitForFunction(() => /^H[12]$/.test(document.activeElement?.tagName || ''));
        const again = await page.evaluate(() => { const node = document.activeElement, box = node.getBoundingClientRect();
          return { text: node.textContent.trim(), shown: !node.closest('.life-sr-only') && box.width > 1 && box.height > 1 && node.checkVisibility() }; });
        assert.deepEqual(again, { text: title, shown: true }, view + ' at ' + width + ': forward focuses the shown title');
        await back(page, 'sources');
      }
    }, width);
    await check('direct deep links have stable parent fallback and no persistent origin data', async ({ page }) => {
      for (const [view, title, parent] of [['import','가져오기','sources'], ['write','자료 작성','sources'], ['annual-plan','연간 계획','tools'], ['activities','묶음','sources'], ['page','선택 자료 페이지','sources'], ['discover','다시 찾기','sources'], ['transfer','자료 백업·복원','backup'], ['sync','동기화','manage'], ['workbench-backup','자료·구성 백업','backup'], ['public-pages','공개 페이지 관리','manage']]) {
        await page.goto(base + '/index.html?view=' + view); await ready(page); await mode(page, view);
        const before = await current(page); assert.equal(await heading(page).textContent(), title); await back(page, parent); assert.deepEqual(await current(page), before);
      }
      // A reloaded plan subview returns to 일정's 계획, not to the list (review M2).
      await page.goto(base + '/index.html?section=schedule&view=annual-plan'); await ready(page); await mode(page, 'annual-plan');
      await page.reload(); await ready(page); await mode(page, 'annual-plan');
      // 2026-11-08 S1: the plan screen's return is named for its destination (일정 Y), and its heading
      // has no 통합 검색 (‹ + title + the screen's own add control only; 연간 계획 has none).
      assert.equal(await page.locator('[data-subview-return]').getAttribute('aria-label'), '일정으로 돌아가기');
      assert.equal(await page.locator('#lifeFindOpen').count(), 0);
      assert.equal(await page.locator('#lifeApp .haedo-page-heading .haedo-heading-actions').count(), 0);
      await back(page, 'tools');
      assert.equal(await page.locator('#lifeFindOpen').count(), 1, 'Y keeps its 통합 검색');
      assert.equal(await page.locator('#lifeApp [data-schedule-view="tools"]').getAttribute('aria-current'), 'true');
      // 2026-11-08 S8: no 연표 screen in between; Y's 연표 link and the old address open the 연표 목록.
      assert.equal(await page.locator('#lifeMain .schedule-plan-links a[data-plan-destination="time"]').getAttribute('href'), 'workspace.html');
      await page.goto(base + '/index.html?section=schedule&view=time'); await page.waitForURL(url => url.pathname.endsWith('/workspace.html'));
      await page.goBack(); await ready(page); await mode(page, 'tools');
      await page.locator('#lifeMain .schedule-plan-links a[data-plan-destination="time"]').click(); await page.waitForURL(url => url.pathname.endsWith('/workspace.html'));
    });
    // History contract (2026-11-02): a screen change adds one history entry,
    // browser back/forward reopen the exact recorded screen, and a reload keeps
    // the blog editor/reader instead of opening the selected-material page.
    for (const width of [1440, 390]) await check('history: reload keeps the blog editor and reader ' + width, async ({ page }) => {
      await page.goto(base + '/index.html'); await ready(page); await home(page);
      await compose(page).click(); await mode(page, 'page'); await page.locator('#photoTitle').waitFor();
      await page.locator('#photoTitle').fill('새로고침 뒤에도 이어 쓸 글'); await page.locator('.ql-editor').fill('한글 본문은 다시 불러와도 같은 편집기에 남습니다.');
      const draft = await durablePhoto(page, '새로고침 뒤에도 이어 쓸 글');
      assert.equal(draft.status, 'draft');
      await page.reload(); await ready(page); await mode(page, 'page'); await page.locator('#photoTitle').waitFor();
      await photoEditorReady(page);
      assert.equal(new URL(page.url()).searchParams.get('section'), null, 'The blog editor stays in home');
      // A never-saved new post reopens as the 글쓰기 screen (review minor 1); the section frame stays 일정.
      assert.equal(await page.locator('[data-haedo-navigation] [data-haedo-compose]').getAttribute('aria-current'), 'page');
      assert.equal(await page.evaluate(() => document.body.dataset.haedoSection), 'notes'); // 2026-11-16: posts are 노트's (until then 일정)
      assert.equal(await page.locator('#photoTitle').inputValue(), '새로고침 뒤에도 이어 쓸 글');
      assert.equal((await page.locator('.ql-editor').innerText()).trim(), '한글 본문은 다시 불러와도 같은 편집기에 남습니다.');
      assert.equal((await photoPosts(page)).length, 1, 'Reload reopens the same draft instead of adding a copy');
      await page.getByRole('button', { name: '글 저장', exact: true }).click();
      await photoReaderReady(page, '새로고침 뒤에도 이어 쓸 글');
      const saved = await durablePhoto(page, '새로고침 뒤에도 이어 쓸 글', 'saved');
      await page.reload(); await ready(page); await mode(page, 'page');
      await photoReaderReady(page, '새로고침 뒤에도 이어 쓸 글');
      assert.equal(new URL(page.url()).searchParams.get('section'), null);
      assert.match(await page.locator('#lifeMain').innerText(), /새로고침 뒤에도 이어 쓸 글/);
      assert.deepEqual((await photoPosts(page)).map(post => [post.id, post.status]), [[saved.id, 'saved']]);
      await back(page, 'home');
      await nav(page, 'records'); await mode(page, 'sources'); await openRecordsMenu(page);
      await page.getByRole('button', { name: '선택 자료 페이지', exact: true }).click(); await mode(page, 'page');
      assert.equal(await page.locator('#lifeApp').getByRole('heading', { level: 1, name: '선택 자료 페이지', exact: true }).count(), 1);
      assert.equal(await page.locator('.wb-heading').getByRole('heading', { level: 2, name: '선택 자료 페이지', exact: true }).count(), 1, 'The ordinary composition heading returns after leaving the photo reader');
      assert.equal(await page.locator('#lifePhotoScreenHeading').count(), 0);
    }, width);
    for (const width of [1440, 390]) await check('history: browser back returns to the previous app screen ' + width, async ({ page }) => {
      await page.goto(base + '/index.html?section=records'); await ready(page); await mode(page, 'sources');
      await nav(page, 'home'); await mode(page, 'home'); await homeLoaded(page);
      await compose(page).click(); await mode(page, 'page'); await page.locator('#photoTitle').waitFor();
      await page.locator('#photoTitle').fill('뒤로 가기로 닫을 글'); await page.locator('.ql-editor').fill('뒤로 가도 초안은 남습니다.');
      await page.goBack(); await mode(page, 'home');
      // 2026-11-16 (notes-menu): the list's address is `?section=notes` (until then the plain index.html).
      assert.equal(new URL(page.url()).searchParams.get('section'), 'notes');
      assert.equal((await durablePhoto(page, '뒤로 가기로 닫을 글')).status, 'draft');
      await page.goForward(); await mode(page, 'page'); await page.locator('#photoTitle').waitFor();
      assert.equal(await page.locator('#photoTitle').inputValue(), '뒤로 가기로 닫을 글');
      await page.goBack(); await mode(page, 'home');
      await page.goBack(); await mode(page, 'sources');
      // Parent lists stay between their subviews and the app's previous screen.
      await nav(page, 'manage'); await mode(page, 'manage');
      await page.getByRole('button', { name: '백업·복원', exact: true }).click(); await mode(page, 'backup');
      await page.goBack(); await mode(page, 'manage');
      await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === '백업·복원' || document.activeElement?.textContent?.includes('백업·복원'));
      // The plan is two screens away from 설정: 일정 (opening 월; 2026-11-16 notes-menu, until then the list), then its
      // plan link line (the same link line in 월 as in Y).
      await nav(page, 'schedule'); await mode(page, 'month');
      await page.locator('#lifeMain .schedule-plan-links').getByRole('link', { name: '연간 계획', exact: true }).click(); await mode(page, 'annual-plan');
      await page.goBack(); await mode(page, 'month');
      await page.goBack(); await mode(page, 'manage');
      // The origin (the 일정 menu link) can be hidden at this width; focus must still land on the screen, never <body>.
      await page.waitForFunction(() => document.activeElement && document.activeElement !== document.body && document.querySelector('#lifeMain')?.contains(document.activeElement) || document.activeElement?.closest?.('.life-toolbar,nav'));
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      assert.notEqual(await page.evaluate(() => document.activeElement?.tagName), 'BODY', 'browser back to 설정 never leaves focus on body');
    }, width);
    await check('history: back keeps the exact reader version, search and position', async ({ page }) => {
      const f = await fixture(page); await nav(page, 'records'); await mode(page, 'sources');
      await page.locator('#lifeSearch').fill('산책');
      await page.locator('#lifeSearchResults .life-source-open', { hasText: '전시를 보고 돌아오는 길' }).first().click(); await mode(page, 'source');
      const older = f.refs[0].versionId;
      await page.locator('#lifeVersion').selectOption(older); await settle(page);
      await page.waitForFunction(id => document.querySelector('#lifeVersion')?.value === id, older);
      await page.goBack(); await mode(page, 'sources');
      assert.equal(await page.locator('#lifeSearch').inputValue(), '산책');
      await page.goForward(); await mode(page, 'source');
      assert.equal(await page.locator('#lifeVersion').inputValue(), older, 'Forward reopens the exact version that was read');
      await nav(page, 'home'); await mode(page, 'home');
      await page.goBack(); await mode(page, 'source');
      assert.equal(await page.locator('#lifeVersion').inputValue(), older, 'Back reopens the exact version that was read');
    }, 1440);
    for (const width of [1440, 390]) await check('history: unsaved input and Korean composition keep the screen on back ' + width, async ({ page }) => {
      await page.goto(base + '/index.html?section=records'); await ready(page); await mode(page, 'sources');
      await nav(page, 'home'); await mode(page, 'home'); await nav(page, 'records'); await mode(page, 'sources');
      await page.getByRole('button', { name: '가져오기', exact: true }).click(); await mode(page, 'import');
      const importUrl = page.url(), importEntry = await historyRecord(page);
      await page.evaluate(() => { window.__homeFailStage = true; });
      await page.locator('#lifeImportText').fill('뒤로 가기 실패에도 남길 입력');
      await page.goBack(); await settle(page);
      await page.waitForFunction(url => location.href === url, importUrl);
      assert.equal(await page.locator('#lifeMain').getAttribute('data-mode'), 'import');
      assert.equal(await page.locator('#lifeImportText').inputValue(), '뒤로 가기 실패에도 남길 입력');
      assert.match(await page.locator('#lifeApp .life-error').textContent(), /초안 저장 실패/, 'The refused move keeps its failure message');
      // Two presses in one task while the save keeps failing: the browser ends
      // on the entry of the screen that is still shown, not further back.
      await page.evaluate(() => { history.back(); history.back(); });
      await page.waitForFunction(key => history.state?.haedo?.key === key && !document.querySelector('.life-app[aria-busy="true"]'), importEntry.key);
      await page.waitForTimeout(300); // let any further traversal land before re-checking
      assert.equal((await historyRecord(page)).key, importEntry.key);
      assert.equal(page.url(), importUrl);
      assert.equal(await page.locator('#lifeMain').getAttribute('data-mode'), 'import');
      assert.equal(await page.locator('#lifeImportText').inputValue(), '뒤로 가기 실패에도 남길 입력');
      // A failed review save is retried explicitly, as for the in-app return.
      await page.evaluate(() => { window.__homeFailStage = false; });
      await page.getByRole('button', { name: '검토 내용 보관', exact: true }).click(); await settle(page);
      await page.goBack(); await mode(page, 'sources'); await nav(page, 'home'); await homeLoaded(page);
      await compose(page).click(); await mode(page, 'page'); await page.locator('#photoTitle').waitFor();
      const writeUrl = page.url();
      const title = page.locator('#photoTitle');
      await title.evaluate(node => { window.__historyComposing = node; node.focus(); node.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true, data: '한' })); node.value = '조합 중인 한'; node.dispatchEvent(new InputEvent('input', { bubbles: true, data: '한', inputType: 'insertCompositionText', isComposing: true })); });
      await page.goBack(); await settle(page);
      await page.waitForFunction(url => location.href === url, writeUrl);
      assert.equal(await page.locator('#lifeMain').getAttribute('data-mode'), 'page');
      assert.equal(await title.evaluate(node => node === window.__historyComposing), true, 'The composing input is not rebuilt');
      assert.equal(await title.inputValue(), '조합 중인 한');
      await title.evaluate(node => { node.value = '조합 중인 한글'; node.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '글' })); node.dispatchEvent(new Event('input', { bubbles: true })); });
      await page.goBack(); await mode(page, 'home');
      assert.equal((await durablePhoto(page, '조합 중인 한글')).status, 'draft');
    }, width);
    for (const width of [1440, 390]) await check('history: material writing returns to the exact reader ' + width, async ({ page }) => {
      const f = await fixture(page); await nav(page, 'records'); await mode(page, 'sources');
      await page.locator('#lifeSearchResults .life-source-open, .life-source-open', { hasText: '전시를 보고 돌아오는 길' }).first().click(); await mode(page, 'source');
      const older = f.refs[0].versionId;
      await page.locator('#lifeVersion').selectOption(older); await settle(page);
      await page.waitForFunction(id => document.querySelector('#lifeVersion')?.value === id, older);
      await page.locator('#lifeSourceMaterialWriting').click(); await mode(page, 'page'); await materialReady(page);
      await page.locator('#mwTitle').fill('읽던 자료로 돌아갈 준비');
      await page.locator('#mwClose').click(); await mode(page, 'source');
      assert.equal(await page.locator('#lifeVersion').inputValue(), older, '돌아가기 returns to the exact version');
      await page.waitForFunction(() => document.activeElement?.id === 'lifeSourceMaterialWriting');
      // Reopening resumes the same preparation; browser back also returns to the reader.
      await page.locator('#lifeSourceMaterialWriting').click(); await mode(page, 'page'); await materialReady(page);
      assert.equal(await page.locator('#mwTitle').inputValue(), '읽던 자료로 돌아갈 준비');
      await page.goBack(); await mode(page, 'source');
      assert.equal(await page.locator('#lifeVersion').inputValue(), older);
      // The heading return keeps its existing destination: the reader's origin list.
      await page.locator('#lifeSourceMaterialWriting').click(); await mode(page, 'page'); await materialReady(page);
      assert.equal(await page.locator('[data-subview-return]').getAttribute('aria-label'), '자료로 돌아가기');
      await page.locator('[data-subview-return]').click(); await mode(page, 'sources');
    }, width);
    await check('history: back pressed during a move is refused and positions stay exact', async ({ page }) => {
      const f = await fixture(page); await nav(page, 'records'); await mode(page, 'sources');
      const list = await historyRecord(page);
      await page.locator('.life-source-open', { hasText: '전시를 보고 돌아오는 길' }).first().click(); await mode(page, 'source');
      const older = f.refs[0].versionId;
      await page.locator('#lifeVersion').selectOption(older); await settle(page);
      await page.waitForFunction(id => document.querySelector('#lifeVersion')?.value === id, older);
      const reader = await historyRecord(page);
      // Click and browser back in the same task: the move finishes, the back press is undone.
      // Retry only when another action made the app ignore the click itself.
      let pressed = false;
      for (let attempt = 0; attempt < 5 && !pressed; attempt++) {
        await settle(page);
        pressed = await page.evaluate(() => {
          document.querySelector('#lifeSourceMaterialWriting').click();
          if (document.querySelector('.life-app')?.getAttribute('aria-busy') !== 'true') return false;
          history.back(); return true;
        });
      }
      assert.equal(pressed, true, 'The move started before the back press');
      // The shown screen always matches its entry. A back press that arrives
      // during the move is undone (writing stays); one the browser applies after
      // the move was recorded opens the list, with reader and writing ahead of it.
      await settle(page);
      await page.waitForFunction(() => { const shown = document.querySelector('#lifeMain')?.dataset.mode, entry = history.state?.haedo?.entry?.mode;
        return !document.querySelector('.life-app[aria-busy="true"]') && ['page', 'sources'].includes(shown) && shown === entry; });
      if (await page.locator('#lifeMain').getAttribute('data-mode') === 'sources') {
        assert.equal((await historyRecord(page)).key, list.key);
        await page.goForward(); await mode(page, 'source');
        assert.equal((await historyRecord(page)).key, reader.key);
        assert.equal(await page.locator('#lifeVersion').inputValue(), older);
        await page.goForward();
      }
      await mode(page, 'page'); await materialReady(page);
      await page.waitForFunction(idx => history.state?.haedo?.idx === idx + 1, reader.idx);
      assert.equal(new URL(page.url()).searchParams.get('view'), 'page');
      // A refused back during Korean composition returns to exactly this entry.
      const writing = await historyRecord(page);
      const title = page.locator('#mwTitle');
      await title.evaluate(node => { window.__historyComposing = node; node.focus(); node.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true, data: '한' })); node.value = '조합 중인 한'; node.dispatchEvent(new InputEvent('input', { bubbles: true, data: '한', inputType: 'insertCompositionText', isComposing: true })); });
      await page.goBack(); await settle(page);
      await page.waitForFunction(key => history.state?.haedo?.key === key, writing.key);
      assert.equal(await page.locator('#lifeMain').getAttribute('data-mode'), 'page');
      assert.equal(await title.evaluate(node => node === window.__historyComposing), true);
      assert.equal(await title.inputValue(), '조합 중인 한');
      await title.evaluate(node => { node.value = '조합 중인 한글'; node.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '글' })); node.dispatchEvent(new Event('input', { bubbles: true })); });
      await page.goBack(); await mode(page, 'source');
      assert.equal((await historyRecord(page)).key, reader.key, 'Back reaches the reader, not an entry before it');
      assert.equal(await page.locator('#lifeVersion').inputValue(), older);
      await page.goBack(); await mode(page, 'sources');
      assert.equal((await historyRecord(page)).key, list.key);
    }, 1440);
    await check('history: state holds identifiers only, never titles, bodies or search text', async ({ page, context }) => {
      await context.addInitScript(() => {
        window.__historyWrites = [];
        for (const name of ['pushState', 'replaceState']) {
          const original = History.prototype[name];
          History.prototype[name] = function (data, unused, url) { window.__historyWrites.push(JSON.stringify(data)); return original.call(this, data, unused, url); };
        }
      });
      const f = await fixture(page);
      await home(page);
      await compose(page).click(); await mode(page, 'page'); await page.locator('#photoTitle').waitFor();
      await page.locator('#photoTitle').fill('이력비공개제목'); await page.locator('.ql-editor').fill('이력비공개본문 문장');
      await page.getByRole('button', { name: '글 저장', exact: true }).click();
      await photoReaderReady(page, '이력비공개제목');
      await back(page, 'home');
      if (!await page.locator('#homePostSearch').isVisible()) await page.locator('[aria-controls="homeSearchPanel"]').click();
      await page.locator('#homePostSearch').fill('이력비공개'); await settle(page);
      await page.locator('#lifeMain').getByText('이력비공개제목').first().click(); await mode(page, 'page'); await postReady(page);
      await page.goBack(); await mode(page, 'home');
      await nav(page, 'records'); if (await page.locator('#lifeMain').getAttribute('data-mode') !== 'sources') await nav(page, 'records');
      await mode(page, 'sources');
      await page.locator('#lifeSearch').fill('산책과 공간');
      await page.locator('#lifeSearchResults .life-source-open').first().click(); await mode(page, 'source');
      await page.goBack(); await mode(page, 'sources');
      const writes = await page.evaluate(() => window.__historyWrites.join('\n'));
      assert(writes.includes('"haedo"'), 'history entries were written');
      for (const secret of ['이력비공개제목', '이력비공개본문', '이력비공개', '산책과 공간', f.refs[0].title.slice(0, 12), 'instagram.com', 'blog.naver.com'])
        assert.equal(writes.includes(secret), false, 'history.state must not contain ' + secret);
    }, 1440);
    await check('history: a blog task never follows the records tab', async ({ page }) => {
      await fixture(page); await nav(page, 'records'); await mode(page, 'sources');
      await openRecordsMenu(page); await page.getByRole('button', { name: '선택 자료 페이지', exact: true }).click(); await mode(page, 'page');
      await nav(page, 'home'); await mode(page, 'home'); await homeLoaded(page);
      await compose(page).click(); await mode(page, 'page'); await page.locator('#photoTitle').waitFor();
      await page.locator('#photoTitle').fill('자료실 탭 확인용 글');
      await nav(page, 'records'); await mode(page, 'page');
      assert.equal(await heading(page).textContent(), '선택 자료 페이지');
      assert.equal(await page.locator('#photoTitle').isVisible(), false);
      const url = new URL(page.url()); assert.equal(url.searchParams.get('section'), 'records'); assert.equal(url.searchParams.get('blog'), null);
      await page.goBack(); await mode(page, 'page'); await page.locator('#photoTitle').waitFor();
      assert.equal(await page.locator('#photoTitle').inputValue(), '자료실 탭 확인용 글');
    }, 1440);
    await check('history: in-app return to the previous entry does not stack the closed screen', async ({ page }) => {
      await page.goto(base + '/index.html?section=records'); await ready(page); await mode(page, 'sources');
      await nav(page, 'home'); await mode(page, 'home');
      const homeEntry = await historyRecord(page);
      await openBlogMenu(page); await page.getByRole('button', { name: '글 공개·보관', exact: true }).click(); await mode(page, 'blog');
      await back(page, 'home');
      await page.waitForFunction(key => history.state?.haedo?.key === key, homeEntry.key);
      await page.goBack(); await mode(page, 'sources');
      await page.goForward(); await mode(page, 'home');
      await page.goForward(); await mode(page, 'blog');
    }, 390);
    await check('history: back while a post is only loading opens the previous screen and drops the late read', async ({ page, context }) => {
      await holdStorage(context);
      await page.goto(base + '/index.html'); await ready(page); await home(page);
      await compose(page).click(); await mode(page, 'page'); await page.locator('#photoTitle').waitFor();
      await page.locator('#photoTitle').fill('늦게 열리는 글'); await page.locator('.ql-editor').fill('읽는 중에 뒤로 가도 됩니다.');
      await page.getByRole('button', { name: '글 저장', exact: true }).click(); await postReady(page);
      await back(page, 'home');
      const homeEntry = await historyRecord(page);
      await page.evaluate(() => { window.__holdPostRead = true; });
      await page.locator('#lifeMain').getByText('늦게 열리는 글').first().click(); await mode(page, 'page');
      await page.waitForFunction(() => window.__holdPostReadHeld === true);
      // The held read must be the reader's own open(): its post is not drawn yet. (A background
      // reader such as BlogSync catching the hold would leave this check testing only the idle path.)
      assert.equal(await page.locator('.photo-article').count(), 0, 'The held read is the open of the post, not another reader');
      // Nothing of the user's is at stake while the post is read: the move is allowed.
      await page.goBack(); await mode(page, 'home');
      assert.equal((await historyRecord(page)).key, homeEntry.key);
      await page.evaluate(() => window.__holdPostReadRelease());
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      await settle(page);
      assert.equal(await page.locator('#lifeMain').getAttribute('data-mode'), 'home');
      assert.equal(await page.locator('.photo-article').count(), 0, 'The late read does not draw the post over home');
      assert.equal(await page.locator('#lifeApp .life-error:not([hidden])').count(), 0);
      assert.equal((await historyRecord(page)).key, homeEntry.key);
      await page.goForward(); await mode(page, 'page'); await postReady(page);
      assert.match(await page.locator('.photo-article').innerText(), /늦게 열리는 글/);
    }, 390);
    await check('history: back while preparation sources only load returns to the reader; input still refuses', async ({ page, context }) => {
      await holdStorage(context);
      const f = await fixture(page); await nav(page, 'records'); await mode(page, 'sources');
      await page.locator('.life-source-open', { hasText: '전시를 보고 돌아오는 길' }).first().click(); await mode(page, 'source');
      const older = f.refs[0].versionId;
      await page.locator('#lifeVersion').selectOption(older); await settle(page);
      await page.waitForFunction(id => document.querySelector('#lifeVersion')?.value === id, older);
      const reader = await historyRecord(page);
      await page.evaluate(() => { window.__holdBundleRead = true; });
      await page.locator('#lifeSourceMaterialWriting').click(); await mode(page, 'page'); await page.locator('#mwTitle').waitFor();
      await page.waitForFunction(() => window.__holdBundleReadHeld === true);
      assert.equal(await page.locator('.mw-material').count(), 0, 'Sources are still loading');
      await page.goBack(); await mode(page, 'source');
      assert.equal((await historyRecord(page)).key, reader.key);
      assert.equal(await page.locator('#lifeVersion').inputValue(), older);
      await page.evaluate(() => window.__holdBundleReadRelease());
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      await settle(page);
      assert.equal(await page.locator('#lifeMain').getAttribute('data-mode'), 'source');
      assert.equal(await page.locator('.mw-material').count(), 0, 'The late source list does not draw over the reader');
      assert.equal(await page.locator('#lifeApp .life-error:not([hidden]), .mw-error:not([hidden])').count(), 0);
      // While loading, Korean composition is still input at stake: back is refused.
      await page.evaluate(() => { window.__holdBundleReadHeld = false; window.__holdBundleRead = true; });
      await page.locator('#lifeSourceMaterialWriting').click(); await mode(page, 'page'); await page.locator('#mwTitle').waitFor();
      await page.waitForFunction(() => window.__holdBundleReadHeld === true);
      const writing = await historyRecord(page), title = page.locator('#mwTitle');
      await title.evaluate(node => { window.__historyComposing = node; node.focus(); node.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true, data: '한' })); node.value = '불러오는 중 조합 한'; node.dispatchEvent(new InputEvent('input', { bubbles: true, data: '한', inputType: 'insertCompositionText', isComposing: true })); });
      await page.goBack(); await settle(page);
      await page.waitForFunction(key => history.state?.haedo?.key === key, writing.key);
      assert.equal(await page.locator('#lifeMain').getAttribute('data-mode'), 'page');
      assert.equal(await title.evaluate(node => node === window.__historyComposing), true);
      assert.equal(await title.inputValue(), '불러오는 중 조합 한');
      await page.evaluate(() => window.__holdBundleReadRelease());
      await title.evaluate(node => { node.value = '불러오는 중 조합 한글'; node.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '글' })); node.dispatchEvent(new Event('input', { bubbles: true })); });
      await materialReady(page);
      await page.goBack(); await mode(page, 'source');
      assert.equal((await historyRecord(page)).key, reader.key);
    }, 390);
    // 2026-11-18 (R1): a screen is put back by the app alone (history.scrollRestoration manual), once it is drawn.
    // 컬렉션 draws after its own read: the position set before that was cut to the empty frame (left at 142, back at 0).
    // (The drift of 자료 itself shows only where requestAnimationFrame is not the browser's frame: notes-menu-browser,
    // which runs under Playwright's clock, holds those trips.)
    await check('history: a screen drawn after its own read comes back where it was left (컬렉션)', async ({ page }) => {
      await fixture(page, { many: true });
      await page.setViewportSize({ width: 820, height: 600 });
      const rest = () => page.evaluate(() => new Promise(resolve => { let last = scrollY, same = 0; const tick = () => { if (scrollY === last) same += 1; else { last = scrollY; same = 0; } if (same >= 20) resolve(last); else requestAnimationFrame(tick); }; requestAnimationFrame(tick); }));
      const to = top => page.evaluate(top => scrollTo({ top, behavior: 'instant' }), top);
      await page.goto('about:blank'); await page.goto(base + '/index.html?section=records&view=collection'); await ready(page); await mode(page, 'collection');
      await page.locator('#clGrid, #clEmpty, .cl-form, #lifeMain form').first().waitFor();
      const end = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      assert.ok(end > 40, '컬렉션 scrolls at this height (' + end + ')');
      const left = Math.min(120, end - 10);
      await to(left); await nav(page, 'manage'); await mode(page, 'manage');
      await page.goBack(); await mode(page, 'collection'); assert.equal(await rest(), left, 'back to 컬렉션');
      await page.goForward(); await mode(page, 'manage'); await page.goBack(); await mode(page, 'collection'); assert.equal(await rest(), left, 'back to 컬렉션 after a forward');
      assert.equal(await page.evaluate(() => history.scrollRestoration), 'manual', '컬렉션 is put back by the app alone');
    }, 820);
    await check('history: 자료 comes back where it was left from an original read on, also after a forward, a reload elsewhere and back', async ({ page }) => {
      await fixture(page, { many: true });
      await page.evaluate(async () => {
        const s = HaedoLife.Shell.storage, c = HaedoLife.Core, bundle = await s.read(await s.getActive());
        const prepared = await c.prepareImport({ origin: 'other', title: '길게 읽는 익명 자료', text: Array.from({ length: 80 }, (_, k) => (k + 1) + '번째 문단. 천변을 따라 걸으며 본 것을 적는다.').join('\n\n'), forceSeparate: true }, bundle);
        const stored = await s.commitLocal({ workspaceId: bundle.workspaceId, baseRevision: bundle.revision, operationId: c.id(), changes: c.buildImportChanges(bundle, prepared, []) });
        if (stored.status !== 'stored') throw new Error('long original fixture');
      });
      await page.setViewportSize({ width: 820, height: 600 });
      const rest = () => page.evaluate(() => new Promise(resolve => { let last = scrollY, same = 0; const tick = () => { if (scrollY === last) same += 1; else { last = scrollY; same = 0; } if (same >= 20) resolve(last); else requestAnimationFrame(tick); }; requestAnimationFrame(tick); }));
      const to = top => page.evaluate(top => scrollTo({ top, behavior: 'instant' }), top);
      // An original read on to 400, then the browser's back to 자료.
      await page.goto('about:blank'); await page.goto(base + '/index.html?section=records'); await ready(page); await mode(page, 'sources');
      // The position 자료 is left at is read when the row is pressed (a click brings its row into view first).
      await to(260); await page.evaluate(() => addEventListener('click', () => { window.__left = scrollY; }, { once: true, capture: true }));
      await page.locator('#lifeSearchResults .life-source-open', { hasText: '길게 읽는 익명 자료' }).first().click(); await mode(page, 'source'); await page.locator('#lifeSourceText').waitFor();
      const listLeft = await page.evaluate(() => window.__left);
      const readerEnd = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      assert.ok(readerEnd > 200, 'the original scrolls at this height (' + readerEnd + ')');
      const readAt = Math.min(400, readerEnd - 20);
      await to(readAt);
      await page.goBack(); await mode(page, 'sources');
      assert.equal(await rest(), listLeft, 'back to 자료');
      assert.equal(await page.evaluate(() => history.scrollRestoration), 'manual', '자료 is put back by the app alone');
      // Left with the browser's forward after resting, then a reload elsewhere and back: the entry itself keeps the
      // position (written once the scrolling has rested), so the app can put it back without this page's memory.
      await to(listLeft + 140); await page.waitForFunction(top => history.state?.haedo?.entry?.scrollY === top, listLeft + 140);
      await page.goForward(); await mode(page, 'source'); await page.locator('#lifeSourceText').waitFor();
      await page.reload(); await ready(page);
      await page.goBack(); await mode(page, 'sources'); assert.equal(await rest(), listLeft + 140, 'back to 자료 after a reload elsewhere');
    }, 820);
    // 2026-11-23 (MINOR-2 of the R review): a position write that falls while a screen is being opened is tried again
    // after it. It was dropped: on a slow device (CPU 6×, 390) 일정 W read on to 300 and moved with `다음` stood at 184
    // with 300 in its entry (2 of 3 trips), so a reload elsewhere and back would open it at 300. Here the next week's read
    // is held (instrumentStorage), so the write for the move falls inside the opening as on that slow device.
    await check('history: the entry of a calendar unit moved while it is being opened holds the place it shows', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 600 });
      await page.goto('about:blank'); await page.goto(base + '/index.html?section=schedule&view=week&date=2026-10-28'); await ready(page); await mode(page, 'week');
      await page.evaluate(() => scrollTo({ top: 300, behavior: 'instant' }));
      await page.waitForFunction(() => history.state?.haedo?.entry?.scrollY === 300);
      // Read on for a moment before 다음: a write within 0.5s of the last one waits for that limit, past the held read.
      await page.waitForTimeout(1000);
      await page.evaluate(() => { window.__homeHoldRead = true; window.__homeReadEntered = false; });
      await page.getByRole('button', { name: /^다음 / }).first().click();
      await page.waitForFunction(() => window.__homeReadEntered === true);
      // 다음 has already moved the page (to the end of the shorter week, 184); the write for that move comes 0.2s after
      // it, while the read is still held.
      await page.waitForTimeout(600);
      const moved = await page.evaluate(() => Math.round(scrollY));
      assert.ok(moved < 300, 'the page moved while the next week was read (' + moved + ')');
      await page.evaluate(() => window.__homeReleaseRead());
      await page.waitForFunction(() => new URL(location.href).searchParams.get('date') === '2026-11-04'); await mode(page, 'week'); await settle(page);
      await page.waitForFunction(() => history.state?.haedo?.entry?.scrollY === Math.round(scrollY));
    }, 390);
    // 2026-11-23 (MINOR-3 of the R review): an original keeps its reading line in its entry, written by the reader once
    // the reading rests. The screen-position write (recordPosition) wrote the same entry as well, which took the history
    // writes past Safari's limit (100 in 30s) while reading in short bursts (110 measured). One write per rest now.
    await check('history: an original read on writes its entry once per rest', async ({ page }) => {
      await page.goto(base + '/index.html'); await ready(page);
      await page.evaluate(async () => {
        const s = HaedoLife.Shell.storage, c = HaedoLife.Core, bundle = await s.read(await s.getActive());
        const prepared = await c.prepareImport({ origin: 'other', title: '길게 읽는 익명 자료', text: Array.from({ length: 80 }, (_, k) => (k + 1) + '번째 문단. 천변을 따라 걸으며 본 것을 적는다.').join('\n\n'), forceSeparate: true }, bundle);
        const stored = await s.commitLocal({ workspaceId: bundle.workspaceId, baseRevision: bundle.revision, operationId: c.id(), changes: c.buildImportChanges(bundle, prepared, []) });
        if (stored.status !== 'stored') throw new Error('long original fixture');
      });
      await page.setViewportSize({ width: 1440, height: 600 });
      await page.goto('about:blank'); await page.goto(base + '/index.html?section=records'); await ready(page); await mode(page, 'sources');
      await page.locator('#lifeSearchResults .life-source-open', { hasText: '길게 읽는 익명 자료' }).first().click(); await mode(page, 'source'); await page.locator('#lifeSourceText').waitFor();
      await settle(page);
      await page.evaluate(() => { window.__writes = 0; const replace = history.replaceState; history.replaceState = function (...args) { window.__writes += 1; return replace.apply(this, args); }; });
      for (const top of [600, 900]) {
        await page.evaluate(() => { window.__writes = 0; });
        await page.evaluate(top => scrollTo({ top, behavior: 'instant' }), top);
        await page.waitForFunction(() => window.__writes > 0);
        // Both writers wait for the reading to rest (0.2s and 0.5s, at most two writes a second); a second write would
        // come within this second.
        await page.waitForTimeout(1000);
        assert.equal(await page.evaluate(() => window.__writes), 1, 'one history write for the rest at ' + top);
      }
    }, 1440);
    // 2026-11-23 (MINOR-1 of the R review): after a reload, 자료's folder line (폴더를 확인하고 있습니다., 31px above the
    // list) was still shown when the app put the list back and went away 80ms later; the browser then kept what was in
    // view and the list stood 30px up (300 → 270, 200 → 169; the deployed browser restore had 269 on the first path).
    // The app now sets the place again while the page's height changes and the user has not acted (ui.js holdPosition).
    await check('history: 자료 comes back at its place after a reload, also while its folders are still being read', async ({ page }) => {
      await fixture(page, { many: true });
      await page.setViewportSize({ width: 1440, height: 600 });
      const rest = () => page.evaluate(() => new Promise(resolve => { let last = scrollY, same = 0; const tick = () => { if (scrollY === last) same += 1; else { last = scrollY; same = 0; } if (same >= 30) resolve(last); else requestAnimationFrame(tick); }; requestAnimationFrame(tick); }));
      const to = async top => { await page.evaluate(top => scrollTo({ top, behavior: 'instant' }), top); await rest(); };
      // What is in view: the first list row still showing, and where it stands in the view.
      const inView = () => page.evaluate(() => { const row = [...document.querySelectorAll('#lifeSearchResults .life-source-open')].find(n => n.getBoundingClientRect().bottom > 0); return row && row.dataset.versionId + '@' + Math.round(row.getBoundingClientRect().top); });
      await page.goto('about:blank'); await page.goto(base + '/index.html?section=notes'); await ready(page); await mode(page, 'home'); await homeLoaded(page);
      await nav(page, 'records'); await mode(page, 'sources');
      assert.ok(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight) > 400, '자료 scrolls at this height');
      // Left for 설정, reloaded there, then the browser's back (a new page: the folders are read again).
      await to(300); const left = await inView();
      await nav(page, 'manage'); await mode(page, 'manage');
      await page.reload(); await ready(page); await mode(page, 'manage');
      await page.goBack(); await ready(page); await mode(page, 'sources');
      assert.equal(await rest(), 300, 'back to 자료 after a reload elsewhere'); assert.equal(await inView(), left, 'with the same rows in view');
      // Left with the browser's back once its entry holds the place, a reload on 노트, then the browser's forward.
      // The entry is written 0.2s after the scrolling rests (at most twice a second); this waits for that, not for the value.
      await to(200); await page.waitForTimeout(800); const left2 = await inView();
      await page.goBack(); await mode(page, 'home'); await homeLoaded(page);
      await page.reload(); await ready(page); await mode(page, 'home');
      await page.goForward(); await ready(page); await mode(page, 'sources');
      assert.equal(await rest(), 200, 'forward to 자료 after a reload'); assert.equal(await inView(), left2, 'with the same rows in view');
    }, 1440);

    // 2026-11-23 (history review MINOR-A, MINOR-B 1): the place put back is held while the page's height changes, until
    // someone moves the page (ui.js holdPosition). It never takes the page back from a move: the user's wheel, also when
    // the page grows above it in the same task as the wheel and again a moment later, and a script's scroll that comes in
    // the same task as a height change (scrollTo(900) with 150px put in above went back to 300 in 3 of 3 trips).
    await check('history: a place put back is not held against the wheel or a script scroll, also when the page grows above it', async ({ page }) => {
      await fixture(page, { many: true });
      await page.setViewportSize({ width: 1440, height: 600 });
      const rest = () => page.evaluate(() => new Promise(resolve => { let last = scrollY, same = 0; const tick = () => { if (scrollY === last) same += 1; else { last = scrollY; same = 0; } if (same >= 30) resolve(Math.round(last)); else requestAnimationFrame(tick); }; requestAnimationFrame(tick); }));
      // A late response: 150px more at the top of the list, above the view.
      await page.addInitScript(() => { window.__growAbove = () => { const pad = document.createElement('div'); pad.style.height = '150px'; document.querySelector('#lifeSearchResults').prepend(pad); }; });
      // 자료 at 300 → an original → the browser's back: the app puts 300 back and holds it.
      const returned = async () => {
        await page.goto('about:blank'); await page.goto(base + '/index.html?section=records'); await ready(page); await mode(page, 'sources');
        assert.ok(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight) > 1400, '자료 scrolls at this height');
        await page.evaluate(() => scrollTo({ top: 300, behavior: 'instant' })); await rest();
        await page.waitForFunction(() => history.state?.haedo?.entry?.scrollY === 300);
        // Pressed in the page, so nothing scrolls it into view first.
        await page.locator('#lifeSearchResults .life-source-open').nth(8).evaluate(node => node.click()); await mode(page, 'source'); await page.locator('#lifeSourceText').waitFor();
        await page.goBack(); await mode(page, 'sources');
        await page.waitForFunction(() => Math.round(scrollY) === 300);
      };
      await returned();
      await page.evaluate(() => addEventListener('wheel', () => window.__growAbove(), { once: true }));
      await page.mouse.move(720, 400); await page.mouse.wheel(0, 400);
      const wheeled = await rest();
      assert.ok(wheeled >= 700, 'the wheel moved the page on from 300 (' + wheeled + ')');
      // Again a moment later: the browser keeps what is in view, and the page is not taken back to 300.
      await page.evaluate(() => window.__growAbove()); const late = await rest();
      assert.ok(late > wheeled, 'kept in view as the page grew above (' + wheeled + ' → ' + late + ')');
      await page.waitForTimeout(1200); assert.equal(await rest(), late, 'the page stays where the wheel took it');
      await returned();
      await page.evaluate(() => { scrollTo({ top: 900, behavior: 'instant' }); window.__growAbove(); });
      assert.equal(await rest(), 900, 'a script scroll in the same task as a height change');
      await page.waitForTimeout(1200); assert.equal(await rest(), 900, 'and it stays there');
    }, 1440);
    // 2026-11-23 (hbrev MINOR-1): a reload right after scrolling 설정 at 1440 opens the item read. The deferred hash of
    // 2d4cf2f was written 0.2s after the scrolling rested; Chromium takes the address a reload opens before beforeunload,
    // so a reload 10 or 120ms after the wheel opened 설정 without a hash, at the top (3 of 3), where 2930ae5 opened
    // #settings-news at its item. The item is now written as soon as the budget has room.
    await check('history: a reload right after scrolling 설정 opens the item that was read', async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 700 });
      const rest = () => page.evaluate(() => new Promise(resolve => { let last = scrollY, same = 0; const tick = () => { if (scrollY === last) same += 1; else { last = scrollY; same = 0; } if (same >= 30) resolve(Math.round(last)); else requestAnimationFrame(tick); }; requestAnimationFrame(tick); }));
      const current = () => page.evaluate(() => document.querySelector('.settings-index-link[aria-current]')?.dataset.settingsItem || null);
      for (const delay of [10, 120]) {
        await page.goto('about:blank'); await page.goto(base + '/index.html?section=manage'); await ready(page); await mode(page, 'manage');
        await page.waitForTimeout(1200);
        // Two frames after the wheel: the page has moved and the current item is marked (the spy runs in a frame).
        await page.mouse.move(900, 350); await page.mouse.wheel(0, 700); await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        const read = await current();
        assert.ok(read && read !== 'account', 'the wheel took 설정 past its first item (' + read + ')');
        await page.waitForTimeout(delay);
        await page.evaluate(() => location.reload()); await page.waitForLoadState('load'); await ready(page); await mode(page, 'manage'); await rest();
        assert.equal(new URL(page.url()).hash, '#settings-' + read, 'a reload ' + delay + 'ms after the wheel keeps the item in the address');
        await page.waitForFunction(item => document.querySelector('.settings-index-link[aria-current]')?.dataset.settingsItem === item, read);
        assert.ok(await page.evaluate(() => scrollY) > 0, 'and opens at that item, not at the top');
      }
    }, 1440);
    // 2026-11-23 (history review MAJOR-A, MINOR-B 2): every history write of the page counts against one budget. 설정 at
    // 1440 wrote its current item into the hash as it was scrolled and its position after each rest: 98–134 writes in 30s
    // of reading in short bursts. WebKit (Safari, iPad Chrome) throws a SecurityError past 100 writes in 30s; this check
    // throws as it does, and then 노트 from the menu did not open and the browser's back left the app. The writes that
    // can wait stay within 40 in 30s and leave screen changes their room (one costs 1–4 writes; hbrev MINOR-3). The
    // address names the item marked current, once the budget has room for it.
    // Real time, no clock: the limit is a 30s window of real writes, and the app's writes follow its own timers and frames
    // (page.clock replaces requestAnimationFrame with a timer, which changed the app's timing in R1).
    await check('history: 30s of reading 설정 in short bursts stays within 40 history writes and the menu still opens 노트', async ({ page, context }) => {
      await context.addInitScript(() => {
        // Times of the writes made; a refused one is kept as its negative time.
        const writes = window.__historyWrites = [];
        for (const name of ['pushState', 'replaceState']) {
          const write = history[name];
          history[name] = function (...args) {
            const now = performance.now();
            if (writes.filter(at => at >= 0 && now - at < 30000).length >= 100) { writes.push(-now); throw new DOMException('history.' + name + '() more than 100 times per 30 seconds', 'SecurityError'); }
            writes.push(now); return write.apply(this, args);
          };
        }
      });
      await page.setViewportSize({ width: 1440, height: 700 });
      await page.goto('about:blank'); await page.goto(base + '/index.html?section=manage'); await ready(page); await mode(page, 'manage');
      await page.waitForTimeout(1000);
      const start = await page.evaluate(() => ({ n: window.__historyWrites.length, key: history.state?.haedo?.key, length: history.length }));
      const end = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      assert.ok(end > 800, '설정 scrolls at this height (' + end + ')');
      await page.mouse.move(900, 350);
      const pauses = [200, 260, 300, 520, 700], began = Date.now();
      for (let i = 0, y = 0, dir = 1; Date.now() - began < 30000; i++) {
        await page.mouse.wheel(0, 160 * dir); y += 160 * dir;
        if (y > end - 200) dir = -1;
        if (y < 200) dir = 1;
        await page.waitForTimeout(pauses[i % pauses.length]);
      }
      await page.waitForTimeout(800);
      const run = await page.evaluate(start => {
        const writes = window.__historyWrites.slice(start.n), made = writes.filter(at => at >= 0);
        let most = 0;
        for (const at of made) most = Math.max(most, made.filter(other => other >= at && other - at < 30000).length);
        return { most, refused: writes.length - made.length, hash: location.hash, key: history.state?.haedo?.key, length: history.length };
      }, start);
      assert.equal(run.key, start.key, 'the same entry'); assert.equal(run.length, start.length, 'no entry added');
      assert.equal(run.refused, 0, 'no write refused'); assert.ok(run.most <= 40, 'at most 40 history writes in 30s (' + run.most + ')');
      // The address names the item marked current. With the budget full, the item waits until the oldest of the last
      // 40 writes is 30s old (then the 0.5s gap and a frame); that is the longest it may wait here.
      const free = await page.evaluate(() => { const now = performance.now(), recent = window.__historyWrites.filter(at => at >= 0 && now - at < 30000); return recent.length >= 40 ? Math.ceil(recent[recent.length - 40] + 30000 - now) : 0; });
      await page.waitForFunction(() => { const item = document.querySelector('.settings-index-link[aria-current]')?.dataset.settingsItem; return !!item && location.hash === '#settings-' + item; }, null, { timeout: free + 2000 })
        .catch(async () => assert.fail('the address names the item marked current: ' + JSON.stringify(await page.evaluate(() => ({ hash: location.hash, current: document.querySelector('.settings-index-link[aria-current]')?.dataset.settingsItem })))));
      // The menu opens 노트 at once, and the browser's back comes back to 설정 in the app.
      await nav(page, 'home'); await mode(page, 'home'); await homeLoaded(page);
      assert.equal(new URL(page.url()).searchParams.get('section'), 'notes');
      await page.goBack(); await mode(page, 'manage');
      assert.equal(new URL(page.url()).searchParams.get('section'), 'manage');
      assert.equal(await page.evaluate(() => window.__historyWrites.filter(at => at < 0).length), 0, 'no write refused on the way');
    }, 1440);

    // 2026-11-18 (R2): a post read on, left for another screen and returned to with the browser's back or forward opens
    // where it was left. Until then nothing put a post back: the browser's own restore ran before the post was drawn
    // and was cut to the height of the screen being left (560 came back at 329 or at 0 after a short screen), and a
    // forward ended at the top. The position is set once the reader has drawn the post (ui.js restorePostReturn); it
    // lives in the history entry and this page's memory, nowhere else. A post opened anew stands at its top.
    // 2026-11-23 (MAJOR-1 of the R review): a post with photos. Its photos had no place before they loaded (width:auto),
    // so the position set once the reader had drawn the post fell on a shorter page and the photos above then pushed it
    // down: 560 came back at 1026 (1440) or 778 (390) in most trips by 설정 and by forward, where the deployed browser
    // restore had put it back. The reader's photos now hold their recorded size before they load (photo-post.css).
    // The place is read once the photos in and above the view have loaded.
    const postReturn = async (page, width, photos) => {
      await page.goto(base + '/index.html'); await ready(page);
      const id = await page.evaluate(async photos => {
        const s = HaedoLife.Shell.storage, c = HaedoLife.Core, m = HaedoLife.PhotoPost, ws = await s.getActive();
        const doc = m.create(c.id, new Date().toISOString()); doc.title = '길게 쓴 익명 글'; doc.status = 'saved';
        if (!photos) doc.ops = [{ insert: Array.from({ length: 70 }, (_, k) => (k + 1) + '번째 문단. 천변을 따라 걸으며 본 것을 적는다.').join('\n') + '\n' }];
        else {
          // Six synthetic 1200×900 colour fields between short paragraphs.
          doc.photos = []; doc.ops = [];
          for (let i = 0; i < 6; i++) {
            const canvas = document.createElement('canvas'); canvas.width = 1200; canvas.height = 900;
            const context = canvas.getContext('2d'); context.fillStyle = ['#456b52', '#6b4552', '#52456b', '#6b6b45', '#456b6b', '#6b5245'][i]; context.fillRect(0, 0, 1200, 900);
            const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
            const photo = await m.readPhoto(new File([blob], 'anon-' + i + '.png', { type: 'image/png' }), c.id);
            doc.photos.push(photo);
            doc.ops.push({ insert: Array.from({ length: 8 }, (_, k) => '사진 앞 문단 ' + i + '-' + k + '. 천변을 걷는다.').join('\n') + '\n' },
              { insert: { photo: { id: photo.id, caption: '익명 설명 ' + i, alt: '합성 색면 ' + i } } }, { insert: '\n' });
          }
        }
        await s.savePhotoPost(ws, doc, 0);
        return doc.id;
      }, photos);
      await page.setViewportSize({ width, height: 600 });
      // At rest, with every photo in or above the view loaded (a photo still loading below the view moves nothing above it).
      const rest = () => page.evaluate(() => new Promise(resolve => { let last = scrollY, same = 0; const tick = () => {
        const loading = [...document.querySelectorAll('.photo-read-image img')].some(image => image.getBoundingClientRect().top < innerHeight && !(image.complete && image.naturalWidth > 0));
        if (scrollY === last && !loading) same += 1; else { last = scrollY; same = 0; } if (same >= 20) resolve(last); else requestAnimationFrame(tick); }; requestAnimationFrame(tick); }));
      const to = async top => { await page.evaluate(top => scrollTo({ top, behavior: 'instant' }), top); await rest(); };
      const row = '[data-focus-key="home:post:photo:' + id + '"]';
      const read = async () => { await mode(page, 'page'); await page.locator('.photo-posts[data-mode="read"] .photo-article').waitFor(); };
      await page.goto('about:blank'); await page.goto(base + '/index.html?section=notes'); await ready(page); await mode(page, 'home'); await homeLoaded(page);
      await page.locator(row).click(); await read();
      assert.equal(await rest(), 0, 'a post just opened stands at its top');
      const end = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      assert.ok(end > 600, 'the post is long enough to read on (' + end + ')');
      if (photos) assert.ok(await page.evaluate(() => document.querySelector('.photo-read-image img').getBoundingClientRect().top + scrollY) < 560, 'a photo stands above the place read to');
      // A short screen (글쓰기, nothing typed), then back.
      await to(560); await compose(page).click(); await page.locator('.photo-posts[data-mode="edit"] #photoTitle').waitFor();
      assert.ok(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight) < 560, 'the screen left for is shorter than the place read to');
      await page.goBack(); await read(); assert.equal(await rest(), 560, 'back from a short screen');
      // A long screen (설정), then back.
      const long = photos ? 560 : 430, forward = photos ? 560 : 250;
      await to(long); await nav(page, 'manage'); await mode(page, 'manage');
      await page.goBack(); await read(); assert.equal(await rest(), long, 'back from a long screen');
      // Left with the browser's back, returned to with its forward.
      await to(forward); await page.goBack(); await mode(page, 'home'); await homeLoaded(page);
      await page.goForward(); await read(); assert.equal(await rest(), forward, 'forward to the post');
      // Opened again from the list: a new entry, at its top.
      await page.goBack(); await mode(page, 'home'); await homeLoaded(page);
      await page.locator(row).click(); await read(); assert.equal(await rest(), 0, 'a post opened again stands at its top');
      if (!photos) return;
      // The app's own 읽던 글로 돌아가기 puts the post back the same way (restorePostReturn), where 글 공개·보관 was opened.
      await to(400);
      await page.evaluate(() => addEventListener('click', event => { if (event.target.closest('[data-post-action="manage"]')) window.__left = Math.round(scrollY); }, { capture: true }));
      const menu = page.locator('.photo-posts[data-mode="read"] details.photo-more');
      await menu.locator(':scope > summary').click(); await menu.locator('[data-post-action="manage"]').click(); await mode(page, 'blog');
      const left = await page.evaluate(() => window.__left);
      await page.locator('#lifeSubviewReturn').click(); await read(); assert.equal(await rest(), left, '읽던 글로 돌아가기');
    };
    for (const width of [1440, 390]) await check('history: a post read on comes back where it was left, on back and on forward ' + width, ({ page }) => postReturn(page, width, false), width);
    for (const width of [1440, 390]) await check('history: a post with photos read on comes back where it was left once its photos are in, on back and on forward ' + width, ({ page }) => postReturn(page, width, true), width);

    // 2026-11-18 (R3): an original's 돌아가기 is named after the screen it goes back to. One opened from 일정's D or W was
    // named 검색 결과로 돌아가기 and went back to that calendar unit; one from 자료's list was named so without a search.
    await check('an original\'s 돌아가기 is named after where it goes: 일정 D·W, 노트, 자료 and a searched 자료', async ({ page }) => {
      await page.goto(base + '/index.html'); await ready(page);
      // A direct writing saved now stands on today in 일정 and in 노트, and is a row of 자료.
      await page.evaluate(async () => {
        const s = HaedoLife.Shell.storage, c = HaedoLife.Core, w = HaedoLife.Writing, ws = await s.getActive();
        const bundle = await s.read(ws), own = w.createDraft(bundle); own.title = '직접 쓴 익명 기록'; own.text = '천변을 따라 걸으며 본 것을 적는다.';
        const prepared = await w.prepareSave(bundle, own);
        const stored = await s.commitLocal({ workspaceId: ws, baseRevision: bundle.revision, operationId: c.id(), changes: prepared.changes });
        if (stored.status !== 'stored') throw new Error('direct writing fixture');
      });
      const back = page.locator('#lifeSearchReturn'), name = () => back.getAttribute('aria-label');
      const reader = async () => { await mode(page, 'source'); await page.locator('#lifeSourceText').waitFor(); };
      for (const view of ['day', 'week']) {
        await page.goto(base + '/index.html?section=schedule&view=' + view); await ready(page); await mode(page, view);
        await page.locator('#lifeSchedule .schedule-post-open[data-schedule-item^="source:"]').first().click(); await reader();
        assert.equal(await name(), '일정으로 돌아가기', '일정 ' + view);
        assert.equal(await back.locator('.life-tooltip').textContent(), '일정으로 돌아가기');
        await back.click(); await mode(page, view);
        assert.equal(new URL(page.url()).searchParams.get('view'), view, 'and goes back to that unit');
      }
      await page.goto(base + '/index.html?section=notes'); await ready(page); await mode(page, 'home'); await homeLoaded(page);
      await page.locator('#homePostList .home-post-open', { hasText: '직접 쓴 익명 기록' }).first().click(); await reader();
      assert.equal(await name(), '노트로 돌아가기'); await back.click(); await mode(page, 'home');
      // 자료: its list is 자료; narrowed by a search word it is the search results (r2-search).
      await nav(page, 'records'); await mode(page, 'sources');
      await page.locator('#lifeSearchResults .life-source-open', { hasText: '직접 쓴 익명 기록' }).first().click(); await reader();
      assert.equal(await name(), '자료로 돌아가기');
      // The list beside the original (from 1101px) is searched while reading: the return is named again.
      await page.locator('#lifePaneSearch').fill('직접'); await page.waitForFunction(() => document.querySelector('#lifeSearchReturn')?.getAttribute('aria-label') === '검색 결과로 돌아가기');
      assert.equal(await back.locator('.life-tooltip').textContent(), '검색 결과로 돌아가기');
      await page.locator('#lifePaneSearch').fill(''); await page.waitForFunction(() => document.querySelector('#lifeSearchReturn')?.getAttribute('aria-label') === '자료로 돌아가기');
      await back.click(); await mode(page, 'sources');
      await page.locator('#lifeSearch').fill('직접'); await settle(page);
      await page.locator('#lifeSearchResults .life-source-open', { hasText: '직접 쓴 익명 기록' }).first().click(); await reader();
      assert.equal(await name(), '검색 결과로 돌아가기');
      await back.click(); await mode(page, 'sources'); assert.equal(await page.locator('#lifeSearch').inputValue(), '직접');
    }, 1440);
    // 2026-11-23 (MINOR-4 of the R review): 일정으로 돌아가기 from an original opened in D or W puts that unit back where it
    // was left, with focus on the row that opened it. The unit is drawn after its own read; set before that, the place
    // was cut to the empty frame (D left at 1169 came back at 58, 2026-11-18), which only a Playwright-clock check held.
    for (const width of [1440, 390]) await check('일정으로 돌아가기 puts 일정 D·W back where the original was opened, with focus on its row ' + width, async ({ page }) => {
      await page.goto(base + '/index.html'); await ready(page);
      // Fourteen direct writings saved now stand on today in 일정's D and W.
      await page.evaluate(async () => {
        const s = HaedoLife.Shell.storage, c = HaedoLife.Core, w = HaedoLife.Writing, ws = await s.getActive();
        for (let i = 0; i < 14; i++) {
          const bundle = await s.read(ws), own = w.createDraft(bundle); own.title = '직접 쓴 익명 기록 ' + (i + 1); own.text = '천변을 따라 걸으며 본 것을 적는다. ' + (i + 1);
          const prepared = await w.prepareSave(bundle, own);
          const stored = await s.commitLocal({ workspaceId: ws, baseRevision: bundle.revision, operationId: c.id(), changes: prepared.changes });
          if (stored.status !== 'stored') throw new Error('direct writing fixture');
        }
      });
      await page.setViewportSize({ width, height: 600 });
      const rest = () => page.evaluate(() => new Promise(resolve => { let last = scrollY, same = 0; const tick = () => { if (scrollY === last) same += 1; else { last = scrollY; same = 0; } if (same >= 20) resolve(last); else requestAnimationFrame(tick); }; requestAnimationFrame(tick); }));
      for (const view of ['day', 'week']) {
        await page.goto('about:blank'); await page.goto(base + '/index.html?section=schedule&view=' + view); await ready(page); await mode(page, view);
        const rows = page.locator('#lifeSchedule .schedule-post-open[data-schedule-item^="source:"]');
        assert.ok(await rows.count() >= 10, '일정 ' + view + ' lists the writings');
        // The tenth row, brought to rest in the middle of the view; the place is read when it is pressed.
        const opener = rows.nth(9);
        await opener.evaluate(n => n.scrollIntoView({ block: 'center', behavior: 'instant' })); await rest();
        const left = await page.evaluate(() => Math.round(scrollY)), key = await opener.getAttribute('data-focus-key');
        assert.ok(left > 200, '일정 ' + view + ' is read on (' + left + ')');
        await opener.click(); await mode(page, 'source'); await page.locator('#lifeSourceText').waitFor();
        assert.equal(await page.locator('#lifeSearchReturn').getAttribute('aria-label'), '일정으로 돌아가기');
        await page.locator('#lifeSearchReturn').click(); await mode(page, view);
        assert.equal(await rest(), left, '일정 ' + view + ' is back where it was left');
        assert.equal(await page.evaluate(() => document.activeElement?.dataset.focusKey), key, 'focus is on the row that opened the original');
      }
    }, width);

    assert.deepEqual(report.consoleErrors, []); assert.deepEqual(report.pageErrors, []);
  } finally { await browser.close(); await fs.writeFile(path.join(out, process.env.SUBVIEW_TEST_MATCH ? 'recheck-report.json' : 'browser-report.json'), JSON.stringify(report, null, 2) + '\n'); }
  console.log(JSON.stringify({ passed: report.checks.filter(x => x.pass).length, total: report.checks.length, visual: report.visual.length, console: report.consoleErrors.length, page: report.pageErrors.length }));
  if (report.checks.some(x => !x.pass) || report.consoleErrors.length || report.pageErrors.length) process.exitCode = 1;
}
main().catch(error => { console.error(error.stack); process.exitCode = 1; });
