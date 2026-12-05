#!/usr/bin/env node
/* npm run test:ci-local: every test CI runs, here, before a push.

   Why (Dec 4): three new tools passed the suites run by hand and failed CI's test:extreme ("every tool, once with good
   input and once with bad"), a suite nobody ran. A list kept by hand drifts from CI's; this reads CI's own steps
   (.github/workflows/ci.yml) and runs each `npm run test:*` there, four at a time, and says which failed.

   It builds what CI builds first (the site's scripts and the guides), so test:seo reads today's guides.
   With Postgres installed it also runs CI's database job (db:migrations-and-tests: scripts/test-db-local.sh).
   Options: --skip a,b   leave some out (the browser ones need Playwright: test:crash, test:touch)
            --only a,b   run just these
   Exits 1 when any fails. */

import { readFileSync } from "node:fs";
import { spawn } from "node:child_process";

const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf("--" + k); return i < 0 ? "" : args[i + 1] ?? ""; };
const skip = new Set(opt("skip").split(",").filter(Boolean)), only = new Set(opt("only").split(",").filter(Boolean));
const ci = readFileSync(new URL("../.github/workflows/ci.yml", import.meta.url), "utf8");
// tests that need the live model (keys) or a database aren't run here
const NEEDS_MORE = new Set(["test:eval"]);
const tests = [...new Set([...ci.matchAll(/npm run (test:[a-z0-9-]+)/g)].map(m => m[1]))]
  .filter(t => !NEEDS_MORE.has(t) && !skip.has(t) && (!only.size || only.has(t)));
// every name read from CI is a script here (Dec 4: the pattern had no digits, so test:visa-e2e ran as "test:visa-e")
const scripts = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).scripts ?? {};
const unknown = tests.filter(t => !scripts[t]);
if (unknown.length) { console.log(`FAIL not scripts in package.json, though CI names them: ${unknown.join(", ")}`); process.exit(1); }

// CI's database job too (every migration on a fresh Postgres, then supabase/tests), when Postgres is installed here:
// scripts/test-db-local.sh, which skips itself where it isn't (Dec 4: two database tests broke and nothing local ran them)
const DB = "db:migrations-and-tests";
if (!skip.has(DB) && (!only.size || only.has(DB))) tests.push(DB);
// CI's checks that aren't `npm run test:*` steps (Dec 4: the Types step, `tsc -b`, failed on a component a narrower local
// tsc didn't cover; and the generated files' --check steps failed twice): each runs as CI runs it
const CMD = {
  "types (tsc -b)": ["npx", ["tsc", "-b"]],
  "filing coverage --check": ["node", ["scripts/filing-coverage.mjs", "--check"]],
  "lines --check": ["python3", ["scripts/build-lines.py", "--check"]],
  "plain words": ["node", ["scripts/plain-words.mjs"]],
};
for (const k of Object.keys(CMD)) if (!skip.has(k) && !only.size) tests.unshift(k);
const run = t => new Promise(res => {
  const t0 = Date.now();
  const p = t === DB ? spawn("bash", ["scripts/test-db-local.sh"], { stdio: ["ignore", "pipe", "pipe"] })
    : CMD[t] ? spawn(CMD[t][0], CMD[t][1], { stdio: ["ignore", "pipe", "pipe"] })
    : spawn("npm", ["run", "-s", t], { stdio: ["ignore", "pipe", "pipe"] });
  let out = "";
  p.stdout.on("data", d => { out += d; }); p.stderr.on("data", d => { out += d; });
  p.on("close", code => { console.log(`${code === 0 ? "ok  " : "FAIL"} ${t} (${Math.round((Date.now() - t0) / 1000)}s)`); res({ t, code, out }); });
});

// what CI builds before the tests that read it: the site's scripts and the guides (built, never committed; CLAUDE.md)
if (tests.some(t => ["test:seo", "test:leak"].includes(t))) {
  const { readFileSync } = await import("node:fs");
  const datesBefore = readFileSync("scripts/guides-dates.json", "utf8");
  for (const step of ["beam", "site:check", "guides:build"]) {
    const code = await new Promise(res => spawn("npm", ["run", "-s", step], { stdio: "ignore" }).on("close", res));
    if (code !== 0) { console.log(`FAIL ${step}, which the site's tests need`); process.exit(1); }
  }
  // CI's "Generated site files": a guide page that changed has its date recorded (npm run guides, then commit it)
  // (compared with the file as it was before the build, so an uncommitted `npm run guides` passes and a missing one fails)
  if (readFileSync("scripts/guides-dates.json", "utf8") !== datesBefore) { console.log("FAIL scripts/guides-dates.json changed in the build: run npm run guides and commit it"); process.exit(1); }
}

const failed = [];
const queue = [...tests];
await Promise.all(Array.from({ length: 4 }, async () => { for (let t; (t = queue.shift());) { const r = await run(t); if (r.code !== 0) failed.push(r); } }));
for (const f of failed) console.log(`\n--- ${f.t}\n${f.out.split("\n").filter(l => /FAIL|Error|error|failed/.test(l)).slice(-15).join("\n")}`);
console.log(`\n${tests.length - failed.length} of ${tests.length} suites passed${failed.length ? `; failed: ${failed.map(f => f.t).join(", ")}` : ""}`);
process.exit(failed.length ? 1 : 0);
