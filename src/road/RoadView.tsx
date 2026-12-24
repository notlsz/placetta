import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "../ctx";
import { I, Pill } from "../ui";
import type { Store } from "../model";
import { fmtDay } from "../time";
import { COMPANY_COLORS } from "../companyColors";
import { locate } from "../geo/places";
import { put, seedOf, type V3 } from "./mesh";
import { build, type Town } from "./town";
import { pictures, renderer, type Part, type Renderer } from "./gl";
import { sheet } from "./indoor";
import { storeLight } from "./light";
import { OPEN, WHOLE, brief, layoutOf, type Spot } from "./parts";
import { P, shopOf } from "./shop";
import { above, arrive, beside, go as walk, grow, growing, grown, moving, settled, shot, step, viewOf, type Growing, type Visit } from "./visit";
import { placeOf } from "./where";
import type { Gate, Road } from "./road";

/* A store on its way to opening, as a place you can stand in (shop.ts), on its own street (place.ts, town.ts), in the
   light it's in right now, drawn by the browser itself (gl.ts). Every license is where it lives: the sign over the
   door, the kitchen, the hood, a frame on the wall (parts.ts). What is approved is solid. What isn't is still a drawing,
   in the color of whoever has it. One tap shows opening day, with all of it real and the lamps lit. An open store's year
   is the same room, with the papers that run out in it.

   The words, the buttons and the bar of segments under it are HTML, so it reads and works the same without the picture:
   where WebGL2 is missing or a computer has no graphics card, nothing is lost but the show. It costs nothing to run: no
   map service is asked and there is no key. Standing still, it is drawn a few dozen times, each through another point of
   the lens, gets as clear as a photograph, and then isn't drawn again. */

/** Whose move it is, as a drawing's ink: the color it has on the screen at any hour. */
const INK: Record<Gate["state"], V3> = { done: [.12, .3, .9], you: [.98, .41, .012], agency: [.1, .28, 1.1], odelia: [.1, .28, 1.1], later: [.08, .13, .24] };
const LEFT = new Set("GB IE JP HK MO AU NZ IN SG MY TH ID ZA KE UG TZ PK BD LK CY MT JM TT MU NP BN ZM ZW BW NA MZ".split(" "));
/** The way out, as that country's sign says it. */
const EXIT: Record<string, string> = { FR: "SORTIE", BE: "SORTIE", ES: "SALIDA", MX: "SALIDA", AR: "SALIDA", CO: "SALIDA", CL: "SALIDA", PE: "SALIDA", DE: "AUSGANG", AT: "AUSGANG", CH: "AUSGANG", IT: "USCITA", PT: "SAÍDA", BR: "SAÍDA", NL: "UIT", CN: "安全出口", HK: "出口 EXIT", MO: "出口", TW: "出口", JP: "非常口", KR: "비상구", TR: "ÇIKIŞ", VN: "LỐI RA" };
/** Whose move it is, in words. */
const TURN: Record<Exclude<Gate["state"], "later">, [string, string]> = { done: ["Approved", "已批准"], you: ["Your turn", "轮到您"], agency: ["In review", "审核中"], odelia: ["In progress", "办理中"] };
const stillPage = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const breath = (ms = 0) => new Promise<void>(r => setTimeout(r, ms));
/** A browser that draws on the processor, with no graphics card. */
const byHand = (gl: WebGL2RenderingContext | null) => { const x = gl?.getExtension("WEBGL_debug_renderer_info"), n = gl && x ? String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) : ""; return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(n); };
/** No graphics card: a picture took it four or five seconds, for a minute, and while it drew nothing on the page could be
 *  pressed (docs/LESSONS.md, 2026-12-24). It gets the words and the bar, which say all of it. Asked once, before anything is
 *  built. A check that needs the picture's own buttons on such a machine asks for it: <html data-road="hand">, or "full". */
let none: boolean | undefined;
const noCard = () => {
  if (document.documentElement.dataset.road) return false;
  if (none === undefined) { try { const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true }); none = !gl || byHand(gl); gl?.getExtension("WEBGL_lose_context")?.loseContext(); } catch { none = true; } }
  return none;
};

export default function RoadView({ store, road, onOpen, onAsk }: { store: Store; road: Road; onOpen?: (app: string) => void; onAsk?: (say: string) => void }) {
  const { b, ws, lang, cloud } = useApp(), zh = lang === "zh";
  const n = road.gates.length, opening = road.kind === "opening", [at, setAt] = useState(Math.min(road.at, n)), [whole, setWhole] = useState(true), [soon, setSoon] = useState(false), [plain, setPlain] = useState(noCard), [where, setWhere] = useState<{ street?: string; real: boolean } | null>(null);
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), pins = useRef<(HTMLButtonElement | null)[]>([]), shopPin = useRef<HTMLSpanElement>(null);
  const states = road.gates.map(g => g.state).join(), names = road.gates.map(g => b(g.name) + (opening ? "" : b(g.line))).join("|"), brandName = b(ws.business) || b(store.name), layout = useMemo(() => layoutOf(road), [states, names, road.kind]); // eslint-disable-line react-hooks/exhaustive-deps
  // at the last step it is opening day, whatever today is
  const day = !opening || soon || at === n, spot = useMemo((): Spot => (whole ? WHOLE : at < n ? layout.places[at]?.spot ?? WHOLE : OPEN), [whole, at, n, layout]);
  const live = useRef<{ go(s: Spot): void; show(l: typeof layout, day: boolean): void } | null>(null), want = useRef({ spot, layout, day, at, whole }); want.current = { spot, layout, day, at, whole }; // eslint-disable-line react-hooks/refs
  const cc = useMemo(() => locate(store.address)?.cc, [store.address]), signed = !!cloud, end = road.end ? fmtDay(road.end, lang) : "", sceneKey = `${store.id}|${store.address}|${names}|${brandName}|${lang}|${end}`;

  useEffect(() => { live.current?.go(spot); }, [spot]);
  useEffect(() => { live.current?.show(layout, day); }, [layout, day]);

  useEffect(() => {
    const el = box.current, cv = canvas.current; if (!el || !cv || plain) return;
    const full = document.documentElement.dataset.road === "full"; let calm = stillPage();
    // the store is built the first time it comes into view, never for a page nobody scrolls
    let town: Town | null = null, r: Renderer | null = null, began = false, gone = false, raf = 0, last = 0, seen = false, awake = 0, held: number | null = null, v: Visit | null = null, odd = false, litAt = 0, hand = false, sharp = 1, quick = 1, slow = 0, wasGoing = false, fresh = true, g: Growing = settled([]), by = want.current.spot.by, was = by;
    const LAMPS = 63, aspect = () => (cv.clientWidth || 16) / (cv.clientHeight || 10), view = (s: Spot) => viewOf(s, aspect());
    // which parts are real, as numbers; and in what order they turn: the way the licenses finish
    const goal = (l: typeof layout, all: boolean) => { const to = Array<number>(64).fill(1); for (const [i, p] of l.parts) to[i] = all || p.real ? 1 : 0; to[LAMPS] = all || l.parts.get(P.build)?.real ? 1 : 0; return to; }, order = (l: typeof layout) => { const o = Array<number>(64).fill(0); l.places.forEach((p, i) => { o[p.part] = i; }); return o; };
    const size = () => { if (!r) return; const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; const dpr = Math.min(2, devicePixelRatio || 1), most = Math.min(1, Math.sqrt(2_600_000 / (w * h * dpr * dpr))); r.size(w, h, dpr * most * sharp); };
    const draw = (going: boolean) => {
      if (!r || !town || !v) return; const t = town, w = cv.clientWidth, h = cv.clientHeight, now = want.current; if (!w || !h) return; const s = shot(v, t), parts = new Map<number, Part>(), L = now.layout.parts;
      for (const [i, p] of L) parts.set(i, { show: p.show, real: Math.round(grown(g, i) * 250) / 250, tint: INK[p.state], edge: !opening && p.state === "you" });
      r.draw({ ...s, lens: s.near > .5 && !hand ? Math.max(.0035, Math.min(.011, s.focus * .0024)) : 0, time: calm ? 3 : v.time, going, odelia: beside(v, by, was, w / h, calm, t), parts, lit: Math.round(grown(g, LAMPS) * 250) / 250, alive: true, lean: quick < .85, reach: 260, bright: 1 + .45 * s.inside });
      el.dataset.where = s.inside > .5 ? "in" : "out";
      // each license's name where it lives, once you stand still: whichever is next first, and never one over another
      const still = v.t >= 1, wide = now.whole || now.at === n, taken: [number, number, number][] = [], base = { ...t.shop, y: .15 }, show = (e: HTMLElement | null, p: V3, name: boolean) => {
        if (!e) return; const q = r!.at(put(base, ...p)); if (!still || !q || !name || q.x < 0 || q.x > w || q.y < 6 || q.y > h - 24) { e.style.opacity = "0"; e.style.visibility = "hidden"; return; }
        const long = e.offsetWidth, x = Math.max(long / 2 + 8, Math.min(w - long / 2 - 8, q.x)), home = Math.max(92, Math.min(h - 62, q.y)), free = (at: number) => at >= 88 && at <= h - 58 && !taken.some(([tx, ty, tw]) => Math.abs(tx - x) < (tw + long) / 2 + 6 && Math.abs(ty - at) < 34), y = [0, -34, 34, -68, 68].map(d => home + d).find(free); if (y === undefined) { e.style.opacity = "0"; e.style.visibility = "hidden"; return; }
        taken.push([x, y, long]); e.style.visibility = "visible"; e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`; e.style.opacity = "1";
      };
      const rank = road.gates.map((_, i) => i).sort((x, y) => Number(y === now.at) - Number(x === now.at) || x - y); for (const i of rank) { const x = road.gates[i], waits = opening ? x.state !== "done" : x.days <= 90; show(pins.current[i], now.layout.places[i].spot.tag, wide && waits && !(now.day && opening)); } show(shopPin.current, OPEN.tag, now.at === n && !now.whole);
    };
    const tick = (now: number) => {
      raf = 0; if (!seen || !r || !v) return; const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now; v = step(v, dt, held); const turns = growing(g); if (turns) g = { ...g, t: g.t + dt }; const going = moving(v) || held !== null || turns;
      // a machine that can't keep up draws the moving picture smaller; standing still, everyone gets the whole one
      if (going && wasGoing && dt > 0) { slow = slow * .85 + dt * .15; if (slow > .03 && quick > .5) { quick = Math.max(.5, quick * .8); slow = .016; } } const w = going ? quick : 1; if (w !== sharp && going === wasGoing) { sharp = w; size(); } wasGoing = going;
      const alive = !calm && now < awake; odd = !odd; if (going || fresh || !r.settled() || (alive && odd)) { fresh = false; draw(going); }
      if (going || !r.settled() || alive) raf = requestAnimationFrame(tick); else last = 0;
    };
    const wake = () => { awake = performance.now() + 30_000; if (r && Date.now() - litAt > 240_000) { litAt = Date.now(); r.light(new Date()); fresh = true; } if (!raf && seen && r) { last = 0; raf = requestAnimationFrame(tick); } };
    const goTo = (s: Spot) => { was = by; by = s.by; if (!v) return; fresh = true; v = calm ? { ...arrive(view(s)), time: v.time } : walk(v, view(s)); wake(); }, show = (l: typeof layout, all: boolean) => { const to = goal(l, all); g = calm || !g.to.length ? settled(to) : to.every((x, i) => x === g.to[i]) ? g : grow(g, to, order(l)); fresh = true; wake(); };
    const fail = (e?: Event) => { e?.preventDefault(); if (!gone) setPlain(true); };
    const begin = async () => {
      if (began) return; began = true;
      try {
        const place = await placeOf(store, signed ? a => import("../cloud/api").then(m => m.streetOf(a)) : undefined); if (gone) return;
        const steps = build(place, { seed: seedOf(store.id), cc, left: LEFT.has(cc ?? ""), month: new Date().getMonth() + 1, brand: COMPANY_COLORS[0], name: brandName }); let s = steps.next(); while (!s.done) { await breath(); if (gone) return; s = steps.next(); } town = s.value;
        const face = getComputedStyle(document.body).fontFamily || "sans-serif", small = cv.clientWidth < 600, drawn = pictures(town, face, small); let q = drawn.next(); while (!q.done) { await breath(); if (gone) return; q = drawn.next(); }
        const l = want.current.layout, shop = shopOf(COMPANY_COLORS[0], /^(US|CA|MX)$/.test(cc ?? "US")); await breath(); if (gone) return;
        const gate = (i: number) => road.gates[i], agency = (x: Gate) => { const a = ws.apps.find(y => y.id === x.app)?.agency; return a ? b(a) : ""; };
        const words = sheet({ name: brandName, frames: l.frames.map(i => (i === undefined ? undefined : { title: b(gate(i).name), from: agency(gate(i)), line: opening ? brandName : b(gate(i).line) })), files: l.files.map(i => b(gate(i).name).replace(/^Employer Identification Number$/i, "EIN")), door: opening ? (end ? (zh ? `开业\n${end}` : `Opens\n${end}`) : brandName) : zh ? "营业中" : "Open", exit: EXIT[cc ?? ""] ?? "EXIT" }, face, small); let k = words.next(); while (!k.done) { await breath(); if (gone) return; k = words.next(); }
        const lit = await storeLight(shop.kit.mark()); if (gone) return;
        r = renderer(cv, town, q.value, { lat: place.lat, lon: place.lon, inside: { shop, sheet: k.value, ...lit } }); if (!r) return fail();
        hand = !full && byHand(cv.getContext("webgl2")); if (hand) { calm = true; r.looks = 6; sharp = quick = .62; } litAt = Date.now(); r.light(new Date()); g = settled(goal(want.current.layout, want.current.day)); v = arrive(calm ? view(want.current.spot) : above(town.shop.side, town.shop.room)); if (!calm) v = walk(v, view(want.current.spot)); size();
        while (!r.ready()) { await breath(40); if (gone) return; } setWhere({ street: town.street, real: town.real }); el.dataset.ready = "true"; wake();
      } catch (e) { console.error("[placetta] store", e); fail(); }
    };
    const io = new IntersectionObserver(x => { seen = x.some(y => y.isIntersecting); if (seen) { void begin(); wake(); } else if (raf) { cancelAnimationFrame(raf); raf = 0; last = 0; } }, { rootMargin: "60px" }); io.observe(cv);
    let shape = 0; const ro = new ResizeObserver(() => { size(); const a = aspect(); if (v && shape && Math.abs(a - shape) > .02 && v.t >= 1) v = { ...arrive(view(want.current.spot)), time: v.time }; shape = a; wake(); }); ro.observe(cv);
    // a finger or the mouse turns the view a little and lets go; up and down stays the page's own scroll
    let from = 0; const down = (e: PointerEvent) => { if (calm || !v) return; from = e.clientX; held = v.turn; const base = v.turn; cv.setPointerCapture?.(e.pointerId); const move = (m: PointerEvent) => { held = Math.max(-.6, Math.min(.6, base + (m.clientX - from) / Math.max(320, el.clientWidth) * 1.6)); wake(); }, up = () => { held = null; wake(); cv.removeEventListener("pointermove", move); cv.removeEventListener("pointerup", up); cv.removeEventListener("pointercancel", up); }; cv.addEventListener("pointermove", move); cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); };
    cv.addEventListener("pointerdown", down); cv.addEventListener("webglcontextlost", fail); el.addEventListener("pointerenter", wake);
    live.current = { go: goTo, show };
    return () => { gone = true; live.current = null; io.disconnect(); ro.disconnect(); if (raf) cancelAnimationFrame(raf); cv.removeEventListener("pointerdown", down); cv.removeEventListener("webglcontextlost", fail); el.removeEventListener("pointerenter", wake); r?.free(); r = null; };
    // the store is built again only when what it is changes; a license approved while you look turns real where it stands
  }, [sceneKey, plain, cc, signed]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = useCallback((i: number) => { setWhole(false); setAt(Math.max(0, Math.min(n, i))); }, [n]);
  const g = road.gates[at], done = road.gates.filter(x => x.state === "done").length;
  const total = opening ? (zh ? `${n} 项中 ${done} 项已批准` : `${done} of ${n} approved`) : (zh ? `未来一年 ${n} 项到期` : `${n} due in the next year`);
  // at the front: what is still between it and its doors, counted, never "all done" before it is
  const left_ = n - done, title = g ? b(g.name) : !opening ? (zh ? "再往前，一年之内没有到期的了。" : "Nothing else runs out within the year.") : !left_ ? (zh ? "都已批准，可以开业。" : "Everything is approved. Open the doors.") : (zh ? `还差 ${left_} 项就能开业。` : `${left_} more approval${left_ === 1 ? "" : "s"} before the doors open.`);
  // whose turn it is, and how long it still takes: beside the word, so the line under the name stays one line
  const label = (x: Gate, i: number) => x.state === "done" ? TURN.done[zh ? 1 : 0] : `${i === road.at ? (opening ? (zh ? "下一项" : "Next") : (zh ? "下一个到期" : "Next to run out")) : opening && x.state !== "later" ? TURN[x.state][zh ? 1 : 0] : (zh ? "再往后" : "Later on")}${opening && x.days > 0 ? (zh ? `，大约还要 ${x.days} 天` : `, about ${x.days} day${x.days === 1 ? "" : "s"} to go`) : ""}`;
  // how to read the picture, in a line, and only while there is something in it to read
  const key = opening ? (left_ > 0 && !day ? (zh ? "实物是已批准的，线稿是还没批的" : "Solid is approved. A drawing isn't yet.") : "") : road.gates.some(x => x.state === "you") ? (zh ? "描了边的，30 天内到期" : "Outlined: runs out within 30 days.") : "";
  const say = (x: Gate) => `${b(x.name)}. ${b(x.line)}`;
  return (
    <div className="rd" ref={box} data-plain={plain || undefined}>
      <div className="rd-now">
        <div className="rd-tx">
          <div className="rd-say" aria-live="polite">
            <p className="rd-k" data-state={g?.state ?? "done"}>{g ? label(g, at) : b(store.name)}</p>
            <h3 className="rd-t">{title}</h3>
            {g && <p className="rd-line">{b(g.line)}</p>}
          </div>
          {/* every license's words in the same place, unseen: the tallest sets the height, so going from one to the next never moves the picture */}
          {road.gates.map((x, i) => <div key={x.id} className="rd-say rd-room" aria-hidden="true"><p className="rd-k">{label(x, i)}</p><p className="rd-t">{b(x.name)}</p><p className="rd-line">{b(x.line)}</p></div>)}
        </div>
        {g && !g.app && g.state === "you" && onAsk && <Pill kind="ink" onClick={() => onAsk(zh ? `请处理这件事：${b(store.name)}，${b(g.name)}${b(g.line)}` : `Take care of this: ${b(store.name)}, ${b(g.name)}. ${b(g.line)}.`)}>{zh ? "交给 Odelia" : "Hand to Odelia"}</Pill>}
        {g?.app && onOpen && <Pill kind={g.state === "you" ? "ink" : undefined} onClick={() => onOpen(g.app!)}>{g.state === "you" ? (zh ? "现在处理" : "Take care of it") : (zh ? "打开这项" : "Open it")}</Pill>}
      </div>
      {!plain && <div className="rd-stage"><canvas ref={canvas} aria-hidden="true" />
        {road.gates.map((x, i) => <button key={x.id} type="button" ref={e => { pins.current[i] = e; }} className="rd-pin" data-state={x.state} aria-label={say(x)} tabIndex={-1} onClick={() => go(i)}><span>{brief(b(x.name))}</span></button>)}
        <span className="rd-pin rd-shop" ref={shopPin} aria-hidden="true"><span>{opening && end ? (zh ? `${end} 开业` : `Opens ${end}`) : b(store.name)}</span></span>
        <div className="rd-over">
          {!whole && <button type="button" className="rd-back" onClick={() => setWhole(true)}>{zh ? "看整间店" : "Whole store"}</button>}
          {opening && left_ > 0 && <div className="rd-day" role="group" aria-label={zh ? "看哪一天" : "Which day to show"}><button type="button" aria-pressed={!day} onClick={() => { setSoon(false); if (at === n) { setAt(Math.min(road.at, n - 1)); setWhole(true); } }}>{zh ? "今天" : "Today"}</button><button type="button" aria-pressed={day} onClick={() => setSoon(true)}>{zh ? "开业那天" : "Opening day"}</button></div>}
        </div>
        {where && <span className="rd-at"><span className="rd-street">{where.real ? where.street : zh ? "填上门店地址，就能看到它自己的街道" : "Add the store's address to see its own street"}</span>{key && <span className="rd-key">{key}</span>}</span>}
        {where?.real && <a className="rd-from" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" title={zh ? "街道和楼房的形状来自开放地图，店铺里外是画的" : "The streets and the shapes of the buildings are real, from the open map. The store and the building fronts are drawn."}>© OpenStreetMap, OpenMapTiles</a>}
      </div>}
      <div className="rd-foot">
        <button type="button" className="rd-step" aria-label={zh ? "上一项" : "Previous license"} disabled={at <= 0} onClick={() => go(at - 1)}><I.chevR /></button>
        <div className="rd-bar" role="group" aria-label={total}>
          {road.gates.map((x, i) => <button key={x.id} type="button" className="rd-seg" data-state={x.state} aria-pressed={i === at} aria-label={say(x)} title={b(x.name)} onClick={() => go(i)}><i /></button>)}
        </div>
        <button type="button" className="rd-step next" aria-label={zh ? "下一项" : "Next license"} disabled={at >= n && !whole} onClick={() => go(whole && at < n ? at : at + 1)}><I.chevR /></button>
        <span className="rd-total">{total}</span>
      </div>
    </div>
  );
}
