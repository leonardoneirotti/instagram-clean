# Decisions log

One line per important decision: date — decision — why.

- 2026-12-07 — Start with a Chromium MV3 extension, no build step, plain JS — simplest for a beginner on Windows; code reusable in Safari.
- 2026-12-07 — iPhone route: userscript run by the free Userscripts app in Safari, synced via iCloud Drive — owner has no Mac; avoids Xcode, Apple signing and 7-day re-installs.
- 2026-12-07 — All Instagram selectors centralised in `extension/src/shared/selectors.js` — easier maintenance when Instagram changes.
