/* The owner's own logout reaches the public home within the limit (2026-12-03): real app, bundled SDK and
 * navigation; anonymous intercepted Auth only.
 * npm run dev; node tests/logout-limit-browser.cjs
 * The exact time of the limit, late answers and the storage block are unit cases on a hand-moved clock
 * (tests/platform-auth.test.cjs, "logout limit"). This file shows what only a browser has: a request that is
 * really left unanswered, location.replace followed by the SDK's own SIGNED_OUT, and the document that is replaced.
 * Each stalled case waits for the real limit once (about 5 seconds).
 * Never uses real Google, production Supabase or Apple-device claims.
 */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { FakeCloud, accounts, cloud, base, openAccount } = require('./life-sync-browser.cjs');
const { playwright, ready, shellReady, makeContext } = require('./unified-home-browser.cjs');
const { LOGOUT_LIMIT_MS, SESSION_KEY, LOGOUT_KEY } = require('../assets/platform-auth.js');

// Marks of the document that logs out, kept in sessionStorage so the document that replaces it can be asked:
// when the logout was pressed, when the old document was left, and what it had stored at that moment.
async function trackLeaving(context) {
  await context.addInitScript(({ sessionKey, logoutKey }) => {
    addEventListener('pagehide', () => {
      try {
        if (!sessionStorage.getItem('__logoutPressedAt') || sessionStorage.getItem('__logoutLeftAt')) return;
        sessionStorage.setItem('__logoutLeftAt', String(Date.now()));
        sessionStorage.setItem('__logoutLeftWith', JSON.stringify({ session: localStorage.getItem(sessionKey) !== null, marker: localStorage.getItem(logoutKey), page: location.pathname.split('/').pop() }));
      } catch (_) {}
    }, true);
  }, { sessionKey: SESSION_KEY, logoutKey: LOGOUT_KEY });
}
// Auth requests of one path that are received and not answered (until the case answers them, if it does).
async function hold(context, path) {
  const held = []; let arrive; const arrived = new Promise(resolve => { arrive = resolve; });
  await context.route(url => url.href.startsWith(cloud + path), route => {
    if (route.request().method() === 'OPTIONS') return route.fallback();
    held.push(route); arrive();
  });
  return { held, arrived };
}
async function pressLogout(page) {
  await openAccount(page);
  await page.evaluate(() => sessionStorage.setItem('__logoutPressedAt', String(Date.now())));
  await page.getByRole('button', { name: '로그아웃', exact: true }).click();
}
// The document that replaced the one that logged out: the public home, with nobody signed in.
async function arrivedHome(page, previous) {
  await page.waitForFunction(value => window.__homeInstance && __homeInstance !== value, previous);
  await shellReady(page);
  await page.waitForFunction(() => !document.querySelector('#lifeWelcome').hidden);
  const state = await page.evaluate(({ sessionKey, logoutKey }) => ({
    page: location.pathname.split('/').pop(), search: location.search, user: HaedoAuth.user, account: HaedoAuth.getAccount(), storage: HaedoLife.Shell.storage,
    appHidden: document.querySelector('#lifeApp').hidden, session: localStorage.getItem(sessionKey), marker: localStorage.getItem(logoutKey),
    waited: Number(sessionStorage.getItem('__logoutLeftAt')) - Number(sessionStorage.getItem('__logoutPressedAt')),
    leftWith: JSON.parse(sessionStorage.getItem('__logoutLeftWith') || 'null')
  }), { sessionKey: SESSION_KEY, logoutKey: LOGOUT_KEY });
  assert.equal(state.page, 'index.html'); assert.equal(state.search, '');
  assert.equal(state.user, null); assert.equal(state.account, null); assert.equal(state.storage, null); assert.equal(state.appHidden, true);
  assert.equal(state.session, null, 'no stored session on the public home'); assert.equal(state.marker, '1', 'the logout block is kept');
  return state;
}
// The documents the tab asks for from here on (a section change inside the app asks for none).
const visitedPages = (page, list) => page.on('request', request => { if (request.isNavigationRequest() && request.frame() === page.mainFrame()) list.push(new URL(request.url()).pathname.split('/').pop()); });
// Between the limit and the next document there is one navigation and one page load, nothing that waits.
// The bound says "at the limit, not some time after it"; the exact millisecond is the unit cases' job.
const AT_THE_LIMIT = LOGOUT_LIMIT_MS * 2;

async function main() {
  await fs.mkdir('.local/logout-limit', { recursive: true });
  const browser = await playwright().chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const report = { checks: [], consoleErrors: [], pageErrors: [], waits: {}, browser: browser.version() };
  console.log('browser ' + report.browser + ', limit ' + LOGOUT_LIMIT_MS + 'ms');
  async function check(name, run) {
    if (process.env.LOGOUT_TEST_MATCH && !new RegExp(process.env.LOGOUT_TEST_MATCH).test(name)) return;
    const server = new FakeCloud(), device = 'logout-' + report.checks.length;
    const context = await makeContext(browser, server, device, accounts.a); await trackLeaving(context);
    const page = await context.newPage(); page.setDefaultTimeout(15000);
    const failedRequests = []; page.on('requestfailed', request => failedRequests.push({ url: request.url(), reason: request.failure()?.errorText || '' }));
    page.on('console', event => {
      if (event.type() !== 'error') return;
      // A request this case left unanswered on purpose ends with the document or with the logout's own abort.
      if (event.location().url.startsWith(cloud + '/auth/v1/') && /Failed to load resource:.*net::ERR_(ABORTED|FAILED)/.test(event.text())) return;
      report.consoleErrors.push({ check: name, message: event.text() });
    });
    page.on('pageerror', error => report.pageErrors.push({ check: name, message: error.message }));
    try { await run({ page, context, server, device, failedRequests, name }); assert.equal(server.writes().length, 0); report.checks.push({ name, pass: true }); console.log('PASS ' + name); }
    catch (error) {
      report.checks.push({ name, pass: false, error: error.stack }); console.error('FAIL ' + name + '\n' + error.stack);
      if (process.env.GITHUB_ACTIONS) console.error('::error title=Logout limit::' + String(name + '\n' + error.stack).replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A'));
      await page.screenshot({ path: '.local/logout-limit/failure-' + report.checks.length + '.png', fullPage: true }).catch(() => {});
    }
    finally { await context.unrouteAll({ behavior: 'ignoreErrors' }).catch(() => {}); await context.close(); }
  }
  try {
    await check('the home: a revoke that is never answered ends on the public home at the limit, and a reload stays there', async ({ page, context, server, failedRequests, name }) => {
      await page.goto(base + '/index.html'); await ready(page);
      const previous = await page.evaluate(() => __homeInstance), visited = []; visitedPages(page, visited);
      const revoke = await hold(context, '/auth/v1/logout');
      await pressLogout(page); await revoke.arrived;
      // While the revoke is out: the same document, closed, signed out, already blocked.
      await page.waitForFunction(() => document.querySelector('#lifeApp').hidden && HaedoAuth.user === null);
      assert.deepEqual(await page.evaluate(({ sessionKey, logoutKey }) => ({ same: __homeInstance, session: localStorage.getItem(sessionKey), marker: localStorage.getItem(logoutKey) }), { sessionKey: SESSION_KEY, logoutKey: LOGOUT_KEY }),
        { same: previous, session: null, marker: '1' });
      const state = await arrivedHome(page, previous); report.waits[name] = state.waited;
      assert.ok(state.waited >= LOGOUT_LIMIT_MS, 'the page waited for the revoke until the limit (' + state.waited + 'ms)');
      assert.ok(state.waited < AT_THE_LIMIT, 'and left at the limit (' + state.waited + 'ms)');
      assert.deepEqual(state.leftWith, { session: false, marker: '1', page: 'index.html' });
      assert.deepEqual(visited, ['index.html'], 'one move, to the public home');
      assert.equal(revoke.held.length, 1, 'one revoke was sent'); assert.equal(server.requests.filter(request => request.kind === 'logout').length, 0);
      assert.ok(failedRequests.some(request => request.url.startsWith(cloud + '/auth/v1/logout')), 'the revoke left behind was dropped');
      await page.reload(); await shellReady(page); await page.waitForFunction(() => !document.querySelector('#lifeWelcome').hidden);
      assert.deepEqual(await page.evaluate(({ sessionKey, logoutKey }) => ({ user: HaedoAuth.user, session: localStorage.getItem(sessionKey), marker: localStorage.getItem(logoutKey), appHidden: document.querySelector('#lifeApp').hidden }), { sessionKey: SESSION_KEY, logoutKey: LOGOUT_KEY }),
        { user: null, session: null, marker: '1', appHidden: true });
      assert.equal(server.requests.filter(request => request.kind === 'login').length, 0, 'nothing signed in again');
    });
    await check('a private page (life.html): the same logout ends on index.html, never on login.html', async ({ page, context, name }) => {
      await page.goto(base + '/life.html'); await ready(page);
      const previous = await page.evaluate(() => __homeInstance), visited = []; visitedPages(page, visited);
      const revoke = await hold(context, '/auth/v1/logout');
      await pressLogout(page); await revoke.arrived;
      await page.waitForFunction(() => document.querySelector('#lifeApp').hidden && HaedoAuth.user === null);
      assert.equal(new URL(page.url()).pathname, '/life.html', 'the private page stays while the revoke is out');
      const state = await arrivedHome(page, previous); report.waits[name] = state.waited;
      assert.ok(state.waited >= LOGOUT_LIMIT_MS && state.waited < AT_THE_LIMIT, 'left at the limit (' + state.waited + 'ms)');
      assert.deepEqual(state.leftWith, { session: false, marker: '1', page: 'life.html' });
      // The SDK calls left behind still send SIGNED_OUT on the page that is leaving: that must not turn the move into login.html.
      assert.deepEqual(visited, ['index.html'], 'the only move is to the public home');
      await page.waitForTimeout(500); assert.equal(new URL(page.url()).pathname, '/index.html'); assert.deepEqual(visited, ['index.html']);
    });
    await check('a token refresh that stalls before the revoke: the logout still ends on the public home at the limit, and the stored session is gone before the page leaves', async ({ page, context, server, name }) => {
      await page.goto(base + '/life.html'); await ready(page);
      const previous = await page.evaluate(() => __homeInstance), visited = []; visitedPages(page, visited);
      const refresh = await hold(context, '/auth/v1/token');
      // The stored session has run out: the SDK refreshes it before it does anything else for the logout.
      await page.evaluate(sessionKey => { const value = JSON.parse(localStorage.getItem(sessionKey)); value.expires_at = Math.floor(Date.now() / 1000) - 60; localStorage.setItem(sessionKey, JSON.stringify(value)); }, SESSION_KEY);
      await pressLogout(page); await refresh.arrived;
      await page.waitForFunction(() => document.querySelector('#lifeApp').hidden && HaedoAuth.user === null);
      const state = await arrivedHome(page, previous); report.waits[name] = state.waited;
      assert.ok(state.waited >= LOGOUT_LIMIT_MS && state.waited < AT_THE_LIMIT, 'left at the limit (' + state.waited + 'ms)');
      assert.deepEqual(state.leftWith, { session: false, marker: '1', page: 'life.html' }, 'the cleanup removed the stored session before the page left');
      assert.deepEqual(visited, ['index.html']);
      // Past the limit the server revoke is left out (here) or dropped (a stalled revoke). This device keeps no
      // token; when the session ends on the server is up to the project's own session settings, not to this page.
      assert.equal(server.requests.filter(request => request.kind === 'logout').length, 0, 'no revoke was sent: the logout did not wait for the refresh it needed');
      // The refresh is answered after the page has gone: nothing comes back.
      for (const route of refresh.held) await route.fallback().catch(() => {});
      await page.reload(); await shellReady(page); await page.waitForFunction(() => !document.querySelector('#lifeWelcome').hidden);
      assert.deepEqual(await page.evaluate(({ sessionKey, logoutKey }) => ({ user: HaedoAuth.user, session: localStorage.getItem(sessionKey), marker: localStorage.getItem(logoutKey) }), { sessionKey: SESSION_KEY, logoutKey: LOGOUT_KEY }),
        { user: null, session: null, marker: '1' });
    });
    await check('an answered revoke: the ordinary logout leaves before the limit could act, with one revoke', async ({ page, server, name }) => {
      await page.goto(base + '/life.html'); await ready(page);
      const previous = await page.evaluate(() => __homeInstance), visited = []; visitedPages(page, visited);
      await pressLogout(page);
      const state = await arrivedHome(page, previous); report.waits[name] = state.waited;
      assert.ok(state.waited < LOGOUT_LIMIT_MS, 'the limit is not what moved the page (' + state.waited + 'ms)');
      assert.deepEqual(state.leftWith, { session: false, marker: '1', page: 'life.html' });
      assert.deepEqual(visited, ['index.html']); assert.equal(server.requests.filter(request => request.kind === 'logout').length, 1);
    });
  } finally {
    report.capturedAt = new Date().toISOString(); await browser.close();
    await fs.writeFile(process.env.LOGOUT_TEST_MATCH ? '.local/logout-limit/recheck-report.json' : '.local/logout-limit/browser-report.json', JSON.stringify(report, null, 2) + '\n');
  }
  const failed = report.checks.filter(item => !item.pass).length;
  console.log(JSON.stringify({ passed: report.checks.length - failed, failed, consoleErrors: report.consoleErrors.length, pageErrors: report.pageErrors.length, waits: report.waits, browser: report.browser, realRemoteWrites: 0 }));
  for (const error of [...report.consoleErrors, ...report.pageErrors]) console.error(JSON.stringify(error));
  if (failed || report.consoleErrors.length || report.pageErrors.length) process.exitCode = 1;
}
if (require.main === module) main().catch(error => { console.error(error.stack); process.exitCode = 1; });
