/* /ask: one line, for a company or for the person typing it, answered as it's typed (scripts/seo/ask-page.mjs writes the page;
   src/ask is the engine, in its own thread: src/site/ask-engine.ts; the Earth behind it: askEarth.ts).

   The page holds four things: the question, the line, the answer, and one thing to press. What the line takes is said as a
   number, listed under it, and stands as light where it is given: one beam a permission. Until somebody types, it types for
   itself. Every word comes from the page (data-w), in both languages, so a line in Chinese is answered in Chinese.

   It plays like a game, and is the same tool: the lights fall and land one after another, the number under the line goes up with
   each, and each flies to a score that is kept between visits (this device's, told to nobody). Enter on an empty line plays the
   next one, and a press on the planet asks about the town that's there. Sound is off until somebody turns it on (ask-sound.ts),
   and then everything lands on its beat. With `data-play` it is the demo somebody plays in a room: any key starts it.

   One clock moves everything (C): the browser's, or a film's, which steps it a frame at a time. */
import { Earth, type Landing } from "./askEarth";
import { EVEN, Show, type Scene } from "./askShow";
import { kindOf, pictureOf, signOf } from "./askPlaces";
import { Ear } from "./askEar";
import type { Heard } from "../ask/heard";
import { Sound } from "./ask-sound";
import { Steady } from "./steady";
import type { Answer, Heards, Town } from "./ask-engine";
import type { AskRow } from "../ask";

type Words = Record<"any" | "one" | "many" | "listed" | "where" | "no" | "free" | "none" | "ghost" | "confirm" | "read" | "site" | "fee" | "takes" | "renews" | "fill" | "forms" | "form" | "odelia" | "ask" | "mail" | "mailph" | "yes" | "wait" | "sent" | "sentp" | "bad" | "err" | "pass" | "part" | "ownnew" | "ownold" | "ownL" | "passL" | "passo" | "needs" | "openr" | "press" | "next" | "score" | "snd" | "hint" | "start" | "tap" | "here" | "hearing" | "private" | "getting" | "deny" | "deaf" | "done" | "heard", string> & { eg: string[]; play: string[]; near: string[]; ph: string };
type Clock = { now(): number; next(f: () => void): void };
const R = document.querySelector<HTMLElement>("[data-ask]")!, $ = <T extends HTMLElement = HTMLElement>(q: string) => R.querySelector<T>(`[data-${q}]`)!;
const W = JSON.parse(R.dataset.w!) as { en: Words; zh: Words }, PAGE = document.documentElement.lang.startsWith("zh") ? "zh" as const : "en" as const, HANT = document.documentElement.lang === "zh-Hant", LEADS = JSON.parse(R.dataset.leads!) as { url: string; key: string; table: string }, FILL = new Set((R.dataset.fill ?? "").split(" "));
const C: Clock = (window as unknown as { __clock?: Clock }).__clock ?? { now: () => performance.now(), next: (f) => requestAnimationFrame(f) };
const box = $<HTMLTextAreaElement>("box"), ghost = $("ghost"), say = $<HTMLButtonElement>("say"), note = $("note"), act = $("act"), list = $("rows"), gap = $("gap"), CJK = /[\u3400-\u9fff]/, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const put = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in o ? String(o[k]) : m)), el = (tag: string, cls = "", text = "") => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const track = (event: string, more: object = {}) => { try { ((window as unknown as { dataLayer?: object[] }).dataLayer ??= []).push({ event, lang: document.documentElement.lang, ts: Date.now(), ...more }); } catch { /* counting never stops the page */ } };
const HOME = R.dataset.site ? "" : location.pathname.replace(/\/ask(?:\.html)?\/?$/, "");

/* ---- the clock: everything that moves is a piece here */
type Move = { t0: number; ms: number; f: (k: number) => void; end?: () => void };
let moves: Move[] = [], running = false, last = 0, earth: Earth | null = null, show_: Show | null = null, seen = true, stirred = 0; const pace = new Steady(), REST = 45000;
const out = (k: number) => 1 - (1 - k) ** 3;
function move(ms: number, f: (k: number) => void, delay = 0, end?: () => void): Move { const m = { t0: C.now() + delay, ms: calm ? 1 : ms, f, end }; moves.push(m); wake(); return m; }
const later = (ms: number, f: () => void) => { const m = { t0: C.now(), ms, f: () => undefined, end: f }; moves.push(m); wake(); return m; }, stop = (m?: Move) => { if (m) moves = moves.filter((x) => x !== m); };
function wake() { if (running) return; running = true; last = C.now(); C.next(tick); }
/** One piece that fails is one piece: the page goes on without it, and the console still hears of it. (A thrown error used to end the loop, and every later answer with it.) */
const safely = (f: () => void) => { try { f(); } catch (e) { queueMicrotask(() => { throw e; }); } };
function tick() {
  const t = C.now(), raw = (t - last) / 1000, dt = Math.min(.1, raw); last = t; const was = moves; moves = [];
  const done: Move[] = []; for (const m of was) { const k = (t - m.t0) / m.ms; if (k < 0) { moves.push(m); continue; } safely(() => m.f(Math.min(1, k))); if (k < 1) moves.push(m); else done.push(m); } for (const m of done) if (m.end) safely(m.end);
  if (earth && seen && lively()) { let d = dt; if (show_?.inCity) show_.city!.hear(hearing && ear?.listening ? ear.bands() : sound.on ? sound.bands() : null); while (d > 0) { earth.step(Math.min(d, 1 / 60)); d -= 1 / 60; } if (!FILMED) { pace.tick(raw); earth.k = lively() ? pace.k : 1; } earth.draw(calm ? 0 : t % 997); }
  if (moves.length || (lively() && seen)) C.next(tick); else running = false;
}
/** Whether another frame would look any different to anybody: a city moves by itself, but not all night for an empty chair. */
const lively = () => !!earth?.busy && (!show_?.inCity || FILMED || !calm && C.now() - stirred < REST);
const stir = () => { stirred = C.now(); wake(); }; for (const e of ["pointermove", "pointerdown", "keydown", "scroll", "touchstart"]) addEventListener(e, stir, { passive: true });

/* ---- the Earth: lands after the words, and a browser without it keeps the still picture */
let at: [number, number] | null = null;
/** The screen's own resolution, whatever it is, up to a 4K screen's worth. */
const MOST = 9.4e6;
function measure() {
  if (!earth) return; const c = earth.canvas, w = c.clientWidth, h = c.clientHeight, d = Math.min(devicePixelRatio || 1, 3), u = d * Math.min(1, Math.sqrt(MOST / Math.max(1, w * h * d * d))), g = gap.getBoundingClientRect(), box_ = c.getBoundingClientRect(), tall = w < 900;
  earth.size(Math.round(w * u), Math.round(h * u), u); const x = (g.left - box_.left + g.width / 2) / w, y = (g.top - box_.top + g.height * (tall ? .86 : .70)) / h, f = earth.frame; f.ox = x * 2 - 1; f.oy = 1 - Math.min(y, .97) * 2;
  Object.assign(f, tall ? { side: 1, dark: .72, from: Math.max(.1, (g.top - box_.top) / h - .12), till: Math.max(.3, (g.top - box_.top) / h + .10), far: 4.1, close: .60, foot: cards.size ? .86 : 0, low: Math.min(1.2, (g.bottom - box_.top) / h - .06) } : { foot: 0, side: 0, dark: show_?.inCity ? .80 : .90, from: show_?.inCity ? .26 : .30, till: show_?.inCity ? .70 : .66, far: 1.9, close: .62 });
  const c_ = show_?.city; if (c_) { const as = w / h, moved = Math.abs(c_.as - as) > .001; c_.as = as; c_.room = tall ? 1 : .50; c_.aim = [tall ? 0 : .46, tall ? 1 - 2 * Math.min(.9, (g.top - box_.top + g.height * .60) / h) : -.02]; if (moved || !show_!.inCity) [c_.ox, c_.oy] = c_.aim; if (moved) show_!.fit(); } wake();
}
/** The browser took the 3D away (a phone does that to a page it keeps in the background). The answer goes on without it, and the planet comes back on a fresh canvas. */
let lost = 0;
function again(c: HTMLCanvasElement) {
  show_?.drop(); earth = null; show_ = null; due = null; const x = A; if (x && !self && !hears_) paint(x, false); wake(); if (++lost > 3) return;
  const back = () => { if (document.hidden) { document.addEventListener("visibilitychange", back, { once: true }); return; } const n_ = c.cloneNode() as HTMLCanvasElement; n_.hidden = false; n_.classList.remove("on"); n_.removeAttribute("style"); c.replaceWith(n_); void world(); }; setTimeout(back, 900);
}
async function world() {
  const c = $<HTMLCanvasElement>("sky"); try {
    c.addEventListener("webglcontextlost", () => again(c), { once: true }); earth = new Earth(c); earth.calm = calm; earth.onland = landed; show_ = new Show(earth, { now: () => C.now(), later, move: (ms, f, d, e) => move(ms, f, d, e), stop: (m) => stop(m as Move | undefined), wake: stir }, { base: R.dataset.site ?? "", calm }); show_.onland = landed; const u = "/data/ask/earth.bin", given = (window as unknown as { __ask?: Record<string, ArrayBuffer | string> }).__ask?.[u] as ArrayBuffer | undefined, { lights, lines, land } = Earth.open(given ?? (await fetch(u).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(u)))))), [pic] = await Promise.all([createImageBitmap(land), earth.ready()]); measure(); earth.load(lights, pic, lines); pace.rest(45); if (mine.size) earth.keep([...mine.values()]); if (calm) earth.jump(at); else if (at) earth.go(at); if (A && !self) { due = null; fall(A, false); } c.classList.add("on"); if (!calm) idle(() => void show_?.ready().then(measure).catch(() => undefined)); addEventListener("resize", measure); wake();
    new IntersectionObserver((e) => { seen = e[0].isIntersecting; if (seen) wake(); }).observe(c); new ResizeObserver(measure).observe(gap);
  } catch { earth = null; c.hidden = true; }
}

/* ---- the engine, in its thread */
let n = 0, passport = "", old: boolean | undefined, onSay: (x: Answer) => void = () => undefined, onTown: (x: Town) => void = () => undefined, onHeards: (x: Heards) => void = () => undefined, worker: Worker | null = null, up: Promise<void> | null = null;
type Here = { start(f?: object): Promise<void>; answer(q: object, say: (x: Answer) => void): Promise<void>; near(q: object): Promise<Town>; hears(q: object): Promise<Heards> };
const ENGINE = R.dataset.engine!, inPage = () => (window as unknown as { PlacettaAsk?: Here }).PlacettaAsk;
/* Safari before 16.4 can't read a regular expression that looks behind itself, and the engine is full of them: it isn't sent there, and the line goes to the home page, which can. */
const UNREAD = (() => { try { return !new RegExp(["(?", "=a)b"].join("<")); } catch { return true; } })();
function engine(): Promise<void> {
  if (UNREAD) return Promise.reject(new Error("a browser from before 2023"));
  return (up ??= new Promise<void>((ok, no) => {
    const given = (window as unknown as { __ask?: Record<string, ArrayBuffer | string> }).__ask, here = () => { const go = () => inPage()!.start(given ?? {}).then(ok, no); if (inPage()) { void go(); return; } const s = document.createElement("script"); s.src = ENGINE; s.onload = () => void go(); s.onerror = no; document.head.append(s); };
    try { worker = new Worker(ENGINE); worker.onmessage = (e: MessageEvent<Answer | Town | Heards | { ready?: true; failed?: true }>) => { if ("n" in e.data) onSay(e.data); else if ("town" in e.data) onTown(e.data); else if ("heard" in e.data) onHeards(e.data); else if (e.data.ready) ok(); else { worker = null; here(); } }; worker.onerror = (e) => { e.preventDefault(); worker?.terminate(); worker = null; here(); }; worker.postMessage({ files: given ?? {} }); } catch { worker = null; here(); }
  }).catch((e) => { up = null; throw e; }));
}
/* Traditional Chinese: the page's own words are in it already (scripts/hant.mjs); what the engine says, and a Traditional line on another page, goes
   through the site's dictionary (site/hant.js), once. */
type Dict = { load(): Promise<unknown>; to(s: string): string }; const dict = () => (window as unknown as { PlacettaHant?: Dict }).PlacettaHant; let trad = HANT;
const TRAD = /[開國證護買賣廣東車門學會業務辦請書記數據電機灣臺條與從應對發現實際時間過還這個們說話來區樓網營簽註冊換舊紐約羅蘭馬爾濱維島漢華費諾頓遊飛]/, T = (s: string) => (trad ? dict()?.to(s) ?? s : s), spoken = new Map<string, Words>();
const words_ = (l: "en" | "zh"): Words => { if (l === "en" || !trad || HANT) return W[l]; let m = spoken.get("t"); if (!m) { m = Object.fromEntries(Object.entries(W.zh).map(([k, v]) => [k, Array.isArray(v) ? v : T(v)])) as unknown as Words; spoken.set("t", m); } return m; };
/** Chinese typed on the English page is set in this device's own Chinese faces, not whatever comes last. */
let faces = PAGE === "zh"; const zhFaces = () => { if (faces || PLAY) return; faces = true; const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "/fonts/fonts-zh.css"; document.head.append(l); };
let line_ = ""; function put_(line: string) { hold = null; line_ = line; if (CJK.test(line)) zhFaces(); if (!HANT) trad = CJK.test(line) && TRAD.test(line); const q = { n: ++n, line, ...(passport ? { passport } : {}), ...(old === undefined ? {} : { old }) }; void Promise.all([engine(), trad ? dict()?.load().catch(() => undefined) : undefined]).then(() => { if (q.n !== n) return; if (worker) worker.postMessage(q); else void inPage()!.answer(q, (x) => { if (x.n === n) onSay(x); }); }, () => undefined); }

/* ---- the game: a score, a round, and what lands */
const PLAY = R.dataset.play !== undefined, FILMED = !!(window as unknown as { __film?: boolean }).__film, sound = new Sound(R.dataset.sound ?? ""), score = document.querySelector<HTMLElement>("[data-score]"), KEEP = "placetta-lights";
const lit = new Set<string>(); try { if (!PLAY && !FILMED) for (const k of (localStorage.getItem(KEEP) ?? "").split(",")) if (k) lit.add(k); } catch { /* a device that keeps nothing starts at none */ }
/** Where they've asked, and how many lights that was: the Earth they've lit, on this device. */
const MINE = "placetta-places", mine = new Map<string, [number, number, number]>(); try { if (!PLAY && !FILMED) for (const q of JSON.parse(localStorage.getItem(MINE) ?? "[]") as [number, number, number][]) if (Array.isArray(q) && q.length === 3 && q.every(Number.isFinite)) mine.set(`${q[0]},${q[1]}`, q); } catch { /* an Earth with nothing on it yet */ }
function remember(at: [number, number], k: number) { if (FILMED) return; const q: [number, number, number] = [+at[0].toFixed(3), +at[1].toFixed(3), k], id = `${q[0]},${q[1]}`; mine.delete(id); mine.set(id, q); if (mine.size > 60) mine.delete(mine.keys().next().value!); earth?.keep([...mine.values()]); try { if (!PLAY) localStorage.setItem(MINE, JSON.stringify([...mine.values()])); } catch { /* not kept, then */ } }
let flying = 0; const mark_ = (s: string) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
function tally(pulse = true) { if (!score) return; const k = lit.size - flying; score.hidden = k < 1; score.querySelector("b")!.textContent = k.toLocaleString("en-US"); score.title = put(W[PAGE].score, { n: k.toLocaleString("en-US") }); if (pulse && !calm) { const b = score.querySelector<HTMLElement>("b")!; move(260, (v) => { b.style.transform = v < 1 ? `scale(${(1 + .32 * (1 - out(v))).toFixed(3)})` : ""; }); } }
/** One more for the score: it leaves where it landed and is counted when it gets there. */
function collect(l: Landing, id: string, wait = 180) {
  if (lit.has(id)) return; lit.add(id); if (lit.size > 4000) lit.delete(lit.values().next().value!); try { if (!PLAY && !FILMED) localStorage.setItem(KEEP, [...lit].join(",")); } catch { /* not kept, then */ }
  if (!score || calm || !earth) { tally(false); return; } flying++; tally(false); if (score.hidden) { score.hidden = false; score.querySelector("b")!.textContent = "0"; }
  const c = earth.canvas.getBoundingClientRect(), z = score.querySelector("i")!.getBoundingClientRect(), x0 = c.left + l.x * c.width, y0 = c.top + l.y * c.height, x1 = z.left + z.width / 2, y1 = z.top + z.height / 2, mx = (x0 + x1) / 2 + (l.i % 2 ? 90 : -120), my = Math.min(y0, y1) + Math.abs(y1 - y0) * .22, m = el("i", "ak-mote"); m.style.opacity = "0"; document.body.append(m);
  move(360, (k) => { const v = k * k * (3 - 2 * k), a = (1 - v) ** 2, b = 2 * v * (1 - v), d = v * v; m.style.opacity = String(Math.min(1, k * 8) * (1 - Math.max(0, k - .92) * 10)); m.style.transform = `translate(${(a * x0 + b * mx + d * x1).toFixed(1)}px,${(a * y0 + b * my + d * y1).toFixed(1)}px) scale(${(1.25 - .6 * v).toFixed(3)})`; }, wait + l.i * 12, () => { m.remove(); flying--; tally(); sound.play(`coin${l.i % 3}`, 0, .55, .6); });
}
/** The city for this answer, or nothing where there is none to go to: no place yet, or a machine that can't. */
function scene(x: Answer): Scene | null {
  const a = x.a; if (!show_?.city || calm || !x.at || unsaid(a) || a.act === "listed" || !(a.rows.length || a.free || a.no)) return null; const zh = L === "zh", p = a.place ?? { en: "United States", zh: "美国", wide: true }, sign = signOf(p, zh);
  return { n: x.n, key: `${p.en}|${a.place?.cc ?? "US"}|${a.place?.st ?? ""}|${zh ? (trad ? "t" : "s") : ""}`, at: x.at, sign: zh ? T(sign) : sign, kind: kindOf(a.place ?? { en: "Washington" }, x.big), rows: a.rows.map((q) => ({ id: q.id, sure: q.sure })), no: !!a.no, free: !!a.free, picture: a.free ? "@check" : pictureOf(x.kind, a.act, x.n === n ? line_ : "") };
}
/** When each of this question's lights lands, in seconds from now: the flight first, then one after another, on the beat if there is one. */
let due: { n: number; t: number; secs: number; hits: number[] } | null = null;
let downs = 0, planned = 0; type Cue = { secs: number; hits: number[]; cut?: number; tall?: number; per?: number };
function fall(x: Answer, auto: boolean, least = 0) {
  if (!earth) return; const S = scene(x); if (S) { if (due?.n === x.n) return; downs = 0; const score = sound.score() ?? EVEN, p = show_!.play(S, least > score.lead ? { ...score, lead: least, hits: (k) => score.hits(k).map((h) => h + least - score.lead), name: (z) => score.name(z - least + score.lead) + least - score.lead } : score); due = { n: x.n, t: p.t, secs: p.seen, hits: p.hits }; planned = p.sky - C.now() / 1000 + p.t; if (!auto || sound.on) { sound.hush(); sound.round(p, { no: S.no, free: S.free, k: p.hits.length }); } measure(); return; }
  if (show_?.inCity) show_.leave(x.at); downs = 0; const a = x.a, rows = a.free ? [] : a.rows, k = rows.length, cue = (window as unknown as { __cue?: Cue }).__cue, now = C.now() / 1000;
  if (due?.n !== x.n) {   // a new line: how far it is, and when they come
    const away = x.at ? earth.away(x.at) : 0, here = away < .012, tune = !auto && sound.on, score = sound.score() ?? EVEN, secs = cue ? cue.secs : here ? 0 : .38 + Math.min(.5, away * .32), first = cue ? 0 : Math.max(tune ? score.lead : 0, here ? .12 : secs, soonest), gap = k <= 4 ? .148 : k <= 12 ? .074 : Math.max(.04, .89 / k);
    due = { n: x.n, t: now, secs, hits: cue ? cue.hits : tune ? score.hits(k).map((h) => h - score.lead + first) : rows.map((_, i) => first + i * gap) }; if (cue?.cut && x.at) earth.cut(x.at, cue.cut); else if (x.at) { if (secs) earth.fly(x.at, secs); else earth.go(x.at); } else if (!auto) earth.go(null);
    if (!auto) { sound.hush(); if (k) sound.round({ n: x.n, t: now, seen: secs, hits: due.hits, name: 0, sky: 0 }, { no: !!a.no, free: false, k }); }
  }
  const gone = now - due.t, D = due; earth.stand(rows.map((q) => ({ id: q.id, sure: q.sure && !a.no })), { hits: rows.map((_, i) => Math.max(0, (D.hits[i] ?? (D.hits[D.hits.length - 1] ?? D.secs) + (i - D.hits.length + 1) * .06) - gone)), no: !!a.no, ...(cue?.tall ? { tall: cue.tall } : {}) });
}
/** When the first lands, if this page has a planet to land it on. */
const first_ = (): number | undefined => due?.hits[0];
/** How long until the first one is down, and the last. */
const firstly = () => (stepping && due && earth ? Math.max(0, due.hits[0] - (C.now() / 1000 - due.t)) : 0);
const lastly = () => (due && earth ? Math.max(0, (due.hits[due.hits.length - 1] ?? due.secs) - (C.now() / 1000 - due.t)) : 0);

/* ---- the answer */
/** The rest of the site, in the script they're reading. */
const base = () => (R.dataset.site ?? "") + (L === PAGE ? HOME : L === "en" ? "" : trad ? "/zh-hant" : "/zh");
let A: Answer | null = null, L: "en" | "zh" = PAGE, w = W[PAGE], shown = 0, open = "", self = false, sent = false, clearing: Move | undefined; const cards = new Map<string, HTMLLIElement>();
const line = () => (self ? "" : box.value.replace(/\s+/g, " ").trim()), bi = (b?: { en: string; zh: string }) => (!b ? "" : L === "zh" ? T(b.zh) : b.en);
const show = (e: HTMLElement, on: boolean) => { if (e.hidden === !on) return; e.hidden = !on; if (on) e.style.opacity = "0"; if (on) move(260, (k) => { e.style.opacity = String(out(k)); }, e === say ? 0 : firstly() * 1000); };
function roll(to: number, words: (n: number) => string) { const from = shown; shown = to; say.dataset.n = String(to); if (from === to || from === 0 && to < 3) { say.firstElementChild!.textContent = words(to); return; } say.firstElementChild!.textContent = words(Math.max(1, from)); move(Math.min(620, 240 + Math.abs(to - from) * 34), (k) => { if (shown === to) say.firstElementChild!.textContent = words(Math.round(from + (to - from) * out(k))); }); }
const host = (u: string) => { try { return new URL(u).host.replace(/^www\./, ""); } catch { return ""; } }, day = (s: string) => new Date(`${s}T12:00:00Z`).toLocaleDateString(L === "zh" ? "zh-CN" : "en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

let words__: (m: number) => string = String, final = "", settled: Move | undefined, stepping = false, toldOf = -1; const told = $("told");
function punch(k = 1) { const e = say.firstElementChild as HTMLElement; if (calm) return; move(230, (v) => { e.style.transform = v < 1 ? `scale(${(1 + .085 * k * (1 - out(v))).toFixed(4)})` : ""; }); }
/** One is down. */
function landed(l: Landing) { if (!A) return; const k = ++downs, all = !!A.a.no || !!A.a.any || unsaid(A.a) || A.a.act === "listed"; if (stepping) { say.hidden = false; say.style.opacity = "1"; say.firstElementChild!.textContent = all ? final : words__(Math.max(1, k)); punch(l.n === 1 || l.no ? 1.7 : 1); } if (!self && !l.no) { const q = hears_ ? heard_.filter((h) => h.row)[l.i]?.row : A.a.rows[l.i]; if (q) collect(l, mark_(`${q.id}|${A.a.place?.en ?? ""}`)); if (A.at && !l.i) remember(A.at, l.n); } }
function clear(keep = false) { stop(turning); stop(holding); stop(settled); stepping = false; toldOf = -1; due = null; sound.hush(); told.textContent = ""; A = null; shown = 0; open = ""; R.classList.remove("rows"); for (const e of [say, note, act]) e.hidden = true; list.replaceChildren(); cards.clear(); earth?.stand([], { hits: [] }); if (!keep) show_?.leave(at); R.classList.remove("has"); tail(); }
function tail() { const t = !self && A?.a.needs && line() ? w.ghost : ""; ghost.classList.toggle("tail", !!t); if (self) return; ghost.replaceChildren(...(t ? [el("i", "", box.value.replace(/\s+$/, "")), document.createTextNode(t)] : box.value ? [] : [document.createTextNode(W[PAGE].ph)])); if (t && ghost.scrollHeight > box.clientHeight + 6) ghost.replaceChildren(); }
/** It turns on a place they haven't said, and nothing is certain before they do. */
const unsaid = (a: Answer["a"]) => !!a.needs && !a.rows.some((r) => r.sure);
/** One answer on the page. auto: the page typed the line itself, so there is nothing to press yet. */
function paint(x: Answer, auto: boolean) {
  const a = x.a, rows = a.rows, k = rows.length, none = a.act === "none"; stop(clearing); clearing = undefined;
  if (none) { if (auto) return; clearing = later(A ? 500 : 1200, () => { if (n !== x.n) return; clear(); if (line().split(/\s+/).length > 2 || CJK.test(line()) && line().length > 4) { say.firstElementChild!.textContent = w.none; show(say, true); button(null); } }); return; }
  A = x; at = x.at; L = CJK.test(auto ? ghost.textContent! : box.value) ? "zh" : PAGE; w = words_(L); R.classList.add("has");
  const words = (m: number) => (a.no ? w.no : a.free ? w.free : unsaid(a) ? w.where : a.act === "listed" ? w.listed : put(a.any && m > 1 ? w.any : m === 1 ? w.one : w.many, { n: m })); words__ = words; final = words(k); told.textContent = final; say.setAttribute("aria-label", final); say.tabIndex = auto ? 0 : -1; stop(settled);
  // the number goes up with the lights; without them, or for somebody who asked for less motion, it's simply there
  // and if it was already there when the Earth arrived, it stays: a count never goes back to one
  const later_ = !auto && !playing && !!scene(x); stepping = toldOf !== x.n && !!earth && !calm && k > 0 && !a.free && !earth.canvas.hidden && !later_; if (!stepping || a.free || !k) { stepping = false; toldOf = x.n; if (a.no || a.free || !k || unsaid(a)) { shown = 0; say.firstElementChild!.textContent = final; } else roll(k, words); show(say, true); if (!auto && !a.free && !a.no && !unsaid(a) && !later_) { rows.forEach((r, i) => collect({ i, n: k, x: 0, y: 0, sure: r.sure }, mark_(`${r.id}|${a.place?.en ?? ""}`))); if (x.at && k) remember(x.at, k); } } else if (earth!.count < 1 && (due?.n !== x.n || say.hidden)) { say.firstElementChild!.textContent = final; say.hidden = false; say.style.opacity = "0"; }
  if (!auto && earth && !calm && due?.n !== x.n && !later_ && (playing || !x.at || earth.away(x.at) < .012)) fall(x, false); remark(a, auto); if (!auto) { button(x); rowsIn(rows, !!a.no || !!a.free); } else { show(act, false); list.replaceChildren(); cards.clear(); R.classList.remove("rows"); }
  // it turns when the place has settled: "in Aus" is on its way to Austin
  const turn_ = () => { if (!earth) return; if (calm && x.at) earth.jump(x.at); fall(x, auto); wake(); settled = later(lastly() * 1000 + 160, () => { if (A !== x) return; stepping = false; say.firstElementChild!.textContent = final; say.style.opacity = "1"; say.hidden = false; }); }; stop(turning); if (auto || calm || playing || due?.n === x.n) turn_(); else if (later_) { const S = scene(x)!, same = show_!.here(S.key); if (!show_!.inCity) { earth!.stand([], { hits: [] }); earth!.go(x.at); wake(); } turning = later(same ? 260 : 760, turn_); } else turning = later(90, turn_); tail();
}
/** One quiet line under the answer: what it was taken to be, and the way to change that. */
function remark(a: Answer["a"], auto: boolean) {
  note.replaceChildren(); const text = bi(a.no) || bi(a.free) || bi(a.as) || (a.part ? w.part : a.needs && !unsaid(a) ? w.needs : ""); if (text) note.append(el("span", "", text)); if (auto) { show(note, !!text); return; }
  const pick = (label: string, all: [string, string][], now: string, set: (v: string) => void, says = "") => { const l = el("label", "ak-pick"), s = document.createElement("select"), v = el("span", "", says || (all.find((y) => y[0] === now)?.[1] ?? "")); s.setAttribute("aria-label", label); for (const [id, t] of all) s.append(new Option(t, id, false, id === now)); s.addEventListener("change", () => { set(s.value); put_(line()); }); l.append(v, s); note.append(l); };
  if (a.passport) { const names = new Intl.DisplayNames([L === "zh" ? (trad ? "zh-Hant" : "zh-Hans") : "en"], { type: "region" }); pick(w.passL, PASS.map((c): [string, string] => [c, put(w.pass, { c: names.of(c) ?? c })]).sort((p, q) => p[1].localeCompare(q[1])), a.passport, (v) => { passport = v; }, a.free || a.as ? w.passo : ""); }
  else if (a.own) pick(w.ownL, [["new", w.ownnew], ["old", w.ownold]], a.own, (v) => { old = v === "old"; }); show(note, note.childNodes.length > 0);
}
const PASS = "US CN HK TW IN GB CA AU NZ IE DE FR IT ES PT NL BE CH AT SE NO DK FI PL CZ GR RO UA TR RU IL AE SA EG NG KE ZA GH ET MA BR MX AR CL CO PE JP KR SG MY TH VN PH ID PK BD LK NP".split(" ");

/** What there is to do next: one thing. */
function button(x: Answer | null) {
  if (PLAY) { play_(x); return; }
  act.replaceChildren(); if (sent) earth?.yes(false); sent = false; const a = x?.a; if (a && (a.free || a.no || unsaid(a))) { show(act, false); return; }
  const forms = a?.rows.filter((r) => r.form && FILL.has(r.form)).length ?? 0, plan = !!x && x.plan && forms > 0;
  if (plan) { const b = el("a", "ak-btn", forms === 1 ? w.form : w.forms) as HTMLAnchorElement; b.href = `${base()}/plan?kind=${x!.kind}&city=${x!.slug}&forms=1&from=ask${x!.name ? `#n=${encodeURIComponent(x!.name).replace(/%20/g, "+")}` : ""}`; b.addEventListener("click", () => track("ask_forms", { act: a!.act })); act.append(b); }
  else { const b = el("button", "ak-btn", a ? w.odelia : w.ask) as HTMLButtonElement; b.type = "button"; b.addEventListener("click", () => mail(x)); act.append(b); } show(act, true);
}
/** In the demo one button does it all, and Enter presses it: Yes, and everything there is lights up; then the next one. */
function play_(x: Answer | null) {
  const a = x?.a, yes_ = !!a && !a.free && !a.no && !unsaid(a), b = el("button", "ak-btn", yes_ ? w.yes : w.next) as HTMLButtonElement; if (sent) earth?.yes(false); sent = false; b.type = "button"; b.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M16 4.5v5a2.5 2.5 0 0 1-2.5 2.5H4.5m3.4-3.4L4.5 12l3.4 3.4"/></svg>');
  b.addEventListener("click", () => { if (!yes_ || sent) { next(); return; } sent = true; b.firstChild!.textContent = w.next; burst(); if (!show_?.inCity) earth?.go(null); wake(); }); act.replaceChildren(b); act.hidden = true; show(act, true);
}
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16)));
/** Where to write to them: one box, in the button's place. */
function mail(x: Answer | null) {
  const f = document.createElement("form"), i = document.createElement("input"), b = el("button", "ak-btn", w.yes) as HTMLButtonElement, s = el("p", "ak-err"), zh = L === "zh"; f.className = "ak-mail"; f.noValidate = true; i.type = zh ? "text" : "email"; i.name = "email"; i.autocomplete = "email"; i.maxLength = 160; i.placeholder = w.mailph; i.setAttribute("aria-label", w.mail); i.setAttribute("autocapitalize", "off"); i.spellcheck = false; b.type = "submit"; s.setAttribute("role", "status"); f.append(i, b); act.replaceChildren(f, s); i.focus({ preventScroll: true }); i.addEventListener("input", () => { s.textContent = ""; });
  f.addEventListener("submit", async (e) => {
    e.preventDefault(); const v = i.value.trim(), how = /^[^@\s<>"]{1,64}@[^@\s<>"]+\.[a-z]{2,}$/i.test(v) ? "email" : zh && /^[A-Za-z0-9_+-]{5,30}$/.test(v) ? "wechat" : ""; if (!how) { s.textContent = w.bad; i.focus(); return; } b.disabled = true; b.textContent = w.wait; const id = uuid(), a = x?.a;
    const row = { client_id: id, source: "ask", industry: a?.act ?? "none", contact_method: how, email: how === "email" ? v : null, wechat: how === "wechat" ? v : null, page_lang: document.documentElement.lang, market: a?.place?.en.slice(0, 120) ?? null, answers: { via: "ask", line: (heard_.length ? `Heard in ${line()}: ${heard_.map((h) => h.of.en).join(", ")}` : line()).slice(0, 300), of: a?.of, rows: a?.rows.slice(0, 40).map((r) => r.name.en.slice(0, 90)), ...(a?.passport ? { passport: a.passport } : {}), ...(a?.own ? { company: a.own } : {}) }, page_url: (location.origin + location.pathname).slice(0, 500), referrer: document.referrer.slice(0, 500) || null, user_agent: navigator.userAgent.slice(0, 300) };
    try { const r = await fetch(`${LEADS.url}/rest/v1/${LEADS.table}`, { method: "POST", headers: { apikey: LEADS.key, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(row) }); if (!r.ok) throw new Error(String(r.status)); } catch { s.textContent = w.err; b.disabled = false; b.textContent = w.yes; return; }
    void fetch(`${LEADS.url}/functions/v1/intent`, { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lead: id }) }).catch(() => undefined); track("ask_request", { act: a?.act ?? "none" }); done(v);
  });
}
/** Yes. */
function done(v: string) { sent = true; const p = el("p", "ak-done"), q = el("span", "", v); q.setAttribute("translate", "no"); const [a, b] = w.sent.split("{e}"); p.append(a, q, b ?? ""); p.tabIndex = -1; act.replaceChildren(p, el("p", "ak-donep", w.sentp)); p.focus({ preventScroll: true }); burst(); }
/** Yes, seen and heard: every light there is, from here outward. */
function burst() { sound.yes(); if (show_?.inCity) show_.yes(); else earth?.yes(); punch(1.6); stir(); }

function rowsIn(rows: AskRow[], quiet: boolean) {
  const keep = new Set(rows.map((r) => r.id)); if (open && !keep.has(open)) open = ""; for (const [id, e] of cards) if (!keep.has(id) || e.dataset.l !== L) { e.remove(); cards.delete(id); } let fresh = 0;
  for (const r of rows) { let e = cards.get(r.id); if (!e) { e = card(r); cards.set(r.id, e); const x = e, d = due && earth && !calm ? Math.max(0, ((due.hits[rows.indexOf(r)] ?? lastly()) - (C.now() / 1000 - due.t)) * 1000) : Math.min(fresh, 14) * 26; fresh++; x.style.opacity = "0"; move(300, (k) => { const v = out(k); x.style.opacity = String(v); x.style.transform = v < 1 ? `translateY(${((1 - v) * 14).toFixed(2)}px)` : ""; }, d); } list.append(e); }
  list.classList.toggle("quiet", quiet); R.classList.toggle("rows", rows.length > 0); measure(); if (rows.length === 1 && rows[0].says && !open) unfold(rows[0].id);
}
function card(r: AskRow): HTMLLIElement {
  const e = el("li", r.sure ? "" : "ask") as HTMLLIElement, b = el("button", "ak-row") as HTMLButtonElement, t = el("span", "ak-t"), by = el("span", "ak-by", r.sure ? bi(r.by) : put(w.confirm, { by: bi(r.by) })); e.dataset.l = L; b.type = "button"; b.setAttribute("aria-expanded", "false"); t.append(el("b", "", bi(r.name)), by); b.append(el("i", "ak-beam"), t); if (r.fee) b.append(el("span", "ak-fee", bi(r.fee)));
  b.addEventListener("click", () => unfold(open === r.id ? "" : r.id)); for (const [on, id] of [["pointerenter", r.id], ["pointerleave", ""], ["focus", r.id], ["blur", ""]] as const) b.addEventListener(on, () => { (show_ ?? earth)?.touch(id); wake(); }); e.append(b); return e;
}
/** The agency's own words for it, when it's pressed. */
function unfold(id: string) {
  if (open && cards.has(open)) { const e = cards.get(open)!; e.classList.remove("open"); e.querySelector("button")!.setAttribute("aria-expanded", "false"); e.querySelector(".ak-more")?.remove(); } open = id; const e = id ? cards.get(id) : undefined, r = A?.a.rows.find((x) => x.id === id); if (!e || !r) return; e.classList.add("open"); e.querySelector("button")!.setAttribute("aria-expanded", "true");
  const m = el("div", "ak-more"), facts = el("dl"), zh = L === "zh"; if (r.says) { const cut = r.says.length > 340 ? `${r.says.slice(0, r.says.lastIndexOf(" ", 330))} …` : /[.!?。！？”"):;…]$/.test(r.says) ? r.says : `${r.says} …`, q = el("blockquote", "", /^[a-z]/.test(cut) ? `… ${cut}` : cut); q.setAttribute("translate", "no"); if (!CJK.test(r.says)) q.lang = "en"; m.append(q); }
  if (r.url) { const p = el("p", "ak-src"), a = el("a", "", host(r.url)) as HTMLAnchorElement; a.href = r.url; a.target = "_blank"; a.rel = "noopener"; a.setAttribute("translate", "no"); p.append(...(r.read ? [`${put(w.read, { d: day(r.read) })}${zh ? "" : " "}`] : [`${w.site}${zh ? "" : " "}`]), a); m.append(p); }
  if (r.note && !r.says) m.prepend(el("p", "ak-who", bi(r.note))); for (const [k, v] of [["takes", r.takes], ["renews", r.renews]] as const) if (v) { const d = el("div"); d.append(el("dt", "", w[k]), el("dd", "", bi(v))); facts.append(d); } if (facts.childNodes.length) m.append(facts);
  if (r.form && FILL.has(r.form)) { const a = el("a", "ak-fill", w.fill) as HTMLAnchorElement; a.href = `${base()}/plan?form=${r.form}`; m.append(a); } if (!m.childNodes.length) m.append(el("p", "ak-who", put(w.openr, { by: bi(r.by) }))); e.append(m); move(380, (k) => { m.style.opacity = String(out(k)); });
}

/* ---- the line */
let read_ = "", holding: Move | undefined, turning: Move | undefined;
let hashing: Move | undefined, counted: Move | undefined;
function fit() { R.classList.toggle("cjk", CJK.test(box.value)); box.style.height = "0"; box.style.height = `${Math.max(box.scrollHeight, 0)}px`; ghost.style.minHeight = ""; measure(); }
/** The line stays after the #, which no server is ever told. A page opened from a file has no address to change. */
const address = (hash: string) => { try { history.replaceState(null, "", location.pathname + location.search + hash); } catch { /* a file, or a frame */ } };
function typed() {
  if (hearing) { if (/\n/.test(box.value)) box.value = box.value.replace(/\s*\n\s*/g, " "); fit(); stop(turning); const l = line(); if (l) turning = later(520, () => hearIn(l)); return; } if (hears_) unhear();
  if (/\n/.test(box.value)) box.value = box.value.replace(/\s*\n\s*/g, " "); fit(); tail(); const l = line(); stop(hashing); stop(counted); if (!l) { n++; stop(clearing); clear(); at = null; earth?.go(null); wake(); address(""); return; }
  put_(l); hashing = later(700, () => address(`#${encodeURIComponent(l).replace(/%20/g, "+")}`)); counted = later(1800, () => { if (A && A.n === n) track("ask_answer", { act: A.a.act, of: A.a.of, n: A.a.rows.length }); });
}
onSay = (x) => { if (x.n !== n) return; if (hold && playing || hold && due?.n === x.n) { hold(x); return; } if (sent && A && x.a.act === A.a.act) return; if (self && !whole) { early = x; return; }
  // it says what it has when the hand rests, not at every letter ("an AI la" is no plan for Los Angeles), and a town half typed again ("San Franc") stays the town it was a little longer
  stop(holding); const l = line(), go = () => { if (x.n !== n) return; read_ = l; paint(x, self); }; if (self || x.a.act === "none") { go(); return; }
  holding = later(A?.a.place && !x.a.place && l.length > read_.length && l.startsWith(read_) ? 340 : 60, go); };

/* ---- until somebody types, it types for itself */
let turn = 0, script: Move | undefined, early: Answer | null = null, whole = false;
function rest() { if (!self) return; self = false; whole = false; stop(script); n++; stop(clearing); clear(); ghost.classList.remove("auto"); tail(); fit(); }
function type(text: string, i: number, then: () => void, on: (i: number) => void) { ghost.textContent = text.slice(0, i); fitGhost(); on(i); if (i >= text.length) { script = later(160, then); return; } const zh = CJK.test(text) ? 90 : 0; script = later(zh + (text[i] === " " ? 74 : 40 + ((i * 37) % 30)), () => type(text, i + 1, then, on)); }
function wipe(i: number, then: () => void) { const t = ghost.textContent!; ghost.textContent = t.slice(0, i); fitGhost(); if (i <= 0) { script = later(260, then); return; } script = later(13, () => wipe(i - 1, then)); }
function fitGhost() { box.style.height = `${Math.max(ghost.scrollHeight, 0)}px`; measure(); }
function play() {
  const all = W[PAGE].eg, t = all[turn++ % all.length], from = C.now(); early = null; whole = false; put_(t); let off = false;
  type(t, 1, () => { whole = true; if (early) paint(early, true); script = later(show_?.inCity || due && scene(early!) ? Math.max(3600, (planned + 3.4) * 1000 - (C.now() - from)) : 3600, () => { if (turn >= all.length * 2) return; shown = 0; for (const e of [say, note]) e.hidden = true; if (!show_?.inCity) earth?.stand([], { hits: [] }); due = null; wipe(t.length - 1, play); }); }, (i) => { if (off || i < t.length * .4 || !early?.at) return; off = true; at = early.at; const left = (t.length - i) * .055; if (scene(early)) { fall(early, true, left + .35); wake(); return; } fall(early, true); const D = due as typeof due | null; if (D) { for (const b of D.hits.keys()) D.hits[b] = Math.max(D.hits[b], left + b * .1); fall(early, true); } wake(); });
}
function begin() { self = true; ghost.classList.add("auto"); ghost.textContent = ""; script = later(700, play); }

/* ---- the next round: a line that types itself into their box, and is theirs */
let playing = false, turn2 = 0, asking = 0; const LONG = 200;
function round(text: string) {
  unhear();
  rest(); stop(script); playing = true; stop(turning); stop(holding); stop(hashing); clear(true); show_?.drop(); box.value = ""; fit(); tail(); const from = C.now(), chars = [...text], per = (window as unknown as { __cue?: Cue }).__cue?.per ?? Math.max(9, Math.min(24, 480 / chars.length)); put_(text); const mine = n; let shown_ = 0, ans: Answer | null = null, typed_ = false; void engine().catch(() => undefined);
  const both = () => { if (!ans || n !== mine) return; if (typed_) { const x = ans; paint(x, false); playing = false; } };
  hold = (x) => { ans = x; if (typed_) { playing = true; paint(x, false); playing = false; return; } if (due?.n !== x.n && scene(x)) { fall(x, false, Math.max(0, chars.length * per - (C.now() - from)) / 1000 + .2); wake(); return; } if (due?.n !== x.n) { const left = Math.max(0, chars.length * per - (C.now() - from)) / 1000 + .06; due = null; fall(x, false); const late = left - (first_() ?? left); if (x.a.rows.length && late > 0 && !(window as unknown as { __cue?: Cue }).__cue) { sound.hush(); due = null; soonest = left; fall(x, false); soonest = 0; } wake(); } };
  const step = () => { if (n !== mine) return; const k = Math.min(chars.length, Math.floor((C.now() - from) / per)); if (k > shown_) { shown_ = k; box.value = chars.slice(0, k).join(""); fit(); tail(); if (k % 2) sound.key(k >> 1); } if (k < chars.length) script = later(8, step); else { typed_ = true; hashing = later(700, () => address(`#${encodeURIComponent(text).replace(/%20/g, "+")}`)); both(); } }; step();
}
let hold: ((x: Answer) => void) | null = null, soonest = 0;
/** The next line to try. */
function next() { const l = W[PAGE].play; round(l[turn2++ % l.length]); track("ask_next", {}); }
/** A town pressed on the planet: something to do there. */
onTown = (x) => { if (x.id !== asking || !x.town) return; const t = x.town, l = W[PAGE].near, zh = PAGE === "zh"; round(put(l[turn2++ % l.length], { p: t.cc === "US" && t.st ? `${t.en}, ${t.st}` : t.en }).slice(0, LONG)); void zh; };
function pressed(e: MouseEvent) { const t = e.target as Element; if (!earth || t !== earth.canvas && t !== R && !t.classList.contains("ak-in") && !t.classList.contains("ak-sky")) return; if (dragged) { dragged = false; return; } const c = earth.canvas.getBoundingClientRect(); if (show_?.inCity) { if (PLAY && !started) { begun(); return; } if (show_.spark((e.clientX - c.left) / c.width, (e.clientY - c.top) / c.height)) sound.pluck(); return; } const p = earth.under((e.clientX - c.left) / c.width, (e.clientY - c.top) / c.height); if (!p) return; if (PLAY && !started) { begun(); return; } earth.ping(p); wake(); sound.play("press", 0, .7); const id = ++asking; void engine().then(() => { if (worker) worker.postMessage({ near: p, id }); else void inPage()!.near({ near: p, id }).then(onTown); }, () => undefined); }
R.addEventListener("click", pressed);
/* a hand on the city turns it */
let dragged = false; { let from: { x: number; y: number; w: number; t: number; id: number } | null = null; R.addEventListener("pointerdown", (e) => { const t = e.target as Element; dragged = false; if (!show_?.inCity || e.button || t !== earth?.canvas && t !== R && !t.classList.contains("ak-in") && !t.classList.contains("ak-sky")) return; from = { x: e.clientX, y: e.clientY, w: show_.city!.yaw, t: show_.city!.tilt, id: e.pointerId }; }); addEventListener("pointermove", (e) => { if (!from || e.pointerId !== from.id || !show_?.city) return; const dx = e.clientX - from.x, dy = e.clientY - from.y; if (!dragged && Math.hypot(dx, dy) < 7) return; dragged = true; const k = 1.5 / Math.max(500, innerWidth); show_.city.yaw = Math.max(-.62, Math.min(.62, from.w - dx * k)); if (e.pointerType === "mouse") show_.city.tilt = Math.max(-.08, Math.min(.9, from.t + dy * k)); }); for (const n_ of ["pointerup", "pointercancel"]) addEventListener(n_, () => { from = null; }); }
/* ---- listening: what a place sounds like, and what each sound needs there (src/ask/heard.ts). The model is the device's own
   (ask-ear.ts); the page's music stops for it, and starts again with the last light. */
const [EARJS, MODEL, WASM] = (R.dataset.ear ?? "").split(" "), hearB = document.querySelector<HTMLButtonElement>("[data-listen]"), Q = R.querySelector<HTMLElement>("h1 label")!, ASKS = Q.textContent!, SLOTS = 12;
let ear: Ear | null = null, hearing = false, hears_: Heards | null = null, hid = 0, hushed = false, got = 0; const heard_: Heard[] = [];
/** The city this device's clock is set by, until they say another: nobody is asked where they are. */
const clockTown = () => { const z = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "", c = z.split("/").pop()!.replace(/_/g, " "), was: Record<string, string> = { Calcutta: "Mumbai", Saigon: "Ho Chi Minh City", Kiev: "Kyiv", Katmandu: "Kathmandu", Rangoon: "Yangon" }; return !z.includes("/") || /^Etc\//.test(z) || !c ? "San Francisco" : was[c] ?? c; };
/** What it says while it listens: how much of the model has come, then that nothing leaves. */
function tellEar() { if (!hearing) return; note.replaceChildren(el("span", "", got < 0 ? w.deaf : got < 1 ? put(w.getting, { n: Math.round(got * 100) }) : w.private)); if (note.hidden) show(note, true); }
async function listen() {
  if (hearing || !Ear.can) return; track("ask_listen", {}); rest(); playing = false; hold = null; for (const m of [turning, holding, hashing, counted]) stop(m); n++; clear(true); heard_.length = 0; hearing = true; hears_ = null; w = W[PAGE]; L = PAGE; address(""); hushed = sound.on; if (hushed) { sound.stop(); heard(false); }
  R.classList.add("hears"); if (hearB) hearB.hidden = true; Q.textContent = w.here; box.value = clockTown(); fit(); tail(); say.firstElementChild!.textContent = w.hearing; say.hidden = false; say.style.opacity = "1"; act.replaceChildren(); const b = el("button", "ak-btn", w.done) as HTMLButtonElement; b.type = "button"; b.addEventListener("click", heardAll); act.append(b); show(act, true);
  ear ??= new Ear({ worker: EARJS, model: MODEL, wasm: WASM }); ear.onheard = oneHeard; ear.ongot = (k) => { got = k; tellEar(); }; tellEar(); hearIn(line());
  try { await ear.open(); } catch { if (hearing) { quit(); note.replaceChildren(el("span", "", w.deny)); show(note, true); } }
}
/** The place it is listening to: the city goes dark, and waits. */
function hearIn(place: string) { const id = ++hid; void engine().then(() => { if (id !== hid) return; if (worker) worker.postMessage({ here: place, id }); else void inPage()!.hears({ here: place, id }).then(onHeards); }, () => undefined); }
onHeards = (x) => { if (x.id !== hid || !hearing || !x.as) return; hears_ = x; const S = scene(x.as); A = { ...x.as, n, a: { ...x.as.a, act: "heard", rows: [] } }; at = x.as.at; heard_.length = 0; list.replaceChildren(); cards.clear(); say.firstElementChild!.textContent = w.hearing; R.classList.add("has"); downs = 0; if (S && show_) { show_.play({ ...S, n: ++hidden, rows: Array.from({ length: SLOTS }, (_, i) => ({ id: `s${i}`, sure: true })), no: false, free: false, picture: "", waits: true }); measure(); } else if (earth && x.as.at) earth.go(x.as.at); wake(); }; let hidden = -9;
/** Something was heard: its light, its row, and what it's a picture of. */
function oneHeard(id: string) {
  const h = hears_?.heard[id]; if (!hearing || !h || !A || heard_.some((q) => q.id === id || q.row && q.row.id === h.row?.id)) return; heard_.push(h); const rows = heard_.filter((q) => q.row), e = el("li", h.row?.sure ? "" : "ask") as HTMLLIElement;
  if (h.row) { A.a.rows.unshift(h.row); show_?.one((rows.length - 1) % (SLOTS - 1), h.picture); say.firstElementChild!.textContent = put(rows.length === 1 ? w.one : w.many, { n: rows.length }); punch(1.4); const c = card(h.row); cards.set(h.row.id, c); const by = c.querySelector(".ak-by")!; by.textContent = `${put(w.heard, { s: L === "zh" ? bi(h.of) : bi(h.of).replace(/^./, (c) => c.toLowerCase()) })} ${by.textContent}`; list.prepend(c); grow(c); }
  else { const d = el("div", "ak-row"), t = el("span", "ak-t"); d.append(el("i", "ak-beam"), t); t.append(el("b", "", bi(h.of)), el("span", "ak-by", bi(h.free))); e.append(d); list.prepend(e); grow(e); } R.classList.add("rows"); told.textContent = `${bi(h.of)}. ${h.row ? bi(h.row.name) : bi(h.free)}`; stir();
}
const grow = (e: HTMLElement) => { const h = e.offsetHeight; e.style.overflow = "hidden"; move(360, (k) => { const v = out(k); e.style.height = v < 1 ? `${(h * v).toFixed(1)}px` : ""; e.style.opacity = String(v); if (v >= 1) e.style.overflow = ""; }); measure(); };
/** They've heard enough: the rest of the city, its name, and one thing to do about it. */
function heardAll() { if (!hearing) return; hearing = false; ear?.close(); stop(turning); note.hidden = true; if (hushed) { heard(true); void sound.start().then(() => sound.yes()).catch(() => undefined); } const k = heard_.filter((q) => q.row).length; if (!k || !A) { quit(); return; } show_?.done(); measure(); final = put(k === 1 ? w.one : w.many, { n: k }); say.firstElementChild!.textContent = final; punch(1.6); button(A); track("ask_heard", { n: k }); }
/** Nothing came of it: an empty line, and the planet. */
function quit() { unhear(); clear(); box.value = ""; fit(); tail(); }
/** Back to asking. */
function unhear() { if (!hearing && !hears_ && Q.textContent === ASKS) return; hearing = false; hid++; hears_ = null; heard_.length = 0; ear?.close(); if (show_?.city) show_.city.listening = false; R.classList.remove("hears"); Q.textContent = ASKS; if (hearB) hearB.hidden = false; act.hidden = true; }
if (hearB && Ear.can && !PLAY && !UNREAD) { hearB.hidden = false; hearB.addEventListener("click", (e) => { e.stopPropagation(); void listen(); }); }
/* ---- sound: a press turns it on, and another off */
const snd = document.querySelector<HTMLButtonElement>("[data-snd]"), heard = (on: boolean) => { if (snd) { snd.setAttribute("aria-pressed", String(on)); snd.title = W[PAGE].snd; } }; snd?.addEventListener("click", (e) => { e.stopPropagation(); if (sound.on) { sound.stop(); heard(false); } else { heard(true); void sound.start().catch(() => { sound.on = false; heard(false); }); } });
document.querySelector<HTMLButtonElement>("[data-next]")?.addEventListener("click", (e) => { e.stopPropagation(); if (PLAY && !started) begun(); else next(); });
/* ---- the demo in a room: any key */
let started = !PLAY; function begun() { if (started) return; started = true; R.classList.remove("wait"); heard(true); void sound.start().then(() => sound.play("start", 0, .9)).catch(() => undefined); next(); }
/** Enter is the one button, wherever the hand is. */
function entered() { if (playing) return; if (A && !act.hidden) act.querySelector<HTMLElement>(".ak-btn")?.click(); else next(); }
if (PLAY) addEventListener("keydown", (e) => { const f = document.activeElement; if (!started || e.key !== "Enter" || e.isComposing || f === box || f?.classList.contains("ak-row") || f?.classList.contains("ak-snd") || f?.tagName === "A") return; e.preventDefault(); entered(); });
if (PLAY) { R.classList.add("wait"); addEventListener("keydown", (e) => { if (started || e.metaKey || e.ctrlKey || e.altKey || e.key === "Tab" || e.key === "Shift") return; e.preventDefault(); e.stopImmediatePropagation(); begun(); }, true); }

box.addEventListener("input", () => { hold = null; playing = false; stop(script); typed(); }); box.addEventListener("focus", () => { if (PLAY && !started) return; rest(); void engine().catch(() => undefined); }); box.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); if (UNREAD) { if (line()) location.assign(`${base() || "/"}?ask=${encodeURIComponent(line())}`); return; } if (PLAY) { entered(); return; } if (!line()) { next(); return; } if (matchMedia("(pointer: coarse)").matches) box.blur(); else act.querySelector<HTMLElement>(".ak-btn")?.focus({ preventScroll: true }); } });
/** Pressing the page's own answer makes the line theirs. */
say.addEventListener("click", () => { if (!self || !whole) return; const t = ghost.textContent!, x = A; self = false; stop(script); ghost.classList.remove("auto"); box.value = t; ghost.textContent = ""; fit(); if (x) paint({ ...x, n }, false); typed(); });
addEventListener("keydown", (e) => { if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1 || e.key === " " || document.activeElement instanceof HTMLInputElement || document.activeElement instanceof HTMLSelectElement || document.activeElement === box) return; box.focus({ preventScroll: true }); });
const region = (navigator.language.split("-").pop() ?? "").toUpperCase(); passport = PASS.includes(region) ? region : PAGE === "zh" ? "CN" : "";
const given = decodeURIComponent(location.hash.slice(1).replace(/\+/g, " ")).slice(0, 200).trim(); let film = false; try { film = !!(window as unknown as { __film?: boolean }).__film; } catch { /* no film */ }
addEventListener("hashchange", () => { const t = decodeURIComponent(location.hash.slice(1).replace(/\+/g, " ")).slice(0, 200).trim(); if (t && t !== line()) { rest(); box.value = t; typed(); } });
if (given) { box.value = given; typed(); } else if (box.value.trim()) typed(); else { tail(); if (PLAY && !film) { ghost.textContent = matchMedia("(pointer: coarse)").matches ? W[PAGE].tap : W[PAGE].start; ghost.classList.add("ask"); } else if (!calm && !film) begin(); } tally(false); fit(); document.fonts?.ready.then(fit).catch(() => undefined);
const idle = (f: () => void) => ("requestIdleCallback" in window ? requestIdleCallback(f, { timeout: 1200 }) : setTimeout(f, 200)); idle(() => { void world(); if (!given) void engine().catch(() => undefined); });
if (film) Object.assign(window as object, { __page: { show: () => show_, type: (s: string) => { box.value = s; typed(); }, unfold, done, earth: () => earth, answer: () => A, jump: (p: [number, number] | null) => earth?.jump(p), clear: () => { n++; stop(clearing); clear(); box.value = ""; fit(); }, wake, round, next, tally, burst, sound, lit, due: () => due } });
