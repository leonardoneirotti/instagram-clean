# Start here

> Historical: this was the very first setup note and prompt (2026-12-07). The iPhone route has
> since changed: no iCloud, the userscript is installed from GitHub (see README).

1. Extract this zip into Downloads → you get `Downloads\instagram-clean\instagram-clean`
   (the owner's working copy lives there; it is the only copy).
2. Open a terminal (PowerShell) in that folder:
   ```powershell
   cd $HOME\Downloads\instagram-clean\instagram-clean
   claude
   ```
3. Paste the prompt below into Claude Code.

---

## First prompt for Claude Code (copy everything below)

```
Read CLAUDE.md and docs/PROJECT_VISION.md first. They are the source of truth for this project.

Context: I'm on Windows, I'm a beginner with this kind of development, and my phone is an iPhone. I do NOT have a Mac and won't use one. The plan is: a Chrome/Edge extension on the PC, and on the iPhone the same code as a userscript (dist/instagram-clean.user.js, built by scripts/build-userscript.js) run in Safari by the free "Userscripts" app, with the file synced through iCloud Drive (iCloud for Windows). The folder already contains a Phase 1 skeleton: a Chrome Manifest V3 extension in extension/ (manifest.json, shared selectors.js and filter.js, content.js, hide-reels.css) that currently only hides the Reels link in the sidebar. Nothing has been tested yet.

Please do the following, in order, and explain each command before asking me to run it:

1. Inspect the environment: check whether git, node and the GitHub CLI (gh) are installed, and whether iCloud for Windows / an iCloud Drive folder exists. Tell me what's missing and how to install it on Windows.
2. Initialise a git repository here and make a first commit "chore: initial project scaffold". Do not create the GitHub repo yet — ask me first.
3. Review the skeleton code in extension/ and scripts/build-userscript.js and tell me if anything is wrong or would fail. Fix only real problems. Then run the build script once and show me the generated userscript.
4. Walk me step by step through loading the extension in Chrome via "Load unpacked", and tell me what I should see on instagram.com and in the DevTools console.
5. Start Phase 0: give me a precise checklist of what I need to inspect on instagram.com with DevTools — both the desktop layout and the mobile layout (DevTools device mode, iPhone size) — to identify Reels-specific elements and to tell Reels apart from ordinary video posts. I will paste back what I find (HTML snippets, URLs). Use my findings to fill in docs/FEASIBILITY.md.
6. Also for Phase 0: give me a short checklist to try on my iPhone in Safari (what instagram.com offers on mobile web: feed, Stories, DMs, posting) and the steps to install the Userscripts app and point it to my iCloud Drive folder. Record my answers in docs/FEASIBILITY.md and mark anything not verified as "to verify".

Do not move to Phase 2 until I confirm Phase 0 is complete. At the end of the session update the "Current status" section of CLAUDE.md and commit.
```
