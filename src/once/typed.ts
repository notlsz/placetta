/* What a browser keeps of the free plan's answers between the page they were typed on and the account they go to (src/cloud/handoff.ts),
   read back as answers and nothing else. By itself, because sign-in reads it: what puts them on an account's forms (hand.ts) comes with the
   whole library of forms, and until it was split off (2026-12-25, before it was live) it made sign-in 5.9 MB of code instead of 0.8. Pure. */
import { stateName, type Answers, type Ask, type Kind, type Place } from "./facts";

const ASKS: readonly Ask[] = ["made", "type", "role", "legal", "home", "since", "brand", "who", "street", "unit", "town", "zip", "phone", "email", "open", "from", "to", "days", "space", "sqft", "seats", "people", "pay", "year", "owners", "abroad", "run", "hs", "hc", "agent", "firm"];
/** The answers; the plan's city and kind of business they were typed for; each form's own questions (own, by "form.line")
 *  and the usual answers they took. */
export type Typed = { city: string; a: Answers; kind?: Kind; place?: Place; own: Record<string, string>; took: string[] };
const word = (v: unknown, n: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n) : ""), LINE = /^[a-z0-9-]{3,40}\.[A-Za-z0-9_-]{1,60}$/;
/** What a browser kept, read as answers: the questions there are, each one a line of text. */
export function typedFrom(x: unknown): Typed | null {
  const t = x as { city?: unknown; a?: Record<string, unknown>; kind?: Record<string, unknown>; place?: Record<string, unknown>; own?: Record<string, unknown>; took?: unknown } | null, out: Answers = {}; if (!t || typeof t !== "object" || !t.a || typeof t.a !== "object") return null;
  for (const k of ASKS) { const v = word(t.a[k], 120); if (v) out[k] = v; } if (!Object.keys(out).length) return null;
  const k = t.kind, p = t.place, own = Object.fromEntries(Object.entries(t.own && typeof t.own === "object" ? t.own : {}).slice(0, 400).flatMap(([id, v]) => (LINE.test(id) && word(v, 200) ? [[id, word(v, 200)]] : [])));
  return { city: word(t.city, 80), a: out, own, took: (Array.isArray(t.took) ? t.took : []).filter((v): v is string => typeof v === "string" && LINE.test(v)).slice(0, 400),
    ...(k && word(k.slug, 60) && word(k.name, 80) ? { kind: { slug: word(k.slug, 60), name: word(k.name, 80), sells: word(k.sells, 120), food: k.food === true, prepares: k.prepares === true } } : {}),
    ...(p && word(p.city, 80) && /^[A-Z]{2}$/.test(word(p.st, 2)) ? { place: { city: word(p.city, 80), st: word(p.st, 2), state: stateName(word(p.st, 2)), county: word(p.county, 80) } } : {}) };
}
