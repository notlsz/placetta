// npm run test:fda (with the other small script tests): the filing worker's deploy, against a GitHub, a Render and a worker
// made up here. The script itself is run, as the workflow runs it.
import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { filesOf, plan, touched } from "./filer-deploy.mjs";

const REPO = "notlsz/placetta", A = "a".repeat(40), B = "b".repeat(40), C = "c".repeat(40), short = (s) => s.slice(0, 9);
const ran = (head_sha, o = {}) => ({ head_sha, event: "push", head_repository: { full_name: REPO }, ...o });
const changed = (...names) => ({ status: "ahead", files: names.map((filename) => ({ filename })) });
const WORKER = "worker/filer/src/agent.ts", OUT = [];

/** One run of the script. passed: CI's successful runs, newest first. diffs: "from...to" (nine letters each) -> what GitHub
 *  says changed. at: what the worker says, then what it says once Render has deployed. */
async function run({ passed, diffs = {}, at, after = at, key = "https://hook.test/deploy/srv-1?key=s3cret", render = 200, cwd }) {
  const calls = [], seen = { deployed: false };
  const server = createServer((q, s) => {
    const u = new URL(q.url, "http://x"), json = (code, x) => { s.writeHead(code, { "content-type": "application/json" }); s.end(JSON.stringify(x)); };
    if (u.pathname === "/healthz") { const v = seen.deployed ? after : at; return v === null ? (s.writeHead(502), s.end("<html>")) : json(v.status ?? 200, v); }
    if (u.pathname.startsWith("/deploy/")) { calls.push({ method: q.method, ref: u.searchParams.get("ref"), key: u.searchParams.get("key") }); seen.deployed = render === 200; return json(render, {}); }
    if (u.pathname.endsWith("/actions/workflows/ci.yml/runs")) return json(200, { workflow_runs: passed });
    const c = /\/compare\/(\w+)\.\.\.(\w+)$/.exec(u.pathname);
    if (c) { const d = short(c[1]) === short(c[2]) ? { status: "identical", files: [] } : diffs[`${short(c[1])}...${short(c[2])}`]; return d ? json(200, d) : json(404, { message: "Not Found" }); }
    json(404, {});
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const base = `http://127.0.0.1:${server.address().port}`;
  const p = spawn(process.execPath, [new URL("./filer-deploy.mjs", import.meta.url).pathname], { cwd,
    env: { PATH: process.env.PATH, GITHUB_REPOSITORY: REPO, GITHUB_API_URL: base, FILER_URL: base, FILER_BEAT_MS: "5", HOOK: key && key.replace("https://hook.test", base), GH_TOKEN: "t" } });
  let out = ""; p.stdout.on("data", (d) => out += d); p.stderr.on("data", (d) => out += d);
  const code = await new Promise((ok) => p.on("close", ok));
  server.close(); OUT.push(out);
  return { code, out, calls };
}

test("a change to the worker is deployed once, as the version that passed, and is done when the worker says so", async () => {
  const r = await run({ passed: [ran(B), ran(A)], at: { commit: short(A) }, after: { commit: short(B) }, diffs: { [`${short(A)}...${short(B)}`]: changed("README.md", WORKER) } });
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(r.calls, [{ method: "POST", ref: B, key: "s3cret" }]);
  assert.match(r.out, /The filing worker runs bbbbbbbbb/);
});

test("2026-12-27: a push whose own checks gave way to a newer push's is deployed with the newer one", async () => {
  // B changed the worker and its run was cancelled; C, which passed, changed a page only
  const r = await run({ passed: [ran(C), ran(A)], at: { commit: short(A) }, after: { commit: short(C) }, diffs: { [`${short(A)}...${short(C)}`]: changed(WORKER, "site/index.html") } });
  assert.equal(r.code, 0, r.out); assert.equal(r.calls.length, 1); assert.equal(r.calls[0].ref, C);
});

test("nothing the worker is built from changed, or it already runs a later version: nothing is deployed", async () => {
  const same = await run({ passed: [ran(B), ran(A)], at: { commit: short(A) }, diffs: { [`${short(A)}...${short(B)}`]: changed("site/index.html", "src/App.tsx") } });
  assert.equal(same.code, 0, same.out); assert.equal(same.calls.length, 0); assert.match(same.out, /nothing it is built from has changed/);
  const later = await run({ passed: [ran(B), ran(A)], at: { commit: short(C) }, diffs: { [`${short(C)}...${short(B)}`]: { status: "behind", files: [] }, [`${short(A)}...${short(B)}`]: changed(WORKER) } });
  assert.equal(later.code, 0, later.out); assert.equal(later.calls.length, 0);
});

test("a worker too old to say what it runs, or too far back to list, is deployed", async () => {
  const old = await run({ passed: [ran(B), ran(A)], at: { version: "2026-11-05" }, after: { commit: short(B) }, diffs: { [`${short(A)}...${short(B)}`]: changed("README.md") } });
  assert.equal(old.code, 0, old.out); assert.equal(old.calls.length, 1); assert.match(old.out, /doesn't say which version/);
  const far = await run({ passed: [ran(B), ran(A)], at: { commit: "0123456ab" }, after: { commit: short(B) }, diffs: { [`0123456ab...${short(B)}`]: changed(...Array.from({ length: 300 }, (_, i) => `docs/${i}.md`)) } });
  assert.equal(far.code, 0, far.out); assert.equal(far.calls.length, 1); assert.match(far.out, /too far back/);
});

test("without the key: red, with what to press, for a version that changes the worker; not for the ones that don't", async () => {
  const red = await run({ key: "", passed: [ran(B), ran(A)], at: { version: "2026-11-05" }, diffs: { [`${short(A)}...${short(B)}`]: changed(WORKER) } });
  assert.equal(red.code, 1); assert.equal(red.calls.length, 0); assert.match(red.out, /::error::The filing worker was not deployed: RENDER_FILER_DEPLOY_HOOK isn't set.*Deploy Hook/);
  const page = await run({ key: "", passed: [ran(B), ran(A)], at: { version: "2026-11-05" }, diffs: { [`${short(A)}...${short(B)}`]: changed("site/index.html") } });
  assert.equal(page.code, 0, page.out); assert.match(page.out, /still behind.*RENDER_FILER_DEPLOY_HOOK/);
});

test("a pull request from a branch called main never counts as a version that passed", async () => {
  const r = await run({ passed: [ran(C, { event: "pull_request", head_repository: { full_name: "someone/placetta" } }), ran(C, { head_repository: { full_name: "someone/placetta" } }), ran(C, { event: "pull_request" }), ran(B), ran(A)],
    at: { commit: short(A) }, after: { commit: short(B) }, diffs: { [`${short(A)}...${short(B)}`]: changed(WORKER) } });
  assert.equal(r.code, 0, r.out); assert.deepEqual(r.calls.map((c) => c.ref), [B]);
  const none = await run({ passed: [ran(C, { event: "pull_request" })], at: { commit: short(A) } });
  assert.equal(none.code, 1); assert.equal(none.calls.length, 0);
});

test("Render refuses, the address is wrong, or the worker never comes up: red, and it says which", async () => {
  const diffs = { [`${short(A)}...${short(B)}`]: changed(WORKER) }, passed = [ran(B), ran(A)], at = { commit: short(A) };
  const no = await run({ passed, at, diffs, render: 404 }); assert.equal(no.code, 1); assert.match(no.out, /Render didn't take the deploy \(HTTP 404\)/);
  const odd = await run({ passed, at, diffs, key: "srv-1 s3cret" }); assert.equal(odd.code, 1); assert.match(odd.out, /isn't a web address/); assert.equal(odd.calls.length, 0);
  const down = await run({ passed, at, diffs, after: null }); assert.equal(down.code, 1); assert.match(down.out, /doesn't say it runs bbbbbbbbb/);
  const stuck = await run({ passed, at, diffs, after: at }); assert.equal(stuck.code, 1);
  // with a key missing the worker answers 503 and still says what it runs
  const keyless = await run({ passed, at, diffs, after: { status: 503, commit: short(B) } }); assert.equal(keyless.code, 0, keyless.out);
});

test("the deploy key is never printed", () => { assert.ok(OUT.length > 10); for (const o of OUT) assert.ok(!o.includes("s3cret"), o); });

test("the list of the worker's files is render.yaml's, and a file moved away counts", () => {
  const globs = filesOf(readFileSync(new URL("../render.yaml", import.meta.url), "utf8"));
  assert.ok(globs.length > 20 && globs.includes("worker/filer/**") && globs.includes("src/renewal.ts") && globs.includes("supabase/functions/file/dest/formation.ts"), globs.join(" "));
  assert.deepEqual(touched(changed("worker/filer/src/a/b.ts", "worker/other.ts", "src/renewal.tsx", "src/renewal.ts"), globs), ["worker/filer/src/a/b.ts", "src/renewal.ts"]);
  assert.deepEqual(touched({ files: [{ filename: "src/x.ts", previous_filename: "src/banking.ts" }] }, globs), ["src/banking.ts"]);
  assert.equal(touched(null, globs), null);
  assert.equal(plan({ want: "b", live: "a", lacks: null, own: null, hook: false }).code, 1, "not known is said, never passed over");
});

test("2026-12-30: a push of more files than GitHub lists is read whole, from git", async () => {
  // two versions in a repository made here: 320 pages of the site, and in the second try one file of the worker's after them
  for (const [more, code, says] of [[[], 0, /changes nothing the filing worker is built from/], [[WORKER], 1, /was not deployed/]]) {
    const dir = mkdtempSync(join(tmpdir(), "filer-")), far = join(dir, "far"), here = join(dir, "here"), git = (cwd, ...x) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...x], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    try {
      mkdirSync(far); git(far, "init", "-q", "-b", "main"); git(far, "config", "uploadpack.allowAnySHA1InWant", "true"); writeFileSync(join(far, "a"), "a"); git(far, "add", "."); git(far, "commit", "-qm", "one"); const one = git(far, "rev-parse", "HEAD"), names = [...Array.from({ length: 320 }, (_, i) => `site/p${i}.html`), ...more];
      for (const n of names) { mkdirSync(dirname(join(far, n)), { recursive: true }); writeFileSync(join(far, n), n); } git(far, "add", "."); git(far, "commit", "-qm", "two"); const two = git(far, "rev-parse", "HEAD"); git(dir, "clone", "-q", "--depth=1", `file://${far}`, "here");
      const r = await run({ cwd: here, key: "", passed: [ran(two), ran(one)], at: { version: "2026-11-05" }, diffs: { [`${short(one)}...${short(two)}`]: changed(...names.slice(0, 300)) } });
      assert.equal(r.code, code, r.out); assert.match(r.out, says); assert.equal(r.calls.length, 0);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }
});
