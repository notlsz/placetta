/* The store's phone and hours from the business's own apps, the moment one connects, with nobody asking. Before this a
   connected Square, Clover, Shopify, Toast or Google Business Profile was read only when someone asked Odelia to
   (connected_locations), and even then each phone and hours line was offered as a question. Now, once such an app is
   connected, the app reads its locations once for each store it hasn't seen (integrations places_read, no model) and
   puts what fills an empty place there (src/connectorFacts.ts placeFills). What disagrees with the record, and a location
   that's no store yet, waits for Odelia to ask. A location whose words carry instructions is left out. A store whose app lists live music
   gets its city's entertainment permit as a step at once (src/plan/showsStep.ts). Pure apart from
   the read the caller passes in; tested in scripts/connector-facts-test.ts. */
import { B } from "./bi";
import { placeFacts, placeFills, fillWords, type Filled, type PlaceRecord } from "./connectorFacts";
import type { Workspace } from "./model";
import { detectInjection } from "./security/detect";
import { showsApplied } from "./plan/showsStep";

/** The apps that keep the business's locations, as integrations names them. */
export const PLACE_APPS = ["gbp", "clover", "shopify", "square", "toast"] as const;

/** The location apps to read now: connected, and with a store they haven't been read for (a store added since is read too). */
export function placesDue(w: Pick<Workspace, "stores" | "meta">, connected: string[]): string[] {
  const stores = w.stores ?? [], seen = new Set(w.meta?.placesRead ?? []);
  if (!stores.length) return [];
  return PLACE_APPS.filter(k => connected.includes(k) && stores.some(s => !seen.has(`${k}:${s.id}`)));
}

/** What the read put on the workspace: the stores' phone and hours and the empty lines that ask for them, the read marked
 *  so it isn't repeated, and one line in the timeline. Records whose words read as instructions are dropped. */
export function placesOnto(w: Workspace, places: PlaceRecord[], kinds: string[], at: string): { ws: Workspace; filled: Filled[] } {
  const clean = places.slice(0, 60).filter(p => p && p.address && typeof p.address.line1 === "string" && detectInjection(JSON.stringify(p)).verdict === "clean");
  const fills = placeFills(w, placeFacts(w, clean));
  // live music the app lists for an opening store puts the city's entertainment permit in its plan, with why (src/plan/showsStep.ts)
  const { ws } = showsApplied(fills.ws, at.slice(0, 10)), filled = fills.filled;
  const read = [...new Set([...(w.meta?.placesRead ?? []), ...kinds.flatMap(k => (w.stores ?? []).map(s => `${k}:${s.id}`))])].slice(-200);
  const marked: Workspace = { ...ws, meta: { ...(ws.meta ?? {}), placesRead: read } };
  if (!filled.length) return { ws: marked, filled };
  const from = [...new Set(filled.map(f => f.source))].join(", ");
  const entry = { id: `x-places-${at.replace(/\D/g, "").slice(0, 14)}`, at, actor: "agent" as const, action: B(`Filled ${filled.length} from ${from}`, `从 ${from} 填写 ${filled.length} 项`), object: B("Stores", "门店"), detail: B(fillWords(filled), fillWords(filled)) };
  return { ws: { ...marked, audit: [entry, ...marked.audit] }, filled };
}
