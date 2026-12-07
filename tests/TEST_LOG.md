# Manual test checklist

Mark each item: ✅ works · ❌ broken · ⚠️ partial · — not tested

Columns:
- **Chrome**: extension in Chromium (Playwright 1.65.2 Chromium; same engine as Chrome), desktop
  1366×860, Instagram UI in English.
- **iPhone emul.**: `dist/instagram-clean.user.js` injected at document start (honouring
  `@noframes`) in Playwright "iPhone 15 Pro" emulation (iOS Safari user agent), English UI.
  This is not a real iPhone.
- **iPhone Safari**: real iPhone with the Userscripts app (owner).

Automated URL-rule tests: `npm test` (tests/redirect.test.js), 4/4 pass on 2026-12-07.

Latest run: **2026-12-07, v0.2.0 (Phase 2)**. Read-only: nothing was liked, commented, posted
or sent; no Stories or DM threads were opened.

| # | Surface | Expected | Chrome | Edge | iPhone emul. | iPhone Safari | Notes |
|---|---|---|---|---|---|---|---|
| 1 | Home feed | Opens the Following feed; photos/carousels visible, no suggested reels | ✅ | — | ✅ | — | `/` → `/?variant=following` before Instagram loads |
| 2 | "For you" feed (`/?variant=home`) | Still reachable; suggested reels hidden, everything else stays | ✅ | — | ✅ | — | Not redirected. Desktop: 9 posts seen, 1 suggested reel hidden; 5 suggested photos, 1 followed post, 2 ads kept. Mobile: 14 posts seen, 1 hidden; 6 suggested non-reels, 4 followed, 3 ads kept |
| 3 | Video from a followed account | Opens and plays | ✅ | — | ✅ | — | Desktop: click on the feed video → `/p/<id>/` in-app (no reload), video playing (+2.5 s in 2.5 s), Back returns to the feed. Mobile: plays inline in the feed (tap doesn't navigate); its link opens the single post `/xxx/reel/<id>/`, playing |
| 4 | Reels tab in nav | Hidden, no gap | ✅ | — | ✅ | — | Mobile bottom bar: 4 icons evenly spaced (fixed in v0.2.0) |
| 5 | Suggested reels in feed | Hidden | ✅ | — | ✅ | — | Small sample (1 per layout); structural Follow-button detection |
| 6 | Direct link to `/reels/` | Redirected to home | ✅ | — | — | — | Lands on `/?variant=following`. Mobile: ✅ in v0.1.0, not re-run |
| 7 | Stories | Work normally | — | — | — | — | Not opened (viewing sends "seen") |
| 8 | Direct Messages | Work normally | ⚠️ | — | — | — | Inbox page loads; only the nav Reels slot is hidden there. Threads not opened |
| 9 | Profiles (own + others) | Work, Reels tab hidden | ✅ | — | ✅ | — | `@instagram`: Reels tab hidden; Videos/Reposts/Tagged tabs and video tiles stay |
| 10 | Search / Explore | Work, Reels suppressed | ⚠️ | — | ⚠️ | — | 0 reel tiles visible, 6/20 photo tiles remain. Rows keep empty cells (cosmetic, Phase 3) |
| 11 | Likes & comments | Work normally | — | — | — | — | Not tested (read-only) |
| 12 | Navigation without reload | Filters still applied | ✅ | — | ✅ | — | Explore → Home link: Following feed, nav Reels still hidden |
| 13 | Single reel link `/reel/<id>/` | Opens the same post at `/p/<id>/` | ✅ | — | ✅ | — | Owner decision 2026-12-07. Mobile: video playing. `/xxx/reel/<id>/` (profile/feed permalinks) untouched |
| 14 | Suggested reel vs followed account's video in feed | Suggested hidden, followed visible | ✅ | — | ✅ | — | See rows 2 and 3 |
| 15 | Extension loads without errors | No errors | ✅ | — | n/a | n/a | v0.1.0: 0 errors on chrome://extensions. v0.2.0: no console errors from the extension (chrome://extensions not rechecked) |
| 16 | `[Instagram Clean] loaded` in console | Logged once per page | ✅ | — | ✅ | — | Emulation fixed by `@noframes` |
| 17 | Reels viewer link `/reels/<id>/` | Opens `/p/<id>/` | ✅ | — | ✅ | — | Full load and in-app click both tested on desktop; mobile full load, video playing |
| 18 | Audio page `/reels/audio/<id>/` | Redirected to home | ✅ | — | — | — | Owner decision 2026-12-07 |
| 19 | Italian UI | Same results | — | — | — | — | Italian strings seen in Phase 2 research (`Segui`, `Sponsorizzato`, `Reel`); filter not yet run with Italian UI |

## Known false positives / missed Reels / issues
- 2026-12-07: For you feed went blank twice during fast automated scrolling (desktop and mobile,
  each time after a suggested reel was hidden). Not reproduced in 2 follow-up runs (feed kept
  loading after a hidden post). Probably Instagram loading during fast scrolling: **to verify** in
  normal use.
- 2026-12-07: Explore grid keeps empty cells where reel tiles were (cosmetic).
- A suggested post is only hidden if it is a reel; suggested photos and ads stay (by design).
