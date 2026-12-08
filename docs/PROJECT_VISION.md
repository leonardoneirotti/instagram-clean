> **Current source of truth.** Updated 2026-12-07: iPhone route changed to the Userscripts app (no Mac needed). Updated 2026-12-08: the userscript is delivered from the public GitHub repo (raw link + `@updateURL`), not iCloud. `Project_Vision_and_Roadmap.docx` is the original version.

**INSTAGRAM  
CLEAN**

Project Vision & Development Roadmap

*A personal way to use the real Instagram experience — without Reels.*

| **Project type**            | Personal open-source software |
|-----------------------------|-------------------------------|
| **Development environment** | Windows PC + Claude Code      |
| **Primary mobile device**   | iPhone                        |
| **Repository name**         | instagram-clean               |

# 1. Project Vision

The goal is to create a personalised way of using the existing Instagram
platform without Reels. This is not a new social network, an account
migration project, or an attempt to recreate Instagram's backend.

**Core objective:** keep the user's existing Instagram account, social
connections and everyday functionality, while removing the Reels
experience that consumes too much time.

The project is intended for personal use. Its source code will be
published on GitHub so it can be maintained, modified and reused by the
owner.

# 2. Functional Requirements

## Features to preserve

- Existing Instagram account and normal authentication.

- Photo posts and carousel posts.

- Stories.

- Direct Messages.

- User profiles, followers and following.

- Likes and comments.

- Normal Instagram navigation and other standard functionality where
  possible.

- Ordinary video posts where they can be distinguished from Reels.

## Features to remove or suppress

- Reels tab and Reels-specific navigation entry.

- Reels recommendations and Reels surfaces in the feed.

- Direct navigation to Reels wherever technically feasible.

**Important distinction:** do not indiscriminately hide every video. The
goal is to suppress Reels specifically, while preserving normal video
posts whenever possible.

# 3. Technical Approach

Use a modular architecture that shares as much filtering logic as
practical between desktop and iPhone. The exact implementation must be
validated during the feasibility phase rather than assumed in advance.

## Desktop

- A browser extension for Chromium-based browsers (Chrome and Edge) that
  works on Instagram Web.

- JavaScript content scripts and CSS for identifying and hiding
  Reels-related interface elements.

- Chrome Extension Manifest V3, subject to compatibility checks.

## iPhone (no Mac required)

- Do **not** build a custom iOS app or Safari Web Extension (that would
  require macOS/Xcode and Apple signing, which the owner does not have).

- Instead, generate a single userscript file (`instagram-clean.user.js`)
  on the PC from the same shared JavaScript and CSS used by the desktop
  extension.

- Run it on iPhone with the free, open-source **Userscripts** app
  (App Store), which is itself a Safari extension that runs user
  JavaScript/CSS on chosen websites.

- Deliver the file to the iPhone from the public GitHub repo (open its raw link in Safari; updates via `@updateURL`),
  so updates made on the PC reach the phone automatically.

- Test on the actual iPhone and current iOS/Safari versions.

## Development constraints and principles

- Perform primary coding and project management from Windows using
  Claude Code.

- Avoid unnecessary backend services, databases and infrastructure.

- Do not store Instagram credentials or collect/transmit personal
  Instagram data.

- Do not bypass Instagram authentication, access controls or security
  mechanisms.

- Prefer official browser-extension APIs and normal Instagram Web
  access.

- Keep the code modular, minimal and maintainable.

> *Platform decision: a PWA cannot inject scripts into Instagram pages,
> and a custom Safari Web Extension would require macOS/Xcode and Apple
> signing. The project therefore uses the Userscripts app on iPhone. All
> development stays on Windows.*

# 4. Development Phases

## Phase 0 — Technical Research & Feasibility

**Objective:** Validate the architecture before substantial
implementation.

- Inspect Instagram Web behaviour and identify Reels-specific interface
  elements.

- Determine whether Reels can be hidden without suppressing ordinary
  video posts.

- Research Chrome Extension Manifest V3 capabilities.

- Check what instagram.com offers in iPhone Safari (feed, Stories, DMs,
  posting) and confirm the Userscripts app runs scripts there.

**Deliverable: feasibility report, risks and validated architecture
proposal.**

## Phase 1 — Project Foundation

**Objective:** Set up the repository and a minimal extension that can be
loaded locally.

- Create the public GitHub repository: instagram-clean.

- Set up project folders, source control and basic documentation.

- Create the initial Chromium extension and configure its manifest.

- Add a basic content script and a repeatable local development
  workflow.

**Deliverable: a minimal extension loadable in Chrome or Edge.**

## Phase 2 — Instagram Desktop Filtering

**Objective:** Suppress Reels on Instagram Web while preserving normal
functionality.

- Identify Reels navigation elements and hide them.

- Identify Reels-specific feed cards and recommendation surfaces.

- Avoid hiding ordinary video posts where possible.

- Handle dynamically loaded content and client-side navigation.

- Check that Stories, profiles and Direct Messages remain usable.

**Deliverable: first functional Instagram Clean desktop extension.**

## Phase 3 — Testing & Reliability

**Objective:** Check behaviour across the main Instagram surfaces and
common navigation paths.

- Test homepage and Following feed.

- Test Stories, profiles, search results and Direct Messages.

- Test ordinary video posts and Reels recommendations.

- Test refreshes, dynamic loading and navigation without full page
  reloads.

- Record false positives, missed Reels and known limitations.

**Deliverable: stable desktop version with documented test results.**

## Phase 4 — Userscript Build

**Objective:** Produce the iPhone version from the shared code, on
Windows.

- Make `scripts/build-userscript.js` generate
  `dist/instagram-clean.user.js` from the shared selectors, filter logic
  and CSS.

- Add mobile-web selectors (instagram.com on a phone has a different
  layout: bottom tab bar instead of sidebar).

- Commit the built file to the repo (`dist/`) so the iPhone can install it from GitHub; previously: copy it to the iCloud Drive folder used by
  Userscripts.

**Deliverable: a userscript that works when tested in a desktop browser
with mobile emulation (DevTools device mode).**

## Phase 5 — iPhone Setup & Testing

**Objective:** Run Instagram Clean in Safari on the iPhone.

- Install the Userscripts app and install the script from its raw GitHub link (previously: set its scripts folder to the iCloud
  Drive folder.

- Enable the Userscripts extension in Safari for instagram.com.

- Open Instagram in Safari (optionally add it to the Home Screen) and
  test the filtering behaviour.

- Verify that Reels are suppressed and normal Instagram functions still
  work.

- Document any differences from the desktop experience.

**Deliverable: Instagram Clean working on the owner's iPhone, without a
Mac.**

## Phase 6 — GitHub Documentation

**Objective:** Make the project reproducible and easy for the owner to
reinstall.

- Publish organised source code and a clear README.

- Document Windows setup and desktop installation.

- Document iPhone setup (Userscripts app + raw GitHub install link).

- Explain known limitations, troubleshooting and update steps.

**Deliverable: public GitHub repository with complete setup
documentation.**

## Phase 7 — Maintenance

**Objective:** Keep the project working as Instagram changes its
website.

- Review breakages after relevant Instagram interface changes.

- Update selectors and filtering logic when necessary.

- Retest desktop and iPhone behaviour.

- Keep dependencies limited and documentation current.

**Deliverable: maintainable personal open-source project.**

# 5. Design Principles

1.  Instagram remains Instagram: do not recreate its backend or social
    network.

2.  Remove distractions, not functionality: target Reels specifically.

3.  Privacy first: no credential collection, analytics or unnecessary
    data storage.

4.  Minimalism: avoid unnecessary features, dependencies and
    infrastructure.

5.  Maintainability: keep filtering logic modular and easy to update.

6.  Cross-platform: reuse code where practical, but validate each
    platform independently.

7.  Evidence-based implementation: do not claim a feature works until it
    has been tested.

# 6. Definition of Success

The project is successful when:

- The user can access their original Instagram account through the
  supported browser experience.

- Existing followers, following relationships and social connections
  remain unchanged.

- Photo posts, Stories, Direct Messages, profiles, likes and comments
  remain usable.

- Reels are no longer part of the user's normal browsing experience to
  the extent technically possible.

- The solution works on Windows desktop and has a viable iPhone
  implementation.

- The source code and installation instructions are maintained in
  GitHub.

- The official Instagram iPhone app is no longer necessary for the
  user's normal browsing workflow.

# 7. Instructions for Claude Code

Treat this document as the project's source of truth. Work through the
phases sequentially.

## Before implementation

- Inspect the existing environment, repository and available tools.

- Explain platform limitations and identify dependencies before choosing
  an architecture.

- Do not assume iOS builds can be performed natively on Windows.

- Validate the technical approach in Phase 0 before building the full
  extension.

## During implementation

- Explain commands before asking the user to run them.

- Prefer complete, testable implementations over disconnected snippets.

- Keep the project beginner-friendly and document important decisions.

- Commit logical milestones to Git and keep the repository organised.

- Update documentation as the project evolves.

- Do not proceed to a later phase while critical requirements of the
  current phase remain unvalidated.

**THE MISSION**

**The mission is not to build another Instagram. The mission is to make
the existing Instagram experience distraction-free.**
