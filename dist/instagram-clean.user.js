// ==UserScript==
// @name         Instagram Clean
// @namespace    https://github.com/leonardoneirotti/instagram-clean
// @version      0.6.0
// @description  Use Instagram Web without Reels. No data collection.
// @homepageURL  https://github.com/leonardoneirotti/instagram-clean
// @updateURL    https://raw.githubusercontent.com/leonardoneirotti/instagram-clean/main/dist/instagram-clean.meta.js
// @downloadURL  https://raw.githubusercontent.com/leonardoneirotti/instagram-clean/main/dist/instagram-clean.user.js
// @match        https://www.instagram.com/*
// @run-at       document-start
// @noframes
// @grant        none
// ==/UserScript==


// --- injected CSS (from styles/hide-reels.css, styles/app-polish.css) ---
(function () {
  const css = "/* Instagram Clean — CSS-level hiding (applies instantly, before JS runs).\n   Keep this list in sync with src/shared/selectors.js.\n   JS (filter.js) additionally hides the link's wrapper slot and suggested reels. */\n\n/* reelsNavLinks: Reels tab in the main navigation */\na[href=\"/reels/\"],\n/* profileReelsTab: Reels tab on profile pages (/<username>/reels/) */\na[href$=\"/reels/\"] {\n  display: none !important;\n}\n\n/* EXPLORE_REEL_TILES: only on the Explore page (attribute set by filter.js) */\nhtml[data-igclean-page=\"explore\"] a[href^=\"/p/\"]:has(svg[aria-label=\"Reel\"]),\nhtml[data-igclean-page=\"explore\"] a[href^=\"/p/\"]:has(video) {\n  display: none !important;\n}\n\n/* EXPLORE_TILE grid re-flow: container → rows → cells (marked by filter.js).\n   The rows dissolve and the remaining photos fill one 3-column grid, without gaps. */\nhtml[data-igclean-page=\"explore\"] [data-igclean-grid] {\n  display: grid !important;\n  grid-template-columns: repeat(3, minmax(0, 1fr)) !important;\n  gap: 2px !important;\n  height: auto !important;\n}\nhtml[data-igclean-page=\"explore\"] [data-igclean-grid] > :not([data-igclean-row]) {\n  grid-column: 1 / -1;\n}\nhtml[data-igclean-page=\"explore\"] [data-igclean-row] {\n  display: contents !important;\n}\nhtml[data-igclean-page=\"explore\"] [data-igclean-cell] {\n  position: relative !important;\n  inset: auto !important;\n  transform: none !important;\n  width: auto !important;\n  height: auto !important;\n  grid-area: auto !important;\n  margin: 0 !important;\n  overflow: hidden;\n}\nhtml[data-igclean-page=\"explore\"] [data-igclean-cell] > a {\n  display: block;\n  width: 100%;\n  height: 100%;\n}\n\n/* FOR_YOU_UI: \"For you\" feed removed (owner decision 2026-12-08) */\nhtml[data-igclean-page=\"home\"] [role=\"tablist\"],\na[href=\"/?variant=home\"] svg {\n  display: none !important;\n}\n\n/* Instagram Clean — app polish (phones only): closer to the native app.\n   Keep in sync with POLISH in src/shared/selectors.js; markers are set by src/shared/polish.js.\n   Every rule is scoped to <html data-igclean-polish>, which is set only on touch screens.\n   TURN IT ALL OFF: set POLISH.enabled = false in selectors.js. */\n\n/* No grey flash when tapping, like a native app */\nhtml[data-igclean-polish] {\n  -webkit-tap-highlight-color: transparent;\n}\n\n/* \"Use the app\" bar above the tab bar */\nhtml[data-igclean-polish] [data-igclean-appbar] {\n  display: none !important;\n}\n\n/* Tab bar: no text selection or long-press menu on the icons, like a native tab bar */\nhtml[data-igclean-polish] [data-igclean-tabbar] {\n  -webkit-user-select: none;\n  user-select: none;\n  -webkit-touch-callout: none;\n}\n\n/* Safari: never enlarge text on its own (e.g. after rotating), like an app */\nhtml[data-igclean-polish] {\n  -webkit-text-size-adjust: 100%;\n  text-size-adjust: 100%;\n}\n\n/* Tap feedback like the app: an icon dims while its button is pressed, then fades back */\nhtml[data-igclean-polish] svg[aria-label] {\n  transition: opacity 0.2s ease-out;\n}\nhtml[data-igclean-polish] :is(a, button, [role=\"button\"]):active svg[aria-label] {\n  opacity: 0.45;\n  transition: none;\n}\n\n/* Grid tiles (Explore, profiles): no Safari link preview on long-press */\nhtml[data-igclean-polish] main a[href^=\"/p/\"] {\n  -webkit-touch-callout: none;\n}\n\n/* Status-bar guard (polish.js): only when Safari reports a top inset (normally 0 in a tab).\n   Bars pinned at y=0 move below the status bar, page content follows, a backdrop in the\n   page colour fills the status-bar area. Messages screens are full-screen: padded instead. */\nhtml[data-igclean-polish][data-igclean-topinset] body {\n  padding-top: env(safe-area-inset-top) !important;\n}\nhtml[data-igclean-polish][data-igclean-topinset] [data-igclean-topbar] {\n  top: env(safe-area-inset-top) !important;\n}\nhtml[data-igclean-polish][data-igclean-topinset=\"fullscreen\"] [data-igclean-fullscreen] {\n  padding-top: env(safe-area-inset-top) !important;\n  box-sizing: border-box !important;\n}\nhtml[data-igclean-polish][data-igclean-topinset]::before {\n  content: \"\";\n  position: fixed;\n  z-index: 2147483647;\n  top: 0;\n  left: 0;\n  right: 0;\n  height: env(safe-area-inset-top);\n  background: var(--igclean-statusbar, transparent);\n  pointer-events: none;\n}\n";
  const add = () => {
    const style = document.createElement("style");
    style.id = "igclean-style";
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
  };
  if (document.documentElement) add();
  else document.addEventListener("readystatechange", add, { once: true });
})();

// --- src/shared/selectors.js ---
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
    useApp: ["Use the app", "Usa l'app", "Usa l’app"], // en, it (the "Use the app" bar)
  };

  // App polish: make instagram.com on a phone feel closer to the native app (owner request
  // 2026-12-08). Code: polish.js; CSS twin: styles/app-polish.css (every rule is scoped to
  // <html data-igclean-polish>). TURN IT ALL OFF: set enabled to false.
  // Measured 2026-12-08 (iPhone 14 emulation): posts are already edge to edge, header 44 px,
  // tab bar 50 px + env(safe-area-inset-bottom), dark mode follows the phone. Not restyled.
  const POLISH = {
    enabled: true,
    // Touch screens only (phones, tablets): desktop never changes.
    media: "(hover: none) and (pointer: coarse)",
    // "Use the app" bar above the tab bar: a short position:fixed bar without links, holding an
    // icon-only close button and a text-only <button> whose text is in TEXT.useApp.
    appBarButton: "button",
    appBarClose: '[role="button"] svg, button svg',
    appBarMaxHeight: 80,
    // Safari shows its own "Open in the App Store" banner because of this tag.
    smartBannerMeta: 'meta[name="apple-itunes-app"]',
    // Safari colours its toolbar area from this tag: kept equal to the page background.
    themeColorMeta: 'meta[name="theme-color"]',
    // The bottom tab bar = the position:fixed bar holding this link.
    tabBarLink: 'a[href="/explore/"]',
    // Status-bar guard (owner request 2026-12-08: nothing cut off with Hide Toolbar / Single Tab).
    // Safari tabs report env(safe-area-inset-top) = 0 in portrait, and then nothing happens. If a
    // mode ever reports a top inset, the bars Instagram pins at y=0 (height up to topBarMaxHeight)
    // move below the status bar. Measured with a simulated 47 px inset: Stories already handle it;
    // the full-screen Messages screens (inbox, chat) don't, so their container is padded too.
    topBarMaxHeight: 130,
    insetFullscreenPath: /^\/direct\//,
    // The Stories viewer handles the inset itself (measured): the guard stays off there, or it
    // would push the reply bar off the screen.
    insetSkipPath: /^\/stories\//,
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
  Object.assign(global.IGClean, { SELECTORS, EXPLORE_REEL_TILES, EXPLORE_TILE, FOR_YOU_UI, PAGES, FEED, TEXT, POLISH, REDIRECTS, HOME });
})(typeof window !== "undefined" ? window : globalThis);


// --- src/shared/filter.js ---
// Instagram Clean — filtering logic (platform-independent)
// No network calls, no storage, no data collection.
// All Instagram-specific values come from selectors.js.

(function (global) {
  const ns = (global.IGClean = global.IGClean || {});
  const HIDDEN_ATTR = "data-igclean-hidden";
  const PAGE_ATTR = "data-igclean-page";

  function hide(el) {
    if (!el || el.hasAttribute(HIDDEN_ATTR)) return false;
    el.setAttribute(HIDDEN_ATTR, "true");
    el.style.setProperty("display", "none", "important");
    return true;
  }

  // A link's wrapper "slot": the chain of single-child parents around it.
  function slotOf(link) {
    let node = link;
    for (let depth = 0; depth < 6; depth++) {
      const parent = node.parentElement;
      if (!parent || parent === document.body || /^(MAIN|NAV|HTML)$/.test(parent.tagName)) break;
      if (parent.children.length !== 1 || parent.querySelectorAll("a").length !== 1) break;
      node = parent;
    }
    return node;
  }

  // Hide a link together with its slot, so a flex row such as the mobile bottom tab bar
  // doesn't keep an empty gap.
  function hideSlot(link) {
    hide(slotOf(link));
  }

  // Explore: mark container → rows → cells so the CSS twin can re-flow the remaining tiles
  // into one 3-column grid (no gaps where reels were hidden).
  function markExploreGrid(root) {
    for (const tile of root.querySelectorAll(ns.EXPLORE_TILE)) {
      const cell = slotOf(tile);
      const row = cell.parentElement;
      const grid = row && row.parentElement;
      if (!grid || grid.tagName === "MAIN") continue;
      if (!cell.hasAttribute("data-igclean-cell")) cell.setAttribute("data-igclean-cell", "");
      if (!row.hasAttribute("data-igclean-row")) row.setAttribute("data-igclean-row", "");
      if (!grid.hasAttribute("data-igclean-grid")) grid.setAttribute("data-igclean-grid", "");
    }
  }

  function hideSlots(root, selectorList) {
    for (const sel of selectorList) root.querySelectorAll(sel).forEach(hideSlot);
  }

  function pageName(pathname) {
    const page = ns.PAGES.find((p) => p.pattern.test(pathname));
    return page ? page.name : "";
  }

  // Lets the CSS twin apply page-scoped rules (e.g. Explore tiles) instantly.
  function markPage() {
    const name = pageName(location.pathname);
    const html = document.documentElement;
    if (!html) return name;
    if (name) html.setAttribute(PAGE_ATTR, name);
    else html.removeAttribute(PAGE_ATTR);
    return name;
  }

  // --- feed: suggested reels -------------------------------------------------

  const visible = (el) => el.getClientRects().length > 0;
  const textOf = (el) => (el.textContent || "").trim();

  function isReelPost(post) {
    return ns.FEED.reelMarkers.some((sel) => post.querySelector(sel));
  }

  // Elements in the post's header strip (top part of the post).
  function inHeader(post, el) {
    const top = post.getBoundingClientRect().top;
    const r = el.getBoundingClientRect();
    return r.height > 0 && r.top - top < ns.FEED.headerMaxOffset;
  }

  // Suggested = the header has a Follow button. Structural signal (language-free): a header
  // button with text and no icon/image/menu. Text signals (selectors.js TEXT) as a backup.
  function isSuggestedPost(post) {
    const F = ns.FEED;
    const buttons = [...post.querySelectorAll(F.headerButtons)].filter((b) => inHeader(post, b));
    const structural = buttons.some((b) => textOf(b) && !b.querySelector(F.headerButtonExclude));
    if (structural) return true;
    if (buttons.some((b) => ns.TEXT.followButton.includes(textOf(b)))) return true;
    return [...post.querySelectorAll("span, div")].some(
      (e) => e.children.length === 0 && ns.TEXT.suggestedLabel.includes(textOf(e)) && inHeader(post, e)
    );
  }

  function hideSuggestedReels(root) {
    let count = 0;
    for (const post of root.querySelectorAll(ns.FEED.post)) {
      if (post.hasAttribute(HIDDEN_ATTR) || !visible(post)) continue;
      if (isReelPost(post) && isSuggestedPost(post) && hide(post)) count++;
    }
    return count;
  }

  // --- public -----------------------------------------------------------------

  // Returns a summary of what was hidden in this pass (for debug logging).
  function applyFilters(root = document) {
    const page = markPage();
    for (const list of Object.values(ns.SELECTORS)) hideSlots(root, list);
    const result = { page, suggestedReels: 0 };
    if (page === "explore") {
      hideSlots(root, ns.EXPLORE_REEL_TILES);
      markExploreGrid(root);
    }
    if (page === "home") result.suggestedReels = hideSuggestedReels(root);
    return result;
  }

  // Where should this URL go instead? Returns a path (+ query) or null.
  function redirectTarget(pathname, search = "") {
    for (const rule of ns.REDIRECTS) {
      const m = pathname.match(rule.pattern);
      if (m) return rule.to(m);
    }
    const H = ns.HOME;
    if (pathname === H.path && !H.allowed.includes(new URLSearchParams(search).get(H.param))) {
      return `${H.path}?${H.param}=${H.defaultValue}`;
    }
    return null;
  }

  Object.assign(ns, { applyFilters, redirectTarget, pageName, markPage });
})(typeof window !== "undefined" ? window : globalThis);


// --- src/shared/polish.js ---
// Instagram Clean — app polish (phones only): closer to the native app.
// No network calls, no storage, no data collection.
// Selectors and the on/off switch: POLISH in selectors.js. CSS twin: styles/app-polish.css.

(function (global) {
  const ns = (global.IGClean = global.IGClean || {});
  const ATTR = "data-igclean-polish";
  const APPBAR = "data-igclean-appbar";
  const TABBAR = "data-igclean-tabbar";
  const TOPINSET = "data-igclean-topinset";
  const TOPBAR = "data-igclean-topbar";
  const FULLSCREEN = "data-igclean-fullscreen";

  function polishEnabled() {
    const P = ns.POLISH;
    return !!(P && P.enabled && global.matchMedia && global.matchMedia(P.media).matches);
  }

  const isFixed = (el) => getComputedStyle(el).position === "fixed";

  function fixedAncestor(el, maxDepth) {
    for (let e = el, i = 0; e && e !== document.body && i <= maxDepth; e = e.parentElement, i++) {
      if (isFixed(e)) return e;
    }
    return null;
  }

  // Safari's own App Store banner comes from a <meta> tag: drop it as soon as it appears.
  function removeSmartBanner(root) {
    root.querySelectorAll(ns.POLISH.smartBannerMeta).forEach((m) => m.remove());
  }

  // The "Use the app" bar: text AND shape must match, so a toast or a consent banner
  // with different content is never touched.
  function markAppBars() {
    const P = ns.POLISH;
    let count = 0;
    for (const b of document.querySelectorAll(P.appBarButton)) {
      if (b.querySelector("svg") || !ns.TEXT.useApp.includes((b.textContent || "").trim())) continue;
      const bar = fixedAncestor(b, 6);
      if (!bar || bar.hasAttribute(APPBAR)) continue;
      if (bar.querySelector("a[href]") || !bar.querySelector(P.appBarClose)) continue;
      if (bar.getBoundingClientRect().height > P.appBarMaxHeight) continue;
      bar.setAttribute(APPBAR, "");
      count++;
    }
    return count;
  }

  function markTabBar() {
    if (document.querySelector(`[${TABBAR}]`)) return;
    const link = document.querySelector(ns.POLISH.tabBarLink);
    const bar = link && fixedAncestor(link, 12);
    if (bar) bar.setAttribute(TABBAR, "");
  }

  // Safari's toolbar area takes the theme colour: keep it equal to the page background,
  // in light and dark mode (Instagram's own tags don't match its dark background).
  function syncThemeColor() {
    if (!document.body || !document.head) return;
    const bg = getComputedStyle(document.body).backgroundColor;
    if (!bg || bg === "rgba(0, 0, 0, 0)") return;
    const metas = document.head.querySelectorAll(ns.POLISH.themeColorMeta);
    if (!metas.length) {
      const m = document.createElement("meta");
      m.name = "theme-color";
      document.head.appendChild(m);
      return syncThemeColor();
    }
    // Same colour for the status-bar backdrop of the status-bar guard (app-polish.css).
    document.documentElement.style.setProperty("--igclean-statusbar", bg);
    for (const m of metas) {
      if (m.hasAttribute("media")) m.removeAttribute("media");
      if (m.content !== bg) m.content = bg;
    }
  }

  // Status-bar guard: reads the real top inset. At 0 (the normal Safari case) it does nothing.
  let probe = null;
  let lastScan = 0;
  function topInset() {
    if (!document.body) return 0;
    if (!probe) {
      probe = document.createElement("div");
      probe.setAttribute("aria-hidden", "true");
      probe.style.cssText =
        "position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top)";
    }
    if (!probe.isConnected) document.body.appendChild(probe);
    return parseFloat(getComputedStyle(probe).paddingTop) || 0;
  }

  function guardStatusBar() {
    const html = document.documentElement;
    if (ns.POLISH.insetSkipPath.test(location.pathname) || !topInset()) {
      html.removeAttribute(TOPINSET);
      return;
    }
    const P = ns.POLISH;
    html.setAttribute(TOPINSET, P.insetFullscreenPath.test(location.pathname) ? "fullscreen" : "");
    const now = Date.now();
    if (now - lastScan < 500) return; // DOM changes come in bursts: scan at most twice a second
    lastScan = now;
    for (const e of document.body.querySelectorAll("*")) {
      const pos = getComputedStyle(e).position;
      if (pos !== "fixed" && pos !== "sticky") continue;
      const b = e.getBoundingClientRect();
      if (Math.round(b.top) !== 0 || b.height === 0 || b.width < innerWidth - 2) continue;
      if (b.height <= P.topBarMaxHeight) e.setAttribute(TOPBAR, "");
      else if (b.height >= innerHeight - 2) e.setAttribute(FULLSCREEN, "");
    }
  }

  // Called on every DOM change (content.js). Returns what was done, for debug logging.
  function applyPolish() {
    const html = document.documentElement;
    if (!html) return { appBars: 0 };
    if (!polishEnabled()) {
      html.removeAttribute(ATTR);
      html.removeAttribute(TOPINSET);
      return { appBars: 0 };
    }
    if (!html.hasAttribute(ATTR)) html.setAttribute(ATTR, "");
    removeSmartBanner(document);
    const appBars = markAppBars();
    markTabBar();
    syncThemeColor();
    guardStatusBar();
    return { appBars };
  }

  // At document start: mark <html> at once (instant CSS) and catch the App Store <meta>
  // while the page is still being parsed.
  function startPolishEarly() {
    if (!polishEnabled() || !document.documentElement) return;
    document.documentElement.setAttribute(ATTR, "");
    // iOS Safari applies :active (the pressed look in app-polish.css) only when the page
    // listens for touches. Passive and empty: it never blocks scrolling.
    document.addEventListener("touchstart", () => {}, { passive: true });
    const obs = new MutationObserver(() => removeSmartBanner(document));
    obs.observe(document.documentElement, { childList: true, subtree: true });
    removeSmartBanner(document);
    document.addEventListener("DOMContentLoaded", () => obs.disconnect(), { once: true });
  }

  Object.assign(ns, { applyPolish, startPolishEarly, polishEnabled });
})(typeof window !== "undefined" ? window : globalThis);


// --- src/content/content.js ---
// Instagram Clean — content script entry point (Chrome / Edge, and the iPhone userscript)
// Instagram is a single-page app: content is loaded dynamically and the URL
// changes without full page reloads, so we observe the DOM and watch the URL.

(function () {
  const IG = window.IGClean;
  if (!IG) return;

  const DEBUG = false; // true: log redirects and hidden posts to the console (testing only)
  const log = (...a) => DEBUG && console.log("[Instagram Clean]", ...a);

  // Follow the URL rules to the end in one step (e.g. /reels/ → / → /?variant=following), so
  // Instagram never gets a chance to show an intermediate page such as "/" (For you).
  function finalTarget(pathname, search) {
    let target = null;
    for (let i = 0; i < 4; i++) {
      const u = new URL(target || pathname + search, location.origin);
      const next = IG.redirectTarget(u.pathname, u.search);
      if (!next || next === target) break;
      target = next;
    }
    return target;
  }

  // 1) Full page load: redirect before Instagram even starts.
  const first = finalTarget(location.pathname, location.search);
  if (first) {
    log("Redirect:", location.pathname + location.search, "→", first);
    location.replace(first);
    return;
  }

  // In-app navigation without a reload (keeps the feed and its scroll position).
  // Instagram's router follows history changes announced with a popstate event
  // (checked 2026-12-07). If the page does not change, fall back to a full load.
  function navigateInApp(target, mode) {
    const main = document.querySelector("main");
    const before = main && main.firstElementChild;
    history[mode === "push" ? "pushState" : "replaceState"](null, "", target);
    dispatchEvent(new PopStateEvent("popstate", { state: null }));
    setTimeout(() => {
      const now = document.querySelector("main");
      if (location.pathname + location.search === target && now && now.firstElementChild === before) {
        log("In-app navigation did not render, reloading:", target);
        location.reload();
      }
    }, 2000);
  }

  // 2) Clicks on links that would open a Reels surface (e.g. a feed video wrapped in
  //    /reels/<id>/): go to the target directly instead.
  window.addEventListener(
    "click",
    (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target instanceof Element && e.target.closest("a[href]");
      if (!a || a.target === "_blank") return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      const target = finalTarget(url.pathname, url.search);
      if (!target) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      // Already there (e.g. the mobile "Following" title links to For you): nothing to do.
      if (target === location.pathname + location.search) return;
      log("Link redirected:", url.pathname + url.search, "→", target);
      navigateInApp(target, "push");
    },
    true
  );

  // 3) Any other in-app URL change (Back button, Instagram's own redirects).
  let lastTarget = null;
  let lastTime = 0;
  function checkUrl() {
    const target = finalTarget(location.pathname, location.search);
    if (!target) return;
    const now = Date.now();
    if (target === lastTarget && now - lastTime < 3000) {
      // Already on its way: look again once the guard has expired, in case Instagram
      // changed the URL back in the meantime.
      setTimeout(run, 3000 - (now - lastTime) + 50);
      return;
    }
    lastTarget = target;
    lastTime = now;
    log("URL redirected:", location.pathname + location.search, "→", target);
    navigateInApp(target, "replace");
  }

  let scheduled = false;
  function run() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      checkUrl();
      const r = IG.applyFilters(document);
      if (r.suggestedReels) log("Hidden suggested reels:", r.suggestedReels);
      const pr = IG.applyPolish ? IG.applyPolish() : { appBars: 0 };
      if (pr.appBars) log("Hidden \"Use the app\" bar:", pr.appBars);
    });
  }

  function start() {
    run();
    new MutationObserver(run).observe(document.documentElement, {
      childList: true,
      subtree: true,
    });
    addEventListener("popstate", run);
    // Tab shown again without a reload (Safari back/forward cache, back from another app or
    // the Home Screen launcher): check the URL rules and filters again at once.
    addEventListener("pageshow", run);
    document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && run());
    // Safari toolbar shown/hidden, rotation: re-check the status-bar guard (polish.js).
    addEventListener("resize", run);
    // Light/dark switch on the phone: re-sync the toolbar colour (polish.js).
    if (window.matchMedia) matchMedia("(prefers-color-scheme: dark)").addEventListener("change", run);
    log("loaded");
  }

  IG.markPage();
  if (IG.startPolishEarly) IG.startPolishEarly();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
