# Instagram Clean

Use your real Instagram account on the web — **without Reels**.

Not a new social network, not a clone: a small browser extension that hides Reels
surfaces on instagram.com while keeping posts, Stories, DMs, profiles, likes and comments.

- Desktop: Chrome / Edge extension (Manifest V3)
- iPhone: same code as a userscript, run in Safari by the free Userscripts app (no Mac needed)
- Privacy: no data collection, no credentials, no network requests.

> Status: v0.3.0, tested in Chromium (desktop and iPhone emulation, English and Italian); real-iPhone testing in progress.
> It hides the Reels tab (sidebar and bottom bar), the Reels tab on profiles, reels in Explore and
> suggested reels from accounts you don't follow. Home always shows your **Following** feed (the "For you" feed is removed). Videos from
> people you follow stay: a Reels link (`/reels/<id>/`, `/reel/<id>/`) opens as a normal post
> (`/p/<id>/`) instead of the endless Reels viewer. See `tests/TEST_LOG.md`.

## Install on Windows (Chrome or Edge) — developer mode

1. Open `chrome://extensions` (or `edge://extensions`).
2. Turn on **Developer mode** (top right in Chrome, left sidebar in Edge).
3. Click **Load unpacked** and select the `extension` folder of this repo.
4. Open https://www.instagram.com — the Reels link in the sidebar should be gone.
5. After changing code: click the **reload** icon on the extension card, then refresh Instagram.

## Install on iPhone (no Mac, no iCloud needed)

1. Install **Userscripts** (free, App Store) and open it once.
2. Settings → Apps → Safari → Extensions → **Userscripts** → on, and set its permission to
   **All Websites** (Always Allow). Allowing only instagram.com is not enough: the install prompt
   in step 4 then doesn't appear on the GitHub link.
3. In Safari, open the install link:
   **https://raw.githubusercontent.com/leonardoneirotti/instagram-clean/main/dist/instagram-clean.user.js**
4. Tap the page menu next to the address bar → **Userscripts** → follow the install prompt.
5. Open https://www.instagram.com in Safari.

**Updates:** the script's `@updateURL` points to `dist/instagram-clean.meta.js`. Userscripts checks
it periodically and shows newer versions in its popup. If an update doesn't show up, open the
install link again.

## Development (Windows)

```powershell
npm install      # dev tools only (Playwright for research); also enables the git hook
npm run build    # rebuild dist/ (the iPhone userscript) from extension/
npm test         # URL-rule unit tests
```
`dist/` is committed because the iPhone installs from it. A pre-commit hook (and CI) refuses a
commit when `dist/` is out of date: run `npm run build` and `git add dist/`.

## Project structure

| Folder | Contents |
|---|---|
| `docs/` | Project vision & roadmap, feasibility report, decisions |
| `extension/` | Desktop extension source (the shared code lives in `extension/src/shared/`) |
| `userscript/` + `scripts/` | iPhone userscript header, build and dist check |
| `dist/` | Built userscript (`.user.js`) and its update header (`.meta.js`) |
| `tests/` | Manual test log and unit tests |
| `tools/` | Research helpers (DevTools probe, Playwright research browser) |

## License
MIT — see `LICENSE`.
