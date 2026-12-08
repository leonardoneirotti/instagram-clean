// Fails if dist/ does not match what `npm run build` would produce from the current sources.
//   node scripts/check-dist.js           compare with the files on disk (used by CI)
//   node scripts/check-dist.js --staged  compare with what is staged for commit (pre-commit hook)

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { build, DIST, FILES } = require("./build-userscript.js");

const staged = process.argv.includes("--staged");
const root = path.join(__dirname, "..");
const norm = (s) => s.replace(/\r\n/g, "\n");

function current(file) {
  const rel = path.posix.join("dist", file);
  try {
    if (staged) return execFileSync("git", ["show", `:${rel}`], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    return fs.readFileSync(path.join(DIST, file), "utf8");
  } catch {
    return null;
  }
}

const expected = build();
const stale = Object.keys(FILES).filter((k) => {
  const have = current(FILES[k]);
  return have === null || norm(have) !== expected[k];
});

if (stale.length) {
  console.error(`dist/ is out of date (${stale.map((k) => FILES[k]).join(", ")}).`);
  console.error("Run:  npm run build  then  git add dist/  and commit again.");
  process.exit(1);
}
console.log("dist/ is up to date.");
