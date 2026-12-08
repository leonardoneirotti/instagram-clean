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
