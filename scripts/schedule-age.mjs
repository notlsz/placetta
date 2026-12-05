#!/usr/bin/env node
/* Which scheduled workflows GitHub has not started when their own cron line says it would (docs/LESSONS.md,
   2026-12-05, "the hourly watch"). GitHub starts a schedule when it has room, not on the minute: on this repository
   the 15-minute heartbeat started one to three times a day in the two weeks before this was written. A watch that
   has not run is silent in the same way as a watch that found nothing, so the fixing task runs this first
   (docs/FLOW-RUNS.md) and says what is late.

   usage: node scripts/schedule-age.mjs [--json]        needs `gh` signed in (GH_TOKEN in Actions); reads only
   exit 0 always: lateness is GitHub's, and nothing in the repository fixes it. The lines are for the log. */
import { readdirSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const DIR = ".github/workflows";
const HOUR = 3600e3;

/** The longest wait the cron line allows between two starts, in ms; null when the line isn't one of the shapes used here. */
export function period(cron) {
  const [min, hour, dom, mon, dow] = cron.trim().split(/\s+/);
  if (!min || dom !== "*" || mon !== "*") return null;
  const n = s => s.split(",").length;
  if (!/^[\d,]+$/.test(min)) return null;
  if (hour === "*" && dow === "*") return HOUR / n(min);
  if (!/^[\d,]+$/.test(hour)) return null;
  if (dow === "*") return (24 * HOUR) / n(hour);
  return /^[\d,]+$/.test(dow) ? (7 * 24 * HOUR) / n(dow) : null;
}

/** Late when the last scheduled start is more than three periods old (never under two hours: GitHub's ordinary delay). */
export function late(periodMs, lastStartMs, nowMs) {
  return nowMs - lastStartMs > Math.max(3 * periodMs, 2 * HOUR);
}

function crons(file) {
  const out = [];
  let on = false;
  for (const line of readFileSync(`${DIR}/${file}`, "utf8").split("\n")) {
    if (/^\s*schedule:\s*$/.test(line)) { on = true; continue; }
    const m = on && /^\s*-\s*cron:\s*["']([^"']+)["']/.exec(line);
    if (m) out.push(m[1]);
    else if (on && !/^\s*(#.*)?$/.test(line)) on = false;
  }
  return out;
}

function main() {
  const repo = process.env.GITHUB_REPOSITORY || "notlsz/placetta";
  const now = Date.now();
  const rows = [];
  for (const file of readdirSync(DIR).filter(f => f.endsWith(".yml")).sort()) {
    const ps = crons(file).map(period).filter(Boolean);
    if (!ps.length) continue;
    const p = Math.min(...ps);
    let last = null, added = null;
    try {
      last = execFileSync("gh", ["api", `repos/${repo}/actions/workflows/${file}/runs?event=schedule&per_page=1`, "--jq", ".workflow_runs[0].created_at // empty"], { encoding: "utf8" }).trim() || null;
      added = execFileSync("git", ["log", "--diff-filter=A", "--format=%cI", "-1", "--", `${DIR}/${file}`], { encoding: "utf8" }).trim() || null;
    } catch { rows.push({ file, error: "not read" }); continue; }
    const since = last ? Date.parse(last) : added ? Date.parse(added) : now;
    rows.push({ file, everyHours: +(p / HOUR).toFixed(2), last, hoursSince: +((now - since) / HOUR).toFixed(1), late: late(p, since, now) });
  }
  if (process.argv.includes("--json")) { console.log(JSON.stringify(rows, null, 1)); return; }
  for (const r of rows) {
    if (r.error) console.log(`?    ${r.file}: ${r.error}`);
    else console.log(`${r.late ? "LATE" : "ok  "} ${r.file}: due every ${r.everyHours} h, ${r.last ? `last started by its schedule ${r.hoursSince} h ago (${r.last})` : `never started by its schedule (${r.hoursSince} h since it was added)`}`);
  }
  const n = rows.filter(r => r.late).length;
  console.log(n ? `${n} of ${rows.length} schedules are late: GitHub has not started them. Run their checks here and say so in the log.` : `all ${rows.length} schedules started on time`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
