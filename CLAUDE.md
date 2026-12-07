# CLAUDE.md — Instagram Clean

Claude Code reads this file automatically at the start of every session.

## Source of truth
`docs/PROJECT_VISION.md` is the project's source of truth. Read it before doing anything.
Work through the phases **sequentially**. Do not start a later phase while critical
requirements of the current one are still unvalidated.

## Current status
- Phase: **0 — Technical Research & Feasibility** (Phase 1 skeleton already scaffolded)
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
- Nothing has been tested on instagram.com yet.

### Session 2 (2026-12-07)
- Project location fixed: **`C:\Users\utente\Downloads\instagram-clean\instagram-clean`** is the
  only copy. A temporary Desktop copy was verified identical and deleted (owner confirmed).

### Next
1. Step 4: load `extension/` in Chrome via Load unpacked and check the card, the sidebar,
   `[Instagram Clean] loaded` in the console, and the `/reels/` redirect.
2. Step 5: DevTools research with the extension OFF, desktop and mobile layout (device mode,
   iPhone, reload with F5). Run the probe on home, Explore and a profile; send the Reels link
   outerHTML; report `/p/` vs `/reel/` for feed videos; the Instagram UI language. **Key
   question:** how a suggested reel differs from a followed account's video.
3. Step 6: install iCloud for Windows; run the iPhone Safari checklist (feed, Stories, DMs,
   posting, …); install Userscripts and point it at `iCloud Drive/Userscripts`; Home Screen test.
4. Then: fill `docs/FEASIBILITY.md` and `tests/TEST_LOG.md` with the findings, write §8
   (validated architecture). **Do NOT start Phase 2 until the owner confirms Phase 0 is complete.**

## Environment
- Owner works on **Windows** with Claude Code. Main phone: **iPhone**.
- **No Mac.** Never propose Xcode, a native iOS app or a custom Safari Web Extension.
  iPhone route = `dist/instagram-clean.user.js` run by the free **Userscripts** app in Safari,
  delivered via iCloud Drive (iCloud for Windows).
- Explain every command before asking the owner to run it. Keep things beginner-friendly.

## Hard rules
- Hide **Reels only**. Never hide ordinary video posts indiscriminately.
- Scope = Reels **surfaces** only: Reels nav link, suggested reels from non-followed
  accounts, Reels in Explore, profile Reels tab. Never hide or redirect a post just because
  its link is `/reel/<id>/`. Videos from followed accounts stay. Redirect only the Reels tab
  URL (`/reels/`).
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
