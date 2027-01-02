/* One store, one day, all of it: how many walk in and when, what each hour needs at every place in the shop, and what comes out
   of the oven. Everything a screen shows about a day is taken from here, so a phone in the kitchen and the one in the owner's
   pocket can't disagree. Pure (scripts/run-test.ts). */
import { type Plan, plan, when } from "./bake";
import { guess, type Guess, hoursOf, learn, type Model, type Score, score, shape } from "./forecast";
import { crewOf, needed, type Station, waitOf } from "./people";
import { around, type Chain, daysOf, type Shop } from "./sample";

export type OneDay = { date: string; guess: Guess; /** people by the hour, 24 of them */ hours: number[]; /** the first hour anybody comes, and the hour nobody does any more */ open: number; close: number; peak: number; plans: Plan[]; /** when in the day each thing sells */ sells: Record<string, number[]>; crew: Record<string, number>[]; /** whether its days ever said what hour it was; when they didn't, a steady day is taken, and whoever shows it says so */ timed: boolean };
const STEADY = Array.from({ length: 24 }, (_, h) => (h >= 8 && h < 19 ? 1 : 0));
const world = (c: Chain, s: Shop) => { const a = around(c, s); return { sky: a.sky, special: a.special }; };
const kept = new WeakMap<Shop, Model | null>();
export const modelOf = (c: Chain, s: Shop): Model | null => { if (!kept.has(s)) kept.set(s, learn(daysOf(s), world(c, s), 40)); return kept.get(s)!; };
const graded = new WeakMap<Shop, Score | null>();
export const scoreOf = (c: Chain, s: Shop, back = 60): Score | null => { if (!graded.has(s)) graded.set(s, score(daysOf(s), world(c, s), back)); return graded.get(s)!; };
const seen = new WeakMap<Shop, Map<string, OneDay>>();
/** A day that hasn't been yet. Null while the store is too young to say anything about. */
export function dayAt(c: Chain, s: Shop, date: string): OneDay | null {
  const had = seen.get(s)?.get(date); if (had) return had; const m = modelOf(c, s); if (!m) return null; const g = guess(m, date, world(c, s), around(c, s).upTo ?? c.today), own = shape(s.days.slice(-120).map(d => ({ date: d.date, hours: d.people })), date), timed = own.length > 0, hours = hoursOf(g.n, timed ? own : STEADY), open = Math.max(0, hours.findIndex(v => v > 0)), close = 24 - [...hours].reverse().findIndex(v => v > 0), shelf = c.wares.filter(w => w.shelf), out: OneDay = { date, guess: g, hours, open, close, peak: Math.max(1, ...hours), plans: plan(shelf, g, s.days, hours), sells: Object.fromEntries(shelf.map(w => [w.id, when(s.days, w.id, date, hours)])), crew: timed && s.unit !== "sales" ? crewOf(hours, c.stations) : [], timed };
  if (!seen.has(s)) seen.set(s, new Map()); seen.get(s)!.set(date, out); return out;
}
/** What kind of day it is, for what to practice before it (school.ts). */
export const kindOf = (c: Chain, s: Shop, d: OneDay) => { const a = around(c, s), k = a.sky(d.date); return { busy: d.guess.n > d.guess.usual * .98, rain: !!k && k.rain > 0, hot: !!k && k.hi > 27, holiday: !!a.special(d.date), late: false }; };
export const atWork = (crew: Record<string, number> | undefined) => Object.values(crew ?? {}).reduce((a, b) => a + b, 0);

export type Line = { /** hands at the counter */ have: number; need: number; /** how long the next one waits, in seconds */ wait: number; /** how many stand there after half an hour */ line: number; /** how many of everybody who comes it gets through, 1 is all */ through: number };
/** What the line looks like with this many fewer (or more) at the counter than the plan says. */
export function lineWith(guests: number, st: Station, more: number): Line {
  const need = guests ? needed(guests, st) : 0, have = Math.max(guests ? 1 : 0, need + more), g = guests * st.share, can = have * 3600 / st.secs; if (!g) return { have, need, wait: 0, line: 0, through: 1 }; if (g < can * .995) { const w = waitOf(g, st.secs, have); return { have, need, wait: w, line: Math.round(g / 3600 * w), through: 1 }; } const line = Math.max(1, Math.round((g - can) / 2 + have)); return { have, need, wait: line / can * 3600, line, through: can / g };
}
/** The next thing out of the oven after an hour: what, when, how many trays and up to how many on the shelf. */
export function nextBake(d: OneDay, hour: number): { plan: Plan; at: number; trays: number; upTo: number } | null { const all = d.plans.flatMap(p => p.bakes.filter(b => b.trays > 0).map(b => ({ plan: p, at: b.at, trays: b.trays, upTo: b.upTo }))).filter(b => b.at > hour).sort((a, b) => a.at - b.at || b.plan.asked - a.plan.asked); return all[0] ?? null; }
