# Phase 0 — Feasibility Report

Fill this in during Phase 0. Nothing here is validated yet.

## 1. Instagram Web — Reels surfaces found
| Surface | Where | How to identify (selector / URL / attribute) | Tested on | Result |
|---|---|---|---|---|
| Reels tab in sidebar | Desktop nav | `a[href="/reels/"]` (to verify) | | |
| Reels in home feed | | | | |
| Suggested reels | | | | |
| Reels in Explore | | | | |
| Reels tab on profiles | | | | |
| Reels in DMs (shared) | | | | |

## 2. Reels vs ordinary video posts
How can they be told apart reliably? (URL `/reel/` vs `/p/`, aspect ratio, labels, …)

## 3. Chrome Manifest V3
Confirmed capabilities and limits.

## 4. instagram.com in iPhone Safari
- Feed, Stories, DMs, posting, notifications — what works on mobile web?
- Mobile web layout: where do Reels appear (bottom tab bar, feed, Explore, profile)?

## 5. Userscripts app (iPhone route — decided, no Mac)
- Does the generated `instagram-clean.user.js` run at document-start on instagram.com?
- Does the iCloud Drive folder sync reliably from Windows to the iPhone?
- Any differences vs the Chrome extension behaviour?

## 6. Daily-use check
- Is Safari (or a Home Screen shortcut) good enough to replace the official app?

## 7. Risks
| Risk | Impact | Mitigation |
|---|---|---|
| Instagram changes class names/DOM | Filters break | Selectors centralised, prefer URLs/attributes over class names |
| | | |

## 8. Validated architecture proposal
(to write at the end of Phase 0)
