import type { Bi } from "./bi";
import type { Store, Workspace } from "./model";
import { COUNTRIES, locate } from "./geo/places";

/* Where the business stands, store by store and then by city, by country and worldwide (Dec 4, the founder: "give
   users visualization of the status of their business in each location, city, country, worldwide").

   One state per store, the one that tells the owner what to do, in this order:
     needs    something waits on the owner: an approval for one of its applications, or a staff certificate or a
              permit that has run out or runs out within 30 days
     agency   opening, and a filing is with the agency
     opening  opening, getting ready
     ready    open, and nothing waits
   A place's state is its stores' states counted; nothing is scored or guessed. A store whose address the map can't
   place is counted worldwide and under "Not placed yet", never dropped. */

export type StoreState = "needs" | "agency" | "opening" | "ready";
export const STATES: StoreState[] = ["needs", "agency", "opening", "ready"];
export const STATE_WORD: Record<StoreState, Bi> = {
  needs: { en: "needs you", zh: "需要您" },
  agency: { en: "with the agency", zh: "机构审批中" },
  opening: { en: "getting ready", zh: "筹备中" },
  ready: { en: "ready", zh: "就绪" },
};

const dayNum = (iso: string) => Math.floor(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 86_400_000);
const within = (iso: string | undefined, today: string, days: number) => !!iso && /^\d{4}-\d{2}-\d{2}/.test(iso) && dayNum(iso) - dayNum(today) <= days;

export function storeState(s: Store, ws: Workspace, today: string): StoreState {
  const apps = new Set(s.apps ?? []);
  const asks = ws.approvals.some(a => !a.auto && a.app && apps.has(a.app));
  const lapsing = s.certs.some(c => within(c.expires, today, 30)) || (s.permits ?? []).some(p => within(p.expires, today, 30));
  if (asks || lapsing) return "needs";
  if (s.stage === "open") return "ready";
  return ws.apps.some(a => apps.has(a.id) && (a.status === "review" || a.status === "filing")) ? "agency" : "opening";
}

export type Place = {
  key: string; level: "world" | "country" | "city"; name: Bi; cc?: string; city?: string;
  stores: string[]; n: Record<StoreState, number>;
};

const blank = (): Record<StoreState, number> => ({ needs: 0, agency: 0, opening: 0, ready: 0 });

/** Worldwide, then each country (most stores first), each followed by its cities. A level that would only repeat the
 *  one above it is left out: one country needs no "Worldwide", one city no city line. */
export function standing(ws: Workspace, today: string): Place[] {
  const stores = ws.stores ?? [];
  if (!stores.length) return [];
  const rows = stores.map(s => ({ s, st: storeState(s, ws, today), at: locate(s.address) }));
  const world: Place = { key: "world", level: "world", name: { en: "Worldwide", zh: "全球" }, stores: [], n: blank() };
  const countries = new Map<string, { p: Place; cities: Map<string, Place> }>();
  for (const r of rows) {
    world.stores.push(r.s.id); world.n[r.st]++;
    const cc = r.at?.cc ?? "";
    if (!countries.has(cc)) {
      const name = cc && COUNTRIES[cc] ? COUNTRIES[cc].name : cc ? { en: cc, zh: cc } : { en: "Not placed yet", zh: "尚未定位" };
      countries.set(cc, { p: { key: "c-" + (cc || "none"), level: "country", name, cc: cc || undefined, stores: [], n: blank() }, cities: new Map() });
    }
    const c = countries.get(cc)!;
    c.p.stores.push(r.s.id); c.p.n[r.st]++;
    const city = r.at?.city ?? "";
    if (city) {
      if (!c.cities.has(city)) c.cities.set(city, { key: `t-${cc}-${city}`, level: "city", name: { en: city, zh: city }, cc, city, stores: [], n: blank() });
      const t = c.cities.get(city)!;
      t.stores.push(r.s.id); t.n[r.st]++;
    }
  }
  const out: Place[] = [];
  const list = [...countries.values()].sort((a, b) => b.p.stores.length - a.p.stores.length || a.p.name.en.localeCompare(b.p.name.en));
  if (list.length > 1) out.push(world);
  for (const c of list) {
    out.push(c.p);
    const cities = [...c.cities.values()].sort((a, b) => b.stores.length - a.stores.length || a.name.en.localeCompare(b.name.en));
    if (cities.length > 1 || (cities.length === 1 && cities[0].stores.length < c.p.stores.length)) out.push(...cities);
  }
  return out;
}

/** "3 stores: 1 needs you, 2 ready", or, for one store, its state alone. */
export function placeLine(p: Place, lang: "en" | "zh"): string {
  const total = p.stores.length;
  // "1 needs you", "2 need you"
  const en = (k: StoreState, n: number) => (k === "needs" && n !== 1 ? "need you" : STATE_WORD[k].en);
  const parts = STATES.filter(k => p.n[k]).map(k => (lang === "zh" ? `${p.n[k]} 家${STATE_WORD[k].zh}` : `${p.n[k]} ${en(k, p.n[k])}`));
  const only = STATES.find(x => p.n[x])!;
  if (total === 1) return lang === "zh" ? STATE_WORD[only].zh : STATE_WORD[only].en[0].toUpperCase() + STATE_WORD[only].en.slice(1);
  if (parts.length === 1) return lang === "zh" ? `${total} 家，全部${STATE_WORD[only].zh}` : `${total} stores, ${total === 2 ? "both" : "all"} ${en(only, total)}`;
  return lang === "zh" ? `${total} 家：${parts.join("，")}` : `${total} stores: ${parts.join(", ")}`;
}

/** The state a marker on the map takes for the stores it stands for: the one that asks the most of the owner. */
export const worstOf = (states: StoreState[]): StoreState => STATES.find(k => states.includes(k)) ?? "ready";
