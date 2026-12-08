# Decisions log

One line per important decision: date — decision — why.

- 2026-12-07 — Start with a Chromium MV3 extension, no build step, plain JS — simplest for a beginner on Windows; code reusable in Safari.
- 2026-12-07 — iPhone route: userscript run by the free Userscripts app in Safari, synced via iCloud Drive — owner has no Mac; avoids Xcode, Apple signing and 7-day re-installs.
- 2026-12-07 — All Instagram selectors centralised in `extension/src/shared/selectors.js` — easier maintenance when Instagram changes.
- 2026-12-07 — Git/GitHub identity: Leonardo Neirotti (`leonardoneirotti`); LICENSE copyright changed to match — owner's choice.
- 2026-12-07 — Reels scope = option (b): hide Reels *surfaces* only (Reels nav link, suggested reels from non-followed accounts, Reels in Explore, Reels tab on profiles). A post is never hidden just because its link is `/reel/<id>/` — videos from followed accounts must stay viewable.
- ~~2026-12-07 — URL redirect limited to the Reels tab (`/reels/` and `/reels/<id>/`); single-reel links `/reel/<id>/` and profile `/<user>/reels/` are NOT redirected (the profile tab link is hidden instead) — consequence of the scope decision above.~~ (superseded below)
- 2026-12-07 — Phase 0 research automated with Playwright (dev dependency only) using Playwright's Chromium and a gitignored profile `.browser-profile/`; owner logs in by hand — branded Chrome 137+ ignores `--load-extension`; the extension and userscript stay dependency-free.
- 2026-12-07 — Owner (after Phase 0 evidence): `/reels/<id>/` and `/reel/<id>/` open the same post at `/p/<id>/`; only `/reels/` (no id) goes home — desktop feed videos, also friends', link to `/reels/<id>/` (the endless Reels viewer), while `/p/<id>/` shows just that video.
- 2026-12-07 — Owner: `/reels/audio/<id>/` pages redirect home — they are grids of reels from strangers.
- 2026-12-07 — Owner: home opens the Following feed (`/` → `/?variant=following`); "For you" stays reachable (`/?variant=home`) — the Following feed had no suggestions or ads.
- 2026-12-07 — Suggested posts are detected structurally (a text-only button in the post header = Follow), with en/it strings in `selectors.js` as backup — an Italian suggested reel had a "Segui" button but no "Suggeriti per te" label; text alone is unreliable.
- 2026-12-07 — Redirects inside the app use `history.pushState/replaceState` + a `popstate` event (Instagram's router follows it; verified), with a full reload as fallback — keeps the feed and its scroll position on Back.
- 2026-12-07 — Page-scoped CSS via `<html data-igclean-page="…">` set by `filter.js` (e.g. Explore reel tiles), and `@noframes` in the userscript — instant hiding without touching other pages; script runs once per page.
- 2026-12-08 — Owner: no iCloud. Public GitHub repo `leonardoneirotti/instagram-clean`; `dist/` is committed and the iPhone installs the userscript from its raw URL; `@updateURL` → `dist/instagram-clean.meta.js` (header only, as the Userscripts docs require), `@downloadURL` → `.user.js` — least manual work, updates without cables or sync.
- 2026-12-08 — A pre-commit hook (`.githooks/`, enabled by `npm install`) and a CI job refuse commits/pushes where `dist/` doesn't match the sources — dist must never lag behind.
- 2026-12-08 — Before the first push the local history was rewritten so the old LICENSE name appears nowhere (owner's choice); commits use the GitHub no-reply email.
- 2026-12-08 — Owner: remove the "For you" feed entirely: hide its tab/menu entry and send `/?variant=home` (or any `/` without `variant=following`) to the Following feed.
- 2026-12-08 — Owner: no iCloud. Public GitHub repo `leonardoneirotti/instagram-clean`; `dist/` is committed and the iPhone installs the userscript from its raw URL. `@updateURL` → `dist/instagram-clean.meta.js` (header only, as the Userscripts docs require), `@downloadURL` → `.user.js` — least manual work; updates need no cable or sync.
- 2026-12-08 — A pre-commit hook (`.githooks/`, enabled by `npm install`) and a CI job refuse commits/pushes where `dist/` doesn't match the sources — dist must never lag behind.
- 2026-12-08 — Before the first push the local history was rewritten so an old LICENSE name appears nowhere (owner's choice); commits use the GitHub no-reply email.
