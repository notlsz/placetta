/* What a government's own pages say for one passport and one place, read for a trip someone paid Odelia to check
   (src/visas/sell.ts CHECK_ROUTE; docs/VISAS.md, "A trip Odelia checks, read by herself").

   Until 2026-12-24 "Odelia checks and prepares it" was sold for 8,890 trips and nothing checked anything: the order waited
   for a person. Now the world researcher (supabase/functions/research) reads that government's pages for that passport the
   moment the trip is paid. It keeps a sentence only when the words stand on the page and a second reading agrees, as it
   does for every country's facts, and the order carries what it found. Nothing here is about the traveler. */
/** answers: it says whether this passport needs a visa, or which one. via "search": the words are a search engine's copy of the
 *  page, which turns programs away or needs a browser, so whoever reads them is asked to open it. */
export type CheckedFact = { kind: string; say_en: string; say_zh: string; quote: string; url: string; agency_en: string; agency_zh: string; answers?: boolean; via?: "search" };
export type Checked = { at: string; page: string; facts: CheckedFact[]; way?: Way };
/** What the answer comes to, in the words the globe on /visas is colored by (site/visas.js WAY): no visa (with the days, when
 *  the sentence says them), one given on landing, an authorization or an e-visa asked for online first, or a visa before the trip. */
export type Way = { k: "free"; days?: number } | { k: "easy"; by: "arr" | "eta" | "evi" } | { k: "first" };

const text = (x: unknown, most: number) => (typeof x === "string" ? x.replace(/\s+/g, " ").trim().slice(0, most) : "");
const web = (x: unknown) => { try { const u = new URL(String(x)); return u.protocol === "https:" ? u.href : ""; } catch { return ""; } };
/** The most sentences one answer shows. */
export const MOST_FACTS = 8;

/** The way an order may act on: none needed before the trip, with the days when the sentence says them (the fee goes back,
 *  supabase/migrations/20261229100000_visa_through.sql visa_order_unneeded). Any other way is the globe's alone. */
const free = (w: unknown): { way?: Way } => { const x = (w && typeof w === "object" ? w : {}) as { k?: unknown; days?: unknown }; return x.k === "free" ? { way: { k: "free", ...(Number.isInteger(x.days) ? { days: x.days as number } : {}) } } : {}; };

/** The database's copy, taken apart and put together again: https addresses only, every sentence with its quote, and null
 *  when nothing was read. */
export function checkedOf(x: unknown): Checked | null {
  const o = (x && typeof x === "object" ? x : {}) as { at?: unknown; page?: unknown; facts?: unknown; way?: unknown };
  const facts = (Array.isArray(o.facts) ? o.facts as Record<string, unknown>[] : []).flatMap((f) => {
    const g: CheckedFact = { kind: text(f?.kind, 8), say_en: text(f?.say_en, 300), say_zh: text(f?.say_zh, 200), quote: text(f?.quote, 440), url: web(f?.url), agency_en: text(f?.agency_en, 90), agency_zh: text(f?.agency_zh, 60), ...(f?.answers === true ? { answers: true } : {}), ...(f?.via === "search" ? { via: "search" as const } : {}) };
    return g.say_en && g.say_zh && g.quote && g.url ? [g] : [];
  }).slice(0, MOST_FACTS);
  return facts.length ? { at: text(o.at, 30), page: web(o.page) || facts[0].url, facts, ...free(o.way) } : null;
}

/** The page to send a traveler to: the one most of the sentences stand on, and before that one that answers them; of two
 *  alike, the one that says what it costs or how it is applied for. */
export function pageOf(facts: Pick<CheckedFact, "url" | "kind" | "say_en" | "answers">[]): string {
  const n = new Map<string, number>();
  for (const f of facts) n.set(f.url, (n.get(f.url) ?? 0) + 1 + (f.answers ? 1 : 0) + (/fee|both/.test(f.kind) || /\bappl(?:y|ies|ied|ication)\b/i.test(f.say_en) ? 0.5 : 0));
  return [...n].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";
}

const NONE = /\bwithout (?:a |an |any )?(?:[\w-]+ ){0,2}visas?\b|\bneeds? no (?:[\w-]+ ){0,2}visas?\b|\bdo(?:es)? not (?:need|require) (?:a |an |any )?(?:[\w-]+ ){0,2}visas?\b|\bvisa[- ](?:free|exempt(?:ion|ed)?)\b|\bexempt(?:ed)? from (?:needing |the |a |any )*(?:[\w-]+ )?visas?\b|\bvisa is not (?:needed|required)\b/i;
const NOT = /\b(?:can ?not|can't|may not|must not|not allowed to|no one|nobody)\b[^.;]*\bwithout\b/i, LONGER = /\b(?:over|more than|longer than|beyond|exceed\w*)\b[^.;]*\bdays?\b|\bother purposes?\b|\b(?:work|stud(?:y|ies)|employment|residence)\b[^.;]*\bvisa\b/i;
const MUST = /\b(?:must|needs?|required?|requires|has to|have to|shall)\b/i;
/** The way one sentence says, or null when it doesn't plainly say one. */
function wayIn(en: string): Way | null {
  if (NONE.test(en) && !NOT.test(en)) { const d = /\b(?:for|to|under|than|within|maximum of|of) (\d{1,3}) (?:calendar )?days?\b|\b(\d{1,3})[- ]days?\b/i.exec(en), n = Number(d?.[1] ?? d?.[2]); return n >= 5 && n <= 365 ? { k: "free", days: n } : { k: "free" }; }
  if (/\bvisas?\b/i.test(en) && /\b(?:on|upon)(?: their)? arrival\b|\bwhen they (?:land|arrive)\b/i.test(en)) return { k: "easy", by: "arr" };
  if (LONGER.test(en)) return null;
  if (MUST.test(en) && /\b(?:e-?tas?|k-eta|esta|(?:electronic )?travel authori[sz]ations?)\b/i.test(en)) return { k: "easy", by: "eta" };
  if (MUST.test(en) && /\be-?visas?\b/i.test(en)) return { k: "easy", by: "evi" };
  if (NOT.test(en) || (MUST.test(en) && /\bvisas?\b/i.test(en))) return { k: "first" };
  return null;
}
/** What the sentences that answer come to, when they all come to one thing. */
export function wayOf(facts: Pick<CheckedFact, "say_en" | "answers">[]): Way | null {
  const all = facts.filter((f) => f.answers).flatMap((f) => { const w = wayIn(f.say_en); return w ? [w] : []; }), same = (w: Way) => w.k + ("by" in w ? w.by : "");
  if (!all.length || all.some((w) => same(w) !== same(all[0]))) return null;
  return all.find((w) => "days" in w) ?? all[0];
}
/** Whether a way and today's public record (a letter of src/visas/need.json) say the same to a traveler: nothing to do before
 *  the trip, something asked for online, or a visa first. An e-visa is both of the last two. */
export function alikeWay(w: Way, letter: string): boolean {
  const none = /^[A-O0a]$/.test(letter);
  return w.k === "free" || (w.k === "easy" && w.by === "arr") ? none : w.k === "easy" ? /^[te]$/.test(letter) : /^[ve]$/.test(letter);
}
