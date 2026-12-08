// Renders launcher/icon.svg to the PNG icons the launcher pages use (dev tool).
//   node tools/launcher-icons.js
// apple-touch-icon.png (180×180): the Home Screen icon iOS takes from the launcher page.
// icon-1024.png: to save to Photos for a Shortcuts icon.
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const dir = path.join(__dirname, "..", "launcher");
const svg = fs.readFileSync(path.join(dir, "icon.svg"), "utf8");
const sizes = { "apple-touch-icon.png": 180, "icon-1024.png": 1024 };

(async () => {
  const browser = await chromium.launch();
  for (const [name, size] of Object.entries(sizes)) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    const src = "data:image/svg+xml;base64," + Buffer.from(svg).toString("base64");
    await page.setContent(`<style>*{margin:0}</style><img src="${src}" width="${size}" height="${size}">`);
    await page.screenshot({ path: path.join(dir, name), omitBackground: false });
    await page.close();
    console.log(`launcher/${name} (${size}×${size})`);
  }
  await browser.close();
})();
