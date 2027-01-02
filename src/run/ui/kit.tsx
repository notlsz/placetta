/* What every screen of Run is put together from: the words in two languages, the brand's look as colors a page can use, its
   stripe as a bar and as a sound, our own 3D pictures, and the ten animals. Shared by the app and by placetta.com/run. */
import { ACROSS, cellOf, SIDE } from "../sheets";
import { createContext, type CSSProperties, type ReactNode, useContext, useEffect, useRef, useState } from "react";
import type { Bi } from "../../bi";
import { type Band, css, deeper, inkOn, type Look, mixed, softOn, stripeOf } from "../look";

export type Say = { lang: "en" | "zh"; b: (x: Bi) => string };
export const Lang = createContext<"en" | "zh">("en");
export function useSay(): Say { const lang = useContext(Lang); return { lang, b: x => x[lang] }; }
export const n0 = (n: number) => Math.round(n).toLocaleString("en-US");
export const usd = (n: number) => (Math.abs(n) >= 1e6 ? `$${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)}M` : "$" + n0(n));
export const pct = (x: number, sign = false) => `${sign ? (x < 0 ? "−" : "+") : ""}${Math.round(Math.abs(x) * 100)}%`;
export const clock = (h: number, lang: "en" | "zh") => { const m = Math.round((h % 1) * 60), H = Math.floor(h); return lang === "zh" ? `${H}:${String(m).padStart(2, "0")}` : `${H % 12 || 12}${m ? ":" + String(m).padStart(2, "0") : ""} ${H < 12 || H === 24 ? "AM" : "PM"}`; };
export const dayLine = (d: string, lang: "en" | "zh", o: Intl.DateTimeFormatOptions = { weekday: "long", month: "long", day: "numeric" }) => new Date(d + "T12:00:00").toLocaleDateString(lang === "zh" ? "zh-CN" : "en-US", o);
export const still = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------------------ the look */

export type Worn = { look: Look; bands: Band[]; ink: string; soft: string; deep: string };
export const wear = (look: Look): Worn => ({ look, bands: stripeOf(look), ink: inkOn(look.wall), soft: softOn(look.wall), deep: deeper(look.wall) });
export const Wear = createContext<Worn>(wear({ name: "", wall: "#F5A3B7", mix: [{ id: "a", c: "#C8322D", share: 1 }] }));
export const useWorn = () => useContext(Wear);
/** The look as names a stylesheet knows, for everything inside. */
export const styleOf = (w: Worn): CSSProperties => ({ "--wall": w.look.wall, "--on": w.ink, "--on-soft": w.soft, "--deep": w.deep, "--tint": mixed(w.look.wall, "#FFFFFF", .82), "--stripe": css(w.bands), "--stripe-y": css(w.bands, "180deg") }) as CSSProperties;

/** The stripe, as wide as what is done. Empty it is the wall a shade lighter; full it is the brand. */
export function Bar({ part, label, thick }: { part: number; label?: string; thick?: boolean }) { const p = Math.max(0, Math.min(1, part)); return <span className={"rn-bar" + (thick ? " r-thick" : "")} role={label ? "progressbar" : undefined} aria-label={label} aria-valuenow={label ? Math.round(p * 100) : undefined} aria-valuemin={label ? 0 : undefined} aria-valuemax={label ? 100 : undefined}><i style={{ clipPath: `inset(0 ${(100 - p * 100).toFixed(2)}% 0 0 round 99px)` }} /></span>; }

export { play } from "../sound";

/* ------------------------------------------------------------------ pictures */

/** The site keeps the pictures, and the app is on the same host. A page that isn't (a preview) says where they are. */
export const at = (path: string) => `${(globalThis as { PLACETTA_FILES?: string }).PLACETTA_FILES ?? "/"}${path}`;
const CLEAR = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
/** A small picture: its own file, or its square of the sheet it is on (sheets.ts). */
export function Pic({ name, size = 56, alt = "", style }: { name: string; size?: number; alt?: string; style?: CSSProperties }) {
  const c = cellOf(name), box = { width: size, height: size, ...style }; if (!c) return <img className="rn-pic" src={at(`img/${name}.webp`)} width={size} height={size} alt={alt} loading="lazy" decoding="async" draggable={false} style={box} />;
  return <img className="rn-pic" src={CLEAR} width={size} height={size} alt={alt} decoding="async" draggable={false} style={{ ...box, backgroundImage: `url(${at(`img/${c.sheet}.webp`)})`, backgroundSize: `${ACROSS * 100}% ${c.rows * 100}%`, backgroundPosition: `${c.col / (ACROSS - 1) * 100}% ${c.row / (c.rows - 1) * 100}%` }} />;
}
/** One of the ten who wait outside our stores (src/line/crowd.ts): `who` picks which, `wave` turns them round. */
export const SHEET = { w: 380, h: 624, cols: 10 } as const;
export function Animal({ who, size = 96, wave, children, style }: { who: number; size?: number; wave?: boolean; children?: ReactNode; style?: CSSProperties }) { const w = size * SHEET.w / SHEET.h; return <span className="rn-an" style={{ width: w, height: size, ...style }}><i style={{ backgroundImage: `url(${at("media/plan/line.webp")})`, backgroundSize: `${w * SHEET.cols}px ${size * 2}px`, backgroundPosition: `${-w * (((who % 10) + 10) % 10)}px ${wave ? -size : 0}px` }} />{children}</span>; }
const kept = new Map<string, Promise<HTMLImageElement | null>>();
export const load = (path: string) => { let p = kept.get(path); if (!p) { const i = new Image(); i.decoding = "async"; i.src = at(path); p = i.decode().then(() => i, () => null); kept.set(path, p); } return p; };
const cut = new Map<string, HTMLCanvasElement>();
/** The same, to paint with. */
export async function paints(name: string): Promise<HTMLImageElement | HTMLCanvasElement | null> {
  const c = cellOf(name); if (!c) return load(`img/${name}.webp`); const had = cut.get(name); if (had) return had; const i = await load(`img/${c.sheet}.webp`); if (!i) return null;
  const k = document.createElement("canvas"); k.width = k.height = SIDE; k.getContext("2d")!.drawImage(i, c.col * SIDE, c.row * SIDE, SIDE, SIDE, 0, 0, SIDE, SIDE); cut.set(name, k); return k;
}

/** That something was done on the page, for the founder's counts: what it was, never what was in it. */
export function tell(event: string, more: Record<string, unknown> = {}) { try { ((window as unknown as { dataLayer?: unknown[] }).dataLayer ??= []).push({ event, ...more, ts: Date.now() }); } catch { /* counting never stops the page */ } }

/* ------------------------------------------------------------------ small things */

/** How wide something is, and when that changes. */
export function useWidth<T extends HTMLElement>(): [React.RefObject<T | null>, number] { const ref = useRef<T>(null), [w, set] = useState(0); useEffect(() => { const el = ref.current; if (!el) return; const o = new ResizeObserver(() => set(el.clientWidth)); o.observe(el); set(el.clientWidth); return () => o.disconnect(); }, []); return [ref, w]; }
/** True once it has been on the screen: what is heavy waits for that. */
export function useSeen<T extends HTMLElement>(margin = "240px"): [React.RefObject<T | null>, boolean] { const ref = useRef<T>(null), [seen, set] = useState(false); useEffect(() => { const el = ref.current; if (!el || seen) return; if (typeof IntersectionObserver === "undefined") { set(true); return; } const o = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { set(true); o.disconnect(); } }, { rootMargin: margin }); o.observe(el); return () => o.disconnect(); }, [seen, margin]); return [ref, seen]; }
/** A number that runs to where it is going. */
export function Roll({ n, ms = 700 }: { n: number; ms?: number }) { const [v, set] = useState(n), from = useRef(n); useEffect(() => { if (still() || from.current === n) { from.current = n; set(n); return; } const a = from.current, t0 = performance.now(); let id = 0; const step = (t: number) => { const p = Math.min(1, (t - t0) / ms), e = 1 - (1 - p) ** 3; from.current = a + (n - a) * e; set(from.current); if (p < 1) id = requestAnimationFrame(step); }; id = requestAnimationFrame(step); return () => cancelAnimationFrame(id); }, [n, ms]); return <>{n0(v)}</>; }
/** Two or more words to choose between. */
export function Pick<T extends string>({ of, on, set, name }: { of: { id: T; say: ReactNode }[]; on: T; set: (x: T) => void; name: string }) { return <div className="rn-pick" role="radiogroup" aria-label={name}>{of.map(o => <button key={o.id} type="button" role="radio" aria-checked={o.id === on} className={o.id === on ? "r-on" : ""} onClick={() => set(o.id)}>{o.say}</button>)}</div>; }
