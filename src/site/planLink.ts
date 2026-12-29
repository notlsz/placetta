/* What a plan's address holds, and the small sums its page does (/plan, src/site/plan.ts). Pure: scripts/plan-page-test.mjs
   holds every line here to what it says.

   The address is the plan: /plan?kind=milk-tea-shop&city=san-jose#n=Moon+Tea&c=1&o=2027-05&d=a3f.9k2. The business and the
   city are in the open part, which the site counts. The name on the sign, its color, the month and what's already done
   come after the #, and a browser never sends that part to anybody, us included. So a plan needs no account and no
   database: sending the address sends the plan, ticks and all. */

export type Plan = { kind: string; city: string; name: string; sign: number; open: string; done: string[] };
export const EMPTY: Plan = { kind: "", city: "", name: "", sign: 1, open: "", done: [] };

/** What a city's file holds (guides/plan/<city>.json, scripts/build-guides.mts): its filings, and for each kind of business
 *  which of them, how many agencies, the fees and its guide. */
export type More = { i: string; p?: [string, string]; m?: [string, string]; t?: [string, string]; r?: [string, string]; n?: [string, string]; u: string; w?: string; y?: 1; o?: string; yr?: number; q?: 1; z?: (string | 0)[]; s?: 1; np?: 1 };
export type Row = [string, string, string, string, string, string, More];
export type City = { d: string; partial: boolean; f: Row[]; g: Record<string, { f: number[]; k: number; c: [string, number, number]; u: [string, string, string] }> };
/** Outside the United States a country's cities share a file: r is every row of theirs, and a city's f says which are its own. */
export type Country = { r: Row[]; c: Record<string, Omit<City, "f"> & { f: number[] }> };
export const cityIn = (j: City | Country, slug: string): City | null => { if (!("r" in j)) return j; const c = j.c[slug]; return c ? { ...c, f: c.f.map((i) => j.r[i]) } : null; };
/** The same file for a reader of Traditional Chinese: each filing's z holds the Traditional of its Chinese, in the order it
 *  stands in the row, and 0 where the two are written the same. */
export function inHant(c: City): City {
  const f = c.f.map((r): Row => {
    const z = r[6].z ?? [], o = [...r] as Row, m = (o[6] = { ...r[6] }), two = (v: [string, string] | undefined, i: number): [string, string] | undefined => (v && z[i] ? [v[0], z[i] as string] : v);
    [1, 3, 5].forEach((at, i) => { if (z[i]) o[at] = z[i] as string; }); m.p = two(m.p, 3); m.m = two(m.m, 4); m.t = two(m.t, 5); m.r = two(m.r, 6); m.n = two(m.n, 7); return o;
  });
  return { ...c, f, g: Object.fromEntries(Object.entries(c.g).map(([k, g]) => [k, { ...g, u: [g.u[0], g.u[2], g.u[2]] as [string, string, string] }])) };
}

/** The longest name a sign takes. */
export const LONGEST = 40;
/** The sign's colors, solid ones: white, ink, the house blue, tomato, bottle green, butter. The first and last are light,
 *  so their letters are dark; on the others the letters are lit from inside, as a shop's are at night. */
export const SIGNS = [["#F4F2EC", false], ["#23262B", true], ["#3F78B5", true], ["#D4502F", true], ["#2C6249", true], ["#F2C14B", false]] as const;

/** A name as it goes on a sign: one line, no control characters, no markup, and never an address a reader could go to
 *  ("evil.com" goes up as "evil com"): a link is anybody's to write, and these words show on our page. */
export function tidyName(s: string): string {
  // eslint-disable-next-line no-control-regex
  const t = String(s ?? "").normalize("NFC").replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff<>]/g, " ").replace(/:\/\/|\bwww\./gi, " ").replace(/\.(?=(?:com|net|org|io|cn|xyz|top|app|shop|link)\b)/gi, " ").replace(/\s+/g, " ").trimStart();
  return [...t].slice(0, LONGEST).join("");
}

/** A filing's id in three or four letters, the same on every visit: what's done has to fit in an address. */
export function short(id: string): string { let h = 0x811c9dc5; for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 0x01000193) >>> 0; return (h % 1679616).toString(36); }

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/, MONTH = /^20\d\d-(0[1-9]|1[0-2])$/;
/** The plan an address holds. Anything it can't mean is left out. */
export function read(search: string, hash: string): Plan {
  const q = new URLSearchParams(search), h = new URLSearchParams(hash.replace(/^#/, "")), slug = (v: string | null) => (v && v.length < 60 && SLUG.test(v) ? v : ""), c = Number(h.get("c") ?? EMPTY.sign);
  return { kind: slug(q.get("kind")), city: slug(q.get("city")), name: tidyName(h.get("n") ?? "").trim(), sign: Number.isInteger(c) && c >= 0 && c < SIGNS.length ? c : EMPTY.sign, open: MONTH.test(h.get("o") ?? "") ? h.get("o")! : "", done: [...new Set((h.get("d") ?? "").split(".").filter((x) => /^[a-z0-9]{1,5}$/.test(x)))].slice(0, 80) };
}
/** Its address. public: what a picture for everyone may say, the business, the city, the name and the month, and nothing
 *  about how far along it is. forms: its forms are open over it (desk.ts), so a reload, or WeChat's "open in browser", opens
 *  them again. */
export function write(p: Plan, how: "whole" | "public" = "whole", forms = false): string {
  const q = [p.kind && `kind=${p.kind}`, p.city && `city=${p.city}`, forms && "forms=1"].filter(Boolean).join("&"), e = (s: string) => encodeURIComponent(s).replace(/%20/g, "+");
  const h = [p.name.trim() && `n=${e(p.name.trim())}`, p.sign !== EMPTY.sign && p.name.trim() && `c=${p.sign}`, p.open && `o=${p.open}`, how === "whole" && p.done.length && `d=${p.done.join(".")}`].filter(Boolean).join("&");
  return (q ? "?" + q : "") + (h ? "#" + h : "");
}

/** How many of a front's pieces are out of the way (sheets of paper off the glass) with this much done: the first filing
 *  always takes one, and the last piece, the door's, waits for the last filing. */
export function down(done: number, all: number, pieces: number): number {
  if (!all || done <= 0) return 0; if (done >= all) return pieces;
  return Math.min(pieces - 1, Math.max(1, Math.round((done / all) * pieces)));
}

/** The months a store can say it opens in: this one and the seventeen after it. */
export function months(today: Date, n = 18): string[] { return Array.from({ length: n }, (_, i) => { const d = new Date(Date.UTC(today.getFullYear(), today.getMonth() + i, 1)); return d.toISOString().slice(0, 7); }); }
/** A month in the page's own words, short: "Sep 2027", "2027 年 9 月". */
export const monthSay = (m: string, w: { month: string; short: string[] | null }): string => { const [y, n] = m.split("-"); return w.month.replace("{y}", y).replace("{M}", w.short ? w.short[+n - 1] : "").replace("{m}", String(+n)); };

/** Which picture a business is shown in: a shop with a window, or a garage for what has none (a warehouse, an importer, a
 *  studio, a workshop, a truck). cafe: whose finished room the photograph of a cafe is; any other shop opens on a bare,
 *  lit room, never on somebody else's. */
export const CAFE = new Set(["milk-tea-shop", "coffee-shop", "restaurant", "hot-pot-restaurant", "bakery", "dessert-shop"]);
export const SHOP = new Set([...CAFE, "grocery-store", "retail-store", "cosmetics-store", "toy-store", "nail-salon", "hair-salon", "furniture-showroom"]);
export const frontOf = (kind: string): "cafe" | "shop" | "garage" => (CAFE.has(kind) ? "cafe" : SHOP.has(kind) || !kind ? "shop" : "garage");

/** The plan in one line, as the pay page (site/start.js) and the app (src/cloud/handoff.ts) read it. What they typed, when
 *  it names this city, because it can say more than two names do ("Milk tea shop in Los Angeles, CA 90012, 20 seats"), with
 *  the state or country put in where they left it out; else the two names. city: its row in guides/plan/index.json. */
export function lineOf(typed: string, kind: readonly [string, string], c: readonly unknown[], zh: boolean): string {
  const s = (i: number) => String(c[i] ?? ""), us = s(5) === "United States", st = s(7), said = typed.trim();
  if (said) {
    const at = said.toLowerCase().indexOf(s(1).toLowerCase()), rest = at < 0 ? "" : said.slice(at + s(1).length);
    if (at >= 0 && /^\s*,/.test(rest)) return said.slice(0, 160);
    if (at >= 0) return `${said.slice(0, at + s(1).length)}, ${us ? st : s(5)}${st ? rest.replace(new RegExp(`^\\s+${st}\\b`), "") : rest}`.slice(0, 160);
    if (said.includes(s(2))) return said.slice(0, 160);
  }
  return zh ? `${kind[1]}，${us ? "" : s(6)}${s(2)}` : `${kind[0].charAt(0).toUpperCase()}${kind[0].slice(1)} in ${s(1)}${us ? (st && !s(1).endsWith(st) ? `, ${st}` : "") : `, ${s(5)}`}`;
}

/** "an auto repair shop", "a milk tea shop". */
export const an = (s: string): string => (/^[aeiou]/i.test(s) ? "an" : "a");
