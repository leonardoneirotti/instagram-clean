// Instagram Clean — Phase 0 research browser (dev tool, NOT part of the extension)
//
// Launches Playwright's Chromium with a dedicated profile in .browser-profile/
// (gitignored) so the owner logs in ONCE, by hand, and the session is reused.
// The script never types, reads or stores the password; it only checks whether a
// cookie named "sessionid" exists (its value is never read) to know that login is done.
//
// Then it listens on http://127.0.0.1:<port> (this PC only) for small research
// snippets, so research can be done step by step without relaunching the browser.
//
// Usage:
//   node tools/research/browser.js [--ext] [--userscript] [--mobile] [--port=4777]
//     --ext         load the unpacked extension from ./extension
//     --userscript  inject dist/instagram-clean.user.js at document start (like the
//                   Userscripts app on iPhone). Run `npm run build` first.
//     --mobile      emulate an iPhone (Safari user agent, viewport, touch)
//     --locale=xx   browser language, e.g. --locale=it-IT (not the account's language)
//     --device="iPhone 14"  Playwright device name for --mobile (default iPhone 15 Pro)
//     --dark        emulate the phone/OS dark mode (prefers-color-scheme: dark)
//
//   curl -s http://127.0.0.1:4777/status
//   curl -s --data-binary @snippet.js http://127.0.0.1:4777/run
//   curl -s http://127.0.0.1:4777/quit
//
// A snippet is the body of an async function receiving `h` (see `helpers` below)
// and returning something JSON-serialisable.

const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium, devices } = require("playwright");

const root = path.join(__dirname, "..", "..");
const args = process.argv.slice(2);
const flag = (n) => args.includes(`--${n}`);
const port = Number((args.find((a) => a.startsWith("--port=")) || "--port=4777").split("=")[1]);

const PROFILE = path.join(root, ".browser-profile");
const OUT = path.join(root, ".research");
const SHOTS = path.join(OUT, "screenshots");
fs.mkdirSync(SHOTS, { recursive: true });

const device = args.find((a) => a.startsWith("--device="));
const IPHONE = device ? device.split("=")[1] : "iPhone 15 Pro";

async function main() {
  const ext = path.join(root, "extension");
  const options = {
    headless: false,
    channel: "chromium",
    args: flag("ext") ? [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`] : [],
  };
  if (flag("mobile")) {
    const { defaultBrowserType, ...d } = devices[IPHONE];
    Object.assign(options, d);
  } else {
    options.viewport = { width: 1366, height: 860 };
  }
  // Browser language only (Accept-Language / navigator.language), e.g. --locale=it-IT.
  // It does not change the Instagram account's language setting.
  const locale = args.find((a) => a.startsWith("--locale="));
  if (locale) options.locale = locale.split("=")[1];
  options.colorScheme = flag("dark") ? "dark" : "light";

  const context = await chromium.launchPersistentContext(PROFILE, options);

  if (flag("userscript")) {
    const us = path.join(root, "dist", "instagram-clean.user.js");
    let code = fs.readFileSync(us, "utf8");
    // Honour @noframes like the Userscripts app (Playwright injects into every frame).
    if (/^\/\/\s*@noframes\b/m.test(code)) code = `if (window.top === window) {\n${code}\n}`;
    await context.addInitScript({ content: code });
  }

  // Console lines: keep only our own messages and errors (no page content).
  const consoleLog = [];
  const watch = (page) =>
    page.on("console", (m) => {
      const t = m.text();
      if (t.includes("[Instagram Clean]") || m.type() === "error")
        consoleLog.push({ t: new Date().toISOString(), type: m.type(), text: t.slice(0, 200), url: page.url() });
    });
  context.pages().forEach(watch);
  context.on("page", watch);

  const page = () => context.pages().filter((p) => !p.isClosed()).slice(-1)[0] || null;
  if (!page()) await context.newPage();
  await page().goto("https://www.instagram.com/", { waitUntil: "domcontentloaded" });

  const helpers = {
    context,
    devices,
    fs,
    path,
    root,
    OUT,
    get page() {
      return page();
    },
    consoleLog,
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
    async loggedIn() {
      const names = (await context.cookies("https://www.instagram.com")).map((c) => c.name);
      return names.includes("sessionid"); // name only, the value is never read
    },
    async shot(name, opts = {}) {
      const file = path.join(SHOTS, `${name}.png`);
      await page().screenshot({ path: file, ...opts });
      return path.relative(root, file);
    },
    save(name, data) {
      const file = path.join(OUT, name);
      fs.writeFileSync(file, typeof data === "string" ? data : JSON.stringify(data, null, 1));
      return path.relative(root, file);
    },
    // Runs tools/phase0-probe.js in the page and returns its report.
    async probe() {
      const src = fs.readFileSync(path.join(root, "tools", "phase0-probe.js"), "utf8");
      await page().evaluate(() => { window.__probe = null; window.copy = (s) => (window.__probe = s); });
      await page().evaluate(src);
      return JSON.parse(await page().evaluate(() => window.__probe));
    },
  };

  const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;
  const server = http.createServer(async (req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", async () => {
      const send = (code, obj) => {
        res.writeHead(code, { "content-type": "application/json" });
        res.end(JSON.stringify(obj, null, 1));
      };
      try {
        if (req.url === "/status")
          return send(200, { mode: { ext: flag("ext"), userscript: flag("userscript"), mobile: flag("mobile") }, url: page() && page().url(), loggedIn: await helpers.loggedIn() });
        if (req.url === "/quit") {
          send(200, { bye: true });
          await context.close();
          return process.exit(0);
        }
        if (req.url === "/run") return send(200, await new AsyncFunction("h", body)(helpers));
        send(404, { error: "unknown endpoint" });
      } catch (e) {
        send(500, { error: String((e && e.stack) || e).slice(0, 1500) });
      }
    });
  });
  server.listen(port, "127.0.0.1", () =>
    console.log(`Research browser ready on http://127.0.0.1:${port} (ext=${flag("ext")}, userscript=${flag("userscript")}, mobile=${flag("mobile")})`)
  );
  context.on("close", () => process.exit(0));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
