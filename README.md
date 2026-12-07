# Instagram Clean

Use your real Instagram account on the web — **without Reels**.

Not a new social network, not a clone: a small browser extension that hides Reels
surfaces on instagram.com while keeping posts, Stories, DMs, profiles, likes and comments.

- Desktop: Chrome / Edge extension (Manifest V3)
- iPhone: same code as a userscript, run in Safari by the free Userscripts app (no Mac needed)
- Privacy: no data collection, no credentials, no network requests.

> Status: v0.2.0, tested in Chromium (desktop and iPhone emulation); real-iPhone testing in progress.
> It hides the Reels tab (sidebar and bottom bar), the Reels tab on profiles, reels in Explore and
> suggested reels from accounts you don't follow. Home opens your **Following** feed. Videos from
> people you follow stay: a Reels link (`/reels/<id>/`, `/reel/<id>/`) opens as a normal post
> (`/p/<id>/`) instead of the endless Reels viewer. See `tests/TEST_LOG.md`.

## Install on Windows (Chrome or Edge) — developer mode

1. Open `chrome://extensions` (or `edge://extensions`).
2. Turn on **Developer mode** (top right in Chrome, left sidebar in Edge).
3. Click **Load unpacked** and select the `extension` folder of this repo.
4. Open https://www.instagram.com — the Reels link in the sidebar should be gone.
5. After changing code: click the **reload** icon on the extension card, then refresh Instagram.

## Install on iPhone (no Mac needed)

1. On the PC, build the userscript: `node scripts/build-userscript.js`
   → creates `dist/instagram-clean.user.js`.
2. Copy that file to a folder in **iCloud Drive** (e.g. `iCloud Drive\Userscripts`)
   using iCloud for Windows. Tip: set `ICLOUD_USERSCRIPTS_DIR` and the build script copies it for you.
3. On the iPhone, install **Userscripts** (free, App Store) and open it once:
   set its scripts directory to that iCloud Drive folder.
4. Settings → Apps → Safari → Extensions → Userscripts → turn on, allow **instagram.com**.
5. Open https://www.instagram.com in Safari. Optional: Share → Add to Home Screen.

## Project structure

| Folder | Contents |
|---|---|
| `docs/` | Project vision & roadmap, feasibility report, decisions |
| `extension/` | Desktop extension source |
| `userscript/` + `scripts/` | iPhone userscript header and build script |
| `tests/` | Manual test checklist and results |

## License
MIT — see `LICENSE`.
