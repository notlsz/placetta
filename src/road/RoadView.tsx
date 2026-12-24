import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "../ctx";
import { I, Pill } from "../ui";
import type { Store } from "../model";
import { fmtDay } from "../time";
import { brief, layoutOf, type View } from "./parts";
import { hang, lookAt, tagOf, type Box, type Frame } from "./look";
import { little, marksOf, picture, stage, thingAt, warm, type Scene, type Stage } from "./stage";
import { hasStreet, placeOf, streetOf, type Shot, type Where } from "./where";
import type { Gate, Road } from "./road";

/* A store on its way to opening, in photographs. What is approved is there: the counter, the kitchen, the sign over the
   door. What isn't yet is a drawing of it on the bare room, in the color of whoever has it. One tap shows opening day.
   An open store's year is the same room, with a line around what runs out soon. Its street is a photograph too, taken
   there by somebody (where.ts), and the room was photographed once by a light simulator (scripts/store-photo/), so the
   browser only ever shows pictures: nothing is drawn while you look, and standing still costs nothing (stage.ts).

   The words, the buttons and the bar of segments under it are HTML, so it reads and works the same without a picture. */

/** Whose move it is, in words. */
const TURN: Record<Exclude<Gate["state"], "later">, [string, string]> = { done: ["Approved", "已批准"], you: ["Your turn", "轮到您"], agency: ["In review", "审核中"], odelia: ["In progress", "办理中"] };
const stillPage = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
/** The piece of each photograph worth seeing when nothing in it is asked for. */
const HOME: Record<View, Box> = { whole: [.02, .1, .98, .86], front: [.02, .02, .98, .94], till: [.02, .04, .98, .92], staff: [.02, .06, .98, .94], kitchen: [.02, .04, .98, .94], wall: [.02, .05, .98, .9], open: [.02, .06, .98, .92] };
/** Which photograph of its street a store's owner picked, on this device. */
const kept = (id: string) => { try { return Math.max(0, Math.trunc(Number(localStorage.getItem(`placetta-street-${id}`)) || 0)); } catch { return 0; } }, keep = (id: string, i: number) => { try { localStorage.setItem(`placetta-street-${id}`, String(i)); } catch { /* private mode: it lasts for this visit */ } };
/** A photograph of the street in the size this screen can show. */
const fine = (x: Shot, el: HTMLElement | null) => (el && little(el) ? x.mid ?? x.src : x.src);
/** Stores already walked into on this visit: nobody is led in from the street twice. */
const walked = new Set<string>();

export default function RoadView({ store, road, onOpen, onAsk }: { store: Store; road: Road; onOpen?: (app: string) => void; onAsk?: (say: string) => void }) {
  const { b, ws, lang, cloud } = useApp(), zh = lang === "zh";
  const n = road.gates.length, opening = road.kind === "opening", [at, setAt] = useState(Math.min(road.at, n)), [whole, setWhole] = useState(true), [soon, setSoon] = useState(false), [plain, setPlain] = useState(false), [where, setWhere] = useState<Where | null | undefined>(undefined), [out, setOut] = useState(false), [pick, setPick] = useState(() => kept(store.id)), [ready, setReady] = useState(false), [seen, setSeen] = useState(false), [dream, setDream] = useState(false), [begun, setBegun] = useState(false);
  const host = useRef<HTMLDivElement>(null), tags = useRef<HTMLDivElement>(null), pins = useRef<(HTMLButtonElement | null)[]>([]);
  const states = road.gates.map(g => g.state).join(), names = road.gates.map(g => b(g.name) + b(g.line)).join("|"), brandName = b(ws.business) || b(store.name), signed = !!cloud, end = road.end ? fmtDay(road.end, lang) : "";
  const layout = useMemo(() => layoutOf(road), [states, names, road.kind]); // eslint-disable-line react-hooks/exhaustive-deps
  // its street: a photograph somebody took there, or its block from the air; which of them, if there are several, is one tap away
  const seenFrom = useMemo(() => (where ? [...where.shots, ...(where.air ? [where.air] : [])] : []), [where]), shot: Shot | undefined = where?.shots.length ? where.shots[pick % where.shots.length] : undefined, view1 = seenFrom.length ? seenFrom[pick % seenFrom.length] : undefined;
  // at the last step it is opening day, whatever today is
  const day = !opening || soon || at === n, place = whole ? null : layout.places[at] ?? null, view: View = whole ? "whole" : place?.view ?? "open";
  const words = useMemo(() => { const from = (g: Gate) => { const a = ws.apps.find(y => y.id === g.app)?.agency; return a ? b(a) : ""; }; return { name: brandName, papers: layout.frames.map(l => { const g = road.gates[l[0]]; return g ? { title: b(g.name), from: from(g), line: opening ? brandName : b(g.line) } : null; }) }; }, [brandName, layout, opening]); // eslint-disable-line react-hooks/exhaustive-deps
  const scene = useCallback(async (v: View, all: boolean, p = place): Promise<Scene> => { const m = await marksOf(v); return { view: v, box: p && p.view === v ? lookAt(p, m, HOME[v]) : HOME[v], most: p && p.view === v ? p.near : 1.06, day: { parts: layout.parts, all, outline: !opening }, words, behind: shot && { ...shot, src: fine(shot, host.current) } }; }, [layout, words, opening, place, shot]);
  const st = useRef<Stage | null>(null), want = useRef({ scene, view, day, out: out ? view1 : undefined, at, whole }), here = useRef(false), step = useRef(0); want.current = { scene, view, day, out: out ? view1 : undefined, at, whole }; // eslint-disable-line react-hooks/refs

  /** Each license's name where it lives, once the picture stands still: whichever is next first, never one over another. */
  const label = useCallback(async (f: Frame | null) => {
    const el = host.current, now = want.current; if (!el) return; const hide = (e: HTMLElement | null) => { if (e) { e.style.opacity = "0"; e.style.visibility = "hidden"; } }; pins.current.forEach(hide);
    if (!f || !now.whole || now.out || (now.day && opening)) return; const m = await marksOf("whole"), W = 1640, H = 1080;
    const spots = road.gates.map((g, i) => { const p = layout.places[i], waits = opening ? g.state !== "done" : g.days <= 90, t = waits && p ? tagOf(p, m) : null; if (!t) return null; const x = f.x + t[0] * W * f.k, y = f.y + t[1] * H * f.k; return x > 4 && x < el.clientWidth - 4 && y < el.clientHeight - 20 && y > -40 ? [x, y] as const : null; });
    hang(spots, pins.current.map(e => e?.offsetWidth ?? 0), el.clientWidth, el.clientHeight, now.at).forEach((p, i) => { const e = pins.current[i]; if (!e || !p) return; e.style.transform = `translate(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px) translate(-50%, -100%)`; e.style.visibility = "visible"; e.style.opacity = "1"; });
  }, [layout, road, opening]);

  /** What is asked for now, on the stage. */
  const show = useCallback(async (how?: "cut" | "walk" | "turn") => {
    const s = st.current, w = want.current; if (!s) return; void label(null);
    try { if (w.out) { await s.photo(fine(w.out, host.current), [.02, .02, .98, .98], 1.04, w.out.w, w.out.h, 560); return; } const f = await s.go(await w.scene(w.view, w.day), how); if (f) { setTimeout(() => { if (st.current === s) void label(s.frame()); }, stillPage() ? 0 : 420); } }
    catch (e) { console.error("[placetta] store", e); setPlain(true); }
  }, [label]);

  // the store's own street, asked for once the store is looked at. The store doesn't wait for it: a street nobody has looked for yet can take ten seconds
  useEffect(() => { if (!seen) return; let off = false; const late = setTimeout(() => { if (!off) setBegun(true); }, 900); void placeOf(store, signed ? a => import("../cloud/api").then(m => m.streetOf(a)) : undefined).then(w => { if (!off) { setWhere(w); setBegun(true); } }); return () => { off = true; clearTimeout(late); }; }, [seen, store.id, store.address, signed]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const el = host.current; if (!el || plain) return; const io = new IntersectionObserver(x => { if (x.some(y => y.isIntersecting)) { setSeen(true); io.disconnect(); } }, { rootMargin: "120px" }); io.observe(el); return () => io.disconnect(); }, [plain]);
  // in from the street, once: the block from the air, the street, the store on its opening day, then today
  useEffect(() => {
    const el = host.current; if (!el || !begun || plain) return;
    const s = st.current = stage(el, stillPage), mine = ++step.current, on = () => step.current === mine && !here.current; here.current = false; setDream(false); const small = little(el);
    void (async () => {
      try {
        const store_ = warm("whole", small, { parts: layout.parts, all: false, outline: !opening }), shots = [where?.air, where?.shots[0]].filter(x => !!x), lead = !walked.has(store.id) && !stillPage() && shots.length > 0;
        // the first picture is whichever is here first. The street is shown while the store is on its way; one that is late is left out, never waited for
        if (lead) { walked.add(store.id); const got = new Set<Shot>(), come = shots.map(x => picture(fine(x, el)).then(() => { got.add(x); }, () => wait(9000))); await Promise.race([...come, store_.then(() => wait(250))]);
          let shown = 0; for (const [i, x] of shots.entries()) { if (!got.has(x) && shown) await Promise.race([come[i], wait(600)]); if (!on()) return; if (!got.has(x)) continue; const top = x === where?.air; await s.photo(fine(x, el), top ? [.3, .3, .7, .7] : [.04, .04, .96, .96], top ? 1.5 : 1.08, x.w, x.h, shown++ ? 640 : 1); setReady(true); await wait(top ? 850 : 1150); } }
        await store_; if (!on()) return; const waits = [...layout.parts.values()].some(p => p.show && !p.real);
        if (lead && opening && waits && !want.current.day) { setDream(true); await s.go(await want.current.scene("whole", true, null), "walk"); setReady(true); await wait(1700); setDream(false); if (!on()) return; }
        here.current = true; await move.current("turn"); setReady(true);
      } catch (e) { console.error("[placetta] store", e); setPlain(true); }
    })();
    const ro = new ResizeObserver(() => { const f = s.size(); if (here.current) void label(f); }); ro.observe(el);
    return () => { step.current++; ro.disconnect(); s.free(); if (st.current === s) st.current = null; };
  }, [begun, plain, store.id]); // eslint-disable-line react-hooks/exhaustive-deps
  // whatever is touched after that is where you are; news that changes nothing in the picture moves nothing in it
  const first = useRef(true), move = useRef(show); move.current = show; useEffect(() => { if (first.current) { first.current = false; return; } if (!st.current) return; here.current = true; void move.current(); }, [view, place, day, out, pick, layout, words, view === "open" && shot]); // eslint-disable-line react-hooks/refs
  // the next place's pictures, before anyone asks
  useEffect(() => { if (!ready || plain) return; const next = layout.places[whole ? Math.min(at, n - 1) : at + 1]?.view ?? "open", t = setTimeout(() => void warm(next, !!host.current && little(host.current), { parts: layout.parts, all: day, outline: !opening }).catch(() => undefined), 900); return () => clearTimeout(t); }, [ready, plain, at, whole, day, layout, n, opening]);

  const go = useCallback((i: number) => { setOut(false); setWhole(false); setAt(Math.max(0, Math.min(n, i))); }, [n]);
  /** The license of whatever is at this point of the picture. */
  const at_ = async (e: { clientX: number; clientY: number }) => { const el = host.current, s = st.current; if (!el || !s || out || !here.current) return -1; const r = el.getBoundingClientRect(), part = await thingAt(want.current.view, s.frame(), e.clientX - r.left, e.clientY - r.top); if (part === null) return -1; const all = road.gates.map((g, i) => ({ g, i })).filter(x => layout.places[x.i]?.part === part); return (all.find(x => x.g.state !== "done") ?? all[0])?.i ?? -1; };
  // touch a thing and you are at its license; slide the picture along where the screen is narrower than it is. Up and down stays the page's own scroll
  const slid = useRef(0), press = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget, x0 = e.clientX, id = e.pointerId; let last = x0, gone = 0; slid.current = 0; const move = (m: PointerEvent) => { if (m.pointerId !== id) return; if (Math.abs(m.clientX - x0) > 7) { slid.current = 1; if (!el.hasPointerCapture(id)) el.setPointerCapture(id); } if (slid.current) { gone += st.current?.pan(m.clientX - last) ?? 0; if (tags.current) tags.current.style.transform = `translateX(${gone}px)`; } last = m.clientX; };
    const up = () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); if (slid.current && st.current) { if (tags.current) tags.current.style.transform = ""; void label(st.current.frame()); } }; el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  };
  const g = road.gates[at], done = road.gates.filter(x => x.state === "done").length;
  const total = opening ? (zh ? `${n} 项中 ${done} 项已批准` : `${done} of ${n} approved`) : (zh ? `未来一年 ${n} 项到期` : `${n} due in the next year`);
  // at the front: what is still between it and its doors, counted, never "all done" before it is
  const left_ = n - done, title = g ? b(g.name) : !opening ? (zh ? "再往前，一年之内没有到期的了。" : "Nothing else runs out within the year.") : !left_ ? (zh ? "都已批准，可以开业。" : "Everything is approved. Open the doors.") : (zh ? `还差 ${left_} 项就能开业。` : `${left_} more approval${left_ === 1 ? "" : "s"} before the doors open.`);
  // whose turn it is, and how long it still takes: beside the word, so the line under the name stays one line
  const turn = (x: Gate, i: number) => x.state === "done" ? TURN.done[zh ? 1 : 0] : `${i === road.at ? (opening ? (zh ? "下一项" : "Next") : (zh ? "下一个到期" : "Next to run out")) : opening && x.state !== "later" ? TURN[x.state][zh ? 1 : 0] : (zh ? "再往后" : "Later on")}${opening && x.days > 0 ? (zh ? `，大约还要 ${x.days} 天` : `, about ${x.days} day${x.days === 1 ? "" : "s"} to go`) : ""}`;
  // how to read the picture, in a line, and only while there is something in it to read
  const key = out || dream ? "" : opening && at === n && !whole && end ? (zh ? `预计 ${end} 开业` : `Opens ${end}`) : opening ? (left_ > 0 && !day ? (zh ? "照片里有的是已批准的，线稿是还没批的" : "In the photo: approved. Drawn: not yet.") : "") : road.gates.some(x => x.state === "you") ? (zh ? "描了边的，30 天内到期" : "Outlined: runs out within 30 days.") : "";
  const say = (x: Gate) => `${b(x.name)}. ${b(x.line)}`, street = hasStreet(store.address ?? "") ? streetOf(store.address) : "", credit = (x: Shot) => `${x.by}${x.license ? `, ${x.license}` : ""}`;
  return (
    <div className="rd" data-plain={plain || undefined} data-ready={ready || undefined}>
      <div className="rd-now">
        <div className="rd-tx">
          <div className="rd-say" aria-live="polite">
            <p className="rd-k" data-state={g?.state ?? "done"}>{g ? turn(g, at) : b(store.name)}</p>
            <h3 className="rd-t">{title}</h3>
            {g && <p className="rd-line">{b(g.line)}</p>}
          </div>
          {/* every license's words in the same place, unseen: the tallest sets the height, so going from one to the next never moves the picture */}
          {road.gates.map((x, i) => <div key={x.id} className="rd-say rd-room" aria-hidden="true"><p className="rd-k">{turn(x, i)}</p><p className="rd-t">{b(x.name)}</p><p className="rd-line">{b(x.line)}</p></div>)}
        </div>
        {g && !g.app && g.state === "you" && onAsk && <Pill kind="ink" onClick={() => onAsk(zh ? `请处理这件事：${b(store.name)}，${b(g.name)}${b(g.line)}` : `Take care of this: ${b(store.name)}, ${b(g.name)}. ${b(g.line)}.`)}>{zh ? "交给 Odelia" : "Hand to Odelia"}</Pill>}
        {g?.app && onOpen && <Pill kind={g.state === "you" ? "ink" : undefined} onClick={() => onOpen(g.app!)}>{g.state === "you" ? (zh ? "现在处理" : "Take care of it") : (zh ? "打开这项" : "Open it")}</Pill>}
      </div>
      {!plain && <div className="rd-stage">
        <div className="rd-host" ref={host} aria-hidden="true" onPointerDown={press} onPointerMove={e => { if (e.pointerType === "mouse" && !e.buttons) { const el = e.currentTarget; void at_(e).then(i => { el.style.cursor = i < 0 ? "" : "pointer"; }); } }} onClick={e => { if (!slid.current) void at_(e).then(i => { if (i >= 0) go(i); }); }} />
        <div className="rd-tags" ref={tags}>{road.gates.map((x, i) => <button key={x.id} type="button" ref={e => { pins.current[i] = e; }} className="rd-pin" data-state={x.state} aria-label={say(x)} tabIndex={-1} onClick={() => go(i)}><span>{brief(b(x.name))}</span></button>)}</div>
        <div className="rd-over">
          {(!whole || out) && <button type="button" className="rd-back" onClick={() => { setOut(false); setWhole(true); }}>{zh ? "看整间店" : "Whole store"}</button>}
          {opening && left_ > 0 && !out && <div className="rd-day" role="group" aria-label={zh ? "看哪一天" : "Which day to show"}><button type="button" aria-pressed={!day && !dream} onClick={() => { setSoon(false); if (at === n) { setAt(Math.min(road.at, n - 1)); setWhole(true); } }}>{zh ? "今天" : "Today"}</button><button type="button" aria-pressed={day || dream} onClick={() => setSoon(true)}>{zh ? "开业那天" : "Opening day"}</button></div>}
        </div>
        <div className="rd-at">
          {view1 && !out && <button type="button" className="rd-see" onClick={() => setOut(true)} aria-label={zh ? `看${street}的照片` : `See ${street}`}><img src={view1.thumb ?? view1.src} alt="" decoding="async" /></button>}
          <span className="rd-tell"><span className="rd-street">{street || (zh ? "填上门店地址，就能看到它自己的街道" : "Add the store's address to see its own street")}</span>{key && <span className="rd-key">{key}</span>}</span>
          {out && seenFrom.length > 1 && <button type="button" className="rd-back" onClick={() => { const i = (pick + 1) % seenFrom.length; setPick(i); keep(store.id, i); }}>{zh ? "换一张照片" : "Another photo"}</button>}
        </div>
        <span className="rd-from">{!out && <span>{zh ? "店内为效果图" : "The room is a rendering"}</span>}{view1 && (out || shot) && <a href={view1.link} target="_blank" rel="noreferrer" title={zh ? "已缩小显示，原图和使用条款见链接" : "Shown smaller than it was taken. The original and its terms are at the link."}>{zh ? `照片：${credit(out ? view1 : shot!)}` : `${view1.license || !out ? "Street photo" : "Photo"}: ${credit(out ? view1 : shot!)}`}</a>}</span>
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
