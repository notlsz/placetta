/* /franchise: a brand's signed stores on the country at night, and the calendar that opens them (scripts/seo/rollout-page.mjs has its words, src/hq/rollout.ts
   its sums, askEarth.ts and askCity.ts its picture).

   One press plays the whole of it: their own pace first, then time runs back to today, and it runs again with nothing waiting. The calendar under the map is
   theirs to drag after that, either way, and the lights follow it. A press on a store goes down to its city, where every permission is a part of the
   skyline that comes on the day it's in hand. Their own list is read as they type (ask-engine.ts, in its own thread), and every store drops onto the map.
   What's typed stays on the page: it can be copied as a link that holds it all, taken away as a file, or sent, when somebody presses Send.

   Without 3D, or with less motion asked for, the numbers, the calendar, the list and the file are all still here. */
import { Earth, onEarth, type Beam } from "./askEarth";
import { Show } from "./askShow";
import { kindOf, pictureOf } from "./askPlaces";
import { Steady } from "./steady";
import { spell as lettered } from "./dots";
import { csv, lanes, MOST, openBy, readList, rolled, timed, type Lane, type Rolled, type Step } from "../hq/rollout";
import type { Rolling, Spot, Town } from "./ask-engine";

type Bi = { en: string; zh: string };
type Words = Record<"lead" | "one" | "of" | "missed" | "now" | "none" | "sooner" | "sooner1" | "gain" | "gain1" | "even" | "evenp" | "last" | "lastwhy" | "lastbuild" | "buy" | "buyq" | "buyt" | "buyqt" | "bought" | "copied" | "link" | "store" | "start" | "hand" | "build" | "buildp" | "own" | "thirty" | "read" | "see" | "fast" | "stand" | "lane" | "lanen" | "fee" | "add" | "drop" | "found" | "found1" | "lost" | "reading" | "most" | "none_" | "send" | "sending" | "sent" | "sentp" | "bad" | "err" | "ask" | "askp" | "begin" | "mine" | "its" | "ask_what" | "own_n" | "est" | "files" | "files1" | "days" | "more" | "csvown" | "csvnone" | "file" | "value" | "back" | "undo", string> & { csv: string[] };
type Shop = Spot & { from: number; on?: number };
type Mode = "start" | "run" | "end" | "mail" | "store";
type V3 = [number, number, number]; type V2 = [number, number];
const R0 = document.querySelector<HTMLElement>("[data-ro]")!, $ = <T extends HTMLElement = HTMLElement>(q: string) => R0.querySelector<T>(`[data-${q}]`)!, all = <T extends HTMLElement = HTMLElement>(q: string) => [...R0.querySelectorAll<T>(`[data-${q}]`)];
const w = JSON.parse(R0.dataset.w!) as Words, LEADS = JSON.parse(R0.dataset.leads!) as { url: string; key: string; table: string }, LANG = document.documentElement.lang, ZH = LANG.startsWith("zh"), HANT = LANG === "zh-Hant", calm = matchMedia("(prefers-reduced-motion: reduce)").matches, FILMED = !!(window as unknown as { __film?: boolean }).__film;
const C = (window as unknown as { __clock?: { now(): number; next(f: () => void): void } }).__clock ?? { now: () => performance.now(), next: (f: () => void) => { requestAnimationFrame(f); } };
const put = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in o ? String(o[k]) : m)), el = (tag: string, cls = "", text = "") => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
type Dict = { load?(): Promise<unknown>; to?(s: string): string }; const dict = () => (window as unknown as { PlacettaHant?: Dict }).PlacettaHant;
const hant = (s: string) => { const d = dict(); return HANT && d?.to ? d.to(s) : s; }, bi = (b: Bi) => (ZH ? hant(b.zh || b.en) : b.en);
/** Between two sentences: nothing, after a Chinese full stop. */
const GAP = ZH ? "" : " ";
const track = (event: string, more: object = {}) => { try { ((window as unknown as { dataLayer?: object[] }).dataLayer ??= []).push({ event, lang: LANG, ts: Date.now(), ...more }); } catch { /* counting never stops the page */ } };
const stage = $("stage"), canvas0 = $<HTMLCanvasElement>("sky"), tagsIn = $("tags"), panel = $("panel"), form = $<HTMLFormElement>("set"), scrub = $<HTMLInputElement>("scrub"), svg = R0.querySelector<SVGSVGElement>("[data-curve]")!, told = $("told");

/* ---------------------------------------------------------------- their numbers */
const MONTH = 30.42, TODAY = new Date(), ZERO = Date.UTC(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate());
const dateOf = (d: number) => new Date(ZERO + Math.round(d) * 864e5), local = HANT ? "zh-TW" : ZH ? "zh-CN" : "en-US", year = TODAY.getFullYear();
const long = (d: number) => dateOf(d).toLocaleDateString(local, { timeZone: "UTC", year: "numeric", month: ZH ? "long" : "short", day: "numeric" }), short = (d: number) => dateOf(d).toLocaleDateString(local, { timeZone: "UTC", month: "short", day: "numeric", ...(dateOf(d).getUTCFullYear() === year ? {} : { year: "numeric" }) });
/** Money as it's said aloud: to the dollar when it's small, and to three figures when it isn't. */
const money = (n: number): string => { const r = (x: number, k: number) => { const p = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, x))) - k + 1); return Math.round(x / p) * p; }; if (ZH) { const v = r(n, 3); return v >= 1e4 ? hant(`${(v / 1e4).toLocaleString("en-US", { maximumFractionDigits: 2 })} 万美元`) : hant(`${v.toLocaleString("en-US")} 美元`); } return n >= 999500 ? `$${(r(n, 3) / 1e6).toLocaleString("en-US", { maximumFractionDigits: 2 })} million` : `$${r(n, 3).toLocaleString("en-US")}`; };
const EG = { brand: "Moonleaf", over: 6, open: 10, fit: 3, sales: 1.5e6, royalty: .06 };
let brand = EG.brand, what = "", mine = false, shops: Shop[] = [], plans = new Map<string, Step[]>(), set = { ...EG }, rush = new Set<string>(), R: Rolled = rolled([], plans, { open: 0, build: 0, sales: 0, royalty: 0, rush }), L: Lane[] = [], span = 400, example: { shops: Shop[]; plans: Map<string, Step[]> } | null = null;
const nameOf = (s: { en: string; zh: string }) => (ZH && s.zh ? hant(s.zh) : s.en.replace(/, [A-Z]{2}$/, "")), whole = (s: { en: string; zh: string }) => (ZH && s.zh ? hant(s.zh) : s.en);
/** The days each opens, at one pace or the other. */
const days = (p: 0 | 1): number[] => (p ? R.at.map((t) => t.open) : R.now);
function sum(): void {
  // a store whose line gives no date finds its space somewhere in those months: spread evenly over them, whatever order they're written in
  const k = shops.map((_, i) => (i * .6180339887) % 1), top = Math.max(...k, 1e-9); shops.forEach((s, i) => { s.from = s.on ?? Math.round((set.over * MONTH * k[i]) / top); });
  const rules = { open: Math.round(set.open * MONTH), build: Math.round(Math.min(set.fit, set.open) * MONTH), sales: set.sales, royalty: set.royalty, rush }; R = rolled(shops, plans, rules); L = lanes(shops, plans, rules); span = Math.max(60, ...R.now, ...R.at.map((t) => t.open)) * 1.04; scrub.max = String(Math.ceil(span)); stand(); curve(); say();
}

/* ---------------------------------------------------------------- the clock: everything that moves is a piece here */
type Move = { t0: number; ms: number; f: (k: number) => void; end?: () => void; run?: true };
let moves: Move[] = [], running = false, last = 0, stirred = 0, seen = true; const steady = new Steady(), REST = 45000;
function move(ms: number, f: (k: number) => void, delay = 0, end?: () => void, run?: true): Move { const m: Move = { t0: C.now() + delay, ms: Math.max(1, ms), f, end, run }; moves.push(m); wake(); return m; }
const later = (ms: number, f: () => void, run?: true) => move(1, () => undefined, ms, f, run), stop = (m?: Move) => { if (m) moves = moves.filter((x) => x !== m); }, halt = () => { moves = moves.filter((m) => !m.run); };
function wake(): void { if (running) return; running = true; last = C.now(); C.next(tick); }
const safely = (f: () => void) => { try { f(); } catch (e) { queueMicrotask(() => { throw e; }); } };
function tick(): void {
  const t = C.now(), raw = (t - last) / 1000, dt = Math.min(.1, raw); last = t; const was = moves; moves = []; const done: Move[] = [];
  for (const m of was) { const k = (t - m.t0) / m.ms; if (k < 0) { moves.push(m); continue; } safely(() => m.f(Math.min(1, k))); if (k < 1) moves.push(m); else done.push(m); } for (const m of done) if (m.end) safely(m.end);
  safely(() => lights(dt)); if (earth && seen && lively()) { safely(() => glide(dt)); let d = dt; while (d > 0) { earth.step(Math.min(d, 1 / 60)); d -= 1 / 60; } if (!FILMED) { steady.tick(raw); earth.k = steady.k; } earth.draw(calm ? 0 : t % 997); safely(tags); }
  if (moves.length || changing || lively() && seen) C.next(tick); else running = false;
}
const lively = () => !!earth && !earth.dead && (earth.busy || FILMED || changing || moves.length > 0 || !calm && C.now() - stirred < REST), stir = () => { stirred = C.now(); earth?.wake(); wake(); };
for (const e of ["pointermove", "pointerdown", "keydown", "scroll", "touchstart"]) addEventListener(e, stir, { passive: true });

/* ---------------------------------------------------------------- the map */
let earth: Earth | null = null, show: Show | null = null, mode: Mode = "start", pace: 0 | 1 = 1, day = 0, was: boolean[] = [], changing = false, looking = -1, at = -1, quiet = true;
type Cam = { la: number; lo: number; dist: number; pitch: number; yaw: number; ox: number; oy: number }; let cam: Cam = { la: 34, lo: -98, dist: 1.5, pitch: 40, yaw: 0, ox: 0, oy: .2 }, goal: Cam = { ...cam }, near_: Cam | null = null, quick = 1;
const tall = () => stage.clientWidth < 900;
/** Where each one stands: its own place, and a small step aside for every other one in the same town. */
function stand(): void {
  const met = new Map<string, number>(), posts = shops.map((s) => { const k = met.get(s.key) ?? 0; met.set(s.key, k + 1); const r = onEarth(s.at[0], s.at[1]); if (!k) return r; const a = k * 2.39996, d = .0115 * Math.sqrt(k), la = s.at[0] + (d * Math.cos(a) * 180) / Math.PI, lo = s.at[1] + (d * Math.sin(a) * 180) / Math.PI / Math.cos((s.at[0] * Math.PI) / 180); return onEarth(la, lo); });
  spots = posts; if (earth) { const old = earth.posts; earth.posts = posts.map((r, i) => ({ r, h: high(i), p: old[i]?.p ?? 0, open: old[i]?.open ?? 0, hit: old[i]?.hit ?? 0, hot: 0 })); aim(); } was = was.slice(0, shops.length); changing = true; stir();
}
let spots: V3[] = []; const high = (i: number) => Math.max(.026, Math.min(.082, .0044 * (plans.get(shops[i].key)?.length ?? 8))) * (tall() ? 1.5 : 1);
/** How far across the picture the headline runs: the map begins after it, whatever the screen and the language. */
const beside = (): number => { const h = stage.querySelector(".ro-at:not([hidden]) h2"); if (!h) return 0; const r = document.createRange(); r.selectNodeContents(h); return (r.getBoundingClientRect().right - stage.getBoundingClientRect().left) / Math.max(1, stage.clientWidth); };
/** The camera goes where all of them fit beside the words. */
function aim(now = false): void {
  if (!earth || !spots.length) return; const t = tall(), W = stage.clientWidth, H = stage.clientHeight, open = !panel.hidden, p = panel.getBoundingClientRect(), box: [number, number, number, number] = t ? [.07, .10, .93, open ? .32 : mode === "start" || mode === "run" ? .54 : .352] : open ? [.04, .12, Math.max(.4, (p.left - stage.getBoundingClientRect().left) / W - .03), .80] : mode === "end" || mode === "mail" ? [Math.min(.58, Math.max(.47, beside() + .05)), .22, .975, .76] : [.05, .11, .95, mode === "start" ? .64 : H > 860 ? .70 : .66];
  const flat = t && (open || mode === "end" || mode === "mail"), o = flat ? { pitch: 40, yaw: 0, up: .05 } : t ? { pitch: 46, yaw: -1.02, up: .05 } : { pitch: 47, yaw: 0, up: .05 }; if (flat && !open) { box[0] = .05; box[1] = .20; box[2] = .95; if (H < 720) { box[1] = .165; box[3] = .315; } } const f = earth.fit(spots.length > 1 ? spots : [spots[0], ...[.03, -.03].map((d) => onEarth(shops[0].at[0] + d * 57, shops[0].at[1] + d * 57))], box, { ...o, near: .30 }); goal = { la: f.p[0], lo: f.p[1], dist: f.dist, pitch: f.pitch, yaw: o.yaw, ox: f.ox, oy: f.oy }; if (now || calm) cam = { ...goal }; stir();
}
function glide(dt: number): void {
  if (!earth || show?.inCity || !railed) return; if (twinkle && earth.sky) twinkle(1); const g = near_ ?? goal, k = 1 - Math.exp(-dt * 2.5 * quick), turn = (a: number, b: number) => a + (((b - a + 540) % 360) - 180) * k; cam = { la: cam.la + (g.la - cam.la) * k, lo: turn(cam.lo, g.lo), dist: cam.dist * Math.pow(g.dist / cam.dist, k), pitch: cam.pitch + (g.pitch - cam.pitch) * k, yaw: cam.yaw + (g.yaw - cam.yaw) * k, ox: cam.ox + (g.ox - cam.ox) * k, oy: cam.oy + (g.oy - cam.oy) * k };
  const a = C.now() / 1000, sway = calm ? 0 : 1; earth.yaw = cam.yaw + sway * .035 * Math.sin(a * .19); earth.rail = { p: [cam.la + sway * .5 * Math.sin(a * .13), cam.lo], dist: cam.dist * (1 + sway * .012 * Math.sin(a * .23)), pitch: cam.pitch }; Object.assign(earth.frame, { ox: cam.ox, oy: cam.oy, close: 9, far: 9.1 }); earth.wake();
}
let railed = true;
/** What's lit on that day, and what just was. */
function lights(dt: number): void {
  const D = days(pace), n = shops.length; let any = false, lit = 0; if (mode === "store" && at >= 0) { city(); changing = false; return; }
  for (let i = 0; i < n; i++) {
    const open = day >= D[i], p = earth?.posts[i]; if (open) lit++; if (open !== !!was[i]) { was[i] = open; if (open && !quiet && !calm) opened(i); any = true; } if (!p) continue; const t = R.at[i], got = !pace || !t.end.length ? 0 : t.end.reduce((a, e) => a + (e <= day ? 1 : 0), 0) / t.end.length, k = calm ? 1 : Math.min(1, dt * 11), q = open && pace === 0 ? 1 : got;
    if (Math.abs(q - p.p) > .002 || Math.abs((open ? 1 : 0) - p.open) > .002 || p.hit > .002 || Math.abs((i === looking ? 1 : 0) - p.hot) > .004) any = true; p.p += (q - p.p) * k; p.open += ((open ? 1 : 0) - p.open) * k; p.hit = Math.max(0, p.hit - dt * 2.6); p.hot += ((i === looking ? 1 : 0) - p.hot) * Math.min(1, dt * 10);
  }
  if (earth) { const l = mode === "start" ? .34 : .34 + .66 * (n ? lit / n : 0), d = l - earth.lamp; if (Math.abs(d) > .002) { earth.lamp += d * (calm ? 1 : Math.min(1, dt * 3)); any = true; } if (any) earth.wake(); } changing = any;
}
let count = 0;
function opened(i: number): void {
  const p = earth?.posts[i]; if (p) p.hit = 1; const lastOne = was.filter(Boolean).length === shops.length, first = count++ === 0; if (earth && p) earth.burst(p.r, lastOne || first ? 1 : Math.max(.5, 1 - shops.length / 160), lastOne || first ? 1 : shops.length > 14 ? 12 : 5);
  tag(i, lastOne || first); try { if (tall() && count % 3 === 1) navigator.vibrate?.(8); } catch { /* a phone that won't */ }
}

/* ---- a name over a store as it opens, or as somebody looks at it */
type Tag = { i: number; e: HTMLElement; t: number; life: number }; let tagged: Tag[] = [];
function tag(i: number, big = false, hold = false): void {
  if (!earth || tagged.some((x) => x.i === i && x.life === Infinity)) return; if (!hold && !big && (tagged.length >= (tall() ? 3 : 6) || crowded(i))) return; const e = el("span", "ro-tag", nameOf(shops[i])); if (!hold) e.append(el("i", "", `+${money(R.perDay * MONTH)}`)); else e.append(el("i", "", put(w.store, { d: short(days(1)[i]) }))); tagsIn.append(e); tagged.push({ i, e, t: C.now(), life: hold ? Infinity : 1500 }); stir();
}
/** Where a store's name is drawn: over its lamp, and always on the picture. */
const over = (p: { r: V3; h: number }, k: number, up: number): V2 => { const W = stage.clientWidth, [X, Y] = earth!.seen(p.r, p.h * k); return [Math.max(46, Math.min(W - 46, X * W)), Math.max(tall() ? 104 : 118, Y * stage.clientHeight - up)]; };
/** Another name already stands where this one would. */
const crowded = (i: number): boolean => { const [x, y] = over(earth!.posts[i], 1.55, 0); return tagged.some((t) => { const p = earth!.posts[t.i]; if (!p) return false; const [a, b] = over(p, 1.55, 0); return Math.abs(a - x) < 108 && Math.abs(b - y) < 46; }); };
function tags(): void {
  const t = C.now(); tagged = tagged.filter((x) => { const p = earth?.posts[x.i], a = (t - x.t) / x.life; if (!p || a >= 1 || x.life === Infinity && looking !== x.i || show?.inCity) { x.e.remove(); return false; } const [X, Y] = over(p, 1.55 + .3 * a, x.life === Infinity ? 0 : 14 * a), o = x.life === Infinity ? 1 : Math.min(1, a * 9, (1 - a) * 3); x.e.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) translate(-50%,-100%)`; x.e.style.opacity = o.toFixed(2); return true; });
}

/* ---------------------------------------------------------------- the calendar under it */
const NS = "http://www.w3.org/2000/svg"; let head: SVGLineElement | null = null, grown = [0, 0], dot: HTMLElement | null = null;
const path = (D: number[], to: number): string => { const n = D.length || 1, l = [...D].sort((a, b) => a - b).filter((d) => d <= to); let p = "M0 72", y = 72; l.forEach((d, i) => { const x = (d / span) * 1000; p += `H${x.toFixed(2)}`; y = 72 - ((i + 1) / n) * 70; p += `V${y.toFixed(2)}`; }); return `${p}H${((Math.min(to, span) / span) * 1000).toFixed(2)}`; };
function curve(): void {
  if (mode === "store" && at >= 0) { bars(); hand(); return; }
  const N = days(0), F = days(1), a = path(N, grown[0]), b = path(F, grown[1]), base = `<line class="base" x1="0" x2="1000" y1="72" y2="72"/>`, both = Math.min(grown[0], grown[1]); let gap = ""; if (both > 0 && N.length) { const back = path(N, both).slice(5).match(/[HV][\d.]+/g) ?? [], pts: [number, number][] = [[0, 72]]; for (const s of back) { const [x, y] = pts[pts.length - 1], v = +s.slice(1); pts.push(s[0] === "H" ? [v, y] : [x, v]); } gap = `<path class="gap" d="${path(F, both)}${pts.reverse().map(([x, y]) => `L${x.toFixed(2)} ${y.toFixed(2)}`).join("")}Z"/>`; }
  svg.setAttribute("viewBox", "0 0 1000 72"); svg.innerHTML = `${base}${gap}<path class="was" d="${a}"/><path class="can" d="${b}"/>`; head = document.createElementNS(NS, "line"); head.setAttribute("class", "head"); head.setAttribute("y1", "-4"); head.setAttribute("y2", "72"); svg.append(head);
  const t = $("ticks"), M = Math.max(1, Math.ceil(span / MONTH / (tall() ? 4 : 9))), out: HTMLElement[] = [], d0 = new Date(ZERO); for (let m = M; m < 60; m += M) { const d = Date.UTC(d0.getUTCFullYear(), d0.getUTCMonth() + m, 1), x = (d - ZERO) / 864e5; if (x > span * (tall() ? .86 : .965)) break; const e = el("span", "", new Date(d).toLocaleDateString(local, { timeZone: "UTC", month: "short", ...(new Date(d).getUTCMonth() < M ? { year: "numeric" } : {}) })); e.style.left = `${((x / span) * 100).toFixed(2)}%`; out.push(e); } t.replaceChildren(...out); if (!dot) { dot = el("span", "ro-dot"); scrub.after(dot); } hand();
}
/** One store's: a bar for each permission, from the day it goes in to the day it's in hand, and the build-out between them. What the opening waits for is brighter. */
function bars(): void {
  const t = R.at[at], o = [...t.end.map((e, k) => ({ k, s: t.start[k], e })), { k: -1, s: t.build[0], e: t.build[1] }].filter((x) => x.e > x.s).sort((a, b) => a.s - b.s || a.e - b.e), h = 72 / Math.max(1, o.length), b = Math.min(6, h * .62); svg.setAttribute("viewBox", "0 0 1000 72");
  svg.innerHTML = `<line class="base" x1="0" x2="1000" y1="72" y2="72"/>${o.map((x, i) => `<rect class="bar${x.k < 0 ? " b" : ""}${t.path.includes(x.k) ? " key" : ""}" data-e="${x.e}" x="${((x.s / span) * 1000).toFixed(2)}" width="${Math.max(2, ((x.e - x.s) / span) * 1000 - 1.5).toFixed(2)}" y="${(i * h + (h - b) / 2).toFixed(2)}" height="${b.toFixed(2)}"/>`).join("")}`; head = document.createElementNS(NS, "line"); head.setAttribute("class", "head"); head.setAttribute("y1", "-4"); head.setAttribute("y2", "72"); svg.append(head);
}
function hand(): void { const x = Math.max(0, Math.min(1, day / span)), D = mode === "store" && at >= 0 ? [] : days(pace), y = D.length ? 72 - (openBy(D, day) / D.length) * 70 : 72; head?.setAttribute("x1", String(x * 1000)); head?.setAttribute("x2", String(x * 1000)); if (dot) { const b = svg.getBoundingClientRect(); dot.style.left = `${(x * 100).toFixed(3)}%`; dot.style.top = `${((y / 72) * b.height).toFixed(1)}px`; } if (document.activeElement !== scrub || Math.abs(+scrub.value - day) > 1) scrub.value = String(Math.round(day)); scrub.setAttribute("aria-valuetext", put(w.value, { d: long(day), k: openBy(days(pace), day), n: shops.length })); }
/** The day it is, everywhere on the page. */
function turn(d: number): void { day = Math.max(0, Math.min(span, d)); if (grown[pace] < day) { grown[pace] = day; curve(); } else hand(); const k = openBy(days(pace), day); $("date").textContent = long(day); $("count").textContent = put(w.of, { k, n: shops.length }); $("month").textContent = R.perDay > 0 ? put(w.missed, { m: money(days(pace).reduce((a, d) => a + Math.min(d, day), 0) * R.perDay) }) : ""; changing = true; wake(); }
function paced(p: 0 | 1): void { pace = p; $("pace").textContent = p ? w.none : w.now; stage.classList.toggle("warm", !!p); for (const b of all<HTMLButtonElement>("pace-of")) b.setAttribute("aria-pressed", String(+b.dataset.paceOf! === p)); }

/* ---------------------------------------------------------------- what the page says, state by state */
/** On a phone the city has the screen to itself, and the store's permissions are the page under it. */
function place(): void { const s = $("st-steps"), m = $("st-more"), t = tall(), to = t ? m : stage.querySelector<HTMLElement>('[data-at="store"]')!; if (s.parentElement !== to) to.append(s); m.hidden = !t || mode !== "store"; }
function go(m: Mode, focus = false): void { mode = m; stage.dataset.mode = m; place(); for (const x of all("at")) x.hidden = x.dataset.at !== m; stage.classList.toggle("timed", m === "run" || m === "end" || m === "store"); if (focus) $(`at="${m}"] [tabindex="-1"`)?.focus({ preventScroll: true }); stir(); }
function say(): void {
  const n = shops.length, lead = $("lead"), m = el("b", "", money(R.perDay * MONTH * n)), [a, b] = put(n === 1 ? w.one : w.lead, { n: n.toLocaleString("en-US"), m: "\u0000" }).split("\u0000"); lead.replaceChildren(a, m, b ?? ""); $("egp").hidden = mine;
  const mean = Math.round(R.mean); $("sooner").textContent = mean < 1 ? w.even : put(mean === 1 ? w.sooner1 : w.sooner, { d: mean.toLocaleString("en-US") }); const g = $("gain"), files = R.files ? `${GAP}${put(R.files === 1 ? w.files1 : w.files, { n: R.files.toLocaleString("en-US") })}` : "";
  if (mean < 1) g.textContent = w.evenp; else { const [c, d] = put(n === 1 ? w.gain1 : w.gain, { m: "\u0000" }).split("\u0000"); g.replaceChildren(...(R.perDay > 0 ? [c, el("b", "", money(R.gained)), d ?? ""] : []), files); }
  const l = $("last"), i = R.last, out: (Node | string)[] = []; if (i >= 0) { const t = R.at[i], st = plans.get(shops[i].key) ?? [], slow = t.path.filter((k) => k >= 0).sort((x, y) => st[y].days - st[x].days)[0]; if (n > 1) out.push(put(w.last, { s: nameOf(shops[i]), d: short(t.open) }), GAP); if (n === 1 && slow !== undefined) out.push(put(w.lastwhy, { x: bi(st[slow].name), k: st[slow].days }), GAP); }
  const best = L.find((x) => !x.on && x.days / x.stores.length >= 7) ?? L.find((x) => x.on); if (best) { const k = Math.round(best.days / best.stores.length), s = nameOf(shops[best.stores[0]]), one = best.rush.usd; const there = n > 1 && best.stores.includes(i); out.push(best.on ? put(w.bought, { k: Math.round(L.filter((x) => x.on).reduce((q, x) => q + x.days, 0)) }) : one === null ? put(there ? w.buyqt : w.buyq, { s, k }) : put(there ? w.buyt : w.buy, { s, m: ZH ? money(one) : `$${one.toLocaleString("en-US")}`, k }), GAP); const q = el("button", "", best.on ? w.drop : w.add) as HTMLButtonElement; q.type = "button"; q.addEventListener("click", () => buy(best)); out.push(q); } l.replaceChildren(...out);
  sold(); listed();
}
/** A faster lane, bought or given back: the sums again, and the lights go where they'd be. */
function buy(l: Lane): void { const before = days(1).slice(); if (rush.has(l.rush.id)) rush.delete(l.rush.id); else rush.add(l.rush.id); track("franchise_lane", { on: rush.has(l.rush.id) }); sum(); share(); const to = days(1), fx = l.stores.filter((i) => to[i] !== before[i]); if (earth && !calm && !show?.inCity) for (const i of fx.slice(0, 12)) { const p = earth.posts[i]; if (p) { p.hit = 1; earth.burst(p.r, .7, 8); } } told.textContent = `${$("sooner").textContent} ${$("gain").textContent}`; stir(); }
function sold(): void {
  const s = $("lanes"), u = $("lane-list"); s.hidden = !L.length || !played; u.replaceChildren(...L.slice(0, 12).map((l) => { const li = el("li", `ro-lane${l.on ? " on" : ""}`), a = el("div"), names = [...new Set(l.stores.map((i) => nameOf(shops[i])))], k = Math.round(l.days / l.stores.length), end = (t: string) => (/[.。]$/.test(t) ? t : `${t}${ZH ? "。" : "."}`) + (ZH ? "" : " "), sub = el("span", "", end(`${bi(l.rush.name)}${ZH ? "，" : ", "}${bi(l.by)}`));
    if (l.rush.usd === null && l.rush.cost) sub.append(end(bi(l.rush.cost))); else if (l.rush.only) sub.append(end(bi(l.rush.only))); const t = el("a", "", host(l.rush.url)) as HTMLAnchorElement; t.href = l.rush.url; t.target = "_blank"; t.rel = "noopener"; const [x, y] = put(w.see, { h: "\u0000" }).split("\u0000"); sub.append(x, t, y ?? ""); a.append(el("b", "", names.slice(0, 3).join(ZH ? "、" : ", ") + (names.length > 3 ? ` ${put(w.lanen, { n: names.length })}` : "")), sub);
    const p = el("p", "", put(w.lane, { k })); p.append(el("small", "", `${l.usd === null ? w.fee : ZH ? money(l.usd) : `$${l.usd.toLocaleString("en-US")}`}`)); const b = el("button", `ro-btn${l.on ? " ro-line" : ""}`, l.on ? w.drop : w.add) as HTMLButtonElement; b.type = "button"; b.setAttribute("aria-label", `${b.textContent}: ${names[0]}, ${put(w.lane, { k })}`); b.addEventListener("click", () => buy(l)); li.append(a, p, b); return li; }));
}
const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
let shown = 12, played = false;
function listed(): void {
  const s = $("list"); s.hidden = !shops.length || !played; if (s.hidden) return; $("list-p").textContent = `${put(w.own_n, { k: R.own.toLocaleString("en-US"), n: R.total.toLocaleString("en-US") })}${GAP}${w.est}`; const o = shops.map((_, i) => i).sort((a, b) => R.at[a].open - R.at[b].open);
  $("rows").replaceChildren(...o.slice(0, shown).map((i) => { const r = el("tr"), t = R.at[i], st = plans.get(shops[i].key) ?? [], wait = t.last < 0 ? w.build : bi(st[t.last].name), n = el("td"), b = el("button", "", whole(shops[i])) as HTMLButtonElement; b.type = "button"; n.append(b); r.append(n, el("td", "", long(t.open)), el("td", "", long(R.now[i])), el("td", "", put(w.days, { d: R.sooner[i] })), el("td", "", wait)); r.addEventListener("click", () => { stage.scrollIntoView({ behavior: calm ? "auto" : "smooth" }); down(i); }); return r; })); const m = $<HTMLButtonElement>("all"); m.hidden = shown >= shops.length; m.textContent = put(w.more, { n: shops.length });
}

/* ---------------------------------------------------------------- play */
const even = (k: number) => k * .62 + k * k * (3 - 2 * k) * .38;
/** From today to this day: quickly to the first store that opens, and the rest of the time on the ones that do. */
const through = (D: number[], to: number) => { const a = Math.max(0, Math.min(...D) - to * .02), q = a > to * .25 ? .30 : a / to; return (k: number) => (k < q ? a * (k / q) ** 1.35 : a + (to - a) * even((k - q) / (1 - q))); };
function play(): void {
  // what they open decides every permit: it's asked for, never guessed
  if (!shops.length || !panel.hidden && !f_("what").value.trim()) { if (panel.hidden) open(true); const q = f_("what").value.trim() ? "list" : "what"; $("found").textContent = q === "what" ? w.ask_what : w.none_; f_(q).focus(); return; } track("franchise_play", { n: shops.length, mine }); shut(); home(true); halt(); rest(); played = true; count = 0; if (calm || !earth) { grown = [span, span]; paced(1); quiet = true; turn(Math.max(...days(1))); curve(); finish(); return; }
  sky(null); grown = [0, 0]; quiet = true; paced(0); turn(0); was = []; go("run"); quick = 1.2; aim(); const N = Math.max(...days(0)), F = Math.max(...days(1)), A = 5600, B = 5200; later(260, () => { quiet = false; }, true);
  const go1 = through(days(0), N); move(A, (k) => { turn(go1(k)); near_ = { ...goal, yaw: goal.yaw + (k - .5) * .17, dist: goal.dist * (1.03 - .05 * k) }; }, 300, () => {
    // and back to today, faster than it came
    later(620, () => { quiet = true; move(1150, (k) => turn(N * (1 - k * k * (3 - 2 * k))), 0, () => { paced(1); turn(0); count = 0; was = []; later(520, () => { quiet = false; second(F, B); }, true); }, true); }, true);
  }, true);
}
/** Nothing waits: the same calendar, and it slows down for the last of them. */
function second(F: number, ms: number): void {
  const i = days(1).indexOf(F), slow = Math.max(0, F - Math.max(5, F * .03)), go2 = through(days(1), slow); move(ms, (k) => { turn(go2(k)); near_ = { ...goal, yaw: goal.yaw + (.5 - k) * .17, dist: goal.dist * (1.03 - .05 * k) }; }, 0, () => { const s = shops[i]; if (shops.length > 1) near_ = { ...goal, la: goal.la + (s.at[0] - goal.la) * .5, lo: goal.lo + (s.at[1] - goal.lo) * .5, dist: goal.dist * .62 }; move(1250, (k) => turn(slow + (F - slow) * k), 0, () => { near_ = null; if (earth) { earth.wave(s.at, 1.15); } later(240, () => sky(brand), true); later(950, finish, true); }, true); }, true);
}
function finish(): void { quiet = true; quick = 1; grown = [span, span]; curve(); go("end", true); say(); aim(); told.textContent = `${$("sooner").textContent} ${$("gain").textContent}`; share(); track("franchise_end", { n: shops.length, mine, days: Math.round(R.mean) }); }
/** Out of whatever was going on, with the calendar where it is. */
function rest(): void { near_ = null; quick = 1; for (const t of tagged) t.e.remove(); tagged = []; if (earth) earth.cloud = [0, 0, 0]; }

/* ---- the brand, in the sky: every store sends its lights up */
const spell = (name: string, many: number) => lettered(name, many, getComputedStyle($("date")).fontFamily);
function sky(name: string | null): void {
  const e = earth; if (!e) return; if (!name) { if (e.sky) e.sky = null; return; } const T = tall(), { W, H, pts } = spell(name, stage.clientWidth < 560 ? 520 : 900); if (!pts.length) return;
  const as = stage.clientWidth / Math.max(1, stage.clientHeight), w_ = T ? 1.72 : Math.min(.98, 1.7 / as), h_ = (w_ * as * H) / W, cx = T ? 0 : .42, cy = T ? .76 : .70, out = new Float32Array(pts.length * 4), from = pts.map((_, i) => { const p = e.posts[i % e.posts.length], [x, y] = e.seen(p.r, p.h); return [x * 2 - 1, 1 - y * 2]; }), size = T ? .62 : .74; e.sky = out;
  const put_ = (k: number) => pts.forEach(([x, y, ink], i) => { const a = Math.max(0, Math.min(1, k * 1.5 - (i % 40) / 80)), q = a * a * (3 - 2 * a), X = cx + x * w_, Y = cy - y * h_, arc = Math.sin(Math.PI * q) * .10; out[i * 4] = from[i][0] + (X - from[i][0]) * q; out[i * 4 + 1] = from[i][1] + (Y - from[i][1]) * q + arc; out[i * 4 + 2] = size * (.74 + .34 * ink) * (1 + .12 * Math.sin(i * 7.1)); out[i * 4 + 3] = Math.min(1, a * 5) * (.72 + .28 * Math.sin(i * 3.7 + C.now() / 420)); }); move(1500, (k) => { put_(k); stir(); }, 0, () => { twinkle = put_; });
}
let twinkle: ((k: number) => void) | null = null;

/* ---------------------------------------------------------------- down to one store */
/** What the drones draw over a store that has opened: what it sells. */
const SAID: [RegExp, string][] = [[/奶茶|茶饮|茶飲|手摇|手搖/, "milk-tea"], [/咖啡/, "coffee"], [/烘焙|面包|麵包|甜品|蛋糕/, "bakery"], [/火锅|火鍋|面馆|麵館/, "hot-pot"], [/超市|便利店/, "grocery"], [/餐厅|餐廳|饭店|飯店|快餐|小吃/, "restaurant"], [/美甲|美发|美髮|理发/, "hair"], [/零售|服装|玩具|美妆/, "retail"]], drawn = () => pictureOf(SAID.find(([re]) => re.test(what))?.[1] ?? what.toLowerCase().replace(/[^a-z]+/g, "-"), "", what);
let inHand: boolean[] = [], beat = 0, run_: Move | null = null;
async function down(i: number): Promise<void> {
  if (i < 0 || i >= shops.length) return; halt(); shut(); rest(); looking = -1; const s = shops[i], steps = plans.get(s.key) ?? [], t = R.at[i], me = ++beat; at = i; track("franchise_store", { mine }); sky(null); twinkle = null; $("st-name").textContent = whole(s); $("st-open").textContent = put(w.store, { d: long(t.open) }); const note = $("st-note"); note.hidden = !s.stand; note.textContent = w.stand; $("st-see").textContent = put(w.its, { n: steps.length }); rows(steps, t, s.from); inHand = []; paced(1); grown = [span, span]; day = 0; go("store", true); curve(); const e = earth; if (!e) { turnStore(t.open); return; }
  try { if (!show) { show = new Show(e, { now: () => C.now(), later: (ms, f) => later(ms, f), move: (ms, f, d, end) => move(ms, f, d, end), stop: (m) => stop(m as Move | undefined), wake: stir }, { base: "", calm }); } if (!show.city) await show.ready(); } catch { show = null; turnStore(t.open); return; } if (me !== beat || !show) return;
  size(); railed = false; e.rail = null; Object.assign(e.frame, { close: .62, far: 1.9, ...shade() }); const key = `${s.key}|${brand}`, list: Beam[] = steps.map((x, k) => ({ id: `${k}`, sure: x.sure })), p = { en: s.en.replace(/, [A-Z]{2}$/, ""), zh: s.zh, wide: false }, plan = show.play({ n: me, key, at: s.at, sign: brand.slice(0, 22) || nameOf(s), kind: kindOf(p, s.big), rows: list, no: false, free: false, picture: drawn(), waits: true }); size();
  later(plan.seen * 1000 + 700, () => { if (me !== beat) return; run_ = move(calm ? 1 : 5200, (k) => turnStore(even(k) * t.open), 0, () => { run_ = null; }, true); }, true);
}
/** The store's own calendar: what's in hand that day is lit, and when it all is, its name is too. */
function turnStore(d: number): void { day = Math.max(0, Math.min(span, d)); hand(); const t = R.at[at]; $("st-steps").querySelectorAll<HTMLElement>("[data-k]").forEach((e) => { const k = +e.dataset.k!, done = (k < 0 ? t.build[1] : t.end[k]) <= day, on = (k < 0 ? t.build[0] : t.start[k]) <= day && !done; if (e.classList.contains("in") !== done) e.classList.toggle("in", done); if (e.classList.contains("on") !== on) { e.classList.toggle("on", on); } }); svg.querySelectorAll<SVGElement>(".bar").forEach((e) => e.classList.toggle("in", +e.dataset.e! <= day)); changing = true; stir(); }
function city(): void {
  const c = show?.city, t = R.at[at]; if (!c?.on || !t) return; const n = t.end.length; let k = 0; for (let i = 0; i < n; i++) { const yes = t.end[i] <= day; if (yes) k++; if (yes === !!inHand[i]) continue; inHand[i] = yes; if (yes) c.give(i, .01); else c.take(i); } const open = day >= t.open; if (open && !inHand[n]) { inHand[n] = true; c.listening = false; c.light(.05); c.hit(.6); const me = beat; show!.one(0); later(900, () => { if (me === beat && inHand[n]) show!.one(0, drawn()); }); } else if (!open && inHand[n]) { inHand[n] = false; c.scatter(); c.take(0); inHand[0] = false; c.goes("wide", .8); }
}
function rows(steps: Step[], t: Rolled["at"][number], from: number): void {
  const o: { k: number; s: number; e: number }[] = [...steps.map((_, k) => ({ k, s: t.start[k], e: t.end[k] })), { k: -1, s: t.build[0], e: t.build[1] }].sort((a, b) => a.s - b.s || a.e - b.e); void from;
  $("st-steps").replaceChildren(...o.map(({ k, s, e }) => { const li = el("li", `ro-step${k < 0 ? " b" : ""}`), a = el("div"), x = steps[k]; li.dataset.k = String(k); if (k < 0) a.append(el("b", "", w.build), el("span", "", put(w.buildp, { k: e - s }))); else { a.append(el("b", "", bi(x.name)), el("span", "", bi(x.by))); const q = el("span", "", `${x.own ? w.own : w.thirty}. `.replace(/。\. $/, "。")); if (x.url) { const [l, r] = put(x.own ? w.read : w.see, { h: "\u0000" }).split("\u0000"), u = el("a", "", host(x.url)) as HTMLAnchorElement; u.href = x.url; u.target = "_blank"; u.rel = "noopener"; q.append(l, u, r ?? ""); } a.append(q); } const p = el("p"); p.append(el("b", "", short(e)), el("span", "", put(w.start, { d: short(s) }))); li.append(a, p); return li; }));
}
function home(silent = false): void {
  if (mode !== "store" && !show?.inCity) { if (!silent) { go(played ? "end" : "start", true); } return; } beat++; halt(); run_ = null; const s = shops[at]; at = -1; mode = "run"; curve(); const e = earth, up = !!show?.inCity; if (e && show && s) { show.leave(s.at, true); const back = () => { railed = true; cam = { la: s.at[0], lo: s.at[1], dist: up ? .12 : Math.min(cam.dist, .7), pitch: up ? 12 : cam.pitch, yaw: goal.yaw, ox: 0, oy: 0 }; e.posts.forEach((p, i) => { p.open = day >= days(1)[i] ? 1 : 0; }); aim(); }; if (up) later(470, back); else back(); } Object.assign(e?.frame ?? {}, { dark: 0, side: 0, foot: 0 }); day = Math.max(...days(1)); was = days(1).map((d) => d <= day); quiet = true; if (!silent) { go(played ? "end" : "start", true); if (played) { grown = [span, span]; curve(); } } hand();
}

/* ---------------------------------------------------------------- the picture's size, and what's dark under the words */
const shade = () => (tall() ? { side: 1, dark: 0, from: 0, till: .01, foot: .9, low: .53 } : { side: 0, dark: .84, from: .26, till: .68, foot: 0, low: 1 });
function size(): void {
  const e = earth; if (!e) return; const c = e.canvas, W = c.clientWidth, H = c.clientHeight, d = Math.min(devicePixelRatio || 1, 3), u = d * Math.min(1, Math.sqrt(9.4e6 / Math.max(1, W * H * d * d))), t = tall(); e.size(Math.round(W * u), Math.round(H * u), u); e.slim = t ? .6 : 1; const q = show?.city; if (q) { const as = W / H, moved = Math.abs(q.as - as) > .001; q.as = as; q.room = t ? 1 : .5; q.aim = t ? [0, .46] : [.46, -.02]; if (moved || !show!.inCity) [q.ox, q.oy] = q.aim; if (moved) show!.fit(); }
  Object.assign(e.frame, mode === "store" ? shade() : { side: 0, dark: tall() ? 0 : mode === "end" || mode === "mail" ? .62 : 0, from: .22, till: .56, foot: 0, low: 1 }); stir();
}
let lost = 0;
async function raise(c: HTMLCanvasElement): Promise<void> {
  try {
    c.addEventListener("webglcontextlost", () => { earth = null; show = null; if (++lost > 3) return; const back = () => { if (document.hidden) { document.addEventListener("visibilitychange", back, { once: true }); return; } const n = c.cloneNode() as HTMLCanvasElement; n.hidden = false; n.classList.remove("on"); c.replaceWith(n); if (mode === "store") home(); void raise(n); }; setTimeout(back, 900); }, { once: true });
    const e = new Earth(c); e.calm = calm; const r = await fetch("/data/ask/earth.bin"); if (!r.ok) throw new Error("earth"); const { lights: l, lines, land } = Earth.open(await r.arrayBuffer()); const [img] = await Promise.all([createImageBitmap(land), e.ready()]); await e.stores(); e.load(l, img, lines); earth = e; e.lamp = .34; railed = true; size(); stand(); aim(true); if (!calm) cam = { ...goal, dist: goal.dist * 1.02 }; hands(c); new ResizeObserver(() => { place(); size(); aim(); curve(); }).observe(c); c.classList.add("on"); stir();
  } catch { c.hidden = true; earth = null; R0.classList.add("flat"); }
}

/* ---- a finger on the map */
function pick(c: HTMLCanvasElement, x: number, y: number, far: number): number { if (!earth || show?.inCity) return -1; const b = c.getBoundingClientRect(); let best = -1, d = far; earth.posts.forEach((p, i) => { for (const u of [0, p.h * .5, p.h]) { const [X, Y] = earth!.seen(p.r, u), q = Math.hypot(X * b.width - (x - b.left), Y * b.height - (y - b.top)); if (q < d) { d = q; best = i; } } }); return best; }
function hands(c: HTMLCanvasElement): void {
  c.addEventListener("pointermove", (e) => { if (e.pointerType === "touch" || mode === "run" || show?.inCity) return; const i = pick(c, e.clientX, e.clientY, 24); c.classList.toggle("hot", i >= 0 || !panel.hidden); if (i === looking) return; looking = i; if (i >= 0) tag(i, false, true); changing = true; stir(); }); c.addEventListener("pointerleave", () => { looking = -1; changing = true; stir(); });
  c.addEventListener("click", (e) => { const b = c.getBoundingClientRect(); if (show?.inCity) { show.spark((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height); return; } if (!panel.hidden) { const g = earth?.under((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height); if (g) { earth!.ping(g); void nearest(g); } return; } const i = pick(c, e.clientX, e.clientY, e instanceof PointerEvent && e.pointerType === "touch" ? 40 : 26); if (i >= 0 && mode !== "run") void down(i); });
}

/* ---------------------------------------------------------------- their own stores */
let worker: Worker | null = null, up: Promise<void> | null = null, asked = 0, reading: { id: number; shops: Shop[]; plans: Map<string, Step[]>; left: string[]; n: number } | null = null, soon = 0; const towns = new Map<number, (t: Town) => void>();
const engine = () => (up ??= new Promise<void>((ok, no) => { const k = new Worker(R0.dataset.engine!); worker = k; k.onmessage = (e: MessageEvent<Rolling | Town | { ready?: true; failed?: true }>) => { const m = e.data; if ("town" in m) { towns.get(m.id)?.(m); towns.delete(m.id); } else if ("id" in m) heard(m); else if (m.ready) ok(); else no(new Error("reader")); }; k.onerror = () => { up = null; no(new Error("reader")); }; k.postMessage({ files: {} }); }));
const f_ = (n: string) => form.elements.namedItem(n) as HTMLInputElement, number = (s: string, d: number): number => { const k = /([\d,.]+)\s*(k|m|million|thousand|万|萬)?/i.exec(s.replace(/[$¥€£\s]/g, "")), v = k ? parseFloat(k[1].replace(/,/g, "")) : NaN, by = !k?.[2] ? 1 : /^(m|million)$/i.test(k[2]) ? 1e6 : /万|萬/.test(k[2]) ? 1e4 : 1e3; return Number.isFinite(v) ? v * by : d; };
/** Their numbers, from the boxes in the sentence. */
function numbers(): void { const v = (n: "over" | "open" | "fit") => Math.max(0, Math.min(60, number(f_(n).value, EG[n]))), r = number(f_("royalty").value, 6); set = { brand: "", over: v("over"), open: Math.max(1, v("open")), fit: v("fit"), sales: Math.max(0, Math.min(1e9, number(f_("sales").value, EG.sales))), royalty: Math.max(0, Math.min(100, r)) / 100 }; brand = f_("brand").value.trim().slice(0, 40); }
function read(): void {
  clearTimeout(soon); numbers(); const list = f_("list").value, kind = f_("what").value.trim(), { rows: got, left } = readList(list), found = $("found"); if (!list.trim()) { asked++; reading = null; shops = []; plans = new Map(); mine = true; found.textContent = w.none_; sum(); share(); return; } mine = true; if (!kind) { asked++; reading = null; shops = []; plans = new Map(); found.textContent = w.ask_what; sum(); return; } found.textContent = w.reading; const id = ++asked; what = kind;
  reading = { id, shops: [], plans: new Map(), left: [...left], n: got.reduce((a, r) => a + r.n, 0) }; void engine().then(() => { if (id === asked) worker!.postMessage({ roll: got, what: kind.replace(/s$/i, (m) => (/ss$/i.test(kind) ? m : "")), id }); }, () => { found.textContent = w.err; });
}
let painted = 0;
function heard(m: Rolling): void {
  const r = reading; if (!r || m.id !== r.id) return; if ("done" in m) { adopt(r); painted = 0; const n = r.shops.length, c = new Set(r.shops.map((s) => s.key)).size, found = $("found"); found.replaceChildren(!n ? w.none_ : n === 1 ? w.found1 : put(w.found, { n: n.toLocaleString("en-US"), c: c.toLocaleString("en-US") })); if (n >= MOST) found.append(GAP, put(w.most, { n: MOST })); if (r.left.length) found.append(el("i", "", put(w.lost, { l: r.left.slice(0, 4).join("; ") }))); share(); track("franchise_list", { n }); return; }
  if (m.left) { r.left.push(m.left); return; } for (const [k, s] of Object.entries(m.steps)) r.plans.set(k, s); const on = m.on ? Math.max(0, Math.round((Date.parse(`${m.on}T00:00:00Z`) - ZERO) / 864e5)) : undefined; m.spots.forEach((s, i) => { for (let k = 0; k < m.n[i] && r.shops.length < MOST; k++) r.shops.push({ ...s, from: 0, ...(on === undefined ? {} : { on }) }); }); const t = performance.now(); if (t - painted > 140) { painted = t; adopt(r); }
}
function adopt(r: NonNullable<typeof reading>): void { const before = shops.length; shops = [...r.shops]; plans = new Map(r.plans); rush = new Set([...rush].filter((x) => [...plans.values()].some((l) => l.some((s) => s.rush?.id === x)))); sum(); if (earth && !calm) for (let i = before; i < Math.min(shops.length, before + 14); i++) { const p = earth.posts[i]; if (p) { p.hit = .7; earth.ping(shops[i].at); } } }
async function nearest(p: [number, number]): Promise<void> { await engine().catch(() => undefined); if (!worker) return; const id = ++asked + 1e6, t = await new Promise<Town>((ok) => { towns.set(id, ok); worker!.postMessage({ near: p, id }); }); if (!t.town) return; const line = t.town.cc === "US" ? `${t.town.en}, ${t.town.st}` : t.town.en, a = f_("list"); if (!mine) a.value = ""; a.value = `${a.value.replace(/\s+$/, "")}${a.value.trim() ? "\n" : ""}${line}`; a.scrollTop = a.scrollHeight; read(); }
let unread = false;
function open(focus = false): void {
  home(true); halt(); rest(); quiet = true; sky(null); twinkle = null; go("start"); day = 0; was = []; panel.hidden = false; document.documentElement.classList.add("ro-set"); void engine().catch(() => undefined); if (!mine && !unread) { unread = true; for (const k of ["list", "brand", "what"]) f_(k).value = ""; fitted(); } aim(); changing = true; stir(); if (focus || innerWidth >= 900) (["brand", "what", "list"].map(f_).find((i) => !i.value.trim()) ?? f_("list")).focus({ preventScroll: true });
}
function shut(): void { if (panel.hidden) return; panel.hidden = true; document.documentElement.classList.remove("ro-set"); aim(); }
function moonleaf(): void { if (!example) return; mine = false; brand = EG.brand; set = { ...EG }; what = exampleWhat; shops = example.shops.map((s) => ({ ...s })); plans = new Map(example.plans); rush = new Set(); asked++; reading = null; fill(); f_("list").value = ""; $("found").textContent = ""; sum(); history.replaceState(null, "", location.pathname + location.search); }
const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`, pct = (n: number) => `${+(n * 100).toFixed(2)}%`;
function fill(): void { f_("brand").value = brand; f_("what").value = what; f_("over").value = String(set.over); f_("open").value = String(set.open); f_("fit").value = String(set.fit); f_("sales").value = usd(set.sales); f_("royalty").value = pct(set.royalty); fitted(); }
/** A box as wide as what's in it, where the browser won't do that by itself. */
const ruler = el("span"); ruler.style.cssText = "position:absolute;visibility:hidden;white-space:pre;left:-9999px"; const fields = [...form.querySelectorAll<HTMLInputElement>(".ro-say input")], own = CSS.supports("field-sizing", "content");
function fitted(): void { if (own) return; if (!ruler.isConnected) form.append(ruler); for (const i of fields) { ruler.style.font = getComputedStyle(i).font; ruler.textContent = i.value || "  "; i.style.width = `${Math.ceil(ruler.getBoundingClientRect().width) + 7}px`; } }

/* ---------------------------------------------------------------- what they take with them */
/** The whole of it in the address, after the #: nothing is stored anywhere, and whoever opens the link sees the same stores. */
function share(): string { const u = new URL(location.href); if (!mine) { u.hash = ""; return u.href.replace(/#$/, ""); } const p = new URLSearchParams(); p.set("b", brand); p.set("k", f_("what").value.trim()); p.set("s", f_("list").value.trim().replace(/\n+/g, ";").slice(0, 12000)); p.set("n", [set.over, set.open, set.fit, set.sales, +(set.royalty * 100).toFixed(3)].join(",")); if (rush.size) p.set("r", [...rush].join("|")); u.hash = p.toString(); try { history.replaceState(null, "", u.href); } catch { /* a page that may not */ } return u.href; }
function opened_(): boolean { const h = location.hash.slice(1); if (!/(^|&)s=/.test(h)) return false; const p = new URLSearchParams(h), n = (p.get("n") ?? "").split(",").map(Number); brand = (p.get("b") ?? "").slice(0, 40); what = (p.get("k") ?? "").slice(0, 60); const g = (i: number, d: number) => (Number.isFinite(n[i]) && p.get("n") ? n[i] : d); set = { brand: "", over: g(0, EG.over), open: g(1, EG.open), fit: g(2, EG.fit), sales: g(3, EG.sales), royalty: g(4, 6) / 100 }; rush = new Set((p.get("r") ?? "").split("|").filter(Boolean)); fill(); f_("list").value = (p.get("s") ?? "").slice(0, 12000).replace(/;/g, "\n"); mine = true; unread = true; read(); return true; }
function file(): void { const t = csv(shops.map((s) => ({ ...s, name: whole(s) })), plans, R, w.csv, { day: (n) => dateOf(n).toISOString().slice(0, 10), bi, own: w.csvown, none: w.csvnone, build: w.build }), u = URL.createObjectURL(new Blob([t], { type: "text/csv;charset=utf-8" })), a = document.createElement("a"); a.href = u; a.download = `${put(w.file, { b: (brand || "Placetta").replace(/[^\p{L}\p{N}]+/gu, " ") }).replace(/ +/g, " ").trim()}.csv`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); track("franchise_file", { n: shops.length, mine }); }
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16)));
/** For the app, when they go on to it: the brand, what it opens and where, kept in this browser (src/cloud/franchise.ts). */
function keep(): void { try { const by = new Map<string, [string, number, number, number]>(); for (const s of shops) { const x = by.get(s.en); if (x) x[1]++; else by.set(s.en, [s.en, 1, +s.at[0].toFixed(3), +s.at[1].toFixed(3)]); } localStorage.setItem("placetta-franchise", JSON.stringify({ v: 1, at: Date.now(), brand, what: what || f_("what").value, mine, month: mine ? Math.round(R.perDay * MONTH) : 0, stores: mine ? [...by.values()].slice(0, 200) : [] })); } catch { /* storage blocked: the app asks */ } }
async function send(e: Event): Promise<void> {
  e.preventDefault(); const f = e.currentTarget as HTMLFormElement, i = f.elements.namedItem("email") as HTMLInputElement, b = f.querySelector("button")!, s = $("err"), v = i.value.trim(); if (!/^[^@\s<>"]{1,64}@[^@\s<>"]+\.[a-z]{2,}$/i.test(v)) { s.textContent = w.bad; i.focus(); return; } b.disabled = true; b.textContent = w.sending; const id = uuid(), dom = v.split("@")[1].toLowerCase(), free = /^(gmail|googlemail|outlook|hotmail|live|msn|yahoo|ymail|icloud|me|mac|aol|proton|protonmail|gmx|qq|163|126|foxmail|sina|sohu|naver|zoho|mail)\./i.test(dom), by = new Map<string, number>(); for (const x of shops) by.set(x.en, (by.get(x.en) ?? 0) + 1);
  const row = { client_id: id, source: "franchise", industry: (what || "").slice(0, 60) || null, contact_method: "email", email: v, page_lang: LANG, market: mine ? [...by.keys()].slice(0, 6).join("; ").slice(0, 120) : null, locations: String(mine ? shops.length : ""), company: (mine && brand) || (free ? null : dom), answers: { via: "franchise", example: !mine, brand: mine ? brand : "", stores: mine ? [...by].slice(0, 200).map(([k, n]) => (n > 1 ? `${k} x${n}` : k)) : [], months: [set.over, set.open, set.fit], sales: set.sales, royalty: set.royalty, sooner: Math.round(R.mean), royalties: Math.round(R.gained), today: R.files }, page_url: (location.origin + location.pathname).slice(0, 500), referrer: document.referrer.slice(0, 500) || null, user_agent: navigator.userAgent.slice(0, 300) };
  try { const r = await fetch(`${LEADS.url}/rest/v1/${LEADS.table}`, { method: "POST", headers: { apikey: LEADS.key, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(row) }); if (!r.ok) throw new Error(String(r.status)); } catch { s.textContent = w.err; b.disabled = false; b.textContent = w.send; return; }
  void fetch(`${LEADS.url}/functions/v1/intent`, { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lead: id }) }).catch(() => undefined); track("franchise_lead", { n: shops.length, mine }); const box = f.parentElement!; box.querySelector("h2")!.textContent = put(w.sent, { e: v }); box.querySelector("h2")!.focus({ preventScroll: true }); box.querySelector(".ro-lead")!.textContent = mine ? w.sentp : ""; box.querySelector(".ro-or")?.remove(); f.remove(); s.textContent = ""; if (earth && !calm && !show?.inCity) { earth.wave(shops[0]?.at ?? [39, -97], 1.2); earth.posts.slice(0, 40).forEach((p, k) => later(k * 45, () => { p.hit = 1; earth?.burst(p.r, .6, 12); })); }
}

/* ---------------------------------------------------------------- hands on */
for (const b of all("play")) b.addEventListener("click", play); for (const b of all("again")) b.addEventListener("click", play); for (const b of all("mine")) b.addEventListener("click", () => { stage.scrollIntoView({ behavior: "auto" }); open(true); }); for (const b of all("home")) b.addEventListener("click", () => home());
$("close").addEventListener("click", () => { shut(); go("start", true); }); $("reset").addEventListener("click", () => { moonleaf(); shut(); }); $("odelia").addEventListener("click", () => { keep(); $("begin").textContent = mine ? w.begin : w.mine; go("mail", true); track("franchise_ask", { n: shops.length, mine }); }); $("plan").addEventListener("click", file); $("begin").addEventListener("click", (e) => { if (!mine) { e.preventDefault(); open(true); return; } keep(); track("franchise_begin", { n: shops.length }); }); R0.querySelector<HTMLFormElement>("form[data-mail]")!.addEventListener("submit", (e) => void send(e)); $("all").addEventListener("click", () => { shown = Infinity; listed(); }); $("st-see").addEventListener("click", () => $("st-more").scrollIntoView({ behavior: calm ? "auto" : "smooth" }));
$("link").addEventListener("click", async (e) => { const b = e.currentTarget as HTMLButtonElement, u = share(); try { await navigator.clipboard.writeText(u); } catch { const t = el("textarea") as HTMLTextAreaElement; t.value = u; document.body.append(t); t.select(); document.execCommand("copy"); t.remove(); } b.textContent = w.copied; setTimeout(() => { b.textContent = w.link; }, 1800); track("franchise_link", { mine }); }); $("top").addEventListener("click", (e) => { e.preventDefault(); stage.scrollIntoView({ behavior: calm ? "auto" : "smooth" }); open(true); });
for (const b of all<HTMLButtonElement>("pace-of")) b.addEventListener("click", () => { const p = +b.dataset.paceOf! as 0 | 1; if (mode === "store") return; halt(); rest(); grown = [span, span]; quiet = true; paced(p); curve(); if (mode === "end") go("run"); turn(day || Math.max(...days(1))); });
scrub.addEventListener("input", () => { const v = +scrub.value; if (mode === "store") { if (run_) { stop(run_); run_ = null; } turnStore(v); return; } const back = v < day; halt(); rest(); sky(null); twinkle = null; quiet = back; if (mode !== "run") go("run"); grown = [span, span]; turn(v); if (!back) quiet = false; }); scrub.addEventListener("change", () => { if (mode === "run" && day >= Math.max(...days(1)) - 1 && pace === 1) { /* they have seen it through */ later(700, () => { if (mode === "run" && !moves.some((m) => m.run)) { go("end"); say(); } }); } });
form.addEventListener("input", (e) => { const n = (e.target as HTMLInputElement).name; fitted(); clearTimeout(soon); if (n === "list" || n === "what") soon = window.setTimeout(read, n === "list" ? 320 : 600); else { numbers(); if (n !== "brand") sum(); soon = window.setTimeout(share, 500); } }); form.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.target as HTMLElement).tagName === "INPUT" && !e.isComposing) { e.preventDefault(); play(); } });
form.addEventListener("submit", (e) => e.preventDefault()); addEventListener("keydown", (e) => { if (e.key !== "Escape") return; if (!panel.hidden) { shut(); go("start", true); } else if (mode === "store" || mode === "mail") home(); });
new IntersectionObserver((x) => { seen = x.some((y) => y.isIntersecting); if (seen) stir(); }).observe(stage); document.addEventListener("visibilitychange", () => { steady.rest(); if (!document.hidden) stir(); });

/* ---------------------------------------------------------------- begin */
let exampleWhat = "";
void (async () => {
  const sky0 = raise(canvas0);
  // the site's own Traditional dictionary comes in a script after this one: what's said here waits for it
  if (HANT) { if (document.readyState !== "complete" && !dict()) await new Promise<void>((ok) => addEventListener("DOMContentLoaded", () => ok(), { once: true })); await dict()?.load?.().catch(() => undefined); }
  const theirs = opened_(); try { const r = await fetch(R0.dataset.eg!); if (!r.ok) throw new Error("example"); const x = (await r.json()) as { what: Bi; stores: { key: string; zh: string; at: [number, number]; big: number }[]; plans: Record<string, Step[]> }; example = { shops: x.stores.map((s) => ({ key: s.key, en: s.key, zh: s.zh, cc: "US", st: s.key.slice(-2), at: s.at, big: s.big, from: 0 })), plans: new Map(Object.entries(x.plans)) }; exampleWhat = ZH ? hant(x.what.zh) : `${x.what.en}s`; } catch { /* their own list still works */ } if (!theirs) { moonleaf(); } await sky0; paced(1); R0.classList.add("ready");
})();
(window as unknown as { __page?: object }).__page = { play, down, home, open, read, state: () => ({ mode, day: Math.round(day), pace, n: shops.length, mine, lit: was.filter(Boolean).length, mean: R.mean, gained: R.gained, files: R.files, last: R.last, city: !!show?.inCity, cam, moving: moves.length }), turn: (d: number) => turn(d), rolled: () => R, lanes: () => L, buy: (i: number) => buy(L[i]), timed, earth: () => earth, show: () => show, sky, spell, finish };
