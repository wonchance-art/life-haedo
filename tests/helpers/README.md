# Anonymous browser transport fixtures

`life-sync-browser.cjs` exports the existing workspace/blog FakeCloud wrapped by
`library-cloud.cjs`. Existing browser suites receive an explicit older backend:
`life_library_capabilities` returns HTTP 200 with all three versions set to zero.
That preserves the original opt-in source/composition contracts, assertions and
zero-write boundaries. It does not disable account storage in product code.

`account-library-browser.cjs` instead creates
`new CompositionCloud().enableAccountLibrary()`. All three capabilities are one.
Each context starts signed out, uses the real bundled SDK and normal fixture
Google login, and automatically opens the account library. The suite never calls
manual sync enable, download or syncNow. Source and saved Workbench still use the
original CAS/receipt HTTP simulator. New RPC and immutable chunk handling are
additive, owner scoped fixtures, not evidence of deployed SQL/RLS enforcement.

`requests` retains the old source/composition ledger. `libraryRequests` records
every new capability/default/catalog/metadata/original RPC separately, including
capability probes. `libraryAssetCalls` records original chunk HTTP calls. The new
suite inspects all of them and blocks external origins and noncontract writes.
No real account, vault, provider, production endpoint or live database is used.

Legacy browser request audits use `isLegacyLibraryCapabilityRead` to record the
empty authenticated capability POST separately in `libraryCapabilityReads`.
It accepts only the exact configured origin/path with no query, POST, an empty
JSON object, a known synthetic authenticated owner, and all three versions zero.
Capability one, unknown/anonymous owners, arguments and every other RPC retain
the original write audit. Existing zero-write assertions and private-body checks
remain in place; capability probes are observed reads rather than hidden traffic.

The only static replacement is the existing anonymous platform configuration.
Capability one is never enabled globally. Core raw bytes, IDs and references use
the actual models; saved profile fixture edits use the actual storage API and are
explicitly identified. Failures operate at HTTP boundaries, preserving actual SDK,
durable IndexedDB outboxes and production replication engines.

The folder-availability regression also mounts the real component with synthetic
in-memory Core models and a read-only snapshot adapter. It checks legitimate
missing references, a stale bundle and count-cache invalidation, writes no actual
storage and disposes its temporary host before completion. The main A/B flow
separately checks the actual stored assignments and normal latest-content action.

Run protocol tests without a server: `node --test tests/library-cloud.test.cjs`.
Run the new browser suite only against a loopback development server with
`BASE_URL=... ACCOUNT_LIBRARY_OUTPUT=<fresh-directory> node tests/account-library-browser.cjs`.
Its 15-second timeouts match the existing material browser journeys. CSS viewport
captures are browser evidence, not real mobile-device or OS file-save tests.

## Shared context and readiness helpers

`unified-home-browser.cjs` exports the context and readiness helpers that most browser suites use.

- `makeContext(browser, server, device, seed, options)` gives the page as the app serves it, its smooth scrolling
  included (`html{scroll-behavior:smooth}`).
- `{ instantScroll: true }` in `options` makes the top document scroll at once (`instant-scroll.cjs`), so Playwright's
  own scroll-into-view or a focus scroll is not an animation and a click, tap or check lands where it was aimed.
  Transitions, animations and HaedoMotion stay on. The option is taken out before the rest is passed to Playwright.
  - It is one suite's choice, never the default. A context that scrolls at once makes the app's own scrolls instant
    too, so its checks cannot notice an app scroll that lost its `behavior: 'instant'`. Instant scrolling as the
    default was tried and withdrawn on 2026-12-02 (`docs/design-review/ci-failures/2026-11-24-load-timeouts.md`).
  - Three suites use it, each for all of its contexts as it did before: `notes-menu`, `publish-recovery`,
    `integrated-release`.
  - Before another suite asks for it: reproduce the missed click in that suite, then take `behavior: 'instant'` out of
    the app lines its assertions pass through (one line at a time) and see that the suite still fails with the option
    on. If it stops failing, the suite needs the page's real scrolling; fix the click in the suite instead.
- `ready(page)` and `shellReady(page)` wait as before. When one fails, the same error carries a paragraph
  `Startup state when ready() failed after …ms:` (`startup-state.cjs`): the address without query values, the app's own
  startup notice `#lifeStartup` and its earlier changes, which part of the condition was missing, `readyState` and the
  scripts parsed and fetched so far. The read is limited to 2s and is made only after a failure.
  - The changes are watched from `DOMContentLoaded`: the first entry's time is when the watch began, and an earlier
    wording is not recorded. Times count from the navigation (compare them with `read at`, not with `failed after`).
  - Only a changed notice is an entry. The app's timed retries leave the notice as it is, so one `alert` can stand for
    several tries: count the requests the fake auth server got.
  - The address shows host and path, the names of query fields, short values of the app's screen fields
    (`section`, `view`, `compose`, `unit`, `date`, `tab`, `mode`) and `#…` for any fragment. The notice's text is the
    app's own and can include an error's message.
- The instant-scroll sheet is not applied to a popup that keeps its opener (`window.open`); a tab without an opener
  gets it.
- Entry helpers that navigate (`records-reader.cjs` `suite.open`·`list`, `writing-input.cjs` `home`) give a failed
  `page.goto` the same paragraph. Suites that call `page.goto` themselves are unchanged.
