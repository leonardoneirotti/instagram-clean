// Instagram Clean — selectors
// All Instagram-specific selectors live HERE so they can be updated in one place
// when Instagram changes its website (Phase 7 maintenance).
// Shared between desktop (Chrome/Edge) and the iPhone userscript (built by
// scripts/build-userscript.js). Must cover desktop AND mobile web layouts.
//
// SCOPE RULE (decided 2026-12-07, see docs/DECISIONS.md):
// hide Reels *surfaces* only. Never hide a post just because its link is /reel/<id>/:
// videos from accounts the owner follows must stay visible and openable.

(function (global) {
  const SELECTORS = {
    // Reels tab in the main navigation (desktop sidebar / mobile bottom bar).
    reelsNavLinks: [
      'a[href="/reels/"]', // TODO(phase-0): verify on desktop + mobile web
    ],

    // "Reels" tab on profile pages (/<username>/reels/).
    profileReelsTab: [
      'a[href$="/reels/"]', // TODO(phase-0): verify on desktop + mobile web
    ],

    // "Suggested reels" from accounts the owner does NOT follow (home feed).
    // Empty on purpose: research in Phase 0 before adding anything.
    suggestedReels: [],

    // Reels inside Explore.
    // Empty on purpose: research in Phase 0 before adding anything.
    exploreReels: [],
  };

  // URL paths that are redirected to home. ONLY the Reels tab (/reels/ and the
  // /reels/<id>/ URLs it shows while scrolling). Single-reel links /reel/<id>/ are
  // deliberately NOT matched. TODO(phase-0): verify that a followed account's video
  // never opens under /reels/<id>/.
  const REELS_PATH_PATTERNS = [/^\/reels\//];

  global.IGClean = global.IGClean || {};
  global.IGClean.SELECTORS = SELECTORS;
  global.IGClean.REELS_PATH_PATTERNS = REELS_PATH_PATTERNS;
})(typeof window !== "undefined" ? window : globalThis);
