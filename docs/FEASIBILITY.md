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
| Reels tab on profiles (`/<user>/reels/`) | Desktop / Mobile | **to verify** | | |
| Reels shared in DMs | Desktop / Mobile | **to verify** | | |
| Direct URL `/reels/`, `/reel/<id>/` | Both | `REELS_PATH_PATTERNS` → redirect home **to verify** | | |

## 2. Reels vs ordinary video posts
Candidate signals (all **to verify**):
- Permalink: `/reel/<id>/` vs `/p/<id>/`.
- Icons: svg `aria-label` on the post or Explore tile (e.g. "Reel", "Clip").
- Labels: "Reels", "Suggested reels", "Original audio".
- Shape: vertical 9:16 video vs square/4:5.

**Open question for the owner (product decision):** since 2022 Instagram has reportedly
published most new videos as Reels (**to verify**). In that case, a video posted by
someone you follow may itself be a "Reel". We need to decide what to hide:
- (a) everything with a `/reel/` link, or
- (b) only Reels *surfaces*: the Reels tab, suggested/recommended reels from accounts you
  don't follow, and the Explore Reels. Videos from followed accounts in the feed stay.

The current skeleton redirects every `/reel/<id>/` URL to home. This means option (a)
for direct links, so clicking a video from a friend whose link is `/reel/…` would bounce you
to home. Revisit this after the findings.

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
