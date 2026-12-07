// Instagram Clean — Phase 0 research probe (NOT part of the extension or userscript)
//
// What it does: READS the current instagram.com page and copies a short JSON
// report to your clipboard. It changes nothing, sends nothing over the network,
// and does not read captions, messages or credentials. It only collects:
//   - links that contain "/p/" or "reel" (no other usernames/links)
//   - icon labels (svg aria-label) and short UI labels that mention reels/suggested/sponsored
//   - whether a post contains a <video> and its on-screen size
//
// How to use: open DevTools (F12) → Console → paste this whole file → Enter.
// Then paste the clipboard contents back to Claude. Review it first if you like.
//
// Research helper only: the real selectors live in extension/src/shared/selectors.js.

(() => {
  const KEYWORDS = /reel|suggest|sponsor|watch|original audio|suggerit|sponsorizzat|guarda|audio originale|consigliat/i;
  const short = (s) => (s || "").trim().replace(/\s+/g, " ").slice(0, 60);
  const tag = (el) =>
    el
      ? el.tagName.toLowerCase() +
        (el.getAttribute("role") ? `[role=${el.getAttribute("role")}]` : "") +
        (el.getAttribute("aria-label") ? `[aria-label="${short(el.getAttribute("aria-label"))}"]` : "")
      : null;
  const ancestors = (el, n) => {
    const out = [];
    for (let p = el.parentElement; p && out.length < n; p = p.parentElement) out.push(tag(p));
    return out;
  };
  const svgLabels = (root) => [...new Set([...root.querySelectorAll("svg[aria-label]")].map((s) => s.getAttribute("aria-label")))];
  const leafTexts = (root) =>
    [...new Set(
      [...root.querySelectorAll("span, div, h1, h2, h3, h4, a")]
        .filter((e) => e.children.length === 0)
        .map((e) => short(e.textContent))
        .filter((t) => t && t.length < 40 && KEYWORDS.test(t))
    )];
  const isPostLink = (h) => /^\/(p|reels?)\//.test(h) || /\/(p|reels?)\//.test(h);
  const videoInfo = (v) => {
    const r = v.getBoundingClientRect();
    return { shown: `${Math.round(r.width)}x${Math.round(r.height)}`, ratio: r.height ? +(r.width / r.height).toFixed(2) : null };
  };

  const reelLinksOutsidePosts = [...document.querySelectorAll('a[href*="reel"]')]
    .filter((a) => !a.closest("article"))
    .slice(0, 30)
    .map((a) => ({
      href: a.getAttribute("href"),
      label: a.getAttribute("aria-label") || short(a.innerText) || null,
      icon: svgLabels(a),
      hiddenByUs: a.hasAttribute("data-igclean-hidden") || getComputedStyle(a).display === "none",
      parents: ancestors(a, 4),
    }));

  const posts = [...document.querySelectorAll("article")].slice(0, 20).map((art, i) => {
    const videos = [...art.querySelectorAll("video")];
    return {
      i,
      links: [...new Set([...art.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")).filter(isPostLink))],
      videos: videos.map(videoInfo),
      icons: svgLabels(art),
      labels: leafTexts(art),
    };
  });

  const labelsOutsidePosts = [...document.querySelectorAll("span, div, h1, h2, h3, h4")]
    .filter((e) => e.children.length === 0 && !e.closest("article"))
    .map((e) => ({ text: short(e.textContent), el: e }))
    .filter((x) => x.text && x.text.length < 40 && KEYWORDS.test(x.text))
    .slice(0, 20)
    .map((x) => ({ text: x.text, parents: ancestors(x.el, 4) }));

  const report = {
    page: location.pathname,
    language: document.documentElement.lang,
    viewport: `${innerWidth}x${innerHeight}`,
    mobileUA: /iPhone|Android|Mobile/.test(navigator.userAgent),
    extensionActive: !!document.querySelector("[data-igclean-hidden]") || !!document.getElementById("igclean-style"),
    articleCount: document.querySelectorAll("article").length,
    videoCountOnPage: document.querySelectorAll("video").length,
    reelLinksOutsidePosts,
    posts,
    labelsOutsidePosts,
  };

  const json = JSON.stringify(report, null, 1);
  if (typeof copy === "function") {
    copy(json);
    console.log("Instagram Clean probe: report copied to clipboard ✔ — paste it to Claude.");
  } else {
    console.log(json);
  }
  console.log(report);
})();
