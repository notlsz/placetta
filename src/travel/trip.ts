import type { Bi } from "../bi";
import type { InspectionBooking, Store, Workspace } from "../model";
import { airfield, airfieldOf, AIRFIELDS } from "../../trip/assets/js/live/airports.js";

/* Getting to the store: which nights to be near it, which airport is its own, and the travel page (placetta.com/trip/)
   opened with both already filled in. An owner who lives in another country comes for the inspection and for the opening,
   and those dates are here already. The page sells the room, or opens a real seller with the search filled in
   (docs/TRIP.md); nothing is booked by asking.

   "Find a hotel near the San Jose store for the inspection" and "flights from Shanghai on March 9" are answered from this
   with no model call (src/instantLane.ts). Pure: scripts/travel-test.ts. */

const B = (en: string, zh: string): Bi => ({ en, zh });
const DAY = 864e5, add = (iso: string, n: number) => new Date(Date.parse(iso + "T12:00:00Z") + n * DAY).toISOString().slice(0, 10);

/** The airport people fly to for each state, where its city isn't one with an airport of its own. */
const STATE: Record<string, string> = { AL: "ATL", AK: "ANC", AZ: "PHX", AR: "MEM", CA: "LAX", CO: "DEN", CT: "BDL", DE: "PHL", DC: "DCA", FL: "MIA", GA: "ATL", HI: "HNL", ID: "BOI", IL: "ORD", IN: "IND", IA: "ORD", KS: "MCI", KY: "SDF", LA: "MSY", ME: "BOS", MD: "BWI", MA: "BOS", MI: "DTW", MN: "MSP", MS: "MSY", MO: "STL", MT: "SLC", NE: "DEN", NV: "LAS", NH: "BOS", NJ: "EWR", NM: "ABQ", NY: "JFK", NC: "CLT", ND: "MSP", OH: "CMH", OK: "OKC", OR: "PDX", PA: "PHL", RI: "PVD", SC: "CHS", SD: "MSP", TN: "BNA", TX: "DFW", UT: "SLC", VT: "BOS", VA: "IAD", WA: "SEA", WV: "PIT", WI: "MKE", WY: "DEN", PR: "SJU", GU: "GUM" };
/** A state wider than one airport: the first three digits of the ZIP say which end of it. */
const ZIP: [string, number, number, string][] = [["CA", 919, 921, "SAN"], ["CA", 922, 922, "PSP"], ["CA", 926, 928, "SNA"], ["CA", 917, 918, "ONT"], ["CA", 936, 938, "FAT"], ["CA", 940, 941, "SFO"], ["CA", 944, 944, "SFO"], ["CA", 945, 949, "OAK"], ["CA", 950, 951, "SJC"], ["CA", 956, 959, "SMF"], ["NY", 120, 149, "BUF"], ["TX", 770, 777, "IAH"], ["TX", 780, 782, "SAT"], ["TX", 786, 787, "AUS"], ["FL", 320, 326, "JAX"], ["FL", 327, 329, "MCO"], ["FL", 335, 338, "TPA"], ["NV", 894, 898, "RNO"], ["PA", 150, 168, "PIT"], ["OH", 440, 449, "CLE"], ["OH", 450, 452, "CVG"], ["TN", 380, 383, "MEM"], ["NC", 275, 278, "RDU"], ["AZ", 856, 857, "TUS"], ["MO", 640, 649, "MCI"]];
export function airportFor(address: string): string | null {
  const m = /\b([A-Z]{2})\s+(\d{5})\b/.exec(address), z = m ? Number(m[2].slice(0, 3)) : NaN, near = m && ZIP.find(([s, a, b]) => s === m[1] && z >= a && z <= b); if (near) return near[3];
  const city = address.split(",").map(s => s.trim()).filter(Boolean).slice(-3).map(c => AIRFIELDS.find(a => a.city.toLowerCase() === c.toLowerCase() && (!m || a.country === "United States"))).find(Boolean); if (city) return city.code;
  return m ? STATE[m[1]] ?? null : null;
}

export type Nights = { from: string; to: string; why: "inspection" | "opening" | "soon"; on?: string; what?: Bi };
/** The visit an agency has given a day, the soonest from here on. */
const visit = (w: Workspace, s: Store, today: string): InspectionBooking | undefined => (w.bookings ?? []).filter(b => b.store === s.id && b.slot && (b.status === "booked" || b.status === "requested") && b.slot.slice(0, 10) >= today).sort((a, b) => a.slot!.localeCompare(b.slot!))[0];
/** The nights to be near a store: in the evening before the visit, out the morning after it. */
export function nightsFor(w: Workspace, s: Store, today: string, opens?: string): Nights {
  const v = visit(w, s, today), at = (on: string, before: number, after: number) => ({ from: add(on, -before) < today ? today : add(on, -before), to: add(on, after) });
  if (v) return { ...at(v.slot!.slice(0, 10), 1, 1), why: "inspection", on: v.slot!.slice(0, 10), what: v.name };
  if (s.stage === "opening" && opens && opens > today) return { ...at(opens, 2, 2), why: "opening", on: opens };
  return { from: add(today, 14), to: add(today, 17), why: "soon" };
}

/** The travel page with the search in it. base: "" in the app, the site's address anywhere else. */
/** An address as a hotel search reads it: nothing in brackets after it. */
const plain = (a: string) => a.replace(/\s*[（(][^()（）]*[)）]\s*$/, "").trim();
export const hotelsUrl = (at: string, from: string, to: string, adults = 1, base = "", near = plain(at)) => `${base}/trip/#/hotels?dest=${encodeURIComponent(`t:${near}`)}&q=${encodeURIComponent(near)}&checkin=${from}&checkout=${to}&rooms=${Math.min(8, Math.max(1, adults))}`;
export const flightsUrl = (to: string, depart: string, back: string, from = "", adults = 1, base = "") => `${base}/trip/#/flights?${from ? `from=${from}&` : ""}to=${to}&depart=${depart}&return=${back}&trip=round&adults=${Math.min(8, Math.max(1, adults))}&children=0`;

/* ------------------------------ asked in chat ------------------------------ */

export type Go = { label: Bi; url: string };
const ROOM = /\b(hotels?|motels?|a room|rooms|place to stay|somewhere to stay|where (should|can|do) (i|we) stay|accommodation|lodging|airbnb)\b|酒店|住宿|宾馆|賓館|飯店|民宿|住哪/i, FLY = /\b(flights?|plane tickets?|air ?fares?|fly(ing)?)\b|机票|機票|航班|飞机|飛機/i;
/** About somebody's business, their papers or their money, not about going anywhere. */
const TRADE = /\b(licen[cs]\w*|permits?|regist\w*|tax(es)?|zoning|franchise|open(ing)? (a|an|our|my|your) (\w+ ){0,3}(hotel|motel)|(our|my) (\w+ )?(hotel|motel)|hotel (business|brand|owner|operator|industry|staff|group)|occupancy|certificate|cancel|refund|expens\w*|receipt|reimburs\w*|deduct\w*|inspect\w* (a|the|our) hotel|drone|kitchen|customers?|guests)\b|执照|執照|许可|許可|牌照|登记|登記|税|稅|开(一家|家|个)?酒店|酒店(业|業|行业|品牌|管理|集团)|我们酒店|退款|报销|報銷|取消|无人机/i;
const WANTS = /\b(book|find|get|need|look(ing)?|want|search|show|reserve|recommend|any|cheap(est)?|where|how much|what)\b|订|訂|找|要|推荐|推薦|有没有|有沒有|看看|哪|多少|买|買|搜|^/i;
const MONTH = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
/** The days named in a sentence, in order: "March 9", "3/9", "3月9日", "2027-03-09"; a day already past is next year's. "March 9 to 12" is two. */
export function daysIn(q: string, today: string): string[] {
  const out: [number, string][] = [], year = Number(today.slice(0, 4)), put = (i: number, m: number, d: number, y?: number) => { if (m < 1 || m > 12 || d < 1 || d > 31) return; let iso = `${y ?? year}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`; if (!y && iso < today) iso = `${year + 1}${iso.slice(4)}`; if (new Date(iso + "T12:00:00Z").getUTCDate() === d) out.push([i, iso]); };
  const s = q.replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, (x, y, m, d, i) => { put(i, +m, +d, +y); return " ".repeat(x.length); });
  for (const m of s.matchAll(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?\b(?:\s*(?:-|to|until|through|till|and|\u2013)\s*(\d{1,2})(?:st|nd|rd|th)?\b(?!\s*(?:people|adults|guests|of us|nights?)))?/gi)) { const mo = MONTH.indexOf(m[1].toLowerCase()) + 1; put(m.index, mo, +m[2]); if (m[3]) put(m.index + 1, mo, +m[3]); }
  for (const m of s.matchAll(/(\d{1,2})\s*月\s*(\d{1,2})\s*[日号號]?(?:\s*(?:-|到|至|~)\s*(\d{1,2})\s*[日号號])?/g)) { put(m.index, +m[1], +m[2]); if (m[3]) put(m.index + 1, +m[1], +m[3]); }
  for (const m of s.matchAll(/(?<![\d/])(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?(?![\d/])/g)) put(m.index, +m[1], +m[2], m[3] ? +m[3] : undefined);
  return [...new Set(out.sort((a, b) => a[0] - b[0]).map(x => x[1]))].sort();
}
const nightsSaid = (q: string) => { const m = /\b(\d{1,2}|one|two|three|four|five|six|seven)[- ]nights?\b|(\d{1,2}|[一两二三四五六七])\s*晚/i.exec(q); if (!m) return 0; const t = (m[1] ?? m[2]).toLowerCase(); return Number(t) || ({ one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, 一: 1, 两: 2, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7 } as Record<string, number>)[t] || 0; };
const peopleSaid = (q: string) => { const m = /\b(\d|two|three|four|five|six)\s+(people|adults|of us|travelers|passengers|persons|guests)\b|([1-8一两二三四五六七八])\s*(个人|人|位)/i.exec(q); if (!m) return 1; const t = (m[1] ?? m[3]).toLowerCase(); return Number(t) || ({ two: 2, three: 3, four: 4, five: 5, six: 6, 一: 1, 两: 2, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8 } as Record<string, number>)[t] || 1; };
const cityName = (code: string) => { const a = airfield(code); return B(a?.city ?? code, a?.zh ?? code); };
/** The airports a sentence flies between: "from Shanghai to SFO", "从上海飞旧金山". */
function route(q: string): { from: string | null; to: string | null } {
  const find = (s?: string) => { const t = (s ?? "").replace(/\b(the|our|my|store|shop|on|for|in|next|this)\b.*$/i, "").replace(/(店|的|机票|機票|航班|吧|吗).*$/, "").trim(); return t ? airfieldOf(t)?.code ?? null : null; };
  const en = /\bfrom\s+([A-Za-z .'-]{3,30}?)(?:\s+to\s+([A-Za-z .'-]{3,30}?))?(?=\s+(?:on|for|in|around|next|this|\d)|[,?.!]|$)/i.exec(q), toOnly = /\b(?:to|into)\s+([A-Za-z .'-]{3,30}?)(?=\s+(?:on|for|in|around|next|this|from|\d)|[,?.!]|$)/i.exec(q), tail = "(?:飞往|飛往|飞到|飛到|飞|飛|到|去)\\s*([\\u4e00-\\u9fff]{2,7}?)(?=的|机票|機票|航班|店|[，。？！\\s\\d]|$)", zh = new RegExp(`(?:从|從|由)\\s*([\\u4e00-\\u9fff]{2,6}?)${tail}`).exec(q) ?? new RegExp(`(?:^|[，。\\s日号號订訂找要])([\\u4e00-\\u9fff]{2,6}?)${tail}`).exec(q);
  return { from: find(en?.[1]) ?? find(zh?.[1]), to: find(en?.[2]) ?? find(toOnly?.[1]) ?? find(zh?.[2]) };
}

/** Rooms or flights, asked for in one line: the travel page with everything known already in it, or null when it isn't that.
 *  opens: a store's opening day, where somebody worked it out (src/smart.ts). */
export function travelLane(text: string, w: Workspace, today: string, opens?: (s: Store) => string | undefined): { text: Bi; go: Go[] } | null {
  const q = text.trim(); if (!q || q.length > 200 || /\n/.test(q)) return null; const room = ROOM.test(q), fly = FLY.test(q); if ((!room && !fly) || TRADE.test(q) || !WANTS.test(q)) return null;
  const stores = (w.stores ?? []).filter(s => (s.address ?? "").length > 6), low = q.toLowerCase(), named = stores.find(s => [s.name.en, s.name.zh, ...(s.address ?? "").split(",").slice(1, 2)].some(n => { const k = n.trim().toLowerCase().split(/[,，]/)[0]; return k.length >= 2 && low.includes(k); })), say = route(q);
  // somewhere that isn't a store of theirs: "a hotel in Houston"
  const inCity = /\b(?:in|near|around)\s+([A-Z][A-Za-z.' -]{2,28}?)(?=\s+(?:on|for|from|next|this|\d)|[,?.!]|$)/.exec(q)?.[1] ?? /(?:在|订|訂|找)\s*([\u4e00-\u9fff]{2,6}?)的?(?:酒店|住宿|民宿|飯店)/.exec(q)?.[1], other = !named && inCity && !/^(the|our|my)\b|store|shop|店|附近/i.test(inCity) ? inCity : null;
  const s = named ?? (other ? undefined : stores.find(x => x.stage === "opening") ?? stores[0]); if (room && !s && !other) return null;
  const said = daysIn(q, today).filter(d => d >= today), base = s ? nightsFor(w, s, today, opens?.(s)) : { from: add(today, 14), to: add(today, 17), why: "soon" as const }, n: Nights = said.length ? { from: said[0], to: said[1] ?? add(said[0], nightsSaid(q) || (fly && !room ? 5 : 2)), why: "soon" } : nightsSaid(q) ? { ...base, to: add(base.from, nightsSaid(q)) } : base;
  if (Date.parse(n.to) - Date.parse(n.from) > 30 * DAY) return null; const people = peopleSaid(q), go: Go[] = [], code = say.to ?? (s ? airportFor(s.address) : other ? airfieldOf(other)?.code ?? null : null), S = "https://www.placetta.com";
  const day = (iso: string, zh = false) => { const [, m, d] = iso.split("-").map(Number); return zh ? `${m}月${d}日` : `${MONTH[m - 1][0].toUpperCase()}${MONTH[m - 1].slice(1)} ${d}`; };
  const around = n.why === "inspection" && n.what ? B(`, around the ${n.what.en.charAt(0).toLowerCase()}${n.what.en.slice(1)} on ${day(n.on!)}`, `，赶上 ${day(n.on!, true)}的${n.what.zh}`) : n.why === "opening" ? B(`, around the opening planned for ${day(n.on!)}`, `，正好是预计开业的 ${day(n.on!, true)}前后`) : B("", ""), lines: Bi[] = [];
  if (room) { const near = s ? s.address : other!; go.push({ label: B("See rooms", "看酒店"), url: hotelsUrl(near, n.from, n.to, people, S) }); lines.push(s ? B(`Rooms near ${s.name.en}, ${day(n.from)} to ${day(n.to)}${around.en}.`, `${s.name.zh || s.name.en}附近的酒店，${day(n.from, true)}入住，${day(n.to, true)}退房${around.zh}。`) : B(`Rooms in ${other}, ${day(n.from)} to ${day(n.to)}.`, `${other}的酒店，${day(n.from, true)}入住，${day(n.to, true)}退房。`)); }
  if (fly) { if (!code) return room ? { text: lines[0], go } : null; go.push({ label: B("See flights", "看机票"), url: flightsUrl(code, n.from, n.to, say.from ?? "", people, S) }); const a = say.from ? cityName(say.from) : null, z = cityName(code); lines.push(a ? B(`Flights from ${a.en} to ${z.en}, ${day(n.from)}, back ${day(n.to)}${room ? "" : around.en}.`, `${a.zh}飞${z.zh}，${day(n.from, true)}去，${day(n.to, true)}回${room ? "" : around.zh}。`) : B(`Flights to ${z.en}, ${day(n.from)}, back ${day(n.to)}${room ? "" : around.en}. Pick where you fly from there.`, `飞往${z.zh}的机票，${day(n.from, true)}去，${day(n.to, true)}回${room ? "" : around.zh}。出发城市在页面上选。`)); }
  const end = B("The search is filled in, and nothing is booked until you pick and pay there. To change the days, tell me them.", "搜索条件都填好了，您选好并付款之前什么都不会预订。要改日期，直接告诉我。"); return { text: B([...lines.map(l => l.en), end.en].join(" "), [...lines.map(l => l.zh), end.zh].join("")), go };
}
