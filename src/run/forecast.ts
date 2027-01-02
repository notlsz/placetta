/* How many people will walk in, and why. Everything here is worked out on the store's own days: no model of anybody else's
   store, nothing sent anywhere, the same answer on a phone and on the server. Pure (scripts/run-test.ts).

   What it is: a weighted regression on the logarithm of each day's guests. A day is its weekday, the time of year, where the
   month is, the weather, and whether it is a day people do something else on; each of those has a size, and a size that the
   store's history can't show is pulled back to nothing (`hold`), so a store with three weeks of days gets a weekday forecast
   and one with two years gets its seasons, last year's same week among them. Recent days count for more, and what the last
   days were off by is carried into tomorrow. It is fitted again from scratch every day, in a few milliseconds: that is what
   "better every day" means here, and `score` says by how much, on days it hadn't seen.

   What it says: a number, the range four days in five land in (measured on its own past misses, never assumed), and the
   reasons with their sizes, which multiply up to the number.

   Tried on two real bakeries' public figures, 2026-12-31 (docs/RUN.md has the numbers and how to run them again). */

/** One day of one store. A day it was closed is left out or marked: it teaches nothing about a day it is open. */
export type Day = { date: string; n: number; closed?: boolean };
export type Sky = { /** the day's high, in Celsius */ hi: number; /** rain and snow, in millimeters */ rain: number };
/** What is known of a day before it comes: its weather, and its name when it has one ("Mother's Day"). `event` is the owner's own. */
export type World = { sky?: (date: string) => Sky | undefined; special?: (date: string) => string | undefined; event?: (date: string) => string | undefined };
export type Why = "weekday" | "season" | "level" | "rain" | "hot" | "cold" | "special" | "eve" | "after" | "payday" | "event";
/** `by` is a share: .22 is a fifth more people than without it. */
export type Reason = { why: Why; by: number; name?: string };
export type Guess = { date: string; n: number; low: number; high: number; /** what this weekday brings on average */ usual: number; reasons: Reason[] };

const DAY = 86_400_000;
export const stamp = (d: string) => Math.round(Date.parse(d + "T00:00:00Z") / DAY);
export const plus = (d: string, k: number) => new Date((stamp(d) + k) * DAY).toISOString().slice(0, 10);
/** 0 is Monday. */
export const weekday = (d: string) => (stamp(d) + 3) % 7;
const yearPart = (d: string) => { const y = +d.slice(0, 4); return (stamp(d) - stamp(`${y}-01-01`)) / (y % 4 ? 365 : 366); };

/* ------------------------------------------------------------------ one day as numbers */

const WAVES = 4;                              // how finely the year is followed: 4 is about six weeks
type Feature = { why: Why; hold: number };    // hold: how hard it is pulled to nothing
const BASE: Feature[] = [
  ...Array.from({ length: 7 }, (): Feature => ({ why: "weekday", hold: .6 })),
  ...Array.from({ length: WAVES * 2 }, (_, i): Feature => ({ why: "season", hold: 2 + i * 1.5 })),
  { why: "level", hold: 6 },                  // the slow climb or fall across the whole history
  { why: "rain", hold: 1.5 }, { why: "rain", hold: 3 }, { why: "hot", hold: 2 }, { why: "cold", hold: 2 },
  { why: "payday", hold: 4 }, { why: "payday", hold: 4 },
  { why: "special", hold: 1 }, { why: "eve", hold: 1.5 }, { why: "after", hold: 1.5 }, { why: "event", hold: .5 },
  { why: "season", hold: 2 },                 // what last year's same week was, against the weeks around it
];
const AT = { season: 7, level: 7 + WAVES * 2, rain: 8 + WAVES * 2, hot: 10 + WAVES * 2, cold: 11 + WAVES * 2, pay: 12 + WAVES * 2, special: 14 + WAVES * 2, eve: 15 + WAVES * 2, after: 16 + WAVES * 2, event: 17 + WAVES * 2, lastYear: 18 + WAVES * 2 };

/** The names of days that came round often enough, or mattered enough, to have a size of their own. */
const namesOf = (days: Day[], w: World) => [...new Set(days.map(d => w.special?.(d.date)).filter((x): x is string => !!x))].slice(0, 40);

type Past = Map<string, number>;
/** Last year's same week against the two months around it: a school holiday, a festival, a slow February, without its name. */
function lastYear(past: Past, date: string): number {
  const mean = (r: number) => { let s = 0, n = 0; for (let k = -r; k <= r; k++) { const v = past.get(plus(date, k - 364)); if (v !== undefined) { s += v; n++; } } return n > r ? s / n : null; }, a = mean(3), b = mean(24); return a === null || b === null ? 0 : Math.max(-.5, Math.min(.5, a - b));
}
function row(date: string, w: World, names: string[], first: number, span: number, years: number, past: Past): Float64Array {
  const x = new Float64Array(BASE.length + names.length), y = yearPart(date) * 2 * Math.PI; x[weekday(date)] = 1;
  // a store that hasn't seen a year can't know its seasons: they come in as the history does
  const seen = Math.min(1, Math.max(0, (years - .35) / .5)); for (let k = 0; k < WAVES; k++) { x[AT.season + k * 2] = Math.sin(y * (k + 1)) * seen; x[AT.season + k * 2 + 1] = Math.cos(y * (k + 1)) * seen; }
  x[AT.level] = span ? (stamp(date) - first) / span - .5 : 0;
  const s = w.sky?.(date); if (s) { x[AT.rain] = Math.min(1, s.rain / 4); x[AT.rain + 1] = Math.min(2, Math.max(0, s.rain - 4) / 10); x[AT.hot] = Math.max(0, Math.min(18, s.hi - 24)) / 10; x[AT.cold] = Math.max(0, Math.min(25, 8 - s.hi)) / 10; }
  const d = +date.slice(8, 10); x[AT.pay] = d <= 4 ? 1 : 0; x[AT.pay + 1] = d >= 15 && d <= 17 ? 1 : 0;
  const name = w.special?.(date); if (name) { x[AT.special] = 1; const i = names.indexOf(name); if (i >= 0) x[BASE.length + i] = 1; } else { if (w.special?.(plus(date, 1))) x[AT.eve] = 1; if (w.special?.(plus(date, -1))) x[AT.after] = 1; }
  if (w.event?.(date)) x[AT.event] = 1; if (years > .9) x[AT.lastYear] = lastYear(past, date); return x;
}

/** The sizes that fit best, by Cholesky: the penalties keep it solvable however short the history is. */
function solve(X: Float64Array[], y: number[], wt: number[], hold: number[]): Float64Array {
  const p = hold.length, A = Array.from({ length: p }, (_, i) => { const r = new Float64Array(p); r[i] = hold[i]; return r; }), b = new Float64Array(p);
  X.forEach((x, i) => { const w = wt[i]; if (!w) return; for (let a = 0; a < p; a++) { const v = x[a] * w; if (!v) continue; b[a] += v * y[i]; const Aa = A[a]; for (let c = 0; c <= a; c++) Aa[c] += v * x[c]; } });
  for (let i = 0; i < p; i++) for (let j = 0; j <= i; j++) { let s = A[i][j]; for (let k = 0; k < j; k++) s -= A[i][k] * A[j][k]; A[i][j] = i === j ? Math.sqrt(Math.max(s, 1e-9)) : s / A[j][j]; }
  const z = new Float64Array(p), out = new Float64Array(p); for (let i = 0; i < p; i++) { let s = b[i]; for (let k = 0; k < i; k++) s -= A[i][k] * z[k]; z[i] = s / A[i][i]; } for (let i = p - 1; i >= 0; i--) { let s = z[i]; for (let k = i + 1; k < p; k++) s -= A[k][i] * out[k]; out[i] = s / A[i][i]; } return out;
}
const dot = (a: Float64Array, b: Float64Array) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };

/* ------------------------------------------------------------------ the store */

export type Model = { beta: Float64Array; names: string[]; mean: number; first: number; span: number; years: number; past: Past; /** what the last days were off by */ drift: number; /** how far below and above the truth has landed, in logarithms */ band: [number, number]; seen: number };
/** Three years are enough to know a store by; older days only make a phone slow. */
const open = (days: Day[]) => days.filter(d => !d.closed && d.n > 0).sort((a, b) => a.date.localeCompare(b.date)).slice(-1100);

type Fit = Omit<Model, "band">;
function fit(days: Day[], w: World): Fit {
  const last = stamp(days[days.length - 1].date), first = stamp(days[0].date), span = Math.max(1, last - first), years = span / 365.25, names = namesOf(days, w), y0 = days.map(d => Math.log(d.n)), past: Past = new Map(days.map((d, i) => [d.date, y0[i]])), mean = y0.reduce((a, b) => a + b, 0) / y0.length;
  // while a store is young, everything but its weekday has to prove itself harder
  const young = 1 + 100 / days.length, hold = [...BASE.map(f => f.hold * (f.why === "weekday" ? 1 : young)), ...names.map(() => .25)], X = days.map(d => row(d.date, w, names, first, span, years, past)), y = y0.map(v => v - mean), age = days.map(d => last - stamp(d.date));
  // last month counts more than last winter does, and last winter still says what winters are
  const near = age.map(a => .35 + .65 * .5 ** (a / 90)); let wt = near, beta = solve(X, y, wt, hold);
  // a day that had nothing to do with a normal one (a burst pipe, a film crew) is heard less
  for (let k = 0; k < 2; k++) { const off = X.map((x, i) => Math.abs(y[i] - dot(x, beta))), mid = off.slice().sort((a, b) => a - b)[Math.floor(off.length / 2)] || .05, cut = Math.max(.08, mid * 3); wt = near.map((v, i) => v * Math.min(1, cut / (off[i] || 1e-9))); beta = solve(X, y, wt, hold); }
  // what it was off by lately, in two speeds: the last month, then the last few days on top of that
  const off = X.map((x, i) => Math.max(-.4, Math.min(.4, y[i] - dot(x, beta)))), lately = (half: number, k: number, less: number) => { let a = 0, b = k; for (let i = off.length - 1; i >= 0; i--) { const v = .5 ** (age[i] / half); if (v < .01) break; a += v * (off[i] - less); b += v; } return a / b; }, slow = lately(21, 4, 0);
  return { beta, names, mean, first, span, years, past, drift: slow + lately(2, 1, slow), seen: days.length };
}
/** What is left of the last days' miss this far ahead. */
const carried = (m: Fit, ahead: number) => m.drift * .5 ** (Math.max(0, ahead - 1) / 10);
/** A store in its first months leans on last week's same day too: a third of the way at first, not at all after 300 days. */
function sayLog(m: Fit, date: string, w: World, ahead: number): number { const l = m.mean + dot(row(date, w, m.names, m.first, m.span, m.years, m.past), m.beta) + carried(m, ahead), lw = m.past.get(plus(date, -7)); return lw === undefined ? l : l + .35 * Math.max(0, 1 - m.seen / 300) * (lw - l); }

/** The range four days in five land in, from its own misses on days it hadn't seen. Few misses, a wider range. */
function bandOf(miss: number[]): [number, number] { const s = miss.slice().sort((a, b) => a - b), q = (p: number) => (s.length ? s[Math.min(s.length - 1, Math.max(0, Math.round(p * (s.length - 1))))] : 0), few = .25 * Math.max(0, 1 - miss.length / 30); return [Math.min(-.03, q(.08)) - few, Math.max(.03, q(.92)) + few]; }
/** Every day from `from` on, guessed from the days before it only, fitted again each week. */
function walk(days: Day[], w: World, from: number, see: (i: number, l: number) => void) { let m: Fit | null = null; for (let i = from; i < days.length; i++) { const k = (i - from) % 7; if (!m || !k) m = fit(days.slice(0, i), w); see(i, sayLog(m, days[i].date, w, 1 + k)); } }

/** Everything the store's days can teach. Needs eight of them; less than that it is null, and nobody is told a number. `back`:
 *  how many days its range is measured on. */
export function learn(all: Day[], w: World = {}, back = 60): Model | null {
  const days = open(all); if (days.length < 8) return null; const miss: number[] = []; walk(days, w, Math.max(8, days.length - back), (i, l) => miss.push(Math.log(days[i].n) - l)); return { ...fit(days, w), band: bandOf(miss) };
}

/** One day ahead, or ten: how many, between what and what, and why. `from` is the last day it knows. */
export function guess(m: Model, date: string, w: World = {}, from?: string): Guess {
  const ahead = from ? Math.max(1, stamp(date) - stamp(from)) : 1, l = sayLog(m, date, w, ahead), n = Math.exp(l), x = row(date, w, m.names, m.first, m.span, m.years, m.past), wide = Math.min(1.8, 1 + (ahead - 1) * .05);
  const part = (i: number, j = i + 1) => { let s = 0; for (let k = i; k < j; k++) s += x[k] * m.beta[k]; return s; }, name = w.special?.(date), i = name ? m.names.indexOf(name) : -1, out: Reason[] = [], add = (why: Why, v: number, label?: string) => { const by = Math.exp(v) - 1; if (Math.abs(by) >= .005) out.push({ why, by, ...(label ? { name: label } : {}) }); };
  const plain = m.mean + dot(x, m.beta) + carried(m, ahead), week = Array.from({ length: 7 }, (_, k) => m.beta[k]), avg = Math.log(week.reduce((s, v) => s + Math.exp(v), 0) / 7), usual = Math.exp(m.mean + m.beta[weekday(date)]);
  add("weekday", m.beta[weekday(date)] - avg); add("season", part(AT.season, AT.level) + part(AT.lastYear)); add("level", part(AT.level) + carried(m, ahead) + l - plain); add("rain", part(AT.rain, AT.rain + 2)); add("hot", part(AT.hot)); add("cold", part(AT.cold)); add("payday", part(AT.pay, AT.pay + 2));
  add("special", part(AT.special) + (i >= 0 ? m.beta[BASE.length + i] : 0), name); add("eve", part(AT.eve), w.special?.(plus(date, 1))); add("after", part(AT.after), w.special?.(plus(date, -1))); add("event", part(AT.event), w.event?.(date));
  return { date, n: Math.round(n), low: Math.round(Math.exp(l + m.band[0] * wide)), high: Math.round(Math.exp(l + m.band[1] * wide)), usual: Math.round(usual), reasons: out.sort((a, b) => Math.abs(b.by) - Math.abs(a.by)) };
}

/* ------------------------------------------------------------------ how good it is */

export type Score = { days: number; /** how far off, as a share of everybody who came */ off: number; /** the same for "what last week's same day did" */ lastWeek: number; /** and for the average of the last four of that weekday */ four: number; /** how often the truth was inside the range */ inside: number };
/** The last `back` days, each guessed from the days before it only, against the two ways people do it in their heads. */
export function score(all: Day[], w: World = {}, back = 60): Score | null {
  const days = open(all), by = new Map(days.map(d => [d.date, d.n])), from = Math.max(28, days.length - back); if (days.length - from < 7) return null; let a = 0, b = 0, c = 0, sum = 0, n = 0, hit = 0; const miss: number[] = [];
  // its range is judged the way it is given: from the misses before that day. The first few only start the list
  walk(days, w, Math.max(14, from - 40), (i, l) => {
    const d = days[i], off = Math.log(d.n) - l; if (i >= from) { const [lo, hi] = bandOf(miss.slice(-60)), same = [1, 2, 3, 4].map(k => by.get(plus(d.date, -7 * k))).filter((x): x is number => x !== undefined), four = same.length ? same.reduce((x, y) => x + y, 0) / same.length : Math.exp(l); a += Math.abs(Math.exp(l) - d.n); b += Math.abs((by.get(plus(d.date, -7)) ?? four) - d.n); c += Math.abs(four - d.n); sum += d.n; n++; if (off >= lo && off <= hi) hit++; } miss.push(off);
  }); return n ? { days: n, off: a / sum, lastWeek: b / sum, four: c / sum, inside: hit / n } : null;
}

/* ------------------------------------------------------------------ the hours */

/** How a day of this kind spreads over its hours, as shares that add to one: the last weeks of the same weekday, steadied by
 *  every other day when there are few of them. `hours` are each day's 24 counts. */
export function shape(days: { date: string; hours: number[] }[], date: string): number[] {
  const last = days.reduce((m, d) => Math.max(m, stamp(d.date)), 0), same = new Float64Array(24), any = new Float64Array(24); let w0 = 0, w1 = 0;
  for (const d of days) { const t = d.hours.reduce((a, b) => a + b, 0); if (!t) continue; const v = .5 ** ((last - stamp(d.date)) / 60), is = weekday(d.date) === weekday(date); for (let h = 0; h < 24; h++) { const s = (d.hours[h] ?? 0) / t; any[h] += s * v; if (is) same[h] += s * v; } w1 += v; if (is) w0 += v; }
  if (!w1) return []; const k = 1.5; return Array.from(any, (v, h) => (same[h] + k * (v / w1)) / (w0 + k));
}
/** The day's people spread over its hours, whole numbers that add up to the day. */
export function hoursOf(n: number, s: number[]): number[] {
  const t = s.reduce((a, b) => a + b, 0) || 1, raw = s.map(v => v / t * n), out = raw.map(Math.floor); let left = Math.round(n) - out.reduce((a, b) => a + b, 0);
  for (const i of raw.map((v, h) => [v - Math.floor(v), h] as const).sort((a, b) => b[0] - a[0]).map(x => x[1])) { if (left <= 0) break; out[i]++; left--; } return out;
}
