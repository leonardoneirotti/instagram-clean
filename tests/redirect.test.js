// Unit tests for the URL rules (no browser needed). Run: npm test
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ctx = { URLSearchParams };
ctx.globalThis = ctx;
vm.createContext(ctx);
for (const f of ["selectors.js", "filter.js"]) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "extension", "src", "shared", f), "utf8"), ctx);
}
const target = (p, s = "") => ctx.IGClean.redirectTarget(p, s);

test("Reels tab and audio pages go home", () => {
  assert.strictEqual(target("/reels/"), "/");
  assert.strictEqual(target("/reels"), "/");
  assert.strictEqual(target("/reels/audio/12345678901234567/"), "/");
});

test("Reels viewer and single reel open as the same post", () => {
  assert.strictEqual(target("/reels/AbCdEf12345/"), "/p/AbCdEf12345/");
  assert.strictEqual(target("/reel/AbCdEf12345/"), "/p/AbCdEf12345/");
  assert.strictEqual(target("/reel/Ab_8-x2/"), "/p/Ab_8-x2/");
});

test("Home opens the Following feed unless a feed was chosen", () => {
  assert.strictEqual(target("/"), "/?variant=following");
  assert.strictEqual(target("/", "?variant=home"), null); // "For you" stays reachable
  assert.strictEqual(target("/", "?variant=following"), null); // no loop
});

test("Posts, profiles and everything else are never redirected", () => {
  for (const p of ["/p/AbCdEf12345/", "/xxx/", "/xxx/reels/", "/xxx/reel/XyZ98765432/", "/xxx/p/XyZ98765432/", "/explore/", "/direct/inbox/", "/stories/xxx/123/"]) {
    assert.strictEqual(target(p), null, p);
  }
});
