# CLAUDE.md — Instagram Clean

Claude Code reads this file automatically at the start of every session.

## Source of truth
`docs/PROJECT_VISION.md` is the project's source of truth. Read it before doing anything.
Work through the phases **sequentially**. Do not start a later phase while critical
requirements of the current one are still unvalidated.

## Current status
- Phase: **0 — Technical Research & Feasibility** (Phase 1 skeleton already scaffolded)
- 2026-12-07: git repo initialised (local only, no GitHub repo yet; ask the owner first).
  Skeleton reviewed (no bugs found), userscript build works. Environment: git, node, gh,
  Chrome, Edge present; **iCloud for Windows missing**.
- Waiting on the owner: (1) load the extension in Chrome and report, (2) DevTools findings
  for desktop + mobile layout (`tools/phase0-probe.js`), (3) iPhone Safari checklist,
  (4) decision on what counts as a "Reel" (see `docs/FEASIBILITY.md` §2).
- Do NOT start Phase 2 until the owner confirms Phase 0 is complete.
- Update this section at the end of every session.

## Environment
- Owner works on **Windows** with Claude Code. Main phone: **iPhone**.
- **No Mac.** Never propose Xcode, a native iOS app or a custom Safari Web Extension.
  iPhone route = `dist/instagram-clean.user.js` run by the free **Userscripts** app in Safari,
  delivered via iCloud Drive (iCloud for Windows).
- Explain every command before asking the owner to run it. Keep things beginner-friendly.

## Hard rules
- Hide **Reels only**. Never hide ordinary video posts indiscriminately.
- No backend, no database, no analytics, no network requests from the extension.
- Never store or read Instagram credentials. Never bypass authentication or security.
- All Instagram selectors live in `extension/src/shared/selectors.js` (and its CSS twin
  `extension/styles/hide-reels.css`). Nowhere else. They must cover both desktop web
  and mobile web layouts.
- One codebase: the userscript is generated from the extension files by
  `node scripts/build-userscript.js`. Never edit `dist/` by hand.
- Don't claim something works until it has been tested — record results in `tests/TEST_LOG.md`.
- Commit at each logical milestone with a clear message.

## Layout
```
docs/        vision, feasibility report, decisions log
extension/   Chromium MV3 extension (desktop) — shared/ code is reused on iPhone
userscript/  userscript metadata header (iPhone version)
scripts/     build-userscript.js → dist/instagram-clean.user.js
tests/       manual test checklist and log
```
