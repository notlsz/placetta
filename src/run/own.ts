/* Their own stores, in the shape every screen of Run is drawn from: what the till or a file said of each day (run_days), what
   they told us they make ahead, and the weather over each store. Nothing is filled in: a store with no days has no forecast, an
   item nobody set up isn't baked to a number, and a day the weather isn't known for is guessed without it. Pure. */
import { B, type Bi } from "../bi";
import { specialIn } from "./calendar";
import { type Sky } from "./forecast";
import { type Around, mixOf, type Chain, type Shop, STATIONS, type Trade, type Ware, WARES } from "./sample";

export type Kept = { store_id: string; day: string; kind: "sales" | "door"; n: number; unit: "guests" | "orders" | "sales"; hours: number[] | null; items: Record<string, number>; source: string; /** how it writes money */ cur?: string | null };
/** What they make ahead: how many on a tray, when it can come out, and what one sells for and costs. */
export type Ahead = { tray: number; bakes: number[]; price: number; cost: number };
export type Setup = { wall?: string; trade?: Trade; ahead?: Record<string, Ahead>; /** how far back the till has been read */ back?: string; /** stores whose days were deleted: a till isn't read for them again until somebody asks */ off?: string[] };
export type Skies = { ahead: Record<string, Sky & { cloud?: number }>; behind: Record<string, Sky>; from?: string[] };

/** The picture a thing goes by, from its name. */
const LOOKS: [RegExp, string, string][] = [[/croissant|danish|可颂/i, "3d/croissant", "#E6A93C"], [/guava|strudel|pastel/i, "run/guava", "#C8322D"], [/matcha|green tea latte|抹茶/i, "run/matcha", "#86B45C"], [/taro|ube|芋/i, "run/taro", "#A98AD8"], [/boba|pearl|milk tea|奶茶|珍珠|bubble/i, "3d/boba", "#C78E57"], [/brown sugar|黑糖/i, "run/sugarmilk", "#5A3420"], [/peach|fruit tea|lemon|mango|iced tea|果茶|柠檬|乌龙|oolong/i, "run/peach", "#F2774B"], [/coffee|latte|espresso|cappuccino|americano|mocha|cortado|咖啡|拿铁/i, "3d/coffee", "#8E5429"], [/cake|tart|cheesecake|蛋糕/i, "run/cake", "#FFF1DC"], [/sandwich|panini|torta|burger|wrap|三明治|汉堡/i, "run/sandwich", "#4E9A68"], [/potato|croquette|empanada|土豆/i, "run/potato", "#8E5429"], [/waffle|pancake|鸡蛋仔/i, "run/waffle", "#F4C451"], [/dumpling|gyoza|wonton|potsticker|饺|馄饨/i, "run/dumplings", "#F3DDB0"], [/\bbao\b|bun|包子|馒头/i, "run/bao", "#FFF6E8"], [/noodle|ramen|udon|pho|pasta|面|粉/i, "3d/noodles", "#E0872F"], [/roll|bread|bagel|baguette|loaf|cookie|muffin|donut|doughnut|pretzel|scone|面包|卷/i, "run/roll", "#F2B441"], [/wine|beer|sake|酒/i, "3d/wine", "#7A2E4A"]];
const SPARE = ["#3F8F6B", "#2C5BD0", "#F39DB3", "#E9573F", "#8CC4EE", "#F6C445", "#7B5EA7", "#22262E", "#D98E5F", "#9AD6BB"];
export function looksOf(name: string, k: number): { pic: string; c: string } { const hit = LOOKS.find(l => l[0].test(name)); return hit ? { pic: hit[1], c: hit[2] } : { pic: "3d/cloche", c: SPARE[k % SPARE.length] }; }
/** What they sell: eight things at most, the ones that sold most lately, each in a color no other one has. */
export function waresOf(days: Kept[], setup: Setup): Ware[] {
  const all = new Map<string, number>(), last = days.reduce((m, d) => (d.day > m ? d.day : m), ""), from = last ? new Date(Date.parse(last) - 60 * 864e5).toISOString().slice(0, 10) : ""; let guests = 0; for (const d of days) if (d.kind === "sales" && d.day >= from) { guests += d.n; for (const [k, v] of Object.entries(d.items)) all.set(k, (all.get(k) ?? 0) + v); }
  const worn = new Set<string>(); let spare = 0; return [...all].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([name, n]): Ware => { let { pic, c } = looksOf(name, spare); while (worn.has(c) && spare < SPARE.length * 2) c = SPARE[spare++ % SPARE.length]; worn.add(c); const a = setup.ahead?.[name]; return { id: name, name: B(name, name), many: B(name, name), pic, c, each: guests ? n / guests : 0, price: a?.price ?? 1, cost: a?.cost ?? .35, tray: a?.tray ?? 1, bakes: a?.bakes ?? [], shelf: !!a?.bakes.length, warm: 0 }; });
}
/** What kind of shop it is, by what it sells and what it says it is. */
export const tradeOf = (what: string, wares: Ware[]): Trade => { const t = `${what} ${wares.map(w => w.name.en).join(" ")}`; return /noodle|ramen|pho|dumpling|restaurant|面|餐/i.test(what) ? "noodles" : /\btea\b|boba|奶茶|茶/i.test(what) ? "tea" : /baker|bread|pastr|cake|面包|烘焙/i.test(what) ? "bakery" : /tea|boba|奶茶/i.test(t) ? "tea" : /noodle|ramen|dumpling|面/i.test(t) ? "noodles" : "bakery"; };

/** A store's days in one thing: whatever most of its latest were counted in. Orders and dollars can't be one row of numbers. */
function oneUnit(rows: Kept[]): Kept[] { const last = rows.slice(-120), n = (u: Kept["unit"]) => last.filter(r => r.unit === u).length, u = (["orders", "guests", "sales"] as const).reduce((a, x) => (n(x) > n(a) ? x : a)); return rows.filter(r => r.unit === u); }
/** What is around one store: its own weather, its own country's days, and its own last day. */
function aroundOf(k: Skies | null | undefined, iso: string, upTo: string | undefined): Around { return { iso, upTo, sky: d => k?.behind[d] ?? k?.ahead[d], special: specialIn(iso), code: d => { const s = k?.ahead[d]; return !s ? "none" : s.rain >= 1 ? "rain" : (s.cloud ?? 0) > 55 ? "cloudy" : "sun"; } }; }
export function ownChain(o: { name: string; what: string; stores: { id: string; name: Bi; iso?: string }[]; rows: Kept[]; setup: Setup; today: string; sky?: Record<string, Skies | null> }): Chain {
  const sales = o.rows.filter(r => r.kind === "sales"), wares = waresOf(sales, o.setup), trade = o.setup.trade ?? tradeOf(o.what, wares), iso = o.stores.find(s => s.iso)?.iso ?? "us";
  const shops = o.stores.map((s): Shop => { const rows = oneUnit(sales.filter(r => r.store_id === s.id && r.n > 0).sort((a, b) => a.day.localeCompare(b.day))), days = rows.map(r => ({ date: r.day, n: r.n, people: r.hours ?? Array(24).fill(0), items: r.items })), last = rows[rows.length - 1]; return { id: s.id, name: s.name, usual: days.length ? Math.round(days.slice(-28).reduce((a, d) => a + d.n, 0) / Math.min(28, days.length)) : 0, days, hands: [], marks: [], unit: last?.unit ?? "guests", cur: [...rows].reverse().find(r => r.cur)?.cur ?? "", own: aroundOf(o.sky?.[s.id], s.iso ?? iso, last?.day) }; });
  const shown = wares.length ? wares : WARES[trade], lately = shops.flatMap(s => s.days.slice(-28)); return { sample: false, trade, wares: shown, stations: STATIONS[trade], shops, today: o.today, ...aroundOf(o.sky?.[o.stores[0]?.id ?? ""], iso, shops.flatMap(s => s.days.slice(-1).map(d => d.date)).sort().pop()), look: { name: o.name, wall: o.setup.wall ?? { bakery: "#F5A3B7", tea: "#9AD6BB", noodles: "#F6C445" }[trade], mix: wares.length ? mixOf(wares, lately) : shown.map(w => ({ id: w.id, c: w.c, share: w.each })) } };
}
/** Which of ours each of the till's locations is: by its name, or by the number and street it is at. */
export function matchPlace(loc: { location: string; address?: string }, stores: { id: string; name: Bi; address: string }[]): string | null {
  const low = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N} ]+/gu, " ").replace(/\s+/g, " ").trim(), at = low(loc.address ?? "").split(" ").slice(0, 2).join(" "), by = at && /^\d/.test(at) ? stores.filter(s => low(s.address).startsWith(at)) : []; if (by.length === 1) return by[0].id; const n = low(loc.location), hit = stores.filter(s => { const a = low(s.name.en), b = low(s.name.zh); return !!n && (a === n || b === n || (a.length > 3 && n.includes(a)) || (n.length > 3 && a.includes(n))); }); return hit.length === 1 ? hit[0].id : stores.length === 1 ? stores[0].id : null;
}
