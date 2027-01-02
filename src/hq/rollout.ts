/* A brand's signed stores that haven't opened, and the day each one could (placetta.com/franchise, the founder, 2027-01-01: "work
   backwards what will franchise hqs/corporate pay for, identify their biggest pain ... that we can do").

   A franchisor's royalties start when a store opens, so a store that is sold and not open pays nothing (docs/growth/markets/us.md,
   2027-01-01, has the evidence). Part of that wait is the agencies' and the builder's, and nothing shortens it but a faster lane an
   agency sells. The rest is a filing that could have gone and didn't. This works out the first part for every store, so the second
   is what's left of the headquarters' own number.

   floor: a store's permissions in the order they wait for each other, each filed the day it can be, a week to prepare each one, the
   agency's own published time where there is one and 30 days where there isn't (src/forms/expedite.ts), and the brand's own build-out
   in between: it can't start before the plan check and the building permit, and what needs a finished space (the occupancy
   certificate, the health permit) can't start before it ends. Every approval on the first try. An estimate, never a promise.

   Pure: the page, its worker, the file people take away and the tests all call it. */
import type { Bi } from "../bi";

/** A faster lane an agency sells: how many days it takes then, and what it costs on top (null: the agency sets it). */
export type Rush = { id: string; name: Bi; days: number; usd: number | null; cost?: Bi; only?: Bi; url: string };
/** early: needs no address, so it can go before there is a space. before: a plan check. gate: the permit the builder waits for.
 *  after: needs the finished space. any: anything else. */
export type When = "early" | "before" | "gate" | "after" | "any";
/** days: at the agency, in calendar days. own: the agency's page says so; otherwise nobody has published one and it's 30. */
export type Step = { id: string; name: Bi; by: Bi; days: number; own: boolean; sure: boolean; url?: string; needs: number[]; when: When; rush?: Rush };
/** from: the day its space is found, counted from today. */
export type Store = { key: string; from: number };
/** open: how many days a store takes today, from having its space to its first sale. build: the build-out. sales: a year, one store.
 *  royalty: a share, .06. rush: the faster lanes bought, by id. */
export type Rules = { open: number; build: number; sales: number; royalty: number; rush: ReadonlySet<string> };

/** A week to put each one together: what the app's own estimate counts for one not started (src/smart.ts BUFFER). */
export const PREP = 7;

const PLAN = /\bplans? (?:review|check)\b/i;
const GATE = /\bbuild(?:ing|-?out) permit|\bbuildout\b|construction permit|\balteration\b|tenant (?:improvement|finish)|planning (?:permission|permit)|change of use|\bland use\b|\bzoning\b|works (?:permit|licen[cs]e)|building (?:use|works) licen[cs]e|fire safety certificate for a fit-out/i;
const AFTER = /certificate of (?:use and )?occupancy|occupancy permit|use approval|final (?:building )?inspection|building final|non-residential use permit|pre-?opening|before opening|health permit|restaurant license|food (?:service|services|establishment|facility|dealer|enterprise|preparation|business)\b.*\b(?:permit|licen[cs]e)\b|retail food (?:establishment )?license|^food permit|victualler|premises use permit|use permit for the premises|operating licen[cs]e|municipal (?:business )?licen[cs]e|activity notice|start the activity|declaration to open|civil (?:defen[cs]e|protection).*(?:license|sign-off|clearance)|safety measures certificate/i;
const EARLY = /\bLLC\b|articles of (?:organization|incorporation)|certificate of (?:formation|organization|incorporation)|employer identification|\bEIN\b|assumed name|\bDBA\b|statement of information|certified food|food protection certificate|food safety (?:certificate|certification)|qualification of a foreign|foreign (?:qualification|registration)|business formation|company (?:registration|incorporation|formation|creation)|\bincorporation\b|commercial register/i;
/** Where a permission stands beside the build-out, by what it's called. */
export function whenOf(name: string): When {
  if (PLAN.test(name)) return "before";
  if (GATE.test(name)) return "gate";
  if (AFTER.test(name)) return "after";
  return EARLY.test(name) ? "early" : "any";
}

/** One store, worked out: when each step starts and is in hand, the build-out, and the day it can open; all in days from today. last: the
 *  step the day waits for (-1: the build-out). latest: the last day each could start without moving that day. */
export type Timed = { start: number[]; end: number[]; latest: number[]; build: [number, number]; open: number; last: number; path: number[] };
const took = (s: Step, rush: ReadonlySet<string>): number => PREP + (s.rush && rush.has(s.rush.id) ? Math.min(s.days, s.rush.days) : s.days);

export function timed(steps: readonly Step[], from: number, build: number, rush: ReadonlySet<string> = new Set()): Timed {
  const n = steps.length, B = n, dur = [...steps.map((s) => took(s, rush)), Math.max(0, build)], gates = steps.flatMap((s, i) => (s.when === "gate" ? [i] : [])), first = gates.length ? gates : steps.flatMap((s, i) => (s.when === "before" ? [i] : []));
  // node n is the build-out: it waits for the building permit, or for the plan check where a place has only that
  const needs = [...steps.map((s, i) => [...s.needs.filter((d) => d >= 0 && d < n && d !== i), ...(s.when === "after" ? [B] : [])]), first], ready = (i: number) => (i < n && steps[i].when === "early" ? 0 : from);
  const start = new Array<number>(n + 1).fill(-1), via = new Array<number>(n + 1).fill(-2), on = new Set<number>();
  const at = (i: number): number => { if (start[i] >= 0) return start[i] + dur[i]; if (on.has(i)) return ready(i); on.add(i); let s = ready(i); for (const d of needs[i]) { const e = at(d); if (e > s) { s = e; via[i] = d; } } on.delete(i); start[i] = s; return s + dur[i]; };
  let open = from, last = B; for (let i = 0; i <= n; i++) { const e = at(i); if (e > open || i === B && e === open) { open = e; last = i; } }
  // backwards from the opening: the last day each can start and still be in hand when it's wanted
  const late = new Array<number>(n + 1).fill(Infinity), back = (i: number): number => { if (late[i] !== Infinity) return late[i]; late[i] = open - dur[i]; let m = open; for (let j = 0; j <= n; j++) if (needs[j].includes(i) && start[i] + dur[i] <= start[j]) m = Math.min(m, back(j)); return (late[i] = m - dur[i]); };
  for (let i = 0; i <= n; i++) back(i);
  const path: number[] = []; for (let i = last; i >= 0 && !path.includes(i); i = via[i]) path.unshift(i);
  return { start: start.slice(0, n), end: start.slice(0, n).map((s, i) => s + dur[i]), latest: late.slice(0, n), build: [start[B], start[B] + dur[B]], open, last: last === B ? -1 : last, path: path.map((i) => (i === B ? -1 : i)) };
}

/** Everything a rollout comes to. now: the day each store opens at today's pace. sooner: how many days earlier each could, never less than
 *  none. late: their royalties in the meantime, at each pace, in dollars. */
export type Rolled = { at: Timed[]; now: number[]; sooner: number[]; perDay: number; lost: [number, number]; gained: number; mean: number; last: number; files: number; total: number; own: number };
export function rolled(stores: readonly Store[], plans: ReadonlyMap<string, readonly Step[]>, r: Rules): Rolled {
  const perDay = (Math.max(0, r.sales) * Math.max(0, r.royalty)) / 365, at: Timed[] = [], now: number[] = [], sooner: number[] = []; let files = 0, total = 0, own = 0, last = -1;
  stores.forEach((s, i) => { const steps = plans.get(s.key) ?? [], t = timed(steps, s.from, r.build, r.rush); at.push(t); now.push(s.from + r.open); sooner.push(Math.max(0, now[i] - t.open)); total += steps.length; own += steps.filter((x) => x.own).length; files += t.start.filter((x) => x <= 0).length; if (last < 0 || t.open > at[last].open) last = i; });
  const sum = (l: number[]) => l.reduce((a, b) => a + b, 0), gained = sum(sooner) * perDay;
  return { at, now, sooner, perDay, lost: [sum(now) * perDay, sum(at.map((t, i) => Math.min(t.open, now[i]))) * perDay], gained, mean: stores.length ? sum(sooner) / stores.length : 0, last, files, total, own };
}

/** One faster lane, over every store it is sold to: what it costs, and the days it takes off their openings with the others as they are. */
export type Lane = { rush: Rush; by: Bi; stores: number[]; days: number; usd: number | null; on: boolean };
/** Every faster lane that would open a store sooner, the most days first. One that only speeds up something nobody waits for isn't shown. */
export function lanes(stores: readonly Store[], plans: ReadonlyMap<string, readonly Step[]>, r: Rules): Lane[] {
  const by = new Map<string, Lane>();
  stores.forEach((s, i) => { const steps = plans.get(s.key) ?? []; for (const x of steps) { if (!x.rush || x.rush.days >= x.days) continue; const on = r.rush.has(x.rush.id), other = new Set(r.rush); if (on) other.delete(x.rush.id); else other.add(x.rush.id);
    const a = timed(steps, s.from, r.build, r.rush).open, b = timed(steps, s.from, r.build, other).open, d = on ? b - a : a - b; if (d <= 0) continue;
    const l = by.get(x.rush.id) ?? { rush: x.rush, by: x.by, stores: [], days: 0, usd: x.rush.usd === null ? null : 0, on }; l.stores.push(i); l.days += d; if (l.usd !== null && x.rush.usd !== null) l.usd += x.rush.usd; by.set(x.rush.id, l); } });
  return [...by.values()].sort((a, b) => b.days / b.stores.length - a.days / a.stores.length || b.days - a.days);
}

/** How many are open by a day. */
export const openBy = (days: readonly number[], day: number): number => days.reduce((n, d) => n + (d <= day ? 1 : 0), 0);

/* ---------------------------------------------------------------- the list, as people have it */

/** One line of it: a place as written, how many stores there, and the day a store has its space when the line gives one. */
export type Row = { place: string; n: number; on?: string };
const STATES = "Alabama:AL|Alaska:AK|Arizona:AZ|Arkansas:AR|California:CA|Colorado:CO|Connecticut:CT|Delaware:DE|District of Columbia:DC|Florida:FL|Georgia:GA|Hawaii:HI|Idaho:ID|Illinois:IL|Indiana:IN|Iowa:IA|Kansas:KS|Kentucky:KY|Louisiana:LA|Maine:ME|Maryland:MD|Massachusetts:MA|Michigan:MI|Minnesota:MN|Mississippi:MS|Missouri:MO|Montana:MT|Nebraska:NE|Nevada:NV|New Hampshire:NH|New Jersey:NJ|New Mexico:NM|New York:NY|North Carolina:NC|North Dakota:ND|Ohio:OH|Oklahoma:OK|Oregon:OR|Pennsylvania:PA|Rhode Island:RI|South Carolina:SC|South Dakota:SD|Tennessee:TN|Texas:TX|Utah:UT|Vermont:VT|Virginia:VA|Washington:WA|West Virginia:WV|Wisconsin:WI|Wyoming:WY".split("|").map((x) => x.split(":") as [string, string]);
const STATE = new Map(STATES.flatMap(([n, c]) => [[n.toLowerCase(), n], [c.toLowerCase(), n]] as [string, string][])), CODE = new Map(STATES.map(([n, c]) => [n, c]));
/** The state a cell names, whole: "TX", "Tex." isn't read, "texas" is. */
const stateOf = (s: string): string | undefined => STATE.get(s.trim().toLowerCase().replace(/\.$/, ""));
/** A country, or a province or a part of one, belongs to the town before it: "Paris, France", "Toronto, ON", "Sydney, NSW". */
let LANDS: Set<string> | null = null;
const lands = (): Set<string> => { if (LANDS) return LANDS; const s = new Set("uk,usa,us,uae,england,scotland,wales,northern ireland,great britain,south korea,korea,czech republic,holland,turkey,on,ontario,qc,quebec,bc,british columbia,ab,alberta,mb,manitoba,sk,saskatchewan,ns,nova scotia,nb,new brunswick,nl,nsw,new south wales,vic,victoria,qld,queensland,act,tasmania,south australia,western australia".split(",")); try { const d = new Intl.DisplayNames(["en"], { type: "region", fallback: "none" }), A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"; for (const a of A) for (const b of A) { const n = d.of(a + b); if (n && a + b !== "GE") s.add(n.toLowerCase()); } } catch { /* the short list does */ } return (LANDS = s); };
const DAY = /\b(\d{4})-(\d{1,2})-(\d{1,2})\b|\b(\d{1,2})\/(\d{1,2})\/(\d{4}|\d{2})\b/;
const dayOf = (s: string): string | undefined => { const m = DAY.exec(s); if (!m) return undefined; const [y, mo, d] = m[1] ? [+m[1], +m[2], +m[3]] : [m[6].length === 2 ? 2000 + +m[6] : +m[6], +m[4], +m[5]], t = new Date(Date.UTC(y, mo - 1, d)); return t.getUTCMonth() === mo - 1 && t.getUTCDate() === d ? `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}` : undefined; };
/** At most this many stores: past it a list is a system's, and the page says to send it. */
export const MOST = 500;

/** A count and a place in one piece: "3 in Austin", "Texas 12", "Phoenix x2", "Denver (4)", "奥斯汀 3家". */
function piece(t: string): Row | null {
  let s = t.trim().replace(/^[-•*·]\s*/, "").replace(/\s+/g, " "); if (!s) return null; let n = 1;
  const a = /^(\d{1,4})\s*(?:x|×|stores?|units?|locations?|shops?|家|間|间)?\s*(?:in\s+|at\s+|:\s*)?(?=\D)(.+)$/i.exec(s), b = /^(.*?[^\s\d:,(×])(?:\s*[:,(×]+\s*|\s+x\s*|\s+)(\d{1,4})\s*(?:stores?|units?|locations?|shops?|家|間|间)?\)?$/i.exec(s);
  // a street number isn't a count: "39-01 Main St" and "500 Congress Ave, Austin, TX" keep theirs
  const street = /\b(?:st|street|ave|avenue|rd|road|blvd|boulevard|dr|drive|ln|lane|way|pkwy|parkway|hwy|highway|ste|suite|plaza|mall|pl|place|ct)\b\.?/i;
  if (a && !street.test(a[2])) { n = +a[1]; s = a[2].trim(); } else if (b && !/\b\d{5}$/.test(s) && !street.test(b[1])) { n = +b[2]; s = b[1].trim(); }
  s = s.replace(/[\s:,(]+$/, "").trim(); return s && /\p{L}{2}/u.test(s) && n > 0 ? { place: s, n: Math.min(n, MOST) } : null;
}

/** A row that names its columns, or adds them up. Every cell of a heading is one of these, in their language. (A \b never holds after a Chinese word, so none is asked for.) */
const COLUMN = /^(?:#|no\.?|id|code|state|city|town|market|region|territory|location|store|unit|shop|site|franchisee|owner|operator|name|brand|address|street|zip|postal code|country|status|stage|signed|sold|open(?:ed|ing|s)?|projected|planned|expected|target|date|count|number|qty|quantity|total|stores|units|shops|locations|agreements|notes?|城市|州|省|地区|國家|国家|市场|門店|门店|店铺|店名|地址|家数|家數|数量|數量|店数|店數|已签约|已簽約|已开业|已開業|开业|開業|日期|状态|狀態|加盟商|名称|名稱|编号|編號|合计|總計|备注)(?:[\s/]*(?:#|no\.?|id|number|name|date|count|address|code|open(?:ed|ing)?|signed|stores|units|but|not|yet|数量|數量|名称|名稱|日期|家数))*$/i;
const heading = (line: string): boolean => { if (/^(?:(?:grand |sub)?totals?|合计|合計|总计|總計|小计|小計)[\s:：|,.\d]*(?:stores?|units?|家|間|间)?$/i.test(line)) return true; const c = line.split(/\t|\||,|，|\s{3,}/).map((x) => x.trim()).filter(Boolean); return c.length > 0 && c.every((x) => COLUMN.test(x)); };

/** Reads a list however it was kept: one place a line, places in a row with commas between, a count before or after, rows copied out of a
 *  spreadsheet, or a disclosure document's own table of stores sold and not opened (Item 20, Table 5: a state, then three counts, of
 *  which the first is the one that's wanted). What it can't read it gives back, whole. */
export function readList(text: string): { rows: Row[]; left: string[] } {
  const rows: Row[] = [], left: string[] = [], add = (r: Row | null, raw: string) => { if (r) rows.push(r); else if (/\p{L}{2}/u.test(raw)) left.push(raw.trim()); };
  const lines = text.replace(/\r/g, "").split(/\n|;|；/).map((l) => l.trim()).filter(Boolean);
  for (const line of lines) {
    if (heading(line) || /^(?:state|city|location|store|unit|column)\b[\s|,\t:]*(?:\S+[\s|,\t]*){0,8}$/i.test(line) && !stateOf(line.split(/[\t,|]/)[0]) && (/state|city|open|signed|projected|address/i.test(line.replace(/^\S+/, "")) || !/[\t,|]/.test(line) && /^(?:state|city|location|store)s?$/i.test(line))) continue;   // a heading, or a total
    const on = dayOf(line), bare = on ? line.replace(DAY, " ").replace(/[\s,|]+$/, "") : line, cells = (/\t/.test(bare) ? bare.split("\t") : /\|/.test(bare) ? bare.split("|") : /\s{3,}/.test(bare) ? bare.split(/\s{3,}/) : []).map((c) => c.trim()).filter((c) => c !== ""), dated = (r: Row | null): Row | null => (r && on ? { ...r, on } : r);
    // a state and its counts: "Texas 12 10 0", "Texas	12	10	0", "TX, 12, 10, 0"
    const tb = /^([A-Za-z][A-Za-z .]*?)[\s,:|]+(\d{1,4})(?:[\s,|]+\d{1,4})*$/.exec(bare.replace(/\t/g, " ").replace(/\|/g, " ")); if (tb && stateOf(tb[1])) { const n = +tb[2]; if (n > 0) rows.push(dated({ place: stateOf(tb[1])!, n: Math.min(n, MOST) })!); continue; }
    if (cells.length > 1) {
      // a spreadsheet's row: the cell that is a state, and the one before it that is its city
      const i = cells.findIndex((c, k) => k > 0 && !!stateOf(c)), count = cells.slice(1).map((c) => (/^\d{1,3}$/.test(c) ? +c : 0)).find((x) => x > 0) ?? 1;
      if (i > 0 && /\p{L}{2}/u.test(cells[i - 1]) && !/^\d/.test(cells[i - 1])) { add(dated({ place: `${cells[i - 1].replace(/,\s*$/, "")}, ${CODE.get(stateOf(cells[i])!)}`, n: i === cells.length - 1 || count > 99 ? 1 : count }), line); continue; }
      const own = cells.find((c) => /,\s*[A-Za-z]{2}\b/.test(c) && !!stateOf(c.split(",").pop()!.replace(/\d{5}(?:-\d{4})?/, ""))) ?? cells.find((c) => /\p{L}{3}|[\u3400-\u9fff]{2}/u.test(c)), r = own ? piece(own.replace(/\s\d{5}(?:-\d{4})?$/, "")) : null;
      // a number of its own after the town is how many; one before it is the store's own number
      const many = own ? cells.slice(cells.indexOf(own) + 1).find((c) => /^\d{1,2}\s*(?:stores?|units?|家|間|间)?$/i.test(c)) : undefined; add(dated(r && r.n === 1 && many && parseInt(many) > 0 ? { ...r, n: parseInt(many) } : r), line); continue;
    }
    // an address: its last two parts are the town and the state
    const z = bare.replace(/,?\s*(?:USA|U\.S\.A?\.?|United States)$/i, "").replace(/(\p{L}{2})\s+\d{5}(?:-\d{4})?$/u, "$1"), parts = z.split(/[,，、]/).map((p) => p.trim()).filter(Boolean);
    if (/^\d+[\w-]*\s+\D/.test(parts[0] ?? "") && parts.length >= 3 && stateOf(parts[parts.length - 1])) { add(dated({ place: `${parts[parts.length - 2]}, ${CODE.get(stateOf(parts[parts.length - 1])!)}`, n: 1 }), line); continue; }
    // places in a row: a state's two letters, or its name, belong to the town before them
    let mark = rows.length; for (let i = 0; i < parts.length; i++) { if (/^\d{1,2}$/.test(parts[i])) { const r = rows[rows.length - 1]; if (rows.length > mark && r.n === 1 && +parts[i] > 0) r.n = +parts[i]; mark = rows.length; continue; } const next = parts[i + 1], m = next ? /^([A-Za-z]{2}|[A-Za-z]+(?: [A-Za-z]+)?)\s*(?:[(x×:]\s*(\d{1,3})\)?|\s(\d{1,3}))?$/.exec(next) : null, st = m && stateOf(m[1]), here = piece(parts[i]), code = !!m && m[1].length === 2;
      if (here && next && lands().has(next.replace(/\s*[(x×:]?\s*\d{1,3}\)?$/, "").toLowerCase()) && !(st && code)) { const c = /(\d{1,3})\)?$/.exec(next); add(dated({ place: `${here.place}, ${next.replace(/\s*[(x×:]?\s*\d{1,3}\)?$/, "")}`, n: c ? +c[1] : here.n }), line); i++; continue; }
      // ("New York, NY" and "Delaware, OH" are towns; "TX, FL" and "Texas, Ohio" are two states)
      if (here && st && (!stateOf(here.place) || code && here.place.length > 2) && (code || parts.length === 2)) { add(dated({ place: `${here.place}, ${CODE.get(st)}`, n: m![2] || m![3] ? +(m![2] ?? m![3]) : here.n }), line); i++; } else add(dated(here && stateOf(here.place) ? { ...here, place: stateOf(here.place)! } : here), parts[i]); }
  }
  let k = 0; const kept: Row[] = []; for (const r of rows) { const n = Math.min(r.n, MOST - k); if (n <= 0) break; kept.push({ ...r, n }); k += n; } return { rows: kept, left };
}
/** Whether what was written is only a state's name: its stores stand in its largest towns until somebody says which. */
export const onlyState = (s: string): string | undefined => { const n = stateOf(s); return n && CODE.get(n); };

/* ---------------------------------------------------------------- the file they take away */

const cell = (x: string | number) => { let s = String(x); if (/^[=+\-@\t]/.test(s) && !/^-?\d/.test(s)) s = `'${s}`; return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
/** Every permission of every store, with the day it can go, the last day it can go without moving the opening, and the day it should be in
 *  hand. head: the column names, in their language. dates: a day's number as they write it. */
export function csv(stores: readonly (Store & { name: string })[], plans: ReadonlyMap<string, readonly Step[]>, r: Rolled, head: string[], say: { day(n: number): string; bi(b: Bi): string; own: string; none: string; build: string }): string {
  const out = [head.map(cell).join(",")]; stores.forEach((s, i) => { const steps = plans.get(s.key) ?? [], t = r.at[i], l = steps.map((x, k) => ({ x, k })).sort((a, b) => t.start[a.k] - t.start[b.k] || t.end[a.k] - t.end[b.k]);
    for (const { x, k } of l) out.push([s.name, say.bi(x.name), say.bi(x.by), say.day(t.start[k]), say.day(Math.max(t.start[k], t.latest[k])), say.day(t.end[k]), t.end[k] - t.start[k] - PREP, x.own ? say.own : say.none, x.url ?? "", say.day(t.open)].map(cell).join(","));
    out.push([s.name, say.build, "", say.day(t.build[0]), "", say.day(t.build[1]), t.build[1] - t.build[0], "", "", say.day(t.open)].map(cell).join(",")); }); return "\ufeff" + out.join("\r\n") + "\r\n";
}
