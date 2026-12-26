#!/usr/bin/env node
/* Someone is waiting for a person (.github/workflows/waiting.yml, every half hour).

   Why (2026-12-24): Placetta's own email is off, so a paid order Odelia couldn't finish, a buyer who never opened what they
   paid for and a question left on a page were rows in a table nobody was told about. GitHub writes to the repository's owner
   when an issue opens, and that needs no key of ours.

   The repository is public. The issue says that someone is waiting and how to see who, and nothing else: not how many, not
   for what, no name. The database keeps which rows were already told (waiting_tell, migration 20261224070000).
   Needs SUPABASE_ACCESS_TOKEN (the deploy's) and GH_TOKEN with issues: write. */
import { pathToFileURL } from "node:url";

export const TITLE = "A customer is waiting for a person";
export const BODY = `Someone paid or asked for something, and what comes next needs a person.

To see who, since when, by when and what to do, open Supabase, SQL Editor, and run:

\`\`\`sql
select jsonb_pretty(public.people_waiting());
\`\`\`

Each line names the table that holds the rest (Table Editor). This page is public, so it says no more than that. It closes by itself when nobody is waiting.`;

/** What to do about the issue, from the database's two answers and whether one is open. */
export function next(state, open) {
  if (typeof state?.waiting !== "boolean" || typeof state?.fresh !== "boolean") return "unknown";
  if (!state.waiting) return open ? "close" : "nothing";
  return open ? (state.fresh ? "tell" : "nothing") : "open";
}

async function main() {
  const repo = process.env.GITHUB_REPOSITORY, gh = (path, method = "GET", body) => fetch(`https://api.github.com/repos/${repo}/${path}`, { method, headers: { Authorization: `Bearer ${process.env.GH_TOKEN}`, Accept: "application/vnd.github+json" }, ...(body ? { body: JSON.stringify(body) } : {}) })
    .then((r) => { if (!r.ok) throw new Error(`GitHub: ${r.status} on ${method} ${path.split("?")[0]}`); return r.json(); });
  const r = await fetch("https://api.supabase.com/v1/projects/esquxzcfsylffuijvzec/database/query", { method: "POST", headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify({ query: "select public.waiting_tell() as t" }), signal: AbortSignal.timeout(40_000) });
  if (!r.ok) throw new Error(`the database didn't answer: ${r.status}`);
  const state = (await r.json())?.[0]?.t, issue = (await gh("issues?state=open&per_page=100")).find((i) => i.title === TITLE && !i.pull_request), what = next(state, !!issue);
  if (what === "unknown") throw new Error("the database's answer isn't one this reads");
  if (what === "open") await gh("issues", "POST", { title: TITLE, body: BODY });
  if (what === "tell") await gh(`issues/${issue.number}/comments`, "POST", { body: "Someone new is waiting. The same query shows who." });
  if (what === "close") { await gh(`issues/${issue.number}/comments`, "POST", { body: "Nobody is waiting any more." }); await gh(`issues/${issue.number}`, "PATCH", { state: "closed" }); }
  console.log("done");   // the log is public too: it says nothing about the queue
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main().catch((e) => { console.error(String(e.message ?? e).slice(0, 200)); process.exit(1); });
