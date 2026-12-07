// New hires with nobody asking: once a week, on the workspace's own weekday, Odelia reads who works in the connected
// Square or Toast (agent-run "team", no model) and puts each new person on the staff-credential lists the business keeps
// (src/staffRoster.ts teamOnto). Before this the lists filled only when someone asked her, so a cook hired on Tuesday
// was on no list, and their card's clock ran unseen, until the owner next asked. Pure; tested in team_test.ts.
// @deno-types="../_shared/opening.d.ts"
import { normalizeState, teamLists } from "../_shared/opening.js";

/** The workspaces whose team is read today: a Square or Toast connected, at least one staff-credential list Odelia may
 *  fill by herself (not under Ask me first or Plan first, not one a Never rule covers), it's their weekday, and it
 *  wasn't read in the last six days. */
export function teamDue(rows: { id: string; name: string; state: unknown }[], pos: Set<string>, weekday: number, dayOf: (id: string) => number, recent: Set<string>): string[] {
  return rows.filter((r) => {
    if (!pos.has(r.id) || dayOf(r.id) !== weekday || recent.has(r.id) || !r.state || typeof r.state !== "object") return false;
    try { return teamLists(normalizeState(r.name, r.state as Record<string, unknown>)).length > 0; } catch { return false; }
  }).map((r) => r.id);
}
