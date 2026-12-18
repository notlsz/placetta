// Live music an app lists, after the plan (docs/AUTONOMY.md item 34, 2026-12-18). A business whose own words don't say
// "live music" got no entertainment permit step (needs.shows, src/plan/preview.ts liveShows), even when its Google
// Business Profile lists "Live music" for the store: the owner had to notice, know Los Angeles's Police Commission or San
// Francisco's Entertainment Commission asks for a permit, and ask for it. Now the store's live music, read from its
// Google Business Profile attributes when the app connects (supabase/functions/integrations/places.ts gbpLiveMusic, onto
// Store.liveMusic by src/connectorFacts.ts placeFills), adds the city's permit to that store's plan by itself, with why on
// the step: the app's words and the agency's own sentence. Fail closed as the plan is (src/plan/ask.ts): a step is added
// only with a current quote from the agency's page. Never when the business's words say it has none, for a store whose
// plan already holds it or whose owner said it isn't needed, a truck, a stall, a home kitchen, or a store already open
// (its permits on file are the store check's). Pure: the caller applies the workspace and says what was added.
import { B, type Bi } from "../bi";
import { audit } from "../core";
import type { Application, Workspace } from "../model";
import { FORMS, placesOf, segmentOf } from "../forms/registry";
import { atHome, eventStall, fromForm, mobileFood, noShows } from "./preview";

const whatOf = (w: Workspace) => w.meta?.what || (w.facts ?? []).find(f => f.id === "f-sell")?.value.en || w.business?.en || "";

export type ShowsAdded = { store: string; app: string; form: string; source: string; why: Bi };

/** Every opening store whose app lists live music and whose city asks for an entertainment permit that isn't in its plan
 *  yet: the permit added as a step of that store's plan, with why on it. The workspace unchanged when there's nothing. */
export function showsSteps(w: Workspace, today: string): { ws: Workspace; added: ShowsAdded[] } {
  // nothing to do until an app has listed live music for a store
  if (!(w.stores ?? []).some(s => s.liveMusic)) return { ws: w, added: [] };
  const what = whatOf(w);
  if (mobileFood(what) || eventStall(what) || atHome(what) || noShows(what)) return { ws: w, added: [] };
  const segment = segmentOf(what), stores = w.stores ?? [];
  let ws = w;
  const added: ShowsAdded[] = [];
  for (const s of stores) {
    if (s.stage !== "opening" || !s.liveMusic) continue;
    const here = placesOf(s.address);
    for (const f of FORMS.filter(x => x.needs?.shows && here.includes(x.where) && (!x.segments || x.segments.includes(segment)))) {
      const mine = (a: Application) => a.official === f.id && (stores.length <= 1 || (s.apps ?? []).includes(a.id));
      if (ws.apps.some(mine)) continue;
      if ((ws.declined ?? []).some(d => d.official === f.id && (!d.store || d.store === s.id))) continue;
      const row = fromForm(f, today);
      if (row.abstain || !row.source.quote) continue;
      const id = ws.apps.some(a => a.id === row.id) ? `${row.id}-${s.id}` : row.id;
      const why = B(
        `Added because ${s.liveMusic} lists Live music for ${s.name.en}, and ${f.agency.en} says: "${row.source.quote}"`,
        `已加入：${s.liveMusic} 显示${s.name.zh}有现场音乐，${f.agency.zh}的原文：“${row.source.quote}”`);
      ws = {
        ...ws, apps: [...ws.apps, { ...row, id, next: why }],
        stores: (ws.stores ?? []).map(x => (x.id === s.id ? { ...x, apps: [...new Set([...(x.apps ?? []), id])] } : x)),
      };
      added.push({ store: s.id, app: id, form: f.id, source: s.liveMusic, why });
    }
  }
  return { ws, added };
}

/** The same, with a line in the audit trail for each step added (who added it, which, why): what a run applies. */
export function showsApplied(w: Workspace, today: string): { ws: Workspace; added: ShowsAdded[] } {
  const r = showsSteps(w, today);
  return { added: r.added, ws: r.added.reduce((acc, a) => audit("agent", B("Added to the plan", "加入计划"), acc.apps.find(y => y.id === a.app)!.name, a.why)(acc), r.ws) };
}
