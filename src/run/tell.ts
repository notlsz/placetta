/* What a store's tomorrow is in words: the same day Run draws (day.ts), from the same days, so what Odelia says and what the screen
   shows can't disagree. Pure: no React, no network (scripts/run-test.ts; the tool is tomorrow_at_store, src/live.ts). */
import { B, type Bi } from "../bi";
import { dayName } from "./calendar";
import { dayAt, scoreOf } from "./day";
import { plus, type Reason } from "./forecast";
import { lineup } from "./lineup";
import { around, type Chain, chain, type Shop, type Trade } from "./sample";
import { amount, noun } from "./unit";

const WHY: Record<Reason["why"], Bi> = { weekday: B("", ""), season: B("This time of year", "这个季节"), level: B("How you've been growing", "最近的势头"), rain: B("Rain", "下雨"), hot: B("Hot", "炎热"), cold: B("Cold", "寒冷"), special: B("", ""), eve: B("The day before {}", "{}前一天"), after: B("The day after {}", "{}后一天"), payday: B("Payday", "发薪日"), event: B("{}", "{}") };
const weekday = (d: string, lang: "en" | "zh") => new Date(d + "T12:00:00").toLocaleDateString(lang === "zh" ? "zh-CN" : "en-US", { weekday: "long" });
/** A reason the number is what it is, in a word or two. */
export const label = (r: Reason, date: string, lang: "en" | "zh", iso = "us") => { const named = (d: string) => dayName(iso, d)?.[lang] ?? r.name ?? ""; return r.why === "weekday" ? weekday(date, lang) : r.why === "special" ? named(date) : WHY[r.why][lang].replace("{}", r.why === "eve" ? named(plus(date, 1)) : r.why === "after" ? named(plus(date, -1)) : r.name ?? ""); };

/** The sample's chain, its days made up, under the names of the stores in the sample account. */
export function madeUp(trade: Trade, stores: { name: Bi }[], today: string): Chain { const c = chain(trade, today); return { ...c, shops: c.shops.map((s, i) => (stores[i] ? { ...s, name: stores[i].name } : s)) }; }

const at = (h: number) => `${h % 12 || 12} ${h % 24 < 12 ? "AM" : "PM"}`, pc = (x: number) => `${x >= 0 ? "+" : "-"}${Math.round(Math.abs(x) * 100)}%`;
export type Told = { date: string; weekday: string; /** people who came in, orders, or money */ counted_in: string; number: string; low: string; high: string; because: string[]; busiest?: { from: string; number: string; hands?: Record<string, number> }; make?: { what: string; pieces: number; trays_at: string[] }[]; lately?: string; /** what the crew is told before the doors open, as the Run page has it to be read out (lineup.ts) */ line_up: string[]; days_kept: number };
/** A day ahead, said. Null while a store has too few days of its own. */
export function told(c: Chain, s: Shop, date: string): Told | null {
  const d = dayAt(c, s, date); if (!d) return null; const as = (n: number) => amount(n, s.unit, s.cur), g = d.guess, top = d.hours.indexOf(Math.max(...d.hours)), sc = scoreOf(c, s), hands = Object.fromEntries(Object.entries(d.crew[top] ?? {}).filter(([, v]) => v > 0)), make = d.plans.filter(p => p.make > 0).map(p => ({ what: c.wares.find(w => w.id === p.id)?.name.en ?? p.id, pieces: p.make, trays_at: p.bakes.filter(b => b.trays > 0).map(b => `${at(b.at)}: ${b.trays} tray${b.trays === 1 ? "" : "s"}`) }));
  return { date, weekday: weekday(date, "en"), counted_in: s.unit === "sales" ? "money in sales" : noun(s.unit).en, number: as(g.n), low: as(g.low), high: as(g.high), because: g.reasons.filter(r => Math.abs(r.by) >= .02).slice(0, 5).map(r => `${label(r, date, "en", around(c, s).iso)} ${pc(r.by)}`), ...(d.timed ? { busiest: { from: at(top), number: as(d.hours[top]), ...(d.crew.length ? { hands } : {}) } } : {}), ...(make.length ? { make } : {}), ...(sc ? { lately: `Tried on its own last ${sc.days} days, each guessed from the days before it: off by ${Math.round(sc.off * 100)}% a day; last week's same day would have been off by ${Math.round(sc.lastWeek * 100)}%.` } : {}), line_up: lineup(c, s, d).map(x => x.say[0].replaceAll("\u00a0", " ")), days_kept: s.days.length };
}
