/* The shop somebody is trying this on: its name, its wall and what it sells. Every part of a page wears the same one, so it is
   kept once, outside any of them, and it travels in the address when it is sent to somebody. */
import { useMemo, useSyncExternalStore } from "react";
import { isColor, WALLS } from "../look";
import { type Chain, chain, type Trade } from "../sample";
import { wear, type Worn } from "./kit";

export type Dress = { name: string; wall: string; trade: Trade };
const TRADES: Trade[] = ["bakery", "tea", "noodles"], FIRST: Record<Trade, { en: string; zh: string; wall: string }> = { bakery: { en: "Your Bakery", zh: "您的面包店", wall: WALLS[0] }, tea: { en: "Your Tea Shop", zh: "您的茶饮店", wall: WALLS[3] }, noodles: { en: "Your Noodle Shop", zh: "您的面馆", wall: WALLS[1] } };
let now: Dress = { name: "", wall: WALLS[0], trade: "bakery" }, chosen = false; const ears = new Set<() => void>();
export const dress = (d: Partial<Dress>, by: "them" | "us" = "them") => { if (d.wall) chosen = by === "them" || chosen; now = { ...now, ...d, ...(d.trade && !chosen && !d.wall ? { wall: FIRST[d.trade].wall } : {}) }; ears.forEach(f => f()); };
/** From an address somebody was sent: ?n=Rosa&w=2C5BD0&t=tea */
export function dressFrom(search: string): void { const q = new URLSearchParams(search), w = "#" + (q.get("w") ?? ""), t = q.get("t") as Trade, n = (q.get("n") ?? "").trim().slice(0, 28); if (TRADES.includes(t)) dress({ trade: t }, "us"); if (isColor(w)) dress({ wall: w.toUpperCase() }); if (n) dress({ name: n }); }
export const addressOf = (d: Dress) => { const q = new URLSearchParams(); if (d.name) q.set("n", d.name); q.set("w", d.wall.slice(1)); if (d.trade !== "bakery") q.set("t", d.trade); return `/run?${q}`; };
export const useDress = (): Dress => useSyncExternalStore(f => { ears.add(f); return () => ears.delete(f); }, () => now, () => now);
export const nameOf = (d: Dress, lang: "en" | "zh") => d.name.trim() || FIRST[d.trade][lang];

const made = new Map<string, Chain>();
/** Their chain, made up, on today's date. Made once for each trade: the name and the wall are put on afterwards. */
export function chainOf(trade: Trade, today: string): Chain { const k = trade + today; let c = made.get(k); if (!c) made.set(k, c = chain(trade, today)); return c; }
export const localDay = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
export function useShop(lang: "en" | "zh"): { d: Dress; c: Chain; name: string; worn: Worn } { const d = useDress(), c = useMemo(() => chainOf(d.trade, localDay()), [d.trade]), name = nameOf(d, lang), worn = useMemo(() => wear({ name, wall: d.wall, mix: c.look.mix }), [name, d.wall, c]); return { d, c, name, worn }; }
