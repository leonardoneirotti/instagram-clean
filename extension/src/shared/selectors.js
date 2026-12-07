// Instagram Clean — selectors
// All Instagram-specific selectors live HERE so they can be updated in one place
// when Instagram changes its website (Phase 7 maintenance).
// Shared between desktop (Chrome/Edge) and the future iPhone Safari extension.

(function (global) {
  const SELECTORS = {
    // Links that lead to the Reels tab / Reels pages.
    // Verified in Phase 0 / Phase 2 — mark each entry once tested.
    reelsNavLinks: [
      'a[href="/reels/"]', // TODO(phase-0): verify on desktop + mobile web
    ],

    // Feed cards that are Reels (NOT ordinary video posts).
    // Left empty on purpose: must be researched in Phase 0 before adding anything.
    reelsFeedCards: [],

    // Recommendation surfaces ("Suggested reels", etc.).
    reelsRecommendations: [],
  };

  // URL paths that belong to Reels. Used to redirect direct navigation.
  const REELS_PATH_PATTERNS = [/^\/reels?\//];

  global.IGClean = global.IGClean || {};
  global.IGClean.SELECTORS = SELECTORS;
  global.IGClean.REELS_PATH_PATTERNS = REELS_PATH_PATTERNS;
})(typeof window !== "undefined" ? window : globalThis);
