#!/usr/bin/env node
// Is the filing worker that's running the one on main? Nightly (.github/workflows/quality.yml); by hand: npm run filer:live.
//
// Why: on 2026-12-23 the live worker held 15 playbooks while main held 23. Every improvement to how Odelia files had
// passed its tests, merged, and never reached her: the deploy needs a repository secret nobody had set, and the workflow
// said so in a warning on a green run (docs/LESSONS.md). So the running worker is asked what it is, and a worker more
// than a day behind is an open issue until it's current.
//
// It reads the worker's public /healthz once (a sleeping free service takes up to two minutes to answer) and GitHub's
// list of commits that touched the worker. Prints one plain sentence; exits 0 when current, 1 when behind, 2 when it
// can't tell. Nothing is deployed.
export const HOW = "Render, placetta-filer, Settings, Deploy Hook: copy the address into the repository secret RENDER_FILER_DEPLOY_HOOK (GitHub, Settings, Secrets and variables, Actions), then run the workflow \"Deploy filer\".";
/** live: what /healthz said (null when it didn't answer). commits: those that touched the worker on main, newest first. */
export function verdict(live, commits, now = Date.now(), graceMs = 24 * 3600_000) {
  if (!live) return { code: 2, say: "The filing worker didn't answer, so what it runs isn't known." };
  if (!commits.length) return { code: 2, say: "GitHub gave no commits for the worker." };
  const at = live.commit ? commits.findIndex((c) => c.sha.startsWith(live.commit)) : -1;
  if (at === 0) return { code: 0, say: `The filing worker runs the newest version (${live.commit}).` };
  const missed = at < 0 ? commits : commits.slice(0, at), old = missed.filter((c) => now - Date.parse(c.date) > graceMs);
  if (!old.length) return { code: 0, say: "The filing worker is less than a day behind main." };
  const from = at < 0 ? "a build older than the ones listed here" : live.commit;
  return { code: 1, say: `The filing worker that's live runs ${from}: ${at < 0 ? "at least " : ""}${missed.length} change${missed.length === 1 ? "" : "s"} to how Odelia files, the oldest from ${old.at(-1).date.slice(0, 10)}, never reached her. ${HOW}` };
}
if (process.argv[1] && import.meta.url === new URL(process.argv[1], "file:").href) {
  const repo = process.env.GITHUB_REPOSITORY || "notlsz/placetta", t = process.env.GH_TOKEN;
  const get = async (u, ms, headers = {}) => { try { const r = await fetch(u, { signal: AbortSignal.timeout(ms), headers }); return r.ok ? await r.json() : null; } catch { return null; } };
  const live = await get("https://placetta-filer.onrender.com/healthz", 150_000);
  const list = await get(`https://api.github.com/repos/${repo}/commits?path=worker/filer&sha=main&per_page=50`, 30_000, { accept: "application/vnd.github+json", ...(t ? { authorization: `Bearer ${t}` } : {}) });
  const v = verdict(live, (list ?? []).map((c) => ({ sha: c.sha, date: c.commit.committer.date })));
  console.log(v.say);
  process.exit(v.code);
}
