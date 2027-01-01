import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useApp } from "../ctx";
import type { Store } from "../model";
import { cityOf } from "../smart";
import { brief, layoutOf, type View } from "./parts";
import { lookAt, type Box } from "./look";
import { little, marksOf, stage, thingAt, warm, type Scene, type Stage } from "./stage";
import { goodDays } from "./days";
import { before, newlyReal, opensOn } from "./room";
import { poster, send } from "./poster";
import { daysFromNow, fmtDay, fmtMonth } from "../time";
import { B } from "../model";
import type { Road } from "./road";
import "./room.css";

/* Home, standing in the store (src/Desk.tsx puts the desk in front of it). The camera comes in from the street on the first
   visit of a day, and after that it is wherever the thing on the desk lives: a health permit at the counter, a sign permit
   under the sign. What is approved is there; the rest is drawn. After dark the same store has its lamps on. When something
   has been approved since the owner was last here, it comes out of its drawing in front of them.

   Everything it says is in the desk's own words; the pictures are for the eye and hidden from a reader. It is the same
   stage as Step inside on Stores (stage.ts): pictures the browser moves, and nothing at all while it stands still. */

const calm = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
/** A connection that says it is slow, or a person who asked for less: the store as it is, without the walk. */
const light = () => { const c = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection; return !!c?.saveData || /(^|-)2g|3g/.test(c?.effectiveType ?? ""); };
const WHOLE: Box = [.02, .06, .98, .9], AT: Record<View, Box> = { whole: WHOLE, front: [.02, .02, .98, .94], till: [.02, .04, .98, .92], staff: [.02, .06, .98, .94], kitchen: [.02, .04, .98, .94], wall: [.02, .05, .98, .9], open: [.02, .06, .98, .92] };
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } }, keep = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode: it lasts for this visit */ } };
/** The language they chose, where the app itself is in English: a Japanese or Korean reader has a calendar of their own. */
const speaks = () => { try { return localStorage.getItem("placetta-speak") || "en"; } catch { return "en"; } };
export type Came = { app: string; name: string; at: readonly [number, number] };

export default function HomeRoom({ store, road, at, dark, hold = false, onCame, onLine, lined, beside }: { store: Store; road: Road; /** the license on the desk */ at?: string; dark: boolean; /** today's page still hangs on the door */ hold?: boolean; /** something approved since the last visit has just become real */ onCame?: (c: Came | null) => void; /** the line outside: start one, or look at it */ onLine?: () => void; lined?: boolean; /** stands beside the two days to look at */ beside?: ReactNode }) {
  const { b, ws, lang, openApp, updateStore } = useApp(), zh = lang === "zh";
  const host = useRef<HTMLDivElement>(null), tip = useRef<HTMLSpanElement>(null), st = useRef<Stage | null>(null), here = useRef<{ view: View; layout: ReturnType<typeof layoutOf> } | null>(null), [ready, setReady] = useState(false), [plain, setPlain] = useState(false);
  const opening = road.kind === "opening", states = road.gates.map(g => `${g.id}:${g.state}`).join(), brandName = b(ws.business) || b(store.name);
  const layout = useMemo(() => layoutOf(road), [states, road.kind]); // eslint-disable-line react-hooks/exhaustive-deps
  const i = road.gates.findIndex(g => g.app === at), place = i < 0 ? null : layout.places[i] ?? null;
  const words = useCallback((l: ReturnType<typeof layoutOf>) => { const from = (g: Road["gates"][number]) => { const a = ws.apps.find(y => y.id === g.app)?.agency; return a ? b(a) : ""; }; return { name: brandName, papers: l.frames.map(f => { const g = road.gates[f[0]]; return g ? { title: b(g.name), from: from(g), line: opening ? brandName : b(g.line) } : null; }) }; }, [brandName, opening, states]); // eslint-disable-line react-hooks/exhaustive-deps
  const scene = useCallback(async (v: View, p: typeof place, l = layout): Promise<Scene> => { const m = await marksOf(v); return { view: v, box: p && p.view === v ? lookAt(p, m, AT[v]) : AT[v], most: p && p.view === v ? Math.min(p.near, 1.2) : 1.04, day: { parts: l.parts, all: false, outline: !opening }, words: words(l), night: dark }; }, [layout, opening, words, dark]);

  const want = useRef({ place, layout, scene }); want.current = { place, layout, scene }; // eslint-disable-line react-hooks/refs
  const arrive = useCallback(async (how: "walk" | "turn" | "cut") => { const s = st.current, w = want.current; if (!s) return; const v = w.place?.view ?? "whole"; here.current = { view: v, layout: w.layout }; await s.go(await w.scene(v, w.place), how); }, []);

  // in from the street once a day; then what came in while they were away; then where the work is
  const run = useRef(0), held = useRef(hold); held.current = hold; // eslint-disable-line react-hooks/refs
  useEffect(() => {
    const el = host.current; if (!el || plain) return; const s = st.current = stage(el, calm), mine = ++run.current, on = () => run.current === mine;
    void (async () => {
      try {
        const small = little(el), today = new Date().toDateString(), key = `placetta-in-${store.id}`, had = `placetta-real-${store.id}`, seen = (() => { try { return JSON.parse(read(had) ?? "null") as string[] | null; } catch { return null; } })(), came = newlyReal(road, seen), past = layoutOf(before(road, came));
        const first = want.current.place?.view ?? "whole", walk = !calm() && !light() && (held.current || read(key) !== today) && opening;
        if (walk) {
          // the front comes first and is shown as soon as it is there; the rest follows it in, and whatever is late is left out
          const [front, whole] = [warm("front", small, { parts: past.parts, all: false, outline: false }, dark), warm("whole", small, { parts: past.parts, all: false, outline: false }, dark)];
          await Promise.race([front, whole]); if (!on()) return; const out = await Promise.race([front.then(() => true), wait(900).then(() => false)]); if (!on()) return;
          if (out) { await s.go(await want.current.scene("front", null, past), "cut"); setReady(true); await Promise.all([whole, wait(1250)]); if (!on()) return; while (held.current) { await wait(90); if (!on()) return; } }
          keep(key, today); while (held.current) { await wait(90); if (!on()) return; }
        }
        if (came.length && !calm()) {
          for (const id of came.slice(-3)) {
            const g = road.gates.findIndex(x => x.id === id), p = layout.places[g]; if (g < 0 || !p) continue; const rest = came.slice(came.indexOf(id)), was = layoutOf(before(road, rest)), now = layoutOf(before(road, rest.slice(1))), m = await marksOf(p.view), b4 = m.parts[p.part]?.box, mid: readonly [number, number] = b4 ? [(b4[0] + b4[2]) / 2, (b4[1] + b4[3]) / 2] : [.5, .5];
            await Promise.all([warm(p.view, small, { parts: was.parts, all: false, outline: false }, dark)]); if (!on()) return; await s.go(await want.current.scene(p.view, p, was), "walk"); setReady(true); await wait(950); if (!on()) return;
            await s.become(await want.current.scene(p.view, p, now), mid); here.current = { view: p.view, layout: now }; onCame?.({ app: road.gates[g].app ?? id, name: b(road.gates[g].name), at: mid }); await wait(came.length > 1 ? 2300 : 3600); if (!on()) return;
          }
        }
        keep(had, JSON.stringify(road.gates.filter(g => g.state === "done").map(g => g.id)));
        await warm(first, small, { parts: want.current.layout.parts, all: false, outline: !opening }, dark); if (!on()) return; await arrive("walk"); setReady(true);
      } catch (e) { console.error("[placetta] home store", e); if (on()) setPlain(true); }
    })();
    const ro = new ResizeObserver(() => { s.size(); }); ro.observe(el);
    return () => { run.current++; ro.disconnect(); s.free(); if (st.current === s) st.current = null; here.current = null; };
  }, [store.id, dark, plain]); // eslint-disable-line react-hooks/exhaustive-deps
  /** One tap and it is opening day: everything here comes out of its drawing, and then the front, with the name lit over the door. */
  const [soon, setSoon] = useState(false), [made, setMade] = useState<"" | "busy" | "saved" | string>(""), left = road.gates.some(g => g.state !== "done"), ahead = opening && left;
  const all = async (v: View, p: typeof place = null): Promise<Scene> => { const s = await want.current.scene(v, p); return { ...s, day: { ...s.day, all: true, outline: false } }; };
  const look = (on: boolean) => {
    if (on === soon) return; setSoon(on); setMade(""); const s = st.current, h = here.current, mine = ++run.current; if (!s) return;
    if (!on) { void arrive("walk").catch(() => setPlain(true)); return; }
    void (async () => { const v = h?.view ?? "whole", el = host.current!, small = little(el), day = { parts: layout.parts, all: true, outline: false }; void warm("front", small, day, dark).catch(() => undefined); await warm(v, small, day, dark); if (run.current !== mine) return; await s.become(await all(v, want.current.place), [.5, .5], 1900); here.current = { view: v, layout }; await wait(calm() ? 0 : 1750); if (run.current !== mine) return; await s.go(await all("front"), "walk"); here.current = { view: "front", layout }; })().catch(() => setPlain(true));
  };
  const end = opensOn(store, road), picked = !!store.openDay && end === store.openDay, long = (d: string) => new Date(d + "T12:00:00").toLocaleDateString(zh ? "zh-CN" : "en-US", { weekday: "long", month: "long", day: "numeric" });
  // the day itself is the owner's to pick, from the ones that come after the permits are due in (days.ts)
  const days = useMemo(() => { if (!soon) return []; const t = daysFromNow(0), from = road.end && road.end > t ? road.end : t; return goodDays(from, zh ? "zh" : speaks()); }, [soon, road.end, zh]);
  const choose = (d: string) => { setMade(""); updateStore(store.id, s => ({ ...s, openDay: s.openDay === d ? undefined : d }), { action: B("Opening day picked", "选定开业日"), object: store.name, detail: B(fmtDay(d, "en"), fmtDay(d, "zh")) }); };
  const where = cityOf(store.address ?? "") ?? "", when = picked ? (zh ? `${long(end!)}开业` : `Opening ${long(end!)}`) : road.end ? (zh ? `预计 ${fmtMonth(road.end, lang).replace(/^\d+年/, "")}开业` : `Opening in ${fmtMonth(road.end, lang).split(" ")[0]}`) : zh ? "即将开业" : "Opening soon";
  const save = async () => { if (made === "busy") return; setMade("busy"); try { const pic = await poster({ name: brandName, when, where, lang: zh ? "zh" : "en", night: dark }), did = await send(pic, `${brandName} ${zh ? "开业那天" : "opening day"}`); setMade(did === "show" ? URL.createObjectURL(pic) : did === "no" ? "" : "saved"); } catch (e) { console.error("[placetta] opening day picture", e); setMade(""); } };

  // the next thing on the desk, or news about one: walk there, or let the picture turn where it is
  const was = useRef({ place, layout }); useEffect(() => { const w = was.current; was.current = { place, layout }; if (!here.current || (w.place === place && w.layout === layout)) return; run.current++; setSoon(false); void arrive((place?.view ?? "whole") === here.current.view ? "turn" : "walk").catch(() => setPlain(true)); }, [place, layout, arrive]);

  /** The license of whatever is under this point of the picture. */
  const under = async (e: { clientX: number; clientY: number }) => { const el = host.current, s = st.current, h = here.current; if (!el || !s || !h || soon) return null; const r = el.getBoundingClientRect(), part = await thingAt(h.view, s.frame(), e.clientX - r.left, e.clientY - r.top); if (part === null) return null; const all = road.gates.filter((_, k) => layout.places[k]?.part === part); return all.find(g => g.state !== "done") ?? all[0] ?? null; };
  const over = (e: React.PointerEvent<HTMLDivElement>) => { if (e.pointerType !== "mouse") return; const el = e.currentTarget, t = tip.current, at = { clientX: e.clientX, clientY: e.clientY }, r = el.getBoundingClientRect(); void under(at).then(g => { el.style.cursor = g?.app ? "pointer" : ""; if (!t) return; t.style.opacity = g ? "1" : "0"; if (!g) return; t.textContent = `${brief(b(g.name))}${zh ? "，" : ", "}${g.state === "done" ? (zh ? "已批准" : "approved") : g.state === "you" ? (zh ? "等您处理" : "needs you") : g.state === "agency" ? (zh ? "机构审核中" : "with the agency") : g.state === "odelia" ? (zh ? "Odelia 办理中" : "Odelia is on it") : (zh ? "稍后" : "later")}`; t.style.transform = `translate(${Math.round(Math.min(r.width - 24 - t.offsetWidth / 2, Math.max(24 + t.offsetWidth / 2, at.clientX - r.left)))}px, ${Math.round(Math.max(48, at.clientY - r.top - 18))}px) translate(-50%, -100%)`; }); };
  if (plain) return null;
  return <>
    <div className="dk-room" data-backdrop="" data-ready={ready || undefined} data-night={dark || undefined} data-soon={soon || undefined} aria-hidden="true">
      <div className="rm-host" ref={host} onPointerMove={over} onPointerLeave={() => { if (tip.current) tip.current.style.opacity = "0"; }} onClick={e => { void under(e).then(g => { if (g?.app) openApp(g.app); }); }} />
      <span className="rm-tip" ref={tip} />
      <span className="rm-from">{zh ? "效果图" : "A rendering"}</span>
    </div>
    {(beside || (ahead && ready)) && <div className="rm-top">{ahead && ready && <div className="rd-day rm-day" role="group" aria-label={zh ? "看哪一天" : "Which day to show"}>
      <button type="button" aria-pressed={!soon} onClick={() => look(false)}>{zh ? "今天" : "Today"}</button>
      <button type="button" aria-pressed={soon} data-track="home_opening_day" onPointerEnter={() => { const el = host.current; if (el) void warm("front", little(el), { parts: layout.parts, all: true, outline: false }, dark).catch(() => undefined); }} onClick={() => look(true)}>{zh ? "开业那天" : "Opening day"}</button>
    </div>}{beside}</div>}
    {soon && <div className="rm-soon">
      <h2>{brandName}</h2>
      <p>{!where ? when : zh ? `${where}，${when}` : `${when} in ${where}`}</p>
      {days.length > 0 && <div className="rm-days" role="group" aria-label={zh ? "选哪天开业" : "Pick the day"}>
        {days.map(d => <button key={d.day} type="button" aria-pressed={store.openDay === d.day} data-track="home_pick_day" onClick={() => choose(d.day)}><b>{zh ? fmtDay(d.day, lang) : new Date(d.day + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</b>{(d.say || zh) && <small>{zh && <>{new Date(d.day + "T12:00:00").toLocaleDateString("zh-CN", { weekday: "short" })}，</>}{d.old && <span>{d.old}，</span>}{d.say}</small>}</button>)}
      </div>}
      {road.end && <p className="rm-due">{zh ? `许可预计 ${fmtDay(road.end, lang)}前后办齐。${days.some(d => d.best) ? "开日、成日、满日是老黄历上宜开市的日子。" : ""}` : `Your permits are due in around ${fmtDay(road.end, lang)}. These are the weekends after it.`}</p>}
      <div className="rm-acts"><button type="button" className="sbtn" disabled={made === "busy"} data-track="home_opening_picture" onClick={() => void save()}>{made === "busy" ? (zh ? "正在制作" : "Making it") : made === "saved" ? (zh ? "已保存" : "Saved") : zh ? "发这张图" : "Send this picture"}</button>
      {onLine && !lined && <button type="button" className="sbtn rm-two" data-track="home_line_start" onClick={onLine}>{zh ? "让客人先排队" : "Start a line outside"}</button>}</div>
    </div>}
    {made.startsWith("blob:") && <div className="rm-hold" role="dialog" aria-modal="true" aria-label={zh ? "长按保存图片" : "Hold the picture to save it"} onClick={() => { URL.revokeObjectURL(made); setMade(""); }}><p>{zh ? "长按保存图片" : "Hold the picture to save it"}</p><img src={made} alt="" /><button type="button" className="sbtn">{zh ? "关闭" : "Close"}</button></div>}
  </>;
}
