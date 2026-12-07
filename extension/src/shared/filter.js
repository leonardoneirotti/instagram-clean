// Instagram Clean — filtering logic (platform-independent)
// No network calls, no storage, no data collection.

(function (global) {
  const ns = (global.IGClean = global.IGClean || {});
  const HIDDEN_ATTR = "data-igclean-hidden";

  function hide(el) {
    if (!el || el.hasAttribute(HIDDEN_ATTR)) return;
    el.setAttribute(HIDDEN_ATTR, "true");
    el.style.setProperty("display", "none", "important");
  }

  function hideAll(root, selectorList) {
    for (const sel of selectorList) {
      root.querySelectorAll(sel).forEach(hide);
    }
  }

  function isReelsPath(pathname) {
    return ns.REELS_PATH_PATTERNS.some((re) => re.test(pathname));
  }

  // Applies every selector list in SELECTORS (nav link, profile tab, suggested, explore…).
  // TODO(phase-2): decide whether to hide the parent container of nav links too,
  // so no empty gap remains.
  function applyFilters(root = document) {
    for (const list of Object.values(ns.SELECTORS)) {
      hideAll(root, list);
    }
  }

  ns.applyFilters = applyFilters;
  ns.isReelsPath = isReelsPath;
})(typeof window !== "undefined" ? window : globalThis);
