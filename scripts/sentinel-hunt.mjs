// Sentinel's code hunt, one run (.github/workflows/sentinel.yml, docs/SENTINEL.md). Every 30 minutes:
//   live     placetta.com and its sitemap answer, with the page they should be
//   ci       the newest run of each check and deploy on main passed
//   jobs     the scheduled watchers (heartbeat, probe, edge finder, quality, nightly flows, production scan) passed
//   sweep    the customers' Sentinel sweep (monitor, every 30 minutes) is still writing
//   test:*   one of the repo's own test suites, in rotation: a test that starts failing on its own (a date in it, a
//            page it reads) is found the day it does, not at the next push
// Each finding opens one GitHub issue labelled sentinel; it closes itself after its check runs clean twice in a row.
// Writes sentinel.json (this run's findings and new ones) and a step summary. DRY=1 writes nothing to GitHub.
import { execSync } from "node:child_process";
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { again, BUILD_FIRST, readsBuilt, reconcile, redact, ROTATION, rotationPick } from "./sentinel-issues.mjs";

const REPO = process.env.GITHUB_REPOSITORY ?? "notlsz/placetta";
const GH = process.env.GITHUB_TOKEN ?? "";
const DRY = process.env.DRY === "1" || !GH;
const SITE = process.env.SITE ?? "https://placetta.com";
const REF = "esquxzcfsylffuijvzec";
const MAIN = ["ci.yml", "deploy-site.yml", "deploy-functions.yml", "deploy-filer.yml"];
const WATCHERS = ["heartbeat.yml", "probe.yml", "edges.yml", "quality.yml", "flows-nightly.yml", "scan-production.yml"];

const findings = [], checked = [];
const find = (scope, key, severity, title, body) => findings.push({ fp: `${scope}:${key}`, scope, severity, title: `Sentinel: ${title}`, body });

// A read is asked again when the connection dropped under it (after the test suite's minutes the one kept open is dead);
// a write is asked once, and the read before it has already put a live connection in its place.
async function gh(path, init = {}) {
  const ask = async () => {
    const r = await fetch(`https://api.github.com/${path}`, { ...init, signal: AbortSignal.timeout(30_000), headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${GH}`, "X-GitHub-Api-Version": "2022-11-28", ...(init.body ? { "Content-Type": "application/json" } : {}) } });
    if (!r.ok) throw Object.assign(new Error(`${init.method ?? "GET"} ${path}: ${r.status} ${(await r.text()).slice(0, 200)}`), { answered: true });
    return r.status === 204 ? null : r.json();
  };
  return (init.method ?? "GET") === "GET" ? again(ask) : ask();
}

// live: the site and its sitemap
{
  checked.push("live");
  for (const [path, want] of [["/", /placetta/i], ["/sitemap.xml", /<urlset|<sitemapindex/]]) {
    try {
      // twice, 15 seconds apart, so one dropped request isn't an issue
      const get = () => fetch(SITE + path, { signal: AbortSignal.timeout(20_000), redirect: "follow" });
      let r = await get().catch(() => null);
      if (!r || !r.ok) { await new Promise(ok => setTimeout(ok, 15_000)); r = await get(); }
      const t = await r.text();
      if (!r.ok) find("live", path, "high", `${SITE}${path} answers ${r.status}`, `GET ${SITE}${path} returned HTTP ${r.status}.`);
      else if (!want.test(t)) find("live", path, "high", `${SITE}${path} isn't the page it should be`, `GET ${SITE}${path} returned 200, but without ${want}. First 300 characters:\n\n\`\`\`\n${t.slice(0, 300)}\n\`\`\``);
    } catch (e) { find("live", path, "high", `${SITE}${path} didn't answer`, `GET ${SITE}${path} failed: ${String(e).slice(0, 300)}`); }
  }
}

// ci and jobs: the newest finished run of each workflow
async function latest(file, branch) {
  const q = `repos/${REPO}/actions/workflows/${file}/runs?status=completed&per_page=1${branch ? `&branch=${branch}` : ""}`;
  return (await gh(q)).workflow_runs?.[0] ?? null;
}
if (GH) {
  for (const [scope, files, branch, sev] of [["ci", MAIN, "main", "high"], ["jobs", WATCHERS, "", "medium"]]) {
    let ok = true;
    for (const f of files) {
      try {
        const run = await latest(f, branch);
        if (run && ["failure", "timed_out", "startup_failure"].includes(run.conclusion))
          find(scope, f, sev, `${run.name} failed${branch ? ` on ${branch}` : ""}`, `The newest finished run of ${f}${branch ? ` on ${branch}` : ""} ended ${run.conclusion}: ${run.html_url} (commit ${run.head_sha.slice(0, 9)}, ${run.updated_at}).`);
      } catch (e) { ok = false; console.error(String(e).slice(0, 200)); }
    }
    if (ok) checked.push(scope);
  }
}

// sweep: the customers' Sentinel still writing (only once it has written anything)
if (process.env.SUPABASE_ACCESS_TOKEN) {
  try {
    const r = await fetch(`https://api.supabase.com/v1/projects/${REF}/database/query`, {
      method: "POST", signal: AbortSignal.timeout(30_000),
      headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query: "select extract(epoch from now() - max(last_seen))::int as age from public.sentinel_findings" }),
    });
    const rows = await r.json();
    if (r.ok && Array.isArray(rows)) {
      checked.push("sweep");
      const age = rows[0]?.age;
      if (typeof age === "number" && age > 5400) find("sweep", "stale", "high", "the customers' Sentinel sweep has stopped", `No business was reviewed for ${Math.round(age / 60)} minutes; it runs every 30. Check tick() (migration 20261214070000_sentinel) and the monitor function's logs for "sentinel".`);
    }
  } catch (e) { console.error("sweep check", String(e).slice(0, 200)); }
}

// one test suite, in rotation
const test = process.env.TEST || rotationPick(ROTATION, Date.now());
{
  // a suite that reads what the build makes gets it built first: this checkout is fresh, and a missing file is not a
  // failing test (2026-12-29). A build that fails is its own finding, and the suite waits for the next turn.
  let built = true;
  if (readsBuilt(test, JSON.parse(readFileSync("package.json", "utf8")).scripts, f => readFileSync(f, "utf8")).length) {
    checked.push("build");
    try { execSync(BUILD_FIRST, { stdio: "pipe", timeout: 10 * 60_000, maxBuffer: 64 << 20 }); }
    catch (e) { built = false; find("build", "fails", "high", "the site's built files don't build on main", `\`${BUILD_FIRST}\` failed on main (${process.env.GITHUB_SHA?.slice(0, 9) ?? "local"}), so \`npm run ${test}\`, which reads what it makes, was not run.\n\n\`\`\`\n${`${e.stdout ?? ""}\n${e.stderr ?? ""}`.slice(-2500)}\n\`\`\``); }
  }
  if (built) checked.push(test);
  // test:lessons in one time zone here (2026-12-30): its three take 21 minutes on GitHub's machine, past this run's 15 and the job's 25, so built or not
  // it could not have passed here. CI and the nightly walk run all three
  if (built) try { execSync(`npm run -s ${test}`, { stdio: "pipe", timeout: 15 * 60_000, maxBuffer: 64 << 20, env: { ...process.env, LESSONS_TZ: "UTC" } }); }
  catch (e) {
    const out = `${e.stdout ?? ""}\n${e.stderr ?? ""}`;
    const fails = out.split("\n").filter(l => /^FAIL\b|✘|Error:|failed/.test(l)).slice(0, 12);
    find(test, "fails", "high", `npm run ${test} fails on main`, `\`npm run ${test}\` failed on main (${process.env.GITHUB_SHA?.slice(0, 9) ?? "local"}), with nothing pushed to it since its last pass in CI, so a date, a page it reads or the run order broke it.\n\n\`\`\`\n${(fails.length ? fails.join("\n") : out.slice(-2500)).slice(0, 3000)}\n\`\`\``);
  }
}

// GitHub issues: open new ones, keep the rest current, close the cleared
let fresh = [];
if (!DRY) {
  const open = [];
  for (let page = 1; page < 10; page++) { const xs = await gh(`repos/${REPO}/issues?labels=sentinel&state=open&per_page=100&page=${page}`); open.push(...xs.filter(i => !i.pull_request)); if (xs.length < 100) break; }
  const plan = reconcile(open, findings, checked);
  for (const c of plan.create) { const i = await gh(`repos/${REPO}/issues`, { method: "POST", body: JSON.stringify({ title: c.title, body: c.body, labels: ["sentinel", `sentinel:${c.severity}`] }) }); fresh.push({ ...c, number: i.number, url: i.html_url }); }
  for (const u of plan.update) await gh(`repos/${REPO}/issues/${u.number}`, { method: "PATCH", body: JSON.stringify({ body: u.body }) });
  for (const c of plan.close) { await gh(`repos/${REPO}/issues/${c.number}/comments`, { method: "POST", body: JSON.stringify({ body: c.comment }) }); await gh(`repos/${REPO}/issues/${c.number}`, { method: "PATCH", body: JSON.stringify({ state: "closed", state_reason: "completed" }) }); }
  console.log(`issues: ${plan.create.length} opened, ${plan.update.length} updated, ${plan.close.length} closed`);
}

writeFileSync("sentinel.json", JSON.stringify({ checked, findings: findings.map(f => ({ ...f, body: redact(f.body) })), fresh }, null, 2));
const sum = [`## Sentinel`, `Checked: ${checked.join(", ")}`, findings.length ? findings.map(f => `- **${f.severity}** ${redact(f.title)}`).join("\n") : "Nothing found.", fresh.length ? `\nNew issues: ${fresh.map(f => `#${f.number}`).join(", ")}` : ""].join("\n");
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, sum + "\n");
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `fixable=${fresh.filter(f => f.fp.startsWith("test:") || f.fp.startsWith("ci:")).length}\n`);
console.log(sum);
