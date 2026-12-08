# Instagram Clean

Use your real Instagram account on the web — **without Reels**.

Not a new social network, not a clone: a small browser extension that hides Reels
surfaces on instagram.com while keeping posts, Stories, DMs, profiles, likes and comments.

- **Desktop:** Chrome / Edge extension (Manifest V3)
- **iPhone:** the same code as a userscript, run in Safari by the free Userscripts app (no Mac needed)
- **Privacy:** no data collection, no accounts, no network requests. It never sees your password.

> **Status: v0.4.0.** Tested in Chromium (desktop and iPhone layout, English and Italian) and on a
> real iPhone (iOS 18.7.8, Safari + Userscripts). Details: [`tests/TEST_LOG.md`](tests/TEST_LOG.md).

## What it does

| Hidden or redirected | Kept |
|---|---|
| Reels tab in the sidebar / bottom bar (no empty gap) | Posts, photos and carousels from people you follow |
| The **"For you"** feed: home always opens **Following** | Videos and reels **from people you follow** (they open as a normal post) |
| `instagram.com/reels/` and audio pages → home | Stories, Direct Messages, profiles, search |
| The endless Reels viewer: a reel link opens as a single post (`/p/<id>/`) | Likes, comments, posting |
| Reels in Explore (the remaining photos close up, no holes) | Explore photos and carousels |
| The Reels tab on profiles | The "Favorites" feed (accounts you picked) |
| Suggested reels from accounts you don't follow | |

### iPhone: closer to the native app (v0.4.0)

On a phone (touch screen only; the desktop never changes) it also:
- removes the **"Use the app"** bar and Instagram's tag that makes Safari show an "Open in the App Store" banner;
- colours Safari's toolbar area like the page, in **light and dark mode** (Instagram already follows the phone's mode);
- removes the grey flash when tapping, and the long-press menu on the tab bar icons.

Posts were already edge to edge and the tab bar already fixed and safe-area aware, so they are
left as Instagram draws them. **To turn this off:** set `enabled: false` in `POLISH` in
`extension/src/shared/selectors.js`, then rebuild (rules in `extension/styles/app-polish.css`).

## Install on Windows (Chrome or Edge)

You don't need to install anything else. Node.js is only needed for development.

1. **Get the code.** On the [GitHub page](https://github.com/leonardoneirotti/instagram-clean) click
   **Code → Download ZIP**, then unzip it (right-click → *Extract All*). Or, with git:
   `git clone https://github.com/leonardoneirotti/instagram-clean.git`
2. Open `chrome://extensions` (or `edge://extensions`).
3. Turn on **Developer mode** (top right in Chrome, left sidebar in Edge).
4. Click **Load unpacked** and select the **`extension`** folder inside the project folder.
5. Open https://www.instagram.com. The Reels link in the sidebar should be gone.

**Updating the desktop version:** download the new ZIP and unzip it over the old folder (or run
`git pull`), then click the **reload** icon ⟳ on the extension card and refresh Instagram.
Keep the folder: Chrome loads the extension from it.

## Install on iPhone (no Mac, no iCloud)

1. Install **Userscripts** (free, App Store) and open it once.
2. Settings → Apps → Safari → Extensions → **Userscripts** → on, and set its permission to
   **All Websites** (Always Allow). Allowing only instagram.com is not enough: the install prompt
   in step 4 then doesn't appear on the GitHub link.
3. In Safari, open the install link:
   **https://raw.githubusercontent.com/leonardoneirotti/instagram-clean/main/dist/instagram-clean.user.js**
4. Tap the page menu next to the address bar (**AA**) → **Userscripts** → follow the install prompt.
5. Open https://www.instagram.com in Safari and log in as usual.

**Quick check:** home opens on Following · the bottom bar has 4 icons (no Reels) · a friend's reel
plays · `instagram.com/reels/` goes home · no Reels tab on profiles, Explore shows photos only.

**Updating the iPhone version:** automatic. Userscripts checks the script's update link
(`dist/instagram-clean.meta.js`) now and then and offers newer versions under **AA → Userscripts**
(confirmed working on 2026-12-08, v0.3.0 → v0.3.1). To see which version you have, open the
script in the Userscripts app and look for the `@version` line. If an update doesn't arrive, open
the install link again (steps 3–4).

## Known limitations

- **Only Instagram in a browser.** The Instagram app is not changed. On the iPhone use
  instagram.com in Safari.
- **No Home Screen icon.** Instagram declares itself a web app, so an "Add to Home Screen" icon opens
  it outside Safari, where Safari extensions (and so Userscripts) don't run: Reels come back there.
  Use Safari itself (a Safari bookmark or Favorite is fine). On iOS 26 you can switch **Open as Web
  App** off when adding the icon, so it opens in Safari. Not tested on a real iPhone.
- **Suggested photos and ads stay** in the rare case they appear. Only suggested *reels* are hidden.
  The Following feed showed no suggestions or ads in testing.
- **Reels from people you follow stay on purpose.** On a profile, the Reels tab is hidden, but
  video posts still show in the main grid.
- **Instagram changes its website** from time to time. When it does, a Reels surface may come back
  or something may get hidden by mistake until the selectors are updated (see Troubleshooting).
- **Languages:** tested in English and Italian. The main detection does not depend on the
  language, but the backup text matching covers only these two.
- **Not tested yet:** Microsoft Edge (same engine as Chrome), the Favorites feed, likes and
  comments (testing was read-only).
- The Explore page keeps its own "For you / Not personalized" header. It belongs to Explore,
  not to the home feed.

## Troubleshooting

| Problem | What to do |
|---|---|
| iPhone: no install prompt on the GitHub link | Set the Userscripts permission to **All Websites** (Settings → Apps → Safari → Extensions → Userscripts). |
| iPhone: Reels are back / nothing is hidden | **AA → Userscripts**: the extension must be allowed and *Instagram Clean* switched on. Then reload the page. In the Userscripts app, check the script is enabled. |
| iPhone: the update doesn't arrive | Check `@version` in the Userscripts app and compare with [`dist/instagram-clean.meta.js`](dist/instagram-clean.meta.js). If it's older, open the install link again. |
| Desktop: nothing is hidden | On `chrome://extensions`, check *Instagram Clean* is **on**, click ⟳ reload, then refresh Instagram. If the card shows an **Errors** button, open it and copy the message. |
| iPhone: the "Use the app" bar or an App Store banner is back | Instagram may have changed the bar. Tell us the exact text and page in an issue. Safari's own banner can be closed with its ✕. |
| Desktop: the extension disappeared | The project folder was moved or deleted. **Load unpacked** again from its new place. |
| A Reels surface came back, or a normal post is hidden | Instagram probably changed its website. Switch the extension/script off and reload to confirm, then [open an issue](https://github.com/leonardoneirotti/instagram-clean/issues) saying which page and device. Don't include usernames or screenshots of other people's posts. |
| Instagram shows a blank page or keeps reloading | Switch the extension/script off and reload. If it works without it, open an issue. |

**For developers:** set `DEBUG = true` in `extension/src/content/content.js` to log every redirect
and hidden post to the browser console (`[Instagram Clean] …`). All Instagram-specific selectors and
URL rules are in `extension/src/shared/selectors.js` and its CSS twin
`extension/styles/hide-reels.css`. For example, `HOME.allowed` there decides which home feeds are kept.

## Development (Windows)

Needs [Node.js](https://nodejs.org) (LTS) and git.

```powershell
npm install      # dev tools only (Playwright for research); also enables the git hook
npm run build    # rebuild dist/ (the iPhone userscript) from extension/
npm test         # URL-rule unit tests
npm run check    # is dist/ up to date?
```
`dist/` is committed because the iPhone installs from it. A pre-commit hook (and CI) refuses a
commit when `dist/` is out of date: run `npm run build` and `git add dist/`.

**Releasing:** bump `version` in `extension/manifest.json` (and `package.json`), run
`npm run build`, commit and push. The iPhone only sees an update when the version number goes up.

## Project structure

| Folder | Contents |
|---|---|
| `docs/` | Project vision & roadmap, feasibility report, decisions log |
| `extension/` | Desktop extension source (shared code in `extension/src/shared/`) |
| `userscript/` + `scripts/` | iPhone userscript header, build and dist check |
| `dist/` | Built userscript (`.user.js`) and its update header (`.meta.js`) |
| `tests/` | Manual test log and unit tests |
| `tools/` | Research helpers (DevTools probe, Playwright research browser) |

## License
MIT — see [`LICENSE`](LICENSE).
