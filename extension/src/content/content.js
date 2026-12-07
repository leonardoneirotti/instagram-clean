// Instagram Clean — content script entry point (Chrome / Edge)
// Instagram is a single-page app: content is loaded dynamically and the URL
// changes without full page reloads, so we observe the DOM and watch the URL.

(function () {
  const IG = window.IGClean;
  if (!IG) return;

  const DEBUG = true; // set to false once Phase 3 is done
  const log = (...a) => DEBUG && console.log("[Instagram Clean]", ...a);

  function checkUrl() {
    if (IG.isReelsPath(location.pathname)) {
      log("Reels URL blocked:", location.pathname);
      location.replace("/");
    }
  }

  let scheduled = false;
  function run() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      IG.applyFilters(document);
      checkUrl();
    });
  }

  function start() {
    run();
    new MutationObserver(run).observe(document.documentElement, {
      childList: true,
      subtree: true,
    });
    log("loaded");
  }

  checkUrl();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
