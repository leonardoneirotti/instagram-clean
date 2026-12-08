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
