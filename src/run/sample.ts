/* A chain that doesn't exist, to try everything on before it is given anything real. Three trades, six stores each; fourteen
   months of days, weather and crews, made by dice that always fall the same way. Whatever shows any of it says it is made up
   (`sample: true`), and nothing of it is ever mixed with a store's own days. Pure (scripts/run-test.ts). */
import type { Unit } from "./csv";
import { B, type Bi } from "../bi";
import type { Item, Sold } from "./bake";
import { specialIn } from "./calendar";
import { type Day, plus, type Sky, stamp, weekday } from "./forecast";
import { dice, type Look, seedOf } from "./look";
import type { Station } from "./people";
import type { Hand, Mark, Measure } from "./strengths";

export type Ware = Item & { name: Bi; /** more than one of it */ many: Bi; /** its picture, in site/img */ pic: string; c: string; /** how many a guest takes, on average */ each: number; /** made ahead and put on a shelf, or to order */ shelf: boolean; /** people want more of it when it is hot (+) or wet and cold (-) */ warm: number };
export type Trade = "bakery" | "tea" | "noodles";
const w = (id: string, en: string, zh: string, pic: string, c: string, each: number, price: number, cost: number, tray: number, bakes: number[], warm = 0): Ware => ({ id, name: B(en, zh), many: B(/s$|bao$|milk$|oolong$|tea$|cream$|oil$|taro$|coffee$/i.test(en) ? en : en + (/ch$/.test(en) ? "es" : "s"), zh), pic, c, each, price, cost, tray, bakes, shelf: bakes.length > 0, warm });
export const WARES: Record<Trade, Ware[]> = {
  bakery: [w("roll", "Cheese roll", "芝士卷", "run/roll", "#F2B441", 1.85, 1.5, .44, 72, [6, 8, 10, 12, 14, 16], -.1), w("guava", "Guava strudel", "番石榴酥", "run/guava", "#C8322D", .78, 1.8, .55, 54, [6, 9, 11, 13, 15]), w("potato", "Potato ball", "土豆球", "run/potato", "#8E5429", .92, 1.7, .6, 80, [6, 8, 10, 12, 14, 16], -.15), w("sandwich", "Pressed sandwich", "古巴三明治", "run/sandwich", "#4E9A68", .24, 9.5, 3.5, 12, [9, 11, 13, 15]), w("cake", "Strawberry cake", "草莓蛋糕", "run/cake", "#FFF1DC", .11, 5.5, 2, 16, [7, 11, 15]), w("coffee", "Coffee", "咖啡", "3d/coffee", "#F39DB3", .42, 3.9, .6, 1, [], -.25)],
  tea: [w("boba", "Pearl milk tea", "珍珠奶茶", "3d/boba", "#C78E57", .38, 6.2, 1.5, 1, [], .1), w("sugarmilk", "Brown sugar milk", "黑糖鲜奶", "run/sugarmilk", "#5A3420", .2, 6.8, 1.8, 1, [], -.1), w("matcha", "Matcha with cream", "抹茶奶盖", "run/matcha", "#86B45C", .18, 7.2, 2.1, 1, []), w("peach", "Peach oolong", "蜜桃乌龙", "run/peach", "#F2774B", .24, 6.5, 1.6, 1, [], .5), w("taro", "Taro", "芋泥", "run/taro", "#A98AD8", .12, 6.9, 1.9, 1, []), w("waffle", "Egg waffle", "鸡蛋仔", "run/waffle", "#F4C451", .3, 5.5, 1.1, 12, [11, 14, 17, 20], -.1)],
  noodles: [w("noodles", "Beef noodles", "牛肉面", "3d/noodles", "#E0872F", .72, 14.5, 4.2, 1, [], -.35), w("dumplings", "Pan-fried dumplings", "煎饺", "run/dumplings", "#F3DDB0", .46, 8.5, 2.3, 24, [11, 13, 17, 19], -.1), w("bao", "Pork bao", "鲜肉包", "run/bao", "#FFF6E8", .52, 3.5, .9, 30, [10, 12, 17], -.1), w("peach", "Iced tea", "冰茶", "run/peach", "#3F8F6B", .4, 4.5, .5, 1, [], .6), w("chili", "Chili oil", "辣椒油", "run/dumplings", "#C8322D", .08, 9, 2.5, 1, [])],
};
const SPOTS: [string, string, string, number][] = [["main", "Main Street", "主街店", 1], ["harbor", "Harbor", "海港店", .86], ["oldtown", "Old Town", "老城店", .74], ["mall", "The Mall", "商场店", .68], ["campus", "Campus", "大学店", .52], ["airport", "Airport", "机场店", .46]];
export const STATIONS: Record<Trade, Station[]> = {
  bakery: [{ id: "counter", secs: 58, share: 1, wait: 110, least: 2 }, { id: "box", secs: 41, share: .8, wait: 60, least: 1 }, { id: "drinks", secs: 52, share: .42, wait: 90, least: 1 }, { id: "oven", secs: 15, share: 1, wait: 600, least: 2 }],
  tea: [{ id: "counter", secs: 34, share: .55, wait: 60, least: 1 }, { id: "drinks", secs: 66, share: 1.1, wait: 210, least: 2 }, { id: "box", secs: 18, share: 1, wait: 40, least: 1 }, { id: "oven", secs: 22, share: .3, wait: 240, least: 1 }],
  noodles: [{ id: "counter", secs: 46, share: .8, wait: 90, least: 1 }, { id: "oven", secs: 96, share: 1, wait: 420, least: 3 }, { id: "drinks", secs: 22, share: .4, wait: 90, least: 1 }, { id: "box", secs: 38, share: 1, wait: 80, least: 1 }],
};
const SIZE: Record<Trade, number> = { bakery: 4180, tea: 720, noodles: 560 }, TOP: Record<Trade, number[]> = { bakery: [0, 0, 0, 0, 0, 0, 3, 7.5, 10, 11.5, 11, 10, 10.5, 9, 7, 6, 5.5, 4.8, 3, 1.2], tea: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 6.5, 8.5, 9.5, 11, 11, 10, 9.5, 10, 9.5, 7.5, 4], noodles: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 8, 17, 14, 6, 3, 4, 9, 15, 13, 8, 3] };
const WEEK: Record<Trade, number[]> = { bakery: [.84, .86, .9, .94, 1.08, 1.26, 1.12], tea: [.86, .86, .9, .95, 1.14, 1.22, 1.07], noodles: [.84, .88, .93, .97, 1.15, 1.2, 1.03] };
/** Who works where: names nobody has to recognize, from everywhere. */
const CREW = ["Ana", "Leo", "Mei", "Omar", "Priya", "Sam", "Yuki", "Diego", "Nora", "Kwame", "Linh", "Tomas", "Ines", "Jun", "Fatima", "Ben", "Rosa", "Arjun", "Chloe", "Marco", "Dani", "Hana", "Theo", "Lupe", "Ravi", "Zoe", "Ivan", "Maya", "Paolo", "Sora", "Emeka", "Lena", "Karim", "Bea", "Tuan", "Gia"];

export const MEASURES: Measure[] = [{ id: "wait", up: false, noise: 1.6 }, { id: "waste", up: false, noise: .05 }, { id: "gone", up: false, noise: .05 }, { id: "right", up: true, noise: .04 }, { id: "back", up: true, noise: .06 }];
/** Where in the shop each of them is made. */
export const MADE_AT: Record<string, { at: string; up: boolean }> = { wait: { at: "counter", up: false }, waste: { at: "oven", up: true }, gone: { at: "oven", up: true }, right: { at: "box", up: false } };
//                                         wait, waste, gone, right, back
const TRUE: Record<string, number[]> = { main: [3.4, .062, .031, .985, .46], harbor: [5.2, .071, .052, .972, .52], oldtown: [4.1, .068, .047, .981, .44], mall: [3.9, .118, .038, .974, .31], campus: [4.3, .083, .060, .948, .55], airport: [4.0, .079, .104, .978, .12] };

export type Shop = { id: string; name: Bi; /** guests on a usual day */ usual: number; days: (Sold & { people: number[] })[]; hands: Hand[]; marks: Mark[]; /** what its days are counted in; people who came in when it isn't said */ unit?: Unit; /** how it writes money */ cur?: string; /** a real store's own sky, country and last day; the sample's six share their chain's */ own?: Around };
/** What is around a store: the weather over it, and the days its country notices. */
export type Around = { iso?: string; upTo?: string; sky: (date: string) => Sky | undefined; code: (date: string) => "sun" | "cloudy" | "rain" | "none"; special: (date: string) => string | undefined };
export const around = (c: Chain, s: Shop): Around => s.own ?? c;
export type Chain = { /** made up, and every screen of it says so */ sample: boolean; /** the country its named days are of */ iso?: string; trade: Trade; look: Look; wares: Ware[]; stations: Station[]; shops: Shop[]; /** the day it is there */ today: string; /** the last day there is anything for, when that isn't today */ upTo?: string; sky: (date: string) => Sky | undefined; code: (date: string) => "sun" | "cloudy" | "rain" | "none"; special: (date: string) => string | undefined };

const bell = (r: () => number) => { let s = 0; for (let i = 0; i < 6; i++) s += r(); return (s - 3) / .7071; };
/** A coast with dry summers and a few wet weeks: warm enough to sit outside most days. Every day's the same whenever it is asked. */
export function skyOf(date: string): Sky { const t = stamp(date), y = Math.sin((t % 365.25 - 105) / 365.25 * 2 * Math.PI), r = dice(t * 7919 + 13), week = dice(Math.floor(t / 5) * 104729 + 7)(), wet = week < .30 - y * .2 && r() < .62; return { hi: Math.round((21 + y * 6 + (week - .5) * 7 + bell(r) * 1.6 - (wet ? 4 : 0)) * 10) / 10, rain: wet ? Math.round((2 + r() * 16) * 10) / 10 : 0 }; }

/** The whole chain as it stands on a day. `back`: how many days of it. */
export function chain(trade: Trade, today: string, name = "", o: { back?: number; only?: string[] } = {}): Chain {
  const wares = WARES[trade], special = specialIn("us"), back = o.back ?? 430, size = SIZE[trade], big: Record<string, number> = { "The day before Thanksgiving": .55, Thanksgiving: -.45, "Christmas Eve": .6, "Christmas Day": -.9, "New Year's Eve": .32, "New Year's Day": -.18, "Mother's Day": .42, "Easter Sunday": .2, "Valentine's Day": .18, "Independence Day": -.12, "Super Bowl Sunday": .22, "Father's Day": .2, Halloween: .08, "Memorial Day": .1, "Labor Day": .1, "Martin Luther King Jr. Day": .08, "Presidents' Day": .08, "Black Friday": .12 };
  const shops = SPOTS.filter(s => !o.only || o.only.includes(s[0])).map(([id, en, zh, k], si): Shop => {
    const usual = Math.round(size * k / 10) * 10, r = dice(seedOf(trade + id)), days: Shop["days"] = []; let drift = 0; const like = wares.map(() => 1 + (r() - .5) * .3);
    for (let i = back; i >= 0; i--) {
      const date = plus(today, -i), s = skyOf(date), d = weekday(date), sp = special(date), eve = special(plus(date, 1)), y = Math.sin((stamp(date) % 365.25 - 300) / 365.25 * 2 * Math.PI), season = id === "campus" ? (/-(06|07|08)-/.test(date) || date.slice(5) > "12-17" || date.slice(5) < "01-12" ? -.34 : .05) : id === "harbor" ? -.14 * y : .05 * y; drift = drift * .97 + bell(r) * .008;
      const wd = id === "campus" ? [1.08, 1.12, 1.12, 1.1, 1, .8, .74][d] : id === "airport" ? [1.06, .96, .97, 1.04, 1.1, .9, 1.02][d] : WEEK[trade][d], rain = id === "mall" ? .05 : id === "airport" ? 0 : -.11, hot = trade === "tea" ? .16 : -.05;
      const l = Math.log(usual * wd) + season + drift + (sp ? (big[sp] ?? .05) * (id === "airport" ? .3 : 1) : eve && (big[eve] ?? 0) > .25 ? .1 : 0) + (s.rain ? rain * Math.min(1, s.rain / 4) + (s.rain > 9 ? rain * .6 : 0) : 0) + hot * Math.max(0, s.hi - 26) / 6 + .1 * (back - i) / back + bell(r) * (.032 + 1 / Math.sqrt(usual)); if (sp === "Christmas Day") continue;
      const n = Math.round(Math.exp(l)), top = TOP[trade].map((v, h) => v * (id === "airport" ? (h < 9 ? 1.5 : .9) : id === "campus" ? (h > 13 && h < 18 ? 1.25 : .94) : 1) * (1 + bell(r) * .05)), t = top.reduce((a, b) => a + b, 0), people = top.map(v => Math.round(v / t * n)); while (people.length < 24) people.push(0);
      const items: Record<string, number> = {}, hours: Record<string, number[]> = {}; wares.forEach((x, j) => { const q = n * x.each * like[j] * (1 + x.warm * (s.hi - 21) / 20 + (s.rain ? -x.warm * .2 : 0)) * (1 + bell(r) * .045); items[x.id] = Math.max(0, Math.round(q)); if (i < 92 && x.shelf) hours[x.id] = people.map(p => Math.max(0, Math.round(p / Math.max(1, n) * q))); }); days.push({ date, n: people.reduce((a, b) => a + b, 0), people, items, hours });
    }
    const truth = TRUE[id], marks: Mark[] = MEASURES.map((m, j) => ({ store: id, measure: m.id, value: truth[j] * (1 + bell(r) * .015), days: 42 })), hands: Hand[] = Array.from({ length: 6 }, (_, i) => { const who = CREW[si * 6 + i], skill = () => 1 + bell(r) * .1, lead = i === 0 ? .78 : i === 1 ? .86 : 1.04; return { id: `${id}-${i}`, name: who, store: id, at: { counter: { value: Math.round(58 * lead * skill() * truth[0] / 4.1), times: 40 + Math.floor(r() * 300) }, box: { value: Math.round(41 * (i === 1 ? .76 : 1.02) * skill() * (2 - truth[3]) ** 3), times: 30 + Math.floor(r() * 280) }, oven: { value: Math.round((i === 2 ? .99 : .93) * (1 - truth[1] * .4) * 1000) / 1000, times: 20 + Math.floor(r() * 120) } } }; });
    return { id, name: B(en, zh), usual, days, hands, marks };
  });
  return { sample: true, trade, wares, stations: STATIONS[trade], shops, today, sky: skyOf, special, code: d => { const s = skyOf(d); return s.rain ? "rain" : dice(stamp(d) * 31)() < .3 ? "cloudy" : "sun"; }, look: { name, wall: { bakery: "#F5A3B7", tea: "#9AD6BB", noodles: "#F6C445" }[trade], mix: mixOf(wares, shops[0]?.days.slice(-28) ?? []) } };
}
/** How much of a stretch of days each thing was: by what it brought in, so that one cake counts for more than one roll. */
export function mixOf(wares: Ware[], days: Sold[]): Look["mix"] { const by = wares.map(x => ({ id: x.id, c: x.c, share: days.reduce((s, d) => s + (d.items[x.id] ?? 0), 0) * Math.sqrt(x.price) })), all = by.reduce((s, x) => s + x.share, 0) || 1; return by.map(x => ({ ...x, share: x.share / all })); }
export const daysOf = (s: Shop): Day[] => s.days.map(d => ({ date: d.date, n: d.n }));
