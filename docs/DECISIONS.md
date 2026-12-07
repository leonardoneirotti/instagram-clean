# Decisions log

One line per important decision: date — decision — why.

- 2026-12-07 — Start with a Chromium MV3 extension, no build step, plain JS — simplest for a beginner on Windows; code reusable in Safari.
- 2026-12-07 — iPhone route: userscript run by the free Userscripts app in Safari, synced via iCloud Drive — owner has no Mac; avoids Xcode, Apple signing and 7-day re-installs.
- 2026-12-07 — All Instagram selectors centralised in `extension/src/shared/selectors.js` — easier maintenance when Instagram changes.
- 2026-12-07 — Git/GitHub identity: Leonardo Neirotti (`leonardoneirotti`); LICENSE copyright changed to match — owner's choice.
- 2026-12-07 — Reels scope = option (b): hide Reels *surfaces* only (Reels nav link, suggested reels from non-followed accounts, Reels in Explore, Reels tab on profiles). A post is never hidden just because its link is `/reel/<id>/` — videos from followed accounts must stay viewable.
- 2026-12-07 — URL redirect limited to the Reels tab (`/reels/` and `/reels/<id>/`); single-reel links `/reel/<id>/` and profile `/<user>/reels/` are NOT redirected (the profile tab link is hidden instead) — consequence of the scope decision above.
- 2026-12-07 — Phase 0 research automated with Playwright (dev dependency only) using Playwright's Chromium and a gitignored profile `.browser-profile/`; owner logs in by hand — branded Chrome 137+ ignores `--load-extension`; the extension and userscript stay dependency-free.
