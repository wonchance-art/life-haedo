/* Where the app's startup stood when a shared readiness wait failed.
 *
 * Added 2026-12-02 (docs/design-review/ci-failures/2026-11-24-load-timeouts.md, 후속): unified-home-browser's ready()
 * timed out once after 15s with the page loaded, and could not be reproduced. The error said only
 * "page.waitForFunction: Timeout 15000ms exceeded." This does not fix anything and changes no wait: the same step runs
 * with the same time limit. Only when it throws, the error gets one more paragraph that says which half of the condition
 * was missing and what the app's own startup notice (#lifeStartup) said, now and before.
 *
 * - withStartupState(page, label, run): runs `run`. If it throws, the same error object is thrown again (same class,
 *   name and first line, so `error.name === 'TimeoutError'` and message matches keep working) with the state appended
 *   to its message and stack. A step that passes costs nothing more: no read is made.
 * - The read is one page.evaluate raced with a 2s timer, so a page whose main thread is stuck or that is gone ends
 *   the read ("no answer") instead of holding the failure. The read itself never throws.
 * - startupTrail(context): an init script that keeps the changes of #lifeStartup (time, role, text, 다시 확인 shown)
 *   so the error can tell "still checking the login" from "the check failed and was tried again". It is kept on the
 *   document under a symbol, not as a page global (structure-baseline-browser lists the page's globals).
 * - The address is given without what a query or fragment may carry (OAuth code, tokens): names of query fields stay,
 *   their values only for the app's own screen fields. */
'use strict';
const READ_LIMIT = 2000, TRAIL_KEY = 'haedo.test.startupTrail';
const SCREEN_FIELDS = new Set(['section', 'view', 'compose', 'unit', 'date', 'tab', 'mode']);
const SAFE_VALUE = /^[\w.-]{1,40}$/;

function safeAddress(value) {
  let url;
  try { url = new URL(value); } catch (_) { return String(value || '').split(/[?#]/)[0] || '(none)'; }
  if (!/^https?:$/.test(url.protocol)) return url.protocol + (url.protocol === 'about:' ? url.pathname : '…');
  const fields = [...url.searchParams].map(([name, field]) => SAFE_VALUE.test(name) ? name + '=' + (SCREEN_FIELDS.has(name) && SAFE_VALUE.test(field) ? field : '…') : '…');
  return url.origin + url.pathname + (fields.length ? '?' + fields.join('&') : '') + (url.hash.length > 1 ? (/^#[\w-]{1,40}$/.test(url.hash) ? url.hash : '#…') : '');
}

async function startupTrail(context) {
  await context.addInitScript(key => {
    try {
      // The top document only: #lifeStartup is the app page's own notice, and a listener in a sandboxed frame (the book
      // print preview) is a blocked script that suites count as a console error.
      if (window.top !== window) return;
      const trail = [], symbol = Symbol.for(key);
      Object.defineProperty(document, symbol, { value: trail, configurable: true });
      const watch = () => {
        const box = document.getElementById('lifeStartup');
        if (!box) return;
        let last = null;
        const note = () => {
          const entry = [Math.round(performance.now()), box.hidden ? 'hidden' : box.getAttribute('role') || 'shown', box.hidden ? '' : box.textContent.trim().slice(0, 120), !box.hidden && !!box.querySelector('button')];
          const same = JSON.stringify(entry.slice(1));
          if (same === last) return;
          last = same;
          // The first entries and the latest ones: a notice that is rewritten for minutes must not grow without limit.
          if (trail.length >= 24) trail.splice(12, 1);
          trail.push(entry);
        };
        note();
        new MutationObserver(note).observe(box, { attributes: true, attributeFilter: ['hidden', 'role'], childList: true, characterData: true, subtree: true });
      };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch, { once: true }); else watch();
    } catch (_) { /* diagnostic only */ }
  }, TRAIL_KEY);
}

// Runs in the page. Reads only; every part is optional because the page may be any document at any point of its load.
function readStartup(key) {
  const box = document.getElementById('lifeStartup'), app = document.getElementById('lifeApp');
  const scripts = [...document.scripts].filter(script => script.src);
  let fetched = null, resources = null;
  try {
    const entries = performance.getEntriesByType('resource'), names = new Set(entries.map(entry => entry.name));
    resources = entries.length; fetched = scripts.filter(script => names.has(script.src)).length;
  } catch (_) { /* no resource timing */ }
  const shell = globalThis.HaedoLife?.Shell;
  return {
    readyState: document.readyState,
    startup: box ? { hidden: box.hidden, role: box.getAttribute('role'), text: box.textContent.trim().slice(0, 200), retry: !!box.querySelector('button'), retryDisabled: !!box.querySelector('button:disabled') } : null,
    app: app ? { hidden: app.hidden, busy: document.querySelector('.life-app')?.getAttribute('aria-busy') ?? null, mode: document.getElementById('lifeMain')?.dataset.mode ?? null } : null,
    life: !!globalThis.HaedoLife, shell: !!shell, storage: !!shell?.storage, sync: !!shell?.sync, signedIn: !!globalThis.HaedoAuth?.user,
    scripts: { parsed: document.scripts.length, withSource: scripts.length, fetched }, resources,
    now: Math.round(performance.now()), trail: (document[Symbol.for(key)] || []).slice()
  };
}

const quoted = text => JSON.stringify(text);
function sentence(state) {
  const parts = [];
  const box = state.startup;
  parts.push(!box ? 'no #lifeStartup in this document' : box.hidden ? '#lifeStartup hidden (last text ' + quoted(box.text) + ')'
    : '#lifeStartup shown, role=' + box.role + ', text ' + quoted(box.text) + (box.retry ? ', 다시 확인 button' + (box.retryDisabled ? ' (disabled)' : '') : ', no button'));
  parts.push(!state.app ? 'no #lifeApp' : '#lifeApp ' + (state.app.hidden ? 'hidden' : 'shown') + (state.app.mode ? ', #lifeMain mode ' + state.app.mode : '') + (state.app.busy ? ', aria-busy=' + state.app.busy : ''));
  parts.push('HaedoLife ' + (state.life ? 'yes' : 'no') + ', Shell ' + (state.shell ? 'yes' : 'no') + ', Shell.storage ' + (state.storage ? 'yes' : 'no') + ', Shell.sync ' + (state.sync ? 'yes' : 'no') + ', account known to HaedoAuth ' + (state.signedIn ? 'yes' : 'no'));
  const { parsed, withSource, fetched } = state.scripts;
  parts.push('readyState ' + state.readyState + ', scripts parsed so far ' + parsed + ' (' + withSource + ' with a file' + (fetched === null ? '' : ': ' + fetched + ' fetched, ' + (withSource - fetched) + ' pending') + ')' + (state.resources === null ? '' : ', resources fetched ' + state.resources));
  let text = parts.join('; ') + '.';
  if (state.trail.length) text += '\n  #lifeStartup changes (ms since navigation, read at ' + state.now + '): ' + state.trail.map(([at, role, words, retry]) => at + ' ' + role + (words ? ' ' + quoted(words) : '') + (retry ? ' +button' : '')).join(' → ');
  return text;
}

// One bounded read of the page. Resolves to text in every case.
async function describeStartup(page, { limit = READ_LIMIT } = {}) {
  let address = '(unknown)';
  try { address = safeAddress(page.url()); } catch (_) { /* a closed page */ }
  let timer;
  const read = Promise.resolve().then(() => page.evaluate(readStartup, TRAIL_KEY)).then(sentence, error => 'the page could not be read: ' + String(error?.message).split('\n')[0].slice(0, 200));
  const text = await Promise.race([read, new Promise(resolve => { timer = setTimeout(() => resolve('no answer from the page in ' + limit + 'ms (main thread busy or blocked)'), limit); })]).finally(() => clearTimeout(timer));
  return 'Address ' + address + '. ' + text;
}

async function withStartupState(page, label, run) {
  const started = Date.now();
  try { return await run(); }
  catch (error) {
    if (error instanceof Error && !error.startupState) {
      const waited = Date.now() - started;
      let state;
      try { state = await describeStartup(page); } catch (failure) { state = 'the startup state could not be read: ' + String(failure?.message).split('\n')[0]; }
      const note = '\n  Startup state when ' + label + ' failed after ' + waited + 'ms: ' + state;
      try {
        const first = error.message;
        Object.defineProperty(error, 'startupState', { value: state, configurable: true });
        error.message = first + note;
        // V8 fixed the stack text when the error was made: put the note under the message there too (reports print stack).
        if (typeof error.stack === 'string') { const at = error.stack.indexOf(first); error.stack = at < 0 ? error.stack + note : error.stack.slice(0, at + first.length) + note + error.stack.slice(at + first.length); }
      } catch (_) { /* a frozen error keeps its own text */ }
    }
    throw error;
  }
}

module.exports = { withStartupState, describeStartup, startupTrail, safeAddress };
