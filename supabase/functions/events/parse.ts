// The events a page of placetta.com sends (site/track.js), checked and cut to size before they are kept.
export type SiteEvent = { name: string; label: string | null; ms: number; data: Record<string, string | number | boolean> | null };
export type Batch = { session: string; visitor: string | null; first: string | null; path: string; events: SiteEvent[] };

const NAME = /^[a-z][a-z0-9_:.-]{0,47}$/i;
const clip = (v: unknown, n: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, n);
/** A batch from the page, or null when it isn't one. Never more than 40 events; anything else is dropped. */
export function parseBatch(raw: string): Batch | null {
  if (raw.length > 24000) return null;
  let b: unknown; try { b = JSON.parse(raw); } catch { return null; }
  if (!b || typeof b !== "object") return null;
  const o = b as Record<string, unknown>;
  const session = clip(o.s, 36), path = clip(o.p, 200);
  if (!/^[a-z0-9-]{8,36}$/i.test(session) || !path.startsWith("/") || !Array.isArray(o.e)) return null;
  const events: SiteEvent[] = [];
  for (const x of o.e.slice(0, 40)) {
    if (!x || typeof x !== "object") continue;
    const e = x as Record<string, unknown>, name = clip(e.n, 48);
    if (!NAME.test(name)) continue;
    let data: SiteEvent["data"] = null;
    if (e.d && typeof e.d === "object" && !Array.isArray(e.d)) {
      data = {};
      for (const [k, v] of Object.entries(e.d as Record<string, unknown>).slice(0, 10)) {
        const key = clip(k, 24);
        if (!key) continue;
        if (typeof v === "number" && Number.isFinite(v)) data[key] = v;
        else if (typeof v === "boolean") data[key] = v;
        else if (typeof v === "string") data[key] = clip(v, 80);
      }
    }
    const ms = Number(e.t);
    events.push({ name, label: e.l == null ? null : clip(e.l, 120) || null, ms: Number.isFinite(ms) && ms >= 0 ? Math.min(Math.round(ms), 864e5) : 0, data });
  }
  const visitor = clip(o.v, 36), first = clip(o.f, 80);
  return events.length ? { session, visitor: /^[a-z0-9-]{8,36}$/i.test(visitor) ? visitor : null, first: first || null, path, events } : null;
}
