// The week's location read with nobody in the app (docs/AUTONOMY.md items 113 and 117, 2026-12-27). Item 97 read each
// connected location app again a week on, but only when someone opened Placetta, so a business whose owner didn't open
// it for a month learned of a new location, a changed number or a store its Square marks closed only then. Now the
// monitor reads it on the workspace's own weekday (agent-run "places", integrations places_week: only an account an
// owner connected), and what it found waits on Stores as it would after a load. Pure; tested in places_test.ts.
// @deno-types="../_shared/opening.d.ts"
import { normalizeState, placesDue, placesUnattended } from "../_shared/opening.js";

/** The workspaces whose locations are read today, each with the apps due: a location app connected, not under Ask me
 *  first or Plan first, it's their weekday, it wasn't read in the last six days, and placesDue says an app is due (never
 *  read, a store it hasn't been read for, or last read a week ago). */
export function placesWeekDue(rows: { id: string; name: string; state: unknown }[], apps: Map<string, string[]>, weekday: number, dayOf: (id: string) => number, recent: Set<string>, today: string): { ws: string; sources: string[] }[] {
  const out: { ws: string; sources: string[] }[] = [];
  for (const r of rows) {
    const kinds = apps.get(r.id);
    if (!kinds?.length || dayOf(r.id) !== weekday || recent.has(r.id) || !r.state || typeof r.state !== "object") continue;
    try {
      const w = normalizeState(r.name, r.state as Record<string, unknown>) as Record<string, unknown>;
      if (!placesUnattended(w)) continue;
      const sources = placesDue(w, kinds, today);
      if (sources.length) out.push({ ws: r.id, sources });
    } catch { /* a state that can't be read is skipped, never thrown */ }
  }
  return out;
}
