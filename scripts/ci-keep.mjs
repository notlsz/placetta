/* What a run of CI's list (scripts/ci-local.mjs) has already passed, so one that its machine cuts short goes on where it stopped
   (docs/LESSONS.md, 2026-12-31: a machine that restarted twice in a morning started a 40-minute list from nothing each time).

   It leaves nothing unchecked. A suite is kept only if it passed on exactly this tree (git's own hash of every committed file, with
   nothing uncommitted beside it), against the same main, with the same Node, browser and packages, on the same day (tests read the
   date) and less than six hours ago. One that failed is never kept, and `--fresh` runs everything again. */
import { createHash } from "node:crypto";

const HOURS = 6;
/** The name results are kept under, from everything that could change one; null when a file isn't committed, since no name could hold it. */
export const keyOf = ({ tree, main, node, browser, packages, dirty }) => dirty || !tree || !main ? null
  : createHash("sha256").update(JSON.stringify([tree, main, node, browser, packages])).digest("hex").slice(0, 24);
const day = d => `${d.toISOString().slice(0, 10)} ${d.toDateString()}`;
/** The suites a record says passed, as of now. Each line of it is a time, a tab and a suite's name. */
export function passed(record, now = new Date()) {
  const out = new Set();
  for (const line of String(record).split("\n")) {
    const [at, name] = line.split("\t"), t = new Date(at), age = now - t;
    if (name && age >= 0 && age < HOURS * 3600e3 && day(t) === day(now)) out.add(name);
  }
  return out;
}
export const line = (name, now = new Date()) => `${now.toISOString()}\t${name}\n`;
