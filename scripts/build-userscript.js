// Builds the iPhone userscript from the SAME shared code used by the Chrome/Edge extension:
//   dist/instagram-clean.user.js  — the full script (installed from its raw GitHub URL)
//   dist/instagram-clean.meta.js  — header only; the Userscripts app reads it (@updateURL)
//                                   to see whether a newer @version exists
//
// Usage (from the project folder):  npm run build   (= node scripts/build-userscript.js)
// dist/ is committed: always rebuild before committing (the pre-commit hook checks it).

const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const DIST = path.join(root, "dist");
const FILES = { user: "instagram-clean.user.js", meta: "instagram-clean.meta.js" };

// Git on Windows may check files out with CRLF; the output always uses LF.
const read = (p) => fs.readFileSync(path.join(root, p), "utf8").replace(/\r\n/g, "\n");

function build() {
  const manifest = JSON.parse(read("extension/manifest.json"));
  const header = read("userscript/header.js").replace("{{VERSION}}", manifest.version).trimEnd() + "\n";

  // Same file order as manifest.json content_scripts.js
  const jsFiles = manifest.content_scripts[0].js;
  const cssFiles = manifest.content_scripts[0].css;

  const css = cssFiles.map((f) => read("extension/" + f)).join("\n");
  const cssInjector = `
// --- injected CSS (from ${cssFiles.join(", ")}) ---
(function () {
  const css = ${JSON.stringify(css)};
  const add = () => {
    const style = document.createElement("style");
    style.id = "igclean-style";
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
  };
  if (document.documentElement) add();
  else document.addEventListener("readystatechange", add, { once: true });
})();
`;

  const body = jsFiles.map((f) => `\n// --- ${f} ---\n${read("extension/" + f)}`).join("\n");
  return { user: `${header}\n${cssInjector}${body}`, meta: header };
}

module.exports = { build, DIST, FILES };

if (require.main === module) {
  const out = build();
  fs.mkdirSync(DIST, { recursive: true });
  for (const k of Object.keys(FILES)) {
    fs.writeFileSync(path.join(DIST, FILES[k]), out[k]);
    console.log("Built", path.join("dist", FILES[k]));
  }
}
