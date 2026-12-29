/* The store's phone and hours from the business's own apps, the moment one connects, with nobody asking. Before this a
   connected Square, Clover, Shopify, Toast or Google Business Profile was read only when someone asked Odelia to
   (connected_locations), and even then each phone and hours line was offered as a question. Now, once such an app is
   connected, the app reads its locations once for each store it hasn't seen (integrations places_read, no model) and
   puts what fills an empty place there (src/connectorFacts.ts placeFills). What disagrees with the record waits on the store's
   page, and a location that's no store yet on Stores, each for one tap (src/placesFound.ts). A location whose words carry instructions is left out. A store whose app lists live music
   gets its city's entertainment permit as a step at once (src/plan/showsStep.ts). Pure apart from
   the read the caller passes in; tested in scripts/connector-facts-test.ts. */
import { B } from "./bi";
import { placeFacts, placeFills, fillWords, sameSpot, type Filled, type PlaceRecord } from "./connectorFacts";
import type { Workspace } from "./model";
import { withFound } from "./placesFound";
import { detectInjection } from "./security/detect";
import { showsApplied } from "./plan/showsStep";
import { closedOnto } from "./placesClosed";
import { placesFollow } from "./placesFollow";

/** The apps that keep the business's locations, as integrations names them. */
export const PLACE_APPS = ["gbp", "clover", "shopify", "square", "toast"] as const;
const APP_NAME: Record<string, string> = { gbp: "Google Business Profile", clover: "Clover", shopify: "Shopify", square: "Square", toast: "Toast" };

/** How often an app is read again for what's new in it (docs/AUTONOMY.md item 97): a location opened next spring, a phone
 *  changed there. Once a week, as the team read is. */
export const PLACES_EVERY_DAYS = 7;

/** The location apps to read now: connected and never read for the locations they have ("square:"), or with a store they
 *  haven't been read for (a store added since is read too). With no store yet they are read once all the same, so what
 *  the app has waits on Stores instead of being typed (docs/AUTONOMY.md item 89). Given `today` (YYYY-MM-DD), an app last
 *  read a week ago or more, or never dated, is read again (item 97): what was added there since waits on Stores. */
export function placesDue(w: Pick<Workspace, "stores" | "meta">, connected: string[], today?: string): string[] {
  const stores = w.stores ?? [], seen = new Set(w.meta?.placesRead ?? []), on = w.meta?.placesReadOn ?? {};
  const stale = (k: string) => {
    if (!today || !/^\d{4}-\d{2}-\d{2}$/.test(today)) return false;
    const last = Date.parse(`${on[k] ?? ""}T00:00:00Z`), now = Date.parse(`${today}T00:00:00Z`);
    return !Number.isFinite(last) || now - last >= PLACES_EVERY_DAYS * 864e5;
  };
  return PLACE_APPS.filter(k => connected.includes(k) && (!seen.has(`${k}:`) || stores.some(s => !seen.has(`${k}:${s.id}`)) || stale(k)));
}

/** What the read put on the workspace: the stores' phone and hours and the empty lines that ask for them, the read marked
 *  so it isn't repeated, and one line in the timeline. Records whose words read as instructions are dropped. */
export function placesOnto(w: Workspace, places: PlaceRecord[], kinds: string[], at: string, closed: PlaceRecord[] = []): { ws: Workspace; filled: Filled[] } {
  const clean = places.slice(0, 60).filter(p => p && p.address && typeof p.address.line1 === "string" && detectInjection(JSON.stringify(p)).verdict === "clean");
  // a phone or hours that came from the app and changed there follows it first (src/placesFollow.ts, item 114)
  const facts = placeFacts(w, clean), followed = placesFollow(w, facts), fills = placeFills(followed.ws, facts);
  // live music the app lists for an opening store puts the city's entertainment permit in its plan, with why (src/plan/showsStep.ts)
  const { ws: shown } = showsApplied(fills.ws, at.slice(0, 10)), filled = [...followed.filled, ...fills.filled];
  // a location that's no store yet waits on Stores for the owner's tap (src/placesFound.ts)
  const found0 = withFound(shown, facts, kinds.map(k => APP_NAME[k] ?? k));
  // a store an app marks closed is said on its page, never closed alone (src/placesClosed.ts, item 98)
  const ws = closedOnto(found0, closed.filter(p => p && p.address && detectInjection(JSON.stringify(p)).verdict === "clean"), kinds.map(k => APP_NAME[k] ?? k), at.slice(0, 10));
  // a mark for a store that's gone is dropped, so the list stays as long as the stores are, and none falls off its end
  // to be read again at every load (it was cut at 200)
  const here = new Set((w.stores ?? []).map(s => s.id));
  const read = [...new Set([...(w.meta?.placesRead ?? []).filter(x => { const id = x.slice(x.indexOf(":") + 1); return !id || here.has(id); }), ...kinds.flatMap(k => [`${k}:`, ...[...here].map(id => `${k}:${id}`)])])];
  // the day each app was read, so it's read again a week on for what's new there (item 97)
  const day = /^\d{4}-\d{2}-\d{2}/.test(at) ? at.slice(0, 10) : "";
  const readOn = day ? { ...(w.meta?.placesReadOn ?? {}), ...Object.fromEntries(kinds.map(k => [k, day])) } : w.meta?.placesReadOn;
  const marked: Workspace = { ...ws, meta: { ...(ws.meta ?? {}), placesRead: read, ...(readOn ? { placesReadOn: readOn } : {}) } };
  // a location the apps have that wasn't waiting before: one quiet line in the timeline, by its name and app
  const before = w.meta?.placesFound ?? [], fresh = (marked.meta?.placesFound ?? []).filter(p => !before.some(q => sameSpot(q.address, p.address)));
  const stamp = at.replace(/\D/g, "").slice(0, 14);
  const found = fresh.length ? [{ id: `x-found-${stamp}`, at, actor: "agent" as const,
    action: B(`Found ${fresh.length === 1 ? "a location" : `${fresh.length} locations`} you haven't added`, `找到 ${fresh.length} 个尚未添加的地点`), object: B("Stores", "门店"),
    detail: B(fresh.slice(0, 10).map(p => `${p.name} (${p.source})`).join(", "), fresh.slice(0, 10).map(p => `${p.name}（${p.source}）`).join("、")) }] : [];
  if (!filled.length) return { ws: found.length ? { ...marked, audit: [...found, ...marked.audit] } : marked, filled };
  const from = [...new Set(filled.map(f => f.source))].join(", ");
  const entry = { id: `x-places-${stamp}`, at, actor: "agent" as const, action: B(`Filled ${filled.length} from ${from}`, `从 ${from} 填写 ${filled.length} 项`), object: B("Stores", "门店"), detail: B(fillWords(filled), fillWords(filled)) };
  return { ws: { ...marked, audit: [entry, ...found, ...marked.audit] }, filled };
}

/** The week's read with nobody in the app (docs/AUTONOMY.md items 113 and 117, 2026-12-27): the monitor reads each
 *  location app an owner connected (integrations places_week, agent-run "places") on the workspace's weekday, and what
 *  it found goes on the same way the app's own load puts it (placesOnto): an empty phone or hours filled, a new
 *  location waiting on Stores, a store the app marks closed said on its page. Never under Ask me first or Plan first,
 *  where nothing changes by itself. Returns the agent's new timeline lines and one quiet Update ("places:", the
 *  timeline only), or none when nothing changed. Pure. */
export function placesWeek(w: Workspace, places: PlaceRecord[], kinds: string[], at: string, closed: PlaceRecord[] = []): { ws: Workspace; audit: Workspace["audit"]; update: { title: { en: string; zh: string }; body: { en: string; zh: string } } | null } {
  if (!placesUnattended(w) || !kinds.length) return { ws: w, audit: [], update: null };
  const { ws } = placesOnto(w, places, kinds, at, closed);
  const had = new Set(w.audit.map(a => a.id)), audit = ws.audit.filter(a => a.actor === "agent" && !had.has(a.id));
  if (!audit.length) return { ws, audit, update: null };
  const line = (lang: "en" | "zh") => audit.slice(0, 6).map(a => `${a.action[lang]}${a.detail?.[lang] ? (lang === "zh" ? "：" : ": ") + a.detail[lang] : ""}`).join(lang === "zh" ? "；" : "; ").slice(0, 600);
  const title = audit.length === 1 ? audit[0].action : B(`${audit.length} changes from your apps' locations`, `应用中的地点有 ${audit.length} 项更新`);
  return { ws, audit, update: { title, body: B(line("en"), line("zh")) } };
}

/** Whether the week's read may change the workspace with nobody in the app: not under Ask me first or Plan first. */
export function placesUnattended(w: Pick<Workspace, "controls">): boolean {
  const mode = w.controls?.autonomy ?? "usual";
  return mode !== "ask" && mode !== "plan";
}
