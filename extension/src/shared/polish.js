// Instagram Clean — app polish (phones only): closer to the native app.
// No network calls, no storage, no data collection.
// Selectors and the on/off switch: POLISH in selectors.js. CSS twin: styles/app-polish.css.

(function (global) {
  const ns = (global.IGClean = global.IGClean || {});
  const ATTR = "data-igclean-polish";
  const APPBAR = "data-igclean-appbar";
  const TABBAR = "data-igclean-tabbar";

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
    for (const m of metas) {
      if (m.hasAttribute("media")) m.removeAttribute("media");
      if (m.content !== bg) m.content = bg;
    }
  }

  // Called on every DOM change (content.js). Returns what was done, for debug logging.
  function applyPolish() {
    const html = document.documentElement;
    if (!html) return { appBars: 0 };
    if (!polishEnabled()) {
      html.removeAttribute(ATTR);
      return { appBars: 0 };
    }
    if (!html.hasAttribute(ATTR)) html.setAttribute(ATTR, "");
    removeSmartBanner(document);
    const appBars = markAppBars();
    markTabBar();
    syncThemeColor();
    return { appBars };
  }

  // At document start: mark <html> at once (instant CSS) and catch the App Store <meta>
  // while the page is still being parsed.
  function startPolishEarly() {
    if (!polishEnabled() || !document.documentElement) return;
    document.documentElement.setAttribute(ATTR, "");
    const obs = new MutationObserver(() => removeSmartBanner(document));
    obs.observe(document.documentElement, { childList: true, subtree: true });
    removeSmartBanner(document);
    document.addEventListener("DOMContentLoaded", () => obs.disconnect(), { once: true });
  }

  Object.assign(ns, { applyPolish, startPolishEarly, polishEnabled });
})(typeof window !== "undefined" ? window : globalThis);
