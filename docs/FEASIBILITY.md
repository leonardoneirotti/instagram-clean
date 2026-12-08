# Phase 0 — Feasibility Report

Status legend: ✅ verified (with date) · ❌ verified not working · **to verify** = not tested yet.
Nothing in this report counts as validated unless it is marked ✅.

Research helpers: `tools/phase0-probe.js` (read-only probe, DevTools console) and
`tools/research/browser.js` (Playwright research browser, see section 0b).
Usernames in this report are replaced with `xxx`; post ids are kept only where needed.

## 0. Development environment (checked 2026-12-07)
| Item | Status |
|---|---|
| Windows 11 Pro | ✅ |
| git 2.56.0 | ✅ installed |
| Node.js v24.20.0 | ✅ installed |
| GitHub CLI 2.103.3 | ✅ installed, logged in |
| Chrome 158 | ✅ installed. Since Chrome 137 branded Chrome ignores `--load-extension`, so automated tests use Playwright's Chromium (manual "Load unpacked" in Chrome still works) |
| Edge | ✅ installed |
| Playwright 1.65.2 + Chromium (dev dependency) | ✅ installed 2026-12-07 |
| iCloud for Windows | not used: the iPhone installs from the GitHub raw link (owner decision 2026-12-08) |
| `node scripts/build-userscript.js` | ✅ builds `dist/instagram-clean.user.js`, syntax check passes |
| Extension loads in Chromium without errors | ✅ 2026-12-07: state ENABLED, 0 manifest errors, 0 runtime errors, 0 install warnings, host access `https://www.instagram.com/*` |

### 0b. How the research was done (2026-12-07)
- Playwright Chromium, dedicated profile `.browser-profile/` (gitignored). The owner logged in by
  hand; the script never touched credentials.
- Runs: (1) desktop 1366×860 + extension; (2) desktop, no extension; (3) Playwright
  "iPhone 15 Pro" emulation (iOS Safari user agent, 393-wide viewport, touch), no extension;
  (4) same emulation + `dist/instagram-clean.user.js` injected at document start.
- Read-only: no likes, follows, comments, posts or messages. One "messaging tab has a new look"
  pop-up was closed with Escape. About 50 page loads in total.
- Instagram UI language in the research profile: **English** (`<html lang="en">`). The owner's
  own Chrome/iPhone language: **to verify**.
- Raw reports and screenshots: `.research/` (gitignored, local only).

## 1. Instagram Web — Reels surfaces found (2026-12-07)
| Surface | Layout | How to identify | Result |
|---|---|---|---|
| Reels tab in sidebar | Desktop | `a[href="/reels/"]` containing `svg[aria-label="Reels"]`. Sidebar is icon-only at 1366 px; order: Home, Reels, Messages, Search (`/explore/`), Notifications, New post, Profile, More, Also from Meta | ✅ found; hidden by the extension, no visible gap |
| Reels tab in bottom tab bar | Mobile web | Same `a[href="/reels/"]`. Bottom bar: Home, Search (`/explore/`), **Reels**, Messages, Profile | ✅ found; hidden by the userscript; empty slot fixed in v0.2.0 (whole slot hidden) |
| Video posts in home feed | Desktop | Time link is always `/p/<id>/`. The **video itself is wrapped in `<a href="/reels/<id>/">`**, for followed AND suggested accounts. Many also have an "Original audio" link `/reels/audio/<id>/` | ✅ found |
| Video posts in home feed | Mobile web | Reels have the permalink `/xxx/reel/<id>/` (username first) plus `/reels/audio/<id>/`; ordinary posts use `/xxx/p/<id>/` (some of these also contain a video). Video is not inside a link | ✅ found |
| Suggested posts (incl. suggested reels) in feed | Both | Same `<article>` as normal posts, but the header contains `<span>Suggested for you</span>` and `<div role="button">Follow</div>` (see section 2) | ✅ found; not filtered yet |
| "Suggested reels" carousel block | Both | **Not seen** (22 desktop + 20 mobile posts, "For you" feed) | no separate block found; **to verify** over more days |
| Ads in feed | Both | Header text `Ad`, no `/p/` link. Out of scope | found, ignored |
| Reels in Explore | Desktop | Tiles are `a[href^="/p/"]`; reel tiles contain `<video>` and `svg[aria-label="Reel"]` (15 of 20 tiles); photos have `svg[aria-label="Carousel"]` or no icon | ✅ found; not filtered yet |
| Reels in Explore | Mobile web | Same tiles, but **no `<video>`** (image thumbnails); only `svg[aria-label="Reel"]` marks reels (15 of 20) | ✅ found; not filtered yet |
| Reels tab on profiles | Both | `a[href="/xxx/reels/"]` with `svg[aria-label="Reels"]`. Other tabs: Posts `/xxx/`, Videos `/xxx/video/` ("Feature" icon), Reposts `/xxx/reposts/`, Tagged `/xxx/tagged/` | ✅ found; hidden by extension and userscript |
| Profile grid videos | Both | `a[href="/xxx/reel/<id>/"]` with `svg[aria-label="Clip"]`; opening it shows **one video** (single post page) | ✅ found; stays (followed accounts' videos) |
| Reels tab URL `/reels/` | Both | Redirect to `/` | ✅ works (extension and userscript) |
| Reels viewer `/reels/<id>/` | Both | Infinite Reels viewer: preloads ~6 videos from other accounts; one scroll moved to **another account's reel** | ✅ found: this is a Reels surface |
| Single reel `/reel/<id>/` | Desktop | **Instagram itself redirects** `/reel/<id>/` → `/reels/<id>/` (the viewer) | ✅ found |
| Single reel `/xxx/reel/<id>/` | Mobile web | Opens a single post (1 video), not the viewer | ✅ found |
| Post page `/p/<id>/` with a reel's id | Both | Shows the same video as a normal post page, **no** endless reels; not redirected by Instagram | ✅ found |
| Reels audio page `/reels/audio/<id>/` | Desktop | Grid "Audio · N reels" with reels from many accounts: a Reels discovery surface | ✅ found; mobile **to verify** |
| Reels shared in DMs | Both | Out of scope; not inspected (read-only rule) | **to verify** |
| "Use the app" banner | Mobile web | Bottom banner with a close ✕; also one-time pop-ups | found; out of scope |

## 2. Reels vs ordinary video posts — the key question
**How a suggested reel differs from a followed account's video (2026-12-07, desktop and mobile):**

| | Followed account's video | Suggested reel (account not followed) |
|---|---|---|
| Header text | username · time (· "Original audio") | username · time · **`Suggested for you`** (· "Original audio") |
| Header buttons | only "More options" (`div[role=button][aria-haspopup=dialog]`) | **`<div role="button">Follow</div>`** + "More options" |
| Links, desktop | `/p/<id>/` time link, video wrapped in `/reels/<id>/` | identical |
| Links, mobile | `/xxx/reel/<id>/` permalink | identical |

Trimmed header HTML (classes replaced by counts, usernames → `xxx`):
```html
<!-- suggested -->
<a href="/xxx/" role="link"><span dir="auto">xxx</span></a> • <a href="/p/<id>/"><time>18h</time></a>
<div><span>Suggested for you</span></div> <a href="/reels/audio/<id>/">Original audio</a>
<div role="button" tabindex="0">Follow</div>
<div role="button" aria-haspopup="dialog"><svg aria-label="More options"/></div>
<!-- followed -->
<a href="/xxx/" role="link"><span dir="auto">xxx</span></a> and <a href="#">3 others</a> • <a href="/p/<id>/"><time>3d</time></a>
<a href="/reels/audio/<id>/">Original audio</a>
<div role="button" aria-haspopup="dialog"><svg aria-label="More options"/></div>
```
Conclusions:
- Links, URLs, video shape (468×585 on desktop for both) and icons do **not** distinguish them.
  Only the **"Suggested for you" label and the "Follow" button** do.
- **Italian UI (2026-12-07, browser language it-IT, mobile emulation):** a suggested reel had
  `<div role="button">Segui</div>` but **no "Suggeriti per te" label**. Other strings: "Seguiti"
  (Following), "Altre opzioni" (More options), "Sponsorizzato" (Ad), "Audio originale".
  `aria-label="Reel"`/`"Reels"` are the same in Italian. So the label is unreliable; the Follow
  button is the marker, and it is detectable **without text**: in every header seen (en + it,
  desktop + mobile, followed / suggested / ad) it is the only header button with text and no
  icon, image or menu. Followed and ad headers have no such button.
- Followed accounts do post reels: on desktop, 5 of the 6 video posts from followed accounts
  (For you + Following feeds) were reels (had the `/reels/<id>/` wrapper). Confirms that hiding by link would hide friends' videos.
- **The "Following" feed** (`/?variant=following`, desktop) showed only followed accounts:
  8 posts, 0 suggested, 0 ads. It is selected by `div[role=tab]` "For you / Following" on
  desktop and a "For you ⌄" menu on mobile. Whether `/?variant=following` works on mobile and
  stays selected: **to verify**.
- **Problem found in v0.1.0 (fixed in v0.2.0: `/reels/<id>/` → `/p/<id>/`).** `REELS_PATH_PATTERNS = [/^\/reels\//]`
  also matches `/reels/<id>/`. On desktop, clicking ANY feed video (also a followed account's)
  goes to `/reels/<id>/`, and a DM-shared `/reel/<id>/` is turned into `/reels/<id>/` by
  Instagram. So the extension would send the owner home instead of playing a friend's video
  (expected from the code and the URLs found; the click itself is **to verify**). Proposed fix in
  section 8.

## 3. Chrome Manifest V3
- ✅ 2026-12-07: content scripts + CSS declared in `manifest.json` load with no extra permissions;
  host access is `https://www.instagram.com/*` only.
- ✅ `run_at: document_start` works: `/reels/` was redirected before the page rendered
  (`Reels URL blocked: /reels/`, then `loaded` on `/`).
- No background service worker is needed. MV3 forbids remotely hosted code; we have none.
- Instagram is a single-page app, so the content script watches the DOM/URL.
  In-app (no reload) navigation to `/reels/`: **to verify** (the Reels link is hidden, so it
  cannot be clicked normally).
- The only console error seen ("Permissions policy violation: unload…") comes from Instagram.

## 4. instagram.com in iPhone Safari
Desktop emulation (2026-12-07) shows the mobile web layout. Real iPhone (owner, 2026-12-08, iOS 18.7.8,
v0.3.0): 5-point check all ✅ (Following feed, 4-icon bottom bar, friend's reel plays, `/reels/` → home,
no profile Reels tab, Explore photos only), nothing odd. Rows not covered by the check stay **to verify**.
| Feature | Works on mobile web? | Notes |
|---|---|---|
| Log in | ✅ owner 2026-12-08 | |
| Home feed (photos, carousels) | ✅ owner 2026-12-08 (Following feed) | For you removed in v0.3.0 |
| Ordinary video posts play | ✅ owner 2026-12-08 (a friend's reel) | |
| Stories: view | **to verify** | Emulation: Stories row present |
| Stories: post | **to verify** | Emulation: "Your story +" present |
| Direct Messages: read/send | **to verify** | Emulation: Messages tab in bottom bar |
| Post a photo | **to verify** | Emulation: "Create" (+) at top |
| Likes & comments | **to verify** | |
| Notifications | **to verify** | Emulation: heart icon → `/notifications/` |
| "Open in app" banners/nags | v0.4.0: "Use the app" bar hidden (✅ emulation), `apple-itunes-app` tag removed (real iPhone **to verify**) | One-time pop-ups seen in Phase 0 not reproducible on the research profile: not handled |

## 5. Userscripts app (iPhone route: decided, no Mac)
| Question | Status |
|---|---|
| Userscript works in iPhone emulation (desktop Chromium) | ✅ 2026-12-07: bottom-bar Reels hidden, `/reels/` → `/`, profile Reels tab hidden, followed `/xxx/reel/<id>/` opens normally |
| Script runs in iframes too (`loaded` logged 3× per page) | fixed in v0.2.0 with `@noframes` (✅ emulation) |
| Userscripts app installed and enabled in Safari | ✅ owner 2026-12-08, iOS 18.7.8 |
| Install from the raw GitHub link (`.user.js`) via the Userscripts popup | ✅ owner 2026-12-08: the install prompt appears only with the Userscripts permission on **All Websites** (instagram.com only: no prompt on raw.githubusercontent.com) |
| Updates via `@updateURL` → `dist/instagram-clean.meta.js` | ✅ owner 2026-12-08: v0.3.0 → v0.3.1 arrived (app shows 0.3.1) (Userscripts docs: periodic check, shown in the popup; the docs warn the update process is incomplete, their issue #248) |
| Script listed and enabled for instagram.com in Safari | ✅ owner 2026-12-08 (5-point check passed) |
| Runs at document-start (Reels tab hidden with no flash) | **to verify** |
| Still runs when Instagram is opened from a Home Screen icon | **Probably not** (research 2026-12-08, not tested; the owner doesn't use one). Instagram's manifest says `"display": "standalone"`, so on iOS 18 the icon opens as a web app outside Safari. Apple engineer, Developer Forums thread 715634 (Sep 2022): "It's expected that extensions do not work in standalone web apps at this time." WebKit bug 238151 (extensions & content blockers in standalone apps) is RESOLVED MOVED to Safari, not fixed in WebKit. iOS 26 (WebKit Safari 26 post) opens every Home Screen site as a web app by default but adds an **Open as Web App** switch; off = opens in Safari, where the script runs. No source found saying extensions now run in web apps |

## 6. Daily-use check
- Is Safari (or a Home Screen shortcut) good enough to replace the official app? **to verify**

## 7. Risks
| Risk | Impact | Mitigation |
|---|---|---|
| Instagram changes class names/DOM | Filters break | Classes are obfuscated (e.g. "28 classes" per element): never use them. Use `href`, `role`, `aria-label` |
| Most videos are reels, also from friends | Hiding by link hides friends' videos | ✅ confirmed; target suggestions/surfaces only (section 2) |
| Suggestion markers are visible text ("Suggested for you", "Follow") | Breaks if the UI language changes | List every language used (en + it); or use the Following feed instead (section 8) |
| `aria-label` values ("Reels", "Reel") are translated too | Explore/nav filters may break in Italian | `href` first; aria-labels as a second signal; verify in the owner's language |
| Desktop video clicks go to `/reels/<id>/` | Current redirect would block friends' videos | Rewrite to `/p/<id>/` instead of redirecting home (section 8) |
| Hidden bottom-bar item leaves a gap on mobile | Cosmetic | Hide the tab's container, not only the link (Phase 2) |
| Home Screen web app doesn't run Userscripts | iPhone shortcut shows Reels | Open via Safari, or add the shortcut with "Open as Web App" off (**to verify**) |
| Userscripts doesn't pick up an update | Old script runs | Bump `version` every release; reopen the install link manually |
| Mobile web lacks features (posting, DMs…) | Can't fully replace the app | Record in section 4 |
| Automated research browser | Instagram may flag the new "device" | Research is read-only and modest; the extension itself does no automation |

## 8. Architecture proposal (evidence 2026-12-07)
**Status:** owner decisions taken 2026-12-07 (`docs/DECISIONS.md`) and **implemented in v0.2.0
(Phase 2)**; results in `tests/TEST_LOG.md`. Still **to verify**: sections 4–5 (real iPhone).
Differences from the draft below, as built: redirects inside the app use
`history.pushState/replaceState` + `popstate` (no reload); `/reel/<id>/` → `/p/<id>/` too;
`/reels/audio/<id>/` → home; home → Following feed; suggested posts are detected structurally
(Follow button) with en/it strings as backup; Explore rules are scoped with
`<html data-igclean-page="explore">`.

Original proposal (kept for reference). Same code for desktop and mobile web; every selector
below was seen in both layouts unless noted.

Selectors for option (b), for `extension/src/shared/selectors.js` + `hide-reels.css`:
| List | Proposed rule | Evidence |
|---|---|---|
| `reelsNavLinks` | `a[href="/reels/"]` (CSS). JS: also hide the tab's slot in the bottom bar so no gap remains | ✅ desktop + mobile |
| `profileReelsTab` | `a[href$="/reels/"]` (CSS); keep as is | ✅ desktop + mobile |
| `exploreReels` | Only when `location.pathname` starts with `/explore/`: `a[href^="/p/"]:has(svg[aria-label="Reel"])`, plus `a[href^="/p/"]:has(video)` on desktop | ✅ both; visual result (holes in the grid) **to verify** |
| `suggestedReels` | JS, not CSS: an `article` that is a **reel** (desktop: has `a[href^="/reels/"]:not([href^="/reels/audio/"])`; mobile: has `a[href*="/reel/"]`) **and** is **suggested** (contains a `role=button` whose text is "Follow"/"Segui", or the text "Suggested for you"/"Suggeriti per te") → hide the article | ✅ implemented; Italian verified 2026-12-08 (2 suggested reels with "Segui" hidden) |

URL rules (replacing `^/reels/` → home):
| URL | Proposed action | Why |
|---|---|---|
| `/reels/` (exactly) | redirect to `/` | Reels tab |
| `/reels/<id>/` | redirect to **`/p/<id>/`** (same video, normal post page) | Desktop feed video clicks and Instagram's `/reel/` redirect land here; `/p/<id>/` shows only that video and is not redirected back (✅ checked) |
| `/reels/audio/<id>/` | redirect to `/` (or leave): **owner decides** | Grid of reels from strangers |
| `/reel/<id>/`, `/xxx/reel/<id>/`, `/p/<id>/` | never touched | Hard rule |

Optional, owner decides: open the **Following** feed by default (`/` → `/?variant=following`).
On desktop it had no suggestions and no ads. That would make the `suggestedReels` filter almost
unnecessary on the home page and avoids language-dependent text.

Userscript header: add `// @noframes` so it runs once per page.
