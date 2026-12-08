// ==UserScript==
// @name         Instagram Clean
// @namespace    https://github.com/leonardoneirotti/instagram-clean
// @version      0.2.0
// @description  Use Instagram Web without Reels. No data collection.
// @homepageURL  https://github.com/leonardoneirotti/instagram-clean
// @updateURL    https://raw.githubusercontent.com/leonardoneirotti/instagram-clean/main/dist/instagram-clean.meta.js
// @downloadURL  https://raw.githubusercontent.com/leonardoneirotti/instagram-clean/main/dist/instagram-clean.user.js
// @match        https://www.instagram.com/*
// @run-at       document-start
// @noframes
// @grant        none
// ==/UserScript==


// --- injected CSS (from styles/hide-reels.css) ---
(function () {
  const css = "/* Instagram Clean — CSS-level hiding (applies instantly, before JS runs).\n   Keep this list in sync with src/shared/selectors.js.\n   JS (filter.js) additionally hides the link's wrapper slot and suggested reels. */\n\n/* reelsNavLinks: Reels tab in the main navigation */\na[href=\"/reels/\"],\n/* profileReelsTab: Reels tab on profile pages (/<username>/reels/) */\na[href$=\"/reels/\"] {\n  display: none !important;\n}\n\n/* EXPLORE_REEL_TILES: only on the Explore page (attribute set by filter.js) */\nhtml[data-igclean-page=\"explore\"] a[href^=\"/p/\"]:has(svg[aria-label=\"Reel\"]),\nhtml[data-igclean-page=\"explore\"] a[href^=\"/p/\"]:has(video) {\n  display: none !important;\n}\n";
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

  // Home opens the Following feed by default (owner decision 2026-12-07).
  // "For you" (/?variant=home) stays reachable through its tab.
  const HOME = { path: "/", param: "variant", defaultValue: "following" };

  global.IGClean = global.IGClean || {};
  Object.assign(global.IGClean, { SELECTORS, EXPLORE_REEL_TILES, PAGES, FEED, TEXT, REDIRECTS, HOME });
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

  // Hide a link together with its wrapper "slot" (the chain of single-child parents),
  // so a flex row such as the mobile bottom tab bar doesn't keep an empty gap.
  function hideSlot(link) {
    let node = link;
    for (let depth = 0; depth < 6; depth++) {
      const parent = node.parentElement;
      if (!parent || parent === document.body || /^(MAIN|NAV|HTML)$/.test(parent.tagName)) break;
      if (parent.children.length !== 1 || parent.querySelectorAll("a").length !== 1) break;
      node = parent;
    }
    hide(node);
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
    if (page === "explore") hideSlots(root, ns.EXPLORE_REEL_TILES);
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
    if (pathname === H.path && !new URLSearchParams(search).has(H.param)) {
      return `${H.path}?${H.param}=${H.defaultValue}`;
    }
    return null;
  }

  Object.assign(ns, { applyFilters, redirectTarget, pageName, markPage });
})(typeof window !== "undefined" ? window : globalThis);


// --- src/content/content.js ---
// Instagram Clean — content script entry point (Chrome / Edge, and the iPhone userscript)
// Instagram is a single-page app: content is loaded dynamically and the URL
// changes without full page reloads, so we observe the DOM and watch the URL.

(function () {
  const IG = window.IGClean;
  if (!IG) return;

  const DEBUG = true; // set to false once Phase 3 is done
  const log = (...a) => DEBUG && console.log("[Instagram Clean]", ...a);

  // 1) Full page load: redirect before Instagram even starts.
  const first = IG.redirectTarget(location.pathname, location.search);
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
      const target = IG.redirectTarget(url.pathname, url.search);
      if (!target) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      log("Link redirected:", url.pathname + url.search, "→", target);
      navigateInApp(target, "push");
    },
    true
  );

  // 3) Any other in-app URL change (Back button, Instagram's own redirects).
  let lastTarget = null;
  let lastTime = 0;
  function checkUrl() {
    const target = IG.redirectTarget(location.pathname, location.search);
    if (!target) return;
    const now = Date.now();
    if (target === lastTarget && now - lastTime < 3000) return; // already on its way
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
    });
  }

  function start() {
    run();
    new MutationObserver(run).observe(document.documentElement, {
      childList: true,
      subtree: true,
    });
    addEventListener("popstate", run);
    log("loaded");
  }

  IG.markPage();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
