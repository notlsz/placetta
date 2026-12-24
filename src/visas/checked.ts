/* What a government's own pages say for one passport and one place, read for a trip someone paid Odelia to check
   (src/visas/sell.ts CHECK_ROUTE; docs/VISAS.md, "A trip Odelia checks, read by herself").

   Until 2026-12-24 "Odelia checks and prepares it" was sold for 8,890 trips and nothing checked anything: the order waited
   for a person. Now the world researcher (supabase/functions/research) reads that government's pages for that passport the
   moment the trip is paid. It keeps a sentence only when the words stand on the page and a second reading agrees, as it
   does for every country's facts, and the order carries what it found. Nothing here is about the traveler. */
/** answers: it says whether this passport needs a visa, or which one. via "search": the words are a search engine's copy of the
 *  page, which turns programs away or needs a browser, so whoever reads them is asked to open it. */
export type CheckedFact = { kind: string; say_en: string; say_zh: string; quote: string; url: string; agency_en: string; agency_zh: string; answers?: boolean; via?: "search" };
export type Checked = { at: string; page: string; facts: CheckedFact[] };

const text = (x: unknown, most: number) => (typeof x === "string" ? x.replace(/\s+/g, " ").trim().slice(0, most) : "");
const web = (x: unknown) => { try { const u = new URL(String(x)); return u.protocol === "https:" ? u.href : ""; } catch { return ""; } };
/** The most sentences one answer shows. */
export const MOST_FACTS = 8;

/** The database's copy, taken apart and put together again: https addresses only, every sentence with its quote, and null
 *  when nothing was read. */
export function checkedOf(x: unknown): Checked | null {
  const o = (x && typeof x === "object" ? x : {}) as { at?: unknown; page?: unknown; facts?: unknown };
  const facts = (Array.isArray(o.facts) ? o.facts as Record<string, unknown>[] : []).flatMap((f) => {
    const g: CheckedFact = { kind: text(f?.kind, 8), say_en: text(f?.say_en, 300), say_zh: text(f?.say_zh, 200), quote: text(f?.quote, 440), url: web(f?.url), agency_en: text(f?.agency_en, 90), agency_zh: text(f?.agency_zh, 60), ...(f?.answers === true ? { answers: true } : {}), ...(f?.via === "search" ? { via: "search" as const } : {}) };
    return g.say_en && g.say_zh && g.quote && g.url ? [g] : [];
  }).slice(0, MOST_FACTS);
  return facts.length ? { at: text(o.at, 30), page: web(o.page) || facts[0].url, facts } : null;
}

/** The page to send a traveler to: the one most of the sentences stand on, and before that one that answers them; of two
 *  alike, the one that says what it costs or how it is applied for. */
export function pageOf(facts: Pick<CheckedFact, "url" | "kind" | "say_en" | "answers">[]): string {
  const n = new Map<string, number>();
  for (const f of facts) n.set(f.url, (n.get(f.url) ?? 0) + 1 + (f.answers ? 1 : 0) + (/fee|both/.test(f.kind) || /\bappl(?:y|ies|ied|ication)\b/i.test(f.say_en) ? 0.5 : 0));
  return [...n].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";
}
