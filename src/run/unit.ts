/* What a day is counted in, and how it is written: people who came in, orders rung up, or money, in whatever money it is. Two
   of them are never one row of numbers, and a day in money says nothing about how many hands it needs. Pure (scripts/run-test.ts). */
import { B, type Bi } from "../bi";
import type { Unit } from "./csv";

const SIGN = /(?:HK|NT|US|CA|AU|S|R|C|A)?\$|[€£¥￥₩₫฿₱₹₺₪₽]|\bRM\b|\bRp\b|\bkr\b|zł|元|円|원|\b(?:USD|EUR|GBP|JPY|CNY|RMB|KRW|HKD|TWD|MXN|CAD|AUD|SGD|BRL|INR|THB|PHP|VND|CHF|SEK|AED|SAR)\b/gi;
const SAID: Record<string, string> = { USD: "$", EUR: "€", GBP: "£", JPY: "¥", CNY: "¥", RMB: "¥", KRW: "₩", HKD: "HK$", TWD: "NT$", MXN: "$", CAD: "CA$", AUD: "A$", SGD: "S$", BRL: "R$", INR: "₹", THB: "฿", PHP: "₱", VND: "₫", "￥": "¥", "US$": "$" };
/** The sign a column of money is written with: the one most of its cells have, or none. */
export function signOf(cells: string[]): string { const n = new Map<string, number>(); for (const c of cells) for (const m of c.match(SIGN) ?? []) { const k = SAID[m.toUpperCase()] ?? m; n.set(k, (n.get(k) ?? 0) + 1); } return [...n].sort((a, b) => b[1] - a[1])[0]?.[0] ?? ""; }
const AFTER = /^(元|円|원|₫|kr|zł)$/;
/** `short`: in a narrow place, 12,340 is 12.3K, or 1.2万. */
export function amount(n: number, unit: Unit = "guests", cur = "", o: { short?: boolean; lang?: "en" | "zh" } = {}): string { const v = o.short && Math.abs(n) >= 1e4 ? n.toLocaleString(o.lang === "zh" ? "zh-CN" : "en-US", { notation: "compact", maximumFractionDigits: 1 }) : Math.round(n).toLocaleString("en-US"); return unit !== "sales" || !cur ? v : AFTER.test(cur) ? `${v} ${cur}`.replace(" 元", "元").replace(" 円", "円") : /^[A-Za-z]{2}$/.test(cur) ? `${cur} ${v}` : cur + v; }
export const noun = (unit: Unit = "guests"): Bi => (unit === "orders" ? B("orders", "单") : unit === "sales" ? B("in sales", "销售额") : B("people", "人"));
