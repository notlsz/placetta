#!/usr/bin/env node
// Deploy the filing worker (Render, placetta-filer) with the newest version of main that passed CI. Run by
// .github/workflows/deploy-filer.yml when CI has passed on main, or by hand there ("Run workflow").
//
// Why not at the push: the job used to start with a push and wait 50 minutes for CI, which takes one to three hours, so it
// gave up every time, key or no key; and a push whose CI gave way to a newer push's was never deployed at all
// (docs/LESSONS.md, 2026-12-27). Here nothing waits, and nothing is lost with a run: the version the worker says it runs is
// compared with the version that passed. When a file its image is built from differs, that version is deployed, and this
// ends well only once the worker itself says it runs it.
//
// HOOK is the repository secret RENDER_FILER_DEPLOY_HOOK. It is never printed. GH_TOKEN only reads.
import { execFileSync } from "node:child_process";
import { appendFileSync, readFileSync } from "node:fs";
import { HOW } from "./filer-behind.mjs";

/** The files the worker's image is built from: render.yaml's buildFilter, the one list (test:edges, "filer-image"). */
export const filesOf = (yaml) => [...(/buildFilter:[^\n]*\n\s+paths:[^\n]*\n((?:\s+- [^\n]+\n)+)/.exec(yaml)?.[1] ?? "").matchAll(/- (\S+)/g)].map((m) => m[1]);
const re = (g) => new RegExp("^" + g.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*\*/g, "\0").replace(/\*/g, "[^/]*").replace(/\0/g, ".*") + "$");
/** Of two versions as GitHub compared them, the files the worker is built from; null when it can't say (no answer, or a list
 *  cut at GitHub's 300 files that git couldn't make whole). A file moved away counts under its old name too. */
export const touched = (cmp, globs) => !Array.isArray(cmp?.files) || (cmp.files.length >= 300 && !cmp.whole) ? null
  : cmp.files.flatMap((f) => [f.filename, f.previous_filename]).filter((f) => f && globs.some((g) => re(g).test(f)));

/** What to do. want: the version that passed. live: the one the worker says it runs, or null. lacks: the worker's files that
 *  differ between them (null: not known). own: those this version itself changed. hook: is the key there? */
export function plan({ want, live, lacks, own, hook }) {
  if (lacks && !lacks.length) return { deploy: false, code: 0, say: `The filing worker runs ${live}, and nothing it is built from has changed since.` };
  const why = lacks ? `${lacks.length} file${lacks.length === 1 ? "" : "s"} it is built from changed since ${live}` : live ? `it runs ${live}, too far back for GitHub to list what changed` : "it doesn't say which version it runs";
  if (hook) return { deploy: true, code: 0, say: `Deploying ${want} to the filing worker: ${why}.` };
  // no key: red for the version that changes the worker; for the others the nightly check's open issue says it (quality.yml)
  if (own && !own.length) return { deploy: false, code: 0, say: `This version changes nothing the filing worker is built from. The worker is still behind (${why}). ${HOW}` };
  return { deploy: false, code: 1, say: `The filing worker was not deployed: RENDER_FILER_DEPLOY_HOOK isn't set, and ${why}. ${HOW}` };
}

if (process.argv[1] && import.meta.url === new URL(process.argv[1], "file:").href) {
  const env = process.env, repo = env.GITHUB_REPOSITORY || "notlsz/placetta", api = env.GITHUB_API_URL || "https://api.github.com";
  const worker = env.FILER_URL || "https://placetta-filer.onrender.com", hook = (env.HOOK ?? "").trim(), beat = Number(env.FILER_BEAT_MS || 30_000);
  const say = (s) => { console.log(s); if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, `${s}\n`); };
  const stop = (s) => { console.log(`::error::${s}`); if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, `${s}\n`); process.exit(1); };
  const gh = async (path) => { try { const r = await fetch(`${api}/repos/${repo}/${path}`, { signal: AbortSignal.timeout(30_000), headers: { accept: "application/vnd.github+json", ...(env.GH_TOKEN ? { authorization: `Bearer ${env.GH_TOKEN}` } : {}) } }); return r.ok ? await r.json() : null; } catch { return null; } };
  // what the worker says it runs. Its page is read whatever its status: with a key missing it answers 503 and still says it
  const runs = async () => { try { const c = (await (await fetch(`${worker}/healthz`, { signal: AbortSignal.timeout(150_000) })).json())?.commit; return /^[0-9a-f]{7,40}$/.test(c ?? "") ? c.slice(0, 9) : null; } catch { return null; } };

  // what differs between two versions. GitHub lists 300 files at most, and a push that remakes the site's pages has more: then git itself
  // is asked, which has them all (2026-12-30: red for a push of 500 files, none of them the worker's)
  const between = async (a, b) => {
    const c = await gh(`compare/${a}...${b}`); if (!Array.isArray(c?.files) || c.files.length < 300) return c;
    try {
      const git = (...x) => execFileSync("git", x, { encoding: "utf8", maxBuffer: 5e7, timeout: 120_000, stdio: ["ignore", "pipe", "ignore"] }); git("fetch", "-q", "--depth=1", "origin", a, b);
      return { ...c, whole: true, files: git("diff", "--name-only", "--no-renames", a, b).split("\n").filter(Boolean).map((filename) => ({ filename })) };
    } catch { return c; }
  };

  // the newest version of main that passed, and the one before it: pushes to this repository only, never a pull request,
  // whose branch can be called main too
  const passed = ((await gh("actions/workflows/ci.yml/runs?branch=main&status=success&per_page=20"))?.workflow_runs ?? []).filter((r) => r.event !== "pull_request" && r.head_repository?.full_name === repo).map((r) => r.head_sha);
  const [sha, before] = [...new Set(passed)], want = sha?.slice(0, 9);
  if (!sha) stop("GitHub gave no version of main that passed its checks, so nothing was deployed.");
  const globs = filesOf(readFileSync(new URL("../render.yaml", import.meta.url), "utf8"));
  if (!globs.length) stop("render.yaml's buildFilter lists no files, so what the worker is built from isn't known.");
  const live = await runs();
  const p = plan({ want, live, hook: !!hook, lacks: live ? touched(await between(live, sha), globs) : null, own: before ? touched(await between(before, sha), globs) : null });
  if (p.code) stop(p.say);
  say(p.say);
  if (!p.deploy) process.exit(0);

  let to; try { to = new URL(hook); } catch { stop("RENDER_FILER_DEPLOY_HOOK isn't a web address. Render, placetta-filer, Settings, Deploy Hook: copy the whole address."); }
  // this version, not whatever main has reached since: Render builds the commit named in ref
  to.searchParams.set("ref", sha);
  const r = await fetch(to, { method: "POST", signal: AbortSignal.timeout(60_000) }).catch(() => null);
  if (!r?.ok) stop(`Render didn't take the deploy (${r ? `HTTP ${r.status}` : "no answer"}). Is RENDER_FILER_DEPLOY_HOOK the address under Render, placetta-filer, Settings, Deploy Hook?`);
  // done only when the worker itself says it runs this version, or a later one that holds it
  for (let i = 0; i < 50; i++) {
    await new Promise((ok) => setTimeout(ok, beat));
    const at = await runs();
    console.log(`wanted ${want}, the worker runs: ${at ?? "no answer yet"}`);
    if (at && ["identical", "ahead"].includes((await gh(`compare/${sha}...${at}`))?.status)) { say(`The filing worker runs ${at}.`); process.exit(0); }
  }
  stop(`Render took the deploy, and 25 minutes later the worker doesn't say it runs ${want}. Why is in Render, placetta-filer, Events.`);
}
