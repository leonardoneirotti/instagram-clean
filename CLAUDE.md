# CLAUDE.md — Instagram Clean

Claude Code reads this file automatically at the start of every session.

## Source of truth
`docs/PROJECT_VISION.md` is the project's source of truth. Read it before doing anything.
Work through the phases **sequentially**. Do not start a later phase while critical
requirements of the current one are still unvalidated.

## Current status
- Phase: **7 — Maintenance (v0.6.1: v0.6.0 script rolled back to v0.5.0 code; owner saw Reels back on v0.6.0)**. Phases 0–6 complete. Real iPhone: 5-point check ✅ (iOS 18.7.8),
  update v0.3.0 → v0.3.1 arrived ✅. Owner saw Reels in Instagram's own Home Screen icon (web app) → launcher (v0.5.0):
  launcher on the real iPhone ✅ (Safari, Following, no Reels).
- Update this section at the end of every session.

### Done (session 1, 2026-12-07)
- Environment checked: git 2.56, Node v24.20, gh 2.103 (logged in as `leonardoneirotti`),
  Chrome and Edge installed. **iCloud for Windows NOT installed yet** (Microsoft Store → "iCloud").
- Git repo initialised on `main`, local only. **No GitHub repo yet. Ask the owner before creating it.**
  Identity: Leonardo Neirotti / `leonardoneirotti` (owner's choice; LICENSE updated to match).
- Skeleton reviewed: no bugs. `node scripts/build-userscript.js` builds and passes a syntax check.
- Reels scope decided: **option (b), surfaces only** (see `docs/DECISIONS.md`). Selectors
  now: Reels nav link, profile Reels tab; `suggestedReels` and `exploreReels` lists are empty
  until researched. Redirect only `^/reels/`; `/reel/<id>/` is never redirected.
  `filter.js` applies every list in `SELECTORS` automatically.
- Phase 0 material ready: `docs/FEASIBILITY.md` (all items **to verify**), read-only
  DevTools helper `tools/phase0-probe.js`, new rows 13–14 in `tests/TEST_LOG.md`.

### Session 2 (2026-12-07)
- Project location fixed: **`$HOME\Downloads\instagram-clean\instagram-clean`** is the
  only copy. A temporary Desktop copy was verified identical and deleted (owner confirmed).
- Research automation: Playwright (dev dependency, `package.json`) + `tools/research/browser.js`.
  Launch `node tools/research/browser.js [--ext] [--userscript] [--mobile]`, then send snippets
  to `http://127.0.0.1:4777/run` (`/status`, `/quit`). Profile `.browser-profile/` holds the
  owner's Instagram session: gitignored, never commit, never read cookies' values. Output
  goes to `.research/` (gitignored). Branded Chrome 137+ ignores `--load-extension`, so it uses
  Playwright's Chromium. Research rules: read-only, modest page loads, usernames → `xxx` in docs.
- **Steps 4 and 5 done by Claude** (desktop + iPhone emulation): extension loads with no errors;
  nav Reels link and profile Reels tab hidden; `/reels/` redirects. Findings in
  `docs/FEASIBILITY.md` §1–2, results in `tests/TEST_LOG.md`, draft proposal in §8.
- **Key findings:** a suggested reel differs from a followed account's video only by
  "Suggested for you" + a "Follow" button in the post header. Desktop feed videos (friends'
  too) link to `/reels/<id>/`, and Instagram turns `/reel/<id>/` into `/reels/<id>/` on desktop,
  so the v0.1.0 `^/reels/` → home redirect conflicted with the hard rules.
- **Phase 2 (v0.2.0)**, owner decisions in `docs/DECISIONS.md`:
  - URL rules (`REDIRECTS`/`HOME` in selectors.js): `/reels/` and `/reels/audio/<id>/` → home;
    `/reels/<id>/` and `/reel/<id>/` → `/p/<id>/`; `/` → `/?variant=following`.
    Full loads redirect at document_start; in-app clicks/URL changes use pushState/replaceState
    + `popstate` (no reload), reload as fallback. Unit tests: `npm test`.
  - Hiding: nav Reels slot (no gap in the mobile bottom bar), profile Reels tab, Explore reel
    tiles (page-scoped via `<html data-igclean-page>`), suggested reels in the home feed
    (reel + structural Follow button; en/it strings as backup). `@noframes` in the userscript.
  - Tested with the extension ON (desktop + iPhone emulation): followed video opens and plays at
    `/p/<id>/`; see `tests/TEST_LOG.md`.

### Session 3 (2026-12-08)
- Published: public repo `leonardoneirotti/instagram-clean`, `dist/` committed, iPhone installs
  from the raw URL (no iCloud). Pre-commit hook + CI check that `dist/` matches the sources.
- **For you removed** (owner): `/` with any `variant` except `following`/`favorites` →
  `/?variant=following`; desktop tab bar and mobile header back arrow hidden (`FOR_YOU_UI`).
- **Explore gaps closed**: `filter.js` marks grid/rows/cells, CSS re-flows them into 3 columns.
- Phase 3 on the PC (v0.3.0): Stories (one viewed, no reply), DM inbox list (no thread opened),
  Italian UI via `--locale=it-IT` (account settings untouched) — all ✅, see `tests/TEST_LOG.md`.

- iPhone (owner): installed from the raw link (needs Userscripts on **All Websites**), 5-point
  check all ✅ on v0.3.0. v0.3.1: `DEBUG = false` (no console logs), first update to test delivery.

- Phase 6: README rewritten for the owner: what it hides/keeps, Windows install (ZIP or git),
  desktop + iPhone update steps, known limitations, troubleshooting, release steps.

### Session 4 (2026-12-08) — app polish, v0.4.0
- Owner request: iPhone Safari closer to the native app. Measured first (iPhone 14 emulation):
  posts already edge to edge, header 44 px, tab bar 50 px + safe area, dark mode follows the phone.
  Polish = hide "Use the app" bar (text + shape), remove `apple-itunes-app` meta, sync `theme-color`
  to the page background, no tap flash / long-press on the tab bar. Touch screens only.
  `POLISH` in selectors.js (switch `enabled`), `src/shared/polish.js`, `styles/app-polish.css`.
- Research browser: `--device="iPhone 14"`, `--dark`; Chromium CDP
  `Emulation.setSafeAreaInsetsOverride` simulates the iPhone safe area.
- Home Screen web apps: Instagram's manifest is `display: standalone`; Apple (2022): extensions
  don't run in standalone web apps; iOS 26 adds an "Open as Web App" switch. See FEASIBILITY §5.

### Session 5 (2026-12-08) — Home Screen launcher, v0.5.0
- Settled: extensions/Userscripts never run in a Home Screen web app (owner saw Reels there; Apple forum 715634,
  WebKit 238151, Userscripts #251/#347). Not fixable in the script.
- `launcher/` (GitHub Pages via `.github/workflows/pages.yml`, https://leonardoneirotti.github.io/instagram-clean/):
  setup page + `go/` (no manifest/web-app tags → icon opens Safari → `location.replace` to instagram.com).
  Icons from `launcher/icon.svg` via `node tools/launcher-icons.js`. Pages enabled with build_type=workflow.
- Measured, nothing to add: Stories gestures (Instagram's own, fast swipes), full-height inbox. A swipe-down
  helper was written then removed (slow emulated swipes gave a false "missing"; use fast CDP touch swipes).
- Fix: URL rules followed to the final target in one step (`finalTarget` in content.js), guard re-check,
  re-check on `pageshow`/`visibilitychange`.

### Session 6 (2026-12-08) — look and feel, v0.6.0
- **Research browser pace (owner rule):** Instagram logged it out once after a few quick page loads.
  Use in-app taps (tab bar links) instead of page.goto, pause 10–30 s between screens, no fast
  scrolling. If it logs out again: STOP and tell the owner, never retry.
- Audit of all main screens: already app-like (fonts, sizes, header, tab bar, chat). Added to polish:
  pressed-icon dimming (+ passive touchstart so iOS applies :active), no link preview on grid tiles,
  text-size-adjust, status-bar guard (POLISH.topBarMaxHeight / insetFullscreenPath / insetSkipPath).
- Launcher `go/?to=inbox|activity`. Notifications research: FEASIBILITY §4c, README "iPhone: notifications".
- Chat: owner allowed ONE chat read-only; screenshots blurred (inject a style before shooting).

### Session 7 (2026-12-08) — rollback, v0.6.1
- Test harness like Userscripts: CDP `Page.enable` + `Page.addScriptToEvaluateOnNewDocument` with `worldName`
  (content world); WebKit via `npx playwright install webkit` (logged out). v0.6.0 showed no error; rolled back anyway.
- Userscripts app shows only a setup screen; scripts are in Safari AA → Userscripts and Files → On My iPhone → Userscripts.
- Owner is evaluating a native WKWebView app (AltStore, no Mac): research only, build nothing until the owner says go.

### Next (Phase 7 — maintenance)
0. Owner: v0.6.0 arrived; Single Tab and Hide Toolbar look right; whether launcher taps open new tabs; any banner text; optional notification automation result.
1. When the owner reports a broken surface: reproduce with the research browser, fix
   `selectors.js` + CSS twin, bump the version, rebuild, update TEST_LOG, push.
2. Not tested yet: Favorites feed, Edge, likes/comments (read-only rule).

## Environment
- Owner works on **Windows** with Claude Code. Main phone: **iPhone**.
- **No Mac.** Never propose Xcode, a native iOS app or a custom Safari Web Extension.
  iPhone route = `dist/instagram-clean.user.js` run by the free **Userscripts** app in Safari,
  installed from its raw GitHub URL and updated via `@updateURL` → `dist/instagram-clean.meta.js`.
  **No iCloud** (owner decision 2026-12-08).
- GitHub: public repo `leonardoneirotti/instagram-clean`, branch `main`. Commits use the
  owner's GitHub no-reply email. Never push `.browser-profile/`, `.research/` or anything with
  other people's usernames or post ids.
- Explain every command before asking the owner to run it. Keep things beginner-friendly.

## Hard rules
- Hide **Reels only**. Never hide ordinary video posts indiscriminately.
- Scope = Reels **surfaces** only: Reels nav link, suggested reels from non-followed
  accounts, Reels in Explore, profile Reels tab. Never hide a post just because its link is
  `/reel/<id>/`. Videos from followed accounts stay viewable. URL rules (owner, 2026-12-07):
  only `/reels/` and `/reels/audio/<id>/` go home; `/reels/<id>/` and `/reel/<id>/` open the
  same post at `/p/<id>/`; `/<user>/reel/<id>/` and `/p/<id>/` are never redirected.
  Home is always the Following feed: "For you" is removed (owner, 2026-12-08).
- No backend, no database, no analytics, no network requests from the extension.
- Never store or read Instagram credentials. Never bypass authentication or security.
- All Instagram selectors live in `extension/src/shared/selectors.js` (and its CSS twins
  `extension/styles/hide-reels.css` and `extension/styles/app-polish.css`). Nowhere else.
  App polish is phone-only (touch media query) and must never change the desktop. They must cover both desktop web
  and mobile web layouts.
- One codebase: the userscript is generated from the extension files by
  `npm run build`. Never edit `dist/` by hand. `dist/` is committed (the iPhone installs from
  it): rebuild and `git add dist/` with every source change. The pre-commit hook
  (`.githooks/`, enabled by `npm install`) and CI enforce it. Bump `version` in
  `extension/manifest.json` for every release, or the iPhone won't see the update.
- Don't claim something works until it has been tested — record results in `tests/TEST_LOG.md`.
- Commit at each logical milestone with a clear message.

## Layout
```
docs/        vision, feasibility report, decisions log
extension/   Chromium MV3 extension (desktop) — shared/ code is reused on iPhone
userscript/  userscript metadata header (iPhone version)
scripts/     build-userscript.js → dist/ (.user.js + .meta.js), check-dist.js
dist/        built userscript, COMMITTED (iPhone installs from GitHub raw)
.githooks/   pre-commit: refuses commits with a stale dist/
tools/       phase0-probe.js (DevTools) + research/browser.js (Playwright, dev only)
tests/       manual test checklist and log
```
