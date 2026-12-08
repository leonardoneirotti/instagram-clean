# Manual test checklist

Mark each item: ✅ works · ❌ broken · ⚠️ partial · — not tested

Columns:
- **Chrome**: extension in Chromium (Playwright 1.65.2 Chromium; same engine as Chrome), desktop
  1366×860.
- **iPhone emul.**: `dist/instagram-clean.user.js` injected at document start (honouring
  `@noframes`) in Playwright "iPhone 15 Pro" emulation (iOS Safari user agent).
  This is not a real iPhone.
- **iPhone Safari**: real iPhone with the Userscripts app (owner). 2026-12-08, v0.3.0,
  iOS 18.7.8: the owner's 5-point check, all ✅, nothing odd. Rows not in the check stay —.
- Both automated columns were run with the Instagram UI in **English and Italian**. Italian came
  from the browser language (`--locale=it-IT`); the account's language setting was not changed.

Automated URL-rule tests: `npm test` (tests/redirect.test.js), 4/4 pass on 2026-12-08.

Latest run: **2026-12-08, v0.6.1 (rollback of the v0.6.0 script, row 45)**. Before: **2026-12-08, v0.6.0 (look-and-feel audit, status-bar guard, rows 36–44)**: iPhone 14 emulation (English), slow in-app navigation (owner request after a logout); screenshots `v06-*` (chat and inbox shots blurred). Before: **v0.5.0 (Home Screen launcher + URL fix, rows 28–35)**: iPhone 14 emulation (English; light and dark for the launcher) and desktop; screenshots `v05-*`, `launcher-*`. Previous: **v0.4.0 (app polish, rows 21–27)**, iPhone emulation = Playwright "iPhone 14"
(390×664), light and dark, English and Italian; before/after screenshots in `.research/screenshots/`
(`polish-before-*`, `polish-after-*`, not committed). Rows 1–20: v0.3.0 (Phase 3 on the PC). Read-only: nothing was liked, commented,
posted or sent. One Story was viewed per layout (no reply); the DM inbox list was loaded, no
thread was opened.

| # | Surface | Expected | Chrome | Edge | iPhone emul. | iPhone Safari | Notes |
|---|---|---|---|---|---|---|---|
| 1 | Home feed | Opens the Following feed; photos/carousels visible, no suggested reels | ✅ | — | ✅ | ✅ | `/` → `/?variant=following` before Instagram loads (en + it) iPhone: Check 1. |
| 2 | "For you" feed removed | `/?variant=home` → Following; no way to switch to For you | ✅ | — | ✅ | — | Desktop: For you/Following tab bar hidden; a Home click from Explore lands on Following, tab bar still hidden. Mobile: header shows "Following" without the back arrow; tapping the title stays on Following with no reload (en + it) |
| 3 | Video from a followed account | Opens and plays | ✅ | — | ✅ | ✅ | Desktop: click on the feed video → `/p/<id>/` in-app, video advancing 1 s → 7 s over 8 s (en); playing (it). Mobile: plays inline; its link opens `/xxx/reel/<id>/`, playing (en + it) iPhone: Check 3. |
| 4 | Reels tab in nav | Hidden, no gap | ✅ | — | ✅ | ✅ | Mobile bottom bar: 4 icons evenly spaced (en + it) iPhone: Check 2: 4 icons. |
| 5 | Suggested reels in feed | Hidden | ✅ | — | ✅ | — | Only matters if a suggestion ever appears in Following (none seen). Italian, shared filter run on the For you feed: 2 suggested reels (header button "Segui", no icon) both hidden. English: v0.2.0 results |
| 6 | Direct link to `/reels/` | Redirected to home | ✅ | — | ✅ | ✅ | Lands on `/?variant=following` (mobile: Italian run) iPhone: Check 4. |
| 7 | Stories | Work normally | ✅ | — | ✅ | — | Desktop: first Story in the tray (12 items) opened, picture shown, Escape → back to Following. Mobile: video Story playing. Only the nav Reels slot hidden. No reply sent |
| 8 | Direct Messages | Inbox list works | ✅ | — | ✅ | — | Inbox list: 21 rows (desktop), 27 (mobile), nothing hidden in it. Threads not opened |
| 9 | Profiles (own + others) | Work, Reels tab hidden | ✅ | — | ✅ | ✅ | `@instagram`: Reels tab hidden (en + it); other tabs and video tiles stay iPhone: Check 5. |
| 10 | Search / Explore | Work, Reels suppressed, no gaps | ✅ | — | ✅ | ✅ | Remaining photos re-flow into 3 columns, no empty cells. Desktop: 13/20 tiles visible, 0 reels; after 8 scrolls 92 loaded, 52 visible, 0 reels. Mobile: 26/44 visible, 3 columns, 0 reels (en + it) iPhone: Check 5 (photos only). |
| 11 | Likes & comments | Work normally | — | — | — | — | Not tested (read-only) |
| 12 | Navigation without reload | Filters still applied | ✅ | — | ✅ | — | Explore → Home link: Following feed, nav Reels and For you tab still hidden |
| 13 | Single reel link `/reel/<id>/` | Opens the same post at `/p/<id>/` | ✅ | — | ✅ | — | v0.2.0. `/xxx/reel/<id>/` (profile/feed permalinks) untouched |
| 14 | Suggested reel vs followed account's video in feed | Suggested hidden, followed visible | ✅ | — | ✅ | — | See rows 3 and 5 |
| 15 | Extension loads without errors | No errors | ✅ | — | n/a | n/a | No console errors from the extension (en + it) |
| 16 | `[Instagram Clean] loaded` in console | Logged once per page | ✅ | — | ✅ | — | |
| 17 | Reels viewer link `/reels/<id>/` | Opens `/p/<id>/` | ✅ | — | ✅ | — | Mobile Italian run: full load → `/p/<id>/`, playing |
| 18 | Audio page `/reels/audio/<id>/` | Redirected to home | ✅ | — | — | — | v0.2.0 |
| 19 | Italian UI | Same results | ✅ | — | ✅ | — | Rows 1–6, 9, 10, 17 re-run in Italian |
| 20 | Favorites feed `/?variant=favorites` | Kept (followed accounts only) | — | — | — | — | Not redirected (unit test); not opened in the browser |
| 21 | "Use the app" bar (app polish) | Hidden on every page | n/a | — | ✅ | — | v0.4.0. Explore, profile, post: bar gone; en "Use the app", it "Usa l'app" |
| 22 | Safari "Open in App Store" banner | Instagram's `apple-itunes-app` tag removed | n/a | — | ⚠️ | — | Tag removed at page start (✅). Chromium never shows this banner, so the effect needs a real iPhone |
| 23 | Mobile layout | Edge to edge, compact header | n/a | — | ✅ | — | Already native-like before the polish (posts 390/390 px, no padding; header 44 px): not restyled |
| 24 | Tab bar | Fixed, native height, safe area, 4 icons evenly spaced | n/a | — | ✅ | — | 50 px + 34 px simulated safe area (Chromium safe-area override), icon centres 64/151/239/327 px. Instagram already does this; polish adds no long-press menu/selection on it |
| 25 | Light / dark mode | Follows the phone; Safari toolbar colour = page | n/a | — | ✅ | — | Instagram already follows the phone (account appearance not changed). Polish syncs `theme-color` to the page background: 255,255,255 / 12,16,20, re-synced on a live switch |
| 26 | Posting, Stories, DMs, likes, comments with polish ON | Unchanged | n/a | — | ✅ | — | Read-only: Like/Share buttons reachable (not covered), comments page opens with the box above the tab bar, Create opens "Post / Story", a Story plays with reply box reachable, inbox list 18 rows. Nothing pressed, typed or sent |
| 27 | Desktop with v0.4.0 | Polish never applies | ✅ | — | n/a | n/a | Not a touch screen → no `data-igclean-polish`, theme-color tags untouched; Reels filtering, Following home, Explore unchanged; 0 errors |
| 28 | Instagram's own Home Screen icon | — | n/a | — | n/a | ❌ | Owner 2026-12-08, iOS 18.7.8, v0.4.0: opens as a full-screen web app, Reels are back. Not fixable: extensions don't run in web apps (FEASIBILITY §5). Use the launcher (row 29) |
| 29 | Launcher icon (`launcher/go/`) | Opens Safari, forwards to Instagram, filter runs | n/a | — | ✅ | — | Emulation (local copy of the page): fresh load → `https://www.instagram.com/` via `location.replace`; no manifest / web-app tags; `apple-touch-icon` set. Real iPhone: to verify |
| 30 | Launcher setup mode | Opened from the setup page's button: shows the Add to Home Screen steps, no forwarding | n/a | — | ✅ | — | Light and dark |
| 31 | Launcher opened as a web app | Shows "delete and re-add with Open as Web App off", no forwarding | n/a | — | ✅ | — | `navigator.standalone = true` simulated |
| 32 | `/reels/` reached in-app or on tab return | Lands on Following in one step | ✅ | — | ✅ | — | `/reels/` pushed, then `pageshow` / `visibilitychange` / `popstate`: 5/5 end on `/?variant=following` (v0.4.0 code: 1 of 3 stayed on `/`, i.e. For you) |
| 33 | Stories gestures | Like the app | n/a | — | ✅ | — | Instagram's own: tap left/right, fast swipe left/right = next/previous person, fast swipe down = close (2 of 3 emulated). Nothing added. Viewed only, no reply |
| 34 | Home Stories row on the phone | Shown | n/a | — | ⚠️ | — | Once (first load after starting the browser) the row stayed empty with the script on; 6 later loads with and without the script all showed it. Not reproduced |
| 35 | v0.5.0 regression | Rows 1, 4, 6, 7, 8, 10, 21 unchanged | ✅ | — | ✅ | — | Phone: Following + Stories row, 4 tab icons, inbox list, Explore 0 reels, "Use the app" bar hidden, App Store tag removed, `/reels/` → Following, 0 errors. Desktop: no polish attribute, For you tabs hidden, Explore 0 reels, 0 errors |
| 36 | Look-and-feel audit | No website elements; layout like the app | n/a | — | ✅ | — | Home, Stories, Explore, profile, post, comments, inbox, one chat, Activity: no footer, "Meta"/legal links, app or sign-up prompts when logged in. Icons 24 px, text 14 px (system font), header 44 px, tab bar 50 px |
| 37 | Single Tab layout (address bar at top) | Nothing cut off; tab bar at the bottom | n/a | — | ✅ | — | Simulated 390×715 + bottom inset 34: tab bar 84 px (34 px padding), comment box and chat message bar above it |
| 38 | Hide Toolbar (simulated top inset 47 + bottom 34) | Nothing under the status bar | n/a | — | ✅ | — | v0.5.0: header, Explore search bar, inbox and chat headers at y=0 (under a status bar). v0.6.0 guard: header 47, Stories row 53→100, inbox icons from 57; Stories viewer left alone (reply bar 728–762 of 797). Back to inset 0: everything at its original place |
| 39 | Status-bar guard with inset 0 (normal Safari) | Does nothing | n/a | — | ✅ | — | No `data-igclean-topinset`, body padding 0, header 0 |
| 40 | Pressed-icon dimming | Icon at 45 % while pressed | n/a | — | ✅ | — | Mouse press in emulation: opacity 0.45; Chromium's raw touch events don't set `:active` (iOS Safari does with a touch listener, which the polish adds). Nothing was clicked |
| 41 | One chat (owner permission) | Layout like the app, read-only | n/a | — | ✅ | — | Bubbles 18 px radius, message bar pill at the bottom, no tab bar. Nothing typed; names, messages and pictures blurred in the screenshots, not recorded |
| 42 | Launcher `?to=` | inbox → Messages, activity → Activity, anything else → feed | n/a | — | ✅ | — | Local copy, iPhone emulation: `hasOwnProperty`, `../../evil`, `INBOX` → feed |
| 43 | Notification settings read | Options listed, nothing changed | n/a | — | ✅ | — | Email: Reminders, Product, News, Shops, Cart, Feedback, Support. Push (web): Your content, Interactions, Updates, Orders, Also from Meta |
| 44 | Desktop with v0.6.0 | Unchanged | ✅ | — | n/a | n/a | No polish/guard attributes, theme-color tags untouched, Reels nav and For you tabs hidden, 0 errors |
| 45 | v0.6.1 rollback (owner: Reels back on the iPhone with v0.6.0) | Same as v0.5.0 | — | — | ✅ | — | v0.6.0 itself showed no error in emulation: run like Userscripts (Chromium content world, document start, logged in): Reels tab hidden, 4 icons; WebKit (Safari engine) iPhone emulation: script runs, no errors. Cause not reproduced off the phone; v0.6.1 = v0.5.0 script code (build differs only in `@version`), same results in both. Old harmless error: the CSS injector throws once in the page being replaced during the `/` → Following redirect |

## Known false positives / missed Reels / issues
- 2026-12-08: Instagram logged the research browser out once after a few quick page loads (Explore → profile). Since then: in-app taps, 10–30 s pauses, stop if it happens again.
- Fixed in v0.3.0: Explore empty cells (grid re-flow); mobile "Following" title tap reloaded the
  page (the title links to For you; the click is now ignored when already on Following).
- No longer applicable: the For you feed going blank during fast automated scrolling (2026-12-07)
  — For you is removed in v0.3.0.
- Explore keeps its own "For you / Not personalized" header (desktop). It belongs to Explore,
  not the home feed, and is left alone.
- A suggested post is only hidden if it is a reel; suggested photos and ads stay (by design;
  the Following feed showed none).
