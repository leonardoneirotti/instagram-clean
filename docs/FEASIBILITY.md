# Phase 0 — Feasibility Report

Status legend: ✅ verified (with date) · ❌ verified not working · **to verify** = not tested yet.
Nothing in this report counts as validated unless it is marked ✅.

Research helper: `tools/phase0-probe.js` (paste into the DevTools console; read-only).

## 0. Development environment (checked 2026-12-07)
| Item | Status |
|---|---|
| Windows 11 Pro | ✅ |
| git 2.56.0 | ✅ installed |
| Node.js v24.20.0 | ✅ installed |
| GitHub CLI 2.103.3 | ✅ installed, logged in |
| Chrome | ✅ installed (`C:\Program Files (x86)\Google\Chrome`) |
| Edge | ✅ installed |
| iCloud for Windows / `%USERPROFILE%\iCloudDrive` | ❌ not found: must be installed |
| `node scripts/build-userscript.js` | ✅ builds `dist/instagram-clean.user.js`, syntax check passes |
| Extension loads in Chrome without errors | **to verify** |

## 1. Instagram Web — Reels surfaces found
| Surface | Layout | How to identify (selector / URL / attribute) | Tested on | Result |
|---|---|---|---|---|
| Reels tab in sidebar | Desktop | `a[href="/reels/"]` **to verify** | | |
| Reels tab in bottom tab bar | Mobile web | **to verify** | | |
| Reels in home feed | Desktop / Mobile | **to verify** | | |
| "Suggested reels" block | Desktop / Mobile | **to verify** | | |
| Reels in Explore grid | Desktop / Mobile | **to verify** | | |
| Reels tab on profiles (`/<user>/reels/`) | Desktop / Mobile | `a[href$="/reels/"]` **to verify** | | |
| Reels shared in DMs | Desktop / Mobile | Out of scope (shared by people you know); keep **to verify** what they look like | | |
| Direct URL `/reels/` (Reels tab) | Both | `REELS_PATH_PATTERNS` = `^/reels/` → redirect home **to verify** | | |
| Single reel `/reel/<id>/` | Both | Deliberately NOT redirected (decision 2026-12-07) | | |

## 2. Reels vs ordinary video posts
Candidate signals (all **to verify**):
- Permalink: `/reel/<id>/` vs `/p/<id>/`.
- Icons: svg `aria-label` on the post or Explore tile (e.g. "Reel", "Clip").
- Labels: "Reels", "Suggested reels", "Original audio".
- Shape: vertical 9:16 video vs square/4:5.

Since 2022 Instagram has reportedly published most new videos as Reels (**to verify**),
so a video from someone you follow may itself be a "Reel".

**Decision (owner, 2026-12-07): option (b).** Hide only Reels *surfaces*: the Reels
nav link, suggested reels from accounts you don't follow, Reels in Explore, and the Reels tab
on profiles. Posts are never hidden just for having a `/reel/` link. Only the Reels tab URL
(`/reels/`) is redirected; `/reel/<id>/` is not.

What Phase 0 must therefore find: how a **suggested** reel (non-followed account) differs from
a reel/video by a **followed** account in the feed (e.g. a "Suggested for you" label, a
"Follow" button on the card, a separate carousel block). Also verify that a followed
account's video never opens under `/reels/<id>/`.

## 3. Chrome Manifest V3
From Chrome documentation. In-practice behaviour is **to verify** by loading the extension.
- Content scripts declared in `manifest.json` need no extra permissions. Chrome shows the
  install-time warning "Read and change your data on www.instagram.com".
- `run_at: document_start` with `css` injects the stylesheet before the page renders, so
  CSS hiding applies with no flash.
- No background service worker is needed. MV3 forbids remotely hosted code; we have none.
- Instagram is a single-page app. In-app navigation to `/reels/` does not reload the page, so
  network-level blocking (`declarativeNetRequest`) alone would not catch it. The content
  script watches the DOM/URL instead. (`declarativeNetRequest` could be added later for
  full-page loads. It's optional.)

## 4. instagram.com in iPhone Safari
| Feature | Works on mobile web? | Notes |
|---|---|---|
| Log in | **to verify** | |
| Home feed (photos, carousels) | **to verify** | |
| Ordinary video posts play | **to verify** | |
| Stories: view | **to verify** | |
| Stories: post | **to verify** | |
| Direct Messages: read/send | **to verify** | |
| Post a photo | **to verify** | |
| Likes & comments | **to verify** | |
| Notifications | **to verify** | |
| "Open in app" banners/nags | **to verify** | |

Mobile web layout, where Reels appear (bottom bar, feed, Explore, profile): **to verify**.

## 5. Userscripts app (iPhone route: decided, no Mac)
| Question | Status |
|---|---|
| Userscripts app installed, directory set to iCloud Drive folder | **to verify** |
| iCloud Drive syncs the file from Windows to iPhone | **to verify** |
| Script listed and enabled for instagram.com in Safari | **to verify** |
| Runs at document-start (Reels tab hidden with no flash) | **to verify** |
| Still runs when Instagram is opened from a Home Screen icon | **to verify** (risk: Home Screen web apps may not run Safari extensions) |
| Differences vs Chrome extension | **to verify** |

## 6. Daily-use check
- Is Safari (or a Home Screen shortcut) good enough to replace the official app? **to verify**

## 7. Risks
| Risk | Impact | Mitigation |
|---|---|---|
| Instagram changes class names/DOM | Filters break | Selectors centralised; prefer URLs/attributes/aria-labels over class names |
| Most new videos are Reels | Hiding "all reels" could hide friends' videos | Owner decides scope (section 2); target surfaces, not single videos |
| Instagram UI language (e.g. Italian) | Text-based selectors break when the language changes | Prefer `href` and structure over visible text; if text is unavoidable, list every language used |
| Home Screen web app doesn't run Userscripts | iPhone shortcut shows Reels | Open via Safari, or add the shortcut with "Open as Web App" off (**to verify**) |
| iCloud file not downloaded on iPhone | Old/no script runs | In Files app, keep the Userscripts folder downloaded |
| Mobile web lacks features (posting, DMs…) | Can't fully replace the app | Record in section 4; accept or keep the app for rare tasks |

## 8. Validated architecture proposal
(to write at the end of Phase 0, once sections 1–5 are filled in)
