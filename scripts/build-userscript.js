// Builds dist/instagram-clean.user.js for the iPhone (Userscripts app in Safari)
// from the SAME shared code used by the Chrome/Edge extension.
//
// Usage (from the project folder):
//   node scripts/build-userscript.js
//
// Optional: also copy the result into your iCloud Drive Userscripts folder:
//   PowerShell:  $env:ICLOUD_USERSCRIPTS_DIR="$HOME\iCloudDrive\Userscripts"; node scripts/build-userscript.js

const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

const manifest = JSON.parse(read("extension/manifest.json"));
const header = read("userscript/header.js").replace("{{VERSION}}", manifest.version);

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

const output = `${header}\n${cssInjector}${body}`;

const distDir = path.join(root, "dist");
fs.mkdirSync(distDir, { recursive: true });
const outFile = path.join(distDir, "instagram-clean.user.js");
fs.writeFileSync(outFile, output);
console.log("Built", outFile);

const icloud = process.env.ICLOUD_USERSCRIPTS_DIR;
if (icloud) {
  fs.mkdirSync(icloud, { recursive: true });
  fs.copyFileSync(outFile, path.join(icloud, "instagram-clean.user.js"));
  console.log("Copied to", icloud);
}
