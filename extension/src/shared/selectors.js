// Instagram Clean — selectors, URL rules and UI strings
// All Instagram-specific selectors live HERE so they can be updated in one place
// when Instagram changes its website (Phase 7 maintenance).
// Shared between desktop (Chrome/Edge) and the iPhone userscript (built by
// scripts/build-userscript.js). Must cover desktop AND mobile web layouts.
// CSS twin: extension/styles/hide-reels.css (keep both in sync).
//
// SCOPE RULE (decided 2026-12-07, see docs/DECISIONS.md):
// hide Reels *surfaces* only. Never hide a post from an account the owner follows.
// Evidence for every rule: docs/FEASIBILITY.md (Phase 0, 2026-12-07).
// Instagram's class names are obfuscated: never use them. Use href, role, aria-*.

(function (global) {
  const SELECTORS = {
    // Reels tab in the main navigation (desktop sidebar + mobile bottom bar).
    // The whole "slot" around the link is hidden too, so no gap remains (filter.js).
    reelsNavLinks: ['a[href="/reels/"]'],

    // "Reels" tab on profile pages (/<username>/reels/).
    profileReelsTab: ['a[href$="/reels/"]'],
  };

  // Reels tiles in the Explore grid. Applied only while on the Explore page
  // (<html data-igclean-page="explore">, set by filter.js); CSS twin in hide-reels.css.
  // aria-label "Reel" is the same in English and Italian (checked 2026-12-07).
  // Mobile tiles have no <video>, so the icon is the only marker there.
  const EXPLORE_REEL_TILES = ['a[href^="/p/"]:has(svg[aria-label="Reel"])', 'a[href^="/p/"]:has(video)'];

  // Every Explore tile. Structure (desktop and mobile, 2026-12-08): container → rows → cells,
  // each cell wrapping one tile. filter.js marks them (data-igclean-grid/-row/-cell) and the
  // CSS twin re-flows the remaining photos into one 3-column grid, so hidden reels leave no gaps.
  const EXPLORE_TILE = 'main a[href^="/p/"]';

  // "For you" feed controls (removed, owner decision 2026-12-08). CSS twin only:
  // desktop: the For you / Following tab bar (the only [role="tablist"] on the home page);
  // mobile: the back arrow of the "‹ Following" header, a link to /?variant=home.
  const FOR_YOU_UI = ['html[data-igclean-page="home"] [role="tablist"]', 'a[href="/?variant=home"] svg'];

  // Pages where page-scoped rules apply (value of <html data-igclean-page>).
  const PAGES = [
    { name: "explore", pattern: /^\/explore\/?$/ },
    { name: "home", pattern: /^\/$/ },
  ];

  // Feed posts.
  const FEED = {
    post: "article",
    // A post is a reel if it contains one of these. Desktop: the video is wrapped in
    // a /reels/<id>/ link. Mobile: the permalink is /<user>/reel/<id>/.
    reelMarkers: ['a[href^="/reels/"]:not([href^="/reels/audio/"])', 'a[href*="/reel/"]'],
    // The post's "More options" button (structural: no text needed).
    moreOptionsButton: '[role="button"][aria-haspopup="dialog"]',
    // Candidate buttons in the post header. The Follow button is the only header button
    // with text and no icon/image/menu: that is the language-independent marker.
    headerButtons: '[role="button"]:not([aria-haspopup]), button:not([aria-haspopup])',
    headerButtonExclude: "svg, img, canvas, video",
    // The header is the top strip of the post (px from the post's top edge).
    headerMaxOffset: 90,
  };

  // Visible UI text, used only as a second signal next to the structural one.
  // Add a line here for every language the owner uses.
  const TEXT = {
    followButton: ["Follow", "Segui"], // en, it
    suggestedLabel: ["Suggested for you", "Suggeriti per te"], // en, it
  };

  // URL rules, checked in order. `to` gets the RegExp match and returns the new path.
  // Owner decisions 2026-12-07: the Reels tab and audio pages go home; a single reel opens
  // as the same post at /p/<id>/ (same video, no endless Reels viewer). Profile pages
  // (/<user>/reels/, /<user>/reel/<id>/) are never redirected.
  const REDIRECTS = [
    { name: "reelsAudio", pattern: /^\/reels\/audio\//, to: () => "/" },
    { name: "reelsTab", pattern: /^\/reels\/?$/, to: () => "/" },
    { name: "reelsViewer", pattern: /^\/reels\/([A-Za-z0-9_-]+)\/?$/, to: (m) => `/p/${m[1]}/` },
    { name: "singleReel", pattern: /^\/reel\/([A-Za-z0-9_-]+)\/?$/, to: (m) => `/p/${m[1]}/` },
  ];

  // Home always shows the Following feed (owner decisions 2026-12-07 and 2026-12-08):
  // "For you" (/?variant=home) is removed; any other variant goes to Following.
  // "Favorites" (/?variant=favorites, a feed of chosen followed accounts) stays.
  const HOME = { path: "/", param: "variant", defaultValue: "following", allowed: ["following", "favorites"] };

  global.IGClean = global.IGClean || {};
  Object.assign(global.IGClean, { SELECTORS, EXPLORE_REEL_TILES, EXPLORE_TILE, FOR_YOU_UI, PAGES, FEED, TEXT, REDIRECTS, HOME });
})(typeof window !== "undefined" ? window : globalThis);
