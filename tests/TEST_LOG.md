# Manual test checklist

Mark each item: ✅ works · ❌ broken · ⚠️ partial · — not tested

Columns:
- **Chrome**: extension in Chromium (Playwright 1.65.2 Chromium; same engine as Chrome), desktop 1366×860.
- **iPhone emul.**: `dist/instagram-clean.user.js` injected at document start in Playwright
  "iPhone 15 Pro" emulation (iOS Safari user agent). This is not a real iPhone.

Results below are from 2026-12-07 (v0.1.0, before Phase 2). Phase 0 was read-only, so nothing
was liked, commented, posted or sent.

| # | Surface | Expected | Chrome | Edge | iPhone emul. | iPhone Safari | Notes |
|---|---|---|---|---|---|---|---|
| 1 | Home feed | Photos/carousels visible, no Reels | ⚠️ | — | — | — | Photos/videos visible; suggested reels still shown (not implemented, Phase 2) |
| 2 | Following feed | Same as above | — | — | — | — | Without extension: 8 posts, 0 suggested, 0 ads (`/?variant=following`) |
| 3 | Ordinary video post | Still visible and playable | ⚠️ | — | — | — | Visible in feed. Clicking a video goes to `/reels/<id>/`, which the current redirect sends home: expected ❌, click **to verify** |
| 4 | Reels tab in nav | Hidden | ✅ | — | ⚠️ | — | Desktop sidebar: hidden, no gap. Mobile bottom bar: hidden but an empty slot remains |
| 5 | Suggested reels in feed | Hidden | ❌ | — | ❌ | — | Not implemented yet; markers found (FEASIBILITY §2) |
| 6 | Direct link to /reels/ | Redirected to home | ✅ | — | ✅ | — | Console: `Reels URL blocked: /reels/` |
| 7 | Stories | Work normally | — | — | — | — | |
| 8 | Direct Messages | Work normally | — | — | — | — | |
| 9 | Profiles (own + others) | Work, Reels tab hidden | ✅ | — | ✅ | — | Tested on `@instagram`: Reels tab hidden, other tabs and grid fine |
| 10 | Search / Explore | Work, Reels suppressed | ❌ | — | ❌ | — | Explore loads; reel tiles (15/20) still shown (not implemented yet) |
| 11 | Likes & comments | Work normally | — | — | — | — | Not tested (read-only research) |
| 12 | Navigation without reload | Filters still applied | — | — | — | — | |
| 13 | Single reel link `/reel/<id>/` (followed account, or shared in DM) | Opens normally, NOT redirected | — | — | ✅ | — | Mobile: `/xxx/reel/<id>/` opens as a single post. Desktop: Instagram itself turns `/reel/<id>/` into `/reels/<id>/` (seen without extension); the current `^/reels/` rule would then redirect home: expected ❌, **to verify**; fix proposed (FEASIBILITY §8) |
| 14 | Suggested reel vs followed account's video in feed | Suggested hidden, followed visible | ❌ | — | ❌ | — | Not implemented; difference = "Suggested for you" + "Follow" in the header |
| 15 | Extension loads without errors | No errors on chrome://extensions | ✅ | — | n/a | n/a | 0 manifest/runtime errors, 0 warnings |
| 16 | `[Instagram Clean] loaded` in console | Logged once per page | ✅ | — | ⚠️ | — | Emulation: logged ~3× per page (runs in iframes): add `@noframes` |

## Known false positives / missed Reels
- 2026-12-07: desktop feed videos (also from followed accounts) link to `/reels/<id>/`; the
  current `^/reels/` redirect would block them (row 3, 13).
- 2026-12-07: suggested reels and Explore reels are not filtered yet (rows 5, 10).
