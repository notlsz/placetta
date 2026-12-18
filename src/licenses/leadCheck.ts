/* A lead whose page changed (docs/AUTONOMY.md item 32). find_official_forms and license_rules hand on what another
   business's research read in a place the library doesn't cover (src/licenses/propose.ts leadsFrom), and tell her to
   open each page today before saying anything from it. When she did and the sentence was gone, nothing told the
   network, so the same stale lead went to every later business there until the watch run reached it.

   Now the run itself checks, with no model's say: each lead handed on in this run is held against the pages web_fetch
   read after it, in the same run. A page read whole, as text, that no longer holds the sentence is a contradiction,
   which agent-run casts as one vote on that proposal (lesson_vote -1), and leadsFrom stops handing on a lead with as
   many contradictions as confirmations. A page that holds it counts for nothing here: a confirmation is her skill_save
   with the sentence, as before. Whenever the read can't settle it (a PDF, an error, a page cut at the fetch's limit,
   a bot wall, a page too short to be the page), the lead is left as it was.

   Pure: src/serverRun.ts keeps what it returns in the run's state; agent-run votes when the run ends. */
import type { Workspace } from "../model";
import { leadKeys, pageOf, sentenceOf } from "./propose";

export type Handed = { keys: string[]; page: string; page_said: string };
export type LeadRead = Handed & { gone: boolean };

const HANDS_ON = new Set(["find_official_forms", "license_rules"]);
/** The most a run keeps: five leads a call, a few calls. */
const MAX = 12;

/** The leads a tool call just handed on, with the place keys they were read for. Nothing for any other tool, an error,
 *  or a result that doesn't parse whole. */
export function handedLeads(name: string, input: Record<string, unknown>, content: string, w: Pick<Workspace, "meta">): Handed[] {
  if (!HANDS_ON.has(name) || !content.startsWith("{")) return [];
  let out: { leads?: unknown };
  try { out = JSON.parse(content); } catch { return []; }
  if (!Array.isArray(out.leads) || !out.leads.length) return [];
  const keys = leadKeys(typeof input.place === "string" ? input.place : "", w);
  if (!keys.length) return [];
  return (out.leads as Record<string, unknown>[])
    .filter(l => typeof l?.page === "string" && typeof l?.page_said === "string")
    .map(l => ({ keys, page: l.page as string, page_said: l.page_said as string }));
}

/** A fetched page cut at the fetch's own limit (agent-run's max_content_tokens, 24,000): the sentence may be past the cut. */
const CUT = 60_000;
/** Shorter than this, the read is an error page, a redirect stub or a page that needs a script, not the page. */
const SHORT = 400;
const WALL = /\b(access denied|are you a robot|verify you are (a )?human|captcha|enable javascript|request blocked|unusual traffic|403 forbidden|just a moment)\b/i;

/** The page web_fetch read, as text: its address and words. Null for anything else (a search, an error, a PDF). */
export function fetchedPage(b: unknown): { url: string; text: string } | null {
  const r = b as { type?: string; content?: { type?: string; url?: unknown; content?: { source?: { type?: string; data?: unknown } } } };
  if (r?.type !== "web_fetch_tool_result" || r.content?.type !== "web_fetch_result" || typeof r.content.url !== "string") return null;
  const src = r.content.content?.source;
  if (src?.type !== "text" || typeof src.data !== "string") return null;
  return { url: r.content.url, text: src.data };
}

/** The page's words the way sentenceOf reads a sentence, with what the fetch's markdown adds taken out: a link's address
 *  ("[apply online](https://...)" reads "apply online"), emphasis, headings and table bars. */
const wordsOf = (text: string) => sentenceOf(text
  .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
  .replace(/[*_`#>|]+/g, " ")
  .replace(/\\([^\w\s])/g, "$1"));

/** Whether this read of the lead's page still says its sentence: "there", "gone", or "unsure" when the read can't tell
 *  (another page, cut, too short, a bot wall). */
export function leadOnPage(lead: Pick<Handed, "page" | "page_said">, read: { url: string; text: string }): "there" | "gone" | "unsure" {
  if (pageOf(read.url) !== pageOf(lead.page)) return "unsure";
  const said = sentenceOf(lead.page_said);
  if (said.length < 12) return "unsure";
  const words = wordsOf(read.text);
  if (words.includes(said)) return "there";
  if (read.text.length >= CUT || read.text.trim().length < SHORT || WALL.test(read.text.slice(0, 4000))) return "unsure";
  return "gone";
}

/** One model turn's reads, held against the leads handed on before it: what each read settled, added to the run's
 *  record. A lead once read "there" stays there (a second read that's cut or another copy doesn't undo it). */
export function readLeads(handed: Handed[], content: unknown, sofar: LeadRead[] = []): LeadRead[] {
  const out = [...sofar];
  if (!handed.length || !Array.isArray(content)) return out;
  for (const b of content) {
    const read = fetchedPage(b);
    if (!read) continue;
    for (const l of handed) {
      const v = leadOnPage(l, read);
      if (v === "unsure") continue;
      const at = out.findIndex(o => pageOf(o.page) === pageOf(l.page) && sentenceOf(o.page_said) === sentenceOf(l.page_said));
      if (at >= 0) { if (v === "there") out[at] = { ...out[at], gone: false }; continue; }
      if (out.length < MAX) out.push({ ...l, gone: v === "gone" });
    }
  }
  return out;
}

/** The proposals to contradict: each lead this run's own read found gone, matched to the network's row by its place,
 *  page and sentence. */
export function goneIds(reads: LeadRead[], proposals: { id: string; key: string; source_url?: string | null; text: { en: string } }[]): string[] {
  const ids: string[] = [];
  for (const r of reads) {
    if (!r.gone) continue;
    for (const p of proposals) {
      if (!r.keys.includes(p.key) || !p.source_url || pageOf(p.source_url) !== pageOf(r.page)) continue;
      const q = /The agency's page says: "([^"]{12,400})"$/.exec(p.text?.en ?? "")?.[1];
      if (q && sentenceOf(q) === sentenceOf(r.page_said) && !ids.includes(p.id)) ids.push(p.id);
    }
  }
  return ids;
}
