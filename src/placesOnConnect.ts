/* The store's phone and hours from the business's own apps, the moment one connects, with nobody asking. Before this a
   connected Square, Clover, Shopify, Toast or Google Business Profile was read only when someone asked Odelia to
   (connected_locations), and even then each phone and hours line was offered as a question. Now, once such an app is
   connected, the app reads its locations once for each store it hasn't seen (integrations places_read, no model) and
   puts what fills an empty place there (src/connectorFacts.ts placeFills). What disagrees with the record waits on the store's
   page, and a location that's no store yet on Stores, each for one tap (src/placesFound.ts). A location whose words carry instructions is left out. A store whose app lists live music
   gets its city's entertainment permit as a step at once (src/plan/showsStep.ts). Pure apart from
   the read the caller passes in; tested in scripts/connector-facts-test.ts. */
import { B } from "./bi";
import { placeFacts, placeFills, fillWords, type Filled, type PlaceRecord } from "./connectorFacts";
import type { Workspace } from "./model";
import { withFound } from "./placesFound";
import { detectInjection } from "./security/detect";
import { showsApplied } from "./plan/showsStep";

/** The apps that keep the business's locations, as integrations names them. */
export const PLACE_APPS = ["gbp", "clover", "shopify", "square", "toast"] as const;
const APP_NAME: Record<string, string> = { gbp: "Google Business Profile", clover: "Clover", shopify: "Shopify", square: "Square", toast: "Toast" };

/** The location apps to read now: connected and never read for the locations they have ("square:"), or with a store they
 *  haven't been read for (a store added since is read too). With no store yet they are read once all the same, so what
 *  the app has waits on Stores instead of being typed (docs/AUTONOMY.md item 89). */
export function placesDue(w: Pick<Workspace, "stores" | "meta">, connected: string[]): string[] {
  const stores = w.stores ?? [], seen = new Set(w.meta?.placesRead ?? []);
  return PLACE_APPS.filter(k => connected.includes(k) && (!seen.has(`${k}:`) || stores.some(s => !seen.has(`${k}:${s.id}`))));
}

/** What the read put on the workspace: the stores' phone and hours and the empty lines that ask for them, the read marked
 *  so it isn't repeated, and one line in the timeline. Records whose words read as instructions are dropped. */
export function placesOnto(w: Workspace, places: PlaceRecord[], kinds: string[], at: string): { ws: Workspace; filled: Filled[] } {
  const clean = places.slice(0, 60).filter(p => p && p.address && typeof p.address.line1 === "string" && detectInjection(JSON.stringify(p)).verdict === "clean");
  const facts = placeFacts(w, clean), fills = placeFills(w, facts);
  // live music the app lists for an opening store puts the city's entertainment permit in its plan, with why (src/plan/showsStep.ts)
  const { ws: shown } = showsApplied(fills.ws, at.slice(0, 10)), filled = fills.filled;
  // a location that's no store yet waits on Stores for the owner's tap (src/placesFound.ts)
  const ws = withFound(shown, facts, kinds.map(k => APP_NAME[k] ?? k));
  // a mark for a store that's gone is dropped, so the list stays as long as the stores are, and none falls off its end
  // to be read again at every load (it was cut at 200)
  const here = new Set((w.stores ?? []).map(s => s.id));
  const read = [...new Set([...(w.meta?.placesRead ?? []).filter(x => { const id = x.slice(x.indexOf(":") + 1); return !id || here.has(id); }), ...kinds.flatMap(k => [`${k}:`, ...[...here].map(id => `${k}:${id}`)])])];
  const marked: Workspace = { ...ws, meta: { ...(ws.meta ?? {}), placesRead: read } };
  if (!filled.length) return { ws: marked, filled };
  const from = [...new Set(filled.map(f => f.source))].join(", ");
  const entry = { id: `x-places-${at.replace(/\D/g, "").slice(0, 14)}`, at, actor: "agent" as const, action: B(`Filled ${filled.length} from ${from}`, `从 ${from} 填写 ${filled.length} 项`), object: B("Stores", "门店"), detail: B(fillWords(filled), fillWords(filled)) };
  return { ws: { ...marked, audit: [entry, ...marked.audit] }, filled };
}
