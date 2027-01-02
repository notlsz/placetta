// Each location's days from its till, for the forecast (src/run/forecast.ts): how many orders, in which hour, and how many of
// each thing. Square's completed orders by the moment they closed, in the location's own time zone; Toast's by its business day.
// Nothing of who paid is read into it: no card, no name, no amount. Kept free of the database so it can be tested (days_test.ts).
import { type Call, daysBetween, localDate, PosError, type ToastCtx, toastGet, type ToastPlace } from "./pos.ts";

export type DayRow = { location_id: string; location: string; address?: string; day: string; n: number; unit: "orders" | "guests"; hours: number[]; items: Record<string, number> };
type Tally = { n: number; guests: number; hours: number[]; items: Map<string, number> };
const tally = (): Tally => ({ n: 0, guests: 0, hours: Array(24).fill(0), items: new Map() });
/** The hour a moment is in, there. */
export function localHour(iso: string, tz?: string | null): number { const t = new Date(iso); if (isNaN(t.getTime())) return -1; try { return Number(new Intl.DateTimeFormat("en-GB", { timeZone: tz || "UTC", hour: "2-digit", hourCycle: "h23" }).format(t)) % 24; } catch { return t.getUTCHours(); } }
const MOST = 40;
/** The days as rows: the forty things that sold most over all of them, by name. */
function rowsOf(by: Map<string, Tally>, loc: { id: string; name: string; address?: string }): DayRow[] {
  const all = new Map<string, number>(); for (const t of by.values()) for (const [k, v] of t.items) all.set(k, (all.get(k) ?? 0) + v); const top = new Set([...all].sort((a, b) => b[1] - a[1]).slice(0, MOST).map(x => x[0]));
  // guests only when the till counts them on nearly every order: half of them would be a smaller store, not a guess at a full one
  const counted = [...by.values()].reduce((s, t) => s + t.guests, 0), orders = [...by.values()].reduce((s, t) => s + t.n, 0), people = counted >= orders * .95 && orders > 0;
  return [...by].filter(([, t]) => t.n > 0).sort((a, b) => a[0].localeCompare(b[0])).map(([day, t]) => ({ location_id: loc.id, location: loc.name, ...(loc.address ? { address: loc.address } : {}), day, n: people ? t.guests : t.n, unit: people ? "guests" : "orders", hours: t.hours, items: Object.fromEntries([...t.items].filter(([k]) => top.has(k)).map(([k, v]) => [k, Math.round(v * 100) / 100])) }));
}
const named = (s: unknown) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, 60);

type SqLine = { name?: string; quantity?: string; item_type?: string }; type SqDayOrder = { closed_at?: string; line_items?: SqLine[] };
export function addSquareDay(by: Map<string, Tally>, o: SqDayOrder, tz?: string | null): void {
  const day = localDate(o.closed_at ?? "", tz), t = by.get(day); if (!t) return; t.n++; const h = localHour(o.closed_at ?? "", tz); if (h >= 0) t.hours[h]++;
  for (const l of o.line_items ?? []) { const k = named(l.name), q = Number(l.quantity); if (k && Number.isFinite(q) && q > 0 && q < 5000 && (!l.item_type || l.item_type === "ITEM")) t.items.set(k, (t.items.get(k) ?? 0) + q); }
}
export type SquarePlace = { id: string; name?: string; business_name?: string; timezone?: string; address?: string };
/** Every location's days between two dates. Stops at deadline (ms), and says which day to go on from. */
export async function squareDays(call: Call, base: string, version: string, locs: SquarePlace[], from: string, to: string, o: { deadline?: number } = {}): Promise<{ rows: DayRow[]; complete: boolean }> {
  const rows: DayRow[] = []; let complete = true;
  for (const l of locs) {
    const by = new Map(daysBetween(from, to).map(d => [d, tally()])); let cursor: string | undefined; const edge = (d: string, k: number) => new Date(Date.parse(d + "T00:00:00Z") + k * 86_400_000).toISOString();
    do {
      const res = await call(`${base}/v2/orders/search`, { method: "POST", headers: { "Square-Version": version, "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ location_ids: [l.id], return_entries: false, limit: 500, ...(cursor ? { cursor } : {}), query: { filter: { date_time_filter: { closed_at: { start_at: edge(from, -1), end_at: edge(to, 2) } }, state_filter: { states: ["COMPLETED"] } }, sort: { sort_field: "CLOSED_AT", sort_order: "DESC" } } }) }), j = await res.json().catch(() => ({})) as { orders?: SqDayOrder[]; cursor?: string; errors?: { code?: string }[] };
      if (!res.ok) { const code = j.errors?.[0]?.code ?? String(res.status); throw res.status === 403 ? new PosError(403, "forbidden", "Square refused (missing permission). Reconnect Square in Settings so it can grant sales access.", "Square 拒绝了请求（缺少权限）。请在设置中重新连接 Square，授予销售权限。") : res.status === 429 ? new PosError(429, "rate_limited", "Square is busy. Try again in a minute.", "Square 正忙，请一分钟后再试。") : new PosError(res.status, code, `Square returned an error (${code}).`, `Square 返回错误（${code}）。`); }
      for (const ord of j.orders ?? []) addSquareDay(by, ord, l.timezone); cursor = j.cursor;
      // newest first, so what is missing when time runs out is the oldest: the days it did get are whole but for the last one
      if (cursor && o.deadline && Date.now() > o.deadline) { complete = false; const old = localDate(j.orders?.[j.orders.length - 1]?.closed_at ?? "", l.timezone); for (const d of [...by.keys()]) if (d <= old) by.delete(d); break; }
    } while (cursor); rows.push(...rowsOf(by, { id: l.id, name: l.name ?? l.business_name ?? l.id, address: l.address }));
  } return { rows, complete };
}

type ToastDayOrder = { voided?: boolean; deleted?: boolean; numberOfGuests?: number | null; openedDate?: string; closedDate?: string | null; checks?: { voided?: boolean; deleted?: boolean; selections?: { voided?: boolean; deferred?: boolean; displayName?: string; quantity?: number | null }[] }[] };
export function addToastDay(t: Tally, o: ToastDayOrder, tz?: string | null): void {
  if (o.voided || o.deleted) return; t.n++; if (typeof o.numberOfGuests === "number" && o.numberOfGuests > 0 && o.numberOfGuests < 200) t.guests += o.numberOfGuests; const h = localHour(o.openedDate ?? o.closedDate ?? "", tz); if (h >= 0) t.hours[h]++;
  for (const c of o.checks ?? []) if (!c.voided && !c.deleted) for (const s of c.selections ?? []) { const k = named(s.displayName), q = typeof s.quantity === "number" ? s.quantity : 1; if (!s.voided && !s.deferred && k && q > 0 && q < 5000) t.items.set(k, (t.items.get(k) ?? 0) + q); }
}
/** Each restaurant's business days, newest first, at most four calls a second. */
export async function toastDays(ctx: ToastCtx, places: ToastPlace[], from: string, to: string, o: { deadline?: number; today?: string } = {}): Promise<{ rows: DayRow[]; complete: boolean }> {
  const sleep = ctx.sleep ?? ((ms: number) => new Promise<void>(r => setTimeout(r, ms))), today = o.today ?? new Date().toISOString().slice(0, 10), rows: DayRow[] = []; let complete = true;
  for (const p of places) { const by = new Map<string, Tally>(); days: for (const d of daysBetween(from, to).reverse()) { if (d > today) continue; const t = tally(); for (let page = 1; page <= 50; page++) { if (o.deadline && Date.now() > o.deadline) { complete = false; break days; } const orders = await toastGet<ToastDayOrder[]>(ctx, `/orders/v2/ordersBulk?businessDate=${d.replace(/-/g, "")}&pageSize=100&page=${page}`, p.guid); for (const ord of orders ?? []) addToastDay(t, ord, p.tz); await sleep(250); if (!Array.isArray(orders) || orders.length < 100) break; } by.set(d, t); } rows.push(...rowsOf(by, { id: p.guid, name: [p.name, p.location].filter(Boolean).join(", "), address: p.address })); }
  return { rows, complete };
}
