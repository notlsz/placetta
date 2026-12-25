import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { appPdf, linesOf, pdfFile, placedLines } from "./forms/fill";
import { MAPS } from "./forms/maps";
import type { OpenSheet } from "./forms/render";
import { formById } from "./forms/registry";
import { BY_HAND } from "./guard";
import { isBlank } from "./core";
import { camera, inkOf, inOrder, lookAt, mainPage, spotsFor, type Area, type Ink, type Measure, type Spot } from "./sheet";
import { STILLS } from "./stills";
import { CloudSvg } from "./CloudSvg";
import { XMAS } from "./season";
import type { Lang } from "./i18n";
import "./sheet.css";

/* The agency's own form on the screen, being written on: the blank page as its PDF draws it, and over it every answer
   where the code that fills the real PDF puts it (src/sheet.ts), as it's typed. What Odelia writes, she writes in front
   of you: her cloud goes from box to box and the letters follow. What you type is just there. Touch a box and it's yours.
   Every form opened stays open while the app is, so coming back to one shows it at once. */

const open = new Map<string, Promise<OpenSheet>>();
/** The blank form, opened once (and tried again after a failure). */
export function sheetOf(official: string): Promise<OpenSheet> {
  let p = open.get(official);
  if (!p) {
    const read = async (): Promise<OpenSheet> => {
      const file = pdfFile(official);
      if (!file) throw new Error("no pdf");
      const [bytes, r] = await Promise.all([appPdf(file), import("./forms/render")]);
      if (!bytes) throw new Error("no pdf");
      return r.openSheet(bytes);
    }, still = STILLS[official];
    // a form drawn ahead shows its picture; its other pages, and a picture that won't load, are read from the PDF
    p = !still ? read() : still().then((s): OpenSheet => {
      let whole: Promise<OpenSheet> | null = null;
      const pdf = async (n: number, scale: number) => (await (whole ??= read())).page(n, scale);
      return { geo: s.geo, page: (n, scale) => (n === s.page ? picture(s.url).catch(() => pdf(n, scale)) : pdf(n, scale)) };
    }, read);
    p.catch(() => open.delete(official));
    open.set(official, p);
  }
  return p;
}
const picture = (url: string) => new Promise<HTMLElement>((ok, no) => { const i = new Image(); i.decoding = "async"; i.alt = ""; i.onload = () => ok(i); i.onerror = () => no(new Error("no picture")); i.src = url; });
export function useSheet(official: string | undefined): { sheet: OpenSheet | null; failed: boolean } {
  const [s, set] = useState<{ of?: string; sheet: OpenSheet | null; failed: boolean }>({ sheet: null, failed: false });
  useEffect(() => {
    if (!official) return;
    let live = true;
    sheetOf(official).then(sheet => { if (live) set({ of: official, sheet, failed: false }); }, () => { if (live) set({ of: official, sheet: null, failed: true }); });
    return () => { live = false; };
  }, [official]);
  return s.of === official ? s : { sheet: null, failed: false };
}

let pen: CanvasRenderingContext2D | null = null;
/** How wide a run of letters is in the hand they're written in. */
export const measure: Measure = (t, size) => { pen ??= document.createElement("canvas").getContext("2d"); if (!pen) return t.length * size * .5; pen.font = "500 100px Helvetica, Arial, sans-serif"; return pen.measureText(t).width * size / 100; };

/** What each answer writes, without the lines the owner writes by hand. */
export const onPaper = (official: string, values: Record<string, string>) => linesOf(official, Object.fromEntries(Object.entries(values).filter(([, v]) => !isBlank(v) && !BY_HAND.test(v))));
/** Where every line of this form is, worked out once for each form. */
const spots = new Map<string, Map<string, Area>>(), mains = new Map<string, number>();
/** The page the form is known by (California's LLC-1 has a cover sheet in front of it). */
export function mainOf(official: string, sheet: OpenSheet): number {
  let n = mains.get(official);
  if (n == null) {
    const form = formById(official), placed = placedLines(official);
    n = sheet.geo.pages.length < 2 ? 0 : mainPage((form?.fields ?? []).filter(f => placed.has(f.id)).map(f => ({ cover: /^cover\b/i.test(f.line ?? ""), pages: spotsFor({ id: f.id, label: f.label.en, options: f.options }, MAPS[official]?.boxes[f.id], v => linesOf(official, { [f.id]: v }), sheet.geo).map(r => r.page) })));
    mains.set(official, n);
  }
  return n;
}
export function spotsOf(official: string, sheet: OpenSheet): Map<string, Area> {
  let m = spots.get(official);
  if (!m) {
    m = new Map();
    const form = formById(official), placed = placedLines(official), main = mainOf(official, sheet);
    for (const f of form?.fields ?? []) if (placed.has(f.id)) { const a = lookAt({ id: f.id, label: f.label.en, options: f.options }, MAPS[official]?.boxes[f.id], v => linesOf(official, { [f.id]: v }), sheet.geo, main); if (a) m.set(f.id, a); }
    spots.set(official, m);
  }
  return m;
}

/** What's left to the owner's pen, marked the way a clerk marks it: a highlighter over each box, and the words where the
 *  box has room for them (never over the form's own print). */
const pens = new Map<string, Spot[]>();
function handsOn(official: string, sheet: OpenSheet, values: Record<string, string>): { id: string; r: Spot }[] {
  const form = formById(official);
  return Object.entries(values).filter(([, v]) => BY_HAND.test(v)).flatMap(([id]) => {
    const k = `${official}.${id}`, f = form?.fields.find(x => x.id === id);
    if (f && !pens.has(k)) pens.set(k, placedLines(official).has(id) ? spotsFor({ id, label: f.label.en, options: f.options }, MAPS[official]?.boxes[id], v => linesOf(official, { [id]: v }), sheet.geo) : []);
    return (pens.get(k) ?? []).map(r => ({ id, r }));
  });
}
const Hand = ({ r, lang }: { r: Spot; lang: Lang }) => <em className={"sv-hand" + (r.tick ? " tick" : "") + (r.h > 26 ? " tall" : "")} style={{ left: r.x, top: r.y, width: r.w, height: r.h }}>{!r.tick && r.w >= (lang === "zh" ? 44 : 66) && r.h >= 7.5 && (lang === "zh" ? "签字时手写" : "you, when you sign")}</em>;

const reduced = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
/** One page's picture, drawn once at the closest the camera comes and kept while it's the same page. */
function Page({ sheet, n, scale, onDrawn }: { sheet: OpenSheet; n: number; scale: number; onDrawn: () => void }) {
  const at = useRef<HTMLDivElement>(null), done = useRef(onDrawn);
  done.current = onDrawn;
  useEffect(() => {
    let live = true;
    sheet.page(n, scale).then(c => { if (!live || !at.current) return; c.setAttribute("aria-hidden", "true"); at.current.replaceChildren(c); done.current(); }, () => undefined);
    return () => { live = false; };
  }, [sheet, n, scale]);
  return <div ref={at} className="sv-pic" />;
}

const TICK = "M1.1 4.4 3.5 6.9 8 1.4";
/** One run of letters, or a tick, where it goes. */
function Written({ i, late, took }: { i: Ink; late?: number; took?: number }) {
  const st = { left: i.x, "--late": late != null ? `${late}ms` : undefined, "--took": took != null ? `${took}ms` : undefined, "--n": i.t ? Math.max(2, i.t.length) : 1 } as CSSProperties;
  const c = late != null ? " new" : "";
  if (!i.t) { const s = Math.min(i.w, i.h, 11); return <svg className={"sv-tick" + c} viewBox="0 0 9 8" style={{ ...st, left: i.x + (i.w - s) / 2, top: i.y + (i.h - s) / 2, width: s, height: s }}><path d={TICK} /></svg>; }
  const size = i.s ?? 10, top = i.y - size;
  if (i.comb) return <span className={"sv-ink sv-comb" + c} style={{ ...st, top, width: i.w, fontSize: size }}>{[...i.t].map((x, k) => <b key={k} style={{ width: i.w / i.comb! }}>{x}</b>)}</span>;
  return <span className={"sv-ink" + c} style={{ ...st, top, fontSize: size }}>{i.t}</span>;
}

export type SheetViewProps = {
  official: string; values: Record<string, string>; lang: Lang;
  /** The form's name, for a screen reader: what's on it is said in words beside it. */
  label: string;
  /** The line being asked or answered: lit, and where the camera looks. */
  focus?: string | null;
  how?: "whole" | "wide" | "close";
  /** Touch a line on the paper to answer it. */
  onPick?: (id: string) => void;
  /** What's on it when it first shows is written in front of you, line by line, by Odelia. */
  live?: boolean;
  onWritten?: () => void;
  /** Shown in place of the page while it opens, and when it can't. */
  fallback?: ReactNode;
  className?: string;
};

/** Odelia writes about this fast: a line in a fifth of a second to half of one, all of it within three. */
const LINE = (t?: string) => (t ? Math.min(460, 140 + t.length * 13) : 150), GAP = 70, MOST_MS = 3000;

export function SheetView({ official, values, lang, label, focus, how = "wide", onPick, live = true, onWritten, fallback, className }: SheetViewProps) {
  const zh = lang === "zh", box = useRef<HTMLDivElement>(null), cloud = useRef<HTMLSpanElement>(null);
  const { sheet, failed } = useSheet(official);
  const [win, setWin] = useState({ w: 0, h: 0 }), [drawn, setDrawn] = useState<number | null>(null), [turn, setTurn] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = box.current; if (!el) return;
    const on = () => setWin(w => { const n = { w: el.clientWidth, h: el.clientHeight }; return n.w === w.w && n.h === w.h ? w : n; });
    on();
    if (typeof ResizeObserver !== "function") return;
    const ro = new ResizeObserver(on); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const spots = useMemo(() => (sheet ? spotsOf(official, sheet) : null), [official, sheet]);
  // by what the answers say, not by the object they came in: a screen that draws itself again writes nothing again
  const said = JSON.stringify(values), ink = useMemo(() => (sheet ? inOrder(inkOf(onPaper(official, JSON.parse(said) as Record<string, string>), sheet.geo, measure)) : []), [sheet, official, said]);
  const area = (focus && spots?.get(focus)) || null;
  // the page the line is on; else the one someone turned to; else the one the form is known by
  const main = sheet ? mainOf(official, sheet) : 0;
  const pages = sheet?.geo.pages.length ?? 1, page = Math.min(pages - 1, area ? area.page : turn ?? main);
  useEffect(() => { setTurn(null); }, [focus, official]);

  // what's new since it was last drawn, and not the line being typed: written, one after another
  const had = useRef<Map<string, string> | null>(null), [writing, setWriting] = useState<Map<string, { late: number; took: number }>>(new Map());
  const keys = useMemo(() => { const n = new Map<string, number>(); return ink.map(i => { const k = n.get(i.id ?? "") ?? 0; n.set(i.id ?? "", k + 1); return `${i.id ?? ""}.${k}`; }); }, [ink]);
  const ready = !!sheet && drawn === page && win.w > 0;
  useEffect(() => {
    if (!ready) return;
    const was = had.current, now = new Map(ink.map((i, n) => [keys[n], i.t ?? "x"]));
    had.current = now;
    const fresh = ink.map((i, n) => ({ i, k: keys[n] })).filter(({ i, k }) => i.page === page && was?.get(k) !== now.get(k) && i.id !== focus);
    if (!fresh.length || (!was && !live) || reduced()) { setWriting(m => (m.size ? new Map() : m)); if (!was || fresh.length) onWritten?.(); return; }
    const all = fresh.reduce((t, { i }) => t + LINE(i.t) + GAP, 0), quick = Math.min(1, MOST_MS / all), next = new Map<string, { late: number; took: number }>(), way: Keyframe[] = [];
    let t = 0;
    const total = all * quick, stop = (i: Ink, end: boolean) => `translate(${(i.x + (end ? i.w : 0)).toFixed(1)}px, ${(i.t ? i.y - (i.s ?? 10) * .5 : i.y + i.h / 2).toFixed(1)}px)`;
    for (const { i, k } of fresh) { const took = LINE(i.t) * quick; next.set(k, { late: Math.round(t), took: Math.round(took) }); way.push({ transform: stop(i, false), offset: t / total }, { transform: stop(i, true), offset: Math.min(1, (t + took) / total) }); t += took + GAP * quick; }
    setWriting(next);
    const el = cloud.current, last = way[way.length - 1], a = el?.animate?.([{ ...way[0], opacity: 0, offset: 0 }, ...way.map(x => ({ ...x, opacity: 1 })), { ...last, opacity: 1, offset: 1 }], { duration: total, easing: "linear", fill: "both" });
    const end = window.setTimeout(() => { el?.animate?.([{ opacity: 1, transform: last.transform as string }, { opacity: 0, transform: `${last.transform as string} translate(6px, -10px)` }], { duration: 420, easing: "ease-out", fill: "both" }); onWritten?.(); }, total + 120);
    return () => { clearTimeout(end); a?.cancel(); };
  }, [ink, keys, ready, page, focus]);   // eslint-disable-line react-hooks/exhaustive-deps

  const g = sheet?.geo.pages[page], typed = focus ? ink.filter(i => i.id === focus && i.page === page && i.t) : [], tip = typed.length ? Math.max(...typed.map(i => i.x + i.w)) : undefined;
  const cam = g ? camera(g, win, area, how, tip) : null;
  const scale = g ? camera(g, win, { page, x: 0, y: 0, w: 10, h: 10 }, "close").s : 1;
  const lit = area && area.page === page ? area : null;
  const hands = useMemo(() => (sheet ? handsOn(official, sheet, JSON.parse(said) as Record<string, string>) : []), [sheet, official, said]);
  const form = formById(official);
  // a page with nothing to fill (the IRS's own notes behind the SS-4) isn't one to turn to
  const lined = useMemo(() => new Set(spots ? [...spots.values()].map(a => a.page) : []), [spots]), on = [...lined].sort((a, b) => a - b), here = on.indexOf(page);
  return (
    <div ref={box} className={"sv" + (ready ? " on" : "") + (className ? " " + className : "")} role="group" aria-label={label} data-sheet={official} data-page={page} data-ready={ready || undefined}>
      {(!ready || failed) && (fallback ?? <span className="sv-wait" aria-hidden="true" />)}
      {sheet && g && cam && win.w > 0 && !failed && (
        /* data-bleed: a window onto the page, which runs past its edges on purpose (scripts/fit-check.mjs) */
        <div className="sv-page" data-bleed="" key={page} style={{ width: g.w, height: g.h, transform: `translate(${(-cam.x * cam.s).toFixed(2)}px, ${(-cam.y * cam.s).toFixed(2)}px) scale(${cam.s.toFixed(4)})` }}>
          <Page sheet={sheet} n={page} scale={scale} onDrawn={() => setDrawn(page)} />
          {lit && <i className="sv-lit" key={focus} style={{ left: lit.x - 2, top: lit.y - 1.5, width: lit.w + 4, height: lit.h + 3 }} aria-hidden="true" />}
          {onPick && spots && [...spots].map(([id, a]) => a.page === page && <button key={id} type="button" className="sv-hit" tabIndex={-1} style={{ left: a.x, top: a.y, width: Math.max(8, a.w), height: Math.max(8, a.h) }} aria-hidden="true" title={form?.fields.find(f => f.id === id)?.label[lang]} onClick={() => onPick(id)} />)}
          <div className="sv-inks" aria-hidden="true">
            {hands.map(({ id, r }, n) => r.page === page && id !== focus && <Hand key={n} r={r} lang={lang} />)}
            {ink.map((i, n) => i.page === page && <Written key={keys[n]} i={i} late={writing.get(keys[n])?.late} took={writing.get(keys[n])?.took} />)}
          </div>
          <span ref={cloud} className="sv-od" style={{ "--s": 1 / cam.s } as CSSProperties} aria-hidden="true"><i><CloudSvg size={34} busy focus hat={XMAS ? "santa" : undefined} /></i></span>
        </div>
      )}
      {on.length > 1 && ready && (
        <span className="sv-turn">
          <button type="button" disabled={here <= 0} onClick={() => setTurn(on[here - 1])} aria-label={zh ? "上一页" : "Previous page"}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5 5.5 8l4.5 4.5" /></svg></button>
          <span>{zh ? `第 ${page + 1} 页，共 ${pages} 页` : `Page ${page + 1} of ${pages}`}</span>
          <button type="button" disabled={here === on.length - 1} onClick={() => setTurn(on[here + 1])} aria-label={zh ? "下一页" : "Next page"}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5" /></svg></button>
        </span>
      )}
    </div>
  );
}

/** The whole form to read through before a yes (the approval, src/Drawer.tsx): every page one under another at the width
 *  there is, with what will be filed on it. A line pointed at beside it is lit and brought into view; one touched on the
 *  paper is named back. */
export function SheetPages({ official, values, lang, label, focus, onPick, every, fallback }: Pick<SheetViewProps, "official" | "values" | "lang" | "label" | "focus" | "onPick" | "fallback"> & { /** the empty lines can be touched too, to fill them in */ every?: boolean }) {
  const box = useRef<HTMLDivElement>(null), { sheet, failed } = useSheet(official), [w, setW] = useState(0), [drawn, setDrawn] = useState<number[]>([]);
  useLayoutEffect(() => {
    const el = box.current; if (!el) return;
    const on = () => setW(Math.round(el.clientWidth));
    on();
    if (typeof ResizeObserver !== "function") return;
    const ro = new ResizeObserver(on); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const spots = useMemo(() => (sheet ? spotsOf(official, sheet) : null), [official, sheet]);
  const said = JSON.stringify(values), v = useMemo(() => JSON.parse(said) as Record<string, string>, [said]);
  const ink = useMemo(() => (sheet ? inOrder(inkOf(onPaper(official, v), sheet.geo, measure)) : []), [sheet, official, v]), hands = useMemo(() => (sheet ? handsOn(official, sheet, v) : []), [sheet, official, v]);
  const area = (focus && spots?.get(focus)) || null, at = useRef<HTMLElement>(null);
  useEffect(() => { if (area && at.current && box.current) { const t = at.current.getBoundingClientRect(), b = box.current.getBoundingClientRect(); box.current.scrollTo({ top: box.current.scrollTop + t.top - b.top - b.height * .4, behavior: reduced() ? "auto" : "smooth" }); } }, [area]);
  // a page with nothing to fill and nothing written isn't part of what's filed
  const lined = new Set([...(spots?.values() ?? [])].map(a => a.page)), pad = w < 480 ? 10 : 18, form = formById(official);
  return (
    <div ref={box} className="sp" role="group" aria-label={label} tabIndex={0} data-sheet={official} data-ready={!!sheet && drawn.length >= lined.size || undefined}>
      {(!sheet || failed) && (fallback ?? <span className="sv-wait" aria-hidden="true" />)}
      {sheet && !failed && w > 0 && sheet.geo.pages.map((g, n) => {
        if (!lined.has(n)) return null;
        const s = (w - 2 * pad) / g.w;
        return (
          <div key={n} className={"sp-page" + (drawn.includes(n) ? " on" : "")} style={{ width: g.w * s, height: g.h * s, margin: `${pad}px auto` }}>
            <div className="sp-in" style={{ width: g.w, height: g.h, transform: `scale(${s.toFixed(4)})` }}>
              <Page sheet={sheet} n={n} scale={s * 1.3} onDrawn={() => setDrawn(d => (d.includes(n) ? d : [...d, n]))} />
              {area?.page === n && <i ref={at} key={focus} className="sv-lit" style={{ left: area.x - 2, top: area.y - 1.5, width: area.w + 4, height: area.h + 3 }} aria-hidden="true" />}
              {onPick && spots && [...spots].map(([id, a]) => a.page === n && (every || !isBlank(v[id])) && <button key={id} type="button" className="sv-hit" tabIndex={-1} aria-hidden="true" title={form?.fields.find(f => f.id === id)?.label[lang]} style={{ left: a.x, top: a.y, width: Math.max(8, a.w), height: Math.max(8, a.h) }} onClick={() => onPick(id)} />)}
              <div className="sv-inks" aria-hidden="true">
                {hands.map(({ r }, k) => r.page === n && <Hand key={k} r={r} lang={lang} />)}
                {ink.map((i, k) => i.page === n && <Written key={k} i={i} />)}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
