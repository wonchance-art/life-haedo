'use strict';
// Instant scrolling only, for a browser context a suite drives with Playwright.
// assets/life/ui.css sets html{scroll-behavior:smooth}, which turns Playwright's own
// scroll-into-view (DOM.scrollIntoViewIfNeeded, before every click) into an animation.
// Playwright checks the hit target once, on the press; under load the press lands on the
// target and the release after the page moved on, so the click goes to a common ancestor and
// does nothing (a checkbox: "Clicking the checkbox did not change its state"). Same cause as
// tests/integrated-release-browser.cjs step 1 (d3279bd). Transitions, animations and
// HaedoMotion stay on; the app's own scroll calls already pass behavior: 'instant'.
//
// A suite asks for it with makeContext(…, { instantScroll: true }); it is never the default. A context that scrolls
// at once makes the app's own scrolls instant too, so its checks cannot notice an app scroll that lost its
// behavior: 'instant' (docs/design-review/ci-failures/2026-11-24-load-timeouts.md, 후속 2026-12-02).
//
// How (since 2026-12-02): a constructed style sheet in document.adoptedStyleSheets. Until then it was the style
// attribute of <html>. What the attribute did was found by applying it to every suite for a day:
//  - Not a <style> element: public pages' CSP (style-src 'self') blocks inline styles. A constructed
//    sheet is not subject to it (checked on blog, share, cover and series: computed `auto`, no console error).
//  - Not the style attribute: the document's HTML stays what the page made. book-edition-browser opens a
//    generated print document as a top page and compares it with its source character for character.
//  - It is in place from the first moment of the document, so nothing waits for DOMContentLoaded.
//  - The top document only: the page that Playwright scrolls is the top one. A frame is left exactly as the
//    app made it (the book print preview is a sandboxed document; a listener added there is a blocked script
//    that the suites count as a console error).
//  - Not applied to a popup that keeps its opener (window.open of an empty page, a blob or a same-origin address):
//    Chromium reuses the first about:blank Window, where an init script runs once. The style attribute had the
//    same gap. A new tab opened without an opener gets it.
async function instantScroll(context) {
  await context.addInitScript(() => {
    if (window.top !== window) return;
    try {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync('html{scroll-behavior:auto!important}');
      document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    } catch (_) { /* a browser without constructed sheets keeps the page's own scrolling */ }
  });
}

module.exports = { instantScroll };
