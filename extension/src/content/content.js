// Instagram Clean — content script entry point (Chrome / Edge, and the iPhone userscript)
// Instagram is a single-page app: content is loaded dynamically and the URL
// changes without full page reloads, so we observe the DOM and watch the URL.

(function () {
  const IG = window.IGClean;
  if (!IG) return;

  const DEBUG = false; // true: log redirects and hidden posts to the console (testing only)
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
