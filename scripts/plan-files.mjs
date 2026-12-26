// The plans' city files (scripts/build-guides.mts), read the way the pages read them: an American city's own, or a city's
// part of its country's (src/site/planLink.ts, cityIn).
import { readFileSync } from "node:fs";
import { join } from "node:path";
const kept = new Map();
const json = (f) => { if (!kept.has(f)) kept.set(f, JSON.parse(readFileSync(f, "utf8"))); return kept.get(f); };
/** One city's plan, or null when the index names none. */
export function cityPlan(slug, site = "site") {
  const dir = join(site, "guides/plan"), c = json(join(dir, "index.json")).cities.find((x) => x[0] === slug); if (!c) return null;
  const j = json(join(dir, `${c[9] ?? slug}.json`)); if (!c[9]) return j; const own = j.c[slug]; return own ? { ...own, f: own.f.map((n) => j.r[n]) } : null;
}
