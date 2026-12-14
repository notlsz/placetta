import { nOf } from "./count.ts";
import type { Bi } from "./bi";
import type { Store, Workspace } from "./model";
import { COUNTRIES, US_STATE, locate, usStateOf } from "./geo/places";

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
  key: string; level: "world" | "country" | "state" | "city"; name: Bi; cc?: string; city?: string;
  /** a US state's code: on a state's row, and on each city row listed under one */
  st?: string;
  stores: string[]; n: Record<StoreState, number>;
};

const blank = (): Record<StoreState, number> => ({ needs: 0, agency: 0, opening: 0, ready: 0 });

/** Worldwide, then each country (most stores first), each followed by its cities; in the United States, when the stores
 *  are in more than one state, each state comes between the country and its cities (Dec 4: a chain in Texas and New
 *  York is asked about by state). A level that would only repeat the one above it is left out: one country needs no
 *  "Worldwide", one city no city line. */
export function standing(ws: Workspace, today: string): Place[] {
  const stores = ws.stores ?? [];
  if (!stores.length) return [];
  const rows = stores.map(s => ({ s, st: storeState(s, ws, today), at: locate(s.address), us: usStateOf(s.address) }));
  const world: Place = { key: "world", level: "world", name: { en: "Worldwide", zh: "全球" }, stores: [], n: blank() };
  type Group = { p: Place; cities: Map<string, Place> };
  const countries = new Map<string, Group & { states: Map<string, Group> }>();
  const add = (p: Place, r: (typeof rows)[number]) => { p.stores.push(r.s.id); p.n[r.st]++; };
  for (const r of rows) {
    add(world, r);
    const cc = r.at?.cc ?? "";
    if (!countries.has(cc)) {
      const name = cc && COUNTRIES[cc] ? COUNTRIES[cc].name : cc ? { en: cc, zh: cc } : { en: "Not placed yet", zh: "尚未定位" };
      countries.set(cc, { p: { key: "c-" + (cc || "none"), level: "country", name, cc: cc || undefined, stores: [], n: blank() }, cities: new Map(), states: new Map() });
    }
    const c = countries.get(cc)!;
    add(c.p, r);
    const city = r.at?.city ?? "";
    if (city) {
      if (!c.cities.has(city)) c.cities.set(city, { key: `t-${cc}-${city}`, level: "city", name: { en: city, zh: city }, cc, city, stores: [], n: blank() });
      add(c.cities.get(city)!, r);
    }
    if (cc === "US" && r.us) {
      if (!c.states.has(r.us)) c.states.set(r.us, { p: { key: `s-US-${r.us}`, level: "state", name: US_STATE[r.us], cc, st: r.us, stores: [], n: blank() }, cities: new Map() });
      const g = c.states.get(r.us)!;
      add(g.p, r);
      if (city) {
        if (!g.cities.has(city)) g.cities.set(city, { key: `t-${cc}-${r.us}-${city}`, level: "city", name: { en: city, zh: city }, cc, city, st: r.us, stores: [], n: blank() });
        add(g.cities.get(city)!, r);
      }
    }
  }
  const most = <T extends { stores: string[]; name: Bi }>(a: T, b: T) => b.stores.length - a.stores.length || a.name.en.localeCompare(b.name.en);
  const citiesOf = (g: Group) => { const l = [...g.cities.values()].sort(most); return l.length > 1 || (l.length === 1 && l[0].stores.length < g.p.stores.length) ? l : []; };
  const out: Place[] = [];
  const list = [...countries.values()].sort((a, b) => most(a.p, b.p));
  if (list.length > 1) out.push(world);
  for (const c of list) {
    out.push(c.p);
    if (c.states.size > 1) for (const g of [...c.states.values()].sort((a, b) => most(a.p, b.p))) {
      const cities = citiesOf(g), only = [...g.cities.values()];
      // a state whose stores are all in one city is that city, named with its state ("San Jose, CA")
      if (!cities.length && only.length === 1 && only[0].stores.length === g.p.stores.length) out.push({ ...only[0], st: undefined, name: { en: `${only[0].name.en}, ${g.p.st}`, zh: `${only[0].name.zh}，${g.p.st}` } });
      else out.push(g.p, ...cities);
    }
    else out.push(...citiesOf(c));
  }
  return out;
}

/** The next thing in a place that needs the owner, and the store it's in: an approval waiting, then a certificate or a
 *  permit running out within 30 days (the soonest), then the first store whose filings are with the agency. null when
 *  nothing in the place asks anything of anyone. line has the date as written (for Odelia); what and date are there
 *  for a screen to say it in its own words. */
export type Next = { store: string; storeName: Bi; state: StoreState; line: Bi; what?: Bi; date?: string; late?: boolean;
  /** a person's certificate ("Marco D.'s Food Protection Certificate"), said without "the" */
  own?: boolean; approval?: string };
export function nextIn(ws: Workspace, p: Place, today: string): Next | null {
  const stores = (ws.stores ?? []).filter(s => p.stores.includes(s.id));
  const isDay = (x?: string) => !!x && /^\d{4}-\d{2}-\d{2}/.test(x);
  for (const s of stores) {
    const apps = new Set(s.apps ?? []);
    const ask = ws.approvals.find(a => !a.auto && a.app && apps.has(a.app));
    if (ask) return { store: s.id, storeName: s.name, state: "needs", what: ask.title, approval: ask.id, line: { en: `${s.name.en}: ${ask.title.en}`, zh: `${s.name.zh}：${ask.title.zh}` } };
  }
  let soonest: { s: Store; what: Bi; date: string; own: boolean } | null = null;
  for (const s of stores) for (const c of [...s.certs.map(c => ({ what: { en: `${c.person}'s ${c.kind.en}`, zh: `${c.person}的${c.kind.zh}` }, date: c.expires, own: true })), ...(s.permits ?? []).map(x => ({ what: x.name, date: x.expires, own: false }))]) {
    if (!isDay(c.date) || dayNum(c.date) - dayNum(today) > 30) continue;
    if (!soonest || c.date < soonest.date) soonest = { s, what: c.what, date: c.date, own: c.own };
  }
  if (soonest) {
    const { s, what, date, own } = soonest, late = date < today, the = own ? "" : "the ";
    return { store: s.id, storeName: s.name, state: "needs", what, date, late, own, line: late
      ? { en: `${s.name.en}: ${the}${what.en} ran out on ${date}`, zh: `${s.name.zh}：${what.zh}已于 ${date} 到期` }
      : { en: `${s.name.en}: ${the}${what.en} runs out on ${date}`, zh: `${s.name.zh}：${what.zh}将于 ${date} 到期` } };
  }
  const waiting = stores.find(s => storeState(s, ws, today) === "agency");
  if (waiting) return { store: waiting.id, storeName: waiting.name, state: "agency", line: { en: `${waiting.name.en}: with the agency, nothing needed from you`, zh: `${waiting.name.zh}：机构审批中，无需您处理` } };
  return null;
}

/** "3 stores: 1 needs you, 2 ready", or, for one store, its state alone. */
export function placeLine(p: Place, lang: "en" | "zh"): string {
  const total = p.stores.length;
  // "1 needs you", "2 need you"
  const en = (k: StoreState, n: number) => (k === "needs" && n !== 1 ? "need you" : STATE_WORD[k].en);
  const parts = STATES.filter(k => p.n[k]).map(k => (lang === "zh" ? `${p.n[k]} 家${STATE_WORD[k].zh}` : `${p.n[k]} ${en(k, p.n[k])}`));
  const only = STATES.find(x => p.n[x])!;
  if (total === 1) return lang === "zh" ? STATE_WORD[only].zh : STATE_WORD[only].en[0].toUpperCase() + STATE_WORD[only].en.slice(1);
  if (parts.length === 1) return lang === "zh" ? `${total} 家，全部${STATE_WORD[only].zh}` : `${nOf(total, "store")}, ${total === 2 ? "both" : "all"} ${en(only, total)}`;
  return lang === "zh" ? `${total} 家：${parts.join("，")}` : `${nOf(total, "store")}: ${parts.join(", ")}`;
}

/** The state a marker on the map takes for the stores it stands for: the one that asks the most of the owner. */
export const worstOf = (states: StoreState[]): StoreState => STATES.find(k => states.includes(k)) ?? "ready";
