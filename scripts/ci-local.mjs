#!/usr/bin/env node
/* npm run test:ci-local: every test CI runs, here, before a push.

   Why (Dec 4): three new tools passed the suites run by hand and failed CI's test:extreme ("every tool, once with good
   input and once with bad"), a suite nobody ran. A list kept by hand drifts from CI's; this reads CI's own steps
   (.github/workflows/ci.yml) and runs each `npm run test:*` there, as many at a time as the machine has CPUs (up to
   four), and says which failed.

   It builds what CI builds first (the site's scripts and the guides), so test:seo reads today's guides, and runs CI's
   functions job (the server copy's build, its size against Supabase's limit, deno check and deno test) where Deno is.
   With Postgres installed it also runs CI's database job (db:migrations-and-tests: scripts/test-db-local.sh).
   Options: --skip a,b   leave some out (the browser ones need Playwright: test:crash, test:touch)
            --only a,b   run just these
            --fresh      run again what already passed today on exactly this tree (scripts/ci-keep.mjs keeps it)
   Exits 1 when any fails. */

import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { execFileSync, spawn } from "node:child_process";
import { availableParallelism } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { keyOf, line, passed } from "./ci-keep.mjs";

const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf("--" + k); return i < 0 ? "" : args[i + 1] ?? ""; };
const skip = new Set(opt("skip").split(",").filter(Boolean)), only = new Set(opt("only").split(",").filter(Boolean));
// CI's steps, never its comments: one said a suite is not run by name here, and by naming it ran it (Dec 24)
const ci = readFileSync(new URL("../.github/workflows/ci.yml", import.meta.url), "utf8").split("\n").filter(l => !/^\s*#/.test(l)).join("\n");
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
  // the security job's gitleaks step, over the commits about to be pushed (2026-12-17: a vendored folder went to main
  // unscanned and that job went red on a placeholder); skips itself where gitleaks isn't installed
  "secret scan (gitleaks)": ["bash", ["scripts/secret-scan-local.sh"]],
  // the small checks CI's jobs call by their file, which the pattern above can't see: three seconds here, or an hour later there
  "tools (node --test)": ["node", ["--test", "scripts/agent-ready.test.mjs", "scripts/soc2-evidence.test.mjs", "scripts/log-export.test.mjs", "scripts/access-review.test.mjs", "scripts/mint-role-key.test.mjs", "scripts/waiting.test.mjs", "scripts/schedule-age.test.mjs", "scripts/fit-pages.test.mjs"]],
  "dependabot": ["node", ["scripts/check-dependabot.mjs"]],
};
// CI calls these by their file too, and a push doesn't run them: why, for each. `npm run test:lessons` holds this and the lists
// above to ci.yml, so a new one is decided on, never missed
const NOT_HERE = {
  "scripts/pay-walk.mjs": "Postgres, Deno and a browser together",
  "scripts/tenancy/run.ts": "Postgres and Deno together", "scripts/e2e/team.ts": "the same", "scripts/e2e/run.ts": "the same", "scripts/e2e/cpu.ts": "the same, and it holds nothing up in CI either",
  "scripts/restore-selftest.sh": "a backup and its restore: by hand when a migration makes something outside the public schema",
};
for (const k of Object.keys(CMD)) if (!skip.has(k) && !only.size) tests.unshift(k);
// CI's walk from every way in to the pay page, and a mistyped address on every form (scripts/buy-walk.mjs, in its "pay" job). It
// needs a browser and no database, so a push that changes the website runs it here. 2026-12-25: /government asked for an office
// before an address, everything here passed, and that walk said so in CI once the page was already live
const WALK = "test:buy", SITE = /^(site\/|vercel\.json$|scripts\/(seo\/|build-guides|guides|buy-walk)|src\/(site|start|plan)\/|src\/(emailFix|pricing)\.ts$)/;
const touches = () => { try { return execFileSync("git", ["diff", "--name-only", "origin/main"], { encoding: "utf8" }).split("\n").some(f => SITE.test(f)); } catch { return true; } };
if (!skip.has(WALK) && (only.size ? only.has(WALK) : touches())) tests.push(WALK);
// CI installs package-lock.json's packages; a machine that has others tests something CI doesn't run, and can stop before
// what CI would find (2026-12-24: a package added that day was missing here, and its error hid a failing test behind it)
const behind = Object.entries(JSON.parse(readFileSync(new URL("../package-lock.json", import.meta.url), "utf8")).packages).filter(([k, v]) => k.startsWith("node_modules/") && !v.link && !v.optional).flatMap(([k, v]) => {
  let have = "missing"; try { have = JSON.parse(readFileSync(new URL(`../${k}/package.json`, import.meta.url), "utf8")).version; } catch { /* missing */ }
  return have === v.version ? [] : [`${k.slice(13)} ${have} (CI: ${v.version})`];
});
if (behind.length) console.log(`note ${behind.length} packages here aren't the ones CI installs, so a pass or a failure here may not be CI's: ${behind.slice(0, 8).join(", ")}. Fix: npm ci`);
// and CI's browser is the filer's Playwright's. Another build, with other fonts, sets a line of text its own way (2026-12-26: words that
// fitted their blank here were cut there, once the page was live)
const buildOf = (...paths) => { for (const p of paths) try { return JSON.parse(readFileSync(p, "utf8")).browsers.find(b => b.name === "chromium-headless-shell").revision; } catch { /* not there */ } return ""; };
const FILER = new URL("../worker/filer/node_modules/playwright-core/", import.meta.url), mine = process.env.PLAYWRIGHT ? dirname(process.env.PLAYWRIGHT) : "";
const theirs = buildOf(new URL("browsers.json", FILER)), ours = mine ? buildOf(join(mine, "browsers.json"), join(mine, "../playwright-core/browsers.json"), join(mine, "node_modules/playwright-core/browsers.json")) : theirs;
if (theirs && ours !== theirs) console.log(`note the browser here is build ${ours || "unknown"} and CI's is ${theirs}: what fits in one can be cut in the other. CI's own: PLAYWRIGHT_BROWSERS_PATH=<a folder> node worker/filer/node_modules/playwright-core/cli.js install chromium-headless-shell, then run this with that folder and PLAYWRIGHT=${fileURLToPath(FILER)}index.mjs`);
// what this exact tree has already passed today, when a machine stopped a run half way (scripts/ci-keep.mjs)
const git = (...a) => { try { return execFileSync("git", a, { encoding: "utf8" }).trim(); } catch { return ""; } };
const KEY = only.size ? null : keyOf({ tree: git("rev-parse", "HEAD^{tree}"), main: git("rev-parse", "origin/main"), node: process.version, browser: `${ours}/${theirs}/${process.env.CHROMIUM_PATH ?? ""}`, packages: behind.join(), dirty: git("status", "--porcelain") });
const RECORD = KEY && join(git("rev-parse", "--path-format=absolute", "--git-common-dir"), "ci-passed", KEY);
if (RECORD) mkdirSync(dirname(RECORD), { recursive: true });
const kept = RECORD && !args.includes("--fresh") && existsSync(RECORD) ? passed(readFileSync(RECORD, "utf8")) : new Set();
const note = t => { if (RECORD) appendFileSync(RECORD, line(t)); };
if (kept.size) console.log(`kept ${kept.size} that passed earlier today on exactly this tree: ${[...kept].join(", ")}`);
const run = t => new Promise(res => {
  const t0 = Date.now();
  const p = t === DB ? spawn("bash", ["scripts/test-db-local.sh"], { stdio: ["ignore", "pipe", "pipe"] })
    : CMD[t] ? spawn(CMD[t][0], CMD[t][1], { stdio: ["ignore", "pipe", "pipe"] })
    : spawn("npm", ["run", "-s", t], { stdio: ["ignore", "pipe", "pipe"] });
  let out = "";
  p.stdout.on("data", d => { out += d; }); p.stderr.on("data", d => { out += d; });
  p.on("close", code => { if (code === 0) note(t); console.log(`${code === 0 ? "ok  " : "FAIL"} ${t} (${Math.round((Date.now() - t0) / 1000)}s)`); res({ t, code, out }); });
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
// CI's functions job, none of whose steps is `npm run test:*` (Dec 9: agent-run went over its 4.6 MB line four times in
// one day, twice on main, each found only by that job): the server copy built as CI builds it, every function measured
// the way Supabase counts it, type-checked and tested. Before the suites, which rebuild the server copy while they run.
// It needs Deno, as that job does; where there is none it says so and goes on.
const FN = "functions (build:agent, function-size, deno check, deno test)";
if (!skip.has("functions") && (!only.size || only.has("functions"))) {
  const deno = await new Promise(res => spawn("deno", ["--version"], { stdio: "ignore" }).on("error", () => res(false)).on("close", c => res(c === 0)));
  if (deno && kept.has(FN)) tests.unshift(FN);
  else if (!deno) console.log(`skip ${FN}: no deno on PATH here, so only CI's functions job measures the functions`);
  else {
    const t0 = Date.now(), steps = [["npm", ["run", "-s", "build:agent"]], ["node", ["scripts/function-size.mjs", "deno"]],
      ...readdirSync("supabase/functions").filter(d => existsSync(`supabase/functions/${d}/index.ts`)).sort().map(d => ["deno", ["check", `supabase/functions/${d}/index.ts`]]),
      ["deno", ["test", "-A", "supabase/functions"]]];
    let out = "", code = 0;
    for (const [c, a] of steps) {
      out += `$ ${c} ${a.join(" ")}\n`;
      code = await new Promise(res => { const p = spawn(c, a, { stdio: ["ignore", "pipe", "pipe"] }); p.stdout.on("data", d => { out += d; }); p.stderr.on("data", d => { out += d; }); p.on("close", res); });
      if (code !== 0) break;
    }
    console.log(`${code === 0 ? "ok  " : "FAIL"} ${FN} (${Math.round((Date.now() - t0) / 1000)}s)`);
    tests.unshift(FN); if (code === 0) note(FN);
    if (code !== 0) failed.push({ t: FN, code, out });
  }
}
const queue = [...tests].filter(t => t !== FN && !kept.has(t));
// as many suites at once as there are CPUs, up to four (Dec 9: on a 2-CPU machine four at once put the load at 9.8, and two
// timing checks, test:human's 270-second token and test:lessons' "a long line is read in under a second", failed there
// and passed alone)
const WORKERS = Math.max(1, Math.min(4, availableParallelism()));
await Promise.all(Array.from({ length: WORKERS }, async () => { for (let t; (t = queue.shift());) { const r = await run(t); if (r.code !== 0) failed.push(r); } }));
// the lines that say what failed, each with the detail under it; only where there are none, whatever mentions an error ("no error"
// in a line that passed pushed thirteen real ones off the end: docs/LESSONS.md, 2026-12-31)
const said = out => { const l = out.split("\n"), hit = l.flatMap((x, i) => /^\s*(FAIL|not ok|XX )|too large/.test(x) ? [x, ...(/^\s{4,}\S/.test(l[i + 1] ?? "") ? [l[i + 1].slice(0, 600)] : [])] : []); return (hit.length ? hit.slice(0, 40) : l.filter(x => !/^ok /.test(x) && /Error|error|failed|^\$ /.test(x)).slice(-15)).join("\n"); };
for (const f of failed) console.log(`\n--- ${f.t}\n${said(f.out)}`);
if (!only.size) console.log(`\nonly CI runs: ${Object.entries(NOT_HERE).map(([f, why]) => `${f} (${why})`).join("; ")}`);
console.log(`\n${tests.length - failed.length} of ${tests.length} suites passed${kept.size ? ` (${tests.filter(t => kept.has(t)).length} of them earlier today, on exactly this tree)` : ""}${failed.length ? `; failed: ${failed.map(f => f.t).join(", ")}` : ""}`);
process.exit(failed.length ? 1 : 0);
